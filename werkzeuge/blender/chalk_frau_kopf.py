"""Entwurf Chalk als Frau: Kopf im gemalten Stil (Baukasten stil_figur.py). Nichts davon geht ins Spiel.

    python3 chalk_frau_kopf.py <ordner> [grau]   # schreibt <ordner>/kopf.npz und Probebilder
Maße in cm wie im Baukasten: Gesicht nach -y, x = linke Seite der Figur.
"""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stil_figur import *

ORDNER = sys.argv[1]; GRAU = len(sys.argv) > 2; os.makedirs(ORDNER, exist_ok=True)
f = Form(schritt=.14 if GRAU else .11); X, Y, Z = f.X, f.Y, f.Z
K = lambda pts, r=.3, mitte=True: f.koerper(pts, r, mitte)

# ---------------------------------------------------------------- große Formen: weiches Herz statt Funkes Block
schaedel = K([(0,-2.1,3.5),(3,-1.9,3.5),(5,-.7,3),(0,-1.8,6.5),(3,-1.5,6.5),(5.2,.2,6),(0,0,9),(3,.4,8.8),(0,4,10.4),(3.5,4.5,9.8),(6,2,6),(6,1.6,2),(6.5,5,2.5),(6.2,6,7),(6,10,3),(4,12,6),(0,13,4),(4,11.6,.5),(0,12.4,0),(0,10,9.6),(3.8,9,8.8),(5.4,8.5,-2.5),(3,9.4,-3.5),(0,9.4,-4)], .9)
gesicht = K([(0,-1.6,3),(4.9,-.9,1.5),(5.5,.5,-2),(4.5,-.8,-5),(2,-1.9,-8.3),(0,-2.1,-8.7),(5.9,4,-2),(5.9,4,2),(4.5,3.2,-6),(0,4,-7)], .6)
braue = K([(0,-2.2,1.8),(0,-2.2,3.4),(1,-2.45,1.6),(3.3,-2.45,2.1),(5,-1.3,1.8),(3,-2.1,3.4),(5.2,-.5,2.2),(0,0,1.5),(3,0,1.5)], .35)
unter = K([(0,-2.45,-3.6),(2.6,-2.2,-2.8),(5.3,-.8,-2.3),(6,1.5,-2.8),(5.5,2,-5),(3.9,-.9,-7.1),(1.7,-2.3,-8.8),(0,-2.55,-9.1),(1.3,-1.7,-9.7),(0,-1.85,-9.85),
    (2.8,.8,-8.9),(0,1.4,-9.4),(5.4,4,-3),(3.4,4,-6),(0,4,-7),(3,1,-1.5)], 1.1)
