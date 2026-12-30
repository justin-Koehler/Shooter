"""Station 9: die Köpfe von Captain Ruiz und drei Feuerwehrleuten. Gesicht aus dem Körpernetz (funke_gesicht.py) mit eigenen Zielen und
eigenen Meißelflächen, Haare und Bart als Volumen auf der Haut, Helm aus funke_kopf3.py. Gebaut um die Augenmitte, Blick nach -y.

PERSON[wer]: ziele Netzziele, schub Schnitzen (Ort, Halbmesser, Weg), haut Farben, haar Farben (Grund, Glanz, Tiefe), iris, brauen."""
import math
import numpy as np
from scipy.spatial import cKDTree
import funke_gesicht as G
import funke_kopf3 as KO
from held_koerper import Koerper
from funke_form import A, Netz, norm, stufe, smin, smax, ellipsoid, feld, kette, kapsel, kurve, glied, rahmen, rausch, fbm
from funke_malen import hexf, mix

MA = 'macrodetails/'
beide = lambda z: {k.replace('*', s): v for k, v in z.items() for s in 'lr'}
rasse = lambda sex, alt, **k: {MA + '%s-%s-%s' % (n, sex, alt): v for n, v in dict(caucasian=k.get('c', 0), african=k.get('a', 0), asian=k.get('s', 0)).items() if v}
statur = lambda sex, alt, *l: {MA + 'universal-%s-%s-%smuscle-%sweight' % (sex, alt, m, w): v for m, w, v in l}

