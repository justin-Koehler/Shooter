"""Chalk V3: Körper, Gesicht und Haltung (MakeHuman-Netz, CC0, stark geformt). Schlank und sportlich, Kopf, Hände und Füße etwas größer."""
import numpy as np
from held_koerper import Koerper, A, norm, drehmatrix

MA = 'macrodetails/'
GRINS = {'mouthUpperUpLeft': .60, 'mouthUpperUpRight': .34, 'mouthLowerDownLeft': .85, 'mouthLowerDownRight': .62, 'mouthSmileLeft': .25, 'mouthSmileRight': .15}
LAECHELN = (.70, .45)


def ziele():
    b = MA + 'universal-male-'
    z = {b + 'young-averagemuscle-minweight': .55, b + 'young-averagemuscle-averageweight': .20, b + 'young-maxmuscle-minweight': .25,
         MA + 'african-male-young': .38, MA + 'caucasian-male-young': .62,
         'torso/torso-vshape-incr': .45, 'torso/measure-shoulder-dist-incr': .30, 'torso/measure-waist-circ-decr': .45, 'hip/hip-scale-horiz-decr': .30,
         # Kopf: jung, kompakt, breite Wangenknochen, volle Wangen, kurzer klarer Kiefer
         'head/head-oval': .15, 'head/head-fat-incr': .10, 'head/head-age-decr': 1.0, 'head/head-scale-vert-decr': .35, 'head/head-back-scale-depth-decr': .5, 'head/head-scale-depth-decr': .25, 'head/head-square': .12, 'forehead/forehead-temple-incr': .5,
         'chin/chin-width-incr': .05, 'chin/chin-prominent-incr': .9, 'chin/chin-bones-incr': .8, 'chin/chin-height-decr': .0, 'chin/chin-jaw-drop-decr': .5,
         'nose/nose-scale-vert-decr': .85, 'nose/nose-scale-depth-incr': .45, 'nose/nose-flaring-decr': .1, 'nose/nose-width1-decr': .35, 'nose/nose-width2-decr': .2, 'nose/nose-width3-incr': .0, 'nose/nose-point-up': .35, 'nose/nose-point-width-incr': .1, 'nose/nose-greek-decr': .0, 'nose/nose-hump-decr': .6, 'nose/nose-trans-up': .2, 'nose/nose-nostrils-width-decr': .6,
         'neck/neck-scale-horiz-decr': .4, 'neck/neck-scale-depth-decr': .9, 'neck/measure-neck-height-incr': .15,
         'mouth/mouth-scale-horiz-incr': .9, 'mouth/mouth-scale-depth-decr': .3, 'mouth/mouth-trans-backward': .0, 'mouth/mouth-lowerlip-height-decr': 1.0, 'mouth/mouth-upperlip-height-decr': .8, 'mouth/mouth-trans-up': .25, 'mouth/mouth-upperlip-volume-decr': 1.0, 'mouth/mouth-lowerlip-volume-decr': 1.0, 'mouth/mouth-cupidsbow-incr': .2, 'mouth/mouth-laugh-lines-out': .5, 'mouth/mouth-dimples-out': .3,
         'forehead/forehead-scale-vert-decr': .35, 'eyebrows/eyebrows-trans-forward': .05, 'eyebrows/eyebrows-angle-up': .30,
         # Ausdruck: der Mund öffnet sich nur links ein Stück; das Hochziehen macht laecheln(), ohne die Falten der Gesichtsziele
         **GRINS, 'eyeBlinkLeft': .05, 'eyeBlinkRight': .10, 'eyeSquintLeft': .0, 'eyeSquintRight': .0, 'chin/chin-prognathism-incr': .3, 'browDownRight': .6, 'browOuterUpLeft': .5}
    for s in 'lr':
        z.update({'cheek/%s-cheek-bones-incr' % s: .65, 'cheek/%s-cheek-volume-incr' % s: .35, 'cheek/%s-cheek-inner-incr' % s: .25, 'eyes/%s-eye-scale-incr' % s: .2, 'eyes/%s-eye-trans-out' % s: .6, 'eyes/%s-eye-corner2-up' % s: .45, 'eyes/%s-eye-corner1-down' % s: .25, 'eyes/%s-eye-bag-decr' % s: 1.0, 'eyes/%s-eye-bag-in' % s: .4,
                  'hands/%s-hand-scale-incr' % s: .75, 'feet/%s-foot-scale-incr' % s: .6, 'arms/%s-lowerarm-muscle-incr' % s: .7, 'arms/%s-upperarm-shoulder-muscle-incr' % s: .15, 'ears/%s-ear-scale-incr' % s: .15})
    z['ears/l-ear-wing-incr'] = .10; z['nose/nose-trans-in'] = .08      # kleine Ungleichheiten
    return z


