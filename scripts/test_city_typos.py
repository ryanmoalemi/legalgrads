#!/usr/bin/env python3
"""Fail if typo office slugs such as los-angles appear as live city URLs.

Published typo paths may exist only as redirect stubs that point at the
canonical slug (for example /attorneys/ca/los-angeles/). The typo itself may
also appear on the "from" side of src/data/profile-path-redirects.json.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from places import CITY_NAME_TYPOS, CITY_SLUG_TYPOS, load_path_redirects  # noqa: E402

ROOT = HERE.parent
TYPO_SLUGS = tuple(sorted(CITY_SLUG_TYPOS))
if not TYPO_SLUGS:
    raise SystemExit("citySlugTypos is empty")

# Path segments only, longest typo first, so "los-angele" does not match "los-angeles".
TYPO_PATH_RE = re.compile(
    r"/(" + "|".join(re.escape(s) for s in sorted(TYPO_SLUGS, key=len, reverse=True)) + r")/"
)
# Source-data form: a typo slug or typo city name as a JSON string value.
TYPO_NAME_VALUES = tuple(sorted(set(CITY_NAME_TYPOS), key=len, reverse=True))
TYPO_VALUE_RE = re.compile(
    r'"(' + "|".join(re.escape(s) for s in sorted(TYPO_SLUGS, key=len, reverse=True)) + r')"'
    r'|"(' + "|".join(re.escape(n) for n in TYPO_NAME_VALUES) + r')"'
    r'|"(' + "|".join(re.escape(" ".join(w.capitalize() for w in n.split())) for n in TYPO_NAME_VALUES) + r')"'
)


def typo_name_pattern():
    """Match typo display names, with a lookahead so "Los Angele" does not match "Los Angeles"."""
    parts = []
    for typo, canonical in sorted(CITY_NAME_TYPOS.items(), key=lambda item: len(item[0]), reverse=True):
        escaped = re.escape(typo)
        extra = canonical.lower()[len(typo):] if canonical.lower().startswith(typo) and len(canonical) > len(typo) else ""
        parts.append(escaped + (f"(?!{re.escape(extra)})" if extra else ""))
    return re.compile("|".join(parts), re.I)


NAME_RE = typo_name_pattern()

ALLOWED = {
    ROOT / "src/data/place-rules.json",
    ROOT / "src/data/profile-path-redirects.json",
    ROOT / "scripts/test_city_typos.py",
    ROOT / "scripts/places.py",
    ROOT / "src/lib/places.ts",
}


def typo_path_hits(text):
    return TYPO_PATH_RE.findall(text.lower())


def typo_data_hits(text):
    found = []
    for match in TYPO_VALUE_RE.finditer(text):
        found.extend(group for group in match.groups() if group)
    for match in NAME_RE.finditer(text):
        found.append(match.group(0))
    return found


def check_data():
    problems = []
    roots = [ROOT / "src/data", ROOT / "public/data"]
    for folder in roots:
        for path in folder.rglob("*"):
            if not path.is_file() or path.suffix.lower() not in {".json", ".ts", ".tsx", ".md", ".txt", ".csv"}:
                continue
            if path.resolve() in {item.resolve() for item in ALLOWED if item.exists()}:
                continue
            text = path.read_text(encoding="utf-8", errors="replace")
            hits = typo_data_hits(text)
            if hits:
                problems.append(f"{path.relative_to(ROOT)}: {sorted(set(hits))}")
    # Redirect map must use typo slugs only on the from side, and must target the canonical slug.
    # State-prefixed one-off typo slugs that collide with a different real city
    # in another state, so they are not in the global typo maps.
    one_off = {"manassa": "manassas"}
    typo_lookup = {**CITY_SLUG_TYPOS, **one_off}
    for old, new in load_path_redirects():
        # Attorney-requested city correction, published with the same redirect mechanism.
        if (old, new) == (
            "/attorneys/ny/bronx/katerina-roslyn-balukas-6304505/",
            "/attorneys/ny/manhattan/katerina-roslyn-balukas-6304505/",
        ):
            continue
        old_hits = [s for s in typo_lookup if f"/{s}/" in old]
        new_hits = [s for s in typo_lookup if f"/{s}/" in new]
        if not old_hits:
            problems.append(f"profile-path-redirects.json: {old} is not a typo slug")
        if new_hits:
            problems.append(f"profile-path-redirects.json: {old} points at typo {new}")
        expected = None
        for typo, canonical in typo_lookup.items():
            if f"/{typo}/" in old:
                expected = old.replace(f"/{typo}/", f"/{canonical}/")
                break
        if expected and new != expected:
            # A typo city hub may skip a typo-map canonical slug that is itself
            # only a directory redirect, e.g. /attorneys/ca/washington/ ->
            # /attorneys/ca/washington-dc/.
            is_city_hub = old.strip("/").count("/") == 2
            if not (is_city_hub and new.startswith("/attorneys/") and new.endswith("/")):
                problems.append(f"profile-path-redirects.json: {old} should point at {expected}")
    if problems:
        preview = "\n".join(problems[:20])
        raise SystemExit(f"{len(problems)} typo city leftovers in source data.\n{preview}")
    print(f"typo city data ok ({len(TYPO_SLUGS)} typo slugs blocked; {len(load_path_redirects())} redirect stubs listed)")


def is_redirect_to_canonical(html_text, typo):
    canonical = CITY_SLUG_TYPOS[typo]
    if "http-equiv=\"refresh\"" not in html_text and "location.replace" not in html_text:
        return False
    return f"/{canonical}/" in html_text and f"/{typo}/" not in re.sub(
        r'<link rel="canonical"[^>]*>', "", html_text
    )


def check_output(out_root):
    out = Path(out_root)
    if not out.is_dir():
        raise SystemExit(f"{out} is missing")
    problems = []
    typo_pages = 0
    for path in out.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix.lower() not in {".html", ".xml", ".json", ".txt", ".js", ".css"}:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        hits = typo_path_hits(text)
        if not hits:
            continue
        typo_pages += 1
        rel = path.relative_to(out)
        # Redirect stubs under the typo slug are required.
        if path.suffix == ".html":
            typo_in_path = next((s for s in TYPO_SLUGS if f"/{s}/" in f"/{rel.as_posix()}"), None)
            if typo_in_path and is_redirect_to_canonical(text, typo_in_path):
                continue
        problems.append(f"{rel}: {sorted(set(hits))}")
    # Every listed redirect must exist in out/ and must point at the new URL.
    for old, new in load_path_redirects():
        index = out / old.strip("/") / "index.html"
        if not index.is_file():
            problems.append(f"missing redirect stub {old}")
            continue
        text = index.read_text(encoding="utf-8", errors="replace")
        if f'url={new}' not in text and f'href="{new}"' not in text and f'location.replace("{new}")' not in text:
            problems.append(f"{old} does not point at {new}")
        dest = out / new.strip("/") / "index.html"
        if not dest.is_file():
            problems.append(f"canonical page missing {new}")
        elif "http-equiv=\"refresh\"" in dest.read_text(encoding="utf-8", errors="replace"):
            problems.append(f"canonical page is a redirect {new}")
    if problems:
        preview = "\n".join(problems[:20])
        raise SystemExit(f"{len(problems)} typo city leftovers in {out}.\n{preview}")
    print(f"typo city output ok ({len(load_path_redirects())} redirect stubs verified)")


def main():
    if "--output" in sys.argv:
        check_output(sys.argv[sys.argv.index("--output") + 1])
    else:
        check_data()


if __name__ == "__main__":
    main()
