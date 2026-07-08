#!/bin/bash
# Dope NFC Writer - setup + run
# Creates a local venv on first run, installs pyscard, then runs the writer.
set -e
cd "$(dirname "$0")"

# pyscard's prebuilt wheels are broken on macOS system Python 3.9 — prefer a
# Homebrew Python 3.11/3.12 when available.
pick_python() {
  for c in \
    /opt/homebrew/opt/python@3.12/bin/python3.12 \
    /opt/homebrew/opt/python@3.11/bin/python3.11 \
    python3.12 python3.11 python3; do
    if command -v "$c" >/dev/null 2>&1; then echo "$c"; return; fi
  done
}

if [ ! -d venv ]; then
  PY="$(pick_python)"
  echo "Creating virtual environment with: $PY"
  "$PY" -m venv venv
  ./venv/bin/pip install --quiet --upgrade pip
  echo "Installing dependencies (pyscard)..."
  ./venv/bin/pip install --quiet -r requirements.txt
fi

exec ./venv/bin/python src/dope_writer.py "$@"
