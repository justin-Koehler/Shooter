# The crashed car of "First Response" (Justin, 31 Dec, section 7): the red saloon of pkw.py with its front right corner folded into a lamp post.
# Builds bemalt/unfallwagen.glb and quelle/unfallplan.js:  python3 werkzeuge/fahrzeuge/wrack.py
# Nodes: karosse, haube, stossstange, tuer (driver door, hinge in the plan), sitze / sitze_kohle, airbag, kram, anhaenger, risse,
# spuren (skid marks, soot), truemmer, laterne. quelle/unfallauto.js shows them per damage state.
import json, math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import form, ausgabe, pkw as P
from form import *
from pkw import kasten, rohr, blech, drehkoerper, DUNKEL, CHROM

ROT, W = '#8a1c22', .93
glatt = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def ecke(x, z): return glatt(1.25, 2.4, x) * glatt(-.9, .85, z)   # how hard a point was hit: 0 .. 1 at the front right corner

def verbeule(p):
    """the crash as a map of space: the corner is pushed back and in, the sheet folds in big planes, the roof gives a little"""
    x, y, z = p[:, 0].copy(), p[:, 1].copy(), p[:, 2].copy(); k = ecke(x, z); falte = lambda q: np.abs((q % 1) * 2 - 1) - .5
    y += k * (.17 * falte(x * 1.9 + z * 1.1) + .05) * glatt(.3, .6, y); z += k * (-.16 + .1 * falte(x * 2.6 + y * 3)); x -= k * (.66 + .2 * falte(y * 2.4 - z * 1.7))
    y -= .045 * np.exp(-((p[:, 0] + .1) / .9) ** 2 - ((p[:, 2] - .45) / .8) ** 2) * glatt(1.25, 1.45, p[:, 1])
    z += .03 * np.exp(-((p[:, 0] - .5) / .25) ** 2 - ((p[:, 1] - .65) / .2) ** 2) * (p[:, 2] < -.6)   # the driver door is out of true
    return np.c_[x, y, z]

def beule(k):   # deform a finished mesh; normals follow by the local derivative, paint chips where it was hit
    P_, N, C, S, I = k; Q = verbeule(P_); e = 1e-3
    J = np.stack([(verbeule(P_ + np.eye(3)[i] * e) - verbeule(P_ - np.eye(3)[i] * e)) / (2 * e) for i in range(3)], 2)
    n = np.linalg.solve(np.transpose(J, (0, 2, 1)) + np.eye(3) * 1e-6, N[:, :, None])[:, :, 0]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    S = S.copy(); lack = S[:, 0] == LACK; S[lack, 1] = np.clip(S[lack, 1] + ecke(P_[lack, 0], P_[lack, 2]) * .9, 0, 1); return Q, n, C, S, I

def bewegt(k, m): P_, N, C, S, I = k; return P_ @ m[:3, :3].T + m[:3, 3], N @ m[:3, :3].T, C, S, I
def um(punkt, **k): x, y, z = punkt; return lage(x, y, z, **k) @ lage(-x, -y, -z)
def netz(fn): N = Netz(); fn(N); return N.fertig()
def zusammen(*k): n = np.cumsum([0] + [len(q[0]) for q in k]); return tuple(np.concatenate([q[i] for q in k]) for i in range(4)) + (np.concatenate([q[4] + n[j] for j, q in enumerate(k)]),)

# ---- parts that pkw() does not have
def haube(N, i):   # the bonnet, sprung up and folded across the middle
    H = i['H']; x0, x1 = 1.17, 2.22; knick = 1.72
    def h(x, z): x, z = np.asarray(x, float), np.asarray(z, float); return H(x, z) + .012 + np.where(x < knick, (x - x0) * .75, (knick - x0) * .75 - (x - knick) * .28) + (z / W + 1) * .09 * (x - x0)
    D = Decke(h, ul=sorted({x0, knick - .02, knick, knick + .02, x1, *np.linspace(x0, x1, 7)}), vl=[-.7, -.45, -.2, 0, .2, .45, .7])
    p = Polygon([(x0, -.78), (1.6, -.8), (x1, -.7), (x1 - .07, -.2), (x1 + .02, .3), (x1 - .16, .72), (1.6, .8), (x0, .78)])
    blech(N, D, p, ROT, LACK, fase=.02, tief=.05)
    blech(N, Decke(lambda x, z: h(x, z) - .035, D.ul, D.vl, vz=-1), p.buffer(-.03), '#241a20', MATT, fase=0, tief=0)
    for z in (-.3, .3): rohr(N, [(x0 + .05, float(h(x0 + .05, z)) - .05, z), (knick, float(h(knick, z)) - .06, z * .8), (x1 - .15, float(h(x1 - .15, z)) - .05, z * .7)], .018, '#35151a', MATT, 5)

