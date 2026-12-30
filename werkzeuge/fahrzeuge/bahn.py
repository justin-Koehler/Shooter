# Line A of the elevated railway: end car, middle car, door leaves, wheelset. Rail top y = 0, front +x; the platform is level with the rails.
#   python3 werkzeuge/fahrzeuge/bahn.py [--test]  → bemalt/bahn_neu.glb and quelle/bahnplan.js
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import form as f, pkw as P
from form import *
from arten import seitentext
from gross import huelle, tafel, stirn, fenster, rahmen, lampe
TEAL, DTEAL, CREME, ROT, GOLD, STAHL, DUNKEL, INNEN, BODEN = '#1b8390', '#155d69', '#d8c8a8', '#a5402f', '#d9a441', '#8d929c', '#23212e', '#d8c8a6', '#7a5f58'
L, W, HD, FB, TX, TB, TH = 7.4, 1.4, 3.3, .45, (-5.2, 0., 5.2), .66, 2.42   # half length, half width, height, floor, doors: middles, half width, top
ACHSEN = [-3.45, -1.75, 1.75, 3.45]; WR = .3
KOLL = {'kopf': [], 'mitte': []}

def wellen(N, x0, x1, y0, y1, s, farbe):   # corrugated steel: long ribs along the car
    n = max(1, round((y1 - y0) / .085)) if f.STUFE < 2 else 0; d = (y1 - y0) / max(n, 1); p = [(y0, 0)]
    for k in range(n): a = y0 + k * d; p += [(a + d * .22, .004), (a + d * .36, .03), (a + d * .78, .03), (a + d * .92, .004)] if f.STUFE == 0 else [(a + d * .3, .004), (a + d * .6, .03)]
    p.append((y1, 0)); p = np.array(p)
    for (a, h), (b, g) in zip(p[:-1], p[1:]):
        nn = np.array([0, -(g - h), b - a]); nn = nn / np.linalg.norm(nn); hell = 1.28 if nn[1] > .2 else .62 if nn[1] < -.2 else 1.06 if h > .02 else .86; X = [(x0, a, s * (W + h)), (x1, a, s * (W + h)), (x1, b, s * (W + g)), (x0, b, s * (W + g))]; N.dazu(X, [[0, nn[1], s * nn[2]]] * 4, [(0, 1, 2), (0, 2, 3)], farbe, LACK, hell, .3)

