"""Volta, "The Storm Wing" (#b48cff): once a high-voltage lineworker at the Lighthaven substation, now she rides the storm.
Shape language: one big asymmetric feature – a storm coil on her back, rising over her LEFT shoulder (ceramic insulator stack,
copper winding, a toroid crown with a violet core) – balanced by a cream ceramic pauldron on her RIGHT shoulder.
Palette: dark indigo suit (dark mass), cream ceramic + silver-white hair (light masses), saddle leather + copper (warm mid),
violet light as the one signature accent (crown, gauntlet coils and cores, goggle lenses, pack jets, rod ball).
Lineworker story: leather lineman's belt with D-rings and a safety strap, pliers in the pouch, climbing gaffs on the inner
calves, thick rubber gauntlets with coil rings (they match the first-person hands in heldenbild.js), a 1930s lightning rod
(copper spike, insulator grip, glass ball) in a holster on the right thigh – the rod she throws.
Pose: weight on the right leg, right fist on the hip, a ball of lightning in the raised left hand.
Parts as helden.py: rumpf -> kopf, arm_l, arm_r, waffe (rod, child 'muendung'); bein_l, bein_r. Skull top 1.70 m.
"""
import math
from mathutils import Vector, Matrix
from gemeinsam import mat
from helden_teile import V, RAD, loft, band, auf_rumpf, riemen, ellbogen, glieder, stab, prisma, an, backe
from helden_form import glied, klotz, schale, kugelform, fein, verforme, haltung, drehung, hand
from held_volta_form import drehteil, torus
from held_volta_kopf import kopf

ST = [   # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.78, 0, 0.012, 0.122, 0.082, 0.098, 2.2), (0.86, 0, 0.012, 0.158, 0.098, 0.122, 2.3), (0.94, 0, 0.008, 0.146, 0.090, 0.106, 2.3),
    (1.02, 0, 0.002, 0.104, 0.074, 0.078, 2.2), (1.10, 0, -0.004, 0.118, 0.088, 0.084, 2.3), (1.18, 0, -0.012, 0.142, 0.114, 0.092, 2.4),
    (1.25, 0, -0.010, 0.164, 0.110, 0.096, 2.5), (1.31, 0, -0.004, 0.176, 0.096, 0.096, 2.5), (1.36, 0, 0.000, 0.164, 0.086, 0.090, 2.4),
    (1.40, 0, 0.004, 0.126, 0.072, 0.074, 2.3), (1.435, 0, 0.006, 0.064, 0.054, 0.058, 2.1)]
MITTE, SCHUB = V(0, 0, 0.96), V(-0.016, 0, 0)
BECKEN, BRUST = (5.0, -4.0), (-3.0, 10.0)
AUGE, HALS = V(0, -0.002, 1.588), V(0, 0.008, 1.425)
S0 = 0.192
LIFT = 0.05            # the upper body sits this much higher than the old figure: longer legs, shorter torso after scaling
SCHAEDEL = 1.70        # skull top after scaling (the hair and the coil rise above it)


def farben():
    return dict(anzug=mat('matt', '232846'), anzug2=mat('matt', '171a30'), platte=mat('lack', '3c3a86'), dunkel=mat('panzer', '1f2236'),
                keramik=mat('lack', 'efe6d2'), leder=mat('matt', '7a4a2c'), leder2=mat('matt', '4b2e20'), kupfer=mat('metall', 'd08040'),
                chrom=mat('metall', 'c4c8d2'), violett=mat('leucht', 'b48cff'), kern=mat('leucht', 'efe4ff'), gelb=mat('lack', 'f2c230'),
                hand=mat('gummi', '2b2244'), sohle=mat('gummi', '121216'), haut=mat('matt', 'deaa8c'), auge=mat('matt', '6a4fd0'),
                weiss=mat('matt', 'f2eeea'), braue=mat('matt', '2a2436'), lippe=mat('matt', 'b25866'), haar=mat('matt', 'e8eaf4'),
                haar2=mat('matt', '4a4660'))


