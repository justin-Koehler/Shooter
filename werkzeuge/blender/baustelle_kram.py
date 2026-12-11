"""Small props of the prologue's building site (imported by baustelle.py, same GLB) and the shared helpers.

Front -y (game +z), origin on the ground. Material arts the game shades differently (ereignisse.js, BAU_STOFF):
lack (paint), metall, chrom, matt, gummi, holz, beton, plane (tarp), glas (dark glass), leucht (glows).
"""
import math
from gemeinsam import mat, quader, zylinder, kugel, fuege, eltern, glatt

PI = math.pi
GELB, ANTH, ORANGE, TUERKIS, ROT = 'f2b82a', '34383f', 'f0782a', '2fb8b0', 'c8261a'


def m(art, f): return mat(art, f)


def fertig(name, teile, ursprung=(0, 0, 0)):
    """Join and smooth-shade: the bevels catch the light, hard edges stay hard."""
    return glatt(fuege(name, teile, ursprung))


def bolzen(t, punkte, achse='y', r=0.025, f='8a9096'):
    for p in punkte:
        t.append(zylinder('t', r, 0.03, p, m('metall', f), 6, achse))


def warnschild(t, ort, groesse=0.32):
    """Yellow warning triangle with a dark rim and a dark bar, facing -y: a sticker that reads from far."""
    x, y, z = ort
    for r, f, dy in ((groesse, ANTH, 0), (groesse * 0.76, GELB, 0.008)):
        o = zylinder('t', r, 0.015, (x, y - dy, z), m('lack', f), 3, 'y')
        o.rotation_euler = (-PI / 2, SPITZE, 0)
        t.append(o)
    t.append(quader('t', (0.045, 0.02, groesse * 0.42), (x, y - 0.018, z + groesse * 0.06), m('lack', ANTH)))


SPITZE = PI


def rad(t, ort, r, b, achse='y', felge=GELB):
    x, y, z = ort
    t.append(zylinder('t', r, b, ort, m('gummi', '1e1f22'), 16, achse, fase=r * 0.18))
    t.append(zylinder('t', r * 0.58, b * 1.08, ort, m('lack', felge), 12, achse, fase=0.01))
    t.append(zylinder('t', r * 0.2, b * 1.16, ort, m('metall', 'aab0b6'), 8, achse))


def traeger():
    """Girder stack: three I-beams in red oxide on sleepers, held by yellow straps, end plates and bolts."""
    t, st = [], m('lack', 'b84a26')
    for i, (y, z) in enumerate([(0, 0.2), (0.46, 0.2), (0.23, 0.5)]):
        t += [quader('t', (6, 0.36, 0.06), (0, y, z - 0.12), st, 0.012), quader('t', (6, 0.36, 0.06), (0, y, z + 0.12), st, 0.012),
              quader('t', (6, 0.05, 0.2), (0, y, z), m('lack', '9c3e20'))]
        for x in (-3.0, 3.0):
            t.append(quader('t', (0.03, 0.38, 0.3), (x, y, z), m('lack', '8a3418'), 0.008))
    for x in (-2.2, 2.2):
        t.append(quader('t', (0.3, 1.0, 0.12), (x, 0.23, 0.06), m('holz', '9a7048'), 0.025))
        t.append(quader('t', (0.07, 0.98, 0.04), (x * 0.6, 0.23, 0.64), m('plane', GELB), 0.01))      # strap
    return fertig('traeger', t)


def kabeltrommel():
    t = [zylinder('t', 0.62, 0.08, (0, -0.4, 0.64), m('holz', 'b08a5e'), 22, 'y', fase=0.015),
         zylinder('t', 0.62, 0.08, (0, 0.4, 0.64), m('holz', 'b08a5e'), 22, 'y', fase=0.015),
         zylinder('t', 0.42, 0.72, (0, 0, 0.64), m('gummi', ORANGE), 22, 'y'),
         zylinder('t', 0.12, 0.9, (0, 0, 0.64), m('metall', '8a9096'), 10, 'y')]
    for i in range(6):
        a = i * PI / 3
        bolzen(t, [(math.cos(a) * 0.48, -0.45, 0.64 + math.sin(a) * 0.48)], 'y', 0.03)
    t.append(zylinder('t', 0.05, 1.0, (0.45, -0.1, 0.12), m('gummi', ORANGE), 8, 'x'))                 # loose cable end
    return fertig('kabeltrommel', t)


