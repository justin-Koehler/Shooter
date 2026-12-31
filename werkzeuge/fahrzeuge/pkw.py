# Passenger cars: one recipe (body band, glasshouse band, decks), five shapes.
import form as f
from form import *

DUNKEL, CHROM, GUMMIF, INNEN = '#23212e', '#c3c6cb', '#24222c', '#5a4638'
RAD = dict(r=.36, b=.24)

def rad(N, r=.36, b=.23, art='kappe', farbe='#c3c6cb'):
    """wheel at the origin, outside +z, axis z; one mesh for all four places"""
    g = GUMMIF; h = b / 2; ri = r * .66
    p = [(ri, -h * .8), (r * .8, -h), (r * .93, -h * .92), (r, -h * .6), (r, h * .6), (r * .93, h * .92), (r * .8, h), (ri, h * .8), (ri * .96, h * .55)]
    drehkoerper(N, p if f.STUFE < 2 else [(r, -h), (r, h), (ri, h * .8)], 24, g, GUMMI, 'z', scharf=.9, ton=[.8, 1, 1.5, 1.25, 1.25, 1.7, 1.25, 1, .5] if f.STUFE < 2 else [1.2, 1.4, .9])
    if f.STUFE == 0:   # tread blocks catch the light on the shoulder
        for i in range(20): N.an(lage(rz=i / 20 * 6.2832), lambda: kasten(N, r * .955, r * 1.012, -.028, .028, h * .42, h * .97, '#322f3b', GUMMI, .006, 1.5, 'lhuv'))
    n = 20 if f.STUFE == 0 else 8 if f.STUFE == 1 else 6; R0, R1 = ri * 1.0, ri * .86
    if art == 'kappe': pr = [(R0, h * .72), (R0 * .95, h * .86), (R1, h * .8), (R1 * .93, h * .3), (ri * .5, h * .55), (ri * .34, h * .78), (ri * .1, h * .84), (.002, h * .85)]; loch = [(.62, .13, 8)]
    elif art == 'speiche': pr = [(R0, h * .72), (R0 * .95, h * .88), (R1, h * .8), (R1 * .95, h * .5), (ri * .45, h * .72), (ri * .3, h * .84), (ri * .1, h * .86), (.002, h * .86)]; loch = [(.6, .2, 5)]
    else: pr = [(R0, h * .8), (R0 * .94, h * .95), (R1, h * .85), (R1 * .9, -h * .1), (ri * .52, -h * .05), (ri * .4, h * .5), (ri * .2, h * .62), (.002, h * .64)]; loch = [(.66, .13, 8)]
    if f.STUFE: pr = [pr[0], pr[2], pr[3], pr[-1]] if f.STUFE == 1 else [pr[0], pr[-1]]
    D = Dreh(pr[::-1], n); m = len(pr) - 1; flaeche = box(0, 0, 2 * math.pi, m); lo = []
    if f.STUFE == 0:
        for k, w, z in loch:
            for i in range(z):
                a = (i + .5) / z * 2 * math.pi; v = m - 3 - .5
                if art == 'speiche': lo.append(Polygon([(a - .42, m - 3.12), (a + .42, m - 3.12), (a + .26, m - 3.86), (a - .26, m - 3.86)]))
                else: lo.append(aff.scale(Point(a, v).buffer(.17, quad_segs=2), .9, 1.7 if art == 'kappe' else 1.5))
    blech(N, D, flaeche.difference(unary_union(lo)) if lo else flaeche, farbe, METALL, fase=.006 if lo else 0, tief=.02 if lo else 0, kante=1.35, dunkel=.25, offen=lambda u, v: u < .001 or u > 6.283 or v < .01 or v > m - .01)
    if f.STUFE < 2: drehkoerper(N, [(ri * .97, -h * .3), (.002, -h * .3)], 14, '#191722', MATT, 'z')
    if f.STUFE == 0:
        drehkoerper(N, [(ri, -h * .8), (.05, -h * .6)], 12, '#191722', MATT, 'z')
        for i in range(5): a = (i + .2) / 5 * 6.2832; q = ri * (.23 if art != 'last' else .5); drehkoerper(N, [(.016, h * .6), (.016, h * .92), (.001, h * .95)], 6, '#8a8d96', METALL, 'z', ort=(math.cos(a) * q, math.sin(a) * q, 0))

