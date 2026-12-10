"""Granit, "The Bulwark" (#ff8a2a): Hafenarbeiter aus Lighthaven. Wattierte Jacke, orange Warnweste mit Brustpanzer,
Schulterpanzer, Schutzhelm mit Gehörschutz und Schutzbrille, Fäuste aus Basalt mit Glutrissen und Rune (wie in heldenbild.js),
Ladekette quer über der Brust mit Lasthaken an der linken Hüfte, drei Sprengladungen am Gürtel (Kontrollierte Sprengung),
Schildgeber mit Waben auf dem Rücken. ~2.05 m.
Aufbau wie Funke (helden.py): rumpf -> kopf, arm_l, arm_r; bein_l, bein_r. Keine Waffe: die Fäuste sind die Waffe.
"""
import math, random
import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import mat, kugel
import helden_teile as H
from helden_teile import (V, RAD, loft, band, auf_rumpf, strang, riemen, schale, faust, ellbogen, kurve, backe, _se,
                          kasten, prisma, stab, rohr, ball, huelle, glied, an, weich, glieder, stiefel, reflex)

ST = [   # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.86, 0, 0.020, 0.240, 0.175, 0.195, 2.4),
    (0.93, 0, 0.012, 0.262, 0.195, 0.210, 2.5),
    (1.02, 0, 0.004, 0.262, 0.205, 0.200, 2.4),
    (1.12, 0, -0.012, 0.285, 0.230, 0.195, 2.5),
    (1.24, 0, -0.028, 0.325, 0.262, 0.205, 2.6),
    (1.35, 0, -0.034, 0.360, 0.275, 0.215, 2.7),
    (1.45, 0, -0.026, 0.370, 0.258, 0.215, 2.8),
    (1.54, 0, -0.010, 0.340, 0.222, 0.205, 2.8),
    (1.61, 0, 0.004, 0.260, 0.172, 0.172, 2.5),
    (1.655, 0, 0.012, 0.145, 0.120, 0.122, 2.2),
]
HUT = [
    (1.855, 0, -0.004, 0.128, 0.140, 0.150, 2.3),
    (1.900, 0, -0.004, 0.130, 0.142, 0.152, 2.3),
    (1.950, 0, 0.000, 0.116, 0.128, 0.136, 2.2),
    (1.990, 0, 0.004, 0.082, 0.092, 0.098, 2.1),
    (2.010, 0, 0.006, 0.030, 0.036, 0.040, 2.0),
]


def farben():
    return dict(anzug=mat('matt', '2e3440'), anzug2=mat('matt', '232831'), weste=mat('matt', 'ff8a2a'), orange=mat('lack', 'ff8a2a'),
                silber=mat('lack', 'dfe3e8'), band=mat('lack', 'ff8a2a'), panzer=mat('panzer', '4a515a'), dunkel=mat('panzer', '2b2e33'),
                stahl=mat('metall', '8f969e'), stein=mat('matt', '3b3632'), platte=mat('matt', '6a625c'), glut=mat('leucht', 'ff5a14'),
                licht=mat('leucht', 'ffa040'), gurt=mat('gummi', '1a1b1d'), stiefel=mat('gummi', '1d1f22'), sohle=mat('gummi', '111214'),
                haut=mat('matt', '9c6a4a'), bart=mat('matt', '3a2f2a'), glas=mat('glas', '1a0f08'))


# ------------------------------------------------------------------------------------------------ Bausteine

def fels(name, mitte, laengs, aussen, L, B, D, material, saat):
    """Kantige Steinplatte: konvexe Hülle einer verwackelten, nach außen verjüngten Kiste (flach schattiert)."""
    r = random.Random(saat)
    l = Vector(laengs).normalized(); a = Vector(aussen); a = (a - l * a.dot(l)).normalized(); q = l.cross(a)
    pts = []
    for h, s in ((0.0, 1.0), (D, 0.62)):
        for i in (-1, -0.2, 1):
            for k in (-1, 1):
                j = lambda e: e * (1 + r.uniform(-0.18, 0.18))
                pts.append(Vector(mitte) + l * j(i * L / 2) * s + q * j(k * B / 2) * s + a * (h + r.uniform(-0.25, 0.25) * D))
    return weich(huelle(name, pts, material, 0.004), 14)


