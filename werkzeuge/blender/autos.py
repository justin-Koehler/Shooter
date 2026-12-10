"""Fahrzeuge für Lighthaven: limo, taxi, gelaende, transporter, bus, polizei – je mit sparsamer Fassung <name>_lod1.
Stil: Straßenwagen der 1930er–50er, überzeichnet wie in einem Helden-Shooter: dicke runde Formen, große Fasen,
zwei Farbtöne, Chrom, große runde Lampen, dunkle Fugen.

Aufruf:  python3 autos.py                               -> modelle/autos.glb
         python3 autos.py +bild [namen] [+lod] [+rueck]  -> doku/entwuerfe/auto_<name>.png und auto_reihe.png (Cycles, klein)

Bauweise: Karosserie, Aufbau, Kotflügel und Stoßstangen sind Schalen: Querschnitte (abgerundete Kästen, quer()) an
Stützstellen entlang einer Achse, dazwischen glatt interpoliert. Radbögen heben die Unterkante. Enden werden mit einem
Fächer oder einem Gitter geschlossen. Welche Fläche Lack, Glas, Chrom … wird, entscheidet je Teil eine Funktion der
Flächenmitte und des Bandes im Querschnitt. Räder und Lampen sind Drehkörper. Die sparsame Fassung nutzt dieselben
Maße mit weniger Stützstellen und Reihen.
"""
import sys, os, math, json, struct
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from gemeinsam import leeren, dreiecke, exportiere
from autos_pkw import Limo, Taxi, Polizei, Gelaende
from autos_gross import Transporter, Bus

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'autos.glb'))
BILDER = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))

TYPEN = dict(limo=Limo, taxi=Taxi, gelaende=Gelaende, transporter=Transporter, bus=Bus, polizei=Polizei)
LAENGE = dict(limo=4.6, taxi=4.6, gelaende=4.85, transporter=5.8, polizei=4.6, bus=12.0)


def alle(nur=None, lod=True):
    leeren()
    wurzeln = []
    for n, kl in TYPEN.items():
        if nur and n not in nur:
            continue
        wurzeln.append(kl().baue(n, False))
        if lod:
            wurzeln.append(kl().baue(n + '_lod1', True))
    return wurzeln


