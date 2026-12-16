#!/usr/bin/env python3
"""Immich day folder (on Alexandre's server) -> tag list + contact sheets to choose the best moments. Read-only on the originals.

usage: python3 -I immich.py <day_folder> <workdir> [--all]
  day_folder: .../library/library/admin/YYYY/MM/DD (originals with their .xmp tags next to them)
  --all:      also sheets for phone clips without any Moment/Emotion/Convivial tag (skipped by default: pocket shots, ground...)
writes: <workdir>/media.json (file, tags, duration, size) and <workdir>/sheets/*.jpg (small, timestamps burned in)
Resumable: existing sheets are kept, so run it again if the shell's time limit cuts it.
"""
import json, re, subprocess, sys
from pathlib import Path

def probe(p):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams",
        "-show_format", "-of", "json", str(p)], capture_output=True, text=True).stdout or "{}")
    s = (j.get("streams") or [{}])[0]; rot = s.get("tags", {}).get("rotate") or next((x["rotation"] for x in s.get("side_data_list", []) if "rotation" in x), 0)
    w, h = s.get("width", 0), s.get("height", 0)
    if abs(int(float(rot))) in (90, 270): w, h = h, w
    return w, h, float(j.get("format", {}).get("duration", 0))

def main():
    args = [a for a in sys.argv[1:] if a != "--all"]; every = "--all" in sys.argv
    day, work = Path(args[0]), Path(args[1]); sheets = work / "sheets"; sheets.mkdir(parents=True, exist_ok=True)
    media, photos = [], []
    for p in sorted(day.iterdir()):
        ext = p.suffix.lower()
        if ext not in (".mp4", ".mov", ".jpg", ".jpeg"): continue
        x = p.with_name(p.name + ".xmp")
        tags = sorted(set(re.findall(r"<rdf:li>([^<]+)</rdf:li>", x.read_text("utf-8", "ignore")))) if x.exists() else []
        media.append({"file": str(p), "tags": tags})
        if ext in (".jpg", ".jpeg"): photos.append(p)
    n = 0
    for m in media:
        p = Path(m["file"])
        if p in photos: continue
        n += 1; m["id"] = f"V{n:02d}"; m["w"], m["h"], m["dur"] = probe(p)
        useful = "Source/Drone" in m["tags"] or any(t.split("/")[0] in ("Moment", "Emotion", "Convivial") for t in m["tags"])
        m["sheet"] = bool(useful or every); out = sheets / f"{m['id']}.jpg"
        if not m["sheet"] or out.exists(): continue
        step = max(1, -(-int(m["dur"]) // 48)); count = max(1, int(m["dur"] / step) + 1)
        wide = m["w"] > m["h"]; size, cols = ("320:180", 6) if wide else ("180:320", 12)
        rows = -(-count // cols)
        # key frames only: fast, even on 4K HEVC
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-skip_frame", "nokey", "-i", str(p), "-vf",
            f"fps=1/{step},scale={size},drawtext=text='{m['id']} %{{eif\\:t\\:d}}s':x=4:y=4:fontsize=20:fontcolor=yellow:box=1:boxcolor=black,tile={cols}x{rows}",
            "-frames:v", "1", str(out)])
    if photos:
        from PIL import Image, ImageOps, ImageDraw
        s = Image.new("RGB", (5 * 300, -(-len(photos) // 5) * 330)); d = ImageDraw.Draw(s)
        for i, p in enumerate(photos):
            im = ImageOps.exif_transpose(Image.open(p)).convert("RGB"); im.thumbnail((290, 300))
            xy = (i % 5 * 300, i // 5 * 330); s.paste(im, xy); d.text((xy[0] + 4, xy[1] + 4), p.name, fill="yellow")
        s.save(sheets / "photos.jpg", quality=85)
    (work / "media.json").write_text(json.dumps(media, indent=1, ensure_ascii=False))
    for m in media:
        print(m.get("id", "photo"), Path(m["file"]).name, f"{m.get('dur', 0):.0f}s", ",".join(m["tags"]), "" if m.get("sheet", True) else "(no useful tag: skipped)")

main()