def riss(name, pts, F, r=0.0055):
    """Glühender Riss: dünner Strang ohne Glättung."""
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
    """Punkte und Tangenten im Abstand 'schritt' entlang einer Catmull-Rom-Kurve."""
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


# ------------------------------------------------------------------------------------------------ Glieder

def bein(sx, F, vor):
    P = V(sx * 0.150, 0, 0.95); K = V(sx * 0.190, -0.03 + vor * 0.55, 0.53); U = V(sx * 0.212, 0.012 + vor * 0.85, 0.36)
    T = [strang('schenkel', [P + V(0, 0, 0.02), P.lerp(K, 0.45) + V(sx * 0.012, -0.008, 0), K], [(0.146, 0.142), (0.134, 0.13), (0.108, 0.106)],
                F['anzug'], (0, -1, 0), 16),
         strang('schienbein', [K, K.lerp(U, 0.4) + V(0, 0.008, 0), U], [(0.108, 0.106), (0.116, 0.114), (0.100, 0.098)], F['anzug'], (0, -1, 0), 16)]
    kn = (K - P).normalized(); vo = (V(0, -1, 0) - kn * kn.dot(V(0, -1, 0))).normalized()
    T.append(schale('knie', K + vo * 0.094 + V(0, 0, 0.02), vo, kn.cross(V(0, -1, 0)), (0.17, 0.14, 0.034), F['panzer'], 0.009))
    T += reflex('reflex', [K.lerp(U, 0.50), K.lerp(U, 0.66)], (0.113, 0.110), F, (0, -1, 0))
    T.append(kasten('tasche', (0.035, 0.13, 0.15), (sx * 0.296, 0.0 + vor * 0.3, 0.74), F['anzug2'], 0.01))
    st = stiefel(sx * 0.212, F, 1.28, 0.30)
    st.append(an(kasten('stahlkappe', (0.15, 0.10, 0.018), (0, 0, 0), F['panzer'], 0.007, oben=(0.78, 0.6)),
                 V(sx * 0.212, -0.246, 0.098), (1, 0, 0), (0, -0.8, 0.6)))
    for o in st:
        o.location.y += vor
    return T + st, P


