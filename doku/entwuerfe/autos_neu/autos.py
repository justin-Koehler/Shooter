"""Fahrzeuge für Lighthaven: limo, taxi, gelaende, transporter, bus, polizei – je mit sparsamer Fassung <name>_lod1.
Stil: Straßenwagen der 1930er–50er, überzeichnet wie in einem Helden-Shooter: dicke runde Formen, große Fasen,
zwei Farbtöne, Chrom, große runde Lampen, dunkle Fugen.

Aufruf:  python3 autos.py                               -> modelle/autos.glb
         python3 autos.py +bild [namen] [+lod] [+rueck]  -> doku/entwuerfe/auto_<name>.png und auto_reihe.png (Cycles, klein)

Bauweise: Karosserie, Aufbau, Kotflügel und Stoßstangen sind Schalen: Querschnitte (abgerundete Kästen, quer()) an
Stützstellen entlang einer Achse, dazwischen glatt interpoliert. Radbögen heben die Unterkante. Enden werden mit einem
Fächer oder einem Gitter geschlossen. Welche Fläche Lack, Glas, Chrom … wird, entscheidet je Teil eine Funktion der
Flächenmitte und des Bandes im Querschnitt. Räder und Lampen sind Drehkörper. Die sparsame Fassung nutzt dieselben
Maße mit weniger Stützstellen und Reihen.
"""
import sys, os, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from gemeinsam import leeren, mat, fuege, dreiecke, exportiere

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'autos.glb'))
BILDER = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))

LACK = 'lack_ffffff'          # Wagenfarbe, das Spiel färbt je Auto ein
GLAS = 'glas_1a2228'
GUMMI = 'gummi_141414'
CHROM = 'chrom_c8ccd0'
DUNKEL = 'matt_1c1c1e'        # Grill, Fugen, Rahmen
INNEN = 'matt_0d0d0e'         # Radhaus, Unterboden
STAHL = 'metall_2c2f35'       # dunkler Stahl: Stoßfänger, Felgen, Dachträger
SCHWARZ = 'metall_16181c'     # schwarz lackierte Kotflügel und Türen
CREME = 'metall_ebe3cc'       # zweiter Farbton
WEISSW = 'matt_e8e3d6'        # Weißwandreifen
KENNZ = 'matt_e8e8e0'
VORN = 'lichtvorn_fff4d8'
HINTEN = 'lichthinten_ff2010'
BLINK = 'lichtblinker_ff9a20'


def misch(a, b, t):
    return a + (b - a) * t


def v_add(a, b, k=1.0):
    return (a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k)


def v_norm(a):
    l = math.sqrt(a[0] ** 2 + a[1] ** 2 + a[2] ** 2) or 1.0
    return (a[0] / l, a[1] / l, a[2] / l)


def v_kreuz(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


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
        """Fläche; 'nach' = Richtung, in die die Vorderseite zeigen soll. m 'glas#g': Gruppe g wird eingelassen."""
        idx = [k for i, k in enumerate(idx) if k != idx[i - 1]]
        if len(idx) < 3:
            return
        if nach is not None:
            nx = ny = nz = 0.0
            for k in range(len(idx)):
                a, b = self.v[idx[k]], self.v[idx[(k + 1) % len(idx)]]
                nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1])
            if nx * nach[0] + ny * nach[1] + nz * nach[2] < 0:
                idx.reverse()
        m, _, gruppe = m.partition('#')
        self.f.append((idx, m, gruppe or None))

    def quader(self, mitte, gr, m, ohne=''):
        """Achsparalleler Quader. ohne: weggelassene Seiten aus 'xXyYzZ' (klein = Minus-Seite)."""
        cx, cy, cz = mitte; hx, hy, hz = gr[0] / 2, gr[1] / 2, gr[2] / 2
        e = [self.p(cx + sx * hx, cy + sy * hy, cz + sz * hz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        seiten = {'x': (0, 1, 3, 2), 'X': (4, 6, 7, 5), 'y': (0, 4, 5, 1), 'Y': (2, 3, 7, 6), 'z': (0, 2, 6, 4), 'Z': (1, 5, 7, 3)}
        nach = {'x': (-1, 0, 0), 'X': (1, 0, 0), 'y': (0, -1, 0), 'Y': (0, 1, 0), 'z': (0, 0, -1), 'Z': (0, 0, 1)}
        for k, q in seiten.items():
            if k not in ohne:
                self.fl([e[i] for i in q], m, nach[k])

    def objekt(self, name, winkel=40, rahmen=None, hart=()):
        """rahmen = (breite, tiefe, material): Glas-Gruppen werden eingelassen und umrahmt. Kanten zwischen
        verschiedenen Materialien und ab 'winkel' Grad bleiben hart; Materialien in 'hart' flach."""
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], [f[0] for f in self.f])
        namen = []
        for f in self.f:
            if f[1] not in namen:
                namen.append(f[1])
        if rahmen and rahmen[2] not in namen:
            namen.append(rahmen[2])
        for n in namen:
            me.materials.append(mat(*n.rsplit('_', 1)))
        bm = bmesh.new(); bm.from_mesh(me)
        bm.faces.ensure_lookup_table()
        gruppen = {}
        for k, f in enumerate(self.f):
            bm.faces[k].material_index = namen.index(f[1])
            if f[2]:
                gruppen.setdefault(f[2], []).append(bm.faces[k])
        if rahmen:
            for g, fl in gruppen.items():
                if g[:2] in ('ws', 'hs'):          # Front-/Heckscheibe: schmale Flächen, kein Rahmen
                    continue
                r = bmesh.ops.inset_region(bm, faces=fl, thickness=rahmen[0], depth=-rahmen[1], use_boundary=True, use_even_offset=True)
                for nf in r['faces']:
                    nf.material_index = namen.index(rahmen[2])
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.normal_update()
        w = math.radians(winkel)
        hart_i = {namen.index(h) for h in hart if h in namen}
        for f in bm.faces:
            f.smooth = f.material_index not in hart_i
        for e in bm.edges:
            lf = e.link_faces
            e.smooth = len(lf) == 2 and lf[0].material_index == lf[1].material_index and e.calc_face_angle(0) < w
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(o)
        return o


# ------------------------------------------------------------------------------------------------ Schalen

def quer(wu, wo, zb, zt, ru=0.06, ro=0.12, krone=0.0, seiten=(), bauch=0.0, n=3, mitte=0.0):
    """Halber Querschnitt (v >= 0) von unten Mitte bis oben Mitte als Liste (v, w): abgerundeter Kasten.
    wu/wo halbe Breite unten/oben, ru/ro Eckradien, seiten: Zwischenreihen der Seitenwand (Anteile 0..1),
    bauch: Ausbuchtung der Wand, krone: Wölbung oben, mitte: halbe Breite eines Mittelstreifens oben."""
    ro = min(ro, 0.48 * (zt - zb), 0.95 * wo); ru = min(ru, 0.48 * (zt - zb), 0.95 * wu)
    P = [(0.0, zb)]
    if n == 0:                                      # sparsam: unten Ecke, oben eine Fase
        ru = 0.0
        P.append((wu, zb))
    for k in range(n + 1 if n else 0):
        a = math.pi / 2 * (k / n - 1)
        P.append((wu - ru + ru * math.cos(a), zb + ru + ru * math.sin(a)))
    z0, z1 = zb + ru, zt - ro
    for f in seiten:
        P.append((misch(wu, wo, f) + bauch * math.sin(math.pi * f), misch(z0, z1, f)))
    for k in range(n + 1 if n else 2):
        a = math.pi / 2 * k / max(n, 1)
        P.append((wo - ro + ro * math.cos(a), z1 + ro * math.sin(a)))
    if n > 1:
        P.append((0.5 * (wo - ro), zt + 0.75 * krone))
    if mitte:
        P.append((mitte, zt + krone))
    P.append((0.0, zt + krone))
    return P


