"""Funke (Jonas Keller) als graue Skulptur auf dem gemeinsamen Grundnetz kopf_basis.py: Mitte 30, breit, kräftig, freundlich.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_funke.py ordner [ansicht ...]     Ansichten siehe ANSICHTEN; ohne Angabe alle
Schreibt ordner/<ansicht>.png und ordner/kopf.npz (Grundnetz V, F, alt; Skulptur VS, FS; Augenmitten und Halbmesser).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *

ZIELE = {
    MA + 'caucasian-male-young': 1.,
    MA + 'universal-male-young-maxmuscle-averageweight': .7, MA + 'universal-male-young-averagemuscle-averageweight': .3,
    # große Form: breites, leicht rechteckiges Gesicht
    'head/head-rectangular': .30, 'head/head-square': .08, 'head/head-back-scale-depth-decr': .2,
    'forehead/forehead-temple-incr': .3, 'eyebrows/eyebrows-trans-forward': .35,
    'chin/chin-width-incr': .55, 'chin/chin-prominent-incr': .45, 'chin/chin-bones-incr': .8, 'chin/chin-cleft-incr': .2,
    'cheek/*-cheek-bones-incr': .7, 'cheek/*-cheek-volume-decr': .05,
    'neck/neck-scale-horiz-incr': .55, 'neck/neck-scale-depth-incr': .2,
    # Augen, Nase, Mund
    'eyes/*-eye-scale-incr': 1.0, 'eyes/*-eye-height2-incr': .15, 'eyes/*-eye-bag-decr': .6, 'eyes/*-eye-trans-out': .15,
    'nose/nose-scale-vert-decr': .35, 'nose/nose-width1-incr': .15, 'nose/nose-width2-incr': .25, 'nose/nose-point-width-incr': .0, 'nose/nose-hump-incr': .15, 'nose/nose-point-up': .3, 'nose/nose-flaring-incr': .7,
    'mouth/mouth-scale-horiz-incr': .35, 'mouth/mouth-lowerlip-volume-incr': .45, 'mouth/mouth-cupidsbow-incr': .3, 'mouth/mouth-upperlip-volume-incr': .35,
    # Grundausdruck: leichtes Lächeln, links etwas mehr; wache, freundliche Augen
    'mouthClose': .0, 'mouthSmileLeft': .50, 'mouthSmileRight': .30, 'cheekSquintLeft': .45, 'cheekSquintRight': .35, 'browOuterUpLeft': .12}


def bauen():
    k = Kopf(ZIELE); k.augen_groesser(1.17); k.F0 = k.F
    # ---- Große Formen auf dem Grundnetz: Schädel, Kiefer, Kinn, Hals
    k.schub((0, 8.5, 10), (7.5, 9, 5), (0, 0, .7)).schub((6.0, 5, 8.0), (3.0, 7, 3.0), (.45, 0, .25))
    k.schub((6.0, 5.2, -8.0), (2.2, 3.0, 2.2), (.80, .1, 0)).schub((4.2, .4, -10.2), (2.0, 2.4, 1.5), (.45, -.1, 0)).schub((1.5, -1.6, -10.6), (1.3, 1.5, 1.2), (.35, -.35, -.10))
    k.schub((3.9, -1.4, -3.2), (1.7, 1.8, 1.3), (.10, -.28, .10))                                    # Wangenpolster, vom Lächeln gehoben
    k.schub((0, 3.5, -14), (5, 6, 4), (0, -.5, 0))                                                   # Hals kräftig nach vorn
    k.verfeinern(1)
    # ---- Flächen: ruhige, klar begrenzte Ebenen mit weichen Übergängen
    F = k.flaeche
    F((0, -2.2, 5.2), (0, -1, .28), (2.8, 2.5, 2.0), .7)                                             # Stirn vorn
    F((4.9, -.4, 4.8), (.75, -1, .22), (1.6, 2.3, 2.2), .45)                                         # Stirn seitlich
    F((7.2, 3.4, 3.2), (1, -.28, .10), (1.5, 2.4, 2.4), .35)                                          # Schläfe
    F((4.5, -.9, -2.5), (.50, -1, .22), (1.5, 1.6, 1.0), .55)                                        # obere Wange
    F((5.2, 1.0, -6.0), (.85, -1, -.10), (1.8, 2.2, 1.9), .45)                                        # untere Wange
    F((7.1, 5.0, -5.5), (1, -.22, -.05), (1.5, 2.2, 2.4), .6)                                        # Kaumuskel
    F((4.4, .4, -9.2), (.75, -1, -.15), (1.6, 1.8, 1.3), .5)                                         # Kiefer vorn
    F((0, -2.4, -9.9), (0, -1, -.05), (1.4, 1.2, .9), .6)                                            # Kinn
    F((0, -4, -1.2), (0, -1, .45), (.42, 1.2, 1.5), .5)                                              # Nasenrücken
    F((.95, -2.8, -1.2), (1, -.55, .12), (.55, 1.0, .9), .5)                                        # Nasenseite
    k.glaetten(1)
    k.verfeinern(1)
    # ---- Mittlere Formen: Grate und Falten
    K = k.kerbe
    K([(.9, 1.3), (2.5, 2.1), (4.5, 2.1), (5.7, 1.1)], -.11, .55, wulst=0)                          # Brauenbogen
    K([(1.55, -3.5), (2.6, -4.9), (3.45, -6.3), (3.6, -7.0)], .055, .30)                             # Nase-Mund-Falte
    K([(1.5, -1.3), (2.6, -2.0), (4.1, -2.1)], .025, .30)                                             # Tränenrinne
    K([(5.2, .1), (6.0, .5)], .02, .16); K([(5.2, -.5), (6.1, -.6)], .025, .16)   # Lachfalten
    K([(0, -4.9), (0, -5.7)], .05, .22, wulst=.4)                                                    # Philtrum
    K([(-1.5, -7.9), (0, -8.15), (1.5, -7.9)], .12, .40, wulst=.25)                                  # unter der Unterlippe
    K([(3.9, 2.9), (4.35, 1.4)], .06, .10, seite=-1, wulst=.5)                                       # Narbe in der rechten Braue
    # ---- Nase: Spitze, Flügel, Steg, Löcher
    k.schub((0, -4.2, -2.5), (.8, 1.6, 1.15), (0, -.22, 0))                                          # Nasenrücken gerade bis zur Spitze
    k.nase(spitze=(0, -3.98, -3.62), rs=(.76, .64, .66), fluegel=(1.30, -2.95, -4.0), rf=(.55, 1.0, .58), weich=(.6, .32))
    # Hals: Kopfwender, Schlüsselbein, Kehlkopf
    K([(6.2, 7.0, -4.5), (5.6, 5.0, -9), (3.8, 2.6, -13.5), (1.9, 1.2, -16.6)], -.38, .95, wulst=-.25, voll=.5)
    K([(2.4, -17.4), (5.5, -16.9), (10, -15.9), (14, -15.4)], -.32, .65, wulst=-.3)
    k.schub((0, .5, -13.2), (.9, 1.6, 1.0), (0, -.40, 0))
    # kleine Unregelmäßigkeit: alter Nasenbruch
    k.schub((0, -3.8, -1.6), (1.1, 1.6, 1.0), (.15, -.09, 0), seite=1)
    k.glaetten_einfach(25, np.exp(-(((np.abs(k.V) * [1, 0, 0] + k.V * [0, 1, 1] - A(5.0, 1.2, -7.8)) / A(1.9, 2.5, 2.0)) ** 2).sum(1)))   # Wange zum Kiefer ruhig
    nz = np.linalg.norm((k.V - A(0, -3.5, -3.5)) / A(2.2, 2.2, 1.5), axis=1)
    r = np.minimum(*[np.linalg.norm(k.V - k.auge * [s, 1, 1], axis=1) for s in (1, -1)])
    k.betonen(.30, 60, stufe(2.1, 2.9, r) * stufe(.8, 1.3, nz) * stufe(-13, -11, k.V[:, 2]) * (1 - .6 * stufe(1.5, 3.5, k.V[:, 2])) * (k.V[:, 1] < 3.5))           # Flächen deutlicher, Augen unberührt
    return k


ANSICHTEN = {'vorn': (0, 'studio'), 'links': (40, 'studio'), 'rechts': (-40, 'studio'), 'profil': (90, 'studio'), 'hinten': (180, 'studio'), 'streif': (25, 'streif'), 'oben': (0, 'oben'), 'flach': (0, 'flach'),
             'nah': (28, 'studio', dict(mitte=(.5, -1, -2.6), brenn=250)), 'auge': (12, 'studio', dict(mitte=(3.0, -2, .1), brenn=560)), 'unten': (30, 'studio', dict(mitte=(.5, -1, -3.6), brenn=230, hoch=-28)), 'nase': (28, 'oben', dict(mitte=(.3, -3, -3.2), brenn=560, hoch=-18)), 'mund': (20, 'studio', dict(mitte=(.5, -3, -5.8), brenn=420))}

ANSICHTEN['draht'] = (28, 'flach', dict(mitte=(.3, 1, -3.5), brenn=165))

if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
    k = bauen(); augen = [augapfel(k.auge * [s, 1, 1], k.augr * 1.02, (.0, -1, -.10)) for s in (1, -1)]; klein = 'klein' in sys.argv
    np.savez_compressed(aus + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or list(ANSICHTEN)
    for a in w:
        g, l, *m = ANSICHTEN[a]; roh = ((k.V + .07 * k.normalen())[:k.F0.max() + 1], k.F0); dr = a == 'draht'
        bild([bueste(k.V, k.F)] + augen, '%s/%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=16 if klein else 32, draht=roh if dr else None, **(m[0] if m else {}))
    tafel(['%s/%s.png' % (aus, a) for a in w], aus + '/tafel.jpg')
