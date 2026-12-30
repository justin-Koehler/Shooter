"""Origami, die Faltkünstlerin: Tuscheanzug, edle Papierlagen in Kranichfarben (weiß, schwarze Spitzen, rote Krone).

Aufruf: python3 held_origami.py [fein] [ganz|gesicht|hinten ...] [+glatt]   -> Bilder nach $SCHMIER (Vorgabe /tmp)
Körper, Haltung und zugeschnittene Platten kommen aus held_koerper.py; g-Funktionen beschreiben Schnitte in der Ruhelage.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import leeren
from held_koerper import Koerper, platte, netz, schnitt, normalen, drehmatrix, norm, A
from held_kram import stoff, klinge, straehne, auge, falte, stern, kranich, V, sanft
from held_studio import studio, foto

MA = 'macrodetails/'


def stoffe():
    return dict(papier=stoff('papier', 'f3ede2', .55, faser=1, sss=.06), papier2=stoff('papier2', 'e2d8c8', .6, faser=1), rot=stoff('rot', 'c8141e', .42, faser=.6, lack=.15), dunkelrot=stoff('dunkelrot', '7d0a14', .5, faser=.6),
                tusche=stoff('tusche', '1c1d2b', .48, faser=.3), anzug=stoff('anzug', '20212f', .42, faser=.25), naht=stoff('naht', '3a3c55', .35),
                haut=stoff('haut', 'ffeadf', .42, sss=.15, lack=.08), haar=stoff('haar', '14141f', .30, lack=.5), haarrot=stoff('haarrot', 'c8141e', .32, lack=.4), gold=stoff('gold', 'e8b24a', .25, metall=1),
                weiss=stoff('augweiss', 'f7f3f0', .15, lack=1), iris=stoff('iris', 'd8202a', .15, lack=1, leucht=.35), irisrand=stoff('irisrand', '4a0a12', .15, lack=1), pupille=stoff('pupille', '08060a', .1, lack=1), licht=stoff('augenlicht', 'ffffff', .3, leucht=1.2),
                lippe=stoff('lippe', 'b8202c', .28, lack=.4))


def koerper():
    b = MA + 'universal-female-young-'
    z = {b + 'averagemuscle-minweight': .55, b + 'maxmuscle-averageweight': .45, MA + 'asian-female-young': .75, MA + 'caucasian-female-young': .25, 'head/head-oval': .35, 'head/head-triangular': .0,
         'nose/nose-scale-horiz-decr': .5, 'nose/nose-scale-vert-decr': .25, 'nose/nose-point-up': .3, 'chin/chin-width-decr': .45, 'chin/chin-height-decr': .3, 'mouth/mouth-scale-horiz-decr': .45, 'mouth/mouth-upperlip-volume-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .45,
         'neck/neck-scale-horiz-decr': .3, 'breast/nipple-size-decr': 1, 'breast/nipple-point-decr': 1, 'mouthSmileLeft': 1.0, 'mouthSmileRight': .45, 'chin/chin-triangle': .3, 'eyeSquintLeft': .2, 'browDownLeft': .25, 'browOuterUpRight': .5}
    for s in 'lr': z.update({'eyes/%s-eye-scale-incr' % s: 1.0, 'eyes/%s-eye-height2-incr' % s: .5, 'eyes/%s-eye-corner2-up' % s: .8, 'cheek/%s-cheek-bones-incr' % s: .35, 'cheek/%s-cheek-volume-decr' % s: .25})

    def streck(P):                                             # längere Beine, etwas größerer Kopf
        P = P.copy(); h = 10.0 - 1.05; return P
    k = Koerper(z, 1.74, beine=1.10, kopf=1.12, augen=1.30)
    k.eigen_auge = None
    # Haltung: Sprung auf die rechte Zehenspitze, Oberkörper verdreht, Wurfarm gespannt
    k.dreh('Root', 8, 5, 16); k.versatz = A(0, 0, .085)
    k.dreh('spine_01', -4, -7, -6); k.dreh('spine_02', -5, -6, -9); k.dreh('spine_03', -6, -5, -11); k.dreh('neck_01', 6, 5, 4); k.dreh('head', 5, 9, -4)
    k.dreh('clavicle_r', 0, 8, -8); k.dreh('clavicle_l', 0, 6, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.035, .10, .185), (-.35, -1, 0)); k.fuss('r', 58, -8, 34)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.205, .200, .620), (.42, -1, .25)); k.fuss('l', 72, 14, 0)
    k.greif('upperarm_r', 'lowerarm_r', 'hand_r', A(-.500, .020, 1.560), (-.6, .5, -1)); k.hand('r', (.10, -.28, 1), (-.75, .65, .1), [(8, 25, 15), (14, 32, 18), (58, 70, 40), (66, 75, 40)], (0, 18, 25), 4)
    k.greif('upperarm_l', 'lowerarm_l', 'hand_l', A(.520, -.420, 1.250), (.5, .5, -1)); k.hand('l', (.45, -1, .10), (.15, .10, 1), [(-6, 10, 6), (6, 16, 10), (14, 24, 14), (4, 18, 10)], (0, 6, 4), 9)
    return k


# ------------------------------------------------------------------------------------------------ Kopf

def kopf(k, N, F):
    P, Q, T = N; e = k.punkt('joint-l-eye'); ex, ey, ez = e; ob = Q[:, 2].max(); kn = 'head'; T_ = []
    aug = lambda Q: (np.abs(Q[:, 0]) - ex, Q[:, 2] - ez)
    gesicht = lambda Q: np.minimum(-(Q[:, 1] - ey - .045), 1)
    for s in 'lr': T_ += auge(k, s, F, ziel=(-.35, -1, .02))
    # Wimpern (Hilfsnetz) als kräftige Lidstriche
    for g in sorted(k.F):
        if 'eyelashes' in g:
            p, q, t = k.fein(g, 1); T_.append(netz('wimper', p, t, F['tusche']))
    hd = lambda name, g, m, ab=.0010, d=.0006, gl=0: T_.append(platte(name, (P, Q, T), g, F[m], ab, d, gl, 0))

    def strich(pts, br, seite=0):                              # weicher Strich als Schnittfunktion auf dem Gesicht (x gespiegelt)
        p = np.array(pts)

        def g(Q):
            u = np.stack([Q[:, 0] if seite else np.abs(Q[:, 0]), Q[:, 2] - ez], 1); m = np.full(len(Q), -1.0)
            for i in range(len(p) - 1):
                a, b = p[i], p[i + 1]; d = b - a; t = np.clip(((u - a) @ d) / d.dot(d), 0, 1); m = np.maximum(m, br[i] + (br[i + 1] - br[i]) * t - np.linalg.norm(u - a - t[:, None] * d, axis=1))
            return np.minimum(m, gesicht(Q))
        return g
    r = ex / .032
    hd('braue', strich([(ex - .019 * r, .0225 * r), (ex - .003 * r, .0290 * r), (ex + .013 * r, .0320 * r), (ex + .027 * r, .0270 * r)], [.0034, .0038, .0030, .0006]), 'tusche', .0012, .0012, 2)
    hd('schminke', strich([(ex + .0195 * r, .0025), (ex + .029 * r, .0090), (ex + .040 * r, .0190)], [.0022, .0030, .0003]), 'rot')
    hd('schminke2', strich([(ex + .010 * r, -.0165), (ex + .023 * r, -.0115), (ex + .034 * r, -.0020)], [.0004, .0013, .0003]), 'rot')
    hd('stirn', lambda Q: np.minimum(.0062 - np.abs(Q[:, 0]) * 1.35 - np.abs(Q[:, 2] - ez - .043) * .52, gesicht(Q)), 'rot')
    lf = k.maske_fein('mpfb_lips.jpg'); print('lippen', lf.min(), lf.max()); T_.append(platte('lippe', N, lambda Q: np.minimum(lf - .5, gesicht(Q) * 9), F['lippe'], .0004, 0, 0, 0))
    # Haaransatz und Kappe
    def ansatz(Q):
        x, y, z = Q[:, 0], Q[:, 1] - ey, Q[:, 2] - ez
        return np.minimum(z - (.074 - .50 * np.clip(y - .02, 0, .3) - 1.5 * np.maximum(np.abs(x) - .035, 0)), 1) * .6 + np.minimum(0, .0) + np.where(z < -.055, -.05, 0)
    T_.append(platte('kappe', N, ansatz, F['haar'], .0075, .003, 10, 0))
    # Strähnen im Kopfrahmen: x außen, y vorn (−), z über den Augen
    c = A(0, ey, ez); hk = lambda x, y, z: V(*k.mit(kn, c + A(x, y, z) * r)); top = (ob - ez) / r
    S = lambda pts, br, d=.30, m='haar', n=None: T_.append(straehne([hk(*p) for p in pts], br, F[m], hk(0, .085, .02) if n is None else n, d))
    # Pony: seitlich gescheitelt, große weiche Schwünge
    for i, (x0, pts, b) in enumerate([(0, [(.022, -.020, .112), (-.010, -.050, .098), (-.044, -.045, .058), (-.068, -.022, .008), (-.074, -.020, -.045)], .020), (0, [(.026, -.014, .116), (-.022, -.040, .104), (-.060, -.024, .062), (-.080, .004, .004), (-.084, .004, -.070)], .021),
                                      (0, [(.022, -.026, .108), (.004, -.055, .090), (-.022, -.060, .056), (-.044, -.050, .026)], .015), (0, [(.024, -.022, .110), (.040, -.046, .092), (.062, -.032, .052), (.074, -.010, .008), (.072, -.012, -.030)], .017),
                                      (0, [(.028, -.012, .116), (.052, -.028, .100), (.076, -.004, .056), (.086, .016, .000), (.090, .006, -.085)], .019), (0, [(.020, -.024, .110), (.018, -.054, .092), (.030, -.058, .064), (.045, -.049, .044)], .010)]):
        S(pts, [b * .45, b, b * 1.05, b * .8, .001][:len(pts)] if len(pts) == 5 else [b * .45, b, b * .8, .001], .34, 'haar')
    S([(-.066, .006, .080), (-.084, .012, .030), (-.088, .010, -.040), (-.080, .000, -.125), (-.092, -.012, -.190)], [.008, .012, .012, .009, .0005], .30, 'haarrot')
    S([(.070, .010, .078), (.088, .020, .020), (.090, .022, -.050), (.100, .012, -.120)], [.008, .013, .011, .0005], .3)
    # nach hinten gekämmte Bahnen zum Zopf
    kn_ = (0, .105, .098)
    for w in np.radians(np.arange(-160, 161, 20)):
        x, z = math.sin(w), math.cos(w); st = (x * .070, .010 + .02 * (1 - abs(x)), .040 + z * .072) if z > -.3 else (x * .055, .085, -.030 + z * .02)
        mi = (st[0] * .86, (st[1] + kn_[1]) / 2 + (.022 if z < 0 else .006), (st[2] + kn_[2]) / 2 + max(0, z) * .020)
        S([st, mi, (x * .014, kn_[1], kn_[2] + z * .014)], [.013, .017, .009], .38)
    K = hk(*kn_); 
    T_.append(falte('haarband', K + V(0, -.004, -.002) * 1, (hk(0, .2, .16) - hk(0, .1, .1)).normalized(), .021, .030, F['rot'], F['gold']))
    # Zopf: großer Schwung im Wind, vorn geteilt, rote Unterbahn
    for dx, dz, b, m in ((0, 0, .036, 'haar'), (.012, .026, .030, 'haar'), (-.010, -.024, .028, 'haar'), (.004, .044, .016, 'haar'), (.010, -.040, .017, 'haarrot')):
        pts = [K, K + V(.045 + dx, .070, .060 + dz * .5), K + V(.150 + dx, .140, .062 + dz), K + V(.270, .170 + dx, -.010 + dz), K + V(.380, .165, -.070 + dz * 1.5), K + V(.500 + dx * 4, .140, -.060 + dz * 2.2), K + V(.600 + dz * 1.2, .110, .010 + dz * 2.0)]
        T_.append(straehne(pts, [.014, b * .85, b, b * .95, b * .75, b * .42, .0005], F[m], V(0, -1, 0), .42, vorn=True))
    # Nadel: kleiner Kranich
    M = Matrix.Translation(hk(-.030, .062, .142)) @ Matrix.Rotation(.75, 4, 'Z') @ Matrix.Rotation(.15, 4, 'X')
    T_ += kranich(.052, F, M)
    return T_


# ------------------------------------------------------------------------------------------------ Kleidung

def kleidung(k, N, F):
    P, Q, T = N; o = []; J = k.kopf
    hals, taille = J['neck_01'][2], J['spine_02'][2]; sch = J['upperarm_l'][2]; hx = J['upperarm_l'][0]
    arm = np.maximum(k.W2[:, k.namen.index('upperarm_l')], k.W2[:, k.namen.index('upperarm_r')]) + sum(k.W2[:, k.namen.index(n)] for n in ('lowerarm_l', 'lowerarm_r'))
    rumpf = (arm < .97)
    leib = (P, Q, T[rumpf[T].all(1)])
    z0 = taille - .015
    schulter = lambda Q: hx * .93 - np.abs(Q[:, 0]) + .02 * (Q[:, 2] < sch - .10)
    kante = lambda Q, s: s * Q[:, 0] - (-.125 + (Q[:, 2] - z0) / (hals - .012 - z0) * .175)           # Revers: vom Hals zur Gegenhüfte
    vorn = lambda Q: Q[:, 1] < .02
    def bahn(s, d=0.0, b=None):
        def g(Q):
            e = np.where(vorn(Q), kante(Q, s) * .8, hals + .012 - Q[:, 2]) - d
            r = np.minimum(np.minimum(e, schulter(Q)), Q[:, 2] - z0 + .05); return r if b is None else np.minimum(r, b - e)
        return g
    for s, ab in ((-1, .0030), (1, .0085)):
        o.append(platte('bahn', leib, bahn(s), F['papier'], ab, .0035, 140, .0012))
        o.append(platte('saum', leib, bahn(s, -.010, .020), F['rot'], ab + .0034, .0035, 140, .0010))
        o.append(platte('saum2', leib, bahn(s, -.020, .013), F['tusche'], ab + .0012, .0035, 140, .0010))
    # Obi mit Kordel, Faltstern
    ring = lambda a, b, sch_=0: (lambda Q: np.minimum(Q[:, 2] + sch_ * Q[:, 0] - a, b - Q[:, 2] - sch_ * Q[:, 0]))
    h = J['pelvis'][2]
    o.append(platte('obi', leib, ring(z0 - .070, z0 + .030), F['rot'], .0135, .006, 60, .002))
    o.append(platte('obi2', leib, ring(z0 - .064, z0 - .004, .22), F['papier'], .0185, .005, 60, .002))
    o.append(platte('kordel', leib, ring(z0 - .027, z0 - .015, .22), F['gold'], .0240, .005, 60, .002))
    f = k.V[:13380]; i = np.argmin(np.where((np.abs(f[:, 0]) < .02) & (np.abs(f[:, 2] - z0 + .022) < .02), f[:, 1], 9)); vp = f[i]
    o += stern(.046, F, Matrix.Translation(V(*k.mit('spine_01', vp + A(0, -.035, 0)))) @ Matrix(k.R['spine_01']).to_4x4())
    # Anzugnähte: feine erhabene Linien an den Beinen
    for s in 'lr':
        t, w, r = k.lage('thigh_' + s, Q); bein = lambda Q, n, s=s: k.W2[:, k.namen.index(n + s)] > .45
        def naht(Q, s=s): t, w, r = k.lage('thigh_' + s, Q); return np.where(bein(Q, 'thigh_'), np.minimum(.0016 - np.abs(w - 62 + 30 * t) * .0012, np.minimum(t - .1, .97 - t)), -1)
        o.append(platte('naht', N, naht, F['naht'], .0006, .0012, 0, 0))
        # Stiefel: glatte Papierhülle mit spitzer Stulpe, darüber rote Lage
        def stiefel(Q, hoch=0.0, s=s):
            t, w, r = k.lage('calf_' + s, Q); sp = .30 - .42 * np.exp(-(w / 42) ** 2) + hoch; m = (k.W2[:, k.namen.index('calf_' + s)] + k.W2[:, k.namen.index('foot_' + s)] + k.W2[:, k.namen.index('ball_' + s)]) + (t > -.2) * (np.sign(Q[:, 0]) == (1 if s == 'l' else -1)) * .0
            return np.where((np.sign(Q[:, 0]) == (1 if s == 'l' else -1)) & (Q[:, 2] < k.kopf['calf_l'][2] + .13), np.minimum(t - sp, .99 - t), -1)
        o.append(platte('stiefel_rot', N, lambda Q, s=s: stiefel(Q, -.055, s), F['rot'], .0030, .003, 14, .001))
        o.append(platte('stiefel', N, stiefel, F['papier'], lambda Q, s=s: .0065 + .010 * np.clip(.35 - k.lage('calf_' + s, Q)[0], 0, .5), .0035, 26, .0012))
        o.append(k.schuh(s, F['papier'], .009, .030)); o.append(k.schuh(s, F['rot'], .0125, .034, sohle=.016))
        def keil(Q, s=s): t, w, r = k.lage('calf_' + s, Q); return np.where(stiefel(Q, 0, s) > 0, np.minimum((9 - np.abs(w)) * .0011 * np.clip(1.25 - t, .2, 1), np.minimum(t + .02, 1.0 - t)), -1)
        o.append(platte('grat', N, keil, F['rot'], .0115, .003, 8, .001))
        # Schenkelband nur links
    o.append(platte('band', N, lambda Q: np.where((Q[:, 0] > 0), (lambda t, w: np.where(k.W2[:, k.namen.index('thigh_l')] > .3, .020 - np.abs(t - .50 + w * .0006), -1))(*k.lage('thigh_l', Q)[:2]), -1), F['rot'], .0015, .004, 8, .0012))
    # Stulpen: weiten sich zur Hand, Spitze über dem Handrücken
    for s in 'lr':
        sg = 1 if s == 'l' else -1
        def st(Q, a=.16, b=.93, s=s, sg=sg):
            t, w, r = k.lage('lowerarm_' + s, Q); sp = .16 * np.exp(-((np.abs(w) - 75) / 38) ** 2)
            return np.where((k.W2[:, k.namen.index('lowerarm_' + s)] + k.W2[:, k.namen.index('hand_' + s)] > .55) & (Q[:, 0] * sg > 0), np.minimum(t - a + sp, b + sp - t), -1)
        weit = lambda Q, s=s, m=1: .0045 + .030 * m * np.clip(k.lage('lowerarm_' + s, Q)[0] - .45, 0, .7) ** 1.3
        o.append(platte('stulpe_rot', N, lambda Q, f=st: f(Q, .12, .99), F['rot'], weit, .003, 14, .001))
        o.append(platte('stulpe', N, st, F['papier'], lambda Q, w=weit: w(Q) + .0055, .0035, 14, .0012))
        o.append(platte('stulpe_band', N, lambda Q, s=s, sg=sg: np.where(Q[:, 0] * sg > 0, (lambda t: np.where(k.W2[:, k.namen.index('lowerarm_' + s)] > .5, .020 - np.abs(t - .34), -1))(k.lage('lowerarm_' + s, Q)[0]), -1), F['gold'], lambda Q, w=weit: w(Q) + .0085, .003, 10, .001))
    # Stehkragen
    o.append(platte('kragen', N, lambda Q: np.where(np.abs(Q[:, 0]) < .09, np.minimum(Q[:, 2] - hals + .028, (hals + .040 + .10 * np.clip(Q[:, 1] - .0, -.1, .1)) - Q[:, 2]), -1), F['papier'], lambda Q: .006 + .16 * np.clip(Q[:, 2] - hals + .010, 0, .06), .0035, 20, .0012))
    return o


def fluegel(k, F):
    """Kranichschwingen als Rückenschleife: lange gefaltete Federn, schwarze Spitzen, kurze Deckfedern mit roter Wurzel."""
    o = []; m = lambda x, y, z: V(*k.mit('spine_02', k.kopf['spine_02'] + A(x, y, z))); R = Matrix(k.R['spine_02'])
    for s in (-1, 1):
        n = 9
        for i in range(n):
            t = i / (n - 1); g = math.radians(74 - 104 * t); L = (.90 - .50 * t ** 1.25) * (1.0 if s < 0 else .94)
            d = R @ V(s * math.cos(g), .40, math.sin(g)); no = R @ V(-s * .25, -1, .1)
            o.append(klinge(m(s * .030, .155 + .007 * i, -.02 - .014 * i), d, no, L, .185 - .045 * t, [F['papier'], F['tusche']], kruemm=.14 * (1 - .5 * t), quer=s * .13, ab=.74, falt=.10, spitz=.62))
        for i in range(8):
            t = i / 7; g = math.radians(68 - 96 * t); d = R @ V(s * math.cos(g), .28, math.sin(g)); no = R @ V(-s * .25, -1, .1)
            o.append(klinge(m(s * .022, .128 + .005 * i, -.02 - .012 * i), d, no, .46 - .22 * t, .125 - .02 * t, [F['papier2'], F['rot']], kruemm=.12, quer=s * .10, ab=.86, falt=.12, spitz=.60))
    c = m(0, .125, -.045)
    for a in (0, 60, 120, 180, 240, 300):
        w = math.radians(a + 30); o.append(klinge(c, R @ V(math.cos(w), .1, math.sin(w)), R @ V(0, 1, 0), .075, .065, [F['rot'], F['dunkelrot']], kruemm=-.3, ab=.9, falt=.2))
    # zwei lange Bänder
    for s, L in ((-1, .72), (1, .60)):
        o.append(klinge(m(s * .02, .130, -.07), R @ V(s * .28 + .25, .75, -.9), R @ V(0, 1, .6), L, .060, [F['rot'], F['papier']], kruemm=.30, quer=.18, ab=.86, falt=.10, spitz=.94))
    return o


def rock(k, F):
    """Messerfalten: rechts kurz, hinten und links lang; innen rot."""
    o = []; b = k.kopf['pelvis'] + A(0, 0, .030); R = k.R['pelvis']
    for lage, (n, w0, w1, L0, m, ab) in enumerate(((15, -72, 214, .44, ('papier', 'rot'), 0), (13, -62, 206, .30, ('rot', 'dunkelrot'), -.010))):
        for i in range(n):
            t = i / (n - 1); w = math.radians(w0 + (w1 - w0) * t); hi = max(0, math.sin(w)); li = max(0, math.cos(w) * -1)      # w: 0 = links(+x), 90 = hinten
            ri = A(math.cos(w), math.sin(w), 0); p = b + A(ri[0] * (.138 + ab), .012 + ri[1] * (.105 + ab), .022)
            L = L0 * (.62 + .62 * hi ** 1.2 + (.10 if math.cos(w) > 0 else 0)); d = ri * (.62 + .45 * hi) + A(0, 0, -1) + A(.10, .10, 0)
            o.append(klinge(V(*k.mit('pelvis', p)), V(*(R @ d)), V(*(R @ (ri + A(0, 0, .55)))), L, .125, [F[x] for x in m], kruemm=-.34 - .2 * hi, quer=.05 * math.sin(i * 2.1), ab=.90, falt=.20, spitz=.80, stumpf=.62, dreh=.22))
    return o


def schulter(k, F):
    o = []
    for s, sg, n, L in (('r', -1, 5, .27), ('l', 1, 3, .19)):
        c = k.kopf['upperarm_' + s]; R = k.R['clavicle_' + s]; m = lambda q: V(*k.mit('clavicle_' + s, c + q))
        for i in range(n):
            t = i / max(1, n - 1); d = V(*(R @ A(sg * (.95 - .25 * t), .10 + .10 * t, .62 - .92 * t))); no = V(*(R @ A(sg * .35, -.75, .8)))
            o.append(klinge(m(A(-sg * .050, -.030 + .014 * i, .050 - .006 * i)), d, no, L * (1 - .10 * t), .115, [F['papier'], F['tusche' if s == 'r' else 'rot']], kruemm=-.18, quer=sg * -.05, ab=.76, falt=.17))
        o.append(klinge(m(A(-sg * .062, -.050, .040)), V(*(R @ A(sg, -.05, .10))), V(*(R @ A(sg * .3, -.9, .7))), L * .62, .085, [F['rot'], F['rot']], kruemm=-.25, falt=.2))
    return o


def bau(F):
    k = koerper(); N = k.fein('body', 2); P, Q, T = N; k.W2 = k.gewichte_fein('body', 2)
    hz = k.kopf['neck_01'][2]; o = []
    haut = lambda Q: Q[:, 2] - (hz + .006 + .30 * (Q[:, 1] - k.kopf['neck_01'][1])); hand = np.maximum(k.W2[:, [i for i, n in enumerate(k.namen) if n[:4] in ('hand', 'inde', 'midd', 'ring', 'pink', 'thum') and n.endswith('_l')]].sum(1), k.W2[:, [i for i, n in enumerate(k.namen) if n[:4] in ('hand', 'inde', 'midd', 'ring', 'pink', 'thum') and n.endswith('_r')]].sum(1)) - .5
    g = np.maximum(np.where(np.abs(Q[:, 0]) < .14, haut(Q), -1), -1)
    p, q, t = schnitt(P, Q, T, g); o.append(netz('haut', p, t, F['haut']))
    p, q, t = schnitt(P, Q, T, hand); o.append(netz('hand', p, t, F['haut']))
    p, q, t = schnitt(P, Q, T, np.minimum(-g, -hand)); o.append(netz('anzug', p, t, F['anzug']))
    o += kopf(k, N, F) + kleidung(k, N, F) + fluegel(k, F) + rock(k, F) + schulter(k, F)
    # Wurfstern zwischen den Fingern der Rechten
    h = k.ort['hand_r']; f = np.mean([k.ort['index_03_r'], k.ort['middle_03_r'], k.ort['thumb_03_r']], 0)
    o += stern(.200, F, Matrix.Translation(V(*(f + A(-.060, -.030, .120)))) @ Matrix.Rotation(math.radians(-22), 4, 'Z') @ Matrix.Rotation(math.radians(24), 4, 'Y') @ Matrix.Rotation(math.radians(-12), 4, 'X'))
    # Kranich startet von der Linken
    f = k.ort['middle_03_l']; o += kranich(.150, F, Matrix.Translation(V(*(f + A(.045, -.050, .150)))) @ Matrix.Rotation(math.radians(42), 4, 'Z') @ Matrix.Rotation(-.25, 4, 'X'))
    for p, r, a in (((.60, -.30, 1.66), .050, .4), ((.44, -.45, 1.74), .034, -.5)):
        o += kranich(r, F, Matrix.Translation(V(*p)) @ Matrix.Rotation(a + .6, 4, 'Z') @ Matrix.Rotation(-.3, 4, 'X'))
    return k, o


def main():
    a = sys.argv[1:]; fein = 'fein' in a; S = os.environ.get('SCHMIER', '/tmp')
    leeren(); F = stoffe(); k, o = bau(F); print({n: tuple(round(float(x), 2) for x in k.ort[n]) for n in ('head', 'hand_l', 'hand_r', 'foot_r', 'ball_r', 'foot_l')})
    studio('1f7f8c', (0.62, 0.88, 1.0), (1.0, 0.70, 0.55), kraft=.62, umgebung=.40, licht_wand=.75)
    gr = (1040, 1300) if fein else (560, 700); n = 40 if fein else 12
    ans = [x for x in a if x in ('ganz', 'gesicht', 'hinten')] or ['ganz']; e = k.mit('head', k.punkt('joint-l-eye') * A(0, 1, 1))
    if 'ganz' in ans: foto(S + '/origami_ganz.png', (.06, 0, 1.06), (-.34, -1, -.03), 6.0, 80, gr, n)
    if 'gesicht' in ans: foto(S + '/origami_gesicht.png', tuple(e + A(.01, 0, -.05)), (-.30, -1, .02), 3.0, 170, gr, n)
    if 'hinten' in ans: foto(S + '/origami_hinten.png', (.05, 0, 1.08), (.55, 1, .12), 3.0, 42, gr, n)


if __name__ == '__main__':
    main()