def pylon():
    t = [quader('t', (0.42, 0.42, 0.05), (0, 0, 0.025), m('gummi', '2b2b2b'), 0.02),
         zylinder('t', 0.17, 0.7, (0, 0, 0.4), m('lack', ORANGE), 14, r2=0.03),
         zylinder('t', 0.13, 0.1, (0, 0, 0.42), m('lack', 'f4f4f0'), 14, r2=0.1),
         zylinder('t', 0.085, 0.07, (0, 0, 0.6), m('lack', 'f4f4f0'), 14, r2=0.06)]
    return fertig('pylon', t)


def bake():
    t = [quader('t', (0.25, 0.2, 1.1), (0, 0, 0.6), m('lack', 'f4f4f0'), 0.05)]
    for z in (0.3, 0.7):
        t.append(quader('t', (0.26, 0.21, 0.18), (0, 0, z), m('lack', 'd83a2a'), 0.03))
    t += [quader('t', (0.46, 0.46, 0.1), (0, 0, 0.05), m('gummi', '2b2b2b'), 0.03),
          quader('t', (0.14, 0.1, 0.12), (0, 0, 1.2), m('lack', ANTH), 0.03),
          zylinder('t', 0.09, 0.12, (0, -0.02, 1.32), m('leucht', 'ffb02a'), 12, 'y')]                 # blinking lamp
    return fertig('bake', t)


def dixi():
    t = [quader('t', (1.2, 1.2, 2.25), (0, 0, 1.18), m('lack', TUERKIS), 0.1),
         quader('t', (1.3, 1.3, 0.1), (0, 0, 0.05), m('lack', '1f7a74'), 0.04),
         zylinder('t', 0.72, 0.16, (0, 0, 2.36), m('lack', 'f4f4f0'), 4, r2=0.62, fase=0.04),
         zylinder('t', 0.1, 0.24, (0.3, 0.3, 2.5), m('matt', '2b2b2b'), 8),                             # vent
         quader('t', (0.84, 0.05, 1.9), (0, -0.62, 1.08), m('lack', '27a09a'), 0.04),
         quader('t', (0.06, 0.06, 0.24), (0.3, -0.66, 1.1), m('metall', 'c9ccd0'), 0.02),
         quader('t', (0.12, 0.03, 0.06), (0.3, -0.66, 1.4), m('lack', '3ad860'), 0.01),                # vacant
         quader('t', (0.5, 0.03, 0.12), (0, -0.655, 1.82), m('lack', 'f4f4f0'), 0.02)]
    for z in (1.86, 1.8, 1.74):
        t.append(quader('t', (0.5, 0.02, 0.02), (0, -0.67, z), m('matt', '1f7a74')))
    return fertig('dixi', t)


def schubkarre():
    t = [zylinder('t', 0.6, 0.45, (0, 0.1, 0.68), m('lack', GELB), 4, r2=0.42, fase=0.06),
         zylinder('t', 0.44, 0.02, (0, 0.1, 0.9), m('beton', '8c8a84'), 4)]                            # concrete inside
    t[0].rotation_euler = (0, 0, PI / 4); t[1].rotation_euler = (0, 0, PI / 4)
    rad(t, (0, -0.62, 0.24), 0.24, 0.1, 'x')
    for x in (-0.26, 0.26):
        t += [quader('t', (0.05, 1.6, 0.05), (x, 0.2, 0.5), m('metall', 'aab0b6'), 0.012),
              quader('t', (0.07, 0.24, 0.07), (x, 0.92, 0.52), m('gummi', '1e1f22'), 0.02),
              quader('t', (0.04, 0.04, 0.4), (x, 0.5, 0.22), m('metall', 'aab0b6'))]
    return fertig('schubkarre', t)