def wagen(N, kopf):
    S = f.STUFE; K = KOLL['kopf' if kopf else 'mitte']; K.clear(); koll = lambda x0, x1, y0, y1, z0, z1, art: K.append([round(float(q), 3) for q in (x0, x1, y0, y1, z0, z1)] + [art])
    B = huelle(-L, L + (.12 if kopf else 0), W, .3, HD, rf=.34 if kopf else .1, rr=.1, neig=.14 if kopf else 0, bf=.16 if kopf else .015, br=.015, R=.42, n=4, h=((0, .45, 1, 1.25, 1.5, 1.75, 2), (0, 1, 1.5, 2), (0, 1, 2))); offen = lambda u, v: v > 1.99; F = dict(spalt=.01, fase=.009, tief=.09)
    tor = unary_union([box(x - TB, 0, x + TB, TH) for x in TX]); xv = 6.72 if kopf else 7.22; felder = [(-7.22, TX[0] - TB), (TX[0] + TB, TX[1] - TB), (TX[1] + TB, TX[2] - TB), (TX[2] + TB, xv)]; yf = (1.3, 2.14)
    fen = [rund(a, b, *yf, .1, 3) for a, b in ((-7.0, -6.04), (-4.32, -3.24), (-3.06, -2.14), (-1.96, -.86), (.86, 1.96), (2.14, 3.06), (3.24, 4.32))] + ([rund(6.04, 6.62, *yf, .1, 3)] if kopf else [rund(6.04, 7.0, *yf, .1, 3)])
    for s in (1, -1):
        for a, b in felder:
            if S < 2: wellen(N, a, b, .34, 1.02, s, TEAL)
            else: tafel(N, B, a, b, .34, 1.02, TEAL, sgn=(s,), fase=0, tief=0)
            tafel(N, B, a, b, 1.02, 1.17, ROT, sgn=(s,), heb=.006, dicht=9, **F) if S < 2 else tafel(N, B, a, b, 1.02, 1.17, ROT, sgn=(s,), fase=0, tief=0)
            w = [q for q in fen if a < q.bounds[0] < b]; tafel(N, B, a, b, 1.17, TH, CREME, sgn=(s,), weg=unary_union(w), innen=INNEN, dicht=9, **F)
            for q in w: fenster(N, B, B.seite(q), s, heb=-.045); (rahmen(N, B, puff(q, .02), .05, STAHL, METALL, s, .008), blech(N, B, B.seite(box(q.bounds[0], 1.86, q.bounds[2], 1.885)), STAHL, METALL, heb=-.03, fase=0, tief=0, sgn=s)) if S == 0 else 0
        t0, t1 = B.zu([-7.22, xv], [2.7, 2.7])[0]; h0 = B.zu([0], [TH])[1][0]; blech(N, B, box(t0, h0, t1, 1.12), DTEAL, sgn=s, tief=.03, fase=.009 if S == 0 else 0, spalt=.0); blech(N, B, box(t0, 1.12, t1, 2), '#77716f', LACK, sgn=s, offen=offen, tief=.02)
        if S < 2:
            for x, t in ((-2.6, 'BROOKLYN TRANSIT'), (2.6, 'LINE A')): seitentext(N, dict(Q=B), t, x, 2.6, .16, '#f0dfb8', 'Q', .012, sgn=(s,))
            q = kreis(1.72 if s > 0 else 3.5, 2.6, .1, 16); blech(N, B, B.seite(q), GOLD, MATT, heb=.012, fase=0, tief=0, sgn=s)
            for x in TX:   # frame and slide rail of the doors, step edge
                for a, b, c, d in ((x - TB - .05, x - TB, .3, TH + .05), (x + TB, x + TB + .05, .3, TH + .05), (x - TB - .05, x + TB + .05, TH, TH + .05)): kasten(N, a, b, c, d, min(s * 1.26, s * 1.425), max(s * 1.26, s * 1.425), STAHL, METALL, .008)
                kasten(N, x - 1.36, x + 1.36, TH + .06, TH + .13, min(s * 1.4, s * 1.5), max(s * 1.4, s * 1.5), DUNKEL, METALL, .015) if x != TX[2] or not kopf else kasten(N, x - 1.36, x + 1.3, TH + .06, TH + .13, min(s * 1.4, s * 1.5), max(s * 1.4, s * 1.5), DUNKEL, METALL, .015)
    nr = 'A-1903' if kopf else 'A-2417'
    if S < 2: seitentext(N, dict(Q=B), nr, -6.55, 1.23, .075, DUNKEL, 'Q', .012); seitentext(N, dict(Q=B), nr, 3.8, 1.23, .075, DUNKEL, 'Q', .012)
    dk = Polygon(B.rand(0, 10)).buffer(0); blech(N, B.dk, dk, '#77716f', LACK, fase=0, tief=0)
    # ends: passage with folding bellows, chains and lamps
    def ende(v):
        vz = 1 if v else -1; tor2 = box(-.42, 0, .42, 2.36); tt = B.zu([-7.22], [1.5])[0][0]; q = (box(5 - (tt), 0, 5 + tt, 2) if v else box(-tt, 0, tt, 2)); q = box(10 - tt - (10 - 2 * (5 - tt) - 0) * 0, 0, 0, 0) if 0 else q
        if v: a = B.zu([7.22], [1.5])[0][0]; q = box(a, 0, 10 - a, 2)
        ht = B.zu([0], [1.1], 'z', v)[1][0]; z = B.stirn(tor2, v); fz = [rund(a, b, 1.4, 2.1, .06, 2) for a, b in ((-1.12, -.62), (.62, 1.12))]; lo = unary_union([z] + [B.stirn(w, v) for w in fz])
        for y0, y1, c in ((0, ht, TEAL), (ht, 1.12, CREME), (1.12, 2, '#77716f')): blech(N, B, q.intersection(box(-9, y0, 19, y1)).difference(lo), c, offen=lambda u, w: w > 1.99, innen=INNEN if y1 < 1.5 else None, **F)
        for w in fz: fenster(N, B, B.stirn(w, v), heb=-.045)
        x = vz * L
        for k, d in enumerate((.02, .1, .18)) if S < 2 else (): g = .02 * (k % 2); [kasten(N, min(x + vz * d, x + vz * (d + .06)), max(x + vz * d, x + vz * (d + .06)), a, b, c, e, '#322d3a', GUMMI, .012) for a, b, c, e in ((.3, 2.5 - g, -.56 + g, -.42), (.3, 2.5 - g, .42, .56 - g), (2.36, 2.5 - g, -.42, .42))]
        kasten(N, min(x - vz * .16, x + vz * .26), max(x - vz * .16, x + vz * .26), FB - .05, FB, -.42, .42, STAHL, METALL, .008); [lampe(N, x + vz * .0, 2.28, z, vz, '#c81e22', BREMSE, .12, .12) for z in (-1.0, 1.0)]
        kupplung(vz, x); [koll(min(vz * 7.3, vz * L), max(vz * 7.3, vz * L), FB, 2.6, a, b, 'wand') for a, b in ((-1.4, -.42), (.42, 1.4))]; koll(min(x - vz * .16, x + vz * .26), max(x - vz * .16, x + vz * .26), .2, FB, -.42, .42, 'boden')
        if S < 2: N.an(lage(vz * 7.3, 0, 0), lambda: [kasten(N, -.01, .02, .5, 2.36, a, b, STAHL, METALL, 0) for a, b in ((-.46, -.42), (.42, .46))])
    def kupplung(vz, x):
        if S == 2: return
        rohr(N, [(x - vz * .2, .2, 0), (x + vz * .2, .2, 0)], .06, DUNKEL, METALL, 8); kasten(N, min(x + vz * .16, x + vz * .34), max(x + vz * .16, x + vz * .34), .1, .3, -.12, .12, '#4a4652', METALL, .03); rohr(N, [(x, .3, .3), (x + vz * .16, .1, .28), (x + vz * .28, .2, .16)], .025, '#1b1924', GUMMI, 6)
    ende(False)
    if kopf: _front(N, B, F, offen, kupplung, koll)
    else: ende(True)
    _dachteile(N, kopf); _unten(N); _innen(N, B, kopf, koll, fen)
    if S == 2:
        for x in TX:
            for s in (1, -1): tafel(N, B, x - TB, x + TB, .3, TH, ROT, sgn=(s,), fase=0, tief=0); tafel(N, B, x - .5, x + .5, 1.2, 2.2, '#25455a', GLAS, sgn=(s,), heb=.01, fase=0, tief=0)
        for x in ACHSEN: [drehkoerper(N, [(WR, -.06), (WR, .06), (.001, .06)], 18, '#3a3742', METALL, 'z', ort=(x, WR, z)) for z in (-.75, .75)]

