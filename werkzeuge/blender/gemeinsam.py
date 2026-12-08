"""Gemeinsame Helfer für alle Modell-Skripte (Blender als Python-Modul, ohne Fenster).

Regeln für alle Modelle (siehe doku/modelle.md):
- Einheit Meter. In Blender: z nach oben, Vorderseite nach +x. Der Export dreht nach glTF (y oben), +x bleibt +x.
- Ein Modell = ein Objekt auf oberster Ebene, Ursprung am Boden in der Mitte (0, 0, 0).
- Materialnamen tragen Art und Farbe: "<art>_<rrggbb>", z. B. "metall_8e9296". Das Spiel setzt eigene Materialien ein.
"""
import bpy, bmesh, math
from mathutils import Vector, Matrix


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _srgb(h):
    h = h.lstrip('#')
    return tuple((int(h[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4))


def mat(art, hexfarbe='ffffff'):
    name = '%s_%s' % (art, hexfarbe.lstrip('#').lower())
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name)
        m.diffuse_color = (*_srgb(hexfarbe), 1)
    return m


def _fertig(o, name, material):
    o.name = name
    o.data.name = name
    if material is not None:
        o.data.materials.append(material)
    return o


def quader(name, groesse, ort, material, fase=0.0, dreh=(0, 0, 0)):
    """groesse = (x, y, z) volle Kantenlängen, ort = Mittelpunkt. fase > 0 rundet die Kanten."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=ort, rotation=dreh)
    o = bpy.context.active_object
    o.scale = groesse
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if fase > 0:
        md = o.modifiers.new('fase', 'BEVEL'); md.width = fase; md.segments = 2; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='fase')
    return _fertig(o, name, material)


def zylinder(name, r, laenge, ort, material, ecken=16, achse='z', r2=None, fase=0.0):
    """Zylinder oder Kegelstumpf (r unten/hinten, r2 oben/vorn). achse: 'x', 'y' oder 'z'."""
    dreh = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (-math.pi / 2, 0, 0)}[achse]
    bpy.ops.mesh.primitive_cone_add(vertices=ecken, radius1=r, radius2=r if r2 is None else r2, depth=laenge, location=ort, rotation=dreh)
    o = bpy.context.active_object
    if fase > 0:
        md = o.modifiers.new('fase', 'BEVEL'); md.width = fase; md.segments = 2; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='fase')
    return _fertig(o, name, material)


def kugel(name, r, ort, material, stufen=2, massstab=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=stufen, radius=r, location=ort)
    o = bpy.context.active_object
    o.scale = massstab
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fertig(o, name, material)


def glatt(o, winkel=35):
    """Weiche Schattierung, harte Kanten ab dem Winkel (Grad) bleiben hart."""
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth()
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(winkel))
        for md in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=md.name)
    except Exception:
        pass
    return o


def fuege(name, objekte, ursprung=(0, 0, 0)):
    """Fügt Objekte zu einem zusammen. Der Ursprung des neuen Objekts liegt an 'ursprung' (Weltkoordinaten)."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objekte:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objekte[0]
    if len(objekte) > 1:
        bpy.ops.object.join()
    o = bpy.context.active_object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.context.scene.cursor.location = ursprung
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.name = name; o.data.name = name
    return o


def eltern(kind, mutter):
    """Hängt kind an mutter, ohne dass es sich bewegt."""
    w = kind.matrix_world.copy()
    kind.parent = mutter
    kind.matrix_parent_inverse = Matrix.Identity(4)
    bpy.context.view_layer.update()
    kind.matrix_world = w
    kind.matrix_basis = mutter.matrix_world.inverted() @ w
    return kind


def dreiecke(o):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    for k in o.children:
        n += dreiecke(k)
    return n


def exportiere(pfad, wurzeln):
    """Schreibt die Objekte (mit Kindern) als GLB."""
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=pfad, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_animations=False, export_materials='EXPORT', export_normals=True, export_texcoords=True)
    for o in wurzeln:
        print('%-16s %5d Dreiecke' % (o.name, dreiecke(o)))
    print('geschrieben', pfad)
