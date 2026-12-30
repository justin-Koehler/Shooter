"""Ori: Körper, Gesicht und Haltung (MakeHuman-Netz, CC0, stark geformt). Wird von ori_kleid, ori_haar und held_ori benutzt."""
import numpy as np
from held_koerper import Koerper, A, norm, drehmatrix

MA = 'macrodetails/'


def ziele():
    b = MA + 'universal-male-'
    z = {b + 'young-averagemuscle-averageweight': .20, b + 'young-maxmuscle-minweight': .42, b + 'young-averagemuscle-minweight': .38,
         MA + 'asian-male-young': .58, MA + 'asian-male-old': .06, MA + 'caucasian-male-young': .36,
         'torso/torso-vshape-incr': .55, 'torso/measure-shoulder-dist-incr': .35, 'torso/measure-waist-circ-decr': .70, 'torso/torso-muscle-pectoral-incr': .25, 'torso/torso-muscle-dorsi-incr': .3, 'hip/hip-scale-horiz-decr': .35,
         # Kopf: schmal und lang, harter Kiefer, hohe Wangenknochen, gerade schmale Nase
         'head/head-rectangular': .35, 'head/head-fat-decr': .80, 'head/head-scale-horiz-decr': .12, 'head/head-scale-vert-incr': .0, 'head/head-angle-out': .15,
         'chin/chin-width-decr': .45, 'chin/chin-prominent-incr': .60, 'chin/chin-bones-incr': .75, 'chin/chin-height-incr': .0, 'chin/chin-cleft-incr': .15,
         'nose/nose-scale-horiz-decr': .55, 'nose/nose-hump-incr': .08, 'nose/nose-scale-depth-incr': .30, 'nose/nose-scale-vert-decr': .15, 'nose/nose-width1-decr': .45, 'nose/nose-greek-incr': .45,
         'neck/neck-scale-horiz-incr': .25, 'neck/neck-scale-depth-incr': .2, 'neck/measure-neck-height-incr': .15,
         'mouth/mouth-upperlip-volume-decr': .15, 'mouth/mouth-lowerlip-volume-decr': .0, 'mouth/mouth-trans-up': .25, 'mouth/mouth-scale-horiz-incr': .0, 'mouth/mouth-cupidsbow-incr': .75, 'mouth/mouth-philtrum-volume-incr': .3, 'mouth/mouth-scale-vert-incr': .25,
         'forehead/forehead-temple-decr': .35, 'forehead/forehead-scale-vert-decr': .5, 'eyebrows/eyebrows-trans-down': .55, 'eyebrows/eyebrows-trans-forward': .65, 'eyebrows/eyebrows-angle-up': .35,
         'browDownLeft': .80, 'browDownRight': .95, 'eyeSquintLeft': .24, 'eyeSquintRight': .34, 'mouthFrownLeft': .22, 'mouthFrownRight': .08}
    for s in 'lr':
        z.update({'cheek/%s-cheek-bones-incr' % s: .70, 'cheek/%s-cheek-volume-decr' % s: .30, 'cheek/%s-cheek-inner-decr' % s: .0, 'eyes/%s-eye-scale-incr' % s: .85, 'eyes/%s-eye-corner2-up' % s: .75, 'eyes/%s-eye-height2-decr' % s: .30, 'eyes/%s-eye-height3-decr' % s: .20,
                  'hands/%s-hand-scale-incr' % s: .40, 'feet/%s-foot-scale-incr' % s: .15, 'arms/%s-lowerarm-muscle-incr' % s: .45, 'arms/%s-upperarm-shoulder-muscle-incr' % s: .30, 'ears/%s-ear-lobe-decr' % s: .3})
    z['ears/l-ear-wing-decr'] = .25; z['ears/r-ear-wing-decr'] = .15; z['nose/nose-trans-in'] = .06; z['mouth/mouth-trans-out'] = .05      # kleine Ungleichheiten
    return z


def schnitze(k):
    """Gesicht über die Netzziele hinaus formen (Ruhelage, Meter um die Augenmitte): harte Ebenen an Wange, Kiefer, Braue."""
    V = k.V; e = k.punkt('joint-l-eye'); x, y, z = V[:, 0], V[:, 1] - e[1], V[:, 2] - e[2]; ax = np.abs(x); s = np.sign(x); D = np.zeros_like(V)
    g = lambda cx, cy, cz, r: np.exp(-((ax - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / r ** 2); w = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1)); kopf = w(-.17, -.13, z) * w(.12, .08, y)
    D[:, 0] += -x * .055 * kopf * w(.07, .02, z)                                              # schmaler
    D[:, 0] += s * (.0050 * g(.058, .045, -.078, .024) + .0030 * g(.056, .012, -.022, .018) - .0020 * g(.050, .008, -.056, .021))   # Kieferwinkel, Jochbein, Wangenhöhle
    D[:, 1] += -.0030 * g(.030, -.015, .020, .016) - .0025 * g(.036, -.004, -.024, .014) + .0014 * g(.040, -.004, -.052, .016) - .0030 * np.exp(-((x / .016) ** 2 + ((z + .118) / .014) ** 2)) * (y < .03)   # Braue, Wange, Kinn
    D[:, 2] += -.0020 * g(.0, -.005, -.125, .022)
    k.V = V + D


def koerper(haltung=True):
    k = Koerper(ziele(), 1.84, beine=1.17, kopf=1.03, augen=1.12); schnitze(k)
    if not haltung: return k
    # Stand: aufrecht und gestreckt, Gewicht leicht auf dem hinteren Bein, Schultern zurück
    k.versatz = A(-.010, .008, -.010); k.dreh('pelvis', 0, -1.2, -3); k.dreh('spine_01', 0, .6, 1); k.dreh('spine_02', 1, .6, 1); k.dreh('spine_03', 1, .6, 1.5); k.dreh('clavicle_l', 0, 0, 3); k.dreh('clavicle_r', 0, 0, -3); k.dreh('neck_01', 1, 0, 0); k.dreh('head', 4, -.8, -2)
    f = k.kopf['foot_l']; ez = f[2]
    c = k.ort['upperarm_l']; k.greif('upperarm_l', 'lowerarm_l', 'hand_l', c + A(.135, -.075, -.500), (.8, 1, .1)); k.hand('l', (.12, -.40, -.92), (.85, -.45, .20), [(4, 10, 6), (12, 18, 9), (20, 26, 13), (28, 32, 16)], (2, 6, 8), 6)
    c = k.ort['upperarm_r']; k.greif('upperarm_r', 'lowerarm_r', 'hand_r', c + A(-.135, -.030, -.520), (-.8, 1, .1)); k.hand('r', (-.10, -.35, -1), (-1, -.25, .05), [(34, 48, 22), (42, 56, 28), (50, 62, 30), (56, 64, 30)], (24, 22, 26), 1)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.155, f[1] - .050, ez), (.35, -1, 0)); k.fuss('l', 0, 18, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.150, f[1] + .045, ez), (-.35, -1, 0)); k.fuss('r', 0, -22, 0)
    return k
