# python3 werkzeuge/kartenbilder.py <folder of kartenbilder.mjs>  ->  zeichen/karten/*.webp   (needs Pillow and numpy)
# Each artwork is two layers: the place (…-o.webp) and the figures in front (….webp), so that both can move against each other.
# The hand of the illustrator: a dark violet outline with a cream one outside, printed dots in the shadows, a violet edge of light.
import sys, os, math, random
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageEnhance
Q, Z = sys.argv[1], 'zeichen/karten'; os.makedirs(Z, exist_ok=True)
NACHT, CREME, GOLD, RISS = (42, 20, 88), (255, 245, 223), (255, 190, 61), (163, 68, 255)

def figur(n):   # cut out from the picture on black and the one on white
    a, b = (np.asarray(Image.open(f'{Q}/f_{n}_{i}.png').convert('RGB')).astype(float) for i in (0, 1))
    al = np.clip(255 - (b - a).mean(2), 0, 255); al[al < 10] = 0; k = np.clip(a / np.maximum(al[..., None] / 255, 0.02), 0, 255)
    k = 255 * (k / 255) ** 0.8; L = k.mean(2, keepdims=True) / 255; k = np.clip(k + np.array([16, 9, 38]) * np.clip(1 - L * 2.2, 0, 1), 0, 255)   # shadows lifted into violet, never black
    return Image.fromarray(np.dstack([k, al]).astype('uint8'), 'RGBA').crop(Image.fromarray((al > 12).astype('uint8') * 255).getbbox())
def gross(b, h=None, w=None):
    f = h / b.height if h else w / b.width; return b.resize((max(1, round(b.width * f)), max(1, round(b.height * f))), Image.LANCZOS)
def punkte(groesse, teilung=7, winkel=0.6):   # tilted grid of dots, 0..1
    h, w = groesse[1], groesse[0]; y, x = np.mgrid[0:h, 0:w]; c, s = math.cos(winkel), math.sin(winkel); return (np.cos((x * c + y * s) * 2 * math.pi / teilung) + np.cos((y * c - x * s) * 2 * math.pi / teilung)) / 4 + 0.5
def druck(b, dunkel=0.35, kraft=0.5):   # dots in the shadows, a little more colour: a printed picture
    b = ImageEnhance.Color(b).enhance(1.12); A = np.asarray(b.convert('RGB')).astype(float) / 255; L = A.mean(2); p = punkte(b.size); m = np.clip((dunkel - L) / dunkel, 0, 1) * (p > 0.62) * kraft
    A = A * (1 - m[..., None]) + np.array(NACHT) / 255 * m[..., None]; r = Image.fromarray((A * 255).astype('uint8'), 'RGB')
    if b.mode == 'RGBA': r.putalpha(b.getchannel('A'))
    return r
def rand(b, dunkel=5, hell=4, farbe=CREME):   # outlines; hell 0: only the dark one
    q = dunkel + hell + 3; W = Image.new('RGBA', (b.width + 2 * q, b.height + 2 * q)); a = Image.new('L', W.size); a.paste(b.getchannel('A'), (q, q))
    dick = lambda n: a.filter(ImageFilter.GaussianBlur(n * 0.62)).point(lambda v: min(255, int(max(0, v - 18) * 9)))
    if hell: W.paste(Image.new('RGBA', W.size, farbe + (255,)), (0, 0), dick(dunkel + hell))
    W.paste(Image.new('RGBA', W.size, NACHT + (255,)), (0, 0), dick(dunkel)); t = Image.new('RGBA', W.size); t.paste(b, (q, q)); return Image.alpha_composite(W, t)
def schein(b, farbe=RISS, x=-5, y=-3, k=0.75):   # edge of light from one side
    a = b.getchannel('A'); kante = ImageChops.subtract(a, ImageChops.offset(a, -x, -y)).filter(ImageFilter.GaussianBlur(1.4)); r = b.copy(); r.paste(Image.new('RGBA', b.size, farbe + (255,)), (0, 0), kante.point(lambda v: int(v * k))); r.putalpha(a); return r
def umriss(b, farbe): r = Image.new('RGBA', b.size, farbe + (255,)); r.putalpha(b.getchannel('A')); return r
def setz(W, b, x, y): W.alpha_composite(b, (max(0, int(x)), max(0, int(y))), (max(0, -int(x)), max(0, -int(y))))
def strahlen(g, mitte, farbe, n=46, innen=0.3, k=150, saat=3):   # speed lines towards a point
    r = random.Random(saat); S = 2; L = Image.new('L', (g[0] * S, g[1] * S)); d = ImageDraw.Draw(L); R = math.hypot(*g) * S; mx, my = mitte[0] * S, mitte[1] * S
    for i in range(n):
        w = (i + r.random() * 0.8) / n * 2 * math.pi; b = 0.004 + 0.013 * r.random(); a = R * (innen + 0.2 * r.random()); d.polygon([(mx + math.cos(w) * a, my + math.sin(w) * a), (mx + math.cos(w - b) * R, my + math.sin(w - b) * R), (mx + math.cos(w + b) * R, my + math.sin(w + b) * R)], fill=k)
    W = Image.new('RGBA', g, farbe + (0,)); W.putalpha(L.resize(g, Image.LANCZOS)); return W