def laecheln(k, li, re):
    """Mundwinkel heben und verbreitern, Wange geht weich mit: ein Grinsen ohne Lachfalten."""
    V = k.V; e = k.punkt('joint-l-eye'); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; D = np.zeros_like(V); mz = k.mundz
    for s, w in ((1, li), (-1, re)):
        q = s * x; m = np.exp(-(((q - .030) / .017) ** 2 + ((z - mz) / .017) ** 2)) * (y < .03) * w; c = np.exp(-(((q - .046) / .017) ** 2 + ((z - mz - .024) / .014) ** 2)) * (y < .04) * w
        D += np.stack([s * (.0050 * m + .0012 * c), .0030 * m - .0022 * c, .0090 * m + .0035 * c], 1)
    return D


def breit(k, w):
    """Breites Zahngrinsen: Mundwinkel weit nach außen, Mund etwas tiefer, Wangen heben sich."""
    V = k.V; e = k.punkt('joint-l-eye'); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; a = np.abs(x); m = np.exp(-(((a - .032) / .020) ** 2 + ((z - k.mundz) / .020) ** 2)) * (y < .035); t = np.exp(-((a / .040) ** 4 + ((z - k.mundz) / .020) ** 2)) * (y < .035); c = np.exp(-(((a - .050) / .018) ** 2 + ((z + .034) / .012) ** 2)) * (y < .05)
    return w * np.stack([np.sign(x) * .0115 * m, .0045 * m - .0035 * c, -.0060 * t + .0030 * c], 1)


