"""Shared helpers for the license status refresh scripts (refresh_status_ny.py, refresh_status_ca.py).

Rules: never remove or hide a profile here. Active matches get their status text
and "Status checked" date updated. Anything no longer active is only reported
in a CSV so a person can decide. Suppressed profiles are skipped entirely.
"""
import csv
import datetime
import json
from pathlib import Path

from suppression import is_suppressed, load_suppressed

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data"
FILES = ("unclaimed-ca.json", "unclaimed-added.json")
DEFAULT_OUT = Path("/workspace/legalgrads-status-refresh")
CSV_FIELDS = ["state", "name", "bar_number", "url", "listed_status", "new_status", "checked_on", "source_url"]


def today_label(d=None):
    d = d or datetime.date.today()
    return f"{d.strftime('%b')} {d.day}, {d.year}"


def load_files():
    return {name: json.loads((DATA / name).read_text(encoding="utf-8")) for name in FILES}


def save_file(name, rows):
    (DATA / name).write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def profiles_for(files, state_code):
    """Yield (file name, index, profile) for listed, non-suppressed profiles of one state."""
    suppressed = load_suppressed()
    for name, rows in files.items():
        for i, p in enumerate(rows):
            if p.get("stateCode") == state_code and not is_suppressed(p, suppressed):
                yield name, i, p


def profile_url(p):
    return f"https://legalgrads.com/attorneys/{p['state']}/{p['city']}/{p['slug']}/"


def write_csv(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, CSV_FIELDS)
        w.writeheader()
        w.writerows(rows)