def _front(N, B, F, offen, kupplung, koll):
    S = f.STUFE; ta = B.zu([6.72], [1.5])[0][0]; q = box(ta, 0, 10 - ta, 2); y = lambda v: B.zu([0], [v], 'z')[1][0]
    ws = [rund(-1.13, -.42, 1.36, 2.2, .09, 3), rund(.42, 1.13, 1.36, 2.2, .09, 3)]; tw = rund(-.24, .24, 1.42, 2.12, .08, 3); zi = rund(-.72, .72, 2.36, 2.68, .06, 3); lo = unary_union([B.stirn(w) for w in (*ws, tw, zi)]); tor = B.stirn(rund(-.36, .36, .42, 2.27, .05, 2))
    for y0, y1, c in ((0, y(1.06), TEAL), (y(1.06), y(1.2), ROT), (y(1.2), 1.12, CREME), (1.12, 2, '#77716f')): blech(N, B, q.intersection(box(0, y0, 10, y1)).difference(unary_union([lo, tor])), c, offen=lambda u, v: v > 1.99, innen=INNEN if y1 < 1.5 else None, **F)
    if S < 2:   # painted wings that sweep up from the corner
        blech(N, B, B.stirn(Polygon([(-1.4, 1.02), (0, .52), (1.4, 1.02), (1.4, .86), (0, .34), (-1.4, .86)]).intersection(box(-1.22, 0, 1.22, 2)).difference(box(-.38, 0, .38, 2))), GOLD, LACK, heb=.005, fase=0, tief=0)
    blech(N, B, tor.difference(B.stirn(tw)), CREME, heb=.012, **F)
    for w in (*ws, tw): fenster(N, B, B.stirn(w), heb=-.02); rahmen(N, B, puff(w, .02), .045, DUNKEL, wie='stirn', heb=.016 if w is tw else .004)
    blech(N, B, B.stirn(zi), '#14121c', MATT, heb=-.012, fase=0, tief=0); rahmen(N, B, puff(zi, .03), .035, STAHL, METALL, wie='stirn', heb=.014)
    if S < 2:
        h = y(2.52); aufschrift(N, B, schrift('DOWNTOWN', .17), 5 - .115, h, '#ffb13a', LEUCHT, heb=-.004) if 0 else [aufschrift(N, B, g, 5, h, c, k, heb=e) for g, c, k, e in ((aff.translate(kreis(0, 0, .115, 18), -.55, 0), ROT, LEUCHT, -.008), (aff.translate(schrift('A', .15), -.55, 0), '#fff0c8', LEUCHT, -.003), (aff.translate(schrift('DOWNTOWN', .17), .13, 0), '#ffb13a', LEUCHT, -.006))]
        aufschrift(N, B, schrift('1903', .11), 5, y(1.13), '#f0dfb8', MATT, heb=.02)
    for z in (-.86, .86):   # big lamps in chrome bowls, red ones beside them
        x = B.stirn(kreis(z, .82, .2, 20)); blech(N, B, x, STAHL, METALL, heb=.05, fase=.025, tief=.09, kante=1.4); blech(N, B, B.stirn(kreis(z, .82, .15, 18)), '#fff0c8', LAMPE, heb=.055, fase=.015 if S == 0 else 0, tief=0)
        a = 1.16 if z > 0 else -1.16; blech(N, B, B.stirn(kreis(a, .82, .075, 12)), '#c81e22', BREMSE, heb=.03, fase=.012, tief=.05)
    for k in range(3 if S < 2 else 1): blech(N, B, B.stirn(box(-1.32, .3 + k * .055, 1.32, .335 + k * .055)), '#4a4652', METALL, heb=.12 - k * .012, fase=.012, tief=.14)
    if S == 0:
        for z in (-.33, .33): rohr(N, [(7.62, .55, z), (7.66, .6, z), (7.6, 1.3, z), (7.55, 1.35, z)], .014, GOLD, LACK, 6)
        for s in (-1, 1): rohr(N, [(7.0, 1.0, s * 1.45), (7.0, 1.02, s * 1.5), (6.99, 1.9, s * 1.5), (6.99, 1.92, s * 1.45)], .014, GOLD, LACK, 6)
        for z in (-.8, .75): a, b = B.P(np.array([5 - z * .75, 5 - z * .75 - .22]), np.array([y(1.38), y(1.8)])); rohr(N, [a + [.035, 0, 0], b + [.025, 0, 0]], .01, '#1b1924', PLASTIK, 4)
        for z in (-.12, .1): drehkoerper(N, [(.02, 0), (.022, .16), (.05, .26), (.045, .26), (.001, .1)], 10, GOLD, METALL, 'x', ort=(6.95, 3.33, z + .5))
    kupplung(1, 7.5)
    if S < 2:   # cab: desk, seat, bulkhead with a door that stays shut
        kasten(N, 6.75, 7.3, FB, 1.28, -1.24, 1.24, '#3a3544', PLASTIK, .05); kasten(N, 6.7, 6.85, 1.2, 1.36, .3, 1.1, '#2b2733', PLASTIK, .03); P.sitz(N, 6.42, .68, .5, '#6a3f2c', y=.82, h=.6); kasten(N, 6.3, 6.5, FB, .82, .6, .76, DUNKEL, METALL, .02)
        [kasten(N, 6.69, 6.70, 1.24, 1.3, z, z + .07, c, k, 0) for z, c, k in ((.4, '#42dccb', LEUCHT), (.55, '#ffb13a', LEUCHT), (.9, '#f1434f', LEUCHT))]
        fl = Ebene((6.02, 0, 0), (0, 0, 1), (0, 1, 0)); fl.aussen = lambda P, u, v: np.broadcast_to([-1., 0, 0], P.shape); g = rund(-.2, .2, 1.45, 2.05, .05, 2); blech(N, fl, box(-1.3, FB, 1.3, 2.68).difference(g), INNEN, STOFF, fase=0, tief=.06, innen='#3a3544'); blech(N, fl, box(-.4, FB + .02, .4, 2.36).difference(g), TEAL, LACK, heb=.012, fase=.012, tief=.012); blech(N, fl, g, '#25455a', GLAS, heb=-.02, fase=0, tief=0); blech(N, fl, aff.scale(schrift('CREW ONLY', .06), -1, 1, origin=(0, 0)) if 0 else aff.translate(schrift('CREW ONLY', .06), 0, 1.3), CREME, MATT, heb=.016, fase=0, tief=0); kasten(N, 5.96, 6.0, 1.05, 1.1, .24, .34, STAHL, METALL, .01)
    koll(5.98, 7.6, FB, 2.7, -1.4, 1.4, 'wand')