def arm(sx, S, C, A, pol, F, g=1.95):
    """Schulter S, Faust C mit Griffachse A. Unterarm als Steinstulpe mit Glutrissen, Metallband, Knöchelsteine, Rune."""
    A = Vector(A).normalized()
    E = S + V(sx * 0.10, 0.08, -0.36)
    for _ in range(6):                         # Handgelenk und Ellbogen aufeinander abstimmen
        h = E - C; Hn = (h - A * h.dot(A)).normalized()
        E = ellbogen(S, C + Hn * 0.085 * g, 0.35, 0.33, pol)
    fT, wg = faust('faust', C, A, E - C, F['stein'], None, g, links=sx > 0)
    u = (E - S).normalized(); f = (wg - E).normalized()
    Hn = (wg - C).normalized(); R = A.cross(Hn) * (-1 if sx > 0 else 1); Fi = -Hn
    for d in [t for t in fT if t.name.split('.')[0] == 'daumen']:      # Griff-Daumen weg, Daumen quer über die Finger
        fT.remove(d); bpy.data.objects.remove(d, do_unlink=True)
    fT.append(glied('daumen', C + A * 0.050 * g - R * 0.012 * g + Fi * 0.004 * g, C + A * 0.008 * g - R * 0.040 * g + Fi * 0.030 * g,
                    0.020 * g, 0.017 * g, F['stein'], -R, 8))
    T = [ball('schulterkugel', 0.112, S, F['anzug'], 2),
         strang('oberarm', [S, E], [(0.106, 0.102), (0.092, 0.090)], F['anzug'], (0, -1, 0), 14),
         ball('ellbogen', 0.088, E, F['anzug'], 2)]
    T += reflex('reflex', [S + u * 0.235, S + u * 0.285], (0.098, 0.096), F, (0, -1, 0))
    pd = (E - (S + wg) / 2); pd = (pd - f * pd.dot(f)).normalized()
    T.append(schale('ellbogenschutz', E + pd * 0.07, pd, f, (0.12, 0.13, 0.03), F['panzer'], 0.008))
    # Schulterpanzer: Kuppel mit Orangerand
    top = S + V(sx * 0.01, 0, 0.125)
    T.append(strang('polster', [top, S + V(0, 0, 0.08), S + u * 0.04, S + u * 0.165], [(0.06, 0.055), (0.155, 0.142), (0.170, 0.156), (0.160, 0.146)],
                    F['panzer'], (0, -1, 0), 20, n=2.2))
    T.append(strang('polsterrand', [S + u * 0.128, S + u * 0.172], [(0.176, 0.162), (0.174, 0.160)], F['orange'], (0, -1, 0), 20, n=2.2, kappen='flach'))
    od = V(sx, 0, 0); od = (od - u * od.dot(u)).normalized()
    p = S + u * 0.075 + od * 0.168; xa = V(0, 1, 0); xa = (xa - od * xa.dot(od)).normalized()
    hx = lambda r: [(r * math.cos(RAD(60 * i)), r * math.sin(RAD(60 * i))) for i in range(6)]
    T.append(an(prisma('plakette', hx(0.050), 0.030, F['dunkel'], 0.004), p, xa, xa.cross(od)))
    T.append(an(prisma('plakettenfeld', hx(0.033), 0.034, F['orange'], 0.003), p, xa, xa.cross(od)))
    # Steinstulpe vom Ellbogen bis über das Handgelenk
    a, b = E + f * 0.03, wg + f * 0.02
    T.append(strang('stulpe', [a, a.lerp(b, 0.5), b], [(0.098, 0.094), (0.118, 0.112), (0.134, 0.128)], F['stein'], R, 10, n=2.2, winkel=22))
    o = (R - f * R.dot(f)).normalized()
    for i, (t, w, L) in enumerate(((0.22, -0.5, 0.15), (0.52, 0.4, 0.17), (0.80, -0.2, 0.15))):
        rad = 0.098 + (0.134 - 0.098) * t
        ax = (Matrix.Rotation(w, 3, f) @ o)
        T.append(fels('fels', a.lerp(b, t) + ax * (rad - 0.012), f, ax, L, 0.11, 0.045, F['platte'], 7 * i + (3 if sx > 0 else 0)))

    def auf(t, w, dr=0.003):
        rad = 0.098 + (0.134 - 0.098) * t
        return a.lerp(b, t) + (Matrix.Rotation(w, 3, f) @ o) * (rad + dr)
    zr = random.Random(11 if sx > 0 else 5)
    for w0 in (1.15, -1.2, 2.6):               # drei Risse mit je einer Abzweigung
        w, pts = w0, []
        for k in range(8):
            w += zr.uniform(-0.22, 0.22)
            pts.append((0.04 + 0.9 * k / 7, w))
        T.append(riss('riss', [auf(t, w) for t, w in pts], F, 0.0058 if w0 != 2.6 else 0.0045))
        k0 = zr.randint(2, 4); t, w = pts[k0]; d = zr.choice((-1, 1))
        T.append(riss('riss', [auf(t, w), auf(t + 0.07, w + d * 0.28), auf(t + 0.12, w + d * 0.36 + zr.uniform(-0.1, 0.1))], F, 0.0042))
    T.append(rohr('band', wg - f * 0.045, wg - f * 0.012, 0.142, 0.12, F['dunkel'], 16))
    # Faust: vier Knöchelsteine, Handrücken mit Rune (Sechseck)
    for k, a_ in enumerate((-0.039, -0.013, 0.013, 0.039)):
        T.append(an(kasten('knoechel', (0.023 * g, 0.024 * g, 0.014 * g), (0, 0, 0), F['stein'], 0.004 * g, oben=(0.8, 0.7)),
                    C + A * a_ * g + R * 0.040 * g + Fi * 0.040 * g, A, R + Fi))
    T.append(an(kasten('ruecken', (0.082 * g, 0.052 * g, 0.010 * g), (0, 0, 0), F['platte'], 0.003 * g, oben=(0.85, 0.75)),
                C + R * 0.047 * g + Hn * 0.020 * g, A, R))
    rp = C + R * 0.052 * g + Hn * 0.020 * g
    T.append(stab('rune', rp - R * 0.004, rp + R * 0.005, 0.028, F['licht'], 6))
    T.append(rohr('runenrand', rp - R * 0.004, rp + R * 0.0035, 0.038, 0.029, F['dunkel'], 6))
    return T + fT, E


