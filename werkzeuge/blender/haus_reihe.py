"""Reihenhaus-Generator in der Bausprache der Wache 9 -> modelle/haus_pilot.glb

Aufruf (aus werkzeuge/blender, bpy als Modul):  python3 haus_reihe.py [ziel.glb] [+offen] [+probe]
    +offen  begehbare Variante -> modelle/haus_pilot_offen.glb (offener Ladenbogen, ein Raum im Erdgeschoss)
    +probe  baut zusätzlich ein zweites Haus (10 x 10 m, 3 Geschosse, Putz, andere Saat) ohne Export.

baue(name, breite, tiefe, geschosse, saat, stil) baut ein Londoner Reihenhaus (King's Row) aus den Bauteilen von wache9.py:
dicke klare Formen, runde Kanten, Schmuck gebündelt in einer Achse (Laden-Eingang, Laterne, Erker, Balkon, Giebelfeld),
ruhige Ziegelwand dazwischen, Steine leicht schief. 0.4 m Wände mit echten Öffnungen: jedes Fenster sitzt in einer Laibung.
Erdgeschoss 4.8 m (Laden), Obergeschosse 3.6 / 3.4 / 3.2 m. Seitenwände sind Brandwände (dort stehen Nachbarn):
schlichter Ziegel, nur Eckquader. Blender: z oben, Straße -y, Ursprung Boden-Mitte; alles bleibt in breite x tiefe,
nur vorn darf bis 1.2 m überstehen (Markise, Erker, Laterne), seitlich 0.2 m (Simse, Fallrohr: sie stecken in der Nachbarwand).
"""
import os, sys, math, random

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Matrix
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere
import wache9 as W
from wache9 import Seite, prisma, schneide

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'haus_pilot.glb'))
PI = math.pi
WAND, EG, FUGE, HINTEN = 0.4, 4.8, 0.03, 0.3      # Wand, Erdgeschoss, Rücksprung an den Brandwänden, Rücksprung hinten
ZF, DECKE = 3.7, EG - 0.3                         # Unterkante Ladenschild; Decke des offenen Ladenraums
BOGEN = (3.2, 2.4, 0.7)                           # offener Ladenbogen: Breite, Kämpferhöhe, Stich (Scheitel 3.1 m)
LAEDEN = ['HARGREAVE & SONS', 'MARLOWE TEA ROOMS', 'PEMBERTON BOOKS', 'ASHCOMBE BAKERY', 'HOLLIS & CROWE', 'THE GILDED KETTLE']
STILE = {'backstein': dict(wand=('ziegel', 'a9543c'), laden=['1f5a4a', '7a2a24', '23395e']),
         'putz': dict(wand=('putz', 'ffffff'), laden=['1f5a4a', '7a2a24', '23395e'])}

# Fasen: unter 3.5 cm keine, bis 8 cm eine Stufe, darüber zwei (große Kanten fangen das Licht, kleine kosten nur Dreiecke).
# Achtung: der Import ersetzt W.runde/W.bogen/W.ring für den ganzen Prozess; wache9 nicht im selben Lauf bauen.
# haeuser.py (Bausatz) setzt HR.runde auf die Spielfasen und tauscht W.* nur während des Baus.
_runde, _bogen, _ring = W.runde, W.bogen, W.ring
SPAR = 0              # Sparstufe des Hauses im Bau (baue): 1 knapper Schmuck, 2 dazu schlichte Fenster, Tür, Quader, Geländer


def runde(o, w, seg=2):
    return o if w < 0.035 else _runde(o, w, 2 if w >= 0.08 else 1)


W.runde = runde
W.bogen = bogen = lambda xc, z0, b, zk, stich, n=10: _bogen(xc, z0, b, zk, stich, min(n, 10))   # Bögen mit 10 statt 18 Teilen
W.ring = ring = lambda xc, zk, rx, rz, dick, n=10: _ring(xc, zk, rx, rz, dick, min(n, 10))


def versatz(P, m):
    """Grundriss-Linienzug P [(x, a)] von Wand zu Wand, jede Kante um m nach außen geschoben; Enden wieder auf a = 0."""
    linien = []
    for (x0, a0), (x1, a1) in zip(P, P[1:]):
        dx, da = x1 - x0, a1 - a0; l = math.hypot(dx, da)
        linien.append(((x0 - da / l * m, a0 + dx / l * m), (dx, da)))
    wand = ((0.0, 0.0), (1.0, 0.0))

    def schnitt(A, Bl):
        (p, d), (q, e) = A, Bl
        det = e[0] * d[1] - d[0] * e[1]
        t = (e[0] * (q[1] - p[1]) - e[1] * (q[0] - p[0])) / det
        return (p[0] + t * d[0], p[1] + t * d[1])
    return [schnitt(wand, linien[0])] + [schnitt(a, b) for a, b in zip(linien, linien[1:])] + [schnitt(linien[-1], wand)]


