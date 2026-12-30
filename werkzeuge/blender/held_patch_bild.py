"""Vorschau aus der fertigen modelle/patch.glb: python3 held_patch_bild.py <modell> <blick> <ziel.png> [nur|ohne=name,name] [pfad.glb]
blick: vorn, drei, hinten, seite, ich (Ich-Sicht wie quelle/schuss.js), nah"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren, _srgb
from helden_teile import V
import helden_bild as B

HIER = os.path.dirname(os.path.abspath(__file__))
name, blick, ziel = sys.argv[1:4]
ohne = set()
zeige = False
for a in sys.argv[4:]:
    if a.startswith('ohne='): ohne = set(a[5:].split(','))
glb = next((a for a in sys.argv[4:] if a.endswith('.glb')), os.path.join(HIER, '..', '..', 'modelle', 'patch.glb'))
leeren()
bpy.ops.import_scene.gltf(filepath=glb)
B.ARTEN.update(lack=(0.4, 0.1), panzer=(0.5, 0.25), metall=(0.35, 0.6))
for m in bpy.data.materials:
    t = m.name.rsplit('_', 1)
    m.diffuse_color = (*_srgb(t[1][:6]), 1)
B.stoffe_fuer_bild()
for m in bpy.data.materials:
    if m.name.startswith('scheibe'): m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.25; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.05
for m in bpy.data.materials:                      # bemalt: Eckfarben auf die Grundfarbe
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    if not b or m.name.split('_')[0] in ('leucht', 'display', 'taxi', 'scheibe'): continue
    c, x = nt.nodes.new('ShaderNodeVertexColor'), nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
    x.inputs[6].default_value = b.inputs['Base Color'].default_value; nt.links.new(c.outputs[0], x.inputs[7]); nt.links.new(x.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = max(0.62, b.inputs['Roughness'].default_value)
for m in bpy.data.materials:                      # Prüfgesicht: u färbt rot, v grün? nein – freundliche Augen als Knoten
    if m.name.startswith('display'):
        nt = m.node_tree; b = nt.nodes['Principled BSDF']
        S = 256
        im = bpy.data.images.new('gesicht', S, S)
        px = []
        for y in range(S):
            for x in range(S):
                u, v = x / S, 1 - y / S       # v läuft in der GLB nach oben
                an = 0
                for s in (0.27, 0.73):
                    dx = (u - s) / 0.10; bogen = 0.60 - 0.22 * dx * dx
                    if abs(dx) < 1 and abs(v - bogen) < 0.055: an = 1
                dx = (u - 0.5) / 0.09
                if abs(dx) < 1 and abs(v - (0.27 + 0.07 * dx * dx)) < 0.03: an = 1
                if u < 0.03 and v < 0.05: an = 1
                px += [0.02 + 0.15 * an, 0.03 + 0.9 * an, 0.04 + 0.6 * an, 1]
        im.pixels = px
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.extension = 'EXTEND'
        nt.links.new(t.outputs[0], b.inputs['Base Color']); nt.links.new(t.outputs[0], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = 1.2
if '+rueck' in sys.argv:                          # Rückseiten (im Spiel unsichtbar) knallig zeigen
    for m in bpy.data.materials:
        nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
        if not b: continue
        g, e, x = nt.nodes.new('ShaderNodeNewGeometry'), nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeMixShader')
        e.inputs[0].default_value = (1, 0, 1, 1); e.inputs[1].default_value = 3
        aus = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        nt.links.new(g.outputs['Backfacing'], x.inputs[0]); nt.links.new(b.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], aus.inputs[0])


def alle(o):
    yield o
    for k in o.children: yield from alle(k)


w = next(o for o in bpy.context.scene.objects if o.parent is None and o.name == name)
if '+patch' in sys.argv:                          # Patch auf den Sitz des Mechs stellen
    h = bpy.context.scene.objects['held_patch']; h.location = (0, -0.12, 2.27)
    h.parent = w
    ohne |= {'waffe'}
for o in list(bpy.context.scene.objects):
    if o not in set(alle(w)): o.hide_render = True
for o in alle(w):
    if o.name.split('.')[0] in ohne:
        for k in alle(o): k.hide_render = True
B.buehne()
sc = bpy.context.scene
sc.cycles.samples = 20
sc.render.threads = 1
bpy.context.view_layer.update()
pk = [o.matrix_world @ Vector(c) for o in alle(w) if o.type == 'MESH' and not o.hide_render for c in o.bound_box]
lo = Vector([min(p[i] for p in pk) for i in range(3)]); hi = Vector([max(p[i] for p in pk) for i in range(3)])
m = (lo + hi) / 2; gr = max(hi - lo)
bo = next(o for o in sc.objects if o.name.startswith('Circle'))
cam = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', cam); sc.collection.objects.link(c); sc.camera = c
if blick == 'cockpit':
    bo.hide_render = True
    c.matrix_world = Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
    cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(52); cam.clip_start = 0.03
    sc.render.resolution_x, sc.render.resolution_y = 1280, 720
elif blick == 'ich':
    bo.hide_render = True
    # three: Kamera im Ursprung, blickt −z; Waffe: gelenk(RUHE, Drehung 0.05/0.3/0) * blaster.rotation.y = 90°
    zuB = Matrix.Rotation(math.pi / 2, 4, 'X')                 # three (y oben) -> Blender (z oben)
    G = Matrix.Translation((0.285, -0.225, -0.55)) @ (Matrix.Rotation(0.05, 4, 'X') @ Matrix.Rotation(0.3, 4, 'Y')) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    w.matrix_world = zuB @ G @ zuB.inverted() @ w.matrix_world
    c.matrix_world = zuB
    cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(52); cam.clip_start = 0.03
    sc.render.resolution_x, sc.render.resolution_y = 960, 540
else:
    bo.location.z = lo.z - 0.002; bo.scale = (gr, gr, 1)
    r = {'vorn': (0, -1, 0.12), 'drei': (0.62, -1, 0.28), 'drei2': (-0.62, -1, 0.28), 'hinten': (0.45, 1, 0.35), 'hinten2': (-0.45, 1, 0.35), 'seite': (1, 0, 0.1), 'oben': (0.3, -1, 1.0),
         'links': (0.0, 1, 0.25), 'rechts': (0, -1, 0.25), 'nah': (0.45, -1, 0.15), 'fern': (0.4, -1, 0.1)}[blick]
    cam.lens = 70
    if blick == 'nah':
        m = Vector((m.x, m.y, hi.z - gr * 0.33)); gr *= 0.55
    c.location = m + Vector(r).normalized() * gr * (2.35 if blick != 'fern' else 14)
    c.rotation_euler = (m - c.location).to_track_quat('-Z', 'Y').to_euler()
    q = hi - lo
    sc.render.resolution_x, sc.render.resolution_y = (640, 640)
    if w.name == 'patch_waffe': sc.render.resolution_x, sc.render.resolution_y = (960, 540); cam.lens = 85
    for l in sc.objects:                        # Licht mit der Größe mitnehmen
        if l.type == 'LIGHT' and l.data.type == 'AREA':
            l.location = l.location * gr / 1.4; l.data.energy *= 0.5 * (gr / 1.4) ** 2; l.data.size *= gr / 1.4
if len(ohne) == 0 or True:
    sc.render.filepath = ziel
    bpy.ops.render.render(write_still=True)
