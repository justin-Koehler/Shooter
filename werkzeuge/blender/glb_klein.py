"""Verkleinert Funkes gemalte Blätter in modelle/helden.glb, damit der erste Download unter 15 MB bleibt,
und macht die Oberschenkel unter der Jacke schmaler, damit sie beim Gewichtwechsel nicht durch den Saum stoßen.
Nach jedem Lauf von helden.py einmal aufrufen: python3 werkzeuge/blender/glb_klein.py"""
import io, json, os, struct
import numpy as np
from PIL import Image

PFAD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'helden.glb')
ZIEL = {'funke': (1536, 84), 'funke_n': (1024, 88), 'funke_kopf': (1024, 90), 'funke_kopf_n': (1024, 88)}

d = open(PFAD, 'rb').read()
n = struct.unpack('<I', d[12:16])[0]
j, alt = json.loads(d[20:20 + n]), bytearray(d[28 + n:])
assert not j['asset'].get('extras', {}).get('klein'), 'schon bearbeitet, erst helden.py laufen lassen'
j['asset']['extras'] = {'klein': 1}
held = next(k for k in j['nodes'] if k.get('name') == 'held_funke')
for k in (j['nodes'][i] for i in held['children']):
    if not k.get('name', '').startswith('bein_'): continue
    a = j['accessors'][j['meshes'][k['mesh']]['primitives'][0]['attributes']['POSITION']]   # Hose
    o = j['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0)
    p = np.frombuffer(alt, '<f4', a['count'] * 3, o).reshape(-1, 3).copy(); y = p[:, 1] + k['translation'][1]
    m = p[y > .8][:, [0, 2]]; m = (m.min(0) + m.max(0)) / 2; s = 1 - .3 * np.clip((y - .755) / .07, 0, 1)
    p[:, 0] = m[0] + (p[:, 0] - m[0]) * s; p[:, 2] = m[1] + (p[:, 2] - m[1]) * s
    alt[o:o + a['count'] * 12] = p.astype('<f4').tobytes(); a['min'], a['max'] = p.min(0).tolist(), p.max(0).tolist()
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
    o = v.get('byteOffset', 0); t = neu.get(k, bytes(alt[o:o + v['byteLength']]))
    raus += b'\0' * (-len(raus) % 4); v['byteOffset'], v['byteLength'] = len(raus), len(t); raus += t
raus += b'\0' * (-len(raus) % 4); j['buffers'][0]['byteLength'] = len(raus)
t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
open(PFAD, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(raus)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(raus), b'BIN\0') + raus)
print(len(d), '->', 28 + len(t) + len(raus))