def knall(g, mitte, r0, r1, zacken, farbe, saat=1):   # star of a hit
    r = random.Random(saat); S = 3; L = Image.new('L', (g[0] * S, g[1] * S)); P = [((mitte[0] + math.cos(i / zacken * math.pi) * (q := (r1 if i % 2 else r0) * (0.8 + 0.4 * r.random()))) * S, (mitte[1] + math.sin(i / zacken * math.pi) * q) * S) for i in range(zacken * 2)]
    ImageDraw.Draw(L).polygon(P, fill=255); W = Image.new('RGBA', g, farbe + (0,)); W.putalpha(L.resize(g, Image.LANCZOS)); return W
def ort(n, g=None): b = Image.open(f'{Q}/o_{n}.png').convert('RGB'); return b.resize(g, Image.LANCZOS) if g else b
def verlauf(b, farbe, k, unten=True, bis=0.6):   # tint from one side
    h = b.height; v = np.linspace(0, 1, h) if unten else np.linspace(1, 0, h); a = np.clip((v - (1 - bis)) / bis, 0, 1) ** 1.5 * k; m = Image.fromarray((np.repeat(a[:, None], b.width, 1) * 255).astype('uint8')); r = b.copy(); r.paste(Image.new('RGB', b.size, farbe), (0, 0), m); return r
