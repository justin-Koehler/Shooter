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
# --- the five difficulty cards (doku/schwierigkeit.md)
def flammen(g, saat, hoehe, n=26, unten=None):   # painted fire along the lower edge: three flat tones, tongues of random height
    r = random.Random(saat); S = 2; W = Image.new('RGBA', g); u = unten or g[1]
    for farbe, f in [((214, 48, 28), 1.0), ((255, 122, 31), 0.72), ((255, 206, 84), 0.42)]:
        L = Image.new('L', (g[0] * S, g[1] * S)); d = ImageDraw.Draw(L)
        for i in range(n):
            x = (i + r.random()) / n * g[0]; h = hoehe * f * (0.45 + 0.75 * r.random()); b = 34 * f * (0.7 + 0.7 * r.random()); z = (r.random() - 0.5) * 46
            k = 7; Lr = [(x + z * (j / k) ** 1.6 + 13 * f * math.sin(j * 1.15 + i * 2.1) * (j / k) - q * b * 1.5 * math.sin(math.pi * min(1, 0.22 + 0.78 * j / k)) ** 0.8, u + 20 - (h + 20) * j / k) for q in (1, -1) for j in range(k + 1)]; P = Lr[:k + 1] + Lr[:k:-1]   # a tongue that sways, wide below the middle
            d.polygon([(a * S, c * S) for a, c in P], fill=255)
        t = Image.new('RGBA', g, farbe + (0,)); t.putalpha(L.filter(ImageFilter.GaussianBlur(1.5)).resize(g, Image.LANCZOS)); W = Image.alpha_composite(W, t)
    return W
def glut(g, saat, n, farbe, r0=2, r1=7):   # embers: small tilted diamonds
    r = random.Random(saat); W = Image.new('RGBA', g); d = ImageDraw.Draw(W)
    for _ in range(n):
        x, y, s = r.random() * g[0], r.random() ** 0.8 * g[1], r0 + (r1 - r0) * r.random() ** 2; d.polygon([(x, y - s * 1.5), (x + s, y), (x - s * 0.3, y + s * 1.6), (x - s, y + s * 0.2)], fill=farbe + (int(150 + 105 * r.random()),))
    return W
