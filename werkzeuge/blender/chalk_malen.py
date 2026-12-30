"""Chalk V3: gemalte Oberflächen. Farbe, Rauheit, Metall und feine Höhe je Bildpunkt aus Lage, Normale, Verdeckung und Kantenrundung.
Gemaltes Licht (LICHT_AN) und Raster (RASTER_AN) sind abschaltbar, weil der gemeinsame Heldenshader sie übernimmt."""
import numpy as np
from ori_malen import hexf, mische, weich, rausch, wolke, abstand, strichfeld

LICHT_AN, RASTER_AN = .55, 1.
VIO = hexf('382B58'); HAUT = hexf('C97A45'); TUERKIS = hexf('22BDB4'); MINT = hexf('65E4D2'); PINK = hexf('F34486'); GELB = hexf('FFC447'); CREME = hexf('F4E9D7')
SCHWARZ = hexf('17131F'); fall = lambda m, a=-.0008, b=.0006: weich(a, b, m)


def flaeche(X, punkte):
    """Abstand zum Rand eines Vielecks in der Ebene: positiv = innen (Meter)."""
    q = np.array(punkte, float); d = np.full(len(X), 9.); innen = np.zeros(len(X), bool)
    for a, b in zip(q, np.roll(q, -1, 0)):
        e = b - a; t = np.clip((X - a) @ e / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(X - a - t[:, None] * e, axis=1)); innen ^= ((a[1] > X[:, 1]) != (b[1] > X[:, 1])) & (X[:, 0] < e[0] * (X[:, 1] - a[1]) / (e[1] if abs(e[1]) > 1e-12 else 1e-12) + a[0])
    return np.where(innen, d, -d)


BRAUE_L = [(.0045, .0135), (.0030, .0290), (.0200, .0370), (.0400, .0445), (.0480, .0410), (.0610, .0190), (.0560, .0215), (.0420, .0290), (.0200, .0205)]      # seine linke, hochgezogen (x nach außen)
BRAUE_R = [(.0085, .0100), (.0080, .0250), (.0150, .0280), (.0350, .0330), (.0470, .0320), (.0660, .0110), (.0540, .0150), (.0400, .0180), (.0200, .0135)]


