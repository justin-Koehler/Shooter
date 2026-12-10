"""Fahrzeuge für Lighthaven, Teil 4: Kastenwagen transporter und der Doppeldecker bus."""
import math
from autos_netz import *
from autos_teile import *
from autos_pkw import Wagen

class Kasten(Wagen):
    """Ein durchgehender Wagenkasten (Lieferwagen, Bus). Die Wand hat Reihen auf festen Höhen HZ; jedes Band zwischen
    zwei Reihen trägt einen Namen (BAND), danach richten sich Farbe, Fenster, Fugen."""
    NB = 3; BAUCH = 0.0; MITTE = 0.0; WV = WH = 0.05; NAEHTE = (); FEST = ()
    SVL = SHL = (-1, -.6, .6, 1)

    def form(self, N, T):
        lod = self.lod; n = self.n = 0 if lod else self.NB
        hz = self.HZ_LOD if lod else self.HZ
        self.band = self.BAND_LOD if lod else self.BAND
        z0, z1 = self.ZW
        sei = [(z - z0) / (z1 - z0) for z in hz]
        K = [st(x, quer(wu, wo, zb, zt, ru, ro, kr, sei, self.BAUCH, n, 0 if lod else self.MITTE)) for x, wu, wo, zb, zt, ru, ro, kr in self.KEYS]
        self.w0 = n + 1
        self.rumpf = H = Huelle(K, self.BOEGEN, n=n, ns=len(sei), sr=n + 2 + hz.index(self.SR[lod]))
        if lod:
            ss = stellen([K[i]['s'] for i in self.KLOD], self.BOEGEN, 2)
        else:
            ss = stellen([k['s'] for k in K] + list(self.FEST), self.BOEGEN, 5, naehte=self.NAEHTE)
        schale(N, H, ss, self.f_seite, kv=self.f_vorn, kh=self.f_hinten, wv=self.WV, wh=self.WH,
               sv=self.SVL if lod else self.SV, sh=self.SHL if lod else self.SH)
        self.teile(T)

    def zone(self, b):
        if b <= -max(self.n, 1):
            return 'boden'
        if b < 0:
            return self.band[0]
        return self.band[b] if b < len(self.band) else 'dach'

    def naht(self, x):
        return any(abs(x - a) < 0.007 for a in self.NAEHTE)