def ring_um(name, p, d, r, dicke, breite, m, ecken=18):
    """Flat band around an axis (coil ring, strap loop)."""
    return drehteil(name, [(r, -breite / 2), (r + dicke, -breite / 2 + dicke * 0.5), (r + dicke, breite / 2 - dicke * 0.5), (r, breite / 2)], p, d, m, ecken)


# ------------------------------------------------------------------------------------------------ Torso

def rumpf(F):
    sf = fein(ST, 2)
    R = [loft('anzug', sf, F['anzug'], 28, winkel=70)]
    for q in R[0].data.vertices:                       # bust
        x, y, z = q.co
        if y < 0:
            q.co.y -= 0.022 * math.exp(-((abs(x) - 0.068) / 0.055) ** 2 - ((z - 1.19) / 0.055) ** 2) * min(1.0, -y / 0.06)
    # lacquered chest plate (V lower edge, copper trim); the suit stays dark below
    unten = lambda x: 1.090 + 0.55 * abs(x)
    R[0].data.materials.append(F['platte'])
    for pg in R[0].data.polygons:
        x, y, z = pg.center
        if y < -0.02 and unten(x) < z < 1.345 - 0.9 * max(0.0, abs(x) - 0.11) and abs(x) < 0.16:
            pg.material_index = 1
    R.append(glied('brustrand', [auf_rumpf(sf, x, unten(x) - 0.002, True, 0.005)[0] for x in (-0.14, -0.093, -0.047, 0.0, 0.047, 0.093, 0.14)],
                   [(0.0065, 0.0045)] * 7, F['kupfer'], (0, 0, 1), 6, 2.0, 'flach', 3))
    # voltmeter on the left breast: chrome bezel, cream dial, violet needle
    p, n = auf_rumpf(sf, 0.088, 1.305, True, 0.004)
    R.append(drehteil('messer', [(0.0, 0.0), (0.030, 0.0), (0.033, 0.006), (0.031, 0.013), (0.0, 0.013)], p, n, F['chrom'], 20))
    R.append(drehteil('skala', [(0.025, 0.0130), (0.0, 0.0145)], p, n, F['keramik'], 20))
    q = Vector((-0.6, 0, 0.8)); q = (q - n * q.dot(n)).normalized()
    R.append(glied('zeiger', [p + n * 0.016, p + n * 0.016 + q * 0.021], [(0.0028, 0.0015), (0.0008, 0.001)], F['violett'], n, 4, 2.0, True, 1))
    # insulator collar: two cream ceramic skirts round the neck
    pr = [(0.058, 1.392), (0.084, 1.402), (0.088, 1.414), (0.070, 1.424), (0.066, 1.432), (0.080, 1.442), (0.082, 1.454), (0.062, 1.466), (0.054, 1.466), (0.054, 1.392)]
    R.append(drehteil('kragen', pr, V(0, 0.010, 0), V(0, 0, 1), F['keramik'], 26, zu=True, winkel=40))
    # lineman's belt: wide leather, copper buckle, chrome D-rings, safety strap looping to the back, pouch with pliers
    R.append(band('guertel', sf, 0.915, 0.975, 0.016, F['leder'], 28))
    R.append(band('guertelnaht', sf, 0.940, 0.950, 0.019, F['leder2'], 28))
    p, n = auf_rumpf(sf, 0.0, 0.945, True, 0.020)
    R.append(klotz('schnalle', (0.060, 0.014, 0.052), p, (1, 0, 0), (0, 0, 1), F['kupfer'], 0.006))
    R.append(klotz('schnallenblech', (0.036, 0.008, 0.030), p + V(0, -0.009, 0), (1, 0, 0), (0, 0, 1), F['leder2'], 0.003))
    dr = {}
    for sx in (-1, 1):
        p, n = auf_rumpf(sf, sx * 0.138, 0.93, True, 0.012)
        p = p + V(sx * 0.02, 0.02, 0)
        dr[sx] = p
        R.append(torus('dring', p + V(0, 0, -0.016), V(sx * 0.4, -1, 0), 0.020, 0.005, F['chrom'], 16, 6))
    a = dr[1] + V(0.004, 0.0, -0.036)
    R.append(riemen('sicherung', [a, a + V(0.03, 0.03, -0.07), a + V(0.035, 0.10, -0.085), V(0.13, 0.15, 0.86), V(0.09, 0.16, 0.92)], 0.030, 0.007, F['leder'], V(0, 0.0, 0.9), 3))
    t = V(-0.150, 0.030, 0.885)                                                      # pouch on the right hip, behind the rod
    R.append(klotz('tasche', (0.040, 0.075, 0.090), t, (0, 1, 0), (0, 0, 1), F['leder2'], 0.010))
    R.append(klotz('taschendeckel', (0.044, 0.079, 0.030), t + V(0, 0, 0.034), (0, 1, 0), (0, 0, 1), F['leder'], 0.008))
    for k in (-1, 1):
        g = t + V(-0.004, 0.012 * k, 0.040)
        R.append(stab('zange', g, g + V(-0.006, 0.008 * k, 0.070), 0.0065, F['gelb'], 8, r2=0.005))
    # harness from the pack over the shoulders to the chest
    for sx in (-1, 1):
        x = sx * 0.100
        vorn = [auf_rumpf(sf, x, z, True, 0.016)[0] for z in (1.24, 1.32, 1.385)]
        hin = [auf_rumpf(sf, x, z, False, 0.004)[0] for z in (1.39, 1.30)]
        R.append(riemen('gurt', vorn + [V(x * 1.05, 0.004, 1.445)] + hin, 0.040, 0.010, F['leder'], V(0, 0.0, 1.2), 3))
        R.append(klotz('gurtschnalle', (0.036, 0.010, 0.030), vorn[0] + V(0, -0.006, 0), (1, 0, 0), (0, 0, 1), F['kupfer'], 0.004))
    R += rig(F)
    return R, sf