def licht(g, box, farbe, staerke, weich=70): m = Image.new('L', g); ImageDraw.Draw(m).ellipse(box, fill=staerke); W = Image.new('RGBA', g, farbe + (0,)); W.putalpha(m.filter(ImageFilter.GaussianBlur(weich))); return W
def ton(b, t): return Image.fromarray(np.clip(np.asarray(b.convert('RGB')).astype(float) * np.array(t), 0, 255).astype('uint8'))
def boden(W, x, y, b): return Image.alpha_composite(W, licht(W.size, [x - b, y - 16, x + b, y + 16], NACHT, 170, 9))   # a soft patch of shadow under the feet
def ruiniert(b, saat):   # a fighter after the fight: darker, soot in patches, glowing tears
    r = random.Random(saat); w, h = b.size; A = np.asarray(b).astype(float); m = Image.new('L', b.size); d = ImageDraw.Draw(m)
    for _ in range(26): x, y, s = r.random() * w, r.random() * h, (0.04 + 0.09 * r.random()) * w; d.ellipse([x - s, y - s * 0.7, x + s, y + s * 0.7], fill=int(110 + 110 * r.random()))
    k = 0.86 - 0.5 * np.asarray(m.filter(ImageFilter.GaussianBlur(w * 0.018))).astype(float) / 255; A[..., :3] *= k[..., None]; b2 = Image.fromarray(A.astype('uint8'), 'RGBA'); a = b.getchannel('A')
    L = Image.new('RGBA', b.size); d = ImageDraw.Draw(L)
    for _ in range(9):
        x, y = w * (0.25 + 0.5 * r.random()), h * (0.15 + 0.6 * r.random()); P = [(x, y)]
        for _ in range(4): x += (r.random() - 0.35) * w * 0.06; y += (0.3 + r.random()) * h * 0.018; P.append((x, y))
        d.line(P, fill=(60, 14, 30, 255), width=max(3, w // 70)); d.line(P, fill=(255, 140, 50, 255), width=max(1, w // 190))
    b2 = Image.alpha_composite(b2, L); b2.putalpha(a); return b2
def sg_story():
    o = Image.alpha_composite(druck(ton(ort('sg_story', (745, 980)).crop((12, 0, 732, 980)), (1.08, 0.98, 0.86)), 0.3, 0.3).convert('RGBA'), licht(G, [330, -160, 980, 420], (255, 214, 130), 190, 110)); o = Image.alpha_composite(o, strahlen(G, (640, 90), (255, 236, 180), 30, 0.2, 105, 6))
    sichern(o.convert('RGB'), 'sg-story-o', 82); W = boden(Image.new('RGBA', G), 380, 905, 170); f = rand(schein(druck(gross(figur('funke_morgen'), h=690), 0.2, 0.35), GOLD, 6, -4, 1), 5, 4); setz(W, f, 380 - f.width // 2, 225); sichern(W, 'sg-story')
def sg_recruit():
    o = druck(ort('sg_recruit', G), 0.3, 0.35).convert('RGBA'); o = Image.alpha_composite(o, licht(G, [-100, 380, 820, 1080], (80, 190, 255), 90, 90))
    for n, h, x, y in [('trooper_feind', 330, 30, 420), ('hound_feind', 210, 505, 560)]:   # targets of light, no real enemies
        t = gross(figur(n), h=h); A = np.asarray(t).astype(float); L = A[..., :3].mean(2) / 255; z = (np.arange(t.height)[:, None] % 6 < 4); B = np.dstack([90 + 120 * L, 205 + 50 * L, 255 * np.ones_like(L), A[..., 3] * (0.35 + 0.65 * np.clip(L * 1.6, 0, 1)) * (0.45 + 0.55 * z)]); t = Image.fromarray(np.clip(B, 0, 255).astype('uint8'), 'RGBA')
        o = Image.alpha_composite(o, licht(G, [x - 10, y + h - 24, x + t.width + 10, y + h + 14], (90, 220, 255), 200, 9)); setz(o, rand(t, 2, 0), x, y)
    o = Image.alpha_composite(o, strahlen(G, (380, 470), CREME, 34, 0.42, 120, 9)); sichern(o.convert('RGB'), 'sg-recruit-o', 82)
    W = boden(Image.new('RGBA', G), 350, 900, 210); f = rand(schein(druck(gross(figur('funke_axt'), h=775), 0.2, 0.35), (120, 214, 255), 5, -3, 0.8), 5, 4); setz(W, f, 372 - f.width // 2, 140); sichern(W, 'sg-recruit')
def sg_hero():
    o = verlauf(druck(ort('sg_hero', G), 0.3, 0.4), (150, 60, 60), 0.35, True, 0.7).convert('RGBA'); o = Image.alpha_composite(o, strahlen(G, (360, 470), GOLD, 54, 0.28, 190, 4)); o = Image.alpha_composite(o, knall(G, (360, 430), 330, 215, 15, (255, 122, 31))); o = Image.alpha_composite(o, knall(G, (360, 430), 230, 150, 13, (255, 214, 96), 4))
    for n, h, x, y, dreh in [('trooper_feind', 250, 15, 250, 24), ('hound_feind', 175, 505, 215, -28)]: t = rand(gross(figur(n), h=h).rotate(dreh, Image.BICUBIC, expand=True), 4, 3); setz(o, t, x, y)
    sichern(o.convert('RGB'), 'sg-hero-o', 82); W = boden(boden(Image.new('RGBA', G), 180, 895, 170), 520, 895, 160)
    for n, h, x, y in [('patch_sprung', 330, 210, 60), ('ballast_kampf', 640, -20, 260), ('funke_kampf', 545, 330, 360)]: setz(W, rand(schein(druck(gross(figur(n), h=h), 0.22, 0.4), GOLD, 5, -3, 0.8), 5, 4), x, y)
    sichern(W, 'sg-hero')
def sg_legend():
    o = verlauf(druck(ton(ort('sg_legend', G), (1.15, 0.72, 0.66)), 0.34, 0.45), (120, 22, 20), 0.55, True, 0.85).convert('RGBA')
    for box, k in [([-120, 330, 420, 860], 190), ([360, 260, 900, 820], 210)]: o = Image.alpha_composite(o, licht(G, box, (255, 104, 30), k, 80))
    o = Image.alpha_composite(o, flammen(G, 5, 300, 15, 690)); o = Image.alpha_composite(o, licht(G, [-60, 560, 780, 1000], (70, 14, 30), 210, 60)); o = Image.alpha_composite(o, glut(G, 3, 90, (255, 170, 70))); sichern(o.convert('RGB'), 'sg-legend-o', 82)
    W = boden(boden(Image.new('RGBA', G), 200, 900, 190), 520, 900, 150)
    for i, (n, h, x, y) in enumerate([('ballast_wund', 660, 5, 235), ('patch_wund', 320, 485, 565), ('funke_wund', 575, 255, 335)]): setz(W, rand(schein(ruiniert(druck(gross(figur(n), h=h), 0.25, 0.4), i + 2), (255, 120, 40), 6, -4, 1), 5, 3, (255, 214, 160)), x, y)
    W = Image.alpha_composite(W, glut(G, 11, 26, (255, 196, 90), 3, 9)); sichern(W, 'sg-legend')
def sg_godslayer():
    o = verlauf(druck(ton(ort('sg_godslayer', G), (0.72, 0.5, 0.95)), 0.36, 0.45), (20, 6, 50), 0.6, True, 0.6).convert('RGBA'); r = random.Random(4); c = (372, 370)
    def ring(R): return [(c[0] + math.cos(i / 40 * 2 * math.pi) * R * 1.02 * (0.84 + 0.3 * r.random()), c[1] + math.sin(i / 40 * 2 * math.pi) * R * (0.84 + 0.3 * r.random())) for i in range(40)]
    o = Image.alpha_composite(o, licht(G, [-60, -110, 800, 780], (170, 60, 255), 190, 90)); o = Image.alpha_composite(o, strahlen(G, c, (208, 130, 255), 52, 0.36, 200, 12)); P = ring(352); d = ImageDraw.Draw(o)   # the sky is torn open around it
    for q, f in [(1.08, GOLD), (1.03, RISS), (0.985, (16, 5, 40))]: d.polygon([(c[0] + (x - c[0]) * q, c[1] + (y - c[1]) * q) for x, y in P], fill=f + (255,))
    o = Image.alpha_composite(o, glut(G, 9, 70, (214, 150, 255), 2, 6)); w = gross(figur('wesen'), h=850); w = Image.merge('RGBA', (*ton(w, (1.3, 1.22, 1.4)).split(), w.getchannel('A'))); w = schein(schein(druck(w, 0.18, 0.3), RISS, 7, 5, 1), GOLD, -5, -4, 0.8); x, y = c[0] - w.width // 2 - 2, 52; setz(o, rand(w, 5, 0), x, y)
    for ex, ey, b in [(0.355, 0.075, 26), (0.61, 0.08, 26)]: mx, my = x + w.width * ex, y + w.height * ey; o = Image.alpha_composite(o, licht(G, [mx - b, my - b * 0.6, mx + b, my + b * 0.6], (255, 70, 200), 200, 9))
    o = Image.alpha_composite(o, licht(G, [-80, 700, 800, 1010], (44, 12, 84), 235, 55)); sichern(o.convert('RGB'), 'sg-godslayer-o', 82)
    W = boden(Image.new('RGBA', G), 470, 868, 90); f = rand(schein(schein(druck(gross(figur('funke_ruecken'), h=315), 0.25, 0.4), RISS, 5, -4, 1), RISS, -5, -4, 1), 4, 3, GOLD); setz(W, f, 470 - f.width // 2, 562); W = Image.alpha_composite(W, glut(G, 21, 16, GOLD, 3, 8)); sichern(W, 'sg-godslayer')
def sg():
    for f in (sg_story, sg_recruit, sg_hero, sg_legend, sg_godslayer): f()
for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['tafeln', 'story', 'frei', 'infinity', 'koop', 'sg']): globals()[n]()
