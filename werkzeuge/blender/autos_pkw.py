"""Fahrzeuge für Lighthaven, Teil 3: Wagen (Grundlage) und die Personenwagen limo, taxi, polizei, gelaende."""
import math
import bpy
from gemeinsam import fuege
from autos_netz import *
from autos_teile import *

class Wagen:
    """Gemeinsames: Räder, Zusammenbau. Unterklassen bauen in form(N, T) Haut (N, mit Glas-Rahmen) und Teile (T)."""
    R, RB, RF, SPUR = 0.36, 0.24, 0.22, 0.74
    ACH = ()                       # (x, Reifenbreite oder None)
    WW = None; FELGE = LACK; KAPPE = CHROM
    RAHMEN = (0.022, 0.012, CHROM)

    def baue(self, name, lod=False):
        self.lod = lod; self.n = 0 if lod else 2
        N, T = Netz(), Netz()
        self.form(N, T)
        if lod:
            for x, b in self.ACH:
                for s in (1, -1):
                    rad(T, x, s, self.SPUR, self.R, b or self.RB, self.RF, lod, self.WW, self.FELGE, self.KAPPE)
        haut = N.objekt(name + '_haut', winkel=48, rahmen=None if lod else self.RAHMEN)
        o = fuege(name, [haut, T.objekt(name + '_teile', winkel=62, hart=(KENNZ,))])
        if not lod:
            self.raeder(o, name)
        return o

    def raeder(self, o, name):
        """Volle Fassung: ein Radnetz je Reifenbreite, als Kinder-Knoten mehrfach benutzt (die GLB speichert es einmal)."""
        netze = {}
        for i, (x, b) in enumerate(self.ACH):
            b = b or self.RB
            if b not in netze:
                R = Netz()
                rad(R, 0, 1, 0, self.R, b, self.RF, False, self.WW, self.FELGE, self.KAPPE, z=0)
                v = R.objekt(name + '_radnetz', winkel=62)
                netze[b] = v.data
                bpy.data.objects.remove(v)
            for k, s in enumerate((1, -1)):
                r = bpy.data.objects.new('%s_rad%d' % (name, 2 * i + k), netze[b])
                bpy.context.scene.collection.objects.link(r)
                r.location = (x, s * self.SPUR, self.R); r.rotation_euler = (0, 0, 0 if s > 0 else math.pi)
                r.parent = o