def radkasten(N, x, y, r, z0, z1):
    n = 14 if f.STUFE < 2 else 7; w = math.pi + .7; a0 = -w / 2
    for s in (1, -1):
        N.m.append(N.m[-1] @ (np.eye(4) if s > 0 else SPIEGEL)); drehkoerper(N, [(r, z1), (r, z0), (.02, z0)], n, '#1a1822', MATT, 'z', ort=(x, y, 0), bogen=w, a0=a0); N.m.pop()

def sitz(N, x, z, b, farbe, h=.62, y=.36, bank=False):
    n = 1.6
    kasten(N, x - .24, x + .28, y, y + .17, z - b / 2, z + b / 2, farbe, STOFF, .05); N.an(lage(x - .22, y + .1, z, rz=.2), lambda: kasten(N, -.07, .07, 0, h, -b / 2, b / 2, farbe, STOFF, .05))
    for q in ((-.25 * b, .25 * b) if bank else (0,)): N.an(lage(x - .34, y + .1 + h, z + q, rz=.15), lambda: kasten(N, -.045, .045, .02, .2, -.12, .12, farbe, STOFF, .04))

def lenkrad(N, x, y, z, r=.19, neig=.45):
    m = lage(x, y, z, rz=neig); K = [(0, math.cos(i / 14 * 6.2832) * r, math.sin(i / 14 * 6.2832) * r) for i in range(14)]
    def ab(): rohr(N, K, .016, DUNKEL, PLASTIK, 5, zu=True); kasten(N, -.02, .03, -.05, .05, -.06, .06, DUNKEL, PLASTIK, .015); kasten(N, -.01, .01, -.02, .02, -r, r, DUNKEL, PLASTIK, .004); rohr(N, [(0, 0, 0), (.3, -.08, 0)], .03, DUNKEL, PLASTIK, 6)
    N.an(m, ab)

def spiegel(N, x, y, z, farbe, s, g=.82):
    def ab(): rohr(N, [(0, -.07, -.09), (0, .0, .02)], .022, DUNKEL, PLASTIK, 5); kasten(N, -.07 * g, .06 * g, -.045 * g, .1 * g, -.02, .19 * g, farbe, LACK, .03, oben=(.85, .94)); kasten(N, -.076 * g, -.066 * g, -.03 * g, .085 * g, 0, .17 * g, '#8fa9b8', GLAS if 0 else METALL, .004)
    N.m.append(N.m[-1] @ (np.eye(4) if s > 0 else SPIEGEL) @ lage(x, y, z)); ab(); N.m.pop()

def kennzeichen(N, x, y, s, nr, z=0, neig=0.):   # own plates: cream with a violet band
    fl = Ebene((0, 0, 0), (0, 0, -s), (0, 1, 0))
    def ab():
        kasten(N, -.012, .012, -.075, .075, -.165, .165, '#efe2c4', MATT, .004)
        N.an(lage(x=.0135 * s), lambda: (blech(N, fl, box(-.155, .045, .155, .068), '#5a3f78', MATT, fase=0, tief=0), blech(N, fl, aff.translate(schrift(nr, .075), 0, -.012), '#2b2348', MATT, heb=.001, fase=0, tief=0)) if f.STUFE == 0 else None)
    N.an(lage(x, y, z, rz=neig), ab)

TON = dict(limo=dict(), taxi=dict())

def band_x(i, x0, x1, y0, y1): return i['B'].seite(box(x0, y0, x1, y1))

