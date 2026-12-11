"""Brask Bau building site for the prologue (Day Shift) -> modelle/baustelle.glb

Aufruf:  python3 werkzeuge/blender/baustelle.py   (Blender 5.3 as the module bpy; take flock /tmp/claude-0/blender.lock)
Own designs in a stylised hero-shooter look: strong silhouettes, chunky bevelled shapes, smooth-shaded edges that catch
the light, clear colour fields (Brask yellow, anthracite, warm orange, teal), detail where the eye lands (bolts, rims,
stickers, cables). The game adds the height gradient, the materials and the printed signs (ereignisse.js).
Roots (front -y = game +z, origin on the ground): zaun, zaun_banner, eingang, bauwagen, kaffee (+ tasse), geruest, buehne,
kran (+ ausleger), mischer (+ trommel), lichtmast; small props in baustelle_kram.py; worker robots in baustelle_roboter.py.
"""
import os, sys, math
HIER = os.path.join(os.getcwd(), 'werkzeuge', 'blender') if '__file__' not in globals() else os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from mathutils import Vector
from gemeinsam import leeren, quader, zylinder, fuege, exportiere, eltern
from baustelle_kram import (m, fertig, bolzen, warnschild, rad, GELB, ANTH, ORANGE, TUERKIS, ROT, PI, traeger, kabeltrommel,
                            pylon, bake, dixi, schubkarre, kiste, werkbank, palette, rohre, stromkasten, sandhaufen, schild)
from baustelle_roboter import bauroboter, traegerroboter, schweissroboter, abrissroboter

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'baustelle.glb'))
STAHL = 'b4bac0'


def stab(t, a, b, d, mat):
    """A straight bar from point a to point b (thickness d), for lattices and braces."""
    ax, ay, az = a; bx, by, bz = b
    dx, dy, dz = bx - ax, by - ay, bz - az
    l = math.sqrt(dx * dx + dy * dy + dz * dz)
    o = quader('t', (d, d, l), ((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), mat)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector((dx, dy, dz)))
    t.append(o)
    return o


def _zaunfeld(t):
    st = m('metall', STAHL)
    for x in (-1.56, 1.56):
        t.append(zylinder('t', 0.035, 2.0, (x, 0, 1.12), st, 8))
        t.append(quader('t', (0.62, 0.24, 0.14), (x, 0, 0.07), m('beton', 'c8582a'), 0.04))       # plastic foot
        t.append(quader('t', (0.1, 0.1, 0.12), (x, 0, 2.02), m('metall', '8a9096'), 0.02))          # coupler
    for z in (0.2, 2.1):
        t.append(zylinder('t', 0.03, 3.12, (0, 0, z), st, 8, 'x'))
    for i in range(16):
        t.append(quader('t', (0.014, 0.014, 1.9), (-1.5 + i * 0.2, 0, 1.15), st))
    for z in (0.45, 0.75, 1.05, 1.35, 1.65, 1.95):
        t.append(quader('t', (3.08, 0.014, 0.014), (0, 0, z), st))


def zaun():
    t = []
    _zaunfeld(t)
    return fertig('zaun', t)


def zaun_banner():
    """A fence panel with a printed banner (the game puts the print on the -y face) and eyelets."""
    t = []
    _zaunfeld(t)
    t += [quader('t', (3.0, 0.02, 1.1), (0, -0.03, 1.32), m('plane', GELB), 0.008),
          quader('t', (3.0, 0.024, 0.16), (0, -0.032, 0.85), m('plane', ANTH))]
    for x in (-1.42, 1.42):
        for z in (0.84, 1.8):
            t.append(zylinder('t', 0.03, 0.03, (x, -0.05, z), m('metall', 'c9ccd0'), 8, 'y'))
    return fertig('zaun_banner', t)