def st(s, P, c=None, scher=0.0, bow=0.0, weich=True):
    """Stützstelle: Querschnitt P an der Stelle s, Mittelpunkt c (Standard (s, 0, 0)). scher: Versatz längs je Höhe,
    bow: Versatz längs zur Mitte hin (Rundung im Grundriss)."""
    vmax = max(q[0] for q in P) or 1.0
    w0 = P[0][1]
    return dict(s=s, c=c or (s, 0.0, 0.0), w=weich,
                p=[(scher * (w - w0) + bow * (1 - (v / vmax) ** 2), v, w) for v, w in P])


class Huelle:
    """Interpoliert Stützstellen (Hermite) und hebt in Radbögen die Unterkante: boegen = ((x, r, z_achse), ...)."""

    def __init__(self, stuetzen, boegen=(), n=3, ns=0, sr=None):
        self.k = sorted(stuetzen, key=lambda q: q['s'])
        self.vek = [list(q['c']) + [a for t in q['p'] for a in t] for q in self.k]
        self.boegen = boegen
        self.w0 = n + 1                 # erste Reihe der Seitenwand
        self.sr = sr or n + 2 + ns      # bis zu dieser Reihe wird über dem Radbogen gestaucht (Standard: Wandoberkante)
        self.K = len(self.k[0]['p'])

    def roh(self, s):
        k, V = self.k, self.vek
        if s <= k[0]['s']:
            return list(V[0])
        if s >= k[-1]['s']:
            return list(V[-1])
        i = 0
        while k[i + 1]['s'] < s:
            i += 1
        h = k[i + 1]['s'] - k[i]['s']; t = (s - k[i]['s']) / h
        h00 = 2 * t ** 3 - 3 * t ** 2 + 1; h10 = t ** 3 - 2 * t ** 2 + t; h01 = -2 * t ** 3 + 3 * t ** 2; h11 = t ** 3 - t ** 2
        a, b = V[i], V[i + 1]
        out = []
        def tang(i, j):                       # monotone Tangente: kein Überschwingen über die Stützwerte
            if not k[i]['w'] or i == 0 or i == len(k) - 1:
                return None
            d0 = (V[i][j] - V[i - 1][j]) / (k[i]['s'] - k[i - 1]['s']); d1 = (V[i + 1][j] - V[i][j]) / (k[i + 1]['s'] - k[i]['s'])
            if d0 * d1 <= 0:
                return 0.0
            m = (V[i + 1][j] - V[i - 1][j]) / (k[i + 1]['s'] - k[i - 1]['s'])
            return math.copysign(min(abs(m), 3 * abs(d0), 3 * abs(d1)), m)
        for j in range(len(a)):
            sek = (b[j] - a[j]) / h
            ma = tang(i, j); mb = tang(i + 1, j)
            ma = sek if ma is None else ma; mb = sek if mb is None else mb
            out.append(h00 * a[j] + h10 * h * ma + h01 * b[j] + h11 * h * mb)
        return out

    def __call__(self, s):
        q = self.roh(s)
        c = tuple(q[:3]); P = [tuple(q[3 + 3 * j:6 + 3 * j]) for j in range(self.K)]
        for xa, ra, za in self.boegen:
            d = (s - xa) / ra
            if abs(d) < 1.0:
                z0 = za + ra * math.sqrt(1 - d * d)
                sr = self.sr
                while sr < self.K - 2 and P[sr][2] < z0 + 0.04:     # flache Stellen (Nase): höhere Reihe als Grenze
                    sr += 1
                zb, zs = P[0][2], P[sr][2]
                if z0 > zb:
                    for j in range(sr):
                        P[j] = (P[j][0], P[j][1], z0 + (P[j][2] - zb) / (zs - zb) * (zs - z0))
        return c, P


def bogen_stellen(xa, ra, n):
    return [xa + ra * math.cos(math.pi * k / n) for k in range(n + 1)]


def stellen(fest, boegen=(), n=6, naehte=(), dn=0.012):
    """Stützstellen: feste Stellen + verdichtet in den Radbögen + je Naht ein Paar."""
    xs = list(fest)
    for xa, ra, za in boegen:
        xs += bogen_stellen(xa, ra, n)
    for x in naehte:
        xs += [x - dn / 2, x + dn / 2]
    xs.sort()
    out = []
    for x in xs:
        if not out or x - out[-1] > 0.006:
            out.append(x)
    return out


def schale(N, H, ss, fm, achse=(0, 1, 0), kv=None, kh=None, wv=0.0, wh=0.0, sv=(-1, 1), sh=(-1, 1)):
    """Haut aus Ringen an den Stellen ss. fm(m, b, bt, s) -> Material oder None: m Flächenmitte, b Band ab
    Wandbeginn (negativ = Boden), bt Band von oben (0 = am Scheitel), s Seite (+1/-1).
    kv/kh: Kappe vorn/hinten – Material (Fächer, gewölbt um wv/wh) oder Funktion fk(m, r, sp) (Gitter mit Spalten sv/sh,
    Anteile der halben Breite von -1 bis 1; r = Reihe der Unterkante)."""
    ringe = []
    for s in ss:
        c, P = H(s)
        a, _ = H(s - 1e-3); b, _ = H(s + 1e-3)
        T = v_norm((b[0] - a[0], b[1] - a[1], b[2] - a[2]))
        E = v_norm(v_kreuz(T, achse))
        L = [N.p(*v_add(v_add(v_add(c, T, du), achse, v), E, w)) for du, v, w in P]
        R = [L[j] if abs(v) < 1e-9 else N.p(*v_add(v_add(v_add(c, T, du), achse, -v), E, w)) for j, (du, v, w) in enumerate(P)]
        ringe.append((L, R, T))
    K = len(ringe[0][0])

    def mitte(idx):
        return tuple(sum(N.v[i][k] for i in idx) / len(idx) for k in range(3))
    for i in range(len(ss) - 1):
        ax = mitte(ringe[i][0] + ringe[i][1] + ringe[i + 1][0] + ringe[i + 1][1])
        for si, sg in ((0, 1), (1, -1)):
            A, B = ringe[i][si], ringe[i + 1][si]
            for j in range(K - 1):
                q = (A[j], B[j], B[j + 1], A[j + 1])
                m = mitte(q)
                mt = fm(m, j - H.w0, K - 2 - j, sg)
                if mt:
                    N.fl(q, mt, (m[0] - ax[0], m[1] - ax[1], m[2] - ax[2]))

    def kappe(L, R, T, vz, km, wb, spalten):
        nach = (T[0] * vz, T[1] * vz, T[2] * vz)
        rund = L + R[-2:0:-1]
        z = mitte(rund)
        if isinstance(km, str):
            zi = N.p(*v_add(z, nach, wb))
            for k in range(len(rund)):
                N.fl((rund[k], rund[(k + 1) % len(rund)], zi), km, nach)
            return
        G = []
        for r in range(1, K - 1):
            zeile = []
            for f in spalten:
                if f <= -1:
                    zeile.append(R[r])
                elif f >= 1:
                    zeile.append(L[r])
                else:
                    a, b = N.v[R[r]], N.v[L[r]]
                    zeile.append(N.p(*v_add(tuple(misch(a[k], b[k], (f + 1) / 2) for k in range(3)), nach, wb * (1 - f * f))))
            G.append(zeile)
        for r in range(len(G)):
            for c in range(len(spalten) - 1):
                q = (G[r][c], G[r][c + 1], G[r + 1][c + 1], G[r + 1][c]) if r + 1 < len(G) else (G[r][c], G[r][c + 1], L[K - 1])
                mt = km(mitte(q), r + 1, c)
                if mt:
                    N.fl(q, mt, nach)
    if kv:
        kappe(*ringe[-1], 1, kv, wv, sv)
    if kh:
        kappe(*ringe[0], -1, kh, wh, sh)
    return ringe


