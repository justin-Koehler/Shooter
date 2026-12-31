"""Bauteile für die Leute (leute.py): schlanke Fassung der Heldenformen (helden_form.py) für Figuren in der Menge.

Achsen beim Bauen wie die Helden: z oben, Blick −y, die Rechte ist −x. baum() dreht am Ende um 180° um z, damit die Figuren
im Spiel nach −z schauen wie die alten Zylinderfiguren (Blender +y = Spiel −z). Maße für eine 1,80-m-Figur; baum() skaliert.
Hocke: das Becken 'rumpf' sinkt auf den Punkt 'hockbeine' und neigt sich um NEIG nach vorn; die Beine dafür sind eigene Netze.
"""
import math, os, json, struct
import bpy, bmesh
from mathutils import Vector, Matrix
from helden_teile import V, RAD, loft, band, auf_rumpf, ellbogen, backe, teil, wurzel, form_bei, _se
from helden_form import glied, klotz, kugelform, fein, huellring, schale
from waffe import huelle, weich, leer, dreiecke_netz, saeubere_glb, _obj
from gemeinsam import eltern

NEIG = 0.55                       # Hocke: Rumpf nach vorn (rad), ereignisse/leute.js HOCKE_NEIG
H = V(0, 0, 0.95)                 # Beckengelenk (Ursprung von 'rumpf')
HOCK_H = V(0, 0.10, 0.43)         # Becken in der Hocke
from leute_kopf import HAUPT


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


# ------------------------------------------------------------------------------------------------ Rumpf

def rumpf_st(breit=1.0, bauch=0.0, brust=0.0, frau=0.0):
    """Stationen (z, cx, cy, rx, ry_vorn, ry_hinten, n) der Jacke; bauch/brust in Metern nach vorn; frau 0..1: Brust,
    schmalere Taille, breitere Hüfte."""
    s = [(0.80, 0, 0.010, 0.186, 0.124, 0.124, 2.3), (0.92, 0, 0.006, 0.180, 0.126, 0.122, 2.3), (1.03, 0, 0.004, 0.166, 0.118, 0.112, 2.3),
         (1.13, 0, 0.000, 0.172, 0.126, 0.114, 2.4), (1.23, 0, -0.006, 0.196, 0.138, 0.120, 2.5), (1.32, 0, -0.010, 0.216, 0.146, 0.126, 2.6),
         (1.39, 0, -0.008, 0.224, 0.142, 0.128, 2.7), (1.45, 0, -0.002, 0.208, 0.126, 0.122, 2.6), (1.50, 0, 0.004, 0.170, 0.104, 0.104, 2.3),
         (1.535, 0, 0.010, 0.100, 0.080, 0.080, 2.1), (1.55, 0, 0.012, 0.055, 0.055, 0.055, 2.0)]
    out = []
    for z, cx, cy, rx, yv, yh, n in s:
        b = math.exp(-((z - 1.07) / 0.13) ** 2) * bauch
        br = math.exp(-((z - 1.32) / 0.08) ** 2) * brust
        br += math.exp(-((z - 1.30) / 0.06) ** 2) * 0.030 * frau
        w = breit if z > 1.2 else 1 + (breit - 1) * 0.4
        w *= 1 - frau * (0.07 * math.exp(-((z - 1.10) / 0.08) ** 2) - 0.07 * math.exp(-((z - 0.86) / 0.10) ** 2))
        out.append((z, cx, cy - b * 0.4, rx * w + b * 0.35, yv + b + br, yh + b * 0.15 + 0.012 * frau * math.exp(-((z - 0.88) / 0.08) ** 2), n))
    return out


