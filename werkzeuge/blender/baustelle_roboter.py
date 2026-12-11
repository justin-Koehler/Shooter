"""Brask Bau worker robots for the prologue's building site (imported by baustelle.py, same GLB).

Front +x, left +y (like legion.py), so kampfbild.js can walk them as enemies too. Parts: kopf (+ visier: the glowing
slit, its own part so the game can recolour it), arm_l, arm_r, bein_l, bein_r. Blender adds ".001" to repeated part
names; the game strips it (ereignisse.js, bauTeile). Smooth-shaded bevels so the edges catch the light.
"""
from gemeinsam import mat, quader, zylinder, fuege, eltern, glatt

GELB, ANTH, ORANGE, TUERKIS = 'f2b82a', '34383f', 'f0782a', '2fb8b0'


def m(art, f): return mat(art, f)


GLUT = 'leucht', '2fe0d0'


def teil(name, stuecke, gelenk, mutter):
    t = glatt(fuege(name, stuecke, gelenk))
    eltern(t, mutter)
    return t


def bein(s, hx, hy, hz, b, gelb, anth, dunkel, mutter):
    """Leg hanging from the hip (hx, s*hy, hz); b scales it. Thigh, knee pad, shin, boot."""
    st = [quader('t', (0.26 * b, 0.24 * b, hz * 0.42), (hx, s * hy, hz * 0.76), dunkel, 0.05 * b),
          quader('t', (0.34 * b, 0.32 * b, hz * 0.38), (hx, s * hy, hz * 0.36), anth, 0.08 * b),
          quader('t', (0.2 * b, 0.26 * b, 0.2 * b), (hx + 0.17 * b, s * hy, hz * 0.55), gelb, 0.06 * b),     # knee pad
          quader('t', (0.56 * b, 0.4 * b, 0.2 * b), (hx + 0.08 * b, s * hy, 0.1 * b), gelb, 0.07 * b),        # boot
          quader('t', (0.1 * b, 0.42 * b, 0.08 * b), (hx + 0.34 * b, s * hy, 0.05 * b), m('matt', '23262b'), 0.03 * b)]  # toe cap
    return teil('bein_' + ('l' if s > 0 else 'r'), st, (hx, s * hy, hz), mutter)


def helmkopf(z, b, gelb, anth, mutter, breit=1.0):
    """Hard-hat head: anthracite block, yellow hat with brim and ridge, teal visor slit (own part)."""
    k = teil('kopf', [quader('t', (0.44 * b, 0.5 * b * breit, 0.34 * b), (0, 0, z + 0.17 * b), anth, 0.1 * b),
                      zylinder('t', 0.3 * b * breit, 0.18 * b, (0, 0, z + 0.4 * b), gelb, 20, r2=0.26 * b * breit, fase=0.04 * b),
                      zylinder('t', 0.37 * b * breit, 0.04 * b, (0.04 * b, 0, z + 0.32 * b), gelb, 20, fase=0.015 * b),   # brim
                      quader('t', (0.5 * b, 0.08 * b, 0.08 * b), (0, 0, z + 0.49 * b), gelb, 0.03 * b)], (0, 0, z), mutter)  # ridge
    teil('visier', [quader('t', (0.06 * b, 0.4 * b * breit, 0.1 * b), (0.22 * b, 0, z + 0.2 * b), m(*GLUT), 0.025 * b)], (0.22 * b, 0, z + 0.2 * b), k)
    return k


