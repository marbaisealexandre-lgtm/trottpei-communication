import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
R = Path("/home/user/trottpei-communication"); F = R / "assets/fonts"
W, H = 1080, 1350; YEL, TEAL, WHITE = (227, 239, 38), (0, 53, 57), (255, 255, 255)
work = Path(sys.argv[1]); out = work / "slides"
logo = Image.open(R / "00-marque/logos/declinaisons/logo-jaune-transparent.png").convert("RGBA")
logo = logo.crop(logo.getbbox()); logo = logo.resize((230, int(230 * logo.height / logo.width)), Image.LANCZOS)
f = lambda n, s: ImageFont.truetype(str(F / n), s)

def cover(path, w, h, x=0.5, y=0.5):
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB"); r = w / h
    if im.width / im.height > r: cw, ch = int(im.height * r), im.height
    else: cw, ch = im.width, int(im.width / r)
    l = int((im.width - cw) * x); t = int((im.height - ch) * y)
    return im.crop((l, t, l + cw, t + ch)).resize((w, h), Image.LANCZOS)

def wrap(text, fnt, maxw):
    lines, cur = [], ""
    for wd in text.split():
        t = (cur + " " + wd).strip()
        if fnt.getlength(t) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = wd
    return lines + [cur]

def slide(n, photos, title, sub=None, tsize=92, button=None):
    if len(photos) == 1: base = cover(work / "raw" / photos[0][0], W, H, *photos[0][1:])
    else:
        base = Image.new("RGB", (W, H)); hh = H // 2
        base.paste(cover(work / "raw" / photos[0][0], W, hh, *photos[0][1:]), (0, 0))
        base.paste(cover(work / "raw" / photos[1][0], W, H - hh, *photos[1][1:]), (0, hh))
    img = base.convert("RGBA")
    ft, fs = f("InterDisplay-Black.otf", tsize), f("Inter-Bold.otf", 44)
    tl = wrap(title, ft, W - 144); sl = wrap(sub, fs, W - 144) if sub else []
    th = len(tl) * int(tsize * 1.08) + (24 + len(sl) * 58 if sl else 0) + (130 if button else 0)
    top = H - 96 - th
    g = Image.new("L", (1, H), 0)
    start = max(0, top - 260)
    for yy in range(start, H): g.putpixel((0, yy), min(235, int(235 * (yy - start) / max(1, (top + 40 - start)))))
    shade = Image.new("RGBA", (W, H), TEAL + (0,)); shade.putalpha(g.resize((W, H)))
    img.alpha_composite(shade)
    tg = Image.new("L", (1, 260)); [tg.putpixel((0, i), int(120 * (1 - i / 260))) for i in range(260)]
    topsh = Image.new("RGBA", (W, 260), TEAL + (0,)); topsh.putalpha(tg.resize((W, 260))); img.alpha_composite(topsh, (0, 0))
    img.alpha_composite(logo, (64, 56))
    d = ImageDraw.Draw(img); y = top
    for l in tl: d.text((72, y), l, font=ft, fill=YEL); y += int(tsize * 1.08)
    if sl:
        y += 24
        for l in sl: d.text((72, y), l, font=fs, fill=WHITE); y += 58
    if button:
        y += 34; fb = f("InterDisplay-Black.otf", 50); bw = int(fb.getlength(button)) + 80
        d.rounded_rectangle((72, y, 72 + bw, y + 92), 46, fill=YEL); d.text((112, y + 18), button, font=fb, fill=TEAL)
    fn = f("Inter-Bold.otf", 34); lab = f"{n}/7"; d.text((W - 64 - fn.getlength(lab), 70), lab, font=fn, fill=WHITE)
    img.convert("RGB").save(out / f"slide-{n}.jpg", quality=92)

slide(1, [("05.jpg", 0.5, 0.5)], "Ton team building, on le construit avec toi", "Une journée d'équipe sur mesure, ça ressemble à ça →", 104)
slide(2, [("07.jpg", 0.5, 0.5)], "Le matin : la balade", "Volcan, Saint-Pierre ou Entre-Deux, en trottinette électrique tout-terrain")
slide(3, [("00.jpg", 0.45, 0.5)], "Pas besoin d'être sportif", "Briefing adapté, personne n'est laissé derrière")
slide(4, [("04.jpg", 0.5, 0.15)], "Le midi : resto ou apéro plage", "Tu choisis, on organise")
slide(5, [("01.jpg", 0.5, 0.5)], "Et si tu veux, une activité en plus", "Paintball, laser game, lancer de hache, escape game en pleine nature, jeu de piste")
slide(6, [("02.jpg", 0.5, 0.5)], "Jusqu'à 40 personnes", "avec nos partenaires")
slide(7, [("08.jpg", 0.5, 0.5)], "Une date + un budget = on s'occupe du reste", None, 92, "Écris-nous pour un devis")
