#!/usr/bin/env python3
"""Trott'Péi souvenir video: spec.json -> long souvenir film (3-4 min) in 9:16 (1080x1920) and/or 16:9 (1920x1080).

usage: python3 -I souvenir.py <workdir>/spec.json [--format v|h|both]      (default both)
writes <out>-9x16.mp4 and/or <out>-16x9.mp4 next to the spec.

The house style lives here (same colours, fonts, pops and flashes as the story). A spec only says WHICH shots,
WHICH words and WHEN. One spec gives both formats: text is placed with "pos" (top|mid|low) + "line" (0,1,2…),
never with pixels, so it lands in the right place in each format.

spec.json
{
  "out": "souvenir-volcan-2026-11-22",
  "music": "music.mp3",                                    # optional (music.py), looped if short, fades out at the end
  "segments": [                                            # in order
    {"type": "title", "dur": 5.5, "bg": {"src": "raw/03.mp4", "from": 2, "to": 8},     # or {"photo": "raw/01.jpg"}
     "balade": "Volcan · lever de soleil", "date": "samedi 22 novembre 2026", "group": "avec la team Apprentis d'Auteuil"},

    {"type": "clip", "src": "raw/05.mp4", "from": 1.0, "to": 4.0, "speed": 1.2, "x": 0.5, "xh": 0.5,
     "in": "flash",                                        # how this shot arrives: flash (default) | slide | zoom | fade | cut
     "items": [                                            # times relative to THIS segment
       {"type": "step", "time": "6h10", "text": "Départ du Pas de Bellecombe", "at": 0.2, "until": 3.0},
       {"type": "tag",  "text": "C'EST PARTI !", "pos": "top", "line": 0, "at": 0.3, "until": 2.5, "style": "lime"},
       {"type": "text", "text": "direction le volcan", "pos": "top", "line": 1, "at": 0.6, "until": 2.5, "size": "mid"},
       {"type": "heart", "pos": "top", "line": 2, "at": 1.0, "until": 2.5},
       {"type": "pip", "photo": "raw/09.jpg", "at": 0.8, "until": 2.8, "side": "right"}   # a picture that comes over the shot
     ]},
    {"type": "clip", "photo": "raw/12.jpg", "dur": 2.5, "x": 0.4, "zoom": 0.0012},

    {"type": "trio", "dur": 6.0, "in": "slide", "final": 2,   # 3 shots stacked (9:16) / side by side (16:9);
     "srcs": [{"photo": "raw/14.jpg"}, {"src": "raw/07.mp4", "from": 3, "to": 9}, {"photo": "raw/18.jpg"}],
     "items": [...]},                                      # each one grows in turn, then "final" takes the whole screen

    {"type": "end", "dur": 5.0, "line": "Merci d'avoir roulé avec nous !"}   # teal wipe, island, logo, slogan, site
  ]
}
Sources: "src" (video, from/to in source seconds, speed) or "photo" (+ "dur", "zoom" push-in per frame).
"x"/"y" = focus 0..1 when cropping; "xh"/"yh" override them for 16:9. "fit": crop|blur (auto: a vertical source in
16:9 gets a blurred background instead of a crop).
Text items: tag (style lime|orange, size, rot), text (size big|mid|huge|small, color white|lime), heart, step, pip.
"""
import json, math, subprocess, sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[4]
FONTS = ROOT / "assets/fonts"
LOGO = ROOT / "assets/Logo-1-1.png"
ISLAND = ROOT / "assets/island.txt"
FPS = 30
LIME, TEAL, WHITE, ORANGE, GREEN = (181, 230, 29), (0, 53, 57), (255, 255, 255), (255, 105, 0), (43, 182, 115)
SIZES = {"big": ("InterDisplay-BlackItalic.otf", 112), "mid": ("InterDisplay-BlackItalic.otf", 84),
         "huge": ("InterDisplay-BlackItalic.otf", 150), "small": ("Inter-ExtraBold.otf", 50)}
LINE_H = 118

W = H = 0; V = True; ANCH = {}; GRAD = GRADB = None; STEPS = []

