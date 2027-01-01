"""Oris Kopf bemalt: Haut, Augen, Haarfarbe, weiße Strähne und Klammern auf der grauen Skulptur aus kopf_ori.py und kopf_ori_haar.py.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_ori_farbe.py ordner [klein] [ansicht ...]
Nimmt ordner/kopf.npz und ordner/haar.npz (werden sonst gebaut); schreibt ordner/farbe.npz (je Teil V, F, C, rau) und ordner/f_<ansicht>.png.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *
from kopf_ori import bauen
import kopf_ori_haar as OH
from kopf_funke_haar import linie, ohr
from kopf_malen import *
import kopf_malen as KM

AUGE = dict(weiss='dcd4c9', rosa='cc9a88', rand='1a0e0b', tief='2c170f', mitte='5c3520', hell='996338', kranz='b17d42', wimper='17100f')       # dunkles, warmes Braun
HAAR = ('1d1b23', '0d0c11', '2b2a36', '56618a')                                                              # Grund, dunkel, hell, Glanz (dunkelblau)
BRAUE = ('1f191f', '100c11', '352c33', '4d4450')
PAPIER = dict(licht='f3ebdb', schatten='b9acb8', falz='fffdf6', kante='978a98', wurzel='8d8389')
GOLD = ('c2964a', '8a6630', 'ffe2a0')


def haut(d, H):
    """Junge, ruhige Haut: wenige große Farbflächen, kaum Linien."""
    V, F = dicht(d['VS'], d['FS']); lip = lippen(d['alt'], d['F'], 3); m = Malen(V, dreiecke(F), 4); S = m.S; x, y, z = S.T; n = len(V)
    fein, grob = wurzelnah(m, .030, 40), wurzelnah(m, .16, 260); r = np.linalg.norm(S - d['auge'], axis=1); N = m.N * np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1]); ar = float(d['augr'])
    g = lambda ort, halb, h=2: glocke(S, ort, halb, h); vorn = stufe(6.5, 2, y)
    nase = np.maximum(g((0, -3.5, -3.8), (1.0, 1.5, 1.1)), g((1.05, -2.7, -4.1), (.65, .9, .7))); ruecken = g((0, -3.2, -1.3), (.45, 1.6, 2.0), 3)
    kopf = stufe(-13, -10.5, z); hoehle = g((3.0, -.8, .55), (2.0, 2.0, 1.0), 3); unterlid = g((3.0, -1.5, -1.25), (1.5, 1.6, .45)); ohrm = stufe(.98, .80, ohr(V)) * stufe(5.9, 6.5, x); hals = stufe(-11, -13.5, z) * stufe(1.5, 4, y + .4 * (-z - 11))
    wange = g((4.3, -.9, -3.3), (1.6, 2.0, 1.2)); kiefer = stufe(-5.5, -9, z) * stufe(-14.5, -11.5, z)
    C = ton('d09a74', n)
    def auf(h, w): nonlocal C; C = mix(C, hexf(h), w)
    auf('dfae80', stufe(1.8, 4.0, z) * vorn * .85); auf('bf9178', stufe(4.6, 6.3, x) * stufe(.5, 2.5, z) * .6)           # Stirn golden, Schläfe kühler
    auf('bc9179', kiefer * .65); auf('c08e74', g((4.9, .4, -5.6), (1.2, 2, 1.7)) * .35)                                  # Kiefer kühl, unter dem Jochbein
    auf('d07c60', wange * .55); auf('e6b78e', g((4.6, -.6, -2.0), (1.4, 1.6, .5), 3) * .6)                                # Wange warm, Jochbein hell
    auf('bb8c79', hoehle * .58); auf('a97869', g((1.35, -1.6, .1), (.5, 1, .6)) * .45); auf('c08c79', unterlid * .35)     # Augenhöhle kühler, nicht dunkel
    auf('cb7d62', nase * .62); auf('bd674f', g((0, -4.0, -4.2), (.7, .9, .5)) * .28); auf('e6b891', ruecken * .55); auf('c08b70', g((1.0, -2.4, -1.8), (.4, 1, 1.3)) * .4)
    auf('cd856a', ohrm * .55); auf('ab5f49', ohrm * stufe(.1, -.8, fein) * .45); auf('bb9177', np.clip(hals, 0, 1) * .7); auf('c89a7b', stufe(-14, -17, z) * .8)
    auf('e0b28c', g((0, -3, -10.3), (1.0, 1.2, .7)) * .35)
    auf('e8bd95', stufe(.25, .8, N[:, 2]) * vorn * kopf * .22); auf('a67a6d', stufe(-.25, -.8, N[:, 2]) * vorn * kopf * .32 * stufe(-9.5, -8, z) * stufe(4.2, 3.2, x))
    # Lippen: zurückhaltend, oben dunkler, unten heller mit Licht in der Mitte
    lr = stufe(.30, .62, lip); mund = -7.20 + .05 * np.minimum(x, 2); ob = stufe(-.05, .08, z - mund)
    auf('ab6758', lr * ob * .78); auf('c07f6e', lr * (1 - ob) * .72); auf('d9a08e', lr * g((.4, -3, -7.65), (1.1, 2, .20)) * .55)
    glattes = np.maximum(stufe(-7.9, -8.6, z), stufe(3.2, 4.0, x) * stufe(-2.6, -3.3, z)) * stufe(10, 8, y) * (1 - ohrm); t = np.clip(-fein, 0, 1) * (.15 + .85 * kopf) * (1 - .9 * glattes); C = C * (1 - t[:, None] * A(.16, .30, .32) * .70); auf('f2cfa8', np.clip(fein, 0, 1) * vorn * (1 - lr) * .22)
    auf('b07c68', np.clip(-grob, 0, 1) * vorn * kopf * .20 * stufe(-7.9, -7.0, z) * stufe(4.2, 3.2, x)); auf('ebc099', np.clip(grob, 0, 1) * vorn * kopf * (1 - nase) * .18)
    lid = (r < ar * 1.02 + .16) & (y < 1); auf('c68b78', lid * stufe(.5, .9, np.abs(N[:, 2])) * .55)                    # Lidkanten rosig, feucht
    hm = OH.maske(V); m.B = C.copy(); m.C = C.copy(); m.kante = fein
    # Strichrichtung nach der Anatomie
    R = m.richtung; R(stufe(1.5, 3, z), A(1, .2, .10)); R(stufe(4.6, 6, x) * stufe(-1, 1, z), A(.1, 1, .3)); R(wange, A(.75, .5, .55)); R(stufe(-3.4, -6, z), A(.35, .35, -.9)); R(np.maximum(nase, ruecken), A(.10, -.35, -1)); R(hals, A(.1, .3, -1)); R(lr, A(.25, 0, 1))
    q = S - d['auge']; R(np.maximum(hoehle, unterlid), np.c_[-q[:, 2], 0 * x, q[:, 0]])
    frei = stufe(8, 3.5, y) * stufe(-15.5, -13, z) * (1 - .9 * stufe(.5, 1, hm)); ruhig = (1 - .95 * np.maximum(hoehle, lr)) * (1 - .8 * nase)
    m.striche(800, 1.7, .55, .45, frei * ruhig, streu=.026, warm=.009); m.striche(1200, .95, .28, .34, frei * ruhig, streu=.026, warm=.009)
    m.striche(800, .40, .12, .38, frei * (hoehle + nase * .8 + .12) * (r > ar + .12), streu=.030, warm=.012, wink=.14); m.striche(140, .22, .05, .28, lr, streu=.055, warm=.01, wink=.1)
    m.striche(900, 1.5, .5, .5, stufe(-10.5, -12, z), streu=.030, warm=.010)
    C = mix(m.C, m.B, np.full(n, .15)); m.C = C
    # Gebrochene Lichter: wenige helle Striche auf den Graten
    m.B = mix(C, hexf('f7d6b0'), np.full(n, .55)); m.striche(42, .55, .08, .42, np.maximum.reduce([ruecken, g((4.6, -.6, -1.95), (1.2, 1.5, .32)), g((2.4, -2, 4.2), (2.0, 2, 1.0)) * .5]), streu=.02, warm=.01, wink=.1)
    # Haaransatz: weich abgedunkelt, kurze Striche in Kämmrichtung
    f = OH.fluss(V, m.N); m.R = f * np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1]); m.C = mix(m.C, hexf('7d5d50'), stufe(.0, .35, hm) * .6); m.C = mix(m.C, hexf('3a2e30'), stufe(.2, .6, hm) * .85)
    m.striche(2600, .30, .016, .28, stufe(.05, .30, hm) * stufe(.95, .6, hm), farbe=lambda j: hexf('2a2226'), streu=.10, warm=.005, wink=.16)
    db = cKDTree(H['brauen_V'][H['brauen_M'] > .45]).query(V, distance_upper_bound=1)[0]; m.R = norm(np.stack([1 + 0 * x, 0 * x, linie(x, [(.8, 1.4), (1.5, .6), (2.8, .2), (6, -.35)])], 1))
    m.C = mix(m.C, hexf('7b5549'), stufe(.15, .0, db) * .45); m.striche(230, .25, .024, .45, stufe(.08, .02, db) * stufe(5.9, 5.3, x), farbe=lambda j: hexf(BRAUE[0]), streu=.08, warm=.005, wink=.2)
    # Linien: Lidfalte, Mundspalte, ein Hauch Falte neben der Nase
    k = Kopf.__new__(Kopf); k.V, k.F = d['VS'], d['FS']; L = lambda P, b, h, de, sp=True: m.linie([tuple(p) for p in k.auf(P)], b, h, de, sp)
    L([(1.85, .12), (2.5, .52), (3.3, .62), (4.1, .42), (4.75, .0)], .060, '8a5748', .55); L([(1.9, -.85), (2.6, -1.0), (3.5, -1.02), (4.3, -.75)], .06, 'b07c68', .30)
    L([(1.5, -4.3), (2.1, -5.1)], .08, 'b0765f', .30)
    L([(-2.4, -7.08), (-1.6, -7.11), (-.8, -7.11), (0, -7.20), (.8, -7.11), (1.6, -7.11), (2.5, -7.07)], .050, '4c2724', .85, False)
    ra = .58 - .08 * stufe(2, 4, z) * vorn - .12 * nase - .12 * lr; ra = np.where(lid, .36, ra)
    return dict(V=V, F=F, C=np.clip(m.C, 0, 1), rau=ra, art='haut')


def papierband(V):
    """Weiße Strähnen: zwei ebene Flächen in zwei Tönen, heller Falz, feine Fasern; an der Wurzel läuft das Weiß ins Dunkle."""
    t = {k: hexf(v) for k, v in PAPIER.items()}; o = []; a = 0
    for i, (n, falz) in enumerate(((80, .25), (48, -.2), (48, .1), (48, 0))):                            # Maße wie in kopf_ori_haar.weiss()
        u = np.r_[np.repeat(np.linspace(0, 1, n), 64), 0, 1]; w = np.linspace(0, 2 * np.pi, 64, endpoint=False); q, s = (np.r_[np.tile(f(w), n), 0, 0] for f in (np.cos, np.sin))
        C = mix(np.broadcast_to(t['licht'], (len(u), 3)), t['schatten'], stufe(falz - .05, falz + .05, q) * (.85 if i == 0 else .65))     # zweite Fläche kühler
        fa = rausch(np.c_[q * 9 + 3 * i, u * 2.2, 0 * u], 1., 11 + i); C = C * (1 + .055 * np.clip(fa * 2, -1, 1))[:, None]              # Papierfasern längs
        C = mix(C, t['falz'], np.exp(-((q - falz) / .06) ** 2) * (s > 0) * .9); C = mix(C, t['kante'], stufe(.90, 1, np.abs(q)) * .55 + (s < -.05) * .45)
        C = mix(C, t['schatten'], stufe(.75, 1, u) * .35); C = mix(C, t['wurzel'], stufe(.10, .0, u) * .8); o.append(C); a += len(u)
    assert a == len(V), 'Strähnen passen nicht zu kopf_ori_haar.weiss()'
    return np.concatenate(o)


def teile(ordner):
    if not os.path.exists(ordner + '/kopf.npz'): k = bauen(); np.savez_compressed(ordner + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    d = dict(np.load(ordner + '/kopf.npz')); r = float(d['augr']) * 1.02
    if not os.path.exists(ordner + '/haar.npz'):
        k = Kopf.__new__(Kopf); k.V, k.F = d['VS'], d['FS']; np.savez_compressed(ordner + '/haar.npz', **{n + '_' + b: x for n, t in OH.haare(k).items() for b, x in zip('VFM', t)})
    H = np.load(ordner + '/haar.npz'); T = {'haut': haut(d, H)}
    for s, n in ((1, 'l'), (-1, 'r')): T.update({k + '_' + n: t for k, t in auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE, blick=(0, -1, -.07), iris=.385, pupille=.15, wimpern=.20, licht=(-.34, .26))[0].items()})
    baum = (cKDTree(T['haut']['V']), T['haut']['C']); voll = lambda V, F, C, rau, art='haar': dict(V=V, F=F, C=C, rau=np.full(len(V), rau), art=art)
    V, F, M = (H['schale_' + a] for a in 'VFM'); N = Malen(V, dreiecke(F)).N; T['schale'] = voll(V, F, fellfarbe(V, F, M, OH.fluss(V, N), HAAR, baum, franse=(.08, .85)), .60)
    V, F, M = (H['brauen_' + a] for a in 'VFM'); inn = np.maximum(stufe(2.1, .9, np.abs(V[:, 0])), stufe(5.2, 6.0, np.abs(V[:, 0]))); T['brauen'] = voll(V, F, fellfarbe(V, F, M, np.c_[np.sign(V[:, 0]), 0 * M, .22 + 0 * M], BRAUE, baum, franse=(.28 + .22 * inn, .72 + .28 * inn)), .6)
    V, F = H['strang_V'], H['strang_F']; T['strang'] = voll(V, F, schopffarbe(V, HAAR, saat=2), .56)
    V, F = H['zopf_V'], H['zopf_F']; je = 48 * 44 + 2; a = 11 * je; T['zopf'] = voll(V, F, np.r_[schopffarbe(V[:a], HAAR, saat=5), schopffarbe(V[a:], HAAR, n=90, saat=6) * .8], .56)      # elf Büschel, zwei Haarbänder
    T['weiss'] = voll(H['weiss_V'], H['weiss_F'], papierband(H['weiss_V']), .66)
    V = H['klammern_V']; T['klammern'] = voll(V, H['klammern_F'], mix(ton(GOLD[0], len(V)), hexf(GOLD[1]), stufe(.0, .7, rausch(V, 2.5, 4)) * .5), .34, 'metall'); return T


KM.GRUND['blau'] = ('3c4a60', 'b9bcc0')                                                                     # entsättigtes Blau und gebrochenes Weiß
KM.LICHT['ori'] = [(40, 30, 95, 42, 1.10, (1, .94, .86)), (-50, 4, 110, 90, .28, (.80, .88, 1)), (152, 32, 90, 26, 1.2, (.86, .92, 1)), (-150, 20, 90, 30, .55, (.62, .76, 1)), (0, 4, 150, 24, .06, (1, .95, .9))]
GANZ = dict(mitte=(0, 4, -.5), brenn=100, grund='blau'); HELL = dict(GANZ, grund='grau')
ANSICHTEN = {a: (g, 'ori', dict(GANZ, **m)) for a, g, m in (('vorn', 0, {}), ('links', 40, {}), ('rechts', -40, {}), ('profil', 90, {}), ('hinten', 180, {}), ('nah', 28, dict(mitte=(.5, -1, -2.6), brenn=250)), ('auge', 12, dict(mitte=(3.0, -2, .1), brenn=560)),
    ('mund', 20, dict(mitte=(.5, -3, -5.8), brenn=420)), ('straehne', -22, dict(mitte=(-5, 0, 3.5), brenn=210)), ('zopf', 30, dict(mitte=(0, 10, 13), brenn=210)), ('ansatz', 15, dict(mitte=(2, -1, 7), brenn=330)), ('klammer', 75, dict(mitte=(7, 5, 2), brenn=300)))}
ANSICHTEN.update(sonne=(28, 'sonne', GANZ), hochbahn=(28, 'hochbahn', GANZ), studio=(0, 'studio', HELL), flach=(0, 'flach', HELL), streif=(25, 'streif', HELL))

if __name__ == '__main__':
    import time; t0 = time.time(); aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); klein = 'klein' in sys.argv
    T = teile(aus); np.savez_compressed(aus + '/farbe.npz', **{n + '_' + b: (x.astype('f4') if x.dtype.kind == 'f' else x) for n, t in T.items() for b, x in t.items() if b != 'art'}); print('bemalt', round(time.time() - t0), 's'); aufbau(T)
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or list(ANSICHTEN)
    for a in w: g, l, m = ANSICHTEN[a]; bild('%s/f_%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=12 if klein else 24, **m)
    tafel(['%s/f_%s.png' % (aus, a) for a in w], aus + '/f_tafel.jpg', min(4, len(w))); print('fertig', round(time.time() - t0), 's')