PERSON = dict(
    ruiz=dict(
        ziele={**statur('male', 'old', ('average', 'average', .3), ('average', 'max', .3)), **statur('male', 'young', ('max', 'average', .4)), **rasse('male', 'old', c=.42, a=.08), **rasse('male', 'young', c=.40, a=.05, s=.05),
               'head/head-square': .55, 'head/head-fat-incr': .30, 'head/head-age-incr': .35, 'head/head-scale-horiz-incr': .25, 'head/head-back-scale-depth-decr': .5, 'chin/chin-width-incr': .8, 'chin/chin-prominent-incr': .5, 'chin/chin-bones-incr': .8, 'chin/chin-height-incr': .15,
               'nose/nose-scale-depth-incr': .45, 'nose/nose-hump-incr': .45, 'nose/nose-width2-incr': .45, 'nose/nose-width3-incr': .30, 'nose/nose-point-width-incr': .5, 'nose/nose-volume-incr': .25, 'nose/nose-flaring-incr': .25, 'nose/nose-scale-vert-decr': .35,
               'neck/neck-scale-horiz-incr': .3, 'neck/neck-double-incr': .15, 'mouth/mouth-scale-horiz-incr': .35, 'eyebrows/eyebrows-trans-forward': .9, 'eyebrows/eyebrows-trans-down': .35, 'browInnerUp': .15, 'eyeSquintLeft': .15, 'eyeSquintRight': .2,
               **beide({'cheek/*-cheek-bones-incr': .75, 'cheek/*-cheek-volume-decr': .15, 'eyes/*-eye-bag-incr': .55, 'eyes/*-eye-corner2-down': .20, 'eyes/*-eye-height1-incr': .25, 'eyes/*-eye-height2-incr': .30, 'ears/*-ear-scale-incr': .25})},
        schub=[((.066, .046, -.078), (.022, .030, .022), (.0080, .0, -.0030)), ((.046, .010, -.104), (.022, .024, .014), (.0060, -.0010, -.0020)), ((.058, .012, -.018), (.018, .018, .011), (.0045, -.0060, .0010)), ((.052, .014, -.050), (.015, .020, .014), (-.0045, .0035, 0)),
               ((.024, -.006, .021), (.022, .016, .007), (0, -.0065, -.0015)), ((.027, -.004, -.030), (.006, .014, .010), (0, .0022, 0))],
        augen=1.31, haut=dict(grund='b97b53', warm='b4553c', hell='d59a6b', kuehl='8a4a40', lid='3a1a18', lippe=('8a463c', 'a85d4c'), bart='6d5d5c'), haar=('8d8a90', 'c9c6c8', '55505a'), iris=('2a1710', '7a4a24', '160c0a'),
        brauen=dict(farbe='77737a', glanz='b5b1b4', dick=.0062, l=[(.0080, .0140), (.0085, .0275), (.0300, .0350), (.0560, .0310), (.0690, .0170), (.0480, .0215), (.0300, .0200)]), falten=1.0, stoppel=.42),
    wehr1=dict(                                                       # sie: drahtig, dunkle Haut, hohe Wangenknochen, Zopf
        ziele={**statur('female', 'young', ('max', 'average', .6), ('average', 'min', .4)), **rasse('female', 'young', a=.90, c=.10), 'head/head-oval': .35, 'head/head-diamond': .25, 'head/head-back-scale-depth-decr': .3, 'head/head-scale-vert-incr': .15,
               'chin/chin-bones-incr': .5, 'chin/chin-prominent-incr': .35, 'chin/chin-jaw-drop-decr': .3, 'nose/nose-width2-decr': .25, 'nose/nose-scale-vert-decr': .35, 'nose/nose-point-up': .15, 'nose/nose-scale-horiz-decr': .15, 'mouth/mouth-scale-horiz-incr': .10, 'mouth/mouth-cupidsbow-incr': .5,
               'eyebrows/eyebrows-angle-up': .4, 'neck/neck-scale-depth-decr': .3, 'eyeSquintLeft': .15, 'eyeSquintRight': .2, **beide({'cheek/*-cheek-bones-incr': 1., 'cheek/*-cheek-volume-decr': .35, 'cheek/*-cheek-trans-up': .3, 'eyes/*-eye-scale-incr': .2, 'eyes/*-eye-corner2-up': .55, 'eyes/*-eye-bag-decr': 1.})},
        schub=[((.057, .012, -.018), (.017, .018, .010), (.0040, -.0050, .0015)), ((.050, .014, -.050), (.015, .020, .014), (-.0050, .0040, 0)), ((.050, .020, -.092), (.020, .024, .014), (.0020, 0, 0))],
        augen=1.36, haut=dict(grund='7a4a34', warm='8a3a2c', hell='a06a48', kuehl='4e2a30', lid='180b10', lippe=('6a2f30', '93504a'), bart='7a4a34'), haar=('2a1d22', '5a3a3c', '140d12'), iris=('1c0f0c', '6a3c1c', '0e0808'),
        brauen=dict(farbe='1f1418', glanz='4a2f2e', dick=.0026, l=[(.0120, .0205), (.0125, .0275), (.0400, .0365), (.0640, .0260), (.0400, .0295)]), falten=0, stoppel=0),
    wehr2=dict(                                                       # der Schwere: helle rötliche Haut, roter Vollbart, gebrochene Nase
        ziele={**statur('male', 'young', ('max', 'max', .55), ('average', 'max', .45)), **rasse('male', 'young', c=1.0), 'head/head-round': .55, 'head/head-fat-incr': .7, 'head/head-square': .3, 'head/head-scale-horiz-incr': .35, 'head/head-back-scale-depth-decr': .3, 'chin/chin-width-incr': .7, 'chin/chin-prominent-incr': .4,
               'nose/nose-width2-incr': .7, 'nose/nose-width1-incr': .5, 'nose/nose-hump-incr': .6, 'nose/nose-scale-vert-decr': .55, 'nose/nose-point-width-incr': .7, 'nose/nose-volume-incr': .4, 'nose/nose-flaring-incr': .3, 'nose/nose-trans-in': .35, 'neck/neck-scale-horiz-incr': .7, 'neck/neck-double-incr': .4,
               'mouth/mouth-scale-horiz-incr': .3, 'eyebrows/eyebrows-trans-forward': .8, 'eyebrows/eyebrows-trans-down': .45, 'eyeSquintLeft': .35, 'eyeSquintRight': .25, 'browDownRight': .3, **beide({'cheek/*-cheek-volume-incr': .55, 'cheek/*-cheek-bones-incr': .4, 'eyes/*-eye-bag-incr': .15, 'ears/*-ear-scale-incr': .3})},
        schub=[((.024, -.006, .021), (.022, .016, .007), (0, -.0060, -.0020)), ((.055, .012, -.024), (.018, .018, .013), (.0030, -.0040, .0010))],
        augen=1.20, haut=dict(grund='dc9c7c', warm='cf5a48', hell='f0bd98', kuehl='a55f5a', lid='4a201c', lippe=('a5503f', 'c06a58'), bart='a5522f'), haar=('a5481f', 'de7f3c', '6a2414'), iris=('1f3a34', '6f9a72', '14241f'),
        brauen=dict(farbe='8f3d1c', glanz='d07838', dick=.0058, l=[(.0090, .0130), (.0095, .0250), (.0340, .0310), (.0640, .0250), (.0680, .0150), (.0400, .0190)]), falten=.35, stoppel=0),
    wehr3=dict(                                                       # der Junge: schmal, ostasiatisch, glatt rasiert, Strähnen in der Stirn
        ziele={**statur('male', 'young', ('average', 'min', .5), ('average', 'average', .5)), **rasse('male', 'young', s=.92, c=.08), 'head/head-triangular': 0, 'head/head-invertedtriangular': .35, 'head/head-oval': .3, 'head/head-back-scale-depth-decr': .3, 'chin/chin-bones-incr': .45, 'chin/chin-prominent-incr': .5, 'chin/chin-jaw-drop-decr': .3,
               'nose/nose-scale-depth-incr': .35, 'nose/nose-scale-vert-decr': .45, 'nose/nose-width2-decr': .2, 'mouth/mouth-scale-horiz-incr': .25, 'neck/neck-scale-horiz-decr': .1, 'eyebrows/eyebrows-trans-forward': .3, 'eyeSquintLeft': .1, 'browOuterUpRight': .3, **beide({'cheek/*-cheek-bones-incr': .75, 'cheek/*-cheek-volume-decr': .3, 'eyes/*-eye-scale-incr': .2, 'eyes/*-eye-corner2-up': .4, 'eyes/*-eye-bag-decr': .8})},
        schub=[((.058, .040, -.080), (.020, .028, .018), (.0050, 0, -.0020)), ((.056, .012, -.018), (.017, .018, .010), (.0030, -.0040, .0010)), ((.048, .014, -.050), (.015, .020, .014), (-.0040, .0030, 0))],
        augen=1.32, haut=dict(grund='cf9668', warm='bf5f45', hell='e8b983', kuehl='94584a', lid='1f1013', lippe=('9c4f43', 'b96a58'), bart='7d5a50'), haar=('1f1c28', '4d4a66', '100e16'), iris=('1c110d', '6b4527', '100a08'),
        brauen=dict(farbe='1c1820', glanz='45405a', dick=.0036, l=[(.0110, .0165), (.0115, .0275), (.0440, .0345), (.0680, .0240), (.0440, .0260)]), falten=0, stoppel=.12))