def motor(N):
    kasten(N, 1.18, 2.2, .36, .42, -.72, .72, '#141219', MATT, .004)
    kasten(N, 1.4, 1.9, .42, .72, -.34, .26, '#565963', METALL, .06)
    for i in range(4): kasten(N, 1.45 + i * .11, 1.51 + i * .11, .72, .8, -.24, .18, '#777a83', METALL, .02)
    kasten(N, 1.3, 1.55, .42, .7, -.66, -.44, '#20222b', PLASTIK, .03); [drehkoerper(N, [(.028, 0), (.028, .05), (.001, .06)], 8, '#c3c6cb', METALL, 'y', ort=(x, .7, -.55)) for x in (1.36, 1.49)]
    kasten(N, 2.05, 2.14, .42, .76, -.55, .5, '#3a3c46', METALL, .01)
    for z in np.arange(-.5, .48, .09): kasten(N, 2.14, 2.155, .45, .73, z, z + .03, '#6d707a', METALL, .002)
    for pfad, farbe, r in (([(1.45, .72, -.3), (1.6, .96, -.45), (1.95, .8, -.5), (2.1, .7, -.3)], '#17151c', .04), ([(1.8, .7, .2), (1.95, .98, .35), (2.15, .84, .5), (2.22, .6, .62)], '#17151c', .035),
                            ([(1.34, .68, -.55), (1.3, .95, -.2), (1.45, .9, .3), (1.62, .7, .4)], '#b03028', .016), ([(1.5, .66, .2), (1.7, .84, .5), (2.0, .78, .42)], '#c9922a', .014)):
        rohr(N, pfad, r, farbe, GUMMI, 7)
    kasten(N, 1.55, 1.95, .5, .54, .34, .62, '#8a8d96', METALL, .006); rohr(N, [(1.9, .55, .4), (2.3, .72, .6)], .025, '#8a8d96', METALL, 6)

def rad(N, x, z, platt=False, kipp=0., quer=0.):   # wheels are baked in: one of them stands askew and flat
    d = 1 if z >= 0 else -1; yr = .36
    M = lage(x, yr - (.05 if platt else 0), z, rx=kipp, ry=(0 if d > 0 else math.pi) + quer)
    R = netz(lambda n: P.rad(n, yr, .24, 'kappe', '#c3c6cb')); P_, Nn, C, S, I = bewegt(R, M)
    if platt: unten = P_[:, 1] < .1; P_ = P_.copy(); P_[unten, 1] = .012 + (P_[unten, 1] - .1) * .08 + .005; P_[unten, 2] += (P_[unten, 2] - z) * .45
    N.P.append(P_); N.N.append(Nn); N.C.append(C); N.S.append(S); N.I.append(I + N.n); N.n += len(P_)

def innenraum(N):   # seams, belts, dash details, cracked rear mirror
    for z, offen in ((-.38, True), (.38, False)):
        for q in (-.12, .12): rohr(N, [(-.16, .532, z + q), (.2, .532, z + q)], .005, '#c99a72', STOFF, 4)
        s = 1 if z > 0 else -1; a, b = (-.16, 1.14, s * .72), (.16, .56, s * .1)
        rohr(N, [a, ((a[0] + b[0]) / 2 + .06, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), b], .022, '#2b2a33', STOFF, 4); kasten(N, b[0] - .03, b[0] + .03, b[1] - .05, b[1] + .03, b[2] - .02, b[2] + .02, '#c3c6cb', METALL, .006)
    for z, r in ((-.5, .05), (-.26, .05)): drehkoerper(N, [(r, 0), (r * .8, .012), (.001, .012)], 14, '#ffb45a', LEUCHT, 'x', ort=(.77, .955, z))
    kasten(N, .76, .79, .86, .9, -.1, .12, '#7fe0c8', LEUCHT, .004)
    for a in (0, 2.1, 4.0): rohr(N, [(.318, 1.3, .02), (.318, 1.3 + .07 * math.sin(a), .02 + .11 * math.cos(a))], .0035, '#e8f4ff', SCHILD, 3)