class Fassade(Seite):
    """Seite aus wache9 plus Teil-Ebenen (Erkerseiten), senkrechte Körper, Konsolen, Laden, Erker, Geländer, Gesims."""

    def __init__(self, *a):
        super().__init__(*a); self.kinder = []

    def unter(self, x, a, winkel):
        S = Fassade(0, (0, 0), 0)
        S.M = self.M @ Matrix.Translation((x, -a, 0)) @ Matrix.Rotation(winkel, 4, 'Z')
        self.kinder.append(S); return S

    def flaeche(self, p, q):
        """Teil-Ebene entlang der Grundrisskante p -> q; gibt (Seite, Länge)."""
        return self.unter((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, math.atan2(-(q[1] - p[1]), q[0] - p[0])), math.hypot(q[0] - p[0], q[1] - p[1])

    def fertig(self):
        super().fertig()
        for S in self.kinder:
            S.fertig(); self.teile += S.teile

    def koerper(self, pkt, z0, z1, m, fase=0.0, pkt1=None):
        """Senkrechter Körper aus dem Grundriss pkt [(x, a)]; pkt1 = anderer Grundriss oben (Kragfuß)."""
        p1, n = pkt1 or pkt, len(pkt)
        v = [(x, -a, z0) for x, a in pkt] + [(x, -a, z1) for x, a in p1]
        f = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); me.materials.append(m)
        if fase:
            runde(o, fase)
        self.teile.append(o); return o

    def pfosten(self, x, a, z0, z1, d, winkel, m, fase=0.05):
        o = quader('t', (d, d, z1 - z0), (x, -a, (z0 + z1) / 2), m, 0, (0, 0, winkel)); runde(o, fase); self.teile.append(o); return o

    def knauf(self, x, z, a, r, m):
        o = kugel('t', r, (x, -a, z), m, 1)
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()
        self.teile.append(o); return o

    def konsole(self, x, b, pkt, m, fase=0.04):
        """Kragstein: Profil pkt [(a, z)] quer zur Wand, b breit."""
        o = prisma('t', [(-a, z) for a, z in pkt], -x - b / 2, -x + b / 2, m)
        o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update(); runde(o, fase); self.teile.append(o); return o

    def schrift(self, body, xc, z, a, groesse, m, dicke=0.05):
        bpy.ops.object.text_add(location=(xc, -a, z), rotation=(PI / 2, 0, 0))
        o = bpy.context.active_object
        o.data.body = body; o.data.size = groesse; o.data.align_x = 'CENTER'; o.data.extrude = dicke; o.data.resolution_u = 1
        o.data.offset = groesse * 0.004
        bpy.ops.object.convert(target='MESH'); o.data.materials.append(m)
        self.teile.append(o); return o

    def pyramide(self, x, z, a, r, r2, h, m, fase=0.03):
        """Vierkant-Stumpf (Laterne), Seiten parallel zur Wand."""
        o = zylinder('t', r, h, (x, -a, z), m, 4, 'z', r2); o.rotation_euler = (0, 0, PI / 4); bpy.context.view_layer.update()
        runde(o, fase); self.teile.append(o); return o

    # ---- Bauteile --------------------------------------------------------------------------------------------
    def fenster2(self, xc, z0, b, h, rund=0.0, an=None):
        """wache9-Fenster (Laibung, Kreuz, Sims, Sturz mit großem Schlussstein) plus dicke Steingewände links und rechts.
        SPAR 2: schlichtes Fenster mit dicker Verdachung."""
        x0, x1 = xc - b / 2, xc + b / 2
        if SPAR >= 2:
            self.schlicht(xc, z0, b, h, an)
            self.q(x0 - 0.22, x1 + 0.22, z0 + h, z0 + h + 0.3, -0.03, 0.16, W.STEIN)
            return
        self.fenster(xc, z0, b, h, rund, an, rollo=False)
        zj = z0 + h - rund - (0.3 if rund else 0.0)
        for x in (x0 - 0.14, x1 + 0.14):
            self.q(x - 0.14, x + 0.14, z0, zj, -0.03, 0.09, W.STEIN, 0.04)
        if W.rnd.random() < 0.45:                                                               # Rollo, eine Farbe
            t = W.rnd.uniform(0.2, 0.5) * (h - rund)
            self.q(x0 + 0.12, x1 - 0.12, z0 + h - rund - t, z0 + h - rund - 0.06, -0.24, -0.215, ROLLO)

    def schlicht(self, xc, z0, b, h, an=None):
        """Rückseite: Laibung, heller Rahmen als Kasten hinter dem Glas, Sprosse, Sims."""
        x0, x1 = xc - b / 2, xc + b / 2
        self.loch(x0, x1, z0, z0 + h)
        self.q(x0, x1, z0, z0 + h, -0.3, -0.24, W.CREME)
        an = W.rnd.random() < 0.4 if an is None else an
        self.q(x0 + 0.1, x1 - 0.1, z0 + 0.1, z0 + h - 0.1, -0.24, -0.22, W.LICHT if an else W.GLAS)
        self.q(xc - 0.04, xc + 0.04, z0 + 0.1, z0 + h - 0.1, -0.22, -0.18, W.CREME)
        self.q(x0 - 0.1, x1 + 0.1, z0 - 0.16, z0, -0.3, 0.12, W.STEIN, 0.04)

    def laden(self, L, xe, name, zf=ZF, offen=False, markise=True):
        """Viktorianischer Laden über die ganze Breite: Steinpilaster mit Kragsteinen, Steinsockel, große Schaufenster (licht),
        Eingang 1.3 m tief zurückgesetzt (offen: begehbarer Bogen), tiefes Schildbrett mit Goldschrift, Gesims, Markisen, Laterne."""
        x0, x1, pw, we, de = -L / 2, L / 2, 0.62, 2.0, 1.3
        xa, xb = (xe - BOGEN[0] / 2 - 0.38, xe + BOGEN[0] / 2 + 0.38) if offen else (xe - we / 2, xe + we / 2)
        s = 1 if xe <= 0 else -1                                                                # offen: Laterne auf der breiteren Seite
        self.loch(x0 + pw, x1 - pw, 0, zf)
        for p in (x0, x1 - pw):                                                                 # Pilaster mit Sockel, Kapitell, Kragstein
            self.q(p, p + pw, 0, 0.62, -0.03, 0.3, W.STEIN, 0.06)
            self.q(p + 0.07, p + pw - 0.07, 0.62, zf - 0.3, -0.03, 0.2, W.STEIN, 0.05 if SPAR < 2 else 0.0, schief=0.3)
            self.q(p, p + pw, zf - 0.3, zf - 0.05, -0.03, 0.3, W.STEIN, 0.06)
            if SPAR < 2:
                self.konsole(p + pw / 2, pw - 0.14, [(0, zf - 0.05), (0.3, zf - 0.05), (0.32, zf + 0.15), (0.58, zf + 0.55), (0.58, zf + 0.85), (0, zf + 0.85)], W.STEIN, 0.06)
        self.q(x0 + pw, x1 - pw, zf, zf + 0.85, -0.03, 0.3, LADEN, 0.06)                        # Schildbrett
        for (a, c, d, e) in [(x0 + pw + 0.1, x1 - pw - 0.1, zf + 0.08, zf + 0.13), (x0 + pw + 0.1, x1 - pw - 0.1, zf + 0.72, zf + 0.77),
                             (x0 + pw + 0.1, x0 + pw + 0.15, zf + 0.08, zf + 0.77), (x1 - pw - 0.15, x1 - pw - 0.1, zf + 0.08, zf + 0.77)]:
            self.q(a, c, d, e, 0.28, 0.33, W.GOLD)                                              # Goldleiste ums Schild
        self.schrift(name, (x0 + x1) / 2, zf + 0.22, 0.32, 0.5, W.GOLD)
        self.q(x0, x1, zf + 0.85, zf + 1.1, -0.03, 0.56, W.STEIN, 0.08)                          # Gesims darüber
        for (a, b) in ((x0 + pw, xa), (xb, x1 - pw)):                                           # Schaufenster
            if b - a < 0.6:                                                                     # schmaler Rest (neben dem Bogen): Stein
                if b - a > 0.01:
                    self.q(a, b, 0, zf, -WAND, 0.02, W.STEIN)
                continue
            self.q(a, b, 0, 0.28, -0.38, 0.02, W.STEIN, 0.04)                                 # Steinsockel, darüber Lackfüllung
            self.q(a, b, 0.28, 0.7, -0.36, -0.05, LADEN, 0.03)
            self.q(a, b, 0.7, 0.84, -0.38, 0.1, W.STEIN, 0.04)
            self.q(a, b, 0.84, zf - 0.1, -0.3, -0.27, W.LICHT)
            k = max(1, round((b - a) / 2.4))
            for i in range(k + 1):
                x = a + (b - a) * i / k
                self.q(x - 0.1, x + 0.1, 0.84, zf, -0.36, -0.12, LADEN, 0.03)
            self.q(a, b, 2.85, 2.99, -0.36, -0.14, LADEN, 0.03)
            self.q(a, b, zf - 0.14, zf, -0.36, -0.12, LADEN)
            n = max(2, int((b - a) / 0.6)) if not SPAR else 1                                  # Sprossen im Oberlicht
            for j in range(1, n):
                x = a + (b - a) * j / n
                self.q(x - 0.03, x + 0.03, 2.99, zf - 0.14, -0.29, -0.2, LADEN)
            ma = a + (0.75 if offen and a == xb and s > 0 else 0.08)                             # Platz für die Laterne
            mb = b - (0.75 if offen and b == xa and s < 0 else 0.08)
            if mb - ma > 1.0 and markise:
                self.markise(ma, mb, zf - 0.02, 1.1)
        if offen:
            self.torbogen(xe, zf)
            self.laterne(xe + s * (BOGEN[0] / 2 + 0.5), 2.3, 0.82, 1.4)
            return
        if SPAR >= 2:                                                                           # schlichte Tür im Ladenrahmen
            self.q(xa - 0.1, xb + 0.1, 0, 0.15, -0.4, 0.3, W.STEIN, 0.04)
            self.q(xa, xb, 0.15, zf, -0.4, -0.34, LADEN)
            self.q(xe - 0.55, xe + 0.55, 0.15, 2.75, -0.34, -0.24, LADEN)
            self.q(xe - 0.38, xe + 0.38, 1.05, 2.5, -0.24, -0.22, W.LICHT)
            self.q(xa + 0.12, xb - 0.12, 2.95, zf - 0.2, -0.34, -0.3, W.LICHT)
            self.q(xa, xb, zf - 0.2, zf, -0.36, -0.12, LADEN)
            self.laterne(xe, 2.3, 0.82, 1.4); return
        # Eingang in der Nische: Boden, Stufe, Seiten mit Glas, Decke, Oberlicht, Tür mit Seitenlichtern
        self.q(xa, xb, 0, 0.06, -de - 0.1, 0.0, W.STEIN)
        self.q(xa - 0.1, xb + 0.1, 0, 0.15, -0.05, 0.3, W.STEIN, 0.04)
        for x, s in ((xa, -1), (xb, 1)):
            self.q(min(x, x + 0.16 * s), max(x, x + 0.16 * s), 0, 0.7, -de, -0.1, W.STEIN, 0.03)
            self.q(min(x, x + 0.16 * s), max(x, x + 0.16 * s), 0.7, 3.0, -de, -0.1, LADEN)
            self.q(min(x, x - 0.02 * s), max(x, x - 0.02 * s), 0.9, 2.8, -de + 0.15, -0.25, W.LICHT)
        self.q(xa, xb, 2.95, 3.07, -de, -0.12, LADEN)
        self.q(xa, xb, 3.07, zf - 0.1, -0.3, -0.27, W.LICHT)
        self.q(xa, xb, zf - 0.14, zf, -0.36, -0.12, LADEN)
        self.q(xa, xb, 0.06, 2.95, -de - 0.1, -de, LADEN)
        self.q(xe - 0.55, xe + 0.55, 0.06, 2.7, -de, -de + 0.08, LADEN, 0.03)
        self.q(xe - 0.38, xe + 0.38, 1.05, 2.5, -de + 0.08, -de + 0.1, W.LICHT)
        self.q(xe - 0.45, xe + 0.45, 0.12, 0.4, -de + 0.08, -de + 0.11, W.GOLD, 0.02)
        for x in (xa + 0.12, xe + 0.67):
            self.q(x, x + 0.21, 0.9, 2.8, -de, -de + 0.02, W.LICHT)
        self.zyl(xe + 0.42, 1.3, -de + 0.12, 0.03, 0.2, W.GOLD, 'z', 8, fase=0.02)
        self.laterne(xe, 2.3, 0.82, 1.4)

    def torbogen(self, xc, zf, j=0.38):
        """Offener Ladenbogen ohne Glas und Tür: Steingewände durch die ganze Wand, Zwickel in Ladenfarbe, Steinbogen,
        großer Schlussstein. Nichts ragt in die Öffnung."""
        bw, zk, st = BOGEN; f = 0.05 if SPAR < 2 else 0.0
        xa, xb = xc - bw / 2, xc + bw / 2
        self.q(xa, xb, 0, 0.02, -WAND, 0.18, W.STEIN)                                          # Schwelle, bündig mit dem Raumboden
        for (a, c) in ((xa - j, xa), (xb, xb + j)):
            self.q(a, c, 0, zk, -WAND, 0.18, W.STEIN, f)
        self.q(xa - j - 0.06, xa, zk - 0.3, zk + 0.02, -WAND, 0.26, W.STEIN, f)
        self.q(xb, xb + j + 0.06, zk - 0.3, zk + 0.02, -WAND, 0.26, W.STEIN, f)
        zw = [(xa - j, zk), (xa, zk)] + W.bogenlinie(xc, zk, bw / 2, st, 10, PI, 0)[1:-1] + [(xb, zk), (xb + j, zk), (xb + j, zf), (xa - j, zf)]
        self.prisma(zw, -WAND, -0.05, LADEN)
        self.prisma(W.ring(xc, zk, bw / 2, st, 0.32), -0.05, 0.2, W.STEIN, f)
        self.prisma([(xc - 0.22, zk + st - 0.05), (xc + 0.22, zk + st - 0.05), (xc + 0.32, zk + st + 0.55), (xc - 0.32, zk + st + 0.55)], -0.05, 0.3, W.STEIN, f)

    def markise(self, xa, xb, zt, tief):
        n = max(3, round((xb - xa) / 0.55))
        for i in range(n):
            x0, x1 = xa + (xb - xa) * i / n, xa + (xb - xa) * (i + 1) / n
            o = prisma('t', [(0.0, zt), (-tief, zt - 0.62), (-tief, zt - 0.86), (-tief + 0.06, zt - 0.86), (-tief + 0.06, zt - 0.66), (0.0, zt - 0.08)],
                       -x1, -x0, LADEN if i % 2 == 0 else W.CREME)
            o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update(); self.teile.append(o)

    def laterne(self, x, z, a, g):
        """Übergroße Laterne am Eisenarm unter dem Schild."""
        self.q(x - 0.05, x + 0.05, z + 1.0 * g, z + 1.1 * g, 0.28, a + 0.06, W.DUNKEL, 0.02)
        self.prisma([(x - 0.04, z + 1.0 * g), (x + 0.04, z + 1.0 * g), (x + 0.04, z + 0.85 * g), (x - 0.04, z + 0.85 * g)], a - 0.03, a + 0.03, W.DUNKEL)
        self.pyramide(x, z + 0.73 * g, a, 0.36 * g, 0.07 * g, 0.24 * g, W.DUNKEL, 0.03)
        self.pyramide(x, z + 0.58 * g, a, 0.32 * g, 0.32 * g, 0.07 * g, W.DUNKEL, 0.02)
        self.pyramide(x, z + 0.29 * g, a, 0.21 * g, 0.29 * g, 0.5 * g, LEUCHT, 0.02)
        self.pyramide(x, z + 0.0 * g, a, 0.07 * g, 0.23 * g, 0.12 * g, W.DUNKEL, 0.02)
        self.knauf(x, z + 0.9 * g, a, 0.07 * g, W.GOLD)

    def gelaender(self, P, z, h=1.0):
        """Eisengeländer entlang des Linienzugs P [(x, a)], Pfosten mit Goldknauf."""
        for p, q in zip(P, P[1:]):
            S, w = self.flaeche(p, q)
            S.q(-w / 2, w / 2, z + h - 0.09, z + h, -0.05, 0.05, W.DUNKEL, 0.03)
            if SPAR < 2:                                                                       # Fußleiste; SPAR 2: Stäbe stehen auf der Platte
                S.q(-w / 2, w / 2, z + 0.08, z + 0.15, -0.03, 0.03, W.DUNKEL)
            n = max(2, round(w / (0.34 if SPAR >= 2 else 0.24)))
            for xx in (-w / 2 + w * j / n for j in range(1, n)):
                S.q(xx - 0.025, xx + 0.025, z + (0.15 if SPAR < 2 else 0.0), z + h - 0.09, -0.025, 0.025, W.DUNKEL)
        for i, (x, a) in enumerate(P):
            self.q(x - 0.07, x + 0.07, z, z + h + 0.04, a - 0.07, a + 0.07, W.DUNKEL)
            if 0 < i < len(P) - 1:
                self.knauf(x, z + h + 0.13, a, 0.1, W.GOLD)

    def erker(self, xc, stufen, an, wb=3.6, wf=2.0, d=0.9):
        """Dreiseitiger Steinerker über die Geschosse stufen [z0 .. zn]: Kragfuß, Eckpfosten, Brüstungen mit Spiegeln,
        Fenster 0.14 m tief hinter der Steinfläche, Kranz oben, darauf Eisengeländer (Balkon fürs oberste Geschoss)."""
        P = [(xc - wb / 2, 0.0), (xc - wf / 2, d), (xc + wf / 2, d), (xc + wb / 2, 0.0)]
        z0, zn = stufen[0], stufen[-1]
        zb = z0 + 0.55
        self.koerper(versatz(P, -0.42), z0, zb, W.STEIN, 0.06, versatz(P, 0.06))                # Kragfuß
        self.koerper(versatz(P, -0.14), zb, zn, W.LICHT if an else W.GLAS)                       # Glaskern
        winkel = [math.atan2(-(q[1] - p[1]), q[0] - p[0]) for p, q in zip(P, P[1:])]
        for i, (x, a) in enumerate(P):
            w = winkel[0] if i == 0 else winkel[-1] if i == 3 else (winkel[i - 1] + winkel[i]) / 2
            self.pfosten(x, a, zb, zn, 0.32, w, W.STEIN, 0.06)
        for p, q in zip(P, P[1:]):
            S, w = self.flaeche(p, q)
            fx, ff = w / 2 - 0.17, 0.09
            zs = [z + 0.8 for z in stufen[:-1]]; zt = [z - 0.45 for z in stufen[1:]]
            S.q(-w / 2, w / 2, zb, zs[0], -0.15, 0.0, W.STEIN)
            for k in range(len(zs)):
                S.q(-fx - 0.05, fx + 0.05, zs[k] - 0.1, zs[k] + 0.02, -0.15, 0.12, W.STEIN, 0.035)   # Sims
                S.q(-w / 2, w / 2, zt[k], zs[k + 1] if k + 1 < len(zs) else zn, -0.15, 0.04, W.STEIN, 0.04)
                if k + 1 < len(zs) and fx > 0.4:                                               # Spiegel in der Brüstung
                    S.q(-fx + 0.12, fx - 0.12, stufen[k + 1] + 0.08, zs[k + 1] - 0.22, 0.04, 0.09, W.STEIN, 0.03)
                for (a_, c, e, g) in [(-fx, fx, zs[k], zs[k] + ff), (-fx, fx, zt[k] - ff, zt[k]), (-fx, -fx + ff, zs[k], zt[k]), (fx - ff, fx, zs[k], zt[k])]:
                    S.q(a_, c, e, g, -0.14, -0.07, W.CREME)
                zq = zs[k] + (zt[k] - zs[k]) * 0.64
                S.q(-fx, fx, zq - 0.04, zq + 0.04, -0.14, -0.08, W.CREME)
                if w > 1.6:
                    S.q(-0.04, 0.04, zs[k], zt[k], -0.14, -0.08, W.CREME)
        self.koerper(versatz(P, 0.05), zn, zn + 0.2, W.STEIN, 0.05)                             # Kranz
        self.koerper(versatz(P, 0.16), zn + 0.2, zn + 0.42, W.STEIN, 0.07)
        self.gelaender(versatz(P, 0.06), zn + 0.42)

    def kranz(self, L, z):
        """Hauptgesims ohne seitlichen Überstand (Nachbarn): Fries, zwei dicke Bänder, Kragsteine, Endkonsolen."""
        x0, x1 = -L / 2, L / 2
        self.q(x0, x1, z - 0.32, z, -0.03, 0.12, W.STEIN, 0.05)
        self.q(x0, x1, z, z + 0.28, -0.03, 0.24, W.STEIN, 0.06)
        self.q(x0, x1, z + 0.28, z + 0.75, -0.03, 0.62, W.STEIN, 0.09)
        n = max(2, round((L - 1.4) / 1.8))
        for i in range(n + 1):
            x = x0 + 0.7 + (L - 1.4) * i / n
            self.konsole(x, 0.3, [(0, z + 0.3), (0.5, z + 0.3), (0.5, z + 0.08), (0.24, z - 0.28), (0, z - 0.42)], W.STEIN, 0.04)
        for x in (x0 + 0.3, x1 - 0.3):
            self.konsole(x, 0.5, [(0, z + 0.3), (0.56, z + 0.3), (0.56, z - 0.1), (0.3, z - 0.75), (0, z - 0.95)], W.STEIN, 0.06 if SPAR < 2 else 0.04)

    def ecken(self, L, z0, z1):
        """Eckquader, abwechselnd lang und kurz; jeder Block greift um die Ecke (Seitenwand) und bleibt in der Grundfläche.
        SPAR 2: eine glatte Steinlisene je Ecke."""
        for s in (-1, 1):
            if SPAR >= 2:
                self.q(s * (L / 2 - 0.01) - 0.35 * (1 + s), s * (L / 2 - 0.01) + 0.35 * (1 - s), z0, z1, -0.45, 0.08, W.STEIN, 0.06)
                continue
            z, k = z0, 0
            while z < z1 - 0.25:
                h = min(W.rnd.uniform(0.78, 0.98), z1 - z)
                bf = (0.8 if k % 2 == 0 else 0.5) + W.rnd.uniform(-0.05, 0.05)
                a, c = (L / 2 - 0.01 - bf, L / 2 - 0.01) if s > 0 else (-L / 2 + 0.01, -L / 2 + 0.01 + bf)
                self.q(a, c, z + 0.012, z + h - 0.012, -(0.45 if k % 2 == 0 else 0.75), 0.1 + W.rnd.uniform(0, 0.03), W.STEIN, 0.05, schief=0.4)
                z += h; k += 1