def _dachteile(N, kopf):
    S = f.STUFE; ys = HD - .03
    for x in (-4.6, 0., 4.6):   # fans under slatted hoods
        kasten(N, x - .62, x + .62, ys - .03, ys + .13, -.55, .55, '#8a8480', LACK, .05, oben=(.92, .9))
        if S < 2:
            drehkoerper(N, [(.4, ys + .12), (.4, ys + .2), (.35, ys + .22), (.33, ys + .15), (.001, ys + .15)], 20, '#5f5a60', METALL, ort=(x, 0, 0))
            if S == 0: [N.an(lage(x, ys + .165, 0, ry=k * math.pi / 5 * 2), lambda: kasten(N, .05, .31, 0, .012, -.045, .045, STAHL, METALL, 0)) for k in range(5)]; [kasten(N, x - .33, x + .33, ys + .19, ys + .205, z - .012, z + .012, '#3a3742', METALL, 0) for z in (-.2, -.07, .07, .2)]
    for x in (-6.6, -2.4, 2.4) + (() if kopf else (6.6,)):
        for z in (-.62, .62) if S < 2 else (): N.an(lage(x, HD - .14, z, rx=.12 * (1 if z > 0 else -1)), lambda: [kasten(N, -.42, .42, -.02, .1, -.13, .13, '#6a6568', LACK, .02), *([kasten(N, -.38 + k * .11, -.31 + k * .11, .1, .115, -.1, .1, '#2b2833', MATT, 0) for k in range(7)] if S == 0 else [])])
    if S == 0: [rohr(N, [(-7.1, HD - .1, s * .92), (6.6, HD - .1, s * .92)], .018, '#5f5a60', METALL, 5) for s in (1, -1)]; [rohr(N, [(x, HD - .06, .3), (x, HD + .3, .3)], .012, DUNKEL, METALL, 4) for x in (-6.0,)]