def eingang():
    """The site gate over the road: two chunky posts, a header board (the game prints on it), amber lamps."""
    t = []
    for x in (-5.3, 5.3):
        t += [quader('t', (0.55, 0.55, 5.4), (x, 0, 2.7), m('lack', GELB), 0.08),
              quader('t', (0.9, 0.9, 0.4), (x, 0, 0.2), m('beton', 'a8a49a'), 0.06),
              quader('t', (0.6, 0.6, 0.12), (x, 0, 5.46), m('lack', ANTH), 0.04),
              zylinder('t', 0.14, 0.24, (x, 0, 5.64), m('leucht', 'ffb02a'), 14),
              zylinder('t', 0.17, 0.06, (x, 0, 5.78), m('lack', ANTH), 14)]
        for z in (0.9, 1.5, 2.1):
            t.append(quader('t', (0.57, 0.57, 0.22), (x, 0, z), m('lack', ANTH), 0.03))                 # hazard bands
        warnschild(t, (x, -0.29, 3.2), 0.26)
    t += [quader('t', (11.2, 0.4, 1.3), (0, 0, 4.75), m('lack', ANTH), 0.1),
          quader('t', (10.4, 0.06, 0.96), (0, -0.21, 4.75), m('lack', 'f4f4f0'), 0.02),
          quader('t', (11.3, 0.44, 0.12), (0, 0, 5.45), m('lack', GELB), 0.04),
          quader('t', (11.3, 0.44, 0.12), (0, 0, 4.05), m('lack', ORANGE), 0.04)]
    bolzen(t, [(x, -0.21, z) for x in (-5.0, 5.0) for z in (4.35, 5.15)], 'y', 0.035)
    return fertig('eingang', t)