def jacke(F, st, m, saum=0.76, lang=None, weit=0.0, ecken=22):
    """Jacke als Loft bis zum Saum (leicht ausgestellt); lang: Mantelrock bis z = lang, vorn ein Schlitz (offen Grad)."""
    b = st[0]
    unten = [(saum, 0, b[2] + 0.004, b[3] + 0.010 + weit, b[4] + 0.010 + weit, b[5] + 0.010 + weit, b[6])]
    if lang:                                       # Mantel: unten offen, weit ausgestellt
        w = weit * 1.6
        unten = [(lang, 0, 0.016, 0.212 + w, 0.158 + w, 0.160 + w, 2.3), ((lang + b[0]) / 2, 0, 0.013, 0.200 + w * 0.6, 0.140 + w * 0.6, 0.142 + w * 0.6, 2.3)]
    T = [loft('jacke', unten + fein(st, 1), m, ecken, (not lang, True), winkel=70)]
    T.append(loft('becken', [(0.72, 0, 0.012, 0.160 * b[3] / 0.186, 0.112, 0.114, 2.4), (0.86, 0, 0.010, 0.168 * b[3] / 0.186, 0.116, 0.118, 2.3)], F['hose'], 16, winkel=70))
    T.append(band('guertel', [(0.72, 0, 0.012, 0.160 * b[3] / 0.186, 0.112, 0.114, 2.4), (0.90, 0, 0.009, 0.170 * b[3] / 0.186, 0.118, 0.119, 2.3)], 0.825, 0.86, 0.006, F['hose_d'], 16))
    return T


def kragen(st, m, hoch=0.05, luecke=30, dick=0.016):
    kr = [(1.49, 0, 0.012, 0.122, 0.104, 0.112, 2.2, luecke), (1.49 + hoch, 0, 0.018, 0.106 + hoch * 0.2, 0.090, 0.102, 2.2, luecke + 8)]
    return [huellring('kragen', kr, dick, m, 16, 0)]


def streifen(name, st, z1, z2, F, dicke=0.004):
    return [band(name, st, z1, z2, dicke, F['streifen'], 16)]


# ------------------------------------------------------------------------------------------------ Arme, Hände, Beine

def hand(W, vor, aussen, m, r=1.0, krumm=0.5, seite=1, daumen=True):
    """Hand mit vier Fingern und Daumen. vor = zu den Fingerspitzen, aussen = Handrücken, seite +1 rechte / −1 linke Hand.
    krumm 0 (offen) .. 1 (fast Faust)."""
    X = Vector(vor).normalized(); Z = Vector(aussen); Z = (Z - X * Z.dot(X)).normalized(); Y = Z.cross(X)
    W = Vector(W)
    T, kn = [], []
    for i, (yi, L) in enumerate(((0.025, 0.068), (0.008, 0.076), (-0.009, 0.071), (-0.024, 0.058))):
        K = W + X * (0.080 - 0.004 * abs(i - 1.3)) * r + Y * seite * yi * r
        kn.append(K)
        d = (X + Y * seite * (i - 1.4) * 0.07).normalized()
        q = d.cross(Z).normalized()
        p = [K - d * 0.012 * r]
        for a, l in zip((0.45 * krumm + 0.1, 0.9 * krumm + 0.15, 0.6 * krumm + 0.1), (0.45, 0.30, 0.25)):
            d = Matrix.Rotation(-a, 3, q) @ d
            p.append(p[-1] + d * L * l * r)
        rf = 0.0098 * r * (0.9 if i == 3 else 1.0)
        T.append(glied('finger', p, [rf * 1.05, rf, rf * 0.92, rf * 0.84], m, Z, 5, 2.0, True, 1))
    t0 = W + X * 0.022 * r + Y * seite * 0.024 * r - Z * 0.008 * r
    if daumen:
        d = (X * 0.65 + Y * seite * 0.55 - Z * 0.40).normalized()
        p = [t0, t0 + d * 0.030 * r]
        d = (d + X * 0.5 - Z * 0.3 * krumm).normalized()
        p += [p[-1] + d * 0.026 * r, p[-1] + d * 0.046 * r]
        T.append(glied('daumen', p, [0.0150 * r, 0.0128 * r, 0.0112 * r, 0.0098 * r], m, Z, 5, 2.0, True, 1))
    pts = [W + Y * s * 0.026 * r + Z * h * 0.014 * r for s in (-1, 1) for h in (-1, 1)]
    for K in (kn[0], kn[3]):
        pts += [K + Z * 0.012 * r - X * 0.006 * r, K - Z * 0.011 * r - X * 0.006 * r]
    pts += [kn[1] + Z * 0.013 * r - X * 0.006 * r, kn[2] - Z * 0.011 * r - X * 0.006 * r]
    pts += [t0 + Y * seite * 0.008 * r - Z * 0.004 * r, W + X * 0.04 * r + Y * seite * 0.028 * r - Z * 0.012 * r]
    T.append(weich(huelle('hand', pts, m), 75))
    return T


