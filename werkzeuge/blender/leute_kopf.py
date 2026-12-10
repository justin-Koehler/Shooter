"""Köpfe der Leute (leute.py): Gesicht aus helden_form mit offenen Augen, Ohrmuschel, Altersfalten, Haar als Schopf
mit Rillen und Spitzen plus geformte Strähnen, Bärte, Brille, Mützen. Achsen wie leute_teile (z oben, Blick −y, Rechte −x).
Winkel a um den Kopf: 0° = +x (links der Figur), 90° = hinten, 270° = vorn."""
import math
import bpy, bmesh
from mathutils import Vector
from helden_teile import V, RAD, form_bei, _se
from helden_form import glied, kugelform, gesicht, H_auf, schale
from waffe import weich, _obj

HAUPT = V(0, -0.004, 1.652)       # Augenhöhe (= leute_teile.HAUPT)
MITTE = HAUPT + V(0, 0.010, 0.020)   # Schädelmitte, Haare stehen strahlig davon ab


def _dez(o, anteil):
    m = o.modifiers.new('dez', 'DECIMATE'); m.ratio = anteil
    deps = bpy.context.evaluated_depsgraph_get()
    neu = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    o.modifiers.remove(m)
    alt = o.data; o.data = neu; bpy.data.meshes.remove(alt)


