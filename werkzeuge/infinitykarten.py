# Painted Infinity cards from the game figures:  node werkzeuge/kartenbilder.mjs <figures> funke_
# then  python3 werkzeuge/infinitykarten.py <figures>   -> zeichen/karten/infinity/<card id>.webp (600x340)
import sys, os, math, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageEnhance
B, H = 600, 340
quelle = sys.argv[1]; ziel = os.path.join(os.path.dirname(__file__), '..', 'zeichen', 'karten', 'infinity'); os.makedirs(ziel, exist_ok=True)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def figur(name):   # alpha from the renders on black and on white
    a, b = (Image.open(f'{quelle}/f_{name}_{i}.png').convert('RGB') for i in (0, 1))
    if sum(a.getpixel((2, 2))) > sum(b.getpixel((2, 2))): a, b = b, a
    al = ImageChops.invert(ImageChops.difference(b, a).convert('L'))
    im = a.convert('RGBA'); im.putalpha(al); im = im.crop(al.point(lambda v: 255 if v > 20 else 0).getbbox())
    f = ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(1.15)).enhance(1.55).convert('RGBA'); f.putalpha(im.getchannel('A'))
    return f

def strich(bild, x0, y0, x1, y1, breit, farbe, deck, saat):   # one broad brush stroke with a ragged edge
    z = random.Random(saat); n = 24; w = math.atan2(y1 - y0, x1 - x0); o, u = [], []
    for i in range(n + 1):
        t = i / n; d = breit / 2 * (0.35 + 0.65 * math.sin(math.pi * (0.12 + 0.76 * t))) 
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for liste, s in ((o, 1), (u, -1)):
            r = d + z.uniform(-0.12, 0.12) * breit
            liste.append((x - math.sin(w) * r * s, y + math.cos(w) * r * s))
    e = Image.new('RGBA', (B, H), farbe + (0,)); m = Image.new('L', (B, H), 0); ImageDraw.Draw(m).polygon(o + u[::-1], fill=int(255 * deck))
    for i in range(14):   # bristle gaps
        v = z.uniform(-0.45, 0.45) * breit
        ImageDraw.Draw(m).line([(x0 - math.sin(w) * v, y0 + math.cos(w) * v), (x1 - math.sin(w) * v, y1 + math.cos(w) * v)], fill=int(255 * deck * z.uniform(0.3, 0.8)), width=z.randint(1, 3))
    e.putalpha(m.filter(ImageFilter.GaussianBlur(0.7))); bild.alpha_composite(e)

def schein(bild, x, y, r, farbe, deck):
    m = Image.new('L', (B, H), 0); ImageDraw.Draw(m).ellipse((x - r, y - r, x + r, y + r), fill=int(255 * deck))
    e = Image.new('RGBA', (B, H), farbe + (0,)); e.putalpha(m.filter(ImageFilter.GaussianBlur(r * 0.45))); bild.alpha_composite(e)

def grund(tief, mitte, licht, lx, ly, saat):
    im = Image.new('RGBA', (B, H), rgb(tief) + (255,)); z = random.Random(saat)
    for i in range(7):
        y = z.uniform(0, H); strich(im, -80, y + z.uniform(60, 140), B + 80, y - z.uniform(40, 120), z.uniform(60, 130), rgb(mitte if i % 3 else '#49335f'), z.uniform(0.45, 0.8), saat * 11 + i)
    schein(im, lx, ly, 170, rgb(licht), 0.75)
    return im

def setze(im, f, hoehe, x, y):   # figure: coloured outline, warm light only on the side the light comes from
    f = f.resize((int(f.width * hoehe / f.height), hoehe), Image.LANCZOS)
    voll = Image.new('L', (B, H), 0); voll.paste(f.getchannel('A'), (x, y))
    e = Image.new('RGBA', (B, H), rgb('#542439') + (0,)); e.putalpha(voll.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.6))); im.alpha_composite(e)
    l = Image.new('RGBA', (B, H), (0, 0, 0, 0)); l.paste(f, (x, y), f); im.alpha_composite(l)
    rand = ImageChops.subtract(voll, ImageChops.offset(voll, -6, 4))   # light from the upper right, where the effect is
    e = Image.new('RGBA', (B, H), rgb('#ffd19a') + (0,)); e.putalpha(rand.filter(ImageFilter.GaussianBlur(1)).point(lambda v: int(v * 0.8))); im.alpha_composite(e)
    return f

