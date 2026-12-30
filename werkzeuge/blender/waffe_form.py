"""Formen und Bemalung für Funkes Waffen (waffe.py, axt.py): runde Profile, Körper mit gerundeten Enden, echte Ausschnitte,
gebogene Platten, Aufkleber und gemalte Eckfarben (Licht von oben, violette Unterseiten, Umgebungsverdeckung, helle Kanten).

Eckfarben sind Faktoren auf die Materialfarbe (1 = volle Farbe). Damit Kanten heller sein können als die Fläche, steht die
Fläche selbst unter 1: GRUND nennt je Art den Grundwert. quelle/modelle.js multipliziert beides.
"""
import math
import bpy, bmesh
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
from waffe import _obj, weich, RAD

V = lambda x, y, z: Vector((x, y, z))


# ------------------------------------------------------------------------------------------------ Profile

def runde(pts, r=0.006, seg=3):
    """Vieleck mit gerundeten Ecken; ein Punkt darf seinen eigenen Halbmesser tragen (a, b, r)."""
    n = len(pts); aus = []
    for i, p in enumerate(pts):
        c = Vector(p[:2]); rr = p[2] if len(p) > 2 else r
        a = Vector(pts[i - 1][:2]) - c; b = Vector(pts[(i + 1) % n][:2]) - c
        if rr <= 0 or seg < 1:
            aus.append(tuple(c)); continue
        w = a.angle(b)
        t = min(rr / max(math.tan(w / 2), 0.05), a.length * 0.48, b.length * 0.48)
        p0, p1 = c + a.normalized() * t, c + b.normalized() * t
        for k in range(seg + 1):
            u = k / seg
            aus.append(tuple(p0 * (1 - u) ** 2 + c * 2 * u * (1 - u) + p1 * u * u))
    return aus


def versetze(prof, d):
    """Profil um d nach innen schieben."""
    n = len(prof); P = [Vector(p) for p in prof]
    fl = sum(P[i].x * P[(i + 1) % n].y - P[(i + 1) % n].x * P[i].y for i in range(n))
    s = 1 if fl > 0 else -1
    aus = []
    for i in range(n):
        a = P[i] - P[i - 1]; b = P[(i + 1) % n] - P[i]
        na = Vector((-a.y, a.x)).normalized() if a.length > 1e-9 else Vector((0, 0)); nb = Vector((-b.y, b.x)).normalized() if b.length > 1e-9 else na
        m = na + nb
        m = m.normalized() / max(0.5, m.normalized().dot(nb)) if m.length > 1e-6 else na
        aus.append(tuple(P[i] + m * s * d))
    return aus


def _marke(bm):
    return bm.faces.layers.int.get('kante') or bm.faces.layers.int.new('kante')


def koerper(name, prof, t0, t1, material, ebene='yz', r=0.004, rl=None, seg=3, form=None, zwischen=0, winkel=40):
    """Profil von t0 bis t1 ausziehen, beide Enden gerundet (r nach innen, rl längs).
    ebene 'yz': längs x; 'xz': längs y; 'xy': längs z.  form(t) -> (Skalierung a, b, Schub a, b) um den Schwerpunkt."""
    rl = r if rl is None else rl
    st = [(0.0, r)] if r <= 0 else [(rl * (1 - math.cos(k / seg * math.pi / 2)), r * (1 - math.sin(k / seg * math.pi / 2))) for k in range(seg + 1)]
    L = t1 - t0
    lagen = [(t0 + a, i, k > 0) for k, (a, i) in enumerate(st)] + [(t0 + rl + (L - 2 * rl) * k / (zwischen + 1), 0.0, False) for k in range(1, zwischen + 1)]
    lagen += [(t1 - a, i, True) for a, i in reversed(st)]
    if r <= 0:
        lagen = [(t0, 0, False)] + [l for l in lagen if t0 < l[0] < t1] + [(t1, 0, False)]
    n = len(prof); ca = sum(p[0] for p in prof) / n; cb = sum(p[1] for p in prof) / n
    bm = bmesh.new(); mk = _marke(bm)

    def ort(a, b, t):
        return (t, a, b) if ebene == 'yz' else (a, t, b) if ebene == 'xz' else (a, b, t)
    ringe = []
    for t, i, _ in lagen:
        q = versetze(prof, i) if i > 1e-7 else prof
        sa, sb, da, db = form(t) if form else (1, 1, 0, 0)
        ringe.append([bm.verts.new(ort(ca + (a - ca) * sa + da, cb + (b - cb) * sb + db, t)) for a, b in q])
    for j in range(len(ringe) - 1):
        k_ = r > 0 and (j < seg or j >= len(ringe) - 1 - seg)
        for i in range(n):
            k = (i + 1) % n
            f = bm.faces.new((ringe[j][i], ringe[j][k], ringe[j + 1][k], ringe[j + 1][i])); f[mk] = int(k_)
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    return weich(_obj(name, bm, material), winkel)


