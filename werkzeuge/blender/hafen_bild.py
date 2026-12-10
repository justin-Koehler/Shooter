"""Probebild des Hafen-Bausatzes -> doku/entwuerfe/hafen.png (Steg mit Kaimauer, Tor, Booten und Kram).

Aufruf:  python3 hafen_bild.py [=pfad.png]       Cycles, 32 Proben, 960 x 680, 2 Kerne.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
if '+bild' not in sys.argv:
    sys.argv.append('+bild')
import bpy
from mathutils import Vector
from gemeinsam import leeren, mat, quader
import hafen as H

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe', 'hafen.png'))
PI = math.pi


def stelle(n, x, y, z=0.0, d=0.0):
    o = H.BAUER[n](); o.name = n
    o.location = (x, y, z); o.rotation_euler = (0, 0, d)
    return o


def stoffe():
    for m in bpy.data.materials:
        m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
        if not b:
            continue
        art = m.name.split('_')[0]; c = m.diffuse_color
        b.inputs['Base Color'].default_value = c
        b.inputs['Roughness'].default_value = {'holz': 0.75, 'wasser': 0.08}.get(art, 0.6)
        if art == 'leucht':
            b.inputs['Emission Color'].default_value = c
            b.inputs['Emission Strength'].default_value = 3.0


def szene():
    leeren()
    w = quader('w', (80, 80, 0.1), (0, -20, -0.05), mat('wasser', '2a7fa8'))
    quader('kai', (80, 20, 0.6), (0, 12.6, -0.3), mat('matt', 'b8b0a2'))
    for j in range(5):                                       # Kaimauer mit Lücke für den Steg
        for s in (-1, 1):
            stelle('kai_kante', s * (6.76 + 4 * j), 2.6)
    stelle('steg_tor', 0, 2.6)
    for i in range(6):                                       # Steg: 30 m, Wurzel an der Mauer
        stelle('steg_feld', 0, 4.0 - 2.5 - i * 5.0)
    stelle('steg_kopf', 0, 4.0 - 30.0)
    for y in (-3.5, -13.5, -23.5):
        stelle('poller', -3.3, y); stelle('poller_rot', 3.3, y - 5)
        stelle('klampe', 3.45, y + 2.5, d=PI / 2)
    for y in (-6.0, -16.0):
        stelle('fender', 4.0, y, d=-PI / 2); stelle('fender', -4.0, y + 4, d=PI / 2)
    stelle('leiter', -3.98, -11.0, d=PI / 2)
    stelle('laterne_hafen', 2.9, -24.0); stelle('laterne_hafen', -3.1, -9.0)
    stelle('rettungsring', -3.2, -18.5, d=-PI / 2)
    stelle('fischkisten', 2.2, -4.5, d=0.3); stelle('netzhaufen', -2.2, -21.0, d=0.6)
    stelle('reusen', 2.3, -12.0, d=-0.2); stelle('seilrolle', -2.4, -14.5)
    stelle('hafenmeister', 1.9, -20.0, d=PI / 2)
    stelle('kisten', -2.3, -5.5, d=PI / 2 + 0.1)
    for n in ('fischkisten', 'kisten', 'netzhaufen', 'reusen', 'seilrolle', 'poller', 'laterne_hafen', 'rettungsring', 'hafenmeister', 'klampe'):
        for o in bpy.data.objects:
            if o.name.startswith(n) and abs(o.location.x) < 4.1 and o.location.y < 2.0:
                o.location.z = 0.4
    stelle('ruderboot', 5.5, -12.0, d=PI / 2 + 0.06)
    stelle('fischerboot', -6.6, -16.0, d=-PI / 2)
    stelle('dalben', 9.0, -30.0); stelle('boje', -9.0, -33.0); stelle('boje_gelb', 6.0, -38.0); stelle('spitzboje', 15.0, -42.0)


def buehne(kam, ziel, brenn, pfad):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.render.resolution_x, sc.render.resolution_y = 960, 680
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.42, 0.62, 0.95, 1); bg.inputs['Strength'].default_value = 0.9
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10))
    s = bpy.context.active_object; s.data.energy = 4.2; s.data.angle = math.radians(4); s.data.color = (1.0, 0.93, 0.82)
    s.rotation_euler = Vector((-0.5, -0.8, 0.8)).to_track_quat('Z', 'Y').to_euler()
    cam = bpy.data.cameras.new('kam'); cam.lens = brenn
    o = bpy.data.objects.new('kam', cam); sc.collection.objects.link(o)
    o.location = kam; o.rotation_euler = (Vector(ziel) - Vector(kam)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    stoffe()
    sc.render.filepath = pfad
    bpy.ops.render.render(write_still=True)
    print('Bild', pfad)


if __name__ == '__main__':
    pfad = next((a[1:] for a in sys.argv[1:] if a.startswith('=')), ZIEL)
    os.makedirs(os.path.dirname(pfad), exist_ok=True)
    szene()
    buehne((17.0, -40.0, 9.0), (0.0, -14.0, 0.6), 30, pfad)
