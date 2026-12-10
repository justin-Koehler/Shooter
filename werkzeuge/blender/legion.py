"""Die Entwürfe aus entwurf.py als Spielmodelle -> modelle/legion.glb

Aufruf:  <python-mit-bpy> werkzeuge/blender/legion.py

laeufer, brecher, spaeher (Marker-Drohne), krabbler (Nieter): Gliedermodelle wie in kampf.glb (gleiche Gelenknamen).
skyhook: Landeschiff ohne Fracht; skyhook_fern: mit Fracht, grob (Flotte); riese: der Polier (Arme la/ra, kern, licht_a/licht_b).
Blender: z oben, vorn +x. Das Spiel liest legion.glb nach kampf.glb und ersetzt gleichnamige Modelle.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren, eltern
import entwurf as E
from kampf import saeubere_glb, bericht

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'legion.glb'))
RAD = math.radians
T, R = Matrix.Translation, Matrix.Rotation


def neu(f, *a, **k):
    """Baut f und liefert (rückgabe, alle neuen Objekte)."""
    with E.sammle() as t:
        info = f(*a, **k)
    return info, [o for o in t if o.type == 'MESH']


def mitte(o):
    bpy.context.view_layer.update()
    return sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector()) / 8


def netz(name, objs, ursprung):
    objs = list(objs)
    if not objs:       # leeres Glied: ein winziges Dreieck, damit der Knoten bleibt
        me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0), (0.001, 0, 0), (0, 0.001, 0)], [], [(0, 1, 2)])
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); objs = [o]
    o = E.fasse(objs)
    o.name = name; o.data.name = 'netz_' + name
    o.data.transform(T(-Vector(ursprung))); o.location = ursprung
    return o


def punkt(name, ort, mutter):
    e = bpy.data.objects.new(name, None); e.location = ort
    bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    eltern(e, mutter)


def glieder(name, gruppen, gelenk, baum):
    """gruppen: {teil: [objekte]}, gelenk: {teil: ort}, baum: {kind: mutter}; Wurzel heißt wie das Modell."""
    fertig = {t: netz(name if t == 'wurzel' else t, liste, gelenk.get(t, (0, 0, 0))) for t, liste in gruppen.items()}
    bpy.context.view_layer.update()
    for kind, mutter in baum.items():
        eltern(fertig[kind], fertig[mutter])
    bpy.context.view_layer.update()
    return fertig


def verteile(objs, regel, fest=None):
    """Ordnet jedes Teil einem Glied zu: zuerst feste Gruppen (aus dem Bauer), sonst nach seiner Lage."""
    g = {}
    fest = fest or {}
    for o in objs:
        t = next((n for n, liste in fest.items() if o in liste), None) or regel(mitte(o))
        g.setdefault(t, []).append(o)
    for t, l in g.items():
        print('   %-11s %3d Teile' % (t, len(l)))
    return g


# ------------------------------------------------------------------------------------------------ Roboter

BAUM = {'rumpf': 'wurzel', 'bein_l': 'wurzel', 'bein_r': 'wurzel', 'kopf': 'rumpf', 'arm_l': 'rumpf', 'arm_r': 'rumpf',
        'unterarm_l': 'arm_l', 'unterarm_r': 'arm_r', 'schenkel_l': 'bein_l', 'schenkel_r': 'bein_r'}
ZIELEN = 86     # Waffe zeigt in Ruhe nach unten; zielt das Spiel (Arm 1.0 + Unterarm 0.5 rad), steht sie waagrecht


def laeufer():
    info, objs = neu(E.laeufer, 0.0, None, ZIELEN, 11.5)     # Halt-Hand: Spiel hebt den Unterarm um 0.2 rad

    def regel(c):
        if abs(c.y) >= 0.3 and 1.15 < c.z < 1.75:
            return 'arm_l' if c.y > 0 else 'arm_r'
        if c.z < 1.0 and abs(c.y) > 0.12:
            return ('bein_' if c.z > 0.6 else 'schenkel_') + ('l' if c.y > 0 else 'r')
        if c.z >= 1.6 and c.x > -0.1 and abs(c.y) < 0.25:
            return 'kopf'
        return 'wurzel' if c.z < 1.05 else 'rumpf'
    g = verteile(objs, regel, info['gruppen'])
    G = {'rumpf': (0, 0, 1.05), 'kopf': (0.03, 0, 1.6), 'bein_l': (-0.02, 0.15, 0.96), 'schenkel_l': (0.07, 0.17, 0.54),
         'arm_l': (0, 0.4, 1.5), 'unterarm_l': (0.06, 0.45, 1.2), 'bein_r': (-0.02, -0.15, 0.96), 'schenkel_r': (0.07, -0.17, 0.54),
         'arm_r': (0, -0.4, 1.5), 'unterarm_r': (0.04, -0.43, 1.2)}
    f = glieder('laeufer', g, G, BAUM)
    elb = Vector(G['unterarm_r'])
    muendung = elb + Matrix.Rotation(RAD(ZIELEN), 3, 'Y') @ (Vector((0.7, -0.43, 1.21)) - elb)
    punkt('muendung', muendung, f['unterarm_r'])
    return f['wurzel']


def brecher():
    info, objs = neu(E.brecher)

    def regel(c):
        if abs(c.y) > 0.6 or (c.x > 0.45 and abs(c.y) > 0.3):
            return ('unterarm_' if (c.x > 0.35 or c.z < 1.4) else 'arm_') + ('l' if c.y > 0 else 'r')
        if c.z < 1.0 and abs(c.y) > 0.2:
            return ('bein_' if c.z > 0.45 else 'schenkel_') + ('l' if c.y > 0 else 'r')
        if c.x > 0.3 and c.z > 1.88 and abs(c.y) < 0.4:
            return 'kopf'
        return 'wurzel' if c.z < 1.12 else 'rumpf'
    g = verteile(objs, regel, info['gruppen'])
    G = {'rumpf': (-0.02, 0, 1.15), 'kopf': (0.4, 0, 1.9), 'bein_l': (-0.04, 0.34, 0.92), 'schenkel_l': (0.0, 0.46, 0.35),
         'arm_l': (0.05, 0.74, 1.98), 'unterarm_l': (0.3, 0.84, 1.42)}
    for n in list(G):
        if n.endswith('_l'):
            x, y, z = G[n]; G[n[:-2] + '_r'] = (x, -y, z)
    return glieder('brecher', g, G, BAUM)['wurzel']


DROHNE = 0.55     # Marker im Spiel: so groß wie der alte Späher


def spaeher():
    E.GROB = 1          # Spielstufe: die Flotte zeigt dieselbe Drohne 3.5-fach am Himmel
    M = Matrix.Scale(DROHNE, 4) @ T((0, 0, -1.0))
    _, objs = neu(E.drohne, M, 0)
    s = DROHNE

    # Rotorblätter sind die hellen Kästen im Mantel: über das Material erkennen
    blatt = [o for o in objs if o.data.materials[0].name.startswith('lack_c9ced4')]
    fest = {'rotor_l': [o for o in blatt if mitte(o).y > 0], 'rotor_r': [o for o in blatt if mitte(o).y < 0]}
    g = verteile(objs, lambda c: 'auge' if (c.x > 0.26 * s and abs(c.y) < 0.12 * s and abs(c.z) < 0.09 * s) else 'wurzel', fest)
    G = {'auge': (0.3 * s, 0, 0), 'rotor_l': (0, 0.56 * s, 0.07 * s), 'rotor_r': (0, -0.56 * s, 0.07 * s)}
    f = glieder('spaeher', g, G, {'auge': 'wurzel', 'rotor_l': 'wurzel', 'rotor_r': 'wurzel'})
    punkt('muendung', (0.3 * s, 0, -0.25 * s), f['wurzel'])
    E.GROB = 1
    return f['wurzel']


def krabbler():
    E.GROB = 3
    info, objs = neu(E.nieter)
    E.GROB = 1

    def regel(c):
        if abs(c.y) > 0.12 and c.z < 0.27 and abs(c.x) > 0.1:
            return 'satz_a' if (c.x > 0) == (c.y > 0) else 'satz_b'     # vorn links + hinten rechts, dann die andere Diagonale
        return 'wurzel'
    g = verteile(objs, regel, info['gruppen'])
    glut = [o for o in g['wurzel'] if o.data.materials[0].name.startswith('glut')]
    g['auge'] = glut; g['wurzel'] = [o for o in g['wurzel'] if o not in glut]
    return glieder('krabbler', g, {}, {'satz_a': 'wurzel', 'satz_b': 'wurzel', 'auge': 'wurzel'})['wurzel']


# ------------------------------------------------------------------------------------------------ Schiffe und Riese

def skyhook():
    """Landeschiff mit fester Fracht an Bord (Nieter-Kapseln, vier angedockte Drohnen); Läufer hängt das Spiel an die Haken."""
    _, objs = neu(E.schiff, 0.0, (), 'bord', False, 4, 4)
    return netz('skyhook', objs, (0, 0, 0))


def skyhook_last():
    """Ein Läufer, wie er am Haken hängt: Ursprung = Kranöse (dort sitzt der Haken)."""
    E.GROB = 2
    _, objs = neu(E.laeufer, 1.0, T(-E.OESE_LAEUFER))
    E.GROB = 1
    return netz('skyhook_last', objs, (0, 0, 0))


def skyhook_fern():
    E.GROB = 3
    _, objs = neu(E.schiff, 0.0, (1, 3), True, False, 4, 2)
    E.GROB = 1
    return netz('skyhook_fern', objs, (0, 0, 0))


def riese():
    G = {}
    _, objs = neu(E.polier, False, G)
    rest = [o for o in objs if not any(o in G[k] for k in ('kern', 'ra', 'la', 'l1', 'l2'))]
    w = netz('riese', rest, (0, 0, 0))
    ra = netz('ra', G['ra'], G['ra_sch']); la = netz('la', G['la'], G['la_sch'])
    kern = netz('kern', G['kern'], (7.45, 0, 37.0))
    a = netz('licht_a', G['l1'], (0.2, -2.6, 55.8)); b = netz('licht_b', G['l2'], tuple(mitte(G['l2'][0])))
    bpy.context.view_layer.update()
    for k in (ra, la, kern, a):
        eltern(k, w)
    eltern(b, ra)
    return w


MODELLE = [laeufer, brecher, spaeher, krabbler, skyhook, skyhook_last, skyhook_fern, riese]
ART = {'lack': 'panzer', 'glut': 'lichtauge'}      # Spiel-Arten (material.js); metall und glas bleiben


def main():
    leeren()
    E.GROB = 1
    wurzeln = []
    for f in MODELLE:
        print(f.__name__)
        wurzeln.append(f())
    for m in bpy.data.materials:
        a, _, h = m.name.partition('_')
        if a in ART:
            m.name = ART[a] + '_' + h
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_animations=False, export_materials='EXPORT', export_normals=True, export_texcoords=False)
    saeubere_glb(ZIEL, [f.__name__ for f in MODELLE])
    for o in wurzeln:
        bericht(o)
    print('geschrieben', ZIEL, os.path.getsize(ZIEL) // 1024, 'KB')


if __name__ == '__main__':
    main()
