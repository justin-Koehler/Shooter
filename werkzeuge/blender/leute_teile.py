"""Bauteile für die Leute (leute.py): schlanke Fassung der Heldenformen (helden_form.py) für Figuren in der Menge.

Achsen beim Bauen wie die Helden: z oben, Blick −y, die Rechte ist −x. baum() dreht am Ende um 180° um z, damit die Figuren
im Spiel nach −z schauen wie die alten Zylinderfiguren (Blender +y = Spiel −z). Maße für eine 1,80-m-Figur; baum() skaliert.
Hocke: das Becken 'rumpf' sinkt auf den Punkt 'hockbeine' und neigt sich um NEIG nach vorn; die Beine dafür sind eigene Netze.
"""
import math, os, json, struct
import bpy, bmesh
from mathutils import Vector, Matrix
from helden_teile import V, RAD, loft, band, auf_rumpf, ellbogen, backe, teil, wurzel, form_bei, _se
from helden_form import glied, klotz, kugelform, fein, huellring, gesicht, schale
from waffe import huelle, weich, leer, dreiecke_netz, saeubere_glb, _obj
from gemeinsam import eltern

NEIG = 0.55                       # Hocke: Rumpf nach vorn (rad), ereignisse/leute.js HOCKE_NEIG
H = V(0, 0, 0.95)                 # Beckengelenk (Ursprung von 'rumpf')
HOCK_H = V(0, 0.10, 0.43)         # Becken in der Hocke
HAUPT = V(0, -0.004, 1.652)       # Augenhöhe


def dezimiere(o, anteil):
    m = o.modifiers.new('dez', 'DECIMATE')
    m.ratio = anteil
    deps = bpy.context.evaluated_depsgraph_get()
    neu = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    o.modifiers.remove(m)
    alt = o.data; o.data = neu; bpy.data.meshes.remove(alt)
    return o


def hocke(p):
    """Punkt aus der Standhaltung in die Hocke (Rumpf um H nach vorn geneigt, abgesenkt)."""
    R = Matrix.Rotation(NEIG, 3, 'X')            # +x-Drehung kippt +z nach −y (vorn)
    return HOCK_H + R @ (Vector(p) - H)


def zurueck(p):
    R = Matrix.Rotation(-NEIG, 3, 'X')
    return H + R @ (Vector(p) - HOCK_H)


# ------------------------------------------------------------------------------------------------ Kopf

def kopf(F, k=1.0, kiefer=1.0, laecheln=0.25, weich_=0.0, offen=0.0, klein=False):
    """Gesicht aus helden_form, ausgedünnt (aus 2600 werden ~900 Dreiecke). Hals inklusive."""
    T, st = gesicht(HAUPT, F, k, kiefer, laecheln, 'bart' in F, weich_, offen)
    if klein:                                     # Menge: dunkle Mandelaugen ohne Iris, Kopf gröber
        for o in [o for o in T if o.name.split('.')[0] == 'iris']:
            T.remove(o); bpy.data.objects.remove(o, do_unlink=True)
    for o in T:
        r = {'kopf': 0.2 if klein else 0.28, 'braue': 0.3, 'ohr': 0.3, 'auge': 0.5, 'iris': 0.5, 'mund': 0.45, 'nase': 0.6, 'pupille': 0.6, 'lid': 0.3}.get(o.name.split('.')[0])
        if r:
            dezimiere(o, r)
    T.append(glied('hals', [V(0, 0.018, 1.45), V(0, 0.012, 1.53), V(0, 0.008, HAUPT.z - 0.07)], [0.054, 0.052, 0.048], F['haut'], (0, -1, 0), 10, 2.0, 'flach', 1))
    return T, st


