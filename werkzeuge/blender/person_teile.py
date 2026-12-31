"""Was die Köpfe der Personen teilen, als Ergänzung zu stil_figur.py: Lider, Schläuche, Grundbemalung, Bildtafel."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stil_figur import *


def lider(f, AC, AR, hoch, tief, schraeg=.10, sack=True):
    """Lider um den Augapfel (Augenmitte AC, Radius AR): Höhle vorher selbst ausheben. hoch/tief = Öffnung in Radien."""
    u = (f.X - AC[0]) / (AR + .25); bog = np.sqrt(np.clip(1 - u ** 2, 0, 1)); oben = AC[2] + hoch * bog + schraeg * u; unten = AC[2] - tief * bog + schraeg * .6 * u
    s = f.kugel(AC, AR + .27); f.dazu(smax(s, oben - f.Z, .08), .16).dazu(smax(s, f.Z - unten, .08), .16)
    f.weg(smax(smax(f.Z - oben, unten - f.Z, .02), np.maximum(f.kugel(AC, AR + 1.0), f.Y - AC[1]), .02), .04)
    if sack: f.dazu(smax(f.kugel(AC + [0, .25, -.55], AR + .25), f.Z - (unten - .35), .2), .35)


def lidkanten(m, AC, AR, hoch, tief, schraeg=.10, oben=('5a2e26', .13, .85), unten=('8f4f45', .09, .6)):
    for h, sg, (farbe, br, deck) in ((hoch, 1, oben), (tief, -1, unten)):
        m.linie([(AC[0] + u * (AR + .25), AC[1] - AR - .3 + .9 * u * u, AC[2] + sg * h * np.sqrt(1 - u * u) + schraeg * (1 if sg > 0 else .6) * u) for u in np.linspace(-.93, .93, 9)], br, farbe, deck)


def rohr(pts, r, farbe, n=120, duenn=False):
    """Schlauch entlang einer Kurve (Brillengestell, Ringe, Wimpern). duenn: läuft zu den Enden spitz aus."""
    C = F.kurve([A(*p) for p in pts], n); q = 14; t = norm(np.gradient(C, axis=0)); a = norm(np.cross(t, A(.3, .5, .8))); b = np.cross(t, a); ph = 2 * np.pi * np.arange(q) / q
    rr = r * (np.sin(np.pi * np.linspace(.04, .96, n))[:, None, None] ** .6 if duenn else np.ones((n, 1, 1)))
    P = (C[:, None] + rr * (np.cos(ph)[None, :, None] * a[:, None] + np.sin(ph)[None, :, None] * b[:, None])).reshape(-1, 3); I = np.arange(n * q).reshape(n, q); J = np.roll(I, -1, 1)
    s = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); T = np.r_[s[:, [0, 1, 2]], s[:, [0, 2, 3]]]; return P, T, np.tile(hexf(farbe), (len(P), 1))


def haut(m, farben, bart=0., bartfarbe='9a7a68', lippen=None, augen=(3.0, -.3), nase=(-4.6, -4.6), mund=-8.3):
    """Lokale Farben eines Gesichts: farben = (Grund, Stirn, Wange, Nase, Augenpartie, Ohr). Setzt auch die Strichrichtungen und malt."""
    V, S = m.V, m.S; x, y, z = S.T
    def fleck(c, r): return stufe(1, .35, np.linalg.norm((S - A(*c)) / A(*r), axis=1))
    grund, stirn, wange, nas, aug, ohr = farben; c = np.broadcast_to(hexf(grund), V.shape).copy()
    c = mix(c, hexf(stirn), stufe(2.5, 4.5, z) * .8); c = mix(c, hexf(wange), fleck((4.2, -2, -4.2), (2.4, 2.6, 2.0)) * .7); c = mix(c, hexf(nas), fleck((0, nase[0], nase[1]), (2.3, 2, 2.0)) * .8)
    c = mix(c, hexf(aug), fleck((augen[0], -2, augen[1]), (2.6, 2.4, 2.0)) * .6); c = mix(c, hexf(ohr), stufe(6.3, 7.0, x) * stufe(-5, -3.5, z) * stufe(3.5, 2.5, z) * .7)
    b = stufe(-5.6, -7.6, z) * stufe(3.5, 0, y) * (1 - fleck((0, nase[0], nase[1]), (2.6, 2.4, 2.0))) * stufe(-15, -13, z); c = mix(c, hexf(bartfarbe), b * bart)
    if lippen: c = mix(c, hexf(lippen), np.clip(fleck((0, -3.2, mund + .45), (2.4, 1.6, .6)) + fleck((0, -3.1, mund - .65), (2.2, 1.6, .75)), 0, 1) * .85)
    m.grund(c)
    m.richtung(fleck((4.5, -1, -4), (3, 4, 3.5)), A(.7, .4, .55)); m.richtung(stufe(-6, -9, z), A(.3, .25, -.9)); m.richtung(fleck((0, -4, -2.5), (1.8, 3, 4)), A(.1, -.3, -1))
    r = S - A(augen[0], -.3, augen[1]); m.richtung(fleck((augen[0], -2, augen[1]), (2.8, 3, 2.3)), np.c_[-r[:, 2], 0 * x, r[:, 0]])
    vorn = stufe(9, 4, y) * stufe(-16, -14, z); ruhig = 1 - .7 * fleck((augen[0], -2, augen[1]), (2.4, 2.5, 1.6))
    m.striche(1500, 1.15, .36, .55, vorn * ruhig, warm=.022); m.striche(2600, .6, .17, .45, vorn, warm=.022); m.C = mix(m.C, m.B, .12)
    if bart: m.striche(1300, .34, .05, .45, b * vorn, farbe=lambda j: m.B[j] * .74, streu=.12, warm=.01)
    return fleck


ANSICHTEN = {'vorn': 0, 'schraeg': 35, 'seite': 90}


def bilder(teile, o, titel, grau=False):
    """Grau und bemalt rendern und zu einer Tafel setzen."""
    from PIL import Image, ImageDraw, ImageFont
    zeige(teile, {n + '-grau': g for n, g in ANSICHTEN.items()}, o, ton=True)
    if not grau: zeige(teile, ANSICHTEN, o, proben=24)
    b = Image.new('RGB', (1920, 1720), (20, 20, 23)); d = ImageDraw.Draw(b); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 32)
    for y, s, t in ((0, '' if not grau else '-grau', titel), (860, '-grau', 'Derselbe Kopf ohne Farbe')):
        d.text((20, y + 10), t, fill='white', font=f)
        for i, n in enumerate(ANSICHTEN): b.paste(Image.open(os.path.join(o, n + s + '.png')).convert('RGB'), (i * 640, y + 60))
    b.save(os.path.join(o, 'tafel.jpg'), quality=92); print('Dreiecke', sum(len(q[1]) for q in teile.values()))
