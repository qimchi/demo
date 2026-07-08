#!/usr/bin/env python3
"""
Dope NFC Writer
===============
Batch-writes payment URLs onto NTAG213/215/216 cards using an ACR122U reader.

Per card:  READ -> classify -> (clean if needed) -> WRITE -> VALIDATE (read-back).

Guarantees:
  * unique data only — every URL is written to exactly one physical card.
  * duplicate handling — a card already carrying a URL that belongs to another
    card is cleaned (formatted) and re-written with the next pending link.

Card details and progress are saved to output/ as state JSON, a CSV ledger and
a JSON report. Runs are resumable.
"""

import os
import sys
import json
import time
import argparse
from urllib.parse import urlparse, parse_qs

# Make the vendored py122u driver and local ndef module importable.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from py122u import nfc, error
except ImportError as exc:  # pyscard / py122u not installed yet
    print("Missing dependency — run ./run.sh (or: pip install -r requirements.txt)")
    print("  detail: %s" % exc)
    sys.exit(1)

import ndef  # noqa: E402  (local module, see sys.path insert above)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(ROOT, "output")
DEFAULT_INPUT = os.path.join(ROOT, "data", "urls.json")

# Capability Container (page 3) per NTAG variant — used to format blank cards.
NTAG_CC = {
    "NTAG213": [0xE1, 0x10, 0x12, 0x00],
    "NTAG215": [0xE1, 0x10, 0x3E, 0x00],
    "NTAG216": [0xE1, 0x10, 0x6D, 0x00],
}
USER_PAGES = range(4, 20)  # NDEF user-memory pages we read and clean


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------
def now():
    return time.strftime("%Y-%m-%d %H:%M:%S")


def intent_id(url):
    """Best-effort extraction of the payment intent id from a URL."""
    try:
        query = parse_qs(urlparse(url).query)
        if "intentId" in query:
            return query["intentId"][0]
    except Exception:
        pass
    if "/claim/" in url:
        return url.split("/claim/")[-1]
    return url.rsplit("/", 1)[-1] or url


def load_urls(path):
    """Load URLs from JSON (array, {urls:[]} or {listOfUrl:[]}), de-duplicated."""
    with open(path) as f:
        data = json.load(f)
    if isinstance(data, list):
        raw = data
    elif isinstance(data, dict):
        raw = data.get("listOfUrl") or data.get("urls") or []
    else:
        raw = []
    seen, urls = set(), []
    for url in raw:
        if url and url not in seen:
            seen.add(url)
            urls.append(url)
    return urls


# --------------------------------------------------------------------------
# cross-batch ledger (global)
# --------------------------------------------------------------------------
class Ledger:
    """Append-only log across all datasets — every card touched + link written.
    Used to detect a card UID or URL that has been seen in any previous run."""

    HEADER = ["Timestamp", "Dataset", "Card_UID", "Tag_Type",
              "URL", "Intent_ID", "Action"]

    def __init__(self, path=None):
        self.path = path or os.path.join(OUTPUT_DIR, "ledger.csv")
        self.rows = []
        self.by_uid = {}
        self.by_url = {}
        self._load()

    def _load(self):
        if not os.path.exists(self.path):
            return
        import csv
        try:
            with open(self.path, newline="", encoding="utf-8") as f:
                for row in csv.DictReader(f):
                    self.rows.append(row)
                    self._index(row)
        except Exception:
            pass

    def _index(self, row):
        uid = row.get("Card_UID") or ""
        url = row.get("URL") or ""
        if uid:
            self.by_uid.setdefault(uid, []).append(row)
        if url:
            self.by_url.setdefault(url, []).append(row)

    def append(self, dataset, uid, tag_type, url, action):
        row = {"Timestamp": now(), "Dataset": dataset,
               "Card_UID": uid or "", "Tag_Type": tag_type or "",
               "URL": url or "",
               "Intent_ID": intent_id(url) if url else "",
               "Action": action}
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        import csv
        is_new = not os.path.exists(self.path)
        with open(self.path, "a", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=self.HEADER)
            if is_new:
                w.writeheader()
            w.writerow(row)
        self.rows.append(row)
        self._index(row)

    def _summary(self, rows, current_dataset, noun):
        if not rows:
            return None
        counts = {}
        for r in rows:
            counts[r["Dataset"]] = counts.get(r["Dataset"], 0) + 1
        parts = ", ".join("%s:%d" % (d, n) for d, n in counts.items())
        cross = any(d != current_dataset for d in counts)
        tag = "!! CROSS-BATCH" if cross else "history"
        n = len(rows)
        return "%s: %s seen %d time%s before (%s)" % (
            tag, noun, n, "" if n == 1 else "s", parts)

    def summary_for_uid(self, uid, current_dataset=None):
        return self._summary(self.by_uid.get(uid, []), current_dataset, "card")

    def summary_for_url(self, url, current_dataset=None):
        return self._summary(self.by_url.get(url, []), current_dataset, "link")