def drehkoerper(name, p1, p2, prof, material, ecken=20, winkel=40, kante=True):
    """Drehkörper von p1 nach p2. prof: (Anteil längs 0..1, Halbmesser); Halbmesser 0 schließt."""
    p1, p2 = Vector(p1), Vector(p2); ax = (p2 - p1); q = ax.to_track_quat('Z', 'Y')
    bm = bmesh.new(); mk = _marke(bm)
    ringe = [[bm.verts.new(p1 + ax * t + q @ V(r * math.cos(2 * math.pi * (i + .5) / ecken), r * math.sin(2 * math.pi * (i + .5) / ecken), 0)) for i in range(ecken)] for t, r in prof]
    l = ax.length
    for j in range(len(ringe) - 1):
        dt, dr = abs(prof[j + 1][0] - prof[j][0]) * l, abs(prof[j + 1][1] - prof[j][1])
        fase = kante and dt > 1e-6 and dr > 1e-6 and math.hypot(dt, dr) < 0.006
        for i in range(ecken):
            k = (i + 1) % ecken
            bm.faces.new((ringe[j][i], ringe[j][k], ringe[j + 1][k], ringe[j + 1][i]))[mk] = int(fase)
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    return weich(_obj(name, bm, material), winkel)


def schneide(o, werkzeuge, material=None):
    """Echte Ausschnitte: zieht die Körper 'werkzeuge' ab; die Schnittflächen bekommen deren Material."""
    bpy.context.view_layer.update()
    for w in werkzeuge:
        m = o.modifiers.new('schnitt', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = w
        try: m.material_mode = 'TRANSFER'
        except Exception: pass
    neu = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = neu
    for w in werkzeuge:
        bpy.data.objects.remove(w, do_unlink=True)
    return o


def langloch(l, h, seg=4):
    """Profil eines Langlochs l × h um den Ursprung."""
    r = h / 2; a = l / 2 - r
    return [(a + r * math.cos(w), r * math.sin(w)) for w in [(-0.5 + k / seg) * math.pi for k in range(seg + 1)]] + [(-a + r * math.cos(w), r * math.sin(w)) for w in [(0.5 + k / seg) * math.pi for k in range(seg + 1)]]


def dreh2(prof, grad, ort=(0, 0)):
    c, s = math.cos(RAD(grad)), math.sin(RAD(grad))
    return [(a * c - b * s + ort[0], a * s + b * c + ort[1]) for a, b in prof]


def platte(name, f, us, vs, dicke, material, fase=0.0015, winkel=45):
    """Gebogene Platte: f(u, v) -> (Punkt, Normale). Dicke nach außen, Rand gefast."""
    bm = bmesh.new(); mk = _marke(bm)
    I, A = [], []
    for v in vs:
        ri, ra = [], []
        for u in us:
            p, n = f(u, v)
            ri.append(bm.verts.new(p)); ra.append(bm.verts.new(Vector(p) + Vector(n) * dicke))
        I.append(ri); A.append(ra)
    nu, nv = len(us) - 1, len(vs) - 1
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i])); bm.faces.new((I[j][i], I[j + 1][i], I[j + 1][i + 1], I[j][i + 1]))
    rand = [(0, j) for j in range(nv)] + [(i, nv) for i in range(nu)] + [(nu, j) for j in range(nv, 0, -1)] + [(i, 0) for i in range(nu, 0, -1)]
    for (i, j), (k, l) in zip(rand, rand[1:] + rand[:1]):
        bm.faces.new((I[j][i], I[l][k], A[l][k], A[j][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if fase:
        k = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > RAD(50) and any(w in e.verts for r in A for w in r)]
        for g in bmesh.ops.bevel(bm, geom=k, offset=fase, segments=1, affect='EDGES', clamp_overlap=True)['faces']: g[mk] = 1
    return weich(_obj(name, bm, material), winkel)


# ------------------------------------------------------------------------------------------------ Aufkleber (Bildtafel in schuss.js)

TAFEL = 512
def aufkleber(name, feld, mitte, quer, hoch, breite, material, ab=0.0005):
    """Rechteck mit Ausschnitt 'feld' (x, y, b, h in Bildpunkten von oben links) der Tafel."""
    x, y, b, h = feld; hoehe = breite * h / b
    q = Vector(quer).normalized(); o = Vector(hoch); o = (o - q * o.dot(q)).normalized(); n = q.cross(o)
    m = Vector(mitte) + n * ab
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    ecken = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    f = bm.faces.new([bm.verts.new(m + q * breite / 2 * a + o * hoehe / 2 * c) for a, c in ecken])
    for l, (a, c) in zip(f.loops, ecken):
        l[uv].uv = ((x + (a + 1) / 2 * b) / TAFEL, 1 - (y + (1 - c) / 2 * h) / TAFEL)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(material)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); ob['winkel'] = 20
    return ob


# ------------------------------------------------------------------------------------------------ Bemalung

# je Art: Grundwert der Fläche, Wert der Kanten, Stärke der Flecken, Anteil abgeplatzter Kanten
GRUND = {'schale': (0.63, 0.93, 0.12, 0.16), 'panzer': (0.26, 0.85, 0.05, 0.0), 'metall': (0.42, 1.0, 0.10, 0.0), 'lack': (0.80, 1.0, 0.12, 0.14), 'gummi': (0.50, 0.95, 0.04, 0.0),
         'leder': (0.62, 1.0, 0.22, 0.0), 'matt': (0.70, 0.95, 0.12, 0.0), 'gold': (0.7, 1.0, 0.1, 0.0)}
_R = None


def _strahlen():
    global _R
    if _R is None:                       # 18 Richtungen, zur Normale hin dichter
        _R = []
        for i in range(18):
            z = math.sqrt((i + 0.5) / 18); w = i * 2.39996
            _R.append((math.cos(w) * math.sqrt(1 - z * z), math.sin(w) * math.sqrt(1 - z * z), z))
    return _R


def _netze(o):
    aus = [o] if o.type == 'MESH' else []
    for k in o.children: aus += _netze(k)
    return aus


def baum(wurzeln):
    ecken, fl = [], []
    for w in wurzeln:
        for o in _netze(w):
            m = o.matrix_world; b = len(ecken)
            ecken += [m @ v.co for v in o.data.vertices]
            fl += [[b + i for i in p.vertices] for p in o.data.polygons if not o.data.materials or not o.data.materials[p.material_index].name.startswith('aufkleber')]
    return BVHTree.FromPolygons(ecken, fl)


def male(wurzel, verdeckt, weite=0.035, extra=None):
    """Eckfarben für wurzel samt Kindern. verdeckt: Wurzeln, die Schatten werfen. extra(p, n, art, c) -> c für Sonderwünsche."""
    bpy.context.view_layer.update()
    B = baum(verdeckt); R = _strahlen()
    for o in _netze(wurzel):
        me = o.data
        for a in list(me.color_attributes): me.color_attributes.remove(a)
        farbe = me.color_attributes.new('Farbe', 'FLOAT_COLOR', 'CORNER')
        me.color_attributes.active_color = farbe
        ka = me.attributes.get('kante'); M = o.matrix_world; merk = {}
        nor = me.corner_normals
        for p in me.polygons:
            name = me.materials[p.material_index].name; art = name.split('_')[0]
            fest = art.startswith(('licht', 'leucht', 'aufkleber'))
            g, hell, fleck, ab = GRUND.get(art, (0.8, 1.0, 0.08, 0.0))
            kante = ka is not None and ka.data[p.index].value
            for li in p.loop_indices:
                if fest: farbe.data[li].color = (1, 1, 1, 1); continue
                q = M @ me.vertices[me.loops[li].vertex_index].co; n = nor[li].vector
                s = (round(q.x, 5), round(q.y, 5), round(q.z, 5), round(n.x, 1), round(n.y, 1), round(n.z, 1))
                if s not in merk:
                    t = n.orthogonal().normalized(); b = n.cross(t); z = 0.0
                    for x, y, h in R:
                        d = t * x + b * y + n * h; tr = B.ray_cast(q + n * 0.0009, d, weite)
                        if tr[0] is not None: z += (1 - 0.6 * tr[3] / weite) * (0.35 if tr[1].dot(d) > 0 else 1.0)
                    merk[s] = z / len(R)
                ao = merk[s]
                w = noise.noise(q * 38) * 0.6 + noise.noise(q * 110) * 0.4
                f = g * (1 + fleck * w * 1.6)
                if kante: f = hell * (0.92 + 0.08 * w) if n.z > -0.4 else g + (hell - g) * 0.35
                c = Vector((f, f, f))
                if kante and ab and noise.noise(q * 60 + V(7, 3, 1)) > 0.52 - ab: c = Vector((0.20, 0.19, 0.22))    # Lack ab, dunkles Metall
                o_ = max(0.0, n.z); u = max(0.0, -n.z)
                c *= 1 + 0.08 * o_
                c = Vector((c.x * (1 - 0.42 * u), c.y * (1 - 0.48 * u), c.z * (1 - 0.30 * u)))       # Unterseiten violett
                k = min(1.0, ao * 1.25)
                c = Vector((c.x * (1 - 0.66 * k), c.y * (1 - 0.72 * k), c.z * (1 - 0.56 * k)))
                if extra: c = extra(q, n, name, c)
                farbe.data[li].color = (min(1, max(0, c.x)), min(1, max(0, c.y)), min(1, max(0, c.z)), 1)


def ausmisten(o, verdeckt, weite=0.6):
    """Löscht Flächen, die von außen nie zu sehen sind (Strahlen aus vier Punkten der Fläche kommen nirgends heraus)."""
    bpy.context.view_layer.update()
    B = baum(verdeckt); R = [(math.cos(i * 2.39996) * math.sqrt(1 - z * z), math.sin(i * 2.39996) * math.sqrt(1 - z * z), z) for i in range(48) for z in [(i + 0.5) / 48]]
    M = o.matrix_world; bm = bmesh.new(); bm.from_mesh(o.data); weg = []

    def frei(p, n):
        t = n.orthogonal().normalized(); b = n.cross(t)
        for x, y, z in R:
            d = t * x + b * y + n * z
            if B.ray_cast(p + n * 0.0004, d, weite)[0] is None: return True
        return False
    for f in bm.faces:
        n = f.normal; c = M @ f.calc_center_median()
        if n.length < 0.5 or not (frei(c, n) or any(frei(c.lerp(M @ v.co, 0.85), n) for v in f.verts)): weg.append(f)
    bmesh.ops.delete(bm, geom=weg, context='FACES'); bm.to_mesh(o.data); bm.free()
    return len(weg)


EXPORT = dict(export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_animations=False, export_materials='EXPORT',
              export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
