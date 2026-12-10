"""Granit, "The Bulwark" (#ff8a2a): Hafenarbeiter aus Lighthaven. Wattierte Jacke, offene orange Warnweste mit
Reflexstreifen, Schulterpanzer, Schutzhelm mit Gehörschutz und hochgeschobener Schutzbrille, Gesicht mit Vollbart.
Fäuste aus Basalt (echte Hände mit Knöcheln und Daumen) mit Steinstulpen, Glutrissen und Rune, Ladekette quer über
der Brust mit Lasthaken an der linken Hüfte, drei Sprengladungen am Gürtel, Schildgeber mit Waben auf dem Rücken. ~2.05 m.
Haltung: Standbein links, rechte Faust vor der Brust erhoben, linke Faust tief an der Hüfte, Brust zur Linken gedreht.
Aufbau wie Funke (helden.py): rumpf -> kopf, arm_l, arm_r; bein_l, bein_r. Keine Waffe: die Fäuste sind die Waffe.
"""
import math, random
import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import mat
import helden_teile as H
from helden_teile import V, RAD, loft, band, auf_rumpf, strang, riemen, ellbogen, kurve, _se, stab, rohr, prisma, huelle, an, weich, glieder
from helden_form import glied, klotz, schale, kugelform, fein, huellring, verforme, haltung, drehung, gesicht, hand

ST = [   # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.86, 0, 0.020, 0.236, 0.172, 0.192, 2.3), (0.93, 0, 0.012, 0.248, 0.186, 0.200, 2.3), (1.02, 0, 0.004, 0.236, 0.188, 0.188, 2.2),
    (1.12, 0, -0.012, 0.258, 0.214, 0.188, 2.2), (1.24, 0, -0.028, 0.312, 0.252, 0.202, 2.25), (1.35, 0, -0.034, 0.352, 0.268, 0.212, 2.3),
    (1.45, 0, -0.026, 0.366, 0.252, 0.212, 2.3), (1.54, 0, -0.010, 0.334, 0.218, 0.202, 2.3), (1.61, 0, 0.004, 0.252, 0.168, 0.168, 2.2),
    (1.655, 0, 0.012, 0.140, 0.118, 0.120, 2.1), (1.68, 0, 0.014, 0.080, 0.080, 0.080, 2.0)]
HUT = [
    (1.855, 0, -0.004, 0.128, 0.140, 0.150, 2.3), (1.900, 0, -0.004, 0.130, 0.142, 0.152, 2.3), (1.950, 0, 0.000, 0.116, 0.128, 0.136, 2.2),
    (1.990, 0, 0.004, 0.082, 0.092, 0.098, 2.1), (2.010, 0, 0.006, 0.030, 0.036, 0.040, 2.0)]
MITTE, SCHUB = V(0, 0, 1.05), V(0.020, 0, 0)
BECKEN, BRUST = (-4.0, 4.0), (3.0, 9.0)
AUGE, HALS = V(0, -0.012, 1.800), V(0, 0.006, 1.655)
S0 = 0.36


def farben():
    return dict(anzug=mat('matt', '2e3440'), anzug2=mat('matt', '232831'), weste=mat('matt', 'ff8a2a'), orange=mat('lack', 'ff8a2a'),
                silber=mat('lack', 'dfe3e8'), panzer=mat('panzer', '4a515a'), dunkel=mat('panzer', '2b2e33'), stahl=mat('metall', '8f969e'),
                stein=mat('matt', '3b3632'), platte=mat('matt', '6a625c'), finger=mat('matt', '5a534d'), glut=mat('leucht', 'ff5a14'), licht=mat('leucht', 'ffa040'),
                gurt=mat('gummi', '1a1b1d'), stiefel=mat('gummi', '1d1f22'), sohle=mat('gummi', '111214'), haut=mat('matt', '9c6a4a'),
                bart=mat('matt', '3a2f2a'), glas=mat('glas', '1a0f08'), auge=mat('matt', '1c120c'), weiss=mat('matt', 'e4dcd0'),
                braue=mat('matt', '2a201b'), lippe=mat('matt', '7a4a3a'))