# ------------------------------------------------------------------------------------------------ Storm rig (back)

def rig(F):
    """Capacitor pack with two jets underneath; the storm coil rises from its top left over the left shoulder."""
    c = V(0, 0.170, 1.20)
    T = [klotz('pack', (0.260, 0.120, 0.300), c, (1, 0, 0), (0, 0, 1), F['platte'], 0.034, 3, oben=(0.90, 0.88)),
         klotz('packkante', (0.270, 0.104, 0.032), c + V(0, 0.002, 0.086), (1, 0, 0), (0, 0, 1), F['keramik'], 0.013),
         klotz('packboden', (0.250, 0.112, 0.044), c + V(0, 0.002, -0.150), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.013)]
    for sx in (-1, 1):
        for i in range(4):
            T.append(klotz('rippe', (0.014, 0.090, 0.018), c + V(sx * 0.133, 0.0, -0.085 + 0.040 * i), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.005))
    # cream enamel warning sign with a violet bolt on the back face
    s = c + V(0, 0.064, -0.020)
    T.append(klotz('schild', (0.110, 0.012, 0.110), s, (1, 0, 0), (0, 0, 1), F['keramik'], 0.010))
    blitz = [(x * 1.3, z * 1.3) for x, z in [(-0.020, 0.040), (0.014, 0.040), (0.002, 0.008), (0.020, 0.008), (-0.018, -0.044), (-0.004, -0.004), (-0.022, -0.004)]]
    T.append(an(prisma('blitz', blitz, 0.008, F['violett'], 0.0), s + V(0, 0.007, 0), V(-1, 0, 0), V(0, 0, 1)))
    for sx in (-1, 1):
        j = c + V(sx * 0.068, 0.010, -0.172)                                          # flight jets
        T.append(drehteil('duese', [(0.024, 0.0), (0.030, -0.020), (0.040, -0.052), (0.036, -0.056), (0.026, -0.030), (0.020, -0.010)], j, V(0, 0, 1), F['kupfer'], 18))
        T.append(drehteil('duesenlicht', [(0.026, -0.030), (0.0, -0.022)], j, V(0, 0, 1), F['violett'], 16))
    # storm coil: copper collar, three insulator skirts, copper winding, violet band, toroid crown with a hot core, spike
    b = c + V(0.092, 0.020, 0.150)
    d = V(0.56, 0.22, 1.0).normalized()
    T.append(drehteil('mastfuss', [(0.0, -0.03), (0.040, -0.03), (0.042, 0.0), (0.030, 0.02), (0.022, 0.040), (0.0, 0.040)], b, d, F['kupfer'], 18))
    T.append(stab('mastkern', b + d * 0.03, b + d * 0.165, 0.018, F['dunkel'], 12))
    for i, h in enumerate((0.050, 0.104)):                                            # two big insulator skirts
        T.append(drehteil('isolator', [(0.018, h - 0.006), (0.056 - 0.004 * i, h + 0.004), (0.064 - 0.004 * i, h + 0.014), (0.050 - 0.004 * i, h + 0.024),
                                       (0.024, h + 0.040), (0.018, h + 0.050)], b, d, F['keramik'], 24))
    T.append(drehteil('spulenkern', [(0.0, 0.160), (0.031, 0.160), (0.031, 0.362), (0.0, 0.362)], b, d, F['violett'], 20))
    for i in range(6):                                                                # copper turns, the violet core glows between them
        T.append(ring_um('windung', b + d * (0.178 + 0.034 * i), d, 0.030, 0.008, 0.020, F['kupfer'], 20))
    T.append(drehteil('mastlicht', [(0.030, 0.362), (0.040, 0.366), (0.040, 0.380), (0.030, 0.388)], b, d, F['kupfer'], 18))
    T.append(drehteil('mastkopf', [(0.0, 0.386), (0.030, 0.386), (0.024, 0.410), (0.012, 0.420), (0.0, 0.420)], b, d, F['dunkel'], 16))
    k = b + d * 0.440
    T.append(torus('krone', k, d, 0.078, 0.026, F['chrom'], 30, 12))
    T.append(torus('kronenlicht', k, d, 0.050, 0.010, F['violett'], 26, 8))
    T.append(kugelform('kronenkern', k, (0.034, 0.034, 0.034), F['kern'], u=14, v=10))
    for i in range(3):                                                                # spokes
        w_ = 2 * math.pi * i / 3 + 0.4
        q = d.orthogonal().normalized(); r = q * math.cos(w_) + d.cross(q) * math.sin(w_)
        T.append(stab('speiche', k + r * 0.030, k + r * 0.060, 0.006, F['kupfer'], 6))
    T.append(drehteil('spitze', [(0.0, 0.0), (0.010, 0.010), (0.007, 0.070), (0.0, 0.110)], k, d, F['kupfer'], 10))
    q = d.orthogonal().normalized()
    for i, w_ in enumerate((0.9, 2.9, 4.6)):                                          # sparks jumping off the crown
        r = q * math.cos(w_) + d.cross(q) * math.sin(w_); sd = d.cross(r)
        p0 = k + r * 0.100
        z = [p0, p0 + r * 0.022 + d * 0.016 + sd * 0.010, p0 + r * 0.034 - d * 0.004 - sd * 0.010, p0 + r * 0.052 + d * 0.014 + sd * 0.006, p0 + r * 0.066 + d * 0.004]
        T.append(glied('funke', z, [0.0045, 0.0042, 0.0036, 0.0028, 0.0014], F['kern'], d, 5, 2.0, True, 1))
    return T


