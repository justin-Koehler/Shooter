"""Chalk als Frau: Kopf im gemalten Stil (Baukasten stil_figur.py).

    python3 chalk_frau_kopf.py <ordner> [grau]   # schreibt <ordner>/kopf.npz und Probebilder
Maße in cm wie im Baukasten: Gesicht nach -y, x = linke Seite der Figur.
"""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stil_figur import *
from chalk_frau_mimik import MZ, AUGE

ORDNER = sys.argv[1]; GRAU = len(sys.argv) > 2; os.makedirs(ORDNER, exist_ok=True)
f = Form(schritt=.13 if GRAU else .1, kasten=(11.5, -7, 15, -22, 11.5)); X, Y, Z = f.X, f.Y, f.Z
K = lambda pts, r=.3, mitte=True: f.koerper(pts, r, mitte)


def kapsel(g, a, b, r1, r2):
    a, b = np.array(a, 'f'), np.array(b, 'f'); d = b - a
    px, py, pz = g.X - a[0], g.Y - a[1], g.Z - a[2]
    t = np.clip((px * d[0] + py * d[1] + pz * d[2]) / (d @ d), 0, 1)
    return np.sqrt((px - t * d[0]) ** 2 + (py - t * d[1]) ** 2 + (pz - t * d[2]) ** 2) - (r1 + (r2 - r1) * t)


def ei(g, c, r):
    px, py, pz = g.X - c[0], g.Y - c[1], g.Z - c[2]
    k0 = np.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2); k1 = np.sqrt((px / r[0] ** 2) ** 2 + (py / r[1] ** 2) ** 2 + (pz / r[2] ** 2) ** 2)
    return (k0 * (k0 - 1) / np.maximum(k1, 1e-6)).astype('f')


def kette(g, pts, r):
    s = None
    for a, b in zip(pts[:-1], pts[1:]):
        d = kapsel(g, a, b, r, r); s = d if s is None else np.minimum(s, d)
    return s


# ---------------------------------------------------------------- große Formen: Schädel, Stirn, herzförmiges Gesicht
schaedel = K([(0,-1.0,4),(3,-.8,4),(5,.2,3),(0,-.8,7),(3,-.4,7),(5.2,.8,6),(0,.6,9.2),(3,1,9),(0,4,10.4),(3.5,4.5,9.8),(6,2,6),(6,1.8,2),(6.4,5,2.5),(6.2,6,7),(6,10,3),(4,12,6),(0,13,4),(4,11.6,.5),(0,12.4,0),(0,10,9.6),(3.8,9,8.8),(5.4,8.5,-2.5),(3,9.4,-3.5),(0,9.4,-4)], .9)
stirn = K([(0,-1.75,2.4),(2.8,-1.5,2.6),(4.7,-.45,2.4),(0,-2.0,4.4),(2.8,-1.68,4.4),(4.9,-.3,4.4),(0,-1.55,6.6),(2.8,-1.2,6.5),(0,.2,8.4),(5.4,1.2,2),(5,1.5,5.5),(0,3,1),(4,3,1)], 1.1)
gesicht = K([(0,-1.4,.8),(4.6,-.8,.8),(5.6,1.5,-.6),(4.6,-1.3,-2.3),(5.0,.3,-2.5),(5.6,2.8,-2.4),(3.0,-1.95,-4.4),(4.1,-.4,-4.7),(0,-2.35,-4.6),(1.7,-2.2,-4.8),(0,-2.2,-7.4),(1.5,-1.95,-7.6),(4.6,3.0,-5.4),(3.1,0,-7.9),(1.6,-1.5,-8.7),(0,-1.7,-9.0),(0,3,-7.4),(3,4,-6),(5.7,4,-1),(0,2,-1)], .7)
f.dazu(schaedel).dazu(stirn, .9).dazu(gesicht, 1.0)
f.dazu(ei(f, (0, -.95, -7.55), (2.25, 1.2, 1.1)), 1.3)                                               # Kinn
f.dazu(ei(f, (2.3, -.25, 2.0), (2.8, 1.3, 1.8)), 1.8)                                               # flacher Uebergang Stirn - Augenhoehle
f.dazu(K([(2.3,-1.75,-2.1),(3.9,-1.55,-1.75),(5.2,.1,-1.6),(5.3,1.6,-1.9),(4.6,.2,-2.7),(3.2,-1.5,-2.9),(3,1,-2.2)], .3, False), 1.05)     # Jochbeinkante
f.dazu(ei(f, (3.0, -.7, -2.8), (1.3, .85, 1.2)), 1.2)                                              # Wangenapfel
f.dazu(kapsel(f, (3.7, -.85, -1.75), (5.1, 1.6, -1.3), .45, .4), 1.3)                                    # Jochbein
f.dazu(ei(f, (2.45, -.32, -4.35), (1.95, 1.6, 2.05)), 1.7)                                                # weiche Wange
f.dazu(ei(f, (3.2, -.15, -3.7), (1.2, 1.15, 1.8)), 1.8)
f.dazu(ei(f, (4.5, 2.5, -.7), (1.6, 2.7, 2.8)), 1.8)                                                # Schläfe bis zum Ohr gefüllt
f.dazu(ei(f, (4.05, 2.3, -2.9), (1.7, 3.0, 3.0)), 1.8)                                                # Seite vor dem Ohr ohne Delle
f.dazu(kapsel(f, (1.3, -.8, -8.0), (5.2, 2.8, -4.6), .65, .7), 1.4)                                   # Kieferlinie
f.dazu(ei(f, (0, -.95, -5.7), (2.7, 1.65, 1.7)), 1.0)                                                 # Mundbogen
f.dazu(ei(f, (3.0, .35, -6.1), (1.35, 1.35, 1.7)), 1.3)                                               # Kieferwinkel ohne Riss
# ---------------------------------------------------------------- Hals und Schultern
f.dazu(kapsel(f, (0, 4.4, -4.5), (0, 5, -20), 3.5, 3.9), 1.0)
f.dazu(kapsel(f, (4.3, 4.8, -3.4), (1.1, 2.1, -14.9), .6, .4), 1.6)                                 # Kopfwender
f.dazu(K([(0,7,-8),(2.8,7,-9.5),(3.4,6,-12),(9,6,-16.5),(9,8,-18.5),(0,9,-10),(0,10,-19),(3,8,-10)], 1.0), 1.4)
f.dazu(K([(0,1.6,-16.1),(4,2,-15.9),(8.6,4,-16.1),(9,7,-16.5),(0,8,-14.5),(0,2,-23),(8,3,-23),(9,9,-23),(0,9,-23)], 1.0), 1.5)
f.dazu(kapsel(f, (.95, 1.9, -15.2), (7.6, 3.6, -14.7), .34, .42), 1.0)                                 # Schlüsselbein
# Nacken: der Hinterkopf läuft in den Hals, statt wie ein Helm darüber zu stehen (Justin, 31.12.)
NACKEN = ((0, 8.0, .4), (0, 5.4, -7.6), 4.1, 2.9)
f.dazu(kapsel(f, *NACKEN), 2.4)
# ---------------------------------------------------------------- Augen: tiefe Höhlen, Lider liegen über dem Augapfel
hoehle = K([(1.05,-6,-.1),(2.1,-6,1.35),(3.8,-6,1.65),(5.0,-6,.7),(4.8,-6,-1.0),(3.5,-6,-1.8),(2.0,-6,-1.65),(1.15,-6,-.95),(1.4,.1,0),(3,.6,1),(4.6,.4,.2),(3,.4,-1.4)], .3, False)
f.weg(hoehle, 1.0)
# Nase: schmaler Rücken, weiche Spitze, Flügel
f.dazu(K([(0,-1.6,1.0),(.3,-1.6,.9),(0,-3.05,-1.45),(.26,-3.0,-1.55),(0,-3.45,-2.45),(.3,-3.3,-2.5),(.9,-1.75,-2.5),(.72,-1.35,.4),(0,-1.0,1.2),(0,-2.0,-3.0)], .12), .45)
f.dazu(f.kugel((0, -3.0, -2.55), .6), .32)
f.dazu(ei(f, (0, -2.42, -.75), (.4, .6, .75)), .55)                                                 # kleiner Höcker auf dem Rücken
f.dazu(ei(f, (.82, -2.3, -2.95), (.56, .66, .48)), .22)
f.weg(ei(f, (.44, -2.8, -3.36), (.26, .46, .17)), .12)
f.weg(kapsel(f, (0, -2.9, -3.7), (0, -3.0, -4.7), .14, .2), .3)                                       # Rinne
AC, AR, AB = A(*AUGE), 1.8, 1.64
u_ = (X - AC[0]) / AB; bog = np.sqrt(np.clip(1 - u_ ** 2, 0, 1)); OBEN, UNTEN = .70, .70


