#!/usr/bin/env python3
"""Write src/data/page-lastmod.json: the last date each static page's source changed.

The sitemap uses it as <lastmod> for pages that have no data-driven date. A page's date is the
newest git commit date of its page.tsx and the view or component files that only it imports
(files shared by several pages, such as MarketingViews.tsx, are skipped so one page's edit does not
re-date the others). Files with uncommitted
changes count as changed today. Run it before committing page edits:
  python3 scripts/build_page_lastmod.py
"""
import datetime
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/data/page-lastmod.json"
SITE = ROOT / "src/app/(site)"
SITEMAP = ROOT / "src/app/sitemap.ts"


def git_date(path):
    rel = str(path.relative_to(ROOT))
    dirty = subprocess.run(["git", "status", "--porcelain", "--", rel], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    if dirty:
        return datetime.date.today().isoformat()
    out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", rel], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    return out or None


def imports(page):
    """View and component files imported by a page, one level deep."""
    found = []
    for spec in re.findall(r"from '@/((?:views|components)/[^']+)'", page.read_text(encoding="utf-8")):
        for ext in (".tsx", ".ts"):
            candidate = ROOT / "src" / f"{spec}{ext}"
            if candidate.exists():
                found.append(candidate)
    return found


def main():
    text = SITEMAP.read_text(encoding="utf-8")
    block = re.search(r"const STATIC = \[(.*?)\];", text, re.S).group(1)
    routes = re.findall(r"'(/[^']*)'", block)
    pages = {}
    for route in routes:
        page = SITE / route.strip("/") / "page.tsx" if route != "/" else SITE / "page.tsx"
        if page.exists():
            pages[route] = page
    users = {}
    for page in SITE.rglob("page.tsx"):
        for f in imports(page):
            users[f] = users.get(f, 0) + 1
    out = {}
    for route, page in pages.items():
        own = [f for f in imports(page) if users.get(f, 0) == 1]
        dates = [d for d in (git_date(f) for f in [page, *own]) if d]
        if dates:
            out[route] = max(dates)
    OUT.write_text(json.dumps(out, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    print(f"page lastmod: {len(out)} routes")


if __name__ == "__main__":
    main()
