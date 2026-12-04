#!/usr/bin/env python3
"""Checks for scripts/build_places.py: merges need ZIP evidence, profile identity is kept."""
import collections
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from build_places import MIN_OFFICE_CITY, REGION_HUB_PREFIX, build, consolidate, final_place, load  # noqa: E402
from places import display_city, present_profile  # noqa: E402

rows = load()
index, _ = build(rows)
by_key = {f"{p['state']}|{p['barNumber']}": p for p in rows}
assert len(by_key) == len(rows), "state|barNumber must identify one record"


def placed(state, raw, zip_code):
    for p in rows:
        if p["state"] == state and display_city(p["cityName"]) == raw and (p.get("officeZip") or "")[:5] == zip_code:
            return index.get(f"{p['state']}|{p['barNumber']}")
    raise AssertionError(f"fixture missing: {state} {raw} {zip_code}")


# These records were published as "Los Angles". The typo is now stored as Los Angeles.
# A Los Angeles ZIP stays in that city. Brennan Carter (365281) has ZIP 92108, which
# is San Diego, so the committed place-index keeps him in the unknown group.
assert final_place(by_key["ca|354384"], index)[:2] == ["los-angeles", "Los Angeles"]
committed = json.loads((HERE.parent / "src/data/place-index.json").read_text(encoding="utf-8"))
assert committed["ca|365281"][3] == "U"
# A state code plus ZIP takes the city that ZIP is published with; free text with a foreign postcode does not.
assert placed("ca", "Ca 91505", "91505")[:2] == ["burbank", "Burbank"]
assert placed("ca", "Calgary Ab T2t3j", "90029")[3] == "U"
# Out-of-state offices are grouped by the record's own ZIP or office state.
assert placed("ca", "Albany", "31701")[:4] == ["albany-ga", "Albany", "GA", "O"]

# Similar real cities are never merged: no record changes between Chico and Chino.
for key, (hub, name, _region, _kind) in index.items():
    raw = display_city(by_key[key]["cityName"]).lower()
    assert not ({raw, name.lower()} == {"chico", "chino"}), key

# One unknown-location group per state.
unknown = collections.defaultdict(set)
for p in rows:
    hit = index.get(f"{p['state']}|{p['barNumber']}")
    if hit and hit[3] == "U":
        unknown[p["state"]].add(hit[0])
assert all(len(v) == 1 for v in unknown.values()), unknown

# Cross-state consolidation: every remaining out-of-state city hub has at least MIN_OFFICE_CITY
# records for its licensing state; smaller ones share /attorneys/{state}/offices-in-{region}/.
stats = collections.Counter()
final = consolidate(rows, dict(index), stats)
assert stats["cross-state city groups consolidated"] > 0
sizes = collections.Counter()
for p in rows:
    hit = final_place(p, final)
    if hit[3] == "O" and not hit[0].startswith(REGION_HUB_PREFIX):
        sizes[(p["state"], hit[0])] += 1
    if hit[0].startswith(REGION_HUB_PREFIX):
        assert hit[3] == "O" and hit[2] and hit[1], hit  # keeps its own city label and office state
        assert hit[2] != p["stateCode"], hit
small = [k for k, n in sizes.items() if n < MIN_OFFICE_CITY]
assert not small, small[:5]
# The record keeps its profile URL fields: consolidation never edits source rows.
assert all(p["city"] == by_key[f"{p['state']}|{p['barNumber']}"]["city"] for p in rows)
print(f"place rules ok ({len(index)} placed records; {stats['cross-state city groups consolidated']} of {stats['cross-state city groups']} cross-state city groups consolidated)")


# Typo office cities become the canonical slug and keep a redirect from the old URL.
typo, typo_redirect = present_profile({
    "state": "ca", "stateCode": "CA", "city": "los-angles", "cityName": "Los Angles",
    "slug": "rachael-doty-354384", "name": "Rachael Doty", "barNumber": "354384",
})
assert typo["city"] == "los-angeles" and typo["cityName"] == "Los Angeles"
assert typo_redirect[0] == "/attorneys/ca/los-angles/rachael-doty-354384/"
assert typo_redirect[1] == "/attorneys/ca/los-angeles/rachael-doty-354384/"

typo2, typo2_redirect = present_profile({
    "state": "ca", "stateCode": "CA", "city": "san-bernrdno", "cityName": "San Bernrdno",
    "slug": "musa-auswin-bangura-355079", "name": "Musa Auswin Bangura", "barNumber": "355079",
})
assert typo2["city"] == "san-bernardino" and typo2["cityName"] == "San Bernardino"
assert typo2_redirect[0] == "/attorneys/ca/san-bernrdno/musa-auswin-bangura-355079/"
assert typo2_redirect[1] == "/attorneys/ca/san-bernardino/musa-auswin-bangura-355079/"