def lid(x): return AC[2] - .06 + .21 * (x - AC[0])


ober = Z - (lid(X) + OBEN * bog); unter = (lid(X) - UNTEN * bog) - Z
for kante, r in ((ober, .44), (unter, .29)):
    f.dazu(smax(smax(f.kugel(AC, AR + r), X - (AC[0] + 2.0), .15), -kante, .06), .14)
f.weg(np.maximum(np.maximum(ober, unter), f.kugel(AC, AR + 1.0)), .05)
f.dazu(f.kugel((1.33, -.82, -.72), .2), .1)                                                           # innerer Augenwinkel
f.dazu(K([(.9,-2.0,1.6),(1.0,-1.9,2.5),(3.0,-2.3,1.85),(3.1,-2.05,2.9),(4.9,-1.0,1.7),(4.7,-.8,2.5),(5.2,.6,1.6),(1,0,1.8),(4,.8,2)], .35, False), 1.25)                # Brauenbogen
f.dazu(ei(f, (0, -1.25, 2.3), (1.6, .8, 1.3)), 1.3)                                                   # glatte Stelle zwischen den Brauen
# ---------------------------------------------------------------- Ohren
f.dazu(ei(f, (6.45, 4.8, -.4), (.42, 1.45, 2.15)), .35)
f.dazu(kette(f, [(6.5,3.7,.6),(6.9,4.3,1.55),(7.15,5.4,1.8),(7.25,6.25,.95),(7.15,6.2,-.35),(6.85,5.5,-1.35),(6.6,4.7,-2.1)], .36), .25)
f.dazu(f.kugel((6.4, 4.5, -2.45), .55), .4)
f.weg(ei(f, (7.05, 4.75, -.45), (.55, .85, 1.15)), .2)
f.dazu(kette(f, [(6.75,4.7,.95),(6.85,5.5,.35),(6.75,5.35,-.7),(6.6,4.6,-1.2)], .2), .15)
f.dazu(f.kugel((6.55, 3.75, -.75), .32), .2)
# ---------------------------------------------------------------- Mund: zwei Lippen, die wirklich getrennt sind
lippe = lambda zc, yc, r, b: np.sqrt((Z - zc) ** 2 + ((Y - yc) * .85) ** 2) - r * np.clip(1 - (X / b) ** 4, .12, 1) + np.maximum(X - b, 0)
f.dazu(lippe(MZ + .25 + .052 * X ** 2 + .09 * np.exp(-((X - .55) / .38) ** 2), -2.74 + .17 * X ** 2, .4, 2.45), .2)
f.dazu(lippe(MZ - .46 + .10 * X ** 2, -2.55 + .18 * X ** 2, .52, 2.25), .24)
f.weg(ei(f, (0, -1.35, MZ - .25), (2.0, 1.15, .8)), .12)
f.weg(np.maximum(np.maximum(np.abs(Z - (MZ + .065 * X ** 2)) - .08, X - 2.35), Y + .9), .05)
f.weg(f.kugel((2.55, -1.95, MZ + .42), .16), .45)                                                     # Grübchen


def schief(v):
    """Die linke Braue sitzt etwas höher; der Mund ist gerade (Justin, 31.12.: „ihr Lächeln ist komplett schief“)."""
    v = v.copy(); x, y, z = v.T.copy(); vorn = y < .8
    v[:, 2] += .05 * np.clip(x, 0, 5) * np.exp(-((z - 2.2) / .9) ** 2) * vorn
    v[:, 2] += .22 * np.exp(-((x - 2.2) / .9) ** 2 - ((z - MZ - .2) / .9) ** 2) * (y < .3)          # linker Mundwinkel selbstbewusst gehoben (Justin, 31.12., 19:25)
    v[:, 2] -= .09 * np.exp(-((x + 2.95) / 1.4) ** 2 - ((z - .5) / .55) ** 2) * (y < .3)            # rechtes Oberlid eine Spur tiefer
    return v


V, T = f.netz(glaetten=5)
w_ = np.abs(V[:, 0]); w_ = stufe(2.6, 4.0, w_) * stufe(6.0, 5.4, w_) * stufe(-.9, .6, V[:, 1]) * stufe(5.0, 3.8, V[:, 1]) * stufe(-9.6, -8.2, V[:, 2]) * stufe(5.0, 3.0, V[:, 2])
V = V + (glatt(V, T, 90) - V) * w_[:, None]                                                          # Schläfe und Kiefer weich
def schmal(v):
    v = v.copy(); z = v[:, 2]; v[:, 0] *= 1 - .045 * stufe(-1.6, -5.0, z) * stufe(-12, -9, z) * stufe(6.5, 3.5, v[:, 1]); return v


V = schmal(V)
m = Malen(V, T, saat=11); x, y, z = V.T; S = m.S; ax = S[:, 0]
teile = {}
rng = np.random.default_rng(3)


def flaeche(ab, mitte, r, weich=.45):
    d = np.linalg.norm((ab - A(*mitte)) / A(*r), axis=1); return stufe(1.25, weich, d)


def punkt(px, pz):
    """Punkt auf der Gesichtsfläche unter (x, z) von vorn gesehen."""
    h = m.baum.ray_cast((px, -30, pz), (0, 1, 0)); return np.array(h[0]) if h[0] is not None else A(px, -2, pz)


def strich(xz, br, farbe, deck=.8, seite=1):
    m.linie([A(*punkt(seite * px, pz)) for px, pz in xz], br, farbe, deck, False)


# ---------------------------------------------------------------- Haut: warme Farbfelder, keine Flecken
def malen(C, farbe, maske): return mix(C, hexf(farbe), maske)