def bauwagen():
    """Site trailer: ribbed yellow box on a chassis, framed windows, a door with steps, awning, roof unit, beacon."""
    gelb, anth = m('lack', GELB), m('lack', ANTH)
    t = [quader('t', (6.0, 2.5, 2.2), (0, 0, 1.68), gelb, 0.12),
         quader('t', (6.06, 2.56, 0.26), (0, 0, 0.66), anth, 0.06),
         quader('t', (6.24, 2.74, 0.16), (0, 0, 2.84), anth, 0.06),
         quader('t', (6.04, 2.54, 0.12), (0, 0, 2.5), m('lack', ORANGE), 0.03)]
    for i in range(15):                                                                                    # ribs
        x = -2.8 + i * 0.4
        if 1.2 < x < 2.4:
            continue
        for y in (-1.27, 1.27):
            t.append(quader('t', (0.07, 0.05, 1.6), (x, y, 1.5), m('lack', 'e0a820')))
    for x in (-1.9, -0.35):                                                                                # front windows
        t += [quader('t', (1.3, 0.08, 1.0), (x, -1.28, 1.85), anth, 0.04),
              quader('t', (1.12, 0.06, 0.82), (x, -1.31, 1.85), m('glas', '1e4a5c'), 0.02),
              quader('t', (0.05, 0.07, 0.82), (x, -1.33, 1.85), anth),
              quader('t', (1.36, 0.2, 0.06), (x, -1.36, 1.32), anth, 0.02)]
    t += [quader('t', (1.0, 0.08, 2.0), (1.8, -1.29, 1.5), anth, 0.04),                                  # door
          quader('t', (0.5, 0.06, 0.5), (1.8, -1.33, 2.0), m('glas', '1e4a5c'), 0.02),
          quader('t', (0.06, 0.08, 0.24), (1.45, -1.36, 1.45), m('metall', 'c9ccd0'), 0.02),
          quader('t', (1.0, 0.5, 0.12), (1.8, -1.55, 0.45), m('metall', '8a9096'), 0.02),                # steps
          quader('t', (1.0, 0.4, 0.12), (1.8, -1.8, 0.22), m('metall', '8a9096'), 0.02),
          quader('t', (0.3, 0.05, 0.3), (2.55, -1.29, 1.7), m('lack', 'f4f4f0'), 0.03),                  # first aid
          quader('t', (0.06, 0.06, 0.2), (2.55, -1.32, 1.7), m('lack', '2fae5a')),
          quader('t', (0.2, 0.06, 0.06), (2.55, -1.32, 1.7), m('lack', '2fae5a'))]
    t += [quader('t', (0.16, 0.72, 1.12), (-1.0, -1.32, 1.35), m('lack', ROT), 0.04),                    # fire cabinet
          quader('t', (0.06, 0.52, 0.82), (-1.0, -1.42, 1.38), m('glas', 'a8d8e8'), 0.02),
          quader('t', (0.07, 0.6, 0.08), (-1.0, -1.43, 0.88), m('lack', 'f4f4f0'))]
    for x in (-2.6, 2.6):                                                                                  # chassis, jacks
        t.append(zylinder('t', 0.07, 0.5, (x, -1.0, 0.3), m('metall', '8a9096'), 8))
        t.append(zylinder('t', 0.07, 0.5, (x, 1.0, 0.3), m('metall', '8a9096'), 8))
    for y in (-0.9, 0.9):
        t.append(quader('t', (6.2, 0.16, 0.18), (0, y, 0.44), anth, 0.03))
        for x in (-0.6, 0.3):
            rad(t, (x, y * 1.33, 0.36), 0.36, 0.24, 'y', 'aab0b6')
    stab(t, (3.1, -0.9, 0.44), (4.0, 0, 0.42), 0.12, anth); stab(t, (3.1, 0.9, 0.44), (4.0, 0, 0.42), 0.12, anth)
    t.append(zylinder('t', 0.1, 0.2, (4.05, 0, 0.42), m('metall', '8a9096'), 10, 'x'))
    t += [quader('t', (1.0, 0.8, 0.5), (-1.8, 0.3, 3.15), m('lack', 'd8d8d0'), 0.08),                     # roof unit
          zylinder('t', 0.28, 0.06, (-1.8, 0.3, 3.42), m('matt', '2b2b2b'), 16),
          quader('t', (0.2, 0.2, 0.14), (2.6, -0.9, 2.98), anth, 0.04),
          zylinder('t', 0.13, 0.2, (2.6, -0.9, 3.15), m('leucht', 'ffb02a'), 14)]                       # beacon
    # awning: sloped teal canvas on two arms, scalloped edge
    aw = quader('t', (4.8, 1.7, 0.05), (-0.9, -2.05, 2.58), m('plane', TUERKIS), 0.02); aw.rotation_euler = (-0.2, 0, 0); t.append(aw)
    for i in range(12):
        t.append(quader('t', (0.38, 0.04, 0.24), (-3.1 + i * 0.4, -2.9, 2.32), m('plane', TUERKIS if i % 2 else 'f4f4f0'), 0.02))
    for x in (-3.2, 1.4):
        t.append(zylinder('t', 0.04, 2.3, (x, -2.86, 1.15), m('metall', STAHL), 8))
        stab(t, (x, -1.27, 2.6), (x, -2.86, 2.32), 0.05, m('metall', STAHL))
    return fertig('bauwagen', t)


