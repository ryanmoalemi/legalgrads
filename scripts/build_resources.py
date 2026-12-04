#!/usr/bin/env python3
"""Render the /resources/ guides from content/resources/*.md into src/data/resources.json.

The Markdown files are the source of truth. Run this after editing one and commit both files.
`--check` fails when src/data/resources.json is out of date, when a guide contains an em or en dash,
or when the front matter is missing a field. Needs the Python `markdown` and `PyYAML` packages.
"""
import html
import json
import re
import sys
from pathlib import Path

import markdown
import yaml

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "resources"
OUT = ROOT / "src" / "data" / "resources.json"
ORDER = ["bar-exam-cost-by-state", "new-lawyer-iolta-malpractice-insurance", "small-business-legal-work-outside-court"]
REQUIRED = ("title", "meta_description", "slug", "last_verified", "faq_schema_items")
DASHES = re.compile("[\u2014\u2013]|&mdash;|&ndash;")
BARE_URL = re.compile(r"(?<![(<\"'=])\b(https?://[^\s<>)\]]+[^\s<>)\].,;:])")


def split(text):
    if not text.startswith("---\n"):
        raise SystemExit("front matter missing")
    end = text.index("\n---\n", 4)
    return yaml.safe_load(text[4:end]), text[end + 5:]


def render(body):
    lines = body.strip().splitlines()
    h1 = ""
    if lines and lines[0].startswith("# "):
        h1 = lines[0][2:].strip()
        lines = lines[1:]
    text = "\n".join(lines)
    # Bare source URLs become links (Markdown leaves them as text).
    text = BARE_URL.sub(lambda m: f"<{m.group(1)}>", text)
    out = markdown.markdown(text, extensions=["tables", "toc", "sane_lists"], output_format="html")
    out = out.replace("<table>", '<div class="lg-guide__table"><table>').replace("</table>", "</table></div>")
    out = re.sub(r'<a href="(https?://[^"]+)">', r'<a href="\1" rel="noopener" target="_blank">', out)
    return h1, out


def toc(html_text):
    return [{"id": m.group(1), "text": html.unescape(re.sub(r"<[^>]+>", "", m.group(2)))}
            for m in re.finditer(r'<h2 id="([^"]+)">(.*?)</h2>', html_text)]


def words(html_text):
    return len(re.sub(r"<[^>]+>", " ", html_text).split())


def build():
    guides = []
    for slug in ORDER:
        path = SRC / f"{slug}.md"
        raw = path.read_text(encoding="utf-8")
        if DASHES.search(raw):
            raise SystemExit(f"{path.name} contains an em or en dash")
        meta, body = split(raw)
        for field in REQUIRED:
            if not meta.get(field):
                raise SystemExit(f"{path.name} front matter is missing {field}")
        if meta["slug"] != f"/resources/{slug}/":
            raise SystemExit(f"{path.name} slug {meta['slug']} does not match the file name")
        h1, body_html = render(body)
        parts = body_html.split("<!--CALCULATOR-->")
        guides.append({
            "slug": slug,
            "path": meta["slug"],
            "title": meta["title"],
            "h1": h1 or meta["title"],
            "description": meta["meta_description"],
            "lastVerified": str(meta["last_verified"]),
            "keyword": meta.get("target_keyword", ""),
            "audience": meta.get("audience", ""),
            "faq": [{"q": item["q"], "a": item["a"]} for item in meta["faq_schema_items"]],
            "toc": toc(body_html),
            "html": parts,
            "words": words(body_html),
        })
    return guides


def main():
    guides = build()
    text = json.dumps(guides, indent=1, ensure_ascii=False) + "\n"
    if DASHES.search(text):
        raise SystemExit("rendered guides contain an em or en dash")
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            raise SystemExit("src/data/resources.json is out of date. Run python3 scripts/build_resources.py")
        print(f"resources ok ({len(guides)} guides)")
        return
    OUT.write_text(text, encoding="utf-8")
    for g in guides:
        print(g["path"], g["words"], "words", len(g["faq"]), "faq", len(g["toc"]), "sections")


if __name__ == "__main__":
    main()