def arm(S, Wg, pol, F, m, r=1.0, stulpe=None, hand_m=None, haende=True, vor=None, schlank=False, falten=None, krumm=0.45):
    """Arm von der Schulter S zum Handgelenk Wg (Ärmel), Bündchen, Hand mit Fingern. falten: Material der Ellbogenfalten.
    -> (teile, ellbogen)"""
    S, Wg = Vector(S), Vector(Wg)
    E = ellbogen(S, Wg, 0.30, 0.28, pol)
    f = (Wg - E).normalized()
    o = (S - E).normalized()
    T = []
    # the cloth bunches in the crook of the arm: a waist, a bulge, a waist (painted darker in leute.js)
    T += [glied('arm', [S, S.lerp(E, 0.5), S.lerp(E, 0.86), E, E.lerp(Wg, 0.16), E.lerp(Wg, 0.55), Wg + f * 0.005],
                [0.054 * r, 0.062 * r, (0.050 if falten else 0.054) * r, (0.061 if falten else 0.054) * r, 0.049 * r, 0.052 * r, 0.045 * r], m, (0, -1, 0), 10, 2.0, True, 1)]
    if stulpe:
        T.append(glied('stulpe', [Wg - f * 0.045, Wg + f * 0.004], [0.050 * r, 0.048 * r], stulpe, (0, -1, 0), 10, 2.0, 'flach', 1))
    if haende:
        aussen = Vector(vor) if vor is not None else V(1 if Wg.x > 0 else -1, 0, 0)   # Handrücken nach außen
        T.append(glied('gelenk', [Wg - f * 0.01, Wg + f * 0.03], [0.032 * r, 0.030 * r], hand_m or F['haut'], (0, -1, 0), 8, 2.0, True, 1))
        T += hand(Wg + f * 0.01, f, aussen, hand_m or F['haut'], r, krumm, -1 if Wg.x > 0 else 1)
    return T, E


def schuh(A, dreh, F, gr=1.0, hoch=0.0, sohle=True, art='leder'):
    """Schuh am Knöchel A (Fußsohle auf z = 0), Spitze nach vorn (−y, um 'dreh' Grad). art: leder, turn (Turnschuh: dicke
    Sohle, Seitenstreifen F['schuh2']), stiefel (Profilsohle). Schnürung aus F['senkel']."""
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    sw = R @ V(1, 0, 0)
    sd = {'turn': 0.026, 'stiefel': 0.022}.get(art, 0.016)
    p = lambda ts: [B + fw * t * gr + V(0, 0, h) for t, h in ts]
    T = [glied('schuh', p(((-0.068, 0.070 + hoch), (0.02, 0.068), (0.10, 0.050 + sd * 0.3), (0.152, 0.038 + sd * 0.4))),
               [(0.050, 0.058 + hoch * 0.5), (0.056, 0.058), (0.058, 0.040), (0.046, 0.027)], F['schuh'], (0, 0, 1), 10, 2.4, True, 1)]
    if sohle:
        T.append(glied('sohle', p(((-0.076, sd), (0.02, sd), (0.11, sd), (0.168, sd * 1.1))), [(0.052, sd), (0.057, sd), (0.059, sd), (0.047, sd * 0.9)],
                       F['sohle'], (0, 0, 1), 8, 3.0, True, 1))
    s = F.get('senkel')
    if s and sohle:
        for t in (0.03, 0.065):
            h = 0.073 - t * 0.2 + sd * 0.2
            T.append(glied('senkel', [B + fw * t * gr + sw * x + V(0, 0, h - abs(x) * 0.3) for x in (-0.022, 0, 0.022)], [0.0032] * 3, s, fw, 3, 2.0, True, 1))
    if art == 'turn' and F.get('schuh2'):
        for sx in (-1, 1):
            T.append(glied('streif', [B + fw * t * gr + sw * sx * 0.057 + V(0, 0, h) for t, h in ((-0.04, 0.045), (0.03, 0.055), (0.08, 0.05))],
                           [(0.006, 0.003)] * 3, F['schuh2'], sw * sx, 4, 2.0, True, 1))
    if hoch:
        T.append(glied('schaft', [V(A.x, A.y + 0.01, 0.06), V(A.x, A.y + 0.006, 0.06 + hoch * 2.6)], [0.062, 0.066], F['schuh'], fw, 10, 2.0, 'flach', 1))
    return T