schnute = K([(0,-2.75,-4.8),(1.8,-2.45,-5),(2.9,-1.6,-5.6),(0,-2.6,-7.4),(1.6,-2.35,-7.3),(0,.5,-5),(3,.5,-6)], .8)
hals = K([(0,.9,-8),(2.6,1.8,-8),(3.4,5,-5.5),(3.4,8,-3),(2,9,-3),(0,9.4,-3),(0,2.2,-22),(3.0,3.4,-22),(4.0,6.5,-22),(3,9.6,-22),(0,10.4,-22)], .7)
sockel = K([(0,1,-13),(3,2.5,-13),(0,9.5,-12),(7,4,-20),(8.5,6,-22),(0,.8,-19),(5,2,-22),(0,11,-22),(5,10,-21)], 1.2)
f.dazu(hals).dazu(schaedel, .9).dazu(gesicht, .6).dazu(unter, 1.3).dazu(schnute, 1.0).dazu(sockel, 1.5).dazu(braue, 1.0)
# ---------------------------------------------------------------- große Augen
hoehle = K([(1.05,-6,0),(2.1,-6,1.1),(3.8,-6,1.35),(5.0,-6,.6),(4.8,-6,-1.1),(3.5,-6,-1.95),(2.0,-6,-1.75),(1.15,-6,-.9),(1.4,-.3,0),(3,.2,1),(4.6,0,.2),(3,0,-1.5)], .3, False)
f.weg(hoehle, .45)
nase = K([(0,-2.2,.9),(.4,-2.15,.9),(0,-3.6,-2.6),(.55,-3.45,-2.75),(1.1,-2.6,-3.2),(0,-3.05,-3.6),(.75,-2.8,-3.6),(0,-1.4,.9),(1.1,-1.4,-3)], .3)
f.dazu(nase, .45)
AC, AR = A(2.95, .42, -.35), 1.92
u_ = (X - AC[0]) / 1.75; bog = np.sqrt(np.clip(1 - u_ ** 2, 0, 1))
def lid(x): return -.45 + .13 * (x - 2.95)
ober = Z - (lid(X) + .92 * bog); unter = (lid(X) - .86 * bog) - Z
schale = smax(f.kugel(AC, AR + .22), X - 4.9, .15)
f.dazu(smax(schale, -ober, .06), .12).dazu(smax(schale, -unter, .06), .12)
f.weg(np.maximum(np.maximum(ober, unter), f.kugel(AC, AR + 1.0)), .05)
# ---------------------------------------------------------------- Ohr, Nasenloch
ohr = K([(5.8,3.4,1.2),(7.1,4.6,2.1),(7.6,6.2,1.2),(6.9,6.0,-1.6),(6.0,4.4,-2.9),(5.4,3.2,-2.2),(5.0,5,0)], .35, False)
f.dazu(ohr, .25).weg(K([(8.3,4.0,.9),(8.3,5.4,1.2),(8.3,5.5,-.9),(8.3,4.3,-1.7),(5.9,4.3,.2),(5.9,5,-.6)], .25, False), .2)
f.weg(K([(.35,-3.2,-4.3),(.95,-2.8,-4.2),(.9,-2.6,-3.55),(.35,-2.9,-3.5)], .08, False), .1)
# ---------------------------------------------------------------- Lippen und offenes Grinsen
MZ = -5.85
zo = MZ + .075 * X ** 2; zu = MZ - 1.05 + .185 * X ** 2; breit = 2.45
lippe = lambda z0, kr, r, y0: np.sqrt((Z - (z0 + kr * X ** 2)) ** 2 + ((Y - (y0 + .15 * X ** 2)) * .8) ** 2) - r * np.clip(1 - (X / 2.9) ** 4, .15, 1)
f.dazu(lippe(MZ + .24, .068, .28, -2.72), .25).dazu(lippe(MZ - 1.34, .17, .38, -2.52), .3)
mund = np.maximum(np.maximum(Z - zo, zu - Z), np.maximum(X - breit, Y - 0.2))
f.weg(mund, .1)
GANZ = np.array(f.f)


def schief(v):
    """Grinsen und Braue: die linke Seite der Figur geht höher."""
    v = v.copy(); x, y, z = v.T
    m = np.exp(-((z + 6.2) / 2.0) ** 2) * (y < 1.5); v[:, 2] += .16 * x * m
    v[:, 2] += .09 * np.clip(x, -5, 5) * np.exp(-((z - 2.3) / 1.0) ** 2) * (y < 1.0)
    return v


V, T = f.netz(glaetten=14); V = schief(V)
m = Malen(V, T, saat=11); x, y, z = V.T; S = m.S; ax = S[:, 0]
# ---------------------------------------------------------------- Haar: Grundkappe
hl = np.interp(Y, [-3, -1.5, 1.5, 3.5, 7, 10, 14], [6.6, 6.2, 4.0, 2.2, 1.6, -2.5, -3.5]) - .085 * X ** 2 * (Y < 2) + .28 * np.sin(X * 2.3) * (Y < 0)
hf = smax(smin(schaedel, gesicht, .5) - .38, (hl - Z) * .7, .3)
kv, kt = f.netz(hf, 6)
teile = {}


def linie2(pts, br, farbe, deck, spiegel=False):
    m.linie([A(*p) for p in pts], br, farbe, deck, spiegel)


# ---------------------------------------------------------------- Haut
def flaeche(ab, mitte, r, weich=.45):
    d = np.linalg.norm((ab - A(*mitte)) / A(*r), axis=1); return stufe(1.25, weich, d)