def _unten(N):
    S = f.STUFE
    fl = Ebene((0, .30, 0), (1, 0, 0), (0, 0, 1)); blech(N, fl, box(-7.35, -1.36, 7.35, 1.36), '#1d1b24', MATT, fase=0, tief=0)
    for x in (-2.6, 2.6):   # bogies: side frames with coil springs, axle boxes
        for s in (1, -1):
            if S < 2: kasten(N, x - 1.18, x + 1.18, .2, .32, s * 1.02 - .06, s * 1.02 + .06, '#4a4652', METALL, .025); [kasten(N, x + d - .11, x + d + .11, .16, .4, s * 1.02 - .09, s * 1.02 + .09, '#5f5a60', METALL, .025) for d in (-.85, .85)]
            else: kasten(N, x - 1.18, x + 1.18, .16, .34, s * 1.02 - .06, s * 1.02 + .06, '#4a4652', METALL, 0)
            if S == 0: [drehkoerper(N, [(.05 + .014 * (j % 2), .1 + j * .032) for j in range(7)], 7, GOLD if 0 else '#a5402f', LACK, ort=(x + d, 0, s * 1.12), scharf=2) for d in (-.4, .4)]; kasten(N, x - .55, x + .55, .07, .11, s * 1.12 - .06, s * 1.12 + .06, '#4a4652', METALL, .01)
        if S < 2: kasten(N, x - .25, x + .25, .14, .3, -1.0, 1.0, '#3a3742', METALL, 0)
    if S < 2:
        for x0, x1, z, c in ((-.9, .3, 1.05, '#4a4652'), (.45, 1.1, 1.0, '#5f5a60'), (-1.1, 1.0, -1.05, '#4a4652'), (-6.4, -5.2, 1.0, '#5f5a60'), (5.3, 6.3, -1.0, '#5f5a60')): kasten(N, x0, x1, .06, .3, z - .22, z + .22, c, METALL, .03)