def setup(fmt):
    global W, H, V, ANCH, GRAD
    V = fmt == "v"
    W, H = (1080, 1920) if V else (1920, 1080)
    ANCH = {"top": 430, "mid": 760, "low": 1060} if V else {"top": 200, "mid": 430, "low": 660}
    gh = 900 if V else 620
    GRAD = Image.new("RGBA", (W, gh), (0, 0, 0, 0)); gd = ImageDraw.Draw(GRAD)
    for y in range(gh): gd.line([(0, y), (W, y)], fill=(0, 30, 33, int(150 * (1 - y / gh) ** 1.6)))
    global GRADB
    GRADB = GRAD.transpose(Image.FLIP_TOP_BOTTOM)

_fonts = {}
def font(n, s):
    if (n, s) not in _fonts: _fonts[(n, s)] = ImageFont.truetype(str(FONTS / n), s)
    return _fonts[(n, s)]

def ease(t): t = max(0, min(1, t)); return 1 - (1 - t) ** 3
def ease_io(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def back(t, s=1.7): t = max(0, min(1, t)) - 1; return t * t * ((s + 1) * t + s) + 1

def run(*a): subprocess.run(list(a), check=True)

def paste(img, tile, x, y, alpha=1.0):
    """alpha_composite that tolerates tiles partly off-screen."""
    x, y = int(round(x)), int(round(y))
    l, t = max(0, x), max(0, y); r, b = min(img.width, x + tile.width), min(img.height, y + tile.height)
    if r <= l or b <= t or alpha <= 0.01: return
    part = tile.crop((l - x, t - y, r - x, b - y))
    if alpha < 0.999: part.putalpha(part.getchannel("A").point(lambda v: int(v * alpha)))
    img.alpha_composite(part, (l, t))

# ---------- text, tags, hearts (cached tiles: only alpha and position change per frame) ----------
_tiles = {}
def text_tile(text, fn, size, fill):
    key = (text, fn, size, fill)
    if key not in _tiles:
        f = font(fn, size); bb = f.getbbox(text); m = 34
        w, h = bb[2] - bb[0] + 2 * m, bb[3] - bb[1] + 2 * m
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((m - bb[0], m - bb[1] + 6), text, font=f, fill=(0, 0, 0, 150))
        t = sh.filter(ImageFilter.GaussianBlur(10))
        ImageDraw.Draw(t).text((m - bb[0], m - bb[1]), text, font=f, fill=fill + (255,))
        _tiles[key] = (t, m, bb)
    return _tiles[key]

def put_text(img, text, fn, size, cx, y, u, fill=WHITE, rise=60, left=None):
    if u <= 0: return
    p = ease(min(1, u / 0.3)); t, m, bb = text_tile(text, fn, size, fill)
    x = (left - m) if left is not None else cx - t.width / 2
    paste(img, t, x, y + (1 - p) * rise + bb[1] - m, p)

def fit_size(text, fn, size, maxw):
    while size > 30 and font(fn, size).getlength(text) > maxw: size -= 4
    return size

_tags = {}
def label(img, text, fnt_name, size, cx, y, u, bg, fg, pad=(34, 18), rot=-3, left=None):
    if u <= 0: return
    key = (text, fnt_name, size, bg, fg, tuple(pad), rot)
    if key not in _tags:
        f = font(fnt_name, size); tb = f.getbbox(text)
        w, h = tb[2] - tb[0] + 2 * pad[0], tb[3] - tb[1] + 2 * pad[1]
        tile = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0)); td = ImageDraw.Draw(tile)
        td.rounded_rectangle([20, 20, 20 + w, 20 + h], radius=22, fill=bg + (255,))
        td.text((20 + pad[0] - tb[0], 20 + pad[1] - tb[1]), text, font=f, fill=fg + (255,))
        _tags[key] = tile.rotate(rot, resample=Image.BICUBIC, expand=True)
    tile = _tags[key]; s = back(min(1, u / 0.28))
    if s < 0.999 or s > 1.001:
        tile = tile.resize((max(1, int(tile.width * s)), max(1, int(tile.height * s))), Image.BILINEAR)
    x = (left - 20) if left is not None else cx - tile.width / 2
    paste(img, tile, x, y - tile.height / 2, min(1, u / 0.08))