def kopf(F):
    T = [strang('hals', [V(0, 0.004, 1.60), V(0, -0.006, 1.75)], [0.078, 0.074], F['haut'], (0, -1, 0), 14, kappen='flach'),
         kugel('schaedel', 1.0, (0, -0.008, 1.80), F['haut'], 2, (0.098, 0.106, 0.112))]
    H.weich(T[-1], 70)
    bogen = lambda rx, ry, z, w0, w1, k=9: [V(rx * math.sin(RAD(w)), -0.008 - ry * math.cos(RAD(w)), z) for w in [w0 + (w1 - w0) * i / (k - 1) for i in range(k)]]
    # Kiefer mit Bartschatten, Nase, Brauenwulst, Mund
    kiefer = []
    for s in (-1, 1):
        kiefer += [V(s * 0.088, 0.0, 1.776), V(s * 0.090, 0.022, 1.758), V(s * 0.086, -0.018, 1.714), V(s * 0.058, -0.030, 1.688),
                   V(s * 0.068, -0.088, 1.768), V(s * 0.036, -0.118, 1.712), V(s * 0.032, -0.108, 1.690), V(s * 0.040, -0.121, 1.745)]
    T.append(weich(huelle('kiefer', kiefer, F['bart'], 0.008), 40))
    T.append(weich(huelle('nase', [V(0, -0.108, 1.808), V(0.017, -0.111, 1.768), V(-0.017, -0.111, 1.768), V(0, -0.136, 1.772),
                                   V(0, -0.126, 1.797), V(0.011, -0.119, 1.762), V(-0.011, -0.119, 1.762)], F['haut'], 0.004), 40))
    T.append(strang('braue', bogen(0.086, 0.108, 1.829, -62, 62), [(0.016, 0.012)] * 9, F['haut'], (0, 0, 1), 10, n=2.4))
    T.append(an(kasten('mund', (0.036, 0.008, 0.005), (0, 0, 0), F['sohle'], 0.002), V(0, -0.1225, 1.733), (1, 0, 0), (0, 0, 1)))
    # Schutzbrille: zwei Gläser mit Glutlinie, Steg, Band um den Hinterkopf
    for s in (-1, 1):
        n = V(s * 0.38, -1, 0.05).normalized(); c = V(s * 0.041, -0.117, 1.806)
        T.append(an(kasten('fassung', (0.064, 0.044, 0.012), (0, 0, 0), F['gurt'], 0.006), c - n * 0.002, V(1, s * 0.38, 0), n))
        T.append(an(kasten('glas', (0.054, 0.034, 0.010), (0, 0, 0), F['glas'], 0.005), c + n * 0.003, V(1, s * 0.38, 0), n))
        T.append(an(kasten('glutlinie', (0.046, 0.006, 0.004), (0, 0, 0), F['licht']), c + n * 0.0085 + V(0, 0, 0.004), V(1, s * 0.38, 0), n))
    T.append(an(kasten('steg', (0.024, 0.014, 0.012), (0, 0, 0), F['gurt'], 0.004), V(0, -0.122, 1.810), (1, 0, 0), (0, -1, 0)))
    T.append(strang('brillenband', bogen(0.102, 0.112, 1.810, 70, 290, 11), [(0.006, 0.014)] * 11, F['gurt'], (0, 0, 1), 6, kappen='flach'))
    # Schutzhelm
    T.append(loft('helm', HUT, F['orange'], 28, winkel=55))
    T.append(band('helmrand', HUT, 1.858, 1.874, 0.004, F['dunkel'], 28))
    kamm = [V(0, -0.142, 1.875), V(0, -0.120, 1.950), V(0, -0.050, 2.008), V(0, 0.040, 2.014), V(0, 0.120, 1.962), V(0, 0.152, 1.880)]
    T.append(riemen('kamm', kamm, 0.046, 0.014, F['orange'], V(0, 0.0, 1.80)))
    T.append(krempe(F['orange']))
    p = V(0, -0.150, 1.905)                    # Plakette vorn: Sechseck
    T.append(an(prisma('plakette', [(0.026 * math.cos(RAD(60 * i)), 0.026 * math.sin(RAD(60 * i))) for i in range(6)], 0.008, F['dunkel'], 0.002),
                p, (-1, 0, 0), (0, 0.25, 1)))
    T.append(an(prisma('plakettenlicht', [(0.014 * math.cos(RAD(60 * i)), 0.014 * math.sin(RAD(60 * i))) for i in range(6)], 0.010, F['licht']),
                p + V(0, -0.001, 0), (-1, 0, 0), (0, 0.25, 1)))
    # Gehörschutz an den Helmseiten
    for s in (-1, 1):
        c0 = V(s * 0.096, -0.004, 1.795)
        T.append(stab('kissen', c0, c0 + V(s * 0.016, 0, 0), 0.050, F['gurt'], 16, fase=0.004))
        T.append(stab('kapsel', c0 + V(s * 0.014, 0, 0), c0 + V(s * 0.056, 0, 0), 0.054, F['orange'], 16, r2=0.046, fase=0.006))
        T.append(stab('buegel', c0 + V(s * 0.036, 0, 0.045), c0 + V(s * 0.034, 0.0, 0.075), 0.011, F['dunkel'], 8))
    backe(T)                                   # Kopf etwas größer (Heldenmaß), um den Hals
    hp = V(0, 0.0, 1.66)
    for o in T:
        o.data.transform(Matrix.Translation(hp) @ Matrix.Scale(1.08, 4) @ Matrix.Translation(-hp))
    return T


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


