"""Abnahme für haus_reihe.py: Pilot neben der Wache 9 bei Tageslicht, und Messung der Straßenfassaden.

Aufruf (aus werkzeuge/blender):
    python3 haus_reihe_bild.py                  -> doku/entwuerfe/haus_pilot.png (vorn) und haus_pilot_34.png (3/4)
    python3 haus_reihe_bild.py +nah=<datei.png>  zusätzlich Nahbild nur vom Pilot
    python3 haus_reihe_bild.py +messen          Kennzahlen: Wache 9, backstein_g (Bausatz), Pilot
    python3 haus_reihe_bild.py +kit             -> doku/entwuerfe/haus_kit.png: die 7 Reihenhaus-Typen aus haeuser.glb
Lädt die GLB wie das Spiel und färbt nach Materialnamen (<art>_<rrggbb>). Kamera in Augenhöhe 1.7 m, waagerecht,
mit Objektiv-Shift: senkrechte Kanten bleiben senkrecht.
"""
import os, sys, math
from collections import Counter
import bpy
from mathutils import Vector

HIER = os.path.dirname(os.path.abspath(__file__))
MOD = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle'))
DOKU = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))


def lade(datei, x=0.0, y=0.0, nur=None):
    vorher = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MOD, datei))
    neu = [o for o in bpy.data.objects if o not in vorher]
    for o in neu:
        if nur and o.name.split('.')[0] != nur:
            bpy.data.objects.remove(o, do_unlink=True)
        elif o.parent is None:
            o.location.x += x; o.location.y += y
    bpy.context.view_layer.update()
    return [o for o in bpy.data.objects if o not in vorher and o.type == 'MESH']


