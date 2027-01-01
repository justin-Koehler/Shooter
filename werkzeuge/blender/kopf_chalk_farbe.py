"""Chalks Kopf bemalt: Haut mit Sommersprossen, Augen und Haarfarbe auf der grauen Skulptur aus kopf_chalk.py und kopf_chalk_haar.py.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_chalk_farbe.py ordner [klein] [ansicht ...]
Nimmt ordner/kopf.npz und ordner/haar.npz (werden sonst gebaut); schreibt ordner/farbe.npz (je Teil V, F, C, rau) und ordner/f_<ansicht>.png.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from kopf_basis import *
import kopf_chalk_haar as CH
from kopf_chalk_haar import linie, ANSICHTEN as GRAU, bauen
import kopf_malen
from kopf_malen import *

AUGE = dict(weiss='d8cdbf', rosa='c48a78', rand='2a140a', tief='5a2f12', mitte='9a5a1e', hell='d69a3e', kranz='e0b25c', wimper='170e0d')       # Bernstein wie bisher
HAAR = ('2c2026', '150f13', '4b363b', '8a675f')                                                             # fast schwarz, warm
TUERKIS = ('1a978f', '0e5f63', '45c4b4', 'b4f0de')
BRAUE = ('33211c', '1c1110', '523830', '7a5646')
BAND = ('c2376f', '7c1f4c', 'e2628f')
MUND = [(-2.5, -5.50), (-1.8, -5.56), (-.9, -5.65), (0, -5.74), (.9, -5.56), (1.8, -5.38), (2.6, -5.15)]     # Mundspalte von vorn, links höher
kopf_malen.GRUND['petrol'] = ('0c2229', '1f5f62')


def haut(d, H):
    """Farbbereiche nach der Anatomie, Pinselstriche entlang der Formen, dann Sommersprossen, Linien und der Farbstreifen auf der Wange."""
    V, F = dicht(d['VS'], d['FS']); lip = lippen(d['alt'], d['F'], 3); m = Malen(V, dreiecke(F), 4); S = m.S; x, y, z = S.T; X = V[:, 0]; n = len(V); ar = float(d['augr'])
    fein, grob = wurzelnah(m, .030, 40), wurzelnah(m, .16, 260); r = np.linalg.norm(S - d['auge'], axis=1); N = m.N * np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1])
    g = lambda ort, halb, h=2: glocke(S, ort, halb, h); vorn = stufe(6.5, 2, y)
    nase = np.maximum(g((0, -3.5, -2.95), (1.0, 1.5, .95)), .85 * g((1.05, -2.7, -3.15), (.65, .9, .6))); ruecken = g((0, -3.3, -1.0), (.45, 1.5, 1.6), 3)
    kopf = stufe(-10.5, -8.5, z); hoehle = g((2.9, -.6, .7), (2.3, 2.0, 1.45), 3); unterlid = g((2.9, -1.4, -1.75), (1.8, 1.6, .5)); ohr = stufe(.98, .80, CH.ohr(V)) * stufe(5.7, 6.3, x); hals = stufe(-9, -11.5, z) * stufe(1.0, 3.5, y + .4 * (-z - 10))
    wange = g((3.7, -1.0, -3.1), (1.7, 2.0, 1.25)); kiefer = stufe(-5.4, -8.2, z) * stufe(-12, -9.5, z)
    C = ton('b8714f', n)
    def auf(h, w): nonlocal C; C = mix(C, hexf(h), w)
    auf('cb8359', stufe(2.2, 4.4, z) * vorn * .7); auf('a06b55', stufe(4.6, 6.2, x) * stufe(.5, 2.5, z) * .6)           # Stirn golden, Schläfe kühler
    auf('a86a55', kiefer * .5)                                                                                          # Kiefer kühler
    auf('c0553f', wange * .74); auf('cc8b60', g((4.2, -.6, -2.0), (1.5, 1.6, .5), 3) * .5)                               # Wange lebendig, Jochbein hell
    auf('a0604e', hoehle * .5); auf('84493d', g((1.2, -1.6, .3), (.5, 1, .7)) * .45); auf('c07a58', unterlid * .55)     # Augenhöhle kühler, nicht dunkel
    auf('ae553f', nase * .72); auf('cf9066', ruecken * .55); auf('9a5b47', g((1.05, -2.4, -1.5), (.4, 1, 1.0)) * .4)
    auf('b85c45', ohr * .75); auf('8a3f30', ohr * stufe(.1, -.8, fein) * .5); auf('986450', np.clip(hals, 0, 1) * .7); auf('ab7050', stufe(-12, -15, z) * .8)
    auf('c98a62', g((0, -3, -8.2), (1.0, 1.2, .7)) * .35)
    auf('d49a6b', stufe(.25, .8, N[:, 2]) * vorn * kopf * .22); auf('84503f', stufe(-.25, -.8, N[:, 2]) * vorn * kopf * .30)
    # Lippen: voll, wärmer und satter; oben dunkler, unten mit Licht
    lr = stufe(.30, .62, lip); mz = np.interp(X, *np.array(MUND).T); ob = stufe(-.06, .10, z - mz)
    auf('97443f', lr * ob * .85); auf('b0574e', lr * (1 - ob) * .85); auf('cf7d6c', lr * glocke(V, (.3, -3.5, -6.15), (1.1, 2, .22)) * .6)
    # Tiefen warm, Kanten hell, große Wölbungen
    t = np.clip(-fein, 0, 1) * (.15 + .85 * kopf); t = t * (1 - .75 * unterlid); C = C * (1 - t[:, None] * A(.18, .32, .36) * .75); auf('e2ab7c', np.clip(fein, 0, 1) * vorn * (1 - lr) * .20)
    auf('96503f', np.clip(-grob, 0, 1) * vorn * kopf * .20 * (1 - unterlid)); auf('d2976b', np.clip(grob, 0, 1) * vorn * kopf * (1 - nase) * .18)
    lid = (r < ar * 1.02 + .16) & (y < 1); auf('a9624f', lid * stufe(.5, .9, np.abs(N[:, 2])) * .6)
    ansatz, scheitel = CH.ansatz(V), CH.scheitel(V); m.B = C.copy(); m.C = C.copy(); m.kante = fein
    # Strichrichtung nach der Anatomie
    R = m.richtung; R(stufe(1.8, 3.2, z), A(1, .2, .10)); R(stufe(4.4, 5.6, x) * stufe(-1, 1, z), A(.1, 1, .3)); R(wange, A(.75, .5, .55)); R(stufe(-3.4, -6, z), A(.35, .35, -.9)); R(np.maximum(nase, ruecken), A(.10, -.35, -1)); R(hals, A(.1, .3, -1)); R(lr, A(.25, 0, 1))
    q = S - d['auge']; R(np.maximum(hoehle, unterlid), np.c_[-q[:, 2], 0 * x, q[:, 0]])
    frei = stufe(8, 3.5, y) * stufe(-13.5, -11, z) * (1 - .9 * stufe(.5, 1, ansatz)); ruhig = (1 - .95 * np.maximum(hoehle, lr)) * (1 - .8 * nase)
    m.striche(800, 1.4, .46, .46, frei * ruhig, streu=.045, warm=.020); m.striche(1500, .75, .23, .38, frei * ruhig, streu=.045, warm=.022)
    m.striche(800, .38, .12, .38, frei * (hoehle + nase * .8 + .12) * (r > ar + .12), streu=.035, warm=.015, wink=.14); m.striche(160, .22, .05, .30, lr, streu=.07, warm=.01, wink=.1)
    m.striche(900, 1.5, .5, .5, stufe(-9, -10.5, z), streu=.035, warm=.012)
    C = mix(m.C, m.B, np.full(n, .18)); m.C = C
    m.B = mix(C, hexf('e6ae7e'), np.full(n, .55)); m.striche(40, .5, .085, .40, np.maximum.reduce([ruecken, g((4.2, -.6, -2.0), (1.3, 1.5, .35)), g((2.6, -2, 4.4), (2.2, 2, .8)) * .5]), streu=.02, warm=.01, wink=.1)
    # Sommersprossen: dicht über Nase und oberen Wangen, nach außen lockerer; Größe, Form und Ton verschieden
    z_ = np.random.default_rng(11); k = Kopf_(d); wo = [(z_.normal(0, 2.5), z_.normal(0, .62)) for _ in range(185)]; wo = [(a, -2.15 + b - .05 * a * a * .5) for a, b in wo] + [(z_.uniform(-3.6, 3.6), z_.uniform(3, 5.2)) for _ in range(9)] + [(z_.uniform(-3, 3), z_.uniform(-8, -4.4)) for _ in range(12)]
    for a, b in wo:
        h = k.auf([(a, b)])
        if not len(h) or np.linalg.norm(h[0] * [np.sign(a), 1, 1] - d['auge']) < ar + .22: continue
        gr = .040 + .075 * z_.random() ** 2.2 * (-4 < b < 0); i = np.array(m.K.query_ball_point(h[0], .3)); D = V[i] - h[0]; w = z_.uniform(0, np.pi); e = D[:, 0] * np.cos(w) + D[:, 2] * np.sin(w); rr = np.sqrt((D ** 2).sum(1) + .6 * e ** 2) / gr
        m.C[i] = mix(m.C[i], hexf(('6f3626', '7d402b', '5f2d21')[z_.integers(3)]), stufe(1.25, .6, rr) * z_.uniform(.30, .66) * (1 - lr[i]) * (1 - .30 * nase[i]))
    # Rasierte Seite: Stoppelschatten, die Linien bleiben helle Haut; am Haaransatz kurze Striche
    rs = ansatz * stufe(-.9, -.6, scheitel); haarig = ansatz * stufe(.35, -.25, scheitel); m.C = mix(m.C, hexf('6a4334'), stufe(.05, .5, rs) * .35); m.C = mix(m.C, hexf('3c2825'), haarig * .8)
    f = np.where((y < 3)[:, None], A(1, .25, .1), CH.DUTT - A(0, 0, 2) - V); m.R = f * np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1]); m.striche(700, .40, .032, .5, stufe(.05, .3, haarig) * stufe(.95, .5, haarig), farbe=lambda j: hexf(HAAR[0]), streu=.12, warm=.01, wink=.2)
    db = cKDTree(H['brauen_V'][H['brauen_M'] > .45]).query(V, distance_upper_bound=1)[0]; m.R = norm(np.stack([1 + 0 * x, 0 * x, linie(x, [(.7, 2.0), (1.4, .8), (2.6, .22), (6, -.3)])], 1))
    m.C = mix(m.C, hexf('704536'), stufe(.16, .0, db) * .5); m.striche(200, .22, .024, .55, stufe(.08, .02, db), farbe=lambda j: hexf(BRAUE[0]), streu=.1, warm=.01, wink=.22)
    # Linien: Lidfalte, Unterlid, Grübchen, Mundspalte
    L = lambda P, b, h, k_, s=1: m.linie([tuple(p) for p in k.auf([(s * a, c) for a, c in P])], b, h, k_, False)
    for s in (1, -1):
        L([(1.45, .95), (2.2, 1.36), (3.2, 1.42), (4.2, 1.02), (4.8, .5)], .075, '7c4236', .40, s); L([(1.9, -1.62), (2.8, -1.85), (3.7, -1.72)], .06, 'a5614b', .18, s)
    L([(a, b) for a, b in MUND], .062, '43191b', .88); L([(2.62, -5.30), (2.78, -5.05), (2.78, -4.78)], .06, '8a4537', .5); L([(-2.6, -5.62), (-2.72, -5.42), (-2.70, -5.2)], .05, '8a4537', .35)
    # Türkise Farbe: zwei trockene Fingerstriche auf der linken Wange
    for a, e, b in (((2.55, -3.25), (4.6, -2.45), .20), ((3.0, -3.75), (4.6, -3.15), .15)):
        P = k.auf(np.linspace(a, e, 60)); dd, i = cKDTree(P).query(V); u = i / 59; quer = ((V - P[i]) * norm(A(-(e[1] - a[1]), 0, e[0] - a[0]))).sum(1) / b; bo = rausch(np.c_[quer * 2.6, u * 1.2, 0 * u + a[0]], 1., 7)
        w = stufe(1.06, .84, dd / b + .22 * bo) * stufe(-.55, -.25, bo + .9 * (1 - u) - .25) * .9; m.C = mix(m.C, mix(ton('1f9f97', n), hexf('5fd0c0'), stufe(.0, .5, bo) * .6), w)
    C = m.C; ra = .58 - .07 * stufe(2, 4, z) * vorn - .12 * nase - .16 * lr; ra = np.where(lid, .36, ra)
    return dict(V=V, F=F, C=np.clip(C, 0, 1), rau=ra, art='haut')


def Kopf_(d): k = Kopf.__new__(Kopf); k.V, k.F = d['VS'], d['FS']; return k


def straehnenfarbe(V, saat, je=90 * 44 + 2): return schopffarbe(V[:len(V) // je * je], HAAR, n=90, saat=saat)


def verlauf(V):
    """Hauptsträhne: dunkler Ansatz, der in Türkis übergeht, Spitzen heller."""
    C = schopffarbe(V, TUERKIS, n=90, saat=5); D = schopffarbe(V, HAAR, n=90, saat=5); je = 90 * 44 + 2; u = np.tile(np.r_[np.repeat(np.linspace(0, 1, 90), 44), 0, 1], len(V) // je); q = np.tile(np.r_[np.tile(np.sin(np.linspace(0, 2 * np.pi, 44, endpoint=False) * 5), 90), 0, 0], len(V) // je)
    return mix(mix(D, C, stufe(.10, .30, u + .035 * q)), hexf('7fe0cc'), stufe(.72, 1, u) * .35)


def teile(ordner):
    if not os.path.exists(ordner + '/kopf.npz'): k = bauen(); np.savez_compressed(ordner + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    d = dict(np.load(ordner + '/kopf.npz')); r = float(d['augr']) * 1.02
    if not os.path.exists(ordner + '/haar.npz'): np.savez_compressed(ordner + '/haar.npz', **{n + '_' + b: x for n, t in CH.haare(Kopf_(d)).items() for b, x in zip('VFM', t)})
    H = np.load(ordner + '/haar.npz'); T = {'haut': haut(d, H)}
    for s, n in ((1, 'l'), (-1, 'r')): T.update({k + '_' + n: t for k, t in auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE, blick=(0, -1, -.03), iris=.53, pupille=.215, wimpern=.42)[0].items()})
    baum = (cKDTree(T['haut']['V']), T['haut']['C']); haar = lambda n, C, rau=.52: T.update({n: dict(V=H[n + '_V'], F=H[n + '_F'], C=C, rau=np.full(len(C), rau), art='haar')})
    def schale(n, fluss, toene, rau, **o): V, F, M = (H[n + '_' + a] for a in 'VFM'); haar(n, fellfarbe(V, F, M, fluss(V), toene, baum, **o), rau)
    schale('kappe', lambda V: np.where((V[:, 1] < 3)[:, None], A(1, .25, .1), CH.DUTT - A(0, 0, 2) - V), HAAR, .55)
    schale('rasur', lambda V: np.tile(A(0, .8, -.75), (len(V), 1)), ('4a332e', '33211f', '6a4a3e', '85604e'), .66, franse=(.25, .7))
    P = np.concatenate([Kopf_(d).anlegen(CubicSpline(np.linspace(0, 1, len(l)), np.array(l, float))(np.linspace(0, 1, 260))) for l in CH.LINIEN]); V = T['rasur']['V']; dd, i = cKDTree(P).query(V); i = i % 260      # Linien mit ruhiger Kante
    T['rasur']['C'] = mix(T['rasur']['C'], T['haut']['C'][baum[0].query(V)[1]] * 1.06, stufe(.25, .17, dd / np.minimum(1, .45 + 3 * np.minimum(i, 259 - i) / 259)))
    schale('brauen', lambda V: np.c_[np.sign(V[:, 0]), 0 * V[:, 0], .2 + 0 * V[:, 0]], BRAUE, .6, franse=(.28, .72))
    haar('masse', straehnenfarbe(H['masse_V'], 1)); haar('locken', straehnenfarbe(H['locken_V'], 2)); haar('farbe', verlauf(H['farbe_V']), .42)
    V = H['dutt_V']; haar('dutt', np.r_[ton(HAAR[1], 48 * 48), straehnenfarbe(V[48 * 48:], 3)])
    V = H['band_V'] - CH.DUTT; w = np.arctan2(V[:, 1], V[:, 0]); s = np.sin(w * 17); haar('band', mix(mix(ton(BAND[0], len(V)), hexf(BAND[1]), stufe(.1, -.9, s) * .8), hexf(BAND[2]), stufe(.3, 1, s) * .6), .7)
    return T


GANZ = dict(mitte=(0, 4, .2), brenn=106)
ANSICHTEN = {a: (g, 'portraet', *(m or [GANZ])) for a, (g, l, *m) in GRAU.items() if a in ('vorn', 'links', 'rechts', 'profil', 'profil_rechts', 'hinten', 'nah', 'auge', 'mund', 'unten', 'rasur')}
ANSICHTEN.update(gesicht=(0, 'portraet', dict(mitte=(0, 0, -2.2), brenn=215)), sonne=(28, 'sonne', GANZ), hochbahn=(-28, 'hochbahn', GANZ), studio=(0, 'studio', dict(GANZ, grund='grau')), flach=(0, 'flach', dict(GANZ, grund='grau')), streif=(25, 'streif', dict(GANZ, grund='grau')))

if __name__ == '__main__':
    import time; t0 = time.time(); aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); klein = 'klein' in sys.argv
    T = teile(aus); np.savez_compressed(aus + '/farbe.npz', **{n + '_' + b: (x.astype('f4') if x.dtype.kind == 'f' else x) for n, t in T.items() for b, x in t.items() if b != 'art'}); print('bemalt', round(time.time() - t0), 's'); aufbau(T)
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or list(ANSICHTEN)
    for a in w: g, l, m = ANSICHTEN[a]; bild('%s/f_%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=12 if klein else 24, **dict(dict(grund='petrol'), **m))
    tafel(['%s/f_%s.png' % (aus, a) for a in w], aus + '/f_tafel.jpg', min(4, len(w))); print('fertig', round(time.time() - t0), 's')
