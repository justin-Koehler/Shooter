"""Helfer für die Heldenmodelle (helden.py): Lofts, Stränge, Riemen, Fäuste, Arme mit Ellbogen, Bühne, Ausgabe.

Achsen der Helden (anders als die übrigen Modelle): z oben, der Held blickt nach −y, seine Rechte ist −x.
Bausteine aus waffe.py (kasten, prisma, stab, rohr, ball, huelle, glied, an) werden weiterverwendet.
"""
import os, sys, math, json, struct
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from gemeinsam import leeren, mat, fuege, eltern, kugel
import waffe as W
from waffe import kasten, prisma, stab, rohr, ball, huelle, glied, an, weich, kanten, leer, masse, dreiecke_netz, saeubere_glb, _obj

RAD = math.radians
V = lambda x, y, z: Vector((x, y, z))
ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'helden.glb'))
BILDER = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))


def _se(c, s, n):
    f = lambda v: math.copysign(abs(v) ** (2.0 / n), v)
    return f(c), f(s)


def _flaechen(bm, ringe, kappen=(True, True), zu=True):
    k = len(ringe[0])
    for a, b in zip(ringe[:-1], ringe[1:]):
        for i in range(k if zu else k - 1):
            j = (i + 1) % k
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if kappen[0]:
        bm.faces.new(list(reversed(ringe[0])))
    if kappen[1]:
        bm.faces.new(ringe[-1])


# ------------------------------------------------------------------------------------------------ Rumpf-Lofts

def form_bei(st, z):
    """Station (z, cx, cy, rx, ry_vorn, ry_hinten, n) linear zwischen den Stationen."""
    if z <= st[0][0]: return st[0]
    for a, b in zip(st[:-1], st[1:]):
        if a[0] <= z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0])
            return tuple(a[i] + (b[i] - a[i]) * t for i in range(7))
    return st[-1]


def loft(name, st, material, ecken=24, kappen=(True, True), winkel=50, fase=0.0):
    """Senkrechter Loft aus Superellipsen. Vorn ist −y (ry_vorn), hinten +y (ry_hinten)."""
    bm = bmesh.new()
    ringe = []
    for z, cx, cy, rx, yv, yh, n in st:
        r = []
        for i in range(ecken):
            a = 2 * math.pi * (i + 0.5) / ecken
            u, v = _se(math.cos(a), math.sin(a), n)
            r.append(bm.verts.new((cx + rx * u, cy + (yv if v < 0 else yh) * v, z)))
        ringe.append(r)
    _flaechen(bm, ringe, kappen)
    if fase:
        W._fase(bm, fase, 40)
    return weich(_obj(name, bm, material), winkel)


def band(name, st, z1, z2, dicke, material, ecken=24):
    """Ring um einen Loft zwischen z1 und z2, 'dicke' nach außen."""
    zs = [z1] + [s[0] for s in st if z1 < s[0] < z2] + [z2]
    ss = []
    for z in zs:
        f = form_bei(st, z)
        ss.append((z, f[1], f[2], f[3] + dicke, f[4] + dicke, f[5] + dicke, f[6]))
    o = loft(name, ss, material, ecken, winkel=50)
    return o


def auf_rumpf(st, x, z, vorn=True, ab=0.0):
    """Punkt auf der Loftfläche bei (x, z) vorn oder hinten, 'ab' entlang der Normalen nach außen. -> (punkt, normale)"""
    def p(x, z):
        _, cx, cy, rx, yv, yh, n = form_bei(st, z)
        u = min(abs((x - cx) / rx), 0.995)
        v = (1 - u ** n) ** (1 / n)
        return V(x, cy - yv * v if vorn else cy + yh * v, z)
    a = p(x, z)
    tx = p(x + 0.004, z) - p(x - 0.004, z)
    tz = p(x, z + 0.004) - p(x, z - 0.004)
    nrm = tx.cross(tz).normalized() if vorn else tz.cross(tx).normalized()
    return a + nrm * ab, nrm