# ------------------------------------------------------------------------------------------------ Arms

def arm(S, Wg, vor, ruecken, seite, pol, F, kr, daumen):
    E = ellbogen(S, Wg, 0.275, 0.26, pol)
    u, f = (E - S).normalized(), (Wg - E).normalized()
    ob = (0, -1, 0)
    T = [kugelform('schulter', S, (0.060, 0.060, 0.060), F['anzug'], u=14, v=8),
         glied('oberarm', [S, S.lerp(E, 0.5), E], [(0.058, 0.056), (0.052, 0.049), (0.043, 0.042)], F['anzug'], ob, 14),
         kugelform('ellbogen', E, (0.043, 0.043, 0.043), F['anzug'], u=12, v=8)]
    X, Y, Z = V(-seite, 0, 0.3), V(0, 1, 0), V(seite * 0.3, 0, 1)
    c = S + V(-seite * 0.006, 0.0, 0.0)
    if seite == 1:   # right: ceramic pauldron, two insulator skirts and a copper cap
        Xn, Zn = X.normalized(), Z.normalized()
        T.append(schale('pauldron', c + Zn * 0.010, (X, Y, Z), (0.088, 0.100, 0.082), (-86, 86), (-26, 90), 0.017, F['keramik'], 6, 3))
        for i, (h, gr) in enumerate(((-0.004, 1.17), (-0.040, 1.22))):           # two insulator skirts below the cap
            T.append(schale('pauldronrock', c + Zn * h, (X, Y, Z), (0.088 * gr, 0.100 * gr, 0.050), (-80, 80), (-40, -4), 0.013, F['keramik'], 12, 1))
            T.append(schale('pauldronfuge', c + Zn * (h - 0.006), (X, Y, Z), (0.088 * gr - 0.006, 0.100 * gr - 0.006, 0.046), (-80, 80), (-40, 10), 0.006, F['dunkel'], 12, 1, 0))
        T.append(drehteil('pauldronkappe', [(0.0, 0.0), (0.026, 0.0), (0.024, 0.010), (0.0, 0.016)], c + Zn * 0.088 + Xn * 0.012, Zn, F['kupfer'], 14))
    else:            # left: small leather pad under the harness
        T.append(schale('polster', c, (X, Y, Z), (0.066, 0.076, 0.062), (-70, 70), (-10, 88), 0.012, F['leder'], 5, 3))
    # rubber lineman gauntlet: flared cuff with a rolled copper lip, three coil rings with violet light between
    a, b = E + f * 0.025, Wg + f * 0.012
    rr = lambda t: 0.076 - 0.026 * t
    T.append(glied('stulpe', [a, a.lerp(b, 0.5), b], [(rr(0), rr(0) * 0.95), (rr(0.5), rr(0.5) * 0.95), (rr(1), rr(1) * 0.95)], F['hand'], ob, 18, 2.2, 'flach', 3))
    T.append(torus('stulpenwulst', a + f * 0.004, f, rr(0) - 0.002, 0.008, F['kupfer'], 20, 8))
    for t in (0.40, 0.58, 0.76):
        T.append(ring_um('spule', a.lerp(b, t), f, rr(t) - 0.004, 0.009, 0.026, F['kupfer'], 20))
    for t in (0.49, 0.67):
        T.append(ring_um('spulenlicht', a.lerp(b, t), f, rr(t) - 0.004, 0.006, 0.016, F['violett'], 20))
    H, kn = hand(Wg, vor, ruecken, seite, F['hand'], 1.18, kr, 0.25, daumen, 0.0124)
    T += H
    m = (kn[1] + kn[2]) / 2 * 0.55 + Wg * 0.45                                    # storm core on the back of the hand
    vo = Vector(vor).normalized()
    zr = Vector(ruecken); zr = (zr - vo * zr.dot(vo)).normalized()
    T.append(klotz('kernplatte', (0.060, 0.052, 0.014), m + zr * 0.019, vo, zr, F['kupfer'], 0.006))
    T.append(kugelform('kern', m + zr * 0.030, (0.020, 0.014, 0.010), F['violett'], (vo, zr.cross(vo), zr), 12, 6))
    return T, E


