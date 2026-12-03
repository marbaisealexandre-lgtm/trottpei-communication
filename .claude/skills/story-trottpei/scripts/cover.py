#!/usr/bin/env python3
"""Couverture (miniature) d'un reel / TikTok : une image de la vidéo + le gros titre écrit dessus, dans le style maison.

usage: python3 -I cover.py <photo.jpg | video.mp4> <out.jpg> "<ligne 1|ligne 2>" [--t 3.2] [--x 0.5] [--y 860]
                           [--color yellow|lime|white] [--tag "TEXTE"] [--tag-style yellow|lime|orange] [--size big|mid|huge]
  --t      : pour une vidéo (ex. le reel monté), l'instant de l'image en secondes
  --x      : pour une photo paysage, le point de cadrage horizontal (0 à 1)
writes: <out.jpg> (1080x1920, pour Instagram) et <out>-4x5.jpg (480x600, pour la carte du cockpit)
Le titre reste dans la zone centrale, visible aussi dans la grille du profil (recadrage 3:4).
"""
import argparse, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from PIL import Image, ImageDraw, ImageOps
import story as S

a = argparse.ArgumentParser()
a.add_argument("src"); a.add_argument("out"); a.add_argument("title")
a.add_argument("--t", type=float, default=0.0); a.add_argument("--x", type=float, default=0.5); a.add_argument("--y", type=int, default=860)
a.add_argument("--color", default="yellow"); a.add_argument("--tag"); a.add_argument("--tag-style", default="yellow")
a.add_argument("--size", default="big")
o = a.parse_args()

src = Path(o.src)
if src.suffix.lower() in (".mp4", ".mov"):
    tmp = Path(tempfile.mkdtemp()) / "f.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(o.t), "-i", str(src), "-frames:v", "1", str(tmp)], check=True)
    im = Image.open(tmp).convert("RGB")
else:
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
w, h = im.size; r = S.W / S.H
if w / h > r:
    nw = int(h * r); x = int((w - nw) * o.x); im = im.crop((x, 0, x + nw, h))
else:
    nh = int(w / r); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
img = im.resize((S.W, S.H), Image.LANCZOS).convert("RGBA")

# voile sombre doux derrière le titre pour la lisibilité
lines = o.title.split("|"); n, s = S.SIZES[o.size]; f = S.font(n, s); lh = int(s * 1.08)
top = o.y - (90 if o.tag else 0) - 120; bot = o.y + lh * len(lines) + 120
veil = Image.new("RGBA", (S.W, S.H), (0, 0, 0, 0)); vd = ImageDraw.Draw(veil)
for yy in range(max(0, top - 260), min(S.H, bot + 260)):
    k = 1 - min(1, max(0, (top - yy) / 260, (yy - bot) / 260)) ** 0.7; k = k * k * (3 - 2 * k)
    vd.line([(0, yy), (S.W, yy)], fill=(0, 30, 33, int(130 * k)))
img.alpha_composite(veil)
if o.tag:
    bg, fg = S.TAGS[o.tag_style]
    S.label(img, o.tag, S.font("InterDisplay-Black.otf", 52), S.W / 2, o.y - 70, 1, bg + (255,), fg + (255,))
for i, line in enumerate(lines):
    S.shadow_text(img, line, f, S.W / 2, o.y + i * lh, 1, fill=S.COLORS[o.color])
out = Path(o.out); rgb = img.convert("RGB"); rgb.save(out, quality=92)
c = rgb.crop((0, (S.H - 1350) // 2, S.W, (S.H - 1350) // 2 + 1350)).resize((480, 600), Image.LANCZOS)
c.save(out.with_name(out.stem + "-4x5.jpg"), quality=88)
print(out, out.with_name(out.stem + "-4x5.jpg"))