def heart(d, cx, cy, r, fill):
    pts = []
    for i in range(80):
        a = 2 * math.pi * i / 80
        x = 16 * math.sin(a) ** 3; y = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
        pts.append((cx + x * r / 16, cy - y * r / 16))
    d.polygon(pts, fill=fill)

# ---------- island outline ----------
def island_pts():
    import re
    n = list(map(float, re.findall(r"-?[\d.]+", ISLAND.read_text())))
    return [(n[i] / 1000, n[i + 1] / 1000) for i in range(0, len(n) - 1, 2)]
ISLE = island_pts()

def draw_island(img, cx, cy, width, prog, color, stroke=7, fill_alpha=0):
    h = width * 0.894; pts = [(cx - width / 2 + x * width, cy - h / 2 + y * width) for x, y in ISLE]
    layer = Image.new("RGBA", (int(width) + 40, int(h) + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    ox, oy = cx - width / 2 - 20, cy - h / 2 - 20; loc = [(x - ox, y - oy) for x, y in pts]
    if fill_alpha: d.polygon(loc, fill=color + (int(fill_alpha),))
    k = max(2, int(len(loc) * min(1, prog)))
    d.line(loc[:k] + ([loc[0]] if prog >= 1 else []), fill=color + (255,), width=stroke, joint="curve")
    if prog < 1: d.ellipse([loc[k - 1][0] - 12, loc[k - 1][1] - 12, loc[k - 1][0] + 12, loc[k - 1][1] + 12], fill=WHITE + (255,))
    paste(img, layer, ox, oy)

# ---------- sources ----------
def probe(p):
    out = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                     "stream=width,height:stream_side_data=rotation", "-of", "json", str(p)],
                                    capture_output=True, text=True).stdout)["streams"][0]
    w, h = out["width"], out["height"]
    rot = next((abs(int(sd.get("rotation", 0))) for sd in out.get("side_data_list", []) if "rotation" in sd), 0)
    return (h, w) if rot in (90, 270) else (w, h)

def cover_crop(im, pw, ph, fx=0.5, fy=0.5):
    w, h = im.size
    if w / h > pw / ph: nw = int(h * pw / ph); box = (int((w - nw) * fx), 0, int((w - nw) * fx) + nw, h)
    else: nh = int(w * ph / pw); box = (0, int((h - nh) * fy), w, int((h - nh) * fy) + nh)
    return im.crop(box).resize((pw, ph), Image.BILINEAR)

