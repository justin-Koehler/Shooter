"""Chalk (Marisol Rivera) als graue Skulptur auf dem gemeinsamen Grundnetz kopf_basis.py: 24, weich, leicht herzförmig, neugierig und schelmisch.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_chalk.py ordner [ansicht ...] [klein]     Ansichten siehe ANSICHTEN; ohne Angabe alle
Schreibt ordner/<ansicht>.png und ordner/kopf.npz (Grundnetz V, F, alt; Skulptur VS, FS; Augenmitten und Halbmesser).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *

ZIELE = {
    MA + 'caucasian-female-young': .45, MA + 'african-female-young': .35, MA + 'asian-female-young': .20,
    MA + 'universal-female-young-averagemuscle-averageweight': 1.,
    # große Form: weich, leicht herzförmig, volle Wangen, kleines weiches Kinn, aber erwachsen
    'head/head-invertedtriangular': .45, 'head/head-round': .15, 'head/head-scale-vert-decr': .2,
    'chin/chin-width-decr': .45, 'chin/chin-prominent-incr': .35, 'chin/chin-bones-decr': .3, 'chin/chin-height-decr': .1,
    'cheek/*-cheek-volume-incr': .35, 'cheek/*-cheek-bones-incr': .35, 'cheek/*-cheek-inner-incr': .2,
    'neck/neck-scale-horiz-decr': .1, 'ears/*-ear-scale-decr': .3,
    # Augen, Nase, Mund
    'eyes/*-eye-scale-incr': 1.5, 'eyes/*-eye-height2-incr': .45, 'eyes/*-eye-bag-decr': .8, 'eyes/*-eye-corner2-up': .6,
    'nose/nose-scale-vert-decr': .35, 'nose/nose-scale-horiz-decr': .25, 'nose/nose-point-up': .5,
    'mouth/mouth-lowerlip-volume-incr': .45, 'mouth/mouth-upperlip-volume-incr': .65, 'mouth/mouth-upperlip-height-incr': .3, 'mouth/mouth-cupidsbow-incr': .5, 'mouth/mouth-trans-backward': .35,
    # Grundausdruck: schelmisch. Linker Mundwinkel etwas höher, linke Braue minimal gehoben, Augen wach
    'mouthSmileLeft': .72, 'mouthSmileRight': .46, 'mouthDimpleLeft': .1, 'cheekSquintLeft': .32, 'cheekSquintRight': .22,
    'browOuterUpLeft': 1.0, 'browInnerUp': .15}


def bauen():
    k = Kopf(ZIELE); k.augen_groesser(1.28, (2.9, 2.6, 2.1)); k.F0 = k.F
    # ---- Große Formen auf dem Grundnetz
    k.schub((3.9, -1.2, -2.6), (1.6, 1.7, 1.3), (.16, -.40, .14))                                    # Wangenäpfel, vom Lächeln gehoben
    k.schub((0, -1.8, -8.6), (1.5, 1.6, 1.3), (0, -.25, -.20))                                       # Kinn klar vor dem Hals
    k.schub((3.6, -2.0, 2.2), (2.0, 1.8, 1.1), (0, -.08, .16), seite=1)                               # linke Braue minimal höher
    k.verfeinern(1)
    # ---- Flächen: weicher als bei Funke, Übergänge breit
    F = k.flaeche
    F((0, -2.3, 4.8), (0, -1, .30), (2.8, 2.5, 2.0), .5)                                             # Stirn vorn
    F((4.6, -.3, 4.4), (.75, -1, .22), (1.5, 2.2, 2.0), .35)                                         # Stirn seitlich
    F((6.5, 3.0, 2.8), (1, -.28, .10), (1.4, 2.2, 2.2), .3)                                          # Schläfe
    F((4.2, -.9, -2.0), (.50, -1, .25), (1.3, 1.5, .9), .4)                                          # obere Wange
    F((4.8, 1.0, -5.0), (.85, -1, -.18), (2.0, 2.4, 2.0), .25)                                       # untere Wange
    F((3.4, .6, -7.8), (.70, -1, -.25), (1.7, 2.0, 1.4), .25)                                         # Kiefer vorn
    F((0, -3.3, -.9), (0, -1, .45), (.36, 1.1, 1.2), .4)                                             # Nasenrücken
    F((.8, -2.6, -.9), (1, -.55, .12), (.5, .9, .8), .4)                                             # Nasenseite
    k.glaetten(1)
    k.verfeinern(1)
    # ---- Mittlere Formen: Grate und Falten
    K = k.kerbe
    K([(.9, 1.35), (2.4, 2.15), (4.2, 2.1), (5.3, 1.2)], -.06, .50, wulst=0)                          # Brauenbogen
    K([(1.4, -3.4), (2.1, -4.2), (2.6, -5.0)], .025, .32)                                            # Nase-Mund-Falte, nur angedeutet
    # ---- Nase: kurz und fein; Spitze, Flügel, Steg, Löcher
    k.nase(spitze=(0, -3.92, -2.95), rs=(.62, .58, .54), fluegel=(.98, -2.80, -3.18), rf=(.46, .90, .50), steg=.20, loch=.27, weich=(.58, .38), tief=.50)
    k.schub((.66, -3.05, -3.50), (.27, .46, .7), (.03, .15, 1.15), hart=4)                            # Nasenlöcher wirklich hohl
    k.glaetten_einfach(4, np.exp(-(((k.V - A(0, -3.0, -3.75)) / A(1.5, 1.6, .55)) ** 2).sum(1) ** 2))      # Ränder der Nasenlöcher rund
    K([(0, -4.25), (0, -4.80)], .04, .22, wulst=.4)                                                  # Philtrum
    K([(-1.2, -6.75), (0, -6.95), (1.2, -6.75)], .08, .36, wulst=.25)                                # unter der Unterlippe
    # Hals: Kopfwender und Schlüsselbein, zart
    K([(5.4, 6.6, -4.5), (4.8, 5.0, -8.5), (3.2, 3.6, -12.5), (1.5, 2.6, -15.6)], -.20, .85, wulst=-.25, voll=.5)
    # Untere Wange und Kiefer ruhig und rund
    Q = np.abs(k.V) * [1, 0, 0] + k.V * [0, 1, 1]
    k.glaetten_einfach(60, np.exp(-((((Q - A(4.3, .4, -5.9)) / A(2.1, 2.8, 2.4)) ** 2).sum(1)) ** 2))
    k.glaetten_einfach(25, .8 * np.exp(-(((Q - A(3.0, -1.9, -1.95)) / A(1.9, 1.6, .60)) ** 2).sum(1)))        # unter dem Auge glatt, nicht müde
    return k


NAH = dict(mitte=(0, 3, -3.8), brenn=132)
ANSICHTEN = {'vorn': (0, 'studio'), 'links': (40, 'studio'), 'rechts': (-40, 'studio'), 'profil': (90, 'studio'), 'hinten': (180, 'studio'), 'streif': (25, 'streif'), 'oben': (0, 'oben'), 'flach': (0, 'flach'),
             'nah': (28, 'studio', dict(mitte=(.5, -1, -2.6), brenn=250)), 'auge': (12, 'studio', dict(mitte=(3.0, -2, .1), brenn=560)), 'unten': (30, 'studio', dict(mitte=(.5, -1, -3.4), brenn=230, hoch=-28)),
             'nase': (28, 'oben', dict(mitte=(.3, -3, -2.8), brenn=560, hoch=-18)), 'mund': (20, 'studio', dict(mitte=(.5, -3, -5.2), brenn=420)), 'draht': (28, 'flach', dict(mitte=(.3, 1, -3.5), brenn=165))}

if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
    k = bauen(); augen = [augapfel(k.auge * [s, 1, 1], k.augr * 1.02, (.0, -1, -.03), iris=.54, pupille=.27, tiefe=.085) for s in (1, -1)]; klein = 'klein' in sys.argv; n0 = k.F0.max() + 1
    np.savez_compressed(aus + '/kopf.npz', V=k.V[:n0], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or list(ANSICHTEN)
    for a in w:
        g, l, *m = ANSICHTEN[a]
        bild([bueste(k.V, k.F)] + augen, '%s/%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=16 if klein else 32, draht=((k.V + .07 * k.normalen())[:n0], k.F0) if a == 'draht' else None, **dict(NAH, **(m[0] if m else {})))
    tafel(['%s/%s.png' % (aus, a) for a in w], aus + '/tafel.jpg')