def kiste():
    t = [quader('t', (0.9, 0.5, 0.42), (0, 0, 0.23), m('lack', ROT), 0.05),
         quader('t', (0.94, 0.54, 0.08), (0, 0, 0.47), m('lack', ANTH), 0.03),
         quader('t', (0.4, 0.06, 0.05), (0, 0, 0.53), m('metall', 'c9ccd0'), 0.02)]
    for x in (-0.3, 0.3):
        t.append(quader('t', (0.08, 0.04, 0.1), (x, -0.27, 0.4), m('metall', 'c9ccd0'), 0.015))
    t.append(quader('t', (0.3, 0.02, 0.1), (-0.18, -0.255, 0.22), m('lack', GELB), 0.01))
    return fertig('kiste', t)


def werkbank():
    """Tool table on two sawhorses: plank top, a circular saw, a toolbox, a drill, a level, offcuts."""
    t = [quader('t', (2.2, 0.8, 0.07), (0, 0, 0.9), m('holz', 'c49a64'), 0.015)]
    for x in (-0.8, 0.8):
        for s in (-1, 1):
            t.append(quader('t', (0.07, 0.06, 0.95), (x, s * 0.25, 0.44), m('lack', GELB), 0.015, dreh=(s * 0.28, 0, 0)))
        t.append(quader('t', (0.09, 0.7, 0.09), (x, 0, 0.84), m('lack', GELB), 0.02))
    t += [quader('t', (0.5, 0.36, 0.14), (-0.55, 0.05, 1.01), m('lack', TUERKIS), 0.04),                 # circular saw
          zylinder('t', 0.16, 0.02, (-0.55, -0.15, 1.05), m('metall', 'c9ccd0'), 18, 'y'),
          quader('t', (0.12, 0.2, 0.1), (-0.65, 0.1, 1.13), m('gummi', '2b2b2b'), 0.03),
          quader('t', (0.5, 0.26, 0.24), (0.45, 0.15, 1.06), m('lack', ROT), 0.04),                    # toolbox
          quader('t', (0.3, 0.04, 0.04), (0.45, 0.15, 1.21), m('metall', 'c9ccd0'), 0.015),
          quader('t', (0.2, 0.07, 0.17), (0.15, -0.2, 1.02), m('lack', ORANGE), 0.03),                 # drill
          zylinder('t', 0.025, 0.14, (0.27, -0.2, 1.05), m('metall', 'c9ccd0'), 6, 'x'),
          quader('t', (0.7, 0.05, 0.05), (0.1, 0.32, 0.96), m('lack', GELB), 0.01),                    # level
          quader('t', (0.6, 0.12, 0.05), (0.9, -0.25, 0.96), m('holz', 'd8b27a'), 0.01),
          quader('t', (0.5, 0.15, 0.05), (0.92, -0.1, 1.0), m('holz', 'd8b27a'), 0.01, dreh=(0, 0, 0.3))]
    return fertig('werkbank', t)


def palette():
    """A pallet of bricks under a strap and cement bags beside it."""
    t = []
    for y in (-0.42, 0, 0.42):
        t.append(quader('t', (1.2, 0.12, 0.1), (0, y, 0.05), m('holz', 'a8805a'), 0.015))
    for x in (-0.5, 0, 0.5):
        t.append(quader('t', (0.12, 1.0, 0.05), (x, 0, 0.125), m('holz', 'b89060'), 0.01))
    t.append(quader('t', (1.1, 0.9, 0.62), (0, 0, 0.46), m('beton', 'b0603e'), 0.03))               # brick block
    for z in (0.26, 0.42, 0.58, 0.74):
        t.append(quader('t', (1.12, 0.92, 0.015), (0, 0, z), m('beton', 'd8d0c0')))                 # mortar lines
    t.append(quader('t', (0.04, 0.94, 0.66), (0, 0, 0.46), m('plane', GELB), 0.01))
    for i, (x, y, z) in enumerate([(0.9, -0.2, 0.12), (0.9, 0.25, 0.12), (0.92, 0.0, 0.32)]):        # cement bags
        t.append(quader('t', (0.42, 0.62, 0.2), (x, y, z), m('plane', 'e8e2d0'), 0.07))
        t.append(quader('t', (0.43, 0.3, 0.08), (x, y, z + 0.02), m('plane', TUERKIS if i % 2 else ORANGE), 0.02))
    return fertig('palette', t)


