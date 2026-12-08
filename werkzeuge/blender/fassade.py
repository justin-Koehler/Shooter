"""Fassaden-Bausatz: Felder mit echter Tiefe, Gesimse und Dachtechnik -> modelle/fassade.glb

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/fassade.py
Zum Ausprobieren einzelner Modelle:  fassade.py feld_ziegel_a,gesims_a /tmp/probe.glb

Ein Feld = eine Fensterachse x ein Stockwerk. Das Spiel setzt Häuser per Instancing aus Feldern zusammen.

Achsen: z oben, die Wandebene ist x = 0, AUSSEN ist +x. Ein Feld reicht in y von -bw/2 bis +bw/2 und in z von 0 bis fh,
Ursprung unten Mitte auf der Wandebene. Von außen gesehen (Blick nach -x) ist rechts = +y.

Materialarten:
  kachel_ffffff  zeigt die gemalte Fassadenkachel des Stils (quelle/texturen.js, STILE). UV = Kachelkoordinate:
                 u = (y + bw/2) / bw von links, v = z / fh von UNTEN (die Kachel ist mit y von oben gemalt: v = 1 - y).
                 Vorderflächen und Glas tragen ihre projizierte Koordinate. Laibungen und die Seiten vorstehender
                 Profile tragen einen 0.01 schmalen Streifen der Kachel neben der Kante (Wand- bzw. Profilfarbe).
  stein_/metall_/matt_<hex>   feste Farbe aus dem Namen (Eckfarbe im Spiel), UV ohne Bedeutung.
  ton_ffffff     Gesimse, das Spiel färbt je Haus.

WICHTIG zur v-Richtung: Das Spiel benutzt die UVs der GLB unverändert (quelle/modelle.js) auf Leinwand-Texturen
(flipY), dort ist v = 0 der untere Kachelrand. Der glTF-Export von Blender spiegelt v (v_glb = 1 - v_blender).
Darum legt dieses Skript in Blender 1 - v ab; in der GLB steht dann wie verabredet TEXCOORD_0 = (u, z / fh).
Wer es andersherum braucht, stellt V_GLB_UNTEN auf False.

Wasserdicht ohne T-Stöße: Die tragenden Flächen (Wand, Laibung, Glas) teilen an jeder gemeinsamen Kante dieselben
Endpunkte; Wände mit Öffnungen werden dafür als Dreiecksnetz aus genau den Eckpunkten gebaut. Aufgesetzte Profile
(Sturz, Bank, Bänder, Pfeiler) stehen als hinten offene Kästen davor. Flächen auf den Feldrändern (y = +-bw/2,
z = 0 / fh), die beim Kacheln im Inneren verschwänden, gibt es nicht – einzige Ausnahme sind die Pfeiler von
feld_beton_b (siehe PFEILER_GESCHLOSSEN). Sichtbare Flächen am oberen Rand gibt es dagegen: die Untersicht der
Brüstung bei feld_raster und die Oberseite des Frieses bei feld_deko_b.
"""
import os, sys, math

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, geometry
from gemeinsam import leeren, mat, dreiecke, exportiere

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'fassade.glb'))
V_GLB_UNTEN = True          # True: in der GLB ist v = z / fh (siehe Kopf)
# feld_beton_b: Das Spiel mischt _a und _b feldweise (quelle/welt.js). Neben einem _a-Feld verschwänden die Außenflanken
# und Enden der Pfeiler NICHT im Inneren, darum sind die Pfeiler rundum geschlossen (Flächen auf den Feldrändern, die
# zwischen zwei _b-Feldern Rücken an Rücken verdeckt liegen). False lässt sie weg, dann darf _b nur neben/über _b stehen.
PFEILER_GESCHLOSSEN = True
PI = math.pi

# Kachelmaße der Stile (bw, fh) – müssen zu STILE in quelle/texturen.js passen.
MASSE = {'ziegel': (2.6, 3.2), 'sandstein': (3.0, 3.5), 'glas': (1.6, 3.8), 'raster': (1.5, 3.6), 'beton': (3.0, 3.4), 'deko': (2.2, 3.5)}

OBERGRENZE = {
    'feld_ziegel_a': 70, 'feld_ziegel_b': 110, 'feld_sandstein_a': 110, 'feld_sandstein_b': 150,
    'feld_glas_a': 30, 'feld_glas_b': 30, 'feld_raster_a': 34, 'feld_raster_b': 34,
    'feld_beton_a': 50, 'feld_beton_b': 70, 'feld_deko_a': 90, 'feld_deko_b': 120,
    'gesims_a': 90, 'gesims_b': 24, 'dachklima': 450, 'luefter': 220,
}


# ------------------------------------------------------------------------------------------------ Netz-Helfer

def _newell(punkte):
    n = Vector((0, 0, 0))
    for k, a in enumerate(punkte):
        b = punkte[(k + 1) % len(punkte)]
        n += Vector(((a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])))
    return n