# ------------------------------------------------------------------------------------------------ Bausteine

def fels(name, mitte, laengs, aussen, L, B, D, material, saat):
    """Kantige Steinplatte: konvexe Hülle einer verwackelten, nach außen verjüngten Kiste."""
    r = random.Random(saat)
    l = Vector(laengs).normalized(); a = Vector(aussen); a = (a - l * a.dot(l)).normalized(); q = l.cross(a)
    pts = []
    for h, s in ((0.0, 1.0), (D, 0.62)):
        for i in (-1, -0.2, 1):
            for k in (-1, 1):
                j = lambda e: e * (1 + r.uniform(-0.18, 0.18))
                pts.append(Vector(mitte) + l * j(i * L / 2) * s + q * j(k * B / 2) * s + a * (h + r.uniform(-0.25, 0.25) * D))
    return weich(huelle(name, pts, material, 0.006), 24)


def riss(name, pts, F, r=0.0055):
    return strang(name, pts, [r] * len(pts), F['glut'], (0, 0, 1), 5, kappen='flach', winkel=80)


def ring(name, mitte, l, q, L, B, r, material, k=10, m=5):
    """Kettenglied: geschlossener Ring (Stadion L x B außen, Drahtradius r) in der Ebene l-q."""
    l = Vector(l).normalized(); q = Vector(q); q = (q - l * q.dot(l)).normalized(); n = l.cross(q)
    bm = bmesh.new()
    ringe = []
    for i in range(k):
        w = 2 * math.pi * (i + 0.5) / k
        cu, su = _se(math.cos(w), math.sin(w), 2.6)
        c = Vector(mitte) + l * (L / 2 - r) * cu + q * (B / 2 - r) * su
        rad = (l * cu * (B / 2 - r) + q * su * (L / 2 - r)).normalized()
        ringe.append([bm.verts.new(c + rad * r * math.cos(2 * math.pi * j / m) + n * r * math.sin(2 * math.pi * j / m)) for j in range(m)])
    for i in range(k):
        a, b = ringe[i], ringe[(i + 1) % k]
        for j in range(m):
            bm.faces.new((a[j], b[j], b[(j + 1) % m], a[(j + 1) % m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return weich(H._obj(name, bm, material), 60)


def entlang(pts, schritt, teil=8):
    d = kurve(pts, teil)
    s = [0.0]
    for a, b in zip(d[:-1], d[1:]):
        s.append(s[-1] + (b - a).length)
    out, z, i = [], schritt / 2, 0
    while z < s[-1]:
        while s[i + 1] < z:
            i += 1
        t = (z - s[i]) / (s[i + 1] - s[i])
        out.append((d[i].lerp(d[i + 1], t), (d[i + 1] - d[i]).normalized()))
        z += schritt
    return out


def krempe(m):
    """Helmkrempe: vorn ein Schirm, an den Seiten schmal."""
    bm = bmesh.new()
    k = 32
    iv, av = [], []
    for i in range(k):
        w = 2 * math.pi * (i + 0.5) / k
        c, s = math.cos(w), math.sin(w)
        vorn = max(-s, 0)
        ri = (0.128 * c, -0.004 + (0.150 if s > 0 else 0.140) * s)
        weit = 0.016 + 0.060 * vorn ** 2 + 0.012 * max(s, 0)
        ra = (ri[0] + c * weit, ri[1] + s * weit)
        z = 1.855 - 0.014 * vorn ** 2
        iv.append([bm.verts.new((ri[0], ri[1], 1.855 + d)) for d in (0.0, 0.012)])
        av.append([bm.verts.new((ra[0], ra[1], z + d)) for d in (0.0, 0.010)])
    for i in range(k):
        j = (i + 1) % k
        a, b, c_, d = iv[i], iv[j], av[j], av[i]
        bm.faces.new((a[1], b[1], c_[1], d[1]))
        bm.faces.new((d[0], c_[0], b[0], a[0]))
        bm.faces.new((d[1], c_[1], c_[0], d[0]))
    H.W._fase(bm, 0.003, 30)
    return H.weich(H._obj('krempe', bm, m), 50)


def streifen(name, a, b, r, F, ecken=16):
    a, b = Vector(a), Vector(b)
    m, d = (a + b) / 2, (b - a) * 0.17
    return [glied(name, [a, b], [r + 0.005, r + 0.005], F['orange'], (0, -1, 0), ecken, 2.0, 'flach', 1),
            glied(name, [m - d, m + d], [r + 0.008, r + 0.008], F['silber'], (0, -1, 0), ecken, 2.0, 'flach', 1)]


# ------------------------------------------------------------------------------------------------ Rumpf

def kette(F, sf):
    """Ladekette als Schärpe: rechte Schulter -> quer über die Brust -> Ring an der linken Hüfte -> über den Rücken zurück."""
    vorn = [auf_rumpf(sf, x, z, True, 0.046 if z < 1.27 else 0.060)[0] for x, z in
            ((0.262, 0.985), (0.22, 1.05), (0.12, 1.16), (0.01, 1.28), (-0.09, 1.40), (-0.17, 1.52), (-0.215, 1.60))]
    hinten = [auf_rumpf(sf, x, z, False, 0.040)[0] for x, z in ((-0.215, 1.60), (-0.15, 1.50), (-0.03, 1.35), (0.10, 1.20), (0.21, 1.06), (0.262, 0.985))]
    Ri = V(0.318, 0.0, 0.955)
    pts = [Ri + V(-0.01, -0.07, 0.02)] + vorn + [V(-0.222, 0.006, 1.690)] + hinten + [Ri + V(-0.01, 0.07, 0.02)]
    T = []
    for i, (p, t) in enumerate(entlang(pts, 0.062)):
        nrm = p - V(0, 0, min(max(p.z, 0.9), 1.5)); nrm = (nrm - t * nrm.dot(t)).normalized()
        q = t.cross(nrm) if i % 2 == 0 else nrm
        T.append(ring('kette', p, t, q, 0.100, 0.062, 0.0105, F['stahl'], 10, 5))
    T.append(ring('hueftring', Ri, (0, 1, 0), (0, 0, 1), 0.13, 0.13, 0.014, F['stahl'], 14, 6))
    o = Ri + V(0.0, 0.0, -0.066)
    T += [ring('oese', o + V(0, 0, -0.012), (0, 0, 1), (1, 0, 0), 0.075, 0.058, 0.011, F['stahl'], 10, 5),
          stab('wirbel', o + V(0, 0, -0.048), o + V(0, 0, -0.078), 0.024, F['dunkel'], 10, fase=0.004)]
    j = [o + V(0, 0, -0.07), o + V(0, 0.004, -0.13), o + V(0, -0.012, -0.19), o + V(0, -0.058, -0.215), o + V(0, -0.098, -0.19), o + V(0, -0.108, -0.145)]
    T.append(glied('haken', j, [(0.026, 0.018), (0.032, 0.017), (0.032, 0.015), (0.028, 0.013), (0.022, 0.011), (0.014, 0.008)], F['orange'], (1, 0, 0), 12, 2.3, True, 3))
    T.append(klotz('sicherung', (0.10, 0.012, 0.007), o + V(0, -0.052, -0.118), V(0, -1, -0.45), V(1, 0, 0), F['stahl'], 0.003))
    return T


def ruecken(F, sf):
    """Schildgeber auf dem Rücken: sechseckige Platte mit leuchtenden Waben; drei Sprengladungen am Gürtel."""
    T = []
    p, n = auf_rumpf(sf, 0.0, 1.36, False, 0.012)
    hx = lambda r: [(r * math.cos(RAD(60 * i + 30)), r * math.sin(RAD(60 * i + 30))) for i in range(6)]
    za = V(1, 0, 0).cross(n)
    T.append(an(prisma('schildgeber', hx(0.150), 0.060, F['panzer'], 0.012, skal=0.86), p + n * 0.030, (1, 0, 0), za))
    T.append(an(prisma('geberfeld', hx(0.105), 0.056, F['dunkel'], 0.004), p + n * 0.034, (1, 0, 0), za))
    for dx, dz in [(0, 0)] + [(0.052 * math.cos(RAD(60 * i)), 0.052 * math.sin(RAD(60 * i))) for i in range(6)]:
        T.append(an(prisma('wabe', hx(0.024), 0.060, F['licht']), p + n * 0.036 + V(dx, 0, dz), (1, 0, 0), za))
    for sx in (-1, 1):
        x = sx * 0.13
        T.append(riemen('trageriemen', [auf_rumpf(sf, x, z, False, 0.014)[0] for z in (1.22, 1.45, 1.58)] + [V(x * 1.05, 0.004, 1.666)] +
                        [auf_rumpf(sf, x * 1.05, z, True, 0.018)[0] for z in (1.58, 1.52)], 0.05, 0.012, F['gurt'], V(0, 0, 1.3), 3))
    for x in (-0.20, -0.07, 0.06):
        p, n = auf_rumpf(sf, x, 0.99, False, 0.056)
        T.append(glied('ladung', [p + V(0, 0, -0.07), p + V(0, 0, 0.07)], [0.042, 0.042], F['dunkel'], (0, 1, 0), 14, 2.0, 'flach', 1))
        for dz in (-0.075, 0.062):
            T.append(glied('ladungskappe', [p + V(0, 0, dz), p + V(0, 0, dz + 0.016)], [0.046, 0.046], F['orange'], (0, 1, 0), 14, 2.0, 'flach', 1))
        T.append(stab('zuender', p + V(0, 0, 0.078), p + V(0, 0, 0.096), 0.016, F['licht'], 8))
    return T


def rumpf(F):
    sf = fein(ST, 2)
    j = loft('jacke', sf, F['anzug'], 32, winkel=70)
    for q in j.data.vertices:                         # Brustmuskeln und Bauch unter der Jacke
        x, y, z = q.co
        if y < 0:
            v = min(1.0, -y / 0.12)
            q.co.y -= 0.030 * math.exp(-((abs(x) - 0.135) / 0.090) ** 2 - ((z - 1.40) / 0.080) ** 2) * v
            q.co.y -= 0.016 * math.exp(-(x / 0.12) ** 2 - ((z - 1.13) / 0.08) ** 2) * v
    R = [j]
    # offene Warnweste: vorn eine Lücke, zwei Reflexstreifen
    ws = [(z, cx, cy, rx + 0.016, yv + 0.016, yh + 0.016, n, 13) for z, cx, cy, rx, yv, yh, n in sf if 1.10 <= z <= 1.60]
    R.append(huellring('weste', ws, 0.014, F['weste'], 32, 0.005))
    for z in (1.22, 1.44):
        a = [s for s in ws if s[0] <= z][-1]
        R.append(huellring('streifen', [(z, *a[1:3], a[3] + 0.010, a[4] + 0.010, a[5] + 0.010, a[6], 13.5), (z + 0.036, *a[1:3], a[3] + 0.010, a[4] + 0.010, a[5] + 0.010, a[6], 13.5)],
                           0.008, F['silber'], 32, 0))
    R.append(band('guertel', sf, 0.95, 1.035, 0.026, F['gurt'], 32))
    p, n = auf_rumpf(sf, 0.0, 0.992, True, 0.034)
    R.append(klotz('schnalle', (0.11, 0.018, 0.07), p, (1, 0, 0), (0, 0, 1), F['stahl'], 0.008))
    kr = [(1.60, 0, 0.012, 0.190, 0.140, 0.150, 2.2, 22), (1.66, 0, 0.012, 0.150, 0.120, 0.130, 2.2, 26), (1.705, 0, 0.012, 0.150, 0.124, 0.134, 2.2, 32)]
    R.append(huellring('kragen', fein(kr, 2), 0.020, F['anzug2'], 24, 0.006))
    leiste = [auf_rumpf(sf, 0.0, z, True, 0.0)[0] for z in (1.07, 1.20, 1.33, 1.46, 1.56, 1.62)]
    R.append(riemen('leiste', leiste, 0.060, 0.018, F['anzug2'], V(0, 0.1, 1.3), 2))
    return R + kette(F, sf) + ruecken(F, sf), sf


# ------------------------------------------------------------------------------------------------ Glieder

def polster(sx, S, F):
    X, Y, Z = V(sx, 0, 0.32), V(0, 1, 0), V(-sx * 0.32, 0, 1)
    c = S + V(sx * 0.010, 0.0, 0.0)
    T = [schale('polster', c, (X, Y, Z), (0.150, 0.172, 0.140), (-82, 82), (-40, 88), 0.022, F['panzer'], 6, 4),
         schale('polsterrand', c + X.normalized() * 0.004, (X, Y, Z), (0.1735, 0.1955, 0.1635), (-80, 80), (-30, -20), 0.008, F['orange'], 14, 1, 0)]
    od = X.normalized(); m = c + od * 0.170 + Z.normalized() * 0.03
    hx = lambda r: [(r * math.cos(RAD(60 * i)), r * math.sin(RAD(60 * i))) for i in range(6)]
    T.append(an(prisma('plakette', hx(0.050), 0.030, F['dunkel'], 0.004), m, V(0, 1, 0), V(0, 1, 0).cross(od)))
    T.append(an(prisma('plakettenfeld', hx(0.033), 0.034, F['orange'], 0.003), m, V(0, 1, 0), V(0, 1, 0).cross(od)))
    return T


def arm(S, Wg, vor, ruecken, seite, pol, F, saat):
    E = ellbogen(S, Wg, 0.35, 0.33, pol)
    u, f = (E - S).normalized(), (Wg - E).normalized()
    T = [kugelform('schulter', S, (0.112, 0.112, 0.112), F['anzug'], u=16, v=10),
         glied('oberarm', [S, S.lerp(E, 0.45), E], [(0.112, 0.108), (0.108, 0.100), (0.088, 0.086)], F['anzug'], (0, -1, 0), 16),
         kugelform('ellbogen', E, (0.088, 0.088, 0.088), F['anzug'], u=14, v=8)]
    T += streifen('reflex', S + u * 0.20, S + u * 0.25, 0.100, F)
    # Steinstulpe vom Ellbogen bis über das Handgelenk, Steinplatten mit Glutrissen, Metallband
    a, b = E + f * 0.03, Wg + f * 0.02
    o = Vector(ruecken); o = (o - f * o.dot(f)).normalized()
    sr = lambda t: 0.098 + 0.054 * t - 0.068 * t * t               # Stulpe: bauchig, zum Handgelenk enger als die Faust
    T.append(glied('stulpe', [a, a.lerp(b, 0.5), b], [(sr(0), sr(0) * 0.96), (sr(0.5), sr(0.5) * 0.95), (sr(1), sr(1) * 0.95)], F['stein'], o, 12, 2.2))
    for i, (t, w, L) in enumerate(((0.22, -0.5, 0.15), (0.52, 0.4, 0.17), (0.78, -0.2, 0.13))):
        rad = sr(t)
        ax = Matrix.Rotation(w, 3, f) @ o
        T.append(fels('fels', a.lerp(b, t) + ax * (rad - 0.012), f, ax, L, 0.11, 0.045, F['platte'], 7 * i + saat))

    def auf(t, w, dr=0.003):
        return a.lerp(b, t) + (Matrix.Rotation(w, 3, f) @ o) * (sr(t) + dr)
    zr = random.Random(11 + saat)
    for w0 in (1.15, -1.2, 2.6):
        w, pts = w0, []
        for k in range(8):
            w += zr.uniform(-0.22, 0.22)
            pts.append((0.04 + 0.9 * k / 7, w))
        T.append(riss('riss', [auf(t, w) for t, w in pts], F, 0.0058 if w0 != 2.6 else 0.0045))
        k0 = zr.randint(2, 4); t, w = pts[k0]; d = zr.choice((-1, 1))
        T.append(riss('riss', [auf(t, w), auf(t + 0.07, w + d * 0.28), auf(t + 0.12, w + d * 0.36 + zr.uniform(-0.1, 0.1))], F, 0.0042))
    T.append(glied('band', [Wg - f * 0.050, Wg - f * 0.018], [0.094, 0.094], F['dunkel'], o, 16, 2.0, 'flach', 1))
    # Basaltfaust: Finger eingerollt, Daumen quer, Knöchelsteine, Rune auf dem Handrücken
    Hh, kn = hand(Wg, vor, ruecken, seite, F['stein'], 1.75, (1.45, 1.65, 1.15), 0.0, (0.9, 0.8, 0.4), 0.0100, 8)
    for h in Hh:                                                  # Finger heller als Handteller: die Faust liest sich als Hand
        if h.name.startswith(('finger', 'daumen', 'handteller')):
            h.data.materials[0] = F['finger']
    T += Hh
    X = Vector(vor).normalized(); Z = (o - X * o.dot(X)).normalized()
    for k in kn:
        T.append(klotz('knoechel', (0.030, 0.034, 0.020), k + Z * 0.016 + X * 0.008, Z.cross(X), (X + Z).normalized(), F['platte'], 0.006))
    rp = Wg + X * 0.075 + Z * 0.030
    T.append(an(prisma('runenrand', [(0.038 * math.cos(RAD(60 * i)), 0.038 * math.sin(RAD(60 * i))) for i in range(6)], 0.010, F['dunkel'], 0.002), rp, X, X.cross(Z)))
    T.append(an(prisma('rune', [(0.026 * math.cos(RAD(60 * i)), 0.026 * math.sin(RAD(60 * i))) for i in range(6)], 0.014, F['licht']), rp, X, X.cross(Z)))
    km = sum(kn, Vector()) / len(kn)                               # Glutkern in der Faust, leuchtet durch die Fingerfugen
    T.append(kugelform('glutkern', km - X * 0.022 - Z * 0.034, (0.020, 0.042, 0.018), F['glut'], (X, Z.cross(X), Z), 12, 8))
    for i, k in enumerate(kn):                                    # Glutadern von der Rune zu den Knöcheln
        e = k + Z * 0.020 + X * 0.004
        m = rp.lerp(e, 0.5) + Z * 0.008 + (e - rp).cross(Z).normalized() * (0.006 if i % 2 else -0.006)
        T.append(riss('ader', [rp + (e - rp).normalized() * 0.036 + Z * 0.006, m, e], F, 0.0042))
    return T, E


def stiefel(A, achse, dreh, F):
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    pfad = lambda ts: [B + fw * t + V(0, 0, h) for t, h in ts]
    T = [glied('stiefel', pfad(((-0.09, 0.100), (0.03, 0.105), (0.13, 0.085), (0.21, 0.068))), [(0.082, 0.078), (0.088, 0.082), (0.090, 0.062), (0.078, 0.046)],
               F['stiefel'], (0, 0, 1), 16, 2.6, True, 3),
         glied('sohle', pfad(((-0.105, 0.026), (0.03, 0.026), (0.14, 0.026), (0.235, 0.026))), [(0.090, 0.026), (0.096, 0.026), (0.098, 0.026), (0.084, 0.026)],
               F['sohle'], (0, 0, 1), 14, 3.0, True, 3),
         schale('stahlkappe', B + fw * 0.165 + V(0, 0, 0.045), (fw, R @ V(1, 0, 0), V(0, 0, 1)), (0.066, 0.088, 0.060), (-80, 80), (0, 75), 0.012, F['panzer'], 6, 3)]
    top = A - achse * 0.25
    T.append(glied('schaft', [V(A.x, A.y + 0.012, 0.08), A - achse * 0.12, top], [0.098, 0.092, 0.100], F['stiefel'], fw, 16, 2.0, 'flach'))
    T.append(glied('schaftrand', [top + achse * 0.012, top - achse * 0.008], [0.108, 0.108], F['sohle'], fw, 16, 2.0, 'flach', 1))
    return T


def bein(P, A, pol, dreh, F):
    K = ellbogen(P, A, 0.43, 0.43, pol)
    s = (A - K).normalized()
    hi = (V(0, 1, 0) - s * s.dot(V(0, 1, 0))).normalized()            # Wade nach hinten
    T = [glied('schenkel', [P + V(0, 0, 0.05), P.lerp(K, 0.2), P.lerp(K, 0.5), P.lerp(K, 0.82), K],
               [(0.146, 0.142), (0.148, 0.144), (0.126, 0.122), (0.100, 0.098), (0.092, 0.092)], F['anzug'], (0, -1, 0), 18),
         glied('schienbein', [K, K.lerp(A, 0.22) + hi * 0.016, K.lerp(A, 0.48) + hi * 0.010, K.lerp(A, 0.74)],
               [(0.094, 0.094), (0.112, 0.116), (0.096, 0.098), (0.080, 0.080)], F['anzug'], (0, -1, 0), 18, 2.0, 'flach')]
    kv = (V(0, -1, 0) - s * s.dot(V(0, -1, 0))).normalized()
    T.append(schale('knie', K + kv * 0.028, (kv, s.cross(kv), -s), (0.070, 0.085, 0.100), (-70, 70), (-60, 65), 0.020, F['panzer'], 6, 4))
    T += streifen('reflex', K.lerp(A, 0.50), K.lerp(A, 0.60), 0.094, F)
    T += stiefel(A, s, dreh, F)
    return T


# ------------------------------------------------------------------------------------------------ Kopf

def kopf(F):
    c = AUGE
    T, st = gesicht(c, F, 1.04, 1.12, 0.10, True, 0.0, 1.0)
    T.append(glied('hals', [V(0, 0.024, 1.60), V(0, 0.016, 1.68), V(0, 0.006, c.z - 0.075)], [0.078, 0.076, 0.070], F['haut'], (0, -1, 0), 16, 2.0, 'flach'))
    T.append(loft('helm', fein(HUT, 2), F['orange'], 32, winkel=60))
    T.append(band('helmrand', HUT, 1.858, 1.874, 0.004, F['dunkel'], 32))
    kamm = [V(0, -0.142, 1.875), V(0, -0.120, 1.950), V(0, -0.050, 2.008), V(0, 0.040, 2.014), V(0, 0.120, 1.962), V(0, 0.152, 1.880)]
    T.append(riemen('kamm', kamm, 0.046, 0.014, F['orange'], V(0, 0.0, 1.80)))
    T.append(krempe(F['orange']))
    p = V(0, -0.148, 1.925)                    # Plakette: Sechseck mit Glut
    hx = lambda r: [(r * math.cos(RAD(60 * i)), r * math.sin(RAD(60 * i))) for i in range(6)]
    T.append(an(prisma('plakette', hx(0.022), 0.008, F['dunkel'], 0.002), p, (-1, 0, 0), (0, 0.35, 1)))
    T.append(an(prisma('plakettenlicht', hx(0.012), 0.010, F['licht']), p + V(0, -0.001, 0), (-1, 0, 0), (0, 0.35, 1)))
    # Schutzbrille hochgeschoben auf den Helmrand, Gehörschutz an den Seiten
    for s in (-1, 1):
        n = V(s * 0.30, -1, 0.55).normalized(); g = V(s * 0.044, -0.150, 1.880)
        T.append(klotz('fassung', (0.066, 0.046, 0.014), g - n * 0.002, V(1, s * 0.30, 0), n, F['gurt'], 0.007))
        T.append(klotz('glas', (0.054, 0.034, 0.010), g + n * 0.004, V(1, s * 0.30, 0), n, F['glas'], 0.006))
        T.append(klotz('glutlinie', (0.044, 0.006, 0.004), g + n * 0.0095 + V(0, 0, 0.004), V(1, s * 0.30, 0), n, F['licht'], 0.002))
        c0 = V(s * 0.098, -0.004, 1.800)
        T.append(stab('kissen', c0, c0 + V(s * 0.016, 0, 0), 0.050, F['gurt'], 16, fase=0.004))
        T.append(glied('kapsel', [c0 + V(s * 0.014, 0, 0), c0 + V(s * 0.058, 0, 0)], [(0.054, 0.054), (0.046, 0.046)], F['orange'], (0, 1, 0), 16, 2.0, True, 1))
        T.append(stab('buegel', c0 + V(s * 0.036, 0, 0.045), c0 + V(s * 0.034, 0.0, 0.075), 0.011, F['dunkel'], 8))
    T.append(klotz('steg', (0.026, 0.014, 0.012), V(0, -0.156, 1.884), (1, 0, 0), (0, -1, 0.55), F['gurt'], 0.004))
    return T


# ------------------------------------------------------------------------------------------------ Zusammenbau

def granit():
    F = farben()
    f = haltung(MITTE, BECKEN, BRUST, 1.05, 1.40, SCHUB)
    Rc = Matrix.Rotation(RAD(BRUST[1]), 3, 'Z') @ Matrix.Rotation(RAD(BRUST[0]), 3, 'Y')
    brust = lambda p: MITTE + Rc @ (Vector(p) - MITTE) + SCHUB
    R, sf = rumpf(F)
    for sx in (-1, 1):
        R += polster(sx, V(sx * S0, 0.0, 1.52), F)
    verforme(R, f)
    S_r, S_l = f(V(-S0, 0.0, 1.52)), f(V(S0, 0.0, 1.52))
    Wr = brust(V(-0.17, -0.33, 1.22))
    arm_r, _ = arm(S_r, Wr, V(0.10, -0.15, 0.98), V(-0.41, 0.91, 0.0), 1, V(-0.7, 0.3, -1), F, 0)   # Fingerseite zur Kamera
    Wl = brust(V(0.46, -0.10, 1.06))
    arm_l, _ = arm(S_l, Wl, Rc @ V(0.10, -0.25, -1), Rc @ V(1, 0.1, 0), -1, V(0.5, 1, 0), F, 3)
    print('Reichweite rechts %.3f  links %.3f (max 0.68)' % ((Wr - S_r).length, (Wl - S_l).length))
    K = kopf(F)
    kf = drehung(f(HALS), (10.0, -3.0, 0.0), 'ZYX')
    verforme(K, lambda p: kf(f(p)))
    P_r, P_l = f(V(-0.15, 0.0, 0.95)), f(V(0.15, 0.0, 0.95))
    T = {'rumpf': R, 'kopf': K, 'arm_r': arm_r, 'arm_l': arm_l,
         'bein_r': bein(P_r, V(-0.27, -0.12, 0.108), V(-0.3, -1, 0), -20, F), 'bein_l': bein(P_l, V(0.17, 0.012, 0.100), V(0, -1, 0), 8, F)}
    gel = {'rumpf': f(V(0, 0, 1.0)), 'kopf': f(HALS), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r}
    w, o = glieder('granit', T, gel, None, None, 2.05)
    return w, o, ST