def airbag(N):
    for x, y, z, r in ((.62, .9, -.38, .25), (.8, .86, .38, .22)):
        K = [(x + .02 * math.sin(i * 2.7), y + math.sin(i / 11 * 6.283) * r * (.9 + .15 * math.sin(i * 1.9)), z + math.cos(i / 11 * 6.283) * r) for i in range(11)]
        prisma(N, Polygon([(p[2] - z, p[1] - y) for p in K]), Ebene((x, y, z), (0, 0, 1), (-.35, 1, 0)), '#e9e2d2', STOFF, .03, .012)
        rohr(N, K, .018, '#d8d0c0', STOFF, 5, zu=True)

def kram(N):   # somebody's car: a coffee cup, a child's drawing, a folded jacket, a paper bag
    drehkoerper(N, [(.001, 0), (.035, 0), (.05, .12), (.054, .13)], 10, '#e8e0cc', KERAMIK, 'y', ort=(.5, .36, .2))
    kasten(N, .66, .78, 1.0, 1.006, .2, .42, '#f4efe0', MATT, .001); rohr(N, [(.68, 1.009, .24), (.72, 1.009, .3), (.69, 1.009, .36)], .006, '#3a7ad0', MATT, 4)
    kasten(N, -.75, -.3, .56, .68, -.15, .45, '#3a6a5a', STOFF, .06)
    kasten(N, -.6, -.34, .68, .9, -.6, -.36, '#b58a58', MATT, .02); rohr(N, [(-.47, .9, -.55), (-.47, 1.0, -.48), (-.47, .9, -.41)], .008, '#8a6238', MATT, 4)

def anhaenger(N):   # plush charm on the rear mirror; hangs from the origin, unfallauto.js swings it
    rohr(N, [(0, 0, 0), (0, -.11, 0)], .004, DUNKEL, PLASTIK, 3)
    for y, z, r in ((-.15, 0, .045), (-.215, 0, .036), (-.12, -.034, .016), (-.12, .034, .016)):
        drehkoerper(N, [(.001, -r), (r * .8, -r * .65), (r, 0), (r * .8, r * .65), (.001, r)], 8, '#f0a83c', STOFF, 'y', ort=(0, y, z))
    for z in (-.016, .016): kasten(N, .04, .05, -.15, -.138, z - .006, z + .006, DUNKEL, PLASTIK, .002)

def spiegel_lose(N):   # the right mirror hangs by its cable
    a = (.84, .98, W - .04); rohr(N, [a, (.9, .9, W + .09), (.86, .74, W + .1), (.9, .62, W + .08)], .008, '#17151c', GUMMI, 5)
    m = lage(.9, .56, W + .09, rx=1.2, rz=.5); N.an(m, lambda: (kasten(N, -.07, .06, -.07, .07, -.1, .1, ROT, LACK, .035), kasten(N, -.076, -.066, -.055, .055, -.085, .085, '#8fa9b8', METALL, .004)))

def risse(N, i):   # big drawn cracks on the windscreen: a star with rings, on the passenger side
    K = i['K']; r = random.Random(7); mitte = np.array([5.5, .5])
    def strich(pts, b=.011):
        t, h = np.array(pts).T; p = K.P(t, h); n = np.cross(K.P(t + .02, h) - p, K.P(t, h + .02) - p); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= np.sign(n[:, 1:2])
        rohr(N, p + n * .012, b * .55, '#eef6ff', SCHILD, 3)
    arme = []
    for k in range(9):
        a = k / 9 * 6.283 + r.uniform(-.25, .25); lang = r.uniform(.3, .62); pts = [mitte + np.array([math.cos(a) * 1.0, math.sin(a) * .36]) * q + [r.uniform(-.04, .04), r.uniform(-.018, .018)] for q in np.linspace(0, lang, 5)]
        pts = [np.array([np.clip(t, 3.9, 6.15), np.clip(h, .16, .88)]) for t, h in pts]; strich(pts); arme.append(pts)
    for ring in (1, 3):
        for a, b in zip(arme, arme[1:] + arme[:1]):
            if r.random() < .75: strich([a[ring], (a[ring] + b[ring]) / 2 * .93 + mitte * .07, b[ring]], .008)

