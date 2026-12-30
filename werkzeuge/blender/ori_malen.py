"""Ori: gemalte Oberflächen. Jeder Bildpunkt kennt seine Lage am Körper, Material, Kantenrundung, Verdeckung und Normale; daraus entstehen
Farbe (gemalt, mit Schraffur und Kantenlicht), Rauheit, Metall und feine Struktur (Papierfasern, Gewebe, Leder, Bürststriche)."""
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

hexf = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
ELF, ZIN, DROT, GOLD, GLUT, TUSCHE, VIO = map(hexf, ('F5EBDD', 'E63838', 'B92532', 'DDA94E', 'FFE39A', '211B32', '51416B'))
LICHT = np.array([.45, -.62, .64])                       # gemaltes Licht: von vorn oben, etwas von links (warm)
#              Grundfarbe, Rauheit, Metall
GRUND = dict(papier=(hexf('EBDDC6'), .88, 0), futter=(DROT, .80, 0), rot=(ZIN, .78, 0), gold=(GOLD, .38, .7), messing=(GOLD, .42, .7), leder=(hexf('2A2236'), .60, 0), leder2=(hexf('43283F'), .62, 0), hemd=(hexf('28243A'), .90, 0), stoff=(hexf('342E4A'), .92, 0), hose=(hexf('242135'), .92, 0), schuh=(hexf('221E30'), .80, 0), sohle=(DROT, .70, 0), handschuh=(hexf('231F31'), .66, 0), seiten=(ELF, .88, 0),
             haut=(hexf('E0A880'), .62, 0), haar=(hexf('1F1A29'), .66, 0), weisshaar=(hexf('EFE9EC'), .68, 0), auge=(hexf('E9E2DC'), .16, 0))
mische = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[..., None]
weich = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def rausch(P, f, saat=0):
    """Wertrauschen 0..1 im Raum (schnell, ohne Tabellen)."""
    X = P * f + saat * 17.13; I = np.floor(X).astype(np.int64); u = X - I; u = u * u * (3 - 2 * u); aus = np.zeros(len(P), np.float32)
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = (I[:, 0] + dx) * 374761393 + (I[:, 1] + dy) * 668265263 + (I[:, 2] + dz) * 1274126177 + saat * 144665; h = (h ^ (h >> 13)) * 1274126177; h = ((h ^ (h >> 16)) & 0xffff) / 65535.
                aus += (h * (u[:, 0] if dx else 1 - u[:, 0]) * (u[:, 1] if dy else 1 - u[:, 1]) * (u[:, 2] if dz else 1 - u[:, 2])).astype(np.float32)
    return aus


def wolke(P, f, n=3, saat=0): return sum(rausch(P, f * 2 ** i, saat + i) * .5 ** i for i in range(n)) / sum(.5 ** i for i in range(n))


def abstand(P, linien, grenze):
    """Abstand jedes Punkts zu den nächsten Linienpunkten (bis grenze)."""
    d = np.full(len(P), 9., np.float32); Q = [p for l in linien for a, b in zip(l, l[1:]) for p in (a + (b - a) * np.linspace(0, 1, max(2, min(12, int(np.linalg.norm(b - a) / .0018) + 1)))[:, None])]
    if not Q: return d
    k = KDTree(len(Q)); [k.insert(Vector(q), i) for i, q in enumerate(Q)]; k.balance(); Q = np.array(Q); z = .03; nah = set(map(tuple, np.unique(np.concatenate([np.floor(Q / z).astype(int) + np.array([a, b, c]) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1)]), axis=0).tolist())); g = np.floor(P / z).astype(int); u, i = np.unique(g, axis=0, return_inverse=True); da = np.array([tuple(x) in nah for x in u.tolist()])[i.reshape(-1)]
    for j in np.nonzero(da)[0]: d[j] = k.find(Vector(P[j]))[2]
    return d