class Limo(Wagen):
    """Stromlinien-Limousine der 40er: schmale Haube, freistehende Kotflügel-Pontons, Fließheck, Trittbretter."""
    ACH = ((1.40, None), (-1.42, None))
    WW = WEISSW
    KOTFL = LACK; DACH = CREME; TUER = None
    NAEHTE = (0.64, -0.16, -0.90)
    FENSTER = ((0.36, -0.10, 'v'), (-0.22, -0.84, 'h'))
    SCHEIBE_V = (0.46, 0.84); SCHEIBE_H = (-1.62, -0.98)
    RU, BAUCH, MITTE, GURT = .07, .012, .035, CHROM         # Rumpf: Eckradius unten, Bauch, Haubenleiste, Gürtellinie
    RBOEGEN = (); RFEST = (1.5, 1.0, -1.3, -1.8, -2.09); RLOD = (0, 2, 3, 5, 7, 8)
    AFEST = (0.64, -1.2)
    PONTON = (.74, .21, .17, .05, .13, .44)                 # Mitte y, halbe Breite unten/oben, Radien, Bogenradius
    BRETT = (-0.95, 0.75, .74, .17, .31, .39)               # Trittbrett x0, x1, y, halbe Breite, z0, z1
    SV = SH = (-1, 1)
    f_kappe_v = f_kappe_ah = None

    def rumpf_keys(self):
        return [(2.02, .50, .28, .44, .84, .12, .02), (1.75, .52, .40, .40, .92, .14, .05), (1.20, .56, .48, .38, .97, .15, .05),
                (0.80, .70, .69, .36, 1.01, .13, .03), (0.30, .74, .73, .34, 1.03, .12, .02), (-0.95, .74, .73, .34, 1.03, .12, .02),
                (-1.60, .72, .66, .36, .98, .16, .03), (-2.00, .62, .50, .40, .82, .20, .03), (-2.16, .48, .36, .44, .68, .18, .02)]

    def aufbau_keys(self):
        return [(0.84, .66, .62, .96, 1.07, .05, 0), (0.44, .70, .55, .96, 1.47, .17, .04), (-0.30, .71, .56, .96, 1.50, .17, .04),
                (-0.92, .70, .55, .96, 1.41, .17, .04), (-1.45, .64, .51, .92, 1.20, .16, .03), (-1.98, .54, .44, .72, .90, .14, .02)]

    def form(self, N, T):
        lod, n = self.lod, self.n
        sei = (0.55,) if lod else (0.5, 0.86)
        K = [st(x, quer(wu, wo, zb, zt, self.RU, ro, kr, sei, self.BAUCH, n, 0 if lod else self.MITTE)) for x, wu, wo, zb, zt, ro, kr in self.rumpf_keys()]
        self.rumpf = H = Huelle(K, self.RBOEGEN, n=n, ns=len(sei))
        if lod:
            ss = stellen([K[i]['s'] for i in self.RLOD], self.RBOEGEN, 2)
        else:
            ss = stellen([k['s'] for k in K] + list(self.RFEST), self.RBOEGEN, 5, naehte=self.NAEHTE)
        schale(N, H, ss, self.f_rumpf, kv=self.f_kappe_v or LACK, kh=LACK, wv=0.02, wh=0.03, sv=self.SV if not lod else (-1, -.5, .5, 1))
        # Aufbau: Fenster, Dach, Scheiben
        K = [st(x, quer(wu, wo, zb, zt, .02, ro, kr, (0.12, 0.86), 0.0, n, 0 if lod else 0.03)) for x, wu, wo, zb, zt, ro, kr in self.aufbau_keys()]
        self.aufbau = A = Huelle(K, n=n, ns=2)
        fest = [k['s'] for k in K]
        if not lod:
            fest += list(self.AFEST) + [a for f in self.FENSTER for a in f[:2]] + list(self.SCHEIBE_H) + list(self.SCHEIBE_V)
            fest = [x for x in fest if A.k[0]['s'] <= x <= A.k[-1]['s']]
        schale(N, A, stellen(fest), self.f_aufbau, kv=LACK, kh=self.f_kappe_ah or self.DACH, wh=0.02, sh=self.SH)
        # Kotflügel-Pontons und Trittbretter
        for s in (1, -1):
            for vorn in (True, False):
                self.ponton(N, s, vorn)
            if not lod:
                x0, x1, y, w, z0, z1 = self.BRETT
                B = Huelle([st(x, quer(w, w, z0, z1, .02, .03, 0, (), 0, 1), c=(x, s * y, 0)) for x in (x0, x1)], n=1)
                schale(N, B, [x0, x1], lambda m, b, bt, sg: GUMMI if bt <= 1 else self.KOTFL, kv=self.KOTFL, kh=self.KOTFL)
        self.teile(T)

    def ponton(self, N, s, vorn):
        lod = self.lod; n = 0 if lod else 2
        yc, wu, wo, ru, ro, ra = self.PONTON
        spec = self.ponton_keys(vorn)
        if not spec:
            return
        K = [st(x, quer(wu * w, wo * w, zb, zt, ru, ro, 0, (), 0, n), c=(x, s * yc, 0)) for x, zb, zt, w in spec]
        bg = ((self.ACH[0 if vorn else 1][0], ra, self.R),)
        H = Huelle(K, bg, n=n)
        xa, ra, _ = bg[0]
        ss = stellen([K[0]['s'], K[-1]['s']] if lod else [k['s'] for k in K if abs(k['s'] - xa) > ra], bg, 2 if lod else 4)
        kv = None if (lod and not vorn) else self.KOTFL; kh = None if (lod and vorn) else self.KOTFL
        schale(N, H, ss, lambda m, b, bt, sg: INNEN if b <= -max(n, 1) else self.KOTFL, kv=kv, kh=kh, wv=.03, wh=.03)

    def ponton_keys(self, vorn):
        if vorn:
            return [(.55, .36, .41, .8), (.82, .36, .58, 1), (1.10, .36, .86, 1), (1.45, .36, .97, 1), (1.80, .38, .91, 1), (2.06, .40, .78, .95), (2.18, .44, .64, .78)]
        return [(-2.20, .46, .68, .78), (-2.06, .40, .80, .95), (-1.75, .36, .90, 1), (-1.42, .36, .94, 1), (-1.05, .36, .82, 1), (-.80, .36, .54, 1), (-.60, .36, .41, .8)]

    def naht(self, x):
        return any(abs(x - a) < 0.007 for a in self.NAEHTE)

    def f_rumpf(self, m, b, bt, s):
        x, y, z = m
        if b <= -max(self.n, 1):
            return INNEN
        if not self.lod:
            if self.MITTE and bt == 0 and x > 0.9:
                return CHROM                       # Mittelleiste auf der Haube
            if b == 2:
                return self.GURT                   # Gürtellinie
            if -1 <= b <= 1 and self.naht(x):
                return DUNKEL
        if self.TUER and -1 <= b <= (0 if self.lod else 1) and self.NAEHTE[-1] < x < self.NAEHTE[0]:
            return self.TUER
        return LACK

    def f_aufbau(self, m, b, bt, s):
        x, y, z = m
        if b < 1:
            return LACK
        if b == 1:
            for x0, x1, g in self.FENSTER:
                if x1 < x < x0:
                    return GLAS + '#' + g + ('l' if s > 0 else 'r')
            return LACK
        if b >= 4 or (self.lod and b >= 3 and bt == 0):
            for (x0, x1), g in ((self.SCHEIBE_V, 'ws'), (self.SCHEIBE_H, 'hs')):
                if x0 < x < x1:
                    return self.DACH if (bt == 0 and not self.lod) else GLAS + '#' + g
        return self.DACH

    def teile(self, T):
        lod = self.lod; H = self.rumpf
        # Grill: Chromrahmen, dunkle Fläche, dicke Stäbe
        if lod:
            T.quader((2.03, 0, .63), (.06, .40, .30), DUNKEL, ohne='x')
        else:
            G = Huelle([st(x, quer(.22, .19, .47, .82, .07, .10, 0, (), 0, 2)) for x in (1.96, 2.07)], n=2)
            schale(T, G, [1.96, 2.07], lambda m, b, bt, s: CHROM, kv=DUNKEL, wv=-0.01)
        for s in (1, -1):
            lampe(T, (2.17, s * .74, .62), (1, 0, .06), .14, lod=lod)
            lampe(T, (-2.20, s * .74, .58), (-1, 0, .25), .075, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (2.03, s * .42, .54), (1, 0, 0), .045, BLINK, seg=10, tief=.06)
                for x in (0.50, -0.30):
                    griff(T, H, x, .85, s)
        stange(T, 2.22, .92, .40, .15, .10, CHROM, lod, .12, 1)
        stange(T, -2.24, .92, .42, .15, .10, CHROM, lod, .12, -1)
        if lod:
            return
        for k in range(5):
            T.quader((2.075, -0.14 + 0.07 * k, .645), (.03, .034, .31), CHROM, ohne='xz')
        for s in (1, -1):
            for x in (2.25, -2.25):
                dreh(T, (x, s * .30, .42), (0, 0, 1), [(0, .12), (.045, .06), (.045, -.07), (0, -.11)], [CHROM] * 3, seg=6)
        dreh(T, (2.0, 0, .86), (1, 0, .25), [(0, .09), (.022, .04), (.018, -.04), (0, -.06)], [CHROM] * 3, seg=6)
        schild(T, -2.165, .54, False)
        dreh(T, (-2.20, -.45, .27), (-1, 0, 0), [(0, -.02), (.028, 0), (.04, 0), (.04, -.3)], [DUNKEL, CHROM, CHROM], seg=6)


