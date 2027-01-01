"""Ori (Ren Akiyama) als graue Skulptur auf dem gemeinsamen Grundnetz kopf_basis.py: Mitte 20, schlank, ruhig, wach.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_ori.py ordner [ansicht ...] [klein]     Ansichten wie in kopf_funke.py
Schreibt ordner/<ansicht>.png und ordner/kopf.npz (wie kopf_funke.py).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_basis import *
from kopf_funke import ANSICHTEN

ZIELE = {
    MA + 'asian-male-young': .62, MA + 'caucasian-male-young': .38,
    MA + 'universal-male-young-maxmuscle-averageweight': .9, MA + 'universal-male-young-averagemuscle-averageweight': .1,
    # große Form: schlank, leicht länglich, Kiefer läuft zum runden Kinn zusammen
    'head/head-oval': .10, 'head/head-rectangular': .12, 'head/head-fat-decr': .35, 'forehead/forehead-temple-incr': .2, 'eyebrows/eyebrows-trans-forward': .28, 'eyebrows/eyebrows-trans-down': .5,
    'chin/chin-bones-incr': .7, 'chin/chin-prominent-incr': .75, 'chin/chin-width-incr': .4, 'chin/chin-height-incr': .15,
    'cheek/*-cheek-bones-incr': .85, 'cheek/*-cheek-volume-decr': .25,
    'neck/neck-scale-horiz-incr': .5, 'neck/neck-scale-depth-incr': .2, 'ears/*-ear-scale-decr': .25,
    # Augen länglich, äußerer Winkel leicht höher, feine Lidfalte
    'eyes/*-eye-scale-incr': .9, 'eyes/*-eye-corner2-up': .35, 'eyes/*-eye-bag-decr': .8, 'eyes/*-eye-trans-out': .1,
    'nose/nose-scale-vert-incr': .1, 'nose/nose-width1-decr': .2, 'nose/nose-width2-decr': .15, 'nose/nose-hump-incr': .25, 'nose/nose-greek-incr': .55, 'nose/nose-scale-depth-incr': .35,
    'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-cupidsbow-incr': .3, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-lowerlip-volume-decr': .15, 'mouth/mouth-trans-backward': .25,
    # Grundausdruck: ruhig und wach, links ein kaum sichtbares Lächeln
    'mouthSmileLeft': .22, 'mouthSmileRight': .08, 'eyeSquintLeft': .15, 'eyeSquintRight': .15, 'browDownLeft': .25, 'browDownRight': .30}


def bauen(roh=False):
    k = Kopf(ZIELE); k.augen_groesser(1.18); k.F0 = k.F
    k.schub((0, 8.5, 10), (7.5, 9, 5), (0, 0, .5)).schub((5.0, -.2, 4.2), (1.6, 2.0, 1.4), (.14, -.16, 0))   # Scheitel; Stirn über der Schläfe ohne Delle
    b = 1 - .095 * stufe(-5., -10.5, k.V[:, 2]) * stufe(-14.5, -11, k.V[:, 2]) * stufe(8.5, 5, k.V[:, 1]); k.V[:, 0] *= b      # Kiefer läuft schlank zu
    k.schub((5.5, 4.4, -7.2), (1.5, 2.2, 1.5), (.42, .1, -.15))                                      # Kieferwinkel bleibt lesbar
    k.schub((1.2, -2.0, -10.6), (1.2, 1.5, 1.0), (.22, -.05, 0))                                     # Kinn rund, nicht spitz
    k.schub((2.4, -1.5, -2.15), (1.25, 1.5, .62), (.03, -.24, 0)).schub((2.35, -1.7, -3.2), (1.1, 1.5, .9), (.04, -.28, 0)).schub((4.3, -.9, -1.75), (1.2, 1.5, .55), (.10, -.17, 0))   # unter dem Auge aufgefüllt, keine Tränensäcke
    k.schub((0, -2.4, .5), (.75, 1.5, 1.0), (0, -.32, 0))                                            # Nasenwurzel: Stirn läuft ohne Stufe in den Nasenrücken
    k.schub((0, 3.5, -14), (5, 6, 4), (0, -.3, 0))
    k.verfeinern(1)
    if roh: k.verfeinern(1); return k
    # ---- Flächen: schmaler und klarer als bei Funke, wie mit dem Falzbein gezogen
    F = k.flaeche
    F((0, -2.4, 5.0), (0, -1, .28), (2.6, 2.5, 2.0), .6)                                             # Stirn vorn
    F((4.6, -.4, 4.6), (.80, -1, .20), (1.5, 2.3, 2.2), .25)                                         # Stirn seitlich
    F((6.8, 3.4, 3.0), (1, -.28, .10), (1.5, 2.4, 2.4), .35)                                         # Schläfe
    F((4.3, -1.0, -2.4), (.50, -1, .32), (1.5, 1.6, .95), .6)                                        # obere Wange
    F((4.7, .6, -6.0), (.90, -1, -.12), (1.7, 2.2, 1.9), .45)                                    # untere Wange
    F((6.4, 4.8, -5.3), (1, -.24, -.08), (1.4, 2.2, 2.3), .55)                                       # Kaumuskel
    F((3.6, -.1, -9.6), (.80, -1, -.18), (1.5, 1.8, 1.2), .45)                                        # Kiefer vorn
    F((0, -2.6, -10.5), (0, -1, -.05), (1.1, 1.2, .8), .4)                                            # Kinn
    F((0, -4, -1.2), (0, -1, .42), (.38, 1.2, 1.5), .55)                                             # Nasenrücken
    F((.85, -2.9, -1.2), (1, -.55, .12), (.5, 1.0, .9), .5)                                          # Nasenseite
    k.glaetten(1)
    k.verfeinern(1)
    K = k.kerbe
    K([(1.0, 1.5), (2.6, 1.9), (4.4, 2.2), (5.6, 1.6)], -.05, .55, wulst=0)                        # Brauenbogen, außen höher
    K([(0, -4.9), (0, -5.4), (0, -5.95)], .05, .24, wulst=0, voll=1.5)                                                   # Philtrum
    K([(-1.2, -8.55), (0, -8.75), (1.2, -8.55)], .06, .36, wulst=.2)                                 # unter der Unterlippe
    k.nase(spitze=(0, -3.72, -3.85), rs=(.66, .56, .58), fluegel=(1.06, -2.75, -4.12), rf=(.44, .85, .50), steg=.23, loch=.27, weich=(.6, .42), tief=.75)
    k.schub((.92, -3.05, -4.62), (.25, .42, .6), (0, .12, .9), hart=4)                               # Nasenlöcher wirklich hohl
    k.glaetten_einfach(4, np.exp(-(((k.V - A(0, -3.0, -4.8)) / A(1.5, 1.6, .55)) ** 2).sum(1) ** 2))       # Ränder rund
    # Hals: Kopfwender, Schlüsselbein, Kehlkopf
    K([(6.0, 7.0, -4.5), (5.3, 5.0, -9), (3.6, 2.6, -13.5), (1.8, 1.2, -16.6)], -.36, .85, wulst=-.25, voll=.5)
    K([(2.4, -17.4), (5.5, -16.9), (10, -15.9), (14, -15.4)], -.30, .6, wulst=-.3)
    k.schub((0, .5, -13.0), (.8, 1.5, .9), (0, -.38, 0))
    q = np.abs(k.V) * [1, 0, 0] + k.V * [0, 1, 1]
    k.glaetten_einfach(35, np.exp(-(((q - A(4.6, .8, -7.4)) / A(2.0, 2.6, 2.6)) ** 2).sum(1)))        # Wange zum Kiefer ruhig, junge Haut
    k.glaetten_einfach(15, np.exp(-(((q - A(3.3, -1.3, -2.2)) / A(2.4, 1.8, .7)) ** 2).sum(1) ** 2))  # keine Tränensäcke
    nz = np.linalg.norm((k.V - A(0, -3.5, -3.3)) / A(2.2, 2.2, 1.5), axis=1)
    r = np.minimum(*[np.linalg.norm(k.V - k.auge * [s, 1, 1], axis=1) for s in (1, -1)])
    k.betonen(.28, 60, stufe(2.1, 2.9, r) * stufe(.8, 1.3, nz) * stufe(-13, -11, k.V[:, 2]) * (1 - .6 * stufe(1.5, 3.5, k.V[:, 2])) * (k.V[:, 1] < 3.5)
              * (1 - .9 * np.exp(-(((q - A(2.7, -1.6, -3.2)) / A(1.6, 2.0, 1.4)) ** 2).sum(1))))                    # nicht neben der Nase, sonst wird es hohl
    return k


if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
    k = bauen(); augen = [augapfel(k.auge * [s, 1, 1], k.augr * 1.02, (.0, -1, -.06)) for s in (1, -1)]; klein = 'klein' in sys.argv
    np.savez_compressed(aus + '/kopf.npz', V=k.V[:k.F0.max() + 1], F=k.F0, alt=k.alt, VS=k.V, FS=k.F, auge=k.auge, augr=k.augr)
    w = [a for a in sys.argv[2:] if a in ANSICHTEN] or list(ANSICHTEN)
    for a in w:
        g, l, *m = ANSICHTEN[a]; roh = ((k.V + .07 * k.normalen())[:k.F0.max() + 1], k.F0)
        bild([bueste(k.V, k.F)] + augen, '%s/%s.png' % (aus, a), g, l, groesse=(560, 700) if klein else (800, 1000), proben=16 if klein else 32, draht=roh if a == 'draht' else None, **(m[0] if m else {}))
    tafel(['%s/%s.png' % (aus, a) for a in w], aus + '/tafel.jpg')
