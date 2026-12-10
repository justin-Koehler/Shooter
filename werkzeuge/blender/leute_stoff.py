"""Kleidung der Leute (leute.py): Nähte, Taschen, Reißverschluss, Knöpfe, Revers und Kragenecken, Falten, Steppnähte,
Mantelschöße (stehend an den Beinen, in der Hocke über die Knie drapiert). Achsen wie leute_teile."""
import math
import bpy, bmesh
from mathutils import Vector, Matrix
from helden_teile import V, RAD, form_bei, _se, auf_rumpf
from helden_form import glied, klotz, kugelform, rund
from waffe import weich, _obj


def naht(name, st, xz, m, vorn=True, r=0.0024, ab=0.002):
    """Erhabene Naht auf dem Loft durch die Punkte xz = [(x, z)]."""
    pts = [auf_rumpf(st, x, z, vorn, ab)[0] for x, z in xz]
    return glied(name, pts, [r] * len(pts), m, (0, -1 if vorn else 1, 0), 4, 2.0, True, 2)


def seitennaht(name, st, sx, z0, z1, m, r=0.0024):
    """Naht an der Seite (x = ±rx) von z0 bis z1."""
    pts = []
    for i in range(5):
        z = z0 + (z1 - z0) * i / 4
        _, cx, cy, rx, yv, yh, n = form_bei(st, z)
        pts.append(V(cx + sx * (rx + 0.002), cy + 0.01, z))
    return glied(name, pts, [r] * 5, m, (sx, 0, 0), 4, 2.0, True, 1)


def _lage(st, x, z, vorn=True, ab=0.0):
    p, n = auf_rumpf(st, x, z, vorn, ab)
    xa = V(0, 0, 1).cross(n).normalized() * (1 if vorn else -1)
    return p, n, -xa if vorn else xa


def tasche(name, st, x, z, b, h, m, klappe=None, vorn=True, dick=0.006):
    """Aufgesetzte Tasche (b × h) um (x, z), oben eine Klappe aus 'klappe'."""
    p, n, xa = _lage(st, x, z, vorn, dick * 0.3)
    za = V(0, 0, 1)
    T = [klotz(name, (b, dick, h), p, xa, za, m, 0.003, 1)]
    if klappe:
        q, n2, _ = _lage(st, x, z + h * 0.36, vorn, dick * 0.9)
        T.append(klotz(name + 'klappe', (b + 0.006, dick, h * 0.34), q, xa, za, klappe, 0.003, 1, unten=(0.86, 1)))
    return T


def klappe(name, st, x, z, b, h, m, vorn=True):
    """Pattentasche: nur eine Klappe auf dem Stoff (Brust-/Hüfttasche einer Jacke)."""
    p, n, xa = _lage(st, x, z, vorn, 0.004)
    return [klotz(name, (b, 0.007, h), p, xa, V(0, 0, 1), m, 0.003, 1, unten=(0.9, 1))]


def zipper(name, st, z0, z1, m, griff=None, x=0.0, r=0.0032):
    """Reißverschluss vorn von z0 bis z1 mit Zipper oben."""
    T = [naht(name, st, [(x, z0 + (z1 - z0) * i / 5) for i in range(6)], m, True, r, 0.002)]
    if griff:
        p, n, xa = _lage(st, x, z1 - 0.03, True, 0.006)
        T.append(klotz(name + 'griff', (0.012, 0.005, 0.030), p, xa, V(0, 0, 1), griff, 0.002, 1))
    return T


def knoepfe(name, st, xz, m, r=0.0085):
    T = []
    for x, z in xz:
        p, n, xa = _lage(st, x, z, True, 0.003)
        T.append(kugelform(name, p, (r, r, r * 0.45), m, (xa, n.cross(xa), n), 6, 3))
    return T


