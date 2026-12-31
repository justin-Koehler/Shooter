"""Entwurf Chalk als Frau: Körper (chalk_frau.py) und gemalter Kopf (chalk_frau_kopf.py) zusammen rendern.

    python3 chalk_frau_bild.py <figur.blend> <farbe.png> <kopf.npz> <ordner> ansicht...
ansicht = vorn|seite|hinten|schraeg (ganze Figur) oder kopf_vorn|kopf_schraeg|kopf_seite
"""
import sys, os, numpy as np, bpy
from mathutils import Vector

FILM = bool(os.environ.get('FILM'))                   # Vorzeigelicht: warm von links oben, kühl aufgehellt, goldene Kante
blend, farbe, kopf, ordner = map(os.path.abspath, sys.argv[1:5]); os.makedirs(ordner, exist_ok=True)
MASS, VOR, AUGE = .0108, -.050, 1.650                 # Kopf-cm in Meter, Lage der Kopfmitte
RAU = dict(haut=(.72, .28), braue=(.85, .12), haar=(.70, .25), stoff=(.82, .15), auge=(.12, .5), zahn=(.35, .4), gold=(.35, .5), metall=(.4, .5), plastik=(.52, .4), gummi=(.75, .25), polster=(.8, .15))
bpy.ops.wm.open_mainfile(filepath=blend); S = bpy.context.scene
figur = bpy.data.objects['figur']
for o in list(S.objects):
    if o != figur: bpy.data.objects.remove(o)
m = bpy.data.materials.new('fig'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; tx = m.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(farbe)
m.node_tree.links.new(tx.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .78; b.inputs['Specular IOR Level'].default_value = .2
figur.data.materials.clear(); figur.data.materials.append(m)
for p in figur.data.polygons: p.material_index = 0; p.use_smooth = True
figur.data.set_sharp_from_angle(angle=np.radians(62))          # weiche Falten, klare Kanten
figur.hide_render = False
# Silhouette: Schultern und Taille schmaler, Hüfte etwas breiter, Brust angedeutet
me = figur.data; v = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); x, y, z = v.T
g = lambda c, r: np.exp(-((z - c) / r) ** 2); ax = np.abs(x)
v[:, 0] += np.sign(x) * np.minimum(ax / .15, 1) * (-.040 * g(1.10, .13) - .030 * g(1.40, .14) + .018 * g(.90, .13))
v[:, 1] -= .030 * np.exp(-(((ax - .065) / .06) ** 2)) * g(1.31, .065) * (y < -.05)
me.vertices.foreach_set('co', v.ravel()); me.update()
E = np.load(kopf); mats = {}
for n, (ro, sz) in RAU.items():
    q = bpy.data.materials.new(n); q.use_nodes = True; bs = q.node_tree.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = ro; bs.inputs['Specular IOR Level'].default_value = sz; bs.inputs['Metallic'].default_value = 1. if n == 'gold' else .6 if n == 'metall' else 0.
    at = q.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; q.node_tree.links.new(at.outputs[0], bs.inputs['Base Color']); mats[n] = q
for n in sorted({k.split('|')[0] for k in E.files}):
    v, t, c, mat = E[n + '|v'], E[n + '|t'], E[n + '|c'], str(E[n + '|m']); w = v * MASS; w[:, 1] += -4 * MASS + VOR; w[:, 2] += AUGE
    me = bpy.data.meshes.new(n); me.vertices.add(len(w)); me.vertices.foreach_set('co', w.astype('f').ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set('vertex_index', t.astype('i').ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.arange(len(t), dtype='i') * 3); me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); l = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', np.c_[np.clip(c, 0, 1) ** 2.2, np.ones(len(c))].astype('f').ravel()); me.materials.append(mats[mat]); S.collection.objects.link(bpy.data.objects.new(n, me))

boden = bpy.data.meshes.new('boden'); boden.from_pydata([(-6, -6, -.045), (6, -6, -.045), (6, 6, -.045), (-6, 6, -.045)], [], [(0, 1, 2, 3)])
g = bpy.data.materials.new('grund'); g.use_nodes = True; g.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.16, .13, .15, 1); g.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; boden.materials.append(g); S.collection.objects.link(bpy.data.objects.new('boden', boden))
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.20, .17, .19, 1)
S.render.engine = 'CYCLES'; S.cycles.samples = 32; S.cycles.max_bounces = 4; S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX' if FILM else 'Standard'
if FILM: S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .35
cam = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cam); S.collection.objects.link(c); S.camera = c; lampen = []
GRAD = dict(vorn=0, schraeg=32, seite=90, hinten=180)
for name in sys.argv[5:]:
    nah = name.startswith('kopf_'); a = np.radians(GRAD[name.replace('kopf_', '')])
    ziel = Vector((0, -.02, 1.665 if nah else .93)); weit = 2.2 if nah else 6.0; hoch = .43 if nah else 2.08
    dreh = lambda x, y, z: Vector((x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a), z))      # Kamera und Licht wandern um die Figur
    c.location = ziel + dreh(0, -weit, .02 if nah else .25); c.rotation_euler = (ziel - c.location).to_track_quat('-Z', 'Y').to_euler()
    res = (720, 800) if nah else (640, 1200); cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.lens = 36 * weit / hoch
    for o in lampen: bpy.data.objects.remove(o)
    lampen = []
    for ort, gr, en, fa in (((-1.8, -1.4, 1.3), .9, 70, (1, .91, .80)), ((1.7, -1.6, -.1), 1.8, 21 if FILM else 14, (.66, .66, 1) if FILM else (1, .84, .78)), ((1.3, 1.2, .7), .5, 90 if FILM else 55, (1, .72, .36) if FILM else (1, .74, .50)), ((-1.5, 1.3, .2), .8, 25, (.62, .70, 1))):
        l = bpy.data.lights.new('l', 'AREA'); l.size = gr; l.energy = en; l.color = fa; q = bpy.data.objects.new('l', l); q.location = ziel + dreh(*ort); q.rotation_euler = (ziel - q.location).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(q); lampen.append(q)
    S.render.resolution_x, S.render.resolution_y = res; S.render.filepath = os.path.join(ordner, name + '.png'); bpy.ops.render.render(write_still=True)