# ------------------------------------------------------------------------------------------------ Drehkörper

def dreh(N, c, d, prof, mats, seg=14, u=None, phase=0.5):
    """Drehkörper um die Achse d durch c. prof: [(r, a)] von vorn (a groß) nach hinten; mats[k] gilt für Band k..k+1
    (None = weglassen). r = 0 wird zur Spitze."""
    d = v_norm(d)
    u = v_norm(u or (v_kreuz(d, (0, 0, 1)) if abs(d[2]) < 0.9 else (1, 0, 0)))
    v = v_kreuz(d, u)
    rich = [(math.cos(2 * math.pi * (k + phase) / seg), math.sin(2 * math.pi * (k + phase) / seg)) for k in range(seg)]
    ringe = []
    for r, a in prof:
        mp = v_add(c, d, a)
        if r < 1e-6:
            ringe.append([N.p(*mp)] * seg)
        else:
            ringe.append([N.p(*v_add(v_add(mp, u, r * cs), v, r * sn)) for cs, sn in rich])
    for k in range(len(prof) - 1):
        if not mats[k]:
            continue
        (r1, a1), (r2, a2) = prof[k], prof[k + 1]
        na, nr = r2 - r1, -(a2 - a1)
        for q in range(seg):
            cs, sn = (rich[q][0] + rich[(q + 1) % seg][0]) / 2, (rich[q][1] + rich[(q + 1) % seg][1]) / 2
            nach = v_add(v_add((0, 0, 0), d, na), v_add(v_add((0, 0, 0), u, cs), v, sn), nr)
            A, B = ringe[k], ringe[k + 1]
            N.fl((A[q], A[(q + 1) % seg], B[(q + 1) % seg], B[q]), mats[k], nach)


def rad(N, x, s, yw, R, b, rf, lod=False, ww=None, felge=LACK, kappe=CHROM, seg=14, z=None, d=None):
    """Rad: Mittelebene bei |y| = yw, Seite s, Reifenbreite b, Felgenradius rf. ww: Material des Weißwandrings."""
    c = (x, s * yw, R if z is None else z); d = d or (0, s, 0); h = b / 2
    u = (0, 0, 1) if abs(d[0]) > 0.5 else (1, 0, 0)
    if lod:
        dreh(N, c, d, [(0, h), (rf, h), (R, h - 0.04), (R, -h), (0, -h)], [felge, GUMMI, GUMMI, INNEN], seg=8, u=u)
        return
    prof = [(0, h + 0.035), (0.08, h + 0.028), (0.13, h + 0.004), (rf - 0.03, h - 0.025), (rf, h - 0.005), (rf + 0.04, h + 0.004)]
    mats = [kappe, kappe, felge, felge, GUMMI]
    if ww:
        prof.append((rf + 0.09, h + 0.004)); mats.append(ww)
    prof += [(R - 0.03, h - 0.025), (R, h - 0.07), (R, -h + 0.07), (R - 0.04, -h), (0, -h + 0.02)]
    mats += [GUMMI, GUMMI, GUMMI, GUMMI, INNEN]
    dreh(N, c, d, prof, mats, seg=seg, u=u)


def lampe(N, c, d, r, glas=VORN, ring=CHROM, topf=CHROM, lod=False, seg=14, tief=0.16):
    """Runde Lampe mit gewölbtem Glas, Chromring und Topf; c = Mitte der Glasfläche, d = Leuchtrichtung."""
    if lod:
        dreh(N, c, d, [(0, 0.02), (r, 0.0), (r * 0.8, -tief)], [glas, topf], seg=6)
        return
    if r < 0.09:
        dreh(N, c, d, [(0, 0.025), (r * 0.82, 0.006), (r, 0.014), (r * 1.12, -0.01), (r * 0.7, -tief)], [glas, ring, ring, topf], seg=seg)
        return
    prof = [(0, 0.035), (r * 0.6, 0.026), (r * 0.84, 0.004), (r * 0.98, 0.024), (r * 1.14, 0.0), (r * 1.1, -0.03), (r * 0.9, -tief * 0.6), (r * 0.45, -tief)]
    dreh(N, c, d, prof, [glas, glas, ring, ring, ring, topf, topf], seg=seg)


def stange(N, x0, y, z, h, tief, m=CHROM, lod=False, zurueck=0.10, vorn=1, fm=None):
    """Stoßstange (oder Lichtbalken) quer über die Breite 2*y bei x0, vorn=1 / hinten=-1, Enden zurückgezogen.
    fm(Flächenmitte) -> Material, sonst m."""
    if lod and not fm:
        N.quader((x0, 0, z), (tief, 2 * y, h), m)
        return
    n = 0 if lod else 1
    P = quer(h / 2, h / 2 * 0.9, -tief / 2, tief / 2, 0.02, min(0.06, tief / 2), n=n)
    ts = (-1, -0.75, -0.4, 0, 0.4, 0.75, 1)
    K = [st(t * y, P, c=(x0 - vorn * zurueck * abs(t) ** 4, vorn * t * y, z)) for t in ts]
    ss = [y * t for t in ((-1, 0, 1) if lod else (-1, -0.82, -0.55, 0, 0.55, 0.82, 1))]
    f = (lambda mm, b, bt, s: fm(mm)) if fm else (lambda mm, b, bt, s: m)
    schale(N, Huelle(K, n=n), ss, f, achse=(0, 0, 1), kv=m, kh=m, wv=0.01, wh=0.01)


def rand_y(H, x, z):
    """y der Außenhaut einer Längsschale an der Stelle x in der Höhe z (von unten her erste Kreuzung)."""
    c, P = H(x)
    for j in range(len(P) - 1):
        a, b = P[j], P[j + 1]
        if b[1] > 0.02 and min(a[2], b[2]) <= z <= max(a[2], b[2]) and abs(b[2] - a[2]) > 1e-6:
            return c[1] + misch(a[1], b[1], (z - a[2]) / (b[2] - a[2]))
    return c[1] + max(q[1] for q in P)