def blur_fit(im, bw, bh):
    bg = cover_crop(im, bw // 8, bh // 8).filter(ImageFilter.GaussianBlur(5)).resize((bw, bh), Image.BILINEAR)
    bg = Image.blend(bg, Image.new("RGB", (bw, bh), TEAL), 0.25)
    fg = im.copy(); fg.thumbnail((bw, bh), Image.LANCZOS)
    bg.paste(fg, ((bw - fg.width) // 2, (bh - fg.height) // 2)); return bg

class Src:
    """One photo or video piece. mode 'frame' -> exactly box (crop or blurred fit); 'cover' -> natural aspect covering box."""
    def __init__(self, d, c, box, mode="frame"):
        self.last = None; self.p = None; bw, bh = box
        fx = c.get("xh", c.get("x", 0.5)) if not V else c.get("x", 0.5)
        fy = c.get("yh", c.get("y", 0.5)) if not V else c.get("y", 0.5)
        self.fx, self.fy = fx, fy
        if "photo" in c:
            im = ImageOps.exif_transpose(Image.open(d / c["photo"])).convert("RGB")
            self.zoom = c.get("zoom", 0.0010); self.n = int(round(c.get("dur", 2.0) * FPS))
            if mode == "frame":
                blur = c.get("fit") == "blur" or (c.get("fit", "auto") == "auto" and not V and im.width < im.height)
                big = (int(bw * 1.15), int(bh * 1.15))
                self.base = blur_fit(im, *big) if blur else cover_crop(im, *big, fx, fy); self.size = (bw, bh)
            else:
                s = max(bw / im.width, bh / im.height) * 1.15
                self.base = im.resize((max(2, int(im.width * s)), max(2, int(im.height * s))), Image.BILINEAR)
                self.size = (int(self.base.width / 1.15), int(self.base.height / 1.15))
        else:
            sw, sh = probe(d / c["src"]); sp = c.get("speed", 1.0)
            self.n = int(round((c["to"] - c["from"]) / sp * FPS))
            pre = f"[0:v]setpts=PTS/{sp},fps={FPS}"
            if mode == "frame":
                blur = c.get("fit") == "blur" or (c.get("fit", "auto") == "auto" and not V and sw < sh)
                if blur:
                    g = (f"{pre},split[a][b];[a]scale={bw // 8}:{bh // 8}:force_original_aspect_ratio=increase,crop={bw // 8}:{bh // 8},"
                         f"gblur=sigma=5,scale={bw}:{bh},eq=brightness=-0.07[bg];[b]scale=-2:{bh}[fg];[bg][fg]overlay=(W-w)/2:0[o]")
                else:
                    g = f"{pre},scale={bw}:{bh}:force_original_aspect_ratio=increase,crop={bw}:{bh}:(iw-{bw})*{fx}:(ih-{bh})*{fy}[o]"
                self.size = (bw, bh)
            else:
                s = max(bw / sw, bh / sh); ow, oh = int(sw * s) // 2 * 2, int(sh * s) // 2 * 2
                g = f"{pre},scale={ow}:{oh}[o]"; self.size = (ow, oh)
            self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(c["from"]), "-t", str(c["to"] - c["from"]),
                                       "-i", str(d / c["src"]), "-filter_complex", g, "-map", "[o]", "-f", "rawvideo",
                                       "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)

    def frame(self, i):
        if self.p is None:
            z = min(0.15, self.zoom * i); bw, bh = self.base.size
            cw, ch = bw / (1 + z), bh / (1 + z); x0 = (bw - cw) * (self.fx if hasattr(self, "fx") else 0.5); y0 = (bh - ch) / 2
            return self.base.resize(self.size, Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
        need = self.size[0] * self.size[1] * 3
        raw = self.p.stdout.read(need)
        if len(raw) < need:
            if self.last is None: return Image.new("RGB", self.size, TEAL)
            return self.last
        self.last = Image.frombytes("RGB", self.size, raw); return self.last

    def close(self):
        if self.p: self.p.stdout.close(); self.p.kill(); self.p.wait()

# ---------- items ----------
def item_y(it): return ANCH[it.get("pos", "top")] + it.get("line", 0) * LINE_H

def draw_step(img, it, u):
    k = it["_idx"]; a = min(1, u / 0.25)
    if V:
        y_pill, y_txt, rail_y, x0, x1 = 1250, 1310, 1500, 130, 950
        label(img, it["time"], "InterDisplay-Black.otf", 58, W / 2, y_pill, u, LIME, TEAL, rot=-2)
        s = fit_size(it["text"], "InterDisplay-BlackItalic.otf", 76, W - 120)
        put_text(img, it["text"], "InterDisplay-BlackItalic.otf", s, W / 2, y_txt, u - 0.12, rise=40)
    else:
        y_pill, rail_y, x0, x1 = 840, 990, 110, 1810
        label(img, it["time"], "InterDisplay-Black.otf", 58, 0, y_pill, u, LIME, TEAL, rot=-2, left=100)
        pw = font("InterDisplay-Black.otf", 58).getlength(it["time"]) + 68 + 40
        s = fit_size(it["text"], "InterDisplay-BlackItalic.otf", 76, W - 200 - pw)
        bb = font("InterDisplay-BlackItalic.otf", s).getbbox(it["text"])
        put_text(img, it["text"], "InterDisplay-BlackItalic.otf", s, 0, y_pill - (bb[1] + bb[3]) / 2, u - 0.12, rise=40, left=100 + pw)
    n = len(STEPS)
    if n < 2: return
    layer = Image.new("RGBA", (W, 80), (0, 0, 0, 0)); d = ImageDraw.Draw(layer); cy = 40
    xs = [x0 + (x1 - x0) * j / (n - 1) for j in range(n)]
    d.line([(x0, cy), (x1, cy)], fill=(255, 255, 255, 110), width=6)
    prev = xs[k - 1] if k else x0; cur = prev + (xs[k] - prev) * ease(u / 0.7)
    d.line([(x0, cy), (cur, cy)], fill=LIME + (255,), width=8)
    for j, x in enumerate(xs):
        if j < k: d.ellipse([x - 11, cy - 11, x + 11, cy + 11], fill=LIME + (255,))
        elif j > k: d.ellipse([x - 10, cy - 10, x + 10, cy + 10], fill=(255, 255, 255, 200))
    if u > 0.6:
        r = 17 * back((u - 0.6) / 0.3) * (1 + 0.08 * math.sin(u * 9))
        d.ellipse([xs[k] - r - 8, cy - r - 8, xs[k] + r + 8, cy + r + 8], outline=LIME + (150,), width=4)
        d.ellipse([xs[k] - r, cy - r, xs[k] + r, cy + r], fill=LIME + (255,))
    paste(img, layer, 0, rail_y - cy, a)

class Pip:
    def __init__(self, d, it):
        self.it = it; self.src = None; self.d = d; self.i = 0
        if V: self.cw = int(W * it.get("size", 0.5)); self.ch = int(self.cw * 1.25)
        else: self.ch = int(H * it.get("size", 0.56)); self.cw = int(self.ch * 1.25)
    def draw(self, img, u):
        it = self.it; dur = it["until"] - it["at"]
        if self.src is None:
            c = dict(it); c.setdefault("dur", dur + 0.5); self.src = Src(self.d, c, (self.cw, self.ch), "cover")
        fr = cover_crop(self.src.frame(self.i), self.cw, self.ch, self.src.fx, self.src.fy); self.i += 1
        b = 12; card = Image.new("RGBA", (self.cw + 2 * b, self.ch + 2 * b), WHITE + (255,)); card.paste(fr, (b, b))
        right = it.get("side", "right") == "right"; sgn = 1 if right else -1
        pin, pout = back(u / 0.45, 1.3), ease((u - (dur - 0.35)) / 0.35)
        rot = sgn * (-4 - 10 * (1 - min(1, u / 0.45)))
        card = card.rotate(rot, resample=Image.BILINEAR, expand=True)
        sh = Image.new("RGBA", card.size, (0, 0, 0, 0)); sh.putalpha(card.getchannel("A").point(lambda v: v // 2))
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        cx = (W * (0.68 if right else 0.32)) if V else (W * (0.73 if right else 0.27))
        cy = H * (0.60 if V else 0.52)
        off = (1 - pin + pout) * (W * 0.6) * sgn
        paste(img, sh, cx + off - card.width / 2 + 10, cy - card.height / 2 + 18)
        paste(img, card, cx + off - card.width / 2, cy - card.height / 2)
    def close(self):
        if self.src: self.src.close()

def draw_items(img, items, t, pips):
    for it in items:
        if not (it["at"] - 0.01 <= t < it.get("until", 1e9)): continue
        u = t - it["at"]; ty = it["type"]
        if ty == "tag":
            bg, fg = (LIME, TEAL) if it.get("style", "lime") == "lime" else (ORANGE, WHITE)
            fn = "InterDisplay-BlackItalic.otf" if it.get("size") else "InterDisplay-Black.otf"
            label(img, it["text"], fn, it.get("size", 54), W / 2, item_y(it), u, bg, fg, rot=it.get("rot", -3),
                  pad=tuple(it.get("pad", (34, 18))))
        elif ty == "text":
            fn, s = SIZES[it.get("size", "big")]; s = fit_size(it["text"], fn, s, W - 100)
            put_text(img, it["text"], fn, s, W / 2, item_y(it) - s * 0.55, u, fill=LIME if it.get("color") == "lime" else WHITE,
                     rise=it.get("rise", 60))
        elif ty == "heart":
            r = it.get("r", 44) * back(min(1, u / 0.25)) * (1 + 0.06 * math.sin(u * 14))
            heart(ImageDraw.Draw(img), it.get("x", 0.5) * W, item_y(it), r, GREEN + (255,))
        elif ty == "step":
            draw_step(img, it, u)
        elif ty == "pip":
            pips[id(it)].draw(img, u)

# ---------- segments: each yields RGBA frames at W x H ----------
def seg_len(s):
    if s["type"] in ("title", "trio", "end"): return int(round(s.get("dur", 5) * FPS))
    if "photo" in s: return int(round(s.get("dur", 2.0) * FPS))
    return int(round((s["to"] - s["from"]) / s.get("speed", 1.0) * FPS))

def gen_clip(d, s):
    src = Src(d, s, (W, H)); pips = {id(it): Pip(d, it) for it in s.get("items", []) if it["type"] == "pip"}
    try:
        for i in range(src.n):
            img = src.frame(i).convert("RGBA")
            if s.get("shade", True) and any(it["type"] in ("tag", "text", "heart") for it in s.get("items", [])):
                img.alpha_composite(GRAD, (0, 0))
            if any(it["type"] == "step" and it["at"] <= i / FPS < it.get("until", 1e9) for it in s.get("items", [])):
                img.alpha_composite(GRADB, (0, H - GRADB.height))
            draw_items(img, s.get("items", []), i / FPS, pips); yield img
    finally:
        src.close(); [p.close() for p in pips.values()]

def gen_trio(d, s):
    n = seg_len(s); dur = n / FPS; box = (W, int(H * 0.55)) if V else (int(W * 0.55), H)
    srcs = []
    for c in s["srcs"]:
        c = dict(c); c.setdefault("dur", dur + 0.5); srcs.append(Src(d, c, box, "cover"))
    pips = {id(it): Pip(d, it) for it in s.get("items", []) if it["type"] == "pip"}
    fin = s.get("final", 2); gap = 14; L = H if V else W; main = dur - 0.8; win = main / 3
    try:
        for i in range(n):
            t = i / FPS; img = Image.new("RGBA", (W, H), TEAL + (255,))
            pf = ease_io((t - main) / 0.8)
            ws = []
            for k in range(3):
                u = (t - 0.35 - k * win * 0.92) / win
                w = 1 + (1.7 * math.sin(math.pi * u) ** 2 if 0 <= u <= 1 else 0)
                ws.append(w * (1 + 40 * pf) if k == fin else w * (1 - pf) + 1e-3)
            avail = L - 2 * gap * (1 - pf); tot = sum(ws); pos = 0.0
            for k in range(3):
                size = avail * ws[k] / tot; e = ease((t - 0.12 * k) / 0.45)
                frame = srcs[k].frame(i)
                if size >= 4:
                    pw, ph = (W, int(size + 1)) if V else (int(size + 1), H)
                    panel = cover_crop(frame, pw, ph, srcs[k].fx, srcs[k].fy).convert("RGBA")
                    slide = (1 - e) * (W if k % 2 == 0 else -W) if V else (1 - e) * (H if k % 2 == 0 else -H)
                    if V: paste(img, panel, slide, pos)
                    else: paste(img, panel, pos, slide)
                pos += size + gap * (1 - pf)
            if any(it["type"] in ("tag", "text") for it in s.get("items", [])): img.alpha_composite(GRAD, (0, 0))
            draw_items(img, s.get("items", []), t, pips); yield img
    finally:
        [x.close() for x in srcs]; [p.close() for p in pips.values()]

def gen_title(d, s):
    n = seg_len(s); bg = Src(d, s["bg"] | {"dur": n / FPS + 0.5}, (W, H)) if s.get("bg") else None
    veil = Image.new("RGBA", (W, H), TEAL + (150,))
    tf = "InterDisplay-BlackItalic.otf"; ts = 150
    word = s.get("title", "TROTT'PÉI"); f = font(tf, ts)
    if V: icx, icy, iw, cx, y0 = W / 2, 560, 600, W / 2, 1020
    else: icx, icy, iw, cx, y0 = W * 0.25, H / 2, 560, W * 0.64, 300
    wx = cx - f.getlength(word) / 2
    try:
        for i in range(n):
            t = i / FPS
            img = (bg.frame(i).convert("RGBA") if bg else Image.new("RGBA", (W, H), TEAL + (255,)))
            img.alpha_composite(veil)
            draw_island(img, icx, icy, iw, ease(t / 1.8), LIME, fill_alpha=50 * ease((t - 1.8) / 0.6))
            label(img, s.get("kicker", "BALADE"), "InterDisplay-Black.otf", 60, cx, y0, t - 0.4, LIME, TEAL, rot=-3)
            for k, ch in enumerate(word):
                u = t - 0.7 - 0.06 * k
                if u <= 0 or ch == " ": continue
                x = wx + f.getlength(word[:k]); tl, m, bb = text_tile(ch, tf, ts, WHITE)
                p = back(min(1, u / 0.3), 2.2)
                paste(img, tl, x + bb[0] - m, y0 + 70 - (1 - p) * 110 + bb[1] - m, min(1, u / 0.12))
            y = y0 + 300
            for k, (key, fn, sz, col) in enumerate([("balade", tf, 84, LIME), ("date", "Inter-ExtraBold.otf", 50, WHITE),
                                                     ("group", "Inter-ExtraBold.otf", 50, WHITE)]):
                if s.get(key):
                    sz = fit_size(s[key], fn, sz, (W - 100) if V else W * 0.62)
                    put_text(img, s[key], fn, sz, cx, y, t - 1.5 - 0.25 * k, fill=col, rise=40)
                    y += sz + 40
            yield img
    finally:
        if bg: bg.close()

def gen_end(d, s):
    n = seg_len(s); logo = Image.open(LOGO).convert("RGBA")
    for i in range(n):
        u = i / FPS; img = Image.new("RGBA", (W, H), TEAL + (255,))
        draw_island(img, W / 2, H / 2, (W * 0.95) if V else (H * 1.05), 1, (12, 78, 82), stroke=5, fill_alpha=255)
        ly = H * (0.40 if V else 0.36)
        if s.get("line"):
            sz = fit_size(s["line"], "InterDisplay-BlackItalic.otf", 84, W - 120)
            put_text(img, s["line"], "InterDisplay-BlackItalic.otf", sz, W / 2, ly - (380 if V else 290), u - 0.1, fill=WHITE, rise=40)
        lw = int((640 if V else 560) * back(min(1, (u - 0.35) / 0.35)))
        if lw > 10:
            lg = logo.resize((lw, int(lw * logo.height / logo.width)), Image.BICUBIC)
            paste(img, lg, (W - lg.width) / 2, ly - lg.height / 2)
        f = "Inter-ExtraBold.otf"
        put_text(img, s.get("line1", "Explorez La Réunion autrement"), f, 50, W / 2, ly + (230 if V else 200), u - 0.7, rise=30)
        put_text(img, s.get("line2", "trott-pei.com"), f, 50, W / 2, ly + (310 if V else 275), u - 0.85, fill=LIME, rise=30)
        if u > 1.0:
            heart(ImageDraw.Draw(img), W / 2, ly + (430 if V else 380), 34 * back((u - 1.0) / 0.3) * (1 + 0.06 * math.sin(u * 12)), GREEN + (255,))
        yield img

GENS = {"clip": gen_clip, "trio": gen_trio, "title": gen_title, "end": gen_end}

# ---------- transitions ----------
OVERLAP = {"slide": 12, "zoom": 10, "fade": 15, "wipe": 12, "flash": 0, "cut": 0}

def transition(a, b, p, kind):
    if kind == "fade": return Image.blend(a, b, ease_io(p))
    if kind == "slide":
        e = ease_io(p); out = Image.new("RGBA", (W, H))
        if V: out.paste(a, (0, int(-e * H))); out.paste(b, (0, int(H - e * H)))
        else: out.paste(a, (int(-e * W), 0)); out.paste(b, (int(W - e * W), 0))
        return out
    if kind == "zoom":
        e = ease_io(p); z = 1 + 0.6 * e; cw, ch = W / z, H / z
        za = a.resize((W, H), Image.BILINEAR, box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2))
        zb = 1.25 - 0.25 * e; cw, ch = W / zb, H / zb
        bb = b.resize((W, H), Image.BILINEAR, box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2))
        return Image.blend(za, bb, e)
    if kind == "wipe":
        if p < 0.55:
            out = a.copy(); k = int(H * ease(p / 0.55)) + 1
            out.alpha_composite(Image.new("RGBA", (W, k), TEAL + (255,)), (0, H - k)); return out
        return b
    return b

def punch(img, j):
    z = 1.12 - 0.12 * ease(j / 9)
    if z > 1.001:
        cw, ch = W / z, H / z
        img = img.resize((W, H), Image.BICUBIC, box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2))
    if j < 3: img = img.copy(); img.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(150 * (1 - j / 3)))))
    return img

