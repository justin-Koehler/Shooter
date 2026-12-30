"""Chalk V3: gemalte Oberflächen. Farbe, Rauheit, Metall und feine Höhe je Bildpunkt aus Lage, Normale, Verdeckung und Kantenrundung.
Gemaltes Licht (LICHT_AN) und Raster (RASTER_AN) sind abschaltbar, weil der gemeinsame Heldenshader sie übernimmt."""
import numpy as np
from ori_malen import hexf, mische, weich, rausch, wolke, abstand, strichfeld

LICHT_AN, RASTER_AN = .22, .25
VIO = hexf('382B58'); HAUT = hexf('BD7146'); TUERKIS = hexf('22BDB4'); MINT = hexf('65E4D2'); PINK = hexf('F34486'); GELB = hexf('FFC447'); CREME = hexf('F4E9D7')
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
    n = len(P); R = np.full(n, .72); Q = (P - mass['o']) @ mass['R'] + mass['ko']; e = mass['auge']; x, y, z = Q[:, 0], Q[:, 1] - e[1], Q[:, 2] - e[2]; ex = abs(e[0]); ax = np.abs(x); U = np.stack([ax, z], 1); Us = np.stack([x, z], 1); vorn = weich(.055, .02, y) * ge; Nk = N @ mass['R']; F = np.tile(HAUT, (n, 1))
    g_ = lambda cx, cz, rx, rz, X=ax: np.exp(-(((X - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)); pin = rausch(P * np.array([1, .8, .35]) @ np.array([[.9, 0, .4], [0, 1, 0], [-.4, 0, .9]]), 75, 52) * .6 + rausch(P, 40, 53) * .4 - .5; H = .06 * wolke(P, 300, 2, 3); F = F * (1 + .05 * pin)[:, None]
    # Farbzonen
    F = mische(F, hexf('D18A4E'), .45 * vorn * weich(.030, .050, z)); F = mische(F, hexf('C4583A'), vorn * (.22 * g_(.046, -.030, .020, .015) + .20 * g_(0, -.030, .013, .010))); ohr = ge * weich(mass['ohr'][0] - .014, mass['ohr'][0] - .003, ax) * (z > -.08) * (z < .05); F = mische(F, hexf('C2553A'), .45 * ohr); F = mische(F, hexf('7E3A2C'), .55 * ohr * weich(.75, .35, ao))
    # gemaltes Licht in drei Tönen, Kante leicht pinselig: Licht, Halbton rotbraun, Schatten violettbraun
    L = np.array([-.42, -.62, .66]); L = L / np.linalg.norm(L); d = N @ L + .07 * pin; F = mische(F, F * hexf('D08C80'), .80 * LICHT_AN * weich(.58, .38, d)); F = mische(F, F * hexf('B07880'), .85 * LICHT_AN * weich(.24, .06, d)); F = mische(F, hexf('F0AE6C'), .60 * LICHT_AN * weich(.80, .95, d)); F = mische(F, F * hexf('75506E'), .40 * weich(.55, .22, ao))
    # Nase: ein Licht auf dem Rücken, eine Schattenfläche auf der Seite, schlichte Nasenlöcher
    m = flaeche(Us, [(-.0030, .006), (.0010, .006), (.0022, -.020), (.0030, -.027), (-.0045, -.027), (-.0036, -.018)]); F = mische(F, hexf('ECA868'), .55 * vorn * weich(-.0008, .0006, m)); m = flaeche(Us, [(.0050, .010), (.0100, .004), (.0110, -.018), (.0170, -.032), (.0150, -.038), (.0070, -.033), (.0050, -.020)]); F = mische(F, F * hexf('B87C78'), .60 * vorn * weich(-.0010, .0008, m))
    F = mische(F, hexf('5A2A28'), .60 * vorn * (Nk[:, 2] < -.15) * g_(.0080, -.0395, .0042, .0032))
    # Kinnbart: breit und flach unter dem Kinn, kleine Spitze in der Mitte, läuft als dünnes Band den Kiefer entlang bis zum Ohr
    kinn = flaeche(Us, [(0, -.0850), (.0110, -.0945), (.0270, -.0985), (.0330, -.1080), (.0330, -.1400), (-.0330, -.1400), (-.0330, -.1080), (-.0270, -.0985), (-.0110, -.0945)]) ; kd = weich(-.0006, .0006, kinn + .0008 * pin) * weich(.020, .010, y); Uy = np.stack([y, z], 1); band = flaeche(Uy, [(-.010, -.1000), (.020, -.0890), (.050, -.0700), (.066, -.0420), (.074, -.0200), (.082, -.0200), (.078, -.0480), (.066, -.0800), (.030, -.1060), (-.010, -.1300)]); bd = weich(-.0010, .0050, band + .0010 * pin) * (ax > .020) * (.40 + .34 * weich(.0, .05, y) - .20 * weich(.06, .08, y)); kd = np.maximum(kd, bd * (1 - ohr)) * ge
    F = mische(F, hexf('2C1B1C'), .92 * kd); F = mische(F, hexf('4C3029'), .55 * kd * weich(.45, .60, d)); H += .8 * kd * pin
    # Lider: schweres dunkles Oberlid mit kleiner Spitze außen, Unterlid nur angedeutet
    if 'lid' in mass: dl = abstand(P, [mass['lid'][[i, i]] for i in range(len(mass['lid']))], .012); F = mische(F, F * hexf('A8646A'), .30 * ge * weich(.0060, .0030, dl) * (z > .002)); F = mische(F, SCHWARZ, .97 * ge * np.where(z > -.0065, weich(.0040, .0030, dl), .30 * weich(.0016, .0008, dl)))
    # Brauen: dicke, kantige Formen; rechts mit rasierter Lücke
    for s, form in ((1, BRAUE_L), (-1, BRAUE_R)):
        m = flaeche(U, form) + .0032; de = weich(-.0004, .0005, m + .0003 * pin) * (x * s > 0) * (y < .04) * ge
        if s < 0: de = de * weich(.0009, .0014, np.abs((ax - .0455) - .45 * (z - .024)))
        F = mische(F, hexf('1B1119'), .98 * de); F = mische(F, hexf('3A2829'), .45 * de * weich(.0030, .0036, m) * weich(.40, .55, d)); H += 1.2 * de
    # Lippen: fast hautfarben, nur ein Hauch dunkler
    if 'lippen' in mass: d_ = np.zeros(n); g = ge > .5; d_[g] = mass['lippen'](P[g]); F = mische(F, F * hexf('C67C74'), .28 * weich(.45, .60, d_) * np.where(z > mass['mund'], 1, .35))
    # Fade: oben fast schwarz mit scharfer Haarlinie und eckiger Schläfe, nach unten auslaufend
    from chalk_kopf import haarlinie
    hl = haarlinie(Q, e); vk = np.interp(z, [-.030, .012, .030, .075], [.060, .036, .024, .018]); seite = weich(.0, .0014, y - vk); fa = np.maximum(seite * weich(-.105 - .045 * weich(.06, .11, y), -.030, hl) ** .8 * (1 - ohr), weich(-.0010, .0012, hl)) * ge; F = mische(F, mische(np.tile(hexf('5E3527'), (n, 1)), hexf('241A24'), weich(-.075, -.012, hl)), .96 * fa); H += .5 * fa * pin
    # ein breiter Wisch mit farbigem Finger auf seiner rechten Wange, ein pinker Akzent links
    def wisch(X, a, b, br, farbe, hell, saat, deck=.96):
        nonlocal F, H
        a, b = np.array(a), np.array(b); d = b - a; L = np.linalg.norm(d); d = d / L; u = (X - a) @ d; v = (X - a) @ np.array([-d[1], d[0]]); q = rausch(np.stack([v * 700, u * 38, 0 * u + saat], 1), 1.0, 13); q2 = rausch(np.stack([v * 420, u * 20, 0 * u + saat], 1), 1.0, 14)
        m = np.minimum(br * (1 - .22 * u / L) + .0010 * (q2 - .5) - np.abs(v + .0010 * np.sin(u * 90)), np.minimum(u + .0045 * (q - .5), L + .013 * (q - .62) - u)); de = weich(-.0002, .0004, m) * (1 - .75 * weich(.62, .78, q) * weich(.45, 1.0, u / L)) * ge * weich(.037, .034, y + .003 * q); F = mische(F, mische(np.tile(farbe, (n, 1)), hell, .8 * weich(.45, .75, q)), deck * de); H += 2.4 * de * (.6 + .8 * q); return de
    wisch(Us, (-.0715, -.0255), (-.0370, -.0205), .0096, TUERKIS, MINT, 3); wisch(Us, (.0480, -.0285), (.0600, -.0225), .0026, PINK, hexf('FF9CC0'), 7, .85)
    for cx, cz, r, fa_ in ((-.0360, -.0215, .0011, TUERKIS), (-.0375, -.0330, .0008, TUERKIS), (-.0520, -.0345, .0010, TUERKIS), (-.0330, -.0270, .0006, TUERKIS), (.0440, -.0230, .0009, PINK), (.0620, -.0290, .0007, PINK)): de = weich(.0004, -.0002, np.hypot(x - cx, z - cz) - r) * ge * (y < .06); F = mische(F, fa_, .95 * de)
    F = mische(F, hexf('B9553B'), .20 * (1 - ge) * weich(.45, .65, wolke(P, 60, 2, 8))); return F, R, H


def augen(P, mass):
    F = np.zeros((len(P), 3)); R = np.full(len(P), .10); o = np.array([0, 0, 1.])
    for s, (c, b, r) in mass['augen'].items():
        g = np.linalg.norm(P - c, axis=1) < r * 1.35; d = P[g] - c; d /= np.linalg.norm(d, axis=1)[:, None]; w = np.arccos(np.clip(d @ b, -1, 1)); hoch = mass['R'] @ o; u = np.cross(b, hoch); u /= np.linalg.norm(u); v = np.cross(u, b); X, Y = d @ u, d @ v; ph = np.arctan2(Y, X); ir = .57; t = w / ir; n = len(d)
        f = np.tile(hexf('F2EAE1'), (n, 1)); f = mische(f, hexf('C49C9A'), .45 * weich(.75, 1.2, w)); f = mische(f, hexf('8A7688'), .55 * weich(.12, .36, Y)); fa = .5 + .5 * np.sin(ph * 30 + 3 * np.sin(ph * 7))
        i = mische(np.tile(hexf('2C1610'), (n, 1)), hexf('150A09'), weich(.45, 1., t)); i = mische(i, hexf('74401F'), .40 * (.35 + .65 * fa) * weich(1., .6, t) * weich(.36, .52, t) * weich(.20, -.30, Y)); i = mische(i, hexf('180C0A'), .75 * weich(-.02, .30, Y)); i = mische(i, hexf('0E0708'), weich(.80, .96, t)); i = mische(i, hexf('050304'), weich(.48, .41, t))
        f = mische(f, i, weich(1.04, .97, t)); L = np.hypot(X + .19, Y - .20); f = mische(f, hexf('FFFFFF'), weich(.115, .095, L)); f = mische(f, hexf('E8C8A0'), .8 * weich(.050, .035, np.hypot(X - .19, Y + .20))); F[g] = f
    return F, R


def haar(P, N, ao, u, v, k, farbig, hat):
    """Haar: große matte Flächen. Tiefe #100E1B, Grund #211B2C, Licht #403243, dazu wenige gemalte Striche; farbig: Türkis, zur Spitze hin heller."""
    k = np.broadcast_to(np.asarray(k, float), u.shape); q = np.stack([v * 7 + k * 3.1, u * 1.3 + k * 1.7, k * .37], 1); zug = rausch(q, 3.0, 2) * .65 + rausch(P, 95, 4) * .35; L = np.array([-.52, -.42, .74]); L = L / np.linalg.norm(L); d = N @ L + .05 * (zug - .5)
    q2 = N @ np.array([-.72, -.30, .62]) + .03 * (zug - .5); F = np.tile(hexf('231D2B'), (len(P), 1)); F = mische(F, hexf('17121F'), weich(.24, .18, d)); F = mische(F, hexf('3C303D'), weich(.60, .66, d)); F = mische(F, hexf('352B45'), .8 * weich(-.45, -.52, q2)); F = mische(F, hexf('9A6248'), min(1, 2.2 * LICHT_AN) * weich(.86, .90, q2) * .5 * weich(.35, .5, u))
    fs = weich(.26, .52, u + .30 * (zug - .5)) * farbig; T = np.tile(hexf('2BB3AC'), (len(P), 1)); T = mische(T, hexf('117F86'), weich(.30, .16, d)); T = mische(T, hexf('0E5168'), .8 * weich(-.05, -.25, d)); T = mische(T, hexf('5FD3C6'), weich(.66, .70, d)); T = mische(T, hexf('A5EDDD'), .4 * weich(.90, .95, d)); F = mische(F, T, fs)
    F = mische(F, mische(np.tile(hexf('100E1B'), (len(P), 1)), hexf('0C4A58'), .7 * fs), .92 * weich(.62, .22, ao)); return F, np.full(len(P), .92), 1.2 * zug * hat


# ------------------------------------------------------------------------------------------------ Zeichnungen (Einheiten: 1 = halbe Breite des Grinsens)
KRONE = [[(-.62, .92), (-.74, 1.62), (-.34, 1.22), (.02, 1.78), (.32, 1.24), (.76, 1.68), (.60, .92), (-.62, .92)]]
MAUL = [[(-1.0, .22), (-.86, .02), (-.45, -.12), (0, -.14), (.45, -.06), (.84, .14), (1.02, .36), (.98, .0), (.80, -.42), (.42, -.74), (0, -.84), (-.44, -.76), (-.82, -.42), (-1.0, .22)],
        [(-.56, -.10), (-.60, -.64)], [(-.22, -.13), (-.24, -.81)], [(.14, -.12), (.14, -.83)], [(.48, -.04), (.46, -.70)], [(.78, .10), (.74, -.46)]]
AUGEN = [[(-.86, .78), (-.22, .42)], [(-.78, .52), (-.30, .40)], [(.22, .44), (.88, .86)], [(.30, .42), (.80, .56)]]


def linien(U, zuege):
    """Abstand zu Linienzügen in der Ebene."""
    d = np.full(len(U), 9.)
    for z in zuege:
        z = np.array(z, float)
        for a, b in zip(z, z[1:]): e = b - a; t = np.clip((U - a) @ e / max(e @ e, 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(U - a - t[:, None] * e, axis=1))
    return d


def kreide(U, zuege, dick, korn, rand=.35):
    """Kreide- oder Sprühstrich 0..1: körnig, mit brüchigem Rand. korn: Rauschen 0..1 je Punkt."""
    q = linien(U, zuege) / dick; return weich(1.10, .80, q + rand * (korn - .5)) * weich(.12, .30, korn + .35 * (1 - q))


def wischer(U, a, b, breit, korn, saat=0):
    """Breiter trockener Pinselzug von a nach b mit ausgefransten Enden; korn: Rauschen entlang des Zugs."""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d = d / L; u = (U - a) @ d; v = (U - a) @ np.array([-d[1], d[0]]); bo = .6 * rausch(np.stack([v * 7 / breit, u * .7 / L + saat, 0 * u], 1), 1., 61 + saat) + .4 * rausch(np.stack([v * 17 / breit, u * 1.6 / L + saat, 0 * u], 1), 1., 81 + saat); q = np.minimum(np.minimum(u, L - u) / (.42 * L) + 1.5 * (bo - .50), (breit - np.abs(v)) / (.35 * breit) + .5 * (korn - .5)); return weich(.0, .10, q) * weich(.30, .38, bo + .30 * weich(.0, 1.2, q))


GRUND = dict(jacke=('1C8389', .82), jacke2=('16626B', .82), futter=('1D1F3C', .86), hemd=('24202C', .92), hose=('37304F', .90), hose2=('413959', .90), bund=('262440', .92), metall=('C9BFB4', .42), gelb=('FFBE33', .55), gelb2=('D98F1C', .60), pink=('DB3A7C', .74), tuerkis=('28B8AF', .70), creme=('F0E2CC', .78),
             creme2=('E6D6C1', .80), rucksack=('30284A', .84), rucksack2=('372E54', .84), netz=('3A3450', .80), leder=('2A2531', .66), leder2=('3D3644', .66), handschuh=('26222E', .78), polster=('29242F', .80), gurtdunkel=('2B2545', .80), marine=('24264A', .80), marine2=('30335C', .80), gummi=('3A333C', .85), schwarz=('1B1822', .62),
             papier=('E9DCC2', .90), doodle=('F34486', .60), klar=('F0559A', .22), tinte=('F34486', .30), messer=('F4E9D7', .50), waffe=('39364A', .50), waffe2=('4B475C', .52), griff=('2B2732', .80), griff2=('46404E', .82), haut=('C97A45', .72), haar=('231D2B', .9), haar2=('2BB3AC', .85), zahn=('F1E7DA', .45), gold=('FFC95A', .35), auge=('E9DFD6', .12))
METALL = dict(metall=.8, gold=.7)


def male(K, teile, matnr, mass, n, f):
    """-> Farbe, Verdeckung/Rauheit/Metall, feine Höhe. f: Figur (Gelenke), für die Lage der Zeichnungen."""
    da = K['ort'][..., 3] > .5; P = K['ort'][da][:, :3].astype(np.float64); art = np.rint(K['art'][da][:, 0] * 32).astype(int); nr = np.rint(K['art'][da][:, 1] * 256).astype(int); par = K['par'][da][:, :2]; ru = K['rund'][da][:, 0]; N = K['objn'][da][:, :3] * 2 - 1; N = N / np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]
    g_ = K['ao'].shape[0]; y, x = np.nonzero(da); ao = np.clip(K['ao'][y * g_ // n, x * g_ // n], 0, 1); M = len(P); F = np.zeros((M, 3)); R = np.full(M, .8); E = np.zeros(M); H = np.zeros(M, np.float32); ist = lambda *a: np.isin(art, [matnr[q] for q in a]); J = f.J; no = lambda v: v / np.linalg.norm(v)
    name = np.array([t.name for t in teile] + ['']); heisst = lambda *a: np.isin(name[np.minimum(nr, len(teile))], a)
    for m, i in matnr.items(): q = art == i; F[q] = hexf(GRUND[m][0]); R[q] = GRUND[m][1]; E[q] = METALL.get(m, 0)
    kante = weich(.505, .56, ru); tief = weich(.495, .44, ru); pin = rausch(P * np.array([1, 1, .30]) @ np.array([[.85, 0, .5], [0, 1, 0], [-.5, 0, .85]]), 55, 41) * .6 + rausch(P * np.array([1, 1, .25]), 160, 42) * .4 - .5; korn = rausch(P, 330, 43) * .55 + rausch(P, 150, 44) * .45; ao = np.where(heisst('hoerer'), np.maximum(ao, .8), np.where(heisst('gesicht'), np.maximum(ao, .45), ao))
    ja = ist('jacke'); st = ist('jacke', 'jacke2', 'hemd', 'hose', 'hose2', 'rucksack', 'rucksack2', 'bund'); H[st] = (.6 * np.sin((P[:, 0] + P[:, 1]) * 1500) * np.sin(P[:, 2] * 1500) + .6 * wolke(P, 70, 2, 4))[st]; g = ist('leder', 'leder2', 'handschuh', 'polster'); H[g] = .5 * wolke(P[g], 380, 2, 6)
    vorn = lambda c, X=P: X[:, 1] < c                          # Vorderseite
    # ---- Shirt: Krone und Grinsen als Kreidezeichnung
    g = ist('hemd'); q = P[g]; m0 = J['spine_03'] * .5 + J['spine_02'] * .5; re = no((J['clavicle_l'] - J['clavicle_r']) * np.array([1, 1, 0])); sc = .078; U = np.stack([(q - m0) @ re, q[:, 2] - (J['spine_03'][2] + .030)], 1) / sc; mass['shirt'] = (m0, re, sc); z_ = kreide(U, KRONE + MAUL + AUGEN, .066, korn[g]) * (N[g][:, 1] < -.1) * vorn(m0[1] - .02, q); F[g] = mische(F[g], hexf('F1E8DC'), .94 * z_)
    # ---- Rucksack: großes Grinsen mit schiefer Krone, Farbzüge an den Ecken
    bi = next(t for t in teile if t.name == 'bildflaeche'); c = (bi.P.max(0) + bi.P.min(0)) / 2; ng = np.cross(bi.P[bi.T[:, 1]] - bi.P[bi.T[:, 0]], bi.P[bi.T[:, 2]] - bi.P[bi.T[:, 0]]); hi = no((ng * (ng[:, 1] > 0)[:, None]).sum(0) * np.array([1, 1, 0])); rr = np.cross(hi, [0, 0, 1.]) * -1; g = ist('rucksack', 'rucksack2') & (N @ hi > .35); q = P[g]; breit = np.abs((bi.P - c) @ rr).max(); hoch = (bi.P.max(0) - bi.P.min(0))[2] / 2; mass['rucksack'] = (c, rr, hi, breit, hoch)
    X, Z = (q - c) @ rr, q[:, 2] - c[2]; UV = np.stack([X, Z], 1); k = korn[g]
    for a, b, w, fa, s in (((-1.15, -1.02), (-.25, -.62), .030, 'E23F86', 1), ((.35, -1.05), (1.15, -.60), .028, 'FFBE33', 2), ((-1.1, .35), (-.5, .80), .022, '28B8AF', 3), ((.70, .45), (1.15, .95), .020, 'E23F86', 4)): F[g] = mische(F[g], hexf(fa), .92 * wischer(UV, np.array(a) * (breit, hoch), np.array(b) * (breit, hoch), w, k, s))
    s_ = breit * .80; w = np.radians(-7); D = np.array([[np.cos(w), -np.sin(w)], [np.sin(w), np.cos(w)]]); U = (UV - [0, -.16 * hoch]) / s_; F[g] = mische(F[g], hexf('F4EBDE'), .95 * kreide(U, MAUL + AUGEN, .062, k)); F[g] = mische(F[g], hexf('FFC447'), .95 * kreide((U - [.05, .10]) @ D, KRONE, .070, k))
    # ---- Bemalter Ärmel (sein rechter): Creme mit Magenta und Gelb, Pinselkanten
    s = 'r'; a, b, e = J['upperarm_r'], J['lowerarm_r'], J['hand_r']; arm = (ja | ist('jacke2')) & (P[:, 0] < J['spine_03'][0] - .17); q = P[arm]; d1, d2 = no(b - a), no(e - b); L1, L2 = np.linalg.norm(b - a), np.linalg.norm(e - b); t = np.where((q - b) @ no(d1 + d2) < 0, (q - a) @ d1 / L1, 1 + (q - b) @ d2 / L2); ac = np.where((t < 1)[:, None], a + np.clip(t, 0, 1)[:, None] * (b - a), b + np.clip(t - 1, 0, 1)[:, None] * (e - b)); r_ = q - ac; w = np.arctan2(-r_[:, 0], -r_[:, 1])   # 0 vorn, 90° außen
    U = np.stack([w * .085, -t * L1], 1); fr = rausch(np.stack([w * 7, t * 1.6, 0 * t], 1), 1., 71) + .5 * rausch(np.stack([w * 22, t * 3, 0 * t], 1), 1., 72); mass['arm'] = True
    nah = np.linalg.norm(r_, axis=1) < .134 + .01 * (q[:, 0] < a[0] - .03); arm = np.nonzero(arm)[0][nah]; U, fr, t = U[nah], fr[nah], t[nah]   # Schoß der Jacke unter dem angewinkelten Arm bleibt türkis
    F[arm] = mische(F[arm], hexf('EFE0CB'), weich(-.02, .02, t - .80 + .34 * (fr - .75)))
    for (a_, b_), wi, fa, sa in ((((.02, -.10), (.14, -.24)), .034, 'E23F86', 5), (((-.07, -.17), (.05, -.30)), .030, 'FFBE33', 6), (((.12, -.20), (.24, -.33)), .028, 'E23F86', 7), (((-.16, -.12), (-.07, -.26)), .026, 'E23F86', 8), (((.18, -.10), (.26, -.20)), .020, 'FFBE33', 9), (((-.25, -.18), (-.16, -.31)), .028, 'FFBE33', 10)): F[arm] = mische(F[arm], hexf(fa), .95 * wischer(U, a_, b_, wi, korn[arm], sa))
    # ---- Linker Ärmel: Aufnäher mit der 9, reparierte Naht; Anstecker und Flicken vorn
    a, b, e = J['upperarm_l'], J['lowerarm_l'], J['hand_l']; arm = ja & (P[:, 0] > J['spine_03'][0] + .17); q = P[arm]; d1 = no(b - a); L1 = np.linalg.norm(b - a); t = (q - a) @ d1 / L1; r_ = q - a - np.outer(t * L1, d1); w = np.arctan2(r_[:, 0], -r_[:, 1]); U = np.stack([(w - 1.15) * .085, (.46 - t) * L1], 1); k = korn[arm]
    m = flaeche(U, [(-.036, -.040), (.034, -.043), (.038, .036), (-.033, .041)]) + .0006 * (k - .5); F[arm] = mische(F[arm], F[arm] * .45, weich(-.004, .0, m)); F[arm] = mische(F[arm], hexf('F0E2CC'), weich(0, .0008, m)); nh = weich(.0010, .0004, np.abs(m - .0045)) * (np.sin((U[:, 0] + U[:, 1]) * 1100) > -.2); F[arm] = mische(F[arm], hexf('DB3A7C'), .9 * nh)
    neun = [[(.012, .008), (.006, .020), (-.006, .020), (-.013, .010), (-.008, -.001), (.004, -.001), (.012, .008), (.012, -.012), (.004, -.024), (-.010, -.022)]]; F[arm] = mische(F[arm], hexf('24264A'), weich(.0052, .0044, linien(U, neun) + .0008 * (k - .5))); H[arm] += 2.5 * weich(0, .001, m)
    zz = [(-.030, .078), (-.018, .092), (-.008, .078), (.004, .092), (.014, .078), (.026, .092), (.036, .078)]; F[arm] = mische(F[arm], hexf('FFBE33'), .95 * weich(.0022, .0014, linien(U, [zz]))); F[arm] = mische(F[arm], F[arm] * .4, .8 * weich(.0016, .0008, linien(U, [[(-.036, .085), (.042, .085)]])))
    g = ja & (np.abs(P[:, 0] - J['spine_03'][0]) < .22) & (N[:, 1] < -.1); q = P[g]; xm = J['spine_03'][0]; Uv = np.stack([q[:, 0] - xm, q[:, 2]], 1); k = korn[g]
    for (cx, cz), ra, fa, fb in (((.150, 1.415), .013, 'FFC447', '24264A'), ((.172, 1.385), .010, 'F34486', 'F4E9D7'), ((-.150, 1.300), .011, 'F4E9D7', '22BDB4')): dd = np.linalg.norm(Uv - [cx, cz], axis=1); F[g] = mische(F[g], F[g] * .4, weich(ra + .004, ra, dd)); F[g] = mische(F[g], hexf(fa), weich(ra, ra - .0008, dd)); F[g] = mische(F[g], hexf(fb), weich(ra * .55, ra * .55 - .0008, dd)); H[g] += 4 * weich(ra, ra - .002, dd); R[g] = R[g] + (.35 - R[g]) * weich(ra, ra - .001, dd)
    m = flaeche(Uv, [(.130, 1.175), (.186, 1.182), (.180, 1.232), (.126, 1.224)]); F[g] = mische(F[g], hexf('DB3A7C'), weich(0, .0008, m)); F[g] = mische(F[g], hexf('F0E2CC'), .9 * weich(.0009, .0004, np.abs(m - .004)) * (np.sin((Uv[:, 0] + Uv[:, 1]) * 1100) > -.2)); H[g] += 2 * weich(0, .001, m)
    # ---- Hose: magentafarbener Zug am rechten Bein, türkise Spritzer darunter
    for s, zg in (('r', ((1, 1.02, .42, 1.42, -.10, .034, 'E23F86', 11), (1, 1.46, .20, 1.78, -.30, .040, '28B8AF', 12), (1, 1.30, 1.35, 1.72, .95, .044, '28B8AF', 13))), ('l', ((1, 1.40, .75, 1.66, .45, .022, 'FFBE33', 14),))):
        hf, kn, fu = J['thigh_' + s], J['calf_' + s], J['foot_' + s]; g = ist('hose', 'hose2') & ((P[:, 0] > J['pelvis'][0]) == (s == 'l')) & (P[:, 2] < hf[2]); q = P[g]; gs = 1 if s == 'l' else -1; t = np.where(q[:, 2] > kn[2], (hf[2] - q[:, 2]) / (hf[2] - kn[2]), 1 + (kn[2] - q[:, 2]) / (kn[2] - fu[2])); ac = np.where((t < 1)[:, None], hf + t[:, None] * (kn - hf), kn + (t - 1)[:, None] * (fu - kn)); r_ = q - ac; w = np.arctan2(r_[:, 0] * gs, -r_[:, 1]); U = np.stack([w * .11, -t * .45], 1)
        for _, t0, w0, t1, w1, wi, fa, sa in zg:
            F[g] = mische(F[g], hexf(fa), .92 * wischer(U, (w0 * .11, -t0 * .45), (w1 * .11, -t1 * .45), wi, korn[g], sa)); rg = np.random.default_rng(sa)
            for _ in range(9): c_ = np.array([(w0 + (w1 - w0) * rg.random()) * .11 + rg.normal() * .035, -(t0 + (t1 - t0) * rg.random()) * .45 + rg.normal() * .035]); ra = .002 + .004 * rg.random() ** 2; F[g] = mische(F[g], hexf(fa), .9 * weich(ra, ra - .0008, np.linalg.norm(U - c_, axis=1)))
    # ---- Abnutzung: helle Kanten an Sohle, Waffe, Rucksack; Farbkleckse an Schuhen, Handschuhen und Waffe
    g = ist('creme2', 'gummi', 'waffe', 'waffe2', 'metall', 'gelb', 'gelb2'); F[g] = mische(F[g], F[g] * .62, .55 * weich(.52, .72, wolke(P[g], 38, 3, 21)) * (1 - kante[g]) * .7)
    fl = rausch(P, 95, 31); g = ist('handschuh', 'leder2', 'waffe', 'waffe2', 'griff2', 'creme2', 'marine', 'marine2', 'leder', 'netz')
    for sa, fa in ((31, 'E23F86'), (32, '28B8AF'), (33, 'FFBE33')): F[g] = mische(F[g], hexf(fa), .85 * weich(.955, .975, rausch(P[g], 80, sa)))
    for s in 'lr':
        h, k_ = J['hand_' + s], J['middle_01_' + s]; g = heisst('polster') & (np.linalg.norm(P - h, axis=1) < .2); t = (P[g] - h) @ (k_ - h) / ((k_ - h) @ (k_ - h)); F[g] = mische(F[g], hexf('FFBE33'), weich(.52, .54, t) * weich(.86, .84, t))
    # ---- Schriftzug auf der Waffe
    # ---- Haut, Augen, Haare
    ha, au, haa = ist('haut'), ist('auge'), ist('haar', 'haar2'); ge = heisst('gesicht').astype(float); F[ha], R[ha], H[ha] = haut(P[ha], N[ha], ao[ha], ge[ha], mass); F[au], R[au] = augen(P[au], mass); F[haa], R[haa], H[haa] = haar(P[haa], N[haa], np.where(heisst('kappe')[haa], .1, np.clip(.1 + 1.5 * par[haa, 0], 0, 1) * (.55 + .45 * ao[haa])), par[haa, 0], par[haa, 1], nr[haa].astype(float), ist('haar2')[haa].astype(float), 1.)
    # ---- gemeinsame Handschrift: Licht in drei Tönen je Stofffläche, violette Schatten, wenig Raster, warme Kanten
    rest = ~(ha | au | haa | ist('zahn', 'klar', 'tinte', 'messer')); L = no(np.array([-.42, -.55, .72])); d = N @ L + .16 * pin; stoff_ = st * 1.; F = np.where(rest[:, None], F * (1 + .10 * pin)[:, None], F); hell = weich(.70, .76, d); halb = weich(.36, .30, d); dunkel = weich(-.02, -.08, d)
    F = mische(F, np.clip(F * np.array([1.22, 1.16, 1.06]) + .02, 0, 1), rest * LICHT_AN * hell); F = mische(F, F * hexf('B49CC0'), rest * LICHT_AN * .9 * halb); F = mische(F, F * hexf('8F78B4'), rest * LICHT_AN * dunkel); F = mische(F, F * VIO * 1.9, rest * .78 * weich(.55, .12, ao + .15 * pin))
    an = np.abs(N); q1 = np.where(an[:, 0] > an[:, 1], P[:, 1], P[:, 0]); q2 = np.where(an[:, 2] > .8, P[:, 1], P[:, 2]); a_, b_ = (q1 + q2) * .7071 / .0075, (q1 - q2) * .7071 / .0075; pk = np.hypot(a_ - np.rint(a_), b_ - np.rint(b_)); ton = np.maximum(halb * .35, weich(.75, .3, ao)) * weich(.42, .62, wolke(P, 7, 2, 44)); F = mische(F, F * VIO * 1.9, st * RASTER_AN * .32 * weich(.04, -.04, pk - .34 * np.sqrt(ton)))
    F = mische(F, F * VIO * 1.2, rest * .75 * tief * weich(.30, .55, rausch(P, 26, 17) + .15)); F = mische(F, np.clip(F * 1.45 + np.array([.10, .07, .05]), 0, 1), rest * .60 * kante * weich(.25, .45, rausch(P, 34, 18) + .1)); R = R + .05 * rest * pin
    farbe = np.zeros((n, n, 3), np.float32); orm = np.ones((n, n, 3), np.float32); hoch_ = np.zeros((n, n), np.float32); farbe[da] = np.clip(F, 0, 1); orm[da] = np.stack([np.where(au, 1., .4 + .6 * weich(.0, .75, ao)), np.clip(R, .08, 1), np.clip(E, 0, 1)], 1); hoch_[da] = H; return farbe, orm, hoch_, da
