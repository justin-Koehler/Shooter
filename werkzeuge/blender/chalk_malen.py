"""Chalk V3: gemalte Oberflächen. Farbe, Rauheit, Metall und feine Höhe je Bildpunkt aus Lage, Normale, Verdeckung und Kantenrundung.
Gemaltes Licht (LICHT_AN) und Raster (RASTER_AN) sind abschaltbar, weil der gemeinsame Heldenshader sie übernimmt."""
import numpy as np
from ori_malen import hexf, mische, weich, rausch, wolke, abstand, strichfeld

LICHT_AN, RASTER_AN = .55, 1.
VIO = hexf('382B58'); HAUT = hexf('B0744A'); TUERKIS = hexf('22BDB4'); MINT = hexf('65E4D2'); PINK = hexf('F34486'); GELB = hexf('FFC447'); CREME = hexf('F4E9D7')
SCHWARZ = hexf('17131F'); fall = lambda m, a=-.0008, b=.0006: weich(a, b, m)


def haut(P, N, ao, ge, mass, F=None):
    """ge: gehört zum Gesicht (sonst Hände, Knöchel). Gesicht in Koordinaten um die Augenmitte (x = seine linke Seite, z hoch, Meter)."""
    n = len(P); F = np.tile(HAUT, (n, 1)); R = np.full(n, .56); Q = (P - mass['o']) @ mass['R'] + mass['ko']; e = mass['auge']; x, y, z = Q[:, 0], Q[:, 1] - e[1], Q[:, 2] - e[2]; z = z + .0080 * weich(-.040, -.115, z); ex = e[0]; ax = np.abs(x); U = np.stack([ax, z], 1); Us = np.stack([x, z], 1); vorn = weich(.055, .02, y) * ge; Uy = np.stack([y, z], 1)
    Nk = N @ mass['R']; g_ = lambda cx, cz, rx, rz, X=ax: np.exp(-(((X - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)); f2 = rausch(P * np.array([1, 1, .4]), 230, 51) - .5; pin = rausch(P * np.array([1, .8, .35]) @ np.array([[.9, 0, .4], [0, 1, 0], [-.4, 0, .9]]), 110, 52) * .6 + rausch(P, 60, 53) * .4 - .5; H = .10 * wolke(P, 700, 2, 3)
    F = F * (1 + .06 * f2 + .07 * pin)[:, None]
    # Farbzonen: Stirn goldbraun, Wangen und Nase rötlich, Augen violettbraun, Ohren warm
    F = mische(F, hexf('CB8A50'), .50 * vorn * weich(.022, .05, z)); F = mische(F, hexf('B95E40'), vorn * (.26 * g_(.044, -.032, .020, .016) + .38 * g_(0, -.032, .012, .010) + .16 * g_(0, -.098, .016, .010)))
    F = mische(F, hexf('6E4145'), vorn * (.55 * g_(ex, .013, .020, .0070) + .45 * g_(ex, -.014, .018, .0060) + .40 * g_(ex - .019, .001, .006, .010))); ohr = ge * weich(mass['ohr'][0] - .014, mass['ohr'][0] - .003, ax) * (z > -.08) * (z < .05); F = mische(F, hexf('C0603E'), .45 * ohr); F = mische(F, hexf('6B3530'), .6 * ohr * weich(.75, .35, ao))
    # Bart: kühler Schatten am Kiefer, dünner Schnurrbart, gezeichneter Kinnbart
    kante = ge * weich(-.050, -.075, z + .30 * np.clip(y, 0, .1) - .1 * np.clip(.03 - ax, 0, 1)) * weich(-.135, -.112, z) * weich(.085, .05, y); mund = weich(.0, .010, np.hypot(np.maximum(ax - .026, 0), (z - mass['mund'] - .18 * np.maximum(ax - .012, 0)) * 1.0) - .004); F = mische(F, hexf('5E4442'), .42 * kante * mund)
    haar_ = np.sin((x * 1.0 + .35 * np.sin(z * 90)) * 3100 + 6 * rausch(P, 260, 4)); hs = np.sin((ax * .8 - z * .5) * 3400 + 7 * rausch(P, 240, 6))
    kinn = np.minimum(z - (-.128), np.minimum(-.0855 - .30 * np.maximum(ax - .010, 0) - z, .0300 - ax - .30 * np.maximum(-.100 - z, 0))); kinn = np.maximum(kinn, np.minimum(.0035 - ax, np.minimum(-.0725 - z, z + .10))); kd = weich(-.0026, .0022, kinn + .0016 * haar_ + .0012 * pin) * vorn * (y < .02); F = mische(F, hexf('2A1D22'), .82 * kd * (.80 + .20 * (haar_ > -.1))); H += 2.0 * kd * (haar_ > 0)
    m, l = strichfeld(U, [(.030, -.108), (.044, -.094), (.058, -.074), (.068, -.052)], [.0042, .0030, .0024, .0008]); F = mische(F, hexf('3A282A'), .40 * ge * weich(.075, .045, y) * weich(-.5, .0, Nk[:, 2] + .3) * weich(-.0030, .0010, m + .0016 * hs))
    m, l = strichfeld(U, [(.0035, -.0480), (.014, -.0475), (.0255, -.0530), (.0305, -.0600)], [.0012, .0022, .0017, .0005]); F = mische(F, hexf('2C2026'), .62 * vorn * weich(-.0014, .0010, m + .0008 * hs))
    # gemaltes Licht: warm von seiner linken Seite oben, Schatten indigo-braun mit Pinselkante
    L = np.array([.46, -.66, .56]); L = L / np.linalg.norm(L); d = N @ L + .10 * pin * ge; s1 = weich(.42, .28, d); s2 = weich(.10, -.02, d); F = mische(F, F * hexf('CFA494'), .50 * LICHT_AN * s1); F = mische(F, F * hexf('8C7A9C'), .55 * LICHT_AN * s2); F = mische(F, hexf('E9AE72'), .50 * LICHT_AN * weich(.80, .90, d) * (1 - kd)); F = mische(F, F * hexf('6E4C78'), .60 * weich(.62, .22, ao + .1 * pin))
    # Nase: Lichtkante, Schatten an den Flügeln, Nasenlöcher
    m, l = strichfeld(Us, [(.0022, .010), (.0030, -.012), (.0030, -.028)], [.0009, .0016, .0024]); F = mische(F, hexf('E3AB74'), .45 * vorn * fall(m, -.0016, .0006)); m, l = strichfeld(Us, [(-.0065, .012), (-.0080, -.012), (-.0125, -.026)], [.0010, .0018, .0010]); F = mische(F, F * hexf('A66A78'), .65 * vorn * fall(m, -.0020, .0010))
    m, l = strichfeld(U, [(.0125, -.0255), (.0178, -.0290), (.0172, -.0365), (.0125, -.0385)], [.0004, .0009, .0009, .0004]); F = mische(F, hexf('5A2E30'), .60 * vorn * fall(m)); F = mische(F, hexf('3A1C22'), .85 * vorn * (Nk[:, 2] < -.2) * g_(.0085, -.0385, .0042, .0035))
    # Lachfalte links, Grübchen
    m, l = strichfeld(Us, [(.0190, -.0330), (.0290, -.0430), (.0375, -.0560), (.0385, -.0660)], [.0004, .0011, .0011, .0003]); F = mische(F, F * hexf('8E5A62'), .60 * vorn * fall(m, -.0024, .0006)); m, l = strichfeld(Us, [(-.0190, -.0335), (-.0280, -.0440), (-.0330, -.0540)], [.0003, .0008, .0003]); F = mische(F, F * hexf('8E5A62'), .40 * vorn * fall(m, -.0022, .0006))
    # Lider: dunkle Linie an der Wimpernkante, Lidfalte
    if 'lid' in mass: dl = abstand(P, [mass['lid'][[i, i]] for i in range(len(mass['lid']))], .012); F = mische(F, F * hexf('8E5C66'), .60 * ge * weich(.0085, .0030, dl)); F = mische(F, SCHWARZ, .97 * ge * weich(.0026, .0014, dl) * np.where(z > -.004, 1, .35))
    # Brauen: kräftig, außen spitz; links hochgezogen, rechts tief mit rasierter Lücke
    for s, dz, kipp in ((1, .0055, .05), (-1, -.0005, -.10)):
        li = [(ex - .0235, .0125 + dz - kipp * .02), (ex - .010, .0180 + dz), (ex + .012, .0240 + dz + kipp * .02), (ex + .0290, .0165 + dz + kipp * .06)]; m, l = strichfeld(Us * np.array([s, 1]), li, [.0050, .0062, .0052, .0005]); st = np.sin((ax * (.9 + 1.7 * l) - z * (1.5 - 1.2 * l)) * 2300 + 6 * rausch(P, 300, 4)); de = weich(-.0014, .0008, m + .0004 * st) * (.95 + .05 * (st > -.2))
        if s < 0: de = de * weich(.0004, .0012, np.abs((ax - ex - .0115) - .45 * (z - .024)) - .0008)
        F = mische(F, hexf('19131E'), de * ge * (y < .035) * (x * s > 0)); F = mische(F, hexf('3E3040'), .55 * de * ge * (st > .75) * (x * s > 0)); H += 3.5 * de * ge * (st > 0) * (x * s > 0)
    # Lippen
    if 'lippen' in mass: d_ = np.zeros(n); g = ge > .5; d_[g] = mass['lippen'](P[g]); F = mische(F, hexf('8F5442'), .50 * weich(.30, .70, d_)); F = mische(F, hexf('B06C50'), .30 * weich(.5, .9, d_) * weich(mass['mund'] - .002, mass['mund'] - .008, z - .18 * np.maximum(ax - .012, 0))); R -= .14 * weich(.4, .8, d_)
    # Fade: an den Seiten kurz geschoren, oben scharfe Haarlinie, nach unten weich auslaufend
    from chalk_kopf import haarlinie
    hl = haarlinie(Q, e); stirn = y - (.030 + .55 * np.maximum(.062 - z, 0) - .25 * np.maximum(.030 - z, 0)); seite = weich(.0, .0016, stirn + .0006 * f2); fa = seite * weich(-.100, -.022, hl) ** 1.1; fa = np.maximum(fa * (1 - ohr), weich(-.0010, .0012, hl)) * ge; kot = seite * (1 - ohr) * weich(-.022, -.004, z) * weich(.0, .0022, .0095 - np.abs(y - .052 + .15 * z)) * (z < .03) * ge * .8; fa = np.maximum(fa, kot); kr = rausch(P * np.array([1, 1, .5]), 900, 8); F = mische(F, mische(np.tile(hexf('2C2026'), (n, 1)), hexf('4A3638'), .8 * weich(.55, .8, kr)), .97 * fa); H += 1.4 * fa * kr
    # zwei türkise Pinselstreifen auf der einen, pinker Spritzer auf der anderen Wange
    for li, b in (([(-.066, -.0125), (-.056, -.0165), (-.043, -.0195)], [.0044, .0052, .0036]), ([(-.063, -.0245), (-.054, -.0285), (-.047, -.0300)], [.0022, .0028, .0016])):
        m, l = strichfeld(Us, li, b); bo = np.sin(z * 5200 + 4 * rausch(P, 120, 9) + x * 1600); rand = (np.abs(l - .5) > .42) * .0012 * bo + .0007 * (rausch(P, 420, 10) - .5) * 2; de = weich(-.0004, .0005, m + rand) * weich(-.9, -.3, bo + 2.4 - 1.6 * weich(.6, 1., l)) * ge * (y < .06); F = mische(F, mische(np.tile(TUERKIS, (n, 1)), MINT, .7 * weich(.2, .9, bo)), .95 * de); R -= .12 * de; H += 2.2 * de * (1 + .4 * bo)
    for cx, cz, r in ((.052, -.0215, .0026), (.0565, -.0185, .0012), (.0480, -.0262, .0010), (.0555, -.0262, .0016), (.0605, -.0235, .0008), (.0460, -.0190, .0007), (.0518, -.0300, .0006)): de = weich(.0004, -.0003, np.hypot(x - cx, z - cz) - r * (1 + .5 * (rausch(P, 500, 12) - .5))) * ge * (y < .06); F = mische(F, PINK, .95 * de); H += 2.5 * de
    F = mische(F, hexf('B9553B'), .20 * (1 - ge) * weich(.45, .65, wolke(P, 60, 2, 8))); return F, R, H


def augen(P, mass):
    F = np.zeros((len(P), 3)); R = np.full(len(P), .10); o = np.array([0, 0, 1.])
    for s, (c, b, r) in mass['augen'].items():
        g = np.linalg.norm(P - c, axis=1) < r * 1.35; d = P[g] - c; d /= np.linalg.norm(d, axis=1)[:, None]; w = np.arccos(np.clip(d @ b, -1, 1)); hoch = mass['R'] @ o; u = np.cross(b, hoch); u /= np.linalg.norm(u); v = np.cross(u, b); X, Y = d @ u, d @ v; ph = np.arctan2(Y, X); ir = .50; t = w / ir; n = len(d)
        f = np.tile(hexf('E9DFD6'), (n, 1)); f = mische(f, hexf('B98F92'), .55 * weich(.6, 1.2, w)); f = mische(f, hexf('6F5A78'), .75 * weich(.04, .40, Y)); fa = .5 + .5 * np.sin(ph * 30 + 3 * np.sin(ph * 7))
        i = mische(np.tile(hexf('5A3119'), (n, 1)), hexf('2B150E'), weich(.45, 1., t)); i = mische(i, hexf('D98F35'), .75 * (.35 + .65 * fa) * weich(1., .6, t) * weich(.36, .52, t) * weich(.20, -.30, Y)); i = mische(i, hexf('180C0A'), .75 * weich(-.02, .30, Y)); i = mische(i, hexf('0E0708'), weich(.80, .96, t)); i = mische(i, hexf('050304'), weich(.48, .41, t))
        f = mische(f, i, weich(1.04, .97, t)); L = np.hypot(X - .17, Y - .20); f = mische(f, hexf('FFFFFF'), weich(.085, .065, L)); f = mische(f, hexf('E8C8A0'), .8 * weich(.050, .035, np.hypot(X + .17, Y + .19))); F[g] = f
    return F, R


def haar(P, N, ao, u, v, k, farbig, hat):
    """Haar: fast schwarz mit violettem Unterton, blauer Widerschein im Schatten, gemalte Lichtbänder; farbig: gefärbte Spitzen."""
    q = np.stack([v * 9 + k * 3.1, u * 1.6 + k * 1.7, np.broadcast_to(np.asarray(k) * .37, u.shape)], 1); zug = rausch(q, 3.2, 2) * .6 + rausch(q * np.array([2.7, 1, 1]), 3.2, 4) * .4; F = np.tile(hexf('1C1722'), (len(P), 1)) * (.80 + .45 * weich(.35, .65, zug))[:, None]
    L = np.array([.40, -.45, .80]); L = L / np.linalg.norm(L); d = N @ L + .22 * (zug - .5); F = mische(F, hexf('5E4A60'), .85 * LICHT_AN * weich(.52, .70, d) * weich(.42, .58, zug)); F = mische(F, hexf('0E0B14'), .7 * weich(.42, .30, zug)); F = mische(F, hexf('8B6A62'), .45 * LICHT_AN * weich(.86, .95, d) * weich(.5, .7, zug)); F = mische(F, hexf('232B45'), .45 * LICHT_AN * weich(.10, -.25, d))
    fs = weich(.30, .52, u + .25 * (zug - .5)) * farbig; T = mische(np.tile(hexf('14908F'), (len(P), 1)), hexf('0B4A58'), weich(.55, .30, zug)); T = mische(T, MINT, .70 * weich(.55, .72, d) * weich(.4, .65, zug)); T = mische(T, hexf('13455F'), .6 * weich(.15, -.2, d)); F = mische(F, T, fs)
    F = mische(F, hexf('0B0912'), .80 * weich(.60, .15, ao)); return F, np.full(len(P), .78) - .08 * weich(.6, .8, zug) + .1 * fs, 2.6 * zug * hat
