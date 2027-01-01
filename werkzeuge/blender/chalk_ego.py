"""Chalks Hände, Ärmel und Spraydose für die Ich-Sicht -> bemalt/chalk_ego.glb (mit gemalten Texturen).

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 chalk_ego.py sprueh|kreide (Probebild) oder dose|arm_r|arm_l +glb, danach +zusammen
Achsen: die Dose sprüht nach −y, oben z. Hand: Handgelenk im Ursprung, Finger −y, Handrücken +z, Daumen +x (rechte Hand).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector, Matrix, Euler
from gemeinsam import leeren
from skulptur import *
from held_koerper import Koerper, norm, normalen, drehmatrix

VIOLETT, T, P_, G, DUNKEL, GRAU, HELL, CREME, HAUT, STAHL = '45327a', '1f8f88', 'd9447f', 'e9ad2a', '26233a', '4a4763', '8b8798', 'e4dbc6', '9a5a35', '8d93a3'
hier = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(hier, '..', '..', 'bemalt', 'chalk_ego.glb'); TMP = os.environ.get('SCHMIER', '/tmp/chalk'); os.makedirs(TMP, exist_ok=True)


# ---------------------------------------------------------------- Spraydose (steht im Ursprung auf dem Boden, Achse z, sprüht nach −y)
FENSTER = (.0215, .1175); KOPF = .160; OEFFNUNG = (0, -.0205, KOPF + .0085); RADIUS = .0300   # Sichtfenster (Unterkante, Höhe), Auflage des Sprühkopfs, Austritt der Farbe


VORN = math.pi - .6   # Mitte der Skizzen (Winkel wie im Spiel: 0 = Sprührichtung, π = zum Spieler); w = Winkel daneben, links ist −


def am_mantel(w, y, r): a = VORN + w; return (math.sin(a) * r, -math.cos(a) * r, y)


def blech(name, zug, breit, r, dick, n=24):
    """Streifen auf dem Mantel entlang zug = [(Winkel, Höhe)], breit in Metern."""
    Z = np.array(zug, float); t = np.linspace(0, 1, n); u = np.linspace(0, 1, len(Z)); w, y = np.interp(t, u, Z[:, 0]), np.interp(t, u, Z[:, 1]); d = np.stack([np.gradient(w) * r, np.gradient(y)], 1); d /= np.linalg.norm(d, axis=1, keepdims=True); V = [am_mantel(w[i] - s * d[i, 1] * breit / 2 / r, y[i] + s * d[i, 0] * breit / 2, r) for i in range(n) for s in (-1, 0, 1)]
    o = netz(name, np.array(V), [(i * 3 + k, i * 3 + 3 + k, i * 3 + 4 + k, i * 3 + 1 + k) for i in range(n - 1) for k in (0, 1)]); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dick; s.offset = 0; fest(o); return o


# Kante des Gehäuses über und unter den Fenstern: (Winkel, Höhe). Wo beide gleich sind, steht ein Steg.
UNTEN = [(-math.pi, .078), (-2.35, .078), (-2.25, .030), (-1.62, .030), (-1.54, .0705), (-1.14, .0705), (-1.06, .050), (-.62, .0245), (.60, .0245), (.92, .038), (1.12, .038), (1.20, .0705), (1.76, .0705), (1.84, .030), (2.25, .030), (2.35, .078), (math.pi, .078)]
OBEN_ = [(-math.pi, .112), (-1.62, .112), (-1.54, .0705), (-1.14, .0705), (-1.06, .106), (-.88, .1150), (.70, .1150), (.98, .110), (1.12, .104), (1.20, .0705), (1.76, .0705), (1.84, .112), (math.pi, .112)]


def dose():
    """Selbst gebaut: durchsichtige Dose in einem violetten Blechgehäuse mit schiefen Fenstern, Schrauben, Flicken und Draht. Glas, Skizzen, Krone und Radiergummi setzt das Spiel dazu (quelle/chalkdose.js)."""
    L = []; f = lambda o, *a: L.append(farbe(o, *a)); Z = (0, 0, 1); O = (0, 0, 0); r = RADIUS; u, h = FENSTER; o_ = u + h; d = lambda n, P, *a: f(dreh(n, P, O, Z), *a)
    d('fuss', [(0, r - .002), (.003, r + .0026), (.010, r + .0026), (.012, r + .0014), (u + .001, r + .0014)], VIOLETT, .5, .35, 1); d('fussring', [(.0125, r + .0042), (.0195, r + .0042)], G, .4, .3, 6)
    w = np.unique(np.concatenate([np.linspace(-math.pi, math.pi, 97), [x for x, _ in UNTEN + OBEN_]])); n = len(w); lo, hi = (np.interp(w, *zip(*K)) for K in (UNTEN, OBEN_))
    for name, a, b in (('unten', np.full(n, u - .001), lo), ('oben', hi, np.full(n, .1405))):
        o = netz(name, np.array([am_mantel(w[i], a[i] + (b[i] - a[i]) * k / 3, r + .0004) for i in range(n) for k in range(4)]), [(i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k) for i in range(n - 1) for k in range(3)]); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0026; s.offset = 1; bpy.context.view_layer.objects.active = o
        b_ = o.modifiers.new('b', 'BEVEL'); b_.width = .0007; b_.segments = 2; b_.limit_method = 'ANGLE'; b_.angle_limit = 1; fest(o)
        if sum((A(*o.data.polygons[0].normal)) * A(*o.data.polygons[0].center) * A(1, 1, 0)) < 0 and False: o.data.flip_normals()
        f(o, VIOLETT, .48, .35, 1)
    d('falz', [(.1200, r + .0046), (.1262, r + .0046)], G, .4, .3, 6); d('falz2', [(.1385, r + .0036), (.1425, r + .0030)], G, .4, .3, 6)
    d('schulter', [(.1420, r + .0008), (.1455, .0272), (.1490, .0222), (.1520, .0172), (.1535, .0150)], VIOLETT, .40, .35, 1); d('teller', [(.1530, .0152), (.1565, .0152), (.1580, .0125), (.1580, .0070), (KOPF, .0060)], STAHL, .40, .6, 5)
    for q, (x, y) in enumerate(((-1.34, .104), (-1.34, .036), (1.46, .098), (1.02, .029), (-.92, .0325), (1.48, .044), (2.9, .070), (-2.7, .028))):   # Schrauben mit Schlitz
        ri = am_mantel(x, 0, 1); f(dreh('schraube', [(0, .0030), (.0014, .0028), (.0020, .0018)], am_mantel(x, y, r + .0028), ri, 14), STAHL, .3, .85, 5); c, s_ = math.cos(q * 1.3) * .0022, math.sin(q * 1.3) * .0022; f(rohr('schlitz', [am_mantel(x - c / r, y - s_, r + .0048), am_mantel(x + c / r, y + s_, r + .0048)], .0005, 6), DUNKEL, .6, 0, 13)
    f(blech('klebeband', [(-1.75, .045), (-1.2, .054), (-1.02, .0585)], .0105, r + .0036, .0008), CREME, .9, 0, 12); f(blech('klebeband2', [(1.0, .088), (1.35, .0835), (1.9, .086)], .0095, r + .0036, .0008), P_, .8, 0, 12); f(blech('flicken', [(-1.52, .078), (-1.16, .0815)], .0125, r + .0036, .0012), T, .5, .2, 4)
    f(rohr('draht', [am_mantel(t, .1300 + .0014 * math.sin(t * 5), r + .0044) for t in np.linspace(-3.1, 3.2, 60)], .0009, 6), STAHL, .4, .8, 5)
    f(rohr('metallkante', [am_mantel(t, .0008, r + .0016) for t in np.linspace(-math.pi, math.pi, 73)], .0028, 10), STAHL, .28, .9, 5)
    for q, (x, y, gr_) in enumerate(((.9, .0065, .006), (-1.9, .0075, .005))): f(rohr('farbrest', [am_mantel(x - .08, y + .002, r + .003), am_mantel(x + .05, y - .002, r + .0032)], gr_ * .25, 8), (P_, G)[q], .35, 0, 3)
    for q, w in enumerate(np.linspace(.3, 5.6, 6)): f(rohr('spritzer', [(.0085 * math.cos(w), .0085 * math.sin(w), .1583), (.0125 * math.cos(w + .25), .0125 * math.sin(w + .25), .1575)], .0009 + .0004 * (q % 2), 6), (P_, T, G)[q % 3], .35, 0, 3)
    o = verbinde('dose', L)
    for v in o.data.vertices:   # zwei Dellen im Blech
        for x, y, tief, weit in ((1.55, .128, .0022, .012), (-2.2, .020, .0018, .010)):
            d_ = (v.co - Vector(am_mantel(x, y, r))).length
            if d_ < weit: q = 1 - tief / r * (1 - (d_ / weit) ** 2); v.co.x *= q; v.co.y *= q
    return o


def knopf():
    """Türkiser Sprühkopf mit pinkem Auslöser, an der Düse klebt eingetrocknete Farbe; das Spiel drückt ihn nach unten."""
    L = []; f = lambda o, *a: L.append(farbe(o, *a)); k = KOPF; hell = '27b3a8'
    f(dreh('kopf', [(0, .0112), (.0015, .0122), (.0110, .0122), (.0130, .0110)], (0, 0, k), (0, 0, 1)), hell, .42, 0, 4); f(dreh('ausloeser', [(.0118, .0094), (.0150, .0092), (.0164, .0076), (.0148, .0048)], (0, 0, k), (0, 0, 1)), P_, .42, 0, 4); f(dreh('nase', [(0, .0066), (.0110, .0066), (.0122, .0054)], (0, -.0060, k + .0080), (0, -1, 0), 20), hell, .42, 0, 4); f(dreh('loch', [(0, .0036), (.0016, .0036)], (0, -.0178, k + .0080), (0, -1, 0), 14), DUNKEL, .4, 0, 13)
    for x, z, g, c in ((.0050, .0045, .0022, P_), (-.0040, .0020, .0018, G), (.0010, .0010, .0026, P_), (.0060, .0100, .0015, G)): f(rohr('tropfen', [(x, -.0165, k + z), (x, -.0168, k + z - g * 1.6)], g, 8), c, .35, 0, 3)
    return verbinde('knopf', L)


def stand():
    """Farbsäule im Sichtfenster: ein Meter hoch gedacht, Höhe = Maßstab entlang der Dose. Das Spiel gibt ihr die schwappende Farbe."""
    o = dreh('stand', [(0, RADIUS - .0045), (1, RADIUS - .0045)], (0, 0, 0), (0, 0, 1), 28); farbe(o, P_, .3, 0, 4); return o


# ---------------------------------------------------------------- Hände
def koerper():
    M = 'macrodetails/'; b = M + 'universal-male-young-'; z = {b + 'averagemuscle-averageweight': .5, b + 'maxmuscle-minweight': .3, b + 'averagemuscle-minweight': .2, M + 'african-male-young': 1}
    return Koerper(z, 1.80, kopf=1.0)


#            Zeige-, Mittel-, Ring-, kleiner Finger (Grund, Mitte, Spitze); Daumen; Spreizung
HALTUNG = dict(griff=([(34, 40, 18), (58, 74, 36), (62, 76, 38), (66, 76, 38)], (22, 22, 30), 1), kreide=([(38, 48, 26), (48, 54, 30), (64, 74, 40), (70, 80, 42)], (18, 30, 34), 2))
DRUCK = False
# Sprayergriff, gelöst mit griff_loesen.py: je Finger Beugung (Grund, Mitte, Spitze) und Spreizen, Daumen (Drehung am Grund, zwei Beugungen); Dosenachse und Dosenboden im Handraum
GRIFF = dict(finger=[(25.2, 62.8, 53.8, 12.3), (52.3, 29.1, 37.7, 4.6), (51.0, 25.6, 33.9, -6.7), (24.8, 37.2, 24.3, -0.4)], druck=(23.7, 66.4, 50.8, 20.2), daumen=((2.8, 36.2, 18.9), (45.2, 56.1)), achse=(0.9547, -0.2576, -0.1489), fuss=(-0.1366, -0.0591, -0.0271))
BEUGE = -20   # so weit ist das Handgelenk zum kleinen Finger hin gebeugt (Grad), damit der Unterarm von unten kommt


def dose_in_hand(V):
    """V: waagerechte Richtung von der Dose zum Handgelenk (Welt). -> Drehung Hand zu Welt bei aufrechter Dose, Dosenboden im Handraum"""
    a, y, z = norm(A(*GRIFF['achse'])), A(0, 1, 0), A(0, 0, 1); y = norm(y - a * a.dot(y)); V = norm(V); return np.stack([z, V, np.cross(z, V)], 1) @ np.stack([a, y, np.cross(a, y)], 1).T, A(*GRIFF['fuss'])


def griff(k, vor, ruecken):
    """Rechte Hand im Sprayergriff: vor = Richtung vom Handgelenk zu den Knöcheln."""
    K = k.kopf; rv = norm(K['middle_01_r'] - K['hand_r']); rn = -norm(np.cross(norm(K['index_01_r'] - K['pinky_01_r']), rv)); be = np.cross(rn, rv); k.hand('r', vor, ruecken, [(0, 0, 0)] * 4, (0, 0, 0), 0)
    H = k.R['hand_r']; b = norm(H @ rv); m = norm(H @ rn); Q = np.stack([np.cross(m, b), -b, m]) @ H
    for i, name in enumerate(('index', 'middle', 'ring', 'pinky')):
        w = GRIFF['druck'] if DRUCK and not i else GRIFF['finger'][i]
        for j in range(3): k.eigen['%s_%02d_r' % (name, j + 1)] = (drehmatrix(rn, math.radians(w[3])) if not j else np.eye(3)) @ drehmatrix(be, math.radians(w[j]))
    th, bw = GRIFF['daumen']; T_ = [Q @ (K['thumb_0%d_r' % j] - K['hand_r']) for j in (1, 3)]; ax = norm(np.cross(norm(T_[1] - T_[0]), A(0, 0, -1))); w = np.linalg.norm(th); k.eigen['thumb_01_r'] = Q.T @ drehmatrix(A(*th) / w, math.radians(w)) @ Q
    for j, w in enumerate(bw, 2): k.eigen['thumb_0%d_r' % j] = Q.T @ drehmatrix(ax, math.radians(w)) @ Q
    k.rechne()


def hand(h, stufen=2):
    k = koerper(); K = k.kopf; r = norm(K['middle_01_r'] - K['hand_r']); q = norm(K['index_01_r'] - K['pinky_01_r']); n = -norm(np.cross(q, r))
    if h == 'sprueh':
        r = drehmatrix(n, math.radians(BEUGE)) @ r; griff(k, r, n)
    else: f, d, sp = HALTUNG[h]; k.hand('r', r, n, f, d, sp)
    W = K['hand_r']; b = r; n = norm(k.hr - b * b.dot(k.hr)); s = np.cross(n, b); M = np.stack([s, -b, n]); mass = 1.10
    P = ((k.verform(k.V) - k.ort['hand_r']) @ M.T) * mass; ell = (K['lowerarm_r'] - W) @ M.T * mass; J = {x: ((k.mit(x, k.ende[x]) - k.ort['hand_r']) @ M.T) * mass for x in k.namen if x.endswith('_r')}
    gew = lambda *N: sum(k.W[:, k.namen.index(x)] for x in N); fi = [x for x in k.namen if x.endswith('_r') and x[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; arm = gew('hand_r', 'lowerarm_r', *fi); fern = gew(*[x for x in fi if '_02_' in x or '_03_' in x]); ruhe = ((k.V - W) @ M.T) * mass
    drin = (arm > .5) & (ruhe[:, 1] < .19); F = [x for x in k.F['body'] if all(drin[i] for i in x)]; ix = sorted({i for x in F for i in x}); m = {v: i for i, v in enumerate(ix)}; F = [[m[i] for i in x] for x in F]
    def fein(V):
        o = netz('t', V[ix], F); s = o.modifiers.new('s', 'SUBSURF'); s.levels = stufen; s.boundary_smooth = 'PRESERVE_CORNERS'; fest(o); p = np.array([v.co[:] for v in o.data.vertices]); fl = [tuple(x.vertices) for x in o.data.polygons]; bpy.data.objects.remove(o); return p, fl
    p, fl = fein(P); rr, _ = fein(ruhe); g, _ = fein(np.stack([fern, fern * 0, fern * 0], 1)); return p, rr, g[:, 0], fl, ell, J


def arm(h):
    """Haut, Handschuh ohne Fingerkuppen, Stulpe mit Riemen, Kreidehalter, Bündchen, Ärmel."""
    p, ruhe, fern, F, ell, J = hand(h); T3 = np.array([t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]); n = normalen(p, T3); L = []; links = h == 'kreide'
    hand_ = (fern < .60) & (ruhe[:, 1] < .052); sicht = ~(hand_ & (fern < .42) & (ruhe[:, 1] < .040)) & (p @ (ell / np.linalg.norm(ell)) < .150); Fs = [f for f in F if any(sicht[i] for i in f)]; be = sorted({i for f in Fs for i in f}); m = {v: i for i, v in enumerate(be)}; haut = netz('haut', p[be], [[m[i] for i in f] for f in Fs]); L.append(farbe(haut, HAUT, .55, 0, 10))
    # Handschuh: Hülle mit Wulst am Rand; Polster auf den Knöcheln
    Fh = [f for f in F if all(hand_[i] for i in f)]; be = sorted({i for f in Fh for i in f}); m = {v: i for i, v in enumerate(be)}; hs = netz('handschuh', p[be] + n[be] * .0042, [[m[i] for i in f] for f in Fh]); s = hs.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0040; s.offset = -1; s.use_rim_only = True; b = hs.modifiers.new('b', 'BEVEL'); b.width = .0009; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = 1; fest(hs); L.append(farbe(hs, '2b2350', .72, 0, 11))
    rueck = (n[:, 2] > .55) & (ruhe[:, 1] < -.030) & (ruhe[:, 1] > -.078) & (np.abs(ruhe[:, 0]) < .034) & hand_; Fr = [f for f in F if all(rueck[i] for i in f)]
    if Fr:
        be = sorted({i for f in Fr for i in f}); m = {v: i for i, v in enumerate(be)}; pl = netz('polster', p[be] + n[be] * .0040, [[m[i] for i in f] for f in Fr]); s = pl.modifiers.new('g', 'SMOOTH'); s.iterations = 6; s = pl.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0045; s.offset = 1; s.use_rim_only = False; b = pl.modifiers.new('b', 'BEVEL'); b.width = .0016; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .9; fest(pl); L.append(farbe(pl, G, .5, 0, 6))
    d = ell / np.linalg.norm(ell); al = lambda t: d * t
    def band(name, t0, t1, r0, r1, wulst, hexf, rauh, nr, falten=()):
        o = faltenrohr(name, [al(t0), al((t0 + t1) / 2), al(t1)], lambda t: (r0 + (r1 - r0) * t) * 1 + wulst * (1 - abs(2 * t - 1) ** 6), falten, 64, 24, innen=.004); L.append(farbe(o, hexf, rauh, 0, nr)); return o
    q = .92   # Handgelenk ist breiter als dick
    for args in ((('stulpe', .004, .046, .0305, .0330, .003, '2b2350', .75, 11)), ('riemen', .016, .034, .0325, .0338, .0036, VIOLETT, .6, 3)):
        o = band(*args); lege(o, Matrix.Diagonal((1.12, 1, .90, 1)))
    f = lambda o, *a: L.append(farbe(o, *a)); qx = norm(np.cross(d, A(0, 0, 1))); qz = np.cross(qx, d); um = lambda t, w, r: tuple(al(t) + qx * math.cos(w) * r * 1.07 + qz * math.sin(w) * r * .94)
    f(lege(profil('schnalle', [(-.009, -.0015), (-.009, .004), (.009, .004), (.009, -.0015)], .016, .0015), Matrix.Translation(al(.026)) @ Matrix.Translation((.012, 0, .0325))), G, .35, .4, 5)
    # Genau drei Armbänder (Justin, 31.12.): ein buntes geflochtenes, ein schmales gelbes aus Silikon, ein dunkles mit einer kleinen Krone als Anhänger
    for q, c in enumerate((T, P_, CREME)): f(rohr('geflecht', [um(.0550 + .0030 * math.sin(9 * w + q * 2.094), w, .0372 + .0014 * math.sin(18 * w + q * 4.19)) for w in np.linspace(0, 2 * math.pi, 145)], .0022, 6), c, .85, 0, 13)
    f(rohr('silikon', [um(.0655, w, .0376) for w in np.linspace(0, 2 * math.pi, 73)], .0019, 8), 'ffc81e', .42, 0, 4)
    f(rohr('dunkelband', [um(.0760 + .0012 * math.sin(2 * w), w, .0380) for w in np.linspace(0, 2 * math.pi, 73)], .0030, 8), DUNKEL, .8, 0, 13)
    haengt = Vector(um(.0760, 1.9, .0405)); f(rohr('oese', [tuple(haengt), tuple(haengt + Vector((0, 0, .0045)))], .0010, 6), STAHL, .3, .8, 5)
    f(lege(profil('anhaenger', [(-.0058, -.004), (-.0064, .0052), (-.0028, .0014), (0, .0065), (.0028, .0014), (.0064, .0052), (.0058, -.004)], .0030, .0005), Matrix.Translation(haengt + Vector((0, 0, .0085)))), G, .35, .7, 5)
    # Bündchen und Ärmel der petrolgrünen Jacke, an beiden Armen gleich
    bu = faltenrohr('buendchen', [al(.080), al(.093), al(.106)], lambda t: .0435 + .0025 * math.sin(t * math.pi), [(.5, i * 9, 3.2, .62, .0015, 0) for i in range(40)], 240, 30, innen=.008); f(bu, DUNKEL, .85, 0, 13)
    kn = A(0, 0, -.008); aer = faltenrohr('aermel', [al(.098), al(.17) + kn, al(.27) + kn, al(.40)], lambda t: .045 + .019 * min(1, t / .16) ** .6 + .006 * t, [(.10, 60, 130, .085, .012, .02), (.13, 240, 110, .09, .013, -.03), (.25, 110, 95, .085, .011, .05), (.28, 290, 120, .10, .012, -.03), (.40, 30, 85, .09, .011, .06), (.43, 190, 100, .10, .012, -.05), (.57, 100, 100, .11, .009, .04), (.60, 280, 95, .11, .010, -.05), (.76, 10, 120, .13, .009, .03), (.80, 180, 100, .13, .008, .04)], 170, 190, saat=4 if links else 9)
    klare_falten(aer, 2, .42, 6); f(aer, '176458', .84, 0, 14); naht = faltenrohr('kante', [al(.100), al(.106)], lambda t: .0500, [], 60, 6); f(naht, CREME, .8, 0, 13); lay = verbinde(h, L); lay['J'] = {x: list(v) for x, v in J.items()}; lay['P'] = p.reshape(-1).tolist(); return lay, d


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


def zeichen(was):
    from PIL import Image, ImageDraw, ImageFilter
    k = Image.new('L', (256, 256)); d = ImageDraw.Draw(k); z = lambda P, w: (d.line(P, fill=255, width=w, joint='curve'), [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255) for x, y in P])
    if was == 'stern': z([(128 + (108 if i % 2 == 0 else 46) * math.sin(i * math.pi / 5 + .1), 132 - (108 if i % 2 == 0 else 46) * math.cos(i * math.pi / 5 + .1)) for i in range(11)], 20)
    if was == 'spirale': z([(128 + t * 6.2 * math.cos(t), 128 + t * 6.2 * math.sin(t)) for t in np.linspace(0, 16, 90)], 18)
    if was == 'chalk': [z(P, 15) for P in ([(52, 104), (34, 98), (18, 118), (24, 146), (52, 146)], [(72, 70), (66, 148)], [(68, 124), (86, 108), (96, 122), (94, 148)], [(140, 114), (120, 108), (110, 132), (124, 148), (140, 126), (146, 148)], [(168, 66), (160, 148)], [(190, 68), (182, 150)], [(222, 100), (186, 124), (232, 152)], [(16, 178), (120, 170), (240, 176)])]
    return np.asarray(k.filter(ImageFilter.GaussianBlur(1.2)), 'f')[::-1] / 255


def dick(b, n=17):
    from PIL import Image, ImageFilter
    return np.asarray(Image.fromarray((b * 255).astype('uint8')).filter(ImageFilter.MaxFilter(n)), 'f') / 255


def stempel(bild, a, b, ca, cb, gross, dreh_=0):
    """Maskenbild an den Koordinaten a, b (Meter) auflegen."""
    c, s = math.cos(dreh_), math.sin(dreh_); x, y = (a - ca) / gross, (b - cb) / gross; x, y = x * c + y * s, -x * s + y * c; i, j = ((x + .5) * 256).astype(int), ((y + .5) * 256).astype(int); ok = (i >= 0) & (i < 256) & (j >= 0) & (j < 256); return np.where(ok, bild[np.clip(j, 0, 255), np.clip(i, 0, 255)], 0)


def male(K, Pf, saat, achse=None, kreide_hand=False, kuppen=(), gehaeuse=False):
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
        st = stufe(.545, .60, n2 * .55 + n1 * .45) * haut * (P[..., 1] < -.075); c = misch(c, np.where((n1 > .5)[..., None], f(T), f(P_)) * 1.05, st * (.85 if kreide_hand else .12)); rauh = np.where(st > .5, .95, rauh)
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
            mk = stempel(krone, w * .07, t, 1.75 * .07 if False else .075, .19, .055, .15) * ist(14); c = misch(c, f(G), mk * .92 * stufe(.3, .42, n3 + .15)); x = rauschen(P, 32, 60); mk = ist(14) * stufe(.785, .80, x + .05 * (n2 - .5)); c = misch(c, f(P_), mk * .9)
        web = .5 + .25 * np.sin(t * 5200) + .25 * np.sin(w * 420); h += aer * web * .5; na = aer * (np.abs(((w - 2.4 + math.pi) % (2 * math.pi)) - math.pi) < .012); c = misch(c, c * .45, na); h -= na * 2; st = aer * (np.abs(np.abs(((w - 2.4 + math.pi) % (2 * math.pi)) - math.pi) - .045) < .010) * (np.sin(t * 1500) > -.3); c = misch(c, c * 1.5 + .06, st * .7); h += st * 2
    # Jede Fingerkuppe hat eine andere Farbe; auf dem Handrücken Kritzeleien
    for (q, hx) in kuppen:
        x = np.linalg.norm(P - q, axis=-1) + .006 * (n2 - .5); mk = ist(10) * stufe(.0195, .0180, x); c = misch(c, f(hx) * (.88 + .2 * n3[..., None]), mk * .95); rauh = np.where(mk > .5, .7, rauh); h += mk * 1.0
    if leder.any():
        for b, hx, x, y, g, w in ((doodle, CREME, .004, -.050, .040, .15), (krone, G, .006, -.022, .022, -.2), (zeichen('stern'), P_, -.022, -.032, .017, .3), (zeichen('spirale'), T, .026, -.034, .016, 0)): c = misch(c, f(hx), stempel(b, P[..., 0], -P[..., 1], x, -y, g, w) * leder * (N[..., 2] > .35) * .95)
    if gehaeuse:                                                             # Aufkleber, Unterschrift und hinten Doodles Grinsen
        w = (np.arctan2(P[..., 0], -P[..., 1]) - VORN + math.pi) % (2 * math.pi) - math.pi; hint = (w + 2 * math.pi) % (2 * math.pi) - math.pi; aus = ist(1) * (np.hypot(P[..., 0], P[..., 1]) > RADIUS + .001)
        for b, hx, x, y, g, dr, W_ in ((doodle, CREME, 0, .050, .046, .06, hint), (krone, P_, .84 * RADIUS, .0305, .012, -.2, w), (zeichen('stern'), G, -1.34 * RADIUS, .0935, .013, .2, w), (zeichen('chalk'), CREME, 0, .1135, .030, .05, hint), (zeichen('chalk'), CREME, -.06 * RADIUS, .0080, .026, .04, w), (zeichen('spirale'), T, 1.48 * RADIUS, .058, .012, 0, w)): c = misch(c, f(hx), stempel(b, W_ * RADIUS, P[..., 2], x, y, g, dr) * aus * .95)
    # Schatten malen: violett in den Tiefen, darin feine Comic-Schraffur; Kanten eine Spur heller
    tief = 1 - ao; c = misch(c, c * np.array([.44, .36, .62])[None, None], stufe(.12, .75, tief) * .9); sch = stufe(.30, .55, tief) * (np.sin((P[..., 0] * .7 + P[..., 1] + P[..., 2] * .8) * 1500) > .35); c = misch(c, c * .62, sch * .55); c = misch(c, c * 1.35 + .01, stufe(.53, .60, ka) * .25)
    return np.clip(c, 0, 1), np.clip(rauh, .12, 1), np.clip(met, 0, 1), h


def fertig(name, hoch, n, gr, rueck, saat, daumen=None, **kw):
    """Leichtes Netz, UV, backen, malen -> Objekt mit Bildmaterial. rueck: Matrix aus der Endlage zurück in den Malraum."""
    hoch.name = 'quelle_'; tief = kopie(hoch, name); leicht(tief, n); uv(tief); K = backe(tief, hoch, gr, .008); K['nwelt'] = K['normale'].copy(); R = np.array(rueck); L = K['lage'] @ R[:3, :3].T + R[:3, 3]; K['normale'] = K['normale'] @ np.linalg.inv(R[:3, :3])
    K['normale'] /= np.linalg.norm(K['normale'], axis=-1, keepdims=True) + 1e-9; E_, NE = K['lage'], K['nwelt']; c, r, m, h = male(K, L, saat, **kw); mk = K['maske']
    for b, hx, cx, cz, g, w, z_ in daumen or ():   # aus Sicht des Spielers aufgemalt
        c = misch(c, lin(hx)[None, None], stempel(b, -E_[..., 0], E_[..., 2], cx, cz, g, w) * np.isin(np.rint(K['stoff'][..., 2] * 32).astype(int), (z_,)) * (NE[..., 1] > .1))
    tn = hoehe_auf_normale(K['tn'], fuelle(h, mk), .11); F = lambda x: fuelle(x, mk); p = lambda x: os.path.join(TMP, name + x + '.webp'); mat = material('fertig_' + name, als_bild(name + '_f', F(c), p('_f')), als_bild(name + '_o', F(np.stack([K['ao'][..., 0], r, m], -1)), p('_o'), True, guete=80), als_bild(name + '_n', F(tn), p('_n'), True, guete=90))
    tief.data.materials.clear(); tief.data.materials.append(mat); [tief.data.attributes.remove(tief.data.attributes[a]) for a in ('grund', 'stoff') if a in tief.data.attributes]; hoch.hide_render = True; bpy.data.objects.remove(hoch); print(name, 'Dreiecke', dreiecke(tief)); return tief


LAGE = Matrix.Translation((-.012, -.050, -.098)) @ Matrix.Rotation(math.radians(9), 4, 'X') @ Matrix.Rotation(math.radians(-7), 4, 'Y')          # Dose in der Ich-Sicht


def stelle(o, hoch=0., mass=1.):
    """Teil der Dose an seinen Ort; Drehung und Höhe bleiben am Objekt, damit das Spiel sie ändern kann."""
    o.matrix_world = LAGE @ Matrix.Translation((0, 0, hoch)) @ Matrix.Diagonal((1, 1, mass, 1)); return o


def arm_r(druck=False):
    """Rechte Hand um die Dose: drei Finger am Mantel, Zeigefinger auf dem Sprühkopf. druck: Kopf gedrückt."""
    global DRUCK; DRUCK = druck
    o, d = arm('sprueh'); R, fuss = dose_in_hand(A(-math.cos(math.radians(SEITE)), math.sin(math.radians(SEITE)), 0)); M = LAGE @ Matrix(R.tolist()).to_4x4() @ Matrix.Translation(-Vector(fuss)); lege(o, M); return o, d, M


def aufgemalt(o, M):
    """Krone auf dem Daumen, Doodle, Stern und Spirale auf dem Handschuh, so wie der Spieler sie sieht: (Maske, Farbe, rechts, hoch, Größe, Drehung, Stoff)"""
    p = {n: np.array(M @ Vector(v)) * A(-1, 1, 1) for n, v in o['J'].items()}; d = p['thumb_01_r'] * .35 + p['thumb_02_r'] * .65; h = np.array(M @ Vector((0, 0, 0))) * A(-1, 1, 1); h = h * .7 + p['thumb_01_r'] * .3
    return [(dick(aufkleber()[0]), 'ffc81e', d[0], d[2], .020, -.6, 10), (aufkleber()[1], CREME, h[0] + .002, h[2], .034, -.35, 11), (zeichen('stern'), G, h[0] + .010, h[2] + .030, .014, .2, 11), (zeichen('spirale'), T, h[0] - .020, h[2] - .020, .013, 0, 11)]


def kuppen(o): return [(A(*o['J'][x + '_03_r']), c) for x, c in (('thumb', T), ('index', P_), ('middle', G), ('ring', T), ('pinky', P_))]


SEITE = float(os.environ.get('SEITE', 28))   # von wo die Hand an die Dose greift: 0 = genau von rechts, 90 = vom Spieler her


def baue(was):
    """Ein Teil fertig in seiner Endlage."""
    E = Matrix.Identity(4)
    if was == 'dose': return [stelle(fertig('dose', dose(), 4200, 1024, E, 2, gehaeuse=True)), stelle(fertig('knopf', knopf(), 700, 256, E, 5)), stelle(fertig('stand', stand(), 200, 32, E, 6), FENSTER[0], FENSTER[1])]
    if was == 'arm_r':
        # Ausdruck „druck“: Verschiebung der Haut zwischen beiden Haltungen, jeder Punkt folgt der nächsten Hautstelle
        o, _, _ = arm_r(True); P = lambda o: np.array(o['P']).reshape(-1, 3); zu = P(o); bpy.data.objects.remove(o); o, d, M = arm_r(); auf = P(o); R = np.array(M); weg = (zu - auf) @ R[:3, :3].T; auf = auf @ R[:3, :3].T + R[:3, 3]; del o['P']
        from mathutils.kdtree import KDTree
        kd = KDTree(len(auf)); [kd.insert(Vector(p), i) for i, p in enumerate(auf)]; kd.balance(); t = fertig('arm_r', o, 9000, 1024, M.inverted(), 3, achse=d, kuppen=kuppen(o), daumen=aufgemalt(o, M)); L = np.array([v.co[:] for v in t.data.vertices]); t.shape_key_add(name='Basis'); s = t.shape_key_add(name='druck'); s.value = 0; i = [kd.find(Vector(p))[1] for p in L]; s.data.foreach_set('co', (L + weg[i]).reshape(-1)); return [t]
    if was == 'arm_l':   # linke Hand mit der Kreide; die Kreidespitze ist der Ursprung
        o, d = arm('kreide'); J_ = {'J': {x: list(v) for x, v in o['J'].items()}}; q, sp = kreide_in(o); o = verbinde('hoch', [o, q]); v = A(.50, .66, -.56); v /= np.linalg.norm(v); n = A(.80, .20, .42); n -= v * v.dot(n); n /= np.linalg.norm(n); M = abbild(-np.cross(v, n), v, n, sp, (0, 0, 0)); lege(o, M); return [fertig('arm_l', o, 9500, 1024, M.inverted(), 4, achse=d, kreide_hand=True, kuppen=kuppen(J_))]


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
        for w in ('dose', 'arm_r', 'arm_l'):
            with bpy.data.libraries.load(os.path.join(TMP, w + '.blend')) as (v, z): z.objects = [x for x in v.objects if x == w or (w == 'dose' and x in ('knopf', 'stand'))]
            for o in z.objects: bpy.context.scene.collection.objects.link(o); O.append(o)
        e = bpy.data.objects.new('duese', None); bpy.context.scene.collection.objects.link(e); e.matrix_world = LAGE @ Matrix.Translation(OEFFNUNG); O.append(e)   # hier tritt die Farbe aus
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]
        if '+zusammen' in a: bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_animations=False, export_image_format='WEBP', export_image_quality=88, export_tangents=False, export_morph=True, export_morph_normal=False); print(os.path.getsize(ZIEL)); sys.exit()
        D = {o.name: o for o in O}; D['arm_l'].location = (.16, -.12, .10); zeig(O, (0, .0, .0), 'ego', [(-1, .15, .35, 90), (.12, 1, .42, 60), (.95, .55, .5, 80), (1, -.3, -.1, 110)], (900, 700)); sys.exit()
    if 'sprueh' in a:
        o, d, M = arm_r(); X = [o, stelle(dose()), stelle(knopf()), stelle(stand(), FENSTER[0], FENSTER[1] * .7)]; [print(x.name, 'Dreiecke', dreiecke(x)) for x in X]; zeig(X, (-.02, -.05, .02), 'sprueh', [(.40, 1, .40, 150), (1, .1, .25, 200), (.1, -1, .3, 200), (-1, .5, .3, 200)], (620, 620))
    if 'kreide' in a: o, d = arm('kreide'); print('kreide Dreiecke', dreiecke(o)); zeig([o, kreide_in(o)[0]], (0, .06, 0), 'kreide', [(.3, -.5, 1, 105), (1, -.4, .1, 105), (-.6, -.4, -.7, 105)])
