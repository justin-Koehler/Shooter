"""Volta neu: Nour Haddad, junge Monteurin, die ihre eigene Kraft fürchtet. Die linke Hand hält den rechten Arm fest, aus dem der Strom schlägt.

Aufruf: python3 held_nour.py [fein] [ganz|gesicht|hinten ...]   -> Bilder nach $SCHMIER (Vorgabe /tmp)
Zwei Tesla-Masten im Rücken, Keramik und Kupfer als Schutzhandschuh, Haar steht vor Spannung. Baut auf held_koerper.py auf (Spielmodell bleibt held_volta.py).
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren
from helden_form import glied, klotz, kugelform
from held_volta_form import drehteil, torus
from held_koerper import Koerper, platte, netz, schnitt, A, norm
from held_kram import stoff, straehne, auge, V
from held_studio import studio, foto

MA = 'macrodetails/'; Z = random.Random(5)


def stoffe():
    return dict(anzug=stoff('anzug', '23243f', .6), hose=stoff('hose', '2f3157', .75), jacke=stoff('jacke', '5a45b8', .55, lack=.1), jacke2=stoff('jacke2', '3b2d86', .6), futter=stoff('futter', 'f2b632', .55), gelb=stoff('gelb', 'ffc02a', .4, lack=.3), keramik=stoff('keramik', 'f5efe2', .16, lack=1),
                kupfer=stoff('kupfer', 'e08a4a', .24, metall=1), chrom=stoff('chrom', 'c9ced8', .2, metall=1), leder=stoff('leder', '6b4128', .55, lack=.1), gummi=stoff('gummi', '1a1a26', .55), sohle=stoff('sohle', '14141c', .7), strom=stoff('strom', 'c9a8ff', .3, leucht=2.6, glut='a06bff'), kern=stoff('kern', 'ffffff', .3, leucht=7, glut='d9c4ff'),
                haut=stoff('haut', 'c98a66', .45, sss=.12, lack=.05), haar=stoff('haar', '2a1b3a', .36, lack=.4), spitze=stoff('spitze', 'a273ff', .36, lack=.3, leucht=.35, glut='8a4dff'), weiss=stoff('augweiss', 'f7f3f0', .15, lack=1), iris=stoff('iris', '9b5cff', .15, lack=1, leucht=.9, glut='a06bff'), irisrand=stoff('irisrand', '2e1260', .15, lack=1),
                pupille=stoff('pupille', '08060a', .1, lack=1), licht=stoff('augenlicht', 'ffffff', .3, leucht=1.2), braue=stoff('braue', '1f1220', .6), lippe=stoff('lippe', 'a4564c', .35, lack=.3), glas=stoff('glas', '8a5cff', .06, lack=1, leucht=.35, glut='8a4dff'))


def koerper():
    b = MA + 'universal-female-young-'
    z = {b + 'averagemuscle-averageweight': .6, b + 'maxmuscle-averageweight': .4, MA + 'caucasian-female-young': .6, MA + 'african-female-young': .4, 'head/head-oval': .3, 'chin/chin-width-decr': .3, 'chin/chin-height-decr': .3, 'nose/nose-scale-horiz-decr': .5, 'nose/nose-scale-vert-decr': .2, 'mouth/mouth-scale-horiz-decr': .35,
         'breast/nipple-size-decr': 1, 'breast/nipple-point-decr': 1, 'browInnerUp': .9, 'eyeWideLeft': .5, 'eyeWideRight': .5, 'jawOpen': .16, 'mouthStretchLeft': .35, 'mouthStretchRight': .2, 'mouthFrownRight': .15}
    for s in 'lr': z['eyes/%s-eye-scale-incr' % s] = .8
    k = Koerper(z, 1.70, beine=1.08, kopf=1.13, augen=1.28)
    k.dreh('Root', 0, 0, 14); k.versatz = A(.02, .03, -.055)
    k.dreh('spine_01', -4, -4, -6); k.dreh('spine_02', -6, -4, -8); k.dreh('spine_03', -5, -3, -8); k.dreh('neck_01', 6, 6, -6); k.dreh('head', 6, 9, -8); k.dreh('clavicle_r', 0, 10, -8); k.dreh('clavicle_l', 0, -4, -14)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.250, -.200, .100), (-.35, -1, .1)); k.fuss('r', 0, -20)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.260, .230, .112), (.45, -1, .1)); k.fuss('l', 8, 42, 8)
    HR = A(-.415, -.350, 1.500); k.greif('upperarm_r', 'lowerarm_r', 'hand_r', HR, (-.5, .3, -1)); k.hand('r', (-.55, -.45, .85), (-.35, .85, .1), [(6, 24, 20), (10, 30, 22), (16, 36, 24), (4, 26, 20)], (0, -4, 10), 12)
    E, H = k.ort['lowerarm_r'], k.ort['hand_r']; m = E + (H - E) * .55; k.griff = m
    k.greif('upperarm_l', 'lowerarm_l', 'hand_l', m + A(.095, -.045, -.030), (.5, -.2, -1)); d = norm(H - E); k.hand('l', norm(A(-1, -.10, .05)), (.1, -1, .15), [(38, 48, 28), (42, 50, 30), (46, 52, 30), (50, 52, 30)], (0, 18, 22), 3)
    return k


def bolzen(F, a, b, dick=.006, zack=.16, teile=11, aeste=2, tiefe=0):
    """Blitz: gezackte Bahn mit heißem Kern und violettem Hof, verzweigt."""
    a, b = Vector(a), Vector(b); L = (b - a).length; d = (b - a).normalized(); q = d.orthogonal().normalized(); w = d.cross(q); p = []
    for i in range(teile + 1): t = i / teile; e = math.sin(math.pi * t) ** .6 * L * zack; p.append(a.lerp(b, t) + q * Z.uniform(-e, e) + w * Z.uniform(-e, e) * .7)
    rr = [dick * (1 - .75 * i / teile) for i in range(teile + 1)]
    def zug(p, rr, m):
        P, T = [], []; n = 6
        for i, (c, r) in enumerate(zip(p, rr)):
            t = (p[min(len(p) - 1, i + 1)] - p[max(0, i - 1)]).normalized(); u = t.orthogonal().normalized(); v = t.cross(u); P += [list(c + (u * math.cos(6.283 * j / n) + v * math.sin(6.283 * j / n)) * r) for j in range(n)]
        for i in range(len(p) - 1): T += [(n * i + j, n * i + (j + 1) % n, n * i + n + (j + 1) % n, n * i + n + j) for j in range(n)]
        return netz('blitz', P, T, m)
    zug(p, rr, F['kern' if tiefe == 0 else 'strom'])
    for _ in range(aeste):
        i = Z.randrange(2, teile - 1); r = V(Z.uniform(-1, 1), Z.uniform(-1, 1), Z.uniform(-1, 1)) * L * .30 + d * L * .18
        if tiefe < 2: bolzen(F, p[i], p[i] + r, rr[i] * .6, zack * 1.1, 6, 1 if tiefe == 0 else 0, tiefe + 1)


def kleidung(k, N, F):
    P, Q, T = N; J = k.kopf; W = k.W2; w = lambda *n: sum(W[:, k.namen.index(x)] for x in n); hals, sch = J['neck_01'][2], J['upperarm_l']; zt = J['spine_02'][2]; hz = J['pelvis'][2]; ax = np.abs(Q[:, 0]); vorn = Q[:, 1] < .0
    hand = sum(W[:, i] for i, n in enumerate(k.namen) if n[:4] in ('hand', 'inde', 'midd', 'ring', 'pink', 'thum')); armr, arml = w('upperarm_r', 'lowerarm_r'), w('upperarm_l', 'lowerarm_l'); o = []
    # Hose, weit und unten in den Stiefeln
    bein = ax < .33; o.append(platte('hose', N, lambda Q: np.where((hand < .1) & (armr + arml < .3), np.minimum(zt - .055 - Q[:, 2], Q[:, 2] - .20), -1), F['hose'], .009, .004, 50, .0015))
    # Jacke: kurz, offen, rechter Ärmel endet am Ellbogen
    tr, tl = k.lage('lowerarm_r', Q)[0], k.lage('lowerarm_l', Q)[0]
    def jacke(Q, enger=0.0):
        z = Q[:, 2]; auf = np.where(vorn, (ax - .030 - .22 * np.clip(z - zt - .02, 0, .3)) , 1); u = z - (zt - .035 - .03 * (~vorn)); a = np.where(armr > .5, (.02 - tr) * .25, np.where(arml > .5, (.80 - tl) * .25, 1))
        return np.where(hand < .5, np.minimum.reduce([auf, np.where(armr + arml > .5, 1, u), hals + .006 - z + .25 * (Q[:, 1] - J['neck_01'][1]), a]) - enger, -1)
    o.append(platte('futter', N, lambda Q: jacke(Q, -.007), F['futter'], .0095, .003, 50, .001)); o.append(platte('jacke', N, jacke, F['jacke'], .0135, .0055, 50, .002))
    # Schulterpasse dunkel, gelber Warnstreifen, Leuchtnaht
    zs = sch[2]; yoke = lambda Q: np.where(armr + arml < 2, np.minimum(jacke(Q) - .006, np.minimum(Q[:, 2] - (zs - .055 + .10 * (ax - .1)), .5)), -1); o.append(platte('passe', N, yoke, F['jacke2'], .0195, .003, 50, .001))
    o.append(platte('naht', N, lambda Q: np.minimum(jacke(Q) - .006, .0022 - np.abs(Q[:, 2] - (zs - .062 + .10 * (ax - .1)))), F['strom'], .0200, .003, 40, 0))
    for s in 'lr':
        t = k.lage('upperarm_' + s, Q)[0]; sg = 1 if s == 'l' else -1; m = (Q[:, 0] * sg > 0) & (w('upperarm_' + s) > .5)
        for c, b, f in ((.56, .060, 'gelb'), (.56, .020, 'keramik')): o.append(platte('streifen', N, lambda Q, c=c, b=b: np.where(m, (b - np.abs(t - c)) * .25, -1), F[f], .0200 if b > .03 else .0225, .003, 30, .001))
        # Hose: Seitenstreifen, Knieschützer, Stiefel
        tb, wb, _ = k.lage('thigh_' + s, Q); tw, ww, _ = k.lage('calf_' + s, Q); se = Q[:, 0] * sg > 0; lb = w('thigh_' + s, 'calf_' + s)
        o.append(platte('seitenstreifen', N, lambda Q: np.where(se & (w('thigh_' + s) > .4), np.minimum((9 - np.abs(wb - 82)) * .0012, np.minimum(tb - .10, .90 - tb)), -1), F['gelb'], .0135, .002, 40, .0008))
        o.append(platte('knie_rand', N, lambda Q: np.where(se & (lb > .5), .074 - np.maximum(np.abs(tw + .02) * .42, np.abs(ww) * .00115) - .15 * np.abs(tw + .02) * np.abs(ww) * .0115, -1), F['gummi'], .0170, .006, 50, .002))
        o.append(platte('knie', N, lambda Q: np.where(se & (lb > .5), .058 - np.maximum(np.abs(tw + .02) * .42, np.abs(ww) * .00115) - .15 * np.abs(tw + .02) * np.abs(ww) * .0115, -1), F['keramik'], .0230, .009, 50, .003))
        st = lambda Q, a=.42: np.where(se & (w('calf_' + s, 'foot_' + s) > .5), np.minimum(tw - a + .05 * np.cos(np.radians(ww)), 1.03 - tw) * .4, -1)
        o.append(platte('stiefel', N, st, F['leder'], .0150, .006, 60, .002)); o.append(platte('stulpe', N, lambda Q: np.minimum(st(Q, .42), -st(Q, .52)), F['gelb'], .0210, .006, 50, .002))
        for c in (.66, .80): o.append(platte('riemen', N, lambda Q, c=c: np.where(se & (w('calf_' + s, 'foot_' + s) > .5), (.022 - np.abs(tw - c)) * .4, -1), F['gummi'], .0215, .005, 50, .0015))
        o.append(k.schuh(s, F['leder'], .017, .004)); o.append(k.schuh(s, F['sohle'], .024, .008, sohle=.030)); o.append(k.schuh(s, F['gelb'], .0225, .007, sohle=.040))
    # Gürtel mit Kupferschnalle und Taschen
    zg = zt - .075; g = lambda b, m=1.0: (lambda Q: np.where((hand < .1) & (armr + arml < .3), b - np.abs(Q[:, 2] - zg + .10 * (Q[:, 1])), -1)); o.append(platte('guertel', N, g(.021), F['leder'], .0170, .006, 60, .002))
    R = k.R['pelvis']; q = k.V[:13380]
    def an(w_, z, ab): d = A(math.sin(w_), -math.cos(w_), 0); r = max((q[(np.abs(q[:, 2] - z) < .02) & (np.abs(q[:, 0]) < .2)] - A(0, .01, 0)) @ d); return A(0, .01, z) + d * (r + ab) * 1.0, d
    for w_, gr, m in ((0, (.058, .016, .046), 'kupfer'), (-1.05, (.070, .038, .085), 'leder'), (1.0, (.060, .036, .075), 'leder'), (1.75, (.065, .036, .090), 'gummi')):
        p, d = an(w_, zg - (.0 if m == 'kupfer' else .018), .024); o.append(klotz('tasche', gr, V(*k.mit('pelvis', p)), V(*(R @ A(d[1] * -1, d[0], 0))), V(*(R @ A(0, 0, 1))), F[m], .010, 3))
        if m != 'kupfer': o.append(klotz('deckel', (gr[0] * 1.08, gr[1] * 1.10, gr[2] * .36), V(*k.mit('pelvis', p + A(0, 0, gr[2] * .34))), V(*(R @ A(d[1] * -1, d[0], 0))), V(*(R @ A(0, 0, 1))), F['gelb' if m == 'gummi' else 'gummi'], .008, 3))
    # Erdungskabel vom Gürtel zum Boden: sie erdet sich ständig
    p, d = an(2.3, zg, .03); a = V(*k.mit('pelvis', p)); pts = [a, a + V(.07, .05, -.12), a + V(.13, .13, -.45), a + V(.17, .22, -.80), V(a.x + .27, a.y + .30, .020), V(a.x + .46, a.y + .16, .012), V(a.x + .42, a.y - .06, .012), V(a.x + .56, a.y - .20, .012)]
    o.append(glied('kabel', pts, [.0085] * 8, F['kupfer'], ecken=10, teil=10)); o.append(klotz('klemme', (.07, .03, .018), pts[-1] + V(.02, -.015, .006), V(1, -.8, 0), V(0, 0, 1), F['gelb'], .006))
    # Schutzhandschuh rechts: Keramikschalen, Kupferwicklung, Leuchtringe
    E, H = k.ort['lowerarm_r'], k.ort['hand_r']; d = V(*(H - E)).normalized(); L = float(np.linalg.norm(H - E)); e = V(*E)
    ring = lambda t, r, m, b=.007: o.append(torus('ring', e + d * L * t, d, r, b, F[m], 36, 10))
    o.append(drehteil('schale', [(.050, .06 * L), (.064, .07 * L), (.071, .16 * L), (.066, .28 * L), (.052, .33 * L)], e, d, F['keramik'], 40, winkel=80)); ring(.06, .060, 'kupfer', .008)
    o.append(drehteil('kern', [(.040, .30 * L), (.044, .34 * L), (.040, .84 * L), (.034, .88 * L)], e, d, F['gummi'], 32)); 
    for t in (.78, .84, .90): ring(t, .043, 'kupfer', .0065)
    ring(.36, .046, 'strom', .005); ring(.97, .040, 'strom', .005); o.append(drehteil('manschette', [(.036, .90 * L), (.050, .93 * L), (.055, 1.0 * L), (.046, 1.05 * L)], e, d, F['keramik'], 36, winkel=80))
    return o


def masten(k, F):
    """Rückenaggregat mit zwei Tesla-Masten; der Lichtbogen springt über ihrem Kopf."""
    R = k.R['spine_03']; b = lambda x, y, z: V(*(k.ort['spine_03'] + R @ A(x, y, z))); r = lambda x, y, z: V(*(R @ A(x, y, z))); o = []; X, Z_ = r(1, 0, 0), r(0, 0, 1)
    o += [klotz('pack', (.235, .095, .27), b(0, .165, .085), X, Z_, F['jacke2'], .032, 4), klotz('packblende', (.17, .02, .20), b(0, .215, .085), X, Z_, F['keramik'], .018, 3), klotz('packlicht', (.030, .012, .13), b(0, .228, .085), X, Z_, F['strom'], .006, 2), klotz('packfuss', (.25, .08, .045), b(0, .165, -.055), X, Z_, F['gelb'], .014, 3)]
    enden = []
    for s in (-1, 1):
        a, d = b(s * .085, .165, .20), r(s * .52, .18, 1).normalized(); q = lambda h: a + d * h
        o.append(drehteil('fuss', [(0, -.03), (.046, -.03), (.048, .010), (.030, .030), (0, .030)], a, d, F['kupfer'], 32))
        for i in range(4): R0 = .056 - .006 * i; o.append(drehteil('isolator', [(.018, .030 + .036 * i), (R0, .036 + .036 * i), (R0 + .005, .044 + .036 * i), (R0 - .008, .052 + .036 * i), (.022, .066 + .036 * i)], a, d, F['keramik'], 36, winkel=80))
        o.append(drehteil('spule', [(0, .17), (.024, .17), (.024, .315), (0, .315)], a, d, F['strom'], 24))
        for i in range(8): o.append(torus('wicklung', q(.178 + .0185 * i), d, .0255, .0060, F['kupfer'], 28, 8))
        o.append(torus('krone', q(.350), d, .058, .021, F['chrom'], 44, 16)); o.append(kugelform('knopf', q(.350), (.034, .034, .034), F['kern'], u=24, v=14)); enden.append(q(.385))
    m = (enden[0] + enden[1]) / 2 + V(0, 0, .11)
    for i in range(2): bolzen(F, enden[0], m + V(0, 0, .02 * i), .0060, .10, 8, 1); bolzen(F, enden[1], m + V(0, 0, .02 * i), .0060, .10, 8, 1)
    # Gurte
    return o


def kopf(k, N, F):
    P, Q, T = N; e = k.punkt('joint-l-eye'); ex, ey, ez = e; r = ex / .032; o = []; gesicht = lambda Q: np.minimum(-(Q[:, 1] - ey - .045), 1); hd = k.ort['hand_r'] - k.ort['head']
    for s in 'lr': o += auge(k, s, F, ziel=(-.42, -1, .05), iris=.50)
    for g in sorted(k.F):
        if 'eyelashes' in g: p, q, t = k.fein(g, 1); o.append(netz('wimper', p, t, F['braue']))
    def strich(pts, br):
        p = np.array(pts)
        def g(Q):
            u = np.stack([np.abs(Q[:, 0]), Q[:, 2] - ez], 1); m = np.full(len(Q), -1.0)
            for i in range(len(p) - 1): a, b = p[i], p[i + 1]; d = b - a; t = np.clip(((u - a) @ d) / d.dot(d), 0, 1); m = np.maximum(m, br[i] + (br[i + 1] - br[i]) * t - np.linalg.norm(u - a - t[:, None] * d, axis=1))
            return np.minimum(m, gesicht(Q))
        return g
    o.append(platte('braue', N, strich([(ex - .019 * r, .0330 * r), (ex - .004 * r, .0325 * r), (ex + .012 * r, .0320 * r), (ex + .027 * r, .0245 * r)], [.0040, .0044, .0036, .0008]), F['braue'], .0012, .0012, 2, 0))
    lf = k.maske_fein('mpfb_lips.jpg'); o.append(platte('lippe', N, lambda Q: np.minimum(lf - .5, gesicht(Q) * 9), F['lippe'], .0004, 0, 0, 0))
    # Lichtenberg-Narben: feine leuchtende Verästelung an der rechten Wange
    def narbe(Q):
        x, z = -Q[:, 0], Q[:, 2] - ez; m = np.full(len(Q), -1.0)
        for (ax, az), (bx, bz), b in (((.066, -.040), (.052, -.030), .0011), ((.052, -.030), (.045, -.034), .0009), ((.052, -.030), (.046, -.020), .0009), ((.066, -.040), (.056, -.052), .0010), ((.056, -.052), (.044, -.050), .0008), ((.056, -.052), (.052, -.064), .0008), ((.070, -.075), (.066, -.040), .0012)):
            a, c = A(ax, az) * r, A(bx, bz) * r; d = c - a; u = np.stack([x, z], 1); t = np.clip(((u - a) @ d) / d.dot(d), 0, 1); m = np.maximum(m, b - np.linalg.norm(u - a - t[:, None] * d, axis=1))
        return np.minimum(m, gesicht(Q) + .03)
    o.append(platte('narbe', N, narbe, F['strom'], .0006, 0, 0, 0))
    kap = lambda Q: np.minimum(Q[:, 2] - ez - (.070 * r - .52 * np.clip(Q[:, 1] - ey - .02, 0, .3) - 1.5 * np.maximum(np.abs(Q[:, 0]) - .035 * r, 0)), 1) * .6 + np.where(Q[:, 2] - ez < -.050, -.05, 0)
    o.append(platte('kappe', N, kap, F['haar'], .0075, .003, 10, 0))
    c = A(0, ey, ez); h = lambda x, y, z: V(*k.mit('head', c + A(x, y, z) * r)); m = h(0, .075, .030)
    def locke(w, v, L, b, auf):                                                                             # Strähne aus der Kopfhaut, von der Spannung nach oben gezogen
        u = A(math.sin(w) * math.cos(v), -math.cos(w) * math.cos(v), math.sin(v)); p = A(0, .078, .030) + u * A(.078, .096, .092); s = norm(u * A(1, 1, .4) + A(0, .25, auf)); x = norm(np.cross(s, u) + 1e-6) * Z.uniform(-.25, .25)
        q = [p * .97 + u * -.004, p + (u * .55 + s * .45) * L * .28, p + (u * .28 + s * .8 + x) * L * .62, p + (u * .12 + s * 1.05 + x * 1.7 + A(0, 0, .10)) * L]; pp = [h(*z) for z in q]
        o.append(straehne(pp, [b * .65, b, b * .80, .0008], F['haar'], m, .5)); t = [pp[2].lerp(pp[3], z) + (pp[2] - m).normalized() * .002 for z in (-.12, .3, .65, 1.05)]; o.append(straehne(t, [b * .70, b * .62, b * .36, .0005], F['spitze'], m, .55))
    for v, n, L, b, auf in ((.10, 9, .085, .020, .9), (.38, 13, .105, .021, 1.0), (.68, 11, .125, .021, 1.1), (1.0, 8, .140, .021, 1.2), (1.35, 5, .150, .020, 1.2)):
        for i in range(n):
            w = -math.pi + 2 * math.pi * (i + .5 * (v > .3) + Z.uniform(-.2, .2)) / n
            if abs(w) < 1.15 and v < .60: continue
            locke(w, v + Z.uniform(-.06, .06), L * Z.uniform(.85, 1.2), b, auf)
    for x, y, L, b in ((-.030, -.020, .090, .017), (.004, -.026, .105, .018), (.036, -.018, .085, .016)):       # Stirnlocken fallen seitlich
        o.append(straehne([h(x * .7, y + .02, .106), h(x * 1.1, y - .030, .104), h(x * 1.6 - .012, y - .030, .070), h(x * 2.0 - .010, y - .008, .070 - L * .45)], [b * .6, b, b * .75, .0006], F['haar'], m, .4))
    # Schutzbrille in die Stirn geschoben, Funkgerät am linken Ohr
    for s in (-1, 1):
        a = h(s * .031, -.040, .086); n = (a - m).normalized(); o.append(drehteil('brille', [(.012, -.006), (.026, -.006), (.029, .004), (.026, .016), (.021, .018)], a, n, F['kupfer'], 32, winkel=80)); o.append(drehteil('linse', [(.022, .010), (.014, .016), (0, .018)], a, n, F['glas'], 32, winkel=80))
    o.append(glied('brillenband', [h(s * math.sin(w) * .090, .078 - math.cos(w) * .112, .074 - .010 * math.cos(w)) for s, w in [(1, w) for w in np.linspace(.62, 2 * math.pi - .62, 26)]], [(.0045, .012)] * 26, F['gummi'], oben=(0, 0, 1), ecken=10, teil=2))
    o.append(kugelform('ohrhoerer', h(.084, .080, -.012), (.016, .027, .031), F['gelb'])); o.append(glied('mikro', [h(.092, .070, -.030), h(.090, .020, -.058), h(.062, -.018, -.068)], [.0030, .0026, .0026], F['gummi'], ecken=8, teil=5)); o.append(kugelform('mikrokopf', h(.060, -.020, -.068), (.007, .007, .006), F['gummi']))
    return o


def blitze(k, F):
    h = lambda n: V(*k.ort[n]); m = (h('middle_01_r') + h('index_03_r') + h('pinky_03_r')) / 3; f = [h(x + '_03_r') for x in ('thumb', 'index', 'middle', 'ring', 'pinky')]; R = (h('middle_03_r') - h('hand_r')).normalized(); kug = m + R * .095 + V(-.02, -.045, .02)
    kugelform('blitzkugel', kug, (.026, .026, .026), F['kern'], u=24, v=14)
    for x in f: bolzen(F, x + R * .015, kug, .0032, .16, 6, 0)
    for z, d in ((V(-.98, -.42, 1.98), .0085), (V(-.70, -.55, 2.12), .0070), (V(-1.05, -.30, 1.45), .0060), (V(-.52, -.60, 1.86), .0045)): bolzen(F, kug, z, d, .11, 12, 3)
    e, hh = h('lowerarm_r'), h('hand_r'); 
    for t in (.40, .70): p = e.lerp(hh, t); bolzen(F, p + V(-.05, -.03, 0), p + V(-.02, -.16, -.16 + .1 * t), .0030, .2, 7, 1)
    s = h('foot_l'); bolzen(F, V(.62, .02, .02), V(.95, -.25, .01), .004, .10, 8, 2)
    ld = bpy.data.lights.new('blitz', 'POINT'); ld.energy = 26; ld.color = (.62, .40, 1); ld.shadow_soft_size = .05; l = bpy.data.objects.new('blitz', ld); bpy.context.scene.collection.objects.link(l); l.location = kug + V(.03, -.10, .02)


def main():
    a = sys.argv[1:]; fein = 'fein' in a; S = os.environ.get('SCHMIER', '/tmp'); leeren(); F = stoffe(); k = koerper(); N = k.fein('body', 2); k.W2 = k.gewichte_fein('body', 2); P, Q, T = N
    hz = k.kopf['neck_01'][2]; hr = sum(k.W2[:, i] for i, n in enumerate(k.namen) if n[:4] in ('hand', 'inde', 'midd', 'ring', 'pink', 'thum') and n[-1] == 'r') - .5; hl = sum(k.W2[:, i] for i, n in enumerate(k.namen) if n[:4] in ('hand', 'inde', 'midd', 'ring', 'pink', 'thum') and n[-1] == 'l') - .5
    haut = np.where(np.abs(Q[:, 0]) < .14, Q[:, 2] - (hz - .045 + .30 * (Q[:, 1] - k.kopf['neck_01'][1])), -1)
    for n, g, m in (('haut', haut, 'haut'), ('hand_l', hl, 'gummi'), ('hand_r', hr, 'gummi'), ('anzug', np.minimum.reduce([-haut, -hl, -hr]), 'anzug')): p, q, t = schnitt(P, Q, T, g); netz(n, p, t, F[m])
    kleidung(k, N, F); masten(k, F); kopf(k, N, F); blitze(k, F); print({n: tuple(round(float(x), 2) for x in k.ort[n]) for n in ('head', 'hand_l', 'hand_r', 'foot_r', 'ball_r', 'foot_l', 'ball_l')})
    studio('2b4c8f', (0.45, 0.75, 1.0), (1.0, 0.72, 0.45), kraft=.62, umgebung=.36, licht_wand=.6); gr = (1040, 1300) if fein else (560, 700); pn = 40 if fein else 12; ans = [x for x in a if x in ('ganz', 'gesicht', 'hinten')] or ['ganz']; e = k.mit('head', k.punkt('joint-l-eye') * A(0, 1, 1))
    if 'ganz' in ans: foto(S + '/volta_ganz.png', (-.10, 0, 1.06), (-.22, -1, -.04), 6.2, 80, gr, pn)
    if 'gesicht' in ans: foto(S + '/volta_gesicht.png', tuple(e + A(-.03, 0, -.03)), (-.32, -1, .02), 3.0, 140, gr, pn)
    if 'hinten' in ans: foto(S + '/volta_hinten.png', (0, 0, 1.06), (.6, 1, .12), 3.2, 42, gr, pn)


if __name__ == '__main__':
    main()
