"""Chalk V3: gemalte Oberflächen. Farbe, Rauheit, Metall und feine Höhe je Bildpunkt aus Lage, Normale, Verdeckung und Kantenrundung.
Gemaltes Licht (LICHT_AN) und Raster (RASTER_AN) sind abschaltbar, weil der gemeinsame Heldenshader sie übernimmt."""
import numpy as np
from ori_malen import hexf, mische, weich, rausch, wolke, abstand, strichfeld

LICHT_AN, RASTER_AN = .55, 1.
VIO = hexf('382B58'); HAUT = hexf('B0744A'); TUERKIS = hexf('22BDB4'); MINT = hexf('65E4D2'); PINK = hexf('F34486'); GELB = hexf('FFC447'); CREME = hexf('F4E9D7')
SCHWARZ = hexf('17131F'); fall = lambda m, a=-.0008, b=.0006: weich(a, b, m)


def haut(P, N, ao, ge, mass, F=None):
    """ge: gehört zum Gesicht (sonst Hände, Knöchel). Gesicht in Koordinaten um die Augenmitte (x = seine linke Seite, z hoch, Meter)."""
    n = len(P); F = np.tile(HAUT, (n, 1)); R = np.full(n, .56); Q = (P - mass['o']) @ mass['R'] + mass['ko']; e = mass['auge']; x, y, z = Q[:, 0], Q[:, 1] - e[1], Q[:, 2] - e[2]; ex = abs(e[0]); ax = np.abs(x); U = np.stack([ax, z], 1); Us = np.stack([x, z], 1); vorn = weich(.055, .02, y) * ge; Uy = np.stack([y, z], 1)
    Nk = N @ mass['R']; g_ = lambda cx, cz, rx, rz, X=ax: np.exp(-(((X - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)); f2 = rausch(P * np.array([1, 1, .4]), 230, 51) - .5; pin = rausch(P * np.array([1, .8, .35]) @ np.array([[.9, 0, .4], [0, 1, 0], [-.4, 0, .9]]), 110, 52) * .6 + rausch(P, 60, 53) * .4 - .5; H = .10 * wolke(P, 700, 2, 3)
    F = F * (1 + .06 * f2 + .07 * pin)[:, None]
    # Farbzonen: Stirn goldbraun, Wangen und Nase rötlich, Augen violettbraun, Ohren warm
    F = mische(F, hexf('CB8A50'), .50 * vorn * weich(.022, .05, z)); F = mische(F, hexf('B95E40'), vorn * (.26 * g_(.044, -.032, .020, .016) + .38 * g_(0, -.032, .012, .010) ))
    F = mische(F, hexf('6E4145'), vorn * (.50 * g_(ex, .012, .020, .0060) + .30 * g_(ex - .019, .001, .006, .010))); ohr = ge * weich(mass['ohr'][0] - .014, mass['ohr'][0] - .003, ax) * (z > -.08) * (z < .05); F = mische(F, hexf('C0603E'), .45 * ohr); F = mische(F, hexf('8A4634'), .5 * ohr * weich(.75, .35, ao))
    # Kinnbart: eine gezeichnete, kantige Form; sonst kein Bart
    oben = -.0885 - .22 * ax + .0040 * weich(.006, .002, ax); kinn = np.minimum(np.minimum(oben - z, 0.0245 - ax - .25 * np.maximum(-.104 - z, 0)), z + .1235 - .10 * ax); kd = weich(-.0004, .0006, kinn + .0005 * pin) * weich(.034, .030, y + .5 * np.maximum(ax - .020, 0)) * ge; F = mische(F, hexf('2B2128'), .94 * kd); F = mische(F, hexf('4F3A36'), .55 * kd * weich(.05, .16, pin)); H += 1.2 * kd * pin
    # gemaltes Licht: warm von seiner linken Seite oben, Schatten indigo-braun mit Pinselkante
    L = np.array([-.50, -.62, .60]); L = L / np.linalg.norm(L); d = N @ L + .10 * pin * ge; s1 = weich(.42, .28, d); s2 = weich(.10, -.02, d); F = mische(F, F * hexf('CF9C98'), .75 * LICHT_AN * s1); F = mische(F, F * hexf('9A7AA0'), .62 * LICHT_AN * s2); F = mische(F, hexf('EBAE70'), .60 * LICHT_AN * weich(.74, .80, d) * (1 - kd)); F = mische(F, F * hexf('6E4C78'), .60 * weich(.62, .22, ao + .1 * pin))
    # Nase: Lichtkante, Schatten an den Flügeln, Nasenlöcher
    m, l = strichfeld(Us, [(-.0022, .010), (-.0024, -.012), (-.0020, -.032)], [.0010, .0018, .0030]); F = mische(F, hexf('E3AB74'), .45 * vorn * fall(m, -.0016, .0006)); m, l = strichfeld(Us, [(.0070, .012), (.0085, -.012), (.0125, -.026)], [.0010, .0018, .0010]); F = mische(F, F * hexf('B07880'), .60 * vorn * fall(m, -.0020, .0010))
    m, l = strichfeld(U, [(.0125, -.0255), (.0178, -.0290), (.0172, -.0365), (.0125, -.0385)], [.0004, .0009, .0009, .0004]); F = mische(F, F * hexf('A8686A'), .40 * vorn * fall(m)); F = mische(F, hexf('5A2C2C'), .55 * vorn * (Nk[:, 2] < -.2) * g_(.0085, -.0385, .0042, .0035))
    # Lider: dunkle Linie an der Wimpernkante, Lidfalte
    if 'lid' in mass: dl = abstand(P, [mass['lid'][[i, i]] for i in range(len(mass['lid']))], .012); F = mische(F, F * hexf('8E5C66'), .40 * ge * weich(.0070, .0030, dl) * (z > 0)); F = mische(F, SCHWARZ, .97 * ge * weich(.0026, .0016, dl) * np.where(z > -.003, 1, .22))
    # Brauen: zwei kantige, gezeichnete Formen; links hochgezogen und geknickt, rechts tief mit rasierter Lücke
    for s, dz, kipp in ((1, .0040, .0032), (-1, -.0042, .0002)):
        li = [(ex - .0255, .0125 + dz - .5 * kipp), (ex - .008, .0205 + dz + .3 * kipp), (ex + .0125, .0275 + dz + kipp), (ex + .0325, .0165 + dz + .5 * kipp)]; pu = np.array(li); xs = ax; mi = np.interp(xs, pu[:, 0], pu[:, 1]); br = np.interp(xs, pu[:, 0], [.0066, .0070, .0058, .0010]); rand = np.minimum(np.minimum(br - np.abs(z - mi), xs - pu[0, 0] - .22 * (z - mi)), pu[-1, 0] - xs)
        de = weich(-.0003, .0004, rand + .0003 * pin) * (x * s > 0) * (y < .035) * ge
        if s < 0: de = de * weich(.0008, .0013, np.abs((ax - ex - .0125) - .55 * (z - .024)))
        F = mische(F, hexf('17111C'), .97 * de); F = mische(F, hexf('3F2F3A'), .6 * de * weich(.0018, .0030, rand) * weich(.05, .12, pin)); H += 1.5 * de
    # Lippen
    if 'lippen' in mass: d_ = np.zeros(n); g = ge > .5; d_[g] = mass['lippen'](P[g]); F = mische(F, hexf('A2604A'), .55 * weich(.35, .65, d_)); F = mische(F, hexf('B06C50'), .30 * weich(.5, .9, d_) * weich(mass['mund'] - .002, mass['mund'] - .008, z - .18 * np.maximum(ax - .012, 0))); R -= .14 * weich(.4, .8, d_)
    # Fade: an den Seiten kurz geschoren, oben scharfe Haarlinie, nach unten weich auslaufend
    from chalk_kopf import haarlinie
    hl = haarlinie(Q, e); stirn = y - (.030 + .55 * np.maximum(.062 - z, 0) - .25 * np.maximum(.030 - z, 0)); seite = weich(.0, .0016, stirn + .0006 * f2); fa = seite * weich(-.092, -.012, hl) ** .85; fa = np.maximum(fa * (1 - ohr), weich(-.0010, .0012, hl)) * ge; kot = seite * (1 - ohr) * weich(-.022, -.004, z) * weich(.0, .0022, .0095 - np.abs(y - .052 + .15 * z)) * (z < .03) * ge * .8; fa = np.maximum(fa, kot); kr = rausch(P * np.array([1, 1, .5]), 420, 8); F = mische(F, mische(np.tile(hexf('2C2026'), (n, 1)), hexf('40302F'), .6 * weich(.60, .85, kr)), .97 * fa); H += 1.4 * fa * kr
    # ein breiter Wisch mit farbigem Finger auf seiner rechten Wange, ein pinker Akzent links
    def wisch(X, a, b, br, farbe, hell, saat, deck=.96):
        nonlocal F, H
        a, b = np.array(a), np.array(b); d = b - a; L = np.linalg.norm(d); d = d / L; u = (X - a) @ d; v = (X - a) @ np.array([-d[1], d[0]]); q = rausch(np.stack([v * 1000, u * 45, 0 * u + saat], 1), 1.0, 13); q2 = rausch(np.stack([v * 420, u * 20, 0 * u + saat], 1), 1.0, 14)
        m = np.minimum(br * (1 - .22 * u / L) + .0010 * (q2 - .5) - np.abs(v + .0010 * np.sin(u * 90)), np.minimum(u + .0045 * (q - .5), L + .013 * (q - .62) - u)); de = weich(-.0002, .0004, m) * (1 - .75 * weich(.62, .78, q) * weich(.45, 1.0, u / L)) * ge * (y < .07); F = mische(F, mische(np.tile(farbe, (n, 1)), hell, .8 * weich(.45, .75, q)), deck * de); H += 2.4 * de * (.6 + .8 * q); return de
    wisch(Us, (-.0740, -.0140), (-.0385, -.0270), .0086, TUERKIS, MINT, 3); wisch(Us, (.0480, -.0285), (.0600, -.0225), .0026, PINK, hexf('FF9CC0'), 7, .85)
    for cx, cz, r, fa_ in ((-.0360, -.0215, .0011, TUERKIS), (-.0375, -.0330, .0008, TUERKIS), (-.0520, -.0345, .0010, TUERKIS), (-.0330, -.0270, .0006, TUERKIS), (.0440, -.0230, .0009, PINK), (.0620, -.0290, .0007, PINK)): de = weich(.0004, -.0002, np.hypot(x - cx, z - cz) - r) * ge * (y < .06); F = mische(F, fa_, .95 * de)
    F = mische(F, hexf('B9553B'), .20 * (1 - ge) * weich(.45, .65, wolke(P, 60, 2, 8))); return F, R, H


def augen(P, mass):
    F = np.zeros((len(P), 3)); R = np.full(len(P), .10); o = np.array([0, 0, 1.])
    for s, (c, b, r) in mass['augen'].items():
        g = np.linalg.norm(P - c, axis=1) < r * 1.35; d = P[g] - c; d /= np.linalg.norm(d, axis=1)[:, None]; w = np.arccos(np.clip(d @ b, -1, 1)); hoch = mass['R'] @ o; u = np.cross(b, hoch); u /= np.linalg.norm(u); v = np.cross(u, b); X, Y = d @ u, d @ v; ph = np.arctan2(Y, X); ir = .57; t = w / ir; n = len(d)
        f = np.tile(hexf('E9DFD6'), (n, 1)); f = mische(f, hexf('B98F92'), .55 * weich(.6, 1.2, w)); f = mische(f, hexf('7A6480'), .70 * weich(.10, .34, Y)); fa = .5 + .5 * np.sin(ph * 30 + 3 * np.sin(ph * 7))
        i = mische(np.tile(hexf('4A281A'), (n, 1)), hexf('22100C'), weich(.45, 1., t)); i = mische(i, hexf('8E5226'), .60 * (.35 + .65 * fa) * weich(1., .6, t) * weich(.36, .52, t) * weich(.20, -.30, Y)); i = mische(i, hexf('180C0A'), .75 * weich(-.02, .30, Y)); i = mische(i, hexf('0E0708'), weich(.80, .96, t)); i = mische(i, hexf('050304'), weich(.48, .41, t))
        f = mische(f, i, weich(1.04, .97, t)); L = np.hypot(X + .19, Y - .20); f = mische(f, hexf('FFFFFF'), weich(.105, .085, L)); f = mische(f, hexf('E8C8A0'), .8 * weich(.050, .035, np.hypot(X - .19, Y + .20))); F[g] = f
    return F, R


def haar(P, N, ao, u, v, k, farbig, hat):
    """Haar: große matte Flächen. Tiefe #100E1B, Grund #211B2C, Licht #403243, dazu wenige gemalte Striche; farbig: Türkis, zur Spitze hin heller."""
    k = np.broadcast_to(np.asarray(k, float), u.shape); q = np.stack([v * 7 + k * 3.1, u * 1.3 + k * 1.7, k * .37], 1); zug = rausch(q, 3.0, 2) * .65 + rausch(P, 95, 4) * .35; L = np.array([-.52, -.42, .74]); L = L / np.linalg.norm(L); d = N @ L + .16 * (zug - .5)
    F = np.tile(hexf('211B2C'), (len(P), 1)); F = mische(F, hexf('151122'), weich(.30, .18, d)); F = mische(F, hexf('2F2638'), weich(.44, .52, d)); F = mische(F, hexf('403243'), weich(.72, .78, d)); F = mische(F, hexf('6B4B48'), .40 * LICHT_AN * weich(.90, .95, d)); F = mische(F, hexf('27243F'), .6 * weich(-.35, -.5, d))
    fs = weich(.26, .52, u + .30 * (zug - .5)) * farbig; T = np.tile(hexf('19B9AD'), (len(P), 1)); T = mische(T, hexf('117F86'), weich(.30, .16, d)); T = mische(T, hexf('0E5168'), .8 * weich(-.05, -.25, d)); T = mische(T, hexf('69E4CF'), weich(.60, .68, d)); T = mische(T, hexf('B4F6E4'), .7 * weich(.90, .95, d)); F = mische(F, T, fs)
    F = mische(F, mische(np.tile(hexf('100E1B'), (len(P), 1)), hexf('0C4A58'), .7 * fs), .92 * weich(.62, .22, ao)); return F, np.full(len(P), .92), 1.2 * zug * hat
