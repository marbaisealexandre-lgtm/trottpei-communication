#!/usr/bin/env python3
"""Trott'Péi story maker: spec.json -> finished vertical video (1080x1920, 30 fps) in the house style.

usage: python3 -I story.py <workdir>/spec.json
All paths in the spec are relative to the spec's folder. The house style (fonts, colours, pops, punch zooms,
white flashes, heart, end card with the logo) lives here; a spec only says WHICH shots and WHICH words WHEN.

spec.json
{
  "out": "story.mp4",
  "clips": [                                   # in order; each boundary gets a punch zoom + white flash
    {"src": "px/12.mp4", "from": 0.0, "to": 2.2, "speed": 1.0},
    {"photo": "raw/09.jpg", "dur": 1.7, "x": 0.5}            # photo with a slow push-in; x = horizontal focus 0..1; "dim": 0.35 darkens it
                                               # a video clip can end on a freeze frame: "hold": 2.0 (seconds)
  ],
  "items": [                                   # times in seconds of the FINAL video; each item shows from "at" to "until"
    {"type": "tag",   "text": "AUJOURD'HUI", "at": 0.3, "until": 2.2, "y": 430, "style": "lime"},     # style lime|orange|yellow, size 52, rot -3
    {"type": "text",  "text": "on a accueilli…", "at": 0.8, "until": 2.2, "y": 520, "size": "big"},  # size big|mid|huge|top or pixels (60), color white|lime|yellow, "font": "Inter-ExtraBold.otf" (optional)
    {"type": "heart", "at": 2.5, "until": 3.5, "y": 588, "after": "d'Auteuil"}                          # or "x": 540; "r": 44
  ],
  "voice": "voice.mp3", "voice_offset": 0.3,   # optional
  "music": "music.mp3",                        # optional, ducked under the voice; "music_volume": 0.9
  "ambient": 1.0,                              # optional: keep the clips' own sound at this volume (son d'ambiance);
                                               #   a photo clip can borrow some with "amb": {"src": "x.mp4", "from": 3.0}
  "lufs": -14,                                 # optional loudness target
  "end_card": {"dur": 1.6}                     # logo + "Explorez La Réunion autrement" + "trott-pei.com"
}
"""
import json, math, subprocess, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[4]
FONTS = ROOT / "assets/fonts"
LOGO = ROOT / "assets/Logo-1-1.png"
W, H, FPS = 1080, 1920, 30
LIME, TEAL, WHITE, ORANGE, GREEN = (181, 230, 29), (0, 53, 57), (255, 255, 255), (255, 105, 0), (43, 182, 115)
YELLOW = (227, 239, 38)   # jaune signature #E3EF26 (camion, tee-shirts)
COLORS = {"white": WHITE, "lime": LIME, "yellow": YELLOW, "orange": ORANGE}
TAGS = {"lime": (LIME, TEAL), "orange": (ORANGE, WHITE), "yellow": (YELLOW, TEAL)}
font = lambda n, s: ImageFont.truetype(str(FONTS / n), s)
EMOJI_FONTS = [FONTS / "NotoColorEmoji.ttf", Path("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf")]

def is_emoji(ch):
    o = ord(ch)
    return o in (0xFE0F, 0x200D, 0x20E3) or 0x1F000 <= o <= 0x1FAFF or 0x2600 <= o <= 0x27BF or 0x2B00 <= o <= 0x2BFF or 0x2300 <= o <= 0x23FF

def emoji_img(run, h):
    for f in EMOJI_FONTS:
        if f.exists():
            ef = ImageFont.truetype(str(f), 109)
            im = Image.new("RGBA", (160 * len(run), 160), (0, 0, 0, 0))
            ImageDraw.Draw(im).text((10, 10), run, font=ef, embedded_color=True)
            im = im.crop(im.getbbox())
            return im.resize((max(1, int(im.width * h / im.height)), h), Image.LANCZOS)
    return None

