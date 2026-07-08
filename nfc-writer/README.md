# Dope NFC Writer

Batch-writes payment URLs onto **NTAG213/215/216** cards using an **ACR122U**
USB reader. Each card receives one unique `dopepay.me` link as an NDEF URI
record, so a phone opens the payment link on tap.

Python tool, based on the `nfc-writer-clean` reference. Uses the vendored
`py122u` ACR122U driver (`src/py122u/`) on top of `pyscard`.

## Flow

```
DEVICE CHECK  ->  [per card]  READ -> classify -> (clean if needed) -> WRITE -> VALIDATE
```

- **Device check** — on startup the tool confirms the ACR122U reader is
  connected; the first card also confirms the reader responds ("READY TO
  WRITE"). If the reader is unplugged mid-run it waits for reconnection.
  Run `./run.sh --check` any time for a one-shot readiness check.
- **Unique data only** — each URL is written to exactly one physical card; the
  next pending link is always the first unwritten one.
- **Duplicate handling** — if a tapped card already holds a URL that belongs to
  a *different* card, the card is **cleaned (formatted)** and the **next pending
  link is written** to it.
- **Retry on any issue** — if a write fails verification or the card is moved
  mid-operation, the tool reports the problem and asks you to **place the card
  on the reader again**; the same link is retried.
- **Card details** — UID, tag type, current state and stored URL are printed
  for every card and saved to the output files.
- **Resumable** — progress is saved after every card; stop and re-run any time.
- **Cross-batch ledger** — `output/ledger.csv` is a single global log appended
  by every run. If a tapped card UID or scanned URL has been touched in any
  prior batch the tool prints a `!! CROSS-BATCH` warning before deciding, so
  re-used cards or links are obvious at scan time.

## Setup & run

```bash
cd nfc-writer
./run.sh                                          # first run creates venv + installs pyscard
./run.sh --check                                  # check the reader is connected/ready, then exit
./run.sh --input data/urls-2026-05-24.json        # use a dated batch file
./run.sh --input data/urls-2026-05-24.json --status   # progress for that batch
./run.sh --input data/urls-2026-05-24.json --reset    # discard that batch's state, start fresh
```

Use a separate **dated input file per batch** (e.g. `data/urls-YYYY-MM-DD.json`)
so each batch has its own `*_state.json` / `*_cards.csv` / `*_report.json`,
while `output/ledger.csv` still ties everything together across batches.

Plug in the ACR122U first. macOS ships the PC/SC stack; no driver needed.
If `pyscard` fails to build, install the toolchain: `xcode-select --install`
(and, if needed, `brew install swig`).

## Input

`data/urls.json` — accepts any of:

```json
{ "listOfUrl": ["https://dopepay.me?intentId=abc", "..."] }
{ "urls": ["..."] }
["https://dopepay.me?intentId=abc", "..."]
```

Duplicate URLs in the input are removed automatically.

## Output (in `output/`, per dataset)

| File                      | Contents                                       |
|---------------------------|------------------------------------------------|
| `<dataset>_state.json`    | Full state — URLs, card bindings, scan history |
| `<dataset>_cards.csv`     | Card ledger: URL ↔ card UID ↔ tag type         |
| `<dataset>_report.json`   | Summary + per-URL + per-card details           |
| `ledger.csv` *(global)*   | Append-only across **all** batches — every card UID and URL ever touched, with timestamp, dataset, tag type and action |

`<dataset>` is the input filename, e.g. `urls-2026-05-24.json` -> `urls-2026-05-24_state.json`.
`ledger.csv` is shared across all datasets, so use it to spot any card or
link that shows up in more than one batch.

`ledger.csv` columns: `Timestamp, Dataset, Card_UID, Tag_Type, URL, Intent_ID, Action`.
Common `Action` values: `written`, `claimed`, `repaired`, `duplicate_rewrite`,
`already-done`, `cleaned-duplicate`, `cleaned-foreign`, `idle`,
`issue:verify-failed`.

## Project layout

```
nfc-writer/
├── src/
│   ├── dope_writer.py   # main writer + decision logic
│   ├── ndef.py          # NDEF URI encode/decode
│   └── py122u/          # vendored ACR122U driver
├── data/urls.json       # input URLs
├── output/              # generated reports (git-ignored)
├── requirements.txt
└── run.sh
```

## Troubleshooting

- **No reader detected** — replug the ACR122U; it must appear in
  *System Information > USB*.
- **`pyscard` build fails** — `xcode-select --install`, then re-run `./run.sh`.
- **Read-back mismatch** — the card was moved mid-write. Keep it flat on the
  reader until told to remove it; re-tap to retry.
- The ACR122U beeps on every poll; that is normal.