# --------------------------------------------------------------------------
# progress tracking + output files
# --------------------------------------------------------------------------
class Tracker:
    """Holds run state and writes the output files (state / CSV / report)."""

    def __init__(self, urls, dataset, ledger=None):
        self.urls = urls
        self.url_set = set(urls)
        self.dataset = dataset
        self.ledger = ledger
        self.state_file = os.path.join(OUTPUT_DIR, "%s_state.json" % dataset)
        self.csv_file = os.path.join(OUTPUT_DIR, "%s_cards.csv" % dataset)
        self.report_file = os.path.join(OUTPUT_DIR, "%s_report.json" % dataset)
        self.state = self._load()

    def _load(self):
        state = None
        if os.path.exists(self.state_file):
            try:
                with open(self.state_file) as f:
                    state = json.load(f)
            except Exception:
                state = None
        if state is None:
            state = {"dataset": self.dataset, "session_start": now(),
                     "urls": {}, "cards": {}, "scans": []}
        state.setdefault("urls", {})
        state.setdefault("cards", {})
        state.setdefault("scans", [])
        # Keep state in sync with the current URL list.
        for url in self.urls:
            state["urls"].setdefault(
                url, {"status": "pending", "card_uid": None,
                      "intent_id": intent_id(url)})
        return state

    # --- queries ----------------------------------------------------------
    def next_pending(self):
        """First URL (in file order) not yet assigned to a card."""
        for url in self.urls:
            if self.state["urls"][url]["card_uid"] is None:
                return url
        return None

    def owner_of(self, url):
        return self.state["urls"].get(url, {}).get("card_uid")

    def card_url(self, uid):
        return self.state["cards"].get(uid, {}).get("url")

    def remaining(self):
        return sum(1 for u in self.urls
                   if self.state["urls"][u]["card_uid"] is None)

    # --- mutations --------------------------------------------------------
    def assign(self, url, uid, card_info, method):
        self.state["urls"][url].update({
            "status": "completed", "card_uid": uid,
            "written_at": now(), "method": method})
        self.state["cards"][uid] = {
            "url": url, "intent_id": intent_id(url),
            "tag_type": card_info.get("tag_type", ""),
            "method": method, "written_at": now()}
        self.save()
        self.ledger_log(card_info, url, method)

    def ledger_log(self, info, url, action):
        """Append one row to the global ledger, if a ledger is attached."""
        if self.ledger is not None:
            self.ledger.append(self.dataset, info.get("uid", "") or "",
                               info.get("tag_type", "") or "",
                               url, action)

    def log_scan(self, info, action):
        self.state["scans"].append({
            "uid": info["uid"], "tag_type": info["tag_type"],
            "had_data": not info["blank"], "url_found": info["url"],
            "action": action, "at": now()})
        self.save()

    def save(self):
        os.makedirs(OUTPUT_DIR, exist_ok=True)
        with open(self.state_file, "w") as f:
            json.dump(self.state, f, indent=2)
        self._export_csv()
        self._export_report()

    # --- output files -----------------------------------------------------
    def _rows(self):
        rows = []
        for i, url in enumerate(self.urls, 1):
            u = self.state["urls"][url]
            uid = u["card_uid"]
            card = self.state["cards"].get(uid or "", {})
            rows.append({"n": i, "url": url, "intent": u.get("intent_id", ""),
                         "status": u["status"], "uid": uid or "",
                         "tag_type": card.get("tag_type", ""),
                         "method": u.get("method", ""),
                         "at": u.get("written_at", "")})
        return rows

    def _export_csv(self):
        import csv
        with open(self.csv_file, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["URL_Number", "Intent_ID", "Full_URL", "Status",
                        "Card_UID", "Tag_Type", "Method", "Timestamp"])
            for r in self._rows():
                w.writerow(["URL_%02d" % r["n"], r["intent"], r["url"],
                            r["status"].upper(), r["uid"], r["tag_type"],
                            r["method"], r["at"]])

    def _export_report(self):
        rows = self._rows()
        done = [r for r in rows if r["status"] == "completed"]
        uids = [r["uid"] for r in done if r["uid"]]
        report = {
            "dataset": self.dataset,
            "generated_at": now(),
            "summary": {
                "total_urls": len(rows),
                "completed": len(done),
                "pending": len(rows) - len(done),
                "unique_cards": len(set(uids)),
                "all_unique": len(set(uids)) == len(done)},
            "urls": rows,
            "cards": self.state["cards"],
            "recent_scans": self.state["scans"][-25:]}
        with open(self.report_file, "w") as f:
            json.dump(report, f, indent=2)


