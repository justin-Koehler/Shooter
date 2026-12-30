"""Licht und Bilder zum Stiltest: python3 funke_stil_licht.py name:grad:steig:breite:hoehe:hoehe_m:neigung ..."""
import bpy, math, sys, os
from mathutils import Vector
from PIL import Image
import numpy as np
AUS = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke_stil/')
bpy.ops.wm.open_mainfile(filepath=AUS + 'kopf.blend')
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
for m in bpy.data.materials:
    if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes:
        p = m.node_tree.nodes['Principled BSDF']; art = m.name.split('_')[0]
        p.inputs['Roughness'].default_value = .12 if art == 'auge' else .82; p.inputs['Specular IOR Level'].default_value = .5 if art == 'auge' else .15
        for t in list(m.node_tree.nodes):
            if t.type == 'NORMAL_MAP': t.inputs['Strength'].default_value = .6
            if art == 'auge' and t.type == 'TEX_IMAGE' and t.image.colorspace_settings.name != 'Non-Color': m.node_tree.links.new(t.outputs['Color'], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .12
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.16, .15, .26, 1); bg.inputs['Strength'].default_value = .9
m0 = Vector((0, -.02, -.015))
def licht(ort, kraft, farbe, gr):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = kraft; l.color = farbe; l.size = gr; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o)
    o.location = m0 + Vector(ort); o.rotation_euler = (-Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
def bild(name, grad, steig, B, H, hoch, neig):
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o)
    kopf = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in kopf: o.rotation_euler = (math.radians(neig), 0, 0)
    a, e = math.radians(grad), math.radians(steig)
    def dreh(dg, hoehe, r): t = a + math.radians(dg); return (math.sin(t) * r, -math.cos(t) * r, hoehe)
    licht(dreh(-55, .45, .9), 9, (1, .80, .60), .35)          # warmes Hauptlicht schräg
    licht(dreh(135, .35, .8), 34, (1, .60, .30), .25)         # warme Lichtkante von hinten
    licht(dreh(-150, .15, .7), 14, (1, .55, .28), .18)
    licht(dreh(80, -.05, .9), 2.2, (.45, .50, 1.0), .9)       # kühle Aufhellung
    licht(dreh(-140, .25, .9), 7, (.55, .70, 1.0), .4)
    c = bpy.data.cameras.new('c'); c.lens = 85; c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o)
    d = hoch * 85 / 24; o.location = m0 + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d; o.rotation_euler = (m0 - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    sc.render.resolution_x, sc.render.resolution_y = B, H; sc.render.filepath = name; bpy.ops.render.render(write_still=True)
    im = np.asarray(Image.open(name).convert('RGBA'), float) / 255; y, x = np.mgrid[0:H, 0:B] / [[[H]], [[B]]]
    g = np.exp(-(((x - .80) / .45) ** 2 + ((y - .75) / .40) ** 2))[..., None]; hg = np.array([.17, .17, .21]) * (1 - g) + np.array([.55, .38, .27]) * g
    r = np.random.default_rng(3).random((H // 24 + 2, B // 24 + 2)); r = np.asarray(Image.fromarray((r * 255).astype(np.uint8)).resize((B + 48, H + 48), Image.BICUBIC), float)[:H, :B] / 255
    hg = hg * (1 + .10 * (r - .5))[..., None]
    out = im[..., :3] * im[..., 3:] + hg * (1 - im[..., 3:])
    Image.fromarray((out.clip(0, 1) * 255).astype(np.uint8)).save(name)
for arg in sys.argv[1:]:
    n, g, s, B, H, hoch, neig = arg.split(':'); bild(AUS + '%s.png' % n, float(g), float(s), int(B), int(H), float(hoch), float(neig))