def gesch_hoehen(n):
    """Fußbodenhöhen [0, EG, ...] und Traufe; Obergeschosse werden nach oben niedriger."""
    z = [0.0, EG]
    for i in range(1, n):
        z.append(z[-1] + max(3.0, 3.6 - 0.2 * (i - 1)))
    return z


def _dreiecke():
    return sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)


def baue(name, breite, tiefe, geschosse, saat, stil='backstein', offen=False, erker=None, balkone=(1,), spar=0, achsen=None,
         laden=None, schild=None, ziegel=None, markise=True):
    """Baut ein Reihenhaus, gibt das Wurzelobjekt zurück. breite/tiefe in m, geschosse >= 2 (inkl. Erdgeschoss).
    offen: Laden ohne Glas und Tür in der Hauptachse, dahinter ein Raum (Seiten/Rückseite zu, Decke DECKE, keine Treppe).
    erker: Geschoss, auf dem der Erker als Balkon endet (None: oberstes ab 3 Geschossen, 0: Balkone in den Geschossen balkone).
    spar: 0..2 (SPAR); achsen: Zahl der Fensterachsen; laden: Lackfarbe (hex); schild: Ladenname; ziegel: Ziegelfarbe (hex)."""
    global LADEN, ROLLO, LEUCHT, SPAR
    B, T, n, SPAR = float(breite), float(tiefe), int(geschosse), spar
    rnd = random.Random(saat); W.rnd.seed(saat)
    st = STILE[stil]
    WM = mat('ziegel', ziegel) if ziegel else mat(*st['wand'])
    W.STEIN, W.CREME, W.GOLD = mat('stein', 'ead9b6'), mat('matt', 'f6eedc'), mat('gold', 'f0b93a')
    W.GLAS, W.LICHT, W.DUNKEL = mat('glas', '35607f'), mat('licht', 'ffd28a'), mat('metall', '33373f')
    LADEN, ROLLO, LEUCHT = mat('lack', laden or rnd.choice(st['laden'])), mat('matt', 'f2e3b8'), mat('leucht', 'ffe2a8')
    DACH, TOPF = mat('dach', '4a4b54'), mat('matt', 'c0643a')
    z = gesch_hoehen(n); ZT = z[-1]; ZP = ZT + 1.35                                              # Traufe, Brüstung oben
    posten, stand = {}, [_dreiecke()]

    def buche(was):
        d = _dreiecke(); posten[was] = posten.get(was, 0) + d - stand[0]; stand[0] = d

    teile = []
    Bi, Ti, yi = B - 2 * FUGE, T - HINTEN, -HINTEN / 2                                          # Hauskörper (Schale)
    wand = quader('wand', (Bi, Ti, ZP), (0, yi, ZP / 2), WM)
    schneide(wand, quader('s', (Bi - 2 * WAND, Ti - 2 * WAND, ZP + 4), (0, yi, ZP / 2), None))
    teile.append(quader('dach', (Bi - 2 * WAND, Ti - 2 * WAND, 0.2), (0, yi, ZT + 0.62), DACH))
    V, H = Fassade(0, (0, 0), T / 2), Fassade(PI, (0, 0), T / 2 - HINTEN)
    R, L = Fassade(PI / 2, (0, 0), B / 2 - FUGE), Fassade(-PI / 2, (0, 0), B / 2 - FUGE)
    buche('Schale')

    # ================= Straßenseite =================
    na = achsen or max(2, round((B - 1.4) / 4.2))                                               # Fensterachsen
    achsen = [-(B - 1.4) / 2 + (B - 1.4) * (i + 0.5) / na for i in range(na)]
    ie = na // 2 if na % 2 else rnd.randrange(na)                                               # Hauptachse: Eingang, Erker, Giebel
    if offen:                                                                                   # Bogen samt Gewänden muss zwischen die Pilaster
        assert B >= 5.4, 'offene Variante braucht mindestens 5.4 m Breite'
        g = B / 2 - 0.62 - BOGEN[0] / 2 - 0.38
        achsen[ie] = max(-g, min(g, achsen[ie]))
    xe = achsen[ie]
    V.laden(B, xe, schild or rnd.choice(LAEDEN), offen=offen, markise=markise); buche('Laden')
    m = (n - 1 if n >= 3 else 0) if erker is None else min(erker, n - 1); assert m != 1         # Erker endet auf Geschoss m >= 2
    if m:
        V.erker(xe, z[1:m + 1], rnd.random() < 0.6); buche('Erker')
    for k in ([] if m else balkone):                                                            # Balkone statt Erker
        P = [(xe - 1.3, 0.0), (xe - 1.3, 0.85), (xe + 1.3, 0.85), (xe + 1.3, 0.0)]
        V.koerper(P, z[k] + 0.25, z[k] + 0.47, W.STEIN, 0.06)
        for x in (xe - 1.0, xe + 1.0):
            V.konsole(x, 0.26, [(0, z[k] + 0.25), (0.75, z[k] + 0.25), (0.3, z[k] - 0.2), (0, z[k] - 0.3)], W.STEIN)
        V.gelaender(P, z[k] + 0.47)
    for k in range(1, n):
        oben = k == n - 1
        hk = z[k + 1] - z[k] - 1.1
        for x in achsen:
            if x == xe and k < m:
                continue
            if x == xe and (k == m if m else k in balkone):                                    # Balkontür
                z0 = z[k] + (0.42 if m else 0.47) + 0.03
                V.fenster2(x, z0, 1.4, z[k + 1] - 0.55 - z0, 0.45 if oben else 0.0)
            else:
                V.fenster2(x, z[k] + 0.55, 1.5 if not oben else 1.4, hk, 0.45 if oben else 0.0)
        if 1 < k:
            V.q(-B / 2, B / 2, z[k] - 0.11, z[k] + 0.11, -0.03, 0.15, W.STEIN, 0.06)           # Gurtgesims
    buche('Fenster vorn')
    V.ecken(B, EG, ZT - 0.32)
    V.kranz(B, ZT)
    gb, zk = 4.2, ZP + 0.65                                                                     # Giebelfeld über der Hauptachse
    for (a, c) in ((-B / 2, xe - gb / 2 - 0.4), (xe + gb / 2 + 0.4, B / 2)):                   # Abdeckung, am Giebel unterbrochen
        V.q(a, c, ZP - 0.04, ZP + 0.2, -WAND - 0.08, 0.1, W.STEIN, 0.07)
    V.prisma(W.bogen(xe, ZT + 0.7, gb, zk, 0.75), -WAND, 0.04, WM)
    V.prisma(W.ring(xe, zk, gb / 2, 0.75, 0.3), -WAND - 0.08, 0.16, W.STEIN, 0.06 if SPAR < 2 else 0.0)
    for x in (xe - gb / 2 - 0.15, xe + gb / 2 + 0.15):
        V.q(x - 0.3, x + 0.3, ZT + 0.7, zk + 0.1, -WAND - 0.1, 0.16, W.STEIN, 0.06, schief=0.6)
        V.knauf(x, zk + 0.42, 0.0, 0.3, W.STEIN)
    if not SPAR:                                                                                # Jahresscheibe
        V.zyl(xe, ZP + 0.35, 0.1, 0.62, 0.12, W.STEIN, 'a', 20, fase=0.04)
        V.schrift(rnd.choice(['1868', '1879', '1887', '1894']), xe, ZP + 0.17, 0.2, 0.42, W.GOLD, 0.04)
    buche('Ecken, Gesims, Giebel')

    # ================= Seiten (Brandwände) und Rückseite =================
    # The fire walls show wherever a neighbour is lower or missing: no blank slabs (user, 11 Dec). Dark stone plinth,
    # string courses round from the front, a faded painted advert near the street on one side, a column of small
    # windows at the back, a downpipe. R runs front (-T/2) to back, L back to front.
    SOCKEL, GEIST = mat('stein', '7e776c'), mat('matt', rnd.choice(['b04a32', '2f5a6e', '3e6a44', '8a5a2a']))
    for j, (S, (a, c)) in enumerate(((R, (-T / 2, T / 2 - HINTEN)), (L, (-T / 2 + HINTEN, T / 2)))):
        S.q(a, c, ZP - 0.04, ZP + 0.2, -WAND - 0.05, FUGE, W.STEIN, 0.07)
        S.q(a, c, 0.0, 0.9, -0.03, FUGE, SOCKEL, 0.0)
        for k in range(1, n):
            S.q(a, c, z[k] - 0.1, z[k] + 0.1, -0.03, FUGE, W.STEIN, 0.0)
        vorn, hinten = (a, c) if j == 0 else (c, a)
        d = 1 if j == 0 else -1                                                                 # local x from the front inwards
        for k in range(1, n):
            S.schlicht(hinten - d * 1.9, z[k] + 0.6, 1.1, min(1.7, z[k + 1] - z[k] - 1.2))
        S.zyl(hinten - d * 0.5, ZT / 2, 0.12, 0.08, ZT, W.DUNKEL, 'z', 6, fase=0.01)
        if j == (saat & 1) and n >= 3 and T >= 9:                                               # the painted advert
            w, z0, z1 = min(5.6, T - 4.2), z[1] + 0.5, z[min(n, 4)] - 0.7
            x0 = vorn + d * 1.0; x1 = x0 + d * w; xm = (x0 + x1) / 2
            S.q(min(x0, x1), max(x0, x1), z0, z1, -0.03, 0.045, GEIST)
            S.q(min(x0, x1) + 0.25, max(x0, x1) - 0.25, z0 + 0.25, z0 + 0.4, -0.03, 0.055, mat('matt', 'e6d8b4'))
            S.q(min(x0, x1) + 0.25, max(x0, x1) - 0.25, z1 - 0.4, z1 - 0.25, -0.03, 0.055, mat('matt', 'e6d8b4'))
            wort = rnd.choice(['COCOA', 'SOAP', 'TONIC', 'COFFEE', 'CIGARS', 'HOTEL'])
            S.schrift(wort, xm, (z0 + z1) / 2 - 0.45, 0.06, min(1.6, (z1 - z0) * 0.36, w / len(wort) * 1.5), mat('matt', 'e6d8b4'), 0.005)
    for k in range(1, n):
        for x in (-B / 4, B / 4)[:2 - (SPAR > 0 and B < 12)]:                                  # SPAR, schmal: eine Achse
            H.schlicht(x, z[k] + 0.6, 1.3, min(2.1, z[k + 1] - z[k] - 1.2))
    H.schlicht(-B / 4, 1.1, 1.6, 1.9, True)
    xd = B / 4
    H.loch(xd - 0.6, xd + 0.6, 0.18, 2.6)
    H.q(xd - 0.6, xd + 0.6, 0.18, 2.6, -0.32, -0.26, LADEN, 0.02)
    H.q(xd - 0.8, xd + 0.8, 2.6, 2.92, -0.03, 0.12, W.STEIN, 0.04)
    H.q(xd - 0.8, xd + 0.8, 0, 0.18, -0.4, 0.28, W.STEIN, 0.04)
    H.q(xd + 0.86, xd + 0.94, 2.45, 2.55, 0, 0.2, W.DUNKEL); H.q(xd + 0.76, xd + 1.04, 2.1, 2.45, 0.02, 0.28, LEUCHT, 0.03)
    if SPAR < 2:
        H.q(-B / 2 + FUGE, B / 2 - FUGE, ZT - 0.1, ZT + 0.2, -0.03, 0.2, W.STEIN, 0.05)
    H.q(-B / 2 + FUGE, B / 2 - FUGE, ZP - 0.04, ZP + 0.2, -WAND - 0.05, 0.1, W.STEIN, 0.07)
    H.zyl(B / 2 - 0.8, ZT / 2, 0.15, 0.09, ZT, W.DUNKEL, 'z', 10, fase=0.02)
    H.q(B / 2 - 1.0, B / 2 - 0.6, ZT - 0.45, ZT - 0.1, 0.02, 0.29, W.DUNKEL, 0.04)
    buche('Rueckseite')

    for S in (V, H, R, L):
        S.fertig(); teile += S.teile
        for c in S.schnitte:
            schneide(wand, c)
    teile.insert(0, wand)
    buche('Schnitte')

    # ================= Dach: Schornsteine auf den Brandwänden, Ausstieg =================
    for s in (-1, 1):
        x, y = s * (B / 2 - FUGE - 0.6), -T / 2 + 2.6 + rnd.uniform(0, 0.6)
        teile.append(runde(quader('t', (1.0, 1.9, ZP + 2.4 - ZT), (x, y, (ZP + 2.4 + ZT) / 2), WM), 0.06))
        if not SPAR:
            teile.append(runde(quader('t', (1.14, 2.04, 0.22), (x, y, ZP + 1.95), W.STEIN), 0.06))
        teile.append(runde(quader('t', (1.2, 2.1, 0.26), (x, y, ZP + 2.5), W.STEIN), 0.07))
        for k in ((-1, 0, 1) if not SPAR else (-0.5, 0.5)):
            teile.append(runde(zylinder('t', 0.17, 0.62, (x, y + k * 0.6, ZP + 2.94), TOPF, 8 if SPAR else 10, 'z', 0.13), 0.03))
    if not SPAR:                                                                                # Ausstieg (von der Straße unsichtbar)
        teile.append(runde(quader('t', (1.4, 1.4, 0.7), (-B / 4, 1.5, ZT + 1.05), W.DUNKEL), 0.06))
    # roof clutter for the skyline: a wooden water tank on stilts on the tall houses, else a TV aerial; an AC box
    zd, E = ZT + 0.72, mat('metall', '2a2d33')
    if n >= 5:
        x, y = rnd.uniform(-B / 4, B / 4), rnd.uniform(0.0, T / 2 - HINTEN - 2.6)
        for dx in (-0.8, 0.8):
            for dy in (-0.8, 0.8):
                teile.append(quader('t', (0.16, 0.16, 1.8), (x + dx, y + dy, zd + 0.9), E))
        teile.append(quader('t', (2.1, 2.1, 0.12), (x, y, zd + 1.86), E))
        teile.append(runde(zylinder('t', 1.15, 2.2, (x, y, zd + 3.02), mat('matt', '8a6a48'), 12), 0.05))
        for zz in (2.3, 3.4):
            teile.append(zylinder('t', 1.18, 0.1, (x, y, zd + zz), E, 12))
        teile.append(zylinder('t', 1.28, 0.75, (x, y, zd + 4.48), mat('dach', '4a3a2a'), 12, r2=0.08))
    else:
        x, y = rnd.uniform(-B / 4, B / 4), rnd.uniform(-T / 4, T / 4)
        teile.append(quader('t', (0.07, 0.07, 3.2), (x, y, zd + 1.6), E))
        for h, l in ((2.4, 1.6), (2.9, 1.1), (3.15, 0.7)):
            teile.append(quader('t', (l, 0.05, 0.05), (x, y, zd + h), E))
    x, y = rnd.uniform(-B / 2 + 2.0, B / 2 - 2.0), -T / 2 + 1.6
    teile.append(runde(quader('t', (1.2, 0.8, 0.7), (x, y, zd + 0.35), mat('metall', 'b9bdc2')), 0.05))
    buche('Dach')

    if offen:                                                                                   # Ladenraum: Holzboden, Decke, helle Wände
        xi, ya, yb = B / 2 - FUGE - WAND, -T / 2 + WAND, T / 2 - HINTEN - WAND
        for (g, p, m) in [((2 * xi, yb - ya, 0.02), (0, (ya + yb) / 2, 0.01), mat('matt', '7a5536')),
                          ((2 * xi, yb - ya, EG - DECKE), (0, (ya + yb) / 2, (EG + DECKE) / 2), W.CREME),
                          ((2 * xi, 0.02, DECKE), (0, yb - 0.01, DECKE / 2), W.CREME),
                          ((0.02, yb - ya, DECKE), (-xi + 0.01, (ya + yb) / 2, DECKE / 2), W.CREME),
                          ((0.02, yb - ya, DECKE), (xi - 0.01, (ya + yb) / 2, DECKE / 2), W.CREME),
                          ((2 * xi, 0.02, DECKE - ZF), (0, ya + 0.01, (ZF + DECKE) / 2), W.CREME)]:
            teile.append(quader('t', g, p, m))
        bw, zk, st = BOGEN                                                                      # Spiel: X = x, Y = z (hoch), Z = -y (Straße)
        print('Öffnung (Spiel X/Y/Z): X %.2f..%.2f, Y 0..%.2f gerade, Bogen-Scheitel %.2f (Halbellipse rx %.2f ry %.2f um Y %.2f), '
              'Z %.2f (Laibung innen) .. %.2f (Fassade) .. %.2f (Gewände vorn)' % (xe - bw / 2, xe + bw / 2, zk, zk + st, bw / 2, st, zk, T / 2 - WAND, T / 2, T / 2 + 0.18))
        print('Raum (Spiel X/Y/Z): X %.2f..%.2f, Y 0.02..%.2f, Z %.2f..%.2f' % (-xi + 0.02, xi - 0.02, DECKE, -(yb - 0.02), -ya))
        buche('Ladenraum')
    o = fuege(name, teile)
    xs, ys, zs = zip(*[v.co[:] for v in o.data.vertices])
    assert max(map(abs, xs)) <= B / 2 + 0.21 and min(ys) >= -T / 2 - 1.2 and max(ys) <= T / 2 + 0.005 and min(zs) >= -0.005, \
        ('Grundfläche verlassen', min(xs), max(xs), min(ys), max(ys), min(zs))
    print('%s: %d Dreiecke, %d Materialien, Traufe %.1f m, Brüstung %.1f m' % (name, _dreiecke_o(o), len(o.data.materials), ZT, ZP))
    for k, v in posten.items():
        print('   %-22s %6d' % (k, v))
    return o


def _dreiecke_o(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


if __name__ == '__main__':
    offen = '+offen' in sys.argv
    ziel = next((a for a in sys.argv[1:] if a.endswith('.glb')), ZIEL.replace('.glb', '_offen.glb') if offen else ZIEL)
    leeren()
    pilot = baue('reihe_pilot_offen' if offen else 'reihe_pilot', 14.0, 12.0, 4, 2, 'backstein', offen)
    if '+probe' in sys.argv:
        probe = baue('reihe_probe', 10.0, 10.0, 3, 3, 'putz')
        probe.location.x = 15
        bpy.data.objects.remove(probe, do_unlink=True)
    exportiere(ziel, [pilot])