P = None                                                              # die Person, die gerade entsteht


def lade(wer):
    """Gesicht der Person bauen und in den gemeinsamen Kopfwerkzeugen anmelden."""
    global P
    P = PERSON[wer]; P['wer'] = wer; G._ab.clear(); G.SCHUB = P['schub']; G.EBENEN = [e for e in G.EBENEN_ALLE if wer != 'wehr2' or e[0][2] > -.02]; G.MIMIK = dict(sprechen={'jawOpen': .52, 'mouthFunnel': .18, 'mouthLowerDownLeft': .25, 'mouthLowerDownRight': .25})
    G.VOR = -.0700; G.kopf = kopf_; KO._g = G.lade(); KO.AUGEN = {s: a[0] for s, a in KO._g['augen'].items()}; KO.R_AUGE = KO._g['augen'][1][1]
    return P


if not hasattr(G, 'EBENEN_ALLE'): G.EBENEN_ALLE = list(G.EBENEN)


def kopf_():
    k = Koerper(P['ziele'], 1.80, beine=1.08, kopf=1.17, augen=P['augen']); G.schnitze(k); return k


# ------------------------------------------------------------------------------------------------ Haut

FALTEN = [  # (Punkte x, z; Breite, Stärke) gespiegelt: Stirn, Zornesfalte, Krähenfüße, Tränensack, Nasolabialfalte, Wangenfurche
    ([(0, .0490), (.022, .0510), (.044, .0465)], .0011, .55), ([(0, .0590), (.024, .0615), (.046, .0560)], .0010, .45), ([(.0055, .0190), (.0070, .0275), (.0055, .0350)], .0011, .7), ([(.0610, .0030), (.0700, .0085), (.0770, .0100)], .0009, .7), ([(.0615, -.0010), (.0710, -.0005), (.0785, -.0020)], .0009, .7),
    ([(.0610, -.0050), (.0690, -.0095), (.0750, -.0150)], .0009, .6), ([(.0190, -.0170), (.0330, -.0225), (.0500, -.0190)], .0011, .65), ([(.0205, -.0330), (.0290, -.0430), (.0365, -.0560), (.0395, -.0700)], .0014, .8), ([(.0560, -.0400), (.0590, -.0560), (.0540, -.0760)], .0014, .45)]


