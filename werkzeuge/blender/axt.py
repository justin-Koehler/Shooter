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


def profil(name, pts, dicke, material, fase=0.0, x=0.0):
    """A flat outline in the (z, y) plane (z forward, y along the handle), extruded dicke along x, edges rounded."""
    import bmesh
    me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new()
    vs = [bm.verts.new((x - dicke / 2, y, z)) for (z, y) in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.x += dicke
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    if fase > 0:
        md = o.modifiers.new('fase', 'BEVEL'); md.width = fase; md.segments = 2; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='fase')
    o.data.materials.append(material)
    return o


# 29 Dec (Justin: the world and the look should be higher quality): a real fire-axe silhouette instead of boxes –
# a curved, flaring blade with a polished steel edge, a tapering pick, a collar around the eye, a wrapped grip
KOPF = [(-0.03, 0.665), (0.03, 0.665), (0.08, 0.68), (0.13, 0.712), (0.172, 0.752), (0.19, 0.745), (0.203, 0.71), (0.21, 0.665),
        (0.212, 0.62), (0.209, 0.57), (0.2, 0.528), (0.186, 0.494), (0.168, 0.5), (0.128, 0.532), (0.078, 0.562), (0.03, 0.576),
        (-0.03, 0.576), (-0.075, 0.588), (-0.125, 0.6), (-0.178, 0.612), (-0.128, 0.632), (-0.075, 0.648)]
SCHNEIDE = [(0.158, 0.735), (0.172, 0.752), (0.19, 0.745), (0.203, 0.71), (0.21, 0.665), (0.212, 0.62), (0.209, 0.57), (0.2, 0.528),
            (0.186, 0.494), (0.168, 0.5), (0.152, 0.515), (0.165, 0.55), (0.172, 0.6), (0.172, 0.64), (0.168, 0.69)]


def baue():
    holz, rot, stahl, griff, messing = mat('matt', 'b5884e'), mat('lack', 'd0281c'), mat('metall', 'd8dde4'), mat('matt', '1c1c1e'), mat('gold', 'e0a23a')
    gelb = mat('lack', 'f2c230')
    t = []
    t.append(zylinder('stiel', 0.0205, 0.84, (0, 0.23, 0), holz, 14, 'y', r2=0.0165))
    t.append(zylinder('ende', 0.025, 0.09, (0, -0.15, 0), rot, 14, 'y', r2=0.022, fase=0.004))
    t.append(zylinder('knauf', 0.027, 0.02, (0, -0.2, 0), griff, 14, 'y', fase=0.004))
    for i in range(5):
        t.append(zylinder('band', 0.0225, 0.03, (0, -0.075 + i * 0.042, 0), griff if i % 2 == 0 else gelb, 14, 'y'))
    t.append(profil('kopf', KOPF, 0.034, rot, 0.005))
    t.append(profil('schneide', SCHNEIDE, 0.038, stahl, 0.003))
    t.append(quader('kragen', (0.048, 0.11, 0.075), (0, 0.62, 0.0), rot, 0.008))
    t.append(quader('keil', (0.05, 0.016, 0.03), (0, 0.682, 0.0), stahl, 0.003))
    t.append(quader('schild', (0.05, 0.04, 0.034), (0, 0.5, 0.0), messing, 0.004))
    return fuege('axt', t)


def main():
    leeren()
    o = baue()
    exportiere(ZIEL, [o])


main()
