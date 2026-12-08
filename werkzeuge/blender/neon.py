"""Neonröhren-Schilder: gebogene Leuchtröhren auf Träger mit Haltern und Trafo -> modelle/neon.glb

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/neon.py

Achsen (anders als bei den Boden-Modellen, siehe doku/modelle.md): Das Schild hängt an der Wand x = 0, außen ist +x,
Breite längs y (von außen gesehen ist rechts = +y), Höhe längs z. Ursprung = Mitte der Rückseite (y = 0, z = 0 Schildmitte).
Wandschilder liegen ganz in x = 0 … 0.25. Ausleger (`_quer`) ragen quer aus der Wand (Fläche in der x-z-Ebene, x = 0 … 1.6)
und tragen auf beiden Seiten Röhren, jeweils von ihrer Seite lesbar.

Gezeichnet wird jede Schildseite flach in (u, v): u nach rechts, v nach oben, so wie man sie von vorn sieht; w zeigt zum
Betrachter. Eine Matrix legt die Seite an ihren Platz. So kann Schrift nicht versehentlich spiegelverkehrt landen.

Röhren sind Kurven mit rundem Querschnitt (bevel_depth, 6 oder 8 Ecken), in Netze umgewandelt, Material `lichtneon_<rrggbb>`.
Offene Röhren biegen an beiden Enden nach hinten in eine Elektrodenkappe, geschlossene Züge (Buchstabenumrisse) sitzen
auf kleinen Stützen. Schrift: eingebaute Blender-Schrift -> Kurve -> Umriss als Röhre. Alle Bildzeichen sind eigene
Linienzüge. Nur allgemeine Wörter, keine Marken.
"""
import os, sys, math

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import leeren, mat, fuege, eltern, dreiecke, exportiere

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'neon.glb'))
RAD = math.radians

PINK, CYAN, GELB, GRUEN, ORANGE, VIOLETT, ROT, WARM, WEISS = ('ff2a6d', '05d9e8', 'f9f002', '39ff14', 'ff6a00', 'b967ff', 'ff3131',
                                                              'ffe9c4', 'ffffff')
PROFIL = ('metall', '1a1b1d')    # Rahmenprofile, Halter, Stützen
DUNKEL = ('matt', '141416')      # Rückplatte, Trafo, Elektrodenkappen

W_HINTEN = 0.030    # Rückseite des Trägers (davor sitzen die Wandhalter)
W_VORN = 0.055      # Vorderseite des Trägers
ABSTAND = 0.040     # Röhrenmitte vor dem Träger
D_SCHRIFT = 0.022   # Röhrendurchmesser der Buchstaben
D_ZEICHEN = 0.026   # Röhrendurchmesser der Bildzeichen und Rahmen

WAND = Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))    # (u, v, w) -> (x = w, y = u, z = v)