def faerbe():
    """gemeinsam.mat setzt nur diffuse_color; das Spiel färbt nach dem Namen – hier genauso."""
    for m in bpy.data.materials:
        art, _, h = m.name.split('.')[0].partition('_')
        if len(h) != 6 or not m.node_tree:
            continue
        b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not b:
            continue
        c = tuple((int(h[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4)) + (1,)
        b.inputs['Base Color'].default_value = c
        b.inputs['Roughness'].default_value = {'glas': 0.12, 'lack': 0.35, 'gold': 0.3, 'metall': 0.4}.get(art, 0.62)
        b.inputs['Metallic'].default_value = 0.5 if art == 'gold' else 0.0
        if art in ('licht', 'leucht'):
            b.inputs['Emission Color'].default_value = c
            b.inputs['Emission Strength'].default_value = 1.0 if art == 'licht' else 5.0


def buehne():
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.render.resolution_x, sc.render.resolution_y = 960, 680
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('himmel'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.45, 0.6, 0.85, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
    bpy.ops.mesh.primitive_plane_add(size=400)
    m = bpy.data.materials.new('boden'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.09, 0.09, 0.1, 1)
    bpy.context.active_object.data.materials.append(m)
    bpy.ops.object.light_add(type='SUN')
    s = bpy.context.active_object; s.data.energy = 3.4; s.data.color = (1.0, 0.94, 0.85); s.data.angle = math.radians(1.5)
    s.rotation_euler = Vector((0.78, 0.42, -0.48)).to_track_quat('-Z', 'Y').to_euler()          # streift die Front von links


def kamera(datei, ort, ziel, objekte):
    """Waagerechte Kamera bei ort, blickt Richtung ziel (x, y); Brennweite und Shift so, dass alle objekte ins Bild passen."""
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('k'); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36
    o = bpy.data.objects.new('k', cam); sc.collection.objects.link(o); o.location = ort
    d = Vector((ziel[0] - ort[0], ziel[1] - ort[1], 0)).normalized()
    psi = math.atan2(-d.x, d.y); o.rotation_euler = (math.pi / 2, 0, psi)
    rechts = Vector((math.cos(psi), math.sin(psi), 0))
    us, vs = [], []
    for ob in objekte:
        for c in ob.bound_box:
            p = ob.matrix_world @ Vector(c) - Vector(ort)
            t = p.dot(d); us.append(p.dot(rechts) / t); vs.append(p.z / t)
    asp = sc.render.resolution_y / sc.render.resolution_x
    cam.lens = min(36 / (max(us) - min(us)), 36 * asp / (max(vs) - min(vs))) / 1.06
    cam.shift_x = (max(us) + min(us)) / 2 * cam.lens / 36
    cam.shift_y = (max(vs) + min(vs)) / 2 * cam.lens / 36
    sc.camera = o; sc.render.filepath = datei
    bpy.ops.render.render(write_still=True)
    print('Bild', datei, 'Brennweite %.1f mm' % cam.lens)


def bilder():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pilot = lade('haus_pilot.glb', -10.0, 0.0)                                                  # Pilot links, Front bei y = -6
    wache = lade('wache9.glb', 8.0, -0.5)                                                       # Wache rechts, gleiche Bauflucht
    faerbe(); buehne()
    kamera(os.path.join(DOKU, 'haus_pilot.png'), (-1.0, -31.0, 1.7), (-1.0, 0.0), pilot + wache)
    kamera(os.path.join(DOKU, 'haus_pilot_34.png'), (-28.0, -24.0, 1.7), (2.0, 2.0), pilot + wache)
    for a in sys.argv[1:]:
        if a.startswith('+nah='):
            kamera(a[5:], (-5.0, -21.0, 1.7), (-10.0, 0.0), pilot)


KIT = {'backstein_k': (10, 10), 'backstein_g': (16, 15), 'backstein_hoch': (16, 15), 'putz_k': (10, 10), 'putz_g': (16, 15),
       'putz_hoch_k': (10, 10), 'putz_hoch_g': (16, 15)}


def kit(datei=os.path.join(DOKU, 'haus_kit.png')):
    """Die 7 Reihenhaus-Typen aus haeuser.glb als Straßenzeile (Fronten in einer Flucht), 3/4-Blick in Augenhöhe.
    putz_ffffff färbt das Spiel je Haus; hier bekommt jedes Putzhaus ein Pastell aus haeuserbild.js."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    x, haeuser = 0.0, []
    for n, (B, T) in KIT.items():
        haeuser += lade('haeuser.glb', x + B / 2, T / 2, nur=n); x += B
    faerbe(); buehne()
    pastell = iter(['e9b98f', 'b8d0c2', 'c8b7d8', 'f0d89c'])
    for o in haeuser:
        for sl in o.material_slots:
            if sl.material and sl.material.name.startswith('putz_ffffff'):
                h = next(pastell); m = sl.material.copy(); sl.material = m
                m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = tuple((int(h[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4)) + (1,)
    sc = bpy.context.scene; sc.cycles.samples = 16; sc.render.resolution_y = 440
    kamera(datei, (-22.0, -66.0, 1.7), (44.0, 0.0), haeuser)


def messe(datei, name, B, T, H, schritt=0.05):
    """Strahlen von vorn auf das Fassadenrechteck B x H (Ebene y = -T/2): Glas, Öffnungen, Vorsprünge, flache Wand, Tiefen."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    o = lade(datei, nur=name)[0]
    me, mw, y0 = o.data, o.matrix_world, -T / 2
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    vorn = sum(len(p.vertices) - 2 for p in me.polygons if (mw @ p.center).y < y0 + 0.6)
    dg, sc = bpy.context.evaluated_depsgraph_get(), bpy.context.scene
    z, tg, tv, n = Counter(), [], [], 0
    for i in range(int(B / schritt)):
        for k in range(int(H / schritt)):
            n += 1
            ok, loc, _, idx, ob, _ = sc.ray_cast(dg, Vector((-B / 2 + (i + 0.5) * schritt, y0 - 5, (k + 0.5) * schritt)), Vector((0, 1, 0)))
            if not ok:
                continue
            d = loc.y - y0
            art = ob.data.materials[ob.data.polygons[idx].material_index].name.split('_')[0]
            if art in ('glas', 'licht'):
                z['glas'] += 1; tg.append(d)
            z['wand'] += art in ('ziegel', 'putz') and abs(d) < 0.02
            z['offen'] += d > 0.08; z['vor'] += d < -0.08; z['gross'] += d < -0.4
            tv.append(-d)
    tg.sort()
    print('== %s: %d Dreiecke, %d Materialien; Fassade %.0f x %.1f m: %d Dreiecke vorn = %.0f /m2'
          % (name, tris, len(me.materials), B, H, vorn, vorn / (B * H)))
    print('   Glas %.0f%%  Öffnung >8cm %.0f%%  vorstehend >8cm %.0f%%  davon >40cm %.0f%%  flache Wand %.0f%%'
          % tuple(100 * z[k] / n for k in ('glas', 'offen', 'vor', 'gross', 'wand')))
    print('   Glas sitzt %.2f m tief (Median), tiefster Glaspunkt %.2f m, weitester Vorsprung %.2f m'
          % (tg[len(tg) // 2], tg[-1], max(tv)))


if __name__ == '__main__':
    if '+kit' in sys.argv:
        kit()
    elif '+messen' in sys.argv:
        messe('wache9.glb', 'wache9', 18, 11, 13.4)
        messe('haeuser.glb', 'backstein_g', 16, 15, 11.8)
        messe('haus_pilot.glb', 'reihe_pilot', 14, 12, 16.55)
    else:
        bilder()