def _linie(ax, z, pts):
    """Abstand zu einer Linie auf dem Gesicht und Weg darauf (0..1)."""
    C = kurve([(x, 0, q) for x, q in pts], 40); d, i = cKDTree(C[:, [0, 2]]).query(np.c_[ax, z], distance_upper_bound=.02); return np.where(np.isfinite(d), d, 1), np.minimum(i, 39) / 39


def mal_haut(T, c):
    """Eigenfarbe: warme und kühle Zonen, helle Ebenen, Bartschatten. Kein Licht."""
    H = P['haut']; Q = T.Q; x, y, z = Q.T; ax = np.abs(x); ab = lambda p, r: np.exp(-(((np.c_[ax, y, z] - A(*p)) / A(*r)) ** 2).sum(1)); f = lambda h: hexf(h) + 0 * c
    c = mix(c, f(H['warm']), np.clip((.42 if P['falten'] else .24) * ab((.050, -.07, -.030), (.022, .035, .016)) + .50 * ab((0, -.115, -.036), (.016, .02, .012)) + .5 * ab((.100, .03, -.010), (.018, .04, .04)), 0, .7))
    c = mix(c, f(H['hell']), np.clip(.55 * ab((0, -.10, -.004), (.006, .03, .030)) + .50 * ab((.054, -.07, -.012), (.016, .03, .007)) + .42 * ab((0, -.09, .052), (.045, .04, .015)) + .4 * ab((0, -.09, -.100), (.014, .03, .009)), 0, .6))
    c = mix(c, f(H['kuehl']), np.clip(.45 * ab((.0365, -.09, .004), (.026, .04, .016)) + .24 * ab((.064, -.03, -.055), (.018, .05, .024)) + .5 * stufe(-.115, -.150, z), 0, .6))
    wange = -.060 + .034 * stufe(.034, .080, ax) + .085 * stufe(.074, .086, ax); bart = stufe(.012, -.008, z - wange) * stufe(-.165, -.128, z) * stufe(.050, .015, y)
    bart = np.maximum(bart, .85 * np.exp(-((z + .0610) / .0060) ** 2) * stufe(.040, .026, ax) * (y < -.07)) * (1 - np.clip(T.innen * 1.6, 0, 1))
    return mix(c, f(H['bart']), np.clip(bart * P['stoppel'] * (1.1 + .5 * fbm(Q, 60, 4, 2)), 0, .6))


