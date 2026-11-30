#!/usr/bin/env python3
"""Shared Google Photos album -> local media + contact sheets to choose the best moments.

usage: python3 -I gphotos.py <album_url> <workdir> [--max-photos 30]
writes: <workdir>/album.json, raw/NN.jpg|mp4 (full quality), px/NN.mp4 (1080x1920 30fps proxies),
        sheets/sheet_NN.jpg (one frame per second, timestamps burned in), sheets/photos.jpg
Network hosts needed: photos.app.goo.gl, photos.google.com, lh3.googleusercontent.com, video-downloads.googleusercontent.com
"""
import json, re, subprocess, sys, urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
FONT = str(Path(__file__).resolve().parents[4] / "assets/fonts/Inter-Bold.otf")

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "fr-FR"})
    return urllib.request.urlopen(req, timeout=120)

def parse(html):
    items = re.findall(r'\["(AF1Qip[A-Za-z0-9_\-]+)",\["(https://lh3\.googleusercontent\.com/pw/[A-Za-z0-9_\-]+)",(\d+),(\d+)', html)
    seen = {}
    for i, u, w, h in items:
        seen.setdefault(i, (u, int(w), int(h)))
    d = [{"id": i, "url": u, "w": w, "h": h} for i, (u, w, h) in seen.items()]
    pos = [html.find('["' + o["id"] + '",["https') for o in d]
    order = sorted(range(len(d)), key=lambda i: pos[i])
    for j, i in enumerate(order):
        a = pos[i]; b = pos[order[j + 1]] if j + 1 < len(order) else a + 4000
        d[i]["video"] = "76647426" in html[a:b]   # Google Photos' video marker
    return d

def main():
    url, work = sys.argv[1], Path(sys.argv[2])
    for sub in ("raw", "px", "sheets"): (work / sub).mkdir(parents=True, exist_ok=True)
    html = get(url).read().decode("utf-8", "ignore")
    title = re.search(r"<title>(.*?)</title>", html, re.S)
    items = parse(html)
    print("album:", title.group(1).strip() if title else "?", "|", len(items), "items,", sum(o["video"] for o in items), "videos")
    for k, o in enumerate(items):
        o["file"] = f"raw/{k:02d}." + ("mp4" if o["video"] else "jpg")
    (work / "album.json").write_text(json.dumps(items, indent=1))

    def dl(o):
        p = work / o["file"]
        if p.exists() and p.stat().st_size > 0: return
        with get(o["url"] + ("=dv" if o["video"] else "=w2000-h2000")) as r, open(p, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b: break
                f.write(b)
    with ThreadPoolExecutor(8) as ex: list(ex.map(dl, items))

    vids = [o for o in items if o["video"]]
    def proxy(o):
        n = Path(o["file"]).stem; out = work / "px" / f"{n}.mp4"
        if not out.exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(work / o["file"]), "-vf",
                            "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
                            "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", str(out)], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out), "-vf",
                        f"fps=1,scale=180:320,drawtext=fontfile={FONT}:text='{n} %{{eif\\:t\\:d}}s':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=12x5",
                        "-frames:v", "1", str(work / "sheets" / f"sheet_{n}.jpg")], check=True)
        o["duration"] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout or 0)
    with ThreadPoolExecutor(3) as ex: list(ex.map(proxy, vids))

    from PIL import Image, ImageOps, ImageDraw
    photos = [o for o in items if not o["video"]]
    if photos:
        cols = 5; rows = (len(photos) + cols - 1) // cols
        s = Image.new("RGB", (cols * 300, rows * 330), "black"); dr = ImageDraw.Draw(s)
        for i, o in enumerate(photos):
            im = ImageOps.exif_transpose(Image.open(work / o["file"])).convert("RGB"); im.thumbnail((290, 300))
            x, y = (i % cols) * 300, (i // cols) * 330; s.paste(im, (x, y)); dr.text((x + 4, y + 4), o["file"], fill="yellow")
        s.save(work / "sheets" / "photos.jpg", quality=85)
    (work / "album.json").write_text(json.dumps(items, indent=1))
    for o in items:
        print(o["file"], f'{o.get("duration", 0):.1f}s' if o["video"] else f'{o["w"]}x{o["h"]}')

main()