def traegerroboter():
    """The carrier: broad, low head between big shoulders, a battery pack, long strong arms with clamp hands."""
    gelb, anth, dunkel, org = m('lack', GELB), m('lack', ANTH), m('matt', '23262b'), m('lack', ORANGE)
    r = glatt(fuege('traegerroboter', [quader('t', (0.72, 1.18, 0.78), (0, 0, 1.42), gelb, 0.18),
                                 quader('t', (0.76, 1.1, 0.16), (0, 0, 1.06), anth, 0.06),                    # belt
                                 quader('t', (0.5, 0.7, 0.3), (0, 0, 0.92), dunkel, 0.08),                     # hips
                                 quader('t', (0.36, 0.9, 0.7), (-0.5, 0, 1.45), anth, 0.1),                    # battery pack
                                 quader('t', (0.06, 0.5, 0.14), (-0.69, 0, 1.6), org, 0.02),
                                 quader('t', (0.06, 0.36, 0.3), (0.37, 0.24, 1.45), anth, 0.03),               # chest plate
                                 quader('t', (0.07, 0.16, 0.16), (0.38, -0.3, 1.5), org, 0.03)]))              # status lamp
    helmkopf(1.76, 0.95, gelb, anth, r, 1.05)
    for s in (1, -1):
        y = s * 0.78
        teil('arm_' + ('l' if s > 0 else 'r'), [
            quader('t', (0.56, 0.44, 0.42), (0, y, 1.66), gelb, 0.12),                                          # shoulder
            quader('t', (0.22, 0.22, 0.4), (0, y, 1.3), dunkel, 0.05),
            quader('t', (0.4, 0.36, 0.56), (0.02, y, 0.92), gelb, 0.1),                                         # forearm
            quader('t', (0.42, 0.3, 0.12), (0.02, y, 0.6), anth, 0.04),                                         # wrist
            quader('t', (0.36, 0.08, 0.34), (0.06, y + 0.11, 0.38), m('metall', 'aab0b6'), 0.03),             # clamp jaws
            quader('t', (0.36, 0.08, 0.34), (0.06, y - 0.11, 0.38), m('metall', 'aab0b6'), 0.03),
            quader('t', (0.1, 0.32, 0.08), (0.2, y, 0.24), org, 0.02)], (0, y, 1.68), r)
    for s in (1, -1):
        bein(s, 0, 0.27, 0.84, 1.12, gelb, anth, dunkel, r)
    return r


def schweissroboter():
    """The welder: slim, a dark flip-down face shield, gas bottles on the back, the right arm is a torch."""
    gelb, anth, dunkel, org = m('lack', GELB), m('lack', ANTH), m('matt', '23262b'), m('lack', ORANGE)
    t = [zylinder('t', 0.38, 0.72, (0, 0, 1.38), gelb, 18, r2=0.33, fase=0.06),
         zylinder('t', 0.4, 0.14, (0, 0, 1.02), anth, 18, fase=0.03),
         quader('t', (0.4, 0.56, 0.28), (0, 0, 0.9), dunkel, 0.08)]
    for y in (0.15, -0.15):                                                                                     # gas bottles
        t.append(zylinder('t', 0.13, 0.8, (-0.44, y, 1.4), m('lack', TUERKIS if y > 0 else ORANGE), 12, fase=0.03))
        t.append(zylinder('t', 0.05, 0.12, (-0.44, y, 1.86), m('metall', 'c9ccd0'), 8))
    t.append(quader('t', (0.06, 0.3, 0.2), (0.36, 0, 1.45), anth, 0.03))
    r = glatt(fuege('schweissroboter', t))
    z = 1.76
    k = teil('kopf', [zylinder('t', 0.26, 0.4, (0, 0, z + 0.2), anth, 16, r2=0.22, fase=0.05),
                      zylinder('t', 0.26, 0.12, (0, 0, z + 0.46), gelb, 16, r2=0.2, fase=0.03),
                      quader('t', (0.06, 0.5, 0.46), (0.27, 0, z + 0.2), m('glas', '1c2a30'), 0.04),               # face shield
                      quader('t', (0.14, 0.06, 0.1), (0.2, 0.27, z + 0.36), gelb, 0.02),                          # hinges
                      quader('t', (0.14, 0.06, 0.1), (0.2, -0.27, z + 0.36), gelb, 0.02)], (0, 0, z), r)
    teil('visier', [quader('t', (0.04, 0.36, 0.06), (0.31, 0, z + 0.24), m(*GLUT), 0.015)], (0.31, 0, z + 0.24), k)
    teil('arm_l', [quader('t', (0.36, 0.3, 0.3), (0, 0.5, 1.64), gelb, 0.09), quader('t', (0.18, 0.18, 0.42), (0, 0.5, 1.32), dunkel, 0.05),
                   quader('t', (0.26, 0.24, 0.4), (0.02, 0.5, 0.96), gelb, 0.07),
                   quader('t', (0.2, 0.16, 0.16), (0.04, 0.5, 0.7), anth, 0.04),
                   quader('t', (0.06, 0.05, 0.16), (0.12, 0.55, 0.56), anth, 0.015), quader('t', (0.06, 0.05, 0.16), (0.12, 0.45, 0.56), anth, 0.015),
                   quader('t', (0.06, 0.05, 0.14), (-0.03, 0.5, 0.58), anth, 0.015)], (0, 0.5, 1.66), r)
    teil('arm_r', [quader('t', (0.36, 0.3, 0.3), (0, -0.5, 1.64), gelb, 0.09), quader('t', (0.18, 0.18, 0.42), (0, -0.5, 1.32), dunkel, 0.05),
                   zylinder('t', 0.15, 0.44, (0, -0.5, 0.96), anth, 12, fase=0.03),                               # torch body
                   zylinder('t', 0.17, 0.1, (0, -0.5, 1.12), org, 12, fase=0.02),
                   zylinder('t', 0.09, 0.3, (0.04, -0.5, 0.6), m('metall', 'c9ccd0'), 10, r2=0.04),              # nozzle
                   zylinder('t', 0.035, 0.06, (0.04, -0.5, 0.43), m(*GLUT), 8),                                   # pilot flame
                   zylinder('t', 0.03, 0.6, (-0.16, -0.46, 1.3), dunkel, 6)], (0, -0.5, 1.66), r)                  # hose
    for s in (1, -1):
        bein(s, 0, 0.2, 0.86, 0.95, gelb, anth, dunkel, r)
    return r


