"""Bilder zum Stiltest: python3 funke_stil_licht.py name:grad:steig:neigung:breite:hoehe:hoehe_m:mitte_x:mitte_z ..."""
import bpy, math, sys, os
AUS = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke_stil/')
from mathutils import Vector
from PIL import Image
import numpy as np
bpy.ops.wm.open_mainfile(filepath=AUS + 'kopf.blend')
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
for arg in sys.argv[1:]:
    n, grad, steig, neig, B, H, hoch, mx, mz = arg.split(':'); B, H = int(B), int(H); a, e = math.radians(float(grad)), math.radians(float(steig))
    for o in list(bpy.data.objects):
        if o.type == 'CAMERA': bpy.data.objects.remove(o)
        elif o.type == 'MESH': o.rotation_euler = (math.radians(float(neig)), 0, 0)
    c = bpy.data.cameras.new('c'); c.lens = 110; c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    m0 = Vector((float(mx), -.03, float(mz))); d = float(hoch) * 110 / 24
    o.location = m0 + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d; o.rotation_euler = (m0 - o.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = B, H; sc.render.filepath = AUS + '%s.png' % n; bpy.ops.render.render(write_still=True)
    im = np.asarray(Image.open(sc.render.filepath).convert('RGBA'), float) / 255; y, x = np.mgrid[0:H, 0:B] / np.array([H, B])[:, None, None]
    g = np.exp(-(((x - .95) / .5) ** 2 + ((y - .85) / .45) ** 2))[..., None]; hg = np.array([.23, .22, .25]) * (1 - g) + np.array([.66, .49, .36]) * g
    g2 = np.exp(-(((x - .1) / .5) ** 2 + ((y - .2) / .5) ** 2))[..., None]; hg = hg * (1 - g2 * .5) + np.array([.42, .38, .38]) * g2 * .5
    out = im[..., :3] * im[..., 3:] + hg * (1 - im[..., 3:])
    Image.fromarray((out.clip(0, 1) * 255).astype(np.uint8)).save(sc.render.filepath)
