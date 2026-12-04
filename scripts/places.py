#!/usr/bin/env python3
"""Same city, ZIP, and law-school normalization as src/lib/places.ts."""
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RULES = json.loads((ROOT / "src/data/place-rules.json").read_text(encoding="utf-8"))
TOKEN = RULES["token"]
ZIP3 = RULES["zip3"]
CITY_NAME_TYPOS = {key.lower(): value for key, value in (RULES.get("cityNameTypos") or {}).items()}
CITY_SLUG_TYPOS = dict(RULES.get("citySlugTypos") or {})
PATH_REDIRECTS_FILE = ROOT / "src/data/profile-path-redirects.json"
STATE_SUFFIXES = {
    "al", "ak", "az", "ar", "ca", "co", "ct", "de", "dc", "fl", "ga", "hi", "id", "il", "in", "ia",
    "ks", "ky", "la", "me", "md", "ma", "mi", "mn", "ms", "mo", "mt", "ne", "nv", "nh", "nj", "nm",
    "ny", "nc", "nd", "oh", "ok", "or", "pa", "ri", "sc", "sd", "tn", "tx", "ut", "vt", "va", "wa",
    "wv", "wi", "wy",
}


def slugify_place(value):
    text = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")



def correct_city_name(name):
    """Map typo office cities such as "Los Angles" to the canonical name."""
    key = re.sub(r"\s+", " ", str(name or "").strip()).lower()
    return CITY_NAME_TYPOS.get(key, name)


def correct_city_slug(slug):
    """Map typo URL slugs such as los-angles to los-angeles."""
    return CITY_SLUG_TYPOS.get(slug or "", slug or "")


def load_path_redirects():
    """Permanent stubs for typo profile and city URLs that were already published."""
    if not PATH_REDIRECTS_FILE.exists():
        return []
    rows = json.loads(PATH_REDIRECTS_FILE.read_text(encoding="utf-8"))
    out = []
    for row in rows:
        if not (isinstance(row, list) and len(row) == 2):
            raise SystemExit(f"{PATH_REDIRECTS_FILE} entries must be [from, to] path pairs")
        old, new = row
        if not (isinstance(old, str) and isinstance(new, str) and old.startswith("/attorneys/") and new.startswith("/attorneys/")):
            raise SystemExit(f"bad redirect pair {row}")
        if old == new:
            raise SystemExit(f"redirect points at itself: {old}")
        out.append((old, new))
    return out



def fix_mc(token):
    if len(token) > 3 and token.lower().startswith("mc") and token[2].islower():
        rest = token[2:]
        return "Mc" + rest[0].upper() + rest[1:]
    return token


def expand_city_name(raw):
    cleaned = re.sub(r"\s+", " ", raw.replace(".", "")).strip()
    if not cleaned:
        return raw
    parts = cleaned.split(" ")
    out = []
    index = 0
    while index < len(parts):
        token = parts[index]
        if token.lower() == "mc" and index + 1 < len(parts):
            nxt = parts[index + 1]
            out.append("Mc" + nxt[0].upper() + nxt[1:].lower())
            index += 2
            continue
        fixed = fix_mc(token)
        out.append(TOKEN.get(fixed.lower(), fixed))
        index += 1
    return " ".join(out)


def zip_region(zip_code):
    if not isinstance(zip_code, str) or not re.match(r"^\d{5}", zip_code):
        return None
    number = int(zip_code[:3])
    for start, end, region in ZIP3:
        if start <= number <= end:
            return region
    return None


def expand_school(name):
    if not name or name == "Not listed":
        return name
    text = re.sub(r"\bUniv\.?\b", "University", name)
    text = re.sub(r"^U of ", "University of ", text)
    text = re.sub(r"\bSOL\b", "School of Law", text)
    text = re.sub(r"\bCOL\b", "College of Law", text)
    text = re.sub(r"\bCtr\b", "Center", text)
    return re.sub(r"\s+", " ", text).strip()


def present_profile(profile):
    if profile.get("claimed") or profile.get("ownerEdited"):
        profile["lawSchool"] = expand_school(profile.get("lawSchool") or "")
        return profile, None
    original_city = profile.get("city") or ""
    original_name = profile.get("cityName") or ""
    city_name = expand_city_name(correct_city_name(original_name))
    profile["cityName"] = city_name
    profile["lawSchool"] = expand_school(profile.get("lawSchool") or "")
    region = zip_region(profile.get("officeZip") or "")
    if region and region != profile.get("stateCode"):
        profile["officeState"] = profile.get("officeState") or region
        profile["locationLabel"] = profile.get("locationLabel") or f"{city_name}, {region}"
    frozen = original_city in ("office-unlisted", "location-not-listed", "international-offices")
    new_city = slugify_place(city_name) if city_name else original_city
    new_city = correct_city_slug(new_city) or new_city
    suffix = re.search(r"-([a-z]{2})$", original_city)
    if suffix and suffix.group(1) in STATE_SUFFIXES and not new_city.endswith("-" + suffix.group(1)):
        new_city = new_city + "-" + suffix.group(1)
    if not frozen and new_city and new_city != original_city and (city_name != original_name or original_city in CITY_SLUG_TYPOS):
        old = f"/attorneys/{profile['state']}/{original_city}/{profile['slug']}/"
        profile["city"] = new_city
        new = f"/attorneys/{profile['state']}/{new_city}/{profile['slug']}/"
        hub_old = f"/attorneys/{profile['state']}/{original_city}/"
        hub_new = f"/attorneys/{profile['state']}/{new_city}/"
        return profile, (old, new, hub_old, hub_new)
    return profile, None