# ------------------------------------------------------------------------------------------------ Rumpf

def kette(F):
    """Ladekette als Schärpe: rechte Schulter -> quer über die Brust -> Ring an der linken Hüfte -> über den Rücken zurück."""
    vorn = [auf_rumpf(ST, x, z, True, 0.040 if z < 1.27 else 0.056)[0] for x, z in
            ((0.262, 0.985), (0.22, 1.05), (0.12, 1.16), (0.01, 1.28), (-0.09, 1.40), (-0.17, 1.52), (-0.215, 1.60))]
    hinten = [auf_rumpf(ST, x, z, False, 0.036)[0] for x, z in ((-0.215, 1.60), (-0.15, 1.50), (-0.03, 1.35), (0.10, 1.20), (0.21, 1.06), (0.262, 0.985))]
    Ri = V(0.318, 0.0, 0.955)
    pts = [Ri + V(-0.01, -0.07, 0.02)] + vorn + [V(-0.222, 0.006, 1.676)] + hinten + [Ri + V(-0.01, 0.07, 0.02)]
    T = []
    for i, (p, t) in enumerate(entlang(pts, 0.062)):
        nrm = p - V(0, 0, min(max(p.z, 0.9), 1.5)); nrm = (nrm - t * nrm.dot(t)).normalized()
        q = t.cross(nrm) if i % 2 == 0 else nrm
        T.append(ring('kette', p, t, q, 0.100, 0.062, 0.0105, F['stahl'], 10, 5))
    T.append(ring('hueftring', Ri, (0, 1, 0), (0, 0, 1), 0.13, 0.13, 0.014, F['stahl'], 14, 6))
    T += haken(Ri + V(0.0, 0.0, -0.066), F)
    return T