# --------------------------------------------------------------------------
# NFC / ACR122U operations
# --------------------------------------------------------------------------
def find_reader():
    """Return (Reader, name) if a reader device is connected, else (None, None)."""
    try:
        reader = nfc.Reader()
        return reader, str(reader.reader_name)
    except error.NoReader:
        return None, None
    except Exception:
        return None, None


def reader_firmware(reader):
    """Best-effort ACR122U firmware string — proves the reader chip responds."""
    try:
        fw = reader.firmware_version()
        if fw:
            return bytes(fw).decode("ascii", errors="replace").strip()
    except Exception:
        pass
    return None


def wait_for_reader():
    """Block until the reader device is connected. Returns its name."""
    warned = False
    while True:
        reader, name = find_reader()
        if reader is not None:
            return name
        if not warned:
            print("  device: NOT CONNECTED — plug in the ACR122U reader...")
            warned = True
        time.sleep(1.5)


def check_device():
    """Startup stage: confirm the reader device is connected before writing."""
    print("\n[device check] looking for the NFC reader...")
    name = wait_for_reader()
    if name and "ACR122" not in name.upper():
        print("  device: CONNECTED, but '%s' is not an ACR122U — continuing" % name)
    else:
        print("  device: CONNECTED  [%s]" % name)
    return name


def check_device_report():
    """One-shot device readiness check (for --check). Returns an exit code."""
    reader, name = find_reader()
    if reader is None:
        print("device: NOT CONNECTED — plug in the ACR122U reader")
        return 1
    print("device: CONNECTED  [%s]" % name)
    if name and "ACR122" not in name.upper():
        print("  note: this is not an ACR122U")
    try:
        reader.connect()
        fw = reader_firmware(reader)
        print("device: READY TO WRITE%s" % ((" (firmware %s)" % fw) if fw else ""))
    except Exception:
        print("device: connected — no card on the reader yet")
    return 0


def wait_for_card():
    """Ensure the reader is connected, then block until a card can be read.

    Returns a connected Reader. Recovers if the reader is unplugged mid-run."""
    while True:
        reader, _ = find_reader()
        if reader is None:
            print("  device: DISCONNECTED — reconnect the ACR122U reader...")
            wait_for_reader()
            print("  device: reconnected")
            continue
        try:
            reader.connect()
            return reader
        except Exception:
            time.sleep(0.4)  # reader present, no card yet


def wait_for_removal():
    """Block until the card is lifted off the reader."""
    while True:
        try:
            reader = nfc.Reader()
            reader.connect()
            reader.get_uid()
        except Exception:
            return
        time.sleep(0.5)


def detect_tag_type(cc):
    """Identify the NTAG variant from the Capability Container (page 3)."""
    if not cc or cc[0] != 0xE1:
        return "Unformatted"
    return {0x12: "NTAG213", 0x3E: "NTAG215",
            0x6D: "NTAG216"}.get(cc[2], "NTAG21x")


def read_card(reader):
    """Read UID, tag type and any stored NDEF URL from the card."""
    uid = reader.get_uid()
    uid_hex = ":".join("%02X" % b for b in uid)
    try:
        cc = reader.read_binary_blocks(3, 4)
    except Exception:
        cc = [0, 0, 0, 0]
    memory = []
    for page in USER_PAGES:
        try:
            memory += reader.read_binary_blocks(page, 4)
        except Exception:
            break
    return {"uid": uid_hex,
            "tag_type": detect_tag_type(cc),
            "memory": memory,
            "url": ndef.decode_uri(memory),
            "blank": (not memory) or all(b == 0 for b in memory)}


def clean_card(reader):
    """Zero out the NDEF user-memory pages (format the card)."""
    for page in USER_PAGES:
        try:
            reader.update_binary_blocks(page, 4, [0x00, 0x00, 0x00, 0x00])
        except Exception:
            break


