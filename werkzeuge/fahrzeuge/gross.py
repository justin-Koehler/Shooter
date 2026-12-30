# Big and special vehicles.
import form as f, pkw as P
from form import *
from pkw import DUNKEL, CHROM
from arten import art, raeder, seitentext, schachbrett, dachschild
TEAL, CREME, ROT, GOLD, STAHL, SCHWARZ = '#1f8f8c', '#efe0c2', '#a8433a', '#d9a441', '#8d929c', '#22202b'

def huelle(x0, x1, w, y0, y1, rf=.12, rr=.1, neig=0., bf=.04, br=.02, R=.08, bauch=None, wo=None, n=8, h=None, neigh=0., beule=None):
    U, O = Umriss(x0, x1, w, w, 0, br, bf, rr, rf), Umriss(x0 + neigh, x1 - neig, wo or w, wo or w, 0, br, bf * .8, rr, rf); H = lambda x, z: y1 - .03 * (np.asarray(z) / w) ** 2
    B = Band(U, O, y0, H, R, bauch, beule, t=((3, 3, n, 3, 4), (1, 2, max(1, n // 3), 2, 1), (1, 1, 1, 1, 1)), h=h or ((0, .25, .5, .75, 1, 1.33, 1.66, 2), (0, .5, 1, 2), (0, 1, 2))); B.dk = Decke(H, ul=np.linspace(x0, x1, 2 + n // 2) if f.STUFE < 2 else [], vl=[-w * .5, 0, w * .5] if f.STUFE < 2 else [0]); return B
def dach(N, B, farbe, **k): blech(N, B.dk, Polygon(B.rand(0, 10)).buffer(0), farbe, fase=0, tief=0, **k)
def tafel(N, B, x0, x1, y0, y1, farbe, stoff=LACK, sgn=(1, -1), weg=None, runde=.0, **k):   # a rectangle on the long sides
    q = rund(x0, x1, y0, y1, runde) if runde else box(x0, y0, x1, y1); q = q if weg is None else q.difference(weg)
    p = B.seite(q, k.pop('dicht', .5)); [blech(N, B, p, farbe, stoff, sgn=s, **k) for s in sgn]
def stirn(N, B, z0, z1, y0, y1, farbe, stoff=LACK, vorn=True, runde=0., weg=None, **k):
    q = rund(z0, z1, y0, y1, runde) if runde else box(z0, y0, z1, y1); q = q if weg is None else q.difference(weg); blech(N, B, B.stirn(q, vorn, .3), farbe, stoff, **k)
def fenster(N, B, p, sgn=1, glas='#25455a', heb=-.02, dicht=None, rahmen=DUNKEL):   # pane and rubber for a shape in surface parameters
    blech(N, B, puff(p, .015) if f.STUFE < 2 else p, glas, GLAS, heb=heb, fase=0, tief=0, sgn=sgn)
def rahmen(N, B, q, d, farbe, stoff=GUMMI, sgn=1, heb=.004, wie='seite', vorn=True, fase=.004, tief=.012):   # ring round a drawn shape
    if f.STUFE == 2: return
    g = q.difference(q.buffer(-d, join_style='mitre')); blech(N, B, B.seite(g, 9) if wie == 'seite' else B.stirn(g, vorn, .3), farbe, stoff, heb=heb, fase=fase if f.STUFE == 0 else 0, tief=tief if f.STUFE == 0 else 0, sgn=sgn)
def lampe(N, x, y, z, s, farbe, stoff, b=.09, h=.05, t=.03): kasten(N, min(x, x + s * t), max(x, x + s * t), y - h / 2, y + h / 2, z - b / 2, z + b / 2, farbe, stoff, .01)
def positionslichter(N, x, y, s, farbe, stoff, zs): [lampe(N, x, y, z, s, farbe, stoff, .1, .045, .025) for z in zs]
def bild(N, B, i, x, y, b, h, grund, sonne, text, tf, sgn=(1, -1)):   # painted advert: rays behind a disc, lettering
    for s in sgn:
        kr = box(-b / 2, -h / 2, b / 2, h / 2); t, v = B.zu([x], [y]); u = t[0] if s > 0 else 10 - t[0]; auf = lambda q, c, e: aufschrift(N, B, q, u, v[0], c, MATT, e)
        auf(kr, grund[0], .006); m = (b * .28, -h * .5)
        for k in range(0, 14, 2): a, c = math.pi * k / 14, math.pi * (k + 1) / 14; auf(Polygon([m, (m[0] + math.cos(a) * 9, m[1] + math.sin(a) * 9), (m[0] + math.cos(c) * 9, m[1] + math.sin(c) * 9)]).intersection(kr), grund[1], .008) if f.STUFE == 0 else None
        auf(kreis(m[0], m[1], h * .62, 22).intersection(kr), sonne, .010)
        if f.STUFE < 2: q = schrift(text, h * .42); k = min(1, b * .88 / (q.bounds[2] - q.bounds[0])); auf(aff.translate(aff.scale(q, k, k, origin=(0, 0)), 0, h * .05), tf, .013)
def zwilling(N, i, xs, y, w, b): i['rad'] = i['rad'] + [[x, y, s * (w - q)] for x in xs for s in (1, -1) for q in (b / 2,)]
def rahmentraeger(N, x0, x1, y, w):   # frame rails, tank, battery box, steps
    for z in (-.42, .42): kasten(N, x0, x1, y, y + .16, z - .05, z + .05, SCHWARZ, PLASTIK, 0)
    if f.STUFE < 2: drehkoerper(N, [(.001, -.45), (.2, -.45), (.22, -.42), (.22, .42), (.2, .45), (.001, .45)], 14, STAHL, METALL, 'x', ort=((x0 + x1) / 2 + .7, y - .05, w - .3)); kasten(N, (x0 + x1) / 2 + .3, (x0 + x1) / 2 + 1.1, y - .25, y + .12, -w + .1, -w + .5, '#3a3742', PLASTIK, .03)
def schmutzfaenger(N, x, y, w): [kasten(N, x - .012, x + .012, y - .38, y + .1, s * (w - .16) - .17, s * (w - .16) + .17, '#1d1b24', GUMMI, 0) for s in (1, -1)]
def kabine(N, **k):   # bonnet cab of the trucks: the car recipe, cut off behind the seats
    p = dict(xr=.62, xf=3.55, w=1.06, dach=2.42, xw=(2.72,), ra=.56, y0=.5, guertel=((.6, 1.42), (1.9, 1.42), (2.5, 1.38), (3.55, 1.22)), kab=((.66, 2.42, .98, .03, .2), (.72, 1.78, .88, .03, .1)), tuer=(.8, .86, 2.06), heck='wand', hinten=False, yl=(.92, 1.14), zl=(.62, .9), zg=.52, ys=(.5, .74), hoch=1.5, radmass=(.47, .27), innen='wand', seg=[(-99, 99)], fen=[(1.0, 99, 1.0, 99, .12, .9)], hsch=[(-.9, .9, .3, .85)], zier=False, griff=(1.12,), gitter='quer', R=.09, nr='COM 5520'); p.update(k); return P.pkw(N, **p)

@art
def lieferwagen(N):
    i = P.pkw(N, xr=-2.78, xf=2.72, w=1.0, dach=2.34, xw=(-1.72, 1.86), ra=.45, y0=.32, guertel=((-2.78, 1.16), (1.5, 1.16), (2.0, 1.12), (2.72, .93)), kab=((-2.74, 2.06, .935, .02, .24), (-2.66, 1.22, .87, .02, .13)), tuer=(-.75, .42, 1.42), heck='tuer', yl=(.66, .86), zl=(.5, .82), zg=.42, ys=(.38, .60), hoch=1.28, radmass=(.38, .23), innen='van', seg=[(-99, -.75), (-.75, .42), (.42, 99)], fen=[None, None, (.52, 99, .52, 99, .12, .84)], hsch=[(-.86, -.12, .25, .8), (.12, .86, .25, .8)], nr='COM 2214', griff=(.36, .6), strich=(.62, .7), R=.05, stoss='#3a3742')
    K = i['K']; w = i['w']
    if f.STUFE < 2:
        for s in (1, -1):   # pressed fields in the blank sides, rail of the sliding door
            for a, b in ((-2.45, -.95), (-.6, .28)): q = K.seite(rund(a, b, 1.34, 2.02, .08)); blech(N, K, q, PAINT, heb=.014, fase=.014, tief=.014, sgn=s, dunkel=.55)
            if f.STUFE == 0: blech(N, K, K.seite(box(-2.5, 1.235, -.76, 1.265)), DUNKEL, PLASTIK, heb=.012, fase=.004, tief=.01, sgn=s)
        seitentext(N, i, 'KOSTAS & SONS', -1.7, 1.75, .17, '#f3e6c8', 'K', .017); seitentext(N, i, 'FRESH FISH · FULTON ST', -1.7, 1.53, .075, '#f3e6c8', 'K', .017)
        for q in (-1.9, -.6, .5): rohr(N, [(q, 2.33, -.72), (q, 2.44, -.7), (q, 2.44, .7), (q, 2.33, .72)], .02, '#2d2a35', PLASTIK, 5)
        N.an(lage(0, 2.475, -.42), lambda: (rohr(N, [(-2.4, 0, 0), (.7, 0, 0)], .018, '#b9bcc4', METALL, 5), rohr(N, [(-2.4, 0, .3), (.7, 0, .3)], .018, '#b9bcc4', METALL, 5), [rohr(N, [(x, 0, 0), (x, 0, .3)], .012, '#b9bcc4', METALL, 4) for x in np.arange(-2.2, .7, .4)] if f.STUFE == 0 else 0))
    return raeder(i, b=.23, art='last', farbe='#a5a8b0')

@art
def kastenwagen(N):
    i = kabine(N); w = 1.2; x0, x1, y0, y1 = -3.75, .55, .98, 3.35; B = huelle(x0, x1, w, y0, y1, rf=.1, rr=.06, R=.07); ALU = '#c9ccd2'
    rahmentraeger(N, -3.6, 1.2, .66, 1.1); hell = '#dacfb8'
    for s in (1, -1):
        for a, b in ((x0 + .1, -1.6), (-1.6, x1 - .1)): tafel(N, B, a, b, y0 + .16, y1 - .16, hell, sgn=(s,), spalt=.012, fase=.008)
        blech(N, B, B.seite(box(x0 + .1, y0, x1 - .1, y0 + .16)), ALU, METALL, heb=.012, fase=.01, tief=.04, sgn=s); blech(N, B, box(2.03, B.zu([0], [y1 - .16])[1][0], 2.97, 2), ALU, METALL, heb=.006, sgn=s, tief=.03, offen=lambda u, v: v > 1.99)
    blech(N, B, box(2.97, 0, 7.03, 2), hell, offen=lambda u, v: v > 1.99); blech(N, B, box(-2.03, 0, 2.03, 2).difference(B.stirn(box(-1.02, y0 + .14, 1.02, y1 - .2), False)), ALU, METALL, tief=.06, offen=lambda u, v: v > 1.99); dach(N, B, '#d8d2c4')
    for k in range(9 if f.STUFE == 0 else 3 if f.STUFE == 1 else 1): d = (y1 - y0 - .34) / (9 if f.STUFE == 0 else 3 if f.STUFE == 1 else 1); stirn(N, B, -1.02, 1.02, y0 + .14 + k * d, y0 + .14 + (k + 1) * d, '#b8bcc4', METALL, False, heb=-.04, spalt=.012, fase=.012, tief=.02)
    if f.STUFE == 0: kasten(N, x0 - .0, x0 + .05, y0 + .24, y0 + .3, -.16, .16, DUNKEL, PLASTIK, .01); [kasten(N, x0 + .15 + j * .28, x0 + .17 + j * .28, y0 + .05, y0 + .11, s * (w + .012) - .006, s * (w + .012) + .006, '#c8322b' if j % 2 else '#f3ead6', SCHILD, 0) for j in range(14) for s in (1, -1)]
    kasten(N, x0 - .12, x0 + .1, .72, .9, -1.1, 1.1, SCHWARZ, PLASTIK, .025); [lampe(N, x0 - .1, .81, z, -1, '#c81e22', BREMSE, .2, .1) for z in (-.95, .95)]
    if f.STUFE < 2: positionslichter(N, x0 + .01, y1 - .1, -1, '#c81e22', BREMSE, (-.95, -.12, 0, .12, .95)); positionslichter(N, x1 - .01, y1 - .1, 1, '#ff9a2e', LAMPE, (-.9, 0, .9)); bild(N, B, i, -1.6, 2.35, 3.5, 1.35, ('#1f6f78', '#2f8d8f'), '#f2b23a', 'BORO MOVERS', '#fbeccb')
    schmutzfaenger(N, -2.85, .62, 1.12); i['rad'] += [[x, .47, s * z] for x in (-2.2,) for s in (1, -1) for z in (1.0, .7)]; [P.radkasten(N, -2.2, .47, .54, .5, 1.12) for _ in (0,)]
    return raeder(i, b=.27, art='last', farbe='#c9c2b2')

@art
def krankenwagen(N):
    WEISS, ORANGE = '#dcd4c4', '#e2572b'; i = kabine(N, farbe=WEISS, nr='EMS 914', stoss=CHROM); w = 1.16; x0, x1, y0, y1 = -3.35, .6, .62, 2.95; B = huelle(x0, x1, w, y0, y1, rf=.12, rr=.08, R=.08); xr = -1.85; bog = kreis(xr, .49, .56, 24)
    for s in (1, -1):
        for a, b in ((x0 + .1, -1.22), (-1.22, -.42), (-.42, x1 - .14)): tafel(N, B, a, b, y0, y1 - .13, WEISS, sgn=(s,), weg=bog, spalt=.012, fase=.009)
        blech(N, B, box(2.03, B.zu([0], [y1 - .13])[1][0], 2.97, 2), WEISS, sgn=s, tief=.03, offen=lambda u, v: v > 1.99)
        if f.STUFE < 2:
            q = box(x0 + .1, 1.36, x1 - .14, 1.66); tafel(N, B, x0 + .11, x1 - .15, 1.3, 1.62, ORANGE, sgn=(s,), heb=.004, fase=0, tief=0); tafel(N, B, x0 + .11, x1 - .15, 1.66, 1.70, '#26335c', sgn=(s,), heb=.004, fase=0, tief=0)
            r = kreis(xr, .49, .61, 24).difference(kreis(xr, .49, .555, 24)).intersection(box(-9, y0, 9, 9)); blech(N, B, B.seite(r), CHROM, METALL, heb=.018, fase=.01, tief=.04, sgn=s)
            blech(N, B, B.seite(rund(-1.1, -.54, 1.86, 2.42, .06)), '#3b5b6e', GLAS, heb=.006, fase=0, tief=0, sgn=s); rahmen(N, B, rund(-1.15, -.49, 1.81, 2.47, .08), .06, DUNKEL, sgn=s, heb=.012)
            for a in (-2.95, -.05) : lampe(N, a, y1 - .16, s * (w + .015), 1, '#f0332f' if a < -1 else '#2f6cf0', BLAUROT if a < -1 else BLAUBLAU, .05, .1, .2)
        if f.STUFE == 0: kasten(N, -.56, -.52, 1.3, 1.5, s * (w + .02) - .015, s * (w + .02) + .015, CHROM, METALL, .008)
    blech(N, B, box(2.97, 0, 7.03, 2), WEISS, offen=lambda u, v: v > 1.99); dach(N, B, '#e6dfd0'); blech(N, B, box(-2.03, 0, 2.03, 2).difference(B.stirn(box(-.9, y0 + .1, .9, y1 - .3), False)), WEISS, tief=.05, offen=lambda u, v: v > 1.99)
    for a, b in ((-.9, 0), (0, .9)):
        q = rund(a + .16, b - .16, 1.8, 2.42, .05); stirn(N, B, a, b, y0 + .1, y1 - .3, WEISS, vorn=False, heb=-.008, spalt=.014, fase=.01, weg=q); blech(N, B, B.stirn(puff(q, .02), False), '#3b5b6e', GLAS, heb=-.02, fase=0, tief=0)
        if f.STUFE < 2: stirn(N, B, a + .02, b - .02, 1.3, 1.62, ORANGE, MATT, False, heb=-.004, fase=0, tief=0)
    if f.STUFE < 2:
        seitentext(N, dict(Q=B), 'AMBULANCE', -2.3, 2.52, .24, '#26335c', 'Q', .006); seitentext(N, dict(Q=B), 'BROOKLYN MERCY', -2.3, 1.46, .13, '#fbeccb', 'Q', .008); seitentext(N, dict(Q=B), 'EMS 14', .0, 1.46, .13, '#fbeccb', 'Q', .008)
        c = unary_union([box(-.045, -.17, .045, .17), aff.rotate(box(-.045, -.17, .045, .17), 60, origin=(0, 0)), aff.rotate(box(-.045, -.17, .045, .17), -60, origin=(0, 0))]); seitentext(N, dict(Q=B), aff.scale(c, 1.35, 1.35, origin=(0, 0)), -2.3, 2.08, 0, '#2f6cf0', 'Q', .006)
        t, v = i['B'].zu([0.], [1.3], 'z') if 0 else (0, 0)
    for z, c, k in ((-.62, '#f0332f', BLAUROT), (.62, '#2f6cf0', BLAUBLAU)): kasten(N, x1 - .25, x1 + .02, y1 - .02, y1 + .13, z - .34, z + .34, c, k, .035, oben=(.8, .94)); kasten(N, x0 + .02, x0 + .16, y1 - .02, y1 + .1, z - .25, z + .25, c, k, .03)
    kasten(N, 1.05, 1.35, 2.38, 2.44, -.6, .6, SCHWARZ, PLASTIK, .015); [kasten(N, 1.08, 1.32, 2.44, 2.55, a, b, c, k, .03, oben=(.8, .95)) for a, b, c, k in ((-.6, -.15, '#f0332f', BLAUROT), (.15, .6, '#2f6cf0', BLAUBLAU))]
    kasten(N, x0 - .3, x0 + .05, .5, .62, -1.05, 1.05, STAHL, METALL, .02); [lampe(N, x0 + .01, 1.12, z, -1, '#c81e22', BREMSE, .16, .26) for z in (-1.0, 1.0)]; rahmentraeger(N, -3.2, 1.0, .5, 1.0) if f.STUFE < 2 else None
    P.radkasten(N, xr, .49, .558, .62, 1.14); i['rad'] += [[xr, .47, s * z] for s in (1, -1) for z in (.97,)]; return raeder(i, b=.27, art='kappe', farbe='#d5d2cc')

def frontlenker(N, x0, x1, w, y0, y1, farbe, xw, ra, r, neig=.22, akz=None, ys=None, nr='DSNY 9', yf=None, tuer=None):
    """cab-over: one band from the step to the roof"""
    B = huelle(x0, x1, w, y0, y1, rf=.2, rr=.08, neig=neig, bf=.08, R=.1, n=6); yf = yf or (y0 + (y1 - y0) * .5, y1 - .32); bog = kreis(xw, r + .02, ra, 24) if xw else Polygon(); ta, tb = tuer or (x0 + .14, x1 - .42); q = zug([(ta + .1, yf[0]), (tb - .08, yf[0] - .12), (tb - .14 - neig * .5, yf[1]), (ta + .1, yf[1])], .04); offen = lambda u, v: v > 1.99
    t0, t1 = B.zu([ta, tb], [1.4, 1.4])[0]; ws = B.stirn(rund(-w + .17, w - .17, yf[0] - .1, yf[1] + .02, .07)); hd = B.zu([ta], [y1 - .2])[1][0]; bg, fq = B.seite(bog) if xw else Polygon(), B.seite(q)
    for s in (1, -1):
        blech(N, B, box(t0, .0, t1, hd).difference(unary_union([bg, fq])), farbe, spalt=.014, fase=.01, tief=.04, sgn=s, innen='#7d7468'); fenster(N, B, fq, s); rahmen(N, B, puff(q, .015), .035, DUNKEL, sgn=s)
        blech(N, B, box(1.0, 0, t0, 2).difference(bg), farbe, sgn=s, spalt=.014, offen=offen)
        if f.STUFE == 0: kasten(N, ta + .1, ta + .26, yf[0] - .22, yf[0] - .17, s * (w + .02) - .015, s * (w + .02) + .015, CHROM, METALL, .008); P.spiegel(N, tb + .02, yf[0] + .3, w - .02, SCHWARZ, s, 1.5)
        elif f.STUFE == 1: P.spiegel(N, tb + .02, yf[0] + .3, w - .02, SCHWARZ, s, 1.5)
    blech(N, B, unary_union([box(t1, 0, 10 - t1, 2), box(t0, hd, 10 - t0, 2)]).difference(unary_union([ws, bg, aff.scale(bg, -1, 1, origin=(5, 0))])), farbe, offen=offen, spalt=.014, innen='#7d7468'); blech(N, B, box(-1, 0, 1, 2), farbe, offen=offen); fenster(N, B, ws); rahmen(N, B, rund(-w + .15, w - .15, yf[0] - .12, yf[1] + .04, .08), .04, DUNKEL, wie='stirn')
    dach(N, B, farbe, innen='#7d7468'); [P.radkasten(N, xw, r + .02, ra - .002, w - .5, w - .02)] if xw else 0
    if f.STUFE < 2:
        kasten(N, x0 + .12, x1 - .2, y0 + .06, y0 + .12, -w + .12, w - .12, '#3a3038', STOFF, 0); kasten(N, x1 - .55, x1 - .16, yf[0] - .42, yf[0] - .16, -w + .14, w - .14, '#33303c', PLASTIK, .05); [P.sitz(N, x0 + .55, z, .52, '#4a4a5a', y=yf[0] - .62, h=.6) for z in (-.55, .55)]
    if f.STUFE == 0: P.lenkrad(N, x1 - .62, yf[0] - .06, -.55, .23, .3); [rohr(N, [(x1 - neig * .4 + .05, yf[0] - .07, z), (x1 - neig * .5 + .045, yf[0] + .1, z + .3)], .012, '#1b1924', PLASTIK, 4) for z in (-.7, .2)]
    return dict(B=B, w=w, r=r, rad=[[xw, r, s * (w - .15)] for s in (1, -1)] if xw else [], yf=yf)

@art
def muellwagen(N):
    WEISS, GRUEN = '#d9cfba', '#3f8f5a'; i = frontlenker(N, 1.95, 3.95, 1.2, .55, 2.85, WEISS, 2.95, .6, .5); B0 = i['B']; w = 1.24; x0, x1 = -2.7, 1.8; y0, y1 = .95, 3.2; B = huelle(x0, x1, w, y0, y1, rf=.12, rr=.1, R=.22, bauch=lambda h: .04 * np.sin(np.clip(h, 0, 1) * 3.14)); offen = lambda u, v: v > 1.99
    rahmentraeger(N, -3.4, 3.4, .66, 1.1)
    for s in (1, -1): blech(N, B, box(1.0, 0, 4.0, 2), WEISS, sgn=s, offen=offen); [tafel(N, B, x - .05, x + .05, y0, y1 - .28, '#d8cdb6', sgn=(s,), heb=.07, fase=.02, tief=.07) for x in (np.linspace(x0 + .3, x1 - .3, 5) if f.STUFE < 2 else ())]
    blech(N, B, box(4, 0, 6, 2), WEISS, offen=offen); blech(N, B, box(-1, 0, 1, 2), WEISS, offen=offen); dach(N, B, WEISS)
    if f.STUFE < 2:
        for s in (1, -1): tafel(N, B, x0 + .12, x1 - .14, 1.1, 1.38, GRUEN, sgn=(s,), heb=.005, fase=0, tief=0)
        for a, t, h in ((-1.91, 'KEEP', .22), (-.94, 'BROOKLYN', .15), (.04, 'CLEAN', .2)): [seitentext(N, dict(Q=B), t, a if s > 0 else -1.88 - a, 2.25, h, GRUEN, 'Q', .006, sgn=(s,)) for s in (1, -1)]
    # packer at the back: a heavy bent hood with the hopper below
    pr = Polygon([(-2.68, .75), (-2.68, 3.24), (-3.35, 3.24), (-4.15, 2.35), (-4.2, 1.75), (-3.95, 1.68), (-3.62, 2.2), (-3.2, 2.25), (-3.05, 1.5), (-3.3, 1.12), (-4.12, 1.08), (-4.12, .75)])
    for s in (1, -1): blech(N, Ebene((0, 0, s * 1.2), (1, 0, 0), (0, s, 0)) if s > 0 else Ebene((0, 0, -1.2), (1, 0, 0), (0, 1, 0)), pr, GRUEN, LACK, fase=.02, tief=.08, heb=0) if s > 0 else (N.m.append(N.m[-1] @ SPIEGEL), blech(N, Ebene((0, 0, 1.2), (1, 0, 0), (0, 1, 0)), pr, GRUEN, LACK, fase=.02, tief=.08), N.m.pop())
    c = list(pr.exterior.coords); mi = np.array([[0, 0, 1.]])
    for k in range(1, len(c) - 1):
        a, b = np.array(c[k]), np.array(c[k + 1]); d = b - a; l = np.linalg.norm(d); n = np.array([-d[1], d[0]]) / l; n = n if not pr.contains(Point(*(a + d / 2 + n * .01))) else -n
        if 2 < k < 0: continue
        fl = Ebene((a[0], a[1], 0), (d[0] / l, d[1] / l, 0), (0, 0, 1)); fl.aussen = lambda P, u, v, n=n: np.broadcast_to([n[0], n[1], 0.], P.shape); innen = 4 < k < 10; blech(N, fl, box(0, -1.14, l, 1.14), '#4a4652' if innen else GRUEN, METALL if innen else LACK, fase=.012, tief=.05)
    streif = [Polygon([(-1.14 + k * .3, .8), (-.99 + k * .3, .8), (-.84 + k * .3, 1.05), (-.99 + k * .3, 1.05)]) for k in range(7)]
    for q in streif if f.STUFE < 2 else (): blech(N, Ebene((-4.135, 0, 0), (0, 0, -1), (0, 1, 0)), q, GOLD, MATT, heb=.004, fase=0, tief=0)
    if f.STUFE < 2:
        for s in (1, -1): rohr(N, [(-2.9, 2.95, s * 1.27), (-3.35, 2.45, s * 1.27)], .06, STAHL, METALL, 8); rohr(N, [(-3.35, 2.45, s * 1.27), (-3.9, 1.9, s * 1.27)], .035, '#d8dae0', METALL, 8); rohr(N, [(-4.25, 1.0, s * 1.1), (-4.27, 1.7, s * 1.1)], .022, GOLD, LACK, 6)
        stirn(N, B0, -.72, .72, .98, 1.26, SCHWARZ, MATT, runde=.03, heb=.004, fase=.006); aufschrift(N, B0, schrift('BROOKLYN SANITATION', .1), 5, B0.zu([0], [1.42], 'z')[1][0], GRUEN)
    kasten(N, -4.32, -4.1, .66, .78, -1.15, 1.15, SCHWARZ, PLASTIK, .02); [lampe(N, -4.13, 1.0, z, -1, '#c81e22', BREMSE, .2, .12) for z in (-1.0, 1.0)]; [kasten(N, -3.4, -3.2, 3.24, 3.38, z - .1, z + .1, '#ff9a2e', BLINKER, .03) for z in (-.9, .9)]
    kasten(N, 3.86, 4.08, .5, .72, -1.18, 1.18, SCHWARZ, PLASTIK, .04); [tafel(N, B0, 2.1, 3.7, 1.24, 1.42, GRUEN, sgn=(s,), heb=.005, fase=0, tief=0, weg=kreis(2.95, .52, .62, 24)) for s in (1, -1)] if f.STUFE < 2 else 0
    for z in (-.95, .95): lampe(N, 3.93, .9, z, 1, '#fff0c8', LAMPE, .26, .16, .04)
    i['rad'] += [[x, .5, s * 1.07] for x in (-1.1, -2.2) for s in (1, -1)]; schmutzfaenger(N, -2.85, .62, 1.2); return raeder(i, b=.29, art='last', farbe='#c9c2b2')

@art
def bus(N):
    S = f.STUFE; x0, x1, w, y0, y1 = -5.7, 5.7, 1.26, .32, 3.02; xw = (-2.95, 3.2); r = .48; ra = .58
    B = huelle(x0, x1, w, y0, y1, rf=.24, rr=.2, neig=.16, bf=.1, br=.04, R=.16, n=12, wo=1.2, bauch=lambda h: np.interp(h, [0, .1, .4, .8, 1], [-.03, 0, .012, .0, -.01]), h=((0, .12, .4, .8, 1, 1.33, 1.66, 2), (0, .5, 1, 2), (0, 1, 2))); offen = lambda u, v: v > 1.99
    bog = unary_union([kreis(x, r + .02, ra, 24) for x in xw]); F = dict(spalt=.012, fase=.009, tief=.03); nx = 9; yw = (1.34, 2.36); xs = np.linspace(-5.2, 4.02, nx + 1); tueren = [(4.12, 5.28), (-.8, .62)]; hsch = zu = None
    for s in (1, -1):
        tu = tueren if s > 0 else []; loch = unary_union([box(a, 0, b, 2.62) for a, b in tu]) if tu else Polygon(); vb = 5.32
        for a, b in zip(np.linspace(-5.35, vb, 6)[:-1], np.linspace(-5.35, vb, 6)[1:]):
            tafel(N, B, a, b, y0 - .1, .98, TEAL, sgn=(s,), weg=unary_union([bog, loch]), **F); tafel(N, B, a, b, .98, 1.26, ROT if 0 else CREME, sgn=(s,), weg=loch, **F)
        fens = [rund(xs[k] + .05, xs[k + 1] - .05, *yw, .07, 3) for k in range(nx) if not tu or not box(xs[k] + .06, yw[0], xs[k + 1] - .06, yw[1]).intersects(loch)] + ([rund(4.2, 5.22, 1.2, 2.36, .07, 3)] if s < 0 else [])
        if tu: k = [q.bounds for q in fens]; fens = [q for q in fens]; fens += [rund(a, b, *yw, .07, 3) for a, b in ((.72, 1.0),) if b - a > .4]
        blech(N, B, B.seite(box(-5.35, 1.26, vb, 2.62).difference(unary_union([*fens, loch]))), '#2b2833', PLASTIK, sgn=s, innen='#b9ad98', **F)
        for q in fens: fenster(N, B, B.seite(q), s); (blech(N, B, B.seite(box(q.bounds[0], 1.98, q.bounds[2], 2.01)), '#8d929c', METALL, heb=-.012, fase=0, tief=0, sgn=s) if S == 0 else 0)
        blech(N, B, box(B.zu([-5.35], [2.7])[0][0], B.zu([0], [2.62])[1][0], B.zu([vb], [2.7])[0][0], 2), CREME, sgn=s, innen='#e4d8bf', offen=offen, **F); tafel(N, B, -5.35, vb, .985, 1.045, ROT, sgn=(s,), weg=loch, heb=.004, fase=0, tief=0)
        for a, b in tu:   # two leaves each, glazed from knee to head
            for p, q in ((a, (a + b) / 2), ((a + b) / 2, b)): g = rund(p + .07, q - .07, .72, 2.4, .05, 3); blech(N, B, B.seite(box(p, y0 + .02, q, 2.6).difference(g)), '#3a4450', LACK, heb=-.035, spalt=.02, fase=.01, tief=.03, sgn=s, innen='#5a5f6a'); fenster(N, B, B.seite(g), s, heb=-.05); (rohr(N, [(q - .1 if p == a else p + .1, 1.0, w - .09), (q - .1 if p == a else p + .1, 1.6, w - .1)], .016, GOLD, LACK, 5) if S == 0 else 0)
        for x in xw if S < 2 else (): blech(N, B, B.seite(kreis(x, r + .02, ra + .05, 24).difference(kreis(x, r + .02, ra - .004, 24)).intersection(box(-9, y0, 9, 9))), '#1b1924', GUMMI, heb=.02, fase=.01, tief=.04, sgn=s)
        if S == 0: [lampe(N, x, 2.74, s * (w - .02), 1, '#ff9a2e', LAMPE, .04, .04, .1) for x in (-5.1, 0, 4.9)]
        for x in xw: P.radkasten(N, x, r + .02, ra - .002, w - .45, w - .02) if s > 0 else 0
    # front: tall screen, destination above, lamps in dark pods
    ta = B.zu([5.32], [1.6])[0][0]; ws, zi = rund(-1.1, 1.1, 1.22, 2.36, .08, 3), rund(-1.02, 1.02, 2.46, 2.8, .05, 3); vo = box(ta, 0, 10 - ta, 2).difference(unary_union([B.stirn(ws), B.stirn(zi)])); ho = B.zu([0], [1.12], 'z')[1][0]
    blech(N, B, vo.intersection(box(0, ho, 10, 2)), CREME, offen=offen, innen='#5a5f6a', **F); blech(N, B, vo.intersection(box(0, 0, 10, ho)), TEAL, **F); fenster(N, B, B.stirn(ws)); rahmen(N, B, puff(ws, .02), .045, DUNKEL, wie='stirn'); blech(N, B, B.stirn(box(-.018, 1.22, .018, 2.36)), DUNKEL, GUMMI, heb=-.004, fase=0, tief=0)
    blech(N, B, B.stirn(zi), '#14121c', MATT, heb=-.012, fase=0, tief=0); rahmen(N, B, zi, .03, '#2b2833', wie='stirn', heb=.012)
    if S < 2: a = schrift('B41', .22); aufschrift(N, B, aff.translate(a, .74, 0), 5, B.zu([0], [2.63], 'z')[1][0], '#ffb13a', LEUCHT, heb=-.006, rechts=1) if 0 else None; aufschrift(N, B, schrift('B41  DOWNTOWN', .2), 5, B.zu([0.], [2.63], 'z')[1][0], '#ffb13a', LEUCHT, heb=-.004)
    for z in (-.86, .86): stirn(N, B, z - .27, z + .27, .74, 1.0, SCHWARZ, PLASTIK, runde=.06, heb=.012, fase=.012, tief=.04); [stirn(N, B, z + o - .1, z + o + .1, .78, .96, c, k, runde=.05, heb=.02, fase=.008, tief=.02) for o, c, k in ((-.13 if z > 0 else .13, '#fff0c8', LAMPE), (.12 if z > 0 else -.12, '#ff9a2e' if 0 else '#fff0c8', LAMPE))]
    for v, c in ((True, 5), (False, 0)): blech(N, B, B.stirn(box(-1.2, .34, 1.2, .62), v), SCHWARZ, PLASTIK, heb=.09, fase=.03, tief=.12, kante=1.5)
    if S == 0:   # folded bicycle rack
        for z in (-.55, 0, .55): rohr(N, [(5.78, .52, z), (5.95, .56, z), (5.98, 1.0, z)], .016, STAHL, METALL, 5)
        for y in (.6, .98): rohr(N, [(5.965 if y < .8 else 5.98, y, -.75), (5.965 if y < .8 else 5.98, y, .75)], .016, STAHL, METALL, 5)
        for s in (1, -1): rohr(N, [(5.35, 2.5, s * 1.14), (5.75, 2.45, s * 1.3), (5.78, 2.2, s * 1.34)], .022, SCHWARZ, PLASTIK, 6); kasten(N, 5.74, 5.82, 1.85, 2.25, s * 1.34 - .1, s * 1.34 + .1, SCHWARZ, PLASTIK, .03)
        for z in (-.8, .1): a, b = B.P(np.array([5 - z * .35, 5 - z * .35 - .32]), np.array([B.zu([0], [1.24], 'z')[1][0], B.zu([0], [1.7], 'z')[1][0]])); rohr(N, [a + [.03, 0, 0], b + [.02, 0, 0]], .012, '#1b1924', PLASTIK, 4)
    # rear: window, engine flap with slats, lamps
    hf, kl = rund(-.85, .85, 1.55, 2.3, .08, 3), box(-.92, .7, .92, 1.42); hi = box(-(10 - (10 - 1.72)), 0, 1.72, 2) if 0 else box(-B.zu([-5.35], [1.6])[0][0], 0, B.zu([-5.35], [1.6])[0][0], 2)
    hq = hi.difference(unary_union([B.stirn(hf, False), B.stirn(kl, False)])); blech(N, B, hq.intersection(box(-9, ho, 9, 2)), CREME, offen=offen, innen='#b9ad98', **F); blech(N, B, hq.intersection(box(-9, 0, 9, ho)), TEAL, **F); fenster(N, B, B.stirn(hf, False)); rahmen(N, B, puff(hf, .02), .045, DUNKEL, wie='stirn', vorn=False)
    if S == 0: [stirn(N, B, -.92, .92, .7 + k * .09, .79 + k * .09, '#176e6c', vorn=False, heb=-.015, spalt=.02, fase=.02, tief=.02) for k in range(8)]
    else: stirn(N, B, -.92, .92, .7, 1.42, '#176e6c', vorn=False)
    for z in (-1.06, 1.06):
        for y, c, k in ((1.62, '#c81e22', BREMSE), (1.9, '#d9701c', BLINKER), (.84, '#c81e22', BREMSE)): blech(N, B, B.stirn(kreis(z, y, .085, 14), False), c, k, heb=.012, fase=.012, tief=.02)
    dach(N, B, '#e6d8ba', innen='#e4d8bf'); [kasten(N, a, b, y1 - .02, y1 + .2, -.72, .72, '#d9cbae', LACK, .05, oben=(.93, .9)) for a, b in ((-4.6, -2.4), (1.4, 2.8))]
    if S == 0: [kasten(N, -4.4 + k * .3, -4.24 + k * .3, y1 + .17, y1 + .2, -.5, .5, '#5a5648', MATT, 0) for k in range(6)]; [kasten(N, x - .3, x + .3, y1 - .01, y1 + .05, -.3, .3, '#d9cbae', LACK, .02) for x in (0, 4.2)]
    if S < 2: bild(N, B, None, -2.8 - .2, .0 + 1.12, .01, .01, (TEAL, TEAL), TEAL, 'I', TEAL) if 0 else None; bild(N, B, None, 1.75, .68 + .02, 1.9, .5, ('#6a3558', '#8a4a70'), '#f2b23a', 'PANEL COMICS', '#fbeccb', sgn=(-1,)); bild(N, B, None, 1.62, .69, 1.75, .5, ('#1d3a6a', '#2b528a'), '#e2572b', 'BLUE NOTE RECORDS', '#fbeccb', sgn=(1,)); seitentext(N, dict(Q=B), 'BROOKLYN TRANSIT', -1.7, 1.155, .11, TEAL, 'Q'); seitentext(N, dict(Q=B), '4109', 4.72, 1.13, .1, TEAL, 'Q', sgn=(-1,)); seitentext(N, dict(Q=B), '4109', -4.9, 1.13, .1, TEAL, 'Q')
    if S < 2:
        blech(N, Ebene((0, y0 + .08, 0), (1, 0, 0), (0, 0, -1)), box(x0 + .2, -1.18, x1 - .3, 1.18), '#5a5560', STOFF, fase=0, tief=0); blech(N, Ebene((0, y0 + .02, 0), (1, 0, 0), (0, 0, 1)), box(x0 + .2, -1.18, x1 - .3, 1.18).difference(unary_union([box(x - .6, -2, x + .6, 2) for x in xw])), '#1d1b24', MATT, fase=0, tief=0)
        for x in np.arange(-4.7, 3.9, .86):
            for s in (1, -1):
                if s > 0 and (-1.1 < x < .9): continue
                kasten(N, x - .2, x + .24, .72, .82, s * .74 - .42, s * .74 + .42, '#b8502f', STOFF, .03, ohne='u'); N.an(lage(x - .2, .78, s * .74, rz=.12), lambda: kasten(N, -.04, .04, 0, .55, -.42, .42, '#b8502f', STOFF, .03, ohne='u'))
        P.sitz(N, 4.75, -.62, .55, '#3a4a5a', y=.8); kasten(N, 5.15, 5.45, .5, 1.24, -1.05, 1.05, '#33303c', PLASTIK, .06)
    if S == 0:
        P.lenkrad(N, 4.98, 1.32, -.62, .25, .25); [rohr(N, [(x, y0 + .08, z), (x, 2.85, z)], .018, GOLD, METALL, 5, kappe=False) for x, z in ((3.7, .3), (.9, .3), (-1.0, .3), (-2.7, -.3), (-3.6, .3))]; [rohr(N, [(-5, 2.55, z), (3.9, 2.55, z)], .016, GOLD, METALL, 5) for z in (-.42, .42)]
        [kasten(N, a, a + 1.6, 2.86, 2.89, -.12, .12, '#ffe9c0', INNENLICHT, 0) for a in (-4.8, -2.6, -.4, 1.8)]
    return raeder(dict(rad=[[x, r, s * (w - .16)] for x in xw for s in (1, -1)] + [[xw[0], r, s * .78] for s in (1, -1)][:0], r=r), b=.3, art='last', farbe='#c9ccd2')

@art
def helios(N):
    W = '#e0d8c8'; i = P.pkw(N, xr=-2.42, xf=2.5, w=.97, dach=1.46, xw=(-1.5, 1.58), ra=.42, y0=.2, guertel=((-2.42, .9), (-1.5, .99), (0, .92), (1.0, .92), (1.62, .95), (2.05, .83), (2.5, .62)), kab=((-2.2, 1.6, .85, .16, .42), (-1.3, -.02, .62, .08, .16)), tuer=(-.9, -.2, 1.02), heck='schraeg', front='glatt', lack=KERAMIK, farbe=W, chrom=GOLD, stoss=W, yl=(.60, .635), zl=(.12, .84), ys=(.27, .40), hoch=.99, zier=False, radmass=(.37, .25), sitzf='#e8dcc0', glas='#152a4a', nr='HLS 01', griff=(.78,), seg=[(-99, 99)], fen=[(-1.5, 99, -1.1, 99, .12, .88)], hsch=[(-1.2, 1.2, .1, .9)])
    B, K = i['B'], i['K']
    for s in (1, -1):   # gold lines: along the shoulder, round the arches, down the bonnet
        blech(N, B, B.seite(Polygon([(-1.98, .80), (1.9, .69), (1.9, .705), (-1.98, .822)]).difference(unary_union([kreis(q, .39, .47, 24) for q in (-1.5, 1.58)]))), GOLD, METALL, heb=.004, fase=0, tief=0, sgn=s)
        for x in i['rad'][0][0], i['rad'][2][0]: blech(N, B, B.seite(kreis(x, .39, .47, 24).difference(kreis(x, .39, .455, 24)).intersection(box(-9, .3, 9, 9))), GOLD, METALL, heb=.024, fase=0, tief=0, sgn=s) if f.STUFE < 2 else 0
    if f.STUFE < 2:
        D = Decke(i['H'], ul=np.linspace(1, 2.5, 8)); [blech(N, D, Polygon([(1.36, z * .5), (2.3, z * .2), (2.3, z * .2 + .014), (1.36, z * .5 + .014)]), GOLD, METALL, heb=.004, fase=0, tief=0) for z in (-1, 1)]
        so = unary_union([kreis(0, 0, .035, 14)] + [aff.rotate(Polygon([(-.007, .045), (.007, .045), (0, .085)]), k * 45, origin=(0, 0)) for k in range(8)]); seitentext(N, i, so, 1.02 - .28, .6, 0, GOLD, stoff=METALL); seitentext(N, i, 'HELIOS', -.35, .58, .07, GOLD, stoff=METALL)
    return raeder(i, b=.25, art='speiche', farbe='#e9dcc0')

@art
def aegis(N):
    S = f.STUFE; EB, FUGE, ROTL = '#d8ccb2', '#23222c', '#ff3a28'; x0, x1, w, y0 = -3.4, 3.4, 1.22, .62; xw = (-2.2, -.05, 2.25); r = .54; ra = .66
    U = huelle(x0, x1, w, y0, 1.5, rf=.3, rr=.2, bf=.12, R=.08, n=8); bog = [B_ for B_ in (U.seite(kreis(x, r + .02, ra, 20)) for x in xw)]; bg = unary_union(bog + [aff.scale(q, -1, 1, origin=(5, 0)) for q in bog]); T = dict(heb=.05, fase=.022, tief=.07, spalt=.045, kante=1.35)
    O = huelle(x0 + .02, 2.72, w - .03, 1.44, 2.62, rf=.3, rr=.25, neig=1.05, neigh=.35, wo=.93, bf=.06, R=.1, n=8)
    blech(N, U, box(0, 0, 10, 2).difference(bg), FUGE, PLASTIK, fase=0, tief=0); blech(N, O, box(0, 0, 10, 2), FUGE, PLASTIK, fase=0, tief=0); dach(N, O, FUGE)
    blech(N, U.dk, Polygon(U.rand(0, 10)).buffer(0), FUGE, PLASTIK, fase=0, tief=0); [P.radkasten(N, x, r + .02, ra - .002, .7, w) for x in xw]; blech(N, Ebene((0, y0 + .02, 0), (1, 0, 0), (0, 0, 1)), box(x0 + .1, -.72, x1 - .1, .72), '#1d1b24', MATT, fase=0, tief=0)
    ut = lambda x: U.zu([x], [1.1])[0][0]; ot = lambda x: O.zu([x], [2.0])[0][0]
    for s in (1, -1):
        for a, b in ((-3.05, -1.12), (-1.12, 1.1), (1.1, 2.95)): q = box(ut(a), .32, ut(b), 1.5).difference(bg.buffer(.0)); blech(N, U, q, EB, sgn=s, **T)
        for a, b in ((-1.45, -.8), (.7, 1.5)): blech(N, U, U.seite(box(a, .68, b, .9)).difference(bg), '#4a4854', METALL, heb=.03, fase=.02, tief=.05, sgn=s) if S < 2 else 0
        for a, b, c, d in ((-2.95, -1.62, -2.73, -1.74), (-1.62, -.25, -1.74, -.37), (-.25, 2.24, -.37, 1.2)): q = O.seite(Polygon([(a, 1.52), (b, 1.52), (d, 2.5), (c, 2.5)])); blech(N, O, q, EB, sgn=s, **T)
        for B_, a, b, h0, h1 in ((U, 3.08, 3.92, .32, 1.5), (U, 1.08, 1.92, .32, 1.5), (O, 3.16, 3.94, .12, .92), (O, 1.08, 1.86, .1, .95)): blech(N, B_, box(a, h0, b, h1).difference(bg) if B_ is U else box(a, h0, b, h1), EB, sgn=s, **T)
        if S < 2:
            blech(N, O, O.seite(rund(-1.35, -.55, 2.02, 2.12, .03)), ROTL, SENSOR, heb=.056, fase=.006, tief=.02, sgn=s); blech(N, O, O.seite(rund(.05, .62, 1.9, 2.24, .05)), '#3a1218', GLAS, heb=.058, fase=0, tief=0, sgn=s); rahmen(N, O, rund(.0, .67, 1.85, 2.29, .07), .06, FUGE, sgn=s, heb=.07)
            for x in (-2.7, 2.75): lampe(N, x, 1.32, s * (w + .055), 1, ROTL, SENSOR, .02, .05, .16)
            seitentext(N, dict(Q=U), 'A-07', .55, 1.33, .16, '#5a5664', 'Q', .054); seitentext(N, dict(Q=O), schrift('AEGIS', .2), -2.3, 1.78, 0, '#8a2f2a', 'Q', .054)
        for x in xw: blech(N, U, U.seite(kreis(x, r + .02, ra + .12, 20).difference(kreis(x, r + .02, ra, 20)).intersection(box(-9, y0 + .1, 9, 1.42))), '#4a4854' if x == -.05 else EB, METALL if x == -.05 else LACK, heb=.075, fase=.02, tief=.09, sgn=s) if S < 2 else 0
    for v, c in ((1, 5), (0, 0)):
        for a, b in ((c - 1.3, c), (c, c + 1.3)): blech(N, U, box(a, .3, b, 1.5), EB, **T); blech(N, O, box(a, .12, b, .9) if v else box(a, .1, b, .95), EB, **T)
        blech(N, U, box(c - 1.2, .02, c + 1.2, .28), '#4a4854', METALL, heb=.1, fase=.03, tief=.12)
    blech(N, O, box(3.95, .42, 6.05, .62), '#2a0c12', GLAS if 0 else MATT, heb=.056, fase=0, tief=0); blech(N, O, box(4.05, .47, 5.95, .55), ROTL, SENSOR, heb=.066, fase=.006, tief=.015)   # one red visor instead of windows
    for z in (-.78, .78): stirn(N, U, z - .16, z + .16, 1.12, 1.2, '#fff0c8', LAMPE, heb=.062, fase=.008, tief=.03); stirn(N, U, z - .13, z + .13, 1.1, 1.22, '#c81e22', BREMSE, False, heb=.062, fase=.008, tief=.03)
    D = O.dk; [blech(N, D, box(a, -.72, b, .72), EB, heb=.05, fase=.022, tief=.06, spalt=.045) for a, b in ((-2.75, -1.35), (-1.35, .1), (.1, 1.45))]
    drehkoerper(N, [(.46, 2.6), (.46, 2.74), (.38, 2.8), (.001, 2.8)], 18, '#4a4854', METALL, ort=(-.6, 0, 0)); kasten(N, -.85, -.25, 2.78, 3.02, -.26, .26, EB, LACK, .06, oben=(.8, .8)); kasten(N, -.27, -.2, 2.84, 2.92, -.16, .16, ROTL, SENSOR, .01); [rohr(N, [(-.3, 2.88, z), (.55, 2.9, z)], .035, '#4a4854', METALL, 8) for z in (-.32, .32)]
    if S == 0: [rohr(N, [(-2.9, 2.4, z), (-3.0, 3.3, z)], .012, FUGE, PLASTIK, 4) for z in (-.7,)]; [drehkoerper(N, [(.03, 0), (.03, .02), (.001, .02)], 6, '#8d8a94', METALL, 'z', ort=(x, 1.42, w + .045)) for x in np.arange(-2.9, 2.9, .48)]
    return raeder(dict(rad=[[x, r, s * (w - .1)] for x in xw for s in (1, -1)], r=r), b=.36, art='last', farbe='#4a4854')

def _speichenrad(N, r, b, farbe, n=18):
    K = [(math.cos(k / 24 * 6.28318) * (r - b / 2), math.sin(k / 24 * 6.28318) * (r - b / 2), 0) for k in range(24 if f.STUFE == 0 else 10 if f.STUFE == 1 else 8)] if f.STUFE == 0 else [(math.cos(k / 12 * 6.28318) * (r - b / 2), math.sin(k / 12 * 6.28318) * (r - b / 2), 0) for k in range(12)]
    rohr(N, K, b / 2, P.GUMMIF, GUMMI, 6, zu=True, ton=1.2); rohr(N, [(x * (1 - b * .75 / r), y * (1 - b * .75 / r), 0) for x, y, _ in K], b * .32, farbe, METALL, 5, zu=True); drehkoerper(N, [(.001, -.05), (.022, -.05), (.022, .05), (.001, .05)], 8, CHROM, METALL, 'z')
    for k in range(n if f.STUFE == 0 else 6 if f.STUFE == 1 else 0): a = k / n * 6.28318 if f.STUFE == 0 else k / 6 * 6.28; s = 1 if k % 2 else -1; rohr(N, [(math.cos(a + .35 * s) * .02, math.sin(a + .35 * s) * .02, s * .03), (math.cos(a) * (r - b), math.sin(a) * (r - b), 0)], .0035, '#d8dae0', METALL, 3, kappe=False)

@art
def fahrrad(N):
    r = .345; h, v = (-.52, r, 0), (.53, r, 0); tret, sat, kopf, unten = (-.08, .29, 0), (-.27, .80, 0), (.33, .86, 0), (.37, .70, 0); L = PAINT
    for a, b, d in ((tret, sat, .019), (sat, kopf, .017), (tret, unten, .021), (kopf, unten, .024)): rohr(N, [a, b], d, L, LACK, 7)
    for s in (1, -1): rohr(N, [(tret[0] - .02, tret[1], s * .025), (h[0], h[1], s * .06)], .01, L, LACK, 5); rohr(N, [(sat[0], sat[1] - .03, s * .02), (h[0], h[1], s * .06)], .009, L, LACK, 5); rohr(N, [(.38, .66, s * .05), (.45, .5, s * .055), (v[0], v[1], s * .055)], .012, L, LACK, 5)
    rohr(N, [(.36, .68, 0), (.31, .97, 0)], .014, CHROM, METALL, 6); rohr(N, [(.20, 1.02, -.29), (.27, 1.05, -.2), (.33, .99, -.05), (.33, .99, .05), (.27, 1.05, .2), (.20, 1.02, .29)], .012, CHROM, METALL, 6); [rohr(N, [(.10, .995, s * .30), (.21, 1.023, s * .285)], .018, '#7a4a30', STOFF, 6) for s in (1, -1)]
    rohr(N, [sat, (-.31, .93, 0)], .013, CHROM, METALL, 6); koerper(N, [(-.46, .945, 0, .075, .02), (-.44, .955, 0, .095, .035), (-.34, .955, 0, .07, .035), (-.2, .95, 0, .03, .028), (-.14, .945, 0, .022, .018)], 10, '#7a4a30', STOFF)
    drehkoerper(N, [(.001, .035), (.09, .035), (.095, .045), (.001, .048)], 18, CHROM, METALL, 'z', ort=(tret[0], tret[1], 0))
    for s, a in ((1, -.9), (-1, 2.24)): e = (tret[0] + math.cos(a) * .17, tret[1] + math.sin(a) * .17, s * .075); rohr(N, [(tret[0], tret[1], s * .06), e], .011, CHROM, METALL, 5); kasten(N, e[0] - .05, e[0] + .05, e[1] - .012, e[1] + .012, min(e[2], e[2] + s * .09), max(e[2], e[2] + s * .09), DUNKEL, GUMMI, .006)
    if f.STUFE < 2: [rohr(N, [(tret[0], tret[1] + q * .088, .045), (h[0], h[1] + q * .035, .045)], .005, '#3a3742', METALL, 3) for q in (1, -1)]; [blech(N, Dreh([(r + .02, -.028), (r + .035, 0), (r + .02, .028)], 28, [0, 1, 2]), box(a, 0, b, 2), L, LACK, fase=0, tief=0) if 0 else [N.an(lage(x, r), lambda: rohr(N, [(math.cos(q) * (r + .025), math.sin(q) * (r + .025), 0) for q in np.linspace(a, b, 9)], .022, L, LACK, 5))] for x, a, b in ((h[0], .5, 3.3), (v[0], .7, 2.6))]
    # basket with bread and a bell: someone uses this one
    kasten(N, .36, .64, .82, .84, -.17, .17, '#8a6238', STOFF, 0)
    for y in (.86, .92, .98, 1.04) if f.STUFE < 2 else (): rohr(N, [(.36, y, -.17), (.64 + (y - .82) * .2, y, -.17), (.64 + (y - .82) * .2, y, .17), (.36, y, .17)], .009, '#b98a52', STOFF, 4, zu=True)
    [rohr(N, [(a, .83, b), (a + (.04 if a > .5 else 0), 1.05, b)], .007, '#8a6238', STOFF, 4) for a in (.36, .45, .55, .64) for b in (-.17, .17)] if f.STUFE == 0 else 0
    lampe(N, .42, .78, 0, 1, '#fff0c8', LAMPE, .07, .07, .06); lampe(N, -.5, .74, 0, -1, '#c81e22', BREMSE, .05, .05, .03)
    if f.STUFE == 0: rohr(N, [(-.1, .27, -.05), (-.2, .02, -.17)], .009, CHROM, METALL, 5)
    return dict(rad=[[h[0], r, 0], [v[0], r, 0]], r=r, radnetz=lambda W: _speichenrad(W, r, .042, '#d8dae0'))

@art
def motorrad(N):
    r = .32; h, v = (-.7, r), (.74, r); L = PAINT; ST = '#5a5864'
    koerper(N, [(-.12, .80, 0, .05, .03), (-.08, .83, 0, .11, .08), (.06, .86, 0, .15, .125), (.2, .87, 0, .165, .135), (.32, .865, 0, .13, .11), (.40, .85, 0, .06, .05)], 16, L); koerper(N, [(-.82, .86, 0, .06, .03), (-.78, .87, 0, .1, .05), (-.6, .83, 0, .13, .06), (-.35, .79, 0, .14, .06), (-.14, .80, 0, .09, .055), (-.08, .81, 0, .05, .03)], 14, '#6a3f2c', STOFF)
    koerper(N, [(-.98, .84, 0, .05, .02), (-.92, .84, 0, .09, .05), (-.7, .78, 0, .1, .06), (-.5, .74, 0, .09, .05)], 12, L)
    for y, b, hh in ((.42, .15, .10), (.55, .13, .06)): kasten(N, -.22, .2, y - hh, y + hh, -b, b, ST, METALL, .04)
    drehkoerper(N, [(.001, -.2), (.09, -.2), (.105, -.18), (.105, .18), (.09, .2), (.001, .2)], 16, '#c3c6cb', METALL, 'z', ort=(-.08, .42, 0))
    N.an(lage(.1, .56, 0, rz=-.35), lambda: [kasten(N, -.1 + .012 * (k % 2), .1 - .012 * (k % 2), .02 + k * .036, .046 + k * .036, -.12, .12, '#8d8f98', METALL, .006) for k in range(6)] if f.STUFE == 0 else kasten(N, -.1, .1, .02, .22, -.12, .12, '#8d8f98', METALL, 0))
    for s in (1, -1):
        rohr(N, [(.52, .92, s * .1), (v[0], v[1], s * .1)], .026, CHROM, METALL, 8); rohr(N, [(-.2, .4, s * .1), (h[0], h[1], s * .09)], .026, ST, METALL, 7); rohr(N, [(-.45, .74, s * .12), (h[0] + .02, h[1] + .05, s * .12)], .02, CHROM, METALL, 7); (N.an(lage(-.57, .55, s * .12, rz=-.45), lambda: drehkoerper(N, [(.034, k * .026 - .13 + (q * .013)) for k in range(9) for q in (0, 1)][::1], 8, '#d9a441', LACK)) if f.STUFE == 0 else 0)
        rohr(N, [(.2, .6, s * .1), (.32, .46, s * .14), (.24, .28, s * .16), (-.2, .25, s * .17), (-.5, .27, s * .18)], .024, CHROM, METALL, 7); rohr(N, [(-.42, .265, s * .18), (-.5, .27, s * .18), (-.95, .33, s * .18), (-1.0, .335, s * .18)], [.028, .046, .05, .04], CHROM, METALL, 10)
        rohr(N, [(-.05, .3, s * .1), (-.05, .3, s * .28)], .014, DUNKEL, GUMMI, 6); rohr(N, [(.47, 1.0, 0), (.45, 1.02, s * .08), (.42, 1.1, s * .2), (.32, 1.1, s * .36)], .013, CHROM, METALL, 6); rohr(N, [(.35, 1.1, s * .3), (.29, 1.1, s * .42)], .02, DUNKEL, GUMMI, 7); (rohr(N, [(.36, 1.1, s * .27), (.33, 1.24, s * .3)], .006, CHROM, METALL, 4), kasten(N, .315, .335, 1.2, 1.3, s * .32 - .06, s * .32 + .06, DUNKEL, PLASTIK, .008)) if f.STUFE < 2 else 0
        lampe(N, .5, .9, s * .17, 1, '#d9701c', BLINKER, .06, .05, .05); lampe(N, -.92, .8, s * .14, -1, '#d9701c', BLINKER, .06, .05, .05)
    rohr(N, [(.2, .8, 0), (.44, .95, 0), (.5, .92, 0)], .035, ST, METALL, 7); rohr(N, [(.42, .84, 0), (.3, .5, 0), (.22, .26, 0), (-.2, .24, 0), (-.34, .6, 0), (-.4, .76, 0)], .022, '#2b2833', LACK, 6)
    drehkoerper(N, [(.03, -.07), (.085, -.03), (.1, .02), (.1, .05), (.09, .055)], 16, L, LACK, 'x', ort=(.58, .93, 0)); drehkoerper(N, [(.09, .052), (.05, .066), (.001, .07)], 16, '#fff0c8', LAMPE, 'x', ort=(.58, .93, 0)); drehkoerper(N, [(.11, .045), (.112, .055), (.095, .062), (.088, .055)], 16, CHROM, METALL, 'x', ort=(.58, .93, 0))
    for x, a, b in ((v[0], .5, 2.3), (h[0], .3, 2.2)): N.an(lage(x, r), lambda: [koerper_bogen(N, a, b, r + .035, .075, L)])
    lampe(N, -.96, .86, 0, -1, '#c81e22', BREMSE, .12, .07, .04); P.kennzeichen(N, -.985, .72, -1, 'BK 66') if f.STUFE < 2 else None; rohr(N, [(-.1, .24, -.1), (-.18, .03, -.24)], .012, CHROM, METALL, 5)
    return dict(rad=[[h[0], r, 0], [v[0], r, 0]], r=r, radnetz=lambda W: _motorradrad(W, r))
def koerper_bogen(N, a, b, r, hw, farbe):   # mudguard
    D = Dreh([(r - .035, -hw), (r - .005, -hw * .8), (r + .012, 0), (r - .005, hw * .8), (r - .035, hw)], 20, [0, 1, 2, 3, 4]); D.aussen = lambda P, u, v: np.c_[np.cos(u), np.sin(u), 0 * u]; blech(N, D, box(a, .02, b, 3.98), farbe, fase=.0, tief=0); blech(N, D, box(a, .02, b, 3.98), '#1b1924', MATT, heb=-.004, fase=0, tief=0, innen='#1b1924')
def _motorradrad(N, r):
    b = .12; h = b / 2; drehkoerper(N, [(r * .72, -h * .8), (r * .86, -h), (r * .97, -h * .6), (r, 0), (r * .97, h * .6), (r * .86, h), (r * .72, h * .8), (r * .72, -h * .8)], 24, P.GUMMIF, GUMMI, 'z', scharf=.9, ton=[.8, 1.1, 1.5, 1.2, 1.5, 1.1, .8, .8]); drehkoerper(N, [(r * .74, -h * .5), (r * .68, -h * .3), (r * .68, h * .3), (r * .74, h * .5)][::-1], 20, CHROM, METALL, 'z')
    for s in (1, -1): drehkoerper(N, [(.001, s * h * .8), (.05, s * h * .8), (.06, s * h * .3)][::s], 10, '#8d8f98', METALL, 'z'); drehkoerper(N, [(.06, s * h * .55), (.13, s * h * .55)][::-s], 16, '#6a6872', METALL, 'z')
    for k in range(20 if f.STUFE == 0 else 6): a = k / (20 if f.STUFE == 0 else 6) * 6.28318; s = 1 if k % 2 else -1; rohr(N, [(math.cos(a + .4) * .045, math.sin(a + .4) * .045, s * h * .6), (math.cos(a) * r * .7, math.sin(a) * r * .7, 0)], .004, '#d8dae0', METALL, 3, kappe=False)
