"""BUTTON, der lebende Teddy (doku/die-erwachten.md): Figur als weiche Abstandsfunktion modelliert, vernetzt, gewichtet.
  pip install numpy scipy scikit-image fast-simplification
  python3 werkzeuge/figuren/button.py            schreibt modelle/button.fig, danach npm run bauen
Blick nach +z, Füße y = 0, Höhe 2,35 m, links = +x. Knochen ohne Ruhedrehung. Aufbau der Datei: quelle/buttonform.js.
netze: koerper (Fell, mit Feldern für Farbgrenze, Naht und Haarlänge), arme (feiner, für die Ego-Sicht), kram (Garn, Knopf,
Nase, Perlen), stoff (Flicken und Schal, UV in den Stoffbogen aus buttonstoff.js), watte (drei Bäusche)."""
import json, os, sys
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

RNG = np.random.default_rng(9)
HIER = os.path.dirname(os.path.abspath(__file__))
A = lambda *x: np.array(x, float)
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# ---------------------------------------------------------------- Knochen (Welt in Bindehaltung)
SCHULTER, ELLE, HAND_, KNOECHEL_, DAUMEN_ = A(.50, 1.35, .0), A(.77, 1.06, .035), A(.955, .845, .07), A(1.075, .705, .09), A(1.0, .81, .215)
# Arme in der Bindehaltung vom Körper abgespreizt: sonst verschmilzt der Unterarm mit der Seite und die Haut reißt beim Heben mit
_w = np.radians(26); _R = np.array([[np.cos(_w), -np.sin(_w), 0], [np.sin(_w), np.cos(_w), 0], [0, 0, 1]]); ELLE, HAND_, KNOECHEL_, DAUMEN_ = [SCHULTER + _R @ (q - SCHULTER) for q in (ELLE, HAND_, KNOECHEL_, DAUMEN_)]
KN = {'huefte': (None, A(0, .62, 0)), 'rumpf': ('huefte', A(0, .74, 0)), 'kopf': ('rumpf', A(0, 1.52, .02)),
      'ohr_l': ('kopf', A(.35, 2.05, 0)), 'ohr_r': ('kopf', A(-.35, 2.05, 0)), 'auge': ('kopf', A(-.222, 1.925, .41)), 'braue': ('kopf', A(-.19, 2.02, .4)), 'kreuz': ('kopf', A(.225, 1.92, .41))}
for n, s in (('l', 1), ('r', -1)):
    m = A(s, 1, 1)
    KN |= {f'arm_{n}': ('rumpf', SCHULTER * m), f'unterarm_{n}': (f'arm_{n}', ELLE * m), f'hand_{n}': (f'unterarm_{n}', HAND_ * m), f'finger_{n}': (f'hand_{n}', KNOECHEL_ * m), f'daumen_{n}': (f'hand_{n}', DAUMEN_ * m),
           f'bein_{n}': ('huefte', A(.3, .6, 0) * m), f'fuss_{n}': (f'bein_{n}', A(.375, .2, .02) * m)}
for q in 'ab':
    for i in range(3): KN[f'schal_{q}{i}'] = ('rumpf' if i == 0 else f'schal_{q}{i-1}', None)
NAMEN = list(KN)

# ---------------------------------------------------------------- Bausteine
def ell(p, c, r): q = p - c; a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / (np.asarray(r) ** 2), axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
def kegel(p, a, b, ra, rb): d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def hasch(i): q = np.sin(i @ A(127.1, 311.7, 74.7)) * 43758.5453; return q - np.floor(q)
def rausch(p):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); s = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1): s = s + hasch(i + A(x, y, z)) * (f[..., 0] if x else 1 - f[..., 0]) * (f[..., 1] if y else 1 - f[..., 1]) * (f[..., 2] if z else 1 - f[..., 2])
    return s
glatt = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def drehung(ax, w): ax = norm(np.asarray(ax, float)); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(w) * K + (1 - np.cos(w)) * K @ K

# Hand: Achse entlang des Arms, Breite nach vorn (Daumen), Fläche zum Körper
ARMD = norm(KNOECHEL_ - ELLE); HB = norm(A(0, 0, 1) - ARMD * ARMD[2]); HF = np.cross(ARMD, HB)   # HF zeigt nach innen (Handfläche)
if HF[0] > 0: HF = -HF
GR = 1.17   # Größe der Tatzen
def handlokal(p): q = (p - HAND_) / GR; return np.stack([q @ ARMD, q @ HB, q @ HF], -1)

def teile(p):
    """Abstände je Körperteil, für Form und Knochengewichte. p gespiegelt auf x >= 0, seite: Vorzeichen"""
    s = np.where(p[..., 0] >= 0, 1., -1.); q = p * np.stack([s, np.ones_like(s), np.ones_like(s)], -1); T = {}
    T['rumpf'] = smin(ell(p, A(0, .92, .05), A(.63, .52, .55)), ell(p, A(0, 1.27, -.01), A(.5, .37, .39)), .16)
    k = smin(ell(p, A(0, 1.835, .03), A(.5, .41, .41)), ell(q, A(.2, 1.68, .16), A(.27, .23, .24)), .12)          # Schädel, Backen
    T['kopf'] = smin(k, ell(p, A(0, 1.715, .37), A(.235, .185, .2)), .05)
    o = q - A(.415, 2.15, -.0); w = .5; o2 = np.stack([o[..., 0] * np.cos(w) - o[..., 1] * np.sin(w), o[..., 0] * np.sin(w) + o[..., 1] * np.cos(w), o[..., 2]], -1)   # Ohr nach außen gekippt
    ohr = ell(o2, A(0, 0, 0), A(.2, .205, .1)); ohr = np.maximum(ohr, -(ell(o2, A(0, .015, .125), A(.135, .14, .085)))); T['ohr'] = ohr
    # links abgerissen: die obere äußere Hälfte fehlt, der Rand ist ausgefranst
    schnitt = (o2 @ norm(A(.62, .78, 0))) - .06 - .018 * np.sin(o2[..., 0] * 44 + 1) - .035 * (rausch(p * 26) - .5) * 2
    T['ohr'] = np.where(s > 0, np.maximum(ohr, schnitt), ohr)
    T['arm'] = kegel(q, SCHULTER, ELLE, .205, .2)
    T['unterarm'] = kegel(q, ELLE, HAND_, .2, .19)
    h = handlokal(q)
    T['hand'] = GR * ell(h, A(.075, 0, 0), A(.2, .215, .15))
    f = [kegel(h, A(.15, z * .95, .0), A(.285 - .03 * abs(z) / .13, z * 1.22, .015), .1, .086) for z in (-.128, 0, .128)]
    T['finger'] = GR * smin(smin(f[0], f[1], .022), f[2], .022)
    T['daumen'] = GR * kegel(h, A(.0, .13, .03), A(.1, .275, .055), .09, .075)
    b = q - A(.27, .6, 0)
    T['bein'] = smin(kegel(q, A(.3, .6, 0), A(.375, .26, .01), .305, .265), ell(q, A(.39, .36, .0), A(.285, .18, .285)), .06)
    fu = smin(ell(q, A(.4, .16, .14), A(.285, .215, .4)), ell(q, A(.405, .16, .32), A(.28, .22, .25)), .06); T['fuss'] = np.maximum(fu, .012 - q[..., 1])
    return T, s, q, h

