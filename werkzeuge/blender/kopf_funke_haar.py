"""Funkes Haar, Bart und Brauen auf dem Kopf aus kopf_funke.py, als graue Skulptur.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_funke_haar.py ordner [klein] [ansicht ...]
Nimmt ordner/kopf.npz (wird sonst gebaut), schreibt ordner/haar.npz (je Teil V, F; bei Schalen auch Maske M) und ordner/<ansicht>.png.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *
from kopf_funke import ANSICHTEN, bauen
from kopf_haar import *

bogen = lambda P: np.degrees(np.arctan2(np.abs(P[:, 0]), 6 - P[:, 1]))          # 0 Grad vorn, 90 Seite, 180 hinten
linie = lambda w, pts: np.interp(w, *np.array(pts, float).T)
welle = lambda P, a: .5 * np.sin(P[:, 1] * 2.1 + P[:, 0] * 1.7 + a) + .5 * np.sin(P[:, 2] * 2.7 - P[:, 0] * 1.1 + a * 2)   # Ränder nicht schnurgerade


def ohr(P):
    return np.linalg.norm((P - A(0, 7.7, -1.6)) * [0, 1 / 2.45, 1 / 3.05], axis=1)


def haar_maske(P):
    w = bogen(P); z = P[:, 2] + .16 * welle(P, 0)
    unten = linie(w, [(0, 6.0), (12, 6.15), (22, 6.5), (31, 7.1), (38, 7.0), (45, 6.0), (52, 4.4), (58, 3.0), (62, .8), (65, -2), (112, -3), (119, -3.8), (128, -6.2), (150, -7.4), (180, -7.8)])
    unten = unten + stufe(36, 26, w) * (.16 * np.sin(P[:, 0] * 2.3 + .7) + .10 * np.sin(P[:, 0] * 5.1) + .05)                       # Haaransatz unregelmäßig
    return stufe(-.3, 1.3 + 2.6 * stufe(112, 130, w), z - unten) * stufe(.98, 1.15, np.where(P[:, 1] > 5, ohr(P), 2))


def bart_maske(P):
    w = bogen(P); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; r = .16 * welle(P, 1)
    oben = linie(w, [(0, -8.5), (8, -8.5), (13, -8.2), (19, -7.2), (23, -5.9), (30, -6.0), (40, -5.9), (50, -5.0), (58, -3.4), (64, -.5), (90, -.5)])
    b = stufe(-.45, .9, oben - z + r) * stufe(-.5, .8, z + 12.2 - .33 * np.maximum(y - 3, 0) + r) * stufe(.4, -.6, y - 6.3)
    b *= stufe(4.6, 3.4, y + 1.2 * np.maximum(-10.9 - z, 0) - 1.5 * stufe(3, 5, x))
    s = stufe(-.3, .5, .55 - x + r * .5 + .8 * np.maximum(-8.1 - z, 0)) * stufe(-.15, .6, -8.3 - z) * stufe(-10, -9, z)       # unter der Lippe
    m = stufe(-.1, .35, z + 5.88 + .34 * stufe(1.2, 3.2, x)) * stufe(-.15, .5, -4.72 - .30 * np.maximum(x - .9, 0) - z + r * .4) * stufe(4.1, 3.2, x) * (.45 + .55 * stufe(.0, .45, x))   # Schnurrbart
    ecke = np.exp(-(((x - 3.7) / .75) ** 2 + ((z + 7.0) / 1.5) ** 2) ** 2)                                   # Verbindung am Mundwinkel
    return (1 - (1 - b) * (1 - s) * (1 - m) * (1 - ecke)) * (y < 9) * stufe(.98, 1.15, np.where(y > 5, ohr(P), 2))


def fluss_kurz(P, N):
    """Wuchsrichtung der Schale kurz(); auch für die Farbe gebraucht."""
    x, y, z = P.T; s = np.sign(x + 1e-9); ax = np.abs(x); w = bogen(P)
    hh = np.stack([0 * x, .9 + 0 * x, -.55 - .9 * stufe(120, 170, w) + .9 * stufe(6, 9, z)], 1)
    kot = np.stack([0 * x, .15 + 0 * x, -1 + 0 * x], 1); bb = np.stack([-.10 * s * stufe(5, 2, ax), -.45 * stufe(2, 6, ax), -1 + 0 * x], 1)
    sb = np.stack([s * 1.0, 0 * x, -.30 - .9 * stufe(2.0, 3.4, ax)], 1)
    m = ((z > -6.6 + .0 * ax) & (ax < 4) & (y < 2))[:, None]; f = np.where(m, sb, bb); g = stufe(-3, 3.2, z)[:, None] * (y < 5.2)[:, None]
    f = np.where((z > -3.5)[:, None], kot * (1 - g) + hh * g, f); hint = (y > 5.2)[:, None] & ((z > -.5) | (y > 9))[:, None]; f = np.where(hint, hh, f)
    unter = ((z < -10.6) & (y > -1))[:, None]; f = np.where(unter, np.stack([0 * x, .9 + 0 * x, -.5 + 0 * x], 1), f)
    return f - (f * N).sum(1, keepdims=True) * N


def kurz(k):
    """Seiten, Hinterkopf, Koteletten, Bart und Schnurrbart als eine Schale."""
    ma = lambda P: np.maximum(haar_maske(P), bart_maske(P))
    def dicke(P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; w = bogen(P); hb = haar_maske(P); bb = bart_maske(P)
        h = .30 + .9 * stufe(4.5, 9, z) + .45 * stufe(100, 160, w) * stufe(-6, 2, z)
        b = .32 + .52 * np.exp(-((x / 2.6) ** 2 + ((z + 10.3) / 2.0) ** 2)) + .20 * stufe(-6, -9, z) * stufe(6.5, 3, x) + .26 * stufe(-7, -6, z) * stufe(4.2, 3.2, x) 
        return np.where(z > 0, h, np.where(y > 9, h, b * stufe(1, -3, z) + h * stufe(-3, 1, z)))
    def locke(P):
        z, y, ax = P[:, 2], P[:, 1], np.abs(P[:, 0]); haar = (z > 0) | (y > 9); sb = (z > -6.6) & (ax < 4) & (y < 2)
        return np.where(haar, 3.6, np.where(sb, 2.4, 2.9)), np.where(haar, .36, np.where(sb, .24, .34))
    return fell(k, ma, dicke, fluss_kurz, locke, .36, 2, samen=5)


def brauen(k):
    mitte = [(.75, 1.25), (1.6, 1.6), (2.9, 1.98), (4.2, 2.1), (5.2, 1.7), (6.0, 1.05)]; X, Z = np.array(mitte).T; cs = CubicSpline(X, Z)
    def ma(P):
        x = np.abs(P[:, 0]); d = P[:, 2] - cs(np.clip(x, .6, 6.1)); hb = linie(x, [(.6, .22), (1.2, .42), (3, .42), (4.5, .32), (6.1, .10)])
        m = stufe(1.25, .55, np.abs(d) / hb) * stufe(.5, 1.35, x + .3 * d) * stufe(6.3, 5.6, x) * (P[:, 1] < 4)
        q = (P[:, 0] + 4.15) + (P[:, 2] - 2.1) * -.35; return m * np.where(P[:, 0] < 0, stufe(.07, .24, np.abs(q)), 1)             # Narbe teilt die rechte Braue
    def fluss(P, N):
        x = np.abs(P[:, 0]); s = np.sign(P[:, 0]); st = cs(np.clip(x, .8, 6), 1); auf = linie(x, [(.6, 2.2), (1.3, .9), (2.5, .25), (6, -.05)]) - .5 * np.clip(P[:, 2] - cs(np.clip(x, .8, 6)), -.5, .5)
        f = np.stack([s, 0 * x, st + auf], 1); return f - (f * N).sum(1, keepdims=True) * N
    return fell(k, ma, lambda P: .24 * linie(np.abs(P[:, 0]), [(.6, .7), (1.5, 1), (4, .9), (6, .5)]), fluss, lambda P: (np.full(len(P), 1.5), np.full(len(P), .14)), .4, 2, samen=3, glatt=2, grund=.4)


# Haupthaar: Winkel 17 = Haaransatz, 90 = Scheitel, 180 = Hinterkopf; alle Strähnen folgen einer gemeinsamen Hülle und Strömung
def schopf(k):
    b = BVHTree.FromPolygons(k.V.tolist(), k.F.tolist()); z = np.random.default_rng(4)
    def huelle(x, w): return linie(w, [(13, -.1), (19, .12), (26, .75), (35, 1.85), (46, 2.75), (62, 2.8), (90, 2.0), (125, 1.25), (160, .7), (195, .35)]) * (1 - linie(w, [(20, .95), (60, .72), (110, .55)]) * min(1, abs(x - .4) / 5.4) ** 2.2)
    def zug(x0, w0, w1, br, ho, neig=.016, lage=0., rillen=6, heben=0., **o):
        o.setdefault('wurzel', .75); w0 += (3.2 + 1.6 * np.sin(x0 * 4.3)) * (w0 < 40)
        P, N = [], []
        for t in np.linspace(0, 1, 8):
            w = w0 + (w1 - w0) * t; x = x0 + neig * (w - w0) * (1 - .35 * t) + .25 * np.sin(t * 3 + x0); g = np.radians(w); d = A(0, -np.cos(g), np.sin(g)); c = A(np.clip(x, -6.3, 6.3), 7, 4)
            p, n, *_ = b.ray_cast((c + d * 60).tolist(), (-d).tolist()); n = norm(np.array(n) * [.8, 1, 1]); h = huelle(x, w) + lage - .8 * ho * (1 - stufe(0, .3, t)) - .45 * stufe(.7, 1, t) * (1 - heben) + heben * stufe(.6, 1, t)
            P.append(np.array(p) + n * h); N.append(n + A(-.12, 0, 0))
        return straehne(P, N, br, ho, rillen, .09, **o)
    T = []
    for x, w1, br in ((-4.7, 188, 1.3), (-2.9, 200, 1.6), (-.8, 204, 1.7), (1.3, 200, 1.6), (3.2, 186, 1.3)): T.append(zug(x, 88, w1, br, .75, .010, -.25, drehung=.15))
    for x, w1, br in ((-5.1, 128, 1.2), (-3.5, 146, 1.6), (-1.5, 156, 1.8), (.6, 150, 1.8), (2.6, 140, 1.6), (4.2, 124, 1.2)): T.append(zug(x, 46, w1, br, .9, .016, -.12, drehung=.2))
    for x, w0, w1, br, l in ((-5.0, 30, 112, 1.0, -.05), (-3.9, 20, 118, 1.3, .0), (-2.4, 16, 128, 1.5, .14), (-.7, 15, 116, 1.5, .22), (1.0, 14.5, 130, 1.5, .10), (2.7, 16, 112, 1.35, .05), (4.1, 20, 118, 1.1, -.05), (5.0, 32, 104, .9, -.1)): T.append(zug(x, w0, w1, br, .85, .030, l, drehung=.45))
    for x, w0, w1, br, l in ((-4.4, 23, 92, .7, .18), (-3.1, 17, 104, .85, .26), (-1.5, 15, 84, .75, .40), (.2, 14.5, 108, .9, .36), (1.9, 15, 90, .7, .30), (3.4, 18, 98, .75, .16),
                             (-3.4, 52, 138, .8, .2), (-1.6, 64, 150, .95, .2), (.3, 56, 142, .9, .25), (2.0, 70, 152, .8, .15), (-2.3, 98, 184, .8, .1), (-.3, 104, 192, .9, .1), (1.8, 100, 180, .8, .1)): T.append(zug(x, w0, w1, br, .55, .032, l, 4, drehung=.3, spitze=.4))
    def frei(pts, br, ho):                                                                                                # lose Strähnen: (x, z, Abstand) von vorn
        P, N = [], []
        for x, zz, h in pts: p, n, *_ = b.ray_cast((x, -60., zz), (0., 1., 0.)); P.append(np.array(p) + np.array(n) * h); N.append(np.array(n))
        T.append(straehne(P, N, br, ho, 2, .1, spitze=.3, wurzel=.6))
    frei([(2.5, 8.4, .2), (3.1, 7.8, .6), (3.6, 6.9, .65), (3.8, 5.9, .42), (4.1, 5.0, .2), (4.6, 4.4, .1)], .46, .24)
    frei([(3.5, 8.4, .1), (4.2, 7.8, .6), (4.6, 6.9, .5), (5.0, 6.0, .15)], .34, .2)
    frei([(-3.1, 8.4, .1), (-3.8, 7.9, .6), (-4.15, 7.0, .5), (-4.5, 6.1, .15)], .34, .2)
    return T


def haare(k): return dict(kurz=kurz(k), brauen=brauen(k), schopf=zusammen(schopf(k)))


if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); klein = 'klein' in sys.argv
    if os.path.exists(aus + '/kopf.npz'): d = np.load(aus + '/kopf.npz'); k = Kopf.__new__(Kopf); k.V, k.F, k.auge, k.augr = d['VS'], d['FS'], d['auge'], float(d['augr'])
    else: k = bauen(); np.savez_compressed(aus + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    H = haare(k); np.savez_compressed(aus + '/haar.npz', **{n + '_' + b: x for n, t in H.items() for b, x in zip('VFM', t)})
    netze = [bueste(k.V, k.F)] + [augapfel(k.auge * [s, 1, 1], k.augr * 1.02, (.0, -1, -.10)) for s in (1, -1)] + [(t[0], t[1], .20) for t in H.values()]
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or [a for a in ANSICHTEN if a != 'draht']
    for a in w:
        g, l, *m = ANSICHTEN[a]; m = m or [dict(mitte=(0, 4, -3.2), brenn=112)]; bild(netze, '%s/%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=16, **(m[0] if m else {}))
    tafel(['%s/%s.png' % (aus, a) for a in w], aus + '/tafel.jpg', min(4, len(w)))