def strichfeld(U, linie, br):
    """Abstandsfeld eines Pinselstrichs mit wechselnder Breite in einer Ebene (positiv = innen, in Metern); dazu Lage entlang 0..1."""
    p = np.array(linie, float); m = np.full(len(U), -1.); l = np.zeros(len(U)); n = len(p) - 1; br = np.broadcast_to(br, (n + 1,)) if np.ndim(br) == 0 else br
    for i in range(n):
        a, b = p[i], p[i + 1]; d = b - a; t = np.clip(((U - a) @ d) / d.dot(d), 0, 1); x = br[i] + (br[i + 1] - br[i]) * t - np.linalg.norm(U - a - t[:, None] * d, axis=1); g = x > m; m = np.where(g, x, m); l = np.where(g, (i + t) / n, l)
    return m, l


def male(K, teile, matnr, mass, n):
    """-> Farbe (n,n,3), ORM (n,n,3), Höhe (n,n) für die feine Struktur."""
    da = K['ort'][..., 3] > .5; P = K['ort'][da][:, :3].astype(np.float64); art = np.rint(K['art'][da][:, 0] * 32).astype(int); nr = np.rint(K['art'][da][:, 1] * 256).astype(int); par = K['par'][da][:, :2]; ru = K['rund'][da][:, 0]; N = K['objn'][da][:, :3] * 2 - 1
    f = K['ao'].shape[0]; y, x = np.nonzero(da); ao = np.clip(K['ao'][y * f // n, x * f // n], 0, 1); M = len(P); F = np.zeros((M, 3)); R = np.full(M, .8); E = np.zeros(M); H = np.zeros(M, np.float32); ist = lambda *a: np.isin(art, [matnr[q] for q in a if q in matnr])
    for m, i in matnr.items(): g = art == i; F[g], R[g], E[g] = GRUND[m]
    kante = weich(.505, .56, ru); tief = weich(.495, .44, ru); schatten = weich(.72, .18, ao); gross = wolke(P, 9, 3, 1)
    # ---- Papier: glatt, jede Faltfläche ein eigener Ton, breite Pinselzüge
    g = ist('papier', 'futter', 'rot', 'seiten'); p = P[g]; fl = rausch(np.rint(N[g] * 5) + 40, .77, 3) - .5; H[g] = .25 * wolke(p, 60, 3, 5) + .12 * rausch(p, 900, 6); F[g] = mische(F[g] * (1 + .05 * fl)[:, None], F[g] * hexf('DDC9CB'), .85 * weich(.42, -.30, N[g] @ np.array([.62, -.12, .70]) + .30 * fl))
    gl = [l for t in teile for l in t.gold]; g = ist('papier', 'rot', 'futter'); d = np.full(M, 9.); d[g] = abstand(P[g], gl, .012); gb = weich(.0030, .0021, d); F = mische(F, GOLD * (1.02 + .16 * (rausch(P, 500, 7) - .5))[:, None], gb); R = R + (.36 - R) * gb; E = E + (.85 - E) * gb; F = mische(F, F * .62, weich(.0052, .0030, d) * (1 - gb) * .45); H += gb * 2.2
    # ---- Stoffe: Köper- und Leinenbindung
    g = ist('hemd', 'hose', 'stoff', 'schuh'); p = P[g]; tw = np.sin((p[:, 0] * .6 + p[:, 1] * .8 + p[:, 2] * 1.25) * 1900); li = np.sin((p[:, 0] + p[:, 1]) * 1500) * np.sin(p[:, 2] * 1500); ho = ist('hose')[g]; b = np.where(ho, tw, li); H[g] = .8 * b + .8 * wolke(p, 70, 2, 4)
    F[g] = F[g] * (1 + .04 * b)[:, None]
    g = ist('leder', 'leder2', 'handschuh'); H[g] = .5 * wolke(P[g], 380, 2, 6)
    # ---- Metall: Bürststriche, dunkle Vertiefungen
    g = ist('messing', 'gold'); p = P[g]; bu = rausch(p * np.array([.12, 1, 1]), 900, 11); H[g] = 1.4 * bu; F[g] = F[g] * (.80 + .34 * bu)[:, None]; F[g] = mische(F[g], F[g] * .42, .8 * tief[g] + .35 * (wolke(p, 60, 2, 3) > .6)); F[g] = mische(F[g], GLUT, .55 * kante[g]); R[g] += .22 * (bu - .5)
    g = ist('sohle'); p = P[g]; F[g] = F[g] * (.92 + .22 * wolke(p, 60, 3, 2))[:, None]; H[g] = wolke(p, 200, 2, 5)
    # ---- Haare: Pinselzüge entlang der Strähne, matter Glanz als gemaltes Band
    g = ist('haar', 'weisshaar'); u, v = par[g].T; ws = ist('weisshaar')[g]; hat = u + v > 0; k = nr[g]; q = np.stack([v * 9 + k * 3.1, u * 1.3 + k * 1.7, k * .37], 1); zug = rausch(q, 3.2, 2) * .6 + rausch(q * np.array([2.7, 1, 1]), 3.2, 4) * .4; band = np.exp(-(((u + .10 * (zug - .5) - .40) / .13) ** 2)) + .45 * np.exp(-(((u - .74) / .07) ** 2)); H[g] = 2.6 * zug * hat
    c = np.where(ws[:, None], F[g] * (.78 + .34 * zug)[:, None], F[g] * (.78 + .45 * weich(.40, .60, zug))[:, None]); c = mische(c, np.where(ws[:, None], hexf('FFFFFF'), hexf('463C62')), .42 * weich(.58, .70, band * (.55 + .9 * zug)) * hat); c = np.where(ws[:, None], mische(c, hexf('8E7FB0'), .75 * weich(.40, .05, u + .35 * (zug - .5)) * hat), c); F[g] = c
    # ---- Gesicht und Haut
    g = ist('haut'); F[g], R[g], H[g] = haut(P[g], N[g], ao[g], nr[g], teile, mass, F[g]); g = ist('auge'); F[g], R[g] = augen(P[g], mass)
    # ---- gemeinsame Handschrift: gemaltes Licht mit Pinselkante, violette Schatten, Raster und Schraffur, Tusche in den Falten, warme Lichtkanten
    ha = ist('haut'); au = ist('auge'); me = ist('messing', 'gold') | (gb > .5); haa = ist('haar', 'weisshaar'); pap = ist('papier', 'seiten'); rest = ~(ha | au | me)
    L = np.where(haa[:, None], LICHT, np.array([.22, -.26, .60])); L = L / np.linalg.norm(L, axis=1)[:, None]; pin = rausch(P * np.array([1, 1, .28]) @ np.array([[.8, 0, .6], [0, 1, 0], [-.6, 0, .8]]), 60, 41) * .6 + rausch(P * np.array([1, 1, .22]), 170, 42) * .4 - .5; d = (N * L).sum(1) + .30 * pin + .42 * pap; dunkel = weich(.10, -.10, d); halb = weich(.52, .40, d)
    F = np.where(rest[:, None], F * (1 + .13 * pin)[:, None], F); st = np.where(pap, .75, np.where(haa, .35, .55)); F = mische(F, F * np.where(pap[:, None], hexf('C2B0D2'), hexf('8A74B0')), rest * st * np.maximum(dunkel, .30 * halb)); F = mische(F, F * mische(np.ones((M, 3)), VIO * 1.5, np.ones(M)), rest * np.where(pap, .62, .80) * weich(.50, .10, ao + .22 * pin))
    an = np.abs(N); q1 = np.where(an[:, 0] > an[:, 1], P[:, 1], P[:, 0]); q2 = np.where(an[:, 2] > .8, P[:, 1], P[:, 2]); a_, b_ = (q1 + q2) * .7071 / .0072, (q1 - q2) * .7071 / .0072; pk = np.hypot(a_ - np.rint(a_), b_ - np.rint(b_)); ton = np.maximum(dunkel * .7, weich(.75, .25, ao)) * weich(.35, .62, wolke(P, 7, 2, 44)); F = mische(F, F * VIO * 1.7, rest * ~haa * .55 * weich(.05, -.05, pk - .40 * np.sqrt(ton)) * (ton > .06))
    sch = q2 + q1 * .72 + .0016 * (rausch(P, 90, 15) - .5) * 2; linie = np.abs(((sch / .0085) % 1) - .5) < .10 + .10 * (rausch(P, 60, 16) - .5); F = mische(F, F * VIO * 1.3, rest * ~haa * .55 * linie * weich(.45, .15, ao))
    F = mische(F, F * TUSCHE * 1.6, rest * .85 * tief * weich(.30, .55, rausch(P, 26, 17) + .15)); F = mische(F, np.where(pap[:, None], hexf('FFFBF2'), np.clip(F * 1.7 + np.array([.10, .06, .07]), 0, 1)), rest * .70 * kante * weich(.30, .50, rausch(P, 34, 18) + .1)); R = R + .05 * rest * pin
    farbe = np.zeros((n, n, 3), np.float32); orm = np.ones((n, n, 3), np.float32); hoch = np.zeros((n, n), np.float32); farbe[da] = np.clip(F, 0, 1); orm[da] = np.stack([np.where(ist('auge'), 1., np.where(ha, .6, .35) + np.where(ha, .4, .65) * weich(.0, .75, ao)), np.clip(R, .08, 1), np.clip(E, 0, 1)], 1); hoch[da] = H; return farbe, orm, hoch, da


def haut(P, N, ao, nr, teile, mass, F):
    """Gemalte Haut. Gesicht in Koordinaten um die Augenmitte (x links, z hoch, in Metern)."""
    F = F.copy(); R = np.full(len(P), .56); H = .15 * wolke(P, 700, 2, 3); ge = nr == next(i for i, t in enumerate(teile) if t.name == 'gesicht'); Q = (P - mass['o']) @ mass['R'] + mass['ko']; e = mass['auge']; x, y, z = Q[:, 0], Q[:, 1] - e[1], Q[:, 2] - e[2]; ex = e[0]; ax = np.abs(x); U = np.stack([ax, z], 1); Us = np.stack([x, z], 1); vorn = weich(.055, .02, y)
    fl = lambda cx, cz, rx, rz: np.exp(-(((ax - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)); pin = rausch(P * np.array([1, 1, .35]), 210, 51) - .5; F *= (1 + .07 * pin)[:, None]; rot = hexf('C0694F'); gelb = hexf('DDB07E'); grau = hexf('8F7468')
    F = mische(F, gelb, .35 * ge * weich(.02, .06, z) * vorn); F = mische(F, rot, ge * vorn * (.34 * fl(.040, -.040, .022, .020) + .42 * fl(0, -.045, .014, .016) + .20 * fl(0, -.105, .02, .012))); ohr = ge * weich(mass['ohr'][0] - .016, mass['ohr'][0] - .002, ax) * (z > -.07) * (z < .05); F = mische(F, rot, .45 * ohr)
    # Bartschatten, Wangenhöhle, Kieferkante, Hals
    ba = ge * vorn * weich(-.045, -.075, z) * (1 - .9 * fl(0, -.074, .024, .010)) * weich(.004, .02, np.abs(z + .058) + .5 * ax + .006); F = mische(F, grau, .16 * ba); F = mische(F, F * np.array([.80, .70, .70]), ge * .42 * fl(.050, -.066, .015, .026)); F = mische(F, F * np.array([.78, .68, .70]), ge * .5 * weich(-.108, -.135, z))
    F = mische(F, np.clip(F * 1.10 + .02, 0, 1), ge * vorn * (.5 * fl(.044, -.022, .014, .008) + .5 * np.exp(-((x / .006) ** 2 + ((z + .012) / .026) ** 2)) + .3 * fl(0, .045, .03, .015)))
    # gemalte Ebenen: Licht von seiner linken Seite, Schatten mit weicher Pinselkante in Rotviolett
    L = np.array([.50, -.70, .42]); L = L / np.linalg.norm(L); d = N @ L + .07 * pin * ge * (z > -.10); s1 = weich(.40, .26, d); s2 = weich(.08, -.04, d); F = mische(F, F * hexf('DFA79C'), .42 * s1); F = mische(F, F * hexf('B07C98'), .46 * s2); F = mische(F, hexf('F6CFA2'), .45 * weich(.84, .93, d) * (1 - fl(.028, -.082, .009, .009))); F = mische(F, F * hexf('9A6690'), .38 * weich(.55, .20, ao))
    m, l = strichfeld(U, [(.060, -.022), (.048, -.036), (.036, -.058), (.031, -.074)], [.0006, .0040, .0036, .0004]); F = mische(F, F * hexf('C98C88'), .42 * ge * vorn * weich(-.0050, .0020, m + .0022 * pin))
    m, l = strichfeld(U, [(.0075, .006), (.0080, -.018), (.0125, -.034), (.0150, -.044)], [.0010, .0016, .0020, .0006]); F = mische(F, F * hexf('BE7A7C'), .62 * ge * vorn * weich(-.0012, .0008, m + .001 * pin)); m, l = strichfeld(Us, [(0, .010), (.0004, -.030)], [.0010, .0017]); F = mische(F, hexf('FBDCB4'), .55 * ge * vorn * weich(-.0012, .0004, m))
    # Augenhöhle, Augenringe, Lidstrich
    F = mische(F, hexf('9C5F55'), ge * vorn * (.20 * fl(ex, -.015, .017, .0062) + .40 * fl(ex, .013, .018, .0065) + .30 * fl(ex - .015, .002, .006, .010))); m, l = strichfeld(U, [(ex - .015, -.0125), (ex - .002, -.0185), (ex + .013, -.0165)], [.0008, .0011, .0004]); F = mische(F, hexf('8A5248'), .28 * ge * vorn * weich(-.0010, .0010, m))
    if 'lid' in mass: d = abstand(P, [mass['lid'][[i, i]] for i in range(len(mass['lid']))], .01); F = mische(F, hexf('1C1524'), .96 * ge * weich(.0032, .0018, d)); F = mische(F, hexf('7E4A42'), .45 * ge * weich(.0065, .0025, d))
    # Brauen aus einzelnen Haarstrichen
    for s in (1, -1):
        dz = .0012 if s > 0 else 0.; m, l = strichfeld(Us * np.array([s, 1]), [(ex - .0205, .0128 + dz), (ex - .007, .0178 + dz), (ex + .010, .0222 + dz), (ex + .0265, .0168 + dz)], [.0030, .0044, .0038, .0005]); hs = np.sin((ax * (1.0 + 1.6 * l) - z * (1.3 - 1.0 * l)) * 2600 + 5 * rausch(P, 330, 4)); de = weich(-.0016, .0012, m + .0006 * hs) * (.90 + .10 * (hs > -.2)) * weich(.0, .10, l + .04); F = mische(F, hexf('1D1728'), .96 * ge * vorn * (x * s > 0) * de); H += 2.5 * de * (hs > 0)
    # Lippen: zurückhaltend, mit dunkler Mundspalte
    li = mass.get('lippen'); 
    if li is not None: d = np.zeros(len(P)); d[ge] = li(P[ge]); F = mische(F, hexf('A9574F'), .80 * weich(.25, .75, d) * ge); F = mische(F, hexf('C78468'), .35 * weich(.5, .9, d) * weich(-.081, -.086, z) * ge); R -= .12 * weich(.4, .8, d)
    m, l = strichfeld(U, [(0, mass['mund']), (.014, mass['mund'] + .0006), (.0255, mass['mund'] - .0012)], [.0009, .0009, .0004]); F = mische(F, hexf('4E2624'), .75 * ge * vorn * weich(-.0008, .0006, m))
    # Narbe am Kinn, goldene Dimensionslinien an der linken Schläfe
    for li_, b in (([(-.020, -.101), (-.013, -.112), (-.008, -.124)], [.0004, .0011, .0003]), ([(-.0165, -.1065), (-.0115, -.1045)], [.0005, .0003])): m, l = strichfeld(Us, li_, b); F = mische(F, hexf('E0B092'), .7 * ge * weich(-.0006, .0004, m)); F = mische(F, hexf('8C4C40'), .5 * ge * weich(-.0022, -.0009, m) * weich(.0, -.0010, m)); H += -1 * ge * weich(-.0006, .0004, m)
    gold = np.zeros(len(P))
    for li_, b in (([(ex + .010, .0375), (ex + .022, .032), (ex + .027, .021), (ex + .041, .027), (ex + .052, .022)], [.0003, .0011, .0013, .0011, .0004]), ([(ex + .027, .021), (ex + .0325, .006), (ex + .028, -.010), (ex + .033, -.022)], [.0012, .0010, .0008, .0003]), ([(ex + .022, .032), (ex + .031, .044), (ex + .030, .055)], [.0010, .0008, .0003]), ([(ex + .041, .027), (ex + .047, .012)], [.0008, .0002])): m, l = strichfeld(Us, li_, b); gold = np.maximum(gold, weich(-.0005, .0004, m)); F = mische(F, F * np.array([.72, .55, .5]), .55 * ge * weich(-.0032, -.0006, m))
    gold = gold * ge * (y < .075); F = mische(F, GLUT, gold); R -= .25 * gold; H += 3 * gold; mass['goldhaut'] = gold
    # Hände: rötere Knöchel und Fingerspitzen
    ha = ~ge; F = mische(F, rot, .22 * ha * weich(.45, .65, wolke(P, 60, 2, 8))); F = mische(F, F * .82, .35 * ha * weich(.7, .3, ao)); g = ge * vorn; R = R + .10 * weich(.3, .7, wolke(P, 80, 2, 6)) - .10 * g * (np.exp(-((x / .012) ** 2 + ((z + .03) / .03) ** 2)) + fl(.04, -.02, .015, .01)); return F, R, H


def augen(P, mass):
    F = np.zeros((len(P), 3)); R = np.full(len(P), .14)
    for s, (c, b, r) in mass['augen'].items():
        g = np.linalg.norm(P - c, axis=1) < r * 1.35; d = P[g] - c; d /= np.linalg.norm(d, axis=1)[:, None]; w = np.arccos(np.clip(d @ b, -1, 1)); o = A3(0, 0, 1); u = np.cross(b, o); u /= np.linalg.norm(u); v = np.cross(u, b); X, Y = d @ u, d @ v; ph = np.arctan2(Y, X); ir = .46; t = w / ir
        f = np.tile(hexf('F4EDE6'), (len(d), 1)); f = mische(f, hexf('C99A8C'), .6 * weich(.6, 1.25, w)); f = mische(f, hexf('A995A8'), .50 * weich(.12, .45, Y)); fa = .5 + .5 * np.sin(ph * 34 + 3 * np.sin(ph * 7)); i = mische(np.tile(hexf('9A5F2E'), (len(d), 1)), hexf('3B2114'), weich(.45, 1.0, t)); i = mische(i, hexf('E0A04A'), .70 * fa * weich(1., .5, t) * weich(.35, .5, t) * weich(.15, -.3, Y)); i = mische(i, hexf('1E100C'), .7 * weich(-.05, .30, Y)); i = mische(i, hexf('120A0A'), weich(.80, .98, t)); i = mische(i, hexf('060405'), weich(.46, .38, t))
        f = mische(f, i, weich(1.05, .96, t)); f = mische(f, np.array([1., .98, .94]), weich(.10, .07, np.hypot(X + .15, Y - .16))); f = mische(f, hexf('D8C6B8'), .7 * weich(.055, .035, np.hypot(X - .14, Y + .15))); F[g] = f
    return F, R


A3 = lambda *v: np.array(v, float)


def normal_dazu(N, hoch, uvmass, staerke):
    """Feine Struktur (Höhe) in die gebackene Normal Map einrechnen."""
    dx = np.zeros_like(hoch); dy = np.zeros_like(hoch); dx[:, 1:-1] = (hoch[:, 2:] - hoch[:, :-2]) * .5; dy[1:-1] = (hoch[2:] - hoch[:-2]) * .5; v = N[..., :3] * 2 - 1; v = v.copy(); v[..., 0] -= dx * staerke; v[..., 1] -= dy * staerke; v /= np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6); return v * .5 + .5