def haut(P, N, ao, ge, mass, F=None):
    """ge: gehört zum Gesicht (sonst Hände, Knöchel). Koordinaten um die Augenmitte (x = seine linke Seite, z hoch, Meter); alle Maße am Konzeptbild abgenommen.
    Wenige klare Töne mit Pinselkante statt weicher Verläufe."""
    n = len(P); R = np.full(n, .72); Q = (P - mass['o']) @ mass['R'] + mass['ko']; e = mass['auge']; x, y, z = Q[:, 0], Q[:, 1] - e[1], Q[:, 2] - e[2]; ex = abs(e[0]); ax = np.abs(x); U = np.stack([ax, z], 1); Us = np.stack([x, z], 1); vorn = weich(.055, .02, y) * ge; Nk = N @ mass['R']; F = np.tile(HAUT * [.90, .87, .90], (n, 1))
    g_ = lambda cx, cz, rx, rz, X=ax: np.exp(-(((X - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)); pin = rausch(P * np.array([1, .8, .35]) @ np.array([[.9, 0, .4], [0, 1, 0], [-.4, 0, .9]]), 75, 52) * .6 + rausch(P, 40, 53) * .4 - .5; H = .06 * wolke(P, 300, 2, 3); F = F * (1 + .05 * pin)[:, None]
    # Farbzonen
    F = mische(F, hexf('D18A4E'), .45 * vorn * weich(.030, .050, z)); F = mische(F, hexf('C4583A'), vorn * (.30 * g_(.046, -.030, .018, .013) + .34 * g_(0, -.030, .013, .010))); ohr = ge * weich(mass['ohr'][0] - .014, mass['ohr'][0] - .003, ax) * (z > -.08) * (z < .05); F = mische(F, hexf('C2553A'), .45 * ohr); F = mische(F, hexf('7E3A2C'), .55 * ohr * weich(.75, .35, ao))
    # gemaltes Licht in drei Tönen, Kante leicht pinselig: Licht, Halbton rotbraun, Schatten violettbraun
    L = np.array([-.42, -.62, .66]); L = L / np.linalg.norm(L); d = N @ L + .07 * pin; lz = np.exp(-(ax / .036) ** 4 - ((z - mass['mund'] + .002) / .013) ** 4) * vorn; d = d + (np.maximum(d, .40) - d) * lz; F = mische(F, F * hexf('D08C80'), .80 * LICHT_AN * weich(.50, .46, d)); F = mische(F, F * hexf('B07880'), .85 * LICHT_AN * weich(.17, .13, d)); F = mische(F, hexf('F0AE6C'), .60 * LICHT_AN * weich(.87, .90, d)); F = mische(F, F * hexf('75506E'), .55 * weich(.55, .22, ao))
    # Nase: ein Licht auf dem Rücken, eine Schattenfläche auf der Seite, schlichte Nasenlöcher
    m = flaeche(Us, [(-.0030, .006), (.0010, .006), (.0022, -.020), (.0030, -.027), (-.0045, -.027), (-.0036, -.018)]); F = mische(F, hexf('ECA868'), .55 * vorn * weich(-.0008, .0006, m)); m = flaeche(Us, [(.0050, .010), (.0100, .004), (.0110, -.018), (.0170, -.032), (.0150, -.038), (.0070, -.033), (.0050, -.020)]); F = mische(F, F * hexf('B87C78'), .60 * vorn * weich(-.0010, .0008, m))
    F = mische(F, hexf('5A2A28'), .60 * vorn * (Nk[:, 2] < -.15) * g_(.0080, -.0395, .0042, .0032))
    # Kinnbart: breit und flach unter dem Kinn, kleine Spitze in der Mitte, läuft als dünnes Band den Kiefer entlang bis zum Ohr
    kinn = flaeche(Us, [(0, -.0850), (.0110, -.0945), (.0270, -.0985), (.0330, -.1080), (.0330, -.1400), (-.0330, -.1400), (-.0330, -.1080), (-.0270, -.0985), (-.0110, -.0945)]) ; kd = weich(-.0006, .0006, kinn + .0008 * pin) * weich(.020, .010, y); Uy = np.stack([y, z], 1); band = flaeche(Uy, [(-.010, -.1000), (.020, -.0890), (.050, -.0700), (.066, -.0420), (.074, -.0200), (.082, -.0200), (.078, -.0480), (.066, -.0800), (.030, -.1060), (-.010, -.1300)]); bd = weich(-.0010, .0050, band + .0010 * pin) * (ax > .020) * (.95 - .30 * weich(.0, .06, y)); kd = np.maximum(kd, bd * (1 - ohr)) * ge
    F = mische(F, hexf('2C1B1C'), .92 * kd); F = mische(F, hexf('4C3029'), .55 * kd * weich(.45, .60, d)); H += .8 * kd * pin
    # Lider: schweres dunkles Oberlid mit kleiner Spitze außen, Unterlid nur angedeutet
    if 'lid' in mass: dl = abstand(P, [mass['lid'][[i, i]] for i in range(len(mass['lid']))], .012); F = mische(F, F * hexf('A8646A'), .45 * ge * weich(.0060, .0030, dl) * (z > .002)); F = mische(F, SCHWARZ, .97 * ge * np.where(z > -.0065, weich(.0040, .0030, dl), .30 * weich(.0016, .0008, dl)))
    # Brauen: dicke, kantige Formen; rechts mit rasierter Lücke
    for s, form in ((1, BRAUE_L), (-1, BRAUE_R)):
        m = flaeche(U, form) + .0032; de = weich(-.0004, .0005, m + .0003 * pin) * (x * s > 0) * (y < .04) * ge
        if s < 0: de = de * weich(.0009, .0014, np.abs((ax - .0455) - .45 * (z - .024)))
        F = mische(F, hexf('1B1119'), .98 * de); F = mische(F, hexf('3A2829'), .45 * de * weich(.0030, .0036, m) * weich(.40, .55, d)); H += 1.2 * de
    # Lippen: fast hautfarben, nur ein Hauch dunkler
    if 'lippen' in mass: d_ = np.zeros(n); g = ge > .5; d_[g] = mass['lippen'](P[g]); F = mische(F, F * hexf('C67C74'), .60 * weich(.45, .60, d_) * np.where(z > mass['mund'], 1, .35))
    # Fade: oben fast schwarz mit scharfer Haarlinie und eckiger Schläfe, nach unten auslaufend
    from chalk_kopf import haarlinie
    hl = haarlinie(Q, e); vk = np.interp(z, [-.030, .012, .030, .075], [.060, .036, .024, .018]); seite = weich(.0, .0014, y - vk); fa = np.maximum(seite * weich(-.105 - .045 * weich(.06, .11, y), -.030, hl) ** .8 * (1 - ohr), weich(-.0010, .0012, hl)) * ge; F = mische(F, mische(np.tile(hexf('5E3527'), (n, 1)), hexf('241A24'), weich(-.075, -.012, hl)), .96 * fa); H += .5 * fa * pin
    # ein breiter Wisch mit farbigem Finger auf seiner rechten Wange, ein pinker Akzent links
    def wisch(X, a, b, br, farbe, hell, saat, deck=.96):
        nonlocal F, H
        a, b = np.array(a), np.array(b); d = b - a; L = np.linalg.norm(d); d = d / L; u = (X - a) @ d; v = (X - a) @ np.array([-d[1], d[0]]); q = rausch(np.stack([v * 700, u * 38, 0 * u + saat], 1), 1.0, 13); q2 = rausch(np.stack([v * 420, u * 20, 0 * u + saat], 1), 1.0, 14)
        m = np.minimum(br * (1 - .22 * u / L) + .0010 * (q2 - .5) - np.abs(v + .0010 * np.sin(u * 90)), np.minimum(u + .0045 * (q - .5), L + .013 * (q - .62) - u)); de = weich(-.0002, .0004, m) * (1 - .75 * weich(.62, .78, q) * weich(.45, 1.0, u / L)) * ge * weich(.037, .034, y + .003 * q); F = mische(F, mische(np.tile(farbe, (n, 1)), hell, .8 * weich(.45, .75, q)), deck * de); H += 2.4 * de * (.6 + .8 * q); return de
    wisch(Us, (-.0715, -.0255), (-.0400, -.0215), .0078, TUERKIS, MINT, 3); wisch(Us, (.0480, -.0285), (.0600, -.0225), .0026, PINK, hexf('FF9CC0'), 7, .85)
    for cx, cz, r, fa_ in ((-.0360, -.0215, .0011, TUERKIS), (-.0375, -.0330, .0008, TUERKIS), (-.0520, -.0345, .0010, TUERKIS), (-.0330, -.0270, .0006, TUERKIS), (.0440, -.0230, .0009, PINK), (.0620, -.0290, .0007, PINK)): de = weich(.0004, -.0002, np.hypot(x - cx, z - cz) - r) * ge * (y < .06); F = mische(F, fa_, .95 * de)
    F = mische(F, hexf('B9553B'), .20 * (1 - ge) * weich(.45, .65, wolke(P, 60, 2, 8))); return F, R, H


def augen(P, mass):
    F = np.zeros((len(P), 3)); R = np.full(len(P), .10); o = np.array([0, 0, 1.])
    for s, (c, b, r) in mass['augen'].items():
        g = np.linalg.norm(P - c, axis=1) < r * 1.35; d = P[g] - c; d /= np.linalg.norm(d, axis=1)[:, None]; w = np.arccos(np.clip(d @ b, -1, 1)); hoch = mass['R'] @ o; u = np.cross(b, hoch); u /= np.linalg.norm(u); v = np.cross(u, b); X, Y = d @ u, d @ v; ph = np.arctan2(Y, X); ir = .64; t = w / ir; n = len(d)
        f = np.tile(hexf('E9DFD6'), (n, 1)); f = mische(f, hexf('B98F92'), .55 * weich(.6, 1.2, w)); f = mische(f, hexf('7A6480'), .70 * weich(.10, .34, Y)); fa = .5 + .5 * np.sin(ph * 30 + 3 * np.sin(ph * 7))
        i = mische(np.tile(hexf('4A281A'), (n, 1)), hexf('22100C'), weich(.45, 1., t)); i = mische(i, hexf('8E5226'), .60 * (.35 + .65 * fa) * weich(1., .6, t) * weich(.36, .52, t) * weich(.20, -.30, Y)); i = mische(i, hexf('180C0A'), .75 * weich(-.02, .30, Y)); i = mische(i, hexf('0E0708'), weich(.80, .96, t)); i = mische(i, hexf('050304'), weich(.48, .41, t))
        f = mische(f, i, weich(1.04, .97, t)); L = np.hypot(X + .19, Y - .20); f = mische(f, hexf('FFFFFF'), weich(.115, .095, L)); f = mische(f, hexf('E8C8A0'), .8 * weich(.050, .035, np.hypot(X - .19, Y + .20))); F[g] = f
    return F, R


def haar(P, N, ao, u, v, k, farbig, hat):
    """Haar: große matte Flächen. Tiefe #100E1B, Grund #211B2C, Licht #403243, dazu wenige gemalte Striche; farbig: Türkis, zur Spitze hin heller."""
    k = np.broadcast_to(np.asarray(k, float), u.shape); q = np.stack([v * 7 + k * 3.1, u * 1.3 + k * 1.7, k * .37], 1); zug = rausch(q, 3.0, 2) * .65 + rausch(P, 95, 4) * .35; L = np.array([-.52, -.42, .74]); L = L / np.linalg.norm(L); d = N @ L + .05 * (zug - .5)
    q2 = N @ np.array([-.72, -.30, .62]) + .03 * (zug - .5); F = np.tile(hexf('231D2B'), (len(P), 1)); F = mische(F, hexf('17121F'), weich(.24, .18, d)); F = mische(F, hexf('4B3E4A'), weich(.52, .55, d)); F = mische(F, hexf('352B45'), .8 * weich(-.45, -.52, q2)); F = mische(F, hexf('8E604E'), .7 * LICHT_AN * weich(.94, .955, q2) * weich(.35, .5, u))
    fs = weich(.26, .52, u + .30 * (zug - .5)) * farbig; T = np.tile(hexf('2BB3AC'), (len(P), 1)); T = mische(T, hexf('117F86'), weich(.30, .16, d)); T = mische(T, hexf('0E5168'), .8 * weich(-.05, -.25, d)); T = mische(T, hexf('5FD3C6'), weich(.66, .70, d)); T = mische(T, hexf('A5EDDD'), .4 * weich(.90, .95, d)); F = mische(F, T, fs)
    F = mische(F, mische(np.tile(hexf('100E1B'), (len(P), 1)), hexf('0C4A58'), .7 * fs), .92 * weich(.62, .22, ao)); return F, np.full(len(P), .92), 1.2 * zug * hat
