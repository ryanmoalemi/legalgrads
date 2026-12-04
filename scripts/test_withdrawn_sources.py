#!/usr/bin/env python3
"""Fail if a withdrawn source is published.

Louisiana: the earlier interim download used Louisiana Attorney Disciplinary Board internal record
IDs as if they were bar roll numbers. Those listings are withdrawn and must not return until an
official bar roll number is on the record. See data-import/GROK-HANDOFF-2026-11-03.txt.
Usage: python3 scripts/test_withdrawn_sources.py [--output out]
"""
import json
import sys
from pathlib import Path

from import_directory_profiles import withdrawn_louisiana

ROOT = Path(__file__).resolve().parent.parent


def main():
    bad = []
    for name in ("unclaimed-ca.json", "unclaimed-added.json"):
        for p in json.loads((ROOT / "src/data" / name).read_text(encoding="utf-8")):
            if withdrawn_louisiana(p):
                bad.append(f"{name}: {p.get('state')}/{p.get('city')}/{p.get('slug')}")
    directory = json.loads((ROOT / "public/data/unclaimed-directory.json").read_text(encoding="utf-8"))
    bad += [f"directory: {row.get('u')}" for row in directory if str(row.get("s") or "").upper() == "LA"]
    assert withdrawn_louisiana({"stateCode": "LA", "barNumber": "12345", "sourceAuthority": "Louisiana Attorney Disciplinary Board"})
    assert not withdrawn_louisiana({"stateCode": "NY", "barNumber": "12345"})
    if "--output" in sys.argv:
        out = ROOT / sys.argv[sys.argv.index("--output") + 1]
        if (out / "attorneys" / "la").exists():
            bad.append("out/attorneys/la exists")
        for part in (out / "sitemap").glob("*.xml"):
            if "/attorneys/la/" in part.read_text(encoding="utf-8"):
                bad.append(f"{part.name} lists /attorneys/la/")
    if bad:
        raise SystemExit("Withdrawn Louisiana listings are published:\n" + "\n".join(bad[:20]))
    print("withdrawn sources ok (0 Louisiana interim listings)")


if __name__ == "__main__":
    main()