def write_url(reader, url, tag_type):
    """Clean the card, ensure it is NDEF-formatted, then write the URL."""
    clean_card(reader)
    try:
        cc = reader.read_binary_blocks(3, 4)
    except Exception:
        cc = [0, 0, 0, 0]
    if not cc or cc[0] != 0xE1:  # blank card — write a Capability Container
        reader.update_binary_blocks(
            3, 4, NTAG_CC.get(tag_type, NTAG_CC["NTAG216"]))
    data = ndef.encode_url(url)
    for i in range(0, len(data), 4):
        reader.update_binary_blocks(4 + i // 4, 4, data[i:i + 4])
    return data


def validate(reader, url):
    """Read the card back and confirm it now holds exactly `url`."""
    after = read_card(reader)
    return after["url"] == url, after


# --------------------------------------------------------------------------
# per-card decision logic
# --------------------------------------------------------------------------
def do_write(tracker, reader, info, url, method):
    """Write a URL to the card and verify it. Returns (ok, action)."""
    print("  writing  %s" % url)
    write_url(reader, url, info["tag_type"])
    ok, after = validate(reader, url)
    if ok:
        merged = dict(info, tag_type=after["tag_type"])
        tracker.assign(url, info["uid"], merged, method)
        print("  OK  verified on card %s  (%s)" % (info["uid"], after["tag_type"]))
        return True, "wrote %s (%s)" % (intent_id(url), method)
    print("  FAIL  read-back verification did not match")
    tracker.ledger_log(info, url, "issue:verify-failed")
    return False, "write failed"


def handle_card(tracker, reader, info):
    """Classify the tapped card and act. Returns (ok, action_description).

    ok is False when the card needs to be presented again to retry."""
    uid, content = info["uid"], info["url"]

    # Cross-batch / repeat-use history (from the global ledger).
    if tracker.ledger is not None:
        msg = tracker.ledger.summary_for_uid(uid, tracker.dataset)
        if msg:
            print("  %s" % msg)
        if content:
            msg = tracker.ledger.summary_for_url(content, tracker.dataset)
            if msg:
                print("  %s" % msg)

    # 1. This physical card is already bound to one of our URLs.
    bound = tracker.card_url(uid)
    if bound:
        if content == bound:
            print("  already done — card holds %s" % intent_id(bound))
            tracker.ledger_log(info, bound, "already-done")
            return True, "already done (%s)" % intent_id(bound)
        print("  card lost its data — restoring %s" % intent_id(bound))
        return do_write(tracker, reader, info, bound, "repaired")

    # 2. Card carries a URL from our list.
    if content in tracker.url_set:
        owner = tracker.owner_of(content)
        if owner is None:
            # First card to carry this URL — claim it, no rewrite needed.
            ok, _ = validate(reader, content)
            if ok:
                tracker.assign(content, uid, info, "claimed")
                print("  claimed existing link %s (no rewrite)" % intent_id(content))
                return True, "claimed %s" % intent_id(content)
            print("  could not verify the card")
            tracker.ledger_log(info, content, "issue:verify-failed")
            return False, "verify failed"
        if owner == uid:
            print("  already done — card holds %s" % intent_id(content))
            tracker.ledger_log(info, content, "already-done")
            return True, "already done (%s)" % intent_id(content)
        # DUPLICATE — this URL already belongs to a different card.
        print("  DUPLICATE — %s is already on card %s" % (intent_id(content), owner))
        target = tracker.next_pending()
        if target is None:
            clean_card(reader)
            print("  cleaned duplicate card, left blank (all links assigned)")
            tracker.ledger_log(info, None, "cleaned-duplicate")
            return True, "cleaned duplicate (no pending)"
        print("  cleaning duplicate and writing next link %s" % intent_id(target))
        return do_write(tracker, reader, info, target, "duplicate_rewrite")

    # 3. Blank card, or carrying data not from our list.
    target = tracker.next_pending()
    if target is None:
        if not info["blank"]:
            clean_card(reader)
            print("  cleaned foreign card (all links assigned)")
            tracker.ledger_log(info, None, "cleaned-foreign")
            return True, "cleaned foreign (no pending)"
        print("  blank card — all links already assigned")
        tracker.ledger_log(info, None, "idle")
        return True, "idle (no pending)"
    return do_write(tracker, reader, info, target, "written")


# --------------------------------------------------------------------------
# main loop
# --------------------------------------------------------------------------
def print_card_details(info):
    print("  card details:")
    print("    UID      : %s" % info["uid"])
    print("    Tag type : %s" % info["tag_type"])
    print("    State    : %s" % ("blank" if info["blank"] else "has data"))
    print("    NDEF URL : %s" % (info["url"] or "(none)"))


def print_status(tracker):
    rows = tracker._rows()
    done = [r for r in rows if r["status"] == "completed"]
    uids = set(r["uid"] for r in done if r["uid"])
    print("dataset       : %s" % tracker.dataset)
    print("completed     : %d / %d" % (len(done), len(rows)))
    print("unique cards  : %d" % len(uids))
    print("all unique    : %s" % ("yes" if len(uids) == len(done) else "NO"))
    for r in rows:
        mark = "OK" if r["status"] == "completed" else "  "
        print("  [%s] URL_%02d  %-14s  %s" % (mark, r["n"], r["intent"], r["uid"]))


def run(tracker):
    print("=" * 62)
    print("  DOPE NFC WRITER  —  read -> write -> validate")
    print("  one unique link per card; duplicates are cleaned & rewritten")
    print("=" * 62)

    check_device()  # stage 1: confirm the reader device is connected

    announced_done = False
    ready_confirmed = False
    while True:
        try:
            pending = tracker.remaining()
            total = len(tracker.urls)
            print("\nprogress: %d/%d cards written" % (total - pending, total))
            if pending == 0 and not announced_done:
                announced_done = True
                print("all links assigned — dedup mode: tap any card to check;")
                print("duplicates get cleaned. Press Ctrl+C to stop.")
            nxt = tracker.next_pending()
            if nxt:
                print("next link to write: %s" % intent_id(nxt))
            print("tap a card on the reader...")

            reader = wait_for_card()

            if not ready_confirmed:  # stage 2: reader responds — ready to write
                fw = reader_firmware(reader)
                print("  device: READY TO WRITE%s"
                      % ((" (firmware %s)" % fw) if fw else ""))
                ready_confirmed = True

            try:
                info = read_card(reader)
                print_card_details(info)
                ok, action = handle_card(tracker, reader, info)
                tracker.log_scan(info, action)
            except Exception as exc:
                # card moved mid-operation, comms glitch, bad card, etc.
                ok, action = False, "issue: %s" % exc
                print("  problem while talking to the card: %s" % exc)
                tracker.log_scan(
                    {"uid": "?", "tag_type": "?", "blank": True, "url": None},
                    action)

            if ok:
                print("  remove the card...")
            else:
                print("")
                print("  !! ISSUE — card was not written.")
                print("  !! Place the card on the reader AGAIN to retry this link.")
            wait_for_removal()
        except KeyboardInterrupt:
            raise
        except Exception as exc:
            print("  unexpected error: %s — retrying in 1s" % exc)
            time.sleep(1)


def main():
    ap = argparse.ArgumentParser(description="Dope NFC Writer (ACR122U)")
    ap.add_argument("-i", "--input", default=DEFAULT_INPUT,
                    help="JSON file of URLs (default: data/urls.json)")
    ap.add_argument("--reset", action="store_true",
                    help="discard saved state for this dataset and start fresh")
    ap.add_argument("--status", action="store_true",
                    help="print progress from saved state and exit")
    ap.add_argument("--check", action="store_true",
                    help="check the reader device is connected/ready and exit")
    args = ap.parse_args()

    if args.check:
        sys.exit(check_device_report())

    if not os.path.exists(args.input):
        print("input file not found: %s" % args.input)
        sys.exit(1)

    urls = load_urls(args.input)
    if not urls:
        print("no URLs found in %s" % args.input)
        sys.exit(1)

    dataset = os.path.splitext(os.path.basename(args.input))[0]
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    if args.reset:
        for name in ("%s_state.json", "%s_cards.csv", "%s_report.json"):
            path = os.path.join(OUTPUT_DIR, name % dataset)
            if os.path.exists(path):
                os.remove(path)
        print("state reset for dataset '%s'." % dataset)

    ledger = Ledger()
    tracker = Tracker(urls, dataset, ledger=ledger)
    print("loaded %d unique URLs from %s" % (len(urls), args.input))
    print("output -> %s/%s_*" % (OUTPUT_DIR, dataset))
    print("ledger -> %s  (%d prior entries)" % (ledger.path, len(ledger.rows)))

    if args.status:
        print_status(tracker)
        return

    tracker.save()  # ensure output files exist before any card is tapped
    try:
        run(tracker)
    except KeyboardInterrupt:
        print("\n\nstopped — progress saved.\n")
        print_status(tracker)


if __name__ == "__main__":
    main()