def rohre():
    """Concrete pipe sections (one stood up) and a bundle of orange plastic pipes."""
    t = []
    for y, z in ((-0.7, 0.55), (0.7, 0.55)):
        t.append(zylinder('t', 0.55, 1.6, (0, y, z), m('beton', 'a8a49a'), 18, 'x', fase=0.03))
        t.append(zylinder('t', 0.42, 1.64, (0, y, z), m('matt', '3a3a38'), 18, 'x'))
    t.append(zylinder('t', 0.55, 1.2, (0.2, 0, 1.6), m('beton', 'a8a49a'), 18, 'x', fase=0.03))
    t.append(zylinder('t', 0.42, 1.24, (0.2, 0, 1.6), m('matt', '3a3a38'), 18, 'x'))
    for i in range(5):
        t.append(zylinder('t', 0.08, 3.0, (0.4, 1.6 + (i % 3) * 0.17, 0.09 + (i // 3) * 0.15), m('lack', ORANGE), 10, 'x'))
    t.append(quader('t', (0.06, 0.6, 0.06), (-0.9, 1.75, 0.15), m('plane', GELB)))
    return fertig('rohre', t)


def stromkasten():
    """Site power distributor: yellow cabinet on legs, orange sockets, a warning sticker, cables to the ground."""
    t = [quader('t', (0.8, 0.5, 1.0), (0, 0, 0.9), m('lack', GELB), 0.06),
         quader('t', (0.86, 0.56, 0.08), (0, 0, 1.43), m('lack', ANTH), 0.03),
         quader('t', (0.66, 0.04, 0.4), (0, -0.26, 1.05), m('lack', 'e0a820'), 0.02)]
    for x in (-0.3, 0.3):
        t.append(quader('t', (0.08, 0.5, 0.4), (x, 0, 0.2), m('lack', ANTH), 0.02))
    for i, x in enumerate((-0.25, 0, 0.25)):
        t.append(zylinder('t', 0.07, 0.1, (x, -0.27, 0.6), m('lack', ORANGE if i != 1 else 'd83a2a'), 10, 'y'))
        t.append(zylinder('t', 0.03, 0.62, (x, -0.3, 0.3), m('gummi', '1e1f22' if i != 1 else ORANGE), 6))
    warnschild(t, (0, -0.28, 1.1), 0.15)
    t.append(zylinder('t', 0.04, 0.12, (0.32, -0.2, 1.52), m('leucht', '3ad860'), 8))
    return fertig('stromkasten', t)


def sandhaufen():
    t = [kugel('t', 1.0, (0, 0, -0.15), m('beton', 'd8b878'), 3, (1.4, 1.1, 0.7)),
         zylinder('t', 0.02, 1.0, (0.3, -0.2, 0.75), m('holz', '9a7048'), 6),
         quader('t', (0.22, 0.03, 0.28), (0.3, -0.2, 0.3), m('metall', 'aab0b6'), 0.01)]
    t[1].rotation_euler = (0.3, 0.2, 0); t[2].rotation_euler = (0.3, 0.2, 0)
    return fertig('sandhaufen', t)


def schild():
    """Site board on two posts; the game prints the text on its white face (front -y)."""
    t = [quader('t', (2.4, 0.08, 1.4), (0, 0, 1.9), m('lack', 'f4f4f0'), 0.03),
         quader('t', (2.5, 0.1, 0.16), (0, 0, 2.64), m('lack', GELB), 0.03),
         quader('t', (2.5, 0.1, 0.12), (0, 0, 1.16), m('lack', ANTH), 0.03)]
    for x in (-1.0, 1.0):
        t += [quader('t', (0.1, 0.1, 2.7), (x, 0.08, 1.35), m('metall', 'aab0b6'), 0.02),
              quader('t', (0.4, 0.4, 0.2), (x, 0.08, 0.1), m('beton', '9a9890'), 0.04)]
    return fertig('schild', t)