def kaffee():
    """Coffee spot: folding table with a coffee machine, a thermos, mugs (the yellow one is 'tasse'), cups, a box."""
    t = [quader('t', (1.4, 0.7, 0.05), (0, 0, 0.78), m('lack', 'ecebe6'), 0.02),
         quader('t', (1.44, 0.74, 0.04), (0, 0, 0.75), m('lack', ANTH), 0.015)]
    for x in (-0.55, 0.55):
        for s in (-1, 1):
            t.append(quader('t', (0.035, 0.035, 0.82), (x, s * 0.12, 0.38), m('metall', STAHL), 0.01, dreh=(s * 0.42, 0, 0)))
    t += [quader('t', (0.34, 0.3, 0.44), (-0.4, 0.12, 1.02), m('lack', ANTH), 0.05),                      # machine
          quader('t', (0.36, 0.32, 0.06), (-0.4, 0.12, 1.25), m('lack', ORANGE), 0.02),
          quader('t', (0.22, 0.04, 0.14), (-0.4, -0.04, 0.9), m('matt', '1e1f22'), 0.02),
          zylinder('t', 0.025, 0.02, (-0.3, -0.04, 1.14), m('leucht', '3ad860'), 8, 'y'),
          zylinder('t', 0.07, 0.1, (-0.43, -0.06, 0.86), m('lack', 'f4f4f0'), 12),                       # cup under spout
          zylinder('t', 0.075, 0.34, (-0.05, 0.15, 0.97), m('lack', ROT), 14, fase=0.015),               # thermos
          zylinder('t', 0.06, 0.08, (-0.05, 0.15, 1.18), m('chrom', 'd8dde2'), 12),
          zylinder('t', 0.12, 0.02, (0.3, 0.18, 0.815), m('chrom', 'd8dde2'), 16)]                       # tray
    for x, y, f in ((0.22, 0.16, 'f4f4f0'), (0.38, 0.2, TUERKIS)):
        t.append(zylinder('t', 0.045, 0.1, (x, y, 0.87), m('lack', f), 12))
        t.append(quader('t', (0.02, 0.05, 0.06), (x + 0.05, y, 0.87), m('lack', f), 0.01))
    for i in range(4):
        t.append(zylinder('t', 0.04, 0.03, (0.52, -0.15, 0.82 + i * 0.03), m('lack', 'f4f4f0'), 10, r2=0.045))
    t += [quader('t', (0.3, 0.24, 0.08), (0.16, -0.12, 0.84), m('lack', 'f3a0b8'), 0.02),                 # pastry box
          quader('t', (0.3, 0.03, 0.2), (0.16, 0.0, 0.94), m('lack', 'f3a0b8'), 0.01, dreh=(-0.4, 0, 0))]
    r = fertig('kaffee', t)
    tasse = fertig('tasse', [zylinder('t', 0.05, 0.11, (0.0, -0.22, 0.86), m('lack', GELB), 14, fase=0.008),
                             quader('t', (0.025, 0.06, 0.07), (0.06, -0.22, 0.86), m('lack', GELB), 0.01),
                             zylinder('t', 0.042, 0.01, (0.0, -0.22, 0.912), m('matt', '4a2a18'), 12)], (0.0, -0.22, 0.805))
    eltern(tasse, r)
    return r


def geruest():
    """Scaffold, 3 storeys: standards on base plates, ledgers, braces, planks with toe boards, a ladder, a tarp, a banner."""
    st, t = m('metall', STAHL), []
    for x in (-2.5, 0, 2.5):
        for y in (0, 1.2):
            t.append(zylinder('t', 0.045, 9.2, (x, y, 4.6), st, 8))
            t.append(quader('t', (0.22, 0.22, 0.04), (x, y, 0.02), m('metall', '8a9096')))
    for z in (3, 6, 9):
        t.append(quader('t', (5.2, 1.3, 0.08), (0, 0.6, z), m('holz', 'b08a5e'), 0.015))
        for i in range(6):
            t.append(quader('t', (5.2, 0.008, 0.012), (0, 0.04 + i * 0.22, z + 0.04), m('holz', '7a5a38')))
        t += [quader('t', (5.1, 0.03, 0.18), (0, -0.04, z + 0.13), m('lack', ORANGE)),
              zylinder('t', 0.03, 5.1, (0, -0.04, z + 1.0), st, 8, 'x'), zylinder('t', 0.03, 5.1, (0, -0.04, z + 0.5), st, 8, 'x')]
    for x0 in (-2.5, 0):
        stab(t, (x0, -0.05, 0.3), (x0 + 2.5, -0.05, 3), 0.045, st)
        stab(t, (x0 + 2.5, -0.05, 3), (x0, -0.05, 6), 0.045, st)
    for z in range(1, 9):                                                                                 # ladder
        t.append(quader('t', (0.42, 0.03, 0.03), (1.25, 0.95, z), st))
    for x in (1.04, 1.46):
        t.append(quader('t', (0.04, 0.04, 9), (x, 0.95, 4.5), m('lack', GELB)))
    for i in range(8):                                                                                    # tarp with folds
        o = quader('t', (0.66, 0.03, 8.6), (-2.3 + i * 0.66, 1.32 + (0.04 if i % 2 else 0), 4.6), m('plane', 'e8e2d0' if i % 2 else 'd8d2c0'))
        o.rotation_euler = (0, 0, 0.1 if i % 2 else -0.1); t.append(o)
    t += [quader('t', (3.8, 0.04, 1.5), (0, -0.1, 5.0), m('plane', GELB), 0.01),
          quader('t', (3.8, 0.045, 0.22), (0, -0.105, 4.36), m('plane', ANTH))]
    return fertig('geruest', t)