def haar(name, st, m, vorn=0.072, seite=0.022, hinten=-0.07, dicke=0.012, unten=0.0, oben=0.0, nu=18, nv=4, p=1.5):
    """Haar (oder Mütze) eng über dem Kopf-Loft 'st': Haaransatz über Augenhöhe vorn/seitlich/hinten, weich dazwischen.
    unten/oben: zusätzliches Volumen am Rand/Scheitel. Eine Außenhaut mit Kante zur Haut hin, oben geschlossen."""
    bm = bmesh.new()
    zt = st[-1][0]

    def ansatz(a):
        s = math.sin(a)
        return HAUPT.z + seite + ((vorn - seite) * (-s) ** p if s < 0 else (hinten - seite) * s ** p)

    mz = HAUPT.z + 0.02                                # Dicke strahlig von der Schädelmitte: gleichmäßig auch am Scheitel

    def punkt(a, z, d):
        _, cx, cy, rx, yv, yh, n = form_bei(st, z)
        u, v = _se(math.cos(a), math.sin(a), n)
        p = Vector((cx + rx * u, cy + (yv if v < 0 else yh) * v, z))
        r = p - Vector((cx, cy + 0.01, mz))
        return tuple(p + r.normalized() * d)
    sp = []
    for i in range(nu):
        a = 2 * math.pi * (i + 0.5) / nu
        z0 = ansatz(a)
        col = [bm.verts.new(punkt(a, z0, 0.002))]
        for j in range(nv + 1):
            t = j / nv
            z = z0 + (zt - z0) * (1 - (1 - t) ** 1.3)
            col.append(bm.verts.new(punkt(a, z, dicke + unten * (1 - t) ** 2 + oben * t)))
        sp.append(col)
    for i in range(nu):
        a, b = sp[i], sp[(i + 1) % nu]
        for j in range(nv + 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    top = bm.verts.new((st[-1][1], st[-1][2], zt + dicke + oben))
    for i in range(nu):
        bm.faces.new((sp[i][-1], sp[(i + 1) % nu][-1], top))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    return weich(o, 70)


def kappe(name, m, r=(0.083, 0.106, 0.128), v=(12, 88), u=(0, 360), mitte=None, dicke=0.014, nu=10, nv=3):
    """Haar oder Mütze als Ellipsoidschale um den Kopf (u: 0 = +x, 90 = hinten; v: Breite)."""
    c = Vector(mitte) if mitte else HAUPT + V(0, 0.004, -0.004)
    return weich(schale(name, c, ((1, 0, 0), (0, 1, 0), (0, 0, 1)), r, u, v, dicke, m, nu, nv, 0), 60)




# ------------------------------------------------------------------------------------------------ Rumpf

def rumpf_st(breit=1.0, bauch=0.0, brust=0.0):
    """Stationen (z, cx, cy, rx, ry_vorn, ry_hinten, n) der Jacke; bauch/brust in Metern nach vorn."""
    s = [(0.80, 0, 0.010, 0.186, 0.124, 0.124, 2.3), (0.92, 0, 0.006, 0.180, 0.126, 0.122, 2.3), (1.03, 0, 0.004, 0.166, 0.118, 0.112, 2.3),
         (1.13, 0, 0.000, 0.172, 0.126, 0.114, 2.4), (1.23, 0, -0.006, 0.205, 0.140, 0.120, 2.5), (1.32, 0, -0.010, 0.232, 0.150, 0.126, 2.5),
         (1.39, 0, -0.008, 0.240, 0.146, 0.128, 2.6), (1.45, 0, -0.002, 0.220, 0.128, 0.122, 2.5), (1.50, 0, 0.004, 0.170, 0.104, 0.104, 2.3),
         (1.535, 0, 0.010, 0.100, 0.080, 0.080, 2.1), (1.55, 0, 0.012, 0.055, 0.055, 0.055, 2.0)]
    out = []
    for z, cx, cy, rx, yv, yh, n in s:
        b = math.exp(-((z - 1.07) / 0.13) ** 2) * bauch
        br = math.exp(-((z - 1.32) / 0.08) ** 2) * brust
        w = breit if z > 1.2 else 1 + (breit - 1) * 0.4
        out.append((z, cx, cy - b * 0.4, rx * w + b * 0.35, yv + b + br, yh + b * 0.15, n))
    return out


def jacke(F, st, m, saum=0.76, lang=None, weit=0.0, ecken=16):
    """Jacke als Loft bis zum Saum (leicht ausgestellt); lang: Mantelrock bis z = lang, vorn ein Schlitz (offen Grad)."""
    b = st[0]
    unten = [(saum, 0, b[2] + 0.004, b[3] + 0.010 + weit, b[4] + 0.010 + weit, b[5] + 0.010 + weit, b[6])]
    if lang:                                       # Mantel: unten offen, weit ausgestellt
        w = weit * 1.6
        unten = [(lang, 0, 0.016, 0.212 + w, 0.158 + w, 0.160 + w, 2.3), ((lang + b[0]) / 2, 0, 0.013, 0.200 + w * 0.6, 0.140 + w * 0.6, 0.142 + w * 0.6, 2.3)]
    T = [loft('jacke', unten + fein(st, 1), m, ecken, (not lang, True), winkel=70)]
    T.append(loft('becken', [(0.72, 0, 0.012, 0.160, 0.112, 0.114, 2.4), (0.86, 0, 0.010, 0.168, 0.116, 0.118, 2.3)], F['hose'], 14, winkel=70))
    return T


def kragen(st, m, hoch=0.05, luecke=30, dick=0.016):
    kr = [(1.49, 0, 0.012, 0.108, 0.094, 0.100, 2.2, luecke), (1.49 + hoch, 0, 0.018, 0.098 + hoch * 0.2, 0.086, 0.098, 2.2, luecke + 8)]
    return [huellring('kragen', kr, dick, m, 12, 0)]


def streifen(name, st, z1, z2, F, dicke=0.004):
    return [band(name, st, z1, z2, dicke, F['streifen'], 16)]


# ------------------------------------------------------------------------------------------------ Arme, Hände, Beine

def hand(W, vor, aussen, m, r=1.0, krumm=0.5, daumen=True):
    """Fäustling: Ballen als Hülle, Daumen als Glied. vor = zu den Fingerspitzen, aussen = Handrücken."""
    X = Vector(vor).normalized(); Z = Vector(aussen); Z = (Z - X * Z.dot(X)).normalized(); Y = Z.cross(X)
    W = Vector(W)
    sp = W + X * 0.085 * r - Z * 0.03 * krumm * r          # Fingerspitzen etwas eingerollt
    pts = [W + Y * s * 0.028 * r + Z * h * 0.014 * r for s in (-1, 1) for h in (-1, 1)]
    pts += [W + X * 0.055 * r + Y * s * 0.036 * r + Z * h * 0.016 * r for s in (-1, 1) for h in (-1, 1)]
    pts += [sp + Y * s * 0.030 * r + Z * h * 0.011 * r for s in (-1, 1) for h in (-1, 1)]
    T = [weich(huelle('hand', pts, m), 70)]
    if not daumen:
        return T
    t0 = W + X * 0.02 * r - Z * 0.012 * r
    d = (X * 0.7 - Z * 0.7).normalized()
    T.append(glied('daumen', [t0, t0 + d * 0.035 * r, t0 + d * 0.06 * r + X * 0.012 * r], [0.014 * r, 0.013 * r, 0.011 * r], m, Z, 5, 2.0, True, 1))
    return T


def arm(S, Wg, pol, F, m, r=1.0, stulpe=None, hand_m=None, haende=True, vor=None, schlank=False):
    """Arm von der Schulter S zum Handgelenk Wg (ein glatter Strang), Hand vorn dran. -> (teile, ellbogen)"""
    S, Wg = Vector(S), Vector(Wg)
    E = ellbogen(S, Wg, 0.30, 0.28, pol)
    f = (Wg - E).normalized()
    T = [] if schlank else [kugelform('schulter', S + V(0, 0, 0.005), (0.062 * r, 0.062 * r, 0.062 * r), m, u=8, v=5)]
    T += [glied('arm', [S, S.lerp(E, 0.5), E, E.lerp(Wg, 0.5), Wg + f * 0.01], [0.066 * r, 0.061 * r, 0.053 * r, 0.050 * r, 0.043 * r], m, (0, -1, 0), 8, 2.0, True, 1)]
    if stulpe:
        T.append(glied('stulpe', [Wg - f * 0.05, Wg + f * 0.005], [0.050 * r, 0.047 * r], stulpe, (0, -1, 0), 8, 2.0, 'flach', 1))
    if haende:
        aussen = Vector(vor) if vor is not None else V(1 if Wg.x > 0 else -1, 0, 0)   # Handrücken nach außen
        T += hand(Wg + f * 0.008, f, aussen, hand_m or F['haut'], r, daumen=not schlank)
    return T, E


def schuh(A, dreh, F, gr=1.0, hoch=0.0, sohle=True):
    """Schuh am Knöchel A (Fußsohle auf z = 0), Spitze nach vorn (−y, um 'dreh' Grad gedreht)."""
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    p = lambda ts: [B + fw * t * gr + V(0, 0, h) for t, h in ts]
    T = [glied('schuh', p(((-0.065, 0.068 + hoch), (0.02, 0.066), (0.10, 0.048), (0.15, 0.040))),
               [(0.050, 0.056 + hoch * 0.5), (0.056, 0.056), (0.058, 0.038), (0.048, 0.028)], F['schuh'], (0, 0, 1), 8, 2.4, True, 1),
         glied('sohle', p(((-0.075, 0.016), (0.02, 0.016), (0.11, 0.016), (0.165, 0.016))), [(0.056, 0.016), (0.060, 0.016), (0.062, 0.016), (0.050, 0.016)],
               F['sohle'], (0, 0, 1), 6, 3.0, True, 1)][:2 if sohle else 1]
    if hoch:
        T.append(glied('schaft', [V(A.x, A.y + 0.01, 0.06), V(A.x, A.y + 0.006, 0.06 + hoch * 2.6)], [0.062, 0.066], F['schuh'], fw, 8, 2.0, 'flach', 1))
    return T


def bein(P, A, pol, dreh, F, m=None, r=1.0, saum=None, hoch=0.0, sohle=True):
    """Hosenbein von der Hüfte P zum Knöchel A, Knie nach 'pol', Schuh. saum: Material eines Streifens unten."""
    P, A = Vector(P), Vector(A)
    d = (A - P).length                             # stehend fast gestreckt (Knie 3 cm vor), in der Hocke volle Länge
    l = min(0.43, d / 2 * 1.004) if d > 0.7 else 0.43
    K = ellbogen(P, A, l, l, pol)
    s = (A - K).normalized()
    m = m or F['hose']
    T = [glied('bein', [P + V(0, 0, 0.03), P.lerp(K, 0.5), K, K.lerp(A, 0.5), A + s * -0.02], [0.086 * r, 0.090 * r, 0.075 * r, 0.071 * r, 0.062 * r],
               m, (0, -1, 0), 8, 2.0, True, 1)]
    if saum:
        T.append(glied('saum', [A - s * 0.20, A - s * 0.25], [0.076 * r, 0.078 * r], saum, (0, -1, 0), 8, 2.0, 'flach', 1))
    T += schuh(A, dreh, F, 1.0, hoch, sohle)
    return T


STAND_A = (V(-0.11, 0.012, 0.10), V(0.11, 0.0, 0.10))           # Knöchel rechts (−x), links


def beine(F, **k):
    """Standbeine: (rechts, links) mit Hüftgelenken."""
    P_r, P_l = V(-0.090, 0, 0.92), V(0.090, 0, 0.92)
    return (bein(P_r, STAND_A[0], V(0, -1, 0), -6, F, **k), bein(P_l, STAND_A[1], V(0, -1, 0), 8, F, **k)), (P_r, P_l)


def hockbeine(F, **k):
    """Beide Beine in der Hocke: Füße flach, Knie vorn und etwas auseinander."""
    T = []
    for sx in (-1, 1):
        P = hocke(V(sx * 0.094, 0, 0.92))
        T += bein(P, V(sx * 0.11, -0.03, 0.10), V(sx * 0.15, -1, 0.35), sx * 8, F, sohle=False, **k)
    return T


# ------------------------------------------------------------------------------------------------ Baum und Ausgabe

def baum(name, teile, gelenke, eltern_von, hoehe):
    """teile: {glied: [objekte]}, gelenke: {glied: ort}, eltern_von: {glied: elternglied | None}; leere Glieder werden Punkte.
    Dreht um 180° (Blick nach +y = Spiel −z) und skaliert auf 'hoehe'. -> Wurzel"""
    alle = [o for l in teile.values() for o in l]
    backe(alle)
    k = hoehe / max(v.co.z for o in alle for v in o.data.vertices)
    M = Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Scale(k, 4)
    for o in alle:
        o.data.transform(M)
    w = wurzel(name)
    o = {}
    for g, p in gelenke.items():
        p = M @ Vector(p)
        o[g] = teil(g, teile[g], p) if teile.get(g) else leer(g, p)
    bpy.context.view_layer.update()
    for g, e in eltern_von.items():
        eltern(o[g], o[e] if e else w)
    bpy.context.view_layer.update()
    return w, o


def normalen_klein(pfad):
    """Normalen als int8 (KHR_mesh_quantization, three liest das): 4 statt 12 Byte je Ecke."""
    d = open(pfad, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n]); alt = d[28 + n:]
    A, BV = j['accessors'], j['bufferViews']
    ersatz = {}
    for m in j['meshes']:
        for p in m['primitives']:
            a = A[p['attributes']['NORMAL']]
            if a['componentType'] != 5126 or a['bufferView'] in ersatz:
                continue
            bv = BV[a['bufferView']]
            assert sum(x.get('bufferView') == a['bufferView'] for x in A) == 1 and bv['byteLength'] == a['count'] * 12
            f = struct.unpack('<%df' % (a['count'] * 3), alt[bv.get('byteOffset', 0) + a.get('byteOffset', 0):][:a['count'] * 12])
            q = bytearray()
            for i in range(a['count']):
                q += struct.pack('<bbbb', *(max(-127, min(127, round(c * 127))) for c in f[i * 3:i * 3 + 3]), 0)
            ersatz[a['bufferView']] = bytes(q)
            a.update(componentType=5120, normalized=True, byteOffset=0); a.pop('min', None); a.pop('max', None)
            bv['byteStride'] = 4
    neu = bytearray()
    for k, bv in enumerate(BV):
        teil = ersatz.get(k) or alt[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        neu += b'\0' * (-len(neu) % 4)
        bv['byteOffset'] = len(neu); bv['byteLength'] = len(teil)
        neu += teil
    neu += b'\0' * (-len(neu) % 4)
    j['buffers'][0]['byteLength'] = len(neu)
    j['extensionsUsed'] = sorted(set(j.get('extensionsUsed', [])) | {'KHR_mesh_quantization'})
    j['extensionsRequired'] = sorted(set(j.get('extensionsRequired', [])) | {'KHR_mesh_quantization'})
    js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    js += b' ' * (-len(js) % 4)
    with open(pfad, 'wb') as o:
        o.write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(neu)))
        o.write(struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(neu)) + b'BIN\0' + bytes(neu))


def ausgabe(wurzeln, pfad):
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=pfad, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_animations=False, export_materials='EXPORT', export_normals=True, export_texcoords=False)
    saeubere_glb(pfad)
    normalen_klein(pfad)
    d = open(pfad, 'rb').read()
    j = json.loads(d[20:20 + struct.unpack('<I', d[12:16])[0]].decode('utf-8'))
    print('geschrieben', pfad, '%.0f kB' % (len(d) / 1024), ' Knoten:', ' '.join(n['name'] for n in j['nodes']))
    for w in wurzeln:
        print('  %-12s %5d Dreiecke' % (w.name, dreiecke_netz(w)))
