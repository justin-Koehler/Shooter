"""Chalks Hände, Ärmel und SCRIBBLER für die Ich-Sicht -> bemalt/chalk_ego.glb (mit gemalten Texturen).

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 chalk_ego.py [waffe] [rechts] [kreide] [dose] [+backen] [+bild]
Achsen: Waffe zeigt nach −y, oben z. Hand: Handgelenk im Ursprung, Finger −y, Handrücken +z, Daumen +x (rechte Hand).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector, Matrix, Euler
from gemeinsam import leeren
from skulptur import *
from held_koerper import Koerper, norm, normalen

T, P_, G, DUNKEL, GRAU, HELL, CREME, HAUT, STAHL = '1f8f88', 'd9447f', 'e9ad2a', '26233a', '4a4763', '8b8798', 'e4dbc6', '9a5a35', '8d93a3'
hier = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(hier, '..', '..', 'bemalt', 'chalk_ego.glb'); TMP = os.environ.get('SCHMIER', '/tmp/chalk'); os.makedirs(TMP, exist_ok=True)


# ---------------------------------------------------------------- SCRIBBLER
def waffe():
    L = []; f = lambda o, *a: L.append(farbe(o, *a))
    # Gehäuse: ein Keil mit abfallendem Heck, eigene Linie statt Kasten
    R = [(-.085, .012), (-.075, .058), (-.052, .070), (.070, .070), (.108, .058), (.150, .034), (.158, .012), (.140, -.004), (.062, -.012), (.030, -.026), (-.060, -.026)]
    f(profil('huelle', R, .064, .006, schmal=lambda y, z: .80 if z > .06 else .74 if z < -.01 else 1), DUNKEL, .52, .1, 1)
    # Seitenschalen, abgesetzt, mit schräger Fuge
    for s in (-1, 1):
        f(profil('schale', [(-.060, -.012), (-.066, .044), (-.040, .056), (.030, .056), (.012, .020), (-.004, -.012)], .010, .003, x=s * .034), CREME, .5, 0, 2)
        f(profil('schale2', [(.014, -.004), (.034, .044), (.060, .056), (.098, .046), (.136, .026), (.140, .010), (.060, -.002)], .009, .003, x=s * .034), GRAU, .5, .15, 3)
        f(profil('blitz', [(.040, .010), (.050, .034), (.094, .034), (.112, .022), (.104, .012)], .005, .0015, x=s * .0395), P_, .35, 0, 4)
        for y, z in ((-.052, .000), (-.048, .046), (.128, .017)): f(dreh('schraube', [(0, .0048), (.003, .0048), (.0042, .0036)], (s * .038, y, z), (s, 0, 0), 6), STAHL, .35, .8, 5)
        for i in range(4): f(profil('kieme', [(-.030 + i * .011, .000), (-.026 + i * .011, .016), (-.021 + i * .011, .016), (-.025 + i * .011, .000)], .004, .001, x=s * .0395), DUNKEL, .7, 0, 1)
    # Kopf und Düse: gestufter Kegel wie im Konzept
    f(dreh('hals', [(0, .031), (.012, .034), (.030, .034), (.036, .029), (.044, .029)], (0, -.080, .026)), GRAU, .4, .5, 3)
    for w in range(6): a = w * math.pi / 3; f(lege(profil('rippe', [(-.114, .026), (-.112, .034), (-.094, .037), (-.090, .026)], .010, .0015), Matrix.Translation((0, 0, .026)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((0, 0, -.026)) @ Matrix.Translation((0, 0, .000))), DUNKEL, .6, .1, 1)
    f(dreh('duese1', [(0, .030), (.006, .033), (.026, .031), (.030, .027)], (0, -.122, .026)), G, .38, 0, 6); f(dreh('ring', [(0, .024), (.008, .024)], (0, -.151, .026)), DUNKEL, .5, .2, 1); f(dreh('duese2', [(0, .025), (.004, .0265), (.020, .022), (.024, .018)], (0, -.158, .026)), G, .38, 0, 6); f(dreh('duese3', [(0, .015), (.012, .0125), (.013, .0085), (.004, .007)], (0, -.181, .026)), CREME, .45, 0, 2)
    # Schiene oben mit Drucktank, Ventil und Schlauch
    f(profil('schiene', [(-.050, .068), (-.044, .080), (.074, .080), (.086, .068)], .026, .003), GRAU, .4, .4, 3)
    f(dreh('tank', [(0, .006), (.004, .0155), (.012, .0185), (.084, .0185), (.092, .0155), (.096, .006)], (0, .072, .098)), STAHL, .28, .85, 5); f(dreh('tankband', [(0, .0205), (.012, .0205)], (0, .034, .098)), G, .4, 0, 6); f(dreh('tankband', [(0, .0205), (.008, .0205)], (0, -.004, .098)), DUNKEL, .5, .2, 1)
    f(dreh('ventil', [(0, .005), (.010, .005), (.011, .011), (.017, .011)], (0, .052, .114), (0, 0, 1), 8), P_, .4, 0, 4)
    f(rohr('schlauch', [(0, -.022, .098), (0, -.050, .104), (.006, -.082, .092), (.010, -.096, .066), (.004, -.098, .050)], .0062, 12), T, .35, 0, 7); f(dreh('muffe', [(0, .009), (.010, .009)], (0, -.018, .098)), DUNKEL, .5, .3, 1)
    # Heck: Regler mit Rillen
    f(dreh('heck', [(0, .020), (.010, .024), (.022, .024), (.028, .019)], (0, .150, .024), (0, 1, .0)), DUNKEL, .5, .2, 1); f(dreh('heckring', [(0, .0215), (.007, .0215)], (0, .176, .024), (0, 1, 0)), G, .4, 0, 6)
    # Griff: geschwungen, mit Gummipolster; Abzug und Bügel
    f(profil('griff', [(.046, -.010), (.050, -.040), (.064, -.090), (.076, -.128), (.084, -.136), (.114, -.130), (.116, -.118), (.106, -.080), (.100, -.040), (.108, -.006)], .036, .007, schmal=lambda y, z: 1 if -.1 < z < -.03 else .9), DUNKEL, .75, 0, 1)
    for i in range(5): f(profil('polster', [(.099 + i * .0024, -.036 - i * .017), (.110 + i * .0026, -.034 - i * .017), (.112 + i * .0026, -.046 - i * .017), (.101 + i * .0024, -.048 - i * .017)], .030, .002), GRAU, .85, 0, 3)
    f(profil('abzug', [(.022, -.022), (.026, -.040), (.018, -.056), (.026, -.056), (.036, -.040), (.036, -.022)], .010, .0025), G, .35, 0, 6); f(rohr('buegel', [(0, -.012, -.022), (0, -.010, -.052), (0, .004, -.070), (0, .036, -.074), (0, .058, -.062)], .0048, 10), GRAU, .4, .5, 3)
    # Halter für die Dose
    f(profil('halter', [(-.066, -.020), (-.066, -.044), (-.012, -.044), (-.012, -.020)], .050, .005), DUNKEL, .5, .2, 1); f(dreh('fassung', [(0, .031), (.012, .031), (.014, .027)], (0, -.040, -.038), (0, 0, -1)), GRAU, .4, .5, 3)
    return verbinde('waffe', L)


def dose():
    """Spraydose mit Farbfenster: oben Deckel, unten Boden. Das Glas und die Farbe darin setzt das Spiel ein."""
    L = []; f = lambda o, *a: L.append(farbe(o, *a)); z = -.052
    f(dreh('kappe', [(0, .012), (.004, .021), (.010, .0275), (.018, .0275)], (0, -.040, z), (0, 0, -1)), STAHL, .3, .85, 5); f(dreh('bund', [(0, .0285), (.008, .0285)], (0, -.040, z - .017), (0, 0, -1)), P_, .4, 0, 4)
    f(dreh('fuss', [(0, .0285), (.020, .0285), (.024, .025)], (0, -.040, z - .083), (0, 0, -1)), DUNKEL, .5, .2, 1); f(dreh('fussring', [(0, .0295), (.005, .0295)], (0, -.040, z - .080), (0, 0, -1)), G, .4, 0, 6)
    for w in (.4, 2.5, 4.6): f(lege(profil('steg', [(-.003, -.066), (-.003, 0), (.003, 0), (.003, -.066)], .004, .001), Matrix.Translation((0, -.040, z - .020)) @ Matrix.Rotation(w, 4, 'Z') @ Matrix.Translation((.0275, 0, 0))), STAHL, .35, .8, 5)
    f(lege(profil('schild', [(-.013, -.042), (-.013, 0), (.013, 0), (.013, -.042)], .002, .0006), Matrix.Translation((0, -.040, z - .030)) @ Matrix.Rotation(3.5, 4, 'Z') @ Matrix.Translation((.0278, 0, 0))), CREME, .7, 0, 2)
    return verbinde('dose', L)


# ---------------------------------------------------------------- Hände
def koerper():
    M = 'macrodetails/'; b = M + 'universal-male-young-'; z = {b + 'averagemuscle-averageweight': .5, b + 'maxmuscle-minweight': .3, b + 'averagemuscle-minweight': .2, M + 'african-male-young': 1}
    return Koerper(z, 1.80, kopf=1.0)


#            Zeige-, Mittel-, Ring-, kleiner Finger (Grund, Mitte, Spitze); Daumen; Spreizung
HALTUNG = dict(griff=([(34, 40, 18), (58, 74, 36), (62, 76, 38), (66, 76, 38)], (22, 22, 30), 1), kreide=([(38, 48, 26), (48, 54, 30), (64, 74, 40), (70, 80, 42)], (18, 30, 34), 2), dose=([(40, 46, 22), (42, 46, 24), (44, 48, 24), (46, 50, 26)], (2, 22, 24), 4))


def hand(h, stufen=2):
    k = koerper(); K = k.kopf; f, d, sp = HALTUNG[h]; r = norm(K['middle_01_r'] - K['hand_r']); q = norm(K['index_01_r'] - K['pinky_01_r']); n = -norm(np.cross(q, r)); k.hand('r', r, n, f, d, sp)
    W = K['hand_r']; b = r; n = norm(k.hr - b * b.dot(k.hr)); s = np.cross(n, b); M = np.stack([s, -b, n]); mass = 1.10
    P = ((k.verform(k.V) - k.ort['hand_r']) @ M.T) * mass; ell = (K['lowerarm_r'] - W) @ M.T * mass; J = {x: ((k.mit(x, k.ende[x]) - k.ort['hand_r']) @ M.T) * mass for x in k.namen if x.endswith('_r')}
    gew = lambda *N: sum(k.W[:, k.namen.index(x)] for x in N); fi = [x for x in k.namen if x.endswith('_r') and x[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; arm = gew('hand_r', 'lowerarm_r', *fi); fern = gew(*[x for x in fi if '_02_' in x or '_03_' in x]); ruhe = ((k.V - W) @ M.T) * mass
    drin = (arm > .5) & (ruhe[:, 1] < .19); F = [x for x in k.F['body'] if all(drin[i] for i in x)]; ix = sorted({i for x in F for i in x}); m = {v: i for i, v in enumerate(ix)}; F = [[m[i] for i in x] for x in F]
    def fein(V):
        o = netz('t', V[ix], F); s = o.modifiers.new('s', 'SUBSURF'); s.levels = stufen; s.boundary_smooth = 'PRESERVE_CORNERS'; fest(o); p = np.array([v.co[:] for v in o.data.vertices]); fl = [tuple(x.vertices) for x in o.data.polygons]; bpy.data.objects.remove(o); return p, fl
    p, fl = fein(P); rr, _ = fein(ruhe); g, _ = fein(np.stack([fern, fern * 0, fern * 0], 1)); return p, rr, g[:, 0], fl, ell, J


def arm(h):
    """Haut, Handschuh ohne Fingerkuppen, Stulpe mit Riemen, Kreidehalter, Bündchen, Ärmel."""
    p, ruhe, fern, F, ell, J = hand(h); T3 = np.array([t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]); n = normalen(p, T3); L = []; links = h != 'griff'
    hand_ = (fern < .60) & (ruhe[:, 1] < .052); sicht = ~(hand_ & (fern < .42) & (ruhe[:, 1] < .040)) & (p @ (ell / np.linalg.norm(ell)) < .150); Fs = [f for f in F if any(sicht[i] for i in f)]; be = sorted({i for f in Fs for i in f}); m = {v: i for i, v in enumerate(be)}; haut = netz('haut', p[be], [[m[i] for i in f] for f in Fs]); L.append(farbe(haut, HAUT, .55, 0, 10))
    # Handschuh: Hülle mit Wulst am Rand; Polster auf den Knöcheln
    Fh = [f for f in F if all(hand_[i] for i in f)]; be = sorted({i for f in Fh for i in f}); m = {v: i for i, v in enumerate(be)}; hs = netz('handschuh', p[be] + n[be] * .0042, [[m[i] for i in f] for f in Fh]); s = hs.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0040; s.offset = -1; s.use_rim_only = True; b = hs.modifiers.new('b', 'BEVEL'); b.width = .0009; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = 1; fest(hs); L.append(farbe(hs, DUNKEL, .72, 0, 11))
    rueck = (n[:, 2] > .55) & (ruhe[:, 1] < -.030) & (ruhe[:, 1] > -.078) & (np.abs(ruhe[:, 0]) < .034) & hand_; Fr = [f for f in F if all(rueck[i] for i in f)]
    if Fr:
        be = sorted({i for f in Fr for i in f}); m = {v: i for i, v in enumerate(be)}; pl = netz('polster', p[be] + n[be] * .0040, [[m[i] for i in f] for f in Fr]); s = pl.modifiers.new('g', 'SMOOTH'); s.iterations = 6; s = pl.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0045; s.offset = 1; s.use_rim_only = False; b = pl.modifiers.new('b', 'BEVEL'); b.width = .0016; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .9; fest(pl); L.append(farbe(pl, G, .5, 0, 6))
    d = ell / np.linalg.norm(ell); al = lambda t: d * t
    def band(name, t0, t1, r0, r1, wulst, hexf, rauh, nr, falten=()):
        o = faltenrohr(name, [al(t0), al((t0 + t1) / 2), al(t1)], lambda t: (r0 + (r1 - r0) * t) * 1 + wulst * (1 - abs(2 * t - 1) ** 6), falten, 64, 24, innen=.004); L.append(farbe(o, hexf, rauh, 0, nr)); return o
    q = .92   # Handgelenk ist breiter als dick
    for args in ((('stulpe', .004, .052, .0305, .0335, .003, DUNKEL, .75, 11)), ('riemen', .016, .036, .0325, .0338, .0036, GRAU, .6, 3)):
        o = band(*args); lege(o, Matrix.Diagonal((1.12, 1, .90, 1)))
    f = lambda o, *a: L.append(farbe(o, *a))
    f(lege(profil('schnalle', [(-.009, -.0015), (-.009, .004), (.009, .004), (.009, -.0015)], .016, .0015), Matrix.Translation(al(.026)) @ Matrix.Translation((.012, 0, .0325))), STAHL, .35, .8, 5)
    # Kreide am Handgelenk: drei Stifte in Schlaufen
    if links:
        f(lege(profil('koecher', [(-.016, 0), (-.016, .008), (.016, .008), (.016, 0)], .050, .002), Matrix.Translation(al(.070)) @ Matrix.Translation((0, 0, .0315))), DUNKEL, .8, 0, 11); lauf = band('kbund', .060, .080, .036, .037, .002, DUNKEL, .8, 11); lege(lauf, Matrix.Diagonal((1.06, 1, .94, 1)))
        for i, c in enumerate((T, P_, G)): x = (i - 1) * .0155; f(dreh('kreide', [(0, .0058), (.002, .0068), (.052, .0068), (.056, .0048)], tuple(al(.098 - i * .004) + A(x, 0, .0445 - abs(i - 1) * .002)), tuple(-d), 14), c, .95, 0, 12); f(rohr('schlaufe', [tuple(al(.070) + A(x - .008, 0, .037)), tuple(al(.070) + A(x - .008, 0, .053 - abs(i - 1) * .002)), tuple(al(.070) + A(x + .008, 0, .053 - abs(i - 1) * .002)), tuple(al(.070) + A(x + .008, 0, .037))], .0024, 8), GRAU, .8, 0, 3)
    # Bündchen und hochgeschobener Ärmel in Bäuschen
    bu = faltenrohr('buendchen', [al(.126), al(.150), al(.172)], lambda t: .0455 + .0035 * math.sin(t * math.pi), [(.5, i * 9, 3.2, .62, .0017, 0) for i in range(40)], 240, 30, innen=.008); f(bu, DUNKEL, .85, 0, 13)
    kn = A(0, 0, -.012); aer = faltenrohr('aermel', [al(.158), al(.23) + kn, al(.33) + kn, al(.46)], lambda t: .046 + .034 * min(1, t / .16) ** .6 + .010 * t, [(.10, 60, 130, .085, .017, .02), (.13, 240, 110, .09, .019, -.03), (.25, 110, 95, .085, .016, .05), (.28, 290, 120, .10, .017, -.03), (.40, 30, 85, .09, .015, .06), (.43, 190, 100, .10, .017, -.05), (.57, 100, 100, .11, .013, .04), (.60, 280, 95, .11, .015, -.05), (.76, 10, 120, .13, .012, .03), (.80, 180, 100, .13, .011, .04)], 170, 190, saat=4 if links else 9)
    klare_falten(aer, 2, .42, 6); f(aer, T if links else CREME, .82, 0, 14 if links else 15); naht = faltenrohr('kante', [al(.160), al(.166)], lambda t: .0520, [], 60, 6); f(naht, T if links else CREME, .8, 0, 14); lay = verbinde(h, L); lay['J'] = {x: list(v) for x, v in J.items()}; return lay, d


def kreide_in(o):
    """Kreidestift zwischen Daumen und Zeigefinger. -> Spitze"""
    J = {x: A(*v) for x, v in o['J'].items()}; a = (J['thumb_03_r'] + J['index_03_r']) / 2; m = (J['index_02_r'] + J['thumb_02_r']) / 2 * .5 + J['index_01_r'] * .5; r = norm(a - m); q = dreh('stift', [(0, .0075), (.002, .0088), (.066, .0088), (.072, .0068), (.0745, .0035)], tuple(a - r * .046), tuple(r), 18); farbe(q, T, .95, 0, 12); return q, a + r * .0285


def abbild(u, v, n, von, nach):
    """Matrix: Achsen der Hand (x, y, z) -> (u, v, n), Punkt von -> nach."""
    M = Matrix((tuple(u), tuple(v), tuple(n))).transposed().to_4x4(); return Matrix.Translation(Vector(nach)) @ M @ Matrix.Translation(-Vector(von))


# ---------------------------------------------------------------- Malen
def aufkleber():
    """Krone und Doodle-Gesicht als Maskenbilder (weiß auf schwarz)."""
    from PIL import Image, ImageDraw, ImageFilter
    def zug(d, P, w): d.line(P, fill=255, width=w, joint='curve'); [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255) for x, y in P]
    k = Image.new('L', (256, 256)); d = ImageDraw.Draw(k); zug(d, [(48, 190), (30, 84), (86, 134), (130, 52), (168, 134), (228, 92), (206, 192), (48, 190)], 17); zug(d, [(62, 218), (200, 222)], 12)
    g = Image.new('L', (256, 256)); d = ImageDraw.Draw(g); zug(d, [(30, 60), (104, 104)], 18); zug(d, [(226, 52), (150, 104)], 18); d.ellipse((66, 104, 92, 130), fill=255); d.ellipse((164, 104, 184, 124), fill=255); zug(d, [(24, 146), (76, 164), (130, 168), (186, 160), (234, 136), (206, 206), (130, 234), (54, 212), (24, 146)], 13); [zug(d, [(x, 164), (x + 2, 224)], 9) for x in (74, 110, 148, 186)]
    return [np.asarray(x.filter(ImageFilter.GaussianBlur(1.2)), 'f')[::-1] / 255 for x in (k, g)]


def stempel(bild, a, b, ca, cb, gross, dreh_=0):
    """Maskenbild an den Koordinaten a, b (Meter) auflegen."""
    c, s = math.cos(dreh_), math.sin(dreh_); x, y = (a - ca) / gross, (b - cb) / gross; x, y = x * c + y * s, -x * s + y * c; i, j = ((x + .5) * 256).astype(int), ((y + .5) * 256).astype(int); ok = (i >= 0) & (i < 256) & (j >= 0) & (j < 256); return np.where(ok, bild[np.clip(j, 0, 255), np.clip(i, 0, 255)], 0)


def male(K, Pf, saat, achse=None, kreide_hand=False):
    """Farbe, Rauheit und Höhe je Texel. Pf = Lage im Teilraum (vor dem Verdrehen)."""
    P, N, ao, ka, c = Pf, K['normale'], K['ao'][..., 0], K['kante'][..., 0], K['grund'].copy(); rauh, met, nr = K['stoff'][..., 0].copy(), K['stoff'][..., 1].copy(), np.rint(K['stoff'][..., 2] * 32).astype(int); ist = lambda *z: np.isin(nr, z)
    n1, n2, n3 = rauschen(P, 22, saat), rauschen(P, 90, saat + 1), rauschen(P, 420, saat + 2, 2); h = np.zeros_like(rauh); f = lambda x: lin(x)[None, None]; krone, doodle = aufkleber()
    c *= (.86 + .28 * n1)[..., None]
    lack = ist(1, 2, 3, 4, 6, 7); kratz = stufe(.60, .68, ka + .10 * (n2 - .5)) * lack; c = misch(c, c * .35 + .34, kratz * .75); rauh = rauh + (n1 - .5) * .22 + kratz * .1; met = np.where(lack, met + kratz * .25, met)
    m = stufe(.62, .66, n2) * stufe(.52, .6, n1) * lack; c = misch(c, c * .72, m * .6); rauh += m * .15                              # Schrammen und Schmutz
    # Materialtiefe: feiner Orangenhaut-Lack, gebürstete Kanten bis aufs Metall, eingetrocknete Farbe mit dickem Rand, Läufer, Fingerspuren
    h += lack * (rauschen(P, 700, saat + 7, 2) * .7 + rauschen(P * A(1, .12, 1), 500, saat + 8, 2) * .5); blank = stufe(.66, .74, ka + .16 * (rauschen(P, 160, saat + 9, 2) - .5)) * lack; c = misch(c, f('#a9a3b8') * (.7 + .5 * n3[..., None]), blank * .85); met = np.maximum(met, blank * .75); rauh = np.where(blank > .5, .34, rauh); h -= blank * 1.2
    vorn_ = np.clip((.02 - P[..., 1]) / .16, 0, 1); wolk = rauschen(P, 34, saat + 10, 3); c = misch(c, f('#4b4688'), lack * ist(1, 3, 4) * stufe(.45, .75, wolk) * .28)
    for q, (hx, sk, gr_) in enumerate(((T, 46, .70), (P_, 58, .705), (G, 74, .715), (P_, 150, .755), (T, 170, .76), (CREME, 210, .775))):
        x = rauschen(P + 2.7 * q + 1.3, sk, 70 + q, 2) + .05 * (rauschen(P, 300, 80 + q, 2) - .5) + .20 * vorn_ - .12; lf = rauschen(P * A(1, 1, .16) + 1.9 * q, sk * 2.2, 90 + q, 2) + .18 * vorn_ - .11; fl = np.maximum(stufe(gr_, gr_ + .012, x), stufe(gr_ + .045, gr_ + .06, lf)) * lack * ~ist(2)
        rn = stufe(gr_ - .014, gr_ - .004, x) * lack * ~ist(2) * (1 - fl); c = misch(c, c * .45, rn * .8); c = misch(c, f(hx) * (.82 + .3 * n3[..., None]), fl * .96); rauh = np.where(fl > .5, .30 + .25 * n2, rauh); met = met * (1 - fl); h += fl * 3.2 + stufe(gr_ + .012, gr_ + .03, x) * fl * -1.2
    if ist(2).any():
        for s in (-1, 1):
            se = ist(2) & (N[..., 0] * s > .5); c = misch(c, f('#1d9b92'), stempel(doodle, P[..., 1] * -s, P[..., 2], .020 * -s * -1 * -1 if False else -.026 * -s, .028, .046, .06) * se * .95)
            c = misch(c, f(P_), stempel(krone, P[..., 1] * -s, P[..., 2], -.026 * -s, .047, .020, -.1) * se * .95)
    if ist(6).any(): kl = stufe(.56, .60, n2 * .6 + n1 * .5) * ist(6, 2) * (P[..., 1] < -.10); c = misch(c, np.where((n1 > .52)[..., None], f(P_), f(T)), kl * .9)
    haut = ist(10)
    if haut.any():
        c = misch(c, f('#c98a62'), haut * stufe(-.1, -.75, N[..., 2]) * .55); c = misch(c, f('#6f3a22'), haut * stufe(.45, .7, 1 - ao) * .5); c = misch(c, f('#b06040'), haut * stufe(.5, .7, n1) * .30); rauh = np.where(haut, .50 + .15 * n1, rauh); h += haut * (n3 * .5 + rauschen(P * A(1, .35, 1), 600, 5, 1) * .3)
        st = stufe(.545, .60, n2 * .55 + n1 * .45) * haut * (P[..., 1] < -.075); c = misch(c, np.where((n1 > .5)[..., None], f(T), f(P_)) * 1.05, st * (.85 if kreide_hand else .45)); rauh = np.where(st > .5, .95, rauh)
    leder = ist(11)
    if leder.any():
        c = misch(c, c * 1.9 + .012, leder * stufe(.52, .64, ka + .08 * (n2 - .5)) * .6); h += leder * (rauschen(P, 260, 8, 2) * 1.0 + n3 * .4); naht = leder * (np.abs(np.abs(P[..., 0]) - .0185) < .0007) * (N[..., 2] > .3) * (np.sin(P[..., 1] * 2300) > -.2); c = misch(c, f('#8f8aa6'), naht * .8); h += naht * 2
        for q, (hx, sk) in enumerate(((T, 34), (P_, 29), (G, 40))): x = rauschen(P + q * 3.1, sk, 20 + q); z = rauschen(P, 240, 30 + q, 2); mk = leder * stufe(.70, .73, x + .12 * (z - .5)) * stufe(.34, .44, rauschen(P * A(1, .22, 1), 210, 44 + q, 2)); c = misch(c, f(hx), mk * .85); rauh = np.where(mk > .5, .7 + .2 * z, rauh); h += mk * 1.2
    if ist(12).any(): k = ist(12); c = misch(c, c * .7 + .25, k * stufe(.5, .7, rauschen(P, 1100, 9, 2)) * .35); h += k * n3 * 1.4
    if ist(13).any(): k = ist(13); c = misch(c, c * 1.8 + .01, k * stufe(.5, .62, ka) * .5); h += k * n3
    aer = ist(14, 15)
    if aer.any():
        t = P @ achse; q = np.cross(achse, A(0, 0, 1)); w = np.arctan2(P @ np.cross(achse, q), P @ q); fas = rauschen(np.stack([t * .16, w * .045, w * 0], -1), 120, 40, 3); grob = rauschen(np.stack([t, w * .05, w * 0], -1), 14, 41, 3)
        c = misch(c, f('#2aa79d'), ist(14) * stufe(.5, .66, ka) * .35); c = misch(c, f('#14645f'), ist(14) * stufe(.52, .60, fas * .5 + grob * .5) * .22)
        if ist(15).any():                                                    # bemalter Ärmel: Creme am Bund, dann Gelb, Pink, oben Türkis, mit trockenem Pinsel übereinander
            k = ist(15)
            for hx, a0, s0 in ((G, .225, 1.3), (P_, .268, 2.6), (T, .345, 4.1)): x = t + .055 * np.sin(w * 1 + s0) + .10 * (grob - .5) + .055 * (fas - .5); mk = k * stufe(a0 - .004, a0 + .004, x) * stufe(.30, .37, fas + .5 * stufe(a0, a0 + .05, x)); c = misch(c, f(hx) * (.9 + .25 * fas[..., None]), mk)
            for hx, sd in ((P_, 50), (T, 51)): x = rauschen(P, 30, sd); mk = k * stufe(.77, .785, x + .05 * (n2 - .5)); c = misch(c, f(hx), mk * .9)
        else:
            mk = stempel(krone, w * .07, t, 1.75 * .07 if False else .075, .300, .070, .15) * ist(14); c = misch(c, f(G), mk * .92 * stufe(.3, .42, n3 + .15)); x = rauschen(P, 32, 60); mk = ist(14) * stufe(.785, .80, x + .05 * (n2 - .5)); c = misch(c, f(P_), mk * .9)
        web = .5 + .25 * np.sin(t * 5200) + .25 * np.sin(w * 420); h += aer * web * .5; na = aer * (np.abs(((w - 2.4 + math.pi) % (2 * math.pi)) - math.pi) < .012); c = misch(c, c * .45, na); h -= na * 2; st = aer * (np.abs(np.abs(((w - 2.4 + math.pi) % (2 * math.pi)) - math.pi) - .045) < .010) * (np.sin(t * 1500) > -.3); c = misch(c, c * 1.5 + .06, st * .7); h += st * 2
    # Schatten malen: violett in den Tiefen, darin feine Comic-Schraffur; Kanten eine Spur heller
    tief = 1 - ao; c = misch(c, c * np.array([.44, .36, .62])[None, None], stufe(.12, .75, tief) * .9); sch = stufe(.30, .55, tief) * (np.sin((P[..., 0] * .7 + P[..., 1] + P[..., 2] * .8) * 1500) > .35); c = misch(c, c * .62, sch * .55); c = misch(c, c * 1.35 + .01, stufe(.53, .60, ka) * .25)
    return np.clip(c, 0, 1), np.clip(rauh, .12, 1), np.clip(met, 0, 1), h


def fertig(name, hoch, n, gr, rueck, saat, **kw):
    """Leichtes Netz, UV, backen, malen -> Objekt mit Bildmaterial. rueck: Matrix aus der Endlage zurück in den Malraum."""
    hoch.name = 'quelle_'; tief = kopie(hoch, name); leicht(tief, n); uv(tief); K = backe(tief, hoch, gr, .008); R = np.array(rueck); L = K['lage'] @ R[:3, :3].T + R[:3, 3]; K['normale'] = K['normale'] @ np.linalg.inv(R[:3, :3])
    K['normale'] /= np.linalg.norm(K['normale'], axis=-1, keepdims=True) + 1e-9; c, r, m, h = male(K, L, saat, **kw); mk = K['maske']; tn = hoehe_auf_normale(K['tn'], fuelle(h, mk), .11); F = lambda x: fuelle(x, mk); p = lambda x: os.path.join(TMP, name + x + '.webp'); mat = material('fertig_' + name, als_bild(name + '_f', F(c), p('_f')), als_bild(name + '_o', F(np.stack([K['ao'][..., 0], r, m], -1)), p('_o'), True, guete=80), als_bild(name + '_n', F(tn), p('_n'), True, guete=90))
    tief.data.materials.clear(); tief.data.materials.append(mat); [tief.data.attributes.remove(tief.data.attributes[a]) for a in ('grund', 'stoff') if a in tief.data.attributes]; hoch.hide_render = True; bpy.data.objects.remove(hoch); print(name, 'Dreiecke', dreiecke(tief)); return tief


def baue(was):
    """Ein Teil fertig in seiner Endlage."""
    E = Matrix.Identity(4)
    if was == 'waffe': return [fertig('waffe', waffe(), 9000, 1024, E, 1)]
    if was == 'dose': return [fertig('dose', dose(), 1500, 512, E, 2)]
    if was == 'arm_r':
        o, d = arm('griff'); w = math.radians(-9); v = A(-.10, math.cos(w), math.sin(w)); v /= np.linalg.norm(v); u = A(0, -math.sin(w), math.cos(w)); u -= v * v.dot(u); u /= np.linalg.norm(u); M = abbild(u, v, np.cross(u, v), (0, -.076, -.030), (0, .084, -.062)); lege(o, M); return [fertig('arm_r', o, 9000, 1024, M.inverted(), 3, achse=d)]
    if was == 'arm_l':
        o, d = arm('kreide'); q, sp = kreide_in(o); o = verbinde('hoch', [o, q]); v = A(.50, .66, -.56); v /= np.linalg.norm(v); n = A(.80, .20, .42); n -= v * v.dot(n); n /= np.linalg.norm(n); M = abbild(-np.cross(v, n), v, n, sp, (0, 0, 0)); lege(o, M); return [fertig('arm_l', o, 9500, 1024, M.inverted(), 4, achse=d, kreide_hand=True)]
    if was == 'arm_ld':
        o, d = arm('dose'); v = A(.74, .62, -.26); v /= np.linalg.norm(v); u = A(0, 0, 1) - v * v[2]; u /= np.linalg.norm(u); M = abbild(u, v, -np.cross(u, v), (0, -.078, -.046), (0, -.040, -.100)); lege(o, M); return [fertig('arm_ld', o, 8000, 1024, M.inverted(), 4, achse=d)]


def zeig(objs, ort, name, richtungen, gr=(560, 480)):
    from held_studio import studio, foto
    m = bpy.data.materials.new('schau'); m.use_nodes = True; t = m.node_tree; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'grund'; t.links.new(a.outputs[0], t.nodes['Principled BSDF'].inputs[0]); b = t.nodes.new('ShaderNodeAttribute'); b.attribute_name = 'stoff'; s = t.nodes.new('ShaderNodeSeparateColor'); t.links.new(b.outputs[0], s.inputs[0]); t.links.new(s.outputs[0], t.nodes['Principled BSDF'].inputs['Roughness']); t.links.new(s.outputs[1], t.nodes['Principled BSDF'].inputs['Metallic'])
    for o in objs:
        if not o.data.materials or not o.data.materials[0].name.startswith('fertig'): o.data.materials.clear(); o.data.materials.append(m)
        o.location.z += 1.2
    studio('b9aab0', (1, .82, .62), (.75, .8, 1), kraft=.42, umgebung=.45)
    for i, r in enumerate(richtungen): foto('%s/%s_%d.png' % (TMP, name, i), (ort[0], ort[1], ort[2] + 1.2), r[:3], 1.6, 150 if len(r) < 4 else r[3], gr, 10)


if __name__ == '__main__':
    a = sys.argv[1:]; leeren()
    if '+glb' in a:                                       # Teile einzeln bauen (auch nebeneinander), +zusammen macht daraus eine Datei
        for w in a[:-1]:
            O = baue(w); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(TMP, w + '.blend'), compress=False)
        sys.exit()
    if '+zusammen' in a or '+schau' in a:
        O = []
        for w in ('waffe', 'dose', 'arm_r', 'arm_l', 'arm_ld'):
            with bpy.data.libraries.load(os.path.join(TMP, w + '.blend')) as (v, z): z.objects = [x for x in v.objects if x == w]
            for o in z.objects: bpy.context.scene.collection.objects.link(o); O.append(o)
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]
        if '+zusammen' in a: bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_animations=False, export_image_format='WEBP', export_image_quality=88, export_tangents=False); print(os.path.getsize(ZIEL)); sys.exit()
        D = {o.name: o for o in O}; D['arm_l'].location = (.16, -.12, .10); D['arm_ld'].hide_render = True; zeig(O, (0, .0, .0), 'ego', [(-1, .15, .35, 90), (.12, 1, .42, 60), (.95, .55, .5, 80), (1, -.3, -.1, 110)], (900, 700)); sys.exit()
    if 'waffe' in a: w = waffe(); d = dose(); print('Dreiecke', dreiecke(w), dreiecke(d)); zeig([w, d], (0, 0, .0), 'waffe', [(-1, -.35, .35), (-.75, .8, .55), (1, -.2, .2)], (760, 520))
    for h in ('griff', 'kreide', 'dose'):
        if h in a:
            o, d = arm(h); print(h, 'Dreiecke', dreiecke(o)); X = [o]
            if h == 'kreide': X.append(kreide_in(o)[0])
            if h == 'griff': X.append(lege(dreh('probe', [(0, .018), (.12, .018)], (-.05, -.075, -.030), (1, 0, 0)))); farbe(X[-1], G)
            if h == 'dose': X.append(lege(dreh('probe', [(0, .028), (.10, .028)], (-.05, -.075, -.045), (1, 0, 0)))); farbe(X[-1], P_)
            zeig(X, (0, .06, 0), h, [(.3, -.5, 1, 105), (1, -.4, .1, 105), (-.6, -.4, -.7, 105)])
