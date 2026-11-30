#!/usr/bin/env python3
"""When was each photo / video taken? -> <workdir>/times.json, used to write the timeline (départ, pauses, retour).

usage: python3 -I times.py <workdir> [--fetch]
Reads <workdir>/album.json (from gphotos.py) and raw/. Order of trust:
  1. EXIF DateTimeOriginal of the photo (phone local time = Réunion time),
  2. with --fetch: EXIF read from the first 128 KB of the ORIGINAL file on Google Photos (=d), when the resized copy lost it,
  3. video creation_time (stored in UTC, converted to Réunion time, UTC+4),
  4. otherwise guessed between neighbours in album order (marked "guess": never show a guessed time without Alexandre's OK).
"""
import json, subprocess, sys, urllib.request, io
from datetime import datetime, timedelta, timezone
from pathlib import Path
from PIL import Image, ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES = True
RUN = timezone(timedelta(hours=4))
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"

def exif_time(fp):
    try:
        ex = Image.open(fp).getexif(); v = ex.get_ifd(0x8769).get(36867) or ex.get(306)
        return datetime.strptime(v.strip("\x00 "), "%Y:%m:%d %H:%M:%S") if v else None
    except Exception:
        return None

def video_time(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags=creation_time", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True).stdout.strip()
    try:
        t = datetime.fromisoformat(out.replace("Z", "+00:00"))
        return None if t.year < 2010 else t.astimezone(RUN).replace(tzinfo=None)
    except Exception:
        return None

def main():
    work = Path(sys.argv[1]); fetch = "--fetch" in sys.argv
    items = json.loads((work / "album.json").read_text())
    for o in items:
        p = work / o["file"]; t, src = None, None
        if o.get("video"): t, src = video_time(p), "video"
        else:
            t, src = exif_time(p), "exif"
            if t is None and fetch:
                try:
                    req = urllib.request.Request(o["url"] + "=d", headers={"User-Agent": UA, "Range": "bytes=0-131071"})
                    t, src = exif_time(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())), "exif-original"
                except Exception:
                    t = None
        o["taken"] = t.isoformat(timespec="minutes") if t else None; o["taken_src"] = src if t else None
    known = [i for i, o in enumerate(items) if o["taken"]]
    for i, o in enumerate(items):
        if o["taken"] or not known: continue
        a = max((k for k in known if k < i), default=None); b = min((k for k in known if k > i), default=None)
        ta = datetime.fromisoformat(items[a]["taken"]) if a is not None else None
        tb = datetime.fromisoformat(items[b]["taken"]) if b is not None else None
        g = ta + (tb - ta) * ((i - a) / (b - a)) if ta and tb else (ta or tb)
        o["taken"] = g.isoformat(timespec="minutes"); o["taken_src"] = "guess"
    (work / "times.json").write_text(json.dumps([{"file": o["file"], "taken": o["taken"], "src": o["taken_src"]} for o in items], indent=1))
    for o in sorted(items, key=lambda o: o["taken"] or "9"):
        print(o["file"], (o["taken"] or "?").replace("T", " "), o["taken_src"] or "")

main()
