"""Ori: Körper, Gesicht und Haltung (MakeHuman-Netz, CC0, stark geformt). Wird von ori_kleid, ori_haar und held_ori benutzt."""
import numpy as np
from held_koerper import Koerper, A, norm, drehmatrix

MA = 'macrodetails/'


def ziele():
    b = MA + 'universal-male-'
    z = {b + 'young-averagemuscle-averageweight': .35, b + 'young-maxmuscle-minweight': .30, b + 'young-averagemuscle-minweight': .35,
         MA + 'asian-male-young': .70, MA + 'asian-male-old': .12, MA + 'caucasian-male-young': .24,
         'torso/torso-vshape-incr': .35, 'torso/measure-shoulder-dist-incr': .45, 'torso/measure-waist-circ-decr': .30, 'torso/torso-muscle-pectoral-incr': .45, 'torso/torso-muscle-dorsi-incr': .3,
         # Kopf: länglich, breiter kantiger Kiefer, hohe Wangenknochen, schmale lange Nase mit deutlichen Flügeln
         'head/head-rectangular': .15, 'head/head-oval': .1, 'head/head-fat-decr': .50, 'head/head-age-incr': .05, 'head/head-scale-vert-incr': .05,
         'chin/chin-width-incr': .12, 'chin/chin-prominent-incr': .45, 'chin/chin-bones-incr': .85, 'chin/chin-height-incr': .15, 'chin/chin-cleft-incr': .25,
         'nose/nose-scale-horiz-decr': .40, 'nose/nose-hump-incr': .15, 'nose/nose-scale-depth-incr': .22, 'nose/nose-scale-vert-incr': .02, 'nose/nose-nostrils-width-incr': .15, 'nose/nose-flaring-incr': .25, 'nose/nose-width1-decr': .25, 'nose/nose-greek-incr': .15,
         'neck/neck-scale-horiz-incr': .25, 'neck/neck-scale-depth-incr': .2, 'neck/measure-neck-height-decr': .15,
         'mouth/mouth-upperlip-volume-decr': .45, 'mouth/mouth-lowerlip-volume-decr': .35, 'mouth/mouth-upperlip-height-decr': .15, 'mouth/mouth-lowerlip-height-decr': .0, 'mouth/mouth-scale-horiz-incr': .20, 'mouth/mouth-cupidsbow-incr': .35, 'mouth/mouth-philtrum-volume-incr': .3, 'mouth/mouth-laugh-lines-in': .15,
         'forehead/forehead-temple-decr': .25, 'eyebrows/eyebrows-trans-down': .25, 'eyebrows/eyebrows-trans-forward': .75, 'eyebrows/eyebrows-angle-up': .15,
         'browDownLeft': .45, 'browDownRight': .52, 'eyeSquintLeft': .10, 'eyeSquintRight': .16, 'mouthFrownLeft': .10, 'mouthFrownRight': .05, 'mouthDimpleRight': .18, 'mouthPressLeft': .05, 'mouthPressRight': .05}
    for s in 'lr':
        z.update({'cheek/%s-cheek-bones-incr' % s: .70, 'cheek/%s-cheek-volume-decr' % s: .62, 'cheek/%s-cheek-inner-decr' % s: .0, 'eyes/%s-eye-scale-incr' % s: .55, 'eyes/%s-eye-corner2-up' % s: .45, 'eyes/%s-eye-bag-incr' % s: .30, 'eyes/%s-eye-eyefold-down' % s: .15,
                  'hands/%s-hand-scale-incr' % s: .30, 'legs/%s-lowerleg-scale-vert-incr' % s: .0, 'feet/%s-foot-scale-incr' % s: .25, 'arms/%s-lowerarm-muscle-incr' % s: .5, 'arms/%s-upperarm-shoulder-muscle-incr' % s: .4, 'ears/%s-ear-lobe-decr' % s: .3})
    z['ears/l-ear-wing-decr'] = .25; z['ears/r-ear-wing-decr'] = .15; z['nose/nose-trans-in'] = .06; z['mouth/mouth-trans-out'] = .05      # kleine Ungleichheiten
    return z


def koerper(haltung=True):
    k = Koerper(ziele(), 1.82, beine=1.075, kopf=1.02, augen=1.22)
    if not haltung: return k
    # Stand: Gewicht auf dem hinteren (rechten) Bein, Hüfte dorthin geschoben und gekippt, Brust gegengedreht, Kopf leicht gesenkt
    k.versatz = A(-.022, .012, -.012); k.dreh('pelvis', 0, -3.0, -5); k.dreh('spine_01', -1, 1.5, 1); k.dreh('spine_02', -2, 1.5, 2); k.dreh('spine_03', -3, 1.5, 4); k.dreh('clavicle_l', 0, 1, 0); k.dreh('clavicle_r', 0, -1, 0); k.dreh('neck_01', 7, -.5, 0); k.dreh('head', 3, -1.5, -3)
    f = k.kopf['foot_l']; ez = f[2]
    c = k.ort['upperarm_l']; k.greif('upperarm_l', 'lowerarm_l', 'hand_l', c + A(.120, -.150, -.465), (.8, 1, .1)); k.hand('l', (.10, -.55, -.85), (.75, -.55, .35), [(8, 14, 8), (14, 20, 10), (20, 26, 14), (26, 30, 16)], (4, 8, 10), 4)
    c = k.ort['upperarm_r']; k.greif('upperarm_r', 'lowerarm_r', 'hand_r', c + A(-.115, -.030, -.525), (-.8, 1, .1)); k.hand('r', (-.10, -.35, -1), (-1, -.25, .05), [(34, 48, 22), (42, 56, 28), (50, 62, 30), (56, 64, 30)], (24, 22, 26), 1)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.150, f[1] - .085, ez), (.35, -1, 0)); k.fuss('l', 0, 20, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.135, f[1] + .075, ez), (-.35, -1, 0)); k.fuss('r', 0, -26, 0)
    return k
