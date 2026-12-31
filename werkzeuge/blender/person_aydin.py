"""Frau Aydin, ältere Bewohnerin, im gemalten Stil.  python3 person_aydin.py ausgabeordner [grau]
Aussehen ist unser Vorschlag: Anfang 70, kurzes rundes Gesicht, silbernes Haar mit Mittelscheitel und tiefem Knoten, pflaumenfarbene Strickjacke."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_teile import *

o = sys.argv[1]; os.makedirs(o, exist_ok=True)
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
f.dazu(k([(0,-2.3,3.5),(3.2,-2.2,3.5),(5.8,-1,2.8),(0,-1.6,6.4),(3.4,-1.2,6.4),(0,1,9.2),(4,2,8.8),(6.6,2,6),(7.2,5,3),(6.8,7,6),(5.8,10,2),(0,12.6,2),(4,11.4,4.5),(0,9,9.4),(5,9,-3),(0,9,-3.5),(6.5,.8,1.4),(5.8,.4,-1)], 1.1, True))
f.dazu(k([(0,-2.1,2.6),(5,-1.4,2),(6.6,1,-1),(6.6,3,-3.4),(0,-2.2,-2),(3.8,-1.8,-3),(5.8,0,-6),(3.8,-1.4,-8.4),(0,-2.2,-8),(0,-1.6,-9.6),(2.4,-1.4,-9.4),(5,4,-7),(0,4,-8)], .8, True), .7)
f.dazu(k([(2.4,-2.2,-2.6),(4.6,-2.0,-2.8),(5.8,-.4,-2.8),(4.6,-1.8,-5.4),(2.8,-2.2,-5),(5,2,-4)], 1.0), .8)               # Apfelbäckchen
f.dazu(k([(3.0,-1.8,-6.6),(4.9,-.8,-6.4),(4.6,0,-9),(2.8,-1.6,-9.2),(4,2,-7)], .8), .7)                                   # Hängebäckchen
f.dazu(k([(0,-3,-8.8),(1.4,-2.7,-8.9),(0,-3,-10.2),(1.3,-2.5,-10.2),(2.6,0,-9),(0,0,-10.6)], .6, True), .9)
f.dazu(f.kugel((5.0,3.6,-3.0), 2.0), 1.0); hals(f, 4.4)
f.dazu(k([(0,-2.3,1.6),(0,-2.3,3.2),(2,-2.7,2.0),(2,-2.5,3.3),(4.8,-2.1,1.6),(4.6,-2.0,3),(6,-.6,1),(0,0,1.6),(3,0,3)], .7, True), 1.0)
schlaefe(f, 6.7); nacken(f, 6.0)
ohr = k([(5.8,3.2,.9),(7.6,4.6,1.4),(8.0,6.0,.4),(7.6,5.8,-2.2),(6.8,4.6,-4.2),(5.8,3.4,-4.2),(5.6,3,-1),(5.6,4.4,.6)], .4)
f.dazu(smax(ohr, -f.kugel((8.0,4.0,-.8), 1.2), .2), .35)
schaedel = f.f.copy()
AC, AR = A(2.9, -.15, -.3), 1.55
f.weg(f.kugel((2.9,-2.9,-.3), 1.9), .7); lider(f, AC, AR, .42, .50, schraeg=-.12)
nase = smin(k([(0,-2.6,.6),(.5,-2.5,.6),(0,-3.8,-1.6),(.75,-3.4,-1.6),(0,-4.6,-3.6),(.8,-4.1,-3.8),(0,-3.9,-5.3),(1.4,-2,-4.4),(0,-2,.4)], .25, True), f.kugel((0,-3.9,-4.2), .95), .7)
nase = smin(nase, f.kugel((1.0,-3.1,-4.3), .7), .6); nase = smin(nase, f.kugel((-1.0,-3.1,-4.3), .7), .6)
f.dazu(nase, .45).weg(f.kugel((.68,-3.65,-5.15), .34), .2)
f.dazu(k([(0,-2.9,-5.8),(2,-2.6,-6.2),(3,-1.7,-7.4),(0,-2.9,-8),(1.6,-2.5,-8.8),(0,0,-6.6),(3,0,-7.6)], .7, True), .8)
f.dazu(k([(0,-3.15,-6.7),(1.1,-3.0,-6.7),(2.7,-2.1,-6.7),(0,-2.85,-6.3),(0,-2.3,-7.2),(2.4,-1.9,-6.6)], .14, True), .3)
f.dazu(k([(0,-3.1,-7.6),(1.3,-2.9,-7.5),(2.4,-2.2,-7.0),(0,-2.7,-8.2),(0,-2.2,-7.2)], .2, True), .3)
zm = -7.18 + .085 * X ** 2
f.weg(np.maximum(np.abs(Z - zm) - .08, np.maximum(X - 2.7, Y + 2.4)), .05)
V, T = f.netz(); m = Malen(V, T, saat=41); S = m.S; x, y, z = S.T
haut(m, ('b9846a', 'c39176', 'b86a5a', 'ae6655', '8d5c57', 'ad6c5a'), lippen='975052', augen=(2.9,-.3), nase=(-4.2,-4.2), mund=-7.18)
falte = lambda P, br=.09, d=.6: m.linie(P, br, '7c4a3e', d)
for zz, b in ((6.2,3.8),(5.0,4.2),(3.9,2.6)): falte([(0,-2.4,zz),(b*.5,-2.5,zz+.2),(b,-1.8,zz-.4)])
for dz, l in ((.5,1.3),(0,1.5),(-.55,1.2)): falte([(4.8,-1.7,-.3+dz*.6),(5.4,-1.0,-.3+dz),(5.4+l*.5,-.2,-.3+dz*1.6)], .07)
falte([(1.7,-3.1,-4.0),(3.0,-2.8,-5.6),(3.3,-2.4,-7.0),(3.0,-2.2,-8.2)], .13, .7); falte([(1.4,-2.1,-2.1),(3,-2.6,-2.45),(4.4,-1.8,-1.9)], .12)
for u in (.4, 1.0): falte([(u,-3.1,-6.0),(u*1.15,-3.2,-6.6)], .05, .45)
lidkanten(m, AC, AR, .42, .50, schraeg=-.12, oben=('4a2620', .11, .85))
TOENE = ('a9a5a2', '6f6a68', 'cbc7c2', 'efece6'); teile = {'haut': (V, m.T, m.C, 'haut')}
teile['braue'] = (*masse(m, S[:, [0, 2]], [(1.0,1.9),(1.6,2.5),(3.0,3.0),(4.4,2.5),(5.3,1.4),(4.2,2.0),(2.8,2.3),(1.5,1.9)], 0.13, (y < .5) & (z > .6) & (z < 4.4), (.95,.2), '8a8582', 'c9c5c0', rund=.3, zahn=.18), 'braue')
for s in (1, -1):
    teile['auge%d' % s] = (*auge(AC, AR, s, iris=('4b3624', '93704a', '20130a'), blick=(0, 0), weiss='ddcbbd'), 'auge')
    teile['ohrring%d' % s] = (*rohr([(s*(6.9+.3*np.sin(a)), 3.4+.45*np.sin(a), -4.6-.6*np.cos(a)) for a in np.linspace(0, 2*np.pi, 20)], .2, 'cfa24a'), 'auge')
teile['kappe'] = kappe(f, schaedel, .55, ([0,25,50,70,90,120,150,180], [5.6,5.2,3.0,.6,1.4,-4,-6,-7]), TOENE, 5)
mitte = A(0, 4.5, 2.0)
def p(n, pts, br, d, saat, **kw): teile[n] = (*partie([A(*q) for q in pts], mitte, br, d, saat, TOENE, **kw), 'haar')
for s in (1, -1):                                                                                                        # Mittelscheitel, Wellen nach hinten
    p('a%d' % s, [(s*.4,.5,8.0),(s*1.6,-2.4,7.4),(s*4.8,-1.6,5.6),(s*7.0,1.4,2.6),(s*7.4,5,-.5),(s*5.6,9,-3)], 2.0, 1.1, 2 + s, rillen=3)
    p('b%d' % s, [(s*.5,2,9.6),(s*3.6,1,10.2),(s*6.8,3.4,7.0),(s*7.8,7,3),(s*5.4,11,-1),(s*2,12.6,-3)], 2.6, 1.3, 5 + s, rillen=3)
    p('c%d' % s, [(s*.5,6,10.0),(s*3.4,9,9.0),(s*4.6,12,4),(s*3,13,-1),(s*.6,12.4,-4)], 2.6, 1.2, 8 + s)
    p('lose%d' % s, [(s*5.4,-.8,4.6),(s*6.5,-.6,1.6),(s*6.0,-1.0,-.8),(s*6.5,-.8,-2.6)], .35, .2, 11 + s, spitze=1.3)
for j in range(9):                                                                                                       # Knoten
    a = j * 2.4; c = A(1.5*np.cos(a), 13.0 + .8*np.sin(a*1.7), -3.6 + 1.5*np.sin(a))
    teile['k%d' % j] = (*partie([c, c+[2*np.cos(a+1.4), .8, 2*np.sin(a+1.4)], c+[2.3*np.cos(a+3), .9, 2.3*np.sin(a+3)], c+[1.2*np.cos(a+4.4), 0, 1.2*np.sin(a+4.4)]], A(0,9,-3.6), 1.4, 1.0, j, TOENE, spitze=2.4), 'haar')
teile['kragen'] = (*stoff(ring(24, kragen(5.4, -12.6, 2.2, 1.6), 30), .7, 1, '5e3552', '7d4c70', '3c2035'), 'stoff')
teile['jacke'] = (*stoff(ring(60, rumpf(5.6, 11, -13.6)), .6, 2, '6b3d5e', '8a5a7b', '45243d'), 'stoff')
teile['bluse'] = (*stoff(ring(20, rumpf(5.0, 9, -13.2)), .3, 3, 'd8cdb6', 'efe7d4', 'a2957d'), 'stoff')
teile = formen('aydin', teile)
bilder(teile, o, 'FRAU AYDIN: bemalt', 'grau' in sys.argv)
