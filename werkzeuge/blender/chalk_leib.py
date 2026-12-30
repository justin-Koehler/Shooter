"""Chalk V3: Körper, Gesicht und Haltung (MakeHuman-Netz, CC0, stark geformt). Schlank und sportlich, Kopf, Hände und Füße etwas größer."""
import numpy as np
from held_koerper import Koerper, A, norm, drehmatrix

MA = 'macrodetails/'


def ziele():
    b = MA + 'universal-male-'
    z = {b + 'young-averagemuscle-minweight': .55, b + 'young-averagemuscle-averageweight': .20, b + 'young-maxmuscle-minweight': .25,
         MA + 'african-male-young': .38, MA + 'caucasian-male-young': .62,
         'torso/torso-vshape-incr': .45, 'torso/measure-shoulder-dist-incr': .30, 'torso/measure-waist-circ-decr': .45, 'hip/hip-scale-horiz-decr': .30,
         # Kopf: jung und glatt, kurzes Gesicht, Wangenknochen hoch, Kinn schmal, Kiefer klar
         'head/head-oval': .35, 'head/head-fat-decr': .15, 'head/head-age-decr': .8, 'head/head-scale-vert-decr': .40, 'head/head-back-scale-depth-decr': .5, 'head/head-scale-depth-decr': .25,
         'chin/chin-width-incr': .45, 'head/head-square': .30, 'chin/chin-prominent-incr': .65, 'chin/chin-bones-incr': .65, 'chin/chin-jaw-drop-decr': .3,
         'nose/nose-scale-depth-incr': .10, 'nose/nose-scale-vert-decr': .75, 'nose/nose-flaring-incr': .15, 'nose/nose-width1-decr': .30, 'nose/nose-width3-incr': .55, 'nose/nose-point-up': .55, 'nose/nose-greek-incr': .30, 'nose/nose-hump-decr': .4,
         'neck/neck-scale-horiz-incr': .45, 'neck/neck-scale-depth-incr': .2, 'neck/measure-neck-height-incr': .05,
         'mouth/mouth-scale-horiz-incr': 1.0, 'mouth/mouth-scale-depth-decr': .7, 'mouth/mouth-trans-backward': .35, 'mouth/mouth-lowerlip-height-decr': .6, 'mouth/mouth-upperlip-height-decr': .3, 'mouth/mouth-trans-up': .10, 'mouth/mouth-upperlip-volume-decr': .85, 'mouth/mouth-lowerlip-volume-decr': .85, 'mouth/mouth-laugh-lines-in': .0,
         'forehead/forehead-scale-vert-decr': .3, 'eyebrows/eyebrows-trans-forward': .35, 'eyebrows/eyebrows-angle-up': .30,
         # Ausdruck: hat schon die nächste verrückte Idee. Grinst mit der linken Seite, linke Braue hoch
         'mouthSmileLeft': 1.35, 'mouthSmileRight': 1.0, 'mouthUpperUpLeft': .70, 'mouthUpperUpRight': .28, 'mouthLowerDownLeft': .55, 'mouthLowerDownRight': .16, 'mouth/mouth-angles-up': .55,
         'cheekSquintLeft': .30, 'cheekSquintRight': .1, 'eyeSquintLeft': .25, 'eyeSquintRight': .35, 'eyeBlinkLeft': .04, 'eyeBlinkRight': .13, 'browDownRight': .95, 'browOuterUpLeft': .80}
    for s in 'lr':
        z.update({'cheek/%s-cheek-bones-incr' % s: .55, 'cheek/%s-cheek-volume-decr' % s: .10, 'eyes/%s-eye-scale-incr' % s: .8, 'eyes/%s-eye-corner2-up' % s: .55, 'eyes/%s-eye-corner1-down' % s: .25, 'eyes/%s-eye-bag-decr' % s: .6,
                  'hands/%s-hand-scale-incr' % s: .75, 'feet/%s-foot-scale-incr' % s: .6, 'arms/%s-lowerarm-muscle-incr' % s: .7, 'arms/%s-upperarm-shoulder-muscle-incr' % s: .15, 'ears/%s-ear-scale-incr' % s: .15})
    z['ears/l-ear-wing-incr'] = .10; z['cheek/l-cheek-bones-incr'] = .40; z['nose/nose-trans-in'] = .08      # kleine Ungleichheiten
    return z


