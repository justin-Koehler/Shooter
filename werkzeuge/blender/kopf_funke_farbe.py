"""Funkes Kopf bemalt: Haut, Augen und Haarfarbe auf der grauen Skulptur aus kopf_funke.py und kopf_funke_haar.py.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_funke_farbe.py ordner [klein] [ansicht ...]
Nimmt ordner/kopf.npz und ordner/haar.npz (werden sonst gebaut); schreibt ordner/farbe.npz (je Teil V, F, C, rau) und ordner/f_<ansicht>.png.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *
from kopf_funke import ANSICHTEN as GRAU, bauen
import kopf_funke_haar as FH
from kopf_funke_haar import linie
from kopf_malen import *

AUGE = dict(weiss='dcd4c9', rosa='cf9c8c', rand='14282d', tief='1f444b', mitte='3a6c70', hell='7ba39a', kranz='a08a58', wimper='21150f')       # Türkis, entsättigt
HAAR = ('3d271b', '1d120d', '61402a', 'a3703f')                                                              # Grund, dunkel, hell, Glanz
BART = ('4a2e1f', '24160f', '70482d', 'a87243')


def haut(d, H):
    """Lokale Farben nach Gesichtsbereichen, dann Pinselstriche entlang der Anatomie, zuletzt wenige Linien."""
    V, F = dicht(d['VS'], d['FS']); lip = lippen(d['alt'], d['F'], 3); m = Malen(V, dreiecke(F), 4); S = m.S; x, y, z = S.T; n = len(V)
    fein, grob = wurzelnah(m, .030, 40), wurzelnah(m, .16, 260); r = np.linalg.norm(S - d['auge'], axis=1); N = m.N * np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1])
    g = lambda ort, halb, h=2: glocke(S, ort, halb, h); vorn = stufe(6.5, 2, y)
    nase = np.maximum(g((0, -3.6, -3.3), (1.15, 1.6, 1.15)), g((1.3, -2.8, -3.9), (.75, 1.0, .75))); ruecken = g((0, -3.4, -1.2), (.55, 1.6, 1.9), 3)
    kopf = stufe(-12, -9.5, z); hoehle = g((3.0, -.6, .55), (2.1, 2.0, 1.15), 3); unterlid = g((3.1, -1.4, -1.45), (1.6, 1.6, .55)); ohr = stufe(.98, .80, FH.ohr(V)) * stufe(6.6, 7.1, x); hals = stufe(-10.5, -13, z) * stufe(1.5, 4, y + .4 * (-z - 11))
    wange = g((4.5, -1.0, -3.1), (1.7, 2.0, 1.25)); kiefer = stufe(-5.0, -8.5, z) * stufe(-14, -11, z)
    C = ton('cb9470', n)
    def auf(h, w): nonlocal C; C = mix(C, hexf(h), w)
    auf('d9a676', stufe(1.8, 4.0, z) * vorn * .85); auf('bd9278', stufe(4.8, 6.6, x) * stufe(.5, 2.5, z) * .7)          # Stirn golden, Schläfe kühler
    auf('b6907b', kiefer * .75); auf('c78a6c', g((5.3, .2, -5.2), (1.5, 2, 1.3)) * .35)                                 # Kiefer kühl
    auf('cb7153', wange * .72); auf('dfae87', g((5.0, -.6, -1.75), (1.5, 1.6, .55), 3) * .55)                            # Wange warm, Jochbein hell
    auf('b98a78', hoehle * .62); auf('a87466', g((1.35, -1.6, .15), (.55, 1, .7)) * .5); auf('bb8475', unterlid * .45)   # Augenhöhle kühler, nicht dunkel
    auf('c67359', nase * .78); auf('b85c45', g((0, -4.3, -3.8), (.8, .9, .6)) * .40); auf('dfad88', ruecken * .55); auf('bd8068', g((1.25, -2.4, -1.6), (.45, 1, 1.2)) * .45)
    auf('cc7a62', ohr * .75); auf('a9543f', ohr * stufe(.1, -.8, fein) * .5); auf('b88e74', np.clip(hals, 0, 1) * .7); auf('c39578', stufe(-14, -17, z) * .8)
    auf('dcae8a', g((0, -3, -9.6), (1.0, 1.2, .7)) * .3)
    # Flächen: nach oben zeigende etwas heller und warm, nach unten zeigende kühler
    auf('e2b58e', stufe(.25, .8, N[:, 2]) * vorn * kopf * .22); auf('a47667', stufe(-.25, -.8, N[:, 2]) * vorn * kopf * .32)
    # Lippen: oben dunkler, unten heller mit Licht in der Mitte
    lr = stufe(.30, .62, lip); mund = -6.93 + .012 * np.abs(x) ** 2; ob = stufe(-.06, .10, z - mund)
    auf('ad6358', lr * ob * .80); auf('c0766a', lr * (1 - ob) * .80); auf('d6948a', lr * g((.5, -3.5, -7.25), (1.3, 2, .22)) * .55)
    # Tiefen warm, Kanten hell, dazu die großen Wölbungen
    t = np.clip(-fein, 0, 1) * (.15 + .85 * kopf); C = C * (1 - t[:, None] * A(.16, .30, .34) * .75); auf('efc8a2', np.clip(fein, 0, 1) * vorn * (1 - lr) * .22)
    auf('a3695a', np.clip(-grob, 0, 1) * vorn * kopf * .28); auf('e4b892', np.clip(grob, 0, 1) * vorn * kopf * (1 - nase) * .18)
    lid = (r < float(d['augr']) * 1.02 + .16) & (y < 1); auf('c58878', lid * stufe(.5, .9, np.abs(N[:, 2])) * .6)        # Lidkanten rosig, feucht
    hm, bm = FH.haar_maske(V), FH.bart_maske(V); m.B = C.copy(); m.C = C.copy(); m.kante = fein
    # Strichrichtung nach der Anatomie
    R = m.richtung; R(stufe(1.5, 3, z), A(1, .2, .10)); R(stufe(4.6, 6, x) * stufe(-1, 1, z), A(.1, 1, .3)); R(wange, A(.75, .5, .55)); R(stufe(-3.4, -6, z), A(.35, .35, -.9)); R(np.maximum(nase, ruecken), A(.10, -.35, -1)); R(hals, A(.1, .3, -1)); R(lr, A(.25, 0, 1))
    q = S - d['auge']; R(np.maximum(hoehle, unterlid), np.c_[-q[:, 2], 0 * x, q[:, 0]])
    frei = stufe(8, 3.5, y) * stufe(-15.5, -13, z) * (1 - .9 * stufe(.5, 1, hm)) * (1 - .8 * bm); ruhig = (1 - .95 * np.maximum(hoehle, lr)) * (1 - .8 * nase)
    m.striche(900, 1.5, .48, .50, frei * ruhig, streu=.058, warm=.022); m.striche(1700, .80, .24, .42, frei * ruhig, streu=.055, warm=.024)
    m.striche(900, .40, .12, .40, frei * (hoehle + nase * .8 + .12) * (r > float(d['augr']) + .12), streu=.040, warm=.016, wink=.14); m.striche(160, .22, .05, .30, lr, streu=.07, warm=.01, wink=.1)
    m.striche(900, 1.5, .5, .5, stufe(-10.5, -12, z), streu=.035, warm=.012)
    C = mix(m.C, m.B, np.full(n, .12)); m.C = C
    # Gebrochene Lichter: wenige helle Striche auf den Graten
    m.B = mix(C, hexf('f3cda6'), np.full(n, .55)); m.striche(46, .55, .09, .42, np.maximum.reduce([ruecken, g((5.0, -.6, -1.7), (1.3, 1.5, .35)), g((2.6, -2, 4.2), (2.2, 2, 1.0)) * .5]), streu=.02, warm=.01, wink=.1)
    # Bartschatten und Haaransatz: kurze Striche in Wuchsrichtung, keine Punkte
    f = FH.fluss_kurz(V, m.N); m.R = f * np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1]); dunkel = ton(BART[0], n); saum = stufe(.0, .12, bm) * stufe(.95, .3, bm) + .5 * stufe(.3, .8, bm); m.C = mix(m.C, hexf('8a6350'), stufe(0, .5, bm) * .55)
    saum = saum * (1 - g((0, -3, -8.3), (2.9, 3, .75), 6)) * (1 - g((0, -3.5, -5.0), (.55, 2, .8), 4)); m.striche(1500, .30, .030, .50, saum * (y < 6), farbe=lambda j: dunkel[j], streu=.12, warm=.01, wink=.22)
    m.C = mix(m.C, hexf('6b4938'), stufe(.02, .5, hm) * .8); m.striche(1100, .42, .035, .55, stufe(.22, .42, hm) * stufe(.95, .6, hm), farbe=lambda j: hexf(HAAR[0]), streu=.12, warm=.01, wink=.2)
    db = cKDTree(H['brauen_V'][H['brauen_M'] > .45]).query(V, distance_upper_bound=1)[0]; m.R = norm(np.stack([1 + 0 * x, 0 * x, linie(x, [(.6, 2.2), (1.3, .9), (2.5, .25), (6, -.35)])], 1))
    m.C = mix(m.C, hexf('7d5240'), stufe(.16, .0, db) * .5); m.striche(260, .26, .026, .60, stufe(.08, .02, db) * (1 - .9 * g((4.15, -2, 2.1), (.22, 3, 1)) * (V[:, 0] < 0)), farbe=lambda j: hexf('3a251a'), streu=.1, warm=.01, wink=.25)
    # Linien: Lidfalte, Lachfalten, Nase-Mund-Falte, Mundspalte, Narbe in der Braue
    auf3 = lambda P, s=1: [tuple(p) for p in Kopf_auf(d, [(s * a, b) for a, b in P])]; L = lambda P, b, h, k, sp=True, s=1: m.linie(auf3(P, s), b, h, k, sp)
    L([(1.75, .28), (2.6, .78), (3.6, .80), (4.5, .38), (4.95, -.05)], .075, '8e5547', .55); L([(1.6, -1.05), (2.5, -1.42), (3.6, -1.45), (4.5, -1.1)], .07, 'a7705f', .38)
    L([(5.15, .10), (5.55, .33), (5.95, .5)], .05, '9c6552', .50); L([(5.2, -.35), (5.65, -.42), (6.1, -.50)], .05, '9c6552', .50); L([(1.75, -3.7), (2.6, -4.8), (3.3, -5.9)], .09, 'a86a55', .42)
    L([(-2.72, -6.85), (-1.4, -6.90), (0, -6.97), (1.4, -6.90), (2.78, -6.76)], .060, '4a2420', .85, False)
    L([(3.75, 2.75), (4.15, 2.05), (4.45, 1.35)], .085, 'e3b09c', .75, False, -1)
    auf = None; C = m.C; ra = .58 - .09 * stufe(2, 4, z) * vorn - .13 * nase - .14 * lr + .06 * bm; ra = np.where(lid, .36, ra)
    return dict(V=V, F=F, C=np.clip(C, 0, 1), rau=ra, art='haut')


def Kopf_auf(d, P): k = Kopf.__new__(Kopf); k.V, k.F = d['VS'], d['FS']; return k.auf(P)


def teile(ordner):
    if not os.path.exists(ordner + '/kopf.npz'): k = bauen(); np.savez_compressed(ordner + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    d = dict(np.load(ordner + '/kopf.npz')); r = float(d['augr']) * 1.02
    if not os.path.exists(ordner + '/haar.npz'):
        k = Kopf.__new__(Kopf); k.V, k.F = d['VS'], d['FS']; np.savez_compressed(ordner + '/haar.npz', **{n + '_' + b: x for n, t in FH.haare(k).items() for b, x in zip('VFM', t)})
    H = np.load(ordner + '/haar.npz'); T = {'haut': haut(d, H)}
    for s, n in ((1, 'l'), (-1, 'r')): T.update({k + '_' + n: t for k, t in auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE)[0].items()})
    baum = (cKDTree(T['haut']['V']), T['haut']['C']); V, F, M = (H['kurz_' + a] for a in 'VFM'); N = Malen(V, dreiecke(F)).N; x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; b = stufe(1.5, -3.5, z) * (y < 9)
    R = FH.fluss_kurz(V, N); hell = np.maximum.reduce([glocke(np.c_[x, y, z], (1.5, -1.5, -10.5), (1.0, 2.5, 1.9)), glocke(np.c_[x, y, z], (3.6, -1.5, -7.2), (.6, 2, 1.2)), .5 * glocke(np.c_[x, y, z], (5.8, 1.5, -7.5), (1.5, 2, 2.0))]) * b
    K, B = fellfarbe(V, F, M, R, HAAR, baum), fellfarbe(V, F, M, R, BART, baum, (hell, 'b07a48')); K = mix(K, hexf(HAAR[1]), stufe(5.6, 6.3, z) * stufe(3, 0, y) * stufe(5.6, 4.6, x) * .75); T['kurz'] = dict(V=V, F=F, C=mix(K, B, b), rau=np.full(len(V), .58), art='haar')
    V, F, M = (H['brauen_' + a] for a in 'VFM'); T['brauen'] = dict(V=V, F=F, C=fellfarbe(V, F, M, np.c_[np.sign(V[:, 0]), 0 * M, .25 + 0 * M], ('3a251a', '22150f', '553622', '7d5233'), baum, franse=(.28, .72)), rau=np.full(len(V), .6), art='haar')
    V, F = H['schopf_V'], H['schopf_F']; T['schopf'] = dict(V=V, F=F, C=schopffarbe(V, HAAR), rau=np.full(len(V), .46), art='haar'); return T


ANSICHTEN = {a: (g, 'portraet', *(m or [{}])) for a, (g, l, *m) in GRAU.items() if a in ('vorn', 'links', 'rechts', 'profil', 'hinten', 'nah', 'auge', 'mund', 'unten')}
ANSICHTEN.update(sonne=(28, 'sonne', {}), hochbahn=(-28, 'hochbahn', {}), studio=(0, 'studio', dict(grund='grau')), flach=(0, 'flach', dict(grund='grau')), streif=(25, 'streif', dict(grund='grau')))

if __name__ == '__main__':
    import time; t0 = time.time(); aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); klein = 'klein' in sys.argv
    T = teile(aus); np.savez_compressed(aus + '/farbe.npz', **{n + '_' + b: (x.astype('f4') if x.dtype.kind == 'f' else x) for n, t in T.items() for b, x in t.items() if b != 'art'}); print('bemalt', round(time.time() - t0), 's'); aufbau(T)
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or list(ANSICHTEN)
    for a in w: g, l, m = ANSICHTEN[a]; bild('%s/f_%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=12 if klein else 24, **m)
    tafel(['%s/f_%s.png' % (aus, a) for a in w], aus + '/f_tafel.jpg', min(4, len(w))); print('fertig', round(time.time() - t0), 's')
