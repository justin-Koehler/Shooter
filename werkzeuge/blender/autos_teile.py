"""Fahrzeuge für Lighthaven, Teil 2: Drehkörper (Räder, Lampen) und kleine Teile (Stoßstangen, Griffe, Schilder)."""
import math
from autos_netz import *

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


def rad(N, x, s, yw, R, b, rf, lod=False, ww=None, felge=LACK, kappe=CHROM, seg=12, z=None, d=None):
    """Rad: Mittelebene bei |y| = yw, Seite s, Reifenbreite b, Felgenradius rf. ww: Material des Weißwandrings."""
    c = (x, s * yw, R if z is None else z); d = d or (0, s, 0); h = b / 2
    u = (0, 0, 1) if abs(d[0]) > 0.5 else (1, 0, 0)
    if lod:
        dreh(N, c, d, [(0, h), (rf, h), (R, h - 0.04), (R, -h)], [felge, GUMMI, GUMMI], seg=7, u=u)   # innen offen: sieht man fern nie
        return
    prof = [(0, h + 0.035), (0.08, h + 0.028), (0.13, h + 0.004), (rf - 0.03, h - 0.025), (rf, h - 0.005), (rf + 0.04, h + 0.004)]
    mats = [kappe, kappe, felge, felge, GUMMI]
    if ww:
        prof.append((rf + 0.09, h + 0.004)); mats.append(ww)
    prof += [(R - 0.03, h - 0.025), (R, h - 0.07), (R, -h + 0.07), (R - 0.04, -h), (0, -h + 0.02)]
    mats += [GUMMI, GUMMI, GUMMI, GUMMI, INNEN]
    dreh(N, c, d, prof, mats, seg=seg, u=u)


def lampe(N, c, d, r, glas=VORN, ring=CHROM, topf=CHROM, lod=False, seg=12, tief=0.16):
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