C = np.broadcast_to(hexf('a96c4c'), V.shape).copy()
C = mix(C, hexf('b37a55'), stufe(2.5, 4.5, z) * stufe(1, -.6, y) * .8)                      # Stirn wärmer und heller
C = mix(C, hexf('a95a48'), flaeche(S, (3.6, -1.8, -3.0), (1.9, 2.0, 1.4)) * .75)             # Wangen
C = mix(C, hexf('a55545'), flaeche(S, (0, -3.9, -3.0), (1.3, 1.2, 1.2)) * .7)                # Nasenspitze
C = mix(C, hexf('b98060'), flaeche(S, (0, -3.0, -.8), (.8, 1.5, 2.2)) * .6)                  # Nasenrücken
C = mix(C, hexf('8c5044'), flaeche(S, (2.95, -1.4, -.2), (2.1, 2.0, 1.55)) * .65)            # Lider
C = mix(C, hexf('5e3550'), flaeche(S, (3.6, -1.3, .75), (1.9, 1.8, .8)) * .55)               # Lidschatten violett
C = mix(C, hexf('9a5a48'), stufe(5.6, 6.2, ax) * stufe(-4, -3, z) * stufe(3, 2, z))          # Ohren
C = mix(C, hexf('94604a'), stufe(-9.5, -12, z) * .7)                                          # Hals
lo_o = stufe(.75, .45, np.abs(z - .16 * x - (MZ + .28 + .068 * x ** 2))) * (ax < 2.75) * (y < -1.2)
lo_u = stufe(.55, .36, np.abs(z - .16 * x - (MZ - 1.30 + .175 * x ** 2))) * (ax < 2.4) * (y < -1.2)
C = mix(C, hexf('7c2440'), lo_o * .9); C = mix(C, hexf('96344e'), lo_u * .85)
innen = (z - .16 * x < MZ + .075 * x ** 2 + .08) & (z - .16 * x > MZ - 1.05 + .185 * x ** 2 - .08) & (ax < 2.45) & (y > -3.0 + .2) & (y < 3) & (m.N[:, 1] < .9)
tief = innen & (y > -2.45 + .12 * x ** 2)
C[tief] = hexf('3a1420')
m.grund(C, tiefe=.12, licht=.14)
# Strichrichtung
sx = np.where(x < 0, -1., 1.)
m.richtung(flaeche(S, (4, -1.5, -3), (2.5, 3, 2.5)), A(.7, .3, .55)); m.richtung(stufe(-4.5, -7, z), A(.5, .2, -.8)); m.richtung(flaeche(S, (0, -3, -1), (1.1, 2, 2.6)), A(.1, -.3, -1))
m.richtung(stufe(-9.5, -11, z), A(.05, .1, -1))
auge_frei = 1 - .85 * flaeche(S, (2.95, -1.5, -.4), (1.9, 2, 1.3)); mundfrei = 1 - np.maximum(lo_o, lo_u) - innen
vorn = stufe(10, 5, y) * auge_frei * np.clip(mundfrei, 0, 1)
m.striche(1300, 1.1, .34, .5, vorn, streu=.075, warm=.022); m.striche(2000, .6, .16, .42, vorn, streu=.08, warm=.024)
m.C = mix(m.C, m.B, .12)
rng = np.random.default_rng(3)


def punkt(px, pz):
    """Punkt auf der Gesichtsfläche unter (x, z) von vorn gesehen."""
    h = m.baum.ray_cast((px, -30, pz), (0, 1, 0)); return np.array(h[0]) if h[0] is not None else A(px, -2, pz)


def strich(xz, br, farbe, deck=.8, spiegel=False, seite=1):
    for s in ((1, -1) if spiegel else (seite,)):
        linie2([punkt(s * px, pz) for px, pz in xz], br, farbe, deck)


# Sommersprossen
for _ in range(55):
    px = rng.uniform(-4.2, 4.2); pz = rng.normal(-2.4, .55)
    h = punkt(px, pz); d = np.linalg.norm(V - h, axis=1); m.C = mix(m.C, hexf('6e3a2e'), stufe(1, .5, d / rng.uniform(.07, .14)) * .55)