def _truss(t, x, y, z0, z1, d=0.4):
    st = m('metall', 'c9ccd0')
    for dx in (-d / 2, d / 2):
        for dy in (-d / 2, d / 2):
            t.append(zylinder('t', 0.03, z1 - z0, (x + dx, y + dy, (z0 + z1) / 2), st, 6))
    n = int((z1 - z0) / 0.5)
    for i in range(n):
        za, zb = z0 + i * 0.5, z0 + (i + 1) * 0.5
        s = 1 if i % 2 else -1
        stab(t, (x - d / 2, y - s * d / 2, za), (x - d / 2, y + s * d / 2, zb), 0.025, st)
        stab(t, (x + d / 2, y - s * d / 2, za), (x + d / 2, y + s * d / 2, zb), 0.025, st)
        stab(t, (x - s * d / 2, y - d / 2, za), (x + s * d / 2, y - d / 2, zb), 0.025, st)


def buehne():
    """The Festival of Lights stage being built: deck with skirt and trim, truss towers and roof truss, festoon lights,
    speaker stacks, stairs, road cases."""
    t = [quader('t', (12, 7, 0.16), (0, 0, 1.12), m('holz', '4a3e34'), 0.03),
         quader('t', (12.04, 0.06, 1.0), (0, -3.5, 0.55), m('plane', '1f2024'), 0.01),
         quader('t', (12.1, 0.1, 0.08), (0, -3.52, 1.04), m('lack', GELB), 0.02)]
    for i in range(1, 12):
        t.append(quader('t', (0.012, 7.0, 0.01), (-6 + i, 0, 1.205), m('matt', '2a241e')))
    for x in (-5.6, 5.6):
        for y in (-3.1, 3.1):
            _truss(t, x, y, 1.2, 8.0)
    st = m('metall', 'c9ccd0')
    for y in (-3.1, 3.1):                                                                                 # roof truss
        for dz in (7.8, 8.2):
            t.append(zylinder('t', 0.035, 11.6, (0, y - 0.2, dz), st, 6, 'x'))
            t.append(zylinder('t', 0.035, 11.6, (0, y + 0.2, dz), st, 6, 'x'))
        for i in range(23):
            x0 = -5.4 + i * 0.5
            stab(t, (x0, y - 0.2, 7.8 if i % 2 else 8.2), (x0 + 0.5, y - 0.2, 8.2 if i % 2 else 7.8), 0.025, st)
    for x in (-5.6, 5.6):
        t.append(zylinder('t', 0.035, 6.2, (x, 0, 8.0), st, 6, 'y'))
    for i in range(16):                                                                                   # festoon
        x = -5.2 + i * 0.7
        z = 7.4 - 0.45 * math.sin(i / 15 * PI)
        t.append(kugel_l(x, -3.3, z))
    for x in (-4.9, 4.9):                                                                                 # speakers
        t += [quader('t', (1.0, 0.8, 1.2), (x, -2.6, 1.8), m('lack', '22252a'), 0.06),
              zylinder('t', 0.3, 0.04, (x, -3.0, 1.65), m('gummi', '3a3d42'), 18, 'y'),
              zylinder('t', 0.12, 0.04, (x, -3.0, 2.15), m('gummi', '3a3d42'), 14, 'y')]
    for i in range(4):                                                                                    # stairs at the front
        t.append(quader('t', (1.4, 0.36, 0.26 * (i + 1)), (3.6, -3.68 - (3 - i) * 0.36, 0.13 * (i + 1)), m('metall', '8a9096'), 0.02))
    for x, y in ((-2.5, 1.5), (-1.6, 1.8)):
        t += [quader('t', (0.8, 0.6, 0.6), (x, y, 1.5), m('lack', '2a2d33'), 0.04),
              quader('t', (0.84, 0.64, 0.06), (x, y, 1.6), m('metall', 'aab0b6'), 0.02)]
    t.append(quader('t', (4, 0.2, 2.2), (-3.4, 3.3, 2.3), m('lack', TUERKIS), 0.05))
    return fertig('buehne', t)


