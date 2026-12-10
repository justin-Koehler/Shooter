"""Fahrzeuge für Lighthaven, Teil 1: Materialnamen, Vektorrechnung, Netz (Punkte + Flächen -> Blender-Objekt) und
Schalen (Querschnitte entlang einer Achse, glatt interpoliert). Bauweise siehe autos.py."""
import math
import bpy, bmesh
from gemeinsam import mat

LACK = 'lack_ffffff'          # Wagenfarbe, das Spiel färbt je Auto ein
GLAS = 'glas_1a2228'
GUMMI = 'matt_17181b'        # Reifen: wie die dunklen Teile (ein Material weniger)
CHROM = 'chrom_c8ccd0'
DUNKEL = 'matt_17181b'        # Grill, Fugen, Rahmen
INNEN = 'matt_17181b'         # Radhaus, Unterboden
STAHL = 'metall_2c2f35'       # dunkler Stahl: Stoßfänger, Felgen, Dachträger
SCHWARZ = 'metall_16181c'     # schwarz lackierte Kotflügel und Türen
NAVY = 'metall_22345a'        # Marineblau der Polizei (bau_praesidium.py)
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
