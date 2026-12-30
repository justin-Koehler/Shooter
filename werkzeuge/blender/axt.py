"""Funkes Feuerwehraxt -> modelle/axt.glb, Wurzel 'axt'.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/axt.py
Breiter roter Kopf mit großer geschwungener, angeschlagener Schneide, dunkle Stahleinlagen mit eingravierter 09, Feuerwehrpickel
hinten, Stahlbänder am Stiel, gelb-schwarz gewickelter Griff. Ursprung im Griff, Stiel längs +y, Schneide nach +z.
Texturlage der Klinge: u = 1 an der Schneidkante, 0 am Auge (alles andere: 0); v längs der Schneide. schuss.js (setzeAxtModell)
lässt danach die Schneide glühen und bei großer Hitze goldene Risse laufen.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Vector, noise
from gemeinsam import leeren, mat
from waffe import _obj, weich, kasten, an, verbinde, bericht, saeubere_glb, RAD
from waffe_form import V, runde, koerper, drehkoerper, schneide, male, ausmisten, EXPORT
from helden_teile import strang, kurve

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'axt.glb'))
KL_U = [0.0, 0.030, 0.085, 0.092, 0.17, 0.30, 0.31, 0.46, 0.64, 0.82, 1.0]       # Anteil von der Schneide zum Auge
KL_H = [0.0006, 0.0040, 0.0075, 0.0062, 0.0085, 0.0105, 0.0125, 0.0140, 0.0160, 0.0185, 0.0200]      # halbe Dicke dazu
SCHARTEN = [(0.13, 0.008, 0.020), (0.33, 0.013, 0.016), (0.37, 0.006, 0.010), (0.58, 0.007, 0.022), (0.79, 0.011, 0.014), (0.90, 0.005, 0.012)]    # (v, Tiefe, Breite)


def kante(v):
    """Schneidkante: (y, z), v 0 = Bart unten, 1 = Spitze oben."""
    a, b, c = (0.392, 0.196), (0.600, 0.392), (0.838, 0.208)
    return tuple(a[i] * (1 - v) ** 2 + b[i] * 2 * v * (1 - v) + c[i] * v * v for i in (0, 1))


def flaeche(u, v):
    """Punkt der Klinge in (y, z): zum Auge hin schmal, zur Schneide weit ausschwingend."""
    y1, z1 = kante(v); y0, z0 = 0.560 + 0.130 * v, 0.026
    w = (1 - u) ** 1.9
    return y0 + (y1 - y0) * w, z0 + (z1 - z0) * (1 - u)


def klinge(stahl, dunkel, rot):
    nv = 30; vs = [i / nv for i in range(nv + 1)]
    for v, _, b in SCHARTEN: vs += [v - b * 0.5, v, v + b * 0.55]
    vs = sorted({round(v, 4) for v in vs if 0 <= v <= 1})
    vs = [v for i, v in enumerate(vs) if i == 0 or v - vs[i - 1] > 0.004]
    bm = bmesh.new(); mk = bm.faces.layers.int.new('kante'); uv = bm.loops.layers.uv.new('UVMap'); G = {}
    for s in (-1, 1):
        for j, v in enumerate(vs):
            for i, u in enumerate(KL_U):
                y, z = flaeche(u, v)
                if i < 2:
                    z -= sum(t * max(0, 1 - abs(v - v0) / (b * 0.55)) for v0, t, b in SCHARTEN) * (1 if i == 0 else 0.75)
                rand = min(1, (min(v, 1 - v) + 0.012) / 0.05)          # oben und unten läuft die Klinge flacher aus
                G[s, j, i] = bm.verts.new((s * KL_H[i] * (0.45 + 0.55 * rand), y, z))
    ns = len(KL_U) - 1

    def f(ecken, m, k, uvs):
        q = bm.faces.new(ecken); q.material_index = m; q[mk] = k
        for l in q.loops: l[uv].uv = uvs[l.vert]
    for s in (-1, 1):
        for j in range(len(vs) - 1):
            for i in range(ns):
                e = [G[s, j, i], G[s, j + 1, i], G[s, j + 1, i + 1], G[s, j, i + 1]]
                U = dict(zip(e, ((1 - KL_U[i], vs[j]), (1 - KL_U[i], vs[j + 1]), (1 - KL_U[i + 1], vs[j + 1]), (1 - KL_U[i + 1], vs[j]))))
                f(e, 0 if i < 2 else 1 if i < 6 else 2, int(i in (0, 2, 5)), U)
    for j in range(len(vs) - 1):                       # Schneide schließen
        e = [G[-1, j, 0], G[-1, j + 1, 0], G[1, j + 1, 0], G[1, j, 0]]; f(e, 0, 1, dict(zip(e, ((1, vs[j]), (1, vs[j + 1]), (1, vs[j + 1]), (1, vs[j])))))
    for j in (0, len(vs) - 1):                         # Ober- und Unterkante
        for i in range(ns):
            e = [G[-1, j, i], G[-1, j, i + 1], G[1, j, i + 1], G[1, j, i]]; a, b = (1 - KL_U[i], vs[j]), (1 - KL_U[i + 1], vs[j]); f(e, 0 if i < 2 else 1 if i < 6 else 2, 1, dict(zip(e, (a, b, b, a))))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.00001)
    o = _obj('klinge', bm, stahl); o.data.materials.append(dunkel); o.data.materials.append(rot)
    return weich(o, 24)


def ziffern(text, hoehe, mitte, s, material, tiefe):
    """Schriftkörper zum Eingravieren auf der Seite s (±1), lesbar mit dem Stiel nach unten."""
    bpy.ops.object.text_add(); t = bpy.context.active_object
    t.data.body = text; t.data.size = hoehe * 1.45; t.data.extrude = tiefe; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.data.resolution_u = 3; t.data.offset = 0.0012
    bpy.ops.object.convert(target='MESH'); t = bpy.context.active_object
    t.data.materials.clear(); t.data.materials.append(material)
    an(t, mitte, (0, 0, -s), (s, 0, 0))
    return t


def wicklung(y0, y1, gang, r, gelb, schwarz, ecken=12):
    """Schraubenförmig gewickeltes Band, zwei Farben je Gang, leicht gewölbt."""
    bm = bmesh.new(); mk = bm.faces.layers.int.new('kante'); n = int((y1 - y0) / gang * ecken); st = [(0.0, 0.0), (0.05, 0.0022), (0.25, 0.0030), (0.45, 0.0022), (0.50, 0.0), (0.55, 0.0016), (0.75, 0.0022), (0.95, 0.0016), (1.0, 0.0)]
    P = {}
    for k in range(n + 1):
        a = 2 * math.pi * k / ecken
        for q, (t, h) in enumerate(st):
            P[k, q] = bm.verts.new(((r + h) * 0.86 * math.cos(a), y0 + gang * (k / ecken + t) - gang * 0.5, (r + h) * 1.10 * math.sin(a)))
    for k in range(n):
        for q in range(len(st) - 1):
            f = bm.faces.new((P[k, q], P[k + 1, q], P[k + 1, q + 1], P[k, q + 1])); f.material_index = 0 if q < 4 else 1; f[mk] = 0
    o = _obj('wicklung', bm, gelb); o.data.materials.append(schwarz)
    return weich(o, 50)


def baue():
    rot, stahl, dunkel, gelb, schwarz, messing, gummi, licht = mat('lack', 'c0221a'), mat('metall', 'd9dde3'), mat('metall', '5d6069'), mat('matt', 'f0b41c'), mat('gummi', '3c3d45'), mat('gold', 'e0a23a'), mat('gummi', '3a3b42'), mat('metall', 'aab0ba')
    t = [klinge(stahl, dunkel, rot)]
    # Stiel: ovaler dunkler Kern, Wicklung, Knauf mit Öse
    t.append(strang('stiel', [V(0, y, 0) for y in (-0.185, 0.0, 0.25, 0.45, 0.71)], [(0.0215, 0.0172), (0.0205, 0.0165), (0.0205, 0.0165), (0.0200, 0.0165), (0.0205, 0.0170)], mat('matt', '6a4a34'), (1, 0, 0), 12, 2.2, 'flach'))
    t.append(wicklung(-0.150, 0.330, 0.060, 0.0205, gelb, schwarz))
    t.append(koerper('knauf', runde([(-0.021, -0.026, 0.010), (-0.021, 0.026, 0.010), (0.021, 0.030, 0.012), (0.021, -0.030, 0.012)], 0.01, 2), -0.212, -0.176, gummi, ebene='xz', r=0.007, seg=2))
    t.append(drehkoerper('ring', (0, 0.338, 0), (0, 0.366, 0), [(0, 0.0215), (0.15, 0.0250), (0.85, 0.0250), (1, 0.0215)], dunkel, 16))
    # Auge: massiver roter Block mit Stahlkappe und Keil
    yz = lambda pts, r: runde([(a, b, r) for a, b in pts], r, 3)
    t.append(koerper('auge', yz([(0.548, -0.040), (0.548, 0.050), (0.575, 0.066), (0.678, 0.066), (0.704, 0.050), (0.704, -0.040), (0.684, -0.052), (0.570, -0.052)], 0.010), -0.0285, 0.0285, rot, r=0.007, seg=3))
    t.append(koerper('kappe', yz([(0.700, -0.030), (0.700, 0.038), (0.720, 0.030), (0.720, -0.024)], 0.005), -0.0200, 0.0200, dunkel, r=0.004, seg=2))
    t.append(koerper('schelle', yz([(0.528, -0.030), (0.528, 0.034), (0.552, 0.040), (0.552, -0.034)], 0.004), -0.0250, 0.0250, dunkel, r=0.004, seg=2))
    # Pickel: vierkantig, leicht nach unten gebogen, vorne Stahl
    bahn = kurve([V(0, 0.628, -0.040), V(0, 0.630, -0.100), V(0, 0.618, -0.165), V(0, 0.585, -0.232)], 4)
    dick = [(0.0225, 0.0360), (0.0215, 0.0330), (0.0205, 0.0300), (0.0195, 0.0275), (0.0185, 0.0250), (0.0170, 0.0225), (0.0155, 0.0200), (0.0140, 0.0175), (0.0122, 0.0150), (0.0100, 0.0122), (0.0075, 0.0092), (0.0048, 0.0060), (0.0018, 0.0022)]
    p = strang('pickel', bahn, dick, rot, (0, 1, 0), 8, 5.0, 'flach'); p.data.materials.append(dunkel); p.data.materials.append(stahl)
    for f in p.data.polygons: f.material_index = 2 if f.center.z < -0.178 else 1 if f.center.z < -0.128 else 0
    t.append(weich(p, 40))
    t.append(koerper('pickelring', runde([(-0.026, 0.594), (0.026, 0.594), (0.026, 0.666), (-0.026, 0.666)], 0.006, 2), -0.072, -0.052, dunkel, ebene='xy', r=0.004, seg=2))
    # Stahleinlagen auf beiden Seiten mit gravierter 09, Rippen, Bolzen, Bänder am Stiel
    for s in (-1, 1):
        form = runde([(0.578, 0.080), (0.562, 0.166), (0.700, 0.178), (0.672, 0.080)], 0.010, 3)
        x0, x1 = (0.0105, 0.0226) if s > 0 else (-0.0226, -0.0105)
        e = koerper('einlage', form, x0, x1, dunkel, r=0.0020, seg=1)
        schneide(e, [ziffern('09', 0.058, V(s * 0.0226, 0.628, 0.126), s, messing, 0.0021)])
        t.append(weich(e, 30))
        for y, z in ((0.592, 0.092), (0.662, 0.092)): t.append(drehkoerper('niete', (s * 0.0216, y, z), (s * 0.0252, y, z), [(0, 0.0048), (0.5, 0.0046), (1, 0.0028)], licht, 8))
        for y, z, r in ((0.576, 0.0, 0.0090), (0.676, 0.0, 0.0090)): t += [drehkoerper('bolzen', (s * 0.027, y, z), (s * 0.0345, y, z), [(0, r * 1.25), (0.3, r * 1.25), (0.32, r), (0.85, r), (1, r * 0.8)], licht, 6)]
        t.append(koerper('band', runde([(0.372, -0.0085), (0.372, 0.0085), (0.560, 0.0125), (0.560, -0.0125)], 0.004, 2), *sorted((s * 0.0150, s * 0.0225)), dunkel, r=0.0018, seg=1))
        for y in (0.392, 0.448, 0.504): t.append(drehkoerper('bandniete', (s * 0.0215, y, 0), (s * 0.0250, y, 0), [(0, 0.0052), (0.5, 0.0050), (1, 0.0030)], licht, 8))
        for i in range(3): t.append(an(kasten('augenrippe', (0.0030, 0.050, 0.006), (0, 0, 0), dunkel), V(s * 0.0285, 0.606 + i * 0.020, 0.002), (s, 0, 0), (0, 1, 0)))
    return verbinde('axt', t)


def ton(q, n, name, c):
    """Anlauffarben: zur Schneide hin geht der dunkle Stahl in warmes Orange über."""
    if not name.startswith('metall') or q.z < 0.15: return c
    v = min(1, max(0, (q.y - 0.392) / 0.446)); rand = kante(v)[1]
    w = max(0.0, min(1.0, 1 - (rand - q.z) / 0.085))
    if name.endswith('d9dde3'): return Vector((c.x * 1.25, c.y * (1.2 - 0.45 * (1 - w)), c.z * (1.15 - 0.75 * (1 - w))))
    return Vector((c.x * (1 + 2.6 * w), c.y * (1 + 0.35 * w), c.z * (1 - 0.45 * w)))


def main():
    leeren()
    o = baue()
    ausmisten(o, [o])
    male(o, [o], 0.05, ton)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=ZIEL, **EXPORT)
    saeubere_glb(ZIEL)
    bericht(o)


if __name__ == '__main__':
    main()
