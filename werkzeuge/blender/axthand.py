"""Funkes rechter Handschuh, der die Axt greift -> modelle/axthand.glb, Wurzel 'axthand'.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/axthand.py
Vorher hielt die Hand vom Gewehrgriff die Axt: Zeigefinger am Abzug, Daumen abgespreizt. Hier schließt sich die Faust um den Stiel.
Stiel längs +z durch den Ursprung, Handrücken nach -y, Handschuh und Ärmel wie in waffe.py.
"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from gemeinsam import leeren
import waffe
from waffe import hand, farben, bericht, saeubere_glb, V, TON
from waffe_form import male, ausmisten, EXPORT

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'axthand.glb'))


def faust():
    kette = [(-0.008, -0.036), (0.032, -0.029), (0.0385, 0.003), (0.018, 0.031)]
    S = {'zeige': 0.0440, 'mittel': 0.0175, 'ring': -0.0085, 'klein': -0.0330}
    F = {f: [V(a + 0.004 * (f == 'mittel') - 0.004 * (f == 'klein'), b, S[f]) for a, b in kette] for f in S}
    F['klein'][3] = F['klein'][2] + (F['klein'][3] - F['klein'][2]) * 0.85
    # Daumen: vom Ballen links um den Stiel, die Kuppe liegt auf Zeige- und Mittelfinger
    D = [V(-0.066, 0.004, 0.012), V(-0.040, 0.036, 0.034), V(-0.006, 0.0500, 0.0420), V(0.024, 0.0530, 0.0330)]
    innen = lambda p: V(0, 0, p.z)
    W = V(-0.090, -0.012, -0.012); d = V(-0.75, -0.35, -0.45)
    xr = -0.031
    teller = [V(xr, y, z) for z in (0.050, -0.038) for y in (-0.0460, -0.0200)]
    wurzel = [V(xr - 0.001, y, z) for z in (0.049, -0.036) for y in (-0.046, -0.020)]
    wurzel += [V(-0.036, 0.018, 0.040), V(-0.046, 0.032, 0.036), V(-0.054, 0.034, 0.022), V(-0.068, 0.018, 0.010), V(-0.034, 0.022, 0.004)]
    return hand('axthand', F, D, innen, V(0, -1, 0), V(1, 0, 0), W, d, teller, wurzel)


def main():
    waffe.SEG = 2
    leeren(); farben()
    o = faust(); ausmisten(o, [o]); male(o, [o], extra=TON['axthand'])
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=ZIEL, **EXPORT)
    saeubere_glb(ZIEL); bericht(o)


if __name__ == '__main__':
    main()