C = np.broadcast_to(hexf('b87550'), V.shape).copy()
C = malen(C, 'c4835c', stufe(2.0, 4.0, z) * stufe(2, -.6, y) * .8)
C = malen(C, 'd39268', flaeche(S, (0, -2.0, 4.2), (3.0, 2, 2.2)) * .5)
C = malen(C, 'd39268', flaeche(S, (0, -3.0, -.9), (.55, 1.4, 1.9)) * .7)
C = malen(C, 'd39268', flaeche(S, (3.6, -1.6, -2.1), (1.5, 1.8, .7)) * .6)
C = malen(C, 'd39268', flaeche(S, (0, -2.1, -8.0), (1.1, 1.5, .8)) * .5)
C = malen(C, 'bd7057', flaeche(S, (3.5, -1.3, -3.2), (1.8, 2.0, 1.3)) * .85)
C = malen(C, 'b0644e', flaeche(S, (0, -3.4, -2.8), (1.2, 1.0, .9)) * .7)
C = malen(C, 'a4684f', flaeche(S, (2.95, -1.4, .15), (2.0, 1.8, 1.2)) * .6)
C = malen(C, 'a87058', flaeche(S, (0, -.5, -7.0), (6.0, 4, 2.2)) * .35)
C = malen(C, 'b3654f', stufe(5.9, 6.5, ax) * stufe(-4, -3, z) * stufe(3, 2, z))
C = malen(C, 'ad7050', stufe(-9.2, -11, z) * .8)
C = malen(C, '9a5e46', flaeche(S, (0, 1.0, -9.6), (4.5, 4, 1.8)) * .5)
C = malen(C, '93685c', flaeche(S, (5.2, 1.0, 2.2), (1.8, 3, 2.2)) * .45)
C = malen(C, '8a5a52', flaeche(S, (1.7, -1.6, -.1), (.9, 1.6, 1.0)) * .4)
C = malen(C, '9c6a54', flaeche(S, (3.2, -.6, -7.0), (2.6, 2.5, 1.0)) * .4)
C = malen(C, 'b35a48', flaeche(S, (0, -3.2, -2.5), (.8, 1.0, .7)) * .5)
lo_o = stufe(1.15, .85, np.abs(z - (MZ + .26 + .055 * x ** 2 + .08 * np.exp(-((ax - .55) / .38) ** 2))) / (.34 * np.clip(1 - (ax / 2.5) ** 4, .05, 1))) * (y < -1.4) * (ax < 2.45)
lo_u = stufe(1.15, .85, np.abs(z - (MZ - .46 + .09 * x ** 2)) / (.48 * np.clip(1 - (ax / 2.25) ** 4, .05, 1))) * (y < -1.3) * (ax < 2.2)
C = malen(C, 'a25556', lo_o * .95); C = malen(C, 'b4605d', lo_u * .95)
C = malen(C, 'c46e68', flaeche(S, (.5, -3.0, MZ - .42), (1.0, 1.2, .22)) * .65)
innen = (np.abs(z - (MZ + .065 * x ** 2)) < .6) & (ax < 2.3) & (y > -2.25 + .16 * x ** 2) & (y < 1.0)
C[innen] = hexf('4a1c22')
N_ = normalen(V, m.T); gesichts = (y < 3) & (z > -11)
C = mix(C, hexf('824537'), stufe(-.15, -.75, N_[:, 2]) * gesichts * .34)
C = mix(C, hexf('96523f'), stufe(.35, .85, np.abs(N_[:, 0])) * gesichts * .18)
C = mix(C, hexf('e0a478'), stufe(.2, .8, N_[:, 2]) * stufe(-.1, -.7, N_[:, 1]) * gesichts * .35)
C = malen(C, '8c4a3e', flaeche(S, (4.0, -.9, -4.0), (2.0, 2.4, .9)) * .22)
m.grund(C, tiefe=.09, licht=.11)
sx = np.where(x < 0, -1., 1.)
m.richtung(flaeche(S, (4, -1.5, -3), (2.5, 3, 2.5)), A(.7, .3, .55)); m.richtung(stufe(-4.6, -7, z), A(.5, .2, -.8))
m.richtung(flaeche(S, (0, -3, -1), (1.0, 2, 2.6)), A(.05, -.3, -1)); m.richtung(stufe(-9.5, -11, z), A(.05, .1, -1))
frei = (1 - .85 * flaeche(S, (2.95, -1.5, -.35), (1.8, 2, 1.1))) * np.clip(1 - np.maximum(lo_o, lo_u) - innen, 0, 1)
vorn = stufe(10, 5, y) * frei
m.striche(650, 1.5, .5, .42, vorn, streu=.06, warm=.022); m.striche(900, .7, .18, .34, vorn, streu=.055, warm=.02)
m.C = mix(m.C, m.B, .3)
# Sommersprossen: fein, dicht über dem Nasenrücken, zur Wange hin lockerer
for _ in range(190):
    px = rng.normal(0, 2.1); pz = rng.normal(-1.9, .55) - .03 * px ** 2
    h = punkt(px, pz); d = np.linalg.norm(V - h, axis=1); m.C = mix(m.C, hexf('6e3526'), stufe(1, .45, d / rng.uniform(.045, .1)) * rng.uniform(.3, .65))
# Lidkanten, Lidfalte, Mundlinie
for s in (1, -1):
    oben = [(px, lid(px) + OBEN * np.sqrt(max(0, 1 - ((px - AC[0]) / AB) ** 2))) for px in np.linspace(AC[0] - AB + .06, AC[0] + AB - .03, 12)]
    strich([(a, b + .06) for a, b in oben] + [(AC[0] + AB + .45, lid(AC[0] + AB) + .6)], .18, '1e0e0d', .95, s)
    strich([(a, b + .35) for a, b in oben[2:]], .28, '6e3a38', .45, s)
    strich([(px, lid(px) - UNTEN * np.sqrt(max(0, 1 - ((px - AC[0]) / AB) ** 2)) - .05) for px in np.linspace(AC[0] - AB + .4, AC[0] + AB - .2, 10)], .07, '7a423a', .3, s)
    strich([(1.9, MZ + .24), (2.45, MZ + .42)], .07, '6e3030', .6, s)
    strich([(.35, MZ - 1.02), (1.3, MZ - .86)], .1, '7a3a34', .45, s)
    strich([(1.5, AC[2] + 1.02), (2.9, AC[2] + 1.42), (4.3, AC[2] + 1.25)], .09, '6a3a30', .55, s)     # Lidfalte


