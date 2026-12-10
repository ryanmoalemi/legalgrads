#!/usr/bin/env python3
"""Render /news/ stories from content/news/*.md into src/data/news.json.

The Markdown files are the source of truth. Run this after editing a story and commit both files.
`--check` fails when src/data/news.json is out of date, when a story contains an em or en dash,
when front matter is missing a field, or when the SEO title or description is outside its length range.
Needs the Python `markdown` and `PyYAML` packages.
"""
import html
import json
import re
import sys
from pathlib import Path

import markdown
import yaml

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "news"
OUT = ROOT / "src" / "data" / "news.json"
REQUIRED = ("title", "seo_title", "description", "slug", "date", "updated", "author", "faq")
DASHES = re.compile("[\u2014\u2013]|&mdash;|&ndash;")
BARE_URL = re.compile(r"(?<![(<\"'=])\b(https?://[^\s<>)\]]+[^\s<>)\].,;:])")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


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
    text = BARE_URL.sub(lambda m: f"<{m.group(1)}>", "\n".join(lines))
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
    stories = []
    for path in sorted(SRC.glob("*.md")):
        raw = path.read_text(encoding="utf-8")
        if DASHES.search(raw):
            raise SystemExit(f"{path.name} contains an em or en dash")
        meta, body = split(raw)
        for field in REQUIRED:
            if not meta.get(field):
                raise SystemExit(f"{path.name} front matter is missing {field}")
        if meta["slug"] != path.stem:
            raise SystemExit(f"{path.name} slug {meta['slug']} does not match the file name")
        for field in ("date", "updated"):
            if not DATE.match(str(meta[field])):
                raise SystemExit(f"{path.name} {field} must be YYYY-MM-DD")
        if not 45 <= len(meta["seo_title"]) <= 65:
            raise SystemExit(f"{path.name} seo_title is {len(meta['seo_title'])} characters (45 to 65)")
        if not 130 <= len(meta["description"]) <= 160:
            raise SystemExit(f"{path.name} description is {len(meta['description'])} characters (130 to 160)")
        if meta.get("hero") and not (meta.get("photo_credit") and meta.get("license") and meta.get("license_url")):
            raise SystemExit(f"{path.name} has a hero photo without credit and license")
        for img in (meta.get("hero"), meta.get("og_image")):
            if img and not (ROOT / "public" / img.lstrip("/")).exists():
                raise SystemExit(f"{path.name} image {img} is missing from public/")
        h1, body_html = render(body)
        stories.append({
            "slug": meta["slug"],
            "path": f"/news/{meta['slug']}/",
            "title": meta["title"],
            "h1": h1 or meta["title"],
            "seoTitle": meta["seo_title"],
            "description": meta["description"],
            "date": str(meta["date"]),
            "updated": str(meta["updated"]),
            "updatedNote": meta.get("updated_note", ""),
            "author": meta["author"],
            "category": meta.get("category", ""),
            "tags": meta.get("tags", []),
            "hero": meta.get("hero", ""),
            "ogImage": meta.get("og_image", "") or meta.get("hero", ""),
            "heroAlt": meta.get("hero_alt", ""),
            "photoCredit": meta.get("photo_credit", ""),
            "photoCreditUrl": meta.get("photo_credit_url", ""),
            "license": meta.get("license", ""),
            "licenseUrl": meta.get("license_url", ""),
            "dataCsv": meta.get("data_csv", ""),
            "faq": [{"q": item["q"], "a": item["a"]} for item in meta["faq"]],
            "toc": toc(body_html),
            "html": body_html,
            "words": words(body_html),
        })
    # Newest first; ties broken by last update, then slug, so output is stable.
    stories.sort(key=lambda s: (s["date"], s["updated"], s["slug"]), reverse=True)
    return stories


def main():
    stories = build()
    text = json.dumps(stories, indent=1, ensure_ascii=False) + "\n"
    if DASHES.search(text):
        raise SystemExit("rendered news contains an em or en dash")
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            raise SystemExit("src/data/news.json is out of date. Run python3 scripts/build_news.py")
        print(f"news ok ({len(stories)} stories)")
        return
    OUT.write_text(text, encoding="utf-8")
    for s in stories:
        print(s["path"], s["words"], "words", len(s["faq"]), "faq", len(s["toc"]), "sections")


if __name__ == "__main__":
    main()
