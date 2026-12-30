"""Chalk V3: Körper, Gesicht und Haltung (MakeHuman-Netz, CC0, stark geformt). Schlank und sportlich, Kopf, Hände und Füße etwas größer."""
import numpy as np
from held_koerper import Koerper, A, norm, drehmatrix

MA = 'macrodetails/'
GRINS = {'mouthUpperUpLeft': .62, 'mouthUpperUpRight': .22, 'mouthLowerDownLeft': .50, 'mouthLowerDownRight': .12, 'mouthSmileLeft': .25, 'mouthSmileRight': .15}
LAECHELN = (1.6, 1.0)


def ziele():
    b = MA + 'universal-male-'
    z = {b + 'young-averagemuscle-minweight': .55, b + 'young-averagemuscle-averageweight': .20, b + 'young-maxmuscle-minweight': .25,
         MA + 'african-male-young': .38, MA + 'caucasian-male-young': .62,
         'torso/torso-vshape-incr': .45, 'torso/measure-shoulder-dist-incr': .30, 'torso/measure-waist-circ-decr': .45, 'hip/hip-scale-horiz-decr': .30,
         # Kopf: jung, kompakt, breite Wangenknochen, volle Wangen, kurzer klarer Kiefer
         'head/head-oval': .15, 'head/head-fat-incr': .10, 'head/head-age-decr': 1.0, 'head/head-scale-vert-decr': .35, 'head/head-back-scale-depth-decr': .5, 'head/head-scale-depth-decr': .25, 'head/head-square': .12, 'forehead/forehead-temple-incr': .5,
         'chin/chin-width-incr': .05, 'chin/chin-prominent-incr': .9, 'chin/chin-bones-incr': .8, 'chin/chin-height-decr': .0, 'chin/chin-jaw-drop-decr': .5,
         'nose/nose-scale-vert-decr': .85, 'nose/nose-scale-depth-incr': .45, 'nose/nose-flaring-decr': .1, 'nose/nose-width1-decr': .35, 'nose/nose-width2-decr': .2, 'nose/nose-width3-incr': .0, 'nose/nose-point-up': .45, 'nose/nose-point-width-incr': .1, 'nose/nose-greek-decr': .0, 'nose/nose-hump-decr': .6, 'nose/nose-trans-up': .2, 'nose/nose-nostrils-width-decr': .6,
         'neck/neck-scale-horiz-incr': .15, 'neck/neck-scale-depth-incr': .1, 'neck/measure-neck-height-incr': .15,
         'mouth/mouth-scale-horiz-incr': .9, 'mouth/mouth-scale-depth-decr': .3, 'mouth/mouth-trans-backward': .0, 'mouth/mouth-lowerlip-height-decr': .7, 'mouth/mouth-upperlip-height-decr': .35, 'mouth/mouth-trans-up': .25, 'mouth/mouth-upperlip-volume-decr': .7, 'mouth/mouth-lowerlip-volume-decr': .9, 'mouth/mouth-cupidsbow-incr': .5, 'mouth/mouth-laugh-lines-out': .5, 'mouth/mouth-dimples-out': .3,
         'forehead/forehead-scale-vert-decr': .35, 'eyebrows/eyebrows-trans-forward': .05, 'eyebrows/eyebrows-angle-up': .30,
         # Ausdruck: der Mund öffnet sich nur links ein Stück; das Hochziehen macht laecheln(), ohne die Falten der Gesichtsziele
         **GRINS, 'eyeBlinkLeft': .03, 'eyeBlinkRight': .10, 'eyeSquintLeft': .15, 'eyeSquintRight': .2, 'chin/chin-prognathism-incr': .3, 'browDownRight': .85, 'browOuterUpLeft': .75}
    for s in 'lr':
        z.update({'cheek/%s-cheek-bones-incr' % s: .65, 'cheek/%s-cheek-volume-incr' % s: .35, 'cheek/%s-cheek-inner-incr' % s: .25, 'eyes/%s-eye-scale-incr' % s: 1.0, 'eyes/%s-eye-corner2-up' % s: .55, 'eyes/%s-eye-corner1-down' % s: .25, 'eyes/%s-eye-bag-decr' % s: 1.0, 'eyes/%s-eye-bag-in' % s: .4,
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


MUND = -.063
KURZ = .02                                                    # Gesicht unter den Augen um so viel kürzer


def schnitze(k):
    """Gesicht über die Netzziele hinaus formen (Ruhelage, Meter um die Augenmitte)."""
    e = k.punkt('joint-l-eye'); F = k.F['body']; w = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))
    z = k.V[:, 2] - e[2]; vor = w(.13, .06, k.V[:, 1] - e[1]); k.V = k.V + np.stack([0 * z, 0 * z, KURZ * np.clip(-z - .012, 0, .105) * vor * w(-.19, -.13, z)], 1); k.mundz = MUND
    V = k.V; x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; ax = np.abs(x); s = np.sign(x); D = np.zeros_like(V); g = lambda cx, cy, cz, r: np.exp(-((ax - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / r ** 2)
    D[:, 0] += s * (.0030 * g(.062, .015, -.020, .020) + .0030 * g(.056, .045, -.072, .022)) - x * .11 * w(-.06, -.11, z) * w(.05, .01, y) * w(-.17, -.12, z)
    D[:, 1] += -.0022 * g(.045, -.004, -.024, .015)
    k.V = V = V + D
    a = np.array([(f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f))]); a = np.concatenate([a, a[:, ::-1]]); zahl = np.bincount(a[:, 0], minlength=len(V)); n = np.maximum(zahl, 1); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; ax = np.abs(x)
    # Wangen und Lachfalten beruhigen; Lippen, Nase und Lider bleiben scharf
    m = w(.021, .029, ax + .35 * np.maximum(MUND + .012 - z, 0)) * w(-.022, -.030, z) * w(MUND - .034, MUND - .016, z) * w(.06, .03, y); m *= 1 - np.exp(-(((ax - .024) / .013) ** 2 + ((z - MUND) / .008) ** 2) ** 2); m = .8 * np.maximum(m, 1.1 * np.exp(-((((ax - .038) / .024) ** 2) ** 2 + ((z + .0235) / .0075) ** 4)) * (y < .04)) * (zahl > 0)
    for _ in range(16): V = V + (np.stack([np.bincount(a[:, 0], V[a[:, 1], j], len(V)) for j in range(3)], 1) / n[:, None] - V) * m[:, None]
    for q in 'lr':                                            # Haut bleibt vor dem Augapfel
        ix = np.concatenate([np.arange(i, j + 1) for i, j in k.gr['helper-%s-eye' % q]]); u = V[ix]; c = (u.max(0) + u.min(0)) / 2; ra = np.ptp(u, 0)[2] / 2 * 1.035; d = V - c; l = np.linalg.norm(d, axis=1); t = (l < ra) & (d[:, 1] < 0) & (zahl > 0); t[ix] = False; V[t] = c + d[t] / l[t][:, None] * ra
    k.V = V; k.V = V + laecheln(k, *LAECHELN)


def koerper(haltung=True):
    k = Koerper(ziele(), 1.80, beine=1.10, kopf=1.19, augen=1.34); schnitze(k)
    if not haltung: return k
    # Stand: Gewicht auf der hinteren (rechten) Hüfte, linkes Bein locker, Schultern gegen das Becken verdreht, Kopf schräg
    k.versatz = A(-.022, .020, -.012); k.dreh('pelvis', 0, -3.5, -8); k.dreh('spine_01', -2, 2.5, 3); k.dreh('spine_02', 0, 2.5, 5); k.dreh('spine_03', 3, 1.5, 6); k.dreh('clavicle_l', 0, 2, 2); k.dreh('clavicle_r', 0, 3, -2); k.dreh('neck_01', 4, -2, -2); k.dreh('head', -4, -6, -4)
    f = k.kopf['foot_l']; ez = f[2]
    c = k.ort['upperarm_l']; k.greif('upperarm_l', 'lowerarm_l', 'hand_l', c + A(.150, -.150, -.430), (.8, 1, -.1)); k.hand('l', (-.10, -.75, -.60), (.80, -.35, .45), [(30, 48, 30), (46, 60, 34), (52, 66, 36), (54, 66, 36)], (22, 26, 24), 3)
    c = k.ort['upperarm_r']; k.greif('upperarm_r', 'lowerarm_r', 'hand_r', c + A(-.160, -.050, -.500), (-.8, 1, .1)); k.hand('r', (-.05, -.42, -1), (-1, -.15, .10), [(22, 30, 16), (58, 72, 40), (62, 76, 40), (64, 76, 40)], (18, 26, 26), 1)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.185, f[1] - .150, ez), (.45, -1, 0)); k.fuss('l', 0, 28, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.125, f[1] + .070, ez), (-.30, -1, 0)); k.fuss('r', 0, -26, 0)
    return k
