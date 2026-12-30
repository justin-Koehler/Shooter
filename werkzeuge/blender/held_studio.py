"""Studio für Heldenporträts: Hohlkehle in Heldenfarbe, Hauptlicht, zwei Kantenlichter, Porträtkamera (Cycles)."""
import math
import bpy
from mathutils import Vector


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04 else v / 12.92 for v in c)


def studio(wand, kante_l, kante_r, haupt=(1.0, 0.95, 0.88), kraft=1.0, umgebung=0.35, licht_wand=1.0):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 8
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    w = bpy.data.worlds.new('studio'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*[.45 * a + .55 * .55 for a in lin(wand)], 1); bg.inputs['Strength'].default_value = umgebung
    # Hohlkehle
    pr = [(-9, 0)] + [(3.0 + 2.5 * math.sin(a), 2.5 - 2.5 * math.cos(a)) for a in (math.pi / 2 * i / 16 for i in range(17))] + [(5.5, 12)]
    vs = [(x, y, z) for y, z in pr for x in (-14, 14)]
    me = bpy.data.meshes.new('kehle'); me.from_pydata(vs, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pr) - 1)])
    for p in me.polygons: p.use_smooth = True
    m = bpy.data.materials.new('kehle'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(wand), 1); b.inputs['Roughness'].default_value = 0.55
    me.materials.append(m); o = bpy.data.objects.new('kehle', me); sc.collection.objects.link(o)

    def licht(ort, ziel, energie, farbe, gr):
        d = bpy.data.lights.new('l', 'AREA'); d.energy = energie * kraft; d.color = farbe; d.size = gr
        l = bpy.data.objects.new('l', d); sc.collection.objects.link(l); l.location = ort
        l.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    licht((-2.6, -3.4, 3.4), (0, 0, 1.1), 330, haupt, 1.3)
    licht((1.6, -4.2, 1.9), (0, 0, 1.4), 130, (1.0, .97, .94), 2.6)
    licht((2.4, 2.3, 2.6), (0, 0, 1.2), 420, kante_l, 0.9)
    licht((-2.6, 2.1, 2.2), (0, 0, 1.1), 330, kante_r, 0.9)
    licht((0, 1.8, 3.6), (0, 5.4, 2.2), 420 * licht_wand, lin(wand) if False else (1, 1, 1), 2.0)


def foto(pfad, ziel, richtung, abstand, brenn=70, aufl=(600, 750), proben=24, blende=None):
    sc = bpy.context.scene
    c = bpy.data.cameras.new('cam'); c.lens = brenn; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36
    o = bpy.data.objects.new('cam', c); sc.collection.objects.link(o)
    z = Vector(ziel); o.location = z + Vector(richtung).normalized() * abstand
    o.rotation_euler = (z - o.location).to_track_quat('-Z', 'Y').to_euler()
    if blende: c.dof.use_dof = True; c.dof.focus_distance = abstand; c.dof.aperture_fstop = blende
    sc.camera = o; sc.cycles.samples = proben
    sc.render.resolution_x, sc.render.resolution_y = aufl; sc.render.filepath = pfad
    bpy.ops.render.render(write_still=True); print('Bild', pfad)