def _innen(N, B, kopf, koll, fen):
    S = f.STUFE; xe = 6.0 if kopf else 7.3; bod = Ebene((0, FB, 0), (1, 0, 0), (0, 0, -1), ul=np.arange(-7, 7.5, 1.0) if S == 0 else [])
    if S == 2: return
    nische = unary_union([box(x - TB, s * 1.1, x + TB, s * 1.5) if s > 0 else box(x - TB, -1.5, x + TB, -1.1) for x in TX for s in (1, -1)])
    blech(N, bod, box(-7.35, -1.32, xe, 1.32).difference(nische), BODEN, STOFF, fase=0, tief=.16 if S == 0 else .16); koll(-7.35, xe, .25, FB, -1.1, 1.1, 'boden')
    if S == 0: blech(N, bod, box(-7.2, -.02, xe - .1, .02), '#7a6058', STOFF, heb=.003, fase=0, tief=0) if 0 else [blech(N, bod, Polygon([(x + .5 * a, z + .0), (x + .25 * a, z + .11), (x, z), (x + .25 * a, z - .11)]), '#9a7f70', STOFF, heb=.003, fase=0, tief=0) for x in np.arange(-6.9, xe - .6, .75) for z in (-.24, .24) for a in (1,)]
    for a, b in ((-7.35, TX[0] - TB), (TX[0] + TB, TX[1] - TB), (TX[1] + TB, TX[2] - TB), (TX[2] + TB, xe)):
        for s in (1, -1): koll(a, b, .25, 2.6, *sorted((s * 1.3, s * 1.42)), 'wand'); koll(a, b, .25, FB, *sorted((s * 1.1, s * 1.32)), 'boden')
        for s in (1, -1):   # lower wall inside
            fl = Ebene((0, 0, s * 1.302), (1, 0, 0), (0, 1, 0)); fl.aussen = lambda P, u, v, s=s: np.broadcast_to([0, 0, -float(s)], P.shape); blech(N, fl, box(a, FB, b, 1.2), '#6f8f88', STOFF, fase=0, tief=0); blech(N, fl, box(a, 1.16, b, 1.22), STAHL, METALL, heb=.02, fase=.005, tief=.02) if S == 0 else 0
    for x in TX:
        for s in (1, -1):   # step in the doorway, yellow edges
            z0, z1 = sorted((s * 1.1, s * 1.44)); kasten(N, x - TB, x + TB, .1, .225, z0, z1, '#4a4652', METALL, 0); kasten(N, x - TB, x + TB, .225, .232, *sorted((s * 1.36, s * 1.44)), GOLD, MATT, 0); kasten(N, x - TB, x + TB, FB, FB + .007, *sorted((s * 1.03, s * 1.1)), GOLD, MATT, 0); koll(x - TB, x + TB, 0, .225, z0, z1, 'stufe')
            koll(x - TB, x + TB, .2, TH, *sorted((s * 1.38, s * 1.46)), 'tuer'); koll(x - TB, x + TB, TH, 2.8, *sorted((s * 1.2, s * 1.42)), 'wand')
            for d in (-TB - .04, TB): kasten(N, x + d, x + d + .04, FB, 2.36, *sorted((s * 1.12, s * 1.3)), STAHL, METALL, 0)
    # ceiling: slopes with adverts and the line map, light bands, handrails with straps
    dk = Ebene((0, 2.7, 0), (1, 0, 0), (0, 0, 1)); blech(N, dk, box(-7.35, -1.0, xe, 1.0), '#d8cbb0', STOFF, fase=0, tief=0); koll(-7.35, xe, 2.7, 3.3, -1.4, 1.4, 'dach'); r = random.Random(3)
    AD = [('FIZZY!', '#ff3d8f', '#fff36a'), ('PANEL COMICS', '#2b2350', '#ffd23a'), ('EL MARKET', '#1f4a45', '#ffd98a'), ('NIGHT OWL', '#33246a', '#f5e663'), ('TACOS', '#b5402a', '#ffe6a8'), ('BLUE NOTE', '#22314f', '#f2e2b8'), ('HELIOS', '#16295f', '#ffd86a'), ('WASH & FOLD', '#1f4a55', '#eaf4e8')]
    for s in (1, -1):
        n = np.array([-.32 * s, -.30 if 0 else 0]); fl = Ebene((0, 2.36, s * 1.3), (1, 0, 0), (0, .75, -s * .66)); fl.aussen = lambda P, u, v, s=s: np.broadcast_to([0, -.66, -s * .75], P.shape); blech(N, fl, box(-7.35, 0, xe, .455), '#c2b391', STOFF, fase=0, tief=0)
        x = -7.2; k = 0 if s > 0 else 3
        while x < xe - 1.0:
            nah = [q for q in TX if abs(x + .55 - q) < 1.05]
            if nah and x + .55 < nah[0] + .3:   # the map over every door
                x = nah[0] - .85; blech(N, fl, box(x, .06, x + 1.7, .40), '#efe6d2', MATT, heb=.008, fase=.006, tief=.008); m = lambda q: q
                if S == 0: blech(N, fl, box(x + .1, .2, x + 1.6, .225), TEAL, MATT, heb=.012, fase=0, tief=0); blech(N, fl, Polygon([(x + .5, .2), (x + .75, .31), (x + 1.3, .31), (x + 1.3, .33), (x + .74, .33), (x + .47, .22)]), ROT, MATT, heb=.0125, fase=0, tief=0); [blech(N, fl, kreis(x + .15 + j * .28, .2125, .026, 8), '#22202b', MATT, heb=.014, fase=0, tief=0) for j in range(6)]; blech(N, fl, aff.translate(aff.scale(schrift('LINE A', .06), -1 if s > 0 else 1, 1, origin=(0, 0)), x + (1.5 if s > 0 else .2), .34), '#22202b', MATT, heb=.012, fase=0, tief=0)
                x += 1.76; continue
            t, g, v = AD[k % len(AD)]; k += 1; b = .98; blech(N, fl, box(x, .05, x + b, .41), g, MATT, heb=.008, fase=.006, tief=.008); c = x + b / 2
            if S == 0: blech(N, fl, kreis(c + .3, .16, .13, 12).intersection(box(x, .06, x + b, .4)), v, MATT, heb=.011, fase=0, tief=0, ton=.75); q = schrift(t, .13); w = min(1, .84 / (q.bounds[2] - q.bounds[0])); blech(N, fl, aff.translate(aff.scale(q, (-1 if s > 0 else 1) * w, w, origin=(0, 0)), c, .24), v, MATT, heb=.014, fase=0, tief=0)
            x += b + .04
        kasten(N, -7.2, xe - .1, 2.655, 2.7, *sorted((s * .62, s * .8)), '#fff0d0', INNENLICHT, 0)
        rohr(N, [(-7.1, 2.32, s * .52), (xe - .15, 2.32, s * .52)], .017, STAHL, METALL, 6 if S == 0 else 4, kappe=False)
        if S == 0:
            for x in np.arange(-6.8, xe - .4, 1.7): rohr(N, [(x, 2.32, s * .52), (x, 2.7, s * .56)], .012, STAHL, METALL, 4, kappe=False)
            for x in np.arange(-6.9, xe - .4, .74):
                if min(abs(x - q) for q in TX) < .5: continue
                w = r.uniform(-.12, .12); N.an(lage(x, 2.32, s * .52, rx=w), lambda: (kasten(N, -.018, .018, -.17, .02, -.022, .022, '#6a3f2c', STOFF, 0), rohr(N, [(-.055, -.27, 0), (0, -.17, 0), (.055, -.27, 0)], .010, CREME, PLASTIK, 4, zu=True)))
    # seats: long benches over the bogies, pairs across, corner benches
    ORANGE, BLAU = '#c8622e', '#3a5f7a'
    def laengs(x0, x1, s, c, tiefe=.68):
        a, b = sorted((s * (1.3 - tiefe), s * 1.3)); kasten(N, x0, x1, FB, .82, a + (.05 if s < 0 else .0) * 0, b, '#6d6a72', METALL, 0, ohne='u'); kasten(N, x0 - .0, x1, .82, .92, a - (.03 if s > 0 else 0), b + (.03 if s < 0 else 0), c, PLASTIK, .03, ohne='u'); z = s * 1.27; N.an(lage(0, .92, s * 1.22, rx=.12 * s), lambda: kasten(N, x0, x1, 0, .38, *sorted((-.03, .04)), c, PLASTIK, .03, ohne='u')); koll(x0, x1, FB, .92, a, b, 'bank')
        if S == 0: n = round((x1 - x0) / .52); [kasten(N, x0 + (x1 - x0) * k / n - .008, x0 + (x1 - x0) * k / n + .008, .915, .925, a + .03, b - .1, '#5a2c1a' if c == ORANGE else '#22384a', PLASTIK, 0) for k in range(1, n)]
        for x in (x0, x1): N.an(lage(x, 0, 0), lambda: rohr(N, [(0, .92, s * .72), (0, 1.42, s * .72), (0, 1.5, s * .8), (0, 1.5, s * 1.28)], .016, STAHL, METALL, 6 if S == 0 else 4))
    def quer(x, vz, s, c):   # double seat across the car, looks along vz
        a, b = sorted((s * .5, s * 1.29)); kasten(N, x - .24, x + .24, FB, .82, a + (.12 if s > 0 else 0), b - (.12 if s < 0 else 0), '#6d6a72', METALL, 0, ohne='u'); kasten(N, x - .26, x + .26, .82, .91, a, b, c, PLASTIK, .03, ohne='u'); N.an(lage(x - vz * .22, .88, 0, rz=vz * .12), lambda: kasten(N, -.035, .035, 0, .62, a, b, c, PLASTIK, .03, ohne='u')); koll(x - .27, x + .27, FB, .92, a, b, 'bank'); (rohr(N, [(x - vz * .3, 1.46, s * .52), (x - vz * .36, 1.56, s * .52), (x - vz * .36, 1.56, s * .7)], .014, STAHL, METALL, 5) if S == 0 else 0)
    laengs(.9, 4.28, 1, ORANGE); laengs(-4.28, -.9, -1, ORANGE)
    for x, v in ((1.2, 1), (2.42, -1), (2.96, 1), (4.0, -1)): quer(x, v, -1, BLAU)
    for x, v in ((-4.0, 1), (-2.96, -1), (-2.42, 1), (-1.2, -1)): quer(x, v, 1, BLAU)
    for s in (1, -1): laengs(-7.26, -6.08, s, BLAU if s > 0 else ORANGE, .5); (laengs(6.08, 7.26, s, ORANGE if s > 0 else BLAU, .5) if not kopf else 0)
    for x in TX:
        for d, z in ((-.0, 0), ): rohr(N, [(x + d, FB, z), (x + d, 1.2, z), (x + d, 2.7, z)], .02, GOLD, METALL, 8 if S == 0 else 4, kappe=False); koll(x - .03, x + .03, FB, 2.7, -.03, .03, 'stange'); (drehkoerper(N, [(.05, FB), (.05, FB + .03), (.02, FB + .045)], 10, STAHL, METALL, ort=(x, 0, 0)) if S == 0 else 0)
    for x in (-2.7, 2.7): rohr(N, [(x, FB, .0), (x, 2.7, .0)], .018, STAHL, METALL, 7 if S == 0 else 4, kappe=False) if 0 else None
    if S == 0:   # someone was here: a paper on the bench, a coffee cup, an emergency brake
        N.an(lage(-3.1, .925, -1.0, ry=.4), lambda: kasten(N, -.16, .16, 0, .012, -.11, .11, '#d9d2c0', MATT, 0)); drehkoerper(N, [(.028, .92), (.036, 1.02), (.038, 1.025), (.001, 1.02)], 10, '#e9dfca', MATT, ort=(2.3, 0, .74)); [kasten(N, x, x + .08, 1.5, 1.66, *sorted((s * 1.27, s * 1.3)), '#c8322b', LACK, .01) for x, s in ((-.8, 1), (.72, -1))]

