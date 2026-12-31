"""Funkes Kopf nach Justins Text vom 31.12.: breit und kantig, schiefe Nase, tiefe Augen, kurzer Vollbart, erste graue Haare, Brandnarbe.

Aufruf: python3 funke_neu_kopf.py ordner [grau]   -> Bilder in ordner; ohne "grau" zusätzlich ordner/teile.npz für funke_spielkopf.py
Baukasten: stil_figur.py. Maße in cm, Gesicht nach -y, z oben; Augen bei x ±3.2, z -0.4.
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stil_figur as S
from stil_figur import A, hexf, mix, stufe, poly, rausch

aus = sys.argv[1]; GRAU = 'grau' in sys.argv; os.makedirs(aus, exist_ok=True)
f = S.Form(schritt=.11); K = f.koerper
AC, AR = A(3.25, .25, -.45), 1.5
# ---------------------------------------------------------------- große Formen: Schädel, Gesichtsplatte, Kiefer
f.dazu(K([(0,-2.4,3.4),(3.4,-2.3,3.4),(5.6,-1.2,3.0),(0,-2.0,6.4),(3.2,-1.8,6.4),(5.5,-.4,6.0),(0,.2,9.2),(3.4,.6,8.9),(0,4,10.8),(3.6,4.4,10.0),
          (6.4,1.6,6),(6.6,1.6,2.4),(7.2,5,2.5),(6.9,7,6.5),(6.8,10,3),(4.6,12.4,6),(0,13.4,5),(4.2,12,.5),(0,12.8,0),(0,10,9.8),(6.2,8.5,-2.5),(0,9.5,-4.5)], .7, True))
f.dazu(K([(0,-1.6,3),(5.4,-1.2,2),(6.3,.2,-2),(5.0,-1.0,-7),(0,-2.3,-7),(6.7,4,-2),(6.6,4,2),(6.0,3.4,-8),(0,4,-9),(4.8,-1.0,-4.6)], .3, True), .6)
f.dazu(K([(0,-2.5,-6.4),(2.4,-2.2,-6.6),(4.6,-.8,-7.0),(5.9,1.6,-7.4),(6.4,4,-6.0),(6.0,4.4,-9.0),(4.6,1.4,-10.6),(3.0,-1.6,-11.6),(0,-2.2,-11.8),(3.4,4,-10),(0,4,-10.5),(0,2,-5)], .3, True), .6)   # breiter Unterkiefer
f.dazu(K([(0,-3.0,-9.6),(2.3,-2.8,-9.7),(3.0,-1.9,-11.0),(2.4,-2.4,-12.3),(0,-2.7,-12.5),(2.8,0,-11.4),(0,0,-11.8),(0,0,-9),(3,0,-9)], .18, True), .5)          # flaches, breites Kinn
# Wangenknochen und flache Fläche darunter
f.dazu(K([(3.0,-1.9,-2.2),(5.0,-1.7,-1.8),(6.5,-.4,-1.7),(7.0,1.8,-1.4),(7.0,3.6,-2.6),(6.5,.8,-3.4),(5.2,-1.2,-3.6),(3.4,-1.7,-3.4),(3,2,-2.4)], .2), .6)
# Brauenbogen: schwer und gerade
braue = K([(0,-2.8,1.7),(0,-2.7,3.8),(1.0,-3.25,.85),(1.1,-3.1,2.9),(3.6,-3.15,1.25),(3.4,-2.85,3.5),(6.1,-1.8,1.35),(5.7,-1.7,2.7),(6.4,0,1.6),(0,0,1.4),(3,0,1)], .2, True)
f.dazu(braue, .9)
# tiefe Augenhöhlen
f.weg(K([(1.25,-6,.45),(3.3,-6,.85),(5.3,-6,.8),(6.1,-6,.1),(5.3,-6,-1.7),(3.9,-6,-2.2),(2.2,-6,-1.9),(1.25,-6,-.9),
         (1.6,-.3,.25),(3.3,0,.55),(5.2,.1,.45),(5.2,.2,-1.4),(3.6,-.3,-1.6),(1.7,-.4,-1.1)], .25), .35)
# Nase: oben schmal, Höcker, nach unten breit und leicht zur Seite gebrochen (auf der rechten Gesichtshälfte versetzt)
def nase(sx):
    return K([(0,-2.6,1.4),(.6,-2.6,1.4),(.55,-3.0,.2),(.85+sx,-3.9,-1.3),(.75,-3.8,-2.3),(.8,-4.5,-4.0),(1.05,-4.75,-4.9),(.85,-4.3,-5.6),(0,-4.4,-5.75),(0,-4.85,-4.7),
              (1.9,-2.5,-4.2),(2.0,-2.2,-5.1),(1.5,-2.0,-5.6),(1.2,-1.6,.6),(1.7,-1.6,-2.6),(0,0,0),(1.6,-1,-5.4),(0,-1,-5.6)], .09, True)
f.dazu(nase(.12), .22)
# Auge und Lider: schmal, oberes Lid schwer
X, Y, Z = f.X, f.Y, f.Z
achse = -.45 + .06 * (X - 3.25); bog = np.clip(1 - ((X - 3.2) / 1.55) ** 2, 0, 1)
ober = Z - (achse + .48 * bog + .02); unter = (achse - .40 * bog) - Z
schale = S.smax(f.kugel(AC, AR + .22), X - 4.8, .15)
f.dazu(S.smax(schale, -ober, .06), .12).dazu(S.smax(schale, -unter, .06), .12)
f.f = S.smax(f.f, -np.maximum(np.maximum(ober, unter), f.kugel(AC, AR + 1.0)), .04)
f.dazu(S.smax(S.smax(f.kugel(AC + [0, 0, -.25], AR + .28), Z - (achse - .75 * np.sqrt(bog)), .12), -(Z + 1.9), .3), .25)   # Tränensack
# Mund: breit, gerade, Winkel einmal höher
my = -2.6
def mz(x): return -7.75 + .012 * x ** 2 * 0
f.dazu(K([(0,my-.35,-7.0),(1.4,my-.2,-7.1),(3.1,-1.5,-7.7),(0,my+.2,-7.6),(3,0,-7.5),(0,0,-6.8)], .12, True), .45)     # Oberlippe
f.dazu(K([(0,my-.25,-8.5),(1.2,my-.1,-8.4),(2.8,-1.5,-7.9),(0,my+.3,-9.1),(3,0,-8),(0,0,-9)], .14, True), .4)        # Unterlippe
spalt = np.maximum(np.abs(Z - (-7.75 - .022 * X ** 2)) - .055 * np.clip(2.6 - X, 0, 1), np.maximum(X - 2.6, Y - (my + .8 + .14 * X ** 2)))
f.f = S.smax(f.f, -spalt, .06)
f.weg(K([(.45,-3.9,-6.3),(1.3,-3.5,-6.2),(1.5,-2.8,-5.9),(.6,-2.9,-6.2),(.7,-3.7,-5.4),(1.2,-3.4,-5.3),(1.4,-2.8,-5.0)], .08), .08)    # Nasenlöcher
# starker Hals, Nackenmuskeln, Kehlkopf
f.dazu(K([(0,-.4,-10),(3.6,.4,-10),(5.8,4,-7),(6.0,8,-3.5),(3.4,10,-2.5),(0,10.4,-2.5),(0,1.4,-22),(4.8,3.0,-22),(7.0,8,-22),(5.4,12,-22),(0,13.4,-22)], .4, True), 1.3)
f.dazu(K([(5.6,4.6,-5),(6.6,6.4,-4),(5.4,7,-5),(1.3,.4,-20),(3.0,1.2,-21),(2,3,-22)], .3), .7)
f.dazu(K([(0,-.6,-14.2),(.7,.2,-13.6),(.7,.4,-15.4),(0,1.6,-14.5)], .2, True), .5)
f.dazu(K([(4.0,8.2,-7),(1.8,9.6,-7),(10.5,8,-21.5),(10,11,-22),(2,13,-20),(4,6,-21),(2,7,-12)], .4), 2.4)
f.dazu(K([(0,6,2),(4.8,8,1),(3.5,12,1.5),(0,13,2),(0,11.6,-7),(4,10,-8),(4.8,6,-6),(0,4,-4)], .4, True), 1.6)     # Nacken
# Ohr: normal groß, anliegend
def ohr(dx, ri=0.0):
    return K([(6.2+dx,y,z) for y, z in ((2.6,1.0),(4.2,1.7),(5.4,.9),(5.4,-1.4),(4.4,-3.6),(3.2,-3.9),(2.8,-2.0))] +
             [(7.5+dx,y,z) for y, z in ((3.0,.7),(4.3,1.4),(5.5,.7),(5.5,-1.3),(4.5,-3.0),(3.4,-3.2),(3.0,-1.8))], .25)
f.dazu(ohr(0), .3)
f.weg(K([(x,y,z) for x in (7.0,9) for y, z in ((3.4,.3),(4.5,.7),(4.9,-.3),(4.4,-1.6),(3.6,-1.6))], .2), .25)

V, T = f.netz(glaetten=4)
# Unsymmetrie: Nase schief (Bruch), rechte Gesichtshälfte eine Spur tiefer
nw = np.exp(-(((V[:, 0]) / 1.8) ** 2 + ((V[:, 2] + 2.0) / 1.6) ** 2)) * (V[:, 1] < -1.5)
V[:, 0] += .48 * nw; V[:, 1] += -.12 * nw
V[:, 2] -= .12 * stufe(1, 4, -V[:, 0]) * stufe(-4, -1, V[:, 2])
T = S.richten(V, T)[0]; N = S.normalen(V, T)
from scipy.spatial import cKDTree
# ---------------------------------------------------------------- Falten als Kerben: Stirn, Zornesfalte, Nase-Mund, Lachfalten
from mathutils.bvhtree import BVHTree
baum = BVHTree.FromPolygons(V.tolist(), T.tolist())
def auf(x, z):
    h = baum.ray_cast((float(x), -40.0, float(z)), (0.0, 1.0, 0.0))[0]; return None if h is None else np.array(h)
def bahn(punkte):
    Q = [auf(*(np.array(a) * (1 - t) + np.array(b) * t)) for a, b in zip(punkte, punkte[1:]) for t in np.linspace(0, 1, 40, endpoint=False)]
    return np.array([q for q in Q if q is not None])
FALTEN = [(((-4.2,4.3),(-1.5,4.7),(1.0,4.4),(3.8,4.8)), .09, .16), (((-3.2,5.5),(0,5.7),(2.8,5.4)), .06, .14),
          (((.55,2.6),(.7,1.5),(.95,.9)), .11, .14), (((-.65,2.3),(-.8,1.2)), .08, .12),
          (((2.1,-4.6),(3.2,-6.0),(3.9,-7.6),(3.8,-8.6)), .14, .24), (((-2.1,-4.6),(-3.3,-6.2),(-3.8,-7.8)), .12, .24),
          (((5.0,-1.0),(5.9,-1.5),(6.3,-2.3)), .06, .11), (((-5.0,-.9),(-6.0,-1.2),(-6.4,-2.0)), .06, .11), (((-4.9,-.2),(-6.1,.1)), .05, .10), (((4.9,-.2),(6.0,.2)), .05, .10)]
for pts, tief, breit in FALTEN:
    Q = bahn(pts); n_ = len(Q); st = np.sin(np.pi * np.clip((np.arange(n_) + .6) / n_, 0, 1)) ** .6; dd, ii = cKDTree(Q).query(V)
    V = V + N * (st[ii] * (-tief * np.exp(-(dd / breit) ** 2) + .35 * tief * np.exp(-((dd - 2 * breit) / breit) ** 2)))[:, None]
# Augenbraue rechts: Kerbe (kleine Narbe), Brandnarbe: unruhige Fläche an der rechten Wange bis zum Kiefer
narbe = stufe(1.0, .6, np.sqrt(((V[:, 0] + 5.4) / 1.7) ** 2 + ((V[:, 2] + 5.0) / 3.0) ** 2) + .3 * rausch(V, .8, 4)) * (V[:, 1] < 3)
V = V + N * (narbe * (.11 * rausch(V * A(1.6, 1.6, .7), 1.2, 7) - .04))[:, None]
T, N = S.richten(V, T)
Sp = V * [1, 1, 1]; Sp[:, 0] = np.abs(V[:, 0]); x, y, z = Sp.T
winkel = lambda P: np.c_[np.arctan2(np.abs(P[:, 0]), -(P[:, 1] - 4)) * 6, P[:, 2]]
th = winkel(V)[:, 0]

# ---------------------------------------------------------------- Bart: kurz, voll, ungleichmäßiger Rand
# Kiefer und Kinn in (Winkel*6, z); Schnurrbart in (x, z) von vorn
kiefer = [(-1,-9.1),(1.8,-9.0),(3.6,-8.3),(5.2,-8.3),(7.0,-6.6),(8.6,-4.0),(9.5,-1.2),(10.4,-1.2),(10.6,-5.5),(9.5,-9.5),(7,-12.6),(3.5,-14.0),(-1,-14.2)]
dk = poly(th, z, kiefer) + .30 * rausch(V, 1.3, 11) + .12 * rausch(V, 4., 12)
schnurr = [(-1,-6.05),(1.2,-6.0),(2.7,-6.7),(3.7,-8.0),(3.6,-9.4),(2.7,-9.3),(2.6,-7.9),(1.4,-7.35),(-1,-7.2)]
ds = poly(x, z, schnurr) + .14 * rausch(V, 3., 13)
lippe = (np.abs(z + 7.95) < .72) & (x < 2.5) & (y < 0)
bartmaske = np.clip(stufe(.45, -.35, dk) + stufe(.3, -.2, ds) * (y < 0), 0, 1) * ~lippe * (z > -14.5)
ohrmaske = stufe(6.4, 6.9, x) * (z > -4.6)
bartmaske = bartmaske * (1 - ohrmaske)

M = S.Malen(V, T, saat=7)
def bartmasse(wo, dick):
    ein = wo > .5; idx, inv = np.unique(T[ein[T].all(1)], return_inverse=True); t = inv.reshape(-1, 3); L = S.nachbar(t, len(idx))
    n = M.N[idx].copy()
    for _ in range(20): n = S.norm(L @ n)
    r1 = rausch(M.V[idx] * A(1.0, 1.0, .28), 1.7, 8); r2 = rausch(M.V[idx] * A(1.0, 1.0, .2), 4.5, 9)
    d = dick[idx] * stufe(.5, 1.0, wo[idx]) ** .6
    for _ in range(40): d = .5 * d + .5 * (L @ d)
    d = d * stufe(.5, .95, wo[idx])
    v = M.V[idx] + n * (d * (1 + .16 * r1 + .06 * r2) - .03)[:, None]
    grund = np.broadcast_to(hexf('3a2a20'), v.shape).copy(); grund = mix(grund, hexf('5c4434'), stufe(.05, .5, r2))
    grau = stufe(.1, .55, rausch(M.V[idx], .9, 21)) * stufe(-9.0, -11.5, M.V[idx, 2]) + stufe(.15, .6, rausch(M.V[idx], 1.6, 22)) * .5
    grund = mix(grund, hexf('8d8279'), np.clip(grau, 0, 1) * stufe(0, .5, r2 + r1 * .5) * .8)
    return v, t, mix(grund, hexf('1f1510'), stufe(0, -.5, r1) * .7)
tiefe = .34 + .34 * stufe(-9.5, -12.0, z)
bart = bartmasse(bartmaske * 1.0, tiefe)

# ---------------------------------------------------------------- Brauen: dick, gerade, die rechte etwas höher und mit Kerbe
def brauenmasse(seite, hoch):
    uv = np.c_[V[:, 0] * seite, V[:, 2] - hoch]
    P = [(.85,1.0),(2.0,1.85),(3.7,2.35),(5.0,2.25),(6.2,1.45),(5.9,1.0),(4.8,1.25),(3.4,1.2),(2.0,.65),(1.05,.25)]
    wo = (V[:, 1] < .8) & (V[:, 0] * seite > 0)
    if seite < 0: wo &= ~((np.abs(uv[:, 0] - 4.35 - (uv[:, 1] - 1.6) * .5) < .16))
    return S.masse(M, uv, P, .52, wo, (.92, .35), '271b15', '5a4334', rund=.3, zahn=.07)
b1, b2 = brauenmasse(1, 0.0), brauenmasse(-1, .22)
braue_ = (np.r_[b1[0], b2[0]], np.r_[b1[1], b2[1] + len(b1[0])], np.r_[b1[2], b2[2]])

# ---------------------------------------------------------------- Haare: kurze Seiten, oben länger und zurückgekämmt
HP = np.array([[-1,6.9],[1.5,7.0],[3.0,6.7],[4.6,7.4],[5.6,6.0],[6.6,3.0],[7.6,1.6],[8.0,-1.4],[8.7,-1.4],[9.2,1.4],[11.4,2.0],[13,-1.0],[14.5,-4.2],[21,-4.8],[21,30],[-1,30]], float)
dh = poly(np.arctan2(np.abs(f.X), -(f.Y - 4)) * 6, f.Z, HP)
kopf_f = f.f
kf = S.smax(kopf_f - (.06 + .62 * np.clip(-dh / 2.0, 0, 1) ** .7 * (.45 + .55 * stufe(2.5, 8.0, f.Z))), dh * .8, .12)
kf = S.smax(kf, -(f.Z + 6), .2)
kv, kt = f.netz(kf, glaetten=8)
mk = A(0, 4.5, 3.0)
az = np.arctan2(kv[:, 0], -(kv[:, 1] - 4)); rr = np.hypot(kv[:, 1] - 5, kv[:, 2] + 13)
seiten = stufe(5.2, 6.4, np.abs(kv[:, 0])) * stufe(7.0, 4.0, kv[:, 2])
kc = S.haarfarbe(np.clip((kv[:, 1] + 3) / 12, 0, 1), rr * .7, 3., ('33241b', '1c120d', '54392a', '7d5a42'), glanz=.55)
kc = mix(kc, hexf('8b8078'), seiten * stufe(-.2, .6, rausch(kv * A(1.0, .18, 2.2), 1.1, 31)) * .55)
kc = mix(kc, hexf('b08a6c'), seiten * stufe(.5, -.4, kv[:, 2]) * .35)        # kurz rasiert: Haut scheint durch
rand_ = poly(np.arctan2(np.abs(kv[:, 0]), -(kv[:, 1] - 4)) * 6, kv[:, 2], HP)
kc = mix(kc, hexf('a9785c'), stufe(-.75, -.05, rand_ + .3 * rausch(kv, 3., 33)) * .7)   # weicher Ansatz
kb = BVHTree.FromPolygons(kv.tolist(), kt.tolist())
def pol(a, h, auf_):
    a, h = np.radians([a, h]); r = A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h))
    w = [np.array(e[0]) for e in (b.ray_cast((mk + r * 30).tolist(), (-r).tolist()) for b in (kb, M.baum)) if e[0] is not None]
    return max(w, key=lambda e: (e - mk) @ r) + r * auf_
toene = ('33241b', '1c120d', '563b2a', '86624a')
def straehne(pts, br, dick, saat, spitze=1.9):
    return S.partie([pol(*q) for q in pts], mk, br, dick, saat, toene, spitze=spitze)
# Winkel 0 = vorn, positiv = linke Seite der Figur; alles strebt nach hinten
haare = {
 'h1': straehne([(14,42,-.3),(10,58,1.5),(-4,76,1.7),(-150,78,1.1),(-172,56,.1)], 2.6, 1.5, 1),
 'h2': straehne([(-8,42,-.3),(-22,56,1.4),(-48,68,1.3),(-120,66,.9),(-150,44,.1)], 2.3, 1.35, 2),
 'h3': straehne([(34,42,-.3),(34,56,1.1),(48,68,1.2),(130,68,.9),(168,44,.1)], 2.3, 1.25, 3),
 'h4': straehne([(-30,40,-.3),(-52,50,.8),(-80,50,.8),(-128,44,.4)], 1.7, .9, 4),
 'h5': straehne([(46,38,-.3),(62,48,.6),(92,48,.6),(140,38,.2)], 1.7, .8, 5),
 'h6': straehne([(2,70,.6),(-40,86,1.0),(-176,66,.8),(180,36,.1)], 2.8, 1.1, 6),
 's1': straehne([(8,48,1.2),(18,40,1.6),(27,32,1.2),(31,24,.7)], .55, .34, 7, spitze=1.3),
}
# ---------------------------------------------------------------- Teile und Bilder
alle = lambda C: dict({'haut': (V, T, C, 'haut'), 'kappe': (kv, kt, kc, 'haar'), 'braue': (*braue_, 'braue'), 'bart': (*bart, 'braue')},
                      **{k: (*v, 'haar') for k, v in haare.items()},
                      **{'auge%d' % s: (*S.auge(AC, AR, s, iris=('2f5a60', '6f9a96', '11282c'), blick=(.03, -.05)), 'auge') for s in (1, -1)})
ANSICHT = dict(vorn=0, schraeg=34, seite=90)
BILD = dict(hoehe=-2.0, brenn=2500, groesse=(560, 700))
if GRAU:
    S.zeige(alle(np.full((len(V), 3), .5)), ANSICHT, aus, ton=True, proben=12, **BILD); sys.exit()

# ---------------------------------------------------------------- Malen: lokale Farben, dann Striche nach der Anatomie
nasenm = stufe(2.2, 1.2, np.linalg.norm((Sp - A(0, -3.6, -3.6)) / A(1.0, 1.6, 2.2), axis=1) * 1.4)
augm = stufe(1.35, .75, np.linalg.norm((Sp - A(3.3, -1.4, -.5)) / A(1.75, 2.0, 1.15), axis=1))
ohrm = stufe(6.6, 7.1, x) * stufe(-5.0, -4.4, z) * stufe(3, 2.2, z) * (y > 1.5)
wange = stufe(2.4, 1.0, np.linalg.norm((Sp - A(4.8, -1.0, -3.2)) / A(1.3, 1.6, 1.1), axis=1))
stirn = stufe(2.0, 3.6, z) * stufe(1.0, -.6, y); hals = stufe(-12, -14, z)
lip = np.exp(-(((z + 7.95 + .014 * x ** 2) / .42) ** 2)) * stufe(3.1, 2.3, x) * (y < 0)
C = np.broadcast_to(hexf('bd8a6a'), V.shape).copy()
C = mix(C, hexf('c99c7a'), stirn * .8); C = mix(C, hexf('b5705a'), wange * .6); C = mix(C, hexf('b06a54'), nasenm * .75)
C = mix(C, hexf('8c5647'), augm * .7); C = mix(C, hexf('b8705c'), ohrm * .75); C = mix(C, hexf('a5765c'), hals * .7)
C = mix(C, hexf('9b766a'), stufe(5.0, 6.4, x) * stufe(-2, .5, z) * (1 - ohrm) * .5)          # kühle Schläfen
C = mix(C, hexf('6f5246'), stufe(.9, -.6, dk) * (1 - nasenm) * .75)                             # Bartschatten unter den Haaren
C = mix(C, hexf('9d5f52'), lip * .85)
ruecken = nasenm * stufe(1.1, .4, np.abs(V[:, 0] - .35))
C = mix(C, hexf('cf9878'), ruecken * .55)
M.grund(C, tiefe=.28, licht=.20)
M.richtung(stufe(-1.5, -4.5, z), A(.35, .3, -.9)); M.richtung(nasenm, A(.12, -.35, -1)); M.richtung(wange, A(.7, .5, .5)); M.richtung(hals, A(.1, .3, -1.))
r = Sp - AC; M.richtung(augm, np.c_[-r[:, 2], 0 * x, r[:, 0]])
vorn = stufe(9, 4, y) * stufe(-18, -15, z); ruhe = 1 - .9 * augm
M.striche(1500, 1.2, .38, .55, vorn * ruhe, streu=.085, warm=.025); M.striche(2600, .62, .17, .45, vorn, streu=.08, warm=.026)
M.striche(300, .42, .12, .5, (augm + nasenm * .4) * vorn, streu=.08, wink=.12)
M.C = mix(M.C, M.B, .10)
M.striche(1400, .30, .045, .55, bartmaske * vorn * (1 - nasenm), farbe=lambda j: hexf('4a352a'), streu=.16, wink=.3)          # Stoppeln am Rand
M.striche(400, .45, .06, .5, stufe(.5, .1, np.abs(dh.ravel()[0] * 0 + poly(th, z, HP))) * (z > -1) * (1 - ohrm), farbe=lambda j: hexf('4a3529'), streu=.12)
# Falten, Lidkante, Sommer- und Rußspuren
for pts, tief, breit in FALTEN:
    Q = bahn(pts); M.linie(Q[::8], breit * .55, '8a4e3e', deck=min(.75, tief * 6), spiegel=False)
C = M.C
lid = np.linalg.norm(Sp - AC, axis=1) < AR + .32; o_ = lid & (y < 0) & (z > -.45 + .06 * (x - 3.25) + .05)
C[o_] = mix(C[o_], hexf('5c332b'), .6 * stufe(.75, .15, z[o_] + .45))
C[(np.abs(z - (-7.75 - .014 * x ** 2)) < .13) & (x < 3.0) & (y < 0)] = hexf('45251f')
C = mix(C, hexf('b4705f'), narbe * .5); C = mix(C, hexf('d49c88'), narbe * stufe(.0, .45, rausch(V * A(1.6, 1.6, .7), 1.2, 7)) * .5); C = mix(C, hexf('7d4038'), narbe * stufe(-.05, -.4, rausch(V * A(1.6, 1.6, .7), 1.2, 7)) * .45)
russ = stufe(.2, .65, rausch(V * A(1, 1, .5), .7, 11)) * stufe(1.6, .5, np.linalg.norm(V - A(4.6, -1.4, -3.4), axis=1) / 1.4)
C = mix(C, hexf('4a3a34'), russ * .45)
teile = alle(C)
S.zeige(teile, ANSICHT, aus, proben=16, **BILD)
np.savez(os.path.join(aus, 'teile.npz'), **{n + '|' + k: v for n, t in teile.items() for k, v in zip('vtcm', t)})
print('gespeichert')