def kugel_l(x, y, z):
    return zylinder('t', 0.08, 0.16, (x, y, z), m('leucht', 'ffd27a'), 8)


def mischer():
    """Concrete mixer: chassis on wheels, motor box, control post with the big green button (front), chute, tank.
    The drum (+ trommel) turns about its own axis: its node is tilted, the game spins it (rotation order ZYX)."""
    t = [quader('t', (2.0, 1.1, 0.22), (0, 0, 0.62), m('lack', ANTH), 0.05),
         quader('t', (0.7, 0.9, 0.7), (-0.75, 0, 1.08), m('lack', GELB), 0.08),
         zylinder('t', 0.16, 0.9, (0.7, 0.35, 1.0), m('lack', 'f4f4f0'), 14, fase=0.02)]                  # water tank
    for z in (0.92, 1.02, 1.12, 1.22):
        t.append(quader('t', (0.5, 0.02, 0.04), (-0.75, -0.46, z), m('lack', ANTH)))
    for x in (-0.6, 0.6):
        rad(t, (x, -0.62, 0.34), 0.32, 0.2, 'y'); rad(t, (x, 0.62, 0.34), 0.32, 0.2, 'y')
    # control box at the back end (-x; in the site that faces the trailer, game -z): its big green button is 'knopf'
    t += [quader('t', (0.3, 0.7, 1.3), (-1.25, 0, 0.65), m('lack', GELB), 0.06),
          quader('t', (0.08, 0.6, 0.6), (-1.42, 0, 1.0), m('lack', ANTH), 0.04),
          quader('t', (0.36, 0.76, 0.08), (-1.25, 0, 1.33), m('lack', ANTH), 0.03),
          zylinder('t', 0.05, 0.04, (-1.47, 0.2, 0.8), m('lack', 'd83a2a'), 10, 'x'),
          zylinder('t', 0.2, 0.06, (-1.47, 0, 1.08), m('metall', '8a9096'), 20, 'x')]                   # button collar
    warnschild(t, (-0.75, -0.47, 1.25), 0.14)
    c = quader('t', (0.9, 0.36, 0.06), (1.3, 0, 1.25), m('metall', 'aab0b6'), 0.02); c.rotation_euler = (0, 0.45, 0); t.append(c)
    r = fertig('mischer', t)
    eltern(fertig('knopf', [zylinder('t', 0.16, 0.12, (-1.53, 0, 1.08), m('leucht', '3ad860'), 20, 'x', fase=0.03)], (-1.47, 0, 1.08)), r)
    p = (0.05, 0, 1.55)
    d = [zylinder('t', 0.7, 0.5, (0, 0, -0.45), m('lack', ORANGE), 22, r2=0.74, fase=0.04),
         zylinder('t', 0.74, 0.5, (0, 0, 0.05), m('lack', ORANGE), 22, r2=0.6, fase=0.04),
         zylinder('t', 0.6, 0.4, (0, 0, 0.5), m('lack', ORANGE), 22, r2=0.34, fase=0.04),
         zylinder('t', 0.34, 0.1, (0, 0, 0.74), m('metall', '8a9096'), 18),
         zylinder('t', 0.77, 0.08, (0, 0, -0.2), m('lack', ANTH), 22), zylinder('t', 0.76, 0.08, (0, 0, 0.3), m('lack', ANTH), 22),
         quader('t', (0.1, 0.5, 0.3), (0.0, -0.72, 0.05), m('lack', GELB), 0.03)]                          # a patch to see it turn
    tr = fertig('trommel', d)
    tr.location = p
    tr.rotation_euler = (0, 1.15, 0)
    bpy.context.view_layer.update()
    eltern(tr, r)
    return r