class Transporter(Kasten):
    """Runder Lieferwagen der 50er: kurze Knubbelnase, geteilte Frontscheibe, Schriftfeld in Creme, dunkle Schürze."""
    R, RB, RF, SPUR = 0.38, 0.26, 0.23, 0.80
    ACH = ((1.85, None), (-1.75, None))
    WW = None; FELGE = LACK; KAPPE = CHROM
    RAHMEN = (0.024, 0.012, DUNKEL)
    MITTE = 0.03
    KEYS = [(2.80, .78, .64, .42, .98, .08, .26, .02), (2.60, .90, .80, .40, 1.14, .08, .28, .03), (2.15, .95, .88, .38, 1.30, .08, .30, .03),
            (1.60, .96, .88, .38, 2.30, .08, .34, .04), (-2.70, .96, .88, .38, 2.30, .08, .34, .04), (-2.86, .93, .84, .40, 2.24, .08, .32, .03)]
    KLOD = (0, 2, 3, 5)
    ZW = (.46, 1.96)
    HZ = (.70, 1.18, 1.22, 1.80, 1.84); BAND = ('schuerze', 'lack', 'fuge', 'feld', 'fuge', 'lack')
    HZ_LOD = (.70, 1.18, 1.84); BAND_LOD = ('schuerze', 'lack', 'feld', 'lack')
    SR = {False: 1.18, True: 1.18}
    BOEGEN = ((1.85, .48, .38), (-1.75, .48, .38))
    NAEHTE = (1.56, 0.97, 0.92, -2.45)
    FEST = (2.12, 1.0, 1.52, -0.8)
    SV = (-1, 1)
    SH = (-1, -.84, -.03, .03, .84, 1)

    def f_seite(self, m, b, bt, s):
        x, y, z = m; zn = self.zone(b)
        if zn == 'boden':
            return INNEN
        if zn == 'schuerze':
            return SCHWARZ
        if zn == 'dach':
            if 1.62 < x < 2.12 and b >= len(self.band) + (2 if not self.lod else 0):
                return DUNKEL if (bt == 0 and not self.lod) else GLAS + '#ws'
            return LACK
        if not self.lod and self.naht(x):
            return DUNKEL
        if 1.0 < x < 1.52 and zn in ('fuge', 'feld'):
            return GLAS + '#t' + ('l' if s > 0 else 'r')
        if -2.45 < x < 0.92:
            if zn == 'fuge':
                return DUNKEL
            if zn == 'feld':
                return CREME
        return LACK

    def f_vorn(self, m, r, c):
        zn = self.zone(r - self.w0)
        return SCHWARZ if zn in ('schuerze', 'boden') else LACK

    def f_hinten(self, m, r, c):
        zn = self.zone(r - self.w0)
        if zn in ('schuerze', 'boden'):
            return SCHWARZ
        if not self.lod and c == 2:
            return DUNKEL                          # Spalt zwischen den Hecktüren
        if zn == 'feld' and c in (1, 3) or (self.lod and zn == 'feld' and c == 1):
            return GLAS + '#h' + str(c)
        return LACK

    def teile(self, T):
        lod, H = self.lod, self.rumpf
        if lod:
            T.quader((2.78, 0, .64), (.08, .60, .24), DUNKEL, ohne='x')
        else:
            G = Huelle([st(x, quer(.34, .31, .50, .78, .06, .10, 0, (), 0, 2)) for x in (2.74, 2.84)], n=2)
            schale(T, G, [2.74, 2.84], lambda m, b, bt, s: CHROM, kv=DUNKEL, wv=-0.01)
            for z in (.56, .64, .72):
                T.quader((2.845, 0, z), (.03, .62, .035), CHROM, ohne='xz')
        for s in (1, -1):
            lampe(T, (2.79, s * .55, .80), (1, s * .2, 0), .13, lod=lod)
            lampe(T, (-2.87, s * .78, .74), (-1, 0, 0), .08, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (2.72, s * .78, .66), (1, s * .3, 0), .045, BLINK, seg=10, tief=.06)
                spiegel(T, 1.66, .90, 1.66, s, arm=.12)
                griff(T, H, 1.10, 1.10, s)
        stange(T, 2.84, .92, .42, .16, .10, CHROM, lod, .10, 1)
        stange(T, -2.85, .92, .44, .16, .10, CHROM, lod, .06, -1)
        if not lod:
            schild(T, -2.905, .60, False)


GRUEN = 'metall_1f5a4a'