def tuer(N, seite):   # one leaf at the +z side; origin: middle of the doorway on the rail top
    S = f.STUFE; x0, x1 = (-TB - .02, -.004) if seite == 'a' else (.004, TB + .02); fl = Ebene((0, 0, 1.455), (1, 0, 0), (0, 1, 0)); g = rund(x0 + .14, x1 - .14, 1.24, 2.16, .09, 3)
    blech(N, fl, box(x0, .24, x1, TH + .02).difference(g), ROT, LACK, fase=.012, tief=.045, innen='#b9a886'); blech(N, fl, puff(g, .01), '#25455a', GLAS, heb=-.02, fase=0, tief=0); rahmen(N, dict and fl_seite(fl), puff(g, .03), .035, STAHL, METALL) if S < 2 else 0
    if S < 2: [blech(N, fl, rund(x0 + .09, x1 - .09, a, b, .04, 2), ROT, LACK, heb=.014, fase=.012, tief=.014) for a, b in ((.36, .72), (.8, 1.12))]; m = x1 if seite == 'a' else x0; kasten(N, m - .018, m + .018, .24, TH + .02, 1.41, 1.462, '#1b1924', GUMMI, 0)
def fl_seite(fl): fl.seite = lambda p, d=0: p; return fl
def radsatz(N):
    for z in (-.75, .75): s = 1 if z > 0 else -1; drehkoerper(N, [(.001, .055), (.07, .06), (.09, .03), (.2, .02), (.225, .05), (WR, .05), (WR, -.03), (WR + .03, -.04), (WR + .03, -.065), (.001, -.065)] if s > 0 else [(.001, -.055), (.07, -.06), (.09, -.03), (.2, -.02), (.225, -.05), (WR, -.05), (WR, .03), (WR + .03, .04), (WR + .03, .065), (.001, .065)], 26, '#6a6670', METALL, 'z', ort=(0, 0, z), ton=[1, 1, .7, .7, 1.2, 1.5, 1.5, .8, .7, .7])
    drehkoerper(N, [(.06, -.7), (.06, .7)], 10, '#4a4652', METALL, 'z')