def haken(oben, F):
    """Lasthaken (orange lackiert) mit Öse und Sicherungsbügel; öffnet nach vorn."""
    o = Vector(oben)
    T = [ring('oese', o + V(0, 0, -0.012), (0, 0, 1), (1, 0, 0), 0.075, 0.058, 0.011, F['stahl'], 10, 5),
         stab('wirbel', o + V(0, 0, -0.048), o + V(0, 0, -0.078), 0.024, F['dunkel'], 10, fase=0.004)]
    j = [o + V(0, 0, -0.07), o + V(0, 0.004, -0.13), o + V(0, -0.012, -0.19), o + V(0, -0.058, -0.215), o + V(0, -0.098, -0.19),
         o + V(0, -0.108, -0.145)]
    pj = kurve(j, 3)
    rr = [(0.024 + 0.010 * math.sin(math.pi * min(i / (len(pj) - 1) * 1.25, 1.0)) * (1 - i / len(pj) * 0.6),
           0.018 * (1 - 0.55 * i / (len(pj) - 1))) for i in range(len(pj))]
    T.append(strang('haken', pj, rr, F['orange'], (1, 0, 0), 10, n=2.3, winkel=45))
    T.append(an(kasten('sicherung', (0.10, 0.012, 0.006), (0, 0, 0), F['stahl'], 0.002), o + V(0, -0.052, -0.118), V(0, -1, -0.45), V(1, 0, 0)))
    return T


def ruecken(F):
    """Schildgeber auf dem Rücken: sechseckige Platte mit leuchtenden Waben; drei Sprengladungen hinten am Gürtel."""
    T = []
    p, n = auf_rumpf(ST, 0.0, 1.36, False, 0.012)
    hx = lambda r: [(r * math.cos(RAD(60 * i + 30)), r * math.sin(RAD(60 * i + 30))) for i in range(6)]
    za = V(1, 0, 0).cross(n)                   # prisma zieht längs y aus: y -> n
    T.append(an(prisma('schildgeber', hx(0.150), 0.060, F['panzer'], 0.012, skal=0.86), p + n * 0.030, (1, 0, 0), za))
    T.append(an(prisma('geberfeld', hx(0.105), 0.056, F['dunkel'], 0.004), p + n * 0.034, (1, 0, 0), za))
    for dx, dz in [(0, 0)] + [(0.052 * math.cos(RAD(60 * i)), 0.052 * math.sin(RAD(60 * i))) for i in range(6)]:
        T.append(an(prisma('wabe', hx(0.024), 0.060, F['licht']), p + n * 0.036 + V(dx, 0, dz), (1, 0, 0), za))
    for sx in (-1, 1):                         # Halteriemen über die Schultern
        x = sx * 0.13
        T.append(riemen('trageriemen', [auf_rumpf(ST, x, z, False, 0.014)[0] for z in (1.22, 1.45, 1.58)] + [V(x * 1.05, 0.0, 1.652)] +
                        [auf_rumpf(ST, x * 1.05, z, True, 0.016)[0] for z in (1.58, 1.52)], 0.05, 0.012, F['gurt'], V(0, 0, 1.3), 3))
    for x in (-0.20, -0.07, 0.06):             # Sprengladungen
        p, n = auf_rumpf(ST, x, 0.99, False, 0.052)
        T.append(stab('ladung', p + V(0, 0, -0.07), p + V(0, 0, 0.07), 0.042, F['dunkel'], 12, fase=0.004))
        for dz in (-0.075, 0.062):
            T.append(stab('ladungskappe', p + V(0, 0, dz), p + V(0, 0, dz + 0.016), 0.045, F['orange'], 12, fase=0.003))
        T.append(stab('zuender', p + V(0, 0, 0.078), p + V(0, 0, 0.096), 0.016, F['licht'], 8))
    return T