def laterne(N):   # what stopped the car
    x, z = 2.16, .72
    drehkoerper(N, [(.2, 0), (.2, .08), (.13, .14), (.11, .3)], 10, '#2c4a4e', LACK, 'y', ort=(x, 0, z))
    rohr(N, [(x, .2, z), (x - .02, .75, z - .02), (x + .14, 1.3, z + .03), (x + .5, 2.5, z + .14), (x + .95, 3.7, z + .26), (x + 1.05, 3.95, z + .1), (x + 1.0, 3.9, z - .35)], .075, '#2c4a4e', LACK, 8)
    kasten(N, x + .84, x + 1.16, 3.66, 3.9, z - .62, z - .3, '#2c4a4e', LACK, .06); kasten(N, x + .89, x + 1.11, 3.6, 3.67, z - .57, z - .35, '#ffd890', LEUCHT, .02)

def truemmer(N):
    r = random.Random(3)
    for i in range(90):   # glass and lamp splinters round the corner
        a = r.uniform(-1.2, 2.2); d = r.uniform(.15, 1.7) ** 1.3; x, z = 2.05 + math.cos(a) * d * .9, .75 + math.sin(a) * d; s = r.uniform(.018, .06)
        farbe = r.choice(['#bfe8f4', '#9fd4e8', '#e8fbff', '#bfe8f4', '#ff9a2e' if d < .8 else '#bfe8f4'])
        pts = [(x + math.cos(q) * s * r.uniform(.4, 1.3), .006 + r.uniform(0, .02), z + math.sin(q) * s * r.uniform(.4, 1.3)) for q in (0, 2.2, 4.3)]
        N.dazu(pts, [(0, 1, 0)] * 3, [(0, 1, 2)], farbe, SCHILD if r.random() < .12 else METALL, ton=r.uniform(.8, 1.2))
    for x, z, gier, l, farbe, stoff in ((2.7, .2, .7, .42, ROT, LACK), (2.3, 1.55, 2.2, .3, '#3a3742', PLASTIK), (1.5, 1.75, 1.1, .2, CHROM, METALL), (3.0, 1.1, .2, .26, ROT, LACK), (2.75, -.5, 2.8, .16, CHROM, METALL)):
        N.an(lage(x, .03, z, ry=gier, rz=.1), lambda: prisma(N, Polygon([(-l / 2, -.05), (-l * .1, -.09), (l / 2, -.03), (l * .28, .03), (l * .4, .1), (-l * .2, .06), (-l * .42, .09)]), Ebene((0, 0, 0), (1, 0, 0), (0, 0, -1)), farbe, stoff, .03, .01))
    N.an(lage(1.0, .035, 1.85, rx=math.pi / 2, rz=.1), lambda: drehkoerper(N, [(.24, -.01), (.23, .02), (.1, .035), (.001, .035)], 18, CHROM, METALL, 'z'))
    N.an(lage(-1.25, 0, -1.75, ry=.5), lambda: (kasten(N, -.18, .18, 0, .34, -.11, .11, '#b58a58', MATT, .03), rohr(N, [(-.09, .34, 0), (0, .45, 0), (.09, .34, 0)], .012, '#8a6238', MATT, 4)))
    for x, z, f_ in ((-1.0, -1.95, '#e8622a'), (-.85, -1.75, '#e8622a'), (-1.45, -2.05, '#7ab648')): drehkoerper(N, [(.001, 0), (.05, .03), (.062, .065), (.045, .11), (.001, .12)], 10, f_, KERAMIK, 'y', ort=(x, 0, z))