def flicken(N, H, x0, x1, z0, z1, s, mf, nx=1, nz=1, ab=0.012):
    """Flache Auflage auf der Seitenwand (Schachbrett): Raster nx*nz, ab = Abstand zur Haut, Lippen rundum."""
    P = [[N.p(x0 + (x1 - x0) * i / nx, s * (rand_y(H, x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * k / nz) + ab), z0 + (z1 - z0) * k / nz)
          for k in range(nz + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for k in range(nz):
            N.fl((P[i][k], P[i + 1][k], P[i + 1][k + 1], P[i][k + 1]), mf(i, k), (0, s, 0))
    rand = [P[i][0] for i in range(nx)] + [P[nx][k] for k in range(nz)] + [P[i][nz] for i in range(nx, 0, -1)] + [P[0][k] for k in range(nz, 0, -1)]
    hin = [N.p(N.v[q][0], N.v[q][1] - s * (ab + 0.006), N.v[q][2]) for q in rand]
    m = (sum(N.v[q][0] for q in rand) / len(rand), 0, sum(N.v[q][2] for q in rand) / len(rand))
    for k in range(len(rand)):
        a, b = rand[k], rand[(k + 1) % len(rand)]
        c = ((N.v[a][0] + N.v[b][0]) / 2 - m[0], 0, (N.v[a][2] + N.v[b][2]) / 2 - m[2])
        N.fl((a, b, hin[(k + 1) % len(rand)], hin[k]), DUNKEL, c)


def stern(N, H, x, z, s, r):
    """Fünfzackiger Stern (Gold) auf der Seitenwand."""
    pk = [(x + (r if k % 2 == 0 else r * .45) * math.sin(math.pi * k / 5), z + (r if k % 2 == 0 else r * .45) * math.cos(math.pi * k / 5)) for k in range(10)]
    y = rand_y(H, x, z)
    vo = [N.p(px, s * (y + 0.014), pz) for px, pz in pk]; hi = [N.p(px, s * (y - 0.01), pz) for px, pz in pk]
    mi = N.p(x, s * (y + 0.016), z)
    for k in range(10):
        N.fl((vo[k], vo[(k + 1) % 10], mi), 'chrom_e0b040', (0, s, 0))
        N.fl((vo[k], hi[k], hi[(k + 1) % 10], vo[(k + 1) % 10]), 'chrom_e0b040', (pk[k][0] - x, 0, pk[k][1] - z))


def griff(N, H, x, z, s):
    y = rand_y(H, x, z)
    N.quader((x, s * (y + 0.008), z), (0.15, 0.03, 0.035), CHROM, ohne='y' if s > 0 else 'Y')


def schild(N, x, z, vorn, b=0.32, h=0.16):
    d = 0.014 if vorn else -0.014
    N.quader((x + d / 2, 0, z), (abs(d), b, h), KENNZ, ohne='x' if vorn else 'X')


def spiegel(N, x, y, z, s, lod=False, r=0.07, arm=0.16, m=CHROM):
    """Runder Außenspiegel auf einem Arm, der von (x, y, z) nach außen ragt."""
    kopf = (x, s * (y + arm), z + 0.05)
    if lod:
        N.quader(kopf, (0.04, 2 * r, 2 * r), DUNKEL)
        return
    N.quader((x, s * (y + arm / 2), z + 0.02), (0.03, arm, 0.025), DUNKEL)
    dreh(N, kopf, (-1, 0, 0), [(0, 0.02), (r, 0.0), (r, -0.025), (r * 0.6, -0.05), (0, -0.05)], [CHROM, DUNKEL, m, m], seg=10)


# ------------------------------------------------------------------------------------------------ Fahrzeuge

class Wagen:
    """Gemeinsames: Räder, Zusammenbau. Unterklassen bauen in form(N, T) Haut (N, mit Glas-Rahmen) und Teile (T)."""
    R, RB, RF, SPUR = 0.36, 0.24, 0.22, 0.74
    ACH = ()                       # (x, Reifenbreite oder None)
    WW = None; FELGE = LACK; KAPPE = CHROM
    RAHMEN = (0.022, 0.012, CHROM)

    def baue(self, name, lod=False):
        self.lod = lod; self.n = 0 if lod else 3
        N, T = Netz(), Netz()
        self.form(N, T)
        for x, b in self.ACH:
            for s in (1, -1):
                rad(T, x, s, self.SPUR, self.R, b or self.RB, self.RF, lod, self.WW, self.FELGE, self.KAPPE)
        haut = N.objekt(name + '_haut', winkel=48, rahmen=None if lod else self.RAHMEN)
        return fuege(name, [haut, T.objekt(name + '_teile', hart=(KENNZ,))])


class Limo(Wagen):
    """Stromlinien-Limousine der 40er: schmale Haube, freistehende Kotflügel-Pontons, Fließheck, Trittbretter."""
    ACH = ((1.40, None), (-1.42, None))
    WW = WEISSW
    KOTFL = LACK; DACH = CREME; TUER = None
    NAEHTE = (0.64, -0.16, -0.90)
    FENSTER = ((0.36, -0.10, 'v'), (-0.22, -0.84, 'h'))
    SCHEIBE_V = (0.46, 0.84); SCHEIBE_H = (-1.62, -0.98)
    RU, BAUCH, MITTE, GURT = .07, .012, .035, CHROM         # Rumpf: Eckradius unten, Bauch, Haubenleiste, Gürtellinie
    RBOEGEN = (); RFEST = (1.5, 1.0, -1.3, -1.8, -2.09); RLOD = (0, 2, 3, 5, 7, 8)
    AFEST = (0.64, -1.2)
    PONTON = (.74, .21, .17, .05, .13, .44)                 # Mitte y, halbe Breite unten/oben, Radien, Bogenradius
    BRETT = (-0.95, 0.75, .74, .17, .31, .39)               # Trittbrett x0, x1, y, halbe Breite, z0, z1
    SV = SH = (-1, 1)
    f_kappe_v = f_kappe_ah = None

    def rumpf_keys(self):
        return [(2.02, .50, .28, .44, .84, .12, .02), (1.75, .52, .40, .40, .92, .14, .05), (1.20, .56, .48, .38, .97, .15, .05),
                (0.80, .70, .69, .36, 1.01, .13, .03), (0.30, .74, .73, .34, 1.03, .12, .02), (-0.95, .74, .73, .34, 1.03, .12, .02),
                (-1.60, .72, .66, .36, .98, .16, .03), (-2.00, .62, .50, .40, .82, .20, .03), (-2.16, .48, .36, .44, .68, .18, .02)]

    def aufbau_keys(self):
        return [(0.84, .66, .62, .96, 1.07, .05, 0), (0.44, .70, .55, .96, 1.47, .17, .04), (-0.30, .71, .56, .96, 1.50, .17, .04),
                (-0.92, .70, .55, .96, 1.41, .17, .04), (-1.45, .64, .51, .92, 1.20, .16, .03), (-1.98, .54, .44, .72, .90, .14, .02)]

    def form(self, N, T):
        lod, n = self.lod, self.n
        sei = (0.55,) if lod else (0.5, 0.86)
        K = [st(x, quer(wu, wo, zb, zt, self.RU, ro, kr, sei, self.BAUCH, n, 0 if lod else self.MITTE)) for x, wu, wo, zb, zt, ro, kr in self.rumpf_keys()]
        self.rumpf = H = Huelle(K, self.RBOEGEN, n=n, ns=len(sei))
        if lod:
            ss = stellen([K[i]['s'] for i in self.RLOD], self.RBOEGEN, 2)
        else:
            ss = stellen([k['s'] for k in K] + list(self.RFEST), self.RBOEGEN, 5, naehte=self.NAEHTE)
        schale(N, H, ss, self.f_rumpf, kv=self.f_kappe_v or LACK, kh=LACK, wv=0.02, wh=0.03, sv=self.SV if not lod else (-1, -.5, .5, 1))
        # Aufbau: Fenster, Dach, Scheiben
        K = [st(x, quer(wu, wo, zb, zt, .02, ro, kr, (0.12, 0.86), 0.0, n, 0 if lod else 0.03)) for x, wu, wo, zb, zt, ro, kr in self.aufbau_keys()]
        self.aufbau = A = Huelle(K, n=n, ns=2)
        fest = [k['s'] for k in K]
        if not lod:
            fest += list(self.AFEST) + [a for f in self.FENSTER for a in f[:2]] + list(self.SCHEIBE_H) + list(self.SCHEIBE_V)
            fest = [x for x in fest if A.k[0]['s'] <= x <= A.k[-1]['s']]
        schale(N, A, stellen(fest), self.f_aufbau, kv=LACK, kh=self.f_kappe_ah or self.DACH, wh=0.02, sh=self.SH)
        # Kotflügel-Pontons und Trittbretter
        for s in (1, -1):
            for vorn in (True, False):
                self.ponton(N, s, vorn)
            if not lod:
                x0, x1, y, w, z0, z1 = self.BRETT
                B = Huelle([st(x, quer(w, w, z0, z1, .02, .03, 0, (), 0, 1), c=(x, s * y, 0)) for x in (x0, x1)], n=1)
                schale(N, B, [x0, x1], lambda m, b, bt, sg: GUMMI if bt <= 1 else self.KOTFL, kv=self.KOTFL, kh=self.KOTFL)
        self.teile(T)

    def ponton(self, N, s, vorn):
        lod = self.lod; n = 0 if lod else 2
        yc, wu, wo, ru, ro, ra = self.PONTON
        spec = self.ponton_keys(vorn)
        if not spec:
            return
        K = [st(x, quer(wu * w, wo * w, zb, zt, ru, ro, 0, (), 0, n), c=(x, s * yc, 0)) for x, zb, zt, w in spec]
        bg = ((self.ACH[0 if vorn else 1][0], ra, self.R),)
        H = Huelle(K, bg, n=n)
        xa, ra, _ = bg[0]
        ss = stellen([K[0]['s'], K[-1]['s']] if lod else [k['s'] for k in K if abs(k['s'] - xa) > ra], bg, 2 if lod else 5)
        kv = None if (lod and not vorn) else self.KOTFL; kh = None if (lod and vorn) else self.KOTFL
        schale(N, H, ss, lambda m, b, bt, sg: INNEN if b <= -max(n, 1) else self.KOTFL, kv=kv, kh=kh, wv=.03, wh=.03)

    def ponton_keys(self, vorn):
        if vorn:
            return [(.55, .36, .41, .8), (.82, .36, .58, 1), (1.10, .36, .86, 1), (1.45, .36, .97, 1), (1.80, .38, .91, 1), (2.06, .40, .78, .95), (2.18, .44, .64, .78)]
        return [(-2.20, .46, .68, .78), (-2.06, .40, .80, .95), (-1.75, .36, .90, 1), (-1.42, .36, .94, 1), (-1.05, .36, .82, 1), (-.80, .36, .54, 1), (-.60, .36, .41, .8)]

    def naht(self, x):
        return any(abs(x - a) < 0.007 for a in self.NAEHTE)

    def f_rumpf(self, m, b, bt, s):
        x, y, z = m
        if b <= -max(self.n, 1):
            return INNEN
        if not self.lod:
            if self.MITTE and bt == 0 and x > 0.9:
                return CHROM                       # Mittelleiste auf der Haube
            if b == 2:
                return self.GURT                   # Gürtellinie
            if -1 <= b <= 1 and self.naht(x):
                return DUNKEL
        if self.TUER and -1 <= b <= (0 if self.lod else 1) and self.NAEHTE[-1] < x < self.NAEHTE[0]:
            return self.TUER
        return LACK

    def f_aufbau(self, m, b, bt, s):
        x, y, z = m
        if b < 1:
            return LACK
        if b == 1:
            for x0, x1, g in self.FENSTER:
                if x1 < x < x0:
                    return GLAS + '#' + g + ('l' if s > 0 else 'r')
            return LACK
        if b >= 4 or (self.lod and b >= 3 and bt == 0):
            for (x0, x1), g in ((self.SCHEIBE_V, 'ws'), (self.SCHEIBE_H, 'hs')):
                if x0 < x < x1:
                    return self.DACH if (bt == 0 and not self.lod) else GLAS + '#' + g
        return self.DACH

    def teile(self, T):
        lod = self.lod; H = self.rumpf
        # Grill: Chromrahmen, dunkle Fläche, dicke Stäbe
        if lod:
            T.quader((2.03, 0, .63), (.06, .40, .30), DUNKEL, ohne='x')
        else:
            G = Huelle([st(x, quer(.22, .19, .47, .82, .07, .10, 0, (), 0, 2)) for x in (1.96, 2.07)], n=2)
            schale(T, G, [1.96, 2.07], lambda m, b, bt, s: CHROM, kv=DUNKEL, wv=-0.01)
        for s in (1, -1):
            lampe(T, (2.17, s * .74, .62), (1, 0, .06), .14, lod=lod)
            lampe(T, (-2.20, s * .74, .58), (-1, 0, .25), .075, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (2.03, s * .42, .54), (1, 0, 0), .045, BLINK, seg=10, tief=.06)
                for x in (0.50, -0.30):
                    griff(T, H, x, .85, s)
        stange(T, 2.22, .92, .40, .15, .10, CHROM, lod, .12, 1)
        stange(T, -2.24, .92, .42, .15, .10, CHROM, lod, .12, -1)
        if lod:
            return
        for k in range(5):
            T.quader((2.075, -0.14 + 0.07 * k, .645), (.03, .034, .31), CHROM)
        for s in (1, -1):
            for x in (2.25, -2.25):
                dreh(T, (x, s * .30, .42), (0, 0, 1), [(0, .12), (.045, .06), (.045, -.07), (0, -.11)], [CHROM] * 3, seg=8)
        dreh(T, (2.0, 0, .86), (1, 0, .25), [(0, .09), (.022, .04), (.018, -.04), (0, -.06)], [CHROM] * 3, seg=8)
        schild(T, -2.165, .54, False)
        dreh(T, (-2.20, -.45, .27), (-1, 0, 0), [(0, -.02), (.028, 0), (.04, 0), (.04, -.3)], [DUNKEL, CHROM, CHROM], seg=8)


class Taxi(Limo):
    """Aufrechte Stufenheck-Limousine: schwarze Kotflügel, Schachbrett-Band, Dachschild."""
    KOTFL = SCHWARZ; DACH = LACK; WW = None
    FENSTER = ((0.34, -0.12, 'v'), (-0.24, -0.86, 'h'))
    SCHEIBE_V = (0.50, 0.80); SCHEIBE_H = (-1.20, -0.98)
    RUECK = 'stufe'

    def rumpf_keys(self):
        return [(2.02, .50, .28, .44, .86, .12, .02), (1.75, .52, .40, .40, .93, .14, .05), (1.20, .56, .48, .38, .98, .15, .05),
                (0.80, .70, .69, .36, 1.02, .13, .03), (0.30, .74, .73, .34, 1.04, .12, .02), (-1.20, .74, .73, .34, 1.04, .12, .02),
                (-1.80, .73, .70, .36, 1.02, .13, .03), (-2.06, .66, .58, .40, .94, .16, .03), (-2.18, .52, .42, .44, .80, .16, .02)]

    def aufbau_keys(self):
        return [(0.82, .66, .62, .96, 1.07, .05, 0), (0.52, .70, .58, .96, 1.58, .15, .04), (-0.70, .71, .59, .96, 1.60, .15, .04),
                (-0.98, .70, .58, .96, 1.54, .14, .03), (-1.22, .68, .56, .96, 1.08, .06, 0)]

    def teile(self, T):
        super().teile(T)
        # Dachschild: dunkler Kasten, leuchtende Felder vorn und hinten
        n = 1 if self.lod else 2
        S = Huelle([st(x, quer(.34, .31, 1.60, 1.84, .02, .07, 0, (), 0, n)) for x in (-0.36, -0.12)], n=n)
        leucht = lambda m, r, c: 'lichtblinker_ffd23c' if (c == 1 and 2 <= r <= S.K - 4) else DUNKEL
        schale(T, S, [-0.36, -0.12], lambda m, b, bt, s: DUNKEL, kv=leucht, kh=leucht, sv=(-1, -0.86, 0.86, 1), sh=(-1, -0.86, 0.86, 1))
        if self.lod:
            return
        for s in (1, -1):
            flicken(T, self.rumpf, 0.60, -0.88, .74, .86, s, lambda i, k: 'matt_111214' if (i + k) % 2 else 'matt_f4f0e4', 18, 2)


class Polizei(Limo):
    """Fließheck-Limousine in Weiß mit schwarzen Türen und Kotflügeln, Lichtbalken, Stern auf der Tür."""
    KOTFL = SCHWARZ; DACH = LACK; TUER = SCHWARZ; WW = None; FELGE = SCHWARZ

    def teile(self, T):
        super().teile(T)
        lod = self.lod
        rot, blau = 'lichtblinker_ff2a22', 'lichtblinker_2a64ff'
        if lod:
            for s, m in ((1, rot), (-1, blau)):
                T.quader((-0.10, s * .30, 1.63), (.24, .44, .13), m)
        else:
            stange(T, -0.10, .52, 1.63, .13, .26, DUNKEL, lod, .03, 1, fm=lambda m: rot if m[1] > .09 else blau if m[1] < -.09 else DUNKEL)
        T.quader((-0.10, 0, 1.54), (.14, .6, .06), DUNKEL, ohne='z')
        if lod:
            return
        for s in (1, -1):
            stern(T, self.rumpf, 0.24, .64, s, .10)
        lampe(T, (0.78, -.76, 1.08), (1, 0, 0), .06, VORN, seg=10, tief=.10)


class Gelaende(Limo):
    """Kantiger Geländewagen: flache Kotflügel, aufrechte Scheibe, helles Hardtop, Reserverad hinten, Dachträger."""
    R, RB, RF, SPUR = 0.42, 0.30, 0.24, 0.80
    ACH = ((1.55, None), (-1.45, None))
    WW = None; FELGE = STAHL
    RAHMEN = (0.022, 0.012, DUNKEL)
    KOTFL = LACK; DACH = CREME; TUER = None
    RU, BAUCH, MITTE, GURT = .05, 0.0, 0.0, LACK
    RBOEGEN = ((-1.45, .52, .42),); RFEST = (1.0,); RLOD = (0, 2, 3, 4, 5)
    NAEHTE = (0.66, -0.02, -0.84)
    FENSTER = ((0.58, 0.04, 'v'), (-0.08, -0.78, 'm'), (-0.90, -1.94, 'h'))
    SCHEIBE_V = (0.70, 0.80); SCHEIBE_H = (9.0, 9.0)
    AFEST = ()
    PONTON = (.80, .20, .19, .03, .06, .52)
    BRETT = (-1.0, 0.62, .80, .15, .42, .50)
    SV = (-1,) + tuple(-.45 + .1 * k for k in range(10)) + (1,)
    SH = (-1, -.78, .78, 1)

    def rumpf_keys(self):
        return [(2.08, .56, .54, .52, 1.06, .06, .01), (1.95, .58, .56, .50, 1.10, .07, .02), (1.0, .60, .58, .50, 1.14, .08, .02),
                (0.80, .84, .82, .48, 1.16, .08, .02), (-2.05, .84, .82, .48, 1.16, .08, .02), (-2.12, .80, .78, .52, 1.12, .07, .01)]

    def aufbau_keys(self):
        return [(0.80, .80, .78, 1.06, 1.17, .04, 0), (0.70, .82, .76, 1.06, 1.86, .10, .03), (-2.04, .82, .76, 1.06, 1.88, .10, .03),
                (-2.12, .80, .74, 1.08, 1.84, .09, .02)]

    def ponton_keys(self, vorn):
        if vorn:
            return [(.55, .48, .53, .8), (.80, .48, .84, 1), (1.0, .48, 1.06, 1), (2.10, .50, 1.08, 1), (2.28, .56, 1.02, .95)]

    def f_kappe_v(self, m, r, c):                  # Kühlergrill: senkrechte Schlitze
        b = r - (self.n + 1)
        if 0 <= b <= 1 and c % 2 == 1 and (self.lod or 1 <= c <= 9):
            return DUNKEL
        return LACK

    def f_kappe_ah(self, m, r, c):                 # Heckscheibe im Hardtop
        b = r - (self.n + 1)
        if c == 1 and b == 1:
            return GLAS + '#hs'
        return self.DACH if b >= 2 else LACK

    def teile(self, T):
        lod, H = self.lod, self.rumpf
        for s in (1, -1):
            lampe(T, (2.12, s * .40, .86), (1, 0, 0), .13, lod=lod)
            lampe(T, (-2.13, s * .70, .80), (-1, 0, 0), .07, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (2.30, s * .80, .88), (1, 0, 0), .05, BLINK, seg=10, tief=.06)
                spiegel(T, 0.74, .80, 1.12, s, arm=.15)
                for x in (0.50, -0.20):
                    griff(T, H, x, 1.0, s)
        stange(T, 2.34, .94, .50, .20, .14, STAHL, lod, .0, 1)
        stange(T, -2.30, .90, .52, .18, .12, STAHL, lod, .0, -1)
        rad(T, -2.27, 1, 0, .38, .24, .22, lod, None, STAHL, LACK, z=1.16, d=(-1, 0, 0))
        T.quader((-2.135, 0, 1.16), (.05, .22, .22), STAHL)
        if lod:
            return
        for s in (1, -1):
            T.quader((-0.75, s * .64, 1.96), (2.5, .05, .05), STAHL)
            for x in (0.35, -1.85):
                T.quader((x, s * .64, 1.92), (.06, .05, .07), STAHL)
        for x in (0.2, -0.75, -1.7):
            T.quader((x, 0, 1.995), (.06, 1.30, .04), STAHL)
        schild(T, -2.125, .70, False)


class Kasten(Wagen):
    """Ein durchgehender Wagenkasten (Lieferwagen, Bus). Die Wand hat Reihen auf festen Höhen HZ; jedes Band zwischen
    zwei Reihen trägt einen Namen (BAND), danach richten sich Farbe, Fenster, Fugen."""
    NB = 3; BAUCH = 0.0; MITTE = 0.0; WV = WH = 0.05; NAEHTE = (); FEST = ()
    SVL = SHL = (-1, -.6, .6, 1)

    def form(self, N, T):
        lod = self.lod; n = self.n = 0 if lod else self.NB
        hz = self.HZ_LOD if lod else self.HZ
        self.band = self.BAND_LOD if lod else self.BAND
        z0, z1 = self.ZW
        sei = [(z - z0) / (z1 - z0) for z in hz]
        K = [st(x, quer(wu, wo, zb, zt, ru, ro, kr, sei, self.BAUCH, n, 0 if lod else self.MITTE)) for x, wu, wo, zb, zt, ru, ro, kr in self.KEYS]
        self.w0 = n + 1
        self.rumpf = H = Huelle(K, self.BOEGEN, n=n, ns=len(sei), sr=n + 2 + hz.index(self.SR[lod]))
        if lod:
            ss = stellen([K[i]['s'] for i in self.KLOD], self.BOEGEN, 2)
        else:
            ss = stellen([k['s'] for k in K] + list(self.FEST), self.BOEGEN, 5, naehte=self.NAEHTE)
        schale(N, H, ss, self.f_seite, kv=self.f_vorn, kh=self.f_hinten, wv=self.WV, wh=self.WH,
               sv=self.SVL if lod else self.SV, sh=self.SHL if lod else self.SH)
        self.teile(T)

    def zone(self, b):
        if b <= -max(self.n, 1):
            return 'boden'
        if b < 0:
            return self.band[0]
        return self.band[b] if b < len(self.band) else 'dach'

    def naht(self, x):
        return any(abs(x - a) < 0.007 for a in self.NAEHTE)


class Transporter(Kasten):
    """Runder Lieferwagen der 50er: kurze Knubbelnase, geteilte Frontscheibe, Schriftfeld in Creme, dunkle Schürze."""
    R, RB, RF, SPUR = 0.38, 0.26, 0.23, 0.80
    ACH = ((1.85, None), (-1.75, None))
    WW = None; FELGE = LACK; KAPPE = CHROM
    RAHMEN = (0.024, 0.012, DUNKEL)
    MITTE = 0.03
    KEYS = [(2.80, .78, .64, .42, .98, .08, .26, .02), (2.60, .90, .80, .40, 1.14, .08, .28, .03), (2.15, .95, .88, .38, 1.30, .08, .30, .03),
            (1.60, .96, .88, .38, 2.30, .08, .34, .04), (-2.70, .96, .88, .38, 2.30, .08, .34, .04), (-2.86, .93, .84, .40, 2.24, .08, .32, .03)]
    KLOD = (0, 2, 3, 5)
    ZW = (.46, 1.96)
    HZ = (.70, 1.18, 1.22, 1.80, 1.84); BAND = ('schuerze', 'lack', 'fuge', 'feld', 'fuge', 'lack')
    HZ_LOD = (.70, 1.18, 1.84); BAND_LOD = ('schuerze', 'lack', 'feld', 'lack')
    SR = {False: 1.18, True: 1.18}
    BOEGEN = ((1.85, .48, .38), (-1.75, .48, .38))
    NAEHTE = (1.56, 0.97, 0.92, -2.45)
    FEST = (2.12, 1.0, 1.52, -0.8)
    SV = (-1, 1)
    SH = (-1, -.84, -.03, .03, .84, 1)

    def f_seite(self, m, b, bt, s):
        x, y, z = m; zn = self.zone(b)
        if zn == 'boden':
            return INNEN
        if zn == 'schuerze':
            return SCHWARZ
        if zn == 'dach':
            if 1.62 < x < 2.12 and b >= len(self.band) + (2 if not self.lod else 0):
                return DUNKEL if (bt == 0 and not self.lod) else GLAS + '#ws'
            return LACK
        if not self.lod and self.naht(x):
            return DUNKEL
        if 1.0 < x < 1.52 and zn in ('fuge', 'feld'):
            return GLAS + '#t' + ('l' if s > 0 else 'r')
        if -2.45 < x < 0.92:
            if zn == 'fuge':
                return DUNKEL
            if zn == 'feld':
                return CREME
        return LACK

    def f_vorn(self, m, r, c):
        zn = self.zone(r - self.w0)
        return SCHWARZ if zn in ('schuerze', 'boden') else LACK

    def f_hinten(self, m, r, c):
        zn = self.zone(r - self.w0)
        if zn in ('schuerze', 'boden'):
            return SCHWARZ
        if not self.lod and c == 2:
            return DUNKEL                          # Spalt zwischen den Hecktüren
        if zn == 'feld' and c in (1, 3) or (self.lod and zn == 'feld' and c == 1):
            return GLAS + '#h' + str(c)
        return LACK

    def teile(self, T):
        lod, H = self.lod, self.rumpf
        if lod:
            T.quader((2.78, 0, .64), (.08, .60, .24), DUNKEL, ohne='x')
        else:
            G = Huelle([st(x, quer(.34, .31, .50, .78, .06, .10, 0, (), 0, 2)) for x in (2.74, 2.84)], n=2)
            schale(T, G, [2.74, 2.84], lambda m, b, bt, s: CHROM, kv=DUNKEL, wv=-0.01)
            for z in (.56, .64, .72):
                T.quader((2.845, 0, z), (.03, .62, .035), CHROM)
        for s in (1, -1):
            lampe(T, (2.79, s * .55, .80), (1, s * .2, 0), .13, lod=lod)
            lampe(T, (-2.87, s * .78, .74), (-1, 0, 0), .08, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (2.72, s * .78, .66), (1, s * .3, 0), .045, BLINK, seg=10, tief=.06)
                spiegel(T, 1.66, .90, 1.66, s, arm=.12)
                griff(T, H, 1.10, 1.10, s)
        stange(T, 2.84, .92, .42, .16, .10, CHROM, lod, .10, 1)
        stange(T, -2.85, .92, .44, .16, .10, CHROM, lod, .06, -1)
        if not lod:
            schild(T, -2.905, .60, False)


GRUEN = 'metall_1f5a4a'


class Bus(Kasten):
    """Doppeldecker: zwei Fensterbänder, grüne Bänder auf Creme, leuchtende Zielanzeige, Tür rechts vorn."""
    R, RB, RF, SPUR = 0.52, 0.32, 0.30, 0.98
    ACH = ((4.35, 0.32), (-3.55, 0.46))
    WW = None; FELGE = STAHL; KAPPE = CHROM
    RAHMEN = (0.03, 0.015, DUNKEL)
    NB = 2; BAUCH = 0.01; WV = 0.10; WH = 0.08
    KEYS = [(5.88, 1.17, 1.11, .44, 3.98, .10, .40, .03), (5.78, 1.23, 1.18, .42, 4.10, .10, .42, .05), (5.55, 1.25, 1.21, .40, 4.15, .10, .42, .05),
            (-5.70, 1.25, 1.21, .40, 4.15, .10, .42, .05), (-5.84, 1.22, 1.17, .42, 4.10, .10, .42, .05), (-5.90, 1.17, 1.11, .44, 4.0, .10, .40, .03)]
    KLOD = (0, 2, 3, 5)
    ZW = (.50, 3.73)
    HZ = (1.10, 1.16, 1.30, 2.05, 2.18, 2.44, 2.58, 3.36)
    BAND = ('gruen', 'chrom', 'lack', 'fu', 'lack', 'gruen', 'lack', 'fo', 'lack')
    HZ_LOD = (1.16, 1.30, 2.05, 2.18, 2.44, 2.58, 3.36)
    BAND_LOD = ('gruen', 'lack', 'fu', 'lack', 'gruen', 'lack', 'fo', 'lack')
    SR = {False: 1.16, True: 1.16}
    BOEGEN = ((4.35, .62, .52), (-3.55, .62, .52))
    UNTEN = ((4.82, 3.30), (3.18, 1.66), (1.54, 0.02), (-0.10, -1.62), (-1.74, -3.26), (-3.38, -4.90), (-5.02, -5.50))
    OBEN = ((5.50, 4.94),) + UNTEN
    TUER = (5.50, 4.96)
    NAEHTE = (5.23,)
    FEST = tuple(a for f in OBEN for a in f) + TUER
    SV = (-1, -.9, -.55, -.04, .04, .55, .9, 1)
    SH = (-1, -.88, .88, 1)

    def f_seite(self, m, b, bt, s):
        x, y, z = m; zn = self.zone(b)
        if zn == 'boden':
            return INNEN
        if s < 0 and self.TUER[1] < x < self.TUER[0] and zn in ('gruen', 'chrom', 'lack', 'fu') and z < 2.05:
            if not self.lod and self.naht(x):
                return DUNKEL
            return SCHWARZ if zn in ('gruen', 'chrom') else GLAS + '#tuer'
        if zn == 'gruen':
            return GRUEN
        if zn == 'chrom':
            return CHROM
        if zn in ('fu', 'fo'):
            if self.lod:
                return GLAS if -5.5 < x < (5.5 if zn == 'fo' else 5.0) else LACK
            for k, (x0, x1) in enumerate(self.OBEN if zn == 'fo' else self.UNTEN + ((self.TUER,) if s > 0 else ())):
                if x1 < x < x0:
                    return GLAS + '#' + zn + str(k) + ('l' if s > 0 else 'r')
        return LACK

    def f_vorn(self, m, r, c):
        zn = self.zone(r - self.w0); innen = 0 < c < len(self.SVL if self.lod else self.SV) - 2
        mitte = not self.lod and c == 3
        if zn in ('fu', 'fo') and innen:
            return DUNKEL if mitte else GLAS + '#v' + zn
        if zn == 'gruen' and r - self.w0 > 2 and innen:
            return 'lichtblinker_ffcf5a'               # Zielanzeige
        return {'gruen': GRUEN, 'boden': GRUEN, 'chrom': CHROM}.get(zn, LACK)

    def f_hinten(self, m, r, c):
        zn = self.zone(r - self.w0)
        if zn in ('fu', 'fo') and c == 1:
            return GLAS + '#h' + zn
        return {'gruen': GRUEN, 'boden': GRUEN, 'chrom': CHROM}.get(zn, LACK)

    def teile(self, T):
        lod = self.lod
        for s in (1, -1):
            lampe(T, (5.92, s * .84, .78), (1, 0, 0), .15, lod=lod)
            lampe(T, (-5.94, s * .98, .80), (-1, 0, 0), .09, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (5.90, s * 1.0, .56), (1, 0, 0), .05, BLINK, seg=10, tief=.06)
                T.quader((5.70, s * 1.30, 2.02), (.05, .14, .05), DUNKEL)
                spiegel(T, 5.80, 1.24, 1.96, s, arm=.08, r=.09)
        stange(T, 5.90, 1.18, .46, .22, .12, STAHL, lod, .14, 1)
        stange(T, -5.92, 1.18, .48, .22, .12, STAHL, lod, .14, -1)
        if lod:
            return
        for z in (.62, .74, .86):
            T.quader((5.965, 0, z), (.03, .70, .04), CHROM)
        for x in (2.0, -2.0):
            T.quader((x, 0, 4.19), (.9, .7, .08), LACK, ohne='z')
        schild(T, -5.985, .62, False)


# ------------------------------------------------------------------------------------------------ Ausgabe

TYPEN = dict(limo=Limo, taxi=Taxi, gelaende=Gelaende, transporter=Transporter, bus=Bus, polizei=Polizei)
LAENGE = dict(limo=4.6, taxi=4.6, gelaende=4.85, transporter=5.8, polizei=4.6, bus=12.0)


def alle(nur=None, lod=True):
    leeren()
    wurzeln = []
    for n, kl in TYPEN.items():
        if nur and n not in nur:
            continue
        wurzeln.append(kl().baue(n, False))
        if lod:
            wurzeln.append(kl().baue(n + '_lod1', True))
    return wurzeln


def pruefe(wurzeln):
    """Maße (wie das Spiel sie liest), Mitte, Dreiecke, Materialnamen."""
    for o in wurzeln:
        vs = [v.co for v in o.data.vertices]
        lo = [min(v[k] for v in vs) for k in range(3)]; hi = [max(v[k] for v in vs) for k in range(3)]
        soll = LAENGE.get(o.name.replace('_lod1', ''), 0)
        print('%-18s L %.3f (soll %.2f) B %.3f H %.3f  Mitte x %+.3f y %+.3f  z0 %+.3f  %5d Dreiecke' % (
            o.name, hi[0] - lo[0], soll, hi[1] - lo[1], hi[2], (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, lo[2], dreiecke(o)))
        for m in o.data.materials:
            a, _, h = m.name.partition('_')
            assert len(h) == 6 and '.' not in m.name and (a != 'lack' or h == 'ffffff'), m.name


FARBEN = dict(limo='a81a1a', taxi='f2b70a', polizei='f2f2f0', bus='f2f2f0', transporter='e8c020', gelaende='27452f')
ART = dict(lack=(0.32, 0.35), glas=(0.06, 0.9), chrom=(0.14, 1.0), metall=(0.45, 0.45), matt=(0.85, 0.0), gummi=(0.95, 0.0))


def bild(nur, lod=False, rueck=False):
    """Vorschaubilder mit Cycles (wenig Proben): je Auto 3/4 von vorn, dazu die Reihe. +rueck: Rückseiten magenta."""
    from mathutils import Vector
    namen = [n for n in TYPEN if not nur or n in nur]
    leeren()
    objs = []
    for n in namen:
        o = TYPEN[n]().baue(n + ('_lod1' if lod else ''), lod)
        c = FARBEN[n]; o.color = (*[(int(c[k:k + 2], 16) / 255) ** 2.2 for k in (0, 2, 4)], 1)
        objs.append((n, o))
    for m in bpy.data.materials:
        art = m.name.rsplit('_', 1)[0]
        m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
        b.inputs['Base Color'].default_value = m.diffuse_color
        rau, met = ART.get(art, (0.5, 0.0))
        b.inputs['Roughness'].default_value = rau; b.inputs['Metallic'].default_value = met
        if art == 'lack':
            oi = nt.nodes.new('ShaderNodeObjectInfo'); nt.links.new(oi.outputs['Color'], b.inputs['Base Color'])
            b.inputs['Coat Weight'].default_value = 1.0
        if art.startswith('licht'):
            b.inputs['Emission Color'].default_value = m.diffuse_color; b.inputs['Emission Strength'].default_value = 4
        if rueck:
            g = nt.nodes.new('ShaderNodeNewGeometry'); e = nt.nodes.new('ShaderNodeEmission'); mx = nt.nodes.new('ShaderNodeMixShader')
            e.inputs['Color'].default_value = (1, 0, 1, 1); e.inputs['Strength'].default_value = 3
            out = nt.nodes.get('Material Output')
            nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
            nt.links.new(mx.outputs[0], out.inputs['Surface'])
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.render.resolution_x, sc.render.resolution_y = 900, 560
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('welt'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.42, 0.52, 0.66, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.7
    bpy.ops.mesh.primitive_plane_add(size=200)
    boden = bpy.context.active_object; bm = bpy.data.materials.new('boden'); bm.use_nodes = True
    bm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.09, 0.1, 0.12, 1); boden.data.materials.append(bm)
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(-40)))
    sonne = bpy.context.active_object; sonne.data.energy = 3.2; sonne.data.color = (1.0, 0.93, 0.82); sonne.data.angle = 0.1
    cam = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = 50
    zusatz = ('_lod' if lod else '') + ('_rueck' if rueck else '')

    def knips(ziel, mitte, weite, richtung=(1.0, -0.95, 0.42)):
        mitte = Vector(mitte)
        cam.location = mitte + Vector(richtung).normalized() * weite
        cam.rotation_euler = (mitte - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(BILDER, ziel + zusatz + '.png')
        bpy.ops.render.render(write_still=True)
    for n, o in objs:
        for _, k in objs:
            k.hide_render = k is not o
        L, H = o.dimensions.x, o.dimensions.z
        knips('auto_' + n, (0, 0, H * 0.42), 1.25 * L + 3.5)
        if rueck:
            knips('auto_' + n + '_hinten', (0, 0, H * 0.3), 1.25 * L + 3.5, (-1.0, 0.9, 0.25))
    if len(objs) > 1:
        y = 0.0
        for n, o in sorted(objs, key=lambda q: q[1].dimensions.x):
            o.hide_render = False; o.location = (-o.dimensions.x / 2 + 2.3, y, 0); y -= o.dimensions.y + 1.4
        knips('auto_reihe', (0, y / 2, 1.2), max(19.0, 1.25 * abs(y) + 6), (1.0, -0.62, 0.36))


if __name__ == '__main__':
    arg = sys.argv[1:]
    nur = [a for a in arg if not a.startswith('+')]
    if '+bild' in arg:
        bild(nur, '+lod' in arg, '+rueck' in arg)
    else:
        w = alle(nur)
        pruefe(w)
        if not nur:
            exportiere(ZIEL, w)