def eins(auf):
    import ausgabe
    n, st = auf; f.STUFE = st; N = Netz(); {'bahn_kopf': lambda: wagen(N, True), 'bahn_mitte': lambda: wagen(N, False), 'bahn_tuer_a': lambda: tuer(N, 'a'), 'bahn_tuer_b': lambda: tuer(N, 'b'), 'bahn_rad': lambda: radsatz(N)}[n](); k = N.fertig()
    return f'{n}_{st}', ausgabe.verdeckung(k, [k], -.6 if 'kopf' in n or 'mitte' in n else -9), dict(KOLL)

if __name__ == '__main__':
    import ausgabe
    from concurrent.futures import ProcessPoolExecutor
    test = '--test' in sys.argv; netze = {}; koll = {}
    with ProcessPoolExecutor(4) as ex:
        for (n, q, k), (a, st) in zip(ex.map(eins, L_ := [(n, s) for n in ('bahn_kopf', 'bahn_mitte', 'bahn_tuer_a', 'bahn_tuer_b', 'bahn_rad') for s in ((0, 1, 2) if n in ('bahn_kopf', 'bahn_mitte') else (0, 1))]), L_):
            netze[n] = q; print(n, len(q[4]), [round(float(v), 2) for v in (*q[0].min(0), *q[0].max(0))])
            if st == 0 and a in ('bahn_kopf', 'bahn_mitte'): koll[a[5:]] = k[a[5:]]
    ziel = '/tmp/bahn_test.glb' if test else ausgabe.WURZEL + '/bemalt/bahn_neu.glb'; ausgabe.schreibe(netze, ziel); print(ziel, round(os.path.getsize(ziel) / 1e6, 2), 'MB')
    zeile = lambda k: '    ' + ',\n    '.join(json.dumps(q) for q in koll[k])
    if not test: open(ausgabe.WURZEL + '/quelle/bahnplan.js', 'w').write(f"""// Written by werkzeuge/fahrzeuge/bahn.py. Line A: car space, front +x, y = 0 is the top of the rails (level with the platform), metres.
export const BAHN = {{
  laenge: {2 * L + .2:.1f}, breite: {2 * W}, hoehe: {HD}, boden: {FB},   // laenge: pitch from car to car
  achsen: {json.dumps(ACHSEN)}, radR: {WR},                 // wheelsets bahn_rad_* at [x, radR, 0], turning round z
  // door leaves: mesh bahn_tuer_a_* / bahn_tuer_b_* at [x, 0, 0], turned by dreh round y; opening slides it by zu * weg along the car
  tueren: {json.dumps([dict(x=x, seite=s, netz=n, dreh=0 if s > 0 else 3.14159265, zu=(-1 if n == 'a' else 1) * s) for x in TX for s in (1, -1) for n in 'ab'])}, weg: {TB - .02:.2f},
}};
// [x0, x1, y0, y1, z0, z1, kind]: boden floor, wand wall, bank seat, stange pole, stufe step in the doorway, dach ceiling, tuer closed door (drop it while open)
export const BAHN_KOLLISION = {{
  kopf: [
{zeile('kopf')}
  ],
  mitte: [
{zeile('mitte')}
  ],
}};
""")