def default_in(k, segs):
    s = segs[k]
    if k == 0: return "cut"
    if s["type"] == "end": return "wipe"
    if segs[k - 1]["type"] == "title": return "zoom"
    return "flash"

def render(sp, fmt):
    setup(fmt); d = sp.parent; spec = json.loads(sp.read_text()); segs = spec["segments"]
    STEPS.clear()
    for s in segs:
        for it in s.get("items", []):
            if it["type"] == "step": it["_idx"] = len(STEPS); STEPS.append(it)
    tag = "9x16" if V else "16x9"; vid = d / f".video-{tag}.mp4"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-maxrate", "9M", "-bufsize", "18M",
                            "-pix_fmt", "yuv420p", str(vid)], stdin=subprocess.PIPE)
    count = [0]
    def write(im): enc.stdin.write(im.convert("RGB").tobytes()); count[0] += 1
    tail = []
    for k, s in enumerate(segs):
        kind = s.get("in", default_in(k, segs)); fr = GENS[s["type"]](d, s); j = 0
        if tail:
            for q, a in enumerate(tail):
                b = next(fr, None); b = a if b is None else b; j += 1
                write(transition(a, b, (q + 1) / (len(tail) + 1), kind))
        nk = segs[k + 1].get("in", default_in(k + 1, segs)) if k + 1 < len(segs) else "cut"
        keep = OVERLAP.get(nk, 0); buf = deque()
        for img in fr:
            if kind == "flash" and j < 9: img = punch(img, j)
            j += 1; buf.append(img)
            if len(buf) > keep: write(buf.popleft())
        tail = list(buf)
        print(f"  [{tag}] {k + 1}/{len(segs)} {s['type']}", flush=True)
    for a in tail: write(a)
    enc.stdin.close(); enc.wait()
    total = count[0] / FPS; out = d / f"{spec.get('out', 'souvenir')}-{tag}.mp4"
    if spec.get("music"):
        run("ffmpeg", "-v", "error", "-y", "-i", str(vid), "-stream_loop", "-1", "-i", str(d / spec["music"]), "-filter_complex",
            f"[1:a]atrim=0:{total:.3f},afade=t=in:st=0:d=0.4,afade=t=out:st={max(0, total - 3):.3f}:d=3,"
            f"loudnorm=I=-14:TP=-1.5:LRA=11[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-shortest", "-movflags", "+faststart", str(out))
    else:
        run("ffmpeg", "-v", "error", "-y", "-i", str(vid), "-c", "copy", "-movflags", "+faststart", str(out))
    vid.unlink(missing_ok=True)
    print(out, f"{total:.1f} s")

def main():
    sp = Path(sys.argv[1]).resolve(); fmt = "both"
    if "--format" in sys.argv: fmt = sys.argv[sys.argv.index("--format") + 1]
    for f in (["v", "h"] if fmt == "both" else [fmt]): render(sp, f)

main()
