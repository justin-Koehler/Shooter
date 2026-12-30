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

def setze(im, f, hoehe, x, y, kante):   # figure with a warm rim light and a coloured (never black) outline
    f = f.resize((int(f.width * hoehe / f.height), hoehe), Image.LANCZOS)
    voll = Image.new('L', (B, H), 0); voll.paste(f.getchannel('A'), (x, y))
    for groesse, farbe, weich, deck in ((13, rgb(kante), 5, 0.8), (7, rgb('#542439'), 0.6, 1)):
        e = Image.new('RGBA', (B, H), farbe + (0,)); e.putalpha(voll.filter(ImageFilter.MaxFilter(groesse)).filter(ImageFilter.GaussianBlur(weich)).point(lambda v: int(v * deck))); im.alpha_composite(e)
    l = Image.new('RGBA', (B, H), (0, 0, 0, 0)); l.paste(f, (x, y), f); im.alpha_composite(l)
    rand = ImageChops.subtract(voll, ImageChops.offset(voll, 5, 4))   # light from the upper left
    e = Image.new('RGBA', (B, H), rgb('#ffd19a') + (0,)); e.putalpha(rand.filter(ImageFilter.GaussianBlur(1)).point(lambda v: int(v * 0.75))); im.alpha_composite(e)

def bahn(im, punkte, farbe, breit):   # a glowing shot
    for b, f, weich, deck in ((breit * 3.4, farbe, breit, 0.7), (breit * 1.5, farbe, 1, 1), (breit * 0.6, '#fff3c4', 0.5, 1)):
        m = Image.new('L', (B, H), 0); ImageDraw.Draw(m).line(punkte, fill=int(255 * deck), width=max(1, int(b)), joint='curve')
        e = Image.new('RGBA', (B, H), rgb(f) + (0,)); e.putalpha(m.filter(ImageFilter.GaussianBlur(weich))); im.alpha_composite(e)

def stern(im, x, y, r):
    schein(im, x, y, r, rgb('#ff986b'), 0.9)
    p = [(x + math.cos(i * math.pi / 7) * (r * (0.9 if i % 2 == 0 else 0.3)), y + math.sin(i * math.pi / 7) * (r * (0.9 if i % 2 == 0 else 0.3))) for i in range(14)]
    ImageDraw.Draw(im).polygon(p, fill=rgb('#ffd078') + (255,)); schein(im, x, y, r * 0.4, (255, 250, 232), 1)

def fertig(im, name):
    rand = Image.new('L', (B, H), 0); ImageDraw.Draw(rand).ellipse((-90, -90, B + 90, H + 90), fill=255)
    e = Image.new('RGBA', (B, H), rgb('#211b38') + (0,)); e.putalpha(ImageChops.invert(rand.filter(ImageFilter.GaussianBlur(60))).point(lambda v: int(v * 0.85))); im.alpha_composite(e)
    korn = Image.effect_noise((B, H), 22).convert('RGB'); out = Image.blend(im.convert('RGB'), ImageChops.overlay(im.convert('RGB'), korn), 0.35)
    out.save(f'{ziel}/{name}.webp', quality=84); print(name, os.path.getsize(f'{ziel}/{name}.webp') // 1024, 'kB')

# common: Hot Rounds – Funke close, three hot rounds leaving
im = grund('#211b38', '#3d3560', '#d65a27', 430, 170, 3)
for y, l in ((95, 1.0), (170, 0.8), (240, 0.6)):
    bahn(im, [(300, y + 26), (300 + 250 * l, y - 6)], '#ee792a', 9); stern(im, int(300 + 250 * l), y - 6, 22)
setze(im, figur('funke_tafel'), 560, 20, 8, '#ff986b'); fertig(im, 'patronen')
# rare: Second Angle – one shot, two bounces
im = grund('#1b1c40', '#2f3f7a', '#4da3ff', 420, 110, 5)
strich(im, 540, -30, 575, 370, 80, rgb('#7188bd'), 0.9, 41)
bahn(im, [(228, 176), (400, 34), (548, 158), (410, 290)], '#4da3ff', 8)
for x, y in ((400, 34), (548, 158)): stern(im, x, y, 34)
setze(im, figur('funke_kampf'), 390, 10, 14, '#7188bd'); fertig(im, 'winkel')
# divine: Infinite Angle – Funke in the air inside a golden loop
im = grund('#2a1746', '#7a3f6a', '#ffd078', 300, 165, 9)
for i in range(18):
    a = i * math.tau / 18; strich(im, 300 + math.cos(a) * 110, 170 + math.sin(a) * 110, 300 + math.cos(a) * 420, 170 + math.sin(a) * 420, 24, rgb('#ffd078'), 0.35, 100 + i)
schleife = [(300 + 262 * math.cos(t) / (1 + math.sin(t) ** 2), 180 + 330 * math.sin(t) * math.cos(t) / (1 + math.sin(t) ** 2)) for t in [i / 120 * math.tau for i in range(122)]]
bahn(im, schleife, '#ffc53d', 9)
for x, y in (schleife[0], schleife[60]): stern(im, int(x), int(y), 36)
setze(im, figur('funke_sprung'), 318, 140, 14, '#fff1b8'); fertig(im, 'unendlich')