def fingerstrich(von, mitte, nach, br, saat):
    """Mit einem farbigen Finger gezogen: unruhiger Rand, Schlieren, Lücken."""
    t = np.linspace(0, 1, 90)[:, None]; p = np.array([von, mitte, nach], float); q = (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t ** 2 * p[2]
    bahn = np.array([punkt(a, b) for a, b in q]); dd, ii = cKDTree(bahn).query(V); tg = norm(np.gradient(q, axis=0)); quer = np.c_[-tg[:, 1], tg[:, 0]]
    w = ((V[:, [0, 2]] - bahn[ii][:, [0, 2]]) * quer[ii]).sum(1); lang = ii / 89.
    rand = br * (.75 + .45 * np.sin(np.pi * np.clip(lang, .04, .96)) ** .5) * (1 + .28 * rausch(V, 4.5, saat))
    deck = stufe(1.05, .72, dd / np.maximum(rand, .02)) * (V[:, 1] < 1.5)
    schliere = rausch(np.c_[w * 11, lang * 1.6, 0 * w + saat], 1., 3); korn = rausch(V, 7., saat + 1)
    deck = deck * np.clip(1 - .9 * stufe(.12, .42, schliere * .7 + korn * .5) * stufe(.15, .75, lang), 0, 1)
    c = np.broadcast_to(hexf('19b9ad'), V.shape).copy(); c = mix(c, hexf('0f7f7a'), stufe(-.05, -.4, schliere)); c = mix(c, hexf('6fe0d2'), stufe(.1, .45, rausch(np.c_[w * 19, lang * 2.5, 0 * w + saat], 1., 9)) * .6)
    m.C = mix(m.C, c, deck * .93)


fingerstrich((3.1, -3.5), (4.0, -3.0), (5.3, -2.0), .34, 21)


def klecks(px, pz, r, farbe, deck, saat):
    """Abgewischter Pigmentfleck mit unruhigem Rand."""
    d = np.linalg.norm(V - punkt(px, pz), axis=1) / r + .55 * rausch(V, 2.6, saat)
    m.C = mix(m.C, hexf(farbe), stufe(1.1, .55, d) * deck * np.clip(.75 + rausch(V, 7., saat + 5), 0, 1))


klecks(2.7, -4.1, .55, '19b9ad', .8, 3); klecks(5.1, .3, .7, '19b9ad', .65, 8)
for _ in range(26):
    klecks(rng.uniform(2.2, 5.2), rng.uniform(-4.6, -1.6), rng.uniform(.06, .13), '19b9ad', .85, 40)
teile['haut'] = (V, T, m.C, 'haut')


# ---------------------------------------------------------------- Zähne, Zahnfleisch, Zunge
def blob(c, r, farbe, eck=1.0, n=26, verjuengt=0.):
    th, ph = np.meshgrid(np.linspace(-np.pi / 2, np.pi / 2, n), np.linspace(0, 2 * np.pi, n * 2, endpoint=False), indexing='ij')
    pw = lambda a: np.sign(a) * np.abs(a) ** eck
    u, v, w = pw(np.cos(th)) * pw(np.cos(ph)), pw(np.cos(th)) * pw(np.sin(ph)), pw(np.sin(th))
    P = np.stack([u * r[0] * (1 + verjuengt * w), v * r[1], w * r[2]], -1).reshape(-1, 3) + A(*c)
    I = np.arange(n * n * 2).reshape(n, n * 2); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    return P, richten(P, t)[0], np.broadcast_to(hexf(farbe), P.shape).copy()


for kiefer, breiten, hoehen, dz, verj in (('o', (.56,.46,.40,.36,.34), (.66,.58,.60,.48,.42), .08, -.12), ('u', (.40,.40,.38,.36,.32), (.44,.42,.46,.38,.34), -.16, .1)):
    for s in (1, -1):
        px = 0.
        for i, (b, h) in enumerate(zip(breiten, hoehen)):
            cx = s * (px + b / 2); px += b
            zc = MZ + .065 * cx ** 2 * .8 + dz + (h / 2 if kiefer == 'o' else -h / 2)
            teile['zahn_%s%d_%d' % (kiefer, s, i)] = (*blob((cx, -2.22 + .2 * cx ** 2 + (.12 if kiefer == 'u' else 0), zc), (b * .48, .17, h / 2), ('ddd2bd', 'e8dfcc', 'e2d6c0', 'd8ccb6', 'cfc0aa')[(i + (s < 0) * 2) % 5], .55, 16, verj), 'zahn')
    za = .62 if kiefer == 'o' else -.62
    pts = [A(a, -2.02 + .2 * a * a, MZ + za + .06 * a * a) for a in np.linspace(-2.0, 2.0, 9)]
    for i in range(len(pts) - 1):
        c_ = (pts[i] + pts[i + 1]) / 2; q_ = blob(c_, (.34, .2, .24), '8e4049', 1., 10)
        teile['zahn_%s_fleisch%d' % (kiefer, i)] = (*q_, 'haut')
teile['zunge'] = (*blob((0, -1.55, MZ - .72), (1.35, .85, .24), '9a4750', 1.0, 24), 'haut')
# ---------------------------------------------------------------- Augen
def augapfel(s):
    n1, n2 = 110, 220; a, b = np.meshgrid(np.linspace(0, np.pi, n1), np.linspace(0, 2 * np.pi, n2, endpoint=False), indexing='ij'); bl = norm(A(.045 - s * .02, -1, -.02)); e1 = norm(np.cross(bl, A(0, 0, 1))); e2 = np.cross(e1, bl)
    D = np.cos(a)[..., None] * bl + np.sin(a)[..., None] * (np.cos(b)[..., None] * e1 + np.sin(b)[..., None] * e2); mx = A(s * AC[0], AC[1], AC[2]); P = (mx + D * AR).reshape(-1, 3); w, b = a.ravel(), b.ravel()
    st = rausch(np.c_[np.cos(b) * 7, np.sin(b) * 7, w * 3], 1., 3)
    c = mix(np.broadcast_to(hexf('e3d6c2'), P.shape).copy(), hexf('bd9484'), stufe(.6, 1.15, w) * .7)
    i = mix(np.broadcast_to(hexf('4a2410'), P.shape), hexf('b8751f'), stufe(.2, -1, np.sin(b)) * .8 + .12); i = mix(i, hexf('e3a640'), stufe(.05, .45, st) * stufe(.25, .34, w) * .7); i = mix(i, hexf('2a1308'), stufe(.0, -.45, st) * .6); i = mix(i, hexf('1c0c06'), stufe(.44, .505, w))
    c = mix(c, i, stufe(.535, .505, w)); c = mix(c, hexf('0b0809'), stufe(.235, .212, w)); c = c * (1 - .45 * stufe(.12, .75, P[:, 2] - mx[2]))[:, None]
    for ox, oz, rr in ((.34, .34, .15),):
        d = np.hypot(P[:, 0] - (mx[0] + ox), P[:, 2] - (mx[2] + oz)); c = mix(c, hexf('fff8ee'), stufe(1.2, .8, d / rr) * (P[:, 1] < 0))
    I = np.arange(n1 * n2).reshape(n1, n2); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; return P, richten(P, t)[0], c


for s in (1, -1):
    teile['auge%d' % s] = (*augapfel(s), 'auge')
    for i, (px, hoch) in enumerate(((4.05, .38), (4.55, .26))):                   # zwei Wimpernbüschel
        a = punkt(s * px, lid(px) + OBEN * np.sqrt(max(0, 1 - ((px - AC[0]) / AB) ** 2)) + .04)
        teile['wimper%d_%d' % (s, i)] = (*partie([a, a + A(s * .25, -.3, .1 + hoch * .3), a + A(s * .55, -.3, .22 + hoch * .8)], A(0, 6, -3), .2, .09, i + 4, ('170d0c', '0c0606', '241616', '2e1e1e'), spitze=1.3), 'braue')
# ---------------------------------------------------------------- Brauen: eine klare Form je Seite, innen kräftig, außen spitz
def braue(name, s, pts, dicke):
    bahn = F.kurve([A(a, b, 0) for a, b in pts], 70); u = np.linspace(0, 1, len(bahn)); tg = norm(np.gradient(bahn, axis=0))
    hoch = np.c_[-tg[:, 1], tg[:, 0]]; halb = dicke * np.interp(u, [0, .06, .3, .62, .85, 1], [.55, .92, 1, .72, .38, .03])
    ph = np.linspace(0, 2 * np.pi, 28, endpoint=False); P = []
    for i in range(len(bahn)):
        ring = []
        for w in ph:
            px, pz = bahn[i][0] + hoch[i][0] * np.cos(w) * halb[i], bahn[i][1] + hoch[i][1] * np.cos(w) * halb[i]
            h = punkt(s * px, pz); ring.append(h + A(0, -(.06 + .16 * max(np.sin(w), 0) * halb[i] / dicke), 0))
        P.append(ring)
    n, k = len(P), len(ph); P = np.array(P).reshape(-1, 3); I = np.arange(n * k).reshape(n, k); J = np.roll(I, -1, 1)
    q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    t = np.r_[t, [[I[0, 0], I[0, j + 1], I[0, j]] for j in range(1, k - 1)]].astype(int); t = richten(P, t)[0]
    uu = np.repeat(u, k); vv = np.tile(np.cos(ph), n); st = rausch(np.c_[uu * 7 + vv * 2.5, vv * 7 - uu * 2, 0 * uu + s], 1., 8)
    c = np.broadcast_to(hexf('3a211a'), P.shape).copy(); c = mix(c, hexf('5c3a2c'), stufe(.0, .45, st) * .8); c = mix(c, hexf('26140f'), stufe(.0, -.45, st) * .8)
    teile[name] = (P, t, c, 'braue')


braue('braue_l', 1, [(1.0, 1.8), (2.1, 2.45), (3.6, 2.9), (5.1, 1.98)], .31)      # links angehoben
braue('braue_r', -1, [(.95, 1.66), (2.2, 2.0), (3.7, 2.08), (5.0, 1.5)], .3)      # rechts entspannter

# ---------------------------------------------------------------- Haar: ein zusammenhängender Körper, darauf breite Partien
DUTT = A(-.6, 5.2, 11.4)


class Haube:
    def __init__(self, d=.17):
        self.d = d; self.ax = [np.arange(-9, 9, d, 'f'), np.arange(-4, 15, d, 'f'), np.arange(-5, 15.5, d, 'f')]
        self.X, self.Y, self.Z = np.meshgrid(*self.ax, indexing='ij')


h2 = Haube(.2 if GRAU else .17); HX = h2.X; h2.X = np.abs(HX)
kopf = smin(Form.koerper(h2, [(0,-1.0,4),(3,-.8,4),(5,.2,3),(0,-.8,7),(3,-.4,7),(5.2,.8,6),(0,.6,9.2),(3,1,9),(0,4,10.4),(3.5,4.5,9.8),(6,2,6),(6,1.8,2),(6.4,5,2.5),(6.2,6,7),(6,10,3),(4,12,6),(0,13,4),(4,11.6,.5),(0,12.4,0),(0,10,9.6),(3.8,9,8.8),(5.4,8.5,-2.5),(3,9.4,-3.5),(0,9.4,-4)], .9, True),
            Form.koerper(h2, [(0,-2.0,2.4),(2.8,-1.85,2.6),(4.9,-.7,2.4),(0,-2.05,4.4),(2.8,-1.75,4.4),(4.9,-.3,4.4),(0,-1.55,6.6),(2.8,-1.2,6.5),(0,.2,8.4),(5.4,1.2,2),(5,1.5,5.5),(0,3,1),(4,3,1)], 1.1, True), .9)
h2.X = HX
links = stufe(-2, 4, HX); oben_ = stufe(3, 9, h2.Z)
hl = np.interp(h2.Y, [-3, -1, 1.2, 2.6, 3.6, 5.5, 7.5, 9, 14], [6.3, 6.0, 3.6, 1.0, 2.6, 2.6, 1.0, -2.2, -3.4]) - .075 * HX ** 2 * (h2.Y < 1.5) + .08 * np.sin(2.4 * HX) * (h2.Y < 0)
rasiert = -3.3 + .35 * np.clip(h2.Z - 6, 0, None) + .08 * h2.Z
kopf = smin(kopf, kapsel(h2, *NACKEN) , 2.4)
duenn = np.maximum(stufe(-.4, 4.0, h2.Z - hl), stufe(7.5, 5.0, h2.Y))                                  # zum Nacken hin liegt das Haar an
voll = smax(kopf - (.14 + (.41 + .5 * links * oben_ + .25 * oben_) * duenn), rasiert - HX, .7)
haar = smin(kopf - .1, voll, .5)
haar = smin(haar, ei(h2, (4.6, 6.5, 3.2), (3.4, 4.6, 4.8)), 1.2)
haar = smax(haar, (hl - h2.Z) * .7, .35)
haar = smin(haar, ei(h2, tuple(DUTT), (3.1, 2.9, 2.5)), .5)
kv, kt, _, _ = measure.marching_cubes(np.array(haar), 0, spacing=(h2.d,) * 3); kv = kv + [a[0] for a in h2.ax]
kv = glatt(kv, kt, 5); kt = richten(kv, kt)[0]
hk = Malen(kv, kt, saat=5)
kx, ky, kz = kv.T
rasur = stufe(.15, -.5, kx - (-3.3 + .35 * np.clip(kz - 6, 0, None) + .08 * kz)) * stufe(10.6, 9.4, kz)
kc = np.broadcast_to(hexf('302329'), kv.shape).copy()
kc = mix(kc, hexf('1f161a'), stufe(.0, -.5, rausch(kv * [1, .6, 1], .9, 4)) * .7)
kc = mix(kc, hexf('513b40'), stufe(.1, .55, rausch(kv * [1, .5, 1.4], 1.3, 6)) * .55 * (1 - rasur))
kc = mix(kc, hexf('452d2b'), rasur)
kc = mix(kc, hexf('8a5540'), rasur * np.maximum(stufe(1.2, -.2, kz - np.interp(ky, [-3, 0, 2.6, 3.6, 7.5, 9, 14], [6, 4.5, 1, 2.6, 1, -2.2, -3.4])), stufe(2.0, -1, ky) * .7) * .85)
for i_ in range(2600):                                                                          # sehr kurzes, gerichtetes Haar
    j = rng.integers(len(kv))
    if rasur[j] < .6: continue
    k_ = np.array(hk.K.query_ball_point(kv[j], .75)); d_ = kv[k_] - kv[j]; t_ = norm(A(0, .75, -.65)); u_ = d_ @ t_; w_ = np.linalg.norm(d_ - u_[:, None] * t_, axis=1)
    kc[k_] = mix(kc[k_], hexf(('1f161a', '302329', '6a463c')[i_ % 3]), stufe(1.2, .5, w_ / .085) * stufe(1, .6, np.abs(u_) / .6) * .75 * rasur[k_])
kc = mix(kc, hexf('a86a4a'), stufe(.6, .05, (kz - np.interp(ky, [-3, -1, 1.2, 2.6, 3.6, 5.5, 7.5, 9, 14], [6.3, 6.0, 3.6, 1.0, 2.6, 2.6, 1.0, -2.2, -3.4]) + .075 * kx ** 2 * (ky < 1.5)) + .25 * rausch(kv, 3., 8)) * rasur)
for h_ in (3.7, 5.1):                                                                           # zwei rasierte Linien
    d = np.abs(kz - (h_ - .22 * (ky - 4))); kc = mix(kc, hexf('b87550'), stufe(.2, .1, d) * rasur * stufe(.2, 1.2, ky) * stufe(9.4, 8.4, ky))
teile['kappe'] = (kv, kt, kc, 'haar')

MITTE = A(0, 4.5, 4)


def pol(az, el, auf):
    """Punkt über der Haarfläche: az 0 = vorn, 90 = linke Seite der Figur, el = Höhe in Grad."""
    a, e = np.radians(az), np.radians(el); d = A(np.sin(a) * np.cos(e), -np.cos(a) * np.cos(e), np.sin(e))
    h = hk.baum.ray_cast(tuple(MITTE + d * 25), tuple(-d)); p = np.array(h[0]) if h[0] is not None else MITTE + d * 7
    return p + d * auf


def strang(name, pts, breit, dick, saat, welle=0., zug=2.0, dreh=0., tuerkis=None, mitte=MITTE, kr=0., wind=1.6):
    """Eine Haarpartie: flaches Band mit Rillen, S-Schwung, Drehung und auslaufender Spitze."""
    C = F.kurve([A(*p) for p in pts], 120); n, k = len(C), 48; u = np.linspace(0, 1, n); tg = norm(np.gradient(C, axis=0)); aus = C - mitte
    No = norm(aus - tg * (aus * tg).sum(1, keepdims=True)); Bi = np.cross(tg, No)
    C = C + Bi * (welle * np.sin(u * np.pi * 2.3 + saat) * stufe(0, .35, u))[:, None]
    w = dreh * u; No, Bi = No * np.cos(w)[:, None] + Bi * np.sin(w)[:, None], Bi * np.cos(w)[:, None] - No * np.sin(w)[:, None]
    a_ = stufe(.4, .85, u) * kr * (1 - .45 * stufe(.8, 1, u)); ph_ = 2 * np.pi * wind * np.clip(u - .4, 0, 1) / .6 + saat
    C = C + Bi * (a_ * (np.cos(ph_) - np.cos(saat)))[:, None] + No * (a_ * .8 * (np.sin(ph_) - np.sin(saat)))[:, None]
    tg = norm(np.gradient(C, axis=0))
    spitz = np.clip(1 - np.clip((u - .42) / .58, 0, 1) ** zug, .02, 1)
    b = breit * (.45 + .55 * stufe(0, .22, u)) * spitz; dk = dick * (.4 + .6 * stufe(0, .18, u)) * spitz ** .8
    ph = 2 * np.pi * np.arange(k) / k; cx, cy = np.cos(ph), np.sin(ph)
    rille = 1 - .24 * np.abs(np.sin(cx[None] * 4.2 + saat + u[:, None] * 1.4)) ** .4
    h = np.where(cy > 0, np.abs(cy) ** .7 * rille * (1 + .18 * cx), .35 * cy)
    P = C[:, None] + Bi[:, None] * (cx[None] * b[:, None])[..., None] + No[:, None] * (h * dk[:, None])[..., None]
    I = np.arange(n * k).reshape(n, k); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; P = P.reshape(-1, 3); Xt = P[t]
    if (np.cross(Xt[:, 1] - Xt[:, 0], Xt[:, 2] - Xt[:, 0]) * (Xt.mean(1) - C[t[:, 0] // k])).sum() < 0: t = t[:, ::-1]
    uu = np.repeat(u, k); qq = np.tile(cx, n)
    s1 = rausch(np.c_[qq * 4.5 + saat, uu * 1.3, 0 * uu], 1., 5); s2 = rausch(np.c_[qq * 13 + saat, uu * 2.4, 0 * uu], 1., 8)
    c = np.broadcast_to(hexf('302329'), P.shape).copy(); c = mix(c, hexf('1c1317'), stufe(-.02, -.4, s1) * .8); c = mix(c, hexf('44323a'), stufe(.05, .4, s1) * .8)
    for wo_, br_, farbe in ((.30, .075, '6a4c52'), (.66, .06, '513b40')):
        c = mix(c, hexf(farbe), np.exp(-((uu - wo_ - .05 * np.sin(qq * 4 + saat)) / br_) ** 2) * stufe(-.2, .3, s2) * .85)
    c = c * (1 - .3 * stufe(.22, 0, uu))[:, None]
    if tuerkis is not None:
        m_ = stufe(tuerkis - .1, tuerkis + .12, uu + .07 * s1)
        tk = np.broadcast_to(hexf('149a92'), P.shape).copy(); tk = mix(tk, hexf('0b625f'), stufe(-.02, -.4, s1)); tk = mix(tk, hexf('19b9ad'), stufe(.0, .35, s2)); tk = mix(tk, hexf('72e3d6'), stufe(.2, .5, s2) * stufe(tuerkis + .2, 1, uu))
        c = mix(c, tk, m_)
    teile[name] = (P, t, c, 'haar')


# Scheitel rechts: große Partien fließen über den Kopf nach links und hinten
grosse = [
    ([pol(-22,58,-.3), pol(20,57,.5), pol(52,42,.9), (7.9,-.6,3.4), (7.2,-1.9,.4), (7.9,-1.4,-2.0)], 1.55, .85, .35, .6, .55),
    ([pol(-32,66,-.3), pol(30,70,.7), pol(70,48,1.1), (9.0,2.4,3.2), (8.2,1.4,-1.0), (8.9,1.8,-4.6)], 1.9, 1.0, .45, .5, None),
    ([pol(-40,72,-.3), pol(55,76,.8), pol(90,45,1.3), (9.0,5.6,1.0), (7.8,4.8,-3.4), (8.6,5.6,-6.4)], 1.9, 1.05, .5, -.5, .58),
    ([pol(-55,66,-.3), pol(-10,82,.7), pol(100,62,1.0), pol(112,25,1.3), (7.6,9.0,-2.6), (7.8,8.6,-6.8)], 2.0, 1.0, .4, .4, None),
    ([pol(-14,52,-.2), pol(8,50,.6), pol(33,46,.8), pol(58,30,1.0), (7.0,-1.2,2.6), (7.6,-1.7,1.4)], .95, .6, .25, .9, .66),
    ([pol(-60,55,-.3), pol(-120,75,.6), pol(150,60,.9), pol(140,25,1.0), pol(132,2,1.2), (4.4,12.8,-5.6)], 2.1, .95, .4, .3, None),
    ([pol(130,66,-.2), pol(150,45,.8), pol(172,22,1.0), pol(182,2,.9), (-1.0,13.0,-4.8), (.2,12.2,-7.0)], 2.0, .9, .4, -.4, .6),
    ([pol(-95,66,-.2), pol(-140,52,.6), pol(-165,28,.8), pol(-158,6,.8), (-4.0,12.0,-4.2), (-2.8,11.4,-6.2)], 1.7, .8, .35, .5, None),
    ([pol(75,54,0), pol(100,34,.9), pol(108,12,1.2), (8.3,7.6,-.6), (6.8,7.4,-3.6), (8.0,7.2,-5.2)], 1.2, .7, .4, .8, .5),
    ([pol(-30,48,-.2), pol(-48,58,.5), pol(-68,62,.5), pol(-100,58,.4), pol(-135,44,.3), pol(-160,30,.2)], 1.3, .65, .15, .3, None),
]
for i, (pts, br, di, we, dr, tk) in enumerate(grosse):
    tk = tk if i in (0, 2) else None
    strang('locke%02d' % i, pts, br, di, 1.9 * i + .7, we, 2.6, dr, tk, kr=.85 + .3 * (i % 3), wind=1.6 + .3 * (i % 3))
# Hinterkopf: dicht gelegte Partien vom Wirbel bis in den Nacken, keine kahle Lücke zwischen den Locken (Justin, 31.12.)
for i, az in enumerate((132, 147, 161, 175, 189, 203, 218)):
    ende = (-22, -33, -27, -36, -29, -34, -24)[i]; schief_ = 7 * np.sin(2.3 * i + 1)
    unten = pol(az, 4, .7); ziel = unten + A(.2 * schief_ * .1, -.5, -4.6 - .12 * -ende)
    strang('locke_hinten%d' % i, [pol(az - schief_, 70, -.3), pol(az, 48, .5), pol(az + schief_, 26, .7), tuple(unten), tuple(ziel)],
           1.9, .75, 2.2 * i + .9, .45, 3.0, .7 * (-1) ** i, None, kr=.75 + .2 * (i % 3), wind=1.5 + .3 * (i % 2))
# Ansatz: vom Scheitel rechts quer über die Stirnhöhe, verdeckt die Kante der Grundform
for i, (pts, br) in enumerate((([pol(-30,22,-.5), pol(-16,27,.15), pol(4,28,.45), pol(24,27,.55), pol(44,22,.75), (7.2,-.8,2.2)], 1.0),
                               ([pol(-33,30,-.5), pol(-18,38,.2), pol(8,39,.6), pol(36,36,.7), pol(64,26,.8), (8.2,1.6,1.2)], 1.25),
                               ([pol(-26,19,-.3), pol(-10,21,.1), pol(8,22,.2), pol(24,21,.2), pol(40,13,.35), (6.6,-1.6,1.6)], .5))):
    strang('locke_ansatz%d' % i, pts, br, br * .45, 2.6 * i + 1.3, .12, 2.2, .2, None)
strang('locke_stirn', [pol(-10,54,-.3), pol(14,45,.6), pol(33,36,.9), (5.5,-2.7,2.6), (6.0,-2.5,.2), (5.2,-2.6,-1.2)], .72, .46, 2.2, .35, 1.6, 1.1, .6, kr=.5)
strang('locke_fein', [pol(36,42,0), pol(52,28,.8), (7.3,-.5,.6), (6.6,-.8,-2.4), (7.4,-1.0,-4.2), (6.6,-1.2,-5.6)], .42, .3, 4.1, .4, 1.5, 1.6, .55, kr=.45, wind=2.0)
for i, (pts, br) in enumerate((([pol(98,15,0), (8.4,6.0,-2.4), (7.0,6.0,-5.6), (8.2,5.0,-8.4)], .85), ([pol(128,10,0), (6.6,10.6,-4.0), (7.6,9.0,-7.4), (6.0,8.6,-9.6)], 1.0), ([pol(172,0,-.1), (.6,12.6,-5.0), (-1.4,12.0,-7.6), (.2,11.0,-9.4)], .9))):
    strang('locke_ab%d' % i, pts, br, br * .55, 3.3 * i + 1, .45, 1.5, 1.4 - i, None, kr=1.0, wind=2.2)
# Dutt: Bänder, die vom Haargummi aus um den Knoten laufen und oben eingeschlagen sind
R = A(3.3, 3.1, 2.75)


def auf_dutt(az, el, auf=1.0):
    a, e = np.radians(az), np.radians(el); return DUTT + R * auf * A(np.sin(a) * np.cos(e), -np.cos(a) * np.cos(e), np.sin(e))


for i in range(9):
    a0 = i * 40 + 7 * np.sin(i * 2.1)
    strang('dutt%d' % i, [auf_dutt(a0, -48, .82), auf_dutt(a0 + 18, -12, 1.04), auf_dutt(a0 + 48, 26, 1.08), auf_dutt(a0 + 85, 56, 1.02), auf_dutt(a0 + 130, 72, .85)],
           1.55 - .2 * (i % 2), .75, i * 1.3, .12, 2.6, .3, None, mitte=DUTT)
strang('dutt_los0', [auf_dutt(70, 30), auf_dutt(95, 45, 1.35), auf_dutt(115, 15, 1.6), auf_dutt(122, -20, 1.55)], .65, .4, 2.0, .3, 1.4, 1.2, None, DUTT)
strang('dutt_los1', [auf_dutt(-30, 55), auf_dutt(10, 72, 1.3), auf_dutt(55, 62, 1.55), auf_dutt(75, 35, 1.7)], .55, .35, 4.6, .3, 1.4, 1.0, None, DUTT)
strang('dutt_los2', [auf_dutt(-100, 20), auf_dutt(-120, 35, 1.3), auf_dutt(-140, 10, 1.55), auf_dutt(-135, -30, 1.5)], .5, .32, 1.2, .25, 1.4, 1.4, None, DUTT)


def kringel(name, von, nach, rad, wind, breit, saat, tuerkis=None):
    """Eine Korkenzieherlocke als flaches Band, zur Spitze hin schmaler."""
    von, nach = np.asarray(von, float), np.asarray(nach, float); u = np.linspace(0, 1, 90); d = norm(nach - von); e1 = norm(np.cross(d, A(1, 0, 0) if abs(d[0]) < .9 else A(0, 1, 0))); e2 = np.cross(d, e1)
    rr = rad * stufe(0, .25, u) * (1 - .45 * stufe(.6, 1, u)); ph = 2 * np.pi * wind * u + saat
    pts = von + (nach - von) * u[:, None] + e1 * (rr * (np.cos(ph) - np.cos(saat) * (1 - stufe(0, .3, u))))[:, None] + e2 * (rr * (np.sin(ph) - np.sin(saat) * (1 - stufe(0, .3, u))))[:, None] + A(0, 0, 1) * (np.sin(np.pi * u) * .5)[:, None]
    strang(name, [tuple(q) for q in pts[::3]] + [tuple(pts[-1])], breit, breit * .55, saat, 0., 2.0, 1.2, tuerkis, mitte=(von + nach) / 2 - e1 * .01)


# Gruppe seitlich am Gesicht (linke Seite der Figur)
for i, (az, el, ende, rad, br, tk) in enumerate(((62, 32, (6.9, -2.3, -4.6), .85, .62, .45), (80, 26, (8.4, .4, -6.4), 1.05, .78, None), (100, 34, (9.0, 3.4, -5.2), 1.0, .7, .5),
                                                 (118, 20, (7.8, 6.6, -7.6), 1.1, .8, None), (96, 8, (7.6, 1.8, -7.8), .7, .5, .35))):
    kringel('locke_seite%d' % i, pol(az, el, .5), ende, rad, 2.2 + .35 * (i % 3), br, 1.7 * i + .4, None)
# die eine heruntergefallene Locke vor der Stirn
kringel('locke_fall', pol(10, 34, .9), (5.3, -3.7, -1.9), .65, 2.5, .55, 2.4, .5)
kringel('locke_vorn0', pol(30, 52, 1.0), (7.4, -2.4, 1.0), .8, 2.0, .6, .9, .45)
kringel('locke_vorn1', pol(52, 56, 1.0), (8.8, -.6, 2.2), .9, 1.8, .66, 3.7)
# kleine Locken am Ansatz und am Dutt
for i, (az, el, ende) in enumerate(((-8, 27, (.3, -3.0, 5.2)), (38, 22, (5.2, -2.7, 3.4)), (112, 0, (7.8, 4.2, -3.0)))):
    kringel('locke_klein%d' % i, pol(az, el, .25), ende, .34, 1.6, .26, 2.1 * i + 1.0)
for i, (a0, e0, weit, tk) in enumerate(((40, 30, (3.6, -2.4, 1.2), .3), (130, 45, (3.4, 2.6, .4), None), (-60, 55, (-3.6, -.6, 1.6), .4), (200, 40, (-.8, 4.2, -.6), None), (-10, 75, (.6, -2.4, 3.0), None))):
    kringel('dutt_kringel%d' % i, auf_dutt(a0, e0, .95), auf_dutt(a0, e0, .95) + A(*weit), .75, 1.7, .55, 1.3 * i, None)


def schlauch(name, C, r, farbe, mat, k=18, rippe=0., zu=False):
    """Runder Schlauch entlang dichter Punkte C."""
    n = len(C); tg = norm(np.gradient(C, axis=0)); ref = A(0, 0, 1) if np.abs(tg[:, 2]).mean() < .8 else A(1, 0, 0)
    e1 = norm(np.cross(tg, ref)); e2 = np.cross(tg, e1); ph = 2 * np.pi * np.arange(k) / k
    rr = r * (1 + rippe * np.abs(np.sin(np.linspace(0, 40 * np.pi, n))))[:, None]
    P = (C[:, None] + (e1[:, None] * np.cos(ph)[None, :, None] + e2[:, None] * np.sin(ph)[None, :, None]) * rr[..., None]).reshape(-1, 3)
    I = np.arange(n * k).reshape(n, k); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; Xt = P[t]
    if (np.cross(Xt[:, 1] - Xt[:, 0], Xt[:, 2] - Xt[:, 0]) * (Xt.mean(1) - C[t[:, 0] // k])).sum() < 0: t = t[:, ::-1]
    teile[name] = (P, t, np.broadcast_to(hexf(farbe), P.shape).copy(), mat)


def rohr(name, pts, r, farbe, mat, **kw): schlauch(name, F.kurve([A(*p) for p in pts], 80), r, farbe, mat, **kw)


def ring_(name, c, Rr, r, achse, farbe, mat, **kw):
    a_ = norm(A(*achse)); e1 = norm(np.cross(a_, A(1, 0, 0) if abs(a_[0]) < .9 else A(0, 1, 0))); e2 = np.cross(a_, e1); th = np.linspace(0, 2 * np.pi, 97)
    schlauch(name, A(*c) + (np.cos(th)[:, None] * e1 + np.sin(th)[:, None] * e2) * Rr, r, farbe, mat, **kw)


ring_('band', DUTT + A(.1, -.2, -1.55), 3.3, .55, (-.06, .22, 1), '8f3a55', 'stoff', rippe=.16)
for s in (1, -1):
    ring_('creole%d' % s, (s * 6.45, 4.4, -3.85), 1.15, .17, (1, .3 * s, 0), 'a08a68', 'gold')
ring_('creole_klein', (7.3, 6.2, .3), .34, .09, (.3, 1, 0), 'a08a68', 'gold')


# ---------------------------------------------------------------- Kopfhörer um den Hals
def drehkoerper(name, profil, c, achse, farbe, mat, kratzer=0, k=64):
    """profil = [(Radius, Höhe entlang der Achse)], um die Achse gedreht."""
    a_ = norm(A(*achse)); e1 = norm(np.cross(a_, A(0, 0, 1))); e2 = np.cross(e1, a_); p = np.array(profil, float)
    s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; ss = np.linspace(0, s_[-1], 70); pr = np.c_[np.interp(ss, s_, p[:, 0]), np.interp(ss, s_, p[:, 1])]
    for _ in range(3): pr[1:-1] = .5 * pr[1:-1] + .25 * (pr[:-2] + pr[2:])
    ph = 2 * np.pi * np.arange(k) / k
    pr = pr * (1.06 if name.startswith(('ph_schale', 'ph_deckel', 'ph_polster')) else 1.)
    P = (A(*c) + a_ * pr[:, 1][:, None, None] + (e1 * np.cos(ph)[:, None] + e2 * np.sin(ph)[:, None])[None] * pr[:, 0][:, None, None]).reshape(-1, 3)
    I = np.arange(len(pr) * k).reshape(len(pr), k); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; t = richten(P, t)[0]
    col = np.broadcast_to(hexf(farbe), P.shape).copy()
    if kratzer:
        col = col * (1 + .07 * rausch(P, 1.3, 2))[:, None]
        col = mix(col, hexf('8fb8ae'), stufe(.55, .65, rausch(P * [1, 1, 6], 1.6, 7)) * .45); col = mix(col, hexf('0f2b2c'), stufe(.56, .66, rausch(P * [5, 1, 1], 2.1, 12)) * .4)
    teile[name] = (P, t, col, mat)


def krone(name, c, achse, g, farbe):
    a_ = norm(A(*achse)); e1 = norm(np.cross(A(0, 0, 1), a_)); e2 = np.cross(a_, e1)
    um = [(-1, -.6), (-1.05, .65), (-.52, .05), (0, .85), (.52, .05), (1.05, .65), (1, -.6)]
    P = np.array([A(*c) + e1 * u * g + e2 * v * g + a_ * d for d in (0, .28) for u, v in um]); n = len(um)
    t = [(n + 0, n + 1, n + 2), (n + 0, n + 2, n + 4), (n + 2, n + 3, n + 4), (n + 4, n + 5, n + 6), (n + 0, n + 4, n + 6)]
    for i in range(n):
        j = (i + 1) % n; t += [(i, j, j + n), (i, j + n, i + n)]
    t = np.array(t)
    mi = P[t].mean(1); nn = np.cross(P[t][:, 1] - P[t][:, 0], P[t][:, 2] - P[t][:, 0])
    if (nn[:5] @ a_).sum() < 0: t = t[:, ::-1]
    teile[name] = (P, t, np.broadcast_to(hexf(farbe), P.shape).copy(), 'plastik')


for s, n_ in ((1, 'l'), (-1, 'r')):
    a_ = norm(A(.62 * s, -.72, .32)); c_ = A(7.2 * s, .3, -14.0)
    drehkoerper('ph_schale_' + n_, [(0, -.3), (2.6, -.3), (3.05, .1), (3.0, .9), (2.65, 1.35), (2.2, 1.45), (2.05, 1.2), (0, 1.2)], c_, a_, '1f5f60', 'plastik', 1)
    drehkoerper('ph_deckel_' + n_, [(1.95, 1.15), (1.9, 1.5), (1.65, 1.62), (0, 1.66)], c_, a_, '174a4d', 'plastik', 1)
    ring_('ph_gummi_' + n_, c_ + a_ * 1.52, 2.25, .28, a_, '201c24', 'gummi')
    drehkoerper('ph_polster_' + n_, [(1.3, -.2), (1.6, -1.4), (2.4, -1.75), (3.0, -1.35), (3.05, -.6), (2.6, -.25), (1.3, -.2)], c_, a_, '332c38', 'polster')
    ring_('ph_naht_' + n_, c_ + a_ * -1.75, 2.88, .06, a_, '4d4452', 'polster', k=8, rippe=.9)
    e1 = norm(np.cross(a_, A(0, 0, 1))); e2 = np.cross(e1, a_)
    for i, w_ in enumerate((.9, 4.0)):
        p_ = c_ + a_ * 1.68 + (e1 * np.cos(w_) + e2 * np.sin(w_)) * 2.6
        drehkoerper('ph_schraube%d_%s' % (i, n_), [(.24, -.1), (.22, .1), (.1, .16), (0, .1)], p_, a_, '9a9aa2', 'metall', k=16)
    krone('ph_krone_' + n_, c_ + a_ * 1.82, a_, 1.1, 'd8d0bf')
    q1 = c_ + e2 * 4.0 + a_ * .2
    rohr('ph_gabel_' + n_, [c_ + e1 * 3.55 + a_ * .3, c_ + (e1 + e2) * 2.9 + a_ * .2, q1, c_ + (-e1 + e2) * 2.9 + a_ * .2, c_ - e1 * 3.55 + a_ * .3], .34, '35303c', 'plastik')
    for e in (e1, -e1): drehkoerper('ph_gelenk%d_%s' % (int(e @ e1 > 0), n_), [(0, -.55), (.55, -.45), (.55, .45), (0, .55)], c_ + e * 3.57 + a_ * .3, e, '8a8a94', 'metall', k=20)
    drehkoerper('ph_fuss_' + n_, [(0, -.6), (.65, -.5), (.6, .6), (0, .7)], q1, e2, '8a8a94', 'metall', k=20)
    rohr('ph_arm_' + n_, [q1, (6.4 * s, 3.4, -10.4), (5.2 * s, 7.0, -9.6), (2.8 * s, 9.2, -9.3), (0, 9.8, -9.2)], .55, '1f5f60', 'plastik')
    rohr('ph_buegel_' + n_, [(5.5 * s, 6.5, -9.75), (2.8 * s, 9.0, -9.5), (0, 9.6, -9.4)], .78, '35303c', 'polster')
rohr('ph_kabel', [(7.0, -.2, -16.2), (6.6, -.9, -17.6), (5.0, -.2, -17.8), (3.6, .1, -19.6), (4.2, .4, -23.2)], .2, '1d1a20', 'gummi')

def tiefe(v):
    """Räumliche Proportionen (Justin, 31.12.: „Das Gesicht ist zu flach“): Nase, Mund und Kinn treten vor, die Wangen weichen zurück."""
    v = v.copy(); x, y, z = v.T.copy(); ax = np.abs(x); vorn = stufe(2.5, -.5, y)
    mitte = np.exp(-(x / 2.4) ** 2) * stufe(.8, -2.0, z) * stufe(-12.5, -9.6, z)
    nase = np.exp(-(x / 1.0) ** 2 - ((z + 2.5) / 1.1) ** 2) * stufe(-1.6, -3.0, y)
    kinn = np.exp(-(x / 2.2) ** 2 - ((z + 8.4) / 1.5) ** 2)
    wange = np.exp(-((ax - 4.3) / 1.6) ** 2) * stufe(-.3, -2.2, z) * stufe(-10, -7.5, z)
    v[:, 1] += vorn * (-.45 * mitte - .22 * nase - .5 * kinn + .5 * wange)
    return v


def ohren(v):
    """Ohren kleiner, anliegender."""
    v = v.copy(); x, y, z = v.T.copy(); w = stufe(5.9, 6.5, np.abs(x)) * np.exp(-((y - 4.9) / 2.6) ** 4 - ((z + .4) / 3.4) ** 4)
    m_ = np.c_[np.sign(x) * 6.2, 0 * x + 4.6, 0 * x - .4]
    return v + (m_ + (v - m_) * .85 - v) * w[:, None]


teile = {k: (ohren(v) if k == 'haut' else v, t, c, mat) for k, (v, t, c, mat) in teile.items()}
teile = {k: ((v if k.startswith(('ph_', 'locke', 'dutt', 'kappe', 'band')) else tiefe(schief(v if k == 'haut' else schmal(v)))).astype('f'), t, np.asarray(c, 'f'), mat) for k, (v, t, c, mat) in teile.items()}
np.savez(os.path.join(ORDNER, 'kopf.npz'), **{n + '|' + k: a for n, q in teile.items() for k, a in zip('vtcm', q)})
RAU.update(zahn=(.35, .4), gold=(.35, .5), metall=(.4, .5), plastik=(.52, .4), gummi=(.75, .25), polster=(.8, .15))
zeige(teile, {'vorn': 0, 'schraeg': 35, 'seite': 90, 'hinten': 180, 'schraeg_r': -40, 'seite_r': -90}, ORDNER, ton=GRAU, brenn=2250, hoehe=-1.5, proben=8 if GRAU else 32)
print('Dreiecke', sum(len(q[1]) for q in teile.values()))