def nach_haut(T, c):
    """Gezeichnetes: Mundhöhle, Lippen, Lidlinien, Falten."""
    H = P['haut']; Q = T.Q; x, y, z = Q.T; ax = np.abs(x); f = lambda h: hexf(h) + 0 * c; mz = -.0730; dunkel = hexf(H['lid'])
    tief = stufe(.30, .10, T.ao) * (np.abs(z - mz) < .034) * (ax < .040) * (y > -.092) * (y < 0); c = mix(c, f('3a1418'), tief * .9)
    l = stufe(.35, .65, T.innen) * (1 - tief); c = mix(c, np.where((z > mz)[:, None], hexf(H['lippe'][0]), hexf(H['lippe'][1])) + 0 * c, l * .72)
    for s in (-1, 1):
        a = KO.AUGEN[s]; nah = np.linalg.norm(Q - a, axis=1) < KO.R_AUGE + .012; u = np.clip((x - a[0]) * s / .023, -1.2, 1.2); do, du = KO._lid(Q, s, 2), KO._lid(Q, s, 1); b = .0019 + .0015 * stufe(-.4, .6, u) * stufe(1.15, .85, u)
        c = mix(c, f(H['kuehl']) * .8, nah * np.exp(-((do - .0068) / .0012) ** 2) * (z > a[2] + .004) * .75); c = mix(c, f(H['kuehl']), nah * stufe(.0022, .0010, du) * .7); c = mix(c, dunkel + 0 * c, nah * stufe(b + .0007, b, do) * .96)
        c = mix(c, f(H['kuehl']), np.exp(-((du - .0070) / .0024) ** 2) * (z < a[2] - .006) * nah * .35)
    if P['falten']:
        for pts, b, k in FALTEN:
            d, t = _linie(ax, z, pts); aus = np.sin(np.pi * np.clip(t * .92 + .04, 0, 1)) ** .5 * (y < .03) * k * P['falten']; c = mix(c, f(H['kuehl']) * .62, np.exp(-(d / (b * (.6 + .6 * aus))) ** 2) * aus * .85); c = mix(c, f(H['hell']), np.exp(-((d - 2.6 * b) / (1.3 * b)) ** 2) * aus * .30)
    return c


# ------------------------------------------------------------------------------------------------ Haar und Bart

def _haarmal(m, richtung, weite=700):
    """Gemaltes Haar: Grundton, breite helle Büschel, wenige dunkle Linien entlang der Wuchsrichtung."""
    g, h, d = P['haar']

    def nach(T, c):
        q = T.Q @ rahmen(richtung, (0, .31, .95)).T * [.07, 1, 1]; a = rausch(q, weite * .20, 5) + .35 * rausch(q, weite * .5, 9); c = np.broadcast_to(hexf(g), c.shape) * (1 + .08 * rausch(T.Q, 40, 3))[:, None]
        c = mix(c, hexf(h) + 0 * c, stufe(.10, .60, a) * .50); return mix(c, hexf(d) + 0 * c, np.clip(stufe(-.15, -.65, a) * .55 + stufe(.35, .10, T.ao) * .4, 0, .8))
    m.nach = nach; m.farbe = g; return m