def braue(k, li, re):
    """Brauen zur Nase hin steil nach unten ziehen, außen anheben."""
    V = k.V; e = k.punkt('joint-l-eye'); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; D = np.zeros_like(V)
    for s, w in ((1, li), (-1, re)):
        q = s * x; g = lambda cx, rx, cz, rz: np.exp(-(((q - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)) * (y < .05) * w; i, a = g(.012, .015, .024, .013), g(.050, .018, .030, .017) * np.clip((z - .010) / .010, 0, 1); D += np.stack([s * .004 * a - s * .002 * i, -.0025 * i, -.0125 * i + .0050 * a], 1)
    return D


MUND = -.0565
# Maße aus dem Konzeptbild (Meter um die Augenmitte; Auge bis Kinn = 44 Bildpunkte = 0,116 m)
HOEHE = ([-.20, -.116, -.063, -.0445, -.034, -.012, .2], [-.20, -.116, -.0565, -.0415, -.0275, -.0105, .2])                 # Kinn, Mund, Nasenboden, Nasenspitze
UMRISS = ([-.118, -.110, -.100, -.088, -.078, -.063, -.045, -.020, .0, .03, .06], [.020, .028, .037, .048, .056, .064, .068, .0715, .0715, .0700, .066])
PROFIL = ([-.118, -.108, -.096, -.077, -.063, -.0555, -.047, -.040, -.0275, -.010, .008, .026, .055], [.008, -.0015, -.0060, -.0010, -.0055, -.0040, -.0035, -.0025, -.0180, -.0050, .0045, .0, .0085])


def vor_auge(k, V):
    """Haut bleibt vor dem Augapfel."""
    V = V.copy(); koerper_ = np.zeros(len(V), bool); koerper_[np.unique(np.concatenate([np.array(f) for f in k.F['body']]))] = True
    N = np.zeros_like(V); B = np.array([f if len(f) == 4 else (*f, f[-1]) for f in k.F['body']]); fn = np.cross(V[B[:, 2]] - V[B[:, 0]], V[B[:, 3]] - V[B[:, 1]]); [np.add.at(N, B[:, i], fn) for i in range(4)]
    for q in 'lr':
        ix = np.concatenate([np.arange(i, j + 1) for i, j in k.gr['helper-%s-eye' % q]]); u = V[ix]; c = (u.max(0) + u.min(0)) / 2; ra = np.ptp(u, 0)[2] / 2 * 1.045; d = V - c; l = np.linalg.norm(d, axis=1); t = (l < ra) & (l > ra * .60) & (d[:, 1] < 0) & ((N * d).sum(1) > 0) & koerper_; t[ix] = False; V[t] = c + d[t] / l[t][:, None] * ra
    return V


def schnitze(k):
    """Gesicht über die Netzziele hinaus formen (Ruhelage, Meter um die Augenmitte)."""
    e = k.punkt('joint-l-eye'); F = k.F['body']; w = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))
    k.mundz = MUND; koerper_ = np.zeros(len(k.V), bool); koerper_[np.unique(np.concatenate([np.array(f) for f in F]))] = True; ip = np.interp
    for i in range(2):                                         # nach dem Konzeptbild ausgemessen: Höhen, Umriss von vorn, Profil
        V = k.V; x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; vor = w(.125, .055, y) * w(-.20, -.15, z); nah = koerper_ & (y < .06)
        if i == 0: V = V + np.stack([0 * z, 0 * z, (ip(z, HOEHE[0], HOEHE[1]) - z) * vor], 1); z = V[:, 2] - e[2]
        zz = np.linspace(-.118, .060, 60); br = np.array([np.abs(x[koerper_ & (y < ip(q, [-.118, -.090, -.060], [.004, .022, .045])) & (np.abs(z - q) < .006)]).max() for q in zz]); fr = np.array([y[nah & (np.abs(x) < .006) & (np.abs(z - q) < .0045)].min() if (nah & (np.abs(x) < .006) & (np.abs(z - q) < .0045)).any() else np.nan for q in zz]); fr = ip(zz, zz[~np.isnan(fr)], fr[~np.isnan(fr)])
        f = ip(zz, UMRISS[0], UMRISS[1]) / br; k_ = np.exp(-np.linspace(-1.6, 1.6, 7) ** 2); k_ /= k_.sum(); gl = lambda q: np.convolve(np.pad(q, 3, 'edge'), k_, 'valid'); f = gl(f); null = ip(.026, zz, fr); d = gl(ip(zz, PROFIL[0], PROFIL[1]) + null - fr)
        D = np.zeros_like(V); D[:, 0] = x * (ip(z, zz, f) - 1) * np.clip((ip(z, [-.118, -.090, -.060], [.040, .062, .105]) - y) / .055, 0, 1) * w(-.150, -.112, z) * w(.075, .05, z) * w(.012, .045, np.abs(x)); D[:, 1] = ip(z, zz, d) * np.exp(-(x / ip(z, [-.11, -.06, -.045, -.02, .01], [.042, .044, .040, .016, .014])) ** 2) * w(.06, .02, y) * w(-.150, -.122, z) * w(.058, .045, z); k.V = V + D
    V = k.V
    a = np.array([(f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f))]); a = np.concatenate([a, a[:, ::-1]]); zahl = np.bincount(a[:, 0], minlength=len(V)); n = np.maximum(zahl, 1); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; ax = np.abs(x)
    # Mundlinie: ein sauberer Bogen, links höher; Lippen schmal
    lm = k.maske_fein('mpfb_lips.jpg', stufen=0); nn = len(lm); li = np.zeros(len(V)); li[:nn] = lm; li *= (np.abs(x) < .045) * (y < .03) * (z < -.03)
    xx = np.linspace(-.034, .034, 11); zi = np.array([np.average(z[g_], weights=li[g_]) if (g_ := (li > .4) & (np.abs(x - q) < .0055)).any() else np.nan for q in xx]); zi = ip(xx, xx[~np.isnan(zi)], zi[~np.isnan(zi)]); mitte = ip(x, xx, zi); soll = MUND + 5.0 * np.minimum(ax, .040) ** 2 + .10 * np.clip(x, -.04, .04) - .0012
    V = V + np.stack([0 * z, 0 * z, (soll - mitte) * np.exp(-((z - mitte) / .018) ** 2) * np.exp(-(np.maximum(ax - .036, 0) / .014) ** 2) * (y < .04)], 1); z = V[:, 2] - e[2]; V = V - np.stack([0 * z, 0 * z, .36 * (z - soll) * li], 1)
    # Wangen und Lachfalten beruhigen; Lippen, Nase und Lider bleiben scharf
    m = w(.021, .029, ax + .35 * np.maximum(MUND + .012 - z, 0)) * w(-.022, -.030, z) * w(MUND - .034, MUND - .016, z) * w(.06, .03, y); m *= 1 - np.exp(-(((ax - .024) / .013) ** 2 + ((z - MUND) / .008) ** 2) ** 2); m = .8 * np.maximum(m, 1.2 * np.exp(-((((ax - .038) / .026) ** 2) ** 2 + ((z + .0210) / .0105) ** 4)) * (y < .04)) * (zahl > 0)
    m = np.maximum(m, .6 * w(-.062, -.078, z) * w(-.155, -.13, z) * w(.022, .034, ax) * w(.10, .06, y) * (zahl > 0))
    m = np.maximum(m, .45 * li * w(.0015, .0060, np.abs(z - soll)) * (y < .02) * (zahl > 0))
    for _ in range(16): V = V + (np.stack([np.bincount(a[:, 0], V[a[:, 1], j], len(V)) for j in range(3)], 1) / n[:, None] - V) * m[:, None]
    x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; V = V + np.stack([0 * z, -.020 * w(-.02, -.085, z) * w(-.27, -.15, z) * w(.055, .125, y) * koerper_, 0 * z], 1)
    # Lippen in die Rundung des Gesichts legen: im Konzeptbild ist der Mund eine klare Linie, kein Wulst. ring: Abstand vom Lippenrand nach innen
    x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; ring = np.full(len(V), 99); ring[np.argmin(np.where(koerper_, y, 9))] = 0; frei = koerper_ & (li < .40)
    while True:                                                # Haut außerhalb der Lippen, von der Nasenspitze aus erreichbar
        q = a[(ring[a[:, 0]] == 0) & frei[a[:, 1]] & (ring[a[:, 1]] > 0), 1]
        if not len(q): break
        ring[q] = 0
    for r in range(1, 8): ring[a[(ring[a[:, 0]] == r - 1) & (ring[a[:, 1]] > r), 1]] = r
    r_ = (ring == 0) & (np.abs(x) < .046) & (y < .02) & (np.abs(z - soll) > .006) & (np.abs(z - soll) < .020); B = lambda g: np.stack([np.ones(g.sum()), x[g], x[g] ** 2, x[g] ** 4 * 400, z[g] - MUND, (z[g] - MUND) ** 2], 1); co = np.linalg.lstsq(B(r_), y[r_], rcond=None)[0]
    g = (ring > 0) & (ring < 8) & (np.abs(x) < .060); V[g, 1] += (B(g) @ co + ip(ring[g], [1, 2, 3, 4, 5, 6, 7], [.0004, .0002, .0004, .0012, .0026, .0050, .0080]) - y[g]); k.ring = ring
    r0 = (ring == 0) & (np.abs(x) < .055) & (y < .02) & (np.abs(z - soll) < .020); g = r0 | ((ring > 0) & (ring < 3)); m = np.where(r0, np.clip(1.4 - np.abs(z - soll) / .018, 0, 1), .6) * g
    for _ in range(14): V[:, 1] += (np.bincount(a[:, 0], np.where(ring[a[:, 1]] < 3, V[a[:, 1], 1], V[a[:, 0], 1]), len(V)) / n - V[:, 1]) * m * .8
    V = vor_auge(k, V)
    k.V = V; k.V = V + laecheln(k, *LAECHELN)


