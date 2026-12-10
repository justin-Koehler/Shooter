"""Probebilder der Straßenmöbel bei Tageslicht -> doku/entwuerfe/strasse_dinge.png und strasse_dinge_nah.png.

Aufruf:  python3 strasse_bild.py                    beide Bilder
         python3 strasse_bild.py name ... =pfad.png  nur diese Modelle in einer Reihe (zum Nachsehen)
Cycles, 32 Proben, 960 x 680, 2 Kerne.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
if '+bild' not in sys.argv:
    sys.argv.append('+bild')
import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren
import strasse as St

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))
DREH_PROBE = -0.45
VORSCHAU = {'laterne': '2a5ab8', 'laterne_doppel': 'c8302a', 'telefonzelle': 'c42a22', 'blumenkuebel': '3f6f8a', 'papierkorb': '2f5a46',
            'hydrant': 'd8342a', 'briefkasten': 'c8302a', 'fass': '2f7a4a', 'zeitungsstand': '2f5a46'}


def baue(n, ort=(0, 0, 0), dreh=0.0):
    o = St.BAUER[n](); o.name = n
    for i, m in enumerate(o.data.materials):                       # Probefarbe statt Spielfarbe
        if m and m.name in ('putz_ffffff', 'putz_9a9a9a'):              # Zweitton: dieselbe Farbe, dunkler
            k = m.copy(); h = VORSCHAU.get(n, 'b0a89a'); k.name = 'putz_vorschau_%s_%s' % (n, m.name[5:])
            f = 1.0 if m.name == 'putz_ffffff' else (0x9a / 255) ** 2.2
            k.diffuse_color = (*[f * (int(h[j:j + 2], 16) / 255) ** 2.2 for j in (0, 2, 4)], 1); o.data.materials[i] = k
    o.location = ort; o.rotation_euler = (0, 0, dreh)
    return o


def stoffe():
    for m in bpy.data.materials:
        m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
        if not b:
            continue
        art = m.name.split('_')[0]; c = m.diffuse_color
        b.inputs['Base Color'].default_value = c
        b.inputs['Roughness'].default_value = {'metall': 0.35, 'gold': 0.28, 'glas': 0.05, 'lack': 0.32, 'licht': 0.3}.get(art, 0.6)
        b.inputs['Metallic'].default_value = {'metall': 0.6, 'gold': 0.9}.get(art, 0.0)
        if art in ('licht', 'leucht'):
            b.inputs['Emission Color'].default_value = c
            b.inputs['Emission Strength'].default_value = 4.0 if art == 'leucht' else 1.2
        if art == 'glas':
            b.inputs['Alpha'].default_value = 0.35
        if m.name.startswith('boden'):
            b.inputs['Roughness'].default_value = 0.85


def flaeche(gr, ort, hexf, name='boden'):
    from gemeinsam import mat, quader
    m = bpy.data.materials.get(name + '_' + hexf) or mat('matt', hexf).copy()
    m.name = name + '_' + hexf
    o = quader('b', gr, ort, m)
    return o


def buehne(kam, ziel, brenn, pfad, sonne=(-0.55, -0.85, 0.85)):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.render.resolution_x, sc.render.resolution_y = 960, 680
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.42, 0.62, 0.95, 1); bg.inputs['Strength'].default_value = 0.9
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10))
    s = bpy.context.active_object; s.data.energy = 4.2; s.data.angle = math.radians(4); s.data.color = (1.0, 0.93, 0.82)
    s.rotation_euler = Vector(sonne).to_track_quat('Z', 'Y').to_euler()
    cam = bpy.data.cameras.new('kam'); cam.lens = brenn
    o = bpy.data.objects.new('kam', cam); sc.collection.objects.link(o)
    o.location = kam; o.rotation_euler = (Vector(ziel) - Vector(kam)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    stoffe()
    sc.render.filepath = pfad
    bpy.ops.render.render(write_still=True)
    print('Bild', pfad)


def strasse_boden(x0, x1, wand=6.0):
    flaeche((x1 - x0, 30, 0.1), ((x0 + x1) / 2, -15, -0.05), '3a3d42')             # Fahrbahn
    flaeche((x1 - x0, 0.3, 0.16), ((x0 + x1) / 2, -0.15, 0.03), 'b8b2a4', 'stein')  # Bordstein
    flaeche((x1 - x0, wand, 0.12), ((x0 + x1) / 2, wand / 2, 0.0), 'd2c9b6', 'stein')
    flaeche((x1 - x0, 0.6, 12), ((x0 + x1) / 2, wand + 0.3, 6), 'c98a62', 'putz')    # Hauswand


def reihe(namen, pfad):
    leeren(); x = 0.0
    for n in namen:
        o = baue(n, (0, 0, 3.0 if n == 'wandlaterne' else 0), DREH_PROBE); w = max(o.dimensions.x, o.dimensions.y * 0.6, 0.6)
        o.location.x = x + w / 2; x += w + 0.8
    for o in bpy.context.scene.objects:
        o.location.x -= x / 2
    h = max(o.dimensions.z for o in bpy.context.scene.objects)
    strasse_boden(-x, x)
    d = max(x, h * 1.5) * 1.15
    buehne((x * 0.12, -d, h * 0.55 + d * 0.22), (0, 0, h * 0.42), 40, pfad)


def vogel(n, ort, dreh=0.0, flug=False):
    """Vogel mit zwei Flügeln wie im Spiel: rechter Flügel wie modelliert, linker gespiegelt. Stehend angelegt."""
    import strasse_moebel as Mo
    baue(n, ort, dreh)
    sh, hb = Vector(Mo.SCHULTER[n]), (0.06 if n == 'taube' else 0.1)
    Wm = Matrix.Translation(ort) @ Matrix.Rotation(dreh, 4, 'Z')
    for s in (1, -1):
        f = baue(n + '_fluegel'); S = Matrix.Diagonal((s, 1, 1, 1))
        if flug:
            f.matrix_world = Wm @ Matrix.Translation(sh) @ Matrix.Rotation(-s * 0.2, 4, 'Y') @ S
        else:
            f.matrix_world = Wm @ Matrix.Translation(sh + Vector((s * hb * 0.8, 0.0, 0.0))) @ Matrix.Rotation(-0.25, 4, 'X') @ Matrix.Rotation(s * (PI2 - 0.12), 4, 'Z') @ S


PI2 = math.pi / 2


def gesamt():
    """Straßenecke: hinten Hauswand mit Wandlaternen, Plakatwand, Flachbau mit Dachreklame; Mitte die großen Dinge,
    vorn am Bordstein Schilder und Kleinkram."""
    leeren()
    strasse_boden(-30, 30, 10.0)
    flaeche((10, 5, 4.0), (8.5, 7.0, 2.0), 'b9b0a0', 'stein')                       # Flachbau für die Dachreklame
    baue('dachreklame', (8.5, 7.2, 4.0))
    for x in (-3.0, 2.5):
        baue('wandlaterne', (x, 10.0, 3.4))
    baue('plakatwand', (-8.5, 7.5, 0))
    for n, x, y, d in (('uhr', -11.0, 3.6, 0.2), ('haltestelle', -5.6, 3.6, 0.1), ('litfass', -2.2, 3.8, -0.3), ('telefonzelle', 0.0, 4.0, -0.15),
                       ('laterne_doppel', 2.6, 3.6, 0.5), ('ampel', 4.6, 2.6, PI2), ('briefkasten', 1.5, 3.4, -0.4)):
        baue(n, (x, y, 0), d)
    for n, x, y, d in (('laterne', -9.0, 0.6, 0.0), ('strassenschild', -7.4, 0.6, 0.35), ('verkehrsschild_stop', -6.2, 0.5, 0.25),
                       ('verkehrsschild_einbahn', -5.0, 0.5, 0.0), ('verkehrsschild_halt_verboten', -3.8, 0.5, -0.15),
                       ('verkehrsschild_fussgaenger', -2.6, 0.5, -0.25), ('papierkorb', -1.6, 1.1, 0), ('bank', -0.2, 1.6, 0.0),
                       ('blumenkuebel', 1.6, 1.5, 0.1), ('hydrant', 2.8, 0.7, -0.5), ('poller', 3.6, 0.45, 0), ('poller', 4.4, 0.45, 0),
                       ('fahrradstaender', 6.2, 1.4, 0.0)):
        baue(n, (x, y, 0), d)
    baue('schild_w42', (-7.4, 0.6, 2.86), 0.35); baue('schild_av5', (-7.4, 0.6, 2.56), 0.35 + PI2)
    vogel('taube', (-0.6, 0.4, 0.06), 0.5); vogel('taube', (0.1, 0.15, 0.06), -0.8); vogel('taube', (-0.1, 0.75, 0.06), 2.0)
    vogel('moewe', (3.6, 0.45, 0.95), -0.6); vogel('moewe', (-1.0, -0.5, 4.2), 0.3, flug=True)
    buehne((-1.2, -11.0, 4.2), (-1.4, 3.5, 2.4), 22, os.path.join(ZIEL, 'strasse_dinge.png'))


def nah():
    """Nahbild: Litfaßsäule, Laterne, Telefonzelle, Ampel, Vögel."""
    leeren()
    strasse_boden(-10, 10, 6.0)
    baue('ampel', (-4.6, 1.2, 0), PI2)
    baue('litfass', (-2.6, 1.6, 0), -0.35); baue('laterne', (-0.6, 0.7, 0), 0.5); baue('telefonzelle', (1.4, 1.8, 0), -0.3)
    vogel('taube', (0.0, -0.2, 0.06), 0.7); vogel('taube', (0.45, -0.5, 0.06), -1.0); vogel('taube', (-0.3, -0.75, 0.06), 2.4)
    vogel('moewe', (1.4, 1.8, 3.07), -0.5)
    vogel('moewe', (2.9, -0.6, 2.5), -0.9, flug=True)
    buehne((-0.6, -8.6, 1.7), (-0.6, 1.0, 2.0), 30, os.path.join(ZIEL, 'strasse_dinge_nah.png'))


def kram():
    """Kram und Stände: links Baustelle, Mitte Markt mit Café, rechts Hafenfracht."""
    leeren()
    strasse_boden(-14, 14, 6.0)
    for n, x, y, d in (('bauzaun', -5.4, 5.4, 0.0), ('leiter', -3.2, 5.0, 0.5), ('obststand', -1.2, 4.8, 0.0),
                       ('cafe_tisch', 1.1, 4.6, 0.3), ('blumenstand', 3.4, 4.6, -0.12), ('zeitungsstand', 5.6, 5.1, -0.2),
                       ('muellsack_haufen', 7.6, 5.4, 0.3), ('gasflaschen', -3.1, 4.2, 0.4), ('rohrstapel', -4.7, 3.3, 0.06),
                       ('werkzeugkiste', -2.6, 2.6, -0.35), ('fass', -1.7, 2.9, 0.0), ('kiste_holz', 0.3, 2.6, 0.35),
                       ('palette', 1.8, 2.4, -0.25), ('kiste_stapel', 4.0, 2.8, -0.2), ('fass_gruppe', 6.0, 2.6, 0.25)):
        baue(n, (x * 0.9, y - (0.8 if y < 4 else 0), 0), d)
    vogel('taube', (-0.8, 1.3, 0.0), 0.6); vogel('taube', (-1.3, 1.0, 0.0), -0.9)
    vogel('moewe', (0.27, 1.8, 0.8), -0.4)
    buehne((0.0, -4.6, 5.4), (0.0, 3.2, 0.7), 22, os.path.join(ZIEL, 'strasse_kram.png'))


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    nur = [a for a in sys.argv[1:] if not a.startswith(('+', '='))]
    pfad = next((a[1:] for a in sys.argv[1:] if a.startswith('=')), None)
    if nur:
        reihe(nur, pfad or os.path.join(ZIEL, '_strasse_probe.png'))
    else:
        gesamt(); nah(); kram()
