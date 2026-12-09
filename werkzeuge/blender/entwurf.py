"""Entwürfe zum Anschauen (noch nicht im Spiel): der Nieter und eine Drohne von Brask Bau -> doku/entwuerfe/*.png

Aufruf:  <python-mit-bpy> werkzeuge/blender/entwurf.py [nieter|drohne]

Eigene Formen aus gefasten Platten, Drehkörpern und Gliedern. Stil: kräftige Umrisse, wenige klare Farbflächen,
ein leuchtendes "Gesicht", damit man die Figur auf einen Blick liest.
Einheit Meter, z oben, vorn +x.
"""
import os, sys, math

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import leeren

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))
RAD = math.radians

# Farben von Brask Bau (wie die übrigen Roboter): Baugelb, Anthrazit, Warnrot, Glut
GELB, GELB_D = 'f2c21a', 'c9950f'
DUNKEL, STAHL, HELL = '23262c', '5c6068', 'c9ced4'
ROT, GLUT, GLAS = 'c8321e', 'ff7a1f', '0b0d12'


def stoff(name, hexf, rau=0.5, metall=0.0, leucht=0.0):
    key = '%s_%s' % (name, hexf)
    m = bpy.data.materials.get(key)
    if m:
        return m
    m = bpy.data.materials.new(key); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = tuple((int(hexf[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4)) + (1,)
    b.inputs['Base Color'].default_value = c
    b.inputs['Roughness'].default_value = rau
    b.inputs['Metallic'].default_value = metall
    if leucht > 0:
        b.inputs['Emission Color'].default_value = c
        b.inputs['Emission Strength'].default_value = leucht
    return m


def _fertig(o, m, fase=0.0, glatt=False):
    o.data.materials.append(m)
    if fase > 0:
        md = o.modifiers.new('fase', 'BEVEL'); md.width = fase; md.segments = 3; md.limit_method = 'ANGLE'; md.angle_limit = RAD(30)
    if glatt:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def kasten(gr, ort, m, fase=0.012, dreh=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=ort, rotation=dreh)
    o = bpy.context.active_object; o.scale = gr
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fertig(o, m, fase)


def rolle(r, lang, ort, m, achse='z', r2=None, ecken=24, fase=0.006, dreh=None):
    d = dreh if dreh is not None else {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (-math.pi / 2, 0, 0)}[achse]
    bpy.ops.mesh.primitive_cone_add(vertices=ecken, radius1=r, radius2=r if r2 is None else r2, depth=lang, location=ort, rotation=d)
    return _fertig(bpy.context.active_object, m, fase, glatt=True)


def ball(r, ort, m, massstab=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=ort)
    o = bpy.context.active_object; o.scale = massstab
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fertig(o, m, 0, glatt=True)


def ring(R, r, ort, m, dreh=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=12, location=ort, rotation=dreh)
    return _fertig(bpy.context.active_object, m, 0, glatt=True)


def glied(a, b, dicke, m, breit=None, fase=0.008):
    """Ein gefaster Balken von a nach b."""
    a, b = Vector(a), Vector(b); d = b - a
    o = kasten((d.length + dicke * 0.6, breit or dicke, dicke), (a + b) / 2, m, fase)
    o.rotation_euler = d.to_track_quat('X', 'Z').to_euler()
    return o


def gelenk(ort, r, m, achse='y'):
    return rolle(r, r * 1.5, ort, m, achse, fase=0.004)


# ------------------------------------------------------------------------------------------------ der Nieter

def nieter():
    gelb, gelbd = stoff('lack', GELB, 0.42), stoff('lack', GELB_D, 0.5)
    dunkel, stahl = stoff('metall', DUNKEL, 0.45, 0.5), stoff('metall', STAHL, 0.35, 0.8)
    rot, glas = stoff('lack', ROT, 0.4), stoff('glas', GLAS, 0.12, 0.3)
    glut, weiss = stoff('glut', 'ff4a12', 0.4, 0, 7), stoff('glut', 'fff1c8', 0.4, 0, 14)
    schwarz = stoff('lack', '14161a', 0.6)

    # Rumpf: gedrungener Käfer – dunkle Wanne, darauf ein gelber Helm, vorn tiefer als hinten (geduckt, sprungbereit)
    kasten((0.36, 0.25, 0.09), (0.0, 0, 0.17), dunkel, 0.03)
    ball(0.2, (-0.015, 0, 0.215), gelb, (0.98, 0.78, 0.6))                                   # Helm
    kasten((0.2, 0.3, 0.03), (-0.1, 0, 0.215), gelbd, 0.012, (0, RAD(4), 0))                 # Krempe hinten
    for y in (-0.1, -0.035, 0.035, 0.1):                                                     # Warnstreifen hinten
        kasten((0.012, 0.036, 0.03), (-0.2, y, 0.213), schwarz, 0.002)
    # Gesicht: Schweißermaske – große schräge Scheibe mit glühendem Sehschlitz, Stirnblech darüber
    kasten((0.05, 0.235, 0.125), (0.165, 0, 0.2), dunkel, 0.02, (0, RAD(-16), 0))
    kasten((0.012, 0.185, 0.06), (0.194, 0, 0.207), glas, 0.006, (0, RAD(-16), 0))
    kasten((0.012, 0.15, 0.02), (0.201, 0, 0.209), glut, 0.004, (0, RAD(-16), 0))
    kasten((0.075, 0.26, 0.026), (0.165, 0, 0.275), gelb, 0.009, (0, RAD(17), 0))
    for y in (-0.1, 0.1):                                                                    # Greifzangen unter dem Gesicht
        kasten((0.085, 0.026, 0.03), (0.215, y, 0.132), stahl, 0.007, (0, RAD(22), RAD(-16 if y > 0 else 16)))
    # Gasflasche quer hinter dem Helm, rot, mit Ventil
    rolle(0.05, 0.2, (-0.15, 0, 0.275), rot, 'y')
    for y in (-0.1, 0.1):
        ball(0.049, (-0.15, y, 0.275), rot, (1, 0.5, 1))
    rolle(0.014, 0.035, (-0.15, 0.135, 0.275), stahl, 'y')
    # Schweißarm: wie ein Skorpionschwanz von hinten über den Kopf nach vorn, Düse glüht
    p0, p1, p2, p3 = (-0.05, 0, 0.32), (-0.07, 0, 0.47), (0.12, 0, 0.5), (0.24, 0, 0.4)
    gelenk(p0, 0.045, stahl)
    glied(p0, p1, 0.046, dunkel)
    gelenk(p1, 0.04, gelb)
    glied(p1, p2, 0.04, dunkel)
    gelenk(p2, 0.036, gelb)
    glied(p2, p3, 0.034, stahl)
    d = (Vector((0.31, 0, 0.305)) - Vector(p3))
    q = d.to_track_quat('Z', 'Y').to_euler()
    rolle(0.04, 0.06, Vector(p3) + d * 0.12, dunkel, dreh=q, r2=0.032)
    rolle(0.03, 0.07, Vector(p3) + d * 0.6, stahl, dreh=q, r2=0.013)
    ball(0.02, Vector(p3) + d * 0.98, weiss)
    rolle(0.012, 0.05, Vector(p3) + d * 1.3, stoff('glut', '6fd6ff', 0.4, 0, 16), dreh=q, r2=0.001, fase=0)   # kleine blaue Schweißflamme
    # vier kräftige Beine: Hüfte – Knie hoch und außen – spitze Klaue mit Magnetteller
    for sx in (1, -1):
        for sy in (1, -1):
            hu = Vector((0.12 * sx, 0.12 * sy, 0.175))
            kn = Vector((0.2 * sx, 0.245 * sy, 0.255))
            fu = Vector((0.245 * sx, 0.3 * sy, 0.03))
            gelenk(hu, 0.045, dunkel, 'x')
            glied(hu, kn, 0.055, dunkel)
            ball(0.05, kn, gelb)
            glied(kn, kn.lerp(fu, 0.55), 0.05, gelbd)
            glied(kn.lerp(fu, 0.45), fu, 0.034, stahl)
            rolle(0.046, 0.024, (fu.x, fu.y, 0.013), dunkel, 'z', r2=0.034)
            rolle(0.026, 0.006, (fu.x, fu.y, 0.002), glut, 'z')
    # Antenne mit rotem Licht
    rolle(0.005, 0.11, (-0.19, -0.11, 0.28), stahl, 'z', ecken=8, fase=0)
    ball(0.014, (-0.19, -0.11, 0.34), stoff('glut', 'ff3b2f', 0.4, 0, 12))
    return dict(name='nieter', mitte=(0.02, 0, 0.23), weite=0.8, hoehe=0.5)


# ------------------------------------------------------------------------------------------------ die Drohne

def drohne():
    gelb, gelbd = stoff('lack', GELB, 0.42), stoff('lack', GELB_D, 0.5)
    dunkel, stahl = stoff('metall', DUNKEL, 0.45, 0.5), stoff('metall', STAHL, 0.35, 0.8)
    rot, glas = stoff('lack', ROT, 0.4), stoff('glas', GLAS, 0.1, 0.3)
    auge, weiss = stoff('glut', 'ff5a1f', 0.3, 0, 14), stoff('glut', 'fff1c8', 0.4, 0, 20)
    schwarz, hell = stoff('lack', '14161a', 0.6), stoff('lack', HELL, 0.45)
    Z = 1.0
    # Rumpf: gedrungener Keil – gelbe Haube oben, dunkler Bauch, vorn ein einziges großes Auge
    ball(0.26, (0, 0, Z), gelb, (1.25, 0.82, 0.62))
    ball(0.25, (0.0, 0, Z - 0.05), dunkel, (1.2, 0.78, 0.6))
    kasten((0.3, 0.3, 0.05), (-0.1, 0, Z + 0.15), gelbd, 0.02, (0, RAD(-6), 0))             # Rückenplatte
    for y in (-0.1, -0.035, 0.035, 0.1):
        kasten((0.014, 0.034, 0.052), (-0.253, y, Z + 0.135), schwarz, 0.002, (0, RAD(-6), 0))
    # Auge: dunkler Ring, glühende Linse, weißer Kern; Stirnblech darüber gibt den Blick
    rolle(0.135, 0.09, (0.27, 0, Z - 0.005), dunkel, 'x', r2=0.115)
    rolle(0.1, 0.02, (0.318, 0, Z - 0.005), glas, 'x')
    ball(0.074, (0.312, 0, Z - 0.005), auge, (0.45, 1, 1))
    ball(0.03, (0.34, 0, Z - 0.005), weiss, (0.4, 1, 1))
    kasten((0.14, 0.33, 0.035), (0.25, 0, Z + 0.118), gelb, 0.012, (0, RAD(16), 0))
    for y in (-0.15, 0.15):                                                                  # Backen neben dem Auge
        kasten((0.12, 0.03, 0.12), (0.24, y, Z - 0.01), gelbd, 0.012, (0, 0, RAD(-12 if y > 0 else 12)))
    # zwei Mantelrotoren an kurzen Armen, leicht nach außen gekippt
    for s in (1, -1):
        mitte = Vector((0.0, 0.56 * s, Z + 0.07))
        glied((0, 0.18 * s, Z + 0.04), (0, 0.36 * s, Z + 0.07), 0.07, dunkel, breit=0.12)
        kipp = (RAD(8 * s), 0, 0)
        ring(0.205, 0.035, mitte, gelb, kipp)
        ring(0.205, 0.012, mitte + Vector((0, 0, 0.036)), schwarz, kipp)
        rolle(0.045, 0.09, mitte, dunkel, dreh=kipp)
        ball(0.03, mitte + Vector((0, 0, 0.05)), stahl)
        for k in range(3):
            w = k * 2.094 + 0.5
            kasten((0.17, 0.045, 0.008), mitte + Vector((math.cos(w) * 0.095, math.sin(w) * 0.095, 0)), hell, 0.002, (kipp[0], RAD(10), w))
        for k in range(4):                                                                   # Streben im Mantel
            w = k * 1.5708 + 0.785
            kasten((0.2, 0.012, 0.012), mitte + Vector((math.cos(w) * 0.1, math.sin(w) * 0.1, -0.03)), stahl, 0.002, (kipp[0], 0, w))
        ball(0.016, mitte + Vector((0, 0.235 * s, 0.0)), stoff('glut', 'ff3b2f' if s > 0 else '39d98a', 0.4, 0, 10))
    # Heck: kurzer Ausleger mit V-Leitwerk
    glied((-0.26, 0, Z + 0.03), (-0.5, 0, Z + 0.1), 0.06, dunkel, breit=0.07)
    for s in (1, -1):
        kasten((0.16, 0.014, 0.2), (-0.53, 0.075 * s, Z + 0.2), gelb, 0.006, (RAD(-32 * s), RAD(-18), 0))
        kasten((0.05, 0.016, 0.06), (-0.565, 0.115 * s, Z + 0.275), rot, 0.004, (RAD(-32 * s), RAD(-18), 0))
    # Bauch: Werkzeugträger – Markier-Sprüher an einem Schwenkkopf, Farbtank dahinter
    rolle(0.05, 0.06, (0.07, 0, Z - 0.17), stahl, 'z')
    kasten((0.1, 0.085, 0.07), (0.08, 0, Z - 0.235), dunkel, 0.014)
    rolle(0.022, 0.16, (0.19, 0, Z - 0.25), stahl, 'x', r2=0.016)
    rolle(0.03, 0.035, (0.275, 0, Z - 0.25), rot, 'x', r2=0.022)
    rolle(0.05, 0.17, (-0.09, 0, Z - 0.2), rot, 'x')
    for x in (-0.175, -0.005):
        ball(0.049, (x, 0, Z - 0.2), rot, (0.45, 1, 1))
    for s in (1, -1):                                                                        # Landekufen
        glied((-0.14, 0.13 * s, Z - 0.13), (-0.16, 0.2 * s, Z - 0.31), 0.018, stahl)
        glied((0.12, 0.13 * s, Z - 0.13), (0.14, 0.2 * s, Z - 0.31), 0.018, stahl)
        glied((-0.2, 0.2 * s, Z - 0.31), (0.2, 0.2 * s, Z - 0.31), 0.022, dunkel)
    # Antenne und Warnlicht
    rolle(0.005, 0.16, (-0.16, 0.07, Z + 0.25), stahl, 'z', ecken=8, fase=0)
    ball(0.012, (-0.16, 0.07, Z + 0.335), weiss)
    rolle(0.03, 0.03, (-0.02, 0, Z + 0.175), stoff('glut', 'ffb020', 0.4, 0, 8), 'z', r2=0.022)
    return dict(name='drohne', mitte=(-0.05, 0, Z + 0.0), weite=1.75, hoehe=0.8, schwebt=Z - 0.33)


# ------------------------------------------------------------------------------------------------ Bild

def buehne(info):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 56
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = 960, 680
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.11, 0.14, 0.2, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55
    # Boden + Hohlkehle in dunklem Blaugrau: das Gelb soll leuchten
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(stoff('boden', '1c222c', 0.8))
    def licht(art, ort, kraft, farbe, gr=3.0, ziel=(0, 0, 0.3)):
        bpy.ops.object.light_add(type=art, location=ort)
        l = bpy.context.active_object; l.data.energy = kraft; l.data.color = farbe
        if art == 'AREA':
            l.data.size = gr
        l.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
        return l
    m = Vector(info['mitte']); k = info['weite']
    licht('AREA', m + Vector((1.6, -1.8, 2.2)) * k, 150 * k * k, (1.0, 0.94, 0.84), 2.2 * k, m)      # Hauptlicht warm
    licht('AREA', m + Vector((-1.2, 2.2, 1.0)) * k, 110 * k * k, (0.45, 0.7, 1.0), 2.0 * k, m)       # Kante kühl
    licht('AREA', m + Vector((2.0, 1.6, 0.5)) * k, 30 * k * k, (1.0, 0.8, 0.6), 2.5 * k, m)          # Aufheller


def kamera(info, richtung, name, brenn=62):
    sc = bpy.context.scene
    m = Vector(info['mitte'])
    cam = bpy.data.cameras.new(name); cam.lens = brenn
    o = bpy.data.objects.new(name, cam); sc.collection.objects.link(o)
    o.location = m + Vector(richtung).normalized() * info['weite'] * 2.75
    o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o
    sc.render.filepath = os.path.join(ZIEL, '_%s_%s.png' % (info['name'], name))
    bpy.ops.render.render(write_still=True)


def baue(was):
    leeren()
    info = {'nieter': nieter, 'drohne': drohne}[was]()
    for o in list(bpy.context.scene.objects):                      # Fasen fest einrechnen
        if o.type == 'MESH' and o.modifiers:
            bpy.context.view_layer.objects.active = o
            for md in list(o.modifiers):
                bpy.ops.object.modifier_apply(modifier=md.name)
    buehne(info)
    kamera(info, (1.0, -0.72, 0.42), 'vorn')
    kamera(info, (0.02, -1.0, 0.06), 'seite', 75)
    kamera(info, (-0.75, 0.85, 0.55), 'hinten', 75)


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for was in (sys.argv[1:] or ['nieter', 'drohne']):
        baue(was)
