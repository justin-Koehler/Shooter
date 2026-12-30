"""Verkleinert Funkes gemalte Blätter in modelle/helden.glb, damit der erste Download unter 15 MB bleibt.
Nach jedem Lauf von helden.py einmal aufrufen: python3 werkzeuge/blender/glb_klein.py"""
import io, json, os, struct
from PIL import Image

PFAD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'helden.glb')
ZIEL = {'funke': (1536, 84), 'funke_n': (1024, 88), 'funke_kopf': (1024, 90), 'funke_kopf_n': (1024, 88)}

d = open(PFAD, 'rb').read()
n = struct.unpack('<I', d[12:16])[0]
j, alt = json.loads(d[20:20 + n]), d[28 + n:]
neu = {}
for i in j['images']:
    if i.get('name') not in ZIEL: continue
    v = j['bufferViews'][i['bufferView']]; o = v.get('byteOffset', 0)
    b = Image.open(io.BytesIO(alt[o:o + v['byteLength']])).convert('RGB')
    kante, guete = ZIEL[i['name']]
    if b.width <= kante : continue
    s = io.BytesIO(); b.resize((kante, kante), Image.LANCZOS).save(s, 'JPEG', quality=guete, optimize=True)
    if s.tell() < v['byteLength'] * .95: neu[i['bufferView']] = s.getvalue(); i['mimeType'] = 'image/jpeg'
raus = b''
for k, v in enumerate(j['bufferViews']):
    o = v.get('byteOffset', 0); t = neu.get(k, alt[o:o + v['byteLength']])
    raus += b'\0' * (-len(raus) % 4); v['byteOffset'], v['byteLength'] = len(raus), len(t); raus += t
raus += b'\0' * (-len(raus) % 4); j['buffers'][0]['byteLength'] = len(raus)
t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
open(PFAD, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(raus)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(raus), b'BIN\0') + raus)
print(len(d), '->', 28 + len(t) + len(raus))