def bauroboter():
    """The mixer/operator: round body with a control panel and a warning beacon, a shovel in the right hand."""
    gelb, anth, dunkel, org = m('lack', GELB), m('lack', ANTH), m('matt', '23262b'), m('lack', ORANGE)
    t = [quader('t', (0.64, 0.84, 0.74), (0, 0, 1.38), gelb, 0.24),
         quader('t', (0.68, 0.88, 0.14), (0, 0, 1.04), anth, 0.05),
         quader('t', (0.4, 0.56, 0.28), (0, 0, 0.9), dunkel, 0.08),
         quader('t', (0.08, 0.46, 0.3), (0.32, 0, 1.42), anth, 0.04)]                                           # control panel
    for i, f in enumerate(('d83a2a', '3ad860', 'f2b82a')):
        t.append(zylinder('t', 0.045, 0.06, (0.37, -0.14 + i * 0.14, 1.47), m('lack', f), 8, 'x'))
    t.append(quader('t', (0.04, 0.3, 0.06), (0.37, 0, 1.34), m('lack', TUERKIS), 0.01))
    r = glatt(fuege('bauroboter', t))
    k = helmkopf(1.76, 1.0, gelb, anth, r)
    teil('blinker', [zylinder('t', 0.025, 0.2, (-0.12, 0, 2.34), dunkel, 6), zylinder('t', 0.07, 0.1, (-0.12, 0, 2.46), org, 10, fase=0.02)], (-0.12, 0, 2.3), k)
    for s in (1, -1):
        y = s * 0.56
        st = [quader('t', (0.38, 0.32, 0.32), (0, y, 1.62), gelb, 0.1), quader('t', (0.18, 0.18, 0.4), (0, y, 1.3), dunkel, 0.05),
              quader('t', (0.28, 0.26, 0.4), (0.02, y, 0.96), gelb, 0.08), quader('t', (0.22, 0.24, 0.18), (0.04, y, 0.7), anth, 0.05)]
        if s < 0:                                                                                               # shovel
            st += [zylinder('t', 0.03, 1.3, (0.04, y, 0.7), m('holz', '9a7048'), 6),
                   quader('t', (0.3, 0.04, 0.34), (0.04, y, 0.0), m('metall', 'aab0b6'), 0.02)]
        teil('arm_' + ('l' if s > 0 else 'r'), st, (0, y, 1.64), r)
    for s in (1, -1):
        bein(s, 0, 0.22, 0.86, 1.0, gelb, anth, dunkel, r)
    return r


