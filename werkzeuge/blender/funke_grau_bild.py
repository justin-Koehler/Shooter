"""Grauen Kopf rendern: VORLAGE=bild.png python3 funke_grau_bild.py k:k v:0 d:40 s:90 (liest kopf.npz aus funke_grau_form.py)."""
import bpy, sys, os, numpy as np
from mathutils import Matrix
d = np.load('kopf.npz'); p, M = d['p'], d['M']; W, H = 900, 740
def szene(ansicht, aus):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    if ansicht == 'k': A = M; tr = (-p[3], -p[5], -p[4]); f = p[6]; w, h = W, H
    else:
        a = np.radians(float(ansicht)); A = np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]]); tr = (0, -110, -3.0 + 1.0); f = 3300; w, h = 640, 800
        tr = (float(A[0] @ [0, 3 if a else 0, 0]), -110, -1.6)
    mat = bpy.data.materials.new('ton'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.36, .355, .35, 1); b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = .15
    me = bpy.data.meshes.new('kopf'); me.from_pydata((d['v'] @ A.T).tolist(), [], d['t'].tolist()); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat)
    o = bpy.data.objects.new('kopf', me); S.collection.objects.link(o)
    m = o.modifiers.new('g', 'SMOOTH'); m.factor = .5; m.iterations = int(os.environ.get('GLATT', 0))
    AC, AR = d['auge'][:3], d['auge'][3]
    for s in (1, -1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=96, radius=AR, location=(A @ (AC * [s, 1, 1])).tolist()); e = bpy.context.object; me_ = e.data; k_ = np.empty(len(me_.vertices) * 3); me_.vertices.foreach_get('co', k_); k_ = k_.reshape(-1, 3)
        bl = np.array([s * -.02 + .06, -1, -.10]); bl = A @ (bl / np.linalg.norm(bl)); wi = np.arccos(np.clip(k_ @ bl / AR, -1, 1)); k_ *= (1 - .07 * np.clip((.46 - wi) / .05, 0, 1) - .16 * np.clip((.19 - wi) / .04, 0, 1))[:, None]; me_.vertices.foreach_set('co', k_.ravel()); me_.update()
        bpy.ops.object.shade_smooth(); e.data.materials.append(mat)
    cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = f / w * 36; cam.clip_end = 1000
    c = bpy.data.objects.new('c', cam); c.location = tr; c.rotation_euler = (np.pi / 2, 0, 0); S.collection.objects.link(c); S.camera = c
    def licht(ort, ziel, gr, en, farbe=(1, 1, 1)):
        l = bpy.data.lights.new('l', 'AREA'); l.size = gr; l.energy = en; l.color = farbe; q = bpy.data.objects.new('l', l); q.location = ort
        v = Matrix.Identity(3); from mathutils import Vector; q.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(q)
    licht((-46, -42, 44), (0, 0, -2), 16, 75000); licht((45, -40, 0), (0, 0, -3), 50, 3500); licht((40, 40, 15), (4, 5, -4), 14, 22000)
    wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.055, .055, .06, 1)
    S.render.engine = 'CYCLES'; S.cycles.samples = 40; S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX'
    S.render.resolution_x, S.render.resolution_y = w, h; S.render.filepath = os.path.abspath(aus); bpy.ops.render.render(write_still=True)
for a in sys.argv[1:]:
    n, g = a.split(':'); szene(g, n + '.png')
if any(a.startswith('k:') for a in sys.argv[1:]):
    from PIL import Image, ImageFilter
    r = Image.open(os.environ['VORLAGE']).convert('RGB'); k = Image.open('k.png').convert('RGB')
    e = np.array(r.convert('L').filter(ImageFilter.GaussianBlur(1.2)).filter(ImageFilter.FIND_EDGES)).astype(float)
    u = np.array(k).astype(float); u[..., 0] = np.clip(u[..., 0] + e * 5, 0, 255); u[..., 1:] *= (1 - np.clip(e / 50, 0, 1))[..., None]
    b = Image.new('RGB', (1810, 740)); b.paste(r, (0, 0)); b.paste(k, (910, 0)); b.save('vgl.png'); Image.fromarray(u.astype('uint8')).save('linien.png')