class Taxi(Limo):
    """Aufrechte Stufenheck-Limousine: schwarze Kotflügel, Schachbrett-Band, Dachschild."""
    KOTFL = SCHWARZ; DACH = LACK; WW = None
    FENSTER = ((0.34, -0.12, 'v'), (-0.24, -0.86, 'h'))
    SCHEIBE_V = (0.50, 0.80); SCHEIBE_H = (-1.20, -0.98)
    RUECK = 'stufe'

    def rumpf_keys(self):
        return [(2.02, .50, .28, .44, .86, .12, .02), (1.75, .52, .40, .40, .93, .14, .05), (1.20, .56, .48, .38, .98, .15, .05),
                (0.80, .70, .69, .36, 1.02, .13, .03), (0.30, .74, .73, .34, 1.04, .12, .02), (-1.20, .74, .73, .34, 1.04, .12, .02),
                (-1.80, .73, .70, .36, 1.02, .13, .03), (-2.06, .66, .58, .40, .94, .16, .03), (-2.18, .52, .42, .44, .80, .16, .02)]

    def aufbau_keys(self):
        return [(0.82, .66, .62, .96, 1.07, .05, 0), (0.52, .70, .58, .96, 1.58, .15, .04), (-0.70, .71, .59, .96, 1.60, .15, .04),
                (-0.98, .70, .58, .96, 1.54, .14, .03), (-1.22, .68, .56, .96, 1.08, .06, 0)]

    def teile(self, T):
        super().teile(T)
        # Dachschild: dunkler Kasten, leuchtende Felder vorn und hinten
        n = 1 if self.lod else 2
        S = Huelle([st(x, quer(.34, .31, 1.60, 1.84, .02, .07, 0, (), 0, n)) for x in (-0.36, -0.12)], n=n)
        leucht = lambda m, r, c: 'lichtblinker_ffd23c' if (c == 1 and 2 <= r <= S.K - 4) else DUNKEL
        schale(T, S, [-0.36, -0.12], lambda m, b, bt, s: DUNKEL, kv=leucht, kh=leucht, sv=(-1, -0.86, 0.86, 1), sh=(-1, -0.86, 0.86, 1))
        if self.lod:
            return
        for s in (1, -1):
            flicken(T, self.rumpf, 0.60, -0.88, .74, .86, s, lambda i, k: DUNKEL if (i + k) % 2 else 'matt_f4f0e4', 18, 2)