def text_img(text, fnt, fill):
    """One line of text (emoji allowed) on a transparent tile; top edge = font ascender, like ImageDraw.text."""
    runs, cur = [], ""
    for ch in text:
        e = is_emoji(ch)
        if cur and e != is_emoji(cur[-1]) and not (ch in "\u200d\ufe0f"): runs.append(cur); cur = ""
        cur += ch
    if cur: runs.append(cur)
    asc, desc = fnt.getmetrics(); size = fnt.size; eh = int(size * 0.92)
    pieces, x = [], 0
    for r in runs:
        if is_emoji(r[0]):
            im = emoji_img(r, eh)
            if im is None: continue
            x += int(size * 0.12); pieces.append((im, x, asc + int(size * 0.08) - eh)); x += im.width + int(size * 0.06)
        else:
            x += 0 if not pieces else 0
            pieces.append((r, x, 0)); x += int(fnt.getlength(r))
    w = max(1, x + 4); top = min([0] + [p[2] for p in pieces]); hh = asc + desc - top + 4
    tile = Image.new("RGBA", (w, hh), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
    for p, px, py in pieces:
        if isinstance(p, str): d.text((px, py - top), p, font=fnt, fill=fill)
        else: tile.alpha_composite(p, (px, py - top))
    return tile, top
SIZES = {"big": ("InterDisplay-BlackItalic.otf", 112), "mid": ("InterDisplay-BlackItalic.otf", 84),
         "huge": ("InterDisplay-BlackItalic.otf", 150), "top": ("InterDisplay-BlackItalic.otf", 130)}

def text_font(it):
    """Font of a text item: "size" is big|mid|huge|top or a number of pixels (e.g. 60 for a long quote);
    "font" optionally names another file of assets/fonts (e.g. "Inter-ExtraBold.otf", upright)."""
    sz = it.get("size", "big")
    n, s = SIZES[sz] if isinstance(sz, str) else ("InterDisplay-BlackItalic.otf", int(sz))
    return it.get("font", n), s

def ease(t): t = max(0, min(1, t)); return 1 - (1 - t) ** 3
def back(t, s=1.7): t = max(0, min(1, t)) - 1; return t * t * ((s + 1) * t + s) + 1

def heart(d, cx, cy, r, fill):
    pts = []
    for i in range(80):
        a = 2 * math.pi * i / 80
        x = 16 * math.sin(a) ** 3; y = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
        pts.append((cx + x * r / 16, cy - y * r / 16))
    d.polygon(pts, fill=fill)

def label(img, text, fnt, cx, y, t, bg, fg, pad=(34, 18), rot=-3):
    if t <= 0: return
    s = back(min(1, t / 0.28))
    ti, _ = text_img(text, fnt, fg); tw = ti.getbbox(); w, h = tw[2] - tw[0] + 2 * pad[0], tw[3] - tw[1] + 2 * pad[1]
    tile = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0)); td = ImageDraw.Draw(tile)
    td.rounded_rectangle([20, 20, 20 + w, 20 + h], radius=22, fill=bg)
    tile.alpha_composite(ti, (20 + pad[0] - tw[0], 20 + pad[1] - tw[1]))
    tile = tile.rotate(rot, resample=Image.BICUBIC, expand=True)
    sw, sh = max(1, int(tile.width * s)), max(1, int(tile.height * s))
    tile = tile.resize((sw, sh), Image.BICUBIC)
    a = min(1, t / 0.08)
    if a < 1: tile.putalpha(tile.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(tile, (int(cx - sw / 2), int(y - sh / 2)))

def shadow_text(img, text, fnt, cx, y, t, fill=WHITE, rise=60):
    if t <= 0: return
    p = ease(min(1, t / 0.3)); yy = y + (1 - p) * rise
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ti, top = text_img(text, fnt, fill); bb = ti.getbbox() or (0, 0, 1, 1); x = int(cx - (bb[2] - bb[0]) / 2 - bb[0]); y0 = int(yy + top)
    sa = Image.new("RGBA", ti.size, (0, 0, 0, 0)); sa.putalpha(ti.getchannel("A").point(lambda v: v * 150 // 255))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); sh.alpha_composite(sa, (max(0, x), max(0, y0 + 6)))
    layer.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    layer.alpha_composite(ti, (max(0, x), max(0, y0)))
    if p < 1: layer.putalpha(layer.getchannel("A").point(lambda v: int(v * p)))
    img.alpha_composite(layer)

def run(*a): subprocess.run(list(a), check=True)

def build_base(spec, d):
    parts, cuts, t, amb = [], [], 0.0, []
    for k, c in enumerate(spec["clips"]):
        out = d / f".seg{k:02d}.mp4"
        if "photo" in c:
            im = ImageOps.exif_transpose(Image.open(d / c["photo"])).convert("RGB"); w, h = im.size; r = W / H
            if w / h > r:
                nw = int(h * r); x = int((w - nw) * c.get("x", 0.5)); im = im.crop((x, 0, x + nw, h))
            else:
                nh = int(w / r); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
            if c.get("dim"): im = ImageEnhance.Brightness(im).enhance(1 - c["dim"])   # darken a busy photo so the text reads
            im.resize((int(W * 1.2), int(H * 1.2))).save(d / f".seg{k:02d}.jpg", quality=95)
            n = int(round(c["dur"] * FPS))
            run("ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", str(d / f".seg{k:02d}.jpg"), "-vf",
                f"zoompan=z='1+{c.get('zoom', 0.0012)}*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n + 10}:s={W}x{H}:fps={FPS}",
                "-frames:v", str(n), "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(out))
            dur = n / FPS
        else:
            sp = c.get("speed", 1.0)
            run("ffmpeg", "-v", "error", "-y", "-ss", str(c["from"]), "-to", str(c["to"]), "-i", str(d / c["src"]), "-vf",
                f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setpts=PTS/{sp},fps={FPS}"
                + (f",tpad=stop_mode=clone:stop_duration={c['hold']}" if c.get("hold") else ""),
                "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(out))
            dur = (c["to"] - c["from"]) / sp + c.get("hold", 0)
        if spec.get("ambient"):
            a = d / f".amb{k:02d}.wav"; fx = "afade=t=in:d=0.05,afade=t=out:st=%.3f:d=0.08" % max(0, dur - 0.08)
            src = c if "src" in c else c.get("amb")
            if src:
                sp = c.get("speed", 1.0) if "src" in c else 1.0; fr = src["from"]
                run("ffmpeg", "-v", "error", "-y", "-ss", str(fr), "-t", str(dur * sp + 0.2), "-i", str(d / src["src"]), "-vn", "-af",
                    f"atempo={sp},apad,atrim=0:{dur:.4f},{fx}", "-ar", "48000", "-ac", "2", str(a))
            else:
                run("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{dur:.4f}", str(a))
            amb.append(a)
        parts.append(out); t += dur; cuts.append(t)
    (d / ".list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
    run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(d / ".list.txt"), "-c", "copy", str(d / ".base.mp4"))
    if amb:
        (d / ".alist.txt").write_text("".join(f"file '{p.name}'\n" for p in amb))
        run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(d / ".alist.txt"), str(d / ".ambient.wav"))
    return cuts[:-1]

def main():
    sp = Path(sys.argv[1]); d = sp.parent; spec = json.loads(sp.read_text())
    cuts = build_base(spec, d)
    base_n = int(float(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(d / ".base.mp4")], capture_output=True, text=True).stdout))
    end = spec.get("end_card", {"dur": 1.6}); end_n = int(end.get("dur", 1.6) * FPS) if end else 0
    N = base_n + end_n; CUTF = [int(round(c * FPS)) for c in cuts]
    logo = Image.open(LOGO).convert("RGBA")
    f_tag = font("InterDisplay-Black.otf", 52); f_small = font("Inter-ExtraBold.otf", 44)
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(d / ".base.mp4"), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", str(d / ".video.mp4")], stdin=subprocess.PIPE)
    grad = Image.new("RGBA", (W, 900), (0, 0, 0, 0)); gd = ImageDraw.Draw(grad)
    for y in range(900): gd.line([(0, y), (W, y)], fill=(0, 30, 33, int(160 * (1 - y / 900) ** 1.6)))
    last = None
    for i in range(N):
        t = i / FPS
        if i < base_n:
            raw = dec.stdout.read(W * H * 3)
            if len(raw) < W * H * 3: raw = last
            last = raw
            fr = Image.frombytes("RGB", (W, H), raw)
            z = 1.0
            for c in [0] + CUTF:
                if 0 <= i - c < 9: z = max(z, 1.12 - 0.12 * ease((i - c) / 9))
            if z > 1.001:
                cw, ch = int(W / z), int(H / z)
                fr = fr.crop(((W - cw) // 2, (H - ch) // 2, (W - cw) // 2 + cw, (H - ch) // 2 + ch)).resize((W, H), Image.BICUBIC)
            img = fr.convert("RGBA"); img.alpha_composite(grad, (0, 0))
            for it in spec.get("items", []):
                if not (it["at"] - 0.01 <= t < it.get("until", 1e9)): continue
                u = t - it["at"]
                if it["type"] == "tag":
                    bg, fg = TAGS.get(it.get("style", "lime"), TAGS["orange"])
                    fnt = font("InterDisplay-BlackItalic.otf", it["size"]) if it.get("size") else f_tag
                    label(img, it["text"], fnt, it.get("x", W / 2), it["y"], u, bg + (255,), fg + (255,), rot=it.get("rot", -3),
                          pad=tuple(it.get("pad", (34, 18))))
                elif it["type"] == "text":
                    n, s = text_font(it)
                    shadow_text(img, it["text"], font(n, s), it.get("x", W / 2), it["y"], u, fill=COLORS.get(it.get("color", "white"), WHITE),
                                rise=it.get("rise", 60))
                elif it["type"] == "heart":
                    r = it.get("r", 44) * back(min(1, u / 0.25)) * (1 + 0.06 * math.sin(u * 14))
                    x = it.get("x", W / 2)
                    if "after" in it:
                        n, s = text_font(it); bb = font(n, s).getbbox(it["after"]); x = W / 2 + (bb[2] - bb[0]) / 2 + 80
                    heart(ImageDraw.Draw(img), x, it["y"], r, GREEN + (255,))
            for c in CUTF:
                if 0 <= i - c < 3:
                    img.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(150 * (1 - (i - c) / 3)))))
        else:
            u = (i - base_n) / FPS
            if u < 0.25:
                img = Image.frombytes("RGB", (W, H), last).convert("RGBA"); k = ease(u / 0.25)
                img.alpha_composite(Image.new("RGBA", (W, int(H * k) + 1), TEAL + (255,)), (0, H - int(H * k) - 1))
            else:
                img = Image.new("RGBA", (W, H), TEAL + (255,))
                lw = int(640 * back(min(1, (u - 0.25) / 0.35)))
                if lw > 10:
                    lg = logo.resize((lw, int(lw * logo.height / logo.width)), Image.BICUBIC)
                    img.alpha_composite(lg, ((W - lg.width) // 2, 760 - lg.height // 2))
                shadow_text(img, end.get("line1", "Explorez La Réunion autrement"), f_small, W / 2, 1060, u - 0.55, rise=30)
                shadow_text(img, end.get("line2", "trott-pei.com"), f_small, W / 2, 1140, u - 0.7, fill=LIME, rise=30)
        enc.stdin.write(img.convert("RGB").tobytes())
    enc.stdin.close(); enc.wait(); dec.terminate()
    total = N / FPS; out = d / spec.get("out", "story.mp4")
    ins = ["-i", str(d / ".video.mp4")]; graph = []; beds = []; lufs = spec.get("lufs", -14)
    norm = f"loudnorm=I={lufs}:TP=-1.5:LRA=11"
    if spec.get("voice"):
        ins += ["-i", str(d / spec["voice"])]; ms = int(spec.get("voice_offset", 0.3) * 1000)
        graph.append(f"[1:a]adelay={ms}|{ms},volume=1.6,apad,atrim=0:{total},asplit=2[vo][sc]")
    if spec.get("music"):
        mi = len(ins) // 2; ins += ["-i", str(d / spec["music"])]
        graph.append(f"[{mi}:a]apad,atrim=0:{total},afade=t=out:st={max(0, total - 1.2)}:d=1.2,volume={spec.get('music_volume', 0.9)}[mu]"); beds.append("[mu]")
    if spec.get("ambient"):
        ai = len(ins) // 2; ins += ["-i", str(d / ".ambient.wav")]
        graph.append(f"[{ai}:a]apad,atrim=0:{total},afade=t=out:st={max(0, total - 1.2)}:d=1.2,volume={spec['ambient']}[am]"); beds.append("[am]")
    bed = beds[0] if beds else None
    if len(beds) == 2:
        graph.append("[mu][am]amix=inputs=2:duration=first:normalize=0[bed]"); bed = "[bed]"
    if spec.get("voice") and bed:
        graph += [f"{bed}[sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[duck]",
                  f"[duck][vo]amix=inputs=2:duration=first:normalize=0,{norm}[a]"]
    elif spec.get("voice"):
        graph += ["[vo]anullsink", f"[sc]{norm}[a]"]
    elif bed:
        graph += [f"{bed}{norm}[a]"]
    if graph:
        run("ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(graph), "-map", "0:v", "-map", "[a]",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out))
    else:
        run("ffmpeg", "-v", "error", "-y", "-i", str(d / ".video.mp4"), "-c", "copy", "-movflags", "+faststart", str(out))
    print(out, f"{total:.2f} s, cuts at", [round(c, 2) for c in cuts])

if __name__ == "__main__":
    main()