def bein(P, A, pol, dreh, F, m=None, r=1.0, saum=None, hoch=0.0, sohle=True, art='leder', stau=True, knie=None, tasche=None):
    """Hosenbein von der Hüfte P zum Knöchel A, Knie nach 'pol', Falten über dem Schuh, Schuh. -> (teile, knie)"""
    P, A = Vector(P), Vector(A)
    d = (A - P).length                             # stehend fast gestreckt (Knie 3 cm vor), in der Hocke volle Länge
    l = min(0.43, d / 2 * 1.004) if d > 0.7 else 0.43
    K = ellbogen(P, A, l, l, pol)
    s = (A - K).normalized()
    m = m or F['hose']
    st = stau and not hoch                         # the trousers bunch over the shoe
    T = [glied('bein', [P + V(0, 0, 0.03), P.lerp(K, 0.5), K, K.lerp(A, 0.5), K.lerp(A, 0.76), K.lerp(A, 0.88), A + s * -0.02],
               [0.084 * r, 0.091 * r, 0.073 * r, 0.070 * r, (0.078 if st else 0.069) * r, (0.064 if st else 0.067) * r, (0.072 if st else 0.064) * r],
               m, (0, -1, 0), 10, 2.0, True, 1)]
    vk = (K - (P + A) / 2).normalized()
    if knie:                                       # Knieschoner
        T.append(klotz('knie', (0.105 * r, 0.026, 0.13), K + vk * 0.066 * r, vk.cross(s).normalized(), -s, knie, 0.012, 1))
    if tasche:                                     # Beintasche außen am Oberschenkel
        sx = 1 if P.x > 0 else -1
        a_ = V(sx, 0, 0); c = P.lerp(K, 0.55) + a_ * 0.084 * r
        T.append(klotz('tasche', (0.012, 0.11, 0.13), c, V(0, 1, 0), (K - P).normalized() * -1, tasche, 0.006, 1))
        T.append(klotz('klappe', (0.016, 0.115, 0.04), c + (P - K).normalized() * 0.055 + a_ * 0.003, V(0, 1, 0), (K - P).normalized() * -1, tasche, 0.005, 1))
    if saum:
        T.append(glied('saum', [A - s * 0.20, A - s * 0.25], [0.074 * r, 0.075 * r], saum, (0, -1, 0), 10, 2.0, 'flach', 1))
    T += schuh(A, dreh, F, 1.0, hoch, sohle, art)
    return T, K


STAND_A = (V(-0.11, 0.012, 0.10), V(0.11, 0.0, 0.10))           # Knöchel rechts (−x), links
HUEFTE = (V(-0.090, 0, 0.92), V(0.090, 0, 0.92))


def beine(F, **k):
    """Standbeine: (rechts, links) mit Hüftgelenken."""
    P_r, P_l = HUEFTE
    return (bein(P_r, STAND_A[0], V(0, -1, 0), -6, F, **k)[0], bein(P_l, STAND_A[1], V(0, -1, 0), 8, F, **k)[0]), (P_r, P_l)