def muendung(f, x, y, grad=32):   # the pixel furthest along the barrel
    a = f.getchannel('A').load(); c, s = math.cos(math.radians(grad)), math.sin(math.radians(grad))
    _, px, py = max((i * c - j * s, i, j) for i in range(0, f.width) for j in range(0, f.height) if a[i, j] > 200)
    return x + px - 4, y + py + 4

def flaeche(im, punkte, farbe, saat, rau=3, deck=1.0, weich=0.6):   # a painted shape with a ragged edge
    z = random.Random(saat); r = []
    for i, (x0, y0) in enumerate(punkte):
        x1, y1 = punkte[(i + 1) % len(punkte)]; n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 14))
        r += [(x0 + (x1 - x0) * k / n + z.uniform(-rau, rau), y0 + (y1 - y0) * k / n + z.uniform(-rau, rau)) for k in range(n)]
    m = Image.new('L', (B, H), 0); ImageDraw.Draw(m).polygon(r, fill=int(255 * deck))
    e = Image.new('RGBA', (B, H), rgb(farbe) + (0,)); e.putalpha(m.filter(ImageFilter.GaussianBlur(weich))); im.alpha_composite(e)

def bahn(im, punkte, farben, b0, b1, saat):   # painted shot: coloured edge, body, hot core; thin at the start, fat at the end
    n = len(punkte) - 1
    for stufe, (farbe, f) in enumerate(zip(farben, (1.0, 0.62, 0.26))):
        links, rechts = [], []
        for i, (x, y) in enumerate(punkte):
            (ax, ay), (bx, by) = punkte[max(0, i - 1)], punkte[min(n, i + 1)]
            w = math.atan2(by - ay, bx - ax); u = (b0 + (b1 - b0) * i / n) * f / 2
            links.append((x - math.sin(w) * u, y + math.cos(w) * u)); rechts.append((x + math.sin(w) * u, y - math.cos(w) * u))
        flaeche(im, links + rechts[::-1], farbe, saat + stufe * 40, rau=1.8 - stufe * 0.6)

def knall(im, x, y, r, farben, saat):   # impact: uneven burst with flying shards
    schein(im, x, y, r * 1.2, rgb(farben[0]), 0.8); z = random.Random(saat)
    for stufe, (farbe, f) in enumerate(zip(farben, (1.0, 0.66, 0.34))):
        p = []
        for i in range(18):
            a = i * math.tau / 18; q = r * f * (z.uniform(0.85, 1.35) if i % 2 == 0 else z.uniform(0.35, 0.6))
            p.append((x + math.cos(a) * q, y + math.sin(a) * q))
        flaeche(im, p, farbe, saat + stufe, rau=1.5)
    for i in range(7):
        a = z.uniform(0, math.tau); q = r * z.uniform(1.3, 1.8); cx, cy = x + math.cos(a) * q, y + math.sin(a) * q
        flaeche(im, [(cx, cy), (cx + math.cos(a) * 14, cy + math.sin(a) * 14), (cx - math.sin(a) * 5, cy + math.cos(a) * 5)], farben[1], saat + 9 + i, rau=1)

def wand(im, punkte, farbe, licht, saat):   # a slab to bounce off, lit along the side facing the shot, with cracks
    flaeche(im, punkte, farbe, saat, rau=5)
    (x0, y0), (x1, y1) = punkte[0], punkte[1]
    flaeche(im, [(x0, y0), (x1, y1), (x1 + 12, y1 + 8), (x0 + 12, y0 + 8)], licht, saat + 1, rau=3)
    z = random.Random(saat)
    for i in range(5):
        t = z.uniform(0.15, 0.85); x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; l = [(x, y)]
        for k in range(3): x += z.uniform(6, 22); y += z.uniform(-14, 14); l.append((x, y))
        ImageDraw.Draw(im).line(l, fill=rgb('#211b38') + (255,), width=3)

