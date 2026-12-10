"""Funke's fire axe (Feuerwehraxt) -> modelle/axt.glb, root 'axt'.

Aufruf:  Blender -b --python-expr "import sys; sys.argv=['axt.py']; exec(open('werkzeuge/blender/axt.py').read())"
A classic pick-head fire axe: hickory handle with a red-painted end and black grip tape, a red head with a steel blade
(a bevel along the edge) and the pick on the back, a brass plate engraved STATION 9. Origin at the grip, handle along +y,
blade towards +z (the game turns it into the hand).
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.path.join(os.getcwd(), 'werkzeuge', 'blender')
sys.path.insert(0, HIER)
import bpy
from gemeinsam import leeren, mat, quader, zylinder, fuege, exportiere

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'axt.glb'))


def baue():
    holz, rot, stahl, griff, messing = mat('matt', 'b08850'), mat('lack', 'c8261a'), mat('metall', 'c8ccd2'), mat('matt', '1a1a1a'), mat('gold', 'd69a34')
    t = []
    t.append(zylinder('stiel', 0.019, 0.82, (0, 0.24, 0), holz, 10, 'y', r2=0.016))
    t.append(zylinder('ende', 0.022, 0.1, (0, -0.15, 0), rot, 10, 'y'))
    for i in range(4):
        t.append(zylinder('band', 0.0215, 0.035, (0, -0.06 + i * 0.05, 0), griff, 10, 'y'))
    # head: a wedge body, the blade (steel, wider at the edge), the pick on the back
    t.append(quader('kopf', (0.05, 0.13, 0.1), (0, 0.62, 0.0), rot, 0.006))
    t.append(quader('klinge', (0.024, 0.19, 0.1), (0, 0.62, 0.1), stahl, 0.004))
    t.append(quader('schneide', (0.008, 0.21, 0.02), (0, 0.62, 0.155), stahl, 0.002))
    d = zylinder('dorn', 0.026, 0.15, (0, 0.62, -0.12), rot, 8, 'y', r2=0.003)
    d.rotation_euler = (-math.pi / 2, 0, 0); t.append(d)
    t.append(quader('schild', (0.052, 0.045, 0.03), (0, 0.5, 0.0), messing, 0.003))
    return fuege('axt', t)


def main():
    leeren()
    o = baue()
    exportiere(ZIEL, [o])


main()
