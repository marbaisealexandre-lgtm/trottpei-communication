#!/usr/bin/env python3
"""Planche de contrôle : tous les aperçus avec les zones couvertes par Reels/TikTok en rouge.
usage: python3 scripts/planche-controle.py  → out/previews/_controle-zones.jpg"""
from pathlib import Path
from PIL import Image, ImageDraw
fs = sorted(p for p in Path("out/previews").glob("*.png"))
w, h, cols = 270, 480, 5
rows = (len(fs) + cols - 1) // cols
s = Image.new("RGB", (cols * w, rows * (h + 30)), "white")
d = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGBA").resize((w, h))
    o = Image.new("RGBA", im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(o)
    od.rectangle([0, 0, w, 250 * h // 1920], fill=(255, 0, 0, 90))
    od.rectangle([0, h - 340 * h // 1920, w, h], fill=(255, 0, 0, 90))
    im = Image.alpha_composite(im, o).convert("RGB")
    x, y = (i % cols) * w, (i // cols) * (h + 30)
    s.paste(im, (x, y)); d.text((x + 4, y + h + 8), f.stem, fill="black")
s.save("out/previews/_controle-zones.jpg", quality=88)
print("out/previews/_controle-zones.jpg")