def pruefe(wurzeln):
    """Maße (wie das Spiel sie liest), Mitte, Dreiecke, Materialnamen."""
    for o in wurzeln:
        vs = [o.matrix_world @ v.co for v in o.data.vertices] + [k.matrix_world @ v.co for k in o.children for v in k.data.vertices]
        lo = [min(v[k] for v in vs) for k in range(3)]; hi = [max(v[k] for v in vs) for k in range(3)]
        soll = LAENGE.get(o.name.replace('_lod1', ''), 0)
        print('%-18s L %.3f (soll %.2f) B %.3f H %.3f  Mitte x %+.3f y %+.3f  z0 %+.3f  %5d Dreiecke' % (
            o.name, hi[0] - lo[0], soll, hi[1] - lo[1], hi[2], (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, lo[2], dreiecke(o)))
        for m in o.data.materials:
            a, _, h = m.name.partition('_')
            assert len(h) == 6 and '.' not in m.name and (a != 'lack' or h == 'ffffff'), m.name


def verdichte(pfad):
    """GLB kleiner, gleiche Form: Normalen als 8-Bit-Zahlen (KHR_mesh_quantization, three.js liest das direkt; 16 statt
    24 Byte je Ecke), je ein Pufferabschnitt für Punkte, Normalen und Indizes, Grenzen auf 0,1 mm nach außen gerundet."""
    roh = open(pfad, 'rb').read()
    jl = struct.unpack_from('<I', roh, 12)[0]
    J = json.loads(roh[20:20 + jl]); B = roh[20 + jl + 8:]
    art = {}
    for m in J['meshes']:
        for p in m['primitives']:
            art[p['indices']] = 2
            for k, a in p['attributes'].items():
                art[a] = 1 if k == 'NORMAL' else 0
    assert len({a['bufferView'] for a in J['accessors']}) == len(J['accessors']) == len(art)
    teile = [bytearray(), bytearray(), bytearray()]
    for i, a in enumerate(J['accessors']):
        bv = J['bufferViews'][a['bufferView']]
        stueck = B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        if art[i] == 1:
            assert a['componentType'] == 5126 and not a.get('byteOffset')
            f = struct.unpack('<%df' % (a['count'] * 3), stueck)
            stueck = b''.join(struct.pack('<3bx', *[max(-127, min(127, round(v * 127))) for v in f[k:k + 3]]) for k in range(0, len(f), 3))
            a['componentType'] = 5120; a['normalized'] = True; a.pop('min', None); a.pop('max', None)
        if 'min' in a:
            a['min'] = [math.floor(v * 1e4) / 1e4 for v in a['min']]; a['max'] = [math.ceil(v * 1e4) / 1e4 for v in a['max']]
        t = teile[art[i]]
        a['bufferView'] = art[i]; a['byteOffset'] = len(t)
        t += stueck + b'\0' * (-len(stueck) % 4)
    bin_, J['bufferViews'] = bytearray(), []
    for k, t in enumerate(teile):
        bv = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(t), 'target': 34963 if k == 2 else 34962}
        if k == 1:
            bv['byteStride'] = 4
        J['bufferViews'].append(bv)
        bin_ += t
    J['buffers'][0]['byteLength'] = len(bin_)
    for k in ('extensionsUsed', 'extensionsRequired'):
        J[k] = sorted(set(J.get(k, [])) | {'KHR_mesh_quantization'})
    js = json.dumps(J, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    with open(pfad, 'wb') as o:
        o.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(bin_)))
        o.write(struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bin_), b'BIN\0') + bin_)
    print('verdichtet:', os.path.getsize(pfad) // 1024, 'KB')


FARBEN = dict(limo='a81a1a', taxi='f2b70a', polizei='f2f2f0', bus='f2f2f0', transporter='e8c020', gelaende='27452f')
ART = dict(lack=(0.32, 0.35), glas=(0.06, 0.9), chrom=(0.14, 1.0), metall=(0.45, 0.45), matt=(0.85, 0.0), gummi=(0.95, 0.0))


def bild(nur, lod=False, rueck=False):
    """Vorschaubilder mit Cycles (wenig Proben): je Auto 3/4 von vorn, dazu die Reihe. +rueck: Rückseiten magenta."""
    from mathutils import Vector
    namen = [n for n in TYPEN if not nur or n in nur]
    leeren()
    objs = []
    for n in namen:
        o = TYPEN[n]().baue(n + ('_lod1' if lod else ''), lod)
        c = FARBEN[n]
        for k in [o, *o.children]:
            k.color = (*[(int(c[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)], 1)
        objs.append((n, o))
    for m in bpy.data.materials:
        art = m.name.rsplit('_', 1)[0]
        m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
        b.inputs['Base Color'].default_value = m.diffuse_color
        rau, met = ART.get(art, (0.5, 0.0))
        b.inputs['Roughness'].default_value = rau; b.inputs['Metallic'].default_value = met
        if art == 'lack':
            oi = nt.nodes.new('ShaderNodeObjectInfo'); nt.links.new(oi.outputs['Color'], b.inputs['Base Color'])
            b.inputs['Coat Weight'].default_value = 1.0
        if art.startswith('licht'):
            b.inputs['Emission Color'].default_value = m.diffuse_color; b.inputs['Emission Strength'].default_value = 4
        if rueck:
            g = nt.nodes.new('ShaderNodeNewGeometry'); e = nt.nodes.new('ShaderNodeEmission'); mx = nt.nodes.new('ShaderNodeMixShader')
            e.inputs['Color'].default_value = (1, 0, 1, 1); e.inputs['Strength'].default_value = 3
            out = nt.nodes.get('Material Output')
            nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
            nt.links.new(mx.outputs[0], out.inputs['Surface'])
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.render.resolution_x, sc.render.resolution_y = 900, 560
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.42, 0.52, 0.66, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.7
    bpy.ops.mesh.primitive_plane_add(size=200)
    boden = bpy.context.active_object; bm = bpy.data.materials.new('boden'); bm.use_nodes = True
    bm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.09, 0.1, 0.12, 1); boden.data.materials.append(bm)
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(-40)))
    sonne = bpy.context.active_object; sonne.data.energy = 3.2; sonne.data.color = (1.0, 0.93, 0.82); sonne.data.angle = 0.1
    cam = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = 50
    zusatz = ('_lod' if lod else '') + ('_rueck' if rueck else '')

    def knips(ziel, mitte, weite, richtung=(1.0, -0.95, 0.42)):
        mitte = Vector(mitte)
        cam.location = mitte + Vector(richtung).normalized() * weite
        cam.rotation_euler = (mitte - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(BILDER, ziel + zusatz + '.png')
        bpy.ops.render.render(write_still=True)
    for n, o in objs:
        for _, k in objs:
            for q in [k, *k.children]:
                q.hide_render = k is not o
        L, H = o.dimensions.x, o.dimensions.z
        knips('auto_' + n, (0, 0, H * 0.42), 1.25 * L + 3.5)
        if rueck:
            knips('auto_' + n + '_hinten', (0, 0, H * 0.3), 1.25 * L + 3.5, (-1.0, 0.9, 0.25))
    if len(objs) > 1:
        y = 0.0
        for n, o in sorted(objs, key=lambda q: q[1].dimensions.x):
            for q in [o, *o.children]:
                q.hide_render = False
            o.location = (-o.dimensions.x / 2 + 2.3, y, 0); y -= o.dimensions.y + 1.4
        knips('auto_reihe', (0, y / 2, 1.2), max(19.0, 1.25 * abs(y) + 6), (1.0, -0.62, 0.36))


if __name__ == '__main__':
    arg = sys.argv[1:]
    nur = [a for a in arg if not a.startswith('+')]
    if '+bild' in arg:
        bild(nur, '+lod' in arg, '+rueck' in arg)
    else:
        w = alle(nur)
        pruefe(w)
        if not nur:
            exportiere(ZIEL, w)
            verdichte(ZIEL)