def kappe(voll=.006, kante=None, rille=.0006, ziel=500, wuchs=(.1, .8, -.6), krause=0):
    """Kurzes Haar als Volumen auf der Haut; Kante: Höhe des Ansatzes je Tiefe y."""
    kante = kante or ([-.080, -.058, -.030, -.012, .004, .016, .030, .046, .060, .075, .13], [.082, .070, .052, -.010, -.020, .004, .014, .010, -.022, -.058, -.082]); R = rahmen(wuchs, (1, 0, .2))

    def f(Pk):
        y, z, x = Pk[:, 1], Pk[:, 2], np.abs(Pk[:, 0]); g = G.abstand(Pk); q = Pk @ R.T; r = rille * np.sin(q[:, 2] * 900 + 2 * rausch(Pk, 60, 2)) + krause * rausch(Pk, 260, 7); k = np.interp(y, *kante) + .003 * np.sin(x * 260 + y * 150) - z
        return smax(smax(g - voll * stufe(.010, -.012, k) - r, -g - .006, .001), k, .003)
    m = feld(f, (-.112, -.10, -.10), (.112, .15, .165), .0030, True, name='haar', art='haar', farbe=P['haar'][0], ziel=ziel); return _haarmal(m, wuchs)


def _bueschel(pts, br, dick=.007, saat=0, **kw):
    m = KO.straehne(pts, br, dick, saat=saat, **kw); g, h, d = P['haar']; x_ = lambda T: (T.Q[:, 0] - saat) * 2

    def nach(T, c):
        x, u = x_(T), T.Q[:, 1]; b = x - .18 + .10 * np.sin(u * 4 + saat); c = np.broadcast_to(hexf(g), c.shape) * (.80 + .20 * stufe(0, .3, u) + .08 * math.sin(saat * 2.4))[:, None]
        c = mix(c, hexf(h) + 0 * c, stufe(.24, .12, np.abs(b)) * stufe(.08, .3, u) * .7); return mix(c, hexf(d) + 0 * c, stufe(.06, .02, np.minimum(np.abs(b + .5), np.abs(b - .48))) * .7)
    m.nach = nach; return m


def schnauzer():
    """Dicker grauer Schnauzer: ein Volumen über der Oberlippe mit Büscheln, die nach außen unten fallen."""
    pts = [(0, -.0420), (.0080, -.0405), (.0200, -.0440), (.0330, -.0530), (.0425, -.0680), (.0440, -.0870), (.0385, -.0935), (.0320, -.0800), (.0180, -.0745), (.0045, -.0735), (0, -.0700)]; U = pts + [(-x, z) for x, z in pts[-2:0:-1]]

    def f(Pk):
        q = Pk[:, [0, 2]]; v = KO.polyfeld(q, U); ax = np.abs(q[:, 0]); w = np.arctan2(-(q[:, 1] + .030), ax); r = .0010 * np.sin(w * 46 + ax * 160); mitte = .0022 * np.exp(-(ax / .0022) ** 2)
        hoch = np.clip(-v, 0, .0090) * 1.35 + .0010 - mitte; return smax(smax(G.abstand(Pk) - hoch - r * .8, v + r, .0016), -G.abstand(Pk) - .002, .001)
    m = feld(f, (-.052, -.140, -.100), (.052, -.050, -.034), .0013, True, name='bart', art='haar', farbe=P['haar'][0], ziel=620, dichte=1.8); g, h, d = P['haar']

    def nach(T, c):
        x, z = T.Q[:, 0], T.Q[:, 2]; ax = np.abs(x); w = np.arctan2(-(z + .030), ax); a = np.sin(w * 46 + ax * 160 + .6 * rausch(T.Q, 200, 3)); b = np.sin(w * 101 + ax * 300 + np.sign(x)); c = np.broadcast_to(hexf(g), c.shape) * 1.04
        c = mix(c, hexf(h) + 0 * c, stufe(.1, .8, a) * .75); c = mix(c, hexf('ece8e4') + 0 * c, stufe(.86, .96, b) * .6); return mix(c, hexf(d) + 0 * c, np.clip(stufe(-.55, -.95, a) * .5 + .5 * stufe(-.074, -.084, z) + .8 * stufe(.0016, .0004, ax), 0, .85))
    m.nach = nach; return [m]


