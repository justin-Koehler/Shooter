"""Fahrzeuge für die Stadt: limo, taxi, gelaende, transporter, bus, polizei – jeweils mit sparsamer Fassung <name>_lod1.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/autos.py   ->  modelle/autos.glb

Bauweise: Jede Karosserie ist eine Haut aus Querschnitten (Spanten) entlang der Fahrzeuglängsachse x. Ein Spant hat
für die halbe Breite eine feste Zahl von Punkten ("Reihen") von der Unterkante bis zur Dachmitte. Zwischen den
Schlüssel-Spanten wird interpoliert; an den Radhäusern stehen die Spanten dichter und die Unterkante folgt dem Radbogen.
Bug und Heck werden mit einem Gitter verschlossen und anschließend im Grundriss rund gezogen ("verform").
Welche Fläche Lack, Glas, Licht … wird, entscheidet je Fahrzeug eine kleine Funktion nach Reihe und x-Bereich.
Die sparsame Fassung nimmt dieselben Spanten, aber weniger Reihen und weniger Stationen – so bleiben Maße und Umriss gleich.
"""
import sys, os, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from gemeinsam import leeren, mat, fuege, dreiecke, exportiere

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'autos.glb'))

LACK = 'lack_ffffff'
GLAS = 'glas_1a2228'
GUMMI = 'gummi_141414'
CHROM = 'chrom_c8ccd0'
DUNKEL = 'matt_1c1c1e'        # Kühlergrill, Kunststoff, Fensterrahmen
STOSS = 'matt_2b2c2f'         # Stoßfänger, Schweller-Verkleidung
INNEN = 'matt_0d0d0e'         # Radhaus, Unterboden
KENNZ = 'matt_e8e8e0'
VORN = 'lichtvorn_fff4d8'
HINTEN = 'lichthinten_ff2010'
BLINK = 'lichtblinker_ff9a20'