BX, BY = .43, .485   # heller Bauch
def felder(p, T=None):
    """creme: Abstand zur Grenze der hellen Stoffe (innen > 0); naht: Abstand zur Naht in der Fläche, mit Vorzeichen; mn: gilt sie hier"""
    T, s, q, h = teile(p) if T is None else T
    n = np.full(p.shape[:-1], -.12); x, y, z = p[..., 0], p[..., 1], p[..., 2]
    arm = np.minimum.reduce([T['unterarm'], T['hand'], T['finger'], T['daumen'], T['arm']]); bein = np.minimum(T['bein'], T['fuss'])
    bauch = (1 - np.sqrt((x / BX) ** 2 + ((y - .93) / BY) ** 2)) * BX; bauch = np.where((z > .0) & (T['rumpf'] < arm) & (y < 1.5) & (T['rumpf'] < T['kopf']), bauch, -.12)
    bauch = np.where(T['rumpf'] < bein + .0, bauch, np.minimum(bauch, -.03))
    schn = np.where(T['kopf'] < T['rumpf'], .243 - np.linalg.norm((p - A(0, 1.695, .42)) * A(1, 1.14, .8), axis=-1), -.12)
    ein = h[..., 2] > .03
    pad = .118 - np.linalg.norm((h[..., :2] - A(.05, -.005)) * A(1.02, .93), axis=-1)
    for zz in (-.15, 0, .15): pad = np.maximum(pad, .062 - np.linalg.norm((h[..., :2] - A(.262 - .02 * abs(zz) / .15, zz)) * A(.82, 1.05), axis=-1))
    pad = np.where(ein & (arm < T['rumpf']) & (h[..., 0] > -.12), pad, -.12)
    kappe = np.where((T['fuss'] < T['bein']), z - .23, -.12)
    creme = np.clip(np.maximum.reduce([n, bauch, schn, pad, kappe]), -.12, .12)
    # Nähte: Mitte über Kopf und Rücken, hinten an Armen, vorn und außen an Beinen
    mitte = x; mn = np.where((T['kopf'] < T['rumpf']), glatt(1.78, 1.86, y) * np.where(z > .2, 1, 1), glatt(.02, -.1, z)) * glatt(.2, .12, np.abs(x)) * (np.minimum(arm, bein) > .02)
    mn = mn * (T['ohr'] > .03)
    armn = h[..., 1] + .02; am = (h[..., 2] < 0) * glatt(-.62, -.5, h[..., 0]) * glatt(.02, -.06, h[..., 0]) * (T['rumpf'] > .03) * glatt(.12, .07, np.abs(armn))
    beinn = q[..., 0] - .43; bm = (z > .05) * glatt(.2, .27, y) * glatt(.62, .52, y) * (T['rumpf'] > .02) * glatt(.12, .07, np.abs(beinn))
    ist_arm = arm < T['rumpf']; ist_bein = (bein < T['rumpf']) & ~ist_arm
    naht = np.where(ist_arm, armn, np.where(ist_bein, beinn, mitte)); mask = np.where(ist_arm, am, np.where(ist_bein, bm, mn))
    return creme, np.clip(naht, -.12, .12), np.clip(mask, 0, 1)

def form(p, fein=True):
    U = teile(p); T, s, q, h = U
    arm = smin(T['arm'], T['unterarm'], .05); arm = smin(arm, T['hand'], .035); arm = smin(arm, T['finger'], .028); arm = smin(arm, T['daumen'], .03)
    bein = smin(T['bein'], T['fuss'], .035)
    d = smin(T['rumpf'], bein, .035); d = smin(d, arm, .04); d = smin(d, smin(T['kopf'], T['ohr'], .03), .03)
    if fein:
        nah = np.abs(d) < .06; pn = p[nah]; Tn = {k: v[nah] for k, v in T.items()}; dn = d[nah]
        cr, na, mn = felder(pn, (Tn, s[nah], q[nah], h[nah]))
        dn = dn - .022 * (rausch(pn * 4.2 + 7) - .5) - .01 * (rausch(pn * 11 + 3) - .5)                                      # Füllung sitzt ungleich
        dn = dn + .013 * np.exp(-(cr / .013) ** 2) + .015 * mn * np.exp(-(na / .013) ** 2) - .006 * mn * np.exp(-((np.abs(na) - .04) / .025) ** 2)   # Naht eingezogen, daneben bauscht es
        # Stofffalten, wo etwas drückt: Achsel, Leiste, Hals, Ellenbeuge
        falt = lambda ab, w, k, ph: np.exp(-(ab / w) ** 2) * np.sin(k + ph)
        arn = np.minimum(Tn['arm'], Tn['unterarm']); be = Tn['bein']
        dn = dn + .008 * falt(np.abs(Tn['rumpf'] - arn), .1, (pn[..., 1] * 70 + np.abs(pn[..., 0]) * 40), 0) * (pn[..., 1] < 1.45) * glatt(.2, .1, arn)
        dn = dn + .008 * falt(np.abs(Tn['rumpf'] - be), .09, (np.abs(pn[..., 0]) * 75 - pn[..., 1] * 30), 1) * glatt(.42, .52, pn[..., 1])
        dn = dn + .007 * falt(np.abs(Tn['arm'] - Tn['unterarm']), .07, (h[nah][..., 0] * 95 + 2 * rausch(pn * 9)), 0)
        dn = dn + .007 * falt(np.abs(Tn['bein'] - Tn['fuss']), .07, pn[..., 1] * 95 + 3 * rausch(pn * 8), 0)
        # der Riss am Bauch, rechts unten: klafft
        r = pn - A(-.37, .72, .36); rl = r @ norm(A(.28, 1, .1)); rq = r @ norm(A(1, -.28, .4)); dn = dn + .05 * np.exp(-(rq / .02) ** 2) * np.exp(-(rl / .085) ** 4) * (pn[..., 2] > .1)
        d = d.copy(); d[nah] = dn
    return d

