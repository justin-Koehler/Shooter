"""Brask Bau building site for the prologue (Day Shift) -> modelle/baustelle.glb

Aufruf:  Blender -b --python-expr "import sys; sys.argv=['baustelle.py']; exec(open('werkzeuge/blender/baustelle.py').read())"
Own designs in a stylised hero-shooter look (chunky, bevelled shapes, clean colour fields): Brask yellow, anthracite,
warm orange, teal accents. One root per piece; the game places and repeats them (ereignisse.js, _baustelle).
Roots: zaun, bauwagen, geruest, buehne, traeger, kabeltrommel, pylon, bake, dixi, schubkarre, kiste, mischer (+ trommel),
kran (+ ausleger), bauroboter (+ kopf, arm_l, arm_r), plakat_ständer. Origin on the ground, front towards -y (game +z).
"""
import os, sys, math
HIER = os.path.join(os.getcwd(), 'werkzeuge', 'blender') if '__file__' not in globals() else os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from gemeinsam import leeren, mat, quader, zylinder, fuege, exportiere, eltern

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'baustelle.glb'))
PI = math.pi
GELB, ANTH, ORANGE, TUERKIS = 'f2b82a', '34383f', 'f0782a', '2fb8b0'


def m(art, f): return mat(art, f)


def zaun():
    t = [quader('t', (3.2, 0.06, 2.0), (0, 0, 1.15), m('glas', 'b8c4c8'), 0.02)]               # mesh panel (see-through)
    for x in (-1.6, 1.6):
        t.append(quader('t', (0.08, 0.08, 2.1), (x, 0, 1.05), m('metall', 'c9ccd0'), 0.02))
        t.append(quader('t', (0.5, 0.32, 0.18), (x, 0, 0.09), m('lack', ORANGE), 0.05))         # feet
    t.append(quader('t', (3.2, 0.03, 0.5), (0, -0.05, 1.6), m('lack', GELB), 0.02))               # banner strip
    t.append(quader('t', (1.1, 0.02, 0.36), (0, -0.075, 1.6), m('lack', ANTH), 0.01))             # BRASK block on it
    return fuege('zaun', t)


def bauwagen():
    t = [quader('t', (6.0, 2.6, 2.4), (0, 0, 1.55), m('lack', GELB), 0.12),
         quader('t', (6.1, 2.7, 0.18), (0, 0, 2.82), m('lack', ANTH), 0.06),
         quader('t', (1.0, 0.06, 2.0), (1.8, -1.32, 1.35), m('lack', ANTH), 0.04)]                   # door
    for x in (-1.9, -0.4):
        t.append(quader('t', (1.1, 0.06, 0.8), (x, -1.32, 1.9), m('glas', '2a6a8a'), 0.03))
    for x in (-2.2, 2.2):
        for y in (-0.9, 0.9):
            t.append(zylinder('t', 0.32, 0.25, (x, y, 0.32), m('matt', '1b1b1b'), 12, 'y'))
    t.append(quader('t', (5.0, 1.4, 0.08), (-0.6, -1.95, 2.65), m('lack', TUERKIS), 0.03))         # awning
    for x in (-2.8, 1.6):
        t.append(quader('t', (0.06, 0.06, 2.6), (x, -2.6, 1.3), m('metall', 'c9ccd0')))
    t.append(quader('t', (0.8, 0.5, 0.9), (-2.4, -1.9, 0.45), m('lack', ORANGE), 0.06))            # coffee cart
    t.append(zylinder('t', 0.12, 0.3, (-2.4, -1.9, 1.05), m('metall', 'c9ccd0'), 10))
    t.append(quader('t', (0.14, 0.7, 1.1), (-1.0, -1.34, 1.3), m('lack', 'c8261a'), 0.03))       # red fire cabinet
    t.append(quader('t', (0.08, 0.5, 0.8), (-1.0, -1.42, 1.3), m('glas', 'd0e8f0'), 0.02))
    return fuege('bauwagen', t)


def geruest():
    t = []
    for x in (-2.5, 0, 2.5):
        for y in (0, 1.2):
            t.append(quader('t', (0.09, 0.09, 9), (x, y, 4.5), m('metall', 'c9ccd0')))
    for z in (3, 6, 9):
        t.append(quader('t', (5.2, 1.3, 0.12), (0, 0.6, z), m('holz', '9a7048'), 0.02))
        t.append(quader('t', (5.2, 0.06, 0.08), (0, -0.05, z + 1.0), m('lack', ORANGE)))
    t.append(quader('t', (5.0, 0.04, 5.5), (0, -0.12, 5.2), m('glas', 'e8e2d0'), 0.02))          # tarp
    t.append(quader('t', (3.6, 0.03, 1.4), (0, -0.16, 6.2), m('lack', GELB), 0.02))               # Brask banner
    return fuege('geruest', t)


