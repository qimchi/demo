"""
NDEF URI encoding/decoding for NFC Forum Type 2 tags (NTAG213/215/216).

A URL is stored as a single NDEF URI record, wrapped in an NDEF-Message TLV
block and zero-padded to a 4-byte page boundary so it can be written starting
at NTAG page 4 (the first user-memory page).
"""

# NFC Forum URI Record Type Definition — abbreviation table.
# The index is the "URI identifier code" byte stored on the tag.
URI_PREFIXES = [
    "",              # 0x00 — no abbreviation
    "http://www.",   # 0x01
    "https://www.",  # 0x02
    "http://",       # 0x03
    "https://",      # 0x04
]


def encode_uri_record(url):
    """Encode a URL as one NDEF URI record (returns a list of byte ints)."""
    code, prefix_len = 0, 0
    for i in range(1, len(URI_PREFIXES)):
        prefix = URI_PREFIXES[i]
        if url.startswith(prefix) and len(prefix) > prefix_len:
            code, prefix_len = i, len(prefix)

    body = list(url[prefix_len:].encode("utf-8"))
    payload = [code] + body
    if len(payload) > 0xFF:
        raise ValueError("URL too long for a short NDEF record: %s" % url)

    # 0xD1 = MB|ME|SR flags, TNF=0x01 (well-known). Type length 1, type 'U'.
    return [0xD1, 0x01, len(payload), 0x55] + payload


def build_ndef_tlv(record):
    """Wrap a record in a Type 2 TLV block, padded to a 4-byte page boundary."""
    tlv = [0x03, len(record)] + record + [0xFE]
    while len(tlv) % 4 != 0:
        tlv.append(0x00)
    return tlv


def encode_url(url):
    """URL -> page-aligned byte list, ready to write from NTAG page 4."""
    return build_ndef_tlv(encode_uri_record(url))


def decode_uri(memory):
    """Decode user memory (bytes starting at page 4); return the URL or None."""
    i, n = 0, len(memory)
    while i + 1 < n:
        tag = memory[i]
        if tag == 0x00:        # NULL TLV — skip
            i += 1
            continue
        if tag == 0xFE:        # Terminator TLV — end of data
            return None
        length = memory[i + 1]
        val_start = i + 2
        if length == 0xFF:     # 3-byte length form
            length = (memory[i + 2] << 8) | memory[i + 3]
            val_start = i + 4
        if tag == 0x03:        # NDEF-Message TLV
            return _parse_uri_record(memory[val_start:val_start + length])
        i = val_start + length  # skip any other TLV
    return None


def _parse_uri_record(rec):
    if len(rec) < 4:
        return None
    tnf = rec[0] & 0x07
    short = bool(rec[0] & 0x10)
    type_len = rec[1]
    if short:
        payload_len, off = rec[2], 3
    else:
        payload_len = (rec[3] << 24) | (rec[4] << 16) | (rec[5] << 8) | rec[6]
        off = 6
    rtype = rec[off:off + type_len]
    off += type_len
    payload = rec[off:off + payload_len]
    if tnf == 0x01 and rtype == [0x55] and payload:
        code = payload[0]
        prefix = URI_PREFIXES[code] if code < len(URI_PREFIXES) else ""
        return prefix + bytes(payload[1:]).decode("utf-8", errors="replace")
    return None