def vollbart():
    """Roter Vollbart: kantiger Block um den Kiefer, unten in Spitzen; Lippen frei."""
    fluss = lambda P_: np.arctan2(P_[:, 0], -(P_[:, 1] - .045)) * (1 + 1.2 * np.maximum(-.07 - P_[:, 2], 0))                          # die Büschel fallen von den Wangen nach unten

    def dicke(Pk):
        x, y, z = np.abs(Pk[:, 0]), Pk[:, 1], Pk[:, 2]; oben = -.056 + .026 * stufe(.034, .062, x) + .060 * stufe(.066, .080, x); t = stufe(.004, -.022, z - oben) * stufe(.030, .010, y + .25 * np.minimum(z + .10, 0)) * stufe(-.172, -.150, z + .010 * np.abs(np.sin(fluss(Pk) * 13 + 1)))
        mund = np.exp(-((x / .025) ** 4 + ((z + .0750) / .0095) ** 4)); sch = np.exp(-(((z + .0565) / .0090) ** 2)) * stufe(.042, .028, x) * (y < -.05)
        return np.maximum(t * (.0045 + .0060 * stufe(-.045, -.080, z) + .0190 * stufe(-.085, -.125, z) * stufe(.02, -.03, y)), .0090 * sch) * (1 - mund) - .004 * (1 - np.maximum(t, sch)) - .004 * mund

    def f(Pk):
        w = fluss(Pk); r = .0026 * np.abs(np.sin(w * 13 + .8 * np.sin(Pk[:, 2] * 55 + w * 2) + 1)) ** .7 - .0013 + .0007 * np.sin(w * 71)
        g = G.abstand(Pk); d = dicke(Pk); return smax(g - d - r * stufe(.002, .008, d), -g - .012, .002)
    m = feld(f, (-.112, -.150, -.195), (.112, .060, .030), .0030, True, name='bart', art='haar', farbe=P['haar'][0], ziel=1100, dichte=1.5); g, h, d = P['haar']

    def nach(T, c):
        z = T.Q[:, 2]; w = fluss(T.Q); a = rausch(np.c_[w * 11, z * 14, 0 * z], 1, 3) + .5 * rausch(np.c_[w * 34, z * 20, 0 * z], 1, 7); k = np.abs(np.sin(w * 13 + .8 * np.sin(z * 55 + w * 2) + 1)); c = np.broadcast_to(hexf(g), c.shape) * (1 + .06 * rausch(T.Q, 50, 8))[:, None]
        c = mix(c, hexf(h) + 0 * c, stufe(.0, .8, a) * stufe(.2, .8, k) * .55); return mix(c, hexf(d) + 0 * c, np.clip(stufe(.35, .05, k) * .65 + stufe(-.3, -.9, a) * .4, 0, .75))
    m.nach = nach; return [m]


def zopf():
    """Geflochtener Zopf: aus dem Nacken über die linke Schulter nach vorn."""
    C = kurve([(.030, .098, -.070), (.070, .092, -.094), (.118, .062, -.112), (.150, .008, -.124), (.152, -.044, -.150), (.140, -.086, -.196), (.132, -.112, -.252)], 21); t = norm(np.gradient(C, axis=0)); T = []

    def f(Pk):
        d = None
        for i in range(20):
            n = norm(np.cross(t[i], A(0, -1, .2))); s = 1 if i % 2 else -1; r = .0195 * (1 - .021 * i); e = ellipsoid(Pk, C[i] + n * s * r * .42, (r * 1.15, r * .74, r * .86), rahmen(t[i] + n * s * -.75, np.cross(t[i], n))); d = e if d is None else smin(d, e, .0035)
        return d
    m = feld(f, C.min(0) - .03, C.max(0) + .03, .0022, True, name='zopf', art='haar', farbe=P['haar'][0], ziel=560); T.append(_haarmal(m, t[10], 900))
    e, u = C[-1], t[-1]; T.append(feld(lambda Pk: smax(kapsel(Pk, e - u * .012, e + u * .004, .0118), np.abs((Pk - e) @ u + .004) - .0075, .002), e - .025, e + .025, .0018, True, name='haarband', art='stoff', farbe='e0a92e', ziel=50))
    T.append(_bueschel([e - u * .002, e + u * .014 + A(.002, 0, 0), e + u * .034 + A(-.003, -.004, 0)], .0100, .0085, 3)); return T