def schnitze(k):
    """Gesicht über die Netzziele hinaus formen (Ruhelage, Meter um die Augenmitte)."""
    V = k.V; e = k.punkt('joint-l-eye'); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; ax = np.abs(x); s = np.sign(x); D = np.zeros_like(V)
    g = lambda cx, cy, cz, r: np.exp(-((ax - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / r ** 2); w = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))
    D[:, 0] += s * (.0020 * g(.060, .015, -.022, .020) - .0010 * g(.052, .012, -.060, .022) + .0035 * g(.055, .045, -.080, .022)) - x * (.05 * w(.14, .08, y) + .13 * w(-.06, -.12, z) * w(.05, .01, y)) * w(-.17, -.12, z)      # Wangenknochen, Höhlung, Kieferwinkel; Kinn schmaler
    D[:, 1] += -.0030 * g(.026, -.018, .020, .015) - .0030 * g(.040, -.004, -.026, .014) + .0020 * g(.042, -.004, -.054, .015) - .0045 * np.exp(-((x / .015) ** 2 + ((z + .116) / .014) ** 2)) * (y < .03) + .0015 * g(.060, .015, .035, .018)
    D[:, 2] += -.0080 * w(-.040, -.110, z) * w(-.19, -.13, z) * w(.12, .06, y)                # Untergesicht etwas länger
    V = V + D
    # Wangen neben dem Grinsen beruhigen: die Mundformen legen dort scharfe Falten
    F = [f for f in k.F['body']]; a = np.array([(f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f))]); a = np.concatenate([a, a[:, ::-1]]); n = np.maximum(np.bincount(a[:, 0], minlength=len(V)), 1); m = .75 * (g(.047, -.004, -.052, .017) + .8 * g(.052, .01, -.030, .014)).clip(0, 1) * (y < .05) * (np.bincount(a[:, 0], minlength=len(V)) > 0)
    for _ in range(14): V = V + (np.stack([np.bincount(a[:, 0], V[a[:, 1], j], len(V)) for j in range(3)], 1) / n[:, None] - V) * m[:, None]
    k.V = V


def koerper(haltung=True):
    k = Koerper(ziele(), 1.80, beine=1.10, kopf=1.20, augen=1.26); schnitze(k)
    if not haltung: return k
    # Stand: Gewicht auf der hinteren (rechten) Hüfte, linkes Bein locker, Schultern gegen das Becken verdreht, Kopf schräg
    k.versatz = A(-.022, .020, -.012); k.dreh('pelvis', 0, -3.5, -8); k.dreh('spine_01', -2, 2.5, 3); k.dreh('spine_02', 0, 2.5, 5); k.dreh('spine_03', 3, 1.5, 6); k.dreh('clavicle_l', 0, 2, 2); k.dreh('clavicle_r', 0, 3, -2); k.dreh('neck_01', 4, -2, -2); k.dreh('head', -4, -6, -4)
    f = k.kopf['foot_l']; ez = f[2]
    c = k.ort['upperarm_l']; k.greif('upperarm_l', 'lowerarm_l', 'hand_l', c + A(.180, -.170, -.400), (.8, 1, -.1)); k.hand('l', (-.10, -.75, -.60), (.80, -.35, .45), [(30, 48, 30), (46, 60, 34), (52, 66, 36), (54, 66, 36)], (22, 26, 24), 3)
    c = k.ort['upperarm_r']; k.greif('upperarm_r', 'lowerarm_r', 'hand_r', c + A(-.190, -.060, -.470), (-.8, 1, .1)); k.hand('r', (-.05, -.42, -1), (-1, -.15, .10), [(22, 30, 16), (58, 72, 40), (62, 76, 40), (64, 76, 40)], (18, 26, 26), 1)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.185, f[1] - .150, ez), (.45, -1, 0)); k.fuss('l', 0, 28, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.125, f[1] + .070, ez), (-.30, -1, 0)); k.fuss('r', 0, -26, 0)
    return k