class Polizei(Limo):
    """Fließheck-Limousine der Lighthaven-Polizei: weiß, Türen und Kotflügel im Marineblau des Präsidiums, goldener Stern,
    Lichtbalken rot und Präsidiumsblau."""
    KOTFL = NAVY; DACH = LACK; TUER = NAVY; WW = None; FELGE = NAVY

    def teile(self, T):
        super().teile(T)
        lod = self.lod
        rot, blau = 'lichtblinker_ff2a22', 'lichtblinker_4f8dff'
        if lod:
            for s, m in ((1, rot), (-1, blau)):
                T.quader((-0.10, s * .30, 1.63), (.24, .44, .13), m)
        else:
            stange(T, -0.10, .52, 1.63, .13, .26, DUNKEL, lod, .03, 1, fm=lambda m: rot if m[1] > .09 else blau if m[1] < -.09 else DUNKEL)
        T.quader((-0.10, 0, 1.54), (.14, .6, .06), DUNKEL, ohne='z')
        if lod:
            return
        for s in (1, -1):
            stern(T, self.rumpf, 0.24, .64, s, .10)
        lampe(T, (0.78, -.76, 1.08), (1, 0, 0), .06, VORN, seg=10, tief=.10)


class Gelaende(Limo):
    """Kantiger Geländewagen: flache Kotflügel, aufrechte Scheibe, helles Hardtop, Reserverad hinten, Dachträger."""
    R, RB, RF, SPUR = 0.42, 0.30, 0.24, 0.80
    ACH = ((1.55, None), (-1.45, None))
    WW = None; FELGE = STAHL
    RAHMEN = (0.022, 0.012, DUNKEL)
    KOTFL = LACK; DACH = CREME; TUER = None
    RU, BAUCH, MITTE, GURT = .05, 0.0, 0.0, LACK
    RBOEGEN = ((-1.45, .52, .42),); RFEST = (1.0,); RLOD = (0, 2, 3, 4, 5)
    NAEHTE = (0.66, -0.02, -0.84)
    FENSTER = ((0.58, 0.04, 'v'), (-0.08, -0.78, 'm'), (-0.90, -1.94, 'h'))
    SCHEIBE_V = (0.70, 0.80); SCHEIBE_H = (9.0, 9.0)
    AFEST = ()
    PONTON = (.80, .20, .19, .03, .06, .52)
    BRETT = (-1.0, 0.62, .80, .15, .42, .50)
    SV = (-1,) + tuple(-.45 + .1 * k for k in range(10)) + (1,)
    SH = (-1, -.78, .78, 1)

    def rumpf_keys(self):
        return [(2.08, .56, .54, .52, 1.06, .06, .01), (1.95, .58, .56, .50, 1.10, .07, .02), (1.0, .60, .58, .50, 1.14, .08, .02),
                (0.80, .84, .82, .48, 1.16, .08, .02), (-2.05, .84, .82, .48, 1.16, .08, .02), (-2.12, .80, .78, .52, 1.12, .07, .01)]

    def aufbau_keys(self):
        return [(0.80, .80, .78, 1.06, 1.17, .04, 0), (0.70, .82, .76, 1.06, 1.86, .10, .03), (-2.04, .82, .76, 1.06, 1.88, .10, .03),
                (-2.12, .80, .74, 1.08, 1.84, .09, .02)]

    def ponton_keys(self, vorn):
        if vorn:
            return [(.55, .48, .53, .8), (.80, .48, .84, 1), (1.0, .48, 1.06, 1), (2.10, .50, 1.08, 1), (2.28, .56, 1.02, .95)]

    def f_kappe_v(self, m, r, c):                  # Kühlergrill: senkrechte Schlitze
        b = r - (self.n + 1)
        if 0 <= b <= 1 and c % 2 == 1 and (self.lod or 1 <= c <= 9):
            return DUNKEL
        return LACK

    def f_kappe_ah(self, m, r, c):                 # Heckscheibe im Hardtop
        b = r - (self.n + 1)
        if c == 1 and b == 1:
            return GLAS + '#hs'
        return self.DACH if b >= 2 else LACK

    def teile(self, T):
        lod, H = self.lod, self.rumpf
        for s in (1, -1):
            lampe(T, (2.12, s * .40, .86), (1, 0, 0), .13, lod=lod)
            lampe(T, (-2.13, s * .70, .80), (-1, 0, 0), .07, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (2.30, s * .80, .88), (1, 0, 0), .05, BLINK, seg=10, tief=.06)
                spiegel(T, 0.74, .80, 1.12, s, arm=.15)
                for x in (0.50, -0.20):
                    griff(T, H, x, 1.0, s)
        stange(T, 2.34, .94, .50, .20, .14, STAHL, lod, .0, 1)
        stange(T, -2.30, .90, .52, .18, .12, STAHL, lod, .0, -1)
        rad(T, -2.27, 1, 0, .38, .24, .22, lod, None, STAHL, LACK, z=1.16, d=(-1, 0, 0))
        T.quader((-2.135, 0, 1.16), (.05, .22, .22), STAHL)
        if lod:
            return
        for s in (1, -1):
            T.quader((-0.75, s * .64, 1.96), (2.5, .05, .05), STAHL)
            for x in (0.35, -1.85):
                T.quader((x, s * .64, 1.92), (.06, .05, .07), STAHL)
        for x in (0.2, -0.75, -1.7):
            T.quader((x, 0, 1.995), (.06, 1.30, .04), STAHL)
        schild(T, -2.125, .70, False)
