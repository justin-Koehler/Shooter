"""Oskar, der Techniker, im gemalten Stil.  python3 person_oskar.py ausgabeordner [grau]
Von Justin: älter, etwas chaotisch, buschige Augenbrauen, große Nase, Schutzbrille, ölverschmierte Arbeitskleidung. Sonst unser Vorschlag:
eiförmige Glatze mit weißen Büscheln, abstehende große Ohren, breites schiefes Grinsen."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_teile import *

o = sys.argv[1]; os.makedirs(o, exist_ok=True)
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
f.dazu(k([(0,-2.2,4),(2.8,-2.1,4),(4.8,-1,3.2),(0,-1.4,8),(2.6,-1,8),(0,1.6,10.6),(3,2.6,10.2),(5,2.4,7.6),(6.2,5,3),(5.8,7,8),(5.4,10,2),(0,12.8,3),(3.4,11.4,6.4),(0,8,11),(4.6,9,-2),(0,9,-3),(5.8,.9,1.4)], 1.3, True))
f.dazu(k([(0,-2.1,3),(4.8,-1.5,2.2),(6.2,1,0),(6.4,3,-3),(0,-2.2,-2),(4,-1.6,-3),(5.6,.4,-6.6),(3.6,-1.4,-9),(0,-2.2,-9),(0,-1.8,-10.8),(2.8,-1.4,-10.6),(5,4,-7),(0,4,-9)], .7, True), .7)
f.dazu(k([(2.6,-2.2,-2.4),(4.6,-1.9,-2.6),(5.9,-.3,-2.8),(4.4,-1.8,-4.8),(2.8,-2.1,-4.4),(5,2,-3.4)], .8), .9)
f.dazu(k([(0,-3.2,-9.6),(1.8,-2.9,-9.8),(0,-3.6,-11.6),(1.7,-3.0,-11.6),(3.0,0,-10),(0,0,-11.6)], .5, True), .8)     # vorstehendes Kinn
f.dazu(f.kugel((4.8,3.6,-3.0), 2.0), 1.0); hals(f, 4.2)
f.dazu(k([(0,-2.4,1.6),(0,-2.4,3.2),(1.5,-3.0,1.8),(1.8,-2.8,3.4),(4.6,-2.4,1.8),(4.4,-2.2,3.2),(5.9,-.8,1.2),(0,0,1.5),(3,0,3)], .5, True), .8)
schlaefe(f, 6.3); nacken(f, 5.8)
ohr = k([(5.8,3.0,2.2),(8.8,4.6,3.2),(9.8,6.4,1.6),(9.4,6.4,-2.0),(8.0,5.2,-4.6),(6.2,3.6,-4.4),(5.8,3,-1),(5.8,4.6,1.4),(8,6,3)], .45)
f.dazu(smax(smax(ohr, -f.kugel((9.4,4.0,-.2), 1.9), .25), -f.kugel((8.2,3.4,-2.0), .9), .2), .3)
schaedel = f.f.copy()
AC, AR = A(2.75, -.15, -.2), 1.55
f.weg(f.kugel((2.75,-2.9,-.15), 1.95), .6); lider(f, AC, AR, .55, .50, schraeg=-.05)
nase = smin(k([(0,-2.7,1.2),(.7,-2.6,1.2),(0,-4.6,-1.6),(1.1,-4.0,-1.6),(0,-5.6,-4),(1.0,-5.0,-4),(1.4,-2,-4.2),(0,-2,.6)], .35, True), f.kugel((0,-5.2,-4.6), 1.75), .8)
nase = smin(nase, f.kugel((1.55,-3.7,-5.0), 1.05), .6); nase = smin(nase, f.kugel((-1.55,-3.7,-5.0), 1.05), .6)
f.dazu(nase, .45).weg(f.kugel((1.0,-4.7,-6.3), .5), .25)
f.dazu(k([(0,-3,-6.6),(2.4,-2.6,-7.0),(3.8,-1.4,-7.6),(0,-3,-9),(2,-2.4,-9.4),(0,0,-7),(3.8,0,-8)], .5, True), .8)
zm = -8.0 + .06 * X ** 2 + .07 * X
f.weg(np.maximum(np.abs(Z - zm) - np.clip(.55 - .12 * X ** 2, .1, 1), np.maximum(X - 3.3, Y + 1.4)), .08)           # offener Mund
f.dazu(k([(0,-3.0,-8.9),(1.4,-2.8,-8.7),(2.8,-1.9,-8.0),(0,-2.5,-9.4),(0,-2.2,-8.4)], .2, True), .2)
V, T = f.netz(); m = Malen(V, T, saat=71); S = m.S; x, y, z = S.T
fleck = haut(m, ('c4906f', 'ce9d7c', 'c5685a', 'c05f50', '94605c', 'c46f5c'), bart=.45, bartfarbe='a89a90', lippen='a05a52', augen=(2.75,-.2), nase=(-4.8,-4.6), mund=-8.0)
sp_ = (np.abs(z - (-8.0 + .06 * x ** 2 + .07 * V[:, 0])) < np.clip(.6 - .12 * x ** 2, .1, 1)) & (x < 3.2) & (y < -1) & (y > -2.9); m.C[sp_] = hexf('35161a')
for zz, b in ((5.8,3.6),(4.6,4.0),(7.0,2.4)): m.linie([(0,-2.3,zz),(b*.5,-2.4,zz+.3),(b,-1.7,zz-.2)], .09, '8f5848', .6)
m.linie([(2.2,-3.4,-4.2),(3.8,-2.6,-6.2),(4.2,-1.8,-8.4)], .14, '854c40', .7); m.linie([(1.4,-2.0,-2.0),(2.8,-2.6,-2.4),(4.3,-1.7,-1.8)], .11, '845048', .6)
for dz in (.4, -.3, -1.0): m.linie([(4.6,-1.7,-.2+dz*.6),(5.6,-.6,-.2+dz*1.4)], .07, '854c40', .55)
for c_, r_ in ((A(-3.8,-2.2,-4.0), (1.7,2,.8)), (A(2.0,-2.4,6.6), (1.0,2,.5))):                                        # Ölflecken
    m.C = mix(m.C, hexf('33291f'), stufe(1.1, .4, np.linalg.norm((V - c_) / A(*r_), axis=1) + .4 * rausch(V, 1.6, 5)) * .75)
lidkanten(m, AC, AR, .55, .50, schraeg=-.05)
teile = {'haut': (V, m.T, m.C, 'haut')}; TOENE = ('c9c5bf', '8c8781', 'e6e3de', 'ffffff')
teile['braue'] = (*masse(m, S[:, [0, 2]], [(.7,2.4),(1.0,4.2),(2.2,3.9),(3.2,5.0),(3.9,3.7),(5.4,4.0),(5.4,2.9),(6.4,2.2),(4.8,2.0),(3.0,2.1),(1.6,1.8)], .48, (y < .5) & (z > 1) & (z < 6), (.8,.6), 'b6b1aa', 'f2efe9', rund=.6, zahn=.35), 'braue')
teile['zaehne'] = (*stoff(np.stack([np.c_[np.linspace(-1.9, 1.9, 40), -2.55 + .14 * np.linspace(-1.9, 1.9, 40) ** 2, -7.55 - h + .06 * np.linspace(-1.9, 1.9, 40) ** 2 + .07 * np.linspace(-1.9, 1.9, 40) - .08 * (h > 0) * (np.abs(np.linspace(-1.9, 1.9, 40) - .35) < .22)] for h in np.linspace(0, .62, 6)]), .3, 9, 'e9dfc6', 'f6efdd', 'c3b595'), 'stoff')
for s in (1, -1): teile['auge%d' % s] = (*auge(AC, AR, s, iris=('3b6a78', '8fc0c6', '143038'), blick=(s * -.02, .02), weiss='e2d6c8'), 'auge')
mitte = A(0, 4.5, 2.0)
def p(n, pts, br, d, saat, **kw): teile[n] = (*partie([A(*q) for q in pts], mitte, br, d, saat, TOENE, **kw), 'haar')
rng = np.random.default_rng(5); i = 0
for s in (1, -1):                                                                                                        # wilde Büschel
    for a, h in ((62,3.6),(78,5.0),(95,3.8),(112,4.8),(130,2.8),(150,3.8),(172,2.4),(110,1.0),(145,.0),(175,-1.0)):
        s_, c_ = np.sin(np.radians(a)) * s, -np.cos(np.radians(a)); base = A(5.4*s_, 4.8+6.6*c_, h); out = norm(A(s_, c_*.8, .2)); hoch = rng.uniform(-.5, 2.6)
        p('t%d' % i, [base - out*.8, base + out*1.4 + [0, .4, hoch*.5], base + out*2.4 + [0, 1.4, hoch], base + out*2.6 + [0, 2.8, hoch*1.2 + rng.uniform(-.5,.8)]], 1.25, .8, i, spitze=1.3); i += 1
# Schutzbrille auf der Stirn
def reif(s_): return [(s_*2.7 + 2.0*np.cos(a), -2.95 + .14*abs(s_*2.7+2.0*np.cos(a)) - .12*np.sin(a), 6.3 + 1.6*np.sin(a)) for a in np.linspace(0, 2*np.pi, 30)]
for s in (1, -1):
    teile['reif%d' % s] = (*rohr(reif(s), .55, 'b07a35'), 'auge')
    ph = np.linspace(0, 2*np.pi, 60); g = np.stack([np.c_[s*2.7 + 1.9*t_*np.cos(ph), -2.85 + .14*np.abs(s*2.7+1.9*t_*np.cos(ph)) - .12*t_*np.sin(ph) - .45*(1-t_**2), 6.3 + 1.5*t_*np.sin(ph)] for t_ in np.linspace(.04, 1, 10)])
    teile['glas%d' % s] = (*stoff(g, .25, 3, '2d5a60', '6fb4b4', '17343a'), 'auge')
teile['steg'] = (*rohr([(-.8,-3.0,6.4),(0,-3.4,6.8),(.8,-3.0,6.4)], .35, 'b07a35'), 'auge')
teile['band'] = (*rohr([(4.6,-2.2,6.3),(5.6,.4,6.6),(6.3,4,6.4),(5.2,9.4,5.6),(0,13.1,4.6),(-5.2,9.4,5.6),(-6.3,4,6.4),(-5.6,.4,6.6),(-4.6,-2.2,6.3)], .6, '3a2c22'), 'stoff')
teile['hemd'] = (*stoff(ring(20, kragen(5.0, -13.2, 2.4, 2.4), 34), .5, 1, '9a5a34', 'b87548', '63361c'), 'stoff')
js = rumpf(5.6, 11.5, -14.2)
v, t, c = stoff(ring(60, js), .65, 2, '4a6272', '6d8696', '2c3c47')
c = mix(c, hexf('231d18'), stufe(.25, .6, rausch(v, .28, 14)) * .8); teile['overall'] = (v, t, c, 'stoff')
for s in (1, -1): teile['latz%d' % s] = (*rohr([js(t_, np.array([s*(.8-.25*t_)]))[0] + [0,-.65,.4] for t_ in np.linspace(.08,.95,10)], .75, '33434f'), 'stoff')
teile = formen('oskar', teile)
bilder(teile, o, 'OSKAR, Techniker: bemalt', 'grau' in sys.argv)