# ------------------------------------------------------------------------------------------------ Legs

def stiefel(A, achse, dreh, F):
    """Chunky lace-up lineman boot: thick rubber sole, darker toe cap, copper heel jet."""
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    pfad = lambda ts: [B + fw * t + V(0, 0, h) for t, h in ts]
    T = [glied('stiefel', pfad(((-0.065, 0.080), (0.02, 0.080), (0.095, 0.062), (0.162, 0.048))), [(0.056, 0.056), (0.060, 0.058), (0.062, 0.042), (0.050, 0.032)],
               F['leder2'], (0, 0, 1), 16, 2.5, True, 3),
         glied('kappe', pfad(((0.10, 0.056), (0.135, 0.050), (0.170, 0.040))), [(0.0625, 0.034), (0.060, 0.030), (0.048, 0.024)], F['dunkel'], (0, 0, 1), 14, 2.5, True, 2),
         glied('sohle', pfad(((-0.075, 0.020), (0.02, 0.020), (0.10, 0.020), (0.180, 0.022))), [(0.062, 0.020), (0.066, 0.020), (0.066, 0.020), (0.052, 0.020)],
               F['sohle'], (0, 0, 1), 12, 3.0, True, 2)]
    top = A - achse * 0.25
    T.append(glied('schaft', [V(A.x, A.y + 0.01, 0.07), A - achse * 0.10, top], [0.060, 0.056, 0.062], F['leder2'], fw, 16, 2.0, 'flach'))
    T.append(glied('schaftrand', [top + achse * 0.014, top - achse * 0.008], [0.068, 0.068], F['leder'], fw, 16, 2.0, 'flach', 1))
    for t in (0.03, 0.11, 0.19):                                                     # laces
        p = A - achse * t + fw * 0.056
        T.append(klotz('schnuerung', (0.034, 0.008, 0.012), p, fw.cross(V(0, 0, 1)), fw, F['leder'], 0.003))
    hz = B - fw * 0.078 + V(0, 0, 0.085)
    T.append(drehteil('fersenduese', [(0.020, 0.0), (0.026, 0.020), (0.032, 0.040), (0.028, 0.042), (0.020, 0.026)], hz, -fw, F['kupfer'], 14))
    T.append(drehteil('fersenlicht', [(0.021, 0.026), (0.0, 0.034)], hz, -fw, F['violett'], 12))
    return T


