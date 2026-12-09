"""Ground kit in the stylised look (sample for the player): kerb stones, drain grate, manhole cover.

Call:  <python-with-bpy> werkzeuge/blender/boden.py [target.glb]     ->  modelle/boden.glb

Each model is one object, origin on the street surface (z = 0). Kerb stones lie along x, the street side is -y,
they are 1 m long, stand 0.16 m above the street and reach 0.14 m into the ground; a flat gutter slab (0.3 m) lies
before each on the street side. Three variants, each a little
different and a little crooked, so a row never looks ruled. Material names as everywhere ("<art>_<rrggbb>").
"""
import os, sys, math, random
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from gemeinsam import leeren, mat, quader, zylinder, fuege, exportiere
from wache9 import runde, prisma

ZIEL = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].endswith('.glb') else os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'boden.glb'))
rnd = random.Random(4)


def bordstein(name, farbe, absenkung=0.0):
    """Kerb stone; absenkung lowers it (dropped kerb in front of a gate)."""
    h = 0.16 - absenkung
    l = 0.985 + rnd.uniform(-0.012, 0.008)
    o = quader('t', (l, 0.34, h + 0.14), (0, 0.17, (h - 0.14) / 2 + rnd.uniform(-0.006, 0.01)), mat('stein', farbe), 0, (0, math.radians(rnd.uniform(-0.6, 0.6)), math.radians(rnd.uniform(-0.5, 0.5))))
    runde(o, 0.045 if h > 0.08 else 0.025)
    rinne = runde(quader('t', (l, 0.3, 0.03), (0, -0.15, -0.003), mat('stein', '767a82')), 0.008)        # gutter slab on the street side
    return fuege(name, [o, rinne])


def gully(name):
    EISEN, RAHMEN = mat('metall', '3b3f47'), mat('metall', '4b505a')
    t = [runde(quader('t', (0.72, 0.5, 0.06), (0, 0, -0.012), RAHMEN), 0.02)]
    t.append(quader('t', (0.6, 0.38, 0.05), (0, 0, -0.03), mat('matt', '15171c')))
    for i in range(5):
        t.append(runde(quader('t', (0.07, 0.38, 0.05), (-0.24 + i * 0.12, 0, 0.002), EISEN), 0.015))
    return fuege(name, t)


def deckel(name):
    EISEN, RAHMEN = mat('metall', '4a4e58'), mat('metall', '3a3d45')
    t = [runde(zylinder('t', 0.5, 0.05, (0, 0, -0.01), RAHMEN, 28), 0.012)]
    t.append(runde(zylinder('t', 0.42, 0.05, (0, 0, 0.004), EISEN, 28), 0.012))
    for w in range(6):                                                                         # fat ribs like a wheel
        a = w * math.pi / 3
        t.append(runde(quader('t', (0.3, 0.07, 0.03), (0.22 * math.cos(a), 0.22 * math.sin(a), 0.03), RAHMEN, 0, (0, 0, a)), 0.012))
    t.append(runde(zylinder('t', 0.11, 0.035, (0, 0, 0.032), RAHMEN, 16), 0.01))
    for w in range(2):
        a = w * math.pi + 0.5
        t.append(zylinder('t', 0.03, 0.03, (0.34 * math.cos(a), 0.34 * math.sin(a), 0.02), mat('matt', '15171c'), 10))
    return fuege(name, t)


if __name__ == '__main__':
    leeren()
    objs = [bordstein('bordstein_a', 'c9c3b6'), bordstein('bordstein_b', 'd3ccbd'), bordstein('bordstein_c', 'bfbaae'),
            bordstein('bordstein_tief', 'c9c3b6', 0.12), gully('gully'), deckel('deckel')]
    exportiere(ZIEL, objs)
