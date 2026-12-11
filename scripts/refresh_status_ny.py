#!/usr/bin/env python3
"""Refresh license status for every listed New York profile from the free
NYS Attorney Registrations open dataset (data.ny.gov, Socrata id eqw2-r5nb),
matched on registration number.

  refresh_status_ny.py [--date "Dec 10, 2026"] [--write] [--out DIR]

Active registrations (Currently registered, Due to reregister) get their status
text and "Status checked" date updated. Anything else (Delinquent, Resigned,
Suspended, Deceased, Disbarred, not in the dataset) goes to ny-not-active.csv and
the profile is left untouched for a person to decide. Without --write nothing in
the repo changes. About 60 small API requests, one per second.
"""
import argparse
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

from status_refresh_common import DEFAULT_OUT, load_files, profile_url, profiles_for, save_file, today_label, write_csv

API = "https://data.ny.gov/resource/eqw2-r5nb.json"
RECORD = API + "?registration_number="
ACTIVE = {"Currently registered", "Due to reregister within 30 days of birthday"}
UA = "LegalgradsDirectoryBot/1.0 (+https://legalgrads.com)"
BATCH = 400


def fetch_status(bars):
    found = {}
    bars = sorted(bars)
    for i in range(0, len(bars), BATCH):
        chunk = bars[i:i + BATCH]
        where = "registration_number in(" + ",".join(f"'{b}'" for b in chunk) + ")"
        q = urllib.parse.urlencode({"$select": "registration_number,status", "$where": where, "$limit": 5000})
        req = urllib.request.Request(f"{API}?{q}", headers={"User-Agent": UA})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    rows = json.load(r)
                break
            except Exception as e:  # noqa: BLE001
                if attempt == 3:
                    raise
                print(f"batch {i // BATCH}: {e}; retrying", flush=True)
                time.sleep(10 * (attempt + 1))
        for r in rows:
            found[r["registration_number"]] = r.get("status", "")
        time.sleep(1)
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", default="")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()
    label = args.date or today_label()
    files = load_files()
    listed = list(profiles_for(files, "NY"))
    status = fetch_status({p["barNumber"] for _, _, p in listed})
    stats = {"listed": len(listed), "confirmedActive": 0, "statusTextChanged": 0, "notActive": 0}
    report, touched = [], set()
    for name, _, p in listed:
        new = status.get(p["barNumber"])
        if new in ACTIVE:
            stats["confirmedActive"] += 1
            if p.get("status") != new:
                stats["statusTextChanged"] += 1
            if p.get("status") != new or p.get("lastVerified") != label:
                p["status"], p["lastVerified"] = new, label
                touched.add(name)
        else:
            stats["notActive"] += 1
            report.append({"state": "NY", "name": p["name"], "bar_number": p["barNumber"], "url": profile_url(p),
                           "listed_status": p.get("status", ""), "new_status": new or "Not in NY dataset",
                           "checked_on": label, "source_url": RECORD + p["barNumber"]})
    by_status = {}
    for row in report:
        by_status[row["new_status"]] = by_status.get(row["new_status"], 0) + 1
    write_csv(args.out / "ny-not-active.csv", sorted(report, key=lambda x: (x["new_status"], x["name"])))
    result = {**stats, "notActiveByStatus": by_status, "checkedOn": label}
    (args.out / "ny-refresh-report.json").write_text(json.dumps(result, indent=1) + "\n")
    if args.write:
        for name in touched:
            save_file(name, files[name])
    print(json.dumps({**result, "wrote": sorted(touched) if args.write else []}, indent=1))


if __name__ == "__main__":
    main()