def bein(P, A, pol, dreh, F, holster=False):
    K = ellbogen(P, A, 0.432, 0.425, pol)
    s = (A - K).normalized()
    hi = (V(0, 1, 0) - s * s.dot(V(0, 1, 0))).normalized()           # behind across the leg: calf
    T = [glied('schenkel', [P + V(0, 0, 0.05), P.lerp(K, 0.22), P.lerp(K, 0.55), P.lerp(K, 0.85), K],
               [(0.090, 0.088), (0.088, 0.086), (0.072, 0.070), (0.056, 0.055), (0.050, 0.052)], F['anzug'], (0, -1, 0), 16),
         glied('schienbein', [K, K.lerp(A, 0.22) + hi * 0.012, K.lerp(A, 0.45) + hi * 0.008, K.lerp(A, 0.72)],
               [(0.050, 0.052), (0.060, 0.064), (0.050, 0.052), (0.040, 0.041)], F['anzug'], (0, -1, 0), 16, 2.0, 'flach')]
    sx = math.copysign(1, P.x)
    for o in T[:2]:                                                                   # lacquered panel down the outside of the leg
        o.data.materials.append(F['platte'])
        for pg in o.data.polygons:
            if pg.normal.x * sx > 0.55 and pg.center.z > 0.16:
                pg.material_index = 1
    kv = (V(0, -1, 0) - s * s.dot(V(0, -1, 0))).normalized()
    T.append(schale('knieschutz', K + kv * 0.020, (kv, s.cross(kv), -s), (0.044, 0.052, 0.074), (-70, 70), (-55, 65), 0.015, F['leder'], 5, 3))
    T.append(kugelform('knieniete', K + kv * 0.066, (0.010, 0.010, 0.010), F['kupfer'], u=10, v=6))
    # climbing gaff on the inner calf: steel shank, two leather straps, spike by the instep
    inn = V(-sx, 0, 0); inn = (inn - s * s.dot(inn)).normalized()
    g0, g1 = K.lerp(A, 0.18) + inn * 0.058, A + inn * 0.050 + s * 0.04
    T.append(glied('gaff', [g0, g0.lerp(g1, 0.5) + inn * 0.004, g1], [(0.010, 0.004), (0.010, 0.004), (0.011, 0.005)], F['chrom'], inn, 6, 4.0, 'flach', 2))
    T.append(glied('sporn', [g1 - s * 0.01, g1 + s * 0.035 + kv * 0.030 + inn * 0.008], [(0.008, 0.005), (0.0015, 0.0015)], F['chrom'], inn, 6, 2.0, True, 1))
    for t in (0.26, 0.55):
        q = K.lerp(A, t) + hi * (0.010 if t < 0.4 else 0.004)
        T.append(ring_um('gaffriemen', q, s, (0.064 if t < 0.4 else 0.054), 0.006, 0.022, F['leder'], 18))
    if holster:                                                                       # holster loops for the lightning rod
        for t in (0.22, 0.52):
            q = P.lerp(K, t) + V(0, 0, 0)
            T.append(ring_um('halfter', q, (K - P).normalized(), 0.090 - 0.022 * t, 0.006, 0.026, F['leder'], 18))
    T += stiefel(A, s, dreh, F)
    return T, K


