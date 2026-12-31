"""Ben, früher bei Feuerwache 9, im gemalten Stil.  python3 person_ben.py ausgabeordner [grau]
Von Justin: ehemaliger Feuerwehrmann, Jacke mit altem Abzeichen der Wache 9, Kamera. Der Rest ist unser Vorschlag:
Mitte 40, hager und lang, eingefallene Wangen, Hakennase, tiefe Augenringe, kurzer voller Bart, zotteliges dunkles Haar."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_teile import *

o = sys.argv[1]; os.makedirs(o, exist_ok=True)
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
f.dazu(k([(0,-2.4,4),(3,-2.3,4),(5.3,-1.2,3.2),(0,-1.7,7.4),(3,-1.4,7.4),(0,1,10.8),(3.4,2,10.4),(5.6,2,7),(6.3,5,3),(6.0,7,7),(5.4,10,2),(0,13,3),(3.6,12,5),(0,9,11),(4.4,9,-2),(0,9,-3),(5.8,.9,1.6)], .7, True))
f.dazu(k([(0,-2.1,3),(4.8,-1.5,2.4),(6.0,.8,0),(5.6,3,-3),(0,-2.2,-2),(3.0,-1.8,-3),(3.8,.4,-7),(3.0,-1.2,-11),(0,-2,-11),(0,-2,-13),(2.2,-1.6,-13),(4,4,-8),(0,4,-10)], .3, True), .4)
f.dazu(k([(2.8,-2.3,-1.6),(5.0,-1.8,-1.6),(6.2,.4,-1.8),(4.4,-1.4,-3.6),(3,-2.0,-3.2),(5,2,-3)], .4), .9)
f.weg(f.kugel((5.0,-2.8,-6.4), 2.3), 1.2)
f.dazu(k([(3.8,0,-8),(5.2,2,-7),(4.6,3,-11),(2.8,0,-12),(4,4,-9)], .5), .9)
f.dazu(f.kugel((4.4,3.6,-3.0), 1.9), 1.0); hals(f, 4.0)
f.dazu(k([(0,-2.6,1.6),(0,-2.6,3.2),(1.4,-3.2,1.6),(1.7,-3.0,3.4),(4.8,-2.6,1.6),(4.6,-2.4,3.2),(6.1,-.8,1.2),(0,0,1.5),(3,0,3)], .3, True), .7)
schlaefe(f, 6.2); nacken(f, 5.6)
ohr = k([(5.4,3.2,1.4),(7.2,4.8,2.0),(7.6,6.4,.8),(7.2,6.2,-2.0),(6.4,5.0,-4.0),(5.4,3.6,-4.0),(5.2,3.2,-1),(5.3,4.6,1)], .35)
f.dazu(smax(smax(ohr, -f.kugel((7.5,4.3,-.3), 1.3), .2), -f.kugel((6.8,3.8,-1.8), .7), .2), .3)
schaedel = f.f.copy()
AC, AR = A(2.85, -.1, -.3), 1.55
f.weg(f.kugel((2.85,-3.0,-.3), 2.05), .5); lider(f, AC, AR, .38, .52, schraeg=-.14)
nase = smin(k([(0,-2.9,1.4),(.6,-2.8,1.4),(0,-4.8,-1.4),(.8,-4.3,-1.4),(0,-5.4,-3.6),(.9,-4.8,-3.6),(0,-5.0,-5.8),(.7,-4.4,-5.2),(1.2,-2,-4.6),(0,-2,1)], .15, True), k([(.8,-4.3,-4),(1.9,-2.6,-4.3),(2.0,-2.2,-5.2),(.9,-3.8,-5.2),(1,-2,-4)], .25), .3)
nase = smin(nase, k([(-.8,-4.3,-4),(-1.9,-2.6,-4.3),(-2.0,-2.2,-5.2),(-.9,-3.8,-5.2),(-1,-2,-4)], .25), .3)
f.dazu(nase, .3).weg(f.kugel((.75,-3.9,-5.6), .4), .2)
f.dazu(k([(0,-3,-6.3),(1.8,-2.7,-6.8),(2.9,-1.6,-8.4),(0,-3,-8.8),(1.5,-2.6,-9.8),(0,0,-7),(3,0,-8.6)], .4, True), .7)
f.dazu(k([(0,-3.25,-9.0),(1.2,-3.0,-9.0),(2.2,-2.0,-9.2),(0,-2.9,-9.7),(0,-2.4,-8.6)], .15, True), .25)
zm = -8.55 - .07 * X ** 2
f.weg(np.maximum(np.abs(Z - zm) - .10, np.maximum(X - 2.4, Y + 2.4)), .05)
V, T = f.netz(); m = Malen(V, T, saat=61); S = m.S; x, y, z = S.T
fleck = haut(m, ('bd957c', 'c5a088', 'a8776a', 'a96b5e', '7a5560', 'ad6f60'), bart=.7, bartfarbe='56443b', lippen='94625a', augen=(2.85,-.4), nase=(-4.6,-4.4), mund=-8.6)
m.C = mix(m.C, hexf('6a4658'), fleck((2.8,-2,-2.0), (1.9,1.8,.8)) * .5); m.C = mix(m.C, hexf('7a5a55'), fleck((4.6,-1,-6.4), (1.6,2,2.4)) * .4)
for zz, b in ((6.4,3.6),(5.3,4.0)): m.linie([(0,-2.5,zz),(b*.5,-2.6,zz-.2),(b,-2.0,zz+.1)], .09, '8a5a4c', .6)
m.linie([(.55,-3.4,3.2),(.8,-3.6,1.6)], .09, '704842', .7); m.linie([(1.8,-3.3,-4.2),(3.0,-2.6,-6.2),(3.6,-1.8,-9.4)], .14, '6e463e', .7)
m.linie([(1.4,-2.0,-2.3),(2.9,-2.6,-2.8),(4.5,-1.6,-2.1)], .13, '6e4652', .65)
lidkanten(m, AC, AR, .38, .52, schraeg=-.14)
teile = {'haut': (V, m.T, m.C, 'haut')}; TOENE = ('33281f', '17110d', '4f3f31', '7d6a57')
teile['braue'] = (*masse(m, S[:, [0, 2]], [(.6,2.1),(1.2,3.1),(2.8,2.9),(4.4,2.6),(5.9,1.6),(6.1,1.0),(4.8,1.5),(3.0,1.8),(1.4,1.7)], .27, (y < .5) & (z > .4) & (z < 4.4), (.95,-.25), '2a201a', '55453a', rund=.5, zahn=.22), 'braue')
teile['bart'] = (*masse(m, S[:, [0, 2]], [(-1,-9.5),(1.4,-9.7),(3.0,-9.0),(4.2,-7.0),(5.6,-4.6),(6.6,-3.0),(6.4,-9),(4.2,-14),(-1,-14.6)], .55, (y < 2.6) & (z < -3) & (z > -14.5), (.25,-.95), '302620', '5e4f42', rund=.9, zahn=.3, dicht=9), 'braue')
teile['schnurrbart'] = (*masse(m, S[:, [0, 2]], [(-1,-6.2),(1.2,-6.3),(2.6,-7.4),(3.4,-9.6),(2.2,-8.6),(.8,-8.1),(-1,-8.1)], .6, (y < -1.2) & (z < -5.6) & (z > -10) & (y > -4.0), (.55,-.84), '2c221c', '5a4a3e', rund=.6, zahn=.2), 'braue')
for s in (1, -1): teile['auge%d' % s] = (*auge(AC, AR, s, iris=('44606e', '8aa6b0', '172830'), blick=(-.04, -.04), weiss='d2c2b6'), 'auge')
mitte = A(0, 4.5, 3.0)
teile['kappe'] = kappe(f, schaedel, .5, ([0,30,48,62,82,95,120,150,180], [7.8,7.4,6.0,3.0,1.2,1.6,-4,-6,-7]), TOENE, 8)
rng = np.random.default_rng(3)
def p(n, pts, br, d, saat, **kw): teile[n] = (*partie([A(*q) for q in pts], mitte, br, d, saat, TOENE, **kw), 'haar')
for i, (a, hoch, tief) in enumerate(((0,11.6,7.0),(28,11.4,5.6),(-30,11.6,4.8),(58,11.0,2.0),(-60,11.2,1.0),(90,10.6,-2),(-92,10.6,-2.6),(122,10.6,-5),(-124,10.6,-5.4),(155,10.8,-6.6),(-156,10.8,-6.4),(180,11,-7.4))):
    s_, c_ = np.sin(np.radians(a)), -np.cos(np.radians(a)); j = rng.uniform(-.5, .5)
    p('h%d' % i, [(.5*s_,6,11.0),(3.6*s_+j,4.8+5.2*c_,hoch),(6.9*s_,4.8+8.0*c_,hoch-3.6),(7.2*s_+j,4.8+8.6*c_,(hoch+tief)/2-2),(7.6*s_,4.8+9.0*c_,tief)], 2.2, 1.0, 1+i, spitze=1.4)
p('straehne', [(1.8,-.6,10.0),(.6,-3.0,9.0),(-1.6,-3.6,6.4),(-2.6,-3.4,4.0)], .7, .35, 20, spitze=1.3)
teile['hemd'] = (*stoff(ring(20, kragen(4.9, -14.6, 2.6, 1.2), 34), .4, 1, '7b7d74', '9a9c92', '4d4f48'), 'stoff')
teile['kragen'] = (*stoff(ring(24, kragen(6.0, -16.4, 3.4, 3.0), 44), .7, 2, '6e2f26', '94483a', '401a15'), 'stoff')
js = rumpf(6.0, 12, -15.6)
teile['jacke'] = (*stoff(ring(60, js), .7, 3, '5f2a23', '854036', '351612'), 'stoff')
# altes Abzeichen der Wache 9 auf der Brust (linke Seite) und Kameragurt
ab = js(.34, np.array([.55]))[0] + [.3, -.75, .2]
def scheibe(r, farbe, vor): 
    ph = np.linspace(0, 2 * np.pi, 40); g = np.stack([np.c_[ab[0] + r * s * np.cos(ph), ab[1] - vor + .25 * s ** 2 + .45 * r * s * np.cos(ph), ab[2] + r * s * np.sin(ph) * 1.1] for s in np.linspace(.04, 1, 10)])
    return (*stoff(g, .35, 4, farbe, farbe, farbe), 'stoff')
teile['abz'] = scheibe(2.1, 'b98a32', 0); teile['abz2'] = scheibe(1.5, '7c2018', .35)
teile['neun'] = (*rohr([ab + [a, -.75 + .45 * a, b] for a, b in ((.45,.25),(.0,.05),(-.4,.35),(-.05,.8),(.42,.55),(.45,.25),(.3,-.35),(-.25,-.8))], .17, 'f1e6c8', n=60), 'stoff')
teile['gurt'] = (*rohr([js(t_, np.array([-.85 + 1.0 * t_]))[0] + [0, -.7, .5] for t_ in np.linspace(.02, .9, 12)], .65, '262222'), 'stoff')
teile = formen('ben', teile)
bilder(teile, o, 'BEN, früher Feuerwache 9: bemalt', 'grau' in sys.argv)