def in_teilen(f, p, n=400000): return np.concatenate([np.atleast_1d(f(p[i:i + n])) for i in range(0, len(p), n)])
def grad(p, e=.004, f=form): g = np.stack([in_teilen(f, p + A(*(e * (i == k) for k in range(3)))) - in_teilen(f, p - A(*(e * (i == k) for k in range(3)))) for i in range(3)], -1); return norm(g)
def auf(p, n=10, f=form):
    p = np.array(p, float).reshape(-1, 3)
    for _ in range(n): p = p - .9 * in_teilen(f, p)[:, None] * grad(p, f=f)
    return p

def netz(f, lo, hi, v, ziel):
    ax = [np.arange(lo[i], hi[i] + v, v) for i in range(3)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = in_teilen(f, g.reshape(-1, 3)).reshape(g.shape[:3])
    P, F, _, _ = marching_cubes(d, 0); P = P * v + A(*lo); F = F[:, ::-1]
    if ziel and len(F) > ziel: P, F = fast_simplification.simplify(P.astype(np.float32), F.astype(np.int32), target_count=ziel, agg=3)
    P = np.array(P, float); F = np.array(F, int); a = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); n = grad(P.mean(0)[None] * 0 + P[F].mean(1), f=f)
    if (a * n).sum() < 0: F = F[:, ::-1]
    return P, F

# ---------------------------------------------------------------- Gewichte
def gewichte(p, tau=.03):
    T, s, q, h = teile(p); L = np.full((len(p), len(NAMEN)), 9.); ix = NAMEN.index
    def setz(n, d): L[:, ix(n)] = np.minimum(L[:, ix(n)], d)
    setz('rumpf', T['rumpf']); setz('huefte', T['rumpf'] + .25 * glatt(.5, .8, p[:, 1])); setz('kopf', T['kopf'])
    for n, v in (('l', 1), ('r', -1)):
        w = np.where(s == v, 0, 9)
        for t in ('ohr', 'arm', 'unterarm', 'hand', 'finger', 'daumen', 'bein', 'fuss'): setz(f'{t}_{n}', T[t] + w)
    L = L - L.min(1, keepdims=True); W = np.exp(-(L / tau) ** 1.3); W[W < .02] = 0
    k = np.argsort(-W, 1)[:, :4]; g = np.take_along_axis(W, k, 1); return k, g / g.sum(1, keepdims=True)
fest = lambda n, bone: (lambda n: (np.tile([NAMEN.index(bone), 0, 0, 0], (n, 1)), np.tile([1., 0, 0, 0], (n, 1))))(n if np.ndim(n) == 0 else len(n))

# ---------------------------------------------------------------- Haut mit allen Feldern
def haut(P, F):
    N = grad(P, .006); cr, na, mn = felder(P); T, s, q, h = teile(P); ao = np.zeros(len(P))
    for a, w in ((.03, .3), (.07, .3), (.14, .25), (.25, .15)): ao += w * np.clip(1 - in_teilen(lambda x: form(x, False), P + N * a) / a, 0, 1)
    ao = np.clip(1 - 1.05 * ao, 0, 1); unten = glatt(-.2, -.95, N[:, 1])
    ton = 1 + .16 * (rausch(P * 3.1) - .5) + .14 * (rausch(P * 9) - .5)                                                # Pinsel: ungleich ausgeblichen
    dunkel = A(.36, .24, .34); farbe = dunkel + (1 - dunkel) * (ao ** 1.1)[:, None]; farbe = farbe * ton[:, None] * (1 - .22 * unten)[:, None]
    ohrinnen = (T['ohr'] < T['kopf'] - .01) & (N[:, 2] > .55) & (np.abs(P[:, 2]) < .07); farbe[ohrinnen] *= A(.62, .5, .45)
    schmutz = glatt(.22, .02, P[:, 1]) * (.5 + .5 * rausch(P * 14)); farbe *= 1 - .3 * schmutz[:, None] * A(.8, 1, 1)
    # Strich des Fells: am Körper hinab, am Kopf von der Nase weg
    R = np.tile(A(0, -1, 0), (len(P), 1)) + .7 * np.stack([P[:, 0], 0 * ao, P[:, 2] * .4], -1); ko = np.minimum(T['kopf'], T['ohr']) < T['rumpf']; R[ko] = norm(P[ko] - A(0, 1.78, .56)); am = np.minimum.reduce([T['arm'], T['unterarm'], T['hand'], T['finger'], T['daumen']]) < T['rumpf']; R[am] = ARMD * np.stack([s[am], 1 + 0 * s[am], 1 + 0 * s[am]], -1) + A(0, -.25, 0)
    R += .9 * np.stack([rausch(P * 5 + 11 * i) - .5 for i in range(3)], -1); K = norm(R - N * (R * N).sum(1, keepdims=True))
    lang = .036 + .016 * (rausch(P * 6 + 5) - .3); lang = np.where(cr > 0, .013, lang); pad = (cr > 0) & am; lang = np.where(pad, .004, lang)
    lang = lang * (.25 + .75 * glatt(.0, .02, np.abs(cr))) * (1 - .8 * mn * np.exp(-(na / .014) ** 2)); lang = np.where((T['fuss'] < .03) & (P[:, 1] < .03), .002, lang); lang = np.where((ko) & (P[:, 2] > .3), lang * .6, lang)
    k, g = gewichte(P); return dict(pos=P, nor=N, kamm=K, ton=np.clip(farbe, 0, 1.4) / 1.4, feld=np.stack([cr / .125, na / .125, mn, lang / .06], -1), si=k, sg=g, idx=F)

