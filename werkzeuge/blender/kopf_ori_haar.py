"""Oris Haar und Brauen auf dem Kopf aus kopf_ori.py, als graue Skulptur: nach hinten gebunden, Zopf aufgefächert, weiße Strähne wie ein gefaltetes Band.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_ori_haar.py ordner [klein] [ansicht ...]
Nimmt ordner/kopf.npz (wird sonst gebaut), schreibt ordner/haar.npz (je Teil V, F; bei Schalen auch Maske M) und ordner/<ansicht>.png.
Seiten: +x ist Oris linke Seite (Klammern), -x seine rechte (weiße Strähne).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *
from kopf_ori import ANSICHTEN, bauen
from kopf_haar import *
from kopf_funke_haar import bogen, linie, ohr, welle

ANSICHTEN = ANSICHTEN | {'straehne': (-22, 'studio', dict(mitte=(-5, 0, 3.5), brenn=210)), 'zopf': (30, 'studio', dict(mitte=(0, 10, 13), brenn=210)), 'schraeg': (150, 'studio', dict(mitte=(0, 6, 3), brenn=120, hoch=30))}
KNOTEN, ACHSE, MITTE = A(0, 12.9, 11.3), norm(A(0, .38, .92)), A(0, 7, 3.5)      # hier ist das Haar zusammengebunden
GRAU = dict(schale=.17, brauen=.17, strang=.19, zopf=.19, weiss=.62, klammern=.34)


def maske_hoehe(P):
    """Höhe über dem Haaransatz in cm."""
    return P[:, 2] + .12 * welle(P, 0) - linie(bogen(P), [(0, 6.7), (20, 6.9), (38, 6.9), (50, 6.2), (59, 4.9), (66, 2.8), (72, .6), (77, -1.8), (81, -3.3), (86, -3.5), (112, -3), (119, -3.8), (128, -5.6), (150, -6.9), (180, -8.1)])


def maske(P): return stufe(-.3, 1.0 + 2.2 * stufe(112, 130, bogen(P)), maske_hoehe(P)) * stufe(.98, 1.15, np.where(P[:, 1] > 5, ohr(P), 2))


def zum_knoten(P, N): d = KNOTEN - P; return d - (d * N).sum(1, keepdims=True) * N


def fluss(P, N):
    """Wuchsrichtung der Schale; auch für die Farbe gebraucht."""
    kot = np.stack([0 * P[:, 0], .25 + 0 * P[:, 0], -1 + 0 * P[:, 0]], 1); g = (stufe(-.5, 2.0, P[:, 2]) + (P[:, 1] > 9.5)).clip(0, 1)[:, None]
    f = norm(zum_knoten(P, N)) * g + kot * (1 - g); return f - (f * N).sum(1, keepdims=True) * N


def schale(k):
    """Layer 1: geschlossene Grundform, alles läuft zum Knoten; nur die Koteletten fallen."""
    def dicke(P): return (.35 + .45 * stufe(3, 8, P[:, 2]) + .25 * stufe(100, 150, bogen(P)) * stufe(-6, 0, P[:, 2])) * (1 - .75 * stufe(4, 1.5, maske_hoehe(P)) * stufe(75, 55, bogen(P)))    # vorn flach, die großen Gruppen steigen daraus auf
    def locke(P): f = np.maximum(stufe(-3, -6, P[:, 2]), stufe(.98, .6, maske(P))); return 5.5 - 3.0 * f, .52 - .32 * f      # am Ansatz fein gekämmt
    V, F, M = fell(k, maske, dicke, fluss, locke, .38, 2, samen=7, grund=.5)
    t = Kopf.__new__(Kopf); t.V, t.F = V, F; t.glaetten_einfach(30, stufe(3.2, 1.8, maske_hoehe(V)) * stufe(80, 70, bogen(V)) * stufe(-.5, .3, maske_hoehe(V)))    # Haaransatz vorn glatt, die Strähnen darüber zeichnen ihn
    return t.V, F, M


def brauen(k):
    X, Z = np.array([(.8, 1.52), (1.8, 1.74), (3.2, 2.02), (4.6, 2.20), (5.5, 1.98), (6.2, 1.50)]).T; cs = CubicSpline(X, Z); c = lambda x: cs(np.clip(x, .7, 6.2))
    def ma(P):
        x = np.abs(P[:, 0]); d = P[:, 2] - c(x); hb = linie(x, [(.7, .24), (1.5, .44), (3.2, .50), (4.6, .36), (6.2, .08)])
        return stufe(1.25, .55, np.abs(d) / hb) * stufe(.7, 2.0, x + .35 * d) * stufe(6.4, 5.7, x) * (P[:, 1] < 4)
    def fluss(P, N):
        x = np.abs(P[:, 0]); auf = linie(x, [(.7, 1.5), (1.5, .6), (2.8, .15), (6, -.08)]) - .5 * np.clip(P[:, 2] - c(x), -.5, .5)
        f = np.stack([np.sign(P[:, 0]), 0 * x, cs(np.clip(x, .8, 6.1), 1) + auf], 1); return f - (f * N).sum(1, keepdims=True) * N
    return fell(k, ma, lambda P: .24 * linie(np.abs(P[:, 0]), [(.8, .35), (2.0, .95), (4.2, .9), (6.2, .45)]), fluss, lambda P: (np.full(len(P), 1.9), np.full(len(P), .15)), .4, 2, samen=3, glatt=2, grund=.45)


def frei(pts, br, ho, rillen=3, **o):
    """Strähne durch freie Punkte, Außenseite zeigt vom Schädel weg."""
    P = np.array(pts, float); o.setdefault('spitze', .3); o.setdefault('wurzel', .55)
    return straehne(P, norm((P - MITTE) * [1, 1, .9]), br, ho, rillen, o.pop('tiefe', .1), **o)


def straenge(k):
    """Layer 2 und 3: große Haargruppen vom Ansatz zum Knoten, an der Haut entlang."""
    b = BVHTree.FromPolygons(k.V.tolist(), k.F.tolist())
    def zug(x, y, z, br, ho, hoch=.9, bieg=0., ende=.97, rillen=4, **o):
        a, e = norm(A(x, y, z) - MITTE), norm(KNOTEN - MITTE); q = norm(np.cross(a, e)); P, N = [], []
        for t in np.linspace(0, ende, 12):
            w = np.arccos(np.clip(a @ e, -1, 1)); d = norm((np.sin((1 - t) * w) * a + np.sin(t * w) * e) / np.sin(w) + q * bieg * np.sin(np.pi * t))
            p, n, *_ = b.ray_cast((MITTE + d * 60).tolist(), (-d).tolist()); n = norm(np.array(n) + d)
            P.append(np.array(p) + n * (hoch * (.12 + .88 * stufe(0, .42, t)) + .25 - .95 * ho * (1 - stufe(0, .3, t)))); N.append(n)
        o.setdefault('spitze', .75); o.setdefault('wurzel', .72); return straehne(P, N, br, ho, rillen, .08, **o)
    T = [zug(*p[:5], hoch=p[5], bieg=p[6], drehung=p[7]) for p in (
        # linke Seite: vom Scheitel über die Schläfe zum Ohr
        (1.3, -1.1, 7.25, 1.3, .75, 1.35, .03, .2), (3.0, -.5, 7.3, 1.4, .8, 1.25, .05, .25), (4.5, .55, 6.95, 1.35, .75, 1.05, .08, .25), (5.85, 2.0, 5.3, 1.4, .7, .85, .10, .25), (6.8, 3.8, 2.9, 1.3, .6, .65, .12, .2), (7.2, 6.3, 2.5, 1.25, .55, .6, .08, .2), (7.3, 8.8, 1.9, 1.35, .55, .6, .07, .2),
        # rechte Seite, unter der Stirnpartie
        (-1.4, 0, 8.2, 1.4, .7, 1.1, -.03, -.2), (-3.4, .2, 7.4, 1.5, .7, 1.0, -.05, -.2), (-5.4, 1.6, 6.0, 1.5, .7, .85, -.08, -.2), (-6.7, 3.8, 3.4, 1.3, .6, .65, -.1, -.2), (-7.2, 6.3, 2.5, 1.25, .55, .6, -.08, -.2), (-7.3, 8.8, 1.9, 1.35, .55, .6, -.07, -.2),
        # hinter den Ohren und aus dem Nacken hoch
        (6.9, 11.2, -.4, 1.5, .55, .6, .05, .2), (5.8, 13.5, -2.6, 1.3, .55, .55, .04, .15), (3.7, 14.6, -5.0, 1.35, .55, .5, .03, .1), (1.2, 15, -6.2, 1.3, .55, .5, .01, .1), (-1.3, 15, -6.0, 1.3, .55, .5, -.02, -.1), (-3.8, 14.6, -5.0, 1.35, .55, .5, -.03, -.1), (-5.8, 13.5, -2.6, 1.3, .55, .55, -.04, -.15), (-6.9, 11.2, -.4, 1.5, .55, .6, -.05, -.2))]
    T += [zug(*p[:5], hoch=p[5], bieg=p[6], drehung=.35, rillen=3, spitze=.5) for p in ((2.0, .3, 9.0, .6, .4, 1.9, .06), (6.3, 4.4, 5.2, .5, .35, 1.1, .14), (-2.4, .1, 8.2, .6, .4, 1.6, -.05), (2.6, 14.9, -5.4, .5, .35, .9, .05), (-2.7, 14.9, -5.4, .5, .35, .9, -.05))]
    # Stirnpartie: vom Scheitel nach rechts über Stirn und Schläfe geworfen, Spitzen schwingen nach außen
    T += [frei(*p[:3], drehung=p[3]) for p in (
        ([(-.6, -.6, 7.6), (-3.2, -1.9, 9.0), (-5.9, -.9, 6.8), (-7.5, .7, 2.8), (-8.3, 1.4, -1.5), (-9.6, 1.0, -5.6)], 1.25, .6, .2),
        ([(.5, .5, 9.2), (-2.8, -.9, 11.3), (-6.4, .1, 9.2), (-8.8, 1.3, 5.2), (-10.1, 1.6, 1.4), (-12.4, .9, -1.4)], 1.5, .7, .25),
        ([(.5, 2.6, 10.6), (-3.1, 1.5, 12.5), (-7.0, 2.4, 10.3), (-9.5, 3.3, 7.0), (-12.3, 3.0, 4.6)], 1.5, .7, .3),
        ([(.3, 5.0, 11.4), (-3.3, 4.4, 12.7), (-7.0, 5.2, 10.0), (-9.1, 5.6, 5.8), (-10.0, 5.3, 2.2), (-11.6, 4.4, -.6)], 1.5, .65, .2),
        ([(-3.6, .6, 8.0), (-6.4, 1.8, 6.4), (-7.9, 3.2, 2.4), (-8.5, 3.8, -2.0), (-8.9, 3.4, -6.6)], 1.05, .5, .1))]
    T += [frei(*p, drehung=.3, spitze=.2, rillen=2) for p in (
        ([(-3.5, -.6, 11.5), (-6.9, 0, 9.3), (-8.9, .6, 6.2), (-11.0, .2, 3.6)], .55, .35),
        ([(-5.4, 3.5, 11.6), (-8.2, 4.1, 9.1), (-10.3, 4.2, 7.2)], .6, .35),
        ([(-7.6, .6, 5.0), (-8.9, .9, .6), (-10.2, .6, -2.4), (-12.0, -.2, -4.2)], .5, .3),
        ([(-8.0, 4.9, 6.4), (-9.0, 5.4, 1.0), (-9.6, 5.0, -3.0), (-10.8, 4.4, -5.0)], .55, .35))]
    return T


def zopf():
    """Hochgebunden und aufgefächert: fünf große Büschel, kleine dazwischen, ein Haarband aus einer umgelegten Strähne."""
    T = []; q = norm(np.cross(ACHSE, A(1, 0, 0)))                              # q zeigt am Kopf nach vorn oder hinten
    q = q if q[1] < 0 else -q
    def bueschel(x, v, laenge, br, ho, fall=.5, zug=(-.16, .10), **o):
        """x seitlich, v nach vorn: wohin das Büschel kippt; fall: wie weit die Spitze überhängt; zug: gemeinsamer Schwung nach rechts hinten."""
        r = A(x, 0, 0) + v * q; P = [KNOTEN - ACHSE * .8 + r * .35, KNOTEN + ACHSE * 1.1 + r * .6]
        for t in (.3, .65, 1): P.append(KNOTEN + ACHSE * (1.1 + laenge * .80 * t ** .9) + r * (.6 + laenge * .58 * t ** 1.3) + laenge * t ** 2 * A(*zug, 0) - A(0, 0, fall * laenge * .62 * t ** 2.8))
        P = np.array(P); N = np.cross(np.gradient(P, axis=0), np.cross(r, ACHSE)); N *= np.sign((N[1] * r).sum()); T.append(straehne(P, norm(N), br, ho, 5, .1, spitze=.48, wurzel=.45, **o))
    for p in ((-.80, .25, 9.6, 2.5, 1.0, .85), (.95, .10, 8.0, 2.3, 1.0, .55), (-.15, .80, 8.0, 2.4, 1.0, .90), (.50, -.70, 9.2, 2.3, 1.0, .85), (-.45, -.65, 10.2, 2.3, 1.0, .75), (.05, .05, 8.4, 2.0, 1.0, .25)): bueschel(*p, drehung=.3)
    for p, z in (((-.60, .1, 11.2, .9, .5, .60), (-.25, .05)), ((1.05, -.30, 8.8, .9, .5, .95), (.05, .05)), ((.45, .50, 8.6, .95, .55, .45), (.02, -.05)), ((-.95, .55, 8.0, .8, .45, 1.1), (-.1, 0)), ((.15, -.95, 8.6, .9, .5, 1.1), (0, .1))): bueschel(*p, z, drehung=.5)
    a = np.linspace(0, 2 * np.pi, 15)[:-1]; R = np.cos(a)[:, None] * A(1, 0, 0) + np.sin(a)[:, None] * q
    for h, r in ((-.1, 1.55), (.6, 1.5)):
        P = KNOTEN + ACHSE * h + R * r; P = np.r_[P, P[:2]] + ACHSE * np.linspace(-.25, .25, 16)[:, None]; T.append(straehne(P, np.r_[R, R[:2]], .42, .38, 2, .1, n=90, spitze=.97, wurzel=.9))
    return T


def weiss():
    """Erkennungszeichen: eine Hauptsträhne in S-Form, gefaltet wie ein Papierband, und drei schmale Begleiter."""
    return [frei([(.8, .4, 7.0), (-.7, -2.6, 9.6), (-3.2, -3.9, 9.9), (-5.4, -3.6, 6.9), (-6.5, -2.9, 2.9), (-7.1, -2.3, -.8), (-8.5, -2.2, -3.9), (-11.0, -2.6, -6.2)], 1.15, .5, profil=band(.25), spitze=.45, drehung=.25, m=64, n=80),
            frei([(.3, .1, 8.4), (-1.6, -2.0, 10.9), (-4.7, -2.7, 10.4), (-7.3, -1.9, 7.2), (-9.3, -1.2, 4.2)], .62, .32, profil=band(-.2), spitze=.3, drehung=.2, m=64),
            frei([(-3.4, -3.3, 9.6), (-5.9, -3.0, 7.6), (-7.5, -2.1, 3.6), (-8.9, -1.5, .2), (-11.0, -1.5, -2.6)], .48, .26, profil=band(.1), spitze=.25, drehung=.3, m=64),
            frei([(.5, .1, 6.9), (-1.5, -2.9, 8.4), (-3.9, -3.5, 7.0), (-5.2, -3.1, 4.0), (-5.9, -2.8, 1.6)], .36, .22, profil=band(0), spitze=.25, m=64)]


def klammern(teile):
    """Zwei schmale Klammern als liegendes V über der linken Schläfe, auf dem Haar."""
    V, F = zusammen(teile); b = BVHTree.FromPolygons(V.tolist(), F.tolist()); T = []
    for y1, z1, y2, z2 in ((3.3, 3.2, 7.6, 5.4), (3.2, 3.5, 7.9, 2.5)):
        P, N = [], []
        for t in (0, .33, .67, 1): p, n, *_ = b.ray_cast((40., y1 + (y2 - y1) * t, z1 + (z2 - z1) * t), (-1., 0., 0.)); P.append(A(*p)); N.append(A(1, 0, .15))
        P = np.array(P); g = np.stack([np.interp(range(4), (0, 3), P[[0, 3], i]) for i in range(3)], 1); P = g + [max((P - g)[:, 0].max(), 0) + .12, 0, 0]      # gerade, liegt auf
        T.append(straehne(P, N, .16, .14, 0, 0, spitze=.96, wurzel=.95))
    return T


def haare(k):
    s, t = schale(k), straenge(k)
    return dict(schale=s, brauen=brauen(k), strang=zusammen(t), zopf=zusammen(zopf()), weiss=zusammen(weiss()), klammern=zusammen(klammern([s[:2]] + t)))


if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); klein = 'klein' in sys.argv
    if os.path.exists(aus + '/kopf.npz'): d = np.load(aus + '/kopf.npz'); k = Kopf.__new__(Kopf); k.V, k.F, k.auge, k.augr = d['VS'], d['FS'], d['auge'], float(d['augr'])
    else: k = bauen(); np.savez_compressed(aus + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    H = haare(k); np.savez_compressed(aus + '/haar.npz', **{n + '_' + b: x for n, t in H.items() for b, x in zip('VFM', t)})
    netze = [bueste(k.V, k.F)] + [augapfel(k.auge * [s, 1, 1], k.augr * 1.02, (.0, -1, -.06)) for s in (1, -1)] + [(t[0], t[1], GRAU[n]) for n, t in H.items()]
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or [a for a in ANSICHTEN if a != 'draht']
    for a in w:
        g, l, *m = ANSICHTEN[a]; m = m or [dict(mitte=(0, 4, -.5), brenn=100)]; bild(netze, '%s/%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=16, **m[0])
    tafel(['%s/%s.png' % (aus, a) for a in w], aus + '/tafel.jpg', min(4, len(w)))
