"""Probebild der Dinge -> doku/entwuerfe/dinge.png (Argumente wie dinge.py)."""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
if '+bild' not in sys.argv:
    sys.argv.append('+bild')
import bpy
import entwurf as E, dinge as D


def reihe():
    nur = [a for a in sys.argv[1:] if not a.startswith('+')] or [n for n in D.BAUER if n != 'schirmgeruest']
    x = 0.0
    for n in nur:
        o = D.BAUER[n](); w = o.dimensions.x
        o.location.x = x + w / 2; x += w + 1.0
    for o in bpy.context.scene.objects:
        o.location.x -= x / 2
    for m in bpy.data.materials:                                     # gemeinsam.mat setzt nur diffuse_color -> Knoten
        m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
        if not b:
            continue
        c = (0.55, 0.32, 0.22, 1) if m.name.startswith('putz') else m.diffuse_color
        b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = 0.55
        if m.name.startswith(('licht', 'leucht')):
            b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = 3
    return dict(name='dinge', mitte=(0, 0, 3), weite=x * 0.55, gross=True, blicke=[('vorn', (0.35, -1.0, 0.25), 45)])


E.BAUER['dinge'] = reihe
if __name__ == '__main__':
    E.baue('dinge')
