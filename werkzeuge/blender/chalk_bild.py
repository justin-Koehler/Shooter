"""Prüfbilder der gebackenen, bemalten Figur (figur.blend + Texturen): python3 chalk_bild.py <ziel.png> <ansicht...>  Licht wie auf dem Konzeptblatt."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from PIL import Image
S = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'chalk3/'); bpy.ops.wm.open_mainfile(filepath=S + 'figur.blend'); from held_studio import *
o = bpy.data.objects['figur']; me = o.data; ma = bpy.data.materials.new('m'); ma.use_nodes = True; nt = ma.node_tree; b = nt.nodes['Principled BSDF']; me.materials.clear(); me.materials.append(ma)
def tex(p, cs): t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(S + p); t.image.colorspace_settings.name = cs; return t.outputs['Color']
nt.links.new(tex('farbe.png', 'sRGB'), b.inputs['Base Color']); q = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(tex('orm.png', 'Non-Color'), q.inputs[0]); nt.links.new(q.outputs[1], b.inputs['Roughness']); nt.links.new(q.outputs[2], b.inputs['Metallic']); nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex('normal.png', 'Non-Color'), nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
SICHT = dict(vorn=((0, 0, .95), (0, -1, .05), 5.6, (440, 900), 90), seite=((0, 0, .95), (-1, -.05, .05), 5.6, (440, 900), 90), hinten=((0, 0, .95), (0, 1, .05), 5.6, (440, 900), 90), drei=((0, 0, .95), (-.6, -.8, .08), 5.6, (440, 900), 90), drei2=((0, 0, .95), (.7, -.75, .08), 5.6, (440, 900), 90),
             brust=((0, 0, 1.52), (-.25, -1, .02), 2.4, (760, 860), 85), brustv=((0, 0, 1.50), (0, -1, .02), 2.4, (760, 860), 85), ruecken=((0, .1, 1.30), (.25, 1, .06), 2.4, (760, 860), 85), aermel=((-.2, 0, 1.33), (-.9, -.6, .1), 2.0, (700, 860), 85), bein=((0, -.05, .45), (-.5, -.9, .15), 2.6, (700, 860), 85), ohr=((.10,-.1,1.62),(.5,-1,.1),.6,(700,700),85), mund=((0,-.12,1.70),(-.2,-1,.0),.6,(700,700),85), fuss=((0, -.1, .15), (.3, -1, .4), 1.6, (900, 640), 80))
studio('c9b4b4', (1.1, .74, .50), (.75, .58, .62), haupt=(1.0, .87, .70), kraft=.62, umgebung=.42); bpy.context.scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.50, .42, .62, 1)
I = []
for a in sys.argv[2:]: z, r, d, g, l = SICHT[a]; bpy.data.objects['kehle'].hide_render = r[1] > -.3; foto('/tmp/_cb.png', z, r, d, l, g, int(os.environ.get('SPP', '16'))); i = Image.open('/tmp/_cb.png').convert('RGBA'); I.append(Image.alpha_composite(Image.new('RGBA', i.size, (190, 172, 176, 255)), i).convert('RGB'))
h = max(i.height for i in I); W = Image.new('RGB', (sum(i.width for i in I), h)); x = 0
for i in I: W.paste(i, (x, 0)); x += i.width
W.save(sys.argv[1])