def braue(s):
    B = P['brauen']; pts = [(s * x, z + (.0012 if s < 0 else 0)) for x, z in B['l']][::s]

    def f(Pk):
        q = Pk[:, [0, 2]]; v = KO.polyfeld(q, pts); w = .00035 * np.sin((Pk[:, 0] * s - Pk[:, 2] * .8) * 1000); return smax(G.abstand(Pk) - np.clip(.0006 - v * 1.1, 0, B['dick']) - w, v + w * 1.4, .0010)
    m = feld(f, (min(0, s * .078), -.125, .006), (max(0, s * .078), -.045, .048), .0010, True, name='braue', art='haar', farbe=B['farbe'], ziel=150, dichte=2.0)
    m.nach = lambda T, c: mix(np.broadcast_to(hexf(B['farbe']), c.shape) * 1., hexf(B['glanz']) + 0 * c, .7 * stufe(.1, .7, rausch(np.c_[T.Q[:, 0] * s - T.Q[:, 2] * .8, T.Q[:, 0] * .1, 0 * T.Q[:, 0]], 700, 3)))
    return m


def haare(wer):
    if wer == 'ruiz': return [kappe(.0065)] + schnauzer()
    if wer == 'wehr1': return [kappe(.0040, rille=.0016, ziel=420, wuchs=(0, .95, -.3))] + zopf()
    if wer == 'wehr2': return [kappe(.0070, ziel=380)] + vollbart()
    p = KO._pol; T = [kappe(.0070, ziel=460)]
    for i, (l, b) in enumerate((([(-34, 46, .003), (-30, 34, .007), (-24, 15, .008), (-33, 2, .007)], .0225), ([(-4, 47, .003), (0, 36, .007), (8, 16, .009), (-2, 0, .008)], .0240), ([(24, 46, .003), (27, 34, .007), (36, 18, .008), (27, 5, .007)], .0215), ([(48, 42, .003), (49, 28, .008), (55, 8, .008)], .0180), ([(-52, 42, .003), (-52, 27, .008), (-56, 6, .008)], .0180))): T.append(_bueschel([p(*q) for q in l], b, .0065, 1 + i, voll=.8, dreh=.2 * (-1) ** i))
    for s in (-1, 1): T.append(_bueschel([p(s * 70, 20, .004), p(s * 76, 0, .008), p(s * 72, -18, .003)], .0120, .006, 9 + s, voll=.8))
    return T


# ------------------------------------------------------------------------------------------------ Zusammen

def gesicht(ziel):
    F_ = KO._g['F']; F_ = F_[(KO._g['V'][F_][:, :, 2] > -.150).all(1)]                       # der Hals endet unter dem Tuch
    m = Netz(KO._g['V'], F_, name='gesicht', art='haut', farbe=P['haut']['grund'], dichte=2.0, ziel=ziel); m.innen = KO._g['lippen'].copy()
    if ziel >= 7000: G_ = KO._g['G']; m.grobF = G_[(KO._g['V'][G_][:, :, 2] > -.150).all(1)]
    m.mal = mal_haut; m.nach = nach_haut; return m


def kopf(wer, teile=('helm',), ziel=8000):
    T = [gesicht(ziel)]
    for V, F, _ in KO._g['zaehne']: m = Netz(V, F, name='zahn', art='haut', farbe='ddd0ba', dichte=.6, ziel=120); m.pinsel = 'kunst'; T.append(m)
    for s in (-1, 1): e = KO.auge(s, (-.02 * s, -1, -.02)); e.ziel = 160; T += [e, braue(s)]
    return T + haare(wer) + (KO.helm() if 'helm' in teile else [])
