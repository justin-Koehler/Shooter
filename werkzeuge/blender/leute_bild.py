"""Vorschau der Leute (leute.py +bild): alle stehend, dahinter die Hocken (Bürger, Oskar duckt sich) und der Polizist im Anschlag.
Die Haltungen ahmen quelle/leute.js nach (Spiel-Euler XYZ -> Blender: Rx(a) Rz(b) Ry(−c)). Gesichter groß nach $SCHMIER/leute_nah.png.
"""
import os, math
import bpy
from mathutils import Vector, Matrix
import helden_bild as B
from helden_teile import V, RAD
import leute_teile as L


def kopie(o, eltern=None):
    n = o.copy()
    bpy.context.scene.collection.objects.link(n)
    if eltern:
        n.parent = eltern
        n.matrix_parent_inverse = o.matrix_parent_inverse.copy()
    for k in o.children:
        kopie(k, n)
    return n


def knoten(w, name):
    for k in w.children_recursive:
        if k.name.split('.')[0] == name:
            return k


def stelle(o, a=0.0, b=0.0, c=0.0, pos=None):
    t = Vector(pos) if pos is not None else o.matrix_basis.translation.copy()
    o.matrix_basis = Matrix.Translation(t) @ (Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(b, 4, 'Z') @ Matrix.Rotation(-c, 4, 'Y'))


def aus(o):
    o.hide_render = True
    for k in o.children:
        aus(k)


def hocken(w, arme=None):
    """wie leute.js hocke(true): Rumpf an den Hockpunkt, um x geneigt; Standbeine weg, Hockbeine und -arme da."""
    r, hb = knoten(w, 'rumpf'), knoten(w, 'hockbeine')
    stelle(r, -L.NEIG, pos=hb.matrix_basis.translation)
    for g in ('bein_l', 'bein_r') + (('arm_l', 'arm_r') if knoten(w, 'hockarme') else ()):
        aus(knoten(w, g))
    if arme:
        for g, (a, b, c) in arme.items():
            stelle(knoten(w, g), a, b, c)


def buehne(breite, hoehe, aufl):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.device = 'CPU'
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.render.resolution_x, sc.render.resolution_y = aufl
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.42, 0.52, 0.66, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.001))
    bm = bpy.data.materials.new('bodenbild'); bm.use_nodes = True
    bm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.08, 0.085, 0.095, 1)
    bpy.context.active_object.data.materials.append(bm)

    def licht(art, richtung, kraft, farbe, ort=(0, 0, 0), gr=1.0):
        ld = bpy.data.lights.new('l', art); ld.energy = kraft; ld.color = farbe
        if art == 'AREA': ld.size = gr
        l = bpy.data.objects.new('l', ld); sc.collection.objects.link(l); l.location = ort
        l.rotation_euler = (-Vector(richtung)).to_track_quat('-Z', 'Y').to_euler()
    licht('SUN', (-0.35, 1.0, 1.1), 3.4, (1.0, 0.95, 0.86))                  # von vorn links oben (Figuren blicken nach +y)
    licht('SUN', (0.6, -1.0, 0.5), 1.6, (0.6, 0.8, 1.0))                     # kühle Kante von hinten


def kamera(mitte, breite, aufl):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = breite
    o = bpy.data.objects.new('cam', cam); bpy.context.scene.collection.objects.link(o)
    o.location = Vector(mitte) + V(0, 12, 1.1)
    o.rotation_euler = (Vector(mitte) - o.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = aufl
    return o


def bild(wurzeln, pfad):
    d = 0.85
    reihe = list(wurzeln)
    # zweite Reihe: Hocken und Polizist im Anschlag (leute.js: ZIELEN, HOCKARME)
    for w in wurzeln:
        n = w.name
        if n.startswith('buerger') or n == 'techniker' or n == 'polizist':
            k = kopie(w)
            if n == 'polizist':
                stelle(knoten(k, 'arm_r'), math.pi / 2 - 0.05, 0.0, -0.35)
                stelle(knoten(k, 'arm_l'), math.pi / 2 + 0.02, 0.0, 0.45)
            elif n == 'techniker':
                hocken(k, {'arm_l': (0.6, 0, 2.5)})
                for g in ('bein_l', 'bein_r'):
                    aus(knoten(k, g))
            else:
                hocken(k)
            reihe.append(k)
    for i, w in enumerate(reihe):
        w.location = (i * d, 0, 0)
    for w in wurzeln:                          # Hockteile nur bei den Kopien
        for g in ('hockbeine', 'hockarme'):
            if knoten(w, g):
                aus(knoten(w, g))
    B.stoffe_fuer_bild()
    breite = len(reihe) * d + 0.4
    buehne(breite, 2.2, (2200, 560))
    kamera(V((len(reihe) - 1) * d / 2, 0, 0.95), breite, (2200, 560))
    bpy.context.scene.render.filepath = pfad
    bpy.ops.render.render(write_still=True)
    print('Bild', pfad)
    nah = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'leute_nah.png')
    kamera(V(3 * d, 0, 1.55), 7 * d, (2400, 520))
    bpy.context.scene.render.filepath = nah
    bpy.ops.render.render(write_still=True)
    print('Bild', nah)
