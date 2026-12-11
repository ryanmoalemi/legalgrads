#!/usr/bin/env python3
"""Refresh license status for every listed California profile from the State Bar
of California public licensee page (apps.calbar.ca.gov/attorney/Licensee/Detail/N),
the same free official source the CA import used.

Two steps, so the slow polite fetch can resume and run on a schedule:
  refresh_status_ca.py fetch [--delay 1.5] [--limit N]   append to the cache, skipping bars already fetched today
  refresh_status_ca.py apply [--date "Dec 10, 2026"] [--write]

apply updates status and lastVerified only for profiles the bar shows as Active.
Anything else (Inactive, Not Eligible, Suspended, Resigned, Deceased, Disbarred,
not found) is written to ca-not-active.csv and the profile is left untouched.
Only the license status is read from each page. Nothing else is stored.
"""
import argparse
import datetime
import html
import json
import re
import sys
import time
import urllib.error
import urllib.request
import urllib.robotparser

from status_refresh_common import DEFAULT_OUT, load_files, profile_url, profiles_for, save_file, today_label, write_csv

BASE = "https://apps.calbar.ca.gov/attorney/Licensee/Detail/{}"
UA = "LegalgradsDirectoryBot/1.0 (+https://legalgrads.com)"
ACTIVE = {"Active"}


def clean(s):
    s = re.sub(r"(?s)<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def fetch(n):
    req = urllib.request.Request(BASE.format(n), headers={"User-Agent": UA})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            return e.code, ""
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            print(f"{n}: network error {e}; retry {attempt + 1}/5", flush=True)
            time.sleep(5 * (attempt + 1))
    return 0, ""


def parse_status(n, t):
    m = re.search(r"<h3>\s*<b>(.*?)#(\d+)\s*</b>", t, re.S)
    if not m or m.group(2) != str(n):
        return "", "Not found on State Bar site"
    s = re.search(r"License Status:(.*?)</b>", t, re.S)
    return clean(m.group(1)), (clean(s.group(1)) if s else "Status not shown")


def cache_path(out):
    return out / "ca-status-cache.jsonl"


def read_cache(out):
    rows = {}
    p = cache_path(out)
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            if line.strip():
                r = json.loads(line)
                rows[r["bar"]] = r
    return rows


def do_fetch(args):
    rp = urllib.robotparser.RobotFileParser("https://apps.calbar.ca.gov/robots.txt")
    rp.read()
    if not rp.can_fetch(UA, BASE.format(1)):
        sys.exit("robots.txt disallows the licensee pages; stopping")
    files = load_files()
    bars = sorted({p["barNumber"] for _, _, p in profiles_for(files, "CA")}, key=int)
    today = datetime.date.today().isoformat()
    done = {b for b, r in read_cache(args.out).items() if r["checked"] == today}
    todo = [b for b in bars if b not in done][: args.limit or None]
    print(f"{len(bars)} CA profiles, {len(done)} already checked today, fetching {len(todo)}", flush=True)
    args.out.mkdir(parents=True, exist_ok=True)
    backoff = 60
    with open(cache_path(args.out), "a", encoding="utf-8") as f:
        i = 0
        while i < len(todo):
            n = todo[i]
            t0 = time.time()
            code, text = fetch(n)
            if code in (429, 503) or (code == 200 and re.search(r"captcha|are you a robot|access denied", text[:20000], re.I)):
                if backoff > 960:
                    sys.exit("throttled repeatedly; stopping (rerun later to resume)")
                print(f"{n}: throttled (HTTP {code}); backing off {backoff}s", flush=True)
                time.sleep(backoff)
                backoff *= 2
                continue
            if code == 403:
                sys.exit(f"{n}: HTTP 403; stopping")
            backoff = 60
            if code == 200:
                name, status = parse_status(n, text)
                f.write(json.dumps({"bar": n, "name": name, "status": status, "checked": today}) + "\n")
                f.flush()
            else:
                print(f"{n}: HTTP {code}; will retry next run", flush=True)
            i += 1
            if i % 250 == 0:
                print(f"{i}/{len(todo)} fetched", flush=True)
            time.sleep(max(0, args.delay - (time.time() - t0)))
    print("fetch finished", flush=True)


def do_apply(args):
    cache = read_cache(args.out)
    files = load_files()
    label = args.date
    stats = {"listed": 0, "confirmedActive": 0, "statusTextChanged": 0, "notActive": 0, "notCheckedYet": 0}
    report, changed = [], []
    touched = set()
    for name, i, p in profiles_for(files, "CA"):
        stats["listed"] += 1
        r = cache.get(p["barNumber"])
        if not r:
            stats["notCheckedYet"] += 1
            continue
        checked = datetime.date.fromisoformat(r["checked"])
        if r["status"] in ACTIVE:
            stats["confirmedActive"] += 1
            new_label = today_label(checked) if not label else label
            if p.get("status") != r["status"]:
                stats["statusTextChanged"] += 1
            if p.get("status") != r["status"] or p.get("lastVerified") != new_label:
                p["status"] = r["status"]
                p["lastVerified"] = new_label
                touched.add(name)
                changed.append(profile_url(p))
        else:
            stats["notActive"] += 1
            report.append({"state": "CA", "name": p["name"], "bar_number": p["barNumber"], "url": profile_url(p),
                           "listed_status": p.get("status", ""), "new_status": r["status"],
                           "checked_on": r["checked"], "source_url": BASE.format(p["barNumber"])})
    by_status = {}
    for row in report:
        by_status[row["new_status"]] = by_status.get(row["new_status"], 0) + 1
    write_csv(args.out / "ca-not-active.csv", sorted(report, key=lambda x: (x["new_status"], x["name"])))
    (args.out / "ca-refresh-report.json").write_text(json.dumps({**stats, "notActiveByStatus": by_status}, indent=1) + "\n")
    if args.write:
        for name in touched:
            save_file(name, files[name])
    print(json.dumps({**stats, "notActiveByStatus": by_status, "wrote": sorted(touched) if args.write else []}, indent=1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("step", choices=["fetch", "apply"])
    ap.add_argument("--delay", type=float, default=1.5)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--date", default="")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--out", type=lambda s: __import__("pathlib").Path(s), default=DEFAULT_OUT)
    args = ap.parse_args()
    do_fetch(args) if args.step == "fetch" else do_apply(args)


if __name__ == "__main__":
    main()