def koerper(haltung=True):
    k = Koerper(ziele(), 1.80, beine=1.10, kopf=1.19, augen=1.45); schnitze(k)
    if not haltung: return k
    # Stand: Gewicht auf der hinteren (rechten) Hüfte, linkes Bein locker, Schultern gegen das Becken verdreht, Kopf schräg
    k.versatz = A(-.022, .020, -.012); k.dreh('pelvis', 0, -3.5, -8); k.dreh('spine_01', -2, 2.5, 3); k.dreh('spine_02', 0, 2.5, 5); k.dreh('spine_03', 3, 1.5, 6); k.dreh('clavicle_l', 0, 2, 2); k.dreh('clavicle_r', 0, 3, -2); k.dreh('neck_01', 4, -2, -2); k.dreh('head', -4, -6, -4)
    f = k.kopf['foot_l']; ez = f[2]
    c = k.ort['upperarm_l']; k.greif('upperarm_l', 'lowerarm_l', 'hand_l', c + A(.150, -.150, -.430), (.8, 1, -.1)); k.hand('l', (-.10, -.75, -.60), (.80, -.35, .45), [(30, 48, 30), (46, 60, 34), (52, 66, 36), (54, 66, 36)], (22, 26, 24), 3)
    c = k.ort['upperarm_r']; k.greif('upperarm_r', 'lowerarm_r', 'hand_r', c + A(-.110, -.250, -.360), (-.8, 1, .1)); k.hand('r', (-.22, -1, -.05), (-1, .22, 0), [(84, 30, 6), (33, 62, 34), (36, 64, 36), (40, 66, 38)], (34, 34, 24), 2)
    r = k.kopf['middle_01_r'] - k.kopf['hand_r']; r /= np.linalg.norm(r)                              # Zeigefinger liegt auf dem Sprühkopf (dieselbe Haltung wie in chalk_ego.py)
    for x, w in (('index_01_r', 39), ('index_02_r', -37), ('index_03_r', -24)): k.eigen[x] = drehmatrix(r, np.radians(w)) @ k.eigen[x]
    k.rechne()
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.185, f[1] - .150, ez), (.45, -1, 0)); k.fuss('l', 0, 28, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.125, f[1] + .070, ez), (-.30, -1, 0)); k.fuss('r', 0, -26, 0)
    return k