def spuren(N):   # skid marks that swerve into the post, and soot under the engine bay (painted shadow: strength in the wear channel)
    for z0 in (-.78, .7):
        xs = np.linspace(-9, -1.55, 24); mitte = z0 - .9 * glatt(.0, 1, (-1.55 - xs) / 7.45); st = .95 * glatt(-9, -5, xs)
        P_ = np.array([(x, .008, m + s) for x, m in zip(xs, mitte) for s in (-.11, .11)]); I = [t for i in range(23) for t in ((2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2))]
        N.dazu(P_, [(0, 1, 0)] * len(P_), I, '#14101a', SCHATTEN, rand=np.repeat(st, 2))
    n = 28; P_ = [(1.9, .007, .5)] + [(1.9 + math.cos(a) * (1.1 + .25 * math.sin(a * 5)), .007, .5 + math.sin(a) * (.85 + .2 * math.sin(a * 3))) for a in np.linspace(0, 6.283, n)]
    N.dazu(P_, [(0, 1, 0)] * len(P_), [(0, i, i + 1) for i in range(1, n)], '#14101a', SCHATTEN, rand=[.9] + [0] * n)

def bau():

    form.STUFE = 0; NT, NS, NB = Netz(), Netz(), Netz(); N = Netz()
    i = P.pkw(N, farbe=ROT, stoss='#3a3742', sitzf='#8f5a46', nr='BK 4K09', auf={1: 0.}, wrack=dict(tuer=NT, sitze=NS, stoss=NB))
    for s in (1, -1):
        for x in (-1.5, 1.55):
            if x > 0 and s > 0: rad(N, 1.55, .86, platt=True, kipp=.24, quer=-.42)
            else: rad(N, x, s * .81)
    motor(N); innenraum(N)
    x0 = i['rad']
    teile = {'karosse': beule(N.fertig()), 'haube': beule(netz(lambda n: haube(n, i))), 'tuer': beule(NT.fertig()), 'sitze': NS.fertig(),
             # the bumper is torn off on the right and hangs on its left end
             'stossstange': bewegt(beule(NB.fertig()), um((2.35, .45, -.8), rx=.24, ry=-.2, rz=-.04)),
             'airbag': netz(airbag), 'kram': netz(kram), 'anhaenger': netz(anhaenger), 'risse': beule(netz(lambda n: risse(n, i))),
             'laterne': netz(laterne), 'truemmer': netz(truemmer), 'spuren': netz(spuren)}
    teile['karosse'] = zusammen(teile['karosse'], netz(spiegel_lose))
    def kohle(n):   # what is left of the seats: tube frames and springs
        for x, z, b, h in ((-.0, -.38, .46, .62), (-.0, .38, .46, .62), (-.95, 0, 1.15, .55)):
            for s in (-b / 2, b / 2): rohr(n, [(x + .25, .42, z + s), (x - .2, .42, z + s), (x - .34, .46 + h, z + s)], .018, '#2a2422', METALL, 5)
            rohr(n, [(x - .34, .46 + h, z - b / 2), (x - .34, .46 + h, z + b / 2)], .018, '#2a2422', METALL, 5)
            for k in range(5): rohr(n, [(x - .2 + k * .1, .43 + .02 * (k % 2), z - b / 2), (x - .2 + k * .1, .43 + .02 * (k % 2), z + b / 2)], .007, '#4a3a32', METALL, 4)
    teile['sitze_kohle'] = netz(kohle)
    auto = [teile[k] for k in ('karosse', 'haube', 'tuer', 'stossstange', 'sitze')]
    for k in teile:
        if k not in ('anhaenger', 'spuren'): teile[k] = ausgabe.verdeckung(teile[k], auto, 0.)
    ausgabe.schreibe(teile, ausgabe.WURZEL + '/bemalt/unfallwagen.glb')
    r2 = lambda p: [round(float(v), 2) for v in verbeule(np.array([p], float))[0]]
    plan = dict(tuer=[1.0, 0, -W], anhaenger=[.3, 1.27, 0], ansatz=dict(motorraum=r2((1.75, .75, .1)), haube=r2((1.7, 1.3, 0)), windschutzscheibe=r2((.8, 1.25, 0))))
    open(ausgabe.WURZEL + '/quelle/unfallplan.js', 'w').write('// Written by werkzeuge/fahrzeuge/wrack.py. Car space: front +x, right +z, metres. tuer: hinge of the driver door.\nexport const UNFALL = ' + json.dumps(plan) + ';\n')
    print({k: len(v[4]) for k, v in teile.items()}, plan, os.path.getsize(ausgabe.WURZEL + '/bemalt/unfallwagen.glb'))

if __name__ == '__main__': bau()