# ------------------------------------------------------------------------------------------------ Stränge

def kurve(pts, teil=4):
    """Catmull-Rom durch die Punkte, 'teil' Stücke je Abschnitt."""
    p = [Vector(x) for x in pts]
    p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(teil):
            t = k / teil
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(p[-2])
    return out


def _rahmen(pts, oben):
    """Tangenten und mitgeführte 'oben'-Richtungen (Paralleltransport)."""
    n = len(pts)
    T = [(pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized() for i in range(n)]
    o = Vector(oben)
    O = []
    for t in T:
        o = (o - t * o.dot(t))
        if o.length < 1e-6:
            o = t.orthogonal()
        o = o.normalized()
        O.append(o)
    return T, O


def strang(name, pts, radien, material, oben=(0, 0, 1), ecken=12, n=2.0, kappen=True, winkel=55):
    """Röhre durch pts; radien je Punkt: r oder (r_quer, r_oben). kappen=True: runde Enden, 'flach': ebene Deckel, False: offen."""
    pts = [Vector(p) for p in pts]
    rr = [(r, r) if not isinstance(r, (tuple, list)) else r for r in radien]
    T, O = _rahmen(pts, oben)
    bm = bmesh.new()

    def ring(c, t, o, rq, ro):
        q = t.cross(o)
        out = []
        for i in range(ecken):
            a = 2 * math.pi * (i + 0.5) / ecken
            u, v = _se(math.cos(a), math.sin(a), n)
            out.append(bm.verts.new(c + q * u * rq + o * v * ro))
        return out
    ringe = [ring(p, t, o, *r) for p, t, o, r in zip(pts, T, O, rr)]
    if kappen is True:
        ringe.insert(0, ring(pts[0] - T[0] * rr[0][0] * 0.45, T[0], O[0], rr[0][0] * 0.6, rr[0][1] * 0.6))
        ringe.append(ring(pts[-1] + T[-1] * rr[-1][0] * 0.45, T[-1], O[-1], rr[-1][0] * 0.6, rr[-1][1] * 0.6))
    _flaechen(bm, ringe, (bool(kappen), bool(kappen)))
    return weich(_obj(name, bm, material), winkel)


def schlauchzug(name, pts, r, material, ecken=10, teil=4, oben=(0, 0, 1)):
    return strang(name, kurve(pts, teil), [r] * ((len(pts) - 1) * teil + 1), material, oben, ecken, kappen='flach', winkel=60)


def riemen(name, pts, breite, dicke, material, mitte, teil=3):
    """Gurt mit Rechteckquerschnitt durch pts; liegt auf der Seite, die von 'mitte' weg zeigt."""
    pts = kurve(pts, teil) if teil > 1 else [Vector(p) for p in pts]
    mitte = Vector(mitte)
    T, _ = _rahmen(pts, (0, 0, 1))
    bm = bmesh.new()
    ringe = []
    for p, t in zip(pts, T):
        nn = p - mitte
        nn = (nn - t * nn.dot(t)).normalized()
        b = t.cross(nn) * breite / 2
        ringe.append([bm.verts.new(p + e) for e in (-b, b, b + nn * dicke, -b + nn * dicke)])
    _flaechen(bm, ringe, (True, True))
    return _obj(name, bm, material)


def schale(name, mitte, achse, quer, groesse, material, fase=0.006, wolbung=0.6):
    """Gewölbte Platte (Polster, Knieschutz): Hülle aus zwei Rechtecken, das äußere kleiner und nach 'achse' versetzt."""
    a = Vector(achse).normalized(); q = Vector(quer); q = (q - a * q.dot(a)).normalized(); w = a.cross(q)
    bx, by, d = groesse
    pts = []
    for s, h in ((1.0, 0.0), (wolbung, d)):
        for i in (-1, 1):
            for k in (-1, 1):
                pts.append(Vector(mitte) + q * i * bx / 2 * s + w * k * by / 2 * s + a * h)
    return weich(huelle(name, pts, material, fase), 40)


# ------------------------------------------------------------------------------------------------ Hände und Arme

def faust(name, mitte, achse, h, material, platte=None, groesse=1.0, daumen_mat=None, links=False):
    """Behandschuhte Faust um einen Griff längs 'achse' (vom kleinen Finger zum Zeigefinger); 'h' zeigt zum Handgelenk.
    Liefert (teile, handgelenk)."""
    g = groesse
    A = Vector(achse).normalized()
    H = Vector(h); H = (H - A * H.dot(A)).normalized()
    R = A.cross(H) * (-1 if links else 1)    # Handrücken
    F = -H                             # Fingerseite
    c = Vector(mitte)
    T = []
    pts = []
    for a in (-0.050, 0.050):
        for r in (-0.036, 0.046):
            for f in (-0.030, 0.046):
                pts.append(c + A * a * g + R * r * g + F * f * g)
    wg = c + H * 0.085 * g
    for i in range(8):
        w = 2 * math.pi * i / 8
        pts.append(wg + A * math.cos(w) * 0.038 * g + R * math.sin(w) * 0.030 * g)
    T.append(weich(huelle(name, pts, material, 0.010 * g), 40))
    gm = mat('gummi', '0e0f11')
    for a in (-0.026, 0.0, 0.026):           # Fingerfugen
        T.append(an(kasten('fuge', (0.0045 * g, 0.072 * g, 0.004 * g), (0, 0, 0), gm), c + A * a * g + F * 0.046 * g + R * 0.006 * g, A, F))
    if platte is not None:                   # Knöchelplatte und Handrücken
        T.append(an(kasten('knoechel', (0.106 * g, 0.034 * g, 0.011 * g), (0, 0, 0), platte, 0.003 * g, oben=(0.85, 0.7)),
                    c + R * 0.048 * g + F * 0.030 * g, A, (R + F * 0.6)))
        T.append(an(kasten('ruecken', (0.080 * g, 0.050 * g, 0.009 * g), (0, 0, 0), platte, 0.003 * g, oben=(0.85, 0.75)),
                    c + R * 0.047 * g - F * 0.018 * g + H * 0.005 * g, A, R))
    d0 = c + A * 0.040 * g - R * 0.030 * g - F * 0.010 * g      # Daumen über dem Griff
    T.append(glied('daumen', d0, d0 + A * 0.030 * g - R * 0.010 * g + F * 0.038 * g, 0.019 * g, 0.016 * g, daumen_mat or material, -R, 8))
    return T, wg


def ellbogen(S, Wg, l1, l2, pol):
    """Zweigelenk-IK: Ellbogen zwischen Schulter S und Handgelenk Wg, gebeugt Richtung 'pol'."""
    S, Wg = Vector(S), Vector(Wg)
    d = (Wg - S).length
    u = (Wg - S) / d
    d = min(d, l1 + l2 - 1e-4)
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    hh = math.sqrt(max(l1 * l1 - a * a, 0))
    p = Vector(pol); p = (p - u * p.dot(u)).normalized()
    return S + u * a + p * hh


# ------------------------------------------------------------------------------------------------ Spiegeln, Zusammenfügen

def spx(o):
    """Spiegelbild an x = 0 (Liste oder Teil)."""
    if isinstance(o, (list, tuple)):
        return [spx(x) for x in o]
    bpy.context.view_layer.update()
    me = o.data.copy()
    me.transform(o.matrix_basis)
    me.transform(Matrix.Scale(-1, 4, (1, 0, 0)))
    me.flip_normals()
    n = bpy.data.objects.new(o.name, me)
    if 'winkel' in o: n['winkel'] = o['winkel']
    bpy.context.scene.collection.objects.link(n)
    return n


def beide(o):
    l = o if isinstance(o, list) else [o]
    return l + spx(l)


def backe(objs):
    """Weltlage fest ins Netz, Eltern lösen."""
    bpy.context.view_layer.update()
    for o in objs:
        mw = o.matrix_world.copy()
        o.parent = None
        o.data.transform(mw)
        o.matrix_world = Matrix.Identity(4)


def teil(name, teile, pivot):
    """Fügt Teile zu einem Glied zusammen; Ursprung am Gelenk."""
    teile = [t for t in teile if t is not None]
    for t in teile:
        kanten(t)
    if os.environ.get('HELD_TEILE'):
        from collections import defaultdict
        z = defaultdict(int)
        for t in teile:
            z[t.name.split('.')[0]] += sum(len(p.vertices) - 2 for p in t.data.polygons)
        print('  %-7s %5d  ' % (name, sum(z.values())) + ' '.join('%s:%d' % kv for kv in sorted(z.items(), key=lambda kv: -kv[1])[:14]))
    o = fuege(name, teile, pivot)
    o.data.name = 'netz_' + name
    return o


def gewehr(G, d, oben, s=1.1, roll=0.0):
    """Funkes Feuergewehr aus waffe.py (ohne den Ich-Sicht-Schlauch), Griff bei G, Lauf längs d. -> (objekte, matrix, mündung)"""
    W.farben()
    alt = W.verbinde
    weg = {'schlauch', 'schlauchknie', 'schlauchglut'}

    def gefiltert(name, teile, ursprung=(0, 0, 0)):
        bleib = [t for t in teile if t.name.split('.')[0] not in weg]
        for t in teile:
            if t not in bleib:
                bpy.data.objects.remove(t, do_unlink=True)
        return alt(name, bleib, ursprung)
    W.verbinde = gefiltert
    rund, W.SEG, W.RUND = (W.SEG, W.RUND), 1, 1.0
    try:
        b = W.blaster()
    finally:
        W.verbinde = alt
        W.SEG, W.RUND = rund
    x = Vector(d).normalized()
    z = Vector(oben); z = (z - x * z.dot(x)).normalized()
    z = Matrix.Rotation(roll, 3, x) @ z
    y = z.cross(x)
    M = Matrix((x, y, z)).transposed().to_4x4()
    M.translation = Vector(G)
    M = M @ Matrix.Scale(s, 4)
    b.matrix_world = M
    bpy.context.view_layer.update()
    alle = []

    def sammle(o):
        alle.append(o)
        for k in o.children:
            sammle(k)
    sammle(b)
    mu = [o for o in alle if o.type == 'EMPTY']
    mpos = mu[0].matrix_world.translation.copy() if mu else M @ Vector(W.MUENDUNG)
    netze = [o for o in alle if o.type == 'MESH']
    backe(netze)
    for o in mu:
        bpy.data.objects.remove(o, do_unlink=True)
    return netze, M, mpos


# ------------------------------------------------------------------------------------------------ Prüfen

def _innen(b, p, r=Vector((0.31, 0.83, 0.46)).normalized()):
    """Strahl-Parität: liegt p in der geschlossenen Hülle?"""
    n, q = 0, Vector(p)
    while True:
        hit = b.ray_cast(q, r)
        if hit[0] is None:
            return n % 2 == 1
        n += 1
        q = hit[0] + r * 1e-5


def schwung(glied_o, andere, winkel=0.6, nah=0.13):
    """Wie tief stecken Ecken des Glieds bei ±winkel (um x) in den anderen Teilen? Ecken näher als 'nah' am Gelenk zählen nicht."""
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    baeume = [(o.name, BVHTree.FromObject(o, deps, cage=False, epsilon=0.0)) for o in andere]
    mats = {o.name: o.matrix_world.copy() for o in andere}
    piv = glied_o.matrix_world.translation.copy()
    out = {}
    for w in (-winkel, winkel):
        R = Matrix.Translation(piv) @ Matrix.Rotation(w, 4, 'X') @ Matrix.Translation(-piv)
        tief, wo = 0.0, None
        for v in glied_o.data.vertices:
            p = R @ (glied_o.matrix_world @ v.co)
            if (p - piv).length < nah:
                continue
            for n, b in baeume:
                lp = mats[n].inverted() @ p
                if not _innen(b, lp):
                    continue
                d = (lp - b.find_nearest(lp)[0]).length
                if d > tief:
                    tief, wo = d, p
        out['%+.1f' % w] = (round(tief, 3), tuple(round(c, 2) for c in wo) if wo else None)
    return out


def bericht(wurzel):
    lo, hi = masse(wurzel)
    n = dreiecke_netz(wurzel)
    print('%-12s %6d Dreiecke  Höhe %.3f  Breite %.3f  Tiefe %.3f  z min %.4f' % (wurzel.name, n, hi.z - lo.z, hi.x - lo.x, hi.y - lo.y, lo.z))

    def geh(o, tiefe):
        w = o.matrix_world.translation
        print('   %s%-8s Spiel (%.3f, %.3f, %.3f)%s' % ('  ' * tiefe, o.name.split('.')[0], w.x, w.z, -w.y,
                                                      '  %d Dreiecke' % dreiecke_netz(o) if o.type == 'MESH' else ''))
        for k in o.children:
            geh(k, tiefe + 1)
    for k in wurzel.children:
        geh(k, 0)
    return n, hi.z - lo.z, lo.z


# ------------------------------------------------------------------------------------------------ Ausgabe

def exportiere(wurzeln, pfad=ZIEL, farben=False):
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=pfad, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_animations=False, export_materials='EXPORT', export_normals=True, export_texcoords=True, **({'export_vertex_color': 'ACTIVE', 'export_all_vertex_colors': False} if farben else {}))
    saeubere_glb(pfad)
    d = open(pfad, 'rb').read()
    j = json.loads(d[20:20 + struct.unpack('<I', d[12:16])[0]].decode('utf-8'))
    print('geschrieben', pfad, '%.0f kB' % (len(d) / 1024), ' Knoten:', ' '.join(n['name'] for n in j['nodes']))
    print('Materialien:', ' '.join(sorted(m['name'] for m in j.get('materials', []))))


