"""Ori (Ren Akiyama), der Buchbinder: Figur für Heldenwahl und Mitspieler -> modelle/ori.glb

Aufruf:  KOERPER_DATEN=<anny/data/mpfb2> python3 held_ori.py [+glb] [+bild=vorn,seite,hinten,gesicht,drei] [+fein]
Vorlage: doku/bilder/helden/ori-konzept.jpg. Körper aus held_koerper.py (MakeHuman, CC0), Mantel und Hose sind gefaltete, flach
schattierte Flächen, die um den Körper gelegt werden. Achsen: z oben, Blick nach −y, linke Hand +x, Füße auf z = 0.
Knoten: held_ori -> rumpf (Hüfte) -> kopf, arm_l/r -> unterarm_l/r, schoss_* (Mantelbahnen), kranich; bein_l/r -> schenkel_l/r
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from gemeinsam import leeren, mat, eltern
import helden_teile as H
from held_koerper import Koerper, platte, netz, schnitt, normalen, norm, A
from held_kram import straehne, auge

V = lambda *a: Vector(a)
MA = 'macrodetails/'
R = math.radians
FARBE = dict(papier=('papier', 'efe3cd'), papier2=('papier', 'dccdb4'), rot=('papier', 'b3262b'), kranich=('papier', 'd8262c'), gold=('metall', 'e2b04a'), tusche=('stoff', '35313a'), tusche2=('stoff', '29262e'), hose=('stoff', '3a363f'),
             haut=('haut', 'd9a07a'), haar=('haar', '17151b'), weisshaar=('haar', 'e9e6e2'), leder=('leder', '5a2f2b'), leder2=('leder', '3f2222'), sohle=('gummi', 'b8332f'), schuh=('stoff', '2f2b33'), handschuh=('leder', '2b272e'),
             weiss=('haut', 'f3ece6'), iris=('haut', '4a2d1c'), irisrand=('haut', '1d120d'), pupille=('haut', '070506'), licht=('leucht', 'ffffff'), braue=('haar', '1b181d'), lippe=('haut', 'bd7a63'), narbe=('haut', 'c08663'), risslinie=('leucht', 'e8b64c'), seiten=('papier', 'f4ecd8'))


def stoffe(): return {k: mat(*v) for k, v in FARBE.items()}


def koerper():
    b = MA + 'universal-male-young-'
    z = {b + 'averagemuscle-averageweight': .45, b + 'maxmuscle-minweight': .15, b + 'averagemuscle-minweight': .40, MA + 'asian-male-young': .8, MA + 'caucasian-male-young': .2,
         'head/head-oval': .2, 'head/head-rectangular': .25, 'chin/chin-width-decr': .25, 'chin/chin-prominent-incr': .35, 'chin/chin-bones-incr': .35, 'chin/chin-height-incr': .15, 'nose/nose-scale-horiz-decr': .55, 'nose/nose-point-width-decr': .4, 'nose/nose-hump-incr': .15, 'nose/nose-scale-depth-incr': .25,
         'neck/neck-scale-horiz-decr': .1, 'mouth/mouth-scale-horiz-decr': .15, 'browDownLeft': .55, 'browDownRight': .55, 'eyeSquintLeft': .25, 'eyeSquintRight': .25, 'mouthFrownLeft': .12, 'mouthFrownRight': .12}
    for s in 'lr': z.update({'eyes/%s-eye-scale-incr' % s: .5, 'eyes/%s-eye-corner2-up' % s: .5, 'cheek/%s-cheek-bones-incr' % s: .6, 'cheek/%s-cheek-volume-decr' % s: .5})
    k = Koerper(z, 1.80, beine=1.05, kopf=1.03, augen=1.12)
    for s, g in (('l', 1), ('r', -1)):
        c = k.kopf['upperarm_' + s]; e = k.kopf['foot_' + s]
        k.greif('upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, c + A(g * .125, -.045, -.525), (g * .8, 1, .1))
        k.hand(s, (g * .06, -.12, -1), (g, -.35, 0), [(12, 18, 10), (15, 22, 12), (19, 26, 14), (24, 30, 16)], (6, 10, 12), 2)
        k.greif('thigh_' + s, 'calf_' + s, 'foot_' + s, A(g * .145, e[1] + .005, e[2]), (g * .25, -1, 0)); k.fuss(s, 0, g * 12, 0)
    return k


class Leib:
    """Abstand der Körperfläche von einer Achse: damit legen sich Faltflächen um Rumpf, Arme und Beine."""
    def __init__(self, P, T): self.b = BVHTree.FromPolygons(P.tolist(), T.tolist())

    def r(self, c, d, vor):
        h = self.b.ray_cast(Vector(c), Vector(d).normalized()); return h[3] if h[0] is not None else vor


def flaeche(name, pts, F, mats, dicke=.006, idx=None, kante=.0022, seite=1, achse=None):
    """Gefaltete Fläche: flach schattiert, mit Dicke; Rückseite und Rand bekommen mats[1]."""
    if achse is not None:                                                 # Vorderseite zeigt von der Achse (Punkt, Richtung) weg
        q = np.array([list(p) for p in pts], float); a, d = np.array(achse[0], float), norm(np.array(achse[1], float)); f = np.array([x[:3] for x in F]); n = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]]); m = q[f].mean(1) - a; m -= np.outer(m @ d, d)
        if (n * m).sum() < 0: F = [x[::-1] for x in F]
    o = netz(name, pts, F, mats, glatt=False) if len(F[0]) == 3 else None
    if o is None:
        me = bpy.data.meshes.new(name); me.from_pydata([list(map(float, p)) for p in pts], [], F); [me.materials.append(m) for m in (mats if isinstance(mats, (list, tuple)) else [mats])]; o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if idx is not None: o.data.polygons.foreach_set('material_index', idx)
    if dicke:
        s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dicke; s.offset = -seite; s.use_even_offset = True; s.thickness_clamp = 1
        if isinstance(mats, (list, tuple)) and len(mats) > 1 and idx is None: s.material_offset = 1; s.material_offset_rim = 0
    if kante: b = o.modifiers.new('k', 'BEVEL'); b.width = kante; b.segments = 1; b.limit_method = 'ANGLE'; b.angle_limit = R(24); b.use_clamp_overlap = True; b.harden_normals = False
    return o


def drei(n, m, wechsel=0, zu=False):
    """Dreiecke für ein Raster n Reihen × m Spalten, Diagonalen im Wechsel (Faltmuster)."""
    F = []
    for i in range(n - 1):
        for j in range(m if zu else m - 1):
            a, b, c, d = i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j
            F += [(a, b, c), (a, c, d)] if (i + j + wechsel) % 2 else [(a, b, d), (b, c, d)]
    return F


def kordel(pts, b, mat_, n=(0, -1, 0)):
    """Schmale Kante (Goldrand) entlang von Punkten."""
    P, F = [], []; pts = [Vector(p) for p in pts]
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(0, i - 1)]).normalized(); q = Vector(n if not callable(n) else n(p)); q = (q - t * q.dot(t)).normalized(); w = t.cross(q); P += [p + w * b, p + q * b, p - w * b, p - q * b]
    for i in range(len(pts) - 1):
        for j in range(4): F.append((4 * i + j, 4 * i + (j + 1) % 4, 4 * i + 4 + (j + 1) % 4, 4 * i + 4 + j))
    F += [(3, 2, 1, 0), tuple(4 * (len(pts) - 1) + j for j in range(4))]
    me = bpy.data.meshes.new('kordel'); me.from_pydata(P, [], F); me.materials.append(mat_); o = bpy.data.objects.new('kordel', me); bpy.context.scene.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o


def quader(ort, gr, mat_, dreh=None, fase=.004):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.scale = gr; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if dreh is not None: o.data.transform(dreh.to_4x4())
    o.data.transform(Matrix.Translation(Vector(ort))); o.data.materials.append(mat_)
    if fase: b = o.modifiers.new('k', 'BEVEL'); b.width = fase; b.segments = 2; b.limit_method = 'ANGLE'
    return o


def kranichnetz(s, M, mat_, fluegel=.5):
    """Der gefaltete Kranich: Blick −y, Schwingen nach ±x. fluegel: Hebung."""
    k = lambda x, y, z: list(M @ (V(x, y, z) * s)); P, F = [], []
    def d(*p): i = len(P); P.extend(k(*q) for q in p); F.append((i, i + 1, i + 2))
    for x in (-1, 1):
        w = (x * 1.05, .16, .12 + fluegel); v, h, m = (x * .05, -.30, .16), (x * .05, .30, .16), (x * .20, 0, .22)
        d(v, m, w); d(m, h, w); d((x * .02, -.42, .06), v, (0, 0, -.22)); d(v, h, (0, 0, -.22)); d(h, (x * .02, .42, .06), (0, 0, -.22)); d(v, (0, 0, .26), m); d((0, 0, .26), h, m)
        d((x * .05, -.30, .14), (0, -.34, -.04), (0, -.80, .62)); d((x * .05, .30, .14), (0, .34, -.04), (0, .92, .56)); d((0, -.80, .62), (x * .035, -.80, .52), (0, -1.08, .50))
        d((x * .05, -.30, .14), (0, -.80, .62), (0, -.28, .24)); d((x * .05, .30, .14), (0, .92, .56), (0, .28, .24))
    return flaeche('kranich', P, F, mat_, .012 * s, kante=0, seite=0)


# ------------------------------------------------------------------------------------------------ Kopf
def kopf(k, N, F):
    P, Q, T = N; e = k.punkt('joint-l-eye'); ex, ey, ez = e; ob = Q[:, 2].max(); o = []; hz = k.kopf['neck_01'][2]
    vo = np.clip((k.kopf['neck_01'][1] - Q[:, 1]) / .03, 0, 1); g = np.where(np.abs(Q[:, 0]) < .055 + .03 * (Q[:, 2] > hz - .05) + .2 * (Q[:, 2] > hz), Q[:, 2] - (hz - .035 - .22 * vo), -1)
    p, q, t = schnitt(P, Q, T, g); o.append(netz('haut', p, t, F['haut']))
    for s in 'lr': o += auge(k, s, F, ziel=(0, -1, -.02), iris=.46)
    for gr in sorted(k.F):
        if 'eyelashes' in gr: p, q, t = k.fein(gr, 0); o.append(netz('wimper', p, t, F['braue']))
    gesicht = lambda Q: np.minimum(-(Q[:, 1] - ey - .045), 1)

    def strich(pts, br, seite=None):
        p = np.array(pts)
        def f(Q):
            u = np.stack([np.abs(Q[:, 0]) if seite is None else Q[:, 0] * seite, Q[:, 2] - ez], 1); m = np.full(len(Q), -1.0)
            for i in range(len(p) - 1):
                a, b = p[i], p[i + 1]; d = b - a; t = np.clip(((u - a) @ d) / d.dot(d), 0, 1); m = np.maximum(m, br[i] + (br[i + 1] - br[i]) * t - np.linalg.norm(u - a - t[:, None] * d, axis=1))
            return np.minimum(m, gesicht(Q))
        return f
    r = ex / .032
    hd = lambda n, g, m, ab=.0010, d=.0008, gl=0: o.append(platte(n, N, g, F[m], ab, d, gl, 0))
    hd('braue', strich([(ex - .021 * r, .0150 * r), (ex - .004 * r, .0205 * r), (ex + .014 * r, .0265 * r), (ex + .027 * r, .0215 * r)], [.0036, .0044, .0036, .0008]), 'braue', .0012, .0018, 2)
    # goldene Risslinien an seiner linken Schläfe, Narbe am Kinn
    for a, b in ((((ex + .012, .036), (ex + .026, .030), (ex + .030, .019), (ex + .044, .024)), .0011), (((ex + .030, .019), (ex + .036, .004), (ex + .030, -.012)), .0009), (((ex + .026, .030), (ex + .036, .041)), .0009)): hd('riss', strich(a, [b] * (len(a) - 1) + [.0003], 1), 'risslinie', .0008, .0004)
    hd('narbe', strich([(-.018, -.098), (-.010, -.112)], [.0012, .0006], 1), 'narbe', .0006, .0004)
    lf = k.maske_fein('mpfb_lips.jpg', stufen=k.stufen); o.append(platte('lippe', N, lambda Q: np.minimum(lf - .5, gesicht(Q) * 9), F['lippe'], .0004, 0, 0, 0))
    # Haaransatz: kurz rasierte Seiten, oben zurückgekämmt, Knoten am Hinterkopf
    kp = P[Q[:, 2] > ez - .06]; oh = kp[np.argmax(kp[:, 0])]; k.ohr = oh
    def ansatz(Q):
        ohr = np.sqrt(((Q[:, 1] - oh[1] + .004) / .034) ** 2 + ((Q[:, 2] - oh[2] + .010) / .046) ** 2) - 1; ohr = np.where(np.abs(Q[:, 0]) > oh[0] - .036, ohr, 1)
        x, y, z = np.abs(Q[:, 0]), Q[:, 1] - ey, Q[:, 2] - ez
        vorn = z - (.066 - .62 * np.clip(y - .035, 0, .3) - .75 * np.maximum(x - .040, 0)); kot = np.minimum(x - .052, np.minimum(y - .072, z + .040)) ; return np.minimum(np.maximum(np.minimum(vorn, z + .055), np.where(y > .07, z + .055, -1)), ohr * .03)
    o.append(platte('kappe', N, ansatz, F['haar'], .0035, .003, 8, 0))
    c = A(0, ey, ez); hk = lambda x, y, z: V(*k.mit('head', c + A(x, y, z))); top = ob - ez; Z = hk(0, .09, .02)
    S = lambda pts, br, m='haar', d=.42: o.append(straehne([hk(*p) for p in pts], br, F[m], Z, d, 5, 8))
    kn = (0, .128, top - .004)
    for w in np.radians(np.arange(-150, 151, 25)):                       # Bahnen vom Ansatz zum Knoten
        x, u = math.sin(w), math.cos(w); st = (x * .066, .022 + .020 * abs(x), .070 - .030 * x * x) if u > .2 else (x * .070, .085 + .03 * (1 - abs(x)), .005 + u * .045)
        mi = (st[0] * 1.0, (st[1] + kn[1]) * .5, max((st[2] + kn[2]) * .5, 0) + (.030 if u > .2 else -.004)); S([st, mi, (x * .012, kn[1] - .006, kn[2] + u * .010)], [.010, .021, .010])
    for i in range(9):                                                     # Knoten: abstehende Büschel
        a = i / 9 * 2 * math.pi; q = (math.cos(a), math.sin(a)); L = .050 + .020 * ((i * 7) % 3) / 2; S([(q[0] * .010, kn[1] + q[1] * .010, kn[2] - .006), (q[0] * .034, kn[1] + .010 + q[1] * .030, kn[2] + .034), (q[0] * (.034 + L * .55), kn[1] + .016 + q[1] * (.030 + L * .55), kn[2] + .046 + .012 * math.sin(i * 2.3))], [.013, .017, .0006], d=.6)
    S([(0, kn[1], kn[2] - .01), (.004, kn[1] + .01, kn[2] + .038), (-.012, kn[1] + .02, kn[2] + .074)], [.020, .024, .001], d=.8)
    # vorn: weiße Strähne fällt über seine rechte Stirn, daneben schwarze
    S([(.016, .012, top - .012), (-.012, -.030, top + .004), (-.044, -.040, .082), (-.062, -.026, .040), (-.060, -.024, -.004), (-.050, -.034, -.034)], [.008, .017, .017, .013, .008, .0005], 'weisshaar')
    S([(.008, .014, top - .010), (-.030, -.018, top + .002), (-.060, -.016, .072), (-.076, .000, .030), (-.074, -.002, -.010)], [.008, .016, .015, .010, .0005], 'weisshaar')
    S([(.020, .010, top - .008), (.004, -.034, top + .008), (-.018, -.050, .092), (-.034, -.052, .060)], [.008, .015, .012, .0005])
    S([(.014, .020, top - .004), (-.040, .010, top - .006), (-.074, .014, .060), (-.084, .024, .010)], [.010, .018, .015, .0005])
    S([(.022, .010, top - .008), (.030, -.030, top + .006), (.050, -.030, .088), (.070, -.012, .062)], [.008, .017, .014, .0005])
    S([(.026, .014, top - .006), (.054, .000, top - .010), (.078, .008, .056), (.084, .020, .016)], [.010, .017, .013, .0005])
    return o


# ------------------------------------------------------------------------------------------------ Kleidung
def mantel(k, N, F, L, teile):
    """Oberteil: gefaltete Hülle um den Rumpf, vorn offen; Kragen; Schultertuch links; Mantelbahnen."""
    J = k.ort; zh = J['pelvis'][2] + .035; hals = J['neck_01'][2]; sch = J['upperarm_l'][2]; ya = J['spine_02'][1] - .01; yk = lambda z: ya + (.012 if z > sch else 0)
    ru = lambda w, z: L.r((0, yk(z), z), (math.sin(w), -math.cos(w), 0), .15)      # w: 0 = vorn, 90° = links (+x), 180° = hinten
    o = teile['rumpf']
    # Reihen von der Hüfte zum Hals; der Winkel der Vorderkante öffnet sich zum V
    reihen = [(zh - .05, .044, 34, 40), (zh + .085, .028, 33, 36), (zh + .20, .026, 32, 33), (zh + .31, .026, 34, 33), (sch - .045, .028, 36, 34), (sch + .030, .026, 38, 36), (hals - .030, .026, 46, 44)]
    m = 15; P = []
    for i, (z, ab, wl, wr) in enumerate(reihen):
        for j in range(m):
            t = j / (m - 1); w = R(wl + (360 - wr - wl) * t); knick = .009 * (1 if (i + j) % 2 else -1) * (0 if j in (0, m - 1) else 1); d = ru(w, z)
            s = abs(math.sin(w)); d = min(d, .205) + ab + knick
            if z > sch: d = min(d, .16 - .05 * (z - sch) / .06 + ab)
            P.append((math.sin(w) * d, yk(z) - math.cos(w) * d, z + (.010 * (1 if j % 2 else -1) if 0 < i < len(reihen) - 1 else 0)))
    HO = ((0, ya, 0), (0, 0, 1)); o.append(flaeche('jacke', P, drei(len(reihen), m), [F['papier'], F['rot']], .007, achse=HO))
    pt = lambda i, j: V(*P[i * m + (j if j >= 0 else m + j)])
    for g in (1, -1):                                                      # Passe: vom Kragen über die Schulter zum Ärmel
        a = J['upperarm_l'] * A(g, 1, 1); n1 = J['neck_01']; Q_ = [(g * x, y, z) for x, y, z in ((.060, n1[1] - .070, hals - .045), (.066, n1[1] + .010, hals + .012), (.050, n1[1] + .075, hals - .020), (.130, a[1] - .100, a[2] + .010), (.135, a[1] - .010, a[2] + .082), (.130, a[1] + .095, a[2] + .040), (.205, a[1] - .078, a[2] - .040), (.222, a[1] - .005, a[2] + .062), (.205, a[1] + .080, a[2] - .010), (.200, a[1] - .070, a[2] - .120), (.262, a[1], a[2] - .020), (.200, a[1] + .075, a[2] - .100))]
        o.append(flaeche('passe', Q_, drei(4, 3), [F['papier'], F['rot']], .006, achse=((g * .1, a[1], a[2] - .15), (0, 1, 0))))
    # Revers: breite geknickte Streifen entlang der Vorderkanten, oben zum Stehkragen umgelegt
    for s, j0, br in ((1, 0, .062), (-1, -1, .070)):
        a = [pt(i, j0) for i in range(len(reihen))]; Pk = []
        a[-1] = V(s * .075, J['neck_01'][1] - .055, hals - .008); a.append(V(s * .078, J['neck_01'][1] - .005, hals + .045)); a.append(V(s * .052, J['neck_01'][1] + .058, hals + .062)); a.append(V(-s * .003, J['neck_01'][1] + .074, hals + .064))
        for i, p in enumerate(a):
            oben = max(0, i - 5); aus = V(s, -.10, -.06) if i < 6 else V(s * .72, (-.35, .10, .8, 1)[i - 6], -.95) if i < 9 else V(0, 1, -.95)
            b = br * (.35 + .22 * i if i < 4 else 1.05); q = p + V(0, -.014, 0) * (1 if i < 7 else 0); Pk += [q, q + aus.normalized() * b * .55 + V(0, -.012 if i < 7 else 0, .006), q + aus.normalized() * b + V(0, .004 if i < 7 else 0, -.004)]
        fl = drei(len(a), 3); o.append(flaeche('revers', Pk, fl if s < 0 else [f[::-1] for f in fl], [F['papier'], F['papier2']], .006))
    # Kranich auf dem Rücken
    b = V(0, 0, 0); zz = sch - .10; rue = lambda x, z: (lambda d: V(math.sin(d[0]) * d[1], yk(z) + math.cos(d[0]) * d[1], z))((math.atan2(x, .13), ru(math.pi - math.atan2(x, .13), z) + .046))
    muster = [((-.125, .085), (-.030, .035), (-.010, -.015)), ((-.110, .070), (-.012, -.022), (-.035, -.030)), ((-.004, -.005), (.012, -.060), (-.012, -.085)), ((.000, -.010), (.070, -.040), (.014, -.066)), ((.072, -.030), (.030, -.035), (.092, .038)), ((.092, .038), (.088, .026), (.125, .030)), ((-.014, -.090), (.008, -.070), (-.040, -.150)), ((-.030, -.115), (-.018, -.120), (-.085, -.215))]
    for d in muster: o.append(flaeche('rueckenkranich', [rue(-x, zz + z) for x, z in d], [(0, 1, 2)], F['rot'], .004, kante=0, seite=0))
    # Gürtel mit Schnallen, Buchtasche, Papierfächer
    gu = lambda z, ab, w0, w1, n, h, mt: flaeche('guertel', [p for zz_ in (z, z + h) for p in [(math.sin(R(w)) * (ru(R(w), zz_) + ab), yk(zz_) - math.cos(R(w)) * (ru(R(w), zz_) + ab), zz_) for w in np.linspace(w0, w1, n)]], drei(2, n), F[mt], .008, kante=.002, seite=-1)
    o.append(gu(zh + .005, .012, -180, 180, 25, .040, 'tusche2')); o.append(gu(zh + .052, .008, -180, 180, 25, .085, 'tusche'))
    vor = lambda w, z, ab: (lambda d: V(math.sin(R(w)) * d, yk(z) - math.cos(R(w)) * d, z))(ru(R(w), z) + ab)
    def schnalle(p, g, dreh=0):
        M = Matrix.Rotation(dreh, 3, 'Z'); o.append(quader(p, (g, .012, g * .86), F['gold'], M, .002)); o.append(quader(p + M @ V(0, -.004, 0), (g * .58, .012, g * .46), F['tusche2'], M, .001))
    schnalle(vor(-3, zh + .025, .030), .056)
    x0 = vor(-16, zh, .026); o.append(quader(x0 + V(0, -.004, -.15), (.036, .008, .33), F['tusche2'], None, .002)); schnalle(x0 + V(0, -.010, -.085), .046)
    p = vor(62, zh - .055, .075); M = Matrix.Rotation(R(52), 3, 'Z')
    o.append(quader(p, (.090, .052, .150), F['leder'], M, .008)); o.append(quader(p + M @ V(0, -.022, .026), (.096, .020, .092), F['leder2'], M, .006)); o.append(quader(p + M @ V(0, -.036, -.012), (.030, .008, .026), F['gold'], M, .002))
    o.append(quader(p + M @ V(-.058, 0, .012), (.018, .046, .110), F['gold'], M, .003))
    for i in range(5): o.append(quader(p + M @ V(.058 + i * .009, .004 * (i % 2), .010 + .008 * (i % 3)), (.0055, .052, .165 - .010 * i), F['seiten' if i % 2 else 'papier2'], M @ Matrix.Rotation(R(3 * (i - 2)), 3, 'Y'), 0))
    # Mantelbahnen: je Bahn ein eigener Knoten, der beim Laufen schwingt. (Winkel, Spitze z, Auswärts)
    def bahn(name, cols, z0, gold=None, aussen=0, reihen_=6, wippe=.012):
        n = reihen_; P = []
        for i in range(n):
            for j, (w, zb, r1) in enumerate(cols):
                t = i / (n - 1); z = z0 + (zb - z0) * t; d = max(ru(R(w), max(zh - .02, min(z, zh))) , .12) + .034 + .026 * min(1, t * 5) + aussen * .7 + r1 * t ** 1.25 + wippe * (1 if (j + (i // 2)) % 2 else -1) * min(1, t * 3); P.append((math.sin(R(w)) * d, ya - math.cos(R(w)) * d, z))
        m = len(cols); teile[name].append(flaeche('bahn', P, drei(n, m), [F['papier'], F['rot']], .006, kante=.0025, achse=HO))
        if gold is not None:
            j = gold; teile[name].append(kordel([V(*P[i * m + j]) + V(math.sin(R(cols[j][0])), -math.cos(R(cols[j][0])), 0) * .003 for i in range(n)], .0036, F['gold'], n=(math.sin(R(cols[j][0])), -math.cos(R(cols[j][0])), 0)))
        if gold is not None: teile[name].append(kordel([V(*P[(n - 1) * m + j]) for j in range(m)], .0036, F['gold'], n=(math.sin(R(cols[1][0])), -math.cos(R(cols[1][0])), 0)))
    zt = zh + .02
    bahn('schoss_vr', [(-34, .30, .07), (-50, .44, .09), (-70, .60, .12), (-92, .36, .14)], zt, 0)                       # rechts vorn: schmal, lange Spitze
    bahn('schoss_vl', [(38, .72, .07), (54, .52, .11), (72, .38, .14), (90, .56, .15), (106, .66, .16)], zt, 0, .004)     # links vorn: breite Bahn
    bahn('schoss_hr', [(-84, .62, .12), (-106, .36, .15), (-128, .56, .15), (-148, .40, .14), (-170, .56, .12)], zt, None, .010)
    bahn('schoss_hl', [(100, .58, .14), (122, .30, .16), (142, .50, .16), (160, .34, .14), (188, .52, .12)], zt, 4, .016)
    # rote Unterbahnen schauen heraus
    for name, cols in (('schoss_hr', [(-96, .44, .19), (-112, .24, .23), (-134, .50, .20)]), ('schoss_hl', [(104, .48, .19), (120, .22, .22), (150, .46, .19)]), ('schoss_vl', [(66, .48, .16), (84, .27, .20), (100, .50, .21)])):
        n = 5; P = [(lambda t, z, d: (math.sin(R(w)) * d, ya - math.cos(R(w)) * d, z))(i / (n - 1), zh + (zb - zh) * i / (n - 1), max(ru(R(w), zh), .12) + .016 + r1 * (i / (n - 1)) ** 1.25) for i in range(n) for w, zb, r1 in cols]
        teile[name].append(flaeche('unterbahn', P, drei(n, 3), F['rot'], .005, kante=0, achse=HO))
    # Schultertuch links: drei übereinandergelegte Faltlagen
    s = J['upperarm_l']; q = lambda x, y, z: V(s[0] + x, s[1] + y, s[2] + z)
    lagen = [([(-.135, -.085, .062), (-.040, -.105, .075), (.050, -.085, .066), (.105, -.030, .040)], [(-.150, .040, .075), (-.045, .012, .100), (.060, .018, .090), (.112, .040, .046)], [(-.130, .125, .030), (-.030, .130, .045), (.060, .115, .035), (.110, .080, .010)]),]
    P = [q(-.066, -.112, .000), q(-.092, -.055, .076), q(-.100, .020, .088), q(-.105, .095, .044), q(-.020, -.128, -.030), q(-.010, -.078, .070), q(-.004, .010, .092), q(-.018, .120, .030), q(.052, -.135, -.085), q(.082, -.085, .026), q(.088, .010, .052), q(.066, .125, -.010), q(.082, -.118, -.150), q(.128, -.070, -.060), q(.138, .020, -.040), q(.108, .125, -.090)]
    teile['rumpf'].append(flaeche('tuch', P, drei(4, 4, 1), [F['papier'], F['rot']], .008, achse=((s[0] - .04, s[1], s[2] - .12), (0, 1, 0)))); teile['rumpf'].append(kordel([P[12], P[13], P[14], P[15]], .0034, F['gold'], n=(1, 0, 0)))
    P2 = [p + V(*d) for p, d in zip(P[4:], [(.0, .006, -.016)] * 4 + [(.004, .004, -.060)] * 4 + [(.012, .0, -.085)] * 4)]
    teile['rumpf'].append(flaeche('tuch2', P2, drei(3, 4), [F['papier2'], F['rot']], .007, achse=((s[0] - .04, s[1], s[2] - .12), (0, 1, 0))))
    teile['kranich'].append(kranichnetz(.105, Matrix.Translation(q(-.020, -.040, .112)) @ Matrix.Rotation(R(20), 4, 'Z') @ Matrix.Rotation(R(-8), 4, 'X'), F['kranich'], .55))
    k.kranichort = q(-.015, -.030, .100)
    return o


def roehre(k, L, a, b, reihen, n, F, m, rueck=None, w0=0, glatt=False, dicke=.005, name='roehre', muster=.5):
    """Faltröhre um die Achse a->b. reihen: (t, Abstand, Knick, Radius mindestens). Ringe im Wechsel versetzt (Yoshimura-Falten)."""
    a, b = Vector(a), Vector(b); d = (b - a); l = d.length; d.normalize(); q = V(0, -1, 0); q = (q - d * q.dot(d)).normalized(); u = d.cross(q); P = []
    for i, (t, ab, kn, mi) in enumerate(reihen):
        c = a + d * l * t
        for j in range(n):
            w = 2 * math.pi * (j + muster * (i % 2)) / n + w0; v = q * math.cos(w) + u * math.sin(w); r = L.r(c, v, mi); r = min(max(r, mi), mi * 1.7) + ab + kn * (1 if j % 2 else -1); P.append(c + v * r)
    T = []
    for i in range(len(reihen) - 1):
        for j in range(n):
            x, y, z, w = i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j; T += [(x, w, y), (y, w, z)] if (i % 2 == 0 or not muster) else [(x, w, z), (x, z, y)]
    o = flaeche(name, P, T, [m, rueck] if rueck else m, dicke, kante=.003, achse=(a, d))
    if glatt: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


def glieder(k, N, F, L, teile):
    P, Q, T = N; J = k.ort; gew = lambda *n: sum(k.W2[:, k.namen.index(x)] for x in n)
    for s, g in (('l', 1), ('r', -1)):
        arm = Leib(*(lambda p, q, t: (p, t))(*schnitt(P, Q, T, gew('upperarm_' + s, 'lowerarm_' + s, 'clavicle_' + s, 'spine_03') * (Q[:, 0] * g > .05) - .3)))
        a, b, h = J['upperarm_' + s], J['lowerarm_' + s], J['hand_' + s]; u = a + (b - a) * -.06 + A(-g * .012, 0, .010)
        teile['arm_' + s].append(roehre(k, arm, u, b, [(-.05, .012, .0, .055), (.10, .024, .004, .062), (.32, .022, .004, .056), (.52, .030, .004, .052), (.72, .026, .004, .050), (.92, .036, .005, .048), (1.08, .030, .003, .048)], 8, F, F['papier'], F['rot'], w0=.2))
        teile['unterarm_' + s].append(roehre(k, arm, b, h, [(-.16, .026, 0, .046), (.02, .036, .004, .046), (.16, .030, .004, .044), (.28, .020, 0, .042)], 8, F, F['papier'], F['rot'], w0=.2))
        teile['unterarm_' + s].append(roehre(k, arm, b, h, [(.24, .010, 0, .040), (.33, .013, 0, .040), (.40, .009, 0, .038)], 12, F, F['tusche2'], muster=0, name='buendchen'))
        fi = [x for x in k.namen if x.endswith('_' + s) and x[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; finger = gew(*fi); hand = finger + gew('hand_' + s)
        t_ = (Q - k.kopf['lowerarm_' + s]) @ norm(k.kopf['hand_' + s] - k.kopf['lowerarm_' + s]) / np.linalg.norm(k.kopf['hand_' + s] - k.kopf['lowerarm_' + s])
        fern = gew(*[x for x in fi if '_02_' in x or '_03_' in x])            # freie Fingerspitzen
        se = np.where(Q[:, 0] * g > .2, 1, -1)
        p, q, t = schnitt(P, Q, T, np.where(se > 0, np.maximum(np.minimum(t_ - .20, 1.0 - t_), fern - .45), -1)); teile['unterarm_' + s].append(netz('armhaut', p, t, F['haut']))
        hs = np.where(se > 0, np.minimum(t_ - .80, .60 - fern), -1); teile['unterarm_' + s].append(platte('handschuh', N, lambda Q, hs=hs: hs, F['handschuh'], .0022, .0025, 0, 0))
        teile['unterarm_' + s].append(roehre(k, Leib(P, T), b, h, [(.78, .006, 0, .026), (.86, .010, 0, .026), (.95, .008, 0, .026)], 10, F, F['tusche2'], muster=0, name='stulpe'))
        # Beine: weite Hose mit Falten, am Knöchel gerafft
        bein = Leib(*(lambda p, q, t: (p, t))(*schnitt(P, Q, T, np.where(Q[:, 0] * g > .001, gew('thigh_' + s, 'calf_' + s, 'pelvis', 'foot_' + s) - .3, -1)))); a, b, h = J['thigh_' + s], J['calf_' + s], J['foot_' + s]
        teile['bein_' + s].append(roehre(k, bein, a + (b - a) * -.0 + A(0, 0, 0), b, [(-.02, .010, 0, .075), (.12, .020, .003, .080), (.34, .024, .004, .076), (.55, .026, .004, .068), (.76, .024, .004, .060), (.92, .024, .004, .056), (1.08, .018, .002, .054)], 10, F, F['hose'], w0=.1))
        teile['schenkel_' + s].append(roehre(k, bein, b, h, [(-.12, .014, 0, .052), (.04, .026, .003, .054), (.22, .024, .004, .054), (.40, .030, .004, .050), (.58, .030, .004, .044), (.70, .022, .002, .040)], 10, F, F['hose'], w0=.1))
        teile['schenkel_' + s].append(roehre(k, bein, b, h, [(.66, .010, 0, .036), (.72, .016, 0, .036), (.78, .009, 0, .034)], 12, F, F['tusche2'], muster=0, name='bund'))
        wf = gew('calf_' + s); p, q, t = schnitt(P, Q, T, np.where(Q[:, 0] * g > 0, np.minimum(np.minimum(Q[:, 2] - .06, .30 - Q[:, 2]), gew('calf_' + s, 'foot_' + s) - .5), -1)); teile['schenkel_' + s].append(netz('bein_', p, t, F['haut']))
        # Tabi-Stiefel
        st = teile['schenkel_' + s]; st.append(k.schuh(s, F['schuh'], .010, .012)); st.append(k.schuh(s, F['sohle'], .0155, .016, sohle=.030))
        st.append(roehre(k, bein, h + A(0, 0, .105), h + A(0, 0, -.045), [(0, .012, 0, .036), (.25, .016, 0, .038), (.65, .019, .002, .044), (1, .022, 0, .050)], 10, F, F['schuh'], muster=0, name='schaft'))
        for zz in (.075, .030): st.append(roehre(k, bein, h + A(0, 0, zz), h + A(0, 0, zz - .022), [(0, .021, 0, .040), (1, .023, 0, .042)], 10, F, F['tusche2'], muster=0, name='riemen'))
        f = k.R['foot_' + s]; ba = J['ball_' + s]; vv = V(*(f @ A(0, -1, 0))); qq = V(*(f @ A(1, 0, 0)))
        st.append(quader(V(*ba) + vv * .050 - qq * (.012 * g) + V(0, 0, .010), (.006, .085, .060), F['tusche2'], Matrix(f), .002))
    # Schritt
    p, q, t = schnitt(P, Q, T, np.minimum(J['pelvis'][2] + .13 - Q[:, 2], gew('pelvis', 'spine_01', 'thigh_l', 'thigh_r') - .4 - 9 * np.maximum(0, J['thigh_l'][2] - .07 - Q[:, 2]))); n_ = normalen(p, t); teile['rumpf'].append(netz('schritt', p + n_ * .012, t, F['hose']))


def hemd(k, N, F, teile):
    """Gewickeltes dunkles Oberteil: linke Seite liegt über der rechten."""
    P, Q, T = N; hz = k.kopf['neck_01'][2]; z0 = k.kopf['pelvis'][2]
    arm = sum(k.W2[:, k.namen.index(n)] for n in ('upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r')); T = T[(arm < .6)[T].all(1)]
    for s, ab in ((-1, .004), (1, .010)):
        def g(Q, s=s):
            x = Q[:, 0] * s; kante = x + .105 - (Q[:, 2] - z0 - .10) / (hz - z0 - .10) * .150; return np.minimum(np.where(Q[:, 1] < .04, kante * .8, hz + .015 - Q[:, 2]), np.minimum(np.minimum(np.minimum(Q[:, 2] - z0, hz + .015 - Q[:, 2]), .150 - np.abs(Q[:, 0])), k.kopf['neck_01'][1] + .030 - Q[:, 1] - 9 * np.maximum(0, np.abs(Q[:, 0]) - .09) * (Q[:, 2] > hz - .09)))
        teile['rumpf'].append(platte('hemd', (P, Q, T), g, F['tusche'], ab, .003, 30, .0012)); teile['rumpf'].append(platte('saum', (P, Q, T), lambda Q, g=g: np.minimum(g(Q), .016 - g(Q)), F['tusche2'], ab + .003, .003, 30, 0))


# ------------------------------------------------------------------------------------------------ Zusammenbau
GRENZEN = dict(haut=5200, armhaut=1000, bein_=260, strähne=170, hemd=1500, saum=500, schritt=500, kappe=1500, handschuh=1100, auge=300, wimper=260, braue=300, lippe=400, riss=120, narbe=60, schuh=600)


def spare(o):
    n = next((GRENZEN[x] for x in GRENZEN if o.name.startswith(x)), 0)
    if n:
        for m in list(o.modifiers):
            if m.type == 'WEIGHTED_NORMAL': o.modifiers.remove(m)
        d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear(); o.data = me; z = sum(len(p.vertices) - 2 for p in me.polygons)
        if z > n: m = o.modifiers.new('s', 'DECIMATE'); m.ratio = n / z; m.use_collapse_triangulate = True


def verschmelze(name, objs, ort):
    for o in objs:
        if o is not None: spare(o)
    d = bpy.context.evaluated_depsgraph_get(); ms = []
    for o in objs:
        if o is None: continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); me.transform(o.matrix_world); n = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(n); ms.append(n)
    for o in objs:
        if o is not None: bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT'); [n.select_set(True) for n in ms]; bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.transform(Matrix.Translation(-Vector(ort))); o.location = Vector(ort); bpy.context.view_layer.update(); return o


EBENE = {'kopf': 'rumpf', 'arm_l': 'rumpf', 'arm_r': 'rumpf', 'unterarm_l': 'arm_l', 'unterarm_r': 'arm_r', 'schoss_vl': 'rumpf', 'schoss_vr': 'rumpf', 'schoss_hl': 'rumpf', 'schoss_hr': 'rumpf', 'kranich': 'rumpf', 'schenkel_l': 'bein_l', 'schenkel_r': 'bein_r'}


def ori(F, stufen=1):
    k = koerper(); k.stufen = stufen; N = k.fein('body', stufen); k.W2 = k.gewichte_fein('body', stufen); P, Q, T = N; J = k.ort
    leib = sum(k.W2[:, k.namen.index(n)] for n in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r', 'neck_01', 'thigh_l', 'thigh_r')); p, q, t = schnitt(P, Q, T, leib - .5); L = Leib(p, t)
    teile = {n: [] for n in ['rumpf', 'bein_l', 'bein_r', *EBENE]}
    teile['kopf'] = kopf(k, N, F); hemd(k, N, F, teile); mantel(k, N, F, L, teile); glieder(k, N, F, L, teile)
    zh = J['pelvis'][2] + .055; ort = {'rumpf': J['pelvis'], 'kopf': J['neck_01'], 'kranich': k.kranichort, 'schoss_vl': A(.12, -.09, zh), 'schoss_vr': A(-.12, -.09, zh), 'schoss_hl': A(.10, .10, zh), 'schoss_hr': A(-.10, .10, zh)}
    for s in 'lr': ort.update({'arm_' + s: J['upperarm_' + s], 'unterarm_' + s: J['lowerarm_' + s], 'bein_' + s: J['thigh_' + s], 'schenkel_' + s: J['calf_' + s]})
    w = H.wurzel('held_ori'); K = {n: verschmelze(n, o, ort[n]) for n, o in teile.items()}
    zmin = min((o.matrix_world @ v.co).z for o in K.values() for v in o.data.vertices)
    for n, o in K.items(): eltern(o, K[EBENE[n]] if n in EBENE else w)
    for n in ('rumpf', 'bein_l', 'bein_r'): K[n].location.z -= zmin
    bpy.context.view_layer.update(); return w, K, k


def main():
    a = sys.argv[1:]; leeren(); F = stoffe(); w, K, k = ori(F)
    zahl = {n: sum(len(p.vertices) - 2 for p in o.data.polygons) for n, o in K.items()}; print('Dreiecke', sum(zahl.values()), zahl); print({n: [round(float(x), 3) for x in k.ort[n]] for n in ('pelvis', 'neck_01', 'head', 'upperarm_l', 'lowerarm_l', 'hand_l', 'thigh_l', 'calf_l', 'foot_l')})
    if '+glb' in a: H.exportiere([w], os.path.join(os.path.dirname(H.ZIEL), 'ori.glb'))
    b = next((x[6:].split(',') for x in a if x.startswith('+bild=')), [])
    if b:
        import helden_bild as B
        from held_studio import studio, foto
        B.stoffe_fuer_bild(); studio('b9aab0', (1, .82, .62), (.75, .8, 1), kraft=.62, umgebung=.55); fein = '+fein' in a; S = os.environ.get('SCHMIER', '/tmp')
        for x in b:
            if x == 'gesicht': w.rotation_euler[2] = R(28); foto(S + '/ori_gesicht.png', (0, 0, 1.68), (0, -1, .02), 3, 170, (640, 640), 24)
            elif x == 'ohr': w.rotation_euler[2] = R(80); foto(S + '/ori_ohr.png', (0, 0, 1.68), (0, -1, .02), 3, 170, (640, 640), 24)
            else: w.rotation_euler[2] = R({'vorn': 0, 'seite': 90, 'hinten': 180, 'drei': 32, 'links': -80}[x]); foto(S + '/ori_%s.png' % x, (0, 0, .93), (0, -1, 0), 6, 100, (1000, 1300) if fein else (480, 720), 32 if fein else 12)


if __name__ == '__main__': main()