def blitzstab(G, d, F):
    """1930s lightning rod, tip down: copper pommel, leather grip, two insulator skirts, violet glass ball, copper spike."""
    d = Vector(d).normalized()
    a, b = G - d * 0.10, G + d * 0.50
    T = [stab('stab', a, b - d * 0.10, 0.011, F['kupfer'], 10),
         kugelform('knauf', a - d * 0.01, (0.019, 0.019, 0.019), F['kupfer'], u=12, v=8),
         stab('griff', a + d * 0.015, a + d * 0.130, 0.017, F['leder2'], 12, fase=0.003)]
    for h in (0.03, 0.06, 0.09, 0.12):
        T.append(ring_um('wicklung', a + d * h, d, 0.016, 0.003, 0.008, F['leder'], 12))
    for h in (0.150, 0.192):
        T.append(drehteil('isolator', [(0.011, -0.004), (0.028, 0.004), (0.032, 0.010), (0.022, 0.016), (0.011, 0.026)], a + d * h, d, F['keramik'], 18))
    T.append(kugelform('glaskugel', a + d * 0.330, (0.030, 0.030, 0.030), F['violett'], u=16, v=10))
    T.append(ring_um('kugelfassung', a + d * 0.298, d, 0.012, 0.004, 0.012, F['kupfer'], 12))
    T.append(ring_um('kugelfassung', a + d * 0.362, d, 0.012, 0.004, 0.012, F['kupfer'], 12))
    T.append(drehteil('spitze', [(0.0, -0.01), (0.016, 0.0), (0.012, 0.03), (0.0, 0.11)], b - d * 0.10, d, F['kupfer'], 12))
    q = d.orthogonal().normalized()
    for k in range(3):
        w = 2 * math.pi * k / 3
        r = q * math.cos(w) + d.cross(q) * math.sin(w)
        T.append(glied('zinke', [b - d * 0.085 + r * 0.012, b - d * 0.06 + r * 0.026, b - d * 0.02 + r * 0.028], [0.0048, 0.004, 0.0015], F['kupfer'], d, 6, 2.0, True, 1))
    return T, b + d * 0.01


# ------------------------------------------------------------------------------------------------ Assembly