class Bus(Kasten):
    """Doppeldecker: zwei Fensterbänder, grüne Bänder auf Creme, leuchtende Zielanzeige, Tür rechts vorn."""
    R, RB, RF, SPUR = 0.52, 0.32, 0.30, 0.98
    ACH = ((4.35, 0.32), (-3.55, 0.46))
    WW = None; FELGE = STAHL; KAPPE = CHROM
    RAHMEN = (0.03, 0.015, DUNKEL)
    NB = 2; BAUCH = 0.01; WV = 0.10; WH = 0.08
    KEYS = [(5.88, 1.17, 1.11, .44, 3.98, .10, .40, .03), (5.78, 1.23, 1.18, .42, 4.10, .10, .42, .05), (5.55, 1.25, 1.21, .40, 4.15, .10, .42, .05),
            (-5.70, 1.25, 1.21, .40, 4.15, .10, .42, .05), (-5.84, 1.22, 1.17, .42, 4.10, .10, .42, .05), (-5.90, 1.17, 1.11, .44, 4.0, .10, .40, .03)]
    KLOD = (0, 2, 3, 5)
    ZW = (.50, 3.73)
    HZ = (1.10, 1.16, 1.30, 2.05, 2.18, 2.44, 2.58, 3.36)
    BAND = ('gruen', 'chrom', 'lack', 'fu', 'lack', 'gruen', 'lack', 'fo', 'lack')
    HZ_LOD = (1.16, 1.30, 2.05, 2.18, 2.44, 2.58, 3.36)
    BAND_LOD = ('gruen', 'lack', 'fu', 'lack', 'gruen', 'lack', 'fo', 'lack')
    SR = {False: 1.16, True: 1.16}
    BOEGEN = ((4.35, .62, .52), (-3.55, .62, .52))
    UNTEN = ((4.82, 3.30), (3.18, 1.66), (1.54, 0.02), (-0.10, -1.62), (-1.74, -3.26), (-3.38, -4.90), (-5.02, -5.50))
    OBEN = ((5.50, 4.94),) + UNTEN
    TUER = (5.50, 4.96)
    NAEHTE = (5.23,)
    FEST = tuple(a for f in OBEN for a in f) + TUER
    SV = (-1, -.9, -.55, -.04, .04, .55, .9, 1)
    SH = (-1, -.88, .88, 1)

    def f_seite(self, m, b, bt, s):
        x, y, z = m; zn = self.zone(b)
        if zn == 'boden':
            return INNEN
        if s < 0 and self.TUER[1] < x < self.TUER[0] and zn in ('gruen', 'chrom', 'lack', 'fu') and z < 2.05:
            if not self.lod and self.naht(x):
                return DUNKEL
            return SCHWARZ if zn in ('gruen', 'chrom') else GLAS + '#tuer'
        if zn == 'gruen':
            return GRUEN
        if zn == 'chrom':
            return CHROM
        if zn in ('fu', 'fo'):
            if self.lod:
                return GLAS if -5.5 < x < (5.5 if zn == 'fo' else 5.0) else LACK
            for k, (x0, x1) in enumerate(self.OBEN if zn == 'fo' else self.UNTEN + ((self.TUER,) if s > 0 else ())):
                if x1 < x < x0:
                    return GLAS + '#' + zn + str(k) + ('l' if s > 0 else 'r')
        return LACK

    def f_vorn(self, m, r, c):
        zn = self.zone(r - self.w0); innen = 0 < c < len(self.SVL if self.lod else self.SV) - 2
        mitte = not self.lod and c == 3
        if zn in ('fu', 'fo') and innen:
            return DUNKEL if mitte else GLAS + '#v' + zn
        if zn == 'gruen' and r - self.w0 > 2 and innen:
            return 'lichtblinker_ffcf5a'               # Zielanzeige
        return {'gruen': GRUEN, 'boden': GRUEN, 'chrom': CHROM}.get(zn, LACK)

    def f_hinten(self, m, r, c):
        zn = self.zone(r - self.w0)
        if zn in ('fu', 'fo') and c == 1:
            return GLAS + '#h' + zn
        return {'gruen': GRUEN, 'boden': GRUEN, 'chrom': CHROM}.get(zn, LACK)

    def teile(self, T):
        lod = self.lod
        for s in (1, -1):
            lampe(T, (5.92, s * .84, .78), (1, 0, 0), .15, lod=lod)
            lampe(T, (-5.94, s * .98, .80), (-1, 0, 0), .09, HINTEN, lod=lod, seg=10, tief=.08)
            if not lod:
                lampe(T, (5.90, s * 1.0, .56), (1, 0, 0), .05, BLINK, seg=10, tief=.06)
                T.quader((5.70, s * 1.30, 2.02), (.05, .14, .05), DUNKEL)
                spiegel(T, 5.80, 1.24, 1.96, s, arm=.08, r=.09)
        stange(T, 5.90, 1.18, .46, .22, .12, STAHL, lod, .14, 1)
        stange(T, -5.92, 1.18, .48, .22, .12, STAHL, lod, .14, -1)
        if lod:
            return
        for z in (.62, .74, .86):
            T.quader((5.965, 0, z), (.03, .70, .04), CHROM, ohne='xz')
        for x in (2.0, -2.0):
            T.quader((x, 0, 4.19), (.9, .7, .08), LACK, ohne='z')
        schild(T, -5.985, .62, False)