def kran():
    """Tower crane: lattice tower on concrete ballast, slewing ring; the turning top (+ ausleger): cab, lattice jib with
    trolley and hook, counter-jib with concrete blocks, apex with tie bars, red warning lights."""
    g, t = m('lack', GELB), []
    for x in (-0.6, 0.6):
        for y in (-0.6, 0.6):
            t.append(quader('t', (0.14, 0.14, 21.6), (x, y, 11.0), g, 0.02))
    for k in range(11):
        z0, z1 = 0.4 + k * 2, 2.4 + k * 2
        t.append(quader('t', (1.32, 1.32, 0.1), (0, 0, z1), g))
        s = 1 if k % 2 else -1
        for y in (-0.6, 0.6):
            stab(t, (-0.6 * s, y, z0), (0.6 * s, y, z1), 0.07, g)
        for x in (-0.6, 0.6):
            stab(t, (x, -0.6 * s, z0), (x, 0.6 * s, z1), 0.07, g)
    t += [quader('t', (3.2, 3.2, 0.5), (0, 0, 0.25), m('beton', 'a8a49a'), 0.06),
          quader('t', (2.6, 2.6, 0.4), (0, 0, 0.7), m('beton', '9a968c'), 0.06),
          quader('t', (3.22, 3.22, 0.1), (0, 0, 0.5), m('lack', ANTH))]
    for x in (-1.0, 0, 1.0):
        t.append(quader('t', (0.5, 0.05, 0.1), (x, -1.62, 0.3), m('lack', GELB if x else ANTH), 0.01))
    turm = fertig('kran', t)
    a = [zylinder('t', 0.9, 0.4, (0, 0, 21.8), m('lack', ANTH), 20, fase=0.03),
         quader('t', (1.5, 1.4, 1.5), (0.6, -1.1, 22.6), g, 0.12),                                         # cab
         quader('t', (0.06, 1.2, 0.8), (1.36, -1.1, 22.8), m('glas', '1e4a5c'), 0.02),
         quader('t', (1.2, 0.06, 0.8), (0.6, -1.81, 22.8), m('glas', '1e4a5c'), 0.02),
         quader('t', (1.56, 1.46, 0.1), (0.6, -1.1, 23.4), m('lack', ANTH), 0.03)]
    for y in (-0.45, 0.45):                                                                               # jib, triangle section
        a.append(quader('t', (20, 0.1, 0.1), (10.5, y, 22.3), g))
    a.append(quader('t', (20, 0.12, 0.12), (10.5, 0, 23.2), g))
    for i in range(13):
        x0 = 0.6 + i * 1.5
        for y in (-0.45, 0.45):
            stab(a, (x0, y, 22.3), (x0 + 0.75, 0, 23.2), 0.06, g); stab(a, (x0 + 0.75, 0, 23.2), (x0 + 1.5, y, 22.3), 0.06, g)
    a += [quader('t', (6, 1.1, 0.18), (-3.6, 0, 22.4), g, 0.04)]                                         # counter-jib
    for i, x in enumerate((-5.6, -4.9, -4.2)):
        a.append(quader('t', (0.6, 1.3, 1.4), (x, 0, 21.7), m('beton', 'a8a49a' if i % 2 else '9a968c'), 0.06))
    a += [quader('t', (1.4, 1.0, 0.8), (-2.4, 0, 22.9), m('lack', ANTH), 0.08),                          # winch
          zylinder('t', 0.3, 0.9, (-1.4, 0, 22.8), m('metall', '8a9096'), 14, 'y')]
    stab(a, (-0.4, -0.4, 22.4), (0, 0, 26.5), 0.12, g); stab(a, (-0.4, 0.4, 22.4), (0, 0, 26.5), 0.12, g)
    stab(a, (0.4, 0, 22.4), (0, 0, 26.5), 0.12, g)
    stab(a, (0, 0, 26.5), (16, 0, 23.2), 0.035, m('metall', '6a7078')); stab(a, (0, 0, 26.5), (-5.6, 0, 22.6), 0.035, m('metall', '6a7078'))
    a += [zylinder('t', 0.12, 0.2, (0, 0, 26.7), m('leucht', 'ff3a2a'), 12), zylinder('t', 0.1, 0.18, (20.4, 0, 23.4), m('leucht', 'ff3a2a'), 12),
          quader('t', (0.8, 1.1, 0.3), (13, 0, 22.05), m('lack', ANTH), 0.05),                             # trolley
          zylinder('t', 0.025, 9.0, (12.85, 0.15, 17.5), m('metall', '3a3d42'), 6), zylinder('t', 0.025, 9.0, (13.15, -0.15, 17.5), m('metall', '3a3d42'), 6),
          quader('t', (0.5, 0.4, 0.6), (13, 0, 12.9), m('lack', ORANGE), 0.08),                              # hook block
          zylinder('t', 0.12, 0.08, (13, 0, 12.5), m('metall', '8a9096'), 10, 'y')]
    for dx, dy in ((-0.6, -0.6), (0.6, -0.6), (-0.6, 0.6), (0.6, 0.6)):
        stab(a, (13, 0, 12.5), (13 + dx, dy, 11.2), 0.02, m('metall', '3a3d42'))
    a += [quader('t', (1.4, 1.4, 0.14), (13, 0, 11.1), m('holz', 'a8805a'), 0.02)]
    for i in range(6):
        a.append(quader('t', (1.3, 0.06, 0.06), (13, -0.5 + i * 0.2, 11.2), m('metall', 'b84a26')))          # rebar bundle
    aus = fertig('ausleger', a, (0, 0, 22))
    eltern(aus, turm)
    return turm