def tuerblatt(N, B, K, unten, oben, fen, xh, w, s, winkel, farbe, G, gk, glas, chrom):   # a door that stands open: leaf turned round its hinge, padded inside
    M = lage(xh, 0, s * w, ry=s * winkel) @ lage(-xh, 0, -s * w)
    def ab():
        blech(N, B, unten, farbe, sgn=s, **{**G, 'offen': None, 'tief': .08, 'innen': '#5a3f48'}); blech(N, B, unten.buffer(-.02).intersection(box(-9, .42, 9, .8)), '#8f5a46', STOFF, heb=-.082, fase=0, tief=0, sgn=s) if 0 else None
        blech(N, K, oben.difference(fen), farbe, sgn=s, **{**gk, 'offen': None}); blech(N, K, puff(fen, .02) if f.STUFE < 2 else fen, glas, GLAS, heb=-.018, fase=0, tief=0, sgn=s)
        if f.STUFE == 0: z = s * (w - .06); kasten(N, xh - .62, xh - .12, .66, .72, *sorted((z, z - s * .07)), '#8f5a46', STOFF, .02); q = B.seite(box(xh - .8, .80, xh - .65, .832)); blech(N, B, q, chrom, METALL, heb=.03, fase=.008, tief=.022, sgn=s)
    N.an(M, ab)