def sichern(b, n, q=84): b.save(f'{Z}/{n}.webp', quality=q, method=6); print(n, b.size, os.path.getsize(f'{Z}/{n}.webp') // 1024, 'KB')

G = (720, 980)
def tafeln():
    for n, farbe, h in [('funke', (255, 122, 31), 905), ('ballast', (255, 178, 31), 900), ('patch', (79, 224, 176), 800), ('chalk', (0, 212, 212), 880), ('ori', (232, 72, 58), 890), ('button', (242, 165, 60), 880)]:
        if not os.path.exists(f'{Q}/o_{n}.png'): continue   # renew only the ones that were taken
        o = verlauf(druck(ort(n, (720, 948)).crop((0, 0, 720, 948)).resize(G, Image.LANCZOS), 0.3, 0.35), NACHT, 0.75, True, 0.5); o = Image.alpha_composite(o.convert('RGBA'), strahlen(G, (360, 420), farbe, 40, 0.36, 120)).convert('RGB'); sichern(o, f'tafel-{n}-o', 80)
        f = rand(schein(druck(gross(figur(f'{n}_tafel'), h=h), 0.22, 0.4)), 5, 4); sichern(f, f'tafel-{n}')
def story():
    o = verlauf(druck(ort('story', G), 0.3, 0.4), (90, 30, 150), 0.35, False, 0.6).convert('RGBA'); g = gross(figur('goliath'), h=620); s = umriss(g, (38, 16, 74)); s = schein(s, GOLD, 5, -3, 0.9); s = schein(s, RISS, -5, -2, 0.8)
    dunst = Image.new('RGBA', G, (255, 170, 120, 0)); m = Image.new('L', G); ImageDraw.Draw(m).ellipse([120, 240, 640, 800], fill=150); dunst.putalpha(m.filter(ImageFilter.GaussianBlur(70))); o = Image.alpha_composite(o, dunst); setz(o, s, 420 - s.width // 2, 175)
    a = ImageDraw.Draw(o); u = s.width; m = Image.new('RGBA', G, (255, 60, 40, 0)); q = Image.new('L', G); ImageDraw.Draw(q).ellipse([404, 232, 456, 249], fill=255); m.putalpha(q.filter(ImageFilter.GaussianBlur(5))); o = Image.alpha_composite(o, m)
    sichern(o.convert('RGB'), 'modus-story-o', 82); W = Image.new('RGBA', G)
    for n, h, x, y in [('ballast_ruecken', 520, -30, 330), ('patch_ruecken', 300, 470, 520), ('funke_ruecken', 430, 235, 425)]: setz(W, rand(schein(druck(gross(figur(n), h=h), 0.25, 0.4), GOLD, 4, -3, 0.9), 4, 3), x, y)
    sichern(W, 'modus-story')
def frei():
    o = druck(ort('frei', G), 0.3, 0.35).convert('RGBA'); o = Image.alpha_composite(o, strahlen(G, (380, 400), CREME, 34, 0.42, 130, 5)); sichern(o.convert('RGB'), 'modus-frei-o', 82)
    W = Image.new('RGBA', G); f = rand(schein(druck(gross(figur('funke_sprung'), h=500), 0.22, 0.4), GOLD, 5, -3, 0.9), 5, 4)
    z = Image.new('L', G); d = ImageDraw.Draw(z)
    for i, (x, y, l) in enumerate([(70, 640, 170), (40, 560, 210), (20, 490, 150), (90, 720, 130)]): d.line([(x - l * 0.6, y + l * 0.55), (x + 70, y - 60)], fill=210, width=7 - i)
    w = Image.new('RGBA', G, CREME + (0,)); w.putalpha(z); W = Image.alpha_composite(W, w); setz(W, f, 380 - f.width // 2, 165); sichern(W, 'modus-frei')
def infinity():   # the city in the portal, in it the next city with the next portal …: each one another version of Brooklyn
    r = random.Random(8); g = 980; orte = [druck(ort(n, (g, g)), 0.3, 0.3) for n in ('infinity', 'infinity2', 'infinity3')]
    toene = [None, (0.75, 1.05, 1.25), (1.25, 0.75, 1.1), (0.8, 1.2, 0.85), (1.3, 0.95, 0.6), (0.7, 0.8, 1.35), (1.1, 1.1, 1.1)]
    def ring(R, saat): q = random.Random(saat); return [(math.cos(i / 26 * 2 * math.pi) * R * 0.82 * (0.93 + 0.14 * q.random()), math.sin(i / 26 * 2 * math.pi) * R * (0.93 + 0.14 * q.random())) for i in range(26)]
    def ton(b, t): return b if not t else Image.fromarray(np.clip(np.asarray(b).astype(float) * np.array(t), 0, 255).astype('uint8'))
    bild = Image.new('RGB', (g, g), CREME)
    for i in range(6, -1, -1):   # from the innermost outwards
        a = ton(orte[i % 3], toene[i]).convert('RGBA'); f = 0.6; k = bild.resize((int(g * f), int(g * f)), Image.LANCZOS).rotate(-13 if i else 0, Image.BICUBIC, expand=False); c = g // 2; R = g * 0.262
        for q, farbe in [(1.17, NACHT), (1.12, RISS), (1.045, GOLD)]: ImageDraw.Draw(a).polygon([(c + x * q, c + y * q) for x, y in ring(R, i)], fill=farbe + (255,))
        m = Image.new('L', (g, g)); ImageDraw.Draw(m).polygon([(c + x, c + y) for x, y in ring(R, i)], fill=255); v = Image.new('RGBA', (g, g)); v.paste(k, (c - k.width // 2, c - k.height // 2)); a.paste(v, (0, 0), m)
        for _ in range(13): w = r.random() * 6.28; q = R * (1.2 + 0.7 * r.random()); s = 7 + 20 * r.random(); x, y = c + math.cos(w) * q * 0.86, c + math.sin(w) * q; ImageDraw.Draw(a).polygon([(x + math.cos(w + e) * s * (0.5 + r.random()), y + math.sin(w + e) * s * (0.5 + r.random())) for e in (0, 1.7, 3.3, 4.8)], fill=r.choice([GOLD, RISS, CREME]) + (255,), outline=NACHT + (255,))
        bild = a.convert('RGB')
    o = bild.crop((130, 0, 850, 980)).convert('RGBA'); o = Image.alpha_composite(o, strahlen(G, (360, 490), GOLD, 30, 0.44, 150, 7)); sichern(o.convert('RGB'), 'modus-infinity-o', 82)
    W = Image.new('RGBA', G); f = rand(umriss(gross(figur('funke_ruecken'), h=250), NACHT), 0, 3, GOLD); setz(W, f, 360 - f.width // 2, 555); sichern(W, 'modus-infinity')
def koop():
    o = verlauf(druck(ort('koop', G), 0.3, 0.4), (120, 40, 60), 0.4, True, 0.7).convert('RGBA'); o = Image.alpha_composite(o, strahlen(G, (360, 520), GOLD, 54, 0.3, 190, 4)); o = Image.alpha_composite(o, knall(G, (360, 500), 330, 210, 15, (255, 122, 31))); o = Image.alpha_composite(o, knall(G, (360, 500), 285, 180, 15, (255, 214, 107), 2)); sichern(o.convert('RGB'), 'modus-koop-o', 82)
    W = Image.new('RGBA', G)
    for n, h, x, y in [('patch_sprung', 300, 262, 40), ('ballast_kampf', 540, 40, 275), ('funke_kampf', 450, 340, 365)]: setz(W, rand(schein(druck(gross(figur(n), h=h), 0.22, 0.4)), 5, 4), x, y)
    sichern(W, 'modus-koop')
for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['tafeln', 'story', 'frei', 'infinity', 'koop']): globals()[n]()
