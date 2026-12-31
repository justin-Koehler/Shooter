"""Ruiz, Captain der Feuerwache 9, im gemalten Stil.  python3 person_ruiz.py ausgabeordner [grau]
Von Justin: weißer Helm, grauer Schnurrbart, markantes Gesicht, breiter Oberkörper. Der Rest ist unser Vorschlag."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_teile import *

o = sys.argv[1]; os.makedirs(o, exist_ok=True)
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
# breiter, kantiger Schädel, schwerer Kiefer
f.dazu(k([(0,-2.4,4),(3.5,-2.3,4),(6.2,-1,3.2),(0,-1.6,7),(3.6,-1.2,7),(0,1,10),(4,2,9.6),(6.6,2,7),(7.4,5,3),(7,7,7),(6,10,2),(0,13,3),(4.5,12,5),(0,9,10.6),(5,9,-3),(0,9.5,-4),(6.8,.8,2)], .6, True))
f.dazu(k([(0,-2.0,3),(5.6,-1.4,2.4),(6.9,1,0),(6.6,3,-3),(0,-2,-2),(4,-1.5,-3),(6.6,.8,-6),(6.4,.6,-9.5),(3.6,-2,-11),(0,-2.2,-10),(5,4,-8),(0,4,-9)], .3, True), .4)
f.dazu(k([(3.6,-2.0,-2.2),(5.8,-1.8,-2.4),(6.9,.6,-2.2),(5.6,-1.0,-4.4),(3.6,-1.6,-3.8),(6,2,-3)], .3), .6)                      # Wangenknochen
f.dazu(k([(0,-3.0,-10.4),(2.6,-2.8,-10.6),(3.8,-1.4,-11.2),(0,-3.2,-12.9),(2.5,-2.7,-13.0),(0,-.5,-13.4),(4.4,1,-11.8),(0,1,-9),(4,0,-10)], .35, True), .8)   # Kinnblock
f.dazu(k([(4.0,-1,-9),(6.6,1,-8.5),(6.9,3.5,-6),(6.2,3,-10.6),(4,0,-12),(5,4,-9)], .35), .7)                                    # Kieferwinkel
f.dazu(k([(0,-1,-7),(5,-.5,-7.5),(6.8,2,-5),(6.9,4,-1),(6.6,7,-1),(5,8.5,-6),(0,9,-7),(4.6,4,-11),(0,0,-12)], .8, True), 1.0)
f.dazu(f.kugel((5.3,3.6,-3.2), 2.0), .9)
f.dazu(k([(0,.2,-9),(4.6,1.4,-9),(6.6,5,-7),(6,9,-3),(0,10,-3),(0,.4,-22),(6.2,2.4,-22),(8,8,-22),(0,13.4,-22)], .7, True), 1.1)   # Stiernacken
f.dazu(k([(0,-2.6,1.4),(0,-2.6,3.4),(1.3,-3.2,1.6),(1.6,-3.0,3.6),(4.8,-2.8,1.7),(4.6,-2.6,3.4),(6.4,-.8,1.4),(6.0,-.4,3.0),(0,0,1.5),(3,0,3)], .25, True), .7)   # schwere Braue
f.dazu(k([(4.4,-1.2,2.4),(6.4,0,2.6),(6.9,2,1),(6.8,2,-2.4),(5.4,-1,-2.6),(4,3,0),(4,3,3)], .4), .6)                     # Schläfe schließen
schaedel = f.f.copy()
AC, AR = A(3.15, -.15, -.15), 1.6
f.weg(f.kugel((3.15,-3.0,-.15), 1.95), .5); lider(f, AC, AR, .50, .55, schraeg=-.08)
# breite gerade Nase mit eckiger Spitze
nase = smin(k([(0,-2.9,1.4),(.75,-2.8,1.4),(0,-4.0,-1.2),(1.0,-3.6,-1.2),(0,-4.9,-4.2),(1.25,-4.4,-4.2),(0,-4.7,-5.3),(1.2,-4.2,-5.3),(1.8,-2,-4.8),(1.3,-2,0),(0,-2,1)], .22, True), k([(1.0,-4.1,-3.9),(2.3,-2.8,-4.2),(2.4,-2.4,-5.1),(1.1,-3.8,-5.4),(1.2,-2,-4)], .3), .35)
nase = smin(nase, k([(-1.0,-4.1,-3.9),(-2.3,-2.8,-4.2),(-2.4,-2.4,-5.1),(-1.1,-3.8,-5.4),(-1.2,-2,-4)], .3), .35)
f.dazu(nase, .3).weg(f.kugel((.9,-3.9,-5.75), .45), .2)
f.dazu(k([(0,-3,-6.3),(2.2,-2.7,-6.6),(3.4,-1.6,-8.4),(0,-3.0,-8.6),(1.8,-2.6,-9.6),(0,0,-7),(3.4,0,-8)], .4, True), .7)
f.dazu(k([(0,-3.25,-9.0),(1.4,-3.05,-9.0),(2.5,-2.1,-8.9),(0,-2.9,-9.5),(0,-2.4,-8.6)], .15, True), .25)
zm = -8.55 - .045 * X ** 2
f.weg(np.maximum(np.abs(Z - zm) - .10, np.maximum(X - 2.7, Y + 2.4)), .05)
ohr = k([(6.4,3.2,1.6),(8.0,4.8,2.2),(8.4,6.6,1.0),(8.1,6.6,-1.6),(7.3,5.4,-3.6),(6.4,3.8,-3.9),(6,3.4,-1),(6,4.6,1),(7.4,6,1.8)], .3)
f.dazu(smax(smax(ohr, -f.kugel((8.3,4.5,-.2), 1.45), .2), -f.kugel((7.6,3.9,-1.6), .75), .2), .3)
V, T = f.netz(); m = Malen(V, T, saat=23); S = m.S; x, y, z = S.T
fleck = haut(m, ('b98263', 'c4906f', 'a8624c', 'a55e4a', '8c5a50', 'b06a56'), bart=.4, bartfarbe='86776e', lippen='94584e', augen=(3.15,-.2), nase=(-4.6,-4.6), mund=-8.6)
for zz, b in ((6.0, 4.2), (4.9, 3.6)): m.linie([(0,-2.6,zz),(b*.5,-2.6,zz+.25),(b,-2.0,zz-.3)], .09, '8a5442', .6)
m.linie([(.55,-3.4,3.2),(.75,-3.5,1.8)], .09, '7c4838', .65)
m.linie([(2.2,-3.3,-4.0),(3.6,-2.6,-5.8),(4.2,-2.0,-8.2),(3.8,-1.8,-9.8)], .14, '7e493b', .7)
m.linie([(1.6,-2.0,-1.9),(3.2,-2.6,-2.25),(4.8,-1.6,-1.7)], .12, '78463c', .65); m.linie([(5.2,-1.4,-.2),(6.2,-.4,.3)], .07, '7e493b', .5); m.linie([(5.2,-1.4,-.7),(6.2,-.4,-1.0)], .07, '7e493b', .5)
m.linie([(0,-3.35,-11.4),(0,-3.4,-12.6)], .13, '8a5444', .5)
lidkanten(m, AC, AR, .50, .55, schraeg=-.08)
teile = {'haut': (V, m.T, m.C, 'haut')}
teile['braue'] = (*masse(m, S[:, [0, 2]], [(.6,2.0),(1.0,3.3),(2.6,3.5),(4.4,3.5),(6.0,2.7),(6.3,1.7),(5.0,2.1),(3.2,2.0),(1.6,1.7)], 0.36, (y < .5) & (z > .6) & (z < 4.5), (.95,-.2), '8d8681', 'd6d0c8', rund=.6, zahn=.2), 'braue')
teile['schnurrbart'] = (*masse(m, S[:, [0, 2]], [(-1.2,-5.9),(1.2,-6.1),(2.8,-7.0),(3.9,-8.4),(4.3,-9.9),(3.2,-9.4),(2.2,-8.8),(1.0,-8.5),(-1.2,-8.45)], 1.1, (y < -.9) & (z < -5.4) & (z > -10.4) & (y > -4.0), (.55,-.84), '7f7873', 'd9d3ca', rund=1.0, zahn=.22, dicht=6), 'braue')
for s in (1, -1): teile['auge%d' % s] = (*auge(AC, AR, s, iris=('3f342a', '8a7458', '1c140d'), blick=(0, -.02), weiss='d6c6b6'), 'auge')
# kurzes graues Haar an Schläfe und Nacken
TOENE = ('706a66', '403b38', '9b948d', 'cfc8bf')
th = np.degrees(np.arctan2(np.abs(X), -(Y - 4.5))); linie = np.interp(th, [0, 45, 62, 75, 84, 92, 115, 140, 180], [9, 8, 5, -2.2, -1.8, 2.6, -1.5, -5, -6.5])
kv, kt = f.netz(smax(schaedel - .35, (linie - Z) * .8, .2), 8); az = np.arctan2(kv[:, 0], -(kv[:, 1] - 4))
teile['kappe'] = (kv, kt, haarfarbe(np.clip((kv[:, 1] + 3) / 12, 0, 1), az * 9 + kv[:, 2] * .5, 3., TOENE, .55), 'haar')
# weißer Helm mit Kamm, Krempe und Wappenschild
def ring(ph, n, fn): return np.stack([fn(s, ph) for s in np.linspace(0, 1, n)])
def huelle(s, p):
    w = s * np.pi / 2; hinten = (1 - np.cos(p)) / 2
    return np.c_[8.3 * np.sin(w) ** .8 * np.sin(p), 5.2 - (8.9 + 1.0 * hinten) * np.sin(w) ** .8 * np.cos(p), 5.4 + 8.4 * np.cos(w) ** .85 - 3.6 * hinten * s ** 2]
ph = np.linspace(0, 2 * np.pi, 200)
teile['helm'] = (*stoff(ring(ph, 44, lambda s, p: huelle(.015 + .985 * s, p)), .35, 5, 'd9d6cc', 'f6f3ea', '9d998f'), 'stoff')
def krempe(s, p):
    h = (1 - np.cos(p)) / 2; q = huelle(1, p); return q + np.c_[(.2 + 1.3 * s) * np.sin(p), -(.2 + 1.3 * s + 2.6 * s * h) * np.cos(p), -.9 * s - 1.6 * s * h + .1 + 0 * p]
teile['krempe'] = (*stoff(ring(ph, 12, krempe), .42, 6, 'cfccc2', 'f2efe6', '8f8b82'), 'stoff')
for i, a in enumerate((0, 2.1, -2.1)):
    teile['grat%d' % i] = (*rohr([huelle(t, np.array([a if t >= 0 else a + np.pi]))[0] for t in np.linspace(.03, .97, 12)], .32 if i == 0 else .22, 'bdb9ae'), 'stoff')
teile['grath'] = (*rohr([huelle(abs(t), np.array([0 if t < 0 else np.pi]))[0] for t in np.linspace(-.9, .9, 20)], .42, 'c4c0b5'), 'stoff')
schild = ring(np.radians(np.linspace(-20, 20, 30)), 14, lambda s, p: huelle(.93 - .42 * s * (1 - (np.abs(p) / .36) ** 2 * .4), p) * 1 + np.c_[.45 * np.sin(p), -.45 * np.cos(p), .2 + 0 * p])
teile['schild'] = (*stoff(schild, .35, 7, '8e2b22', 'e8b84a', 'c8902f'), 'stoff')
# schwere Einsatzjacke mit hohem Kragen und Reflexstreifen
ph = np.radians(np.linspace(24, 336, 180))
teile['kragen'] = (*stoff(ring(ph, 30, lambda s, p: np.c_[(7.4 + 2.2 * s) * np.sin(p), 6.4 - (7.8 + 2.4 * s) * np.cos(p), -14.6 - 2.2 * (np.cos(p) * .5 + .5) + 4.2 * np.sin(s * np.pi * .62) - 1.2 * s ** 3]), .8, 1, '2b2a2e', '4a4850', '17161a'), 'stoff')
ph = np.linspace(0, 2 * np.pi, 180)
def jacke(s, p): return np.c_[(7.3 + 14.5 * s ** .6) * np.sin(p), 6.5 - (7.6 + 5.4 * s ** .8) * np.cos(p), -15.0 - 2.4 * (np.cos(p) * .5 + .5) - 9 * s ** 1.9 + .25 * np.sin(p * 9 + s * 5) * s]
v, t, c = stoff(ring(ph, 70, jacke), .7, 2, '2f2d31', '4a4850', '1b1a1e')
streif = stufe(.14, .0, np.abs(v[:, 2] + 22.6 + 1.2 * np.cos(np.arctan2(v[:, 0], -(v[:, 1] - 6.5)))) - 1.0); c = mix(c, hexf('e3c43a'), streif); c = mix(c, hexf('c9ccc8'), streif * stufe(.45, .25, np.abs(v[:, 2] + 22.6 + 1.2 * np.cos(np.arctan2(v[:, 0], -(v[:, 1] - 6.5))))))
teile['jacke'] = (v, t, c, 'stoff')
teile = formen('ruiz', teile)
bilder(teile, o, 'RUIZ, Captain der Feuerwache 9: bemalt', 'grau' in sys.argv)