def buehne():
    t = [quader('t', (12, 7, 1.1), (0, 0, 0.55), m('lack', ANTH), 0.08)]
    for x in (-5.6, 5.6):
        for y in (-3.2, 3.2):
            t.append(quader('t', (0.3, 0.3, 7), (x, y, 4.6), m('metall', 'aab0b6'), 0.04))
    t.append(quader('t', (11.6, 0.3, 0.4), (0, -3.2, 8.0), m('metall', 'aab0b6'), 0.04))
    t.append(quader('t', (11.6, 0.3, 0.4), (0, 3.2, 8.0), m('metall', 'aab0b6'), 0.04))
    for i in range(14):                                                                             # festoon lights
        x = -5.4 + i * 0.83
        t.append(zylinder('t', 0.09, 0.14, (x, -3.25, 7.55 - 0.35 * math.sin(i / 13 * PI)), m('leucht', 'ffd27a'), 8))
    t.append(quader('t', (4, 0.2, 2.2), (-3.4, 3.3, 2.2), m('lack', TUERKIS), 0.05))
    return fuege('buehne', t)


def traeger():
    t = []
    for i, (y, z) in enumerate([(0, 0.15), (0.45, 0.15), (0.22, 0.47)]):
        t.append(quader('t', (6, 0.36, 0.08), (0, y, z - 0.12), m('lack', 'c0512a'), 0.01))
        t.append(quader('t', (6, 0.36, 0.08), (0, y, z + 0.12), m('lack', 'c0512a'), 0.01))
        t.append(quader('t', (6, 0.06, 0.24), (0, y, z), m('lack', 'c0512a')))
    for x in (-2.2, 2.2):
        t.append(quader('t', (0.3, 1.0, 0.1), (x, 0.22, 0.03), m('holz', '9a7048'), 0.02))
    return fuege('traeger', t)


def kabeltrommel():
    t = [zylinder('t', 0.6, 0.08, (0, -0.4, 0.62), m('holz', 'a8805a'), 20, 'y'),
         zylinder('t', 0.6, 0.08, (0, 0.4, 0.62), m('holz', 'a8805a'), 20, 'y'),
         zylinder('t', 0.38, 0.72, (0, 0, 0.62), m('matt', '2b2b2b'), 20, 'y')]
    return fuege('kabeltrommel', t)


def pylon():
    t = [quader('t', (0.42, 0.42, 0.05), (0, 0, 0.025), m('matt', '2b2b2b'), 0.02),
         zylinder('t', 0.17, 0.7, (0, 0, 0.4), m('lack', ORANGE), 12, r2=0.03),
         zylinder('t', 0.13, 0.1, (0, 0, 0.42), m('matt', 'f4f4f0'), 12, r2=0.1)]
    return fuege('pylon', t)


def bake():
    t = [quader('t', (0.25, 0.2, 1.1), (0, 0, 0.55), m('lack', 'f4f4f0'), 0.04)]
    for z in (0.25, 0.65):
        t.append(quader('t', (0.26, 0.21, 0.18), (0, 0, z), m('lack', 'd83a2a'), 0.03))
    t.append(quader('t', (0.42, 0.42, 0.08), (0, 0, 0.04), m('matt', '2b2b2b'), 0.02))
    t.append(zylinder('t', 0.08, 0.1, (0, 0, 1.18), m('leucht', 'ffb02a'), 10))                     # blinking lamp
    return fuege('bake', t)


def dixi():
    t = [quader('t', (1.2, 1.2, 2.3), (0, 0, 1.15), m('lack', TUERKIS), 0.1),
         quader('t', (1.25, 1.25, 0.12), (0, 0, 2.35), m('matt', 'f4f4f0'), 0.05),
         quader('t', (0.8, 0.05, 1.8), (0, -0.62, 1.05), m('lack', '27a09a'), 0.04)]
    return fuege('dixi', t)


def schubkarre():
    t = [quader('t', (0.8, 1.1, 0.4), (0, 0.1, 0.62), m('lack', GELB), 0.08),
         zylinder('t', 0.22, 0.1, (0, -0.6, 0.22), m('matt', '1b1b1b'), 14, 'x')]
    for x in (-0.25, 0.25):
        t.append(quader('t', (0.05, 1.5, 0.05), (x, 0.2, 0.5), m('metall', 'aab0b6'), 0.01))
    return fuege('schubkarre', t)


