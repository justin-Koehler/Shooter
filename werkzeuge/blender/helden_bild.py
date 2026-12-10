"""Vorschaubilder der Helden (Cycles, wenige Proben): Stoffe je Art, Tageslicht mit Kantenlicht, Kamera auf Augenhöhe."""
import os, math
import bpy
from mathutils import Vector
from gemeinsam import mat
from helden_teile import V, RAD, BILDER

ARTEN = {'matt': (0.85, 0.0), 'gummi': (0.9, 0.0), 'lack': (0.28, 0.15), 'panzer': (0.42, 0.5), 'metall': (0.4, 0.65),
         'chrom': (0.2, 1.0), 'glas': (0.06, 0.6), 'stein': (0.8, 0.0)}


def stoffe_fuer_bild():
    """Diffusfarbe -> Principled (Rauheit/Metall je Art), Leuchtendes strahlt."""
    for m in bpy.data.materials:
        art = m.name.rsplit('_', 1)[0]
        m.use_nodes = True
        b = m.node_tree.nodes.get('Principled BSDF')
        if b is None:
            continue
        c = tuple(m.diffuse_color)
        b.inputs['Base Color'].default_value = c
        r, me = ARTEN.get(art, (0.6, 0.0))
        b.inputs['Roughness'].default_value = r
        b.inputs['Metallic'].default_value = me
        if art == 'lack':
            b.inputs['Coat Weight'].default_value = 0.6
        if art.startswith('leucht') or art.startswith('licht'):
            b.inputs['Emission Color'].default_value = c
            b.inputs['Emission Strength'].default_value = 2.6


def buehne():
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 16
    sc.cycles.device = 'CPU'
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.render.resolution_x, sc.render.resolution_y = 576, 720
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.42, 0.52, 0.66, 1); bg.inputs['Strength'].default_value = 0.75
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=2.2, fill_type='NGON', location=(0, 0, -0.001))
    bm_ = bpy.data.materials.new('bodenbild'); bm_.use_nodes = True
    bm_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.07, 0.075, 0.085, 1)
    bm_.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8
    bpy.context.active_object.data.materials.append(bm_)

    def licht(art, ort, kraft, farbe, gr=1.0, ziel=(0, 0, 1.0)):
        ld = bpy.data.lights.new('l', art); ld.energy = kraft; ld.color = farbe
        if art == 'AREA': ld.size = gr
        if art == 'SUN': ld.angle = RAD(3)
        l = bpy.data.objects.new('l', ld); sc.collection.objects.link(l); l.location = ort
        l.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    licht('SUN', (-2.5, -3.0, 4.0), 3.2, (1.0, 0.95, 0.86))          # Tageslicht von vorn rechts oben (Sicht des Helden)
    licht('AREA', (2.4, 2.6, 2.4), 420, (0.62, 0.82, 1.0), 1.6)     # Kante kühl von hinten links
    licht('AREA', (-2.2, 2.4, 1.8), 220, (1.0, 0.85, 0.7), 1.4)     # Kante warm von hinten rechts


def bild(wurzel, pfad, hoehe=1.85, richtung=(-0.58, -0.81, 0.0), aufl=None, nah=False):
    sc = bpy.context.scene
    if aufl:
        sc.render.resolution_x, sc.render.resolution_y = aufl
    for o in sc.objects:                      # nur dieser Held
        if o.name.startswith('held_') and o is not wurzel:
            def aus(x):
                x.hide_render = True
                for k in x.children: aus(k)
            aus(o)
    m = V(0, 0, hoehe * (0.74 if nah else 0.51))
    cam = bpy.data.cameras.new('cam'); cam.lens = 120 if nah else 50
    o = bpy.data.objects.new('cam', cam); sc.collection.objects.link(o)
    o.location = m + Vector(richtung).normalized() * hoehe * 1.62 + V(0, 0, hoehe * 0.27)
    o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o
    sc.render.filepath = pfad
    bpy.ops.render.render(write_still=True)
    sc.render.resolution_x, sc.render.resolution_y = 576, 720
    bpy.data.objects.remove(o, do_unlink=True)
    for x in sc.objects:
        if x.name.startswith('held_') or x.parent:
            x.hide_render = False
    print('Bild', pfad)
