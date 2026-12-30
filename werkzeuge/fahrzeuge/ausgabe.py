# Occlusion bake and GLB writer (positions, normals, colour with tint mask, surface number + wear), then gltfpack.
import json, os, struct, subprocess
import numpy as np, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
import form
WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))

def verdeckung(teil, alles, boden=0., strahlen=56, weit=.9):
    """darkens the colours of teil by what alles (list of meshes) hides; soft violet in the depths"""
    P, N, C, S, I = teil; V, F, o = [], [], 0
    for q in alles: k = q[3][q[4][:, 0], 0]; f = q[4][(k != form.GLAS) & (k != form.SCHATTEN)]; V.append(q[0]); F.append(f + o); o += len(q[0])
    V.append(np.array([[-40, boden, -40], [40, boden, -40], [40, boden, 40], [-40, boden, 40.]])); F.append(np.array([[0, 1, 2], [0, 2, 3]]) + o); r = RayMeshIntersector(trimesh.Trimesh(np.concatenate(V), np.concatenate(F), process=False))
    i = np.arange(strahlen) + .5; ph = i * 2.39996; z = np.sqrt(1 - i / strahlen); q = np.sqrt(i / strahlen); D = np.c_[np.cos(ph) * q, np.sin(ph) * q, z]
    h = np.where(np.abs(N[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]); a = np.cross(h, N); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(N, a)
    d = (D[None, :, 0:1] * a[:, None] + D[None, :, 1:2] * b[:, None] + D[None, :, 2:3] * N[:, None]).reshape(-1, 3); o = np.repeat(P + N * .006, strahlen, 0); t = np.full(len(o), np.inf)
    ort, nr, _ = r.intersects_location(o, d, multiple_hits=False); t[nr] = np.linalg.norm(ort - o[nr], axis=1); occ = (1 - np.minimum(t / weit, 1) ** .7).reshape(-1, strahlen).mean(1); ao = np.clip(1.06 - occ * 1.25, .12, 1)
    leuchtet = np.isin(S[:, 0], (form.LAMPE, form.BREMSE, form.LEUCHT, form.BLAUROT, form.BLAUBLAU, form.BLINKER, form.INNENLICHT, form.SENSOR, form.GLAS, form.SCHATTEN)); ao = np.where(leuchtet, 1, ao)[:, None]
    C = C.copy(); C[:, :3] = np.clip(C[:, :3] * (ao + (1 - ao) * np.array([[.10, .05, .22]])), 0, 1); return P, N, C, S, I

def schreibe(netze, ziel, pack=True):   # netze: { node name: (P, N, C, S, I) }
    js = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'materials': [{'name': 'fahrzeug'}]}; b = bytearray()
    def zugriff(a, art, typ, ziel_, norm=False):
        d = a.tobytes(); d += b'\0' * (-len(d) % 4); js['bufferViews'].append({'buffer': 0, 'byteOffset': len(b), 'byteLength': len(d), 'target': ziel_}); b.extend(d); A = {'bufferView': len(js['bufferViews']) - 1, 'componentType': typ, 'count': len(a), 'type': art}
        if norm: A['normalized'] = True
        if art == 'VEC3' and typ == 5126: A['min'], A['max'] = a.min(0).tolist(), a.max(0).tolist()
        js['accessors'].append(A); return len(js['accessors']) - 1
    for n, (P, N, C, S, I) in netze.items():
        opak = ~np.isin(S[I[:, 0], 0], (form.GLAS, form.SCHATTEN)); I = np.concatenate([I[opak], I[~opak]])
        at = {'POSITION': zugriff(P.astype('<f4'), 'VEC3', 5126, 34962), 'NORMAL': zugriff(N.astype('<f4'), 'VEC3', 5126, 34962), 'COLOR_0': zugriff(np.round(np.c_[np.sqrt(np.clip(C[:, :3], 0, 1)), C[:, 3]] * 255).astype('u1'), 'VEC4', 5121, 34962, True), 'TEXCOORD_0': zugriff((S / [32., 1.]).astype('<f4'), 'VEC2', 5126, 34962)}
        js['meshes'].append({'name': n, 'primitives': [{'attributes': at, 'indices': zugriff(I.reshape(-1).astype('<u4'), 'SCALAR', 5125, 34963), 'material': 0}]}); js['scenes'][0]['nodes'].append(len(js['nodes'])); js['nodes'].append({'name': n, 'mesh': len(js['meshes']) - 1})
    js['buffers'] = [{'byteLength': len(b)}]; k = json.dumps(js, separators=(',', ':')).encode(); k += b' ' * (-len(k) % 4); roh = ziel + '.roh.glb'
    open(roh, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(k) + len(b)) + struct.pack('<I4s', len(k), b'JSON') + k + struct.pack('<I4s', len(b), b'BIN\0') + b)
    if pack: subprocess.run(['node', WURZEL + '/node_modules/gltfpack/cli.js', '-i', roh, '-o', ziel, '-cc', '-kn', '-km', '-kv', '-vpf', '-vtf', '-vc', '8', '-vn', '8'], check=True, stdout=subprocess.DEVNULL); os.remove(roh)
    else: os.replace(roh, ziel)
