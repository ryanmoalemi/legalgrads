#!/usr/bin/env python3
"""Copy two public State Bar of California fields from the CA scrape CSV onto
listed CA profiles: languages ("By the attorney") as barLanguages, and the
website as barWebsite. Emails and phone numbers are never copied. Lawyers'
own websites are never fetched.

  add_ca_bar_fields.py data/ca-admits-2024.csv [--write]

Websites are kept only when they look like one plain http(s) URL. Multiple
values, typos such as "wwww." or "www.https://", spaces, emails and obfuscated
values are skipped. A value with no scheme gets https://.
"""
import csv
import json
import re
import sys
import urllib.parse

from status_refresh_common import load_files, profile_url, profiles_for, save_file

LABEL = re.compile(r"^(?!-)[a-z0-9-]{1,63}(?<!-)$")
TLD = re.compile(r"^[a-z]{2,24}$")


def clean_website(raw):
    v = (raw or "").strip().rstrip("/") if raw else ""
    if not v or len(v) > 200 or re.search(r"[\s,;@<>\"'\\|]|\[|\]|\(dot\)|\bdot\b", v, re.I):
        return ""
    if not re.match(r"^https?://", v, re.I):
        v = "https://" + v
    u = urllib.parse.urlsplit(v)
    host = (u.hostname or "").lower()
    if u.scheme.lower() not in ("http", "https") or u.username or u.password or u.port:
        return ""
    labels = host.split(".")
    if len(labels) < 2 or not all(LABEL.match(x) for x in labels) or not TLD.match(labels[-1]):
        return ""
    if re.match(r"^w{4,}\.|^www\d*\.(https?|www)\b|^(https?|www)$", host) or labels[0] in ("http", "https"):
        return ""
    path = u.path if u.path not in ("", "/") else "/"
    return urllib.parse.urlunsplit((u.scheme.lower(), host, path, u.query, ""))


def clean_languages(raw):
    out = []
    for t in (raw or "").split(","):
        t = re.sub(r"\s+", " ", t).strip()
        t = re.sub(r"\s*[\u2013\u2014]\s*", ", ", t)
        if t and t.lower() not in ("none", "not available") and t not in out:
            out.append(t)
    return out


def main():
    src = sys.argv[1]
    write = "--write" in sys.argv
    scrape = {r["bar_number"].strip(): r for r in csv.DictReader(open(src, encoding="utf-8"))}
    files = load_files()
    stats = {"caListed": 0, "inScrape": 0, "withLanguages": 0, "withWebsite": 0, "websiteSkipped": 0, "changed": 0}
    skipped, changed, touched = [], [], set()
    for name, _, p in profiles_for(files, "CA"):
        stats["caListed"] += 1
        r = scrape.get(p["barNumber"])
        if not r:
            continue
        stats["inScrape"] += 1
        langs = clean_languages(r.get("languages"))
        site = clean_website(r.get("website"))
        if r.get("website", "").strip() and not site:
            stats["websiteSkipped"] += 1
            skipped.append(r["website"])
        before = (p.get("barLanguages"), p.get("barWebsite"))
        p.pop("barLanguages", None)
        p.pop("barWebsite", None)
        if langs:
            p["barLanguages"] = langs
            stats["withLanguages"] += 1
        if site:
            p["barWebsite"] = site
            stats["withWebsite"] += 1
        if before != (p.get("barLanguages"), p.get("barWebsite")):
            stats["changed"] += 1
            touched.add(name)
            changed.append(profile_url(p))
    if write:
        for name in touched:
            save_file(name, files[name])
        open("/workspace/legalgrads-status-refresh/ca-fields-changed-urls.txt", "w").write("\n".join(changed) + "\n")
    print(json.dumps({**stats, "skippedWebsites": skipped}, indent=1))


if __name__ == "__main__":
    main()