def volta():
    F = farben()
    f0 = haltung(MITTE, BECKEN, BRUST, 0.98, 1.25, SCHUB)
    f = lambda p: f0(p) + V(0, 0, LIFT)
    Rc = Matrix.Rotation(RAD(BRUST[1]), 3, 'Z') @ Matrix.Rotation(RAD(BRUST[0]), 3, 'Y')
    brust = lambda p: MITTE + Rc @ (Vector(p) - MITTE) + SCHUB + V(0, 0, LIFT)
    R, sf = rumpf(F)
    verforme(R, f)
    S_r, S_l = f(V(-S0, 0.0, 1.355)), f(V(S0, 0.0, 1.355))
    # right fist on the hip, left hand raised and open with a ball of lightning
    Wr = f(V(-0.190, -0.030, 1.010))
    arm_r, E_r = arm(S_r, Wr, V(0.15, -0.55, -0.80), V(-1, 0.1, 0.05), 1, V(-1, 0.5, 0.1), F, (1.2, 1.4, 1.0), (0.6, 0.5, 0.3))
    Wl = brust(V(0.290, -0.225, 1.240))
    vl = Rc @ V(0.15, -0.95, 0.30)
    arm_l, E_l = arm(S_l, Wl, vl, Rc @ V(0.25, -0.15, -1), -1, V(0.8, 0.5, -0.6), F, (0.35, 0.45, 0.35), (0.3, 0.2, 0.1))
    print('Reichweite rechts %.3f  links %.3f (max 0.535)' % ((Wr - S_r).length, (Wl - S_l).length))
    ku = Wl + vl.normalized() * 0.075 + V(0, 0, 0.090)
    arm_l.append(kugelform('blitzkugel', ku, (0.040, 0.040, 0.040), F['violett'], u=16, v=10))
    arm_l.append(kugelform('blitzhof', ku, (0.026, 0.026, 0.026), F['kern'], u=12, v=8))
    for a, b in ((V(-0.06, -0.01, -0.05), V(0.0, 0.02, 0.09)), (V(0.06, 0.02, -0.04), V(-0.02, -0.03, 0.10)), (V(0.0, -0.06, -0.02), V(0.03, 0.05, 0.08)),
                 (V(-0.03, 0.05, 0.0), V(0.05, -0.03, 0.06))):
        z = [ku + a * 0.9, ku + a * 0.5 + V(0.014, -0.010, 0.012), ku + a.lerp(b, 0.5) * 0.7 + V(-0.012, 0.012, 0.0), ku + b * 0.6 + V(0.010, 0, -0.012), ku + b * 0.95]
        arm_l.append(glied('bogen', z, [0.0050, 0.0045, 0.0040, 0.0034, 0.0022], F['kern'], (0, 0, 1), 5, 2.0, True, 1))
    K, schaedel = kopf(F, AUGE)
    kf = drehung(f(HALS), (8.0, 4.0, 3.0), 'ZYX')
    verforme(K, lambda p: kf(f(p)))
    P_r, P_l = f(V(-0.085, 0.0, 0.87)), f(V(0.085, 0.0, 0.87))
    bein_r, K_r = bein(P_r, V(-0.078, 0.012, 0.098), V(0, -1, 0), -6, F, holster=True)
    bein_l, K_l = bein(P_l, V(0.172, -0.118, 0.104), V(0.35, -1, 0), 22, F)
    # lightning rod in the holster on the outside of the right thigh, spike down
    G = P_r + (K_r - P_r) * 0.10 + V(-0.098, 0.014, 0.0)
    waffe, mpos = blitzstab(G, (K_r + V(-0.080, 0.03, 0.0)) - G, F)
    T = {'rumpf': R, 'kopf': K, 'arm_r': arm_r, 'arm_l': arm_l, 'bein_r': bein_r, 'bein_l': bein_l}
    gel = {'rumpf': f(V(0, 0, 0.95)), 'kopf': f(HALS), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r, 'waffe': G}
    alle = [o for l in list(T.values()) + [waffe] for o in l]
    backe(alle)
    oben = max(v.co.z for o in alle for v in o.data.vertices)
    hoehe = SCHAEDEL * oben / max(v.co.z for v in schaedel.data.vertices)
    w, o = glieder('volta', T, gel, waffe, mpos, hoehe)
    return w, o, [(s[0] + LIFT,) + tuple(s[1:]) for s in ST]