def lichtmast():
    """Mobile light tower: a small trailer with a diesel unit, outriggers, a mast with four floodlights."""
    t = [quader('t', (1.6, 1.0, 0.8), (0, 0, 0.85), m('lack', GELB), 0.1),
         quader('t', (1.64, 1.04, 0.12), (0, 0, 0.5), m('lack', ANTH), 0.04),
         quader('t', (1.62, 1.02, 0.1), (0, 0, 1.12), m('lack', ORANGE), 0.03)]
    for z in (0.7, 0.8, 0.9):
        t.append(quader('t', (0.6, 0.02, 0.04), (0.3, -0.52, z), m('lack', ANTH)))
    rad(t, (0, -0.62, 0.3), 0.3, 0.16, 'y'); rad(t, (0, 0.62, 0.3), 0.3, 0.16, 'y')
    for x in (-0.9, 0.9):
        for y in (-0.7, 0.7):
            stab(t, (x * 0.8, y * 0.6, 0.5), (x, y, 0.05), 0.06, m('metall', '8a9096'))
            t.append(quader('t', (0.18, 0.18, 0.04), (x, y, 0.02), m('metall', '8a9096')))
    t += [zylinder('t', 0.08, 5.0, (-0.5, 0, 3.6), m('metall', STAHL), 10), zylinder('t', 0.06, 1.6, (-0.5, 0, 6.1), m('metall', STAHL), 10, 'y')]
    for y in (-0.6, -0.2, 0.2, 0.6):
        t += [quader('t', (0.22, 0.36, 0.3), (-0.42, y, 6.25), m('lack', ANTH), 0.04),
              quader('t', (0.03, 0.3, 0.24), (-0.3, y, 6.25), m('leucht', 'fff2d0'), 0.01)]
    warnschild(t, (0.4, -0.52, 0.85), 0.14)
    return fertig('lichtmast', t)


def main():
    leeren()
    wurzeln = [f() for f in (zaun, zaun_banner, eingang, bauwagen, kaffee, geruest, buehne, traeger, kabeltrommel, pylon, bake, dixi,
                             schubkarre, kiste, mischer, kran, lichtmast, werkbank, palette, rohre, stromkasten, sandhaufen, schild,
                             bauroboter, traegerroboter, schweissroboter, abrissroboter)]
    exportiere(ZIEL, wurzeln)


main()