# Lidkante oben (kräftig, außen ausgezogen) und unten, Lidfalte
for s in (1, -1):
    ob = [(px, lid(px) + .92 * np.sqrt(max(0, 1 - ((px - AC[0]) / 1.75) ** 2))) for px in np.linspace(1.3, 4.6, 12)]
    strich([(a, b + .06) for a, b in ob] + [(5.15, lid(4.6) + .75)], .2, '1c0d10', .97, seite=s)
    strich([(px, lid(px) - .86 * np.sqrt(max(0, 1 - ((px - AC[0]) / 1.75) ** 2)) - .05) for px in np.linspace(1.6, 4.4, 10)], .09, '4a2026', .7, seite=s)
    strich([(1.6, .95), (2.9, 1.3), (4.4, .95)], .1, '6a332c', .6, seite=s)
# zwei Kreidestriche auf der linken Wange: daran erkennt man Chalk
for dz, farbe in ((-2.55, '35c9bd'), (-3.25, '2fb3ac')):
    strich([(3.0, dz - .35), (4.0, dz), (5.1, dz + .45)], .24, farbe, .95)
# Mundwinkel und Grübchen
strich([(2.4, MZ + .62), (2.95, MZ + 1.02)], .12, '5e2a2a', .8); strich([(2.4, MZ - .25), (2.85, MZ - .05)], .1, '5e2a2a', .7, seite=-1)
teile['haut'] = (V, T, m.C, 'haut')

# ---------------------------------------------------------------- Zähne und Zunge