def sstep(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def misch(a, b, t):
    return a + (b - a) * t


# ------------------------------------------------------------------------------------------------ Netz

class Netz:
    """Sammelt Punkte und Flächen (mit Materialname) und macht daraus ein Blender-Objekt."""

    def __init__(self):
        self.v = []
        self.f = []

    def p(self, x, y, z):
        self.v.append((x, y, z))
        return len(self.v) - 1

    def fl(self, idx, m, nach=None):
        """Fläche; 'nach' = Richtung, in die die Vorderseite zeigen soll (sonst gilt die Reihenfolge)."""
        idx = list(idx)
        if nach is not None:
            nx = ny = nz = 0.0
            for k in range(len(idx)):
                a, b = self.v[idx[k]], self.v[idx[(k + 1) % len(idx)]]
                nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1])
            if nx * nach[0] + ny * nach[1] + nz * nach[2] < 0:
                idx.reverse()
        gruppe = None
        if '#' in m:
            m, gruppe = m.split('#')
        self.f.append((idx, m, gruppe))

    def quader(self, mitte, gr, m, ohne=''):
        """Achsparalleler Quader. ohne: Buchstaben der weggelassenen Seiten aus 'x X y Y z Z' (klein = Minus-Seite)."""
        cx, cy, cz = mitte; hx, hy, hz = gr[0] / 2, gr[1] / 2, gr[2] / 2
        e = [self.p(cx + sx * hx, cy + sy * hy, cz + sz * hz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        seiten = {'x': (0, 1, 3, 2), 'X': (4, 6, 7, 5), 'y': (0, 4, 5, 1), 'Y': (2, 3, 7, 6), 'z': (0, 2, 6, 4), 'Z': (1, 5, 7, 3)}
        nach = {'x': (-1, 0, 0), 'X': (1, 0, 0), 'y': (0, -1, 0), 'Y': (0, 1, 0), 'z': (0, 0, -1), 'Z': (0, 0, 1)}
        for k, q in seiten.items():
            if k not in ohne:
                self.fl([e[i] for i in q], m, nach[k])

    def keil(self, ecken_unten, ecken_oben, m, boden=False, deckel=True, md=None):
        """Körper aus zwei gleich langen Vielecken (unten/oben, beide im selben Umlaufsinn)."""
        n = len(ecken_unten)
        u = [self.p(*q) for q in ecken_unten]; o = [self.p(*q) for q in ecken_oben]
        mu = [sum(q[k] for q in ecken_unten) / n for k in range(3)]; mo = [sum(q[k] for q in ecken_oben) / n for k in range(3)]
        mm = [(mu[k] + mo[k]) / 2 for k in range(3)]
        for k in range(n):
            a, b = k, (k + 1) % n
            c = [(self.v[u[a]][i] + self.v[u[b]][i] + self.v[o[a]][i] + self.v[o[b]][i]) / 4 - mm[i] for i in range(3)]
            self.fl([u[a], u[b], o[b], o[a]], m, c)
        if deckel:
            self.fl(o, md or m, [mo[k] - mu[k] for k in range(3)])
        if boden:
            self.fl(u, m, [mu[k] - mo[k] for k in range(3)])

    def objekt(self, name, verform=None, winkel=45, rahmen=None, hart=()):
        """rahmen = (breite, tiefe, material): Flächen mit Gruppe ('glas#g') werden je Gruppe eingelassen und umrahmt.
        hart: Materialnamen, deren Flächen flach schattiert bleiben."""
        me = bpy.data.meshes.new(name)
        vv = [verform(q) for q in self.v] if verform else self.v
        me.from_pydata(vv, [], [f[0] for f in self.f])
        namen = []
        for f in self.f:
            if f[1] not in namen:
                namen.append(f[1])
        if rahmen and rahmen[2] not in namen:
            namen.append(rahmen[2])
        for n in namen:
            art, hexf = n.rsplit('_', 1)
            me.materials.append(mat(art, hexf))
        bm = bmesh.new(); bm.from_mesh(me)
        bm.faces.ensure_lookup_table()
        gruppen = {}
        for k, f in enumerate(self.f):
            bm.faces[k].material_index = namen.index(f[1])
            if f[2]:
                gruppen.setdefault(f[2], []).append(bm.faces[k])
        if rahmen:
            for g, fl in gruppen.items():
                r = bmesh.ops.inset_region(bm, faces=fl, thickness=rahmen[0], depth=-rahmen[1], use_boundary=True, use_even_offset=True)
                for nf in r['faces']:
                    nf.material_index = namen.index(rahmen[2])
        bm.normal_update()
        w = math.radians(winkel)
        hart_i = {namen.index(h) for h in hart if h in namen}
        for f in bm.faces:
            f.smooth = f.material_index not in hart_i
        for e in bm.edges:
            lf = e.link_faces
            e.smooth = len(lf) == 2 and e.calc_face_angle(0) < w
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(o)
        return o


# ------------------------------------------------------------------------------------------------ Spanten

F_SEITE = (0.0, 0.16, 0.42, 0.72, 1.0)   # Höhenanteile der Seitenreihen 0..4 zwischen Unterkante und Schulter


def _seite(w, zb, zs, tuck, mulde):
    h = zs - zb
    return [(0, w - tuck, zb), (0, w - 0.006, zb + F_SEITE[1] * h), (0, w - mulde, zb + F_SEITE[2] * h),
            (0, w, zb + F_SEITE[3] * h), (0, w - 0.022, zs)]


def s_haube(x, w, zs, ze, zc, bow=0.0, weich=False, zb=0.2, tuck=0.04, mulde=0.0, fr=(0.93, 0.76, 0.54, 0.28)):
    """Spant ohne Aufbau (Motorhaube, Kofferraum): Reihen 5..9 liegen auf der Haube. ze Rand, zc Mitte."""
    pts = _seite(w, zb, zs, tuck, mulde)
    y5 = fr[0] * w
    for f in tuple(fr) + (0.0,):
        y = f * w; k = 1 - (y / y5) ** 2
        pts.append((bow * k, y, ze + (zc - ze) * k))
    return dict(x=x, pts=pts, weich=weich)


def s_fuss(x, w, zs, zg, zc, bow=0.0, weich=False, zb=0.2, tuck=0.04, mulde=0.0):
    """Spant am Scheibenfuß: Reihen 5..9 liegen an der Unterkante von Front- oder Heckscheibe."""
    pts = _seite(w, zb, zs, tuck, mulde)
    y5 = w - 0.065
    for y, z in ((y5, zg), (w - 0.10, zg + 0.012), (w - 0.20, zg + 0.03), (0.45 * w, zg + 0.8 * (zc - zg)), (0.0, zc)):
        pts.append((bow * (1 - (y / y5) ** 2), y, z))
    return dict(x=x, pts=pts, weich=weich)


def s_dach(x, w, zs, zg, yr, zr, zd, bow=0.0, weich=False, zb=0.2, tuck=0.04, mulde=0.0):
    """Spant mit Aufbau: 5 Gürtellinie (Fenster unten), 6 Fenster oben, 7 Dachkante, 8 Dach, 9 Dachmitte."""
    pts = _seite(w, zb, zs, tuck, mulde)
    y5 = w - 0.065
    for y, z in ((y5, zg), (yr + 0.03, zr - 0.05), (yr - 0.055, zr), (0.5 * yr, zr + 0.75 * (zd - zr)), (0.0, zd)):
        pts.append((bow * (1 - (y / y5) ** 2), y, z))
    return dict(x=x, pts=pts, weich=weich)


class Profil:
    """Interpoliert Spanten entlang x und schneidet die Radbögen in die Unterkante."""

    def __init__(self, schluessel, boegen=(), aufweitung=0.012, seitenreihen=4):
        self.k = sorted(schluessel, key=lambda s: s['x'])
        self.boegen = boegen          # (x_achse, halbe Bogenbreite, Bogenhöhe z)
        self.aufweitung = aufweitung
        self.sr = seitenreihen        # Index der Schulterreihe (bis dahin wird über dem Radbogen gestaucht)

    def roh(self, x):
        k = self.k
        if x <= k[0]['x']:
            return list(k[0]['pts'])
        if x >= k[-1]['x']:
            return list(k[-1]['pts'])
        i = 0
        while k[i + 1]['x'] < x:
            i += 1
        a, b = k[i], k[i + 1]
        h = b['x'] - a['x']; t = (x - a['x']) / h
        h00 = 2 * t ** 3 - 3 * t ** 2 + 1; h10 = t ** 3 - 2 * t ** 2 + t; h01 = -2 * t ** 3 + 3 * t ** 2; h11 = t ** 3 - t ** 2
        out = []
        for j in range(len(a['pts'])):
            q = []
            for c in range(3):
                pa, pb = a['pts'][j][c], b['pts'][j][c]
                sek = (pb - pa) / h
                ma = (pb - k[i - 1]['pts'][j][c]) / (b['x'] - k[i - 1]['x']) if (a['weich'] and i > 0) else sek
                mb = (k[i + 2]['pts'][j][c] - pa) / (k[i + 2]['x'] - a['x']) if (b['weich'] and i + 2 < len(k)) else sek
                q.append(h00 * pa + h10 * h * ma + h01 * pb + h11 * h * mb)
            out.append(tuple(q))
        return out

    def bogen(self, x, zb):
        for xa, ra, zt in self.boegen:
            d = abs(x - xa) / ra
            if d < 1.0:
                return zb + (zt - zb) * math.sqrt(1 - d * d)
            if d < 1.0 + 1e-6:
                return zb
        return None

    def __call__(self, x):
        p = self.roh(x)
        zb = p[0][2]
        z0 = self.bogen(x, zb)
        if z0 is not None and z0 > zb:
            sr = self.sr
            zs = p[sr][2]
            a = min(1.0, (z0 - zb) / 0.10)
            for j in range(sr):
                f = (p[j][2] - zb) / (zs - zb)
                y = p[j][1]
                if j == 0:
                    y = misch(y, p[1][1], a)
                if j <= 1:
                    y += self.aufweitung * a
                p[j] = (p[j][0], y, z0 + f * (zs - z0))
        return p

    def seite_y(self, x, z, bis=6):
        """y der Außenhaut an der Stelle x in der Höhe z (Reihen 0..bis)."""
        p = self(x)
        for j in range(bis):
            a, b = p[j], p[j + 1]
            if a[2] <= z <= b[2] and b[2] > a[2]:
                return misch(a[1], b[1], (z - a[2]) / (b[2] - a[2]))
        return p[0][1] if z < p[0][2] else p[bis][1]


def bogen_stationen(xa, ra, n):
    return [xa + ra * math.cos(math.pi * k / n) for k in range(n + 1)]


def stationen(fest, boegen, n):
    xs = list(fest)
    for xa, ra, zt in boegen:
        for x in bogen_stationen(xa, ra, n):
            if all(abs(x - q) > 1e-4 for q in xs):
                xs.append(x)
    return sorted(xs)


# ------------------------------------------------------------------------------------------------ Haut

def rumpf(N, stat, prof, reihen, farbe, kappe_v, kappe_h, k_v, k_h, tiefe=0.27, rund_v=True, rund_h=True, boden=True):
    """Baut die Außenhaut. reihen: benutzte Reihen (Indizes in den Spant). k_v/k_h: Reihe, ab der die Oberkante der
    Bug-/Heck-Kappe beginnt. farbe(xa, xb, a, b, seite) und kappe_x(ca, cb, a, b, seite) liefern Materialnamen;
    kappe_x = None lässt das Ende offen."""
    K = len(reihen)
    ringe = []
    for x in stat:
        P = prof(x)
        li = [N.p(x + P[r][0], P[r][1], P[r][2]) for r in reihen]
        re = [N.p(x + P[r][0], -P[r][1], P[r][2]) for r in reihen[:-1]] + [li[-1]]
        ringe.append((li, re, P))
    for i in range(len(stat) - 1):
        for s in (1, -1):
            A = ringe[i][0 if s > 0 else 1]; B = ringe[i + 1][0 if s > 0 else 1]
            for j in range(K - 1):
                m = farbe(stat[i], stat[i + 1], reihen[j], reihen[j + 1], s)
                if m is None:
                    continue
                q = (A[j + 1], B[j + 1], B[j], A[j]) if s > 0 else (A[j], B[j], B[j + 1], A[j + 1])
                N.fl(q, m)

    def kappe(i, k_reihe, fkt, vorn, rund):
        li, re, P = ringe[i]
        x = stat[i]
        k = reihen.index(k_reihe)
        yk = P[k_reihe][1]
        spalten = {}        # (seite, spaltenposition) -> Punkte von unten (Zeile 0) bis oben (Zeile k)
        for c in range(k, K):
            for s in (1, -1):
                if c == K - 1 and s < 0:
                    spalten[(s, c)] = spalten[(1, c)]
                    continue
                ring = li if s > 0 else re
                if c == k:
                    spalten[(s, c)] = ring[:k + 1]
                else:
                    yc = P[reihen[c]][1]
                    sp = [N.p(x, s * P[reihen[j]][1] * yc / yk, P[reihen[j]][2]) for j in range(k)]
                    spalten[(s, c)] = sp + [ring[c]]
        for s in (1, -1):
            for c in range(k, K - 1):
                for j in range(k):
                    a, b = spalten[(s, c)], spalten[(s, c + 1)]
                    m = fkt(reihen[c], reihen[c + 1], reihen[j], reihen[j + 1], s)
                    N.fl((a[j], b[j], b[j + 1], a[j + 1]), m, (1 if vorn else -1, 0, 0))
        if rund and boden:
            unten = [spalten[(1, c)][0] for c in range(k, K)] + [spalten[(-1, c)][0] for c in range(K - 2, k - 1, -1)]
            N.fl(unten if vorn else unten[::-1], INNEN)

    if kappe_v:
        kappe(len(stat) - 1, k_v, kappe_v, True, rund_v)
    if kappe_h:
        kappe(0, k_h, kappe_h, False, rund_h)

    # Radhäuser und Unterboden
    def im_bogen(i):
        for n, (xa, ra, zt) in enumerate(prof.boegen):
            if abs(stat[i] - xa) <= ra + 1e-6 and abs(stat[i + 1] - xa) <= ra + 1e-6:
                return n
        return None
    innen = {}
    for i in range(len(stat) - 1):
        n = im_bogen(i)
        if n is None:
            if boden:
                N.fl((ringe[i][0][0], ringe[i + 1][0][0], ringe[i + 1][1][0], ringe[i][1][0]), INNEN)
            continue
        for s in (1, -1):
            for ii in (i, i + 1):
                if (s, ii) not in innen:
                    q = N.v[ringe[ii][0 if s > 0 else 1][0]]
                    innen[(s, ii)] = N.p(q[0], q[1] - s * tiefe, q[2])
            a, b = ringe[i][0 if s > 0 else 1][0], ringe[i + 1][0 if s > 0 else 1][0]
            q = (a, b, innen[(s, i + 1)], innen[(s, i)])
            N.fl(q if s > 0 else q[::-1], INNEN)
    for n in range(len(prof.boegen)):
        ii = sorted({k for i in range(len(stat) - 1) if im_bogen(i) == n for k in (i, i + 1)})
        if not ii:
            continue
        for s in (1, -1):
            wand = [innen[(s, k)] for k in ii]
            N.fl(wand if s > 0 else wand[::-1], INNEN)
        if boden:
            N.fl((innen[(1, ii[0])], innen[(1, ii[-1])], innen[(-1, ii[-1])], innen[(-1, ii[0])]), INNEN)
    return ringe


# ------------------------------------------------------------------------------------------------ Räder

def rad(N, x, ya, s, R, breite, rf, seg=14, speichen=5, lod=False, felge=CHROM, zwilling=False):
    """Rad um die y-Achse. ya = Außenfläche (|y|), s = Seite (+1 links, -1 rechts), rf = Felgenradius."""
    def ring(r, a, n, dreh=0.0):
        return [N.p(x + r * math.cos(2 * math.pi * (k + dreh) / n), s * (ya + a), R + r * math.sin(2 * math.pi * (k + dreh) / n)) for k in range(n)]

    def band(A, B, m, alt=None):
        n = len(A)
        for k in range(n):
            q = (A[k], A[(k + 1) % n], B[(k + 1) % n], B[k])
            N.fl(q if s < 0 else q[::-1], (alt[k % len(alt)] if alt else m))

    def scheibe(A, m, aussen=True):
        q = A if (s < 0) == aussen else A[::-1]
        N.fl(q, m)
    if lod:
        n = seg
        t1 = ring(R, -breite, n); t2 = ring(R, -0.02, n); t3 = ring(rf + 0.01, 0.0, n)
        band(t1, t2, GUMMI); band(t2, t3, GUMMI); scheibe(t3, felge)
        return
    n = seg
    t1 = ring(R - 0.012, -breite, n); t2 = ring(R, -breite + 0.025, n); t3 = ring(R, -0.035, n)
    t4 = ring(R - 0.028, -0.006, n); t5 = ring(rf, -0.014, n)
    scheibe(t1, GUMMI, aussen=False)
    band(t1, t2, GUMMI); band(t2, t3, GUMMI); band(t3, t4, GUMMI); band(t4, t5, GUMMI)
    m = 2 * speichen
    tief = -0.075 if zwilling else -0.04
    f0 = ring(rf + 0.008, -0.018, m, 0.5); f1 = ring(rf - 0.022, tief, m, 0.5); f2 = ring(0.085 if not zwilling else 0.12, tief + 0.022, m, 0.5)
    band(f0, f1, felge)
    band(f1, f2, felge, alt=(felge, DUNKEL))
    scheibe(f2, felge)


# ------------------------------------------------------------------------------------------------ Kleinteile

def spiegel(N, x, y, z, s, lod=False, gross=1.0):
    """Außenspiegel: Fuß an (x, y, z) auf der Gürtellinie, Gehäuse nach außen."""
    g = gross
    if lod:
        N.quader((x, s * (y + 0.07 * g), z + 0.045 * g), (0.07 * g, 0.15 * g, 0.10 * g), DUNKEL, ohne='z')
        return
    # Gehäuse: Fünfeck in der xz-Ebene (hinten flach für das Spiegelglas), nach außen gezogen
    prof = [(-0.035, -0.05), (0.02, -0.05), (0.055, -0.01), (0.04, 0.05), (-0.035, 0.055)]
    y0, y1 = y + 0.035 * g, y + 0.19 * g
    inn = [(x + px * g, s * y0, z + 0.05 * g + pz * g) for px, pz in prof]
    aus = [(x + px * g * 0.8 - 0.012, s * y1, z + 0.05 * g + pz * g * 0.82) for px, pz in prof]
    N.keil(inn, aus, LACK, boden=True)
    # Spiegelglas hinten
    gl = [(x - 0.037 * g, s * (y0 + 0.02), z + 0.012 * g), (x - 0.045 * g, s * (y1 - 0.015), z + 0.02 * g),
          (x - 0.045 * g, s * (y1 - 0.015), z + 0.088 * g), (x - 0.037 * g, s * (y0 + 0.02), z + 0.096 * g)]
    N.fl([N.p(*q) for q in gl], CHROM, (-1, 0, 0))
    # Fuß
    N.keil([(x - 0.02 * g, s * (y - 0.03), z - 0.005), (x + 0.045 * g, s * (y - 0.03), z - 0.005), (x + 0.03 * g, s * (y - 0.03), z + 0.04 * g)],
           [(x - 0.015 * g, s * (y0 + 0.01), z + 0.02 * g), (x + 0.04 * g, s * (y0 + 0.01), z + 0.02 * g), (x + 0.03 * g, s * (y0 + 0.01), z + 0.05 * g)], DUNKEL, deckel=False)


def griff(N, prof, x, z, s, laenge=0.16, m=CHROM):
    y = prof.seite_y(x, z) + 0.004
    N.quader((x, s * (y + 0.006), z), (laenge, 0.022, 0.032), m, ohne='y' if s > 0 else 'Y')


def fuge(N, prof, x, s, r0=1, r1=5, breite=0.012, ab=0.004, m=DUNKEL):
    """Türfuge: schmaler dunkler Streifen auf der Haut, von Reihe r0 bis r1."""
    P = prof(x)
    a = [N.p(x - breite / 2, s * (P[j][1] + ab), P[j][2]) for j in range(r0, r1 + 1)]
    b = [N.p(x + breite / 2, s * (P[j][1] + ab), P[j][2]) for j in range(r0, r1 + 1)]
    for j in range(len(a) - 1):
        N.fl((a[j], b[j], b[j + 1], a[j + 1]), m, (0, s, 0))


def schild(N, x, y, z, vorn, m=KENNZ, b=0.31, h=0.155):
    d = 0.012 if vorn else -0.012
    N.quader((x + d / 2, y, z), (abs(d), b, h), m, ohne='x' if vorn else 'X')


# ------------------------------------------------------------------------------------------------ Pkw (Limousine, Geländewagen)

class Pkw:
    """Kennwerte eines Pkw. Unterklassen setzen die Zahlen und die Spanten."""
    name = 'pkw'
    R = 0.33; reifen = 0.215; felge_r = 0.215; speichen = 5
    bogen_n = 8
    verkleidung_rundum = False     # dunkle Schweller-Verkleidung auch um die Radbögen (Geländewagen)
    aufweitung = 0.012
    rahmen = (0.022, 0.008, DUNKEL)
    schweller = STOSS

    def verform(self, p):
        x, y, z = p
        if x > self.vs:
            t = sstep((x - self.vs) / (self.xv - self.vs))
            x -= self.cv * t * (abs(y) / self.wref) ** self.pv
            x -= t * (self.rake_vu * max(0.0, self.zv - z) ** 2 + self.rake_vo * max(0.0, z - self.zv) ** 2)
        elif x < self.hs:
            t = sstep((self.hs - x) / (self.hs - self.xh))
            x += self.ch * t * (abs(y) / self.wref) ** self.ph
            x += t * (self.rake_hu * max(0.0, self.zh - z) ** 2 + self.rake_ho * max(0.0, z - self.zh) ** 2)
        return (x, y, z)

    # --- Materialwahl ---
    def farbe(self, xa, xb, a, b, s):
        xm = (xa + xb) / 2
        if a >= 7:
            if self.cowl < xm < self.header + 1e-3 or (self.header < xm < self.cowl):
                return GLAS + '#front'
            if self.heckbasis < xm < self.dachende:
                return GLAS + '#heck'
            return self.dachfarbe(xm)
        if a == 6:
            return LACK
        if a == 5:
            for x0, x1, g in self.fenster:
                if x0 < xm < x1:
                    return GLAS + '#' + g + ('l' if s > 0 else 'r')
            return LACK
        if a == 3 and xm > self.licht_v:
            return VORN
        if a == 3 and xm < self.licht_h:
            return HINTEN
        if a == 0 and b == 1:
            if self.verkleidung_rundum or xm > self.boegen[0][0] + self.boegen[0][1] or xm < self.boegen[1][0] - self.boegen[1][1] \
                    or self.boegen[1][0] + self.boegen[1][1] < xm < self.boegen[0][0] - self.boegen[0][1]:
                return self.schweller
        return self.seitenfarbe(xm, a, b, s)

    def dachfarbe(self, xm):
        return LACK

    def seitenfarbe(self, xm, a, b, s):
        return LACK

    def kappe_v(self, ca, cb, a, b, s):
        if a >= 3:
            return VORN if ca < 7 else DUNKEL
        if a == 2:
            return LACK
        if a == 1:
            return DUNKEL if ca >= 6 else LACK
        if b <= 1:
            return self.schweller
        return LACK       # sparsame Fassung: Reihe 0..3 in einem Stück

    def kappe_h(self, ca, cb, a, b, s):
        if a >= 3:
            return HINTEN if ca < 7 else LACK
        if b <= 1:
            return self.schweller
        return LACK

    # --- Bau ---
    def baue(self, name, lod=False):
        prof = Profil(self.spanten(), self.boegen, self.aufweitung)
        self.prof = prof
        if lod:
            stat = stationen(self.fest_lod, self.boegen, 3)
            reihen = [0, 3, 5, 7, 9]; k = 5
        else:
            stat = stationen(self.fest, self.boegen, self.bogen_n)
            reihen = list(range(10)); k = 4
        N = Netz()
        rumpf(N, stat, prof, reihen, self.farbe, self.kappe_v, self.kappe_h, k, k, boden=not lod)
        haut = N.objekt(name + '_haut', self.verform, winkel=50, rahmen=None if lod else self.rahmen)
        T = Netz()
        for xa, ra, zt in self.boegen:
            for s in (1, -1):
                w = prof(xa)[3][1]
                rad(T, xa, w - 0.03, s, self.R, self.reifen, self.felge_r, seg=10 if lod else 14, speichen=self.speichen, lod=lod)
        self.teile(T, lod)
        teile = T.objekt(name + '_teile', None, winkel=40, hart=(KENNZ,))
        return fuege(name, [haut, teile])

    def nase(self, z, y=0.0):
        return self.verform((self.xv, y, z))[0]

    def heck(self, z, y=0.0):
        return self.verform((self.xh, y, z))[0]

    def teile(self, T, lod):
        prof = self.prof
        zg = prof(self.spiegel_x)[5]
        spiegel(T, self.spiegel_x, zg[1] - 0.01, zg[2] - 0.005, 1, lod, self.spiegel_gr)
        spiegel(T, self.spiegel_x, zg[1] - 0.01, zg[2] - 0.005, -1, lod, self.spiegel_gr)
        if lod:
            return
        schild(T, self.nase(self.schild_zv) , 0, self.schild_zv, True)
        schild(T, self.heck(self.schild_zh), 0, self.schild_zh, False)
        for s in (1, -1):
            for x in self.fugen:
                fuge(T, prof, x, s)
            for x in self.griffe:
                griff(T, prof, x, prof(x)[4][2] - 0.045, s)


class Limo(Pkw):
    xv, xh = 2.30, -2.30
    boegen = ((1.42, 0.40, 0.72), (-1.36, 0.40, 0.72))
    cowl, header, dachende, heckbasis = 1.02, 0.28, -0.96, -1.76
    fest = (2.30, 2.21, 2.06, 0.28, -0.12, -0.55, -2.04, -2.19, -2.30)
    fest_lod = (2.30, 0.28, -2.30)
    fenster = ((-0.12, 1.02, 'tv'), (-0.96, -0.12, 'th'))
    licht_v, licht_h = 2.06, -2.04
    vs, hs = 1.82, -1.76
    cv, pv, ch, ph = 0.27, 2.4, 0.22, 2.4
    wref = 0.88
    zv, rake_vu, rake_vo = 0.42, 0.9, 0.55
    zh, rake_hu, rake_ho = 0.55, 0.7, 0.35
    spiegel_x, spiegel_gr = 0.80, 1.0
    schild_zv, schild_zh = 0.445, 0.60
    fugen = (0.97, -0.10, -0.93)
    griffe = (-0.02, -0.86)

    def spanten(self):
        return [
            s_haube(2.30, 0.865, 0.635, 0.660, 0.685, zb=0.20),
            s_haube(2.06, 0.900, 0.715, 0.745, 0.785, weich=True),
            s_haube(1.42, 0.910, 0.775, 0.810, 0.865, bow=0.05, weich=True),
            s_fuss(1.02, 0.910, 0.820, 0.870, 0.935, bow=0.17),
            s_dach(0.28, 0.910, 0.845, 0.895, 0.660, 1.325, 1.385, bow=0.09),
            s_dach(-0.30, 0.910, 0.855, 0.905, 0.670, 1.360, 1.420, weich=True),
            s_dach(-0.96, 0.905, 0.865, 0.915, 0.650, 1.325, 1.375, bow=-0.05),
            s_fuss(-1.76, 0.900, 0.885, 0.930, 0.985, bow=-0.13),
            s_haube(-2.06, 0.890, 0.885, 0.925, 0.970, weich=True),
            s_haube(-2.30, 0.860, 0.840, 0.875, 0.905, zb=0.22),
        ]


def alle():
    leeren()
    wurzeln = []
    for kl, namen in ((Limo, ('limo',)),):
        for n in namen:
            wurzeln.append(kl().baue(n, False))
            wurzeln.append(kl().baue(n + '_lod1', True))
    return wurzeln


if __name__ == '__main__':
    w = alle()
    exportiere(ZIEL, w)
