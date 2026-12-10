"""Probebild der Haustypen als Straßenzeile -> doku/entwuerfe/haeuser.png (Aufruf wie haeuser.py, Argumente: Typen)."""
import os, sys, random
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bpy
from mathutils import Matrix
import entwurf as E, haeuser as Hs, wache9 as W


def strasse():
    Hs.farben()
    nur = [a for a in sys.argv[1:] if not a.startswith('+')] or list(Hs.TYPEN)
    x = 0.0
    for n in nur:
        f, B, T, H, saat = Hs.TYPEN[n]
        W.rnd.seed(saat); o = f(n, B, T, H, random.Random(saat))
        o.location.x = x + B / 2; x += B + 0.6
        for m in o.data.materials:                                   # Probebild: Putz in Pastell wie im Spiel
            if m and m.name.startswith('putz'):
                m.diffuse_color = (0.85, 0.62, 0.45, 1)
    for o in bpy.context.scene.objects:
        o.location.x -= x / 2
    for m in bpy.data.materials:                                     # gemeinsam.mat setzt nur diffuse_color -> Knoten
        m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
        if b:
            b.inputs['Base Color'].default_value = m.diffuse_color; b.inputs['Roughness'].default_value = 0.55
            if m.name.startswith('licht'):
                b.inputs['Emission Color'].default_value = m.diffuse_color; b.inputs['Emission Strength'].default_value = 3
    return dict(name='haeuser', mitte=(0, 0, 10), weite=x * 0.62, gross=True,
                blicke=[('vorn', (0.35, -1.0, 0.18), 50)])


E.BAUER['haeuser'] = strasse
if __name__ == '__main__':
    E.baue('haeuser')