def platte(oben, unten, tiefe, farbe, n=60):
    xs = np.linspace(-1, 1, n); P = []
    for i, w in enumerate(np.linspace(0, 1, 12)):
        px = xs * (breit - .2); po = oben(px); pu = unten(px); P.append(np.c_[px, tiefe(px, w), po + (pu - po) * w + .16 * px])
    P = np.array(P); I = np.arange(P.size // 3).reshape(12, n); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
    t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; v = P.reshape(-1, 3); c = np.broadcast_to(hexf(farbe), v.shape).copy(); return v, t, c


ob = lambda p: MZ + .075 * p ** 2 + .12; un = lambda p: MZ - 1.05 + .185 * p ** 2
zv, zt, zc = platte(ob, lambda p: np.maximum(ob(p) - .72, un(p)), lambda p, w: -2.6 + .2 * p ** 2 - .15 * np.sin(np.pi * w), 'e9ddd0')
for gx in np.arange(-1.65, 1.7, .66): zc = mix(zc, hexf('b9a394'), np.exp(-((zv[:, 0] - gx) / .045) ** 2) * .75)
zc = mix(zc, hexf('3a1420'), np.exp(-((zv[:, 0] - .0) / .11) ** 2) * stufe(MZ - .1, MZ - .3, zv[:, 2] - .16 * zv[:, 0]) * .9)     # kleine Zahnlücke
teile['zaehne'] = (zv, zt, zc, 'auge')
teile['zunge'] = (*platte(lambda p: np.minimum(un(p) + .42, ob(p)), lambda p: un(p) - .05, lambda p, w: -2.25 + .15 * p ** 2 + .2 * w, 'a34a58'), 'haut')
# ---------------------------------------------------------------- Augen
for s in (1, -1):
    teile['auge%d' % s] = (*auge(AC, AR, s, iris=('5a3418', 'c08436', '26130a'), blick=(.09, -.03), weiss='e6d8cc'), 'auge')
    v_, t_, c_ = teile['auge%d' % s][:3]
    for ox, oz, r in ((.45, .42, .17), (-.4, -.2, .08)):                                    # Glanzlichter
        d = np.hypot(v_[:, 0] - (s * AC[0] + ox), v_[:, 2] - (AC[2] + oz)); c_ = mix(c_, hexf('fff6ea'), stufe(1.3, .7, d / r) * (v_[:, 1] < -.8))
    teile['auge%d' % s] = (v_, t_, c_, 'auge')

# ---------------------------------------------------------------- Brauen: kräftig, mit Schlitz in der linken
for s in (1, -1):
    pts = [(1.0, 1.85), (2.3, 2.62), (3.6, 2.95), (5.2, 2.25)]
    bahn = [punkt(s * px, pz + (.09 * s * px)) + A(0, -.12, 0) for px, pz in pts]
    P, t, c = partie(bahn, A(0, 6, 0), .46, .34, 3 + s, ('22140f', '120a08', '3a241a', '5a3d2c'), spitze=2.4, rillen=3)
    if s == 1:
        weg_ = (P[t][:, :, 0].mean(1) > 3.75) & (P[t][:, :, 0].mean(1) < 4.2); t = t[~weg_]
    teile['braue%d' % s] = (P, t, c, 'braue')
    # Wimpern außen
    for i, (px, hoch) in enumerate(((3.9, .5), (4.35, .35), (4.65, .15))):
        a = punkt(s * px, lid(px) + .92 * np.sqrt(max(0, 1 - ((px - AC[0]) / 1.75) ** 2)))
        teile['wimper%d_%d' % (s, i)] = (*partie([a, a + A(s * .45, -.35, .22 + hoch * .3), a + A(s * .85, -.3, .55 + hoch * .5)], A(0, 6, -3), .15, .09, i, ('140b0b', '0a0505', '221414', '2c1c1c'), spitze=1.2), 'braue')

# ---------------------------------------------------------------- Haare: Kappe, Korkenzieherlocken mit türkisen Spitzen, hoher Puschel
ton = ('231619', '100a0d', '3c262c', '6a4850')
kc = np.broadcast_to(hexf('1d1316'), kv.shape).copy()
kc = mix(kc, hexf('3a262a'), stufe(.0, .5, rausch(kv, 1.6, 4)) * .8)
kc = mix(kc, hexf('553a36'), stufe(-3.5, -5.5, kv[:, 0]) * stufe(7, 4, kv[:, 2]) * .7)      # rechts kurz geschoren
for k_, h_ in enumerate((3.0, 4.3)):
    d = np.abs(kv[:, 2] - (h_ - .2 * (kv[:, 1] - 3))); kc = mix(kc, hexf('a96c4c'), np.exp(-(d / .16) ** 2) * stufe(-4.5, -5.5, kv[:, 0]) * stufe(8, 6, kv[:, 1]))   # rasierte Linien
teile['kappe'] = (kv, kt, kc, 'haar')
MITTE = A(0, 4.5, 3)


def locke(name, leit, ring, windungen, dick, saat, tuerkis=0.):
    g = F.kurve([A(*p) for p in leit], 160); n = len(g); u = np.linspace(0, 1, n); tg = norm(np.gradient(g, axis=0))
    a = norm(np.cross(tg, g - MITTE)); b = np.cross(tg, a); ph = 2 * np.pi * windungen * u + saat
    r = ring * (.35 + .65 * stufe(0, .2, u)) * (1 - .35 * u)
    p = g + (a * np.cos(ph)[:, None] + b * np.sin(ph)[:, None]) * r[:, None]
    P, t, c = partie(list(p[::4]) + [p[-1]], MITTE, dick, dick * 1.1, saat, ton, spitze=3.2, rillen=1.2)
    if tuerkis:
        uu = np.repeat(np.linspace(0, 1, len(P) // 72), 72); c = mix(c, hexf('1f9e98'), stufe(tuerkis - .12, tuerkis + .08, uu)); c = mix(c, hexf('5fd8cb'), stufe(tuerkis + .15, 1, uu) * .7)
    teile[name] = (P, t, c, 'haar')


# Scheitel rechts, die Lockenmasse fällt nach links und hinten
i = 0
for anfang, mitt, ende, ring, w, d, tk in [
    # vorn über der Stirn nach links
    ((-3.2,-1.2,8.2), (0,-3.6,9.6), (4.6,-2.6,6.0), 1.0, 3.2, .78, .72),
    ((-2.8,0,9.4), (1.6,-2.4,11.6), (6.4,-.8,6.8), 1.1, 3.4, .85, 0),
    ((-3,2,10), (2,0,12.6), (7.4,1,5.6), 1.15, 3.5, .9, .7),
    # linke Seite, lang bis unters Kinn
    ((3.5,0,9), (7.6,-.6,4), (7.0,-1.2,-4.5), 1.05, 4.6, .8, .66),
    ((3.5,2,10), (8.6,2.6,3), (7.6,1.2,-7.5), 1.2, 5.0, .85, 0),
    ((3,4,10.5), (8.6,6,2), (7.2,4.6,-8.5), 1.2, 5.0, .85, .7),
    ((2,6,10.5), (7.4,9.6,2), (6.0,8.4,-9), 1.2, 5.0, .9, 0),
    # hinten
    ((0,7,10), (3,13.2,2), (2.6,11.2,-9), 1.2, 5.0, .95, .72),
    ((-1,7,10), (-2,13.8,3), (-2.2,11.8,-7), 1.2, 4.6, .95, 0),
    ((-2.5,7,9), (-6,11,4), (-4.8,9.4,-5), 1.0, 4.2, .85, .68),
    # lose Locke ins Gesicht
    ((1.2,-2.2,8.6), (4.4,-3.8,5.4), (5.5,-2.4,.5), .55, 3.6, .38, .62),
]:
    i += 1; locke('locke%02d' % i, [anfang, mitt, ende], ring, w, d, i * 1.7, tk)
# hoher Puschel mit pinkem Band
KNOTEN = A(-1.0, 6.0, 9.9)
for k_, (dx, dy, dz) in enumerate([(0,0,6.5),(3.4,-1,5),(-3.6,0,4.8),(1.2,3.6,4.8),(-1.4,-3,5.2),(4,2,3),(-4,3,2.8),(1.8,-3.2,4),(0,5,2.2)]):
    e = KNOTEN + A(dx, dy, dz); mt = KNOTEN + A(dx * .45, dy * .45, dz * .75)
    locke('puschel%d' % k_, [tuple(KNOTEN), tuple(mt), tuple(e)], 1.25, 2.4, 1.15, k_ * 2.3, .7 if k_ % 2 == 0 else 0)


def ring_(name, c, R, r, achse, farbe, mat='stoff'):
    a_ = norm(A(*achse)); e1 = norm(np.cross(a_, A(1, 0, 0) if abs(a_[0]) < .9 else A(0, 1, 0))); e2 = np.cross(a_, e1)
    th, ph = np.meshgrid(np.linspace(0, 2 * np.pi, 90), np.linspace(0, 2 * np.pi, 24), indexing='ij'); d = np.cos(th)[..., None] * e1 + np.sin(th)[..., None] * e2
    P = (A(*c) + d * (R + r * np.cos(ph))[..., None] + a_ * (r * np.sin(ph))[..., None]).reshape(-1, 3)
    I = np.arange(90 * 24).reshape(90, 24); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    teile[name] = (P, t, np.broadcast_to(hexf(farbe), P.shape).copy(), mat)


ring_('band', KNOTEN + A(0, 0, .7), 2.3, .62, (-.1, .25, 1), 'e0307e')
for s in (1, -1):
    ring_('creole%d' % s, (s * 6.6, 4.1, -3.9), 1.25, .2, (1, .35 * s, 0), 'e8b13c', 'auge')
ring_('stecker', (7.2, 4.4, -.3), .24, .14, (1, 0, 0), 'f2e2c0', 'auge')

def jung(v):
    v = v.copy(); v[:, 2] += .15 * np.clip(-1.0 - v[:, 2], 0, 8.5) * stufe(8, 4, v[:, 1]); return v


teile = {k: ((jung(v) if not k.startswith(('locke', 'puschel', 'band', 'kappe')) else v), t, c, mat) for k, (v, t, c, mat) in teile.items()}
teile = {k: (v.astype('f'), t, c.astype('f'), mat) for k, (v, t, c, mat) in teile.items()}
np.savez(os.path.join(ORDNER, 'kopf.npz'), **{n + '|' + k: a for n, q in teile.items() for k, a in zip('vtcm', q)})
ans = {'vorn': 0, 'schraeg': 35, 'seite': 90}
zeige(teile, ans, ORDNER, ton=GRAU, brenn=2450, hoehe=-.5, proben=8 if GRAU else 24)