# ---------------------------------------------------------------- Garn, Knopf, Nase, Perlen
class Kram:
    def __init__(s): s.l = []
    def dazu(s, P, F, farbe, rau, haut, N=None, uv=None):
        P = np.asarray(P, float); F = np.asarray(F, int)
        if N is None:
            fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
            for i in range(3): np.add.at(N, F[:, i], fn)
            N = norm(N)
        c = np.array([int(farbe[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2 if isinstance(farbe, str) else farbe
        s.l.append((P, F, N, np.tile(c, (len(P), 1)) if np.ndim(c) == 1 else c, np.full(len(P), rau), haut[0], haut[1], np.zeros((len(P), 2)) if uv is None else uv))
    def rohr(s, bahn, r, farbe, rau, haut, seiten=5, spitz=True):
        B = np.asarray(bahn, float); n = len(B); t = norm(np.gradient(B, axis=0)); u = norm(np.cross(t, A(.31, .87, .39))); v = np.cross(t, u); w = np.arange(seiten) / seiten * 2 * np.pi; R = np.full(n, r, float) if np.ndim(r) == 0 else np.asarray(r, float)
        if spitz: R = R.copy(); R[[0, -1]] *= .35
        ring = np.cos(w)[None, :, None] * u[:, None] + np.sin(w)[None, :, None] * v[:, None]; P = (B[:, None] + R[:, None, None] * ring).reshape(-1, 3); F = []
        for i in range(n - 1):
            for j in range(seiten): a, b = i * seiten + j, i * seiten + (j + 1) % seiten; F += [[a, b, a + seiten], [b, b + seiten, a + seiten]]
        P = np.vstack([P, B[0], B[-1]]); m = len(P)
        for j in range(seiten): F += [[m - 2, (j + 1) % seiten, j], [m - 1, (n - 1) * seiten + j, (n - 1) * seiten + (j + 1) % seiten]]
        N = np.vstack([ring.reshape(-1, 3), -t[:1], t[-1:]]); h = haut(P) if callable(haut) else haut; s.dazu(P, F, farbe, rau, h, N)
    def dreh(s, prof, M, o, farbe, rau, haut, n=28):   # Drehkörper um die lokale z-Achse
        prof = np.asarray(prof, float); w = np.arange(n) / n * 2 * np.pi; P = np.stack([prof[:, None, 0] * np.cos(w), prof[:, None, 0] * np.sin(w), np.repeat(prof[:, 1:2], n, 1)], -1).reshape(-1, 3); F = []
        for i in range(len(prof) - 1):
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; F += [[a, b, a + n], [b, b + n, a + n]]
        s.dazu(P @ M.T + o, F, farbe, rau, haut(len(P)) if callable(haut) else haut)
    def fertig(s):
        P, F, N, C, R, k, g, uv = [], [], [], [], [], [], [], []; n = 0
        for q in s.l: P.append(q[0]); F.append(q[1] + n); N.append(q[2]); C.append(q[3]); R.append(q[4]); k.append(q[5]); g.append(q[6]); uv.append(q[7]); n += len(q[0])
        return dict(pos=np.vstack(P), nor=np.vstack(N), farbe=np.column_stack([np.vstack(C) ** (1 / 2.2), np.concatenate(R)]), uv=np.vstack(uv), si=np.vstack(k), sg=np.vstack(g), idx=np.vstack(F))

def rahmen(n, hoch=A(0, 1, 0)): z = norm(n); x = norm(np.cross(hoch, z)); return np.stack([x, np.cross(z, x), z], 1)
def stiche(k, bahn, farbe, abstand=.05, lang=.056, r=.0062, zu=False, schief=.25, garn=gewichte):
    """Stiche quer über eine Bahn auf der Oberfläche, von Hand: jeder etwas anders"""
    B = auf(bahn); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(B, axis=0), axis=1))]); n = max(1, int(l[-1] / abstand)); st = (np.arange(n) + .5) / n * l[-1] + RNG.normal(0, abstand * .1, n)
    M = np.stack([np.interp(st, l, B[:, i]) for i in range(3)], -1); M2 = np.stack([np.interp(st + .01, l, B[:, i]) for i in range(3)], -1); M1 = np.stack([np.interp(st - .01, l, B[:, i]) for i in range(3)], -1)
    N = grad(M, .012); t = norm(M2 - M1); q = norm(np.cross(N, t)); q = norm(q + t * RNG.normal(0, schief, n)[:, None])
    for i in range(n):
        L = lang * RNG.uniform(.8, 1.2) / 2; e = auf(np.stack([M[i] - q[i] * L, M[i] + q[i] * L]), 6); mi = M[i] + N[i] * .016; P = np.stack([e[0] - N[i] * .006, e[0] * .75 + mi * .25 + N[i] * .009, mi, e[1] * .75 + mi * .25 + N[i] * .009, e[1] - N[i] * .006])
        k.rohr(P, r * RNG.uniform(.85, 1.15), farbe, .75, garn, 4)
GARN, HELL = '#2f1c14', '#c99a5c'