def pkw(N, xr=-2.45, xf=2.45, w=.93, dach=1.53, xw=(-1.5, 1.55), ra=.435, y0=.25, guertel=((-2.45, .92), (-1.8, .985), (0, .965), (1., .985), (1.9, .92), (2.45, .79)),
        kab=((-1.86, 1.16, .815, .12, .26), (-1.2, .34, .69, .05, .13)), tuer=(-1.05, -.13, 1.0), farbe=PAINT, heck='stufe', stoss='#3a3742', chrom=CHROM, sitzf='#7a4a3a', reling=False, zier=True, nr='BK 1987', kasten_=None, licht='eckig', dachfarbe=None, gitter='rippen', tuerf=None, fen=None, seg=None, hsch=None, hinten=True, innen=True, yl=(.575, .745), zl=(.44, .76), ys=(.33, .52), hoch=1.02, radmass=None, strich=(.545, .6), griff=None, zg=.40, R=.075, xg=None, front='gitter', lack=LACK, ueber=.035, blink='#ff9a2e', glas='#25455a', auf=None, wrack=None):
    S = f.STUFE; aufs = (-1,) if wrack else (1, -1); offen_ = lambda j, s: bool(auf and j in auf and s in aufs); NT = wrack['tuer'] if wrack else N; NS = wrack['sitze'] if wrack else N; yr, rb = radmass or (RAD['r'], .23); dachfarbe = dachfarbe or farbe; tuerf = tuerf or farbe; blech = lambda N, fl, p, c, st=LACK, **k: f.blech(N, fl, p, c, lack if st == LACK else st, **k); top = kurve(*guertel); H = lambda x, z: top(x) - .055 * (np.asarray(z) / w) ** 2 + .012 * np.exp(-((np.abs(z) - .34) / .07) ** 2) * (np.asarray(x) > .9)
    U = Umriss(xr, xf, w - .035, w - .06, .055, .07, .11, .2, .24); bauch = kurve((0, -.055), (.12, -.012), (.3, .012), (.62, .034), (.7, .018), (.86, .004), (1, -.02))
    beule = lambda x, y, z: sum(.035 * np.exp(-((x - q) / .5) ** 2 - ((y - .5) / .28) ** 2) for q in xw)
    B = Band(U, U, y0, H, R, bauch, beule, t=((2, 4, 11, 4, 3), (1, 2, 8, 2, 1), (1, 1, 4, 1, 1)), h=((0, .12, .3, .5, .62, .7, .86, 1, 1.35, 1.7, 2), (0, .3, .65, 1, 2), (0, .65, 2)))
    (kx0, kx1, kw, kbr, kbf), (dx0, dx1, dw, dbr, dbf) = kab; Hd = lambda x, z: dach - .05 * (np.asarray(z) / dw) ** 2 - .05 * ((np.asarray(x) - (dx0 + dx1) / 2) / ((dx1 - dx0) / 2)) ** 2 * (.6 if heck != 'stufe' else 1)
    KU, KO = Umriss(kx0, kx1, kw, kw, .03, kbr, kbf, .2, .24), Umriss(dx0, dx1, dw, dw, .02, dbr, dbf, .16, .17)
    K = Band(KU, KO, lambda x, z: H(x, z) - .025, Hd, .06, lambda h: .035 * 4 * h * (1 - h), t=((3, 3, 3, 3, 4), (1, 1, 1, 1, 2), (1, 1, 1, 1, 1)), h=((0, .33, .66, 1, 1.35, 1.7, 2), (0, .5, 1, 2), (0, 1, 2)))
    tx = lambda x, y=.6: B.zu([x], [y])[0][0]; hy = lambda y, t=2.5: float(np.interp(y, B.P(np.full(80, t), np.linspace(0, 2, 80))[:, 1], np.linspace(0, 2, 80)))
    boegen = [B.seite(kreis(x, yr + .02, ra, 24)) for x in xw]; bog = unary_union(boegen); oben = lambda u, v: v > 1.99
    G = dict(spalt=.012, fase=.009, tief=.03, offen=oben)
    # side: rear wing, doors, front wing, sill
    t0, t1, t2 = (tx(q) for q in tuer); hs = hy(.36); tn, th = 3.06, 1.98
    seiten = [box(th, 0, t0, 2), box(t2, 0, tn, 2)]; T1, T2 = box(t0, hs, t1, 2), box(t1, hs, t2, 2)
    for s in (1, -1):
        for q in seiten: blech(N, B, q.difference(bog), farbe, sgn=s, **G)
        for j, q in enumerate((T1, T2)):
            if not offen_(j, s): blech(N, B, q.difference(bog), tuerf, sgn=s, **G)
        blech(N, B, box(t0, 0, t2, hs).difference(bog), farbe if S else '#2d2a35', LACK if S else PLASTIK, sgn=s, spalt=.012, tief=.03)
        for b in xw:   # lip of the wheel arch
            r = kreis(b, yr + .02, ra + .045, 24).difference(kreis(b, yr + .02, ra - .004, 24)).intersection(box(-9, y0 + .01, 9, 9))
            if S < 2: blech(N, B, B.seite(r), farbe, heb=.02, fase=.01, tief=.04, sgn=s, kante=1.35)
        if S < 2 and zier and len(xw) > 1 and not auf:   # rubbing strip with a bright line
            z = B.seite(box(xw[0] + ra + .07, strich[0], xw[1] - ra - .07, strich[1])); blech(N, B, z, '#2d2a35', PLASTIK, heb=.018, fase=.008, tief=.02, sgn=s); blech(N, B, B.seite(box(xw[0] + ra + .08, sum(strich) / 2 - .006, xw[1] - ra - .08, sum(strich) / 2 + .006)), chrom, METALL, heb=.0205, fase=0, tief=0, sgn=s)
        if S == 0:
            for j, q in enumerate(griff or (tuer[1] - .2, tuer[2] - .2)):
                if offen_(j, s): continue
                gr = B.seite(box(q - .1, .80, q + .05, .832)); blech(N, B, B.seite(box(q - .115, .785, q + .065, .847)), '#2b2833', PLASTIK, heb=.002, fase=.004, tief=0, sgn=s); blech(N, B, gr, chrom, METALL, heb=.03, fase=.008, tief=.022, sgn=s)
    # bumpers: thick bars with a rubber strip, standing proud
    for vorn in (1, 0) if hinten else (1,):
        c = 5 if vorn else 0; lang = 2.0 if vorn else 2.05
        a, b = hy(ys[0], 5 if vorn else 0), hy(ys[1], 5 if vorn else 0); NB = wrack['stoss'] if wrack and vorn else N; blech(NB, B, box(c - lang, a, c + lang, b), stoss, PLASTIK if stoss != chrom else METALL, heb=.085, fase=.022, tief=.12, kante=1.5)
        if S < 2 and front != 'glatt': blech(NB, B, box(c - lang + .1, a + (b - a) * .36, c + lang - .1, a + (b - a) * .66), '#191722', GUMMI, heb=.1, fase=.006, tief=.02)
        blech(N, B, box(c - 1.94, 0, c + 1.94, a + .02), '#2d2a35', PLASTIK, heb=.012, fase=.008, tief=.03)
        if S == 0 and front != 'glatt':
            for z in (-.42, .42): q = B.stirn(box(z - .035, ys[0] - .03, z + .035, ys[1] + .03), bool(vorn)); blech(NB, B, q, '#2d2a35', GUMMI, heb=.125, fase=.012, tief=.05)
    # nose: lamps and grille sit in real openings
    hb = hy(ys[1] - .02, 5); (ly0, ly1), (lz0, lz1) = yl, zl
    lampen = [B.stirn(rund(z0, z1, ly0, ly1, .03) if licht == 'eckig' else kreis((z0 + z1) / 2, (ly0 + ly1) / 2, .105, 20)) for z0, z1 in ((lz0, lz1), (-lz1, -lz0))]; bl = [B.stirn(rund(z0, z1, ly0, ly1, .02)) for z0, z1 in ((lz1 + .015, 1.3), (-1.3, -lz1 - .015))]; bl = [q.intersection(box(3.3, 0, 6.7, 2)) for q in bl] if front != 'glatt' else []
    gr = B.stirn(rund(-zg, zg, ly0 - .015, ly1, .03)); gr = Polygon() if front == 'glatt' else gr; maske = box(tn, hb, 10 - tn, 2).difference(unary_union(lampen + bl + [gr]))
    blech(N, B, maske, farbe, **G)
    if wrack: blech(N, B, lampen[0], '#14121a', MATT, heb=-.07, fase=0, tief=0); lampen = lampen[1:]   # right lamp smashed
    for q in lampen: blech(N, B, q, '#fff0c8', LAMPE, heb=-.012, fase=.012 if S == 0 else 0, tief=0, kante=.7); blech(N, B, q.difference(shapely.affinity.scale(q, .9, .84)), chrom, METALL, heb=.012, fase=.006, tief=.03) if S < 2 else None
    for q in bl if front != 'glatt' else (): blech(N, B, q, '#d9701c', BLINKER, heb=.002, fase=.01, tief=.02); blech(N, B, q.difference(shapely.affinity.scale(q, .88, .84)), chrom, METALL, heb=.012, fase=.005, tief=.03) if S == 0 else None
    if S < 2 and front != 'glatt':
        blech(N, B, gr.difference(aff.scale(gr, .955, .8)), chrom, METALL, heb=.014, fase=.007, tief=.04)
    blech(N, B, gr, '#17151f', MATT, heb=-.03 if S == 0 else 0, fase=0, tief=0)
    if S == 0 and front != 'glatt':
        for i in np.arange(-zg + .052, zg - .04, .058) if gitter != 'quer' else (): blech(N, B, B.stirn(box(i - .008, ly0, i + .008, ly1 - .01)), chrom if gitter == 'rippen' else '#5a5864', METALL, heb=.004, fase=.004, tief=.03, kante=1.2)
        [blech(N, B, B.stirn(box(-zg, y - .006, zg, y + .006)), chrom, METALL, heb=.008, fase=.003, tief=.02) for y in ((ly0 + ly1) / 2,) if gitter != 'quer'] + [blech(N, B, B.stirn(box(-zg, y - .012, zg, y + .012)), chrom, METALL, heb=.004, fase=.004, tief=.03) for y in np.arange(ly0 + .03, ly1 - .01, .05) if gitter == 'quer']
    # tail
    klappe = heck != 'stufe'; hsch0 = hsch
    if hinten:
        hb = hy(ys[1] - .02, 0); hr = [B.stirn(rund(z0, z1, .60, .80, .03), False) for z0, z1 in ((.47, 1.2), (-1.2, -.47))] if heck == 'stufe' else [B.stirn(rund(z0, z1, ys[1] + .1, min(ys[1] + .5, 1.02), .03), False) for z0, z1 in ((w - .21, 1.3), (-1.3, .21 - w))]; hr = [q.intersection(box(-1.75, 0, 1.75, 2)) for q in hr] if front != 'glatt' else []; yk = .68 if heck == 'stufe' else ys[1] + .16; nis = B.stirn(rund(-.24, .24, yk - .095, yk + .095, .02), False)
        rest = box(-th, hb, th, 2).difference(unary_union(hr + [nis])); m0 = B.stirn(box(-w + .19, 0, w - .19, 1), False).bounds[2]
        for lid in {'stufe': [], 'schraeg': [box(-m0, hb, m0, 2)], 'tuer': [box(-m0, hb, 0, 2), box(0, hb, m0, 2)], 'wand': []}[heck]: blech(N, B, lid.difference(unary_union(hr + [nis])), farbe, **G); rest = rest.difference(lid)
        blech(N, B, rest, farbe, **G); blech(N, B, nis, farbe, heb=-.02, fase=0, tief=0, ton=.75)
        if heck == 'tuer' and S == 0: [kasten(N, xr - .03, xr + .01, .95, .99, z - .09, z + .09, '#2b2833', PLASTIK, .012) for z in (-.16, .16)]
        if front == 'glatt': hr = []; blech(N, B, B.stirn(rund(-w + .13, w - .13, .735, .775, .015), False), '#e0322a', BREMSE, heb=.006, fase=.005, tief=.01); blech(N, B, B.stirn(rund(-w + .1, w - .1, .715, .795, .02), False), DUNKEL, PLASTIK, heb=.003, fase=0, tief=0)
        for q in hr:
            blech(N, B, q, '#c81e22', BREMSE, heb=.002, fase=.012 if S == 0 else 0, tief=.02, kante=1.3)
            if S < 2: _, u0, _, u1 = q.bounds; m = q.intersection(box(-9, u0 + (u1 - u0) * .36, 9, u0 + (u1 - u0) * .64)) if klappe else q.intersection(B.stirn(box(-.66, .67, .66, .735), False)); blech(N, B, m, '#f3e4c8', SCHILD, heb=.008, fase=.004, tief=.01)
    else: blech(N, B, box(-th, .0, th, 2), farbe, **G)
    # decks: bonnet, boot, cowl
    D = Decke(H, ul=[xr, *np.linspace(xr + .1, xf, 12 if S == 0 else 7 if S == 1 else 3)], vl=[-.62, -.44, -.34, -.24, 0, .24, .34, .44, .62] if S == 0 else [-.45, 0, .45] if S == 1 else [0]); R = Polygon(B.rand(0, 10)).buffer(0); KG = Polygon([(p[0], p[2]) for p in K.P(np.linspace(0, 10, 61 if S == 0 else 21)[:-1], np.zeros(60 if S == 0 else 20))]).buffer(0)
    KG2 = KG.buffer(-.03); haube = R.buffer(-.045).intersection(box(kx1 - kbf + .02, -2, 9, 2)).difference(KG.buffer(.035)); haube = max(polys(haube), key=lambda q: q.area); off = lambda poly: (lambda u, v: poly.exterior.distance(Point(u, v)) > .002)
    felder = [haube]
    if not klappe: q = R.buffer(-.045).intersection(box(-9, -2, kx0 + kbr - .02, 2)).difference(KG.buffer(.035)); felder.append(max(polys(q), key=lambda q: q.area))
    if S < 2:
        ka = unary_union(felder); lu = unary_union([box(tuer[j] - .004, -2, tuer[j + 1] + .004, 0 if wrack else 2) for j in auf]) if auf else Polygon(); blech(N, D, R.difference(KG2).difference(ka).difference(lu), farbe, spalt=.012, fase=.009, tief=.03, offen=lambda u, v: ka.boundary.distance(Point(u, v)) > .004)
        for q in felder[1 if wrack else 0:]: blech(N, D, q, farbe, spalt=.012, fase=.009, tief=.03)
    else: blech(N, D, R.difference(KG2), farbe)
    # glasshouse
    kt = lambda x, y=None: K.zu([x], [y or dach - .3])[0][0]; tb = kt(tuer[1]); tl, tr, hd, hw0, hw1 = 1.62 if heck == 'stufe' else 1.7, 3.44, .985, .13, .9
    eck = lambda q, d=.04: Polygon(q).buffer(-d).buffer(d, quad_segs=2 if S == 0 else 1); seg = [(tl, tb), (tb, tr)] if seg is None else [(q if isinstance(q, tuple) else (q,)) for q in seg]
    if fen is None: fen = [eck([(tl + .2, hw0), (tb - .05, hw0), (tb - .05, hw1), (tl + .38, hw1)]), eck([(tb + .05, hw0), (tr - .06, hw0), (tr - .2, hw1), (tb + .05, hw1)])]
    else: seg = [(kt(a) if a > -90 else tl, kt(b) if b < 90 else tr) for a, b in seg]; fen = [None if q is None else eck([(kt(q[0]), q[4]), (kt(q[1]) if q[1] < 90 else tr - .06, q[4]), (kt(q[3]) if q[3] < 90 else tr - .2, q[5]), (kt(q[2]), q[5])]) for q in fen]
    ws = eck([(3.74, .1), (6.26, .1), (6.2, .93), (3.8, .93)], .05); hz = 1.3
    hsch = [eck([(-hz, .16), (hz, .16), (hz - .08, .88), (-hz + .08, .88)], .05)] if hsch0 is None else [eck([(a, c), (b, c), (b, d), (a, d)], .05) for a, b, c, d in hsch0]
    gk = dict(spalt=.006, fase=.007, tief=.035, innen='#8d8172', offen=lambda u, v: v > 1.99 or v < .001)
    for s in (1, -1):
        for i, ((a, b), l) in enumerate(zip(seg, fen)):
            if offen_(i, s): tuerblatt(NT, B, K, (T1, T2)[i].difference(bog), box(a, .015, b, hd), l, tuer[i + 1], w, s, auf[i], tuerf, G, gk, glas, chrom); continue
            blech(N, K, box(a, .015, b, hd).difference(l) if l else box(a, .015, b, hd), tuerf if len(seg) == 2 else farbe, sgn=s, **gk)
    vorn = unary_union([box(tl, hd, 10 - tl, 2), box(tr, 0, 10 - tr, 2)]).difference(ws); blech(N, K, vorn, dachfarbe, **gk); rh = box(-tl, 0, tl, 2)
    if heck == 'tuer': [blech(N, K, q.difference(unary_union(hsch)), dachfarbe, **gk) for q in (box(-1.02, .0, 0, .95), box(0, .0, 1.02, .95))]; rh = rh.difference(box(-1.02, -1, 1.02, .95))
    blech(N, K, rh.difference(unary_union(hsch)) if hsch else rh, dachfarbe, **gk)
    for s in (1, -1):
        for q in (q for j, q in enumerate(fen) if q and not offen_(j, s)):
            blech(N, K, puff(q, .02) if S < 2 else q, glas, GLAS, heb=-.018, fase=0, tief=0, sgn=s)
            if S == 0: blech(N, K, puff(q, .012).difference(puff(q, -.028)), DUNKEL, GUMMI, heb=-.006, fase=0, tief=0, sgn=s)
    for q in (ws, *hsch):
        blech(N, K, puff(q, .02) if S < 2 else q, glas, GLAS, heb=-.016, fase=0, tief=0)
        if S == 0: blech(N, K, puff(q, .01).difference(puff(q, -.035)), DUNKEL, GUMMI, heb=.004, fase=0, tief=.01)
    DD = Decke(Hd, ul=np.linspace(dx0, dx1, 6 if S == 0 else 4 if S == 1 else 2), vl=[-.45, -.2, 0, .2, .45] if S == 0 else [0]); dp = Polygon(K.rand(0, 10)).buffer(0); blech(N, DD, dp, dachfarbe, fase=0, tief=0, innen='#a89a84')
    # what lies inside and underneath
    boden = Polygon([(p[0], p[2]) for p in B.P(np.linspace(0, 10, 41)[:-1], np.full(40, .02))]).buffer(0); rk = unary_union([box(x - ra, -2, x + ra, -w + rb + .11).union(box(x - ra, w - rb - .11, x + ra, 2)) for x in xw])
    blech(N, Decke(lambda x, z: np.full(np.shape(x), y0 + .012), vz=-1), boden.difference(rk), '#211f2a', MATT, fase=0, tief=0)
    for x in xw: radkasten(N, x, yr + .02, ra - .002, w - rb - .13, w - .02)
    if S < 2 and innen:
        blech(N, B, box(-5, .02, 5, 1.9).difference(unary_union([*((q for j in auf for s in aufs for q in ((T1, T2)[j] if s > 0 else aff.scale((T1, T2)[j], -1, 1, origin=(0, 0)),)) if auf else ()), bog, *[aff.scale(q, -1, 1, origin=(0, 0)) for q in polys(bog)]])), '#15131c', MATT, heb=-.034, fase=0, tief=0, innen='#6a5648', grob=2)
        blech(N, Decke(lambda x, z: np.full(np.shape(x), y0 + .06)), KG, '#4a3d38', STOFF, fase=0, tief=0)
        xl = kx1 - kbf - .02; yd = top(kx1) - .05; kasten(N, xl - .3, xl + .15, yd - .3, yd, -kw + .06, kw - .06, '#3a3038', PLASTIK, .05); kasten(N, xl - .24, xl - .1, yd - .03, yd + .055, -.56, -.2, '#2b2530', PLASTIK, .03)
        ys0 = y0 + .11; xs = xl - .98
        for z in (-.38, .38): sitz(NS, xs, z, .5, sitzf, y=ys0, h=min(.62, dach - ys0 - .42))
        if innen == 'pkw' or innen is True: sitz(NS, xs - .95, 0, 1.2, sitzf, y=ys0, bank=True); kasten(N, xs - 1.42, xs - 1.16, y0 + .05, .9, -kw + .08, kw - .08, '#3a3038', STOFF, .04) if heck == 'stufe' else None
        elif heck != 'wand': kasten(N, xs - .5, xs - .46, y0 + .07, dach - .1, -kw + .06, kw - .06, '#6d6660', STOFF, 0)
    if S == 0:
        lenkrad(N, xl - .42, yd, -.38); rohr(N, [(dx1 - .06, dach - .13, 0), (dx1 + .02, dach - .2, 0)], .012, DUNKEL, PLASTIK, 4); kasten(N, dx1 - .02, dx1 + .02, dach - .27, dach - .19, -.12, .12, DUNKEL, PLASTIK, .015)
        for z in (-.52, .02):   # wipers
            a, b = K.P(np.array([5 + z * 1.1, 5 + z * 1.1 - .55]), np.array([.06, .2])); rohr(N, [a + [.02, .012, 0], (a + b) / 2 + [.035, .025, 0], b + [.02, .015, 0]], .009, '#1b1924', PLASTIK, 4)
        if hinten: rohr(N, [(xr + .1, .27, .5), (xr - .1, .265, .5)], .032, '#6f6a72', METALL, 8, kappe=False); rohr(N, [(xr + .05, .27, .5), (xr - .098, .265, .5)][::-1], .026, '#0d0c12', MATT, 8)
    for s in ((-1,) if wrack else (1, -1)) if S < 2 else (): spiegel(NT if wrack else N, tuer[2] - .16, hoch, w - .05, farbe, s)
    if S < 2: kennzeichen(N, B.P(np.array([5.]), np.array([hy(sum(ys) / 2, 5)]))[0][0] + .125, sum(ys) / 2, 1, nr); kennzeichen(N, B.P(np.array([0.]), np.array([hy(yk, 0)]))[0][0], yk, -1, nr) if hinten else None
    if reling:
        for s in (-1, 1): rohr(N, [(dx0 + .18, dach - .05, s * (dw - .1)), (dx0 + .24, dach + .035, s * (dw - .1)), (dx1 - .3, dach + .05, s * (dw - .1)), (dx1 - .2, dach - .02, s * (dw - .1))], .02, '#2d2a35', PLASTIK, 6)
    return dict(B=B, K=K, H=H, Hd=Hd, tx=tx, hy=hy, t=(t0, t1, t2), boegen=bog, U=U, y0=y0, top=top, tl=tl, tr=tr, kt=kt, rad=[[x, yr, s * (w - rb / 2)] for x in xw for s in (1, -1)], r=yr, w=w, dach=dach)
