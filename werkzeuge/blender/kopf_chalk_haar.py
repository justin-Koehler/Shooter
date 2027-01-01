"""Chalks Haar und Brauen auf dem Kopf aus kopf_chalk.py, als graue Skulptur.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_chalk_haar.py ordner [klein] [ansicht ...]
Nimmt ordner/kopf.npz (wird sonst gebaut), schreibt ordner/haar.npz (je Teil V, F; bei Schalen auch Maske M) und ordner/<ansicht>.png.
Teile: kappe (Grundform), rasur (rechte Seite mit Linien), masse (fällt nach links), dutt, band, farbe (Hauptsträhne, später türkis), locken, brauen.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *
from kopf_chalk import ANSICHTEN, bauen
from kopf_haar import *

MITTE = A(0, 6, 3); DUTT = A(-.8, 8.2, 13.0); DR = 3.15
bogen = lambda P: np.degrees(np.arctan2(np.abs(P[:, 0]), 6 - P[:, 1]))          # 0 Grad vorn, 90 Seite, 180 hinten
linie = lambda w, pts: np.interp(w, *np.array(pts, float).T)
welle = lambda P, a: .5 * np.sin(P[:, 1] * 2.1 + P[:, 0] * 1.7 + a) + .5 * np.sin(P[:, 2] * 2.7 - P[:, 0] * 1.1 + a * 2)
ohr = lambda P: np.linalg.norm((P - A(0, 7.3, -1.5)) * [0, 1 / 2.3, 1 / 2.9], axis=1)


def ansatz(P):
    w = bogen(P); unten = linie(w, [(0, 6.1), (14, 6.2), (26, 6.2), (34, 5.6), (42, 4.3), (50, 2.9), (57, 2.0), (63, .6), (68, -1.6), (112, -2.4), (121, -3.4), (132, -5.0), (155, -5.7), (180, -5.4)])
    return stufe(-.25, .45 + 1.2 * stufe(115, 135, w), P[:, 2] - unten + .12 * welle(P, 0)) * stufe(.98, 1.12, np.where(P[:, 1] > 4.6, ohr(P), 2))


def scheitel(P):
    """> 0: rasierte rechte Seite. Grenze steigt von der Stirn zum Oberkopf und fällt hinter dem Ohr zum Nacken."""
    return linie(P[:, 1], [(-2, -3.0), (1, -3.9), (4, -4.9), (8, -5.3), (11, -5.0), (13, -4.2), (15, -3.2)]) - P[:, 0]


LINIEN = [[(-4.9, .6, 5.6), (-6.3, 3.0, 5.3), (-6.7, 6.0, 4.6), (-6.9, 9.0, 3.2), (-6.4, 11.5, .6)],          # lange Schwünge über dem Ohr, dazu ein kurzer Gegenstrich
          [(-5.6, .9, 4.0), (-6.7, 3.2, 3.7), (-7.0, 6.0, 3.0), (-7.1, 8.6, 1.7), (-6.8, 10.4, -.3)],
          [(-6.4, 2.0, 2.3), (-6.8, 3.2, 2.5), (-7.1, 4.6, 2.3)]]


def rasur(k):
    K = []
    for L in LINIEN: L = np.array(L, float); K.append(k.anlegen(CubicSpline(np.linspace(0, 1, len(L)), L)(np.linspace(0, 1, 260))))
    def ma(P):
        m = ansatz(P) * stufe(-.9, -.6, scheitel(P))
        for q in K: d, i = cKDTree(q).query(P); m = m * stufe(.10, .17, d / np.minimum(1, .35 + 3 * np.minimum(i, 259 - i) / 259 + 1e-6))
        return m
    def fluss(P, N): f = np.tile(A(0, .8, -.75), (len(P), 1)); return f - (f * N).sum(1, keepdims=True) * N
    return fell(k, ma, lambda P: np.full(len(P), .11), fluss, lambda P: (np.full(len(P), .75), np.full(len(P), .085)), .5, 2, samen=2, glatt=2, grund=.45)


def kappe(k):
    def ma(P): return ansatz(P) * stufe(.35, -.25, scheitel(P) + .1 * welle(P, 2))
    def fluss(P, N): f = np.where((P[:, 1] < 3)[:, None], A(1, .25, .1), DUTT - A(0, 0, 2) - P); return f - (f * N).sum(1, keepdims=True) * N
    return fell(k, ma, lambda P: .25 + .55 * stufe(3, 8, P[:, 2]), fluss, lambda P: (np.full(len(P), 4.), np.full(len(P), .42)), .36, 1, samen=5)


def brauen(k):
    """Voll, sauberer Bogen; die linke sitzt etwas höher und ist stärker gewölbt."""
    X = np.array([.75, 1.7, 2.9, 4.1, 5.0, 5.75]); R = CubicSpline(X, [1.62, 1.84, 2.14, 2.28, 1.98, 1.45]); L = CubicSpline(X, [1.72, 2.08, 2.54, 2.74, 2.38, 1.76])
    def teil(P, n=0): x = np.clip(np.abs(P[:, 0]), .7, 5.8); return np.where(P[:, 0] > 0, L(x, n), R(x, n))
    def ma(P):
        x = np.abs(P[:, 0]); d = P[:, 2] - teil(P); hb = linie(x, [(.7, .22), (1.3, .36), (2.8, .36), (4.2, .26), (5.8, .07)])
        return stufe(1.25, .6, np.abs(d) / hb) * stufe(.45, 1.5, x + .35 * d) * stufe(5.95, 5.4, x) * (P[:, 1] < 4)
    def fluss(P, N):
        x = np.abs(P[:, 0]); auf = linie(x, [(.7, 2.0), (1.4, .8), (2.6, .22), (6, -.05)]) - .6 * np.clip(P[:, 2] - teil(P), -.5, .5)
        f = np.stack([np.sign(P[:, 0]), 0 * x, teil(P, 1) + auf], 1); return f - (f * N).sum(1, keepdims=True) * N
    return fell(k, ma, lambda P: .19 * linie(np.abs(P[:, 0]), [(.7, .65), (1.5, 1), (4, .9), (5.8, .5)]), fluss, lambda P: (np.full(len(P), 1.3), np.full(len(P), .12)), .4, 2, samen=3, glatt=2, grund=.45)


class Zug:
    """Strähnen über den Schädel: Stützpunkte (x, y, z, Abstand zur Haut) oder (x, y, z) frei in der Luft."""
    def __init__(self, k): self.b = BVHTree.FromPolygons(k.V.tolist(), k.F.tolist())

    def haut(self, p):
        d = norm(A(*p[:3]) - MITTE); q, n, *_ = self.b.ray_cast((MITTE + d * 60).tolist(), (-d).tolist()); n = norm(.5 * np.array(n) + .5 * d); return np.array(q) + n * p[3], n

    def __call__(self, pts, br, ho, rillen=5, locke=0., windung=1.2, ab=.5, phase=0., aussen=None, tiefe=.10, **o):
        Q, N = [], []
        for p in pts:
            if len(p) == 4: q, n = self.haut(p)
            else: q = A(*p); n = norm(q - MITTE); n = norm(n * [1, 1, 1 if q[2] > 4 else .25])
            Q.append(q); N.append(n if aussen is None else norm(Q[-1] - aussen))
        Q, N = np.array(Q), np.array(N); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1) ** .5)]; t /= t[-1]; u = np.linspace(0, 1, 34)
        C, M = CubicSpline(t, Q)(u), norm(CubicSpline(t, N)(u)); T = norm(np.gradient(C, axis=0)); M = norm(M - (M * T).sum(1, keepdims=True) * T); B = np.cross(T, M)
        w = phase + 2 * np.pi * windung * (u - ab) / (1 - ab); r = locke * stufe(ab - .1, min(1, ab + .4), u)          # zum Ende hin lockig
        C = C + r[:, None] * (np.cos(w)[:, None] * B + .8 * np.sin(w)[:, None] * M)
        o.setdefault('wurzel', .75); return straehne(C, M, br, ho, rillen, tiefe, n=90, **o)


ZEILEN = [   # vorn, Mitte, hinten: von der Wurzel am Scheitel über den Kopf nach links; die letzten drei Punkte hängen frei
    [(-3.1, -.9, 6.4, -.3), (-1.7, -.9, 7.8, .7), (1.2, -.6, 8.2, 1.1), (4.4, .2, 6.8, 1.2), (6.6, 1.4, 4.0, 1.1), (8.5, 2.3, .8), (9.0, 2.5, -2.8), (8.3, 2.2, -6.6)],
    [(-3.3, 2.6, 9.0, -.3), (-1.2, 3.0, 9.8, 1.3), (2.0, 3.6, 9.6, 2.1), (5.0, 4.6, 7.6, 2.2), (7.0, 5.6, 4.4, 2.0), (10.2, 6.3, .8), (10.6, 6.5, -3.2), (9.6, 6.2, -8.0)],
    [(-.2, 7.8, 9.8, .2), (1.8, 9.2, 9.6, 1.1), (4.0, 11.2, 7.8, 1.3), (5.4, 12.6, 5.4, 1.1), (6.2, 13.0, 2.4, 1.0), (7.2, 14.0, -.8), (7.6, 14.0, -4.4), (6.8, 13.6, -8.6)]]


def weg(z, t, heb=0., lang=1.):
    X = CubicSpline([0, .5, 1], np.array([[z.haut(p)[0] if len(p) == 4 else p for p in Z] for Z in ZEILEN], float))(t)
    X = CubicSpline(range(8), X)(np.linspace(0, 7 * lang, 12)); return [tuple(x + norm(x - MITTE) * heb * stufe(0, 4, n)) for n, x in enumerate(X)]


def masse(z):
    T = [z([(-2.6, -1.1, 6.0, -.2), (-.6, -1.3, 6.5, .35), (2.4, -1.0, 6.3, .5), (4.8, 0, 5.2, .5), (6.5, 1.8, 3.2, .4), (7.4, 3.6, 0, .2), (7.3, 4.6, -3, .1)], 1.2, .7, 6)]      # schließt den Haaransatz unter der Masse
    for i, (t, lang, br) in enumerate(((.0, .90, 1.5), (.16, 1.0, 1.8), (.32, .92, 1.9), (.48, 1.02, 1.9), (.64, .93, 1.9), (.80, 1.02, 1.9), (.95, .92, 1.7), (1.1, .98, 1.5))):
        T.append(z(weg(z, t, 0, lang), br, .85, 7, locke=.95, windung=1.25, ab=.5, phase=i * 1.9, drehung=.3 * (-1) ** i, spitze=.66))
    for i, (t, lang, br, heb) in enumerate(((.09, .84, .95, .35), (.25, 1.06, 1.0, .6), (.41, .86, .9, .7), (.57, 1.08, 1.0, .6), (.74, .86, .9, .6), (.90, 1.06, .9, .5), (1.04, .88, .8, .5))):
        T.append(z(weg(z, t, heb, lang), br, .55, 4, locke=1.15 if i else .5, windung=1.8, ab=.48, phase=i * 2.3 + 1, drehung=.5, spitze=.68))
    for i, (t, lang, heb) in enumerate(((.12, 1.0, .9), (.36, 1.1, 1.1), (.66, 1.04, 1.0), (.98, 1.1, .8))):                                                    # echte Ringellocken
        T.append(z(weg(z, t, heb, lang), .55, .36, 3, locke=.95, windung=2.9, ab=.5, phase=i * 1.7, spitze=.65))
    return T


def hoch(z):
    """Vom Nacken und vom Rand der Rasur straff zum Dutt."""
    T = []; fuss = lambda a: DUTT + A(np.cos(a) * 1.5, np.sin(a) * 1.5, -1.9)
    for i, (x, y, zz) in enumerate(((-3.3, -.3, 7.0), (-4.3, 1.8, 7.6), (-5.1, 4.2, 7.3), (-5.5, 6.8, 7.0), (-5.5, 9.4, 6.0), (-5.1, 11.6, 4.0), (-4.3, 13.4, 1.0), (-3.2, 13.8, -3.8), (-1.2, 13.8, -5.2), (1.1, 13.8, -5.3), (3.3, 13.4, -4.6), (5.2, 12.6, -2.2))):
        p = A(x, y, zz); a = np.arctan2(y - DUTT[1], x - DUTT[0]); e = fuss(a); m = lambda s: p + (e - p) * s + A(0, 0, 0)
        weit = np.linalg.norm(p - e) > 9; s = [(.0, -.3), (.12, .25), (.38, .75), (.64, .85), (.85, .7)] if weit else [(.0, -.25), (.2, .35), (.5, .6), (.8, .6)]
        T.append(z([tuple(m(q)) + (h,) for q, h in s] + [tuple(e)], 1.45 if weit else 1.25, .6, 6, spitze=.95, wurzel=.6, drehung=.1))
    for w in ([(-3.0, -.7, 6.6, -.4), (-3.8, 1.4, 7.8, .3), (-4.7, 4.2, 7.6, .5), (-4.7, 7.2, 7.9, .65), (-3.4, 9.0, 9.0, .8)], [(-3.5, 14, -3.4, -.1), (-4.5, 13, 1.0, .35), (-5.2, 11.2, 4.4, .55), (-4.7, 9.9, 7.0, .7), (-3.2, 9.4, 9.0, .8)],
              [(-3.2, .2, 7.4, -.4), (-3.4, 2.0, 8.6, .6), (-3.4, 5.0, 9.0, .8), (-2.6, 7.0, 9.6, .9)]):          # fassen die Grenze zur Rasur ein und decken die Wurzeln
        T.append(z(w + [tuple(fuss(2.6))], .95, .6, 5, spitze=.95, wurzel=.5, drehung=.15))
    return T


def kugel(m, r, stauch=(1, 1, 1), n=48):
    w = np.linspace(0, np.pi, n); b = np.linspace(0, 2 * np.pi, n, endpoint=False); W, B = np.meshgrid(w, b, indexing='ij'); D = np.stack([np.sin(W) * np.cos(B), np.sin(W) * np.sin(B), np.cos(W)], -1)
    I = np.arange(n * n).reshape(n, n); J = np.roll(I, -1, 1); return (m + D * r * A(*stauch)).reshape(-1, 3), np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4)


def auf_dutt(az, el, r=1.):
    a, e = np.radians(az), np.radians(el); return tuple(DUTT + DR * r * A(np.sin(a) * np.cos(e), -np.cos(a) * np.cos(e), .88 * np.sin(e)))


def dutt(z):
    """Gedrehter Knoten: breite Bänder laufen schräg um eine Kugel und tauchen oben ein."""
    T = [kugel(DUTT, DR * .86, (1, 1, .88))]; o = dict(aussen=DUTT, spitze=.8, wurzel=.6)
    for i in range(6): a = 60 * i + 10; T.append(z([auf_dutt(a, -58, .8), auf_dutt(a + 14, -25, 1.0), auf_dutt(a + 42, 8, 1.08), auf_dutt(a + 80, 38, 1.06), auf_dutt(a + 128, 62, .98), auf_dutt(a + 190, 78, .82)], 1.35 + .2 * (i % 2), .62, 5, drehung=.25, **o))
    for i, a in enumerate((35, 165, 280)): T.append(z([auf_dutt(a, -40, .95), auf_dutt(a + 30, -5, 1.18), auf_dutt(a + 75, 25, 1.2), auf_dutt(a + 120, 50, 1.08), auf_dutt(a + 160, 70, .9)], .6, .38, 3, drehung=.6, **o))
    return T


def band():
    n, m = 96, 20; a = np.linspace(0, 2 * np.pi, n, endpoint=False); b = np.linspace(0, 2 * np.pi, m, endpoint=False); W, B = np.meshgrid(a, b, indexing='ij')
    r = .46 + .07 * np.sin(W * 17) + .04 * np.sin(W * 7 + 1); R = 1.95 + r * np.cos(B); V = DUTT + A(0, 0, -2.0) + np.stack([R * np.cos(W), R * np.sin(W), 1.1 * r * np.sin(B)], -1).reshape(-1, 3)
    I = np.arange(n * m).reshape(n, m); J, K = np.roll(I, -1, 0), np.roll(I, -1, 1); return V, np.stack([I, J, np.roll(J, -1, 1), K], -1).reshape(-1, 4)


def farbe(z):
    """Hauptsträhne: vom Scheitel über die Stirn, am Gesicht entlang, Spitze dreht zum Kinn."""
    w = [(-2.9, -.9, 6.9, -.45), (-.8, -1.0, 7.9, 1.3), (2.4, -.7, 7.6, 1.9), (5.2, .2, 5.6, 1.9), (8.3, .3, 2.0), (9.0, .2, -1.4), (7.3, -.6, -4.8), (8.2, -.4, -8.2), (6.2, -1.8, -10.6)]
    n = [(-2.2, -.4, 7.9, -.4), (.2, -.4, 8.6, 1.7), (3.4, 0, 7.6, 2.2), (6.0, 1.0, 5.2, 2.1), (9.4, 1.3, 1.2), (10.0, .9, -2.4), (8.5, .2, -5.6), (9.6, .2, -8.0)]
    return [z(w, 1.15, .6, 5, drehung=.5, spitze=.5, wurzel=.4), z(n, .7, .42, 3, drehung=.7, spitze=.45, wurzel=.4)]


def locken(z):
    """Wenige lose Strähnen an der Silhouette: Stirn, rechte Schläfe, Nacken, Dutt."""
    T = []; f = lambda p, br=.28, l=.45, w=1.6, ph=0., ab=.3: T.append(z(p, br, br * .65, 2, locke=l, windung=w, ab=ab, phase=ph, spitze=.35, wurzel=.6))
    f([(-1.0, -1.0, 7.2, .6), (.2, -1.3, 6.8, 1.3), (1.4, -1.6, 5.9, 1.3), (1.7, -1.9, 4.8, .9), (1.3, -2, 3.9, .6)], .42, .32, 1.0, 1)
    f([(1.4, -.8, 7.0, 1.0), (3.2, -.8, 6.3, 1.5), (4.5, -.7, 5.0, 1.4), (5.1, -.8, 3.6, 1.0), (4.7, -1, 2.7, .7)], .46, .35, 1.1, 2.5)
    f([(-2.9, 13.6, -3.4, .1), (-3.2, 13.6, -5.2, .7), (-3.3, 13, -7.0, .9), (-3.0, 13, -8.6, .9)], .46, .4, 1.1, 0)
    f([(1.0, 13.8, -4.2, .1), (1.1, 13.6, -6.0, .8), (1.3, 13.0, -8.0, 1.0), (1.0, 13, -10, 1.0)], .50, .45, 1.1, 2)
    for a, e, br in ((60, 48, .36), (-65, 42, .30), (170, 30, .34)):
        f([auf_dutt(a, e, .9), auf_dutt(a + 10, e + 12, 1.3), auf_dutt(a + 30, e - 4, 1.5), auf_dutt(a + 42, e - 38, 1.45), auf_dutt(a + 36, e - 60, 1.3)], br * 1.25, .45, 1.3, a)
    return T


def haare(k):
    z = Zug(k); return dict(kappe=kappe(k), rasur=rasur(k), brauen=brauen(k), masse=zusammen(hoch(z) + masse(z)), dutt=zusammen(dutt(z)), band=band(), farbe=zusammen(farbe(z)), locken=zusammen(locken(z)))


ANSICHTEN = ANSICHTEN | {'profil_rechts': (-90, 'studio'), 'rasur': (-62, 'studio', dict(mitte=(-3, 3, 4.5), brenn=230)), 'nah': (22, 'studio', dict(mitte=(1.5, -1, .5), brenn=200))}
TON = dict(rasur=.27, farbe=.34, band=.10)          # Hauptsträhne heller, damit sie im Graubild lesbar ist

if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); klein = 'klein' in sys.argv
    if os.path.exists(aus + '/kopf.npz'): d = np.load(aus + '/kopf.npz'); k = Kopf.__new__(Kopf); k.V, k.F, k.auge, k.augr = d['VS'], d['FS'], d['auge'], float(d['augr'])
    else: k = bauen(); np.savez_compressed(aus + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    H = haare(k); np.savez_compressed(aus + '/haar.npz', **{n + '_' + b: x for n, t in H.items() for b, x in zip('VFM', t)})
    netze = [bueste(k.V, k.F)] + [augapfel(k.auge * [s, 1, 1], k.augr * 1.02, (.0, -1, -.03), iris=.54, pupille=.27, tiefe=.085) for s in (1, -1)] + [(t[0], t[1], TON.get(n, .19)) for n, t in H.items()]
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or [a for a in ANSICHTEN if a != 'draht']
    for a in w:
        g, l, *m = ANSICHTEN[a]; m = m or [dict(mitte=(0, 4, .2), brenn=106)]; bild(netze, '%s/%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=16, **m[0])
    tafel(['%s/%s.png' % (aus, a) for a in w], aus + '/tafel.jpg', min(4, len(w)))