def _innen_weg(o, c):
    """Flächen, die zur Kopfmitte zeigen (in der Haut versteckt), löschen."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    weg = [f for f in bm.faces if f.normal.dot(f.calc_center_median() - c) < -0.2 * (f.calc_center_median() - c).length]
    bmesh.ops.delete(bm, geom=weg, context='FACES')
    bm.to_mesh(o.data); bm.free()


def kopfpunkt(st, a, z, d=0.0):
    """Punkt auf dem Kopf-Loft bei Winkel a (Grad) und Höhe z, d strahlig von der Schädelmitte nach außen."""
    _, cx, cy, rx, yv, yh, n = form_bei(st, z)
    u, v = _se(math.cos(RAD(a)), math.sin(RAD(a)), n)
    p = V(cx + rx * u, cy + (yv if v < 0 else yh) * v, z)
    return p + (p - V(MITTE.x, MITTE.y, z * 0.5 + MITTE.z * 0.5)).normalized() * d


def kopf(F, k=1.0, kiefer=1.0, laecheln=0.25, weich_=0.0, alter=0.0, tiefe=0.4, dez=0.42):
    """Kopf mit Hals: offene Augen (Weiß, Iris, Pupille, Glanz), Brauen, Nase, Mund, Ohren mit Krempe; alter 0..1 legt Falten an.
    -> (teile, stationen)"""
    T, st = gesicht(HAUPT, F, k, kiefer, laecheln, 'bart' in F, weich_, 1.0, tiefe + 0.6 * alter)
    c = HAUPT + V(0, 0.012, 0)
    for o in T:
        n = o.name.split('.')[0]
        if n in ('auge', 'iris', 'pupille', 'glanz', 'ohr'):
            _innen_weg(o, c)
        r = {'kopf': dez, 'braue': 0.6, 'mund': 0.6, 'nase': 0.7, 'ohr': 0.8, 'lid': 0.5}.get(n)
        if r:
            _dez(o, r)
    fv = lambda x, z, ab=0.0: H_auf(st, HAUPT.x + x * k, HAUPT.z + z * k, ab * k)[0]
    for s in (-1, 1):                              # Ohrkrempe: C-Bogen außen auf dem Ohr
        e = V(HAUPT.x + s * 0.083 * k, HAUPT.y + 0.011 * k, HAUPT.z - 0.016 * k)
        pts = [e + V(0, 0.016 * k * math.cos(RAD(w)), 0.025 * k * math.sin(RAD(w))) for w in (125, 80, 30, -20, -70, -105)]
        T.append(glied('ohr', pts, [0.0022 * k, 0.0032 * k, 0.0035 * k, 0.0034 * k, 0.0034 * k, 0.0030 * k], F['haut'], (s, 0, 0), 4, 2.0, True, 1))
    hf = F.get('falte', F['haut'])
    if alter:                                      # Stirnfalten, Nasolabialfalten, Tränensäcke, Krähenfüße
        L = []
        for z in (0.050, 0.064):
            L.append([fv(x, z + 0.004 * (1 - (x / 0.036) ** 2), 0.0004) for x in (-0.034, -0.012, 0.012, 0.034)])
        for s in (-1, 1):
            L.append([fv(s * x, z, 0.0006) for x, z in ((0.017, -0.030), (0.026, -0.044), (0.029, -0.060))])
            L.append([fv(s * x, z, 0.0003) for x, z in ((0.024, -0.013), (0.034, -0.016), (0.044, -0.011))])
            L.append([fv(s * x, z, 0.0003) for x, z in ((0.050, 0.004), (0.056, -0.002))])
        for i, l in enumerate(L):
            T.append(glied('falte', l, [0.0009 * k] + [0.0014 * k * min(1.0, alter + 0.3)] * (len(l) - 2) + [0.0009 * k], hf, (0, -1, 0), 4, 2.0, True, 1))
    T.append(glied('hals', [V(0, 0.018, 1.45), V(0, 0.012, 1.53), V(0, 0.008, HAUPT.z - 0.07)], [0.054, 0.052, 0.048], F['haut'], (0, -1, 0), 12, 2.0, 'flach', 1))
    return T, st


def schopf(name, st, m, ansatz, dicke=0.012, nu=32, nv=5, rillen=16, rtief=0.45, drall=0.0, spitzen=0, spitz_h=0.0,
           haengt=None, weit=0.0, oben=0.0, unten=0.0, scheitel=None):
    """Haarschale über dem Kopf-Loft: ansatz(a) -> z des Haaransatzes (a in Grad). Rillen geben Strähnen (rillen Stück,
    rtief Anteil der Dicke), drall dreht sie zum Scheitel hin, spitzen zackt den Rand. haengt: unterhalb dieser Höhe fällt
    das Haar senkrecht (Bob), weit lässt es dort ausstellen. scheitel: Winkel, an dem die Rillen auseinanderlaufen."""
    bm = bmesh.new()
    zt = st[-1][0]
    sp = []
    for i in range(nu):
        a = 360.0 * (i + 0.5) / nu
        z0 = ansatz(a)
        if spitzen:
            z0 -= spitz_h * abs(math.sin(RAD(a) * spitzen / 2)) ** 3
        phi = RAD(a - (scheitel or 0))
        col = []
        for j in range(nv + 2):
            t = 0.0 if j == 0 else (j - 1) / nv
            z = z0 + (zt - z0) * (1 - (1 - t) ** 1.4)
            zr = max(z, haengt) if haengt is not None and z < haengt else z
            r = 0.002 if j == 0 else dicke + unten * (1 - t) ** 2 + oben * t ** 2
            if j:
                g = 0.5 + 0.5 * math.cos(rillen * phi + drall * t)
                r *= 1 - rtief * g ** 2 * (1 - 0.7 * t)
            p = kopfpunkt(st, a, zr, r)
            if haengt is not None and z < haengt:
                p = V(p.x, p.y, z) + (p - V(MITTE.x, MITTE.y + 0.01, p.z)).normalized() * weit * (haengt - z) * 4
            col.append(bm.verts.new(p))
        sp.append(col)
    for i in range(nu):
        a, b = sp[i], sp[(i + 1) % nu]
        for j in range(nv + 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    top = bm.verts.new(kopfpunkt(st, 90, zt, 0) + V(0, 0, dicke + oben))
    for i in range(nu):
        bm.faces.new((sp[i][-1], sp[(i + 1) % nu][-1], top))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    return weich(o, 75)


def ansatz(vorn, seite, hinten, p=1.5, schlaefe=0.0):
    """Haaransatz (z) als Funktion des Winkels: vorn/seite/hinten in m über Augenhöhe; schlaefe: Geheimratsecken."""
    def f(a):
        s, c = math.sin(RAD(a)), math.cos(RAD(a))
        z = seite + ((vorn - seite) * (-s) ** p if s < 0 else (hinten - seite) * s ** p)
        if s < 0:
            z += schlaefe * math.exp(-((abs(c) - 0.55) / 0.18) ** 2)
        return HAUPT.z + z
    return f


def straehne(name, pts, b, h, m, oben=(0, 0, 1), ecken=5, spitz=True):
    """Geformte Strähne: flaches, sich verjüngendes Band (b breit, h dick) durch pts."""
    n = len(pts)
    rr = []
    for i in range(n):
        t = i / (n - 1)
        f = math.sin(math.pi * min(1.0, 0.25 + t * 0.85)) if spitz else 1.0
        f = max(f, 0.12)
        rr.append((b * f, h * max(f, 0.35)))
    return glied(name, pts, rr, m, oben, ecken, 2.0, True, 2)


def buschel(name, st, m, spec, b=0.020, h=0.008):
    """Strähnen auf dem Kopf: spec = [(a, z, d, ...)] Stützpunkte als Kopfkoordinaten (Winkel, Höhe über Augen, Abstand)."""
    T = []
    for s in spec:
        pts = [kopfpunkt(st, a, HAUPT.z + z, d) for a, z, d in s[0]]
        T.append(straehne(name, pts, s[1] if len(s) > 1 else b, s[2] if len(s) > 2 else h, m, (pts[1] - MITTE).normalized()))
    return T


def schnauzer(F, k=1.0, voll=1.0):
    """Buschiger Schnauzbart aus Strähnen (Walross), Farbe F['bart_h']."""
    T = []
    for s in (-1, 1):
        for i, (x0, dz) in enumerate(((0.004, 0.0), (0.012, -0.002), (0.020, -0.004))):
            p = [V(HAUPT.x + s * x * k, HAUPT.y - (0.100 - abs(x) * 0.55) * k, HAUPT.z + z * k)
                 for x, z in ((x0, -0.046 + dz), (x0 + 0.012, -0.053 + dz), (x0 + 0.022, -0.064 + dz), (x0 + 0.027, -0.074 + dz))]
            T.append(straehne('schnauzer', p, 0.0085 * k * voll, 0.0055 * k * voll, F['bart_h'], (0, -1, 0.3), 4))
    return T


def vollbart(st, F, dicke=0.010, kinn=0.012):
    """Vollbart als Schale über Kinn und Wangen bis zu den Koteletten, Mund frei."""
    bm = bmesh.new()
    cols = []
    ws = [200 + i * 140 / 14 for i in range(15)]          # von rechts (180°) über vorn (270°) nach links (360°)
    for a in ws:
        f = math.sin(RAD(a))                             # −1 vorn
        z_ob = HAUPT.z - 0.016 - 0.064 * max(0.0, -f) ** 2     # vorn erst unter der Unterlippe, Mund frei
        z_un = HAUPT.z - 0.128 - 0.010 * max(0.0, -f) ** 2
        col = []
        for j in range(7):
            t = j / 6
            z = z_ob + (z_un - z_ob) * t
            d = 0.002 if j == 0 else dicke + kinn * t ** 2 * max(0.0, -f) ** 2
            col.append(bm.verts.new(kopfpunkt(st, a, z, d)))
        cols.append(col)
    for a, b in zip(cols[:-1], cols[1:]):
        for j in range(6):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    o = _obj('bart', bm, F['bart_h'])
    return weich(o, 75)


def brille(k, m, glas=None):
    """Brille: zwei runde Rahmen, Steg, Bügel bis zu den Ohren."""
    T = []
    for s in (-1, 1):
        c = HAUPT + V(s * 0.033 * k, -0.098 * k, -0.002 * k)
        ring = [c + V(0.017 * k * math.cos(RAD(w)), -0.002 * k * math.sin(RAD(w)) ** 2, 0.013 * k * math.sin(RAD(w))) for w in range(0, 361, 30)]
        T.append(glied('brille', ring, [0.0018 * k] * len(ring), m, (0, -1, 0), 4, 2.0, False, 1))
        T.append(glied('buegel', [c + V(s * 0.017 * k, 0, 0.002 * k), HAUPT + V(s * 0.075 * k, -0.04 * k, 0.004 * k), HAUPT + V(s * 0.078 * k, 0.012 * k, -0.006 * k)],
                       [0.0016 * k] * 3, m, (0, 0, 1), 4, 2.0, True, 1))
    T.append(glied('steg', [HAUPT + V(-0.016 * k, -0.100 * k, 0.002 * k), HAUPT + V(0, -0.104 * k, 0.006 * k), HAUPT + V(0.016 * k, -0.100 * k, 0.002 * k)],
                   [0.0016 * k] * 3, m, (0, 0, 1), 4, 2.0, True, 1))
    return T


def muetze_schirm(name, m, z0, h=0.10, schirm=0.075, weit=1.0, schirm_m=None, knopf=True, flach=False):
    """Kappe: Krone als Schale über dem Kopf, vorn ein Schirm. flach: Schiebermütze (Krone nach vorn gezogen)."""
    c = V(0, 0.006, z0)
    T = [weich(schale(name, c, ((1, 0, 0), (0, 1, 0), (0, 0, 1)), (0.092 * weit, 0.112 * weit, h), (0, 360), (0, 88), 0.010, m, 22, 5, 0), 70)]
    if flach:
        for q in T[0].data.vertices:
            if q.co.y < c.y:
                q.co.y -= (q.co.z - z0) * 0.35; q.co.z -= (q.co.z - z0) * 0.25 * (c.y - q.co.y) / 0.12
    T.append(weich(schale(name + 'schirm', c + V(0, 0, -0.004), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), (0.092 * weit, 0.112 * weit + schirm, 0.03),
                          (-150, -30), (0, 75), 0.007, schirm_m or m, 10, 3, 0), 60))
    if knopf:
        T.append(kugelform(name + 'knopf', c + V(0, 0, h + 0.008), (0.012, 0.012, 0.006), m, u=8, v=4))
    return T
