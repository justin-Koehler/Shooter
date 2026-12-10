"""Entwürfe zum Anschauen (noch nicht im Spiel): der Nieter und eine Drohne von Brask Bau -> doku/entwuerfe/*.png

Aufruf:  <python-mit-bpy> werkzeuge/blender/entwurf.py [nieter|drohne|laeufer|brecher|schiff|riese|polier] [+vorn]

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
PI = math.pi
GROB = 0          # 0 = Entwurfsbild, 1 = Spielmodell, 2 = klein, 3 = fern (legion.py setzt das)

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
    if fase > 0 and GROB < 2 and (GROB == 0 or fase >= 0.02):
        md = o.modifiers.new('fase', 'BEVEL'); md.width = fase; md.segments = (2 if fase >= 0.1 else 1) if GROB else 3; md.limit_method = 'ANGLE'; md.angle_limit = RAD(30)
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
    ecken = (max(8, ecken // 2), max(5, ecken // 4), max(4, ecken // 6))[GROB - 1] if GROB else ecken
    d = dreh if dreh is not None else {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (-math.pi / 2, 0, 0)}[achse]
    bpy.ops.mesh.primitive_cone_add(vertices=ecken, radius1=r, radius2=r if r2 is None else r2, depth=lang, location=ort, rotation=d)
    return _fertig(bpy.context.active_object, m, fase, glatt=True)


def ball(r, ort, m, massstab=(1, 1, 1)):
    klein = GROB and r < 0.03                                         # Nieten und Lichtpunkte: im Spiel grob
    bpy.ops.mesh.primitive_uv_sphere_add(segments=6 if klein else (32, min(28, max(12, int(r * 40))), 7, 5)[GROB], ring_count=4 if klein else (16, min(14, max(7, int(r * 20))), 4, 3)[GROB], radius=r, location=ort)
    o = bpy.context.active_object; o.scale = massstab
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fertig(o, m, 0, glatt=True)


def ring(R, r, ort, m, dreh=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=(40, min(40, max(16, int(R * 32))), 10, 8)[GROB], minor_segments=(12, 6 if r < 0.1 else 8, 4, 3)[GROB], location=ort, rotation=dreh)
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

def nieter(M=None):
    with sammle() as alle:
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
    if M is not None:
        bewege(alle, M)
    return dict(name='nieter', mitte=(0.02, 0, 0.23), weite=0.8, hoehe=0.5)


def kapsel(M=None):
    """Nieter im Ruhezustand: Beine eingeklappt, nur der Helm als glatte Platte, Sehschlitz aus, ein winziges Standby-Licht.
    Ursprung: Bauch (z = 0) – dort hält ihn der Magnet. Helm nach +z."""
    S = stoffe()
    with sammle() as alle:
        rolle(0.06, 0.05, (0, 0, -0.02), S['stahl'], 'z')                                       # Magnetkupplung
        kasten((0.36, 0.27, 0.07), (0, 0, 0.04), S['dunkel'], 0.025)                              # Bauch
        for sx in (1, -1):                                                                        # eingeklappte Beine: nur die Knie
            for sy in (1, -1):
                kasten((0.11, 0.06, 0.05), (0.12 * sx, 0.13 * sy, 0.05), S['dunkel'], 0.015)
                ball(0.032, (0.16 * sx, 0.15 * sy, 0.065), S['gelbd'])
        kuppel(0.205, (-0.01, 0, 0.07), S['gelb'], (1.0, 0.8, 0.62))                              # Helm = die Platte, die man sieht
        kasten((0.07, 0.3, 0.022), (-0.19, 0, 0.085), S['gelbd'], 0.008)                          # Krempe
        for y in (-0.07, 0.07):
            kasten((0.22, 0.03, 0.012), (-0.03, y, 0.196), S['schwarz'], 0.003)                    # zwei Warnstreifen über den Helm
        kasten((0.045, 0.22, 0.075), (0.175, 0, 0.085), S['dunkel'], 0.015, (0, RAD(-16), 0))    # Gesicht, eingezogen
        kasten((0.01, 0.16, 0.018), (0.197, 0, 0.09), S['glas'], 0.003, (0, RAD(-16), 0))       # Schlitz dunkel
        ball(0.011, (-0.12, 0.1, 0.17), S['rotlicht'])                                           # Standby
    if M is not None:
        bewege(alle, M)
    return dict(name='kapsel', mitte=(0, 0, 0.1), weite=0.6, hoehe=0.3)


# ------------------------------------------------------------------------------------------------ die Drohne

def drohne(M=None, neig=8):
    with sammle() as alle:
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
            kipp = (RAD(neig * s), 0, 0)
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
    if M is not None:
        bewege(alle, M)
    return dict(name='drohne', mitte=(-0.05, 0, Z + 0.0), weite=1.75, hoehe=0.8, schwebt=Z - 0.33)


# ------------------------------------------------------------------------------------------------ Helfer für Gruppen

class sammle:
    """Merkt sich alle Teile, die im Block entstehen (zum Drehen und Verschieben als Gruppe)."""
    def __enter__(self):
        self.vor = set(o.name for o in bpy.data.objects); self.teile = []
        return self.teile
    def __exit__(self, *a):
        self.teile.extend(o for o in bpy.data.objects if o.name not in self.vor)


def bewege(teile, M):
    for o in teile:
        o.matrix_basis = M @ o.matrix_basis


def drehe_um(teile, punkt, achse, grad):
    p = Vector(punkt)
    bewege(teile, Matrix.Translation(p) @ Matrix.Rotation(RAD(grad), 4, achse) @ Matrix.Translation(-p))


def stange(a, b, r, m, r2=None, ecken=20):
    a, b = Vector(a), Vector(b); d = b - a
    return rolle(r, d.length, (a + b) / 2, m, dreh=d.to_track_quat('Z', 'Y').to_euler(), r2=r2, ecken=ecken, fase=0)


def kuppel(r, ort, m, massstab=(1, 1, 1)):
    """Halbkugel, offen nach unten geschlossen."""
    o = ball(r, (0, 0, 0), m, massstab)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)
    bmesh.ops.holes_fill(bm, edges=bm.edges[:])
    bm.to_mesh(o.data); bm.free()
    o.location = ort
    return o


def fasse(teile):
    """Eine Gruppe zu einem einzigen Objekt verschmelzen (Fasen eingerechnet) – als Vorlage für viele Kopien."""
    dg = bpy.context.evaluated_depsgraph_get()
    for o in teile:
        if o.modifiers:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    bpy.ops.object.select_all(action='DESELECT')
    for o in teile:
        o.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return bpy.context.view_layer.objects.active


def kopie(o, M):
    c = o.copy(); bpy.context.scene.collection.objects.link(c); c.matrix_basis = M
    return c


def stoffe():
    return dict(
        gelb=stoff('lack', GELB, 0.42), gelbd=stoff('lack', GELB_D, 0.5), dunkel=stoff('metall', DUNKEL, 0.45, 0.5),
        stahl=stoff('metall', STAHL, 0.35, 0.8), hell=stoff('lack', HELL, 0.45), rot=stoff('lack', ROT, 0.4),
        glas=stoff('glas', GLAS, 0.1, 0.3), schwarz=stoff('lack', '14161a', 0.6),
        glut=stoff('glut', 'ff5a1f', 0.4, 0, 12), weiss=stoff('glut', 'fff1c8', 0.4, 0, 16),
        rotlicht=stoff('glut', 'ff3b2f', 0.4, 0, 10), gruen=stoff('glut', '39d98a', 0.4, 0, 10), bern=stoff('glut', 'ffb020', 0.4, 0, 9))


# ------------------------------------------------------------------------------------------------ der Läufer (Walker)

OESE_LAEUFER = Vector((-0.17, 0, 1.83))      # Kranöse: daran hängt er unter dem Schiff


def laeufer(p=0.0, M=None, w_waffe=None, w_halt=None):
    """Räumtrupp. p = 0 steht, 1 = Beine angezogen und Arme unten (hängt am Schiff)."""
    S = stoffe(); gelb, gelbd, dunkel, stahl, rot = S['gelb'], S['gelbd'], S['dunkel'], S['stahl'], S['rot']
    L = lambda a, b: Vector(a).lerp(Vector(b), p)
    with sammle() as alle:
        # Beine: dünner Schenkel, dicker gelber Stiefelschaft, Stahlkappe
        for s in (1, -1):
            hu = Vector((-0.02, 0.15 * s, 0.96)); kn = L((0.07, 0.17 * s, 0.54), (0.34, 0.17 * s, 0.9)); fu = L((0.0, 0.17 * s, 0.13), (0.16, 0.17 * s, 0.5))
            rolle(0.075, 0.09, (-0.02, 0.18 * s, 0.97), stahl, 'y')
            glied(hu, kn, 0.14, dunkel, breit=0.13)
            ball(0.095, kn, gelb)
            glied(kn, fu, 0.15, gelbd, breit=0.15)
            kasten((0.3, 0.17, 0.11), fu + Vector((0.05, 0, -0.07)), dunkel, 0.03)
            kasten((0.11, 0.18, 0.1), fu + Vector((0.17, 0, -0.075)), gelb, 0.03)
            if GROB < 2:
                # Overwatch-Schicht: Panzerplatten über der Mechanik, Hydraulik sichtbar, kleine Lichter
                mo = hu.lerp(kn, 0.5)
                kasten((0.05, 0.13, 0.26), mo + Vector((0.075, 0, 0.02)), gelbd, 0.02, (0, RAD(-12 + 30 * p), 0))
                for k in (-1, 1):
                    ball(0.011, mo + Vector((0.1, 0.045 * k, 0.11)), stahl)
                kasten((0.07, 0.15, 0.13), kn + Vector((0.085, 0, 0.0)), gelb, 0.03, (0, RAD(-8), 0))
                rolle(0.022, 0.012, kn + Vector((0.123, 0, 0.0)), S['glut'], 'x')
                stange(kn + Vector((-0.07, 0, -0.02)), fu + Vector((-0.08, 0, 0.12)), 0.022, stahl)
                stange(kn + Vector((-0.07, 0, -0.02)), kn.lerp(fu, 0.45) + Vector((-0.075, 0, 0)), 0.034, dunkel)
                for k in range(3):
                    kasten((0.012, 0.155, 0.03), kn.lerp(fu, 0.3 + k * 0.17) + Vector((0.08, 0, 0)), S['schwarz'], 0.004)
                kasten((0.08, 0.2, 0.06), fu + Vector((0.25, 0, -0.1)), stahl, 0.02)
        kasten((0.24, 0.38, 0.17), (-0.02, 0, 1.0), dunkel, 0.045)
        rolle(0.1, 0.12, (-0.01, 0, 1.11), stahl, 'z')
        ball(0.2, (0, 0, 1.2), dunkel, (0.9, 1.1, 0.7))
        # Brust: gelbe Tonne mit Warnweste (dunkle Platte, roter Winkel), Rucksack mit Gasflasche und Warnstreifen
        ball(0.3, (0.0, 0, 1.42), gelb, (0.85, 1.08, 0.82))
        kasten((0.07, 0.36, 0.22), (0.225, 0, 1.44), dunkel, 0.02, (0, RAD(-10), 0))
        for s in (1, -1):
            kasten((0.012, 0.17, 0.04), (0.265, 0.07 * s, 1.44), rot, 0.004, (RAD(35 * s), RAD(-10), 0))
        rolle(0.022, 0.012, (0.262, 0.12, 1.52), S['glut'], 'x')
        kasten((0.17, 0.36, 0.4), (-0.27, 0, 1.42), dunkel, 0.04)
        kasten((0.02, 0.3, 0.1), (-0.36, 0, 1.29), gelbd, 0.006)
        for y in (-0.1, -0.035, 0.035, 0.1):
            kasten((0.012, 0.036, 0.1), (-0.372, y, 1.29), S['schwarz'], 0.002)
        rolle(0.055, 0.22, (-0.385, 0, 1.49), rot, 'z')
        for z in (1.38, 1.6):
            ball(0.054, (-0.385, 0, z), rot, (1, 1, 0.5))
        with sammle() as rumpf:
            if GROB < 2:
                for s in (1, -1):                                       # Brustplatten über der Tonne
                    kasten((0.07, 0.17, 0.2), (0.2, 0.165 * s, 1.52), gelbd, 0.025, (RAD(-12 * s), RAD(-14), 0))
                    kasten((0.02, 0.15, 0.025), (0.235, 0.165 * s, 1.6), S['schwarz'], 0.005, (RAD(-12 * s), RAD(-14), 0))
                    for k in range(3):                                  # Lüftungsschlitze an den Flanken
                        kasten((0.13, 0.02, 0.022), (-0.03, 0.312 * s, 1.36 + k * 0.05), S['schwarz'], 0.004)
                    rolle(0.014, 0.01, (0.1, 0.29 * s, 1.47), S['glut'], 'y')
                    stange((0.12, 0.11 * s, 1.07), (0.17, 0.12 * s, 1.27), 0.016, stahl)   # Bauchkolben
                    stange((0.12, 0.11 * s, 1.07), (0.14, 0.115 * s, 1.16), 0.026, dunkel)
                for k in range(4):                                      # Wirbelsäule: Stahlringe im Bauch, hinten sichtbar
                    rolle(0.07, 0.022, (-0.13, 0, 1.08 + k * 0.045), stahl, 'x')
                rolle(0.135, 0.045, (0.02, 0, 1.595), stahl, 'z')         # Kragen
                rolle(0.11, 0.03, (0.02, 0, 1.578), dunkel, 'z')
                for k in range(5):                                      # Kühlrippen am Rucksack
                    kasten((0.03, 0.3, 0.018), (-0.36, 0, 1.5 + k * 0.04), stahl, 0.004)
                stange((-0.3, 0.17, 1.6), (-0.12, 0.3, 1.62), 0.014, S['schwarz'])     # Kabel zur Schulter
                stange((-0.3, -0.17, 1.6), (-0.12, -0.3, 1.62), 0.014, S['schwarz'])
        # Kranöse hinter dem Kopf
        rolle(0.03, 0.14, (-0.17, 0, 1.69), stahl, 'z')
        ring(0.07, 0.022, OESE_LAEUFER, gelb, (RAD(90), 0, 0))
        # Kopf: Bauhelm mit Krempe und Stirnlampe, darunter im Schatten ein glühender Sehschlitz
        rolle(0.06, 0.08, (0.03, 0, 1.63), stahl, 'z')
        kasten((0.18, 0.22, 0.13), (0.07, 0, 1.705), dunkel, 0.03)
        kasten((0.012, 0.17, 0.04), (0.163, 0, 1.705), S['glut'], 0.004)
        kasten((0.38, 0.37, 0.022), (0.09, 0, 1.768), gelb, 0.01)
        kuppel(0.165, (0.05, 0, 1.775), gelb, (1.15, 1.02, 0.76))
        kasten((0.3, 0.045, 0.03), (0.05, 0, 1.895), gelbd, 0.01)
        rolle(0.04, 0.04, (0.215, 0, 1.82), dunkel, 'x')
        rolle(0.028, 0.012, (0.24, 0, 1.82), S['weiss'], 'x')
        if GROB < 2:
            for s in (1, -1):
                rolle(0.05, 0.05, (0.06, 0.125 * s, 1.7), dunkel, 'y')
                rolle(0.032, 0.012, (0.06, 0.152 * s, 1.7), S['glut'], 'y')
            kasten((0.05, 0.16, 0.05), (0.15, 0, 1.645), gelbd, 0.015)
            for k in (-1, 0, 1):
                kasten((0.012, 0.05, 0.012), (0.177, k * 0.05, 1.645), S['schwarz'], 0.003)
            for k in range(6):                                          # Nieten an der Krempe
                a = RAD(-60 + k * 24)
                ball(0.012, (0.09 + math.cos(a) * 0.2, math.sin(a) * 0.17, 1.782), stahl)
        rolle(0.006, 0.22, (-0.3, 0.14, 1.72), stahl, 'z', ecken=8, fase=0)
        ball(0.016, (-0.3, 0.14, 1.84), S['rotlicht'])
        for s in (1, -1):
            ball(0.105, (0.0, 0.38 * s, 1.53), dunkel)
            kuppel(0.18, (0.0, 0.4 * s, 1.6), gelb, (1.1, 0.95, 0.75))
            rolle(0.17, 0.035, (0.0, 0.4 * s, 1.6), dunkel, 'z')
            if GROB < 2:
                for k in range(4):                                       # Warnstreifen außen
                    kasten((0.05, 0.012, 0.05), (-0.09 + k * 0.06, 0.555 * s, 1.58), S['schwarz'] if k % 2 else gelb, 0.004, (RAD(-30), 0, 0) if s > 0 else (RAD(30), 0, 0))
                for k in range(5):
                    a = RAD(k * 72)
                    ball(0.012, (math.cos(a) * 0.15, 0.4 * s + math.sin(a) * 0.13, 1.61), stahl)
                stange((-0.02, 0.4 * s, 1.45), (0.03, 0.42 * s, 1.27), 0.02, stahl)   # Oberarmkolben
                kasten((0.1, 0.08, 0.16), (0.04, 0.45 * s, 1.36), gelbd, 0.025)
        # rechter Arm: Bolzensetzer (die Waffe) mit roter Trommel
        sch, elb = (0, -0.4, 1.5), (0.04, -0.43, 1.2)
        glied(sch, elb, 0.09, dunkel)
        ball(0.078, elb, gelb)
        with sammle() as waffe:
            kasten((0.44, 0.15, 0.18), (0.3, -0.43, 1.2), gelbd, 0.03)
            kasten((0.3, 0.05, 0.04), (0.3, -0.43, 1.31), dunkel, 0.01)
            rolle(0.04, 0.16, (0.58, -0.43, 1.21), stahl, 'x')
            rolle(0.052, 0.05, (0.66, -0.43, 1.21), dunkel, 'x')
            rolle(0.03, 0.01, (0.69, -0.43, 1.21), S['glut'], 'x')
            rolle(0.085, 0.08, (0.27, -0.43, 1.07), rot, 'y')
        drehe_um(waffe, elb, 'Y', 82 * p if w_waffe is None else w_waffe)
        # linker Arm: erhobene Hand mit rotem Halt-Licht ("Please step back.")
        sch, elb, hand = (0, 0.4, 1.5), Vector((0.06, 0.45, 1.2)), Vector((0.36, 0.43, 1.42))
        glied(sch, elb, 0.09, dunkel)
        ball(0.078, elb, gelb)
        with sammle() as halt:
            stange(elb, hand, 0.065, gelbd, 0.08)
            stange(elb.lerp(hand, 0.72), hand, 0.092, dunkel)
            kasten((0.07, 0.2, 0.17), (0.41, 0.43, 1.47), dunkel, 0.025, (0, RAD(-14), 0))
            rolle(0.058, 0.014, (0.447, 0.43, 1.475), S['rotlicht'], 'x')
            for dy in (-0.07, 0, 0.07):
                kasten((0.055, 0.058, 0.13), (0.445, 0.43 + dy, 1.61), gelbd, 0.02, (0, RAD(-14), 0))
            kasten((0.055, 0.1, 0.055), (0.415, 0.3, 1.47), gelbd, 0.02, (RAD(-25), RAD(-14), 0))
        drehe_um(halt, elb, 'Y', 105 * p if w_halt is None else w_halt)
    if M is not None:
        bewege(alle, M)
    return dict(name='laeufer', mitte=(0.05, 0, 0.97), weite=2.05, teile=alle, waffe=waffe, halt=halt, rumpf=rumpf, blatt=dict(
        titel='THE WALKER  ·  crew robot concept', unter='Brask Construction clearance crew · 1.9 m tall · always works in pairs',
        zeilen=['Job: clears the street. Raised hand with a red stop light – “Please step back.”',
                'Hard hat with a brim: the glowing visor sits in its shadow. One arm is a rivet gun',
                'Lifting eye behind the head: that is where the landing ship holds it'],
        farben=[(GELB, 'Brask yellow'), (DUNKEL, 'anthracite'), (ROT, 'gas red'), ('ff5a1f', 'ember')]))


# ------------------------------------------------------------------------------------------------ der Brecher (Breaker)

def brecher(M=None):
    S = stoffe(); gelb, gelbd, dunkel, stahl, rot, hell = S['gelb'], S['gelbd'], S['dunkel'], S['stahl'], S['rot'], S['hell']
    with sammle() as alle:
        # Füße als kurze Raupen, breite Beine
        for s in (1, -1):
            kasten((0.72, 0.34, 0.26), (0.06, 0.48 * s, 0.13), dunkel, 0.1)
            for x in (-0.2, 0.06, 0.32):
                rolle(0.085, 0.37, (x, 0.48 * s, 0.13), stahl, 'y')
            kasten((0.56, 0.38, 0.05), (0.04, 0.48 * s, 0.285), gelb, 0.02)
            glied((0.0, 0.46 * s, 0.3), (-0.04, 0.34 * s, 0.92), 0.24, gelbd, breit=0.26)
            kasten((0.1, 0.28, 0.26), (0.13, 0.41 * s, 0.62), gelb, 0.04, (0, RAD(-8), 0))
            for k in range(6):                                      # Kettenglieder
                kasten((0.1, 0.36, 0.035), (-0.24 + k * 0.1, 0.48 * s, 0.012), S['schwarz'], 0.008)
            stange((-0.2, 0.44 * s, 0.32), (-0.17, 0.37 * s, 0.86), 0.028, stahl)       # Beinkolben
            stange((-0.2, 0.44 * s, 0.32), (-0.185, 0.405 * s, 0.6), 0.045, dunkel)
            rolle(0.03, 0.012, (0.185, 0.41 * s, 0.66), S['glut'], 'x')
            for k in (-1, 1):
                ball(0.016, (0.18, 0.41 * s + k * 0.09, 0.72), stahl)
        kasten((0.52, 0.9, 0.3), (-0.04, 0, 0.98), dunkel, 0.09)
        rolle(0.33, 0.1, (-0.02, 0, 1.17), stahl, 'z')
        # Rumpf: dunkler Bauch mit Ofenloch (Schwachstelle), darüber gelber Buckel, nach vorn geneigt
        ball(0.52, (0.0, 0, 1.5), dunkel, (0.95, 1.15, 0.75))
        rolle(0.15, 0.06, (0.47, 0, 1.4), dunkel, 'x')
        rolle(0.115, 0.03, (0.495, 0, 1.4), S['glut'], 'x')
        for z in (1.35, 1.4, 1.45):
            kasten((0.02, 0.24, 0.016), (0.512, 0, z), dunkel, 0.003)
        for k in range(8):                                          # Nietenkranz um die Ofenklappe
            a = k * PI / 4
            ball(0.018, (0.5, math.cos(a) * 0.19, 1.4 + math.sin(a) * 0.19), stahl)
        with sammle() as buckel:
            for s in (1, -1):                                       # Seitenplatten am Buckel, Lüftung
                kasten((0.5, 0.06, 0.34), (-0.02, 0.6 * s, 1.84), gelbd, 0.04, (RAD(18 * s), 0, 0))
                for k in range(3):
                    kasten((0.3, 0.02, 0.03), (-0.02, 0.635 * s, 1.76 + k * 0.07), S['schwarz'], 0.005, (RAD(18 * s), 0, 0))
            kasten((0.9, 0.16, 0.03), (0.0, 0, 2.3), S['schwarz'], 0.01, (0, RAD(8), 0))   # Mittelfuge auf dem Buckel
            for s in (1, -1):                                       # Auspuffe hinten mit Glut
                rolle(0.06, 0.55, (-0.68, 0.22 * s, 2.15), stahl, 'z')
                rolle(0.075, 0.06, (-0.68, 0.22 * s, 2.45), dunkel, 'z')
                rolle(0.05, 0.012, (-0.68, 0.22 * s, 2.485), S['glut'], 'z')
        ball(0.62, (0.06, 0, 1.82), gelb, (0.98, 1.2, 0.8))
        kasten((0.16, 0.7, 0.3), (0.63, 0, 1.7), dunkel, 0.04, (0, RAD(-14), 0))
        for s in (1, -1):
            rolle(0.09, 0.03, (0.705, 0.24 * s, 1.73), dunkel, 'x')
            rolle(0.068, 0.02, (0.72, 0.24 * s, 1.73), S['weiss'], 'x')
        for y in (-0.08, 0, 0.08):
            kasten((0.012, 0.045, 0.2), (0.712, y, 1.71), rot, 0.004, (RAD(25), RAD(-14), 0))
        # Gegengewicht hinten mit Warnstreifen, Rücklichtern, Auspuff; zwei Kranösen auf dem Buckel
        kasten((0.4, 1.0, 0.6), (-0.52, 0, 1.75), gelbd, 0.12)
        for k in range(5):
            kasten((0.02, 0.07, 0.3), (-0.725, -0.28 + k * 0.14, 1.66), S['schwarz'], 0.004, (RAD(24), 0, 0))
        for s in (1, -1):
            rolle(0.05, 0.02, (-0.725, 0.4 * s, 1.94), S['rotlicht'], 'x')
            rolle(0.035, 0.12, (-0.1, 0.25 * s, 2.3), stahl, 'z')
            ring(0.1, 0.03, (-0.1, 0.25 * s, 2.4), gelb, (RAD(90), 0, 0))
        rolle(0.06, 0.5, (-0.45, 0.32, 2.28), stahl, 'z')
        kasten((0.14, 0.14, 0.02), (-0.47, 0.32, 2.55), dunkel, 0.005, (0, RAD(-25), 0))
        # Kopf: Fahrerkabine mit Schutzgitter, tief zwischen den Schultern, Dachblech und Rundumleuchte
        kasten((0.4, 0.46, 0.34), (0.52, 0, 2.06), dunkel, 0.07)
        kasten((0.012, 0.3, 0.07), (0.722, 0, 2.07), S['glut'], 0.006)
        for y in (-0.17, 0.17):
            glied((0.755, y, 1.9), (0.755, y, 2.22), 0.03, stahl)
        glied((0.755, -0.22, 2.07), (0.755, 0.22, 2.07), 0.022, stahl)
        kasten((0.5, 0.56, 0.06), (0.54, 0, 2.26), gelb, 0.02, (0, RAD(10), 0))
        rolle(0.055, 0.07, (0.4, 0, 2.34), S['bern'], 'z')
        rolle(0.06, 0.015, (0.4, 0, 2.385), dunkel, 'z')
        for s in (1, -1):                                           # Schulter: dunkles Gelenk unter einer Panzerkappe
            ball(0.22, (0.05, 0.74 * s, 1.98), dunkel)
            kuppel(0.36, (0.05, 0.76 * s, 2.05), gelb, (1.05, 0.9, 0.7))
            rolle(0.355, 0.06, (0.05, 0.76 * s, 2.05), dunkel, 'z')
            for k in range(6):
                kasten((0.09, 0.015, 0.08), (-0.2 + k * 0.09, 1.07 * s, 2.0), S['schwarz'] if k % 2 else gelbd, 0.005)
            for k in range(6):
                a = k * PI / 3
                ball(0.02, (0.05 + math.cos(a) * 0.31, 0.76 * s + math.sin(a) * 0.27, 2.07), stahl)
        rolle(0.07, 0.09, (0.05, 0.76, 2.33), S['bern'], 'z')       # Warnleuchte auf der linken Schulter
        rolle(0.075, 0.02, (0.05, 0.76, 2.28), dunkel, 'z')
        # rechter Arm: Hydraulikhammer
        sch, elb, wr = Vector((0.05, -0.74, 1.98)), Vector((0.3, -0.84, 1.42)), Vector((0.95, -0.84, 1.12))
        d = wr - elb; hoch = Vector((0, 0, 1))
        glied(sch, elb, 0.2, dunkel, breit=0.22)
        stange(sch + Vector((-0.12, 0, -0.08)), elb + Vector((-0.12, 0, 0.1)), 0.03, stahl)
        ball(0.17, elb, gelb)
        glied(elb + d * 0.2, elb + d * 0.85, 0.34, gelbd, breit=0.3, fase=0.04)
        for t in (0.42, 0.56):
            glied(elb + d * t + hoch * 0.01, elb + d * (t + 0.02) + hoch * 0.01, 0.36, S['schwarz'], breit=0.31, fase=0.004)
        stange(elb + d * 0.1 + hoch * 0.24, elb + d * 0.8 + hoch * 0.24, 0.045, hell)
        stange(elb + d * 0.1 + hoch * 0.24, elb + d * 0.45 + hoch * 0.24, 0.065, rot)
        stange(elb + d * 0.95, elb + d * 1.2, 0.12, stahl, 0.09)
        stange(elb + d * 1.2, elb + d * 1.8, 0.065, hell, 0.018)
        # linker Arm: Abbruchgreifer mit drei Fingern
        sch, elb, wr = Vector((0.05, 0.74, 1.98)), Vector((0.3, 0.84, 1.42)), Vector((0.8, 0.84, 1.2))
        ax = (wr - elb).normalized(); q = ax.to_track_quat('Z', 'Y')
        glied(sch, elb, 0.2, dunkel, breit=0.22)
        stange(sch + Vector((-0.12, 0, -0.08)), elb + Vector((-0.12, 0, 0.1)), 0.03, stahl)
        ball(0.17, elb, gelb)
        glied(elb, wr, 0.26, gelbd, breit=0.26, fase=0.04)
        for t in (0.3, 0.6):
            ball(0.02, elb.lerp(wr, t) + Vector((0, 0, 0.14)), stahl)
        ball(0.14, wr, stahl)
        for k in range(3):
            w = k * 2.094 + 1.571; rad = q @ Vector((math.cos(w), math.sin(w), 0))
            a, b, c = wr + ax * 0.1 + rad * 0.13, wr + ax * 0.38 + rad * 0.3, wr + ax * 0.64 + rad * 0.08
            glied(a, b, 0.1, dunkel)
            ball(0.06, b, gelb)
            glied(b, c, 0.075, stahl)
    if M is not None:
        bewege(alle, M)
    return dict(name='brecher', mitte=(0.15, 0, 1.25), weite=2.9, teile=alle, rumpf=buckel, blatt=dict(
        titel='THE BREAKER  ·  demolition robot concept', unter='Brask Construction demolition unit · 2.5 m tall · never attacks you, takes your cover',
        zeilen=['Job: tears down what you hide behind. Right arm hydraulic hammer, left arm grapple',
                'Caged cab sunk between the shoulders. The furnace port in the belly is the weak spot',
                'Short crawler feet, counterweight on the back, two lifting eyes for the ship'],
        farben=[(GELB, 'Brask yellow'), (DUNKEL, 'anthracite'), (ROT, 'gas red'), ('ff5a1f', 'ember')]))


# ------------------------------------------------------------------------------------------------ das Landeschiff (Skyhook)

HAKEN_X = (2.3, 1.1, -0.1, -1.3, -2.5)       # fünf Haken unter dem Träger
HAKEN_Z = -0.98
KAPSEL_X = (1.7, 0.5, -0.7, -1.9)            # Kapselplätze zwischen den Haken (je zwei)


def schiff(H=7.6, offen=(0, 1), fracht=True, szene=True, nieter_n=4, docks=4):
    """Fliegender Portalkran: Träger mit Kopf, vier Mantelrotoren, darunter fünf Haken – die Roboter hängen an ihren Kranösen."""
    S = stoffe(); gelb, gelbd, dunkel, stahl, rot, hell = S['gelb'], S['gelbd'], S['dunkel'], S['stahl'], S['rot'], S['hell']
    # H: Schwebehöhe des Trägers im Bild, offen: diese Haken haben schon losgelassen
    with sammle() as alle:
        # Träger: gelber Kastenholm, dunkler Motorbuckel, rotes Band hinter dem Kopf, Warnstreifen am Heck
        kasten((7.2, 1.5, 0.8), (0, 0, 0), gelb, 0.22)
        kasten((0.3, 1.53, 0.83), (2.45, 0, 0), rot, 0.22)
        kasten((3.6, 1.15, 0.55), (-0.9, 0, 0.6), dunkel, 0.16)
        kasten((0.1, 0.9, 0.3), (0.93, 0, 0.62), S['schwarz'], 0.02)
        for s in (1, -1):
            stange((-2.2, 0.3 * s, 0.8), (-2.45, 0.3 * s, 1.25), 0.13, stahl)
            for k in range(5):
                kasten((0.16, 0.02, 0.95), (-3.35 + k * 0.32, 0.755 * s, 0), S['schwarz'], 0.004, (0, RAD(32), 0))
        rolle(0.1, 0.12, (-0.2, 0, 0.93), S['bern'], 'z')
        rolle(0.11, 0.02, (-0.2, 0, 1.0), dunkel, 'z')
        kasten((0.05, 1.1, 0.16), (-3.62, 0, 0.05), S['rotlicht'], 0.01)
        # Kopf vorn: gelbe Haube, dunkles Kinn, Visier-Band rundum mit Glutlinie, Helmgrat, zwei Scheinwerfer nach unten
        ball(0.95, (3.75, 0, -0.15), gelb, (1.25, 1.05, 0.8))
        ball(0.9, (3.7, 0, -0.34), dunkel, (1.2, 1.0, 0.75))
        ball(0.97, (3.78, 0, -0.13), S['glas'], (1.3, 1.08, 0.3))
        ring(1.0, 0.05, (3.79, 0, -0.13), S['glut']).scale = (1.265, 1.05, 1.0)
        kasten((1.9, 0.26, 0.12), (3.7, 0, 0.6), gelbd, 0.05)
        for s in (1, -1):
            rolle(0.17, 0.2, (4.15, 0.5 * s, -0.9), dunkel, 'z')
            rolle(0.125, 0.03, (4.15, 0.5 * s, -1.0), S['weiss'], 'z')
            rolle(0.1, 0.05, (-3.2, 0.5 * s, -0.42), S['weiss'], 'z')
        # vier Mantelrotoren an kurzen Armen, leicht nach außen gekippt, Glutring unten (Schub)
        for sx in (1, -1):
            for s in (1, -1):
                x = 2.5 * sx - 0.1; mitte = Vector((x, 2.78 * s, 0.38)); kipp = (RAD(6 * s), 0, 0)
                glied((x, 0.7 * s, 0.12), (x, 1.75 * s, 0.36), 0.3, dunkel, breit=0.6, fase=0.05)
                ring(1.05, 0.2, mitte, gelb, kipp)
                ring(1.05, 0.07, mitte + Vector((0, 0, 0.2)), S['schwarz'], kipp)
                ring(0.96, 0.035, mitte + Vector((0, 0, -0.2)), S['glut'], kipp)
                rolle(0.22, 0.42, mitte, dunkel, dreh=kipp)
                ball(0.17, mitte + Vector((0, 0, 0.24)), stahl)
                for k in range(4):
                    w = k * 1.5708 + 0.4
                    kasten((0.86, 0.2, 0.03), mitte + Vector((math.cos(w) * 0.5, math.sin(w) * 0.5, 0.02)), hell, 0.008, (kipp[0], RAD(11), w))
                for k in range(3):
                    w = k * 2.094 + (0.5 if s > 0 else 3.64)
                    kasten((1.04, 0.07, 0.07), mitte + Vector((math.cos(w) * 0.52, math.sin(w) * 0.52, -0.14)), stahl, 0.01, (kipp[0], 0, w))
                ball(0.085, mitte + Vector((0, 1.27 * s, 0)), S['rotlicht'] if s > 0 else S['gruen'])
        # Heck: V-Leitwerk mit roten Spitzen
        for s in (1, -1):
            kasten((1.2, 0.1, 1.3), (-3.25, 0.6 * s, 0.95), gelb, 0.04, (RAD(-28 * s), RAD(-20), 0))
            kasten((0.45, 0.115, 0.36), (-3.52, 0.85 * s, 1.47), rot, 0.03, (RAD(-28 * s), RAD(-20), 0))
        # Hakenschiene: dunkle Schiene, je Haken ein Schaft, zwei Backen und eine Lampe an beiden Seiten des Trägers
        kasten((6.4, 0.5, 0.25), (-0.1, 0, -0.5), dunkel, 0.06)
        for i, x in enumerate(HAKEN_X):
            auf = i in offen
            rolle(0.09, 0.3, (x, 0, -0.74), stahl, 'z')
            for s in (1, -1):
                with sammle() as backe:
                    kasten((0.18, 0.05, 0.3), (x, 0.07 * s, HAKEN_Z), gelb, 0.015)
                    kasten((0.18, 0.09, 0.05), (x, 0.045 * s, HAKEN_Z - 0.13), gelb, 0.012)
                if auf:
                    drehe_um(backe, (x, 0.07 * s, -0.86), 'X', -42 * s)
                rolle(0.075, 0.04, (x, 0.765 * s, -0.2), S['gruen'] if auf else S['bern'], 'y')
                rolle(0.1, 0.03, (x, 0.755 * s, -0.2), dunkel, 'y')
    bewege(alle, Matrix.Translation((0, 0, H)))
    if not fracht:
        return dict(name='schiff', teile=alle)
    # fracht='bord': nur was fest an Bord ist (Kapseln, angedockte Drohnen) – die Läufer hängt das Spiel selbst an die Haken
    # Fracht: drei hängen noch, einer fällt, einer steht schon unten. Vorlagen werden einmal gebaut und dann kopiert.
    T, R = Matrix.Translation, Matrix.Rotation
    def vorlage(bauer, *a):
        global GROB
        alt = GROB; GROB = max(GROB, 2) if GROB else 0      # Fracht im Spielmodell gröber als das Schiff
        with sammle() as t:
            bauer(*a)
        GROB = alt
        return fasse(t)
    haengt, N, D = vorlage(laeufer, 1.0), vorlage(nieter), vorlage(drohne)
    for i, x in enumerate(HAKEN_X):
        if i not in offen and fracht != 'bord':
            kopie(haengt, T(Vector((x, 0, H + HAKEN_Z + 0.02)) - OESE_LAEUFER))
    if szene:
        laeufer(0.5, T((HAKEN_X[1] + 0.25, 0, 2.5)) @ R(RAD(9), 4, 'Y'))
        laeufer(0.0, T((HAKEN_X[0] + 0.9, -1.5, 0)) @ R(RAD(-38), 4, 'Z'))
    # Nieter: eingerollt als Kapseln, kopfüber mit dem Bauch am Träger, zwischen den Haken links und rechts der Schiene.
    # Man sieht von unten nur die Helmplatten. Wer abgeworfen wird, entrollt sich im Fall.
    K = vorlage(kapsel)
    for x in KAPSEL_X[:nieter_n]:
        for s in (1, -1):
            kopie(K, T((x, 0.5 * s, H - 0.4)) @ R(math.pi, 4, 'X'))
    for x, y, z, w in ((-1.6, 1.3, 4.6, 40), (-2.3, -1.1, 3.1, -70), (-0.7, 1.9, 1.5, 160), (-2.6, 0.9, 0.0, 20), (-1.2, -2.2, 0.0, -50)) if szene else ():
        kopie(N, T((x, y, z)) @ R(RAD(w), 4, 'Z') @ R(RAD(25 if z > 0 else 0), 4, 'Y'))
    # Drohnen: hängen an Kupplungen unter den vier Rotor-Armen; eine hat abgekoppelt und fliegt voraus
    S = stoffe()
    for sx, sy in ((-1, 1), (-1, -1), (1, 1), (1, -1))[4 - docks:]:
        if True:
            x, y = 2.5 * sx - 0.1, 1.25 * sy; frei = sx > 0 and sy < 0 and szene
            kasten((0.5, 0.5, 0.16), (x, y, H + 0.03), S['dunkel'], 0.04)
            rolle(0.07, 0.04, (x + 0.3, y, H + 0.03), S['gruen'] if frei else S['bern'], 'x')
            if frei:
                kopie(D, T((x + 3.6, y - 1.6, H - 2.3)) @ R(RAD(-25), 4, 'Z') @ R(RAD(10), 4, 'Y'))
            else:
                kopie(D, T((x, y, H - 0.05 - 1.2)) @ R(RAD(90 * sy), 4, 'Z'))
    for o in (haengt, N, D, K):
        bpy.data.objects.remove(o)
    return dict(name='schiff', mitte=(0.3, 0, 4.4), weite=9.4, unten=True, gross=True,
                blicke=[('vorn', (1.0, -0.86, -0.2), 62), ('seite', (0.02, -1.0, 0.03), 56), ('hinten', (-0.75, 0.85, 0.5), 75)],
                marken=('SIDE', 'ABOVE'), blatt=dict(
        titel='THE SKYHOOK  ·  landing ship concept', unter='Brask Construction flying crane · 9 m long · five Walkers on hooks, eight curled-up Riveters, four Markers',
        zeilen=['Job: brings the crews. The robots hang from their lifting eyes and are dropped one by one',
                'One head with a glowing visor line. A lamp per hook: amber = loaded, green = released',
                'Riveters ride curled up under the beam, only their helmet plates show. Markers dock under the rotor arms'],
        farben=[(GELB, 'Brask yellow'), (DUNKEL, 'anthracite'), (ROT, 'gas red'), ('ff5a1f', 'ember')]))


# ------------------------------------------------------------------------------------------------ der Riese aus dem Meer (Tidewalker)

def riese():
    """Eigene Formensprache, nichts von Brask: ein alter Leuchtturm auf einem Schiffsrumpf, Grünspan, Rost, Seepocken, kaltes Licht."""
    import random
    rnd = random.Random(7)
    tang_f, span, rost = stoff('lack', '1d4f52', 0.55), stoff('lack', '4a9c8c', 0.6), stoff('lack', '8a3b1e', 0.7)
    bein, dunkel = stoff('lack', 'd8d2bf', 0.75), stoff('metall', '121c24', 0.5, 0.4)
    messing, tang = stoff('metall', 'b08a3a', 0.35, 0.9), stoff('lack', '1c3a22', 0.8)
    licht, kalt = stoff('glut', 'd9fbff', 0.4, 0, 6), stoff('glut', '4fe3ff', 0.4, 0, 9)
    weiss, rotw = stoff('lack', 'e6e2d6', 0.6), stoff('lack', 'a8322a', 0.6)

    def pocken(mitte, r, n, hoch):                         # Seepocken-Gürtel um eine Säule
        for _ in range(n):
            w = rnd.uniform(0, 6.283); z = rnd.uniform(-hoch, hoch)
            ball(rnd.uniform(0.35, 0.8), (mitte[0] + math.cos(w) * r, mitte[1] + math.sin(w) * r, mitte[2] + z), bein, (1, 1, 0.7))

    def tangfahne(ort, lang):
        for k in range(3):
            stange((ort[0] + k * 0.5 - 0.5, ort[1] + rnd.uniform(-0.4, 0.4), ort[2]), (ort[0] + k * 0.5 - 0.5 + rnd.uniform(-1, 1), ort[1], ort[2] - lang * rnd.uniform(0.6, 1)), 0.32, tang, 0.05, 8)

    # Beine: Bohrinsel-Pfeiler, stehen knietief im Wasser, Rostbänder und Seepocken an der Wasserlinie
    for s in (1, -1):
        y = 8.5 * s
        rolle(4.2, 26, (0, y, 9), tang_f, 'z', r2=3.3, ecken=32, fase=0)
        for z in (3.5, 12, 19):
            rolle(4.4 - z * 0.035, 1.6, (0, y, z), rost, 'z', ecken=32, fase=0)
        pocken((0, y, 1.5), 4.3, 34, 2.5)
        ball(5.2, (0.5, y * 0.92, 23), span, (1, 1, 0.8))                                  # Knie-Boje
        rolle(1.3, 1.0, (5.2, y * 0.92, 23), messing, 'x', fase=0)
        tangfahne((1.5, y * 1.35, 21), 7)
    # Becken: ein Schiffsrumpf quer, unten rostrot, oben dunkel, Bullaugen mit kaltem Licht
    ball(10, (0, 0, 26.5), rost, (0.85, 1.55, 0.55))
    ball(10, (0, 0, 28.2), tang_f, (0.88, 1.58, 0.5))
    for y in (-10, -6, -2, 2, 6, 10):
        rolle(0.75, 0.6, (8.2 - abs(y) * 0.12, y, 28.6), messing, 'x', fase=0)
        rolle(0.5, 0.2, (8.55 - abs(y) * 0.12, y, 28.6), kalt, 'x', fase=0)
    # Rumpf: Taucherglocke – grünspanige Kuppel mit Nietenbändern, großes Bullauge als Herz
    rolle(8.5, 6, (0, 0, 33.5), dunkel, 'z', r2=10.5, ecken=40, fase=0)
    ball(12.5, (0.5, 0, 41), span, (0.88, 1.08, 0.82))
    for z, r in ((36, 10.5), (41, 12.1), (46, 10.6)):
        ring(r * 1.0, 0.55, (0.5, 0, z), messing).scale = (0.9, 1.1, 1)
    rolle(4.6, 2.2, (10.6, 0, 41), messing, 'x', ecken=40, fase=0)
    rolle(3.6, 1.0, (11.6, 0, 41), kalt, 'x', ecken=40, fase=0)
    for k in range(8):
        w = k * 0.785
        ball(0.5, (11.75, math.cos(w) * 4.1, 41 + math.sin(w) * 4.1), messing)
    kasten((0.8, 7.2, 0.7), (12.1, 0, 41), messing, 0.15)
    kasten((0.8, 0.7, 7.2), (12.1, 0, 41), messing, 0.15)
    for s in (1, -1):                                                                    # zwei Schornsteine auf dem Rücken
        rolle(1.9, 11, (-7.5, 4.2 * s, 51), dunkel, dreh=(0, RAD(-12), 0), r2=1.6, fase=0)
        rolle(2.05, 1.6, (-8.2, 4.2 * s, 54.3), rotw, dreh=(0, RAD(-12), 0), fase=0)
    # Kopf: Leuchtturm, rot-weiß geringelt, Galerie, Laternenhaus mit kaltem Licht und Dach; leicht nach vorn geneigt
    with sammle() as turm:
        rolle(4.2, 4, (1, 0, 51.5), dunkel, 'z', r2=3.6, ecken=32, fase=0)
        for k in range(4):
            rolle(3.4 - k * 0.22, 2.6, (1, 0, 54.8 + k * 2.6), weiss if k % 2 else rotw, 'z', r2=3.4 - (k + 1) * 0.22, ecken=32, fase=0)
        rolle(4.4, 0.6, (1, 0, 64.2), dunkel, 'z', ecken=32, fase=0)                      # Galerie
        ring(4.3, 0.12, (1, 0, 65.3), messing)
        for k in range(12):
            w = k * 0.5236
            stange((1 + math.cos(w) * 4.3, math.sin(w) * 4.3, 64.4), (1 + math.cos(w) * 4.3, math.sin(w) * 4.3, 65.3), 0.09, messing, ecken=6)
        rolle(2.5, 3.4, (1, 0, 66.2), licht, 'z', ecken=24, fase=0)                        # Laterne = das Auge
        for k in range(8):
            w = k * 0.785 + 0.39
            stange((1 + math.cos(w) * 2.55, math.sin(w) * 2.55, 64.5), (1 + math.cos(w) * 2.55, math.sin(w) * 2.55, 67.9), 0.14, dunkel, ecken=6)
        rolle(3.3, 2.6, (1, 0, 69.2), span, 'z', r2=0.3, ecken=24, fase=0)
        ball(0.6, (1, 0, 70.8), messing)
        kasten((5.5, 2.2, 1.2), (4.6, 0, 66.2), dunkel, 0.3)                              # Blende: das Licht schaut nach vorn
        rolle(2.0, 0.5, (7.2, 0, 66.2), licht, 'x', ecken=24, fase=0)
    drehe_um(turm, (1, 0, 50), 'Y', 7)
    # Schultern: genietete Bojen; Tang hängt herab
    for s in (1, -1):
        ball(6.2, (0, 14.5 * s, 46), tang_f, (1, 1, 0.92))
        ring(6.0, 0.5, (0, 14.5 * s, 46), rost, (0, RAD(90), 0))
        pocken((0, 14.5 * s, 49.5), 3.6, 10, 0.8)
        tangfahne((0, 18.5 * s, 43), 9)
    # rechter Arm: Schiffsschraube als Faust
    sch, elb, wr = Vector((0, -15.5, 44)), Vector((3, -19, 31)), Vector((13, -18, 24))
    stange(sch, elb, 3.0, tang_f, 2.6, 28)
    ball(3.8, elb, span)
    stange(elb, wr, 3.3, tang_f, 3.8, 28)
    ax = (wr - elb).normalized(); q = ax.to_track_quat('Z', 'Y')
    stange(wr - ax * 2.5, wr - ax * 1.2, 4.0, rost, None, 28)
    stange(wr, wr + ax * 2.6, 1.7, messing, 0.9, 20)
    for k in range(4):
        w = k * 1.5708; rad = q @ Vector((math.cos(w), math.sin(w), 0))
        o = ball(3.3, wr + ax * 1.4 + rad * 3.6, messing, (1, 0.62, 0.12))
        o.rotation_euler = (q @ Matrix.Rotation(w, 4, 'Z').to_quaternion() @ Matrix.Rotation(RAD(28), 4, 'X').to_quaternion()).to_euler()
    # linker Arm: hängt tief, schleift einen Anker an der Kette durch das Wasser
    sch, elb, wr = Vector((0, 15.5, 44)), Vector((1, 19.5, 31)), Vector((5, 20, 20))
    stange(sch, elb, 3.0, tang_f, 2.6, 28)
    ball(3.8, elb, span)
    stange(elb, wr, 3.3, tang_f, 3.6, 28)
    ball(3.2, wr + Vector((0.4, 0, -1.2)), dunkel)
    for k in range(6):
        ring(1.25, 0.34, wr + Vector((0.6 + k * 0.5, 0, -4.4 - k * 1.9)), messing, (RAD(90), 0, RAD(90 * (k % 2))))
    a = wr + Vector((4.2, 0, -16.5))
    stange(a + Vector((0, 0, 1.2)), a + Vector((0, 0, -7.5)), 0.75, dunkel, 0.6, 12)
    ring(1.3, 0.4, a + Vector((0, 0, 1.6)), dunkel, (RAD(90), 0, RAD(90)))
    for s in (1, -1):
        stange(a + Vector((0, 0, -7.2)), a + Vector((0, 4.2 * s, -4.4)), 0.7, dunkel, 0.5, 12)
        stange(a + Vector((0, 4.2 * s, -4.4)), a + Vector((0, 4.6 * s, -2.6)), 1.1, dunkel, 0.05, 12)
    stange(a + Vector((0, -2.8, -0.4)), a + Vector((0, 2.8, -0.4)), 0.45, dunkel, None, 10)
    # Maßstab: Mole mit Hafenkran und zwei Lagerhäusern (ein Haus = 12 m)
    grau = stoff('lack', '39414d', 0.8)
    kasten((60, 9, 3), (38, -34, 0.6), grau, 0.3)
    kasten((12, 8, 10), (22, -34, 6.8), stoff('lack', '4b5563', 0.8), 0.4)
    kasten((12, 8, 12), (38, -34, 7.8), stoff('lack', '55606f', 0.8), 0.4)
    kasten((1.2, 1.2, 20), (55, -34, 12), stoff('lack', '7a8491', 0.6), 0.1)
    kasten((16, 1.0, 1.2), (50, -34, 22), stoff('lack', '7a8491', 0.6), 0.1)
    return dict(name='riese', mitte=(4, 0, 35), weite=74, gross=True, wasser=True,
                blicke=[('vorn', (1.0, -0.8, 0.06), 62), ('seite', (0.02, -1.0, 0.04), 62), ('hinten', (-0.8, 0.8, 0.3), 62)],
                blatt=dict(
        titel='THE TIDEWALKER  ·  sea colossus concept', unter='Not built by Brask · about 70 m tall · walks in from the open sea',
        zeilen=['An old lighthouse on a ship’s hull: its lamp is the eye, a cold beam instead of ember',
                'Verdigris, rust and barnacles, no yellow anywhere. The porthole in the chest is the heart',
                'Right fist is a ship’s propeller. The left arm drags an anchor on a chain through the water'],
        farben=[('4a9c8c', 'verdigris'), ('1d4f52', 'deep teal'), ('8a3b1e', 'rust'), ('4fe3ff', 'cold light')]))


# ------------------------------------------------------------------------------------------------ der Koloss als Bauarbeiter (Foreman)

def gitter(a, b, breit, m, felder=8, r=0.22):
    """Kranausleger: drei Gurte mit Zickzack-Streben von a nach b (Dreieck, Spitze oben)."""
    a, b = Vector(a), Vector(b); d = (b - a); quer = d.cross(Vector((0, 0, 1))).normalized() * breit / 2
    hoch = quer.cross(d).normalized() * breit * 0.85
    gurte = [(a + quer, b + quer * 0.5), (a - quer, b - quer * 0.5), (a + hoch, b + hoch * 0.5)]
    for p, q in gurte:
        stange(p, q, r, m, ecken=8)
    for k in range(felder):
        t0, t1 = k / felder, (k + 1) / felder
        for i in range(3):
            p, q = gurte[i], gurte[(i + 1) % 3]
            stange(p[0].lerp(p[1], t0), q[0].lerp(q[1], t1), r * 0.6, m, ecken=6)


def polier(kulisse=True, G=None):
    """Brask-Bauarbeiter in Kran-Größe: alles an ihm ist eine Maschine, die es so groß wirklich gibt."""
    S = stoffe(); gelb, gelbd, dunkel, stahl, rot, hell = S['gelb'], S['gelbd'], S['dunkel'], S['stahl'], S['rot'], S['hell']
    gelb, gelbd, creme = stoff('lack', 'e8641b', 0.45), stoff('lack', 'b9480f', 0.5), stoff('lack', 'e9e4d6', 0.5)   # Koloss ist orange-weiß, nicht Brask-gelb wie die Kleinen
    beton = stoff('lack', '8b9097', 0.85)
    # Füße: Raupenfahrwerke wie beim Raupenkran, jedes so groß wie ein Haus
    for s in (1, -1):
        y = 8 * s
        kasten((15, 6, 4.2), (1, y, 2.1), dunkel, 1.6)
        for x in (-4.5, -1.7, 1.1, 3.9, 6.7):
            rolle(1.5, 6.5, (x, y, 2.1), stahl, 'y', fase=0)
        kasten((11, 6.8, 0.8), (0.5, y, 4.7), gelb, 0.3)
        # Beine: Hydraulikstempel (blanke Kolbenstange im gelben Zylinder), Knie-Schild
        hu, kn, fu = Vector((0, 6.5 * s, 25)), Vector((2.2, 7.5 * s, 15.5)), Vector((0.5, y, 5))
        stange(fu, kn, 1.3, hell, ecken=24)
        stange(fu, fu.lerp(kn, 0.62), 2.3, gelbd, ecken=24)
        ball(3.1, kn, creme)
        stange(kn, hu, 2.5, dunkel, ecken=24)
        kasten((1.4, 5.2, 5.5), (5.0, 7.5 * s, 15.3), gelb, 0.5, (0, RAD(-8), 0))
    # Leiter am rechten Bein: zeigt die Größe
    for k in range(14):
        kasten((0.12, 1.0, 0.12), (2.9, -9.2, 5.6 + k * 0.7), hell, 0.02)
    for dy in (-0.5, 0.5):
        kasten((0.14, 0.14, 9.8), (2.9, -9.2 + dy, 10.2), hell, 0.03)
    # Becken mit Drehkranz: der Oberkörper dreht sich wie ein Kran-Oberwagen
    kasten((10, 19, 4.5), (0, 0, 25.5), dunkel, 1.4)
    rolle(7.0, 1.6, (0, 0, 28.5), stahl, 'z', ecken=40, fase=0)
    # Rumpf: Maschinendeck, darauf quer eine Mischtrommel als Brust (weiß mit orangen Wendeln), Glutkern vorn, Betongewichte hinten
    kasten((10, 15, 5), (0.5, 0, 31.6), dunkel, 1.2)
    rolle(6.3, 11, (1, 0, 38), creme, 'y', ecken=40, fase=0)
    for s in (1, -1):
        rolle(6.3, 3.2, (1, 7.1 * s, 38), creme, dreh=(-math.pi / 2 * s, 0, 0), r2=3.6, ecken=40, fase=0)
        for k in (0.8, 3.2):
            ring(6.3, 0.42, (1, k * s, 38), gelb, (RAD(90), 0, RAD(14)))
    rolle(1.9, 0.8, (7.1, 0, 37.0), dunkel, 'x', fase=0)
    k = rolle(1.45, 0.4, (7.45, 0, 37.0), S['glut'], 'x', fase=0)
    if G is not None: G['kern'] = [k]
    for k in range(5):
        kasten((4.2, 12, 1.25), (-6.6, 0, 34.6 + k * 1.5), beton, 0.2)
    for s in (1, -1):
        rolle(0.75, 7, (-4.2, 4.5 * s, 46), stahl, 'z', fase=0)
        rolle(0.9, 0.5, (-4.2, 4.5 * s, 49.6), dunkel, 'z', fase=0)
        kasten((7, 5.2, 6.5), (0.5, 11.6 * s, 39.8), dunkel, 1.0)                       # kantige Schultern
        kasten((7.6, 5.8, 1.0), (0.5, 11.6 * s, 43.2), gelb, 0.3)
        for k in range(4):
            kasten((0.3, 0.9, 5.6), (4.05, 11.6 * s - 1.8 + k * 1.2, 39.8), gelb, 0.05, (RAD(28), 0, 0))
    # Kopf: Kranführer-Kabine, seitlich versetzt, großes Glas mit Glutband, flaches Dach mit Scheinwerferleiste, Antennenmast
    rolle(2.2, 2.4, (1.0, 1.5, 45.0), stahl, 'z', fase=0)
    kasten((6.4, 6.0, 4.8), (2.4, 1.5, 48.2), dunkel, 0.7)
    kasten((0.4, 5.0, 3.0), (5.5, 1.5, 48.4), S['glas'], 0.2, (0, RAD(-10), 0))
    kasten((0.3, 4.6, 0.7), (5.72, 1.5, 48.3), S['glut'], 0.1, (0, RAD(-10), 0))
    kasten((8.4, 7.0, 0.7), (2.9, 1.5, 50.9), gelb, 0.25)
    for dy in (-2.4, -0.8, 0.8, 2.4):
        rolle(0.5, 0.7, (6.6, 1.5 + dy, 51.5), dunkel, 'x', fase=0)
        rolle(0.38, 0.2, (7.0, 1.5 + dy, 51.5), S['weiss'], 'x', fase=0)
    for dy in (-3.1, 3.1):
        stange((5.6, 1.5 + dy, 45.9), (5.9, 1.5 + dy, 50.6), 0.18, creme, ecken=8)
    stange((0.2, -2.6, 46), (0.2, -2.6, 55.5), 0.16, stahl, ecken=8)
    l1 = ball(0.45, (0.2, -2.6, 55.8), S['rotlicht'])
    rolle(0.6, 0.9, (0.5, 1.5, 51.7), S['bern'], 'z', fase=0)
    # rechter Arm: Turmkran-Ausleger mit Laufkatze, Seil, Hakenflasche und Abrissbirne; rote Flugwarnlichter
    sch, elb, spitze = Vector((0.5, -12.5, 39.5)), Vector((2.5, -14.5, 30.5)), Vector((27, -14.5, 36.5))
    vor = set(bpy.data.objects)
    stange(sch, elb, 2.1, dunkel, ecken=24)
    ball(2.7, elb, gelb)
    gitter(elb, spitze, 3.6, creme, 9)
    kasten((2.6, 2.2, 1.2), elb.lerp(spitze, 0.78) + Vector((0, 0, -0.6)), dunkel, 0.3)
    k0 = elb.lerp(spitze, 0.78) + Vector((0, 0, -1.2))
    stange(k0, k0 + Vector((0, 0, -11)), 0.12, stahl, ecken=8)
    kasten((1.6, 1.0, 2.0), k0 + Vector((0, 0, -11.8)), gelb, 0.3)
    stange(k0 + Vector((0, 0, -12.8)), k0 + Vector((0, 0, -14.6)), 0.2, stahl, ecken=8)
    ball(2.6, k0 + Vector((0, 0, -16.8)), dunkel, (1, 1, 1.12))
    l2 = [ball(0.45, spitze + Vector((0.3, 0, 1.8)), S['rotlicht']), ball(0.45, elb.lerp(spitze, 0.5) + Vector((0, 0, 3.1)), S['rotlicht'])]
    if G is not None:
        G['ra'] = [o for o in bpy.data.objects if o not in vor and o not in l2]; G['ra_sch'] = sch; G['l1'] = [l1]; G['l2'] = l2
        vor = set(bpy.data.objects)
    # linker Arm: Baggerausleger mit Hydraulikzylindern, Stiel und Löffel mit Zähnen
    sch, elb, wr = Vector((0.5, 12.5, 39.5)), Vector((9.5, 14, 33.5)), Vector((13.5, 14, 21.5))
    glied(sch, elb, 3.0, gelb, breit=2.6, fase=0.5)
    ball(2.3, elb, dunkel)
    glied(elb, wr, 2.3, gelbd, breit=2.2, fase=0.4)
    stange(sch + Vector((2, 0, 3.4)), elb + Vector((-1.5, 0, 3.0)), 0.75, gelbd, ecken=16)
    stange(sch.lerp(elb, 0.4) + Vector((0, 0, 3.2)), elb + Vector((0.6, 0, 2.2)), 0.45, hell, ecken=16)
    stange(elb + Vector((2.6, 0, -0.5)), wr + Vector((2.2, 0, 2.5)), 0.42, hell, ecken=16)
    rolle(1.3, 2.8, wr, stahl, 'y', fase=0)
    with sammle() as loeffel:
        kasten((5.2, 5.6, 4.2), wr + Vector((1.2, 0, -3.0)), dunkel, 0.9)
        kasten((3.8, 4.8, 0.8), wr + Vector((1.6, 0, -0.9)), S['schwarz'], 0.1)
        for dy in (-2.1, -0.7, 0.7, 2.1):
            stange(wr + Vector((3.6, dy, -4.6)), wr + Vector((5.6, dy, -5.4)), 0.5, hell, 0.08, 10)
    drehe_um(loeffel, wr, 'Y', -22)
    if G is not None:
        G['la'] = [o for o in bpy.data.objects if o not in vor]; G['la_sch'] = sch
    if not kulisse:
        return dict(name='polier')
    # Maßstab: Mole mit zwei Lagerhäusern (12 m) und einem echten Hafenkran
    grau = stoff('lack', '39414d', 0.8)
    kasten((60, 9, 3), (38, -36, 0.6), grau, 0.3)
    kasten((12, 8, 10), (24, -36, 6.8), stoff('lack', '4b5563', 0.8), 0.4)
    kasten((12, 8, 12), (40, -36, 7.8), stoff('lack', '55606f', 0.8), 0.4)
    kasten((1.2, 1.2, 20), (56, -36, 12), stoff('lack', '7a8491', 0.6), 0.1)
    kasten((16, 1.0, 1.2), (51, -36, 22), stoff('lack', '7a8491', 0.6), 0.1)
    return dict(name='polier', mitte=(6, 0, 28), weite=62, gross=True, wasser=True,
                blicke=[('vorn', (1.0, -0.8, 0.07), 62), ('seite', (0.02, -1.0, 0.04), 62), ('hinten', (-0.8, 0.8, 0.3), 62)],
                blatt=dict(
        titel='THE FOREMAN  ·  colossus concept', unter='Brask Construction walking crane · about 50 m tall · wades in from the sea',
        zeilen=['A site machine on two legs, as tall as a tower crane. Orange and white, not Brask yellow',
                'Mixer drum for a chest, crane cab for a head, crane jib and digger arm, crawler feet',
                'Wrecking ball right, digger bucket left. The ember core in the chest is the weak spot'],
        farben=[('e8641b', 'site orange'), ('e9e4d6', 'drum white'), (DUNKEL, 'anthracite'), ('ff5a1f', 'ember')]))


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
    bpy.ops.mesh.primitive_plane_add(size=4000 if info.get('wasser') else 400 if info.get('gross') else 40, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(stoff('wasser', '0c2a36', 0.12, 0.2) if info.get('wasser') else stoff('boden', '1c222c', 0.8))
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
    if info.get('unten'):                                                                            # Licht von unten: der Bauch soll lesbar sein
        licht('AREA', m + Vector((1.5, -1.3, -0.42)) * k, 70 * k * k, (1.0, 0.9, 0.8), 2.0 * k, m)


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


BAUER = {}


def baue(was, nur=None):
    leeren()
    info = BAUER[was]()
    for o in list(bpy.context.scene.objects):                      # Fasen fest einrechnen
        if o.type == 'MESH' and o.modifiers:
            bpy.context.view_layer.objects.active = o
            for md in list(o.modifiers):
                bpy.ops.object.modifier_apply(modifier=md.name)
    buehne(info)
    for name, richtung, brenn in info.get('blicke', [('vorn', (1.0, -0.72, 0.42), 62), ('seite', (0.02, -1.0, 0.06), 75), ('hinten', (-0.75, 0.85, 0.55), 75)]):
        if not nur or name in nur:
            kamera(info, richtung, name, brenn)
    if info.get('blatt') and (not nur or 'blatt' in nur):
        blatt(info)


def blatt(info):
    """Setzt die drei Bilder zum Entwurfsblatt zusammen (Kopf, Hauptbild, zwei Nebenbilder, Text, Farben)."""
    from PIL import Image, ImageDraw, ImageFont
    B = info['blatt']; n = info['name']
    F = lambda gr, fett=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if fett else ''), gr)
    hx = lambda h: tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))
    bild = lambda art, w, h: Image.open(os.path.join(ZIEL, '_%s_%s.png' % (n, art))).convert('RGB').resize((w, h), Image.LANCZOS)
    im = Image.new('RGB', (1600, 1000), hx('151924')); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1600, 110), fill=hx(GELB))
    d.text((36, 14), B['titel'], font=F(56, True), fill=hx('14161a'))
    d.text((40, 76), B['unter'], font=F(22), fill=hx('14161a'))
    im.paste(bild('vorn', 1040, 737), (0, 110))
    marken = info.get('marken', ('SIDE', 'BACK'))
    for k, art in enumerate(('seite', 'hinten')):
        im.paste(bild(art, 560, 397), (1040, 110 + 397 * k))
        d.text((1056, 120 + 397 * k), marken[k], font=F(18, True), fill=hx(GELB))
    d.rectangle((0, 847, 1040, 1000), fill=hx('151924')); d.rectangle((1040, 904, 1600, 1000), fill=hx('151924'))
    for k, z in enumerate(B['zeilen']):
        d.rectangle((38, 871 + 31 * k, 47, 880 + 31 * k), fill=hx('e8ebf0'))
        d.text((57, 862 + 31 * k), z, font=F(21), fill=hx('e8ebf0'))
    for k, (f, name) in enumerate(B['farben']):
        d.rectangle((1060 + 135 * k, 924, 1105 + 135 * k, 969), fill=hx(f))
        d.text((1111 + 135 * k, 939), name, font=F(13), fill=hx('c9ced4'))
    im.save(os.path.join(ZIEL, n + '.png'))


if __name__ == '__main__':
    BAUER.update(nieter=nieter, kapsel=kapsel, drohne=drohne, laeufer=laeufer, brecher=brecher, schiff=schiff, riese=riese, polier=polier)
    os.makedirs(ZIEL, exist_ok=True)
    nur = [a[1:] for a in sys.argv[1:] if a.startswith('+')]          # z. B. +vorn: nur dieses Bild, kein Blatt
    for was in ([a for a in sys.argv[1:] if not a.startswith('+')] or list(BAUER)):
        baue(was, nur)