def abrissroboter():
    """The demolition unit, ~1.5x: hunched, a hydraulic breaker on the right arm, a striped shield plate on the left."""
    gelb, anth, dunkel, org = m('lack', GELB), m('lack', ANTH), m('matt', '23262b'), m('lack', ORANGE)
    t = [quader('t', (1.0, 1.5, 1.05), (0.05, 0, 2.12), gelb, 0.26),
         quader('t', (0.9, 1.3, 0.36), (0, 0, 1.5), anth, 0.1),
         quader('t', (0.6, 0.9, 0.4), (0, 0, 1.3), dunkel, 0.1),
         quader('t', (0.5, 1.1, 0.8), (-0.66, 0, 2.2), anth, 0.12),                                             # engine block
         zylinder('t', 0.09, 0.5, (-0.8, 0.36, 2.8), dunkel, 10), zylinder('t', 0.09, 0.5, (-0.8, -0.36, 2.8), dunkel, 10)]   # exhausts
    for i in range(5):                                                                                          # hazard stripes on the chest band
        t.append(quader('t', (0.06, 0.2, 0.3), (0.56, -0.52 + i * 0.26, 1.78), org if i % 2 == 0 else anth, 0.02))
    r = glatt(fuege('abrissroboter', t))
    z = 2.5
    k = teil('kopf', [quader('t', (0.56, 0.62, 0.44), (0.42, 0, z + 0.2), anth, 0.12),
                      zylinder('t', 0.36, 0.16, (0.4, 0, z + 0.5), gelb, 20, r2=0.31, fase=0.05)]
                     + [quader('t', (0.05, 0.05, 0.36), (0.72, yy, z + 0.2), m('metall', 'aab0b6'), 0.01) for yy in (-0.2, -0.07, 0.07, 0.2)],   # grille
                     (0.3, 0, z), r)
    teil('visier', [quader('t', (0.06, 0.5, 0.11), (0.69, 0, z + 0.24), m(*GLUT), 0.025)], (0.69, 0, z + 0.24), k)
    # left: shield arm, the plate faces forward while the arm hangs (guard poses turn it about the arm's x axis)
    y = 1.0
    teil('arm_l', [quader('t', (0.74, 0.6, 0.6), (0, y, 2.4), gelb, 0.16), quader('t', (0.3, 0.3, 0.6), (0, y, 1.92), dunkel, 0.07),
                   quader('t', (0.46, 0.42, 0.8), (0.04, y, 1.3), gelb, 0.12),
                   quader('t', (0.12, 0.9, 1.3), (0.36, y, 1.2), org, 0.08),                                    # shield plate
                   quader('t', (0.1, 0.94, 0.12), (0.4, y, 1.82), anth, 0.04), quader('t', (0.1, 0.94, 0.12), (0.4, y, 0.58), anth, 0.04),
                   quader('t', (0.06, 0.12, 1.0), (0.43, y - 0.36, 1.2), anth, 0.02)]
                  + [quader('t', (0.04, 0.13, 0.8), (0.43, y - 0.2 + i * 0.26, 1.2), anth, 0.015, dreh=(0.7, 0, 0)) for i in range(3)], (0, y, 2.42), r)
    # right: hydraulic breaker, the chisel points down the arm
    teil('arm_r', [quader('t', (0.74, 0.6, 0.6), (0, -y, 2.4), gelb, 0.16), quader('t', (0.3, 0.3, 0.6), (0, -y, 1.92), dunkel, 0.07),
                   quader('t', (0.5, 0.46, 0.6), (0.02, -y, 1.42), gelb, 0.12),
                   zylinder('t', 0.3, 0.8, (0.02, -y, 0.8), anth, 14, fase=0.05),                              # breaker housing
                   zylinder('t', 0.33, 0.14, (0.02, -y, 1.08), org, 14, fase=0.03),
                   zylinder('t', 0.33, 0.1, (0.02, -y, 0.5), org, 14, fase=0.02),
                   zylinder('t', 0.14, 0.2, (0.02, -y, 0.32), m('metall', '8a9096'), 10, fase=0.02),
                   zylinder('t', 0.11, 0.5, (0.02, -y, 0.0), m('metall', 'c9ccd0'), 10, r2=0.02),               # chisel
                   zylinder('t', 0.035, 0.8, (-0.24, -y + 0.1, 1.35), dunkel, 6)], (0, -y, 2.42), r)           # hose
    for s in (1, -1):
        bein(s, -0.02, 0.4, 1.3, 1.5, gelb, anth, dunkel, r)
    return r