def hockbeine(F, **k):
    """Beide Beine in der Hocke: Füße flach, Knie vorn und etwas auseinander. -> (teile, [(hüfte, knie)])"""
    T, G = [], []
    for sx in (-1, 1):
        P = hocke(V(sx * 0.094, 0, 0.92))
        t, K = bein(P, V(sx * 0.11, -0.03, 0.10), V(sx * 0.15, -1, 0.35), sx * 8, F, sohle=False, stau=False, **k)
        T += t; G.append((P, K))
    return T, G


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
    """KHR_mesh_quantization (three liest das): Normalen int8 (4 statt 12 Byte), Lagen int16 normiert (8 statt 12 Byte;
    jede Ecke muss im Knoten innerhalb ±1 m liegen, Raster 0,03 mm)."""
    d = open(pfad, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n]); alt = d[28 + n:]
    A, BV = j['accessors'], j['bufferViews']
    ersatz = {}
    for m in j['meshes']:
        for p in m['primitives']:
            for attr, typ, k, fmt in (('NORMAL', 5120, 127, '<bbbb'), ('POSITION', 5122, 32767, '<hhhh')):
                a = A[p['attributes'][attr]]
                if a['componentType'] != 5126 or a['bufferView'] in ersatz:
                    continue
                bv = BV[a['bufferView']]
                assert sum(x.get('bufferView') == a['bufferView'] for x in A) == 1 and bv['byteLength'] == a['count'] * 12
                f = struct.unpack('<%df' % (a['count'] * 3), alt[bv.get('byteOffset', 0) + a.get('byteOffset', 0):][:a['count'] * 12])
                assert attr == 'NORMAL' or max(map(abs, f)) < 0.999, (m['name'], max(map(abs, f)))
                q = bytearray()
                for i in range(a['count']):
                    q += struct.pack(fmt, *(round(c * k) for c in f[i * 3:i * 3 + 3]), 0)
                ersatz[a['bufferView']] = bytes(q)
                a.update(componentType=typ, normalized=True, byteOffset=0)
                if attr == 'POSITION':
                    a['min'] = [min(round(c * k) for c in f[i::3]) for i in range(3)]
                    a['max'] = [max(round(c * k) for c in f[i::3]) for i in range(3)]
                else:
                    a.pop('min', None); a.pop('max', None)
                bv['byteStride'] = 4 if typ == 5120 else 8
    gruppen, zu = {}, {}                           # gleiche Art (Schritt, Ziel) in eine gemeinsame Ansicht: kürzeres JSON
    for k, bv in enumerate(BV):
        teil = ersatz.get(k) or alt[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        g = gruppen.setdefault((bv.get('byteStride'), bv.get('target')), bytearray())
        g += b'\0' * (-len(g) % 8)
        zu[k] = (list(gruppen).index((bv.get('byteStride'), bv.get('target'))), len(g))
        g += teil
    neu, NBV = bytearray(), []
    for (schritt, ziel), g in gruppen.items():
        neu += b'\0' * (-len(neu) % 8)
        bv = {'buffer': 0, 'byteOffset': len(neu), 'byteLength': len(g)}
        if schritt: bv['byteStride'] = schritt
        if ziel: bv['target'] = ziel
        NBV.append(bv); neu += g
    neu += b'\0' * (-len(neu) % 4)
    for a in A:
        if 'bufferView' in a:
            i, off = zu[a['bufferView']]
            a['bufferView'] = i
            if a.get('byteOffset', 0) + off: a['byteOffset'] = a.get('byteOffset', 0) + off
    j['bufferViews'] = NBV
    for a in A:
        if not a.get('byteOffset'): a.pop('byteOffset', None)
    j['materials'] = [{'name': m['name']} for m in j['materials']]     # Lader braucht nur den Namen (Art + Farbe)
    for m in j['meshes']: m.pop('name', None)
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
