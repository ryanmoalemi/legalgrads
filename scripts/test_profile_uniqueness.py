#!/usr/bin/env python3
"""Every attorney has one page: no state+bar number or URL appears twice, and the
directory JSON lists exactly the profiles in unclaimed-ca.json and unclaimed-added.json."""
import json
from pathlib import Path

from import_directory_profiles import directory_row

ROOT = Path(__file__).resolve().parent.parent
ca = json.loads((ROOT / "src/data/unclaimed-ca.json").read_text(encoding="utf-8"))
added = json.loads((ROOT / "src/data/unclaimed-added.json").read_text(encoding="utf-8"))
directory = json.loads((ROOT / "public/data/unclaimed-directory.json").read_text(encoding="utf-8"))

keys = [(p["stateCode"], p["barNumber"]) for p in ca + added]
dupes = {k for k in keys if keys.count(k) > 1} if len(keys) != len(set(keys)) else set()
assert not dupes, f"duplicate state+bar numbers: {sorted(dupes)[:10]}"
urls = [f"/attorneys/{p['state']}/{p['city']}/{p['slug']}/" for p in ca + added]
assert len(urls) == len(set(urls)), "duplicate profile URLs"
expected = sorted((directory_row(p) for p in ca + added), key=lambda r: (r["s"], r["id"]))
got = sorted(directory, key=lambda r: (r["s"], r["id"]))
assert got == expected, f"directory out of sync: {len(got)} rows vs {len(expected)} profiles"
print(f"profile uniqueness ok ({len(keys)} profiles, {len(ca)} California roster rows)")