def platte(name, A, B, dicke, m, r=None):
    """Dünnes Stoffstück zwischen zwei Kanten A, B (Listen [(punkt, normale)] gleicher Länge): Revers, Kragenecken, Kapuze."""
    bm = bmesh.new()
    lagen = []
    for d in (0.0, dicke):
        lagen.append([[bm.verts.new(p + n * d) for p, n in K] for K in (A, B)])
    (a0, b0), (a1, b1) = lagen
    k = len(A)
    for i in range(k - 1):
        bm.faces.new((a1[i], a1[i + 1], b1[i + 1], b1[i]))
        bm.faces.new((a0[i], b0[i], b0[i + 1], a0[i + 1]))
        bm.faces.new((a0[i], a0[i + 1], a1[i + 1], a1[i]))
        bm.faces.new((b0[i], b1[i], b1[i + 1], b0[i + 1]))
    for i in (0, k - 1):
        bm.faces.new((a0[i], a1[i], b1[i], b0[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj(name, bm, m)
    if r:
        rund(o, r, 1, 50)
    return weich(o, 55)


def revers(name, st, sx, m, z_hals=1.50, z_bruch=1.22, breit=0.075, dicke=0.007, kerbe=True):
    """Revers einer Seite (sx = ±1): von der Halsöffnung bis zum Knopfpunkt, liegt auf der Brust."""
    A, B = [], []
    for i in range(6):
        t = i / 5
        z = z_hals + (z_bruch - z_hals) * t
        x_in = sx * (0.050 * (1 - t) + 0.004 * t)
        w = breit * (0.55 + 0.45 * math.sin(math.pi * min(1.0, t * 1.15))) * (1 - 0.85 * t ** 3)
        if kerbe and i == 1:
            w *= 0.55
        A.append(auf_rumpf(st, x_in, z, True, 0.004))
        B.append(auf_rumpf(st, x_in + sx * max(w, 0.006), z - 0.006 * (1 - t), True, 0.004))
    return platte(name, A, B, dicke, m, 0.0025)


def kragenecke(name, st, sx, m, z=1.49, lang=0.06, breit=0.04, dicke=0.005):
    """Hemdkragen-Spitze einer Seite: von der Knopfleiste schräg nach außen unten."""
    A = [auf_rumpf(st, sx * (0.012 + 0.03 * t), z + 0.02 - lang * t * 0.9, True, 0.004) for t in (0, 0.5, 1)]
    B = [auf_rumpf(st, sx * (0.012 + breit + 0.03 * t), z + 0.03 - lang * t * 0.4, True, 0.004) for t in (0, 0.5, 1)]
    return platte(name, A, B, dicke, m, 0.0015)


def bogen(name, C, achse, quer, r, a0, a1, d, m, n=6):
    """Falte: Bogen um ein Glied (Mitte C, Achse 'achse', 0° bei 'quer') von a0 bis a1 Grad, Dicke d, Enden spitz."""
    X = Vector(achse).normalized(); Q = Vector(quer); Q = (Q - X * Q.dot(X)).normalized(); W = X.cross(Q)
    pts = [Vector(C) + (Q * math.cos(RAD(a)) + W * math.sin(RAD(a))) * r for a in (a0 + (a1 - a0) * i / (n - 1) for i in range(n))]
    rr = [d * (0.35 + 0.65 * math.sin(math.pi * i / (n - 1))) for i in range(n)]
    return glied(name, pts, rr, m, X, 4, 2.0, True, 1)


def steppung(name, st, zs, m, d=0.006, ecken=20):
    """Steppjacke: Wülste zwischen den Nähten -> erhabene Ringe in Höhe zs (z der Wulstmitte)."""
    T = []
    for z in zs:
        rr = []
        for k in (-1, 0, 1):
            f = form_bei(st, z + k * 0.022)
            rr.append((z + k * 0.022, f[1], f[2], f[3] + d * (1 - abs(k)) + 0.001, f[4] + d * (1 - abs(k)) + 0.001, f[5] + d * (1 - abs(k)) + 0.001, f[6]))
        from helden_teile import loft
        T.append(loft(name, rr, m, ecken, (False, False), winkel=80))
    return T


# ------------------------------------------------------------------------------------------------ Mantelschöße

def rockteil(name, st, a0, a1, dicke, m, ecken=10):
    """Schoß eines Mantels: Stück der Loftfläche st (aufsteigend) von Winkel a0 bis a1 (Grad; 0 = +x, 270 = vorn)."""
    bm = bmesh.new()
    lagen = []
    for d in (0.0, -dicke):
        ringe = []
        for z, cx, cy, rx, yv, yh, n in st:
            ring = []
            for i in range(ecken + 1):
                a = RAD(a0 + (a1 - a0) * i / ecken)
                u, v = _se(math.cos(a), math.sin(a), n)
                ring.append(bm.verts.new((cx + (rx + d) * u, cy + ((yv if v < 0 else yh) + d) * v, z)))
            ringe.append(ring)
        lagen.append(ringe)
    A, I = lagen
    for a, b in zip(A[:-1], A[1:]):
        for i in range(ecken):
            bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    for a, b in zip(I[:-1], I[1:]):
        for i in range(ecken):
            bm.faces.new((b[i], b[i + 1], a[i + 1], a[i]))
    for j in (0, -1):
        for i in range(ecken):
            bm.faces.new((A[j][i], I[j][i], I[j][i + 1], A[j][i + 1]))
    for i in (0, -1):
        for j in range(len(st) - 1):
            bm.faces.new((A[j][i], A[j + 1][i], I[j + 1][i], I[j][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj(name, bm, m)
    rund(o, dicke * 0.4, 1, 50)
    return weich(o, 50)


def drapiere(objs, P, P2, K2, hocke, z_top, boden=0.025):
    """Schoß aus der Standlage in die Hocke legen: vorn liegt er auf dem Oberschenkel (Hüfte P2 -> Knie K2), hinten hängt
    er vom Saum des geneigten Rumpfs (hocke(), oberer Rand z_top) senkrecht herab bis zum Boden; seitlich dazwischen."""
    P, P2, K2 = Vector(P), Vector(P2), Vector(K2)
    R = V(0, 0, -1).rotation_difference((K2 - P2).normalized()).to_matrix()
    for o in objs:
        for q in o.data.vertices:
            p = q.co.copy()
            vorn = R @ (p - P) + P2 + V(0, 0, 0.02)
            hinten = hocke(V(p.x, p.y, z_top)) - V(0, 0, z_top - p.z)
            if hinten.z < boden:                   # am Boden nach hinten weg
                hinten = V(hinten.x, hinten.y + (boden - hinten.z) * 0.9, boden)
            w = min(1.0, max(0.0, 0.5 - (p.y - P.y) / 0.20))
            q.co = hinten.lerp(vorn, w * w * (3 - 2 * w))
        o.data.update()