def baue_kram():
    k = Kram(); bogen = lambda a, b, n: np.linspace(a, b, n)
    # Bauchnaht (unten rechts klafft sie: dort fehlen Stiche), Kopfnaht, Rückennaht
    w = bogen(np.radians(-28), np.radians(212), 90); stiche(k, np.stack([BX * np.cos(w), .93 + BY * np.sin(w), .48 + 0 * w], -1) * A(1, 1, 1), GARN, .062)
    w = bogen(np.radians(62), np.radians(196), 60); stiche(k, np.stack([0 * w, 1.835 + .43 * np.sin(w), .03 + .43 * np.cos(w)], -1), GARN, .056)
    y = bogen(1.42, .62, 50); stiche(k, np.stack([0 * y, y, -.42 + 0 * y], -1), GARN, .058)
    for s in (1, -1):
        m = A(s, 1, 1)
        a = bogen(-.5, -.06, 30); stiche(k, (HAND_ + GR * a[:, None] * ARMD - .02 * HB - .2 * HF) * m, GARN, .058)
        y = bogen(.56, .27, 24); stiche(k, np.stack([.43 + 0 * y, y, .3 + 0 * y], -1) * m, GARN, .055)
        w = bogen(0, 2 * np.pi, 80); stiche(k, np.stack([.4 + .275 * np.cos(w), .055 + 0 * w, .19 + .42 * np.sin(w) * (1 - .06 * np.cos(w))], -1) * m, GARN, .07, .062)          # Sohle
        w = bogen(-1.25, 1.25, 40); stiche(k, np.stack([.4 + .28 * np.sin(w), .16 + .21 * np.cos(w), .23 + 0 * w], -1) * m, GARN, .055)                                   # Zehenkappe
        # Ballen der Tatze
        K = [(A(.05, -.005), .116, .125)] + [(A(.262 - .02 * abs(z) / .15, z), .075, .058) for z in (-.15, 0, .15)]
        for c, ra, rb in K: w = bogen(0, 2 * np.pi, 40); stiche(k, (HAND_ + GR * ((c[0] + ra * np.cos(w))[:, None] * ARMD + (c[1] + rb * np.sin(w))[:, None] * HB + .15 * HF)) * m, GARN, .044, .03, .0048)
    # Knopfauge: Teller mit Wulst, vier Löcher, Garn über Kreuz
    o = auf(A(-.222, 1.925, .43))[0]; n = norm(grad(o[None], .03)[0] + A(0, 0, .5)); M = rahmen(n); o = o + n * .012; h = lambda m: fest(m, 'auge')
    k.dreh([(.001, .0), (.108, .0), (.118, .008), (.118, .023), (.11, .036), (.096, .037), (.085, .027), (.05, .021), (.001, .021)], M, o, '#15110f', .16, h, 36)
    k.dreh([(.0885, .0285), (.0845, .0285)], M, o, '#3a312c', .3, h, 36)
    for x, y in ((1, 1), (-1, 1), (1, -1), (-1, -1)): k.dreh([(.0125, .024), (.0105, .0225), (.001, .0222)], M, o + M @ A(x * .03, y * .03, 0), '#050404', .9, h, 10); k.dreh([(.016, .0212), (.0145, .0255), (.012, .024)], M, o + M @ A(x * .03, y * .03, 0), '#2a2320', .22, h, 12)
    for s in (1, -1):
        for v in (-.0045, .0045): k.rohr([o + M @ A(-.03 + v, -.03 * s - v * s, .02), o + M @ A(-.02 + v, -.02 * s - v * s, .033), o + M @ A(v, -v * s, .037 + .004 * s), o + M @ A(.02 + v, .02 * s - v * s, .033), o + M @ A(.03 + v, .03 * s - v * s, .02)], .0055, '#d8b98a', .8, h, 5)
    # gesticktes Auge: dickes Kreuz aus drei Fäden, ein Ende steht ab
    o = auf(A(.225, 1.92, .43))[0]; n = grad(o[None], .03)[0]; M = rahmen(n)
    for s in (1, -1):
        for v in (-.009, 0, .009):
            L = .07 + RNG.uniform(-.008, .008); q = np.stack([M @ (A(t * L + v * .7 * -s, t * L * s * .95 + v * .7, 0)) + o for t in np.linspace(-1, 1, 7)]); q = auf(q, 6) + n * (.008 + (.006 if s > 0 else 0)) * np.array([.2, .8, 1, 1.25, 1, .8, .2])[:, None]; k.rohr(q, .0072, '#1f1410', .8, fest(7 * 5 + 2, 'kreuz'))
    k.rohr([o + M @ A(.066, -.062, .004), o + M @ A(.088, -.07, .018), o + M @ A(.096, -.092, .016)], .004, '#1f1410', .8, fest(17, 'kreuz'))
    # Braue über dem Knopf, entschlossen
    for v in (-.006, .006): q = auf(np.stack([A(-.345 + .24 * t, 2.092 - .055 * t + .018 * np.sin(t * 3.1) + v, .36 + .06 * t) for t in np.linspace(0, 1, 9)])); k.rohr(q + grad(q) * .012, .0085, '#24160f', .8, fest(9 * 5 + 2, 'braue'))
    # Nase: gesticktes Dreieck mit Satinstich, gewölbt
    c = auf(A(0, 1.79, .58))[0]; n = norm(grad(c[None], .03)[0] + A(0, .1, .6)); M = rahmen(n); nr, nw = 9, 36; P, C = [c + n * .05], [A(1, 1, 1)]
    for i in range(1, nr + 1):
        for j in range(nw):
            w = j / nw * 2 * np.pi; rho = i / nr; rr = 1 / (np.abs(np.cos((w + np.pi / 2 + np.pi / 3) % (2 * np.pi / 3) - np.pi / 3)) * .62 + .4); x, y = rr * np.cos(w) * .098 * rho, rr * np.sin(w) * .066 * rho + .006
            rille = .0022 * np.sin(x * 620); P.append(c + M @ A(x, y, .05 * np.sqrt(max(0, 1 - rho ** 2.4)) - .012 * (rho == 1) - .02 * rho ** 2 + rille)); C.append(A(1, 1, 1) * (.75 + .25 * np.sin(x * 620)))
    F = [[0, 1 + j, 1 + (j + 1) % nw] for j in range(nw)] + [f for i in range(nr - 1) for j in range(nw) for a, b in [(1 + i * nw + j, 1 + i * nw + (j + 1) % nw)] for f in ([a, a + nw, b], [b, a + nw, b + nw])]
    k.dazu(P, F, np.array(C) * (np.array([.05, .022, .016])), .45, fest(len(P), 'kopf'))
    faden = lambda q, r=.0085: k.rohr((lambda a: a + grad(a) * .009)(auf(q)), r, '#24140e', .7, lambda P: gewichte(P), 6)
    faden(np.stack([A(0, 1.745 - .085 * t, .62) for t in np.linspace(0, 1, 7)]))
    for s in (1, -1): faden(np.stack([A(s * .125 * np.sin(t * 1.45), 1.668 - .034 * np.sin(t * np.pi * .62) + .05 * t ** 2.4, .6 - .05 * t) for t in np.linspace(0, 1, 11)]))
    # Armband: Perlen auf Gummi am linken Handgelenk, drei Buchstabenwürfel M I A auf dem Handrücken (Bilder: stoff)
    nb = 24; BF = ['#5aa9d6', '#7ec3e6', '#8a4fc0', '#5aa9d6', '#f2f0e6', '#f07aa0', '#7ec3e6', '#6fc7b0']; mitte = HAND_ - ARMD * .07; orte = []
    for i in range(nb):
        w = i / nb * 2 * np.pi; d = np.cos(w) * -HF + np.sin(w) * HB; lo, hi = .05, .35
        for _ in range(24): mm = (lo + hi) / 2; lo, hi = (mm, hi) if form((mitte + d * mm)[None])[0] < 0 else (lo, mm)
        orte.append((mitte + d * (hi + .016), d))
    hh = lambda P: gewichte(np.repeat(mitte[None], len(P), 0)); perlen = []
    from_kugel = lambda r, n=10, m=7: np.array([[r * np.sin(a) * np.cos(b), r * np.sin(a) * np.sin(b), r * np.cos(a)] for a in np.linspace(.001, np.pi - .001, m) for b in np.arange(n) / n * 2 * np.pi])
    kf = [[i * 10 + j, (i + 1) * 10 + j, i * 10 + (j + 1) % 10] for i in range(6) for j in range(10)] + [[i * 10 + (j + 1) % 10, (i + 1) * 10 + j, (i + 1) * 10 + (j + 1) % 10] for i in range(6) for j in range(10)]
    def platte(umriss, d, M, o, farbe):   # Stern und Herz: Umriss mit runder Kante
        U = np.asarray(umriss, float); n = len(U); P = []
        for f, z in ((.8, -d), (1, -d * .5), (1, d * .5), (.8, d)): P += [M @ A(x * f, y * f, z) + o for x, y in U]
        P += [M @ A(0, 0, d * 1.3) + o, M @ A(0, 0, -d) + o]; F = [f for i in range(3) for j in range(n) for a, b in [(i * n + j, i * n + (j + 1) % n)] for f in ([a, b, a + n], [b, b + n, a + n])] + [[3 * n + j, 3 * n + (j + 1) % n, 4 * n] for j in range(n)] + [[(j + 1) % n, j, 4 * n + 1] for j in range(n)]
        k.dazu(P, F, farbe, .3, hh(P))
    for i, (o, d) in enumerate(orte):
        M = rahmen(d, ARMD * -1)
        if i in (nb - 1, 0, 1):   # Würfel mit Buchstaben
            a = .024; e = .017; P, F = [], []
            for ax in range(3):
                for s in (1, -1):
                    u, v = np.eye(3)[(ax + 1) % 3], np.eye(3)[(ax + 2) % 3]; n0 = len(P); P += [M @ (np.eye(3)[ax] * s * a + u * x * a * .86 + v * y * a * .86) + o for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F += [[n0, n0 + 1, n0 + 2], [n0, n0 + 2, n0 + 3]] if s > 0 else [[n0, n0 + 2, n0 + 1], [n0, n0 + 3, n0 + 2]]
            from scipy.spatial import ConvexHull
            P = np.array(P); H = ConvexHull(P); F = H.simplices.copy(); nn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); F[(nn * (P[F].mean(1) - P.mean(0))).sum(1) < 0] = F[(nn * (P[F].mean(1) - P.mean(0))).sum(1) < 0][:, ::-1]; Q = P[F].reshape(-1, 3); k.dazu(Q, np.arange(len(Q)).reshape(-1, 3), '#f5f0e2', .35, hh(Q)); perlen.append((-((i + 1) % nb), o + d * (a + .0012), M, a * .84))
        elif i == 4: platte([((.036 if j % 2 == 0 else .018) * np.sin(j / 10 * 6.2832), (.036 if j % 2 == 0 else .018) * np.cos(j / 10 * 6.2832)) for j in range(10)][::-1], .011, M, o, '#f5c22e')
        elif i == nb - 4: platte([(.0021 * 16 * np.sin(t) ** 3 * .95, .0021 * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))) for t in -np.arange(18) / 18 * 6.2832], .012, M, o, '#ee4f7d')
        else: P = from_kugel(.0215 * RNG.uniform(.92, 1.08)) @ M.T + o; k.dazu(P, kf, BF[i % 8], .28, hh(P))
    return k, [q[1:] for q in sorted(perlen, key=lambda q: q[0])]