def kiste():
    t = [quader('t', (0.9, 0.5, 0.45), (0, 0, 0.225), m('lack', 'c8261a'), 0.04),
         quader('t', (0.92, 0.52, 0.06), (0, 0, 0.46), m('lack', ANTH), 0.02)]
    return fuege('kiste', t)


def mischer():
    t = [quader('t', (1.6, 1.0, 0.4), (0, 0, 0.55), m('lack', ANTH), 0.06)]
    for x in (-0.6, 0.6):
        t.append(zylinder('t', 0.3, 0.12, (x, -0.55, 0.3), m('matt', '1b1b1b'), 12, 'y'))
    rumpf = fuege('mischer', t)
    tr = zylinder('trommel', 0.7, 1.5, (0, 0, 1.45), m('lack', ORANGE), 20, 'x', r2=0.45, fase=0.05)
    tr.rotation_euler = (0, -0.45, 0); bpy.context.view_layer.update()
    tr = fuege('trommel', [tr], (0, 0, 1.45))
    eltern(tr, rumpf)
    return rumpf


def kran():
    t = []
    for x in (-0.6, 0.6):
        for y in (-0.6, 0.6):
            t.append(quader('t', (0.14, 0.14, 22), (x, y, 11), m('lack', GELB)))
    for z in range(1, 22, 2):
        t.append(quader('t', (1.3, 1.3, 0.12), (0, 0, z), m('lack', GELB)))
    t.append(quader('t', (3, 3, 1), (0, 0, 0.5), m('matt', '8c8c88'), 0.08))
    turm = fuege('kran', t)
    a = [quader('t', (20, 0.9, 0.9), (6, 0, 22.6), m('lack', GELB), 0.05),
         quader('t', (2.2, 1.6, 1.6), (-4.5, 0, 22.4), m('matt', '8c8c88'), 0.1),                   # counterweight
         quader('t', (1.6, 1.4, 1.4), (0.8, 0, 21.8), m('lack', ANTH), 0.1),                         # cab
         quader('t', (1.0, 0.04, 0.6), (0.8, -0.72, 21.9), m('glas', '2a6a8a')),
         zylinder('t', 0.03, 10, (13, 0, 17.6), m('matt', '2b2b2b'), 6),                             # cable
         quader('t', (1.4, 1.4, 0.5), (13, 0, 12.4), m('holz', '9a7048'), 0.05)]
    aus = fuege('ausleger', a, (0, 0, 22))
    eltern(aus, turm)
    return turm


def bauroboter():
    """A friendly worker robot: round torso, a hard-hat head with a teal visor, chunky arms and boots."""
    gelb, anth = m('lack', GELB), m('lack', ANTH)
    rumpf = [quader('t', (0.9, 0.62, 0.9), (0, 0, 1.25), gelb, 0.2), quader('t', (0.94, 0.66, 0.16), (0, 0, 1.0), anth, 0.06),
             quader('t', (0.32, 0.05, 0.2), (0, -0.33, 1.4), m('leucht', '2fe0d0'), 0.03)]
    for x in (-0.22, 0.22):
        rumpf.append(quader('t', (0.26, 0.32, 0.8), (x, 0, 0.42), anth, 0.08))
        rumpf.append(quader('t', (0.32, 0.46, 0.18), (x, -0.06, 0.09), gelb, 0.06))
    r = fuege('bauroboter', rumpf)
    kopf = fuege('kopf', [quader('t', (0.5, 0.46, 0.38), (0, 0, 1.92), anth, 0.12), zylinder('t', 0.34, 0.16, (0, 0, 2.14), gelb, 20, r2=0.3, fase=0.04),
                          quader('t', (0.38, 0.05, 0.12), (0, -0.24, 1.94), m('leucht', '2fe0d0'), 0.03)], (0, 0, 1.75))
    eltern(kopf, r)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        a = fuege(n, [quader('t', (0.22, 0.22, 0.55), (s * 0.6, 0, 1.3), anth, 0.07), quader('t', (0.28, 0.28, 0.26), (s * 0.6, 0, 0.92), gelb, 0.08)], (s * 0.6, 0, 1.55))
        eltern(a, r)
    return r


def main():
    leeren()
    wurzeln = [f() for f in (zaun, bauwagen, geruest, buehne, traeger, kabeltrommel, pylon, bake, dixi, schubkarre, kiste, mischer, kran, bauroboter)]
    exportiere(ZIEL, wurzeln)


main()
