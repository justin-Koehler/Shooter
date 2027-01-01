"""Die sechs Bürger der Straße (leute_buerger.py) im gemalten Stil: eigener Kopf je Person statt der Köpfe aus leute.py.
    python3 person_buerger.py ausgabeordner buerger_a [grau]
Ein Gerüst, sechs Gesichter: jede Person hat eigene Wangen, Kiefer, Nase, Augen, Mund, Brauen, Haare und eine leichte
Schieflage. Haut, Haarfarbe und Alter passen zu Körper und Kleidung in leute_buerger.py. Aussehen ist unser Vorschlag.
Lage in cm: x links, -y vorn, z hoch (wie person_ben.py)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_teile import *

# haut: Grund, Stirn, Wange, Nase, Augenpartie, Ohr
P = dict(
    buerger_a=dict(   # junger Mann: kantiger Kiefer, hohe Wangenknochen, gerade Nase, Tolle, Bartschatten
        haut=('dca684', 'e4b291', 'c9806a', 'c47a64', 'ad7766', 'cc7e68'), lippe='b56a60', bart=.28, bartfarbe='7a5546',
        iris=('3a6284', '7fa8c4', '17293a'), lid=(.58, .52, .06), braue=(.34, .0, '4a2c1c', '7a5036'), haar=('6a4028', '3a2114', '8c5a38', 'bd8a5c'),
        nase=(-4.9, -4.0, .75), mund=(-8.3, 2.4, .11), wange=1.0, kiefer=(6.0, -11.6), kinn=2.2, alter=0.,
        breite=((10, 2, -4, -8, -11.5, -15), (1, 1, 1.04, 1.12, 1.06, .95)), hoehe=((-11, -15, -22), (-11, -14.4, -20))),
    buerger_b=dict(   # Frau 35: schmales Kinn, volle Lippen, kleine Stupsnase, mandelförmige grüne Augen, Dutt
        haut=('ecc0a0', 'f2caac', 'd9887a', 'd28a78', 'bd8478', 'd98c7a'), lippe='b4464a', bart=0., bartfarbe='000000',
        iris=('3c6a44', '88b488', '16301c'), lid=(.66, .50, .14), braue=(.20, .25, '5a2416', '8c4228'), haar=('8a3420', '4e1a10', 'ac4a2c', 'd8804c'),
        nase=(-4.2, -3.7, .6), mund=(-8.0, 2.2, .09), wange=1.1, kiefer=(5.0, -11.0), kinn=1.4, alter=0.,
        breite=((10, 2, -3, -7, -11, -15), (1, 1, 1.03, .98, .9, .88)), hoehe=((-9, -13, -22), (-9, -11.8, -19))),
    buerger_c=dict(   # großer Mann 40: breite Nase, schwere Brauen, voller Bart, Basecap
        haut=('8a573a', '95603f', '7c4433', '7a4030', '5f3628', '7c4634'), lippe='6e3a34', bart=.6, bartfarbe='241610',
        iris=('3a2414', '6a4426', '140c06'), lid=(.48, .48, -.02), braue=(.40, -.1, '140c08', '33221a'), haar=('1e1410', '0e0806', '30221a', '56402f'),
        nase=(-4.6, -4.1, 1.25), mund=(-8.5, 2.9, .09), wange=1.0, kiefer=(6.4, -12.0), kinn=2.6, alter=.25,
        breite=((10, 2, -4, -9, -12, -16), (1.02, 1.04, 1.1, 1.16, 1.14, 1.1)), hoehe=((-11, -15, -22), (-11, -14.6, -21))),
    buerger_d=dict(   # ältere Frau 68: weiche Wangen, Falten, grauer Bob
        haut=('e3b197', 'e9bba2', 'd28674', 'c98170', 'ad7c74', 'cf8a78'), lippe='a95c5c', bart=0., bartfarbe='000000',
        iris=('46607a', '94acc0', '1c2a36'), lid=(.46, .44, -.10), braue=(.17, .1, '8a8480', 'b4aea8'), haar=('b4b0ae', '7e7a7c', 'd4d0cc', 'f0ece6'),
        nase=(-4.7, -3.9, .85), mund=(-8.4, 2.2, .04), wange=1.35, kiefer=(5.0, -11.2), kinn=1.7, alter=.8,
        breite=((10, 2, -3, -7, -11, -15), (1, 1.02, 1.06, 1.07, 1.0, .98)), hoehe=((-10, -14, -22), (-10, -12.6, -19))),
    buerger_e=dict(   # Jugendliche 16: rundes Gesicht, große Augen, kleine Nase, hoher Pferdeschwanz
        haut=('c08766', 'c99270', 'b4644e', 'ad5f4c', '8f5446', 'b56650'), lippe='9c4a46', bart=0., bartfarbe='000000',
        iris=('4a2c18', '8a5c34', '190e06'), lid=(.82, .66, .08), braue=(.20, .15, '1c100c', '402a20'), haar=('2a1c16', '140c0a', '4a3428', '7c5c46'),
        nase=(-3.9, -3.3, .72), mund=(-7.5, 2.0, .13), wange=1.15, kiefer=(4.7, -10.2), kinn=1.5, alter=0.,
        breite=((10, 2, -3, -7, -11, -15), (1.02, 1.04, 1.07, 1.0, .9, .85)), hoehe=((0, -5, -9, -11, -15, -22), (0, -4.3, -7.8, -9.4, -12.4, -18))),
    alvarez=dict(     # Mrs. Alvarez, Nachbarin an der Wache, weit über 80: eingefallene Wangen, tiefe Falten, weißer Knoten
        haut=('c99a7c', 'd2a68a', 'b87060', 'b06656', '8a5a56', 'b46e62'), lippe='8e524e', bart=0., bartfarbe='000000',
        iris=('5a4a3a', '9a8670', '241a12'), lid=(.34, .40, -.18), braue=(.10, .0, 'b8b2ac', 'e0dcd6'), haar=('e8e6e4', 'b0acae', 'f8f6f4', 'ffffff'),
        nase=(-5.2, -4.0, .9), mund=(-8.2, 2.1, -.02), wange=.75, kiefer=(4.8, -11.0), kinn=1.8, alter=1.5,
        breite=((10, 2, -3, -7, -11, -15), (.97, 1, 1.02, .98, .93, .95)), hoehe=((-10, -14, -22), (-10, -12.4, -18.6))),
    buerger_f=dict(   # älterer Herr 74: große Nase, weiße Brauen und Schnauzer, Brille, Schiebermütze
        haut=('dba182', 'e2ac8e', 'c87462', 'be6656', '9c6a62', 'c8786a'), lippe='9c5852', bart=.2, bartfarbe='cfc8c0',
        iris=('56687a', '9cb0c0', '222c36'), lid=(.40, .42, -.14), braue=(.36, -.15, 'd8d2ca', 'f4f0ea'), haar=('e6e2dc', 'b4aca4', 'f6f2ec', 'ffffff'),
        nase=(-5.6, -4.8, 1.05), mund=(-8.8, 2.3, .02), wange=.8, kiefer=(5.4, -12.2), kinn=2.0, alter=1.,
        breite=((10, 2, -4, -9, -12, -15), (.98, 1, 1.03, 1.08, 1.04, 1)), hoehe=((-10, -14, -22), (-10, -13, -19.5))),
    gala_holm=dict(   # Ratsfrau Holm, um 60: hohe Wangenknochen, schmale rote Lippen, gehobene Braue, silbern gestreifter Hochsteckknoten
        haut=('e8c0a8', 'eec9b0', 'cc8274', 'c8806e', 'a87a74', 'cc8878'), lippe='8e1e34', bart=0., bartfarbe='000000',
        iris=('4a5a6a', '98aab8', '1c242c'), lid=(.42, .44, .10), braue=(.14, .55, '4a4448', '807a80'), haar=('4c4450', '26222c', '8a8490', 'd8d4dc'),
        nase=(-4.9, -4.1, .65), mund=(-8.2, 2.3, -.04), wange=.8, kiefer=(4.6, -11.2), kinn=1.4, alter=.65,
        breite=((10, 2, -3, -7, -11, -15), (1, 1, 1.04, .95, .88, .86)), hoehe=((-10, -14, -22), (-10, -12.8, -19.5))),
    gala_teo=dict(    # Teo, Kellner, Anfang 20: warme dunkle Haut, große wache Augen, kurze Locken
        haut=('a86e4c', 'b47a56', '9c5a44', '98563e', '7a4636', '9e5e48'), lippe='8a4a42', bart=.12, bartfarbe='2a1a14',
        iris=('40260f', '7a5026', '160c04'), lid=(.72, .58, .04), braue=(.24, .35, '18100c', '3a281e'), haar=('221812', '100a08', '3a2a20', '66503e'),
        nase=(-4.4, -3.8, 1.0), mund=(-8.1, 2.5, .12), wange=1.05, kiefer=(5.2, -11.0), kinn=1.7, alter=0.,
        breite=((10, 2, -3, -7, -11, -15), (1, 1.01, 1.04, 1.02, .95, .9)), hoehe=((-10, -14, -22), (-10, -13, -19.5))),
    gala_vale=dict(   # Direktor Vale, um 55: kantiger Kiefer, lange gerade Nase, tiefe schmale Augen, silbernes Haar glatt zurück
        haut=('d6a488', 'deae92', 'b87264', 'b06c5c', '8e625e', 'bc7666'), lippe='94584e', bart=.18, bartfarbe='8a8488',
        iris=('5a7c90', 'aac8d8', '203440'), lid=(.34, .40, .02), braue=(.30, -.2, '6a6468', 'a8a4a8'), haar=('b0acb0', '6a666c', 'd8d6da', 'ffffff'),
        nase=(-5.6, -4.5, .8), mund=(-8.7, 2.5, -.03), wange=.75, kiefer=(6.2, -12.4), kinn=2.5, alter=.55,
        breite=((10, 2, -4, -8, -11.5, -15), (1, 1, 1.02, 1.08, 1.08, 1)), hoehe=((-11, -15, -22), (-11, -15.2, -21))))

o, NAME = sys.argv[1], sys.argv[2]; os.makedirs(o, exist_ok=True); GRAU = 'grau' in sys.argv; q = P[NAME]
saat = 70 + (7 + len(NAME) if NAME.startswith('gala') else 'abcdefz'.index(NAME[-1]))
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
# ---------------------------------------------------------------- Schädel, Wangenknochen, Kiefer, Kinn
f.dazu(k([(0,-2.4,4),(3,-2.3,4),(5.3,-1.2,3.2),(0,-1.7,7.4),(3,-1.4,7.4),(0,1,10.8),(3.4,2,10.4),(5.6,2,7),(6.3,5,3),(6.0,7,7),(5.4,10,2),(0,13,3),(3.6,12,5),(0,9,11),(4.4,9,-2),(0,9,-3),(5.8,.9,1.6)], .7, True))
kx, kz = q['kiefer']
f.dazu(k([(0,-2.3,3),(4.8,-1.6,2.4),(6.1,.8,0),(5.8,3,-3),(0,-2.4,-2),(3.2,-2.0,-3),(kx,.2,-7.4),(3.0,-1.6,kz+.4),(0,-2.3,kz+.4),(0,-2.0,kz-1),(2.0,-1.6,kz-1),(4.2,4,-8),(0,4,-10)], .35, True), .5)
w = q['wange']
f.dazu(k([(2.6,-2.4,-1.4),(4.9,-2.0,-1.3),(6.1,.2,-1.6),(4.3,-1.6,-3.6*w),(2.8,-2.1,-3.2*w),(5,2,-3)], .4), .8)                        # Wangenknochen
if w > 1.05: f.dazu(k([(2.0,-2.3,-3.4),(4.2,-2.2,-3.4),(5.4,-.4,-4),(5.0,0,-7),(3.4,-1.9,-7.4),(2.2,-2.1,-5.8),(5,2,-5),(3,2,-5)], 1.0), 1.4)      # volle Wangen
else: f.weg(f.kugel((5.3,-2.9,-6.2), 2.2), 1.2)                                                                                          # eingezogen
f.dazu(f.kugel((0,-2.2,kz+.9), q['kinn']), 1.2)
f.dazu(f.kugel((4.3,3.6,-3.0), 1.9), 1.0); hals(f, 4.4 if kx > 5.8 else 3.7)
f.dazu(k([(0,-2.6,1.6),(0,-2.6,3.2),(1.4,-3.1,1.7),(1.7,-2.95,3.3),(4.8,-2.6,1.6),(4.6,-2.4,3.1),(6.1,-.8,1.2),(0,0,1.5),(3,0,3)], .35, True), .8)   # Brauenbogen
schlaefe(f, 6.2); nacken(f, min(kx + .2, 5.8))
ohr = k([(5.4,3.2,1.4),(7.0,4.8,1.9),(7.4,6.4,.8),(7.0,6.2,-1.8),(6.3,5.0,-3.6),(5.4,3.6,-3.6),(5.2,3.2,-1),(5.3,4.6,1)], .35)
f.dazu(smax(smax(ohr, -f.kugel((7.3,4.3,-.3), 1.25), .2), -f.kugel((6.7,3.8,-1.7), .65), .2), .3)
schaedel = f.f.copy()
# ---------------------------------------------------------------- Augen mit Lidern
AC, AR = A(2.85, -.15, -.25), 1.62 if q['lid'][0] > .7 else 1.55
hoch, tief, schraeg = q['lid']
f.weg(f.kugel((2.85,-3.0,-.25), 2.05), .5); lider(f, AC, AR, hoch, tief, schraeg=schraeg, sack=q['alter'] > .2)
# ---------------------------------------------------------------- Nase: Rücken, Spitze, Flügel
nz, ny, nb = q['nase']
nase = smin(k([(0,-2.9,1.3),(.55,-2.8,1.3),(0,ny+.4,-1.4),(.55+.15*nb,ny+.8,-1.4),(0,ny-.5,nz+1.0),(.8*nb,ny+.1,nz+1.0),(1.1*nb,-2,nz),(0,-2,1)], .18, True), f.kugel((0, ny, nz), .55 + .42 * nb), .9)
for s in (1, -1): nase = smin(nase, f.kugel((s * (.35 + .8 * nb), ny + 1.0, nz - .25), .35 + .3 * nb), .55)
f.dazu(nase, .4).weg(f.kugel((.45 + .35 * nb, ny + .5, nz - .85), .28), .2).weg(f.kugel((-.45 - .35 * nb, ny + .5, nz - .85), .28), .2)
# ---------------------------------------------------------------- Mund: Ober- und Unterlippe, Spalt mit Winkel
mz, mb, mw = q['mund']
f.dazu(k([(0,-3,mz+2),(1.8,-2.7,mz+1.5),(mb+.4,-1.6,mz-.1),(0,-3.0,mz-.4),(1.5,-2.6,mz-1.4),(0,0,mz+1),(3,0,mz-.4)], .45, True), .8)
f.dazu(k([(0,-3.4,mz+.55),(.9,-3.3,mz+.55),(mb,-2.0,mz-.2),(0,-3.0,mz+1.0),(0,-2.4,mz),(mb-.2,-1.8,mz+.3)], .14, True), .28)
f.dazu(k([(0,-3.35,mz-.55),(1.1,-3.1,mz-.6),(mb-.2,-2.0,mz-.45),(0,-3.0,mz-1.15),(0,-2.4,mz-.2),(1.5,-2.4,mz-1.0)], .2, True), .28)
zm = mz + mw * X ** 2
f.weg(np.maximum(np.abs(Z - zm) - .11, np.maximum(X - mb, Y + 2.3)), .05)
V, T = f.netz(); m = Malen(V, T, saat=saat); S = m.S; x, y, z = S.T
# ---------------------------------------------------------------- Farbe
fleck = haut(m, q['haut'], bart=q['bart'], bartfarbe=q['bartfarbe'], lippen=q['lippe'], augen=(2.85, -.35), nase=(ny, nz), mund=mz)
m.C = mix(m.C, hexf(q['haut'][4]), fleck((2.85,-2,-1.9), (1.9,1.8,.7)) * (.25 + .3 * q['alter']))                       # unter den Augen
m.C = mix(m.C, hexf(q['haut'][2]), fleck((4.4,-1.6,-3.0), (1.8,2,1.3)) * .35)
a = q['alter']
if a > .15:
    for zz, b in ((6.3, 3.5), (5.2, 3.9)): m.linie([(0,-2.5,zz),(b*.5,-2.6,zz-.2),(b,-2.0,zz+.1)], .09, q['haut'][4], .65 * a)
    m.linie([(1.0+nb*.6,-3.3,nz+.4),(2.5,-2.8,nz-1.4),(mb+.7,-2.0,mz-1.0)], .14, q['haut'][4], .75 * a)
    m.linie([(1.6,-2.2,-1.9),(2.9,-2.7,-2.45),(4.3,-1.8,-1.8)], .12, q['haut'][4], .6 * a)
    for d in (.5, -.3): m.linie([(4.8,-2.0,d),(5.9,-.8,d+d*.9)], .09, q['haut'][4], .55 * a)
lidkanten(m, AC, AR, hoch, tief, schraeg=schraeg, oben=('3a1e1a' if NAME[-1] in 'be' else '5a3028', .19 if NAME[-1] in 'be' else .14, .92))
teile = {'haut': (V, m.T, m.C, 'haut')}
# ---------------------------------------------------------------- Brauen (leicht ungleich), Augen
dick, bogen_, dunkel, hell = q['braue']
def braue(n, seite, hub):
    # Gestalt über den Augen: innen breiter, außen spitz; bogen_ hebt die Mitte, hub eine Seite (Asymmetrie)
    pts = [(.6, 1.35), (1.3, 1.8 + dick * 2.2), (3.0, 2.0 + bogen_ + dick * 2.0), (4.6, 1.75 + bogen_ * .6 + dick), (5.7, .9), (4.6, 1.25 + bogen_ * .5), (3.0, 1.35 + bogen_ * .8), (1.4, 1.15)]
    teile[n] = (*masse(m, np.c_[S[:, 0], S[:, 2] - hub], [(u_, v_) for u_, v_ in pts], .2 + dick * .5, (y < .5) & (V[:, 0] * seite > .1) & (z > .4) & (z < 4.6), (.95, -.25), dunkel, hell, rund=.6, zahn=.07), 'braue')
braue('braueL', 1, 0.); braue('braueR', -1, .22)
for s in (1, -1): teile['auge%d' % s] = (*auge(AC, AR, s, iris=q['iris'], blick=(-.03, -.03), weiss='e4d6c8'), 'auge')
# ---------------------------------------------------------------- Haare und Hut
mitte = A(0, 4.5, 3.0); TOENE = q['haar']; rng = np.random.default_rng(saat)
def p(n, pts, br, d, s_, **kw): teile[n] = (*partie([A(*v) for v in pts], mitte, br, d, s_, TOENE, **kw), 'haar')
def straehnen(liste, br, d):
    for i, (a_, ho, ti) in enumerate(liste):
        s_, c_ = np.sin(np.radians(a_)), -np.cos(np.radians(a_)); j = rng.uniform(-.4, .4)
        p('h%d' % i, [(.5*s_,6,11.0),(3.6*s_+j,4.8+5.2*c_,ho),(6.9*s_,4.8+8.0*c_,ho-3.6),(7.1*s_+j,4.8+8.5*c_,(ho+ti)/2-2),(7.4*s_,4.8+8.8*c_,ti)], br, d, saat + i, spitze=1.3)

if NAME == 'buerger_a':      # kurz an den Seiten, oben eine nach vorn und zur Seite gelegte Tolle
    teile['kappe'] = kappe(f, schaedel, .42, ([0,30,48,62,82,95,120,150,180], [7.6,7.4,6.0,2.8,1.0,1.8,-3,-5,-5.5]), TOENE, 10)
    for i, (x0, l) in enumerate(((-3.6, 0), (-1.6, .5), (.4, .9), (2.4, .5))):
        p('t%d' % i, [(x0+2.4,7,10.6),(x0+1.5,2.6,11.4+l*.6),(x0,-1.2,10.6+l*.5),(x0-1.4,-2.6,8.6+l*.3)], 2.4, 1.0, saat + i, spitze=1.0)
    straehnen(((110,10.4,1.0),(-112,10.4,.8),(150,10.4,-3),(-152,10.4,-3),(180,10.6,-4)), 2.3, .7)
elif NAME in ('buerger_b', 'alvarez'):    # streng zurück, langer Seitenpony, Dutt
    teile['kappe'] = kappe(f, schaedel, .6, ([0,30,48,62,82,95,120,150,180], [7.4,7.0,5.6,2.6,.2,.8,-4,-5.5,-6]), TOENE, 12, .7)
    p('pony', [(3.2,3,11.2),(1.0,-2.4,10.4),(-2.6,-3.4,7.8),(-5.4,-2.2,3.6),(-6.6,.4,-1.0)], 2.1, .8, saat, spitze=1.2)
    p('pony2', [(2.6,2,11.4),(.2,-2.6,10.0),(-3.4,-3.4,6.4),(-5.8,-1.4,1.6)], 1.3, .6, saat + 1, spitze=1.4)
    p('seite', [(5.6,2,8.0),(6.7,1.0,4.0),(6.5,.6,-1.0),(6.0,.8,-5.6)], .55, .35, saat + 2, spitze=1.3)
    for i in range(7):      # der Knoten: Bänder um eine Kugel
        w_ = i * np.pi / 7; c_, s_ = np.cos(w_), np.sin(w_)
        teile['dutt%d' % i] = (*partie([A(2.6*c_*np.cos(t)-0*s_, 13.2+2.7*np.sin(t)*s_+2.0*np.sin(t)*c_*.3, 8.0+2.7*np.sin(t)*c_+2.6*c_*np.cos(t)*0+2.4*s_*np.cos(t)) for t in np.linspace(-2.6, 2.6, 7)], A(0, 13.2, 8.0), 1.5, .9, saat + 3 + i, TOENE), 'haar')
elif NAME == 'buerger_c':    # kurz geschoren, voller Bart, gelbe Basecap
    teile['kappe'] = kappe(f, schaedel, .28, ([0,30,48,62,82,95,120,150,180], [7.6,7.2,6.0,2.6,.8,1.4,-4,-6,-7]), TOENE, 16, .2)
    teile['bart'] = (*masse(m, S[:, [0, 2]], [(-1,-9.7),(1.4,-9.9),(3.1,-9.2),(4.3,-7.2),(5.7,-4.4),(6.8,-2.6),(6.6,-9),(4.6,-14),(-1,-14.8)], .75, (y < 2.6) & (z < -2.6) & (z > -15), (.25,-.95), '1e120c', '46301f', rund=.9, zahn=.22, dicht=10), 'braue')
    teile['schnurrbart'] = (*masse(m, S[:, [0, 2]], [(-1,-6.6),(1.4,-6.7),(2.8,-7.8),(3.6,-10.0),(2.3,-9.0),(.8,-7.9),(-1,-7.9)], .6, (y < -1.2) & (z < -5.8) & (z > -10.5) & (y > -4.0), (.55,-.84), '1c100a', '40281a', rund=.6, zahn=.18), 'braue')
    CAP = ('f0b020', 'b47a10', 'ffd060', 'ffe6a0')
    teile['helm'] = kappe(f, schaedel, 1.0, ([0,30,60,90,120,150,180], [6.4,6.0,4.6,4.0,2.6,.6,.2]), CAP, 2, .25)
    ph = np.radians(np.linspace(-72, 72, 60))
    teile['schild'] = (*stoff(np.stack([np.c_[(6.3 + 1.0 * s) * np.sin(ph), 4.6 - (7.2 + 5.6 * s * np.cos(ph) ** .5) * np.cos(ph), 6.5 - 1.3 * s - 1.2 * np.sin(ph) ** 2] for s in np.linspace(0, 1, 14)]), .5, 2, 'd89812', 'ffc838', '8a5c08'), 'stoff')
elif NAME == 'buerger_d':    # kinnlanger grauer Bob mit Pony zur Seite
    teile['kappe'] = kappe(f, schaedel, .55, ([0,30,48,62,82,95,120,150,180], [7.6,7.2,5.8,2.8,.4,.8,-5,-6.5,-7]), TOENE, 9)
    straehnen(((58,11.2,-5.5),(-60,11.4,-6.0),(84,11.2,-7.5),(-86,11.2,-7.8),(112,11.2,-8.6),(-114,11.2,-8.8),(140,11.4,-9.2),(-142,11.4,-9.2),(166,11.4,-9.4),(-168,11.4,-9.4)), 2.9, 1.5)
    p('pony', [(-2.6,4,11.6),(.4,-2.2,10.8),(3.6,-2.8,8.0),(6.0,-1.2,4.6),(6.8,1.0,1.0)], 2.3, 1.0, saat + 20, spitze=1.2)
    p('pony2', [(-3.0,3,11.6),(-4.4,-1.8,9.6),(-6.0,-.8,6.0),(-6.8,1.0,2.0)], 1.6, .8, saat + 21, spitze=1.3)
elif NAME == 'buerger_e':    # straff nach oben, hoher Pferdeschwanz, ein paar lose Strähnen
    teile['kappe'] = kappe(f, schaedel, .55, ([0,30,48,62,82,95,120,150,180], [7.4,7.0,5.8,3.0,1.0,1.2,-3.5,-5,-5.5]), TOENE, 11, .65)
    p('los1', [(1.6,-1.4,10.2),(3.8,-2.8,8.0),(5.6,-2.0,4.4),(6.0,-.6,.4)], .7, .35, saat, spitze=1.2)
    p('los2', [(-1.0,-1.8,10.0),(-3.8,-2.8,8.2),(-5.8,-1.6,5.0)], .5, .25, saat + 1, spitze=1.3)
    for i, (dx, l) in enumerate(((0, 0), (-1.5, 2), (1.5, 1.4), (-.7, 3.4), (.8, 4.2))):
        p('z%d' % i, [(dx*.4,10.5,10.4),(dx,14.6,11.4),(dx*1.5,17.4,6.0),(dx*1.2,16.6,-2.0),(dx*.8,14.6+dx*.3,-9.0-l)], 2.2, 1.5, saat + 2 + i, spitze=1.1)
    teile['gurt'.replace('gurt', 'haargummi')] = (*rohr([(2.1*np.cos(a_), 11.6+1.2*np.sin(a_)*.4, 10.6+2.1*np.sin(a_)) for a_ in np.linspace(0, 2*np.pi, 14)], .55, 'e04a6a'), 'stoff')
elif NAME == 'gala_holm':    # straff zurück, eine Welle über der Stirn, hoher Knoten, Perlenohrringe
    teile['kappe'] = kappe(f, schaedel, .65, ([0,30,48,62,82,95,120,150,180], [7.4,7.0,5.6,2.6,.2,.8,-4,-5.5,-6]), TOENE, 12, .7)
    p('welle', [(-3.6,0,11.0),(-.6,-2.8,10.8),(3.0,-2.6,9.4),(5.8,.2,6.4),(6.8,3.6,3.0)], 2.2, 1.2, saat, spitze=1.2)
    for i in range(7):
        w_ = i * np.pi / 7; c_, s_ = np.cos(w_), np.sin(w_)
        teile['dutt%d' % i] = (*partie([A(3.0*c_*np.cos(t), 10.4+3.1*np.sin(t)*s_+2.2*np.sin(t)*c_*.3, 11.4+3.0*np.sin(t)*c_+2.8*s_*np.cos(t)) for t in np.linspace(-2.6, 2.6, 7)], A(0, 10.4, 11.4), 1.6, 1.0, saat + 3 + i, TOENE), 'haar')
    for s in (1, -1): teile['ohrring%d' % s] = (*rohr([(s * 7.0, 4.6, -4.2), (s * 7.05, 4.6, -4.9), (s * 7.0, 4.6, -5.6)], .55, 'f4ecdc'), 'auge')
elif NAME == 'gala_teo':     # kurze Locken, oben voller
    teile['kappe'] = kappe(f, schaedel, .65, ([0,30,48,62,82,95,120,150,180], [7.2,7.0,5.8,2.8,.8,1.2,-3.5,-5,-5.5]), TOENE, 14)
    for i in range(34):
        w_, h_ = i * 2.4, 1 - i / 40
        cx, cy, cz = 5.4*np.sin(w_)*np.sqrt(1-h_*h_*.8), 4.6-6.0*np.cos(w_)*np.sqrt(1-h_*h_*.8), 6.8+4.8*h_
        if cz < 8.6 and cy < 1.5: continue
        p('l%d' % i, [(cx+1.2*np.cos(t), cy+1.2*np.sin(t), cz+.25*t) for t in np.linspace(-1.5, 3.2, 6)], 1.2, .8, saat + i, spitze=1.0)
elif NAME == 'gala_vale':    # glatt nach hinten gekämmt, Geheimratsecken
    teile['kappe'] = kappe(f, schaedel, .45, ([0,30,48,62,82,95,120,150,180], [8.4,8.6,6.8,3.0,.8,1.6,-3,-5,-5.5]), TOENE, 18, .6)
    for i, x0 in enumerate((-3.2,-1.1,1.1,3.2)):
        p('s%d' % i, [(x0,-2.0,9.4-.16*x0*x0*.5),(x0*1.15,1.0,11.8-.12*x0*x0),(x0*1.2,6.5,11.6-.12*x0*x0),(x0*1.1,11.0,8.0)], 2.1, .8, saat + i, spitze=1.1)
else:                        # weißer Haarkranz, Schiebermütze, Brille, Schnauzer
    teile['kappe'] = kappe(f, np.maximum(schaedel, (Z - 6.0) * .8), .5, ([0,30,48,62,82,95,120,150,180], [9,8.6,6.5,3.0,.6,1.4,-3,-5,-5.5]), TOENE, 14)
    teile['schnurrbart'] = (*masse(m, S[:, [0, 2]], [(-1,-6.5),(1.3,-6.6),(3.0,-7.8),(3.7,-10.0),(2.4,-9.2),(.9,-8.0),(-1,-8.0)], .7, (y < -1.2) & (z < -5.6) & (z > -10.4) & (y > -4.0), (.55,-.84), 'cfc8be', 'faf6f0', rund=.6, zahn=.3), 'braue')
    TUCH = ('5a5448', '37322a', '716a5a', '8c8470')
    teile['helm'] = kappe(f, schaedel, 1.25, ([0,30,60,90,120,150,180], [6.2,6.2,5.8,5.6,4.2,2.0,1.6]), TUCH, 3, .15)
    ph = np.radians(np.linspace(-66, 66, 50))
    teile['schild'] = (*stoff(np.stack([np.c_[(6.0 + .6 * s) * np.sin(ph), 4.6 - (7.0 + 3.4 * s * np.cos(ph) ** .5) * np.cos(ph), 6.7 - .9 * s - 1.0 * np.sin(ph) ** 2] for s in np.linspace(0, 1, 10)]), .7, 3, '4c463c', '6a6252', '2c2822'), 'stoff')
    for s in (1, -1):
        teile['brille%d' % s] = (*rohr([(s * 3.0 + 2.1 * np.cos(a_), -4.6 + .5 * (np.cos(a_) * s > 0) * np.cos(a_) ** 2, -.35 + 1.75 * np.sin(a_)) for a_ in np.linspace(0, 2 * np.pi, 20)], .19, '33281f'), 'auge')
        teile['buegel%d' % s] = (*rohr([(s * a_, b_, c_) for a_, b_, c_ in ((5.1,-4.3,.2),(6.5,-1.8,.3),(7.4,3.5,.8),(7.5,6.4,0))], .16, '33281f'), 'auge')
    teile['steg'] = (*rohr([(-.9,-4.7,-.1),(0,-5.3,.3),(.9,-4.7,-.1)], .16, '33281f'), 'auge')

# ---------------------------------------------------------------- Anatomie und leichte Schieflage
ANATOMIE[NAME] = dict(breite=q['breite'], hoehe=q['hoehe'])
teile = formen(NAME, teile)
schief = (rng.uniform(.8, 1.2) * rng.choice((-1, 1)))
def krumm(v):
    w_ = v.copy(); t = np.clip(-v[:, 2] / 12, 0, 1)
    w_[:, 0] += .28 * schief * t; w_[:, 2] += .020 * schief * v[:, 0] * np.clip((-v[:, 2] - 4) / 6, 0, 1); return w_
teile = {n: (krumm(v[0]), *v[1:]) for n, v in teile.items()}
bilder(teile, o, NAME, grau=GRAU)
