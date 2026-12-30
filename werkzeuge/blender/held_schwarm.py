"""Schwarm: dunkler Chitinkörper mit goldenen Panzerplatten, Waben und glühendem Honig; Bienen nur, wo er sich auflöst.

Aufruf: python3 held_schwarm.py [fein] [ganz|gesicht|hinten ...]   -> Bilder nach $SCHMIER (Vorgabe /tmp)
Körper, Haltung und zugeschnittene Platten kommen aus held_koerper.py. Bienen sind Instanzen EINES Netzes.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix, noise
from gemeinsam import leeren
from helden_form import glied
from helden_teile import kurve
from held_koerper import Koerper, platte, netz, schnitt, A, norm
from held_kram import stoff
from held_studio import studio, foto

V = lambda *a: Vector(a)
Z = random.Random(11)
MA = 'macrodetails/'


def stoffe():
    F = dict(gold=stoff('b_gold', 'ffa400', .30, .1, lack=.6), dunkel=stoff('b_dunkel', '150c0a', .4, lack=.4), pelz=stoff('b_pelz', 'e08a10', .9), fluegel=stoff('b_fluegel', 'f0cf90', .15, durch=.65), braun=stoff('b_braun', '6b3208', .35), rauch=stoff('b_rauch', '6a5a50', .2, durch=.75),
             chitin=stoff('chitin', '1b1220', .34, lack=.7, farbe2='6a3a5a'), panzer=stoff('panzer', 'ffab14', .24, metall=.8, lack=.5), schwarz=stoff('schwarz', '0d090c', .16, lack=1), ruff=stoff('ruff', 'ffc23a', .75, sss=.1), ruff2=stoff('ruff2', '3a1c10', .8),
             wachs=stoff('wachs', 'ffcf5e', .38, lack=.4), wachs2=stoff('wachs2', 'd98a1c', .45, lack=.3), honig=stoff('honig', 'c24a00', .25, lack=.15, leucht=.42, glut='ff7a00'), zelle=stoff('zelle', '4a1e06', .5),
             auge=stoff('auge', 'ffd84a', .3, leucht=3.0, glut='ffc21a'), licht=stoff('licht', 'ffb020', .3, leucht=.9, glut='ffa000'), membran=stoff('membran', 'ff9c00', .25, lack=.3, durch=.32, leucht=.16, glut='ff9000'), ader=stoff('ader', '2a1408', .3, lack=.6))
    e = F['membran'].node_tree.nodes['Principled BSDF'].inputs
    if 'Thin Film Thickness' in e: e['Thin Film Thickness'].default_value = 380; e['Thin Film IOR'].default_value = 1.5
    return F


# ------------------------------------------------------------------------------------------------ Biene

def biene(F, offen, dunkel=False):
    """Eine Biene der Länge 1, Kopf nach +x, Rücken nach +z; offen: Flügel gespreizt (Flug) oder angelegt."""
    bm = bmesh.new()

    def ei(c, r, idx, u=8, v=7, dreh=0.0, streifen=False):
        g = bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1)
        for q in g['verts']:
            x, y, z = q.co; q.co = Vector((z * r[0], x * r[1], y * r[2]))
            if streifen and q.co.x < 0: q.co.y *= 1 + q.co.x * .5; q.co.z *= 1 + q.co.x * .5
            q.co = Matrix.Rotation(dreh, 3, 'Y') @ q.co + Vector(c)
        for f in {f for q in g['verts'] for f in q.link_faces}:
            f.smooth = True
            k = (f.calc_center_median().x - c[0]) / r[0]
            f.material_index = (1 if int((k + 1) * 3.5) % 2 == 0 else 0) if streifen else idx
    ei((-.20, 0, .02), (.32, .185, .165), 0, 10, 8, -.12, True)
    ei((.17, 0, .06), (.15, .15, .14), 2)
    ei((.36, 0, .03), (.095, .115, .10), 1, 8, 6)
    for s in (-1, 1):
        w = 1.25 if offen else .30; d = Vector((-math.cos(w), s * math.sin(w), .35 if offen else .12)).normalized(); q = Vector((d.y * s, -d.x * s, 0)).normalized() * -1
        a = Vector((.14, s * .06, .18))
        for L, b, ab in (((.56, .13, 0), (.38, .10, -.10)) if offen else ((.46, .085, 0),)):
            p = [a + Vector((ab, 0, 0)), a + d * L * .45 + q * b, a + d * L * .9 + q * b * .8, a + d * L, a + d * L * .8 - q * b * .8, a + d * L * .4 - q * b * .5]
            f = bm.faces.new([bm.verts.new(x + Vector((ab if i else 0, 0, 0))) for i, x in enumerate(p)]); f.material_index = 3
    me = bpy.data.meshes.new('biene'); bm.to_mesh(me); bm.free()
    for k in (('braun', 'dunkel', 'dunkel', 'rauch') if dunkel else ('gold', 'dunkel', 'pelz', 'fluegel')): me.materials.append(F[k])
    return me


def setze(me, p, vorn, oben, gr):
    x = Vector(vorn).normalized(); z = Vector(oben); z = (z - x * z.dot(x)).normalized(); y = z.cross(x)
    o = bpy.data.objects.new('biene', me); bpy.context.scene.collection.objects.link(o)
    o.matrix_world = Matrix.Translation(p) @ Matrix((x, y, z)).transposed().to_4x4() @ Matrix.Scale(gr, 4)
    return o


# ------------------------------------------------------------------------------------------------ Wabe

def wabe(name, zellen, f, r, F, tiefe=.030, voll=.35, dick=.80, leer_=0.0):
    """Sechseckzellen auf einer Fläche: f(u, v) -> (Punkt, Normale). zellen: Liste (i, j) im Sechseckgitter mit Radius r."""
    bm = bmesh.new()
    for i, j in zellen:
        if Z.random() < leer_: continue
        cu, cv = r * 1.5 * i, r * math.sqrt(3) * (j + (.5 if i % 2 else 0)); c, n = f(cu, cv)
        hu = 1 + Z.uniform(-.25, .25); ring = []
        for q, h in ((1.0, -tiefe * .4), (1.0, tiefe * hu), (dick, tiefe * hu * 1.0), (dick * .94, tiefe * hu * .35)):
            l = []
            for k in range(6):
                w = math.pi / 3 * k; p, m = f(cu + math.cos(w) * r * q * .985, cv + math.sin(w) * r * q * .985)
                l.append(bm.verts.new(p + m * h))
            ring.append(l)
        for a, b, m in zip(ring[:-1], ring[1:], (1, 0, 1)):
            for k in range(6): bm.faces.new((a[k], a[(k + 1) % 6], b[(k + 1) % 6], b[k])).material_index = m
        vo = Z.random() < voll
        if vo:
            for k in range(6): ring[3][k].co += n * tiefe * hu * .40
        bm.faces.new(ring[3]).material_index = 2 if vo else 3
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for k in ('wachs', 'wachs2', 'honig', 'zelle'): me.materials.append(F[k])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    b = o.modifiers.new('fase', 'BEVEL'); b.width = .0022; b.segments = 2; b.limit_method = 'ANGLE'
    return o


def kugelflaeche(c, r, blick, oben=(0, 0, 1), streck=(1, 1, 1)):
    """Abbildung (u, v) in Metern auf ein Ellipsoid um c, Mitte in Richtung blick."""
    n = Vector(blick).normalized(); o = Vector(oben); o = (o - n * o.dot(n)).normalized(); q = o.cross(n)

    def f(u, v):
        a, b = u / r, v / r; d = (n * math.cos(a) * math.cos(b) + q * math.sin(a) * math.cos(b) + o * math.sin(b)).normalized()
        return Vector(c) + Vector((d.x * streck[0], d.y * streck[1], d.z * streck[2])) * r, d
    return f


def scheibe(R, form):
    return [(i, j) for i in range(-9, 10) for j in range(-9, 10) if form(1.5 * i, math.sqrt(3) * (j + (.5 if i % 2 else 0)), R)]


# ------------------------------------------------------------------------------------------------ Gestalt

def koerper():
    b = MA + 'universal-male-young-'
    z = {b + 'maxmuscle-averageweight': .8, b + 'averagemuscle-averageweight': .2, MA + 'caucasian-male-young': 1, 'torso/torso-vshape-incr': .7, 'torso/torso-scale-horiz-incr': .25, 'hip/hip-scale-horiz-decr': .35, 'breast/nipple-size-decr': 1, 'breast/nipple-point-decr': 1}
    k = Koerper(z, 1.98, beine=1.10, kopf=1.02)
    k.dreh('Root', 0, 0, -10); k.versatz = A(0, 0, -.045)
    k.dreh('spine_01', 5, 3, 7); k.dreh('spine_02', 5, 3, 8); k.dreh('spine_03', 4, 2, 9); k.dreh('neck_01', 8, 0, -8); k.dreh('head', 8, -6, -10); k.dreh('clavicle_r', 0, 8, -8); k.dreh('clavicle_l', 0, -4, 0)
    k.greif('thigh_r', 'calf_r', 'foot_r', A(-.290, -.200, .100), (-.45, -1, .1)); k.fuss('r', 2, -30)
    k.greif('thigh_l', 'calf_l', 'foot_l', A(.270, .230, .118), (.42, -1, .1)); k.fuss('l', 12, 38, 12)
    k.greif('upperarm_r', 'lowerarm_r', 'hand_r', A(-.700, -.400, 1.500), (-.6, .4, -1)); k.hand('r', (-.75, -1, .10), (-.2, .3, 1), [(5, 10, 10)] * 4, (0, 5, 5), 12)
    k.greif('upperarm_l', 'lowerarm_l', 'hand_l', A(.520, -.330, 1.300), (.8, .5, -1)); k.hand('l', (.35, -.85, .45), (.35, -.10, -1), [(4, 14, 10), (12, 22, 14), (20, 30, 18), (10, 26, 16)], (0, -6, 4), 11)
    return k


def rest(k, N, F):
    """Panzerplatten: erst eine glühende Honiglage, darauf Gold – so leuchtet jede Kante."""
    P, Q, T = N; o = []; J = k.kopf; W = k.W2; w = lambda *n: sum(W[:, k.namen.index(x)] for x in n); hals = J['neck_01'][2]; hz = J['pelvis'][2]
    armw = w('upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r'); sch = J['upperarm_l']
    def doppelt(name, g, m='panzer', ab=.011, d=.007, gl=30, rand=.0055, k_=.0026):
        o.append(platte(name + '_glut', N, lambda Q: g(Q) + rand, F['honig'], ab * .30, .002, gl, 0)); o.append(platte(name, N, g, F[m], ab, d, gl, k_))
    ax, vorn = np.abs(Q[:, 0]), -Q[:, 1]
    # Brust: zwei große Schalen, Brustbein bleibt frei für das Honigherz
    zb = sch[2]
    brust = lambda Q: np.where((armw < .80), np.minimum.reduce([ax - .016 - .055 * np.exp(-((Q[:, 2] - zb + .055) / .050) ** 2), Q[:, 2] - (zb - .190 + .55 * np.maximum(ax - .10, 0)), (zb + .060 - .20 * ax) - Q[:, 2], sch[0] * 1.03 - ax, (vorn + .030)]), -1)
    doppelt('brust', brust, ab=.014, d=.009, gl=60)
    # Bauch: Bienenstreifen als Winkel
    for i in range(4):
        z = zb - .232 - .058 * i; b = .0205
        doppelt('bauch', lambda Q, z=z, i=i: np.where((armw < .5), np.minimum.reduce([b - np.abs(Q[:, 2] - z - .22 * ax + 1.0 * ax ** 2), .150 - .014 * i - ax, vorn + .02]), -1), ab=.009, d=.006, gl=25, rand=.004)
    # Rücken
    doppelt('ruecken', lambda Q: np.where((armw < .7), np.minimum.reduce([ax - .012, Q[:, 2] - (zb - .27 + 1.0 * ax), zb + .05 - .2 * ax - Q[:, 2], -vorn - .03, sch[0] - ax]), -1), gl=50)
    # Hüfte
    doppelt('huefte', lambda Q: np.where(w('hand_l', 'hand_r', 'lowerarm_l', 'lowerarm_r') < .1, np.minimum.reduce([Q[:, 2] - (hz - .105 + .8 * np.maximum(.135 - ax, 0)), hz + .045 + .25 * ax - Q[:, 2], ax - .060, .25 - ax]), -1), gl=60, ab=.013)
    for s, sg in (('l', 1), ('r', -1)):
        se = Q[:, 0] * sg > 0; L = lambda n, Q, s=s: k.lage(n + s, Q)
        def ob(Q, L=L): t, a, r = L('thigh_', Q); return np.where(se & (w('thigh_' + s, 'pelvis') > .5), np.minimum.reduce([(62 - np.abs(a - 38)) * .0016, t - .24 - .0012 * np.abs(a - 38), .80 - .0022 * np.abs(a - 38) - t]) * .8, -1)
        doppelt('schenkel', ob, m='schwarz', gl=60)
        def knie(Q, L=L): t, a, r = L('calf_', Q); return np.where(se & (w('thigh_' + s, 'calf_' + s) > .5), .078 - np.hypot((t + .02) * .42, a * .0011), -1)
        doppelt('knie', knie, gl=30, ab=.017)
        def schien(Q, L=L): t, a, r = L('calf_', Q); return np.where(se & (w('calf_' + s, 'foot_' + s) > .5), np.minimum.reduce([(105 - 45 * t - np.abs(a)) * .0011, (t - .17 - .0011 * np.abs(a)) * .4, (.93 - .0006 * np.abs(a) - t) * .4]), -1)
        doppelt('schien', schien, gl=60, ab=.013)
        def ua(Q, L=L): t, a, r = L('lowerarm_', Q); return np.where(se & (w('lowerarm_' + s, 'hand_' + s) > .5), np.minimum.reduce([(118 - np.abs(np.abs(a) - 90)) * .0009, (t - .20) * .26, ((.96 if s == 'l' else .44) + .05 * np.cos(np.radians(a * 5)) - t) * .26]), -1)
        doppelt('unterarm', ua, gl=30, ab=.011)
        o.append(k.schuh(s, F['chitin'], .008, .012)); o.append(k.schuh(s, F['panzer'], .013, .018, sohle=.030))
        def ks(Q, L=L): t, a, r = L('upperarm_', Q); return np.where(se & (w('upperarm_' + s, 'clavicle_' + s) > .35), np.minimum((.46 - t + .10 * np.cos(np.radians(a - 90))) * .3, np.minimum(1, (Q[:, 2] - (sch[2] - .30)))), -1)
        if s == 'r':
            doppelt('schulter', ks, m='schwarz', gl=70, ab=.020, d=.010, rand=.007); doppelt('schulter2', lambda Q, f=ks: f(Q) - .038, gl=70, ab=.036, d=.010, rand=.006); doppelt('schulter3', lambda Q, f=ks: f(Q) - .080, m='schwarz', gl=70, ab=.052, d=.008, rand=.005)
    return o


def waben(k, F):
    rund = lambda x, y, R: math.hypot(x, y) < R; T = []
    c = k.ort['upperarm_l'] + k.R['clavicle_l'] @ A(.010, .0, .000)
    f = kugelflaeche(c, .128, (.60, -.50, .62), streck=(1.08, 1.05, 1.05)); T.append(wabe('schulter_l', scheibe(6.9, rund), f, .0235, F, .030, .42, .80, .04))
    f = kugelflaeche(c, .150, (.40, -.30, .90), streck=(1.08, 1.05, 1.05)); T.append(wabe('schulter_l2', scheibe(3.7, rund), f, .0240, F, .034, .55))
    for d, l, r in ((A(.120, -.085, -.050), .150, .011), (A(.085, -.125, -.045), .090, .009), (A(.140, -.030, -.055), .200, .010)):
        p = V(*(c + d)); T.append(glied('tropfen', [p + V(0, 0, .02), p + V(0, 0, -l * .5), p + V(0, 0, -l * .8), p + V(0, 0, -l)], [r * .9, r * .36, r * .8, r * .55], F['honig'], ecken=12))
    # Honigherz: Sechseck mit glühendem Kern
    q = k.V[:13380]; z = k.kopf['upperarm_l'][2] - .055; i = np.argmin(np.where((np.abs(q[:, 0]) < .015) & (np.abs(q[:, 2] - z) < .02), q[:, 1], 9)); h = q[i]; g = lambda u, v: (V(*k.mit('spine_03', h + A(u, .004 + 1.2 * u * u, v))), V(*(k.R['spine_03'] @ norm(A(2.0 * u, -1, .10)))))
    T.append(wabe('herz', scheibe(1.9, rund), g, .0215, F, .020, 1.0, .82)); p, n = g(0, 0)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0165, location=p + n * .012, segments=24, ring_count=14); o = bpy.context.active_object; o.data.materials.append(F['licht']); bpy.ops.object.shade_smooth()
    return T


def kopf(k, N, F):
    """Helm: geglätteter Kopf, goldene Stirn- und Wangenplatten, schräge Leuchtaugen, Fühler nach hinten."""
    P, Q, T = N; e = k.punkt('joint-l-eye'); ex, ey, ez = e; o = []; ob = Q[:, 2].max(); ax = np.abs(Q[:, 0]); y = Q[:, 1] - ey; z = Q[:, 2] - ez; r = ex / .032; hn = k.kopf['head'][2]
    helm = lambda Q: Q[:, 2] - (k.kopf['neck_01'][2] + .045 + .3 * (Q[:, 1] - k.kopf['neck_01'][1]))
    c = A(0, ey + .078 * r, ez + .016 * r); nu, nv = 150, 110; u = np.array([[math.sin(math.pi * b / nv) * math.sin(2 * math.pi * a / nu), -math.sin(math.pi * b / nv) * math.cos(2 * math.pi * a / nu), math.cos(math.pi * b / nv)] for b in range(nv + 1) for a in range(nu)])
    zz = np.clip(-u[:, 2], 0, 1); f = u * A(.079, .109, .126) * r; f[:, 0] *= 1 - .36 * zz ** 1.5; vorn = u[:, 1] < 0; f[:, 1] -= .020 * r * zz * vorn * np.abs(u[:, 1])      # saubere Maskenform: schmales Kinn, feiner Grat
    f[:, 1] -= .009 * r * np.exp(-np.abs(f[:, 0]) / (.007 * r)) * np.exp(-((f[:, 2] + .030 * r) / (.050 * r)) ** 2) * vorn
    q = f + c; t = np.array([x for b in range(nv) for a in range(nu) for x in ((b * nu + a, (b + 1) * nu + a, (b + 1) * nu + (a + 1) % nu), (b * nu + a, (b + 1) * nu + (a + 1) % nu, b * nu + (a + 1) % nu))]); aus = netz('helm', k.mit('head', q), t, F['schwarz']); o.append(aus)
    # Platten auf dem geglätteten Helm zuschneiden
    hp = np.zeros(len(aus.data.vertices) * 3); aus.data.vertices.foreach_get('co', hp); H = (hp.reshape(-1, 3), q, t); ax, y, z = np.abs(q[:, 0]) / r, (q[:, 1] - ey) / r, (q[:, 2] - ez) / r
    def hp_(name, g, m, ab, d, gl=8, kn=.0014): o.append(platte(name, H, lambda Q: g * .001 * r, F[m], ab, d, gl, kn))
    vo = -(y - .055) * 1000
    au = np.minimum.reduce([(z - (-.0115 + .20 * (ax - .010))) * 1000, (.0085 + .52 * (ax - .010) - z) * 1000, (ax - .0085) * 1000, (.066 - ax) * 1000, vo])
    hp_('augenrand', au + 3.2, 'panzer', .0010, .0030, 2); hp_('auge', au, 'auge', .0040, .0022, 2, .0008)
    stirn = np.minimum.reduce([(z - (.0175 + .60 * (ax - .004))) * 800, (.150 - z) * 1000, (.006 + .30 * np.maximum(z - .02, 0) + .012 - ax) * 1000 * 1.0, vo + 60]); hp_('stirn', stirn, 'panzer', .0035, .0060, 10, .002)
    seit = np.minimum.reduce([(z - (.030 + .62 * (ax - .010))) * 800, (ax - (.030 + .30 * np.maximum(z - .02, 0))) * 1000, (.100 - z) * 1000, (.150 - (y + .07)) * 1000]); hp_('seite', seit, 'panzer', .0030, .0050, 10, .002)
    wang = np.minimum.reduce([((-.024 + .20 * (ax - .010)) - z) * 1000, (ax - (.013 - .10 * (z + .06))) * 1000, (z + .125 - .45 * (ax - .02)) * 900, (.060 - y - .2 * ax) * 1000]); hp_('wange', wang, 'panzer', .0030, .0060, 10, .002)
    for i in range(3): hp_('kiemen', np.minimum.reduce([(.0032 - np.abs(z + .052 + .015 * i + .25 * ax)) * 1000, (.0105 - .0012 * i - ax) * 1000, vo]), 'honig', .0010, .0016, 1, 0)
    c = A(0, ey, ez); m = lambda x, y, z: V(*k.mit('head', c + A(x, y, z) * r))
    for s in (-1, 1):
        p = [m(s * .030, .010, .098), m(s * .048, .000, .150), m(s * .085, .045, .200), m(s * .130, .130, .215), m(s * .165, .220, .185), m(s * .180, .290, .135)]
        o.append(glied('fuehler', p, [.0100, .0080, .0070, .0070, .0085, .0045], F['schwarz'], ecken=14, teil=8)); o.append(glied('ring', [p[1], p[1].lerp(p[2], .3)], [.0105, .0098], F['panzer'], ecken=14)); o.append(glied('spitze', [p[3].lerp(p[4], .55), p[4], p[4].lerp(p[5], .7)], [.0080, .0115, .0060], F['licht'], ecken=14, teil=5))
    return o


def krause(k, F):
    """Pelzkragen: hunderte weiche Zotteln um Hals und Schultern."""
    me = bpy.data.meshes.new('zottel'); n = 9; P, Fl = [], []; m = 7
    for i in range(m):
        t = i / (m - 1); r = .115 * (.75 + .9 * t) * (1 - t) ** .75 + .001
        P += [(math.cos(2 * math.pi * j / n) * r, math.sin(2 * math.pi * j / n) * r - .28 * t * t, t) for j in range(n)]
    for i in range(m - 1): Fl += [(n * i + j, n * i + (j + 1) % n, n * i + n + (j + 1) % n, n * i + n + j) for j in range(n)]
    me.from_pydata(P, [], Fl); me.polygons.foreach_set('use_smooth', [True] * len(Fl)); me2 = me.copy(); me.materials.append(F['ruff']); me2.materials.append(F['ruff2']); h = k.kopf['neck_01']; R = k.R['spine_03']
    for lage in range(7):
        n = 58 + 6 * lage
        for i in range(n):
            w = 2 * math.pi * (i + Z.random() * .8) / n; u = lage / 6; rx, ry = .070 + .078 * u, .070 + .060 * u; zz = .052 - .070 * u - .030 * max(0, -math.sin(w)) * u + Z.uniform(-.006, .006)
            p = h + A(math.cos(w) * rx, .004 + math.sin(w) * ry, zz); d = A(math.cos(w), math.sin(w), .55 - .95 * u + Z.uniform(-.2, .2)); d = V(*(R @ d)).normalized(); up = V(*(R @ A(0, 0, 1))); y = (up - d * up.dot(d)).normalized(); x = y.cross(d); L = Z.uniform(.050, .072)
            o = bpy.data.objects.new('zottel', me2 if lage >= 5 else me); bpy.context.scene.collection.objects.link(o); o.matrix_world = Matrix.Translation(V(*k.mit('spine_03', p))) @ Matrix((x, y, d)).transposed().to_4x4() @ Matrix.Scale(L, 4)


def schwingen(k, F):
    """Vier Insektenflügel, wie ein Mantel vom Rücken fallend: Adern dunkel, Haut bernsteinfarben."""
    R = k.R['spine_03']; o = []
    for s in (-1, 1):
        for L, B, gz, ab, kr in ((1.26, .40, -38 if s > 0 else -50, .30, .10), (1.12, .33, -66 if s > 0 else -76, .22, .05)):
            a = k.ort['spine_03'] + R @ A(s * .055, .155, .130); g = math.radians(gz); d = R @ norm(A(s * math.cos(g), ab, math.sin(g))); q = R @ norm(A(s * -math.sin(g), .20, math.cos(g))); q = norm(q - d * q.dot(d)); n = np.cross(d, q); n = n * (1 if n[1] > 0 else -1)
            vk = lambda t: B * (.10 + .22 * math.sin(math.pi * min(1, t * .9 + .05)) * (1 - .35 * t)) * (1 - t ** 7)                      # Vorderkante
            hk = lambda t: -B * (.05 + .86 * math.sin(math.pi * min(1, t ** .85)) ** .8 * (.45 + .55 * t)) * (1 - t ** 9)               # Hinterkante
            def pt(t, v, h=0.0): x = vk(t) * (1 - v) + hk(t) * v; return V(*(a + d * L * t + q * x + n * (kr * math.sin(t * 2.6) + .035 * math.sin(v * 3.1) + .012 * math.cos(v * 25) + h)))
            nt, nv = 40, 26; P = [pt(i / nt, j / nv) for i in range(nt + 1) for j in range(nv + 1)]; T = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nt) for j in range(nv)]
            me = bpy.data.meshes.new('haut'); me.from_pydata(P, [], T); me.materials.append(F['membran']); me.polygons.foreach_set('use_smooth', [True] * len(T)); x = bpy.data.objects.new('haut', me); bpy.context.scene.collection.objects.link(x)
            ad = lambda f, t0, t1, r0, r1, m=14: o.append(glied('ader', [pt(t0 + (t1 - t0) * i / m, f(t0 + (t1 - t0) * i / m)) for i in range(m + 1)], [r0 + (r1 - r0) * i / m for i in range(m + 1)], F['ader'], ecken=8, teil=2))
            ad(lambda t: 0, 0, .985, .013, .004); ad(lambda t: 1, .02, .985, .005, .003)
            fs = [lambda t, c=c, e=e: c * (min(1, t / e)) ** .8 for c, e in ((.17, .35), (.36, .55), (.58, .75), (.80, .9))]
            for i, f in enumerate(fs): ad(f, .01, (.965, .95, .90, .80)[i], .0075, .0022)
            gr = [lambda t: 0] + fs + [lambda t: 1]
            for i in range(5):
                for j in range(4 + i % 2 * 1 + 2):                                                                                              # Querader im Zickzack
                    t = .24 + .115 * j + .05 * (i % 2); 
                    if t < .90 - .03 * i: o.append(glied('quer', [pt(t, gr[i](t)), pt(t + .018, (gr[i](t) + gr[i + 1](t)) / 2), pt(t + .004, gr[i + 1](t))], [.0026] * 3, F['ader'], ecken=6, teil=2))
    return o


def schwarm(k, F):
    """Rechter Unterarm zerfällt in Bienen: dichter Strahl, der als Bogen um ihn herumzieht."""
    an, off = biene(F, False), biene(F, True); E, H = V(*k.ort['lowerarm_r']), V(*k.ort['hand_r']); d = (H - E).normalized(); zahl = 0
    K = kurve([E.lerp(H, .42), H, H + V(-.10, -.16, .04), H + V(-.18, -.14, .24), H + V(-.08, .10, .50), H + V(.20, .42, .72), H + V(.60, .55, .74), H + V(.98, .50, .56), H + V(1.22, .36, .26)], 30); N = len(K)
    for i in range(1250):
        t = Z.random() ** 1.7; j = min(N - 2, int(t * (N - 1))); q = K[j]; v = (K[j + 1] - q).normalized(); r = (.034 + .060 * math.sin(math.pi * min(1, t * 1.6)) ** 2 + .035 * t) * abs(Z.gauss(0, .6)); w = Z.random() * 6.283; a = v.orthogonal().normalized(); b = v.cross(a)
        setze(off, q + (a * math.cos(w) + b * math.sin(w)) * r, v + V(Z.uniform(-.4, .4), Z.uniform(-.4, .4), Z.uniform(-.4, .4)), V(Z.uniform(-.4, .4), Z.uniform(-.4, .4), 1), Z.uniform(.030, .046) * (1.25 if t > .5 else 1)); zahl += 1
    for i in range(60):
        w = Z.uniform(0, 6.283); r = Z.uniform(.5, .95); setze(off, V(math.cos(w) * r, math.sin(w) * r * .8, Z.uniform(.2, 2.1)), V(-math.sin(w), math.cos(w), Z.uniform(-.4, .4)), V(0, 0, 1), Z.uniform(.034, .054)); zahl += 1
    c = V(*(np.mean([k.ort[n] for n in ('middle_01_l', 'middle_03_l')], 0) + A(.0, -.02, .175))); setze(biene(F, True), c, V(-.80, -.62, .20), V(0, .1, 1), .250)          # Königin mit Krone
    x = V(-.80, -.62, .20).normalized(); kp = c + x * .092 + V(0, 0, .030)
    for j in range(5): w = 2 * math.pi * j / 5; glied('krone', [kp + V(.015 * math.cos(w), .015 * math.sin(w), 0), kp + V(.022 * math.cos(w), .022 * math.sin(w), .034)], [.0050, .0012], F['licht'], ecken=6)
    return zahl


def main():
    a = sys.argv[1:]; fein = 'fein' in a; S = os.environ.get('SCHMIER', '/tmp')
    leeren(); F = stoffe(); k = koerper(); N = k.fein('body', 2); k.W2 = k.gewichte_fein('body', 2); P, Q, T = N
    t, w, r = k.lage('lowerarm_r', Q); rech = (Q[:, 0] < -.2) & (k.W2[:, [i for i, n in enumerate(k.namen) if n.endswith('_r') and n[:4] in ('lowe', 'hand', 'inde', 'midd', 'ring', 'pink', 'thum')]].sum(1) > .5)
    loch = np.array([noise.noise(Vector(q) * 28) for q in Q]); p, q, d = schnitt(P, Q, T, np.where(rech, .55 + .22 * loch - t, np.where(np.abs(Q[:, 0]) < .13, np.minimum(k.kopf['head'][2] + .01, k.kopf['head'][2] - .02 + 1.6 * (Q[:, 1] - k.kopf['neck_01'][1] + .045)) - Q[:, 2] + 9 * (Q[:, 2] < k.kopf['neck_01'][2] - .02), 1))); netz('anzug', p, d, F['chitin'])
    rest(k, N, F); waben(k, F); kopf(k, N, F); krause(k, F); schwingen(k, F); print('Bienen', schwarm(k, F)); print({n: tuple(round(float(x), 2) for x in k.ort[n]) for n in ('head', 'hand_l', 'foot_r', 'ball_r', 'foot_l', 'ball_l')})
    studio('46357f', (0.70, 0.62, 1.0), (1.0, 0.78, 0.42), kraft=.80, umgebung=.42, licht_wand=.75)
    gr = (1040, 1300) if fein else (560, 700); pn = 40 if fein else 12; ans = [x for x in a if x in ('ganz', 'gesicht', 'hinten')] or ['ganz']; e = k.mit('head', k.punkt('joint-l-eye') * A(0, 1, 1))
    if 'ganz' in ans: foto(S + '/schwarm_ganz.png', (-.02, 0, 1.13), (-.26, -1, -.05), 6.4, 78, gr, pn)
    if 'gesicht' in ans: foto(S + '/schwarm_gesicht.png', tuple(e + A(.0, 0, -.08)), (-.34, -1, .02), 3.0, 135, gr, pn)
    if 'hinten' in ans: foto(S + '/schwarm_hinten.png', (0, 0, 1.12), (.6, 1, .12), 3.4, 42, gr, pn)


if __name__ == '__main__':
    main()