class Netz:
    """Sammelt Flächen in einem bmesh. Jede Fläche bekommt ihre Soll-Normale mit; die Umlaufrichtung wird danach gesetzt."""

    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.uvl = self.bm.loops.layers.uv.new('UVMap')
        self.mats = []

    def _slot(self, material):
        if material.name not in self.mats:
            self.mats.append(material.name)
        return self.mats.index(material.name)

    def _flaeche(self, ecken, material, uvs=None, weich=False):
        f = self.bm.faces.new(ecken)
        f.material_index = self._slot(material)
        f.smooth = weich
        for k, l in enumerate(f.loops):
            u, v = uvs[k] if uvs else (0.0, 0.0)
            l[self.uvl].uv = (u, 1.0 - v) if V_GLB_UNTEN else (u, v)
        return f

    def vieleck(self, punkte, normale, material, uvs=None):
        """Ebene Fläche aus eigenen Ecken (harte Kanten). 'normale' ist die Richtung, in die sie zeigen soll."""
        punkte = [tuple(p) for p in punkte]
        if _newell(punkte).dot(Vector(normale)) < 0:
            punkte = punkte[::-1]
            uvs = uvs[::-1] if uvs else None
        return self._flaeche([self.bm.verts.new(p) for p in punkte], material, uvs)

    def kiste(self, x0, x1, y0, y1, z0, z1, material, seiten='vhlrou'):
        """Quader in Metern. seiten: v = +x (vorn), h = -x, r = +y, l = -y, o = +z, u = -z."""
        if 'v' in seiten: self.vieleck([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], (1, 0, 0), material)
        if 'h' in seiten: self.vieleck([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], (-1, 0, 0), material)
        if 'r' in seiten: self.vieleck([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], (0, 1, 0), material)
        if 'l' in seiten: self.vieleck([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (0, -1, 0), material)
        if 'o' in seiten: self.vieleck([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, 1), material)
        if 'u' in seiten: self.vieleck([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], (0, 0, -1), material)

    def stab(self, a, b, r, material, vorn=(1, 0, 0), ecken=3, hinten=True, kappen=False):
        """Dünner Stab von a nach b als Prisma (3 Ecken = 6 Dreiecke, rundum geschlossen, Enden offen oder mit Kappen).
        Eine Kante zeigt nach 'vorn', so wirkt er von vorn wie ein Rundstab. hinten=False lässt die Fläche weg, die
        genau von 'vorn' wegzeigt (bei Stäben vor der Wand sieht man sie von außen nie)."""
        a, b = Vector(a), Vector(b)
        t = (b - a).normalized()
        e1 = Vector(vorn) - t * t.dot(Vector(vorn))
        e1.normalize()
        e2 = t.cross(e1)
        ring = [e1 * math.cos(2 * PI * k / ecken) * r + e2 * math.sin(2 * PI * k / ecken) * r for k in range(ecken)]
        for k in range(ecken):
            p, q = ring[k], ring[(k + 1) % ecken]
            if not hinten and (p + q).normalized().dot(e1) < -0.9:
                continue
            self.vieleck([a + p, a + q, b + q, b + p], p + q, material)
        if kappen:
            self.vieleck([a + p for p in ring], -t, material)
            self.vieleck([b + p for p in ring], t, material)

    def dreh(self, profil, n, material, ort=(0, 0, 0), achse='z', knick=30, phase=0.0):
        """Drehkörper mit gemeinsamen Ecken (rundherum weich). profil = [(r, h) oder (r, h, material)] an der Außenseite
        entlang von unten nach oben; läuft es innen wieder hinunter, zeigen die Flächen dort nach innen.
        Ein Material im Profilpunkt gilt ab diesem Abschnitt. Ringkanten mit Knick über 'knick' Grad werden hart."""
        e3 = Vector({'z': (0, 0, 1), 'x': (1, 0, 0), '-x': (-1, 0, 0)}[achse])
        e1 = Vector((0, 1, 0)) if abs(e3.z) < 0.5 else Vector((1, 0, 0))
        e2 = e3.cross(e1)
        ort = Vector(ort)
        ringe = []
        for p in profil:
            r, h = p[0], p[1]
            if r < 1e-6:
                ringe.append([self.bm.verts.new(ort + e3 * h)])
            else:
                ringe.append([self.bm.verts.new(ort + e3 * h + (e1 * math.cos(phase + 2 * PI * k / n) + e2 * math.sin(phase + 2 * PI * k / n)) * r) for k in range(n)])
        for i in range(len(profil) - 1):
            if len(profil[i]) > 2:
                material = profil[i][2]
            a, b = ringe[i], ringe[i + 1]
            dr, dh = profil[i + 1][0] - profil[i][0], profil[i + 1][1] - profil[i][1]
            for k in range(n):
                k2 = (k + 1) % n
                ecken = [a[k % len(a)]] + ([a[k2]] if len(a) > 1 else []) + ([b[k2]] if len(b) > 1 else []) + [b[k % len(b)]]
                w = phase + 2 * PI * (k + 0.5) / n
                soll = (e1 * math.cos(w) + e2 * math.sin(w)) * dh - e3 * dr
                if _newell([e.co for e in ecken]).dot(soll) < 0:
                    ecken.reverse()
                self._flaeche(ecken, material, weich=True)
        self.bm.edges.ensure_lookup_table()
        for i in range(1, len(profil) - 1):       # harte Ringkanten
            if len(ringe[i]) < 2:
                continue
            d1 = Vector((profil[i][0] - profil[i - 1][0], profil[i][1] - profil[i - 1][1]))
            d2 = Vector((profil[i + 1][0] - profil[i][0], profil[i + 1][1] - profil[i][1]))
            if d1.length > 1e-9 and d2.length > 1e-9 and d1.angle(d2) > math.radians(knick):
                for k in range(n):
                    e = self.bm.edges.get((ringe[i][k], ringe[i][(k + 1) % n]))
                    if e: e.smooth = False

    def rohr(self, ringe, material):
        """Rohr durch mehrere Ringe gleicher Eckenzahl (Listen von Punkten); Knicke zwischen den Abschnitten sind hart."""
        vr = [[self.bm.verts.new(p) for p in ring] for ring in ringe]
        mitten = [sum((Vector(p) for p in ring), Vector()) / len(ring) for ring in ringe]
        n = len(ringe[0])
        for i in range(len(ringe) - 1):
            for k in range(n):
                k2 = (k + 1) % n
                ecken = [vr[i][k], vr[i][k2], vr[i + 1][k2], vr[i + 1][k]]
                mitte = sum((e.co for e in ecken), Vector()) / 4
                if _newell([e.co for e in ecken]).dot(mitte - (mitten[i] + mitten[i + 1]) / 2) < 0:
                    ecken.reverse()
                self._flaeche(ecken, material, weich=True)
        for i in range(1, len(ringe) - 1):
            for k in range(n):
                e = self.bm.edges.get((vr[i][k], vr[i][(k + 1) % n]))
                if e: e.smooth = False

    def fertig(self):
        me = bpy.data.meshes.new(self.name)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for name in self.mats:
            me.materials.append(bpy.data.materials[name])
        o = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(o)
        return o


class Feld(Netz):
    """Ein Fassadenfeld. Alle Maße in Kachelkoordinaten: u von links (0..1), v von unten (0..1); Tiefe x in Metern."""

    def __init__(self, name, stil):
        super().__init__(name)
        self.stil = stil
        self.bw, self.fh = MASSE[stil]
        self.K = mat('kachel', 'ffffff')

    def Y(self, u): return (u - 0.5) * self.bw
    def Z(self, v): return v * self.fh
    def U(self, y): return y / self.bw + 0.5
    def V(self, z): return z / self.fh

    def wand(self, u0, u1, v0, v1, x, loecher=(), material=None, uv=None):
        """Rechteck in der y-z-Ebene bei Tiefe x, zeigt nach außen (+x), Kachel-UV projiziert.
        loecher = [(u0, u1, v0, v1)] werden ausgespart (Dreiecksnetz nur aus den Eckpunkten, keine T-Stöße).
        uv = (ua, ub, va, vb) legt statt der Projektion einen anderen Kachelausschnitt auf die Fläche."""
        material = material or self.K
        if uv:
            ua, ub, va, vb = uv
            fuv = lambda u, v: (ua + (u - u0) / (u1 - u0) * (ub - ua), va + (v - v0) / (v1 - v0) * (vb - va))
        else:
            fuv = lambda u, v: (u, v)
        p3 = lambda u, v: (x, self.Y(u), self.Z(v))
        recht = lambda a, b, c, d: [(a, c), (b, c), (b, d), (a, d)]
        if not loecher:
            e = recht(u0, u1, v0, v1)
            self.vieleck([p3(*q) for q in e], (1, 0, 0), material, [fuv(*q) for q in e])
            return
        # Dreiecksnetz mit Zwangskanten (Delaunay): benutzt nur die Eckpunkte, liefert keine entarteten Dreiecke,
        # auch wenn mehrere Öffnungen auf einer Höhe liegen.
        schleifen = [recht(u0, u1, v0, v1)] + [recht(*l) for l in loecher]
        pkt = [Vector(q) for s in schleifen for q in s]
        kanten, k0 = [], 0
        for s in schleifen:
            kanten += [(k0 + k, k0 + (k + 1) % 4) for k in range(4)]
            k0 += 4
        pkt2, _, drei = geometry.delaunay_2d_cdt(pkt, kanten, [], 0, 1e-9)[:3]
        assert len(pkt2) == len(pkt), 'Wand mit Loch: unerwartete Zusatzpunkte'
        innen = lambda m: any(l[0] < m.x < l[1] and l[2] < m.y < l[3] for l in loecher)
        drei = [t for t in drei if not innen((pkt2[t[0]] + pkt2[t[1]] + pkt2[t[2]]) / 3)]
        flaeche = sum(geometry.area_tri(pkt2[a].to_3d(), pkt2[b].to_3d(), pkt2[c].to_3d()) for a, b, c in drei)
        soll = (u1 - u0) * (v1 - v0) - sum((l[1] - l[0]) * (l[3] - l[2]) for l in loecher)
        assert abs(flaeche - soll) < 1e-6 and len(drei) == len(pkt) + 2 * len(loecher) - 2, 'Wand mit Loch: Netz stimmt nicht'
        for t in drei:
            e = [tuple(pkt2[k]) for k in t]
            self.vieleck([p3(*q) for q in e], (1, 0, 0), material, [fuv(*q) for q in e])

    def seite(self, u, v0, v1, x0, x1, ny, streifen=None, material=None, vv=None):
        """Senkrechte Fläche längs der Tiefe (Ebene y = const), zeigt nach ny (+1 = +y, -1 = -y).
        streifen = (u vorn bei x1, u hinten bei x0): schmaler Kachelstreifen; v projiziert oder vv = (va, vb)."""
        material = material or self.K
        y, z0, z1 = self.Y(u), self.Z(v0), self.Z(v1)
        sv, sh = streifen if streifen else (0.0, 0.0)
        va, vb = vv if vv else (v0, v1)
        self.vieleck([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], (0, ny, 0), material,
                     [(sh, va), (sv, va), (sv, vb), (sh, vb)] if streifen else None)

    def decke(self, v, u0, u1, x0, x1, nz, streifen=None, material=None):
        """Waagerechte Fläche längs der Tiefe (Ebene z = const), zeigt nach nz (+1 = oben, -1 = unten).
        streifen = (v vorn bei x1, v hinten bei x0); u projiziert."""
        material = material or self.K
        z, y0, y1 = self.Z(v), self.Y(u0), self.Y(u1)
        sv, sh = streifen if streifen else (0.0, 0.0)
        self.vieleck([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], (0, 0, nz), material,
                     [(u0, sh), (u0, sv), (u1, sv), (u1, sh)] if streifen else None)

    def nische(self, u0, u1, v0, v1, x_vorn, x_hinten, sl, sr, so, su, seiten='lrou'):
        """Fensternische: Rückwand (Glas, projizierte UV) bei x_hinten und bis zu vier Laibungen nach vorn bis x_vorn.
        sl/sr/so/su = Kachelstreifen (vorn, hinten) der linken/rechten/oberen/unteren Laibung, je aus der Wand daneben."""
        self.wand(u0, u1, v0, v1, x_hinten)
        if 'l' in seiten: self.seite(u0, v0, v1, x_hinten, x_vorn, +1, sl)
        if 'r' in seiten: self.seite(u1, v0, v1, x_hinten, x_vorn, -1, sr)
        if 'o' in seiten: self.decke(v1, u0, u1, x_hinten, x_vorn, -1, so)
        if 'u' in seiten: self.decke(v0, u0, u1, x_hinten, x_vorn, +1, su)

    def kasten(self, u0, u1, v0, v1, x0, x1, seiten='vlrou', material=None, front_uv=None):
        """Vorstehendes Profil von x0 (hinten, offen) bis x1. Als Kachel: Vorderseite projiziert, die Seiten tragen
        einen schmalen Streifen aus dem eigenen Kachelbereich. Andere Materialien: einfache Farbe."""
        if material is not None and material is not self.K:
            self.kiste(x0, x1, self.Y(u0), self.Y(u1), self.Z(v0), self.Z(v1), material, seiten)
            return
        du, dv = u1 - u0, v1 - v0
        bu, ru = min(0.01, du * 0.6), min(0.003, du * 0.15)
        bv, rv = min(0.01, dv * 0.6), min(0.003, dv * 0.15)
        if 'v' in seiten: self.wand(u0, u1, v0, v1, x1, uv=front_uv)
        if 'l' in seiten: self.seite(u0, v0, v1, x0, x1, -1, (u0 + ru, u0 + ru + bu))
        if 'r' in seiten: self.seite(u1, v0, v1, x0, x1, +1, (u1 - ru, u1 - ru - bu))
        if 'o' in seiten: self.decke(v1, u0, u1, x0, x1, +1, (v1 - rv, v1 - rv - bv))
        if 'u' in seiten: self.decke(v0, u0, u1, x0, x1, -1, (v0 + rv, v0 + rv + bv))


# ------------------------------------------------------------------------------------------------ Felder

def feld_ziegel(name, b):
    """Backstein: ein Schiebefenster, 0.22 zurück, Sturz 0.03 und steinerne Fensterbank 0.09 vor der Wand."""
    F = Feld(name, 'ziegel')
    f0, f1, g0, g1 = 0.25, 0.75, 0.235, 0.805            # Fensteröffnung
    F.wand(0, 1, 0, 1, 0, loecher=[(f0, f1, g0, g1)])
    # Laibungs-Streifen links/rechts liegen mitten im Stein (zwischen den Stoßfugen bei 0.20/0.25 bzw. 0.75/0.80),
    # oben im Sturz, unten in der Fensterbank der Kachel.
    F.nische(f0, f1, g0, g1, 0, -0.22, sl=(0.242, 0.232), sr=(0.758, 0.768), so=(0.808, 0.818), su=(0.232, 0.222))
    F.kasten(0.22, 0.78, 0.805, 0.86, 0, 0.03)             # Sturz
    # Fensterbank: Steinprofil mit leichtem Gefälle nach außen
    st = mat('stein', 'd6cdbd')
    y0, y1, z0, z1, xa, ab = F.Y(0.22), F.Y(0.78), F.Z(0.19), F.Z(0.235), 0.09, 0.015
    F.vieleck([(xa, y0, z0), (xa, y1, z0), (xa, y1, z1 - ab), (xa, y0, z1 - ab)], (1, 0, 0), st)
    F.vieleck([(0, y0, z1), (xa, y0, z1 - ab), (xa, y1, z1 - ab), (0, y1, z1)], (0, 0, 1), st)
    F.vieleck([(0, y0, z0), (xa, y0, z0), (xa, y1, z0), (0, y1, z0)], (0, 0, -1), st)
    for y, s in ((y0, -1), (y1, 1)):
        F.vieleck([(0, y, z0), (xa, y, z0), (xa, y, z1 - ab), (0, y, z1)], (0, s, 0), st)
    # Mittelsprosse des Schiebefensters, 0.03 vor dem Glas (die Enden stoßen an die Laibung)
    F.kasten(f0, f1, 0.508, 0.533, -0.22, -0.19, 'vou', mat('metall', 'e9e5da'))
    if b:
        # Fenster-Klimagerät unten im Fenster: 0.6 breit, 0.38 hoch, ragt 0.3 vor die Wand
        ge, gi, bl = mat('matt', 'c9c6bd'), mat('matt', '77746c'), mat('matt', 'dcd9d0')
        za, zb, ya, yb = z1, z1 + 0.38, -0.30, 0.30
        F.kiste(-0.19, 0.30, ya, yb, za, zb, ge, 'vlro')
        F.kiste(0.0, 0.30, ya, yb, za, zb, ge, 'u')          # Unterseite nur vor der Wand (dahinter liegt sie auf)
        for k in range(4):                                    # Gitterlinien vorn
            z = za + 0.075 + k * 0.062
            F.kiste(0.30, 0.312, ya + 0.05, yb - 0.05, z, z + 0.026, gi, 'vlrou')
        for ua, ub in ((f0, F.U(ya)), (F.U(yb), f1)):         # Blenden neben dem Gerät (Faltwände)
            F.wand(ua, ub, g0, F.V(zb), -0.19, material=bl)
    return F.fertig()


def feld_sandstein(name, b):
    """Heller Stein: Rahmung 0.06 vor der Wand, Fensterpaar 0.25 dahinter, zwei Gesimsbänder 0.10 vor der Wand."""
    F = Feld(name, 'sandstein')
    r0, r1, s0, s1 = 0.14, 0.86, 0.18, 0.845             # Rahmung (oben überdeckt das Band die letzten 0.005)
    g0, g1 = 0.21, 0.81
    fenster = [(0.18, 0.47), (0.53, 0.82)]
    xr, xg = 0.06, 0.06 - 0.25
    F.wand(0, 1, 0, 1, 0, loecher=[(r0, r1, s0, s1)])
    F.wand(r0, r1, s0, s1, xr, loecher=[(a, c, g0, g1) for a, c in fenster])
    F.seite(r0, s0, s1, 0, xr, -1, (r0 + 0.003, r0 + 0.013))
    F.seite(r1, s0, s1, 0, xr, +1, (r1 - 0.003, r1 - 0.013))
    F.kasten(0.12, 0.88, 0.14, 0.18, 0, 0.10)              # unteres Band
    F.kasten(0.12, 0.88, 0.845, 0.88, 0, 0.10)             # oberes Band
    rahmen = mat('metall', '3a3f44')
    for a, c in fenster:
        F.nische(a, c, g0, g1, xr, xg, sl=(a - 0.003, a - 0.013), sr=(c + 0.003, c + 0.013), so=(g1 + 0.003, g1 + 0.013), su=(g0 - 0.003, g0 - 0.013))
        F.kasten(a, c, 0.5, 0.525, xg, xg + 0.03, 'vou', rahmen)      # Kämpfer zwischen den Flügeln
    if b:
        # Schmiedeeiserner Blumenkorb vor dem linken Fenster, darin ein Kasten mit Grün
        ei, kast, gruen = mat('metall', '1a1b1c'), mat('matt', '8a5a3c'), mat('matt', '4f7a3a')
        a, c = fenster[0]
        ya, yb = F.Y(a) - 0.04, F.Y(c) + 0.04
        zb, zo, xv = F.Z(g0) - 0.03, F.Z(g0) + 0.33, 0.31
        F.kiste(xr, xv, ya, yb, zb - 0.025, zb, ei, 'vlrou')          # Bodenblech
        F.stab((xv - 0.015, ya, zo), (xv - 0.015, yb, zo), 0.017, ei, vorn=(1, 0, 1), kappen=True)    # Handlauf vorn
        for y in (ya + 0.015, yb - 0.015):
            F.stab((xr, y, zo), (xv - 0.015, y, zo), 0.017, ei, vorn=(0, 0, 1))              # Handlauf seitlich
        for k in range(5):
            y = ya + 0.015 + (yb - ya - 0.03) * k / 4
            F.stab((xv - 0.015, y, zb), (xv - 0.015, y, zo), 0.013, ei, hinten=False)
        F.kiste(xr, xv - 0.05, ya + 0.07, yb - 0.07, zb, zb + 0.15, kast, 'vlr')
        F.kiste(xr, xv - 0.05, ya + 0.07, yb - 0.07, zb, zb + 0.15, gruen, 'o')
    return F.fertig()


def feld_glas(name, b):
    """Vorhangfassade: Glas und Brüstung auf x = 0, Pfosten 0.12 und Riegel 0.06 davor."""
    F = Feld(name, 'glas')
    p0, p1 = 0.022, 0.978
    for u0, u1, kante, ny, st in ((0, p0, p0, +1, (0.016, 0.006)), (p1, 1, p1, -1, (0.984, 0.994))):
        F.wand(u0, u1, 0, 1, 0.12)                          # Pfosten vorn
        F.seite(kante, 0, 1, 0, 0.12, ny, st)               # Pfosten innen (außen schließt das Nachbarfeld an)
    F.kasten(p0, p1, 0.271, 0.285, 0, 0.06, 'vou')          # Riegel über der Brüstung
    if not b:
        F.wand(p0, p1, 0, 1, 0)
    else:
        # Lüftungsflügel: zweiter Riegel, darüber ist die Scheibe unten 0.10 ausgestellt (oben angeschlagen)
        q0, q1, xa = 0.716, 0.730, 0.10
        F.wand(p0, p1, 0, q0, 0)
        riegel = (0.271, 0.285)                             # der zweite Riegel trägt das Bild des gemalten Riegels
        F.decke(q0, p0, p1, 0, 0.06, -1, (0.274, 0.282))
        F.wand(p0, p1, q0, q1, 0.06, uv=(p0, p1, riegel[0], riegel[1]))
        F.decke(q1, p0, p1, 0.06, xa, -1, (0.274, 0.282))   # Unterkante des Flügels
        ya, yb = F.Y(p0), F.Y(p1)
        F.vieleck([(xa, ya, F.Z(q1)), (xa, yb, F.Z(q1)), (0, yb, F.fh), (0, ya, F.fh)], (1, 0, 0.1), F.K,
                  [(p0, q1), (p1, q1), (p1, 1), (p0, 1)])
    return F.fertig()


def feld_raster(name, b):
    """Stahlraster: Glas 0.10 zurück, Brüstung auf x = 0, Stahlschwerter 0.25 und Riegel 0.05 davor."""
    F = Feld(name, 'raster')
    s0, s1, r0, r1, xg, xs = 0.075, 0.925, 0.31, 0.33, -0.10, 0.25
    oben = 0.70 if b else 1.0                                # _b: Sonnenschutz im oberen Drittel
    F.wand(s0, s1, 0, r0, 0)                                 # Brüstung
    F.wand(s0, s1, r1, oben, xg)                             # Glas
    F.wand(s0, s1, r0, r1, 0.05)                             # Riegel vorn
    F.decke(r0, s0, s1, 0, 0.05, -1, (0.314, 0.322))
    F.decke(r1, s0, s1, xg, 0.05, +1, (0.326, 0.318))
    xo = xg                                                  # Tiefe der vordersten Fläche am oberen Feldrand
    if b:
        ro = mat('matt', 'aaa69b')
        xo = xg + 0.04
        F.wand(s0, s1, oben, 1, xo, material=ro)
        F.decke(oben, s0, s1, xg, xo, -1, material=ro)
    # Untersicht der Brüstung des nächsten Stockwerks: dort springt die Fassade von der Glasebene auf x = 0 vor.
    F.decke(1, s0, s1, xo, 0, -1, (0.012, 0.022))
    H = F.fh
    for u0, u1, kante, ny, st in ((0, s0, s0, +1, (0.044, 0.034)), (s1, 1, s1, -1, (0.956, 0.966))):
        F.wand(u0, u1, 0, 1, xs)                             # Schwert vorn
        # Innenseite: L-förmig (unten bis zur Brüstung, oben bis zum Glas), von Hand ohne T-Stöße zerlegt
        y = F.Y(kante)
        P = {'a': (0, 0), 'b': (xs, 0), 'c': (xs, 1), 'd': (xg, 1), 'e': (xg, r1), 'f': (0, r1), 'g': (0, r0)}
        for t in ('abg', 'gbf', 'fbc', 'fcd', 'fde'):
            F.vieleck([(P[k][0], y, P[k][1] * H) for k in t], (0, ny, 0), F.K,
                      [(st[0] + (st[1] - st[0]) * (xs - P[k][0]) / (xs - xg), P[k][1]) for k in t])
    return F.fertig()


def feld_beton(name, b):
    """Beton mit Fensterband: Band 0.30 zurück (nur obere und untere Laibung), Fensterbank-Kante 0.05 vor der Wand."""
    F = Feld(name, 'beton')
    k0, k1, g1, xg = 0.28, 0.30, 0.73, -0.30
    F.wand(0, 1, g1, 1, 0)                                   # Wand über dem Band
    F.wand(0, 1, 0, k0, 0)                                   # Wand unter dem Band
    F.wand(0, 1, k0, k1, 0.05)                               # Fensterbank-Kante
    F.decke(k0, 0, 1, 0, 0.05, -1, (0.283, 0.293))
    F.decke(k1, 0, 1, xg, 0.05, +1, (0.297, 0.287))          # Oberseite = untere Laibung
    F.decke(g1, 0, 1, xg, 0, -1, (0.733, 0.743))             # obere Laibung
    F.wand(0, 1, k1, g1, xg)                                 # Glasband
    pf = mat('metall', '26292d')
    xp = xg + 0.10
    F.kasten(0.488, 0.512, k1, g1, xg, xp, 'vlr', pf)        # Mittelpfosten
    if not b:
        F.kasten(0, 0.012, k1, g1, xg, xp, 'vr', pf)         # halbe Pfosten an den Feldrändern (der Nachbar ergänzt)
        F.kasten(0.988, 1, k1, g1, xg, xp, 'vl', pf)
    else:
        # Betonpfeiler an beiden Rändern, 0.08 vor der Wand über die ganze Höhe, als aufgesetzte Teile vor der
        # durchlaufenden Wand. Vor dem Fensterband zeigt die Kachel Glas, darum tragen die Pfeiler überall den Beton
        # aus dem oberen Kachelviertel (v 0.75..1), je halbe Höhe einmal: ihre Schalungsfugen liegen so auf jeder
        # zweiten Fuge der Wand.
        xp = 0.08
        for u0, u1, innen, aussen, ny, st in ((0, 0.06, 0.06, 0, +1, (0.034, 0.024)), (0.94, 1, 0.94, 1, -1, (0.966, 0.976))):
            flanken = [(innen, ny)] + ([(aussen, -ny)] if PFEILER_GESCHLOSSEN else [])
            for va, vb in ((0, 0.5), (0.5, 1)):
                F.wand(u0, u1, va, vb, xp, uv=(u0, u1, 0.75, 1.0))
                for kante, n in flanken:
                    F.seite(kante, va, vb, 0, xp, n, st, vv=(0.75, 1.0))
            for kante, n in flanken:                         # Flanke in der Tiefe des Fensterbands (Fugen wie vorn)
                F.seite(kante, k1, g1, xg, 0, n, (st[1], 2 * st[1] - st[0]), vv=(0.7333, 0.9483))
            if PFEILER_GESCHLOSSEN:
                F.decke(1, u0, u1, 0, xp, +1, (0.985, 0.975))
                F.decke(0, u0, u1, 0, xp, -1, (0.015, 0.025))
    return F.fertig()


def feld_deko(name, b):
    """Art déco: Pfeiler auf x = 0, Mittelfeld 0.25 zurück, Fenster darin nochmals 0.15, Rippen-Relief in der Brüstung."""
    F = Feld(name, 'deko')
    m0, m1, xm, xf = 0.2, 0.8, -0.25, -0.40
    f0, f1, g0, g1 = 0.22, 0.78, 0.32, 0.90
    F.wand(0, m0, 0, 1, 0)                                   # Pfeiler
    F.wand(m1, 1, 0, 1, 0)
    F.seite(m0, 0, 1, xm, 0, +1, (0.199, 0.191))             # Pfeilerflanken (Farbe der Kantenleiste)
    F.seite(m1, 0, 1, xm, 0, -1, (0.801, 0.809))
    F.wand(m0, m1, 0, 1, xm, loecher=[(f0, f1, g0, g1)])     # Mittelfeld
    F.nische(f0, f1, g0, g1, xm, xf, sl=(0.216, 0.206), sr=(0.784, 0.794), so=(0.904, 0.914), su=(0.316, 0.306))
    dunkel = mat('metall', '22252a')
    F.kasten(0.49, 0.51, g0, g1, xf, xf + 0.05, 'vlr', dunkel)   # Mittelpfosten zwischen den Scheiben
    for n in range(5):                                       # Rippen der Brüstung, 0.04 vor dem Mittelfeld
        u = 0.24 + n * 0.11
        F.kasten(u, u + 0.07, 0.08, 0.28, xm, xm + 0.04)
    if b:
        F.kasten(m0, m1, 0.93, 1.0, xm, xm + 0.04, 'vou')    # Fries über dem Fenster (trägt die gemalten Rippen)
        F.kasten(m0, m1, 0.30, 0.32, xm, xm + 0.06, 'vou', mat('stein', 'a89f8a'))   # Fensterbank
        F.kasten(f0, f1, 0.70, 0.714, xf, xf + 0.03, 'vou', dunkel)                  # Kämpfer
    return F.fertig()


# ------------------------------------------------------------------------------------------------ Gesimse

def _profilband(N, profil, material, y0=-0.5, y1=0.5):
    """Zieht ein Profil [(x, z)] (von unten an der Wand nach oben außen herum) über die Breite; Enden bleiben offen."""
    laenge = [0.0]
    for a, c in zip(profil, profil[1:]):
        laenge.append(laenge[-1] + math.hypot(c[0] - a[0], c[1] - a[1]))
    for k in range(len(profil) - 1):
        (xa, za), (xb, zb) = profil[k], profil[k + 1]
        va, vb = laenge[k] / laenge[-1], laenge[k + 1] / laenge[-1]
        N.vieleck([(xa, y0, za), (xa, y1, za), (xb, y1, zb), (xb, y0, zb)], (zb - za, 0, xa - xb), material,
                  [(0, va), (1, va), (1, vb), (0, vb)])


def gesims_a():
    """Klassisches Kranzgesims, 1 m breit: Architrav, Zahnschnitt, weit ausladende Platte mit Kehle."""
    N = Netz('gesims_a')
    ton = mat('ton', 'ffffff')
    profil = [(0, -0.90), (0.05, -0.90), (0.05, -0.76), (0.09, -0.72), (0.09, -0.46), (0.20, -0.46), (0.20, -0.40),
              (0.36, -0.40), (0.36, -0.22), (0.45, -0.08), (0.45, 0), (0, 0)]
    _profilband(N, profil, ton)
    n, br = 7, 0.085                                        # Zahnschnitt: 7 Blöckchen je Meter, halbe Lücke an den Enden
    for k in range(n):
        y = -0.5 + (k + 0.5) / n
        N.kiste(0.09, 0.17, y - br / 2, y + br / 2, -0.63, -0.46, ton, 'vlru')
    return N.fertig()


def gesims_b():
    """Schlichte Attika-Abdeckung, 1 m breit: Blende und überstehende Blechkappe."""
    N = Netz('gesims_b')
    _profilband(N, [(0, -0.35), (0.04, -0.35), (0.04, -0.11), (0.18, -0.11), (0.18, -0.02), (0.16, 0), (0, 0)], mat('ton', 'ffffff'))
    return N.fertig()


# ------------------------------------------------------------------------------------------------ Dachtechnik

def dachklima():
    """Dach-Klimagerät 2.4 x 1.6 x 1.4: Gehäuse auf Kufen, Lüfter oben, Lamellen an den Längsseiten, Rohre an der Stirn."""
    N = Netz('dachklima')
    ge, du, me, fl = mat('matt', '9a9c9e'), mat('matt', '2b2d30'), mat('metall', '6c7074'), mat('metall', '3c4044')
    x0, x1, yb, z0, z1 = -0.95, 1.20, 0.80, 0.14, 1.20
    for x in (-0.60, 0.85):                                 # Kufen
        N.kiste(x - 0.07, x + 0.07, -0.76, 0.76, 0, z0, me, 'vhlr')
    N.kiste(x0, x1, -yb, yb, z0, z1, ge)                    # Gehäuse
    # Lüfter: Kragen, dunkler Schacht, Nabe, Flügel, Schutzbügel
    mx, hk, hs = 0.18, 1.40, 1.25
    N.dreh([(0.60, z1), (0.60, hk - 0.02), (0.58, hk), (0.52, hk), (0.52, hs, du), (0, hs)], 16, ge, ort=(mx, 0, 0))
    N.dreh([(0.11, hs), (0.11, hs + 0.08), (0, hs + 0.08)], 8, me, ort=(mx, 0, 0))
    for k in range(6):
        w = 2 * PI * k / 6
        e, q = Vector((math.cos(w), math.sin(w), 0)), Vector((-math.sin(w), math.cos(w), 0))
        m = Vector((mx, 0, hs + 0.05))
        N.vieleck([m + e * 0.10 - q * 0.05 + Vector((0, 0, 0.025)), m + e * 0.49 - q * 0.13 + Vector((0, 0, 0.04)),
                   m + e * 0.49 + q * 0.13 - Vector((0, 0, 0.03)), m + e * 0.10 + q * 0.05 - Vector((0, 0, 0.025))], (0, 0, 1), fl)
    for w, z in ((PI / 4, hk + 0.012), (3 * PI / 4, hk + 0.028)):     # zwei Bügel, der zweite liegt auf dem ersten
        e = Vector((math.cos(w), math.sin(w), 0)) * 0.55
        N.stab(Vector((mx, 0, z)) - e, Vector((mx, 0, z)) + e, 0.016, me, vorn=(0, 0, 1))
    # Lamellen an beiden Längsseiten: Sägezahn-Keile, Oberseite fällt nach außen
    la, lb, n, t = x0 + 0.25, x1 - 0.25, 6, 0.07
    for s in (-1, 1):
        for k in range(n):
            zo = 1.02 - k * 0.11
            zu = zo - 0.085
            yi, ya = s * yb, s * (yb + t)
            N.vieleck([(la, yi, zo), (lb, yi, zo), (lb, ya, zu), (la, ya, zu)], (0, s, 1), du)
            N.vieleck([(la, yi, zu), (lb, yi, zu), (lb, ya, zu), (la, ya, zu)], (0, 0, -1), du)
            for x, sx in ((la, -1), (lb, 1)):
                N.vieleck([(x, yi, zo), (x, ya, zu), (x, yi, zu)], (sx, 0, 0), du)
    # Wartungsklappe an der vorderen Stirn
    N.kiste(x1, x1 + 0.025, -0.45, 0.35, 0.34, 1.02, ge, 'vlrou')
    N.kiste(x1 + 0.025, x1 + 0.05, 0.22, 0.27, 0.60, 0.76, me, 'vlrou')
    # Rohranschluss an der hinteren Stirn: Flansch, Bogen nach unten ins Dach; daneben die dünne Kältemittelleitung
    def bogen(yc, zc, r, xk, n):
        ring = lambda f: [f(2 * PI * k / n) for k in range(n)]
        return [ring(lambda w: (x0, yc + r * math.cos(w), zc + r * math.sin(w))),
                ring(lambda w: (xk - r * math.sin(w), yc + r * math.cos(w), zc + r * math.sin(w))),
                ring(lambda w: (xk - r * math.sin(w), yc + r * math.cos(w), 0))]
    N.dreh([(0.165, 0), (0.165, 0.035), (0.115, 0.035)], 8, me, ort=(x0, 0.30, 0.74), achse='-x')
    N.rohr(bogen(0.30, 0.74, 0.115, x0 - 0.135, 8), me)
    N.rohr(bogen(-0.28, 0.52, 0.05, x0 - 0.09, 6), du)
    return N.fertig()


def luefter():
    """Dach-Lüfterhaube (Turbine), 0.7 m hoch: Dachflansch, Hals, drehender Kopf mit schrägen Schaufeln."""
    N = Netz('luefter')
    me = mat('metall', 'b8bcc0')
    N.dreh([(0.28, 0), (0.135, 0.11), (0.135, 0.34), (0.25, 0.41), (0.25, 0.59), (0.12, 0.68), (0, 0.70)], 12, me)
    r, ra, n = 0.25, 0.292, 12                              # Schaufeln: schräge Keile auf dem Kopfring
    for k in range(n):
        w0, w1 = 2 * PI * k / n, 2 * PI * (k + 0.62) / n
        p = lambda w, rad, z: (math.cos(w) * rad, math.sin(w) * rad, z)
        rf = r * math.cos(PI / n) - 0.003                              # Fuß knapp in der Ringfläche
        a0, a1 = p(w0, rf, 0.425), p(w0, rf, 0.575)                      # Fuß vorn
        b0, b1 = p(w1, rf, 0.425), p(w1, rf, 0.575)                      # Fuß hinten
        c0, c1 = p(w1, ra, 0.44), p(w1, ra, 0.56)                        # Schaufelkante außen
        wm = (w0 + w1) / 2
        N.vieleck([a0, c0, c1, a1], (math.cos(wm - 0.6), math.sin(wm - 0.6), 0), me)     # lange schräge Fläche
        N.vieleck([b0, b1, c1, c0], (math.cos(w1 + 1.4), math.sin(w1 + 1.4), 0), me)     # kurze steile Fläche
        N.vieleck([a1, c1, b1], (0, 0, 1), me)
        N.vieleck([a0, b0, c0], (0, 0, -1), me)
    return N.fertig()


# ------------------------------------------------------------------------------------------------ Bau und Prüfung

BAU = {}
for _stil, _fn in (('ziegel', feld_ziegel), ('sandstein', feld_sandstein), ('glas', feld_glas), ('raster', feld_raster),
                   ('beton', feld_beton), ('deko', feld_deko)):
    for _v in 'ab':
        BAU['feld_%s_%s' % (_stil, _v)] = (lambda fn=_fn, nm='feld_%s_%s' % (_stil, _v), bb=(_v == 'b'): fn(nm, bb))
BAU.update(gesims_a=gesims_a, gesims_b=gesims_b, dachklima=dachklima, luefter=luefter)


def pruefe(o):
    """Bricht ab, wenn ein Modell die Vorgaben verletzt (Dreiecke, Feldgrenzen, UV-Bereich der Kachelflächen)."""
    n = dreiecke(o)
    assert n <= OBERGRENZE[o.name], '%s: %d Dreiecke, erlaubt %d' % (o.name, n, OBERGRENZE[o.name])
    me = o.data
    xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zs = [v.co.z for v in me.vertices]
    if o.name.startswith('feld_'):
        bw, fh = MASSE[o.name.split('_')[1]]
        e = 1e-5
        assert min(ys) >= -bw / 2 - e and max(ys) <= bw / 2 + e, o.name + ': ragt seitlich über das Feld'
        assert min(zs) >= -e and max(zs) <= fh + e, o.name + ': ragt oben/unten über das Feld'
        assert min(xs) >= -0.6 - e and max(xs) <= 0.35 + e, o.name + ': zu tief oder zu weit vorn'
        uv = me.uv_layers[0].data
        for p in me.polygons:
            if me.materials[p.material_index].name.startswith('kachel'):
                for li in p.loop_indices:
                    assert -1e-6 <= uv[li].uv.x <= 1 + 1e-6 and -1e-6 <= uv[li].uv.y <= 1 + 1e-6, o.name + ': UV außerhalb 0..1'
    for p in me.polygons:
        assert p.area > 1e-7, o.name + ': entartete Fläche'


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    namen = args[0].split(',') if args else list(BAU)
    ziel = args[1] if len(args) > 1 else ZIEL
    leeren()
    objekte = [BAU[n]() for n in namen]
    for o in objekte:
        pruefe(o)
    exportiere(ziel, objekte)


if __name__ == '__main__':
    main()
