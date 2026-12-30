"""Funke 3.0: Prüfbild aller Gesichtsausdrücke. Ablage $SCHMIER/funke3/mimik.jpg."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
S_ = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke3/')
import bpy
import funke_schau as S
from PIL import Image, ImageDraw, ImageFont
from funke_schrift import SCHRIFT

bpy.ops.wm.open_mainfile(filepath=S_ + 'skelett.blend'); L = S.buehne(24); O = [o for o in bpy.data.objects if o.type == 'MESH' and o.users_collection and o.users_collection[0].name[0].isdigit()]
for o in O: o.hide_render = o.users_collection[0].name[0] in '38'
namen = ['ruhe'] + [k.name for k in bpy.data.objects['gesicht'].data.shape_keys.key_blocks[1:]]; b, h = 520, 560; B = Image.new('RGB', (b * 4, h * 3), (150, 150, 152)); d = ImageDraw.Draw(B); f = ImageFont.truetype(SCHRIFT[0], 34)
for i, n in enumerate(namen):
    for o in O:
        if o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]: k.value = float(k.name == n)
    S.knipse(S_ + 'm.png', -18, b, h, (0, -.03, 1.70), .34, 1, L); B.paste(Image.open(S_ + 'm.png').convert('RGB'), (i % 4 * b, i // 4 * h)); d.text((i % 4 * b + 14, i // 4 * h + 10), n, fill=(25, 25, 30), font=f)
B.save(S_ + 'mimik.jpg', quality=90)