def fertig(im, name):
    rand = Image.new('L', (B, H), 0); ImageDraw.Draw(rand).ellipse((-90, -90, B + 90, H + 90), fill=255)
    e = Image.new('RGBA', (B, H), rgb('#211b38') + (0,)); e.putalpha(ImageChops.invert(rand.filter(ImageFilter.GaussianBlur(60))).point(lambda v: int(v * 0.85))); im.alpha_composite(e)
    korn = Image.effect_noise((B, H), 22).convert('RGB'); out = Image.blend(im.convert('RGB'), ImageChops.overlay(im.convert('RGB'), korn), 0.35)
    out.save(f'{ziel}/{name}.webp', quality=84); print(name, os.path.getsize(f'{ziel}/{name}.webp') // 1024, 'kB')

# common: Hot Rounds – one big glowing round with a heat tail, hitting steel
im = grund('#211b38', '#3d3560', '#d65a27', 390, 190, 3)
wand(im, [(458, 66), (520, 345), (625, 360), (625, 20)], '#7d78a6', '#d5e2ff', 71)
for f, d, l in (('#a02c20', 96, 430), ('#ee792a', 62, 380), ('#ffd078', 26, 300)):   # heat tail
    bahn(im, [(380 - l, 190 + l * 0.34), (330 - l * 0.3, 196 + l * 0.02), (340, 176)], (f, f, f), 4, d, 20 + d)
knall(im, 492, 130, 70, ('#d65a27', '#ffd078', '#fffae8'), 5)
# the round: steel case and a white-hot nose
flaeche(im, [(196, 184), (354, 123), (383, 196), (226, 256)], '#542439', 30, rau=1.5)
flaeche(im, [(202, 189), (350, 131), (375, 193), (229, 249)], '#b8632f', 31, rau=1.5)
flaeche(im, [(206, 192), (348, 137), (356, 157), (214, 212)], '#ffb25a', 32, rau=1.5)
flaeche(im, [(222, 180), (246, 171), (272, 236), (248, 246)], '#542439', 33, rau=1)
flaeche(im, [(352, 122), (420, 108), (474, 122), (432, 168), (385, 196)], '#ee792a', 34, rau=2)
flaeche(im, [(358, 130), (420, 116), (468, 125), (420, 150), (370, 165)], '#ffd078', 35, rau=2)
flaeche(im, [(372, 133), (422, 122), (458, 126), (415, 137)], '#fffae8', 36, rau=1)
fertig(im, 'patronen')
# rare: Second Angle – he fires, the round leaves the muzzle, hits the ceiling, then the wall
im = grund('#1b1c40', '#2f3f7a', '#4da3ff', 380, 90, 5)
wand(im, [(150, 34), (440, 24), (455, -20), (140, -20)], '#49335f', '#7188bd', 81)
wand(im, [(506, 92), (500, 350), (625, 360), (625, 62)], '#7d78a6', '#d5e2ff', 82)
f = figur('funke_ziel'); hoehe = 330; k = setze(im, f, hoehe, 6, 34); m = muendung(k, 6, 34)
blau = ('#2b49c9', '#4da3ff', '#eaf6ff')
bahn(im, [m, (356, 40), (505, 170), (356, 300)], blau, 12, 30, 50)
knall(im, 356, 42, 32, blau, 11); knall(im, 503, 170, 40, blau, 12); knall(im, m[0], m[1], 22, ('#ee792a', '#ffd078', '#fffae8'), 13)
fertig(im, 'winkel')
# divine: Infinite Angle – he leaps and fires, the round runs an endless loop; top right stays free for the counter
im = grund('#2a1746', '#7a3f6a', '#ffd078', 290, 175, 9)
for i in range(16):
    a = i * math.tau / 16; strich(im, 300 + math.cos(a) * 110, 180 + math.sin(a) * 110, 300 + math.cos(a) * 420, 180 + math.sin(a) * 420, 26, rgb('#ffd078'), 0.3, 100 + i)
gold = ('#d65a27', '#ffc53d', '#fffae8')
schleife = [(296 + 262 * math.cos(t) / (1 + math.sin(t) ** 2), 190 + 320 * math.sin(t) * math.cos(t) / (1 + math.sin(t) ** 2)) for t in [i / 48 * math.tau for i in range(49)]]
for i in range(4): bahn(im, schleife[i * 12:i * 12 + 13], gold, 10 if i % 2 == 0 else 22, 22 if i % 2 == 0 else 10, 200 + i)
f = figur('funke_zielsprung'); setze(im, f, 300, 165, 22)
knall(im, 34, 190, 30, gold, 14); knall(im, 556, 190, 34, gold, 15)
fertig(im, 'unendlich')