# ---------------------------------------------------------------- Flicken und Schal (UV: Felder im Bogen, 4 x 4)
def baue_stoff(kram, perlen):
    S = Kram(); feld = lambda i, u, v, r=.06: np.stack([(i % 4 + r + (1 - 2 * r) * u) / 4, 1 - (i // 4 + r + (1 - 2 * r) * (1 - v)) / 4], -1)
    def flicken(c, breit, hoch, i, dreh=0., garn=HELL, n=9, an=gewichte):
        c = auf(c)[0]; no = grad(c[None], .04)[0]; M = rahmen(no) @ drehung((0, 0, 1), dreh); u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n)); u, v = u.ravel(), v.ravel(); rand = np.minimum.reduce([u, v, 1 - u, 1 - v])
        X = (u - .5) * breit * (1 + .1 * np.sin(v * 5 + i)); Y = (v - .5) * hoch * (1 + .1 * np.sin(u * 4 + i * 2)); P = auf(c + X[:, None] * M[:, 0] + Y[:, None] * M[:, 1]); N = grad(P, .02); P = P + N * (.004 + .013 * glatt(0, .2, rand))[:, None]
        F = [f for a in range(n - 1) for b in range(n - 1) for q in [a * n + b] for f in ([q, q + 1, q + n], [q + 1, q + n + 1, q + n])]; S.dazu(P, F, '#ffffff', .9, an(P), None, feld(i, u, v))
        e = [(0, 0), (1, 0), (1, 1), (0, 1), (0, 0)]
        for a, b in zip(e, e[1:]): t = np.linspace(.04, .96, 12); uu, vv = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; stiche(kram, c + ((uu - .5) * breit * (1 + .1 * np.sin(vv * 5 + i)))[:, None] * M[:, 0] + ((vv - .5) * hoch * (1 + .1 * np.sin(uu * 4 + i * 2)))[:, None] * M[:, 1], garn, .046, .05, .0052, schief=.3, garn=an)
    flicken(A(-.55, .87, .32), .33, .33, 0, .12, an=lambda P: fest(P, 'rumpf')); flicken(A(-.47, .5, .28), .23, .19, 0, -.25); flicken(A(.26, .76, .5), .27, .3, 1, -.18, '#e9d9b8'); flicken(A(.2, 1.2, .4), .16, .145, 1, .3, '#e9d9b8'); flicken(A(.58, .46, .2), .17, .16, 2, .5)
    flicken(A(.24, 1.1, -.48), .26, .22, 3, .2); flicken(A(-.36, 1.98, -.22), .17, .17, 1, .35, '#e9d9b8'); flicken(HAND_ * A(-1, 1, 1) + ARMD * A(-1, 1, 1) * -.2 - HF * A(-1, 1, 1) * .2 + HB * .06, .17, .16, 0, .4)
    # Schal: zwei gegeneinander gedrehte Windungen am Hals, Knoten vorn links, zwei Enden im Wind
    nw = 72
    def windung(y0, kipp, dick, hoch, ph):
        w = np.arange(nw + 1) / nw * 2 * np.pi; P, UV = [], []; ns = 12
        for a in w:
            d = A(np.sin(a), 0, np.cos(a)); y = y0 + kipp * np.cos(a) + .012 * np.sin(a * 3 + ph); lo, hi = .1, .6
            for _ in range(20): m = (lo + hi) / 2; lo, hi = (m, hi) if form((A(0, y, .02) + d * m)[None], False)[0] < 0 else (lo, m)
            c = A(0, y, .02) + d * (hi + .02); kn = 1 + .13 * np.sin(a * 9 + ph) + .08 * np.sin(a * 17)
            for j in range(ns): b = j / (ns - 1) * 2 * np.pi; e = np.sign(np.cos(b)) * abs(np.cos(b)) ** .8 * dick * kn, np.sin(b) * hoch * (1 + .1 * np.sin(a * 7)); fa = .008 * np.sin(b * 4 + a * 6); P.append(c + d * (e[0] + fa) + A(0, 1, 0) * e[1]); UV.append((j / (ns - 1), a * .9))
        P = np.array(P); UV = np.array(UV); F = [f for i in range(nw) for j in range(ns - 1) for q in [i * ns + j] for f in ([q, q + ns, q + 1], [q + 1, q + ns, q + ns + 1])]; uv = np.stack([UV[:, 0], np.abs((UV[:, 1] % 2) - 1)], -1); t = glatt(1.45, 1.6, P[:, 1]) * .5
        k = np.tile([NAMEN.index('rumpf'), NAMEN.index('kopf'), 0, 0], (len(P), 1)); g = np.stack([1 - t, t, 0 * t, 0 * t], -1); S.dazu(P, F, '#ffffff', .92, (k, g), None, feld(4, uv[:, 0], uv[:, 1], .03))
    windung(1.475, -.05, .05, .07, 0); windung(1.525, -.035, .046, .062, 2)
    kn = A(.17, 1.43, .47); P = np.array([[np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)] for a in np.linspace(.01, 3.13, 12) for b in np.linspace(0, 2 * np.pi, 17)]); w = P * A(.075, .085, .058) * (1 + .1 * np.sin(P[:, :1] * 9 + P[:, 1:2] * 7)); F = [f for i in range(11) for j in range(16) for q in [i * 17 + j] for f in ([q, q + 1, q + 17], [q + 1, q + 18, q + 17])]
    uv = np.array([[j / 16, i / 11] for i in range(12) for j in range(17)]); S.dazu(w @ drehung((0, 0, 1), .5).T + kn, F, '#ffffff', .92, fest(len(w), 'rumpf'), None, feld(4, uv[:, 0], uv[:, 1], .03))
    for q, ziel, br in (('a', A(.62, 1.47, .60), .075), ('b', A(.50, 1.22, .63), .07)):
        n = 19; t = np.linspace(0, 1, n); L = ziel - kn; quer = norm(np.cross(L, A(0, 0, 1))); bahn = kn + t[:, None] * L + np.outer(.045 * np.sin(t * 7 + (q == 'b') * 1.5) * t, A(0, 1, 0)) + np.outer(.05 * np.sin(t * 5), A(0, 0, 1)); T = norm(np.gradient(bahn, axis=0)); ns = 14; P, uv = [], []
        for i in range(n):
            tw = .5 * np.sin(t[i] * 4 + (q == 'b')); Q = norm(quer * np.cos(tw) + A(0, 0, 1) * np.sin(tw)); Q = norm(Q - T[i] * (Q @ T[i])); D = np.cross(T[i], Q); b = br * (.6 + .45 * t[i] ** .5)
            for j in range(ns): w = j / (ns - 1) * 2 * np.pi; P.append(bahn[i] + Q * np.cos(w) * b + D * (np.sin(w) * .017 + .012 * np.sin(np.cos(w) * 4 + t[i] * 6))); uv.append((.5 + .5 * np.cos(w), t[i]))
        P = np.array(P); uv = np.array(uv); F = [f for i in range(n - 1) for j in range(ns - 1) for a in [i * ns + j] for f in ([a, a + 1, a + ns], [a + 1, a + ns + 1, a + ns])]
        for i in range(3): KN[f'schal_{q}{i}'] = (KN[f'schal_{q}{i}'][0], kn + L * i / 3)
        def hs(tt):
            x = np.clip(tt * 3 - .5, 0, 2); a = np.minimum(np.floor(x), 1).astype(int); f = x - a; ix = np.array([NAMEN.index(f'schal_{q}{i}') for i in range(3)]); return np.stack([ix[a], ix[a + 1], 0 * a, 0 * a], -1), np.stack([1 - f, f, 0 * f, 0 * f], -1)
        S.dazu(P, F, '#ffffff', .92, hs(np.repeat(t, ns)), None, feld(4, uv[:, 0], uv[:, 1], .03))
        e = P[-ns:]; Tn = T[-1]
        for j in range(9): f = j / 8 * .5; o = e[int(f * (ns - 1))]; r = Tn * .075 * RNG.uniform(.8, 1.2) + RNG.normal(0, .012, 3); kram.rohr([o - Tn * .015, o + r * .35, o + r * .7 + A(0, -.006, 0), o + r + A(0, -.014, 0)], .0085, '#a81f26', .9, tuple(x[:22] for x in hs(np.ones(40))), 5)
    for i, (o, M, a) in enumerate(perlen): P = np.array([M @ A(x * a, y * a, 0) + o for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); S.dazu(P, [[0, 1, 2], [0, 2, 3]], '#ffffff', .35, gewichte(np.repeat((HAND_ - ARMD * .07)[None], 4, 0)), None, feld(5 + i, np.array([0, 1, 1, 0.]), np.array([0, 0, 1, 1.]), .02))
    return S

def bausch(seed, ziel):   # Füllwatte: Knäuel aus Flocken, Mitte im Ursprung, Höhe etwa 1
    r = np.random.default_rng(seed); c = r.normal(0, .23, (16, 3)) * A(1.15, 1, .9); ra = r.uniform(.12, .27, 16)
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for q, s in zip(c, ra): d = smin(d, np.linalg.norm(p - q, axis=-1) - s, .085)
        return d - .1 * (rausch(p * 6 + seed) - .5) - .07 * (rausch(p * 14) - .5)
    P, F = netz(f, (-.9,) * 3, (.9,) * 3, .03, ziel); N = grad(P, .045, f); ao = np.clip(.5 + in_teilen(f, P + N * .12) / .24, 0, 1); ao = np.clip(ao, .35, 1); return P, F, N, ao

def quader(p, c, h, r): q = np.abs(p - A(*c)) - (A(*h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def sofa(ziel):   # ausgesetztes Sofa, aus dem er Watte holt: durchgesessen, eine Naht offen. Füße auf y = 0, Blick nach +z, 1,9 m breit
    def lagen(p):
        n = rausch(p * 5) - .5; d = p[..., 0]; durch = .05 * np.exp(-((np.abs(d) - .4) / .22) ** 2 - ((p[..., 2] - .1) / .2) ** 2); q = p + np.stack([0 * d, durch, 0 * d], -1)
        L = [quader(p, (0, .26, 0), (.86, .15, .4), .05)]
        L += [np.minimum(quader(p, (s * .86, .36, 0), (.1, .27, .43), .06), np.hypot(p[..., 0] - s * .88, p[..., 1] - .6) - .125 + 9 * np.maximum(np.abs(p[..., 2]) - .4, 0)) for s in (1, -1)]
        L += [quader(q, (s * .385, .46, .06), (.385, .115, .37), .09) - .02 * n for s in (1, -1)]
        B = p @ drehung((1, 0, 0), .2).T; L += [quader(B, (s * .39, .76, -.1), (.385, .3, .13), .11) - .025 * n for s in (1, -1)]
        L += [np.minimum.reduce([kegel(p, A(x, .13, z), A(x * 1.04, 0.005, z * 1.05), .04, .025) for x in (-.8, .8) for z in (-.34, .34)])]
        return L
    f = lambda p: np.minimum.reduce(lagen(p)) - .008 * (rausch(p * 16) - .5)
    P, F = netz(f, (-1.1, -.03, -.62), (1.1, 1.25, .62), .024, ziel); N = grad(P, .008, f); T = np.stack(lagen(P)); wer = T.argmin(0); T2 = np.sort(T, 0)
    ao = np.clip(.35 + in_teilen(f, P + N * .1) / .14, .35, 1); fuge = np.clip((T2[1] - T2[0]) / .03, .55, 1)
    F1, F2, H = A(.16, .33, .36), A(.2, .4, .42), A(.2, .1, .05); C = np.where((wer == 7)[:, None], H, np.where(((wer >= 3) & (wer <= 6))[:, None], F2, F1)); C = C * (.75 + .5 * rausch(P * 9))[:, None] * (.6 + .4 * glatt(0, .5, P[:, 1]))[:, None]
    riss = np.exp(-((P[:, 0] - .42 - .06 * np.sin(P[:, 2] * 14)) / .03) ** 2) * glatt(.2, .1, np.abs(P[:, 2] - .12)) * (N[:, 1] > .5); C = C + (A(.85, .76, .62) - C) * np.clip(riss * 1.6, 0, 1)[:, None]
    return dict(pos=P, nor=N, farbe=np.column_stack([np.clip(C * (ao * fuge)[:, None], 0, 1) ** (1 / 1.4), np.full(len(P), .9)]), idx=F)

# ---------------------------------------------------------------- Datei: 'FIG1', Länge, JSON, Daten (little endian)
def schreibe(pfad, netze, mehr):
    kopf, daten, ort = {'netze': {}, **mehr}, [], 0
    def lege(a):
        nonlocal ort; b = a.tobytes(); b += b'\0' * (-len(b) % 4); r = [ort, a.dtype.name, a.size]; daten.append(b); ort += len(b); return r
    P16 = lambda x: np.round(np.clip(x * 8192, -32767, 32767)).astype(np.int16); N8 = lambda x: np.round(np.clip(x, -1, 1) * 127).astype(np.int8); U8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype(np.uint8); N16 = lambda x: np.round(np.clip(x, -1, 1) * 32767).astype(np.int16)
    for n, m in netze.items():
        # Ecken in der Reihenfolge der Dreiecke: packt besser
        _, erst = np.unique(m['idx'].ravel(), return_index=True); folge = m['idx'].ravel()[np.sort(erst)]; neu = np.full(len(m['pos']), -1); neu[folge] = np.arange(len(folge)); e = {}
        for k, w in m.items():
            if k == 'idx': e[k] = lege(neu[w].ravel().astype(np.uint16)); continue
            w = np.asarray(w)[folge]
            if k == 'sg': g = np.round(w * 255).astype(int); g[:, 0] += 255 - g.sum(1); w = g.astype(np.uint8)
            else: w = {'pos': P16, 'nor': N8, 'kamm': N8, 'ton': U8, 'farbe': U8, 'feld': N16, 'uv': N16, 'si': lambda x: x.astype(np.uint8)}[k](w)
            e[k] = lege(w)
        kopf['netze'][n] = e; print(f'{n}: {len(folge)} Ecken, {len(m["idx"])} Dreiecke')
    j = json.dumps(kopf, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(pfad, 'wb') as f: f.write(b'FIG1' + np.uint32(len(j)).tobytes() + j + b''.join(daten))
    print(pfad, os.path.getsize(pfad) // 1024, 'KB')

if __name__ == '__main__':
    grob = '--grob' in sys.argv; v = .02 if grob else .011
    P, F = netz(form, (-1.7, -.03, -.62), (1.7, 2.42, .75), v, 13000); koerper = haut(P, F)
    # Ego-Arme: feiner, ab Mitte Oberarm abwärts
    lo, hi = (.45, .55, -.32), (1.72, 1.6, .5); Q, G = netz(lambda p: np.maximum(form(p), -(((p - ELLE) @ ARMD) + .12)), lo, hi, .016 if grob else .0085, 9000); G = G[((Q[G].mean(1) - ELLE) @ ARMD) > -.11]
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    ki, kg = gewichte(Q); arm = [NAMEN.index(n) for n in NAMEN if n in ('arm_l', 'unterarm_l', 'hand_l', 'finger_l', 'daumen_l')]; G = G[((kg * np.isin(ki, arm)).sum(1) > .5)[G].all(1)]   # nur der Arm, nicht was vom Rumpf im Kasten liegt
    teil = connected_components(coo_matrix((np.ones(len(G) * 2), (G[:, [0, 1]].ravel(), G[:, [1, 2]].ravel())), shape=(len(Q),) * 2), False)[1]; G = G[teil[G[:, 0]] == np.bincount(teil[G[:, 0]]).argmax()]; da = np.unique(G); neu = np.zeros(len(Q), int); neu[da] = np.arange(len(da)); Q, G = Q[da], neu[G]
    G2 = G[:, ::-1]; Q2 = Q * A(-1, 1, 1); a, b = haut(Q, G), haut(Q2, G2); arme = {k: (np.vstack([a[k], b[k] + (len(Q) if k == 'idx' else 0)])) for k in a}
    kram, perlen = baue_kram(); stoff = baue_stoff(kram, perlen); K, S = kram.fertig(), stoff.fertig(); K.pop('uv'); S.pop('farbe')
    from scipy.spatial import cKDTree
    frei = cKDTree(np.vstack([K['pos']] + [q[0] for q in stoff.l[:8]]))
    for m in (koerper, arme): m['feld'][:, 3] *= .1 + .9 * glatt(.022, .06, frei.query(m['pos'])[0])
    netze = dict(koerper=koerper, arme=arme, kram=K, stoff=S)
    for i in range(3): p, f, n, ao = bausch(i + 3, 1100); netze[f'watte{i}'] = dict(pos=p, nor=n, ton=np.stack([ao, ao ** 1.05, ao ** .9], -1), idx=f)
    netze['sofa'] = sofa(5200)
    def ort(p): q = auf(p)[0]; return [round(float(x), 4) for x in (*q, *grad(q[None], .03)[0])]
    m = A(-1, 1, 1)
    risse = dict(ohr=['ohr_l', *ort(A(.45, 2.2, 0))], bauch=['rumpf', *ort(A(-.37, .72, .4))], schulter=['arm_l', *ort(A(.6, 1.5, .1))], ruecken=['rumpf', *ort(A(0, 1.0, -.5))], kopf=['kopf', *ort(A(.02, 2.26, -.05))], bein=['bein_r', *ort(A(-.5, .44, .3))], arm=['unterarm_r', *ort((ELLE * .6 + HAND_ * .4 - HF * .16) * m)], seite=['rumpf', *ort(A(.6, .95, .2))])
    schreibe(os.path.join(HIER, '../../modelle/button.fig'), netze, dict(knochen=[[n, NAMEN.index(KN[n][0]) if KN[n][0] else -1, *[round(float(x), 5) for x in KN[n][1]]] for n in NAMEN], risse=risse, arm=dict(achse=ARMD.tolist(), breite=HB.tolist(), flaeche=HF.tolist())))