# ------------------------------------------------------------------------------------------------ Glieder und Bausteine

def wurzel(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


def glieder(name, teile, gelenke, waffe_teile=None, muendung=None, hoehe=None):
    """teile: {glied: [objekte]}, gelenke: {glied: ort}. Baut den Baum held_<name>; 'hoehe' skaliert alles auf diese Höhe."""
    if hoehe:
        alle = [o for l in list(teile.values()) + [waffe_teile or []] for o in l if o is not None]
        backe(alle)
        k = hoehe / max(v.co.z for o in alle for v in o.data.vertices)
        for o in alle:
            o.data.transform(Matrix.Scale(k, 4))
        gelenke = {g: Vector(p) * k for g, p in gelenke.items()}
        muendung = Vector(muendung) * k if muendung is not None else None
        print('  Maßstab %.3f' % k)
    w = wurzel('held_' + name)
    w['massstab'] = k if hoehe else 1.0
    o = {g: teil(g, teile[g], gelenke[g]) for g in ('rumpf', 'kopf', 'arm_l', 'arm_r', 'bein_l', 'bein_r')}
    if waffe_teile:
        o['waffe'] = teil('waffe', waffe_teile, gelenke['waffe'])
    bpy.context.view_layer.update()
    for g in ('rumpf', 'bein_l', 'bein_r'):
        eltern(o[g], w)
    for g in ('kopf', 'arm_l', 'arm_r', 'waffe'):
        if g in o:
            eltern(o[g], o['rumpf'])
    if muendung is not None:
        e = leer('muendung', muendung)
        bpy.context.view_layer.update()
        eltern(e, o['waffe'])
    bpy.context.view_layer.update()
    return w, o


def neun(mitte, normal, oben, s, material):
    """Die Ziffer 9 als erhabenes Relief (Höhe ~ 2.2 s)."""
    n = Vector(normal).normalized(); u = Vector(oben); u = (u - n * u.dot(n)).normalized(); r = u.cross(n)
    c = Vector(mitte)
    T = [rohr('neun', c + u * 0.5 * s, c + u * 0.5 * s + n * 0.3 * s, 0.75 * s, 0.36 * s, material, 14)]
    a = c + u * 0.5 * s + r * 0.56 * s; b = c - u * 1.25 * s + r * 0.12 * s
    T.append(an(kasten('neun', ((a - b).length, 0.36 * s, 0.3 * s), (0, 0, 0), material), (a + b) / 2 + n * 0.15 * s, a - b, n))
    return T


def reflex(name, pts, radien, F, oben=(0, 0, 1), ecken=14):
    """Reflexstreifen um ein Glied: orange mit silberner Mittellinie."""
    a, b = Vector(pts[0]), Vector(pts[1])
    m = (a + b) / 2; d = (b - a) * 0.16
    return [strang(name, [a, b], [(r + 0.006) for r in radien], F['band'], oben, ecken, kappen='flach'),
            strang(name, [m - d, m + d], [(r + 0.009) for r in ((radien[0] + radien[1]) / 2,) * 2], F['silber'], oben, ecken, kappen='flach')]


def stiefel(x, F, gr=1.0, schaft=0.40, laschen=True):
    """Stiefel um x; F braucht 'stiefel', 'sohle', 'gurt'. gr skaliert, schaft = Höhe des Schafts (vor gr)."""
    T = []
    um = []
    for i in range(24):                       # Umriss: Ferse hinten (+y), Kappe vorn (−y)
        w = 2 * math.pi * i / 24
        hinten = math.sin(w) > 0
        cy, r = (0.035, 0.064) if hinten else (-0.135, 0.070)
        um.append((math.cos(w) * r, cy + math.sin(w) * r * (1.0 if hinten else 1.15)))
    pts = [V(a, b, 0.032) for a, b in um] + [V(a * 0.9, b * 0.92 + 0.004, 0.105 if b < -0.06 else 0.15) for a, b in um]
    pts += [V(0.088 * math.cos(2 * math.pi * i / 12), 0.02 + 0.084 * math.sin(2 * math.pi * i / 12), 0.17) for i in range(12)]
    T.append(weich(huelle('stiefel', pts, F['stiefel'], 0.012), 48))
    T.append(weich(huelle('sohle', [V(a * 1.06, b * 1.05 + 0.002, z) for a, b in um for z in (0.0, 0.036)], F['sohle'], 0.008), 40))
    T.append(strang('schaft', [V(0, 0.02, 0.12), V(0, 0.02, schaft)], [(0.088, 0.086), (0.094, 0.092)], F['stiefel'], (0, -1, 0), 16, kappen='flach'))
    T.append(strang('rand', [V(0, 0.02, schaft - 0.015), V(0, 0.02, schaft + 0.015)], [(0.099, 0.097)] * 2, F['sohle'], (0, -1, 0), 16, kappen='flach'))
    if laschen:                              # Zuglaschen
        for s in (-1, 1):
            T.append(kasten('lasche', (0.012, 0.026, 0.05), (s * 0.096, 0.02, schaft + 0.03), F['gurt'], 0.004))
    T.append(an(kasten('kappe', (0.10, 0.07, 0.012), (0, 0, 0), F['sohle'], 0.005, oben=(0.8, 0.7)), V(0, -0.19, 0.075), (1, 0, 0), (0, -0.85, 0.5)))
    backe(T)
    M = Matrix.Translation((x, 0, 0)) @ Matrix.Scale(gr, 4)
    for o in T:
        o.data.transform(M)
    return T