UNKNOWN_CITY_SLUGS = {"office-unlisted", "location-not-listed", "international-offices"}
# New York, NY is a real city. Any other "city" equal to its state name means the record had no office city.
REAL_STATE_NAMED_CITIES = {"NY:new york"}


STATE_NAMES = {
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas", "CA": "California", "CO": "Colorado",
    "CT": "Connecticut", "DE": "Delaware", "DC": "District of Columbia", "FL": "Florida", "GA": "Georgia",
    "HI": "Hawaii", "ID": "Idaho", "IL": "Illinois", "IN": "Indiana", "IA": "Iowa", "KS": "Kansas",
    "KY": "Kentucky", "LA": "Louisiana", "ME": "Maine", "MD": "Maryland", "MA": "Massachusetts",
    "MI": "Michigan", "MN": "Minnesota", "MS": "Mississippi", "MO": "Missouri", "MT": "Montana",
    "NE": "Nebraska", "NV": "Nevada", "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico",
    "NY": "New York", "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma",
    "OR": "Oregon", "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina", "SD": "South Dakota",
    "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VT": "Vermont", "VA": "Virginia", "WA": "Washington",
    "WV": "West Virginia", "WI": "Wisconsin", "WY": "Wyoming",
}

# Office regions that can appear on a record, for the shared out-of-state hub label.
REGION_NAMES = {**STATE_NAMES, "PR": "Puerto Rico", "VI": "U.S. Virgin Islands", "GU": "Guam",
                "AA": "Armed Forces Americas", "AE": "Armed Forces Europe", "AP": "Armed Forces Pacific"}
REGION_HUB_PREFIX = "offices-in-"


def region_hub(hub):
    """True for a shared /attorneys/{state}/offices-in-{region}/ hub (see scripts/build_places.py)."""
    return hub.startswith(REGION_HUB_PREFIX)


def display_city(name):
    """"Columbus, Ohio" -> "Columbus" so labels never read "Columbus, Ohio, OH"."""
    text = (name or "").strip()
    for state in STATE_NAMES.values():
        suffix = ", " + state
        if text.endswith(suffix) and len(text) > len(suffix):
            return text[: -len(suffix)]
    return text


def city_unknown(profile):
    """Same rule as cityUnknown() in src/lib/profiles.ts."""
    if profile.get("city") in UNKNOWN_CITY_SLUGS:
        return True
    if re.search(r"not listed", profile.get("locationLabel") or "", re.I):
        return True
    city = (profile.get("cityName") or "").strip().lower()
    if not city:
        return True
    if city == "washington" and profile.get("officeState") == "DC":
        return False
    for code in {profile.get("stateCode"), profile.get("officeState")}:
        if code and city == STATE_NAMES.get(code, "").lower() and f"{code}:{city}" not in REAL_STATE_NAMED_CITIES:
            return True
    return city == (profile.get("stateName") or "").lower() and f"{profile.get('stateCode')}:{city}" not in REAL_STATE_NAMED_CITIES


PLACE_INDEX_PATH = Path(__file__).resolve().parent.parent / "src/data/place-index.json"
_PLACE_INDEX = None


def place_of(profile):
    """Directory placement, same rule as placeOf() in src/lib/profiles.ts.
    Returns hub slug, place name, office region ("" for the licensing state) and kind:
    L in state, O outside the licensing state, U unknown location, I outside the U.S."""
    global _PLACE_INDEX
    if _PLACE_INDEX is None:
        _PLACE_INDEX = json.loads(PLACE_INDEX_PATH.read_text(encoding="utf-8")) if PLACE_INDEX_PATH.exists() else {}
    hit = _PLACE_INDEX.get(f"{profile['state']}|{profile['barNumber']}")
    if hit:
        return {"hub": hit[0], "name": hit[1], "region": hit[2], "kind": hit[3]}
    if profile.get("city") == "international-offices":
        return {"hub": profile["city"], "name": "Offices outside the U.S.", "region": "", "kind": "I"}
    if city_unknown(profile):
        return {"hub": profile["city"], "name": "Office location not listed", "region": "", "kind": "U"}
    state = profile.get("officeState") or ""
    region = state if state and state != profile.get("stateCode") else ""
    return {"hub": profile["city"], "name": display_city(profile.get("cityName") or ""), "region": region, "kind": "O" if region else "L"}


def place_unknown(profile):
    """No confirmed U.S. office place: show "Licensed in State" only."""
    return place_of(profile)["kind"] in ("U", "I")