def rumpf(F):
    R = [loft('jacke', ST, F['anzug'], 28)]
    R.append(band('weste', ST, 1.12, 1.60, 0.012, F['weste'], 28))
    for z in (1.20, 1.42):
        R.append(band('streifen', ST, z, z + 0.034, 0.017, F['silber'], 28))
    R.append(band('guertel', ST, 0.95, 1.035, 0.022, F['gurt'], 28))
    R.append(rohr('kragen', V(0, 0.010, 1.58), V(0, 0.006, 1.692), 0.162, 0.094, F['anzug2'], 22, fase=0.008))
    leiste = [auf_rumpf(ST, 0.0, z, True, 0.0)[0] for z in (1.11, 1.24, 1.36, 1.46, 1.55, 1.61)]
    R.append(riemen('leiste', leiste, 0.070, 0.020, F['anzug2'], V(0, 0.1, 1.3), 2))
    p, n = auf_rumpf(ST, 0.0, 0.992, True, 0.03)
    R.append(an(kasten('schnalle', (0.11, 0.07, 0.02), (0, 0, 0), F['stahl'], 0.006, oben=(0.85, 0.8)), p, (1, 0, 0), n))
    # Brustpanzer (zwei Platten) und Bauchplatten
    for sx in (-1, 1):
        pts = [auf_rumpf(ST, sx * x, z, True, ab)[0] for x in (0.045, 0.13, 0.21, 0.27) for z in (1.30, 1.38, 1.46, 1.53)
               for ab in (0.006, 0.032) if not (x > 0.25 and z < 1.33)]
        R.append(weich(huelle('brustplatte', pts, F['panzer'], 0.010), 32))
        for x, z in ((0.085, 1.505), (0.225, 1.495)):
            p, n = auf_rumpf(ST, sx * x, z, True, 0.030)
            R.append(stab('bolzen', p - n * 0.006, p + n * 0.009, 0.012, F['stahl'], 8, fase=0.003))
    for z, w in ((1.072, 0.36), (1.138, 0.40)):
        pts = [auf_rumpf(ST, x, z + dz, True, ab)[0] for x in (-w / 2, -w / 4, 0, w / 4, w / 2) for dz in (-0.036, 0.036) for ab in (0.004, 0.026)]
        R.append(weich(huelle('bauchplatte', pts, F['panzer'], 0.008), 30))
    return R + kette(F) + ruecken(F)


def granit():
    F = farben()
    S_r, S_l = V(-0.375, 0.0, 1.52), V(0.375, 0.0, 1.52)
    arm_r, E_r = arm(-1, S_r, V(-0.51, -0.27, 0.97), V(1, 0, -0.45), V(-0.6, 0.8, -0.1), F)
    arm_l, E_l = arm(1, S_l, V(0.48, -0.22, 1.01), V(-1, 0, -0.45), V(0.6, 0.8, -0.1), F)
    T = {'rumpf': rumpf(F), 'kopf': kopf(F), 'arm_r': arm_r, 'arm_l': arm_l}
    T['bein_l'], P_l = bein(1, F, -0.05)
    T['bein_r'], P_r = bein(-1, F, 0.04)
    gel = {'rumpf': V(0, 0, 1.0), 'kopf': V(0, 0.0, 1.66), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r}
    return glieder('granit', T, gel, None, None, 2.05) + (ST,)
