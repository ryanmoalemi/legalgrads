#!/usr/bin/env python3
"""Dry run or apply NY changes from the data.ny.gov eqw2-r5nb CSV export.

Keyed on (stateCode, barNumber) as text. Status is always taken from the
source CSV row exactly. Only active registrations (Currently registered, Due to
reregister) become new profiles; inactive rows are reported as skipped.
An existing unclaimed profile whose source row is no longer active (for
example Delinquent or Resigned) is withdrawn from the site and reported as
hiddenInactive. Claimed or owner-edited profiles are left untouched.
Re-running after apply finds zero changes.
Usage: ny_roster_sync.py CSV [--apply] [--verified "Nov 4, 2026"]
"""
import csv, json, re, sys, unicodedata
from pathlib import Path

from suppression import is_suppressed, load_suppressed

ROOT = Path(__file__).resolve().parent.parent
ADDED = ROOT / "src/data/unclaimed-added.json"
DIRECTORY = ROOT / "public/data/unclaimed-directory.json"
ACTIVE = {"Currently registered", "Due to reregister within 30 days of birthday"}
API = "https://data.ny.gov/resource/eqw2-r5nb.json?registration_number="


def slugify(v):
    t = unicodedata.normalize("NFKD", v).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def title(v):
    return " ".join(w.capitalize() for w in v.split())


def no_dash(v):
    """Source text such as "McGill University \u2014 Faculty of Law" becomes "McGill University, Faculty of Law"."""
    return re.sub(r"\s*[\u2013\u2014]\s*", ", ", v).strip(", ")


def build(r, verified):
    bar = r["registration_number"]
    name = " ".join(title(x) for x in (r["first_name"], r["middle_name"], r["last_name"], r["suffix"]) if x)
    p = {"slug": f"{slugify(name)}-{bar}", "state": "ny", "stateCode": "NY", "stateName": "New York"}
    if r["city"] and r["state"]:
        city = title(r["city"])
        p.update(city=slugify(city) if r["state"] == "NY" else f"{slugify(city)}-{r['state'].lower()}", cityName=city)
    else:
        p.update(city="location-not-listed", cityName="Office city not listed")
    p.update(name=name, barNumber=bar, admitted=r["year_admitted"], admittedYear=r["year_admitted"],
             status=r["status"], discipline="Check NY Courts attorney search",
             lawSchool=no_dash(r["law_school"]) or "Not listed", lastVerified=verified,
             recordLinkType="individual_official_data_record",
             sourceAuthority="New York State Unified Court System", sourceUrl=API + bar,
             officialLookupUrl="https://iapps.courts.state.ny.us/attorneyservices/search")
    if re.fullmatch(r"\d{5}", r["zip"] or ""):
        p["officeZip"] = r["zip"]
    p["registryRecordUrl"] = API + bar
    if r["city"] and r["state"]:
        p["locationLabel"] = f"{p['cityName']}, {r['state']}"
        p["officeState"] = r["state"]
    else:
        p["locationLabel"] = "Office location not listed"
    return p


def main():
    src = sys.argv[1]
    apply = "--apply" in sys.argv
    verified = sys.argv[sys.argv.index("--verified") + 1] if "--verified" in sys.argv else ""
    suppressed = load_suppressed()
    added = json.loads(ADDED.read_text(encoding="utf-8"))
    removed = len(added)
    added = [p for p in added if not is_suppressed(p, suppressed)]
    removed -= len(added)
    idx = {(p["stateCode"], p["barNumber"]): i for i, p in enumerate(added)}
    if len(idx) != len(added):
        raise SystemExit("Duplicate existing keys")
    urls = {f"/attorneys/{p['state']}/{p['city']}/{p['slug']}/" for p in added}
    stats = {"new": 0, "updated": 0, "unchanged": 0, "skippedInactive": 0, "preserved": 0, "skippedSuppressed": 0, "removed": removed,
             "hiddenInactive": 0}
    new_urls, fresh, hidden = [], [], []
    for r in csv.DictReader(open(src, encoding="utf-8")):
        key = ("NY", r["registration_number"])
        i = idx.get(key)
        if i is None:
            raw = {
                "stateCode": "NY",
                "barNumber": r.get("registration_number") or "",
                "first_name": r.get("first_name") or "",
                "middle_name": r.get("middle_name") or "",
                "last_name": r.get("last_name") or "",
                "suffix": r.get("suffix") or "",
                "email": r.get("email") or "",
            }
            if is_suppressed(raw, suppressed):
                stats["skippedSuppressed"] += 1
                continue
            if r["status"] not in ACTIVE:
                stats["skippedInactive"] += 1
                continue
            p = build(r, verified)
            u = f"/attorneys/ny/{p['city']}/{p['slug']}/"
            if u in urls:
                raise SystemExit(f"URL collision {u}")
            urls.add(u); new_urls.append(u); fresh.append(p); stats["new"] += 1
            continue
        cur = added[i]
        if cur.get("claimed") or cur.get("ownerEdited"):
            stats["preserved"] += 1
        elif r["status"] not in ACTIVE:
            stats["hiddenInactive"] += 1
            hidden.append({"url": f"/attorneys/ny/{cur['city']}/{cur['slug']}/", "status": r["status"]})
        elif cur["status"] != r["status"]:
            stats["updated"] += 1
            if apply:
                cur["status"] = r["status"]
                if verified:
                    cur["lastVerified"] = verified
        else:
            stats["unchanged"] += 1
    hidden_urls = {h["url"] for h in hidden}
    if apply and hidden_urls:
        added = [p for p in added if f"/attorneys/{p['state']}/{p['city']}/{p['slug']}/" not in hidden_urls]
    if apply and (fresh or stats["updated"] or removed or hidden_urls):
        for p in fresh:
            pos = next((j for j, q in enumerate(added) if q["stateCode"] == "NY" and q["barNumber"] > p["barNumber"]), None)
            if pos is None:
                ny_positions = [j for j, q in enumerate(added) if q["stateCode"] == "NY"]
                pos = (max(ny_positions) + 1) if ny_positions else len(added)
            added.insert(pos, p)
        ADDED.write_text(json.dumps(added, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        if fresh or removed or hidden_urls:
            d = json.loads(DIRECTORY.read_text(encoding="utf-8"))
            d = [row for row in d if not is_suppressed(row, suppressed) and row.get("u") not in hidden_urls]
            d.extend({"id": p["barNumber"], "n": p["name"], "c": p["cityName"], "z": p.get("officeZip") or "",
                      "a": p["admittedYear"], "u": f"/attorneys/ny/{p['city']}/{p['slug']}/", "s": "NY"} for p in fresh)
            d.sort(key=lambda r: (r["s"], r["id"]))
            DIRECTORY.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({**stats, "hiddenUrls": hidden, "newUrls": new_urls}, indent=1))


if __name__ == "__main__":
    main()