def quer_matrix(x_mitte, seite):
    """Seite eines Auslegers: seite = +1 schaut nach +y (dort ist rechts = -x), seite = -1 nach -y (rechts = +x)."""
    if seite > 0:
        return Matrix(((-1, 0, 0, x_mitte), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    return Matrix(((1, 0, 0, x_mitte), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))


# ------------------------------------------------------------------------------------------------ Linienzüge (2D)

def bogen(m, r, a0, a1, n, ry=None):
    """Kreis- oder Ellipsenbogen um m von Winkel a0 bis a1 (Grad), n Abschnitte."""
    ry = r if ry is None else ry
    return [(m[0] + r * math.cos(RAD(a0 + (a1 - a0) * i / n)), m[1] + ry * math.sin(RAD(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def bez(p0, p1, p2, p3, n):
    out = []
    for i in range(n + 1):
        t = i / n; s = 1 - t
        out.append(tuple(s * s * s * p0[k] + 3 * s * s * t * p1[k] + 3 * s * t * t * p2[k] + t * t * t * p3[k] for k in (0, 1)))
    return out


def weich(pkt, n=4):
    """Weiche Linie durch alle Punkte (Catmull-Rom), n Abschnitte je Stück."""
    q = [pkt[0]] + list(pkt) + [pkt[-1]]
    out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1], q[i], q[i + 1], q[i + 2]
        for j in range(n):
            t = j / n
            out.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
                                    + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    out.append(tuple(pkt[-1]))
    return out


def dreh(pkt, grad, um=(0, 0)):
    c, s = math.cos(RAD(grad)), math.sin(RAD(grad))
    return [(um[0] + (p[0] - um[0]) * c - (p[1] - um[1]) * s, um[1] + (p[0] - um[0]) * s + (p[1] - um[1]) * c) for p in pkt]


def schieb(pkt, du, dv):
    return [(p[0] + du, p[1] + dv) for p in pkt]


def laenge(pkt, zu=False):
    q = list(pkt) + ([pkt[0]] if zu else [])
    return sum(math.dist(q[i], q[i + 1]) for i in range(len(q) - 1))


def stueck(pkt, t0, t1):
    """Teilstück eines offenen Linienzugs zwischen den Längenanteilen t0 und t1 (0 … 1)."""
    ges = laenge(pkt); a, b = t0 * ges, t1 * ges
    out = []; s = 0.0
    for i in range(len(pkt) - 1):
        p, q = pkt[i], pkt[i + 1]; l = math.dist(p, q)
        if l < 1e-9:
            continue
        if s <= a < s + l:
            f = (a - s) / l; out.append((p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f))
        if s < b <= s + l:
            f = (b - s) / l; out.append((p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f))
        elif a < s + l < b:
            out.append(q)
        s += l
    if out and b >= ges - 1e-9 and math.dist(out[-1], pkt[-1]) > 1e-9:
        out.append(tuple(pkt[-1]))
    return out


def versatz(pkt, d):
    """Offener Linienzug, um d nach links (in Laufrichtung) versetzt."""
    out = []
    for i, p in enumerate(pkt):
        a = pkt[max(i - 1, 0)]; b = pkt[min(i + 1, len(pkt) - 1)]
        t = Vector((b[0] - a[0], b[1] - a[1])).normalized()
        out.append((p[0] - t.y * d, p[1] + t.x * d))
    return out


def rundeck(b, h, r, n=4, luecke=0.05, m=(0, 0)):
    """Rechteck mit runden Ecken als offener Zug: beginnt und endet unten in der Mitte (Lücke für die Elektroden)."""
    x, y = b / 2, h / 2
    p = [(luecke / 2, -y)]
    p += bogen((x - r, -y + r), r, -90, 0, n) + bogen((x - r, y - r), r, 0, 90, n) + bogen((-x + r, y - r), r, 90, 180, n)
    p += bogen((-x + r, -y + r), r, 180, 270, n) + [(-luecke / 2, -y)]
    return schieb(p, m[0], m[1])


def kerbeck(b, h, r, n=3, luecke=0.05, m=(0, 0)):
    """Rechteck mit nach innen gewölbten Ecken (Kartenrahmen), offen unten in der Mitte."""
    x, y = b / 2, h / 2
    p = [(luecke / 2, -y)]
    p += bogen((x, -y), r, 180, 90, n) + bogen((x, y), r, 270, 180, n) + bogen((-x, y), r, 360, 270, n) + bogen((-x, -y), r, 90, 0, n)
    p += [(-luecke / 2, -y)]
    return schieb(p, m[0], m[1])


def _flaeche(pkt):
    return 0.5 * sum(pkt[i][0] * pkt[(i + 1) % len(pkt)][1] - pkt[(i + 1) % len(pkt)][0] * pkt[i][1] for i in range(len(pkt)))


def _ecken_runden(P, zu, d, grenze=32.0, teil=50.0):
    """Biegt scharfe Ecken eines 3D-Linienzugs zu kurzen Bögen (Glasrohr lässt sich nicht knicken)."""
    n = len(P); out = []
    for i, p in enumerate(P):
        if not zu and (i == 0 or i == n - 1):
            out.append(p); continue
        va = p - P[i - 1]; vb = P[(i + 1) % n] - p
        la, lb = va.length, vb.length
        if la < 1e-7 or lb < 1e-7:
            continue
        th = va.angle(vb)
        if math.degrees(th) < grenze:
            out.append(p); continue
        e = min(d, 0.45 * la, 0.45 * lb)
        A = p - va / la * e; B = p + vb / lb * e
        k = max(1, math.ceil(math.degrees(th) / teil))
        if k == 1 or th > RAD(170):
            out += [A, B]; continue
        halb = (math.pi - th) / 2
        mitte = ((-va / la) + (vb / lb)).normalized()
        C = p + mitte * (e / math.cos(halb))
        cA, cB = A - C, B - C
        for j in range(k + 1):
            t = j / k
            out.append(C + (cA * math.sin((1 - t) * th) + cB * math.sin(t * th)) / math.sin(th))
    return out


# ------------------------------------------------------------------------------------------------ Schrift

_schrift_cache = {}


def _umrisse(text, abstand, schritt):
    """Umrisse der eingebauten Schrift als geschlossene Linienzüge (Schriftgröße 1, Grundlinie v = 0)."""
    key = (text, abstand, schritt)
    if key in _schrift_cache:
        return _schrift_cache[key]
    c = bpy.data.curves.new('schrift', 'FONT'); c.body = text; c.space_character = abstand
    o = bpy.data.objects.new('schrift', c); bpy.context.scene.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get()
    k = o.to_curve(dg)
    zuege = []
    for sp in k.splines:
        bp = sp.bezier_points; n = len(bp); z = []
        for i in range(n):
            a, b = bp[i], bp[(i + 1) % n]
            p0, p1, p2, p3 = a.co.xy, a.handle_right.xy, b.handle_left.xy, b.co.xy
            z.append((p0.x, p0.y))
            t0, t1, sehne = p1 - p0, p3 - p2, p3 - p0
            gerade = sehne.length < 1e-6 or (abs(t0.cross(sehne)) + abs(t1.cross(sehne))) / sehne.length < 1e-4
            if gerade:
                continue
            w = abs(t0.angle_signed(t1)) if t0.length > 1e-7 and t1.length > 1e-7 else math.pi / 2
            m = max(2, math.ceil(math.degrees(w) / schritt))
            z += bez(p0, p1, p2, p3, m)[1:-1]
        sauber = []
        for p in z:
            if not sauber or math.dist(sauber[-1], p) > 1e-5:
                sauber.append(p)
        if len(sauber) > 2 and math.dist(sauber[0], sauber[-1]) < 1e-5:
            sauber.pop()
        if len(sauber) > 2:
            zuege.append(sauber)
    o.to_curve_clear()
    bpy.data.objects.remove(o); bpy.data.curves.remove(c)
    _schrift_cache[key] = zuege
    return zuege


KAPPE_SCHRIFT = 0.682   # Höhe der Großbuchstaben bei Schriftgröße 1


def _fetter(z, d):
    """Versetzt einen geschlossenen Zug um d nach rechts der Laufrichtung (außen bei Umrissen, innen bei Löchern)."""
    n = len(z); out = []
    for i in range(n):
        p = Vector(z[i]); a = (p - Vector(z[i - 1])).normalized(); b = (Vector(z[(i + 1) % n]) - p).normalized()
        na, nb = Vector((a.y, -a.x)), Vector((b.y, -b.x))
        m = na + nb
        if m.length < 1e-6:
            out.append(tuple(p)); continue
        m.normalize()
        out.append(tuple(p + m * (d / max(0.5, m.dot(na)))))
    return out


def wort(text, hoehe, fett=0.0, abstand=1.1, schritt=26.0):
    """Schriftzug als Liste geschlossener Linienzüge, waagrecht und in der Höhe der Großbuchstaben mittig um (0, 0)."""
    f = hoehe / KAPPE_SCHRIFT
    zuege = [[(p[0] * f, p[1] * f) for p in z] for z in _umrisse(text, abstand, schritt)]
    if fett:
        gross = max(zuege, key=lambda z: abs(_flaeche(z)))
        vz = 1.0 if abs(_flaeche(_fetter(gross, fett))) > abs(_flaeche(gross)) else -1.0
        zuege = [_fetter(z, fett * vz) for z in zuege]
    u0 = min(p[0] for z in zuege for p in z); u1 = max(p[0] for z in zuege for p in z)
    zuege = [schieb(z, -(u0 + u1) / 2, -hoehe / 2) for z in zuege]
    return zuege, u1 - u0


# ------------------------------------------------------------------------------------------------ Schild

class Schild:
    """Sammelt die Teile eines Schildes und fügt sie am Ende zu einem Objekt (plus Kind-Objekten) zusammen."""

    def __init__(self, name):
        self.name = name
        self.teile = []         # fertige Netz-Objekte der Wurzel
        self.zuege = {}         # (kind, materialname, radius, ecken) -> [(punkte in Weltlage, geschlossen)]
        self.mahnungen = []

    def netz(self, bm, material, M, weichsch=False):
        bm.transform(M)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new('teil'); bm.to_mesh(me); bm.free()
        if weichsch:
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.materials.append(mat(*material))
        o = bpy.data.objects.new('teil', me); bpy.context.scene.collection.objects.link(o)
        self.teile.append(o)
        return o

    def zug(self, punkte, zu, material, r, ecken, kind=None):
        self.zuege.setdefault((kind, material, r, ecken), []).append((punkte, zu))

    def _zuege_zu_netzen(self):
        nach_kind = {}
        for (kind, material, r, ecken), liste in self.zuege.items():
            cu = bpy.data.curves.new('roehre', 'CURVE')
            cu.dimensions = '3D'; cu.twist_mode = 'MINIMUM'; cu.fill_mode = 'FULL'
            cu.bevel_depth = r; cu.bevel_resolution = max(0, (ecken - 4) // 2)
            cu.use_fill_caps = False      # offene Enden stecken in den Elektrodenkappen
            for punkte, zu in liste:
                sp = cu.splines.new('POLY'); sp.points.add(len(punkte) - 1)
                for p, q in zip(sp.points, punkte):
                    p.co = (q.x, q.y, q.z, 1.0)
                sp.use_cyclic_u = zu; sp.use_smooth = True
            o = bpy.data.objects.new('roehre', cu); bpy.context.scene.collection.objects.link(o)
            dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
            while me.uv_layers:
                me.uv_layers.remove(me.uv_layers[0])
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
            me.materials.clear(); me.materials.append(mat(*material))
            n = bpy.data.objects.new('roehre', me); bpy.context.scene.collection.objects.link(n)
            nach_kind.setdefault(kind, []).append(n)
        return nach_kind

    def fertig(self):
        nach_kind = self._zuege_zu_netzen()
        for o in self.teile:
            while o.data.uv_layers:
                o.data.uv_layers.remove(o.data.uv_layers[0])
        bpy.context.view_layer.update()
        wurzel = fuege(self.name, self.teile + nach_kind.pop(None, []))
        for kind in sorted(nach_kind):
            k = fuege(kind, nach_kind[kind])
            eltern(k, wurzel)
        for m in self.mahnungen:
            print('  ACHTUNG %s: %s' % (self.name, m))
        return wurzel


class Seite:
    """Eine Ansichtsseite des Schildes. Alle Angaben in (u, v) wie von vorn gesehen, w zum Betrachter."""

    def __init__(self, schild, M=WAND, w_hinten=W_HINTEN, w_vorn=W_VORN):
        self.s = schild; self.M = M
        self.wh, self.wt = w_hinten, w_vorn
        self.wr = w_vorn + ABSTAND
        self.felder = []        # Rechtecke (u0, v0, u1, v1) oder Funktionen (u, v) -> bool: dort ist Träger
        self.schienen = []      # Profile (u0, v0, u1, v1), an deren Kreuzungen Stützen sitzen
        self.voll = False       # True: Rückplatte, Stützen können überall stehen

    # ---- Grundkörper

    def kasten(self, u0, v0, u1, v1, w0, w1, material=PROFIL):
        bm = bmesh.new()
        v = [bm.verts.new((u, vv, w)) for w in (w0, w1) for u, vv in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
        for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            bm.faces.new([v[i] for i in f])
        return self.s.netz(bm, material, self.M)

    def prisma(self, vieleck, w0, w1, material=DUNKEL, boden=True):
        bm = bmesh.new(); n = len(vieleck)
        a = [bm.verts.new((p[0], p[1], w0)) for p in vieleck]; b = [bm.verts.new((p[0], p[1], w1)) for p in vieleck]
        if boden:
            bm.faces.new(a)
        bm.faces.new(b)
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        return self.s.netz(bm, material, self.M)

    def zyl(self, m, r, w0, w1, material=PROFIL, n=6, boden=False, weichsch=False):
        """Zylinder längs w (Deckel vorn, Boden nur auf Wunsch)."""
        o = self.prisma(bogen(m, r, 0, 360, n)[:-1], w0, w1, material, boden)
        if weichsch:
            o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
        return o

    def lasche(self, u0, v0, u1, v1):
        """Flaches Blech am Rahmen, auf dem Elektroden oder Stützen sitzen können."""
        self.kasten(u0, v0, u1, v1, self.wh + 0.008, self.wt, PROFIL)
        self.felder.append((u0, v0, u1, v1))

    def ring(self, m, r, breite, w0, w1, material=PROFIL, n=28):
        bm = bmesh.new(); ri, ra = r - breite / 2, r + breite / 2
        e = [[bm.verts.new((m[0] + rr * math.cos(2 * math.pi * i / n), m[1] + rr * math.sin(2 * math.pi * i / n), w))
              for i in range(n)] for rr, w in ((ri, w0), (ra, w0), (ra, w1), (ri, w1))]
        for i in range(n):
            j = (i + 1) % n
            for k in range(4):
                l = (k + 1) % 4
                bm.faces.new((e[k][i], e[k][j], e[l][j], e[l][i]))
        return self.s.netz(bm, material, self.M)

    # ---- Träger

    def platte(self, b, h, m=(0, 0), r=0.035, rand=0.014):
        """Dunkle Rückplatte mit runden Ecken und flachem Rand."""
        x, y = b / 2, h / 2
        umr = bogen((x - r, -y + r), r, -90, 0, 3) + bogen((x - r, y - r), r, 0, 90, 3) + bogen((-x + r, y - r), r, 90, 180, 3) \
            + bogen((-x + r, -y + r), r, 180, 270, 3)
        self.prisma(schieb(umr, *m), self.wh, self.wt, DUNKEL)
        if rand:
            t = self.wt + 0.012
            k = 0.003
            for q in ((-x + r, -y - k, x - r, -y + rand), (-x + r, y - rand, x - r, y + k), (-x - k, -y + r, -x + rand, y - r),
                      (x - rand, -y + r, x + k, y - r)):
                self.kasten(q[0] + m[0], q[1] + m[1], q[2] + m[0], q[3] + m[1], self.wh, t, PROFIL)
        self.felder.append((m[0] - x, m[1] - y, m[0] + x, m[1] + y)); self.voll = True

    def schiene(self, u0, v0, u1, v1, p=0.03):
        """Profil von (u0, v0) nach (u1, v1), waagrecht oder senkrecht."""
        q = (min(u0, u1) - p / 2, min(v0, v1) - p / 2, max(u0, u1) + p / 2, max(v0, v1) + p / 2)
        self.kasten(q[0], q[1], q[2], q[3], self.wh, self.wt, PROFIL)
        self.schienen.append(q); self.felder.append(q)

    def rahmen(self, b, h, quer=(), hoch=(), p=0.03):
        """Offener Rahmen aus Profilen: außen ein Rechteck, dazu Querriegel (v-Werte) und Pfosten (u-Werte)."""
        x, y = b / 2 - p / 2, h / 2 - p / 2
        for v in (-y, y) + tuple(quer):
            self.schiene(-x, v, x, v, p)
        for u in (-x, x) + tuple(hoch):
            self.schiene(u, -y, u, y, p)

    def wandhalter(self, punkte, nach=(0, 1)):
        """Laschen an der Wand, die über den Trägerrand hinausschauen (mit Schraubenkopf), dahinter ein Abstandsklotz."""
        for (u, v) in punkte:
            du, dv = (nach[0] * (1 if u >= 0 else -1), nach[1] * (1 if v >= 0 else -1))
            self.kasten(u - 0.04 + du * 0.02, v - 0.04 + dv * 0.02, u + 0.04 + du * 0.02, v + 0.04 + dv * 0.02, 0.0, 0.006, PROFIL)
            self.kasten(u - 0.022 - du * 0.02, v - 0.022 - dv * 0.02, u + 0.022 - du * 0.02, v + 0.022 - dv * 0.02, 0.006, self.wh + 0.002, PROFIL)
            self.zyl((u + du * 0.04, v + dv * 0.04), 0.011, 0.006, 0.014, PROFIL, 6, weichsch=True)

    def fuesse(self, punkte):
        """Runde Wandfüße hinter einem Profilrahmen."""
        for (u, v) in punkte:
            self.zyl((u, v), 0.05, 0.0, 0.007, PROFIL, 8, weichsch=True)
            self.zyl((u, v), 0.018, 0.007, self.wh + 0.002, PROFIL, 6, weichsch=True)

    def trafo(self, u, v, b=0.24, h=0.085, t=0.085, kabel=None):
        """Trafo-Kästchen an der Wand, mit Deckel, Verschraubung und Kabel zum Träger (kabel = Zielpunkt (u, v))."""
        self.kasten(u - b / 2, v - h / 2, u + b / 2, v + h / 2, 0.0, t, DUNKEL)
        self.kasten(u - b / 2 - 0.006, v - h / 2 - 0.006, u + b / 2 + 0.006, v + h / 2 + 0.006, t, t + 0.007, PROFIL)
        for su in (-1, 1):
            self.zyl((u + su * (b / 2 - 0.02), v), 0.007, t + 0.007, t + 0.012, DUNKEL, 6, weichsch=True)
        if kabel:
            ku, kv = kabel
            a = Vector((u + (b / 2 - 0.05) * (1 if ku >= u else -1), v, t * 0.5))
            if abs(kv - v) >= abs(ku - u):       # Kabel geht nach oben oder unten weg
                s = 1 if kv > v else -1
                P = [Vector((a.x, v + s * h / 2 * 0.9, a.z)), Vector((a.x, v + s * (h / 2 + 0.03), a.z)), Vector((ku, kv, self.wh + 0.004))]
            else:
                s = 1 if ku > u else -1
                P = [Vector((u + s * b / 2 * 0.9, v, a.z)), Vector((u + s * (b / 2 + 0.03), v, a.z)), Vector((ku, kv, self.wh + 0.004))]
            self.s.zug([self.M @ p for p in P], False, DUNKEL, 0.008, 4)

    # ---- Röhren

    def traegt(self, q):
        for f in self.felder:
            if callable(f):
                if f(q[0], q[1]):
                    return True
            elif f[0] - 0.004 <= q[0] <= f[2] + 0.004 and f[1] - 0.004 <= q[1] <= f[3] + 0.004:
                return True
        return False

    def stuetze(self, q, w=None):
        """Kleine Stütze vom Träger bis in die Röhre."""
        w = self.wr if w is None else w
        if not self.traegt(q):
            self.s.mahnungen.append('Stütze bei (%.2f, %.2f) steht nicht auf dem Träger' % (q[0], q[1]))
        e = 0.006
        bm = bmesh.new()
        dreieck = [(e * math.cos(RAD(k)), e * math.sin(RAD(k))) for k in (90, 210, 330)]
        a = [bm.verts.new((q[0] + du, q[1] + dv, self.wt - 0.001)) for du, dv in dreieck]
        b = [bm.verts.new((q[0] + du, q[1] + dv, w)) for du, dv in dreieck]
        for i in range(3):
            bm.faces.new((a[i], a[(i + 1) % 3], b[(i + 1) % 3], b[i]))
        self.s.netz(bm, PROFIL, self.M, weichsch=True)

    def _kreuzungen(self, pkt, zu):
        """Punkte, an denen der Zug eine Schiene quert (je Schiene höchstens die beiden äußersten)."""
        q = list(pkt) + ([pkt[0]] if zu else [])
        alle = []
        for (u0, v0, u1, v1) in self.schienen:
            liegt = (u1 - u0) >= (v1 - v0)
            c = (v0 + v1) / 2 if liegt else (u0 + u1) / 2
            k, o = (1, 0) if liegt else (0, 1)          # k: Achse quer zur Schiene, o: Achse längs
            lo, hi = (u0, u1) if liegt else (v0, v1)
            tr = []
            for i in range(len(q) - 1):
                a, b = q[i], q[i + 1]
                if (a[k] - c) * (b[k] - c) >= 0:
                    continue
                l = math.dist(a, b)
                if abs(b[k] - a[k]) / l < 0.3:        # läuft fast längs der Schiene: keine saubere Kreuzung
                    continue
                t = (c - a[k]) / (b[k] - a[k]); x = a[o] + (b[o] - a[o]) * t
                if lo + 0.01 < x < hi - 0.01:
                    tr.append((x, (x, c) if liegt else (c, x)))
            tr.sort()
            if len(tr) > 2:
                tr = [tr[0], tr[-1]]
            alle += [p for _, p in tr]
        return alle

    def roehre(self, pkt, farbe, d=D_ZEICHEN, zu=False, rund=0.016, kind=None, vor=0.0, stuetzen=(), auto=True, ecken=6, teil=50.0):
        """Leuchtröhre entlang der Punkte (u, v). Offene Röhren biegen an den Enden nach hinten in eine Elektrodenkappe.
        vor: zusätzlicher Abstand nach vorn (für Röhren, die eine andere überqueren). stuetzen: zusätzliche Stützpunkte."""
        w = self.wr + vor; r = d / 2
        P = [Vector((p[0], p[1], w)) for p in pkt]
        halt = 0
        if not zu:
            for q in (pkt[0], pkt[-1]):
                if self.traegt(q):
                    halt += 1
                    self.zyl(q, r + 0.005, self.wt - 0.001, self.wt + 0.024, DUNKEL, 6, weichsch=True)
                else:   # Elektrode frei vor dem Rahmen: Kappe sitzt am zurückgebogenen Ende
                    self.zyl(q, r + 0.005, self.wt + 0.002, self.wt + 0.024, DUNKEL, 6, boden=True, weichsch=True)
            fuss = self.wt + 0.006
            P = [Vector((pkt[0][0], pkt[0][1], fuss))] + P + [Vector((pkt[-1][0], pkt[-1][1], fuss))]
        P = _ecken_runden(P, zu, rund, teil=teil)
        punkte = list(stuetzen)
        if auto:
            if self.voll:
                if zu:
                    punkte += [min(pkt, key=lambda p: (p[1], p[0])), max(pkt, key=lambda p: (p[1], -p[0]))]
                    if laenge(pkt, True) > 1.6:
                        punkte += [min(pkt, key=lambda p: (p[0], p[1])), max(pkt, key=lambda p: (p[0], -p[1]))]
                else:
                    ges = laenge(pkt); n = int(ges / 0.55)
                    for i in range(1, n + 1):
                        z = stueck(pkt, 0.0, i / (n + 1))
                        if z:
                            punkte.append(z[-1])
            else:
                punkte += self._kreuzungen(pkt, zu)
        for q in punkte:
            self.stuetze(q, w)
        halt += len(punkte)
        ges = laenge(pkt, zu)
        if self.voll and not all(self.traegt(q) for q in pkt):
            self.s.mahnungen.append('Röhre %s bei (%.2f, %.2f) ragt über die Platte' % (farbe, pkt[0][0], pkt[0][1]))
        if halt == 0 or (ges > 0.6 and halt < 2):
            self.s.mahnungen.append('Röhre %s bei (%.2f, %.2f), Länge %.2f, hat nur %d Halt' % (farbe, pkt[0][0], pkt[0][1], ges, halt))
        self.s.zug([self.M @ p for p in P], zu, ('lichtneon', farbe), r, ecken, kind)
        return pkt

    def schrift(self, text, farbe, m=(0, 0), hoehe=None, breite=None, d=D_SCHRIFT, fett=0.005, abstand=1.1, rund=0.011, schritt=26.0,
                kind=None, teil=95.0):
        """Schriftzug aus Umriss-Röhren, mittig um m. Entweder die Höhe der Großbuchstaben oder die Gesamtbreite angeben."""
        if hoehe is None:
            _, b1 = wort(text, 1.0, 0.0, abstand, schritt)
            hoehe = (breite - d - 2 * fett) / b1
        zuege, b = wort(text, hoehe, fett, abstand, schritt)
        for z in zuege:
            sauber = []
            for p in z:                                   # zu dicht liegende Punkte zusammenlegen
                if not sauber or math.dist(sauber[-1], p) > 0.006:
                    sauber.append(p)
            if len(sauber) > 3 and math.dist(sauber[0], sauber[-1]) < 0.006:
                sauber.pop()
            self.roehre(schieb(sauber, m[0], m[1]), farbe, d, zu=True, rund=rund, kind=kind, teil=teil)
        return hoehe, b + d


# ------------------------------------------------------------------------------------------------ Wandschilder

def neon_open():
    S = Schild('neon_open'); a = Seite(S)
    a.platte(1.4, 0.7)
    a.wandhalter([(-0.5, 0.35), (0.5, 0.35), (-0.5, -0.35), (0.5, -0.35)])
    a.trafo(-0.3, 0.35 + 0.05, kabel=(-0.12, 0.33))
    a.roehre(rundeck(1.24, 0.54, 0.12, n=4), CYAN, d=0.028)
    a.schrift('OPEN', ROT, (0, 0), breite=0.98, schritt=20)
    return S.fertig()


def neon_bar():
    S = Schild('neon_bar'); a = Seite(S)
    g = 0.52                                    # Achse des Glases, dahinter ein Pfosten
    a.rahmen(1.6, 0.9, quer=(-0.07, 0.07), hoch=(g,))
    a.fuesse([(-0.785, 0.435), (0.785, 0.435), (-0.785, -0.435), (0.785, -0.435)])
    a.trafo(-0.45, -0.45 - 0.05, kabel=(-0.3, -0.435))
    a.schrift('BAR', PINK, (-0.215, 0.0), breite=0.98, fett=0.006, rund=0.014, schritt=20)
    # Cocktailglas: Kelch (Dreieck), Stiel, Fuß; dazu eine Olive am Spieß
    a.lasche(g - 0.05, 0.015, g + 0.05, 0.065)
    a.lasche(g - 0.19, -0.365, g + 0.19, -0.325)
    a.roehre([(g - 0.022, 0.04), (g - 0.2, 0.31), (g + 0.2, 0.31), (g + 0.022, 0.04)], CYAN, rund=0.03)
    a.roehre([(g, -0.02), (g, -0.29)], CYAN, stuetzen=[(g, -0.15)], auto=False)
    a.roehre(bez((g - 0.16, -0.345), (g - 0.08, -0.315), (g + 0.08, -0.315), (g + 0.16, -0.345), 6), CYAN)
    olive = bogen((g - 0.012, 0.185), 0.04, 50, 50 - 320, 9)
    a.roehre([(g + 0.105, 0.262)] + olive, GRUEN, d=0.022, rund=0.012, stuetzen=[(g, 0.147)], auto=False)
    return S.fertig()


def neon_pizza():
    S = Schild('neon_pizza'); a = Seite(S)
    a.platte(2.0, 0.9)
    a.wandhalter([(-0.75, 0.45), (0.75, 0.45), (-0.75, -0.45), (0.75, -0.45)])
    a.trafo(0.55, -0.45 - 0.05, kabel=(0.4, -0.43))
    a.schrift('PIZZA', GELB, (0.36, 0.07), breite=1.15, fett=0.006, rund=0.014)
    a.roehre(weich([(-0.22, -0.265), (0.1, -0.23), (0.5, -0.265), (0.94, -0.22)], 4), ORANGE)
    # Pizzastück: Spitze unten, runder Rand oben, drei Scheiben Belag
    m = (-0.63, 0.02)
    keil = [(0.02, -0.33)] + bogen((0.0, -0.35), 0.62, 68, 112, 4) + [(-0.02, -0.33)]
    kruste = bogen((0.0, -0.35), 0.70, 67, 113, 5)
    for z in (keil, kruste):
        a.roehre(schieb(dreh([(q[0] * 0.93, q[1] * 0.93) for q in z], 14), *m), ROT, rund=0.03)
    for (u, v, r) in ((-0.07, 0.15, 0.042), (0.085, 0.11, 0.042), (0.0, -0.04, 0.04)):
        a.roehre(schieb(dreh(bogen((u * 0.93, v * 0.93), r, 100, 100 + 320, 8), 14), *m), ORANGE, d=0.022, rund=0.012)
    return S.fertig()


def neon_diner():
    S = Schild('neon_diner'); a = Seite(S)
    a.rahmen(2.4, 0.9, quer=(-0.03, 0.105, 0.24), hoch=(-0.62, 0.62))
    a.schiene(-0.98, -0.435, -0.98, -0.31)                      # Stummel, auf dem die Elektroden des Schwungs sitzen
    a.fuesse([(-1.185, 0.435), (1.185, 0.435), (-1.185, -0.435), (1.185, -0.435)])
    a.trafo(0.0, 0.45 + 0.05, kabel=(0.2, 0.435))
    a.schrift('DINER', CYAN, (0, 0.105), breite=1.95, fett=0.008, rund=0.016, schritt=18)
    # Schwung unter dem Wort: läuft nach rechts aus und kommt als zweite Linie zurück
    oben = bez((-0.98, -0.325), (-0.4, -0.2), (0.35, -0.29), (1.0, -0.21), 12)
    unten = bez((1.0, -0.27), (0.4, -0.35), (-0.3, -0.3), (-0.98, -0.372), 11)
    a.roehre(oben + bogen((1.0, -0.24), 0.03, 90, -90, 4)[1:-1] + unten, PINK, rund=0.012)
    return S.fertig()


def neon_kaffee():
    S = Schild('neon_kaffee'); a = Seite(S)
    R = 0.55
    a.ring((0, 0), R, 0.04, a.wh, a.wt, n=32)
    a.felder.append(lambda u, v: abs(math.hypot(u, v) - R) < 0.025)
    for v in (-0.3, -0.08, 0.27):
        x = math.sqrt(R * R - v * v) - 0.01
        a.schiene(-x, v, x, v)
    a.fuesse([(R * math.cos(RAD(w)), R * math.sin(RAD(w))) for w in (45, 135, 225, 315)])
    a.trafo(0.0, -R - 0.06, kabel=(0.12, -R + 0.01))
    kreis = bogen((0, 0), R, -90 + 2.8, 270 - 2.8, 40)
    a.roehre(kreis, GRUEN, d=0.028, auto=False, stuetzen=[(R * math.cos(RAD(w)), R * math.sin(RAD(w))) for w in (0, 60, 120, 180, 240, 300)])
    # Tasse von der Seite: Rand, bauchiger Körper, Henkel, Untertasse
    tasse = [(-0.165, 0.06), (0.215, 0.06)] + bez((0.215, 0.06), (0.21, -0.1), (0.17, -0.215), (0.07, -0.215), 6)[1:] \
        + bez((-0.07, -0.215), (-0.17, -0.215), (-0.21, -0.1), (-0.213, 0.012), 6)
    a.roehre(tasse, ORANGE, rund=0.02)
    a.roehre(bez((0.245, 0.0), (0.37, 0.03), (0.38, -0.15), (0.2, -0.165), 7), ORANGE)
    a.roehre([(-0.32, -0.3), (0.32, -0.3)], ORANGE, auto=False, stuetzen=[(0.0, -0.3)])
    for u in (-0.12, 0.0, 0.12):   # Dampf
        a.roehre([(u + 0.03 * math.sin(i / 10 * 2 * math.pi), 0.145 + 0.27 * i / 10) for i in range(11)], WEISS, d=0.022)
    return S.fertig()


def neon_pfeil():
    S = Schild('neon_pfeil'); a = Seite(S)
    a.platte(1.8, 0.6)
    a.wandhalter([(-0.65, 0.3), (0.65, 0.3), (-0.65, -0.3), (0.65, -0.3)])
    a.trafo(-0.55, -0.3 - 0.05, kabel=(-0.4, -0.28))
    # geschwungener Pfeil nach rechts unten: zwei Bandstücke und die Spitze, jedes ein eigenes Kind-Objekt (Lauflicht)
    mitte = weich([(-0.82, -0.1), (-0.6, 0.09), (-0.26, 0.18), (0.08, 0.15), (0.33, 0.06), (0.5, -0.04)], 8)
    hb = 0.062
    for name, t0, t1 in (('stufe1', 0.0, 0.475), ('stufe2', 0.525, 1.0)):
        z = stueck(mitte, t0, t1)
        a.roehre(versatz(z, hb) + versatz(z, -hb)[::-1], GELB, zu=True, rund=0.02, kind=name, ecken=8)
    e = Vector(mitte[-1]); t = (e - Vector(mitte[-3])).normalized(); n = Vector((-t.y, t.x))
    p0 = e + t * 0.06
    spitze = [p0 + n * 0.165, p0 + t * 0.34, p0 - n * 0.165]
    a.roehre([tuple(p) for p in spitze], GELB, zu=True, rund=0.03, kind='stufe3', ecken=8, teil=30)
    return S.fertig()


def neon_musik():
    S = Schild('neon_musik'); a = Seite(S)
    a.platte(1.8, 0.8)
    a.wandhalter([(-0.65, 0.4), (0.65, 0.4), (-0.65, -0.4), (0.65, -0.4)])
    a.trafo(0.5, 0.4 + 0.05, kabel=(0.35, 0.38))
    h, _ = a.schrift('MUSIC', VIOLETT, (0.3, -0.17), breite=1.05, fett=0.005)
    a.schrift('LIVE', VIOLETT, (0.3, 0.17), hoehe=h, fett=0.005)
    # Achtelnote: schräger Notenkopf, Hals, Fähnchen
    k = (-0.66, -0.215)
    kopf = dreh(bogen(k, 0.115, 28, 28 - 325, 12, ry=0.08), 22, k)
    a.roehre(kopf, CYAN, rund=0.012)
    hals = [(-0.532, -0.125), (-0.532, 0.305)] + bez((-0.532, 0.305), (-0.5, 0.18), (-0.33, 0.15), (-0.375, -0.03), 7)[1:]
    a.roehre(hals, CYAN, rund=0.014)
    return S.fertig()


def neon_nudeln():
    S = Schild('neon_nudeln'); a = Seite(S)
    a.platte(1.3, 1.2)
    a.wandhalter([(-0.45, 0.6), (0.45, 0.6), (-0.45, -0.6), (0.45, -0.6)])
    a.trafo(0.3, 0.6 + 0.05, kabel=(0.15, 0.58))
    a.schrift('NOODLES', GELB, (0, -0.42), breite=1.19, fett=0.003, abstand=1.17, rund=0.01)
    # Schale: Rand, halbrunder Bauch, Fuß
    schale = [(-0.31, 0.0), (0.37, 0.0)] + bogen((0, 0.0), 0.37, 0, -180, 12, ry=0.215)[1:-1] + [(-0.37, -0.045)]
    a.roehre(schale, ROT, rund=0.02)
    a.roehre([(-0.13, -0.255), (0.13, -0.255)], ROT)
    # Stäbchen (weiß) ragen schräg aus der Schale, Dampf steigt links davon auf
    a.roehre([(0.06, 0.05), (0.47, 0.47)], WARM, d=0.022)
    a.roehre([(0.15, 0.05), (0.535, 0.41)], WARM, d=0.022)
    for u, v1 in ((-0.24, 0.4), (-0.09, 0.47)):
        n = 10
        a.roehre([(u + 0.032 * math.sin(i / n * 2 * math.pi), 0.07 + (v1 - 0.07) * i / n) for i in range(n + 1)], WEISS, d=0.022)
    return S.fertig()


def neon_tattoo():
    S = Schild('neon_tattoo'); a = Seite(S)
    a.platte(1.8, 0.6)
    a.wandhalter([(-0.65, 0.3), (0.65, 0.3), (-0.65, -0.3), (0.65, -0.3)])
    a.trafo(0.5, 0.3 + 0.05, kabel=(0.35, 0.28))
    a.roehre(kerbeck(1.68, 0.48, 0.075, n=3), VIOLETT, rund=0.014)
    a.schrift('TATTOO', ROT, (0, 0), breite=1.34, fett=0.005, schritt=20)
    return S.fertig()


def neon_herz():
    S = Schild('neon_herz'); a = Seite(S)
    a.rahmen(0.9, 0.9, quer=(-0.13, 0.10), hoch=(0.0,))
    a.fuesse([(-0.435, 0.435), (0.435, 0.435), (-0.435, -0.435), (0.435, -0.435)])
    a.trafo(0.0, -0.45 - 0.05, kabel=(0.15, -0.435))
    f, hoch = 0.0245, 0.06
    a.lasche(-0.055, -17 * f + hoch - 0.02, 0.055, -17 * f + hoch + 0.04)
    herz = [(0.024, -17 * f + hoch + 0.012)]
    for i in range(57):
        t = RAD(150 - 300 * i / 56)        # von der unteren Spitze rechts herum bis wieder zur Spitze
        herz.append((f * 16 * math.sin(t) ** 3, f * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + hoch))
    herz.append((-0.024, -17 * f + hoch + 0.012))
    a.roehre(herz, PINK, d=0.028, rund=0.02, ecken=8)
    blitz = [(0.045, 0.17), (-0.12, -0.03), (-0.025, -0.03), (-0.06, -0.2), (0.12, 0.035), (0.025, 0.035), (0.135, 0.17)]
    a.roehre(blitz, GELB, d=0.022, zu=True, rund=0.014, teil=40, ecken=8)
    return S.fertig()


# ------------------------------------------------------------------------------------------------ Ausleger

def _ausleger_arme(S, b, arme, x_bis, platte_z):
    """Wandplatte und waagrechte Arme eines Auslegers. b: Seite (seite = -1), deren u = x - x_mitte ist."""
    xm = b.M[0][3]
    b.kasten(-xm, platte_z[0], -xm + 0.012, platte_z[1], -0.07, 0.07, PROFIL)
    for z in arme:
        b.kasten(-xm + 0.012, z - 0.025, x_bis(z) - xm, z + 0.025, -0.025, 0.025, PROFIL)
        for sy in (-0.045, 0.045):       # Schraubenköpfe der Wandplatte
            for dz in (-0.06, 0.06):
                bm = bmesh.new()
                r0 = [bm.verts.new((-xm + 0.012, z + dz + 0.011 * math.cos(k * math.pi / 3), sy + 0.011 * math.sin(k * math.pi / 3))) for k in range(6)]
                r1 = [bm.verts.new((-xm + 0.02, v.co.y, v.co.z)) for v in r0]
                bm.faces.new(r1)
                for k in range(6):
                    bm.faces.new((r0[k], r0[(k + 1) % 6], r1[(k + 1) % 6], r1[k]))
                S.netz(bm, PROFIL, b.M, weichsch=True)


def neon_hotel_quer():
    S = Schild('neon_hotel_quer')
    xm, t = 0.6, 0.045
    vorn, hinten = Seite(S, quer_matrix(xm, +1), -t, t), Seite(S, quer_matrix(xm, -1), -t, t)
    b = hinten
    b.prisma(rundeck(0.9, 3.2, 0.05, n=2, luecke=0.0)[1:-1], -t, t, DUNKEL)                      # Schildkörper
    for q in ((-0.4, -1.603, 0.4, -1.58), (-0.4, 1.58, 0.4, 1.603), (-0.453, -1.55, -0.43, 1.55), (0.43, -1.55, 0.453, 1.55)):
        b.kasten(q[0], q[1], q[2], q[3], -t - 0.012, t + 0.012, PROFIL)                          # umlaufender Rand
    _ausleger_arme(S, b, (-1.25, 0.0, 1.25), lambda z: 0.16, (-1.4, 1.4))
    b.kasten(-0.38, 1.6, -0.12, 1.685, -0.04, 0.04, DUNKEL)                                      # Trafo oben auf dem Schild
    b.kasten(-0.386, 1.685, -0.114, 1.692, -0.046, 0.046, PROFIL)
    for s in (vorn, hinten):
        s.felder.append((-0.45, -1.6, 0.45, 1.6)); s.voll = True
        s.roehre(rundeck(0.74, 3.04, 0.1, n=4), ROT, d=0.028)
        for i, c in enumerate('HOTEL'):
            s.schrift(c, WARM, (0, 1.14 - 0.57 * i), hoehe=0.45, fett=0.01, rund=0.016, schritt=18)
    return S.fertig()


def neon_24h_quer():
    S = Schild('neon_24h_quer')
    xm, t, R = 0.7, 0.045, 0.55
    vorn, hinten = Seite(S, quer_matrix(xm, +1), -t, t), Seite(S, quer_matrix(xm, -1), -t, t)
    b = hinten
    b.prisma(bogen((0, 0), R - 0.01, 0, 360, 32)[:-1], -t, t, DUNKEL)
    b.ring((0, 0), R - 0.012, 0.024, -t - 0.012, t + 0.012, PROFIL, 32)
    _ausleger_arme(S, b, (-0.2, 0.2), lambda z: xm - math.sqrt(R * R - z * z) + 0.03, (-0.32, 0.32))
    b.kasten(-xm + 0.012, -0.11, -xm + 0.1, 0.11, -0.045, 0.045, DUNKEL)                         # Trafo zwischen den Armen
    b.kasten(-xm + 0.1, -0.116, -xm + 0.107, 0.116, -0.051, 0.051, PROFIL)
    for s in (vorn, hinten):
        s.felder.append(lambda u, v: math.hypot(u, v) < R); s.voll = True
        s.roehre(bogen((0, 0), 0.455, -90 + 3.2, 270 - 3.2, 44), PINK, d=0.028)
        s.schrift('24H', GRUEN, (0, 0), breite=0.76, fett=0.004, rund=0.012)
    return S.fertig()


# ------------------------------------------------------------------------------------------------ Lauf

def grenzen(o):
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for q in [o] + list(o.children_recursive):
        for v in q.data.vertices:
            p = q.matrix_world @ v.co
            lo = Vector(map(min, lo, p)); hi = Vector(map(max, hi, p))
    return lo, hi


def main():
    leeren()
    wurzeln = [f() for f in (neon_open, neon_bar, neon_pizza, neon_diner, neon_hotel_quer, neon_kaffee, neon_pfeil, neon_musik,
                             neon_nudeln, neon_24h_quer, neon_tattoo, neon_herz)]
    bpy.context.view_layer.update()
    for o in wurzeln:
        lo, hi = grenzen(o); n = dreiecke(o)
        print('%-16s x %.3f … %.3f   y %.2f … %.2f   z %.2f … %.2f' % (o.name, lo.x, hi.x, lo.y, hi.y, lo.z, hi.z))
        assert n <= 5000, '%s hat %d Dreiecke' % (o.name, n)
        if o.name.endswith('_quer'):
            assert lo.x >= -1e-6 and hi.x <= 1.6, o.name
        else:
            assert lo.x >= -1e-6 and hi.x <= 0.25, o.name
    exportiere(ZIEL, wurzeln)
    print('%.0f KB' % (os.path.getsize(ZIEL) / 1024))


if __name__ == '__main__':
    main()
