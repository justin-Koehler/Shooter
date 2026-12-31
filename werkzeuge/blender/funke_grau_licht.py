"""Bemalten Kopf rendern: VORLAGE=bild.png python3 funke_grau_licht.py K:k V:0 D:40 S:90 (liest teile.npz aus funke_grau_farbe.py)."""
import bpy, sys, os, numpy as np
from mathutils import Vector
d = np.load('kopf.npz'); p, M = d['p'], d['M']; E = np.load('teile.npz'); namen = sorted({k.split('|')[0] for k in E.files}); W, H = 900, 740
RAU = dict(haut=(.72, .28), braue=(.85, .12), haar=(.70, .25), stoff=(.82, .15), auge=(.12, .5)); MAL = float(os.environ.get('MASS', 1))
def szene(an, aus):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    if an == 'k': R, tr, f, w, h = M, (-p[3], -p[5], -p[4]), p[6], W, H
    else: a = np.radians(float(an)); R = np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]]); tr, f, w, h = (float(R[0] @ [0, 4, 0]), -110, -3.2), 2650, 640, 800
    mats = {}
    for m, (ro, spz) in RAU.items():
        q = bpy.data.materials.new(m); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; at = q.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; q.node_tree.links.new(at.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = ro; b.inputs['Specular IOR Level'].default_value = spz; mats[m] = q
    for n in namen:
        v, t, c = E[n + '|v'], E[n + '|t'], E[n + '|c']; me = bpy.data.meshes.new(n); me.vertices.add(len(v)); me.vertices.foreach_set('co', (v @ R.T).astype('f').ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set('vertex_index', t.astype('i').ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.arange(len(t), dtype='i') * 3); me.update(calc_edges=True)
        me.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); l = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', np.c_[np.clip(c, 0, 1) ** 2.2, np.ones(len(c))].astype('f').ravel()); me.materials.append(mats[str(E[n + '|m'])]); S.collection.objects.link(bpy.data.objects.new(n, me))
    cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = f / w * 36; cam.clip_end = 1000; c = bpy.data.objects.new('c', cam); c.location = tr; c.rotation_euler = (np.pi / 2, 0, 0); S.collection.objects.link(c); S.camera = c
    def licht(ort, ziel, gr, en, fa):
        l = bpy.data.lights.new('l', 'AREA'); l.size = gr; l.energy = en; l.color = fa; q = bpy.data.objects.new('l', l); q.location = ort; q.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(q)
    licht((-56, -38, 44), (0, 0, -2), 22, 78000, (1, .91, .79)); licht((48, -46, -4), (0, 0, -4), 50, 9500, (1, .82, .74)); licht((42, 34, 18), (5, 5, -4), 12, 56000, (1, .74, .50)); licht((10, -26, -40), (0, 0, -8), 26, 3500, (1, .62, .40))
    wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; b = wd.node_tree.nodes['Background']; b.inputs[0].default_value = (.42, .38, .44, 1); b.inputs[1].default_value = .30
    S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('PROBEN', 24)); S.cycles.max_bounces = 4; S.cycles.use_denoising = True; S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = float(os.environ.get('BEL', 0)); S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = w, h, int(MAL * 100); S.render.filepath = os.path.abspath(aus); bpy.ops.render.render(write_still=True)
    from PIL import Image
    im = np.asarray(Image.open(aus), float) / 255; h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]; g = np.exp(-(((xx - .45) / .6) ** 2 + ((yy - 1.05) / .4) ** 2))[..., None]; hg = np.array([.20, .185, .20]) * (1 - yy[..., None] * .2) + (np.array([.50, .41, .37]) - .2) * g
    al = im[..., 3:]; rgb = im[..., :3] * al + hg * (1 - al); Image.fromarray((np.clip(rgb, 0, 1) * 255).astype('uint8')).save(aus)
    if an == 'k':
        r = Image.open(os.environ['VORLAGE']).convert('RGB'); k = Image.open(aus).resize((W, H)); b = Image.new('RGB', (1810, 740)); b.paste(r, (0, 0)); b.paste(k, (910, 0)); b.save('vgl2.png')
for a in sys.argv[1:]: n, g = a.split(':'); szene(g, n + '.png')
