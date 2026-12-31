"""Bilder zum Stiltest: python3 funke_stil_licht.py name:grad:steig:neigung:breite:hoehe:hoehe_m:mitte_x:mitte_z ..."""
import bpy, math, sys, os
AUS = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke_stil/')
from mathutils import Vector
from PIL import Image
import numpy as np
bpy.ops.wm.open_mainfile(filepath=AUS + 'kopf.blend')
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.36, .34, .40, 1); bg.inputs['Strength'].default_value = .62
dreh = bpy.data.objects.new('dreh', None); sc.collection.objects.link(dreh)
for o in list(sc.collection.objects):
    if o is not dreh: o.parent = dreh
for arg in sys.argv[1:]:
    n, grad, steig, neig, B, H, hoch, mx, mz = arg.split(':'); B, H = int(B), int(H); a, e = math.radians(float(grad)), math.radians(float(steig))
    for o in list(bpy.data.objects):
        if o.type in ('CAMERA', 'LIGHT'): bpy.data.objects.remove(o)
    dreh.rotation_euler = (math.radians(float(neig)), 0, 0)
    c = bpy.data.cameras.new('c'); c.lens = 110; c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    m0 = Vector((float(mx), -.03, float(mz))); d = float(hoch) * 110 / 24
    o.location = m0 + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d; o.rotation_euler = (m0 - o.location).to_track_quat('-Z', 'Y').to_euler()
    def licht(dg, h, r, kraft, farbe, gr):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = kraft; l.color = farbe; l.size = gr; q = bpy.data.objects.new('l', l); sc.collection.objects.link(q)
        t = a + math.radians(dg); v = Vector((math.sin(t) * r, -math.cos(t) * r, h)); q.location = m0 + v; q.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
    licht(-52, .50, .80, 18.0, (1, .91, .82), .40)        # weiches Hauptlicht
    licht(55, .05, .90, 2.0, (.80, .84, 1.0), 1.0)       # Aufhellung
    licht(128, .28, .70, 11.0, (1, .72, .48), .30)       # warme Lichtkante
    sc.render.resolution_x, sc.render.resolution_y = B, H; sc.render.filepath = AUS + '%s.png' % n; bpy.ops.render.render(write_still=True)
    im = np.asarray(Image.open(sc.render.filepath).convert('RGBA'), float) / 255; y, x = np.mgrid[0:H, 0:B] / np.array([H, B])[:, None, None]
    g = np.exp(-(((x - .95) / .5) ** 2 + ((y - .85) / .45) ** 2))[..., None]; hg = np.array([.24, .23, .26]) * (1 - g) + np.array([.68, .53, .41]) * g
    g2 = np.exp(-(((x - .15) / .55) ** 2 + ((y - .3) / .55) ** 2))[..., None]; hg = hg * (1 - g2 * .6) + np.array([.45, .41, .41]) * g2 * .6
    out = im[..., :3] * im[..., 3:] + hg * (1 - im[..., 3:])
    Image.fromarray((out.clip(0, 1) * 255).astype(np.uint8)).save(sc.render.filepath)
