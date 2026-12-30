"""Funke 3.0, Kopf: Gesicht aus funke_gesicht.py (mit Mimik), volle Haare, Narbe; Ersatz für helden_funke_kopf.py, das bis zum Umstieg die Figur im Spiel baut.
roter Lederhelm nach amerikanischer Art mit Kamm, langer Nackenkrempe, Schild mit messingner 9 und seitlicher Lampe.
Gebaut um die Augenmitte (Ursprung), Blick nach −y; helden_funke.py setzt ihn auf den Hals."""
import math
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from funke_form import (A, Netz, norm, stufe, smin, smax, kapsel, kette, ellipsoid, quaderf, feld, versatz, gitter, bahn, kurve, glied, rahmen, rausch, fbm, punktgrate)
from funke_malen import hexf, mix
from funke_schrift import _maske, naht, text
from funke_koerper import russ, kratzer

import funke_gesicht as G
_g = G.lade(); AUGEN = {s: a[0] for s, a in _g['augen'].items()}; R_AUGE = _g['augen'][1][1]
gesichtsfeld = G.abstand


def auf_haut(x, z, ab=0.0):
    """Punkt vorn auf dem Gesicht."""
    return G.strahl(A(x, 0, z), (0, -1, 0)) - A(0, ab, 0)


NARBE = [(-.0500, .0600), (-.0465, .0460), (-.0480, .0350), (-.0445, .0200)]
MUND = -.0770


def _lid(Q, s, j):
    d, i = cKDTree(_g['lid'][s, j]).query(Q, distance_upper_bound=.012, workers=-1); return np.where(np.isfinite(d), d, 1)


def mal_haut(T, c):
    """Eigenfarbe der Haut: kein gemaltes Licht, nur warme und kühle Zonen, Bartschatten, Ruß."""
    Q = T.Q; x, y, z = Q.T; ax = np.abs(x); fleck = lambda p, r: np.exp(-(((Q - A(*p)) / A(*r)) ** 2).sum(1)); ab = lambda p, r: np.exp(-(((np.c_[ax, y, z] - A(*p)) / A(*r)) ** 2).sum(1))
    c = mix(c, hexf('cf6f4e') + 0 * c, np.clip(.50 * ab((.050, -.07, -.036), (.024, .035, .017)) + .50 * fleck((0, -.115, -.040), (.016, .02, .012)) + .6 * ab((.105, .03, -.012), (.018, .04, .04)), 0, .75))
    c = mix(c, hexf('e8ab7e') + 0 * c, np.clip(.45 * fleck((0, -.10, -.004), (.006, .03, .030)) + .35 * ab((.052, -.07, -.014), (.016, .03, .008)) + .3 * fleck((0, -.09, .052), (.05, .04, .016)), 0, .5))
    c = mix(c, hexf('a35a4a') + 0 * c, .42 * np.clip(ab((.0365, -.09, .004), (.026, .04, .017)), 0, 1))
    wange = -.060 + .034 * stufe(.034, .080, ax) + .085 * stufe(.074, .086, ax); bart = stufe(.012, -.008, z - wange) * stufe(-.165, -.128, z) * stufe(.050, .015, y)
    bart = np.maximum(bart, .85 * np.exp(-((z + .0610) / .0060) ** 2) * stufe(.040, .026, ax) * (y < -.07)) * (1 - np.clip(T.innen * 1.6, 0, 1))
    c = mix(c, hexf('6b4a50') + 0 * c, np.clip(bart * (.50 + .28 * fbm(Q, 60, 4, 2)), 0, .56))
    s_ = np.abs(((z * .9 + ax * .55 + .0012 * fbm(Q, 90, 5, 2)) / .0056) % 1 - .5); return mix(c, hexf('3a2a38') + 0 * c, bart * stufe(.20, .11, s_ + .10 * fbm(Q, 120, 6, 2) + .12 * fbm(Q, 35, 9, 2)) * .16)


def nach_haut(T, c):
    Q = T.Q; x, y, z = Q.T; fleck = lambda p, r: np.exp(-(((Q - A(*p)) / A(*r)) ** 2).sum(1))
    tief = stufe(.30, .10, T.ao) * (np.abs(z - MUND) < .03) * (np.abs(x) < .040) * (y > -.088) * (y < -.0); c = mix(c, hexf('4a1c22') + 0 * c, tief * .9)      # Mundhöhle
    l = stufe(.35, .65, T.innen) * (1 - tief); oben = z > MUND; c = mix(c, np.where(oben[:, None], hexf('a04e44'), hexf('bd6a58')) + 0 * c, l * .62)
    for s in (-1, 1):                                                  # Oberlid als kräftige, außen dickere Linie; Unterlid nur ein Hauch
        nah = np.linalg.norm(Q - AUGEN[s], axis=1) < R_AUGE + .012; a = AUGEN[s]; u = np.clip((x - a[0]) * s / .023, -1.2, 1.2)
        do, du = _lid(Q, s, 2), _lid(Q, s, 1); b_ = .0021 + .0016 * stufe(-.4, .6, u) * stufe(1.15, .85, u)
        c = mix(c, hexf('8a4438') + 0 * c, nah * np.exp(-((do - .0068) / .0012) ** 2) * (z > a[2] + .004) * .75); c = mix(c, hexf('8c4a42') + 0 * c, nah * stufe(.0022, .0010, du) * .7); c = mix(c, hexf('1f1013') + 0 * c, nah * stufe(b_ + .0007, b_, do) * .96)
        c = mix(c, hexf('7a4450') + 0 * c, np.exp(-((du - .0070) / .0024) ** 2) * (z < a[2] - .006) * nah * .30)
    p = np.array(NARBE); dn = np.full(len(x), 1.0)                    # Narbe durch die rechte Braue
    for a, b in zip(p, p[1:]):
        t = np.clip((np.c_[x, z] - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); dn = np.minimum(dn, np.linalg.norm(np.c_[x, z] - a - t[:, None] * (b - a), axis=1))
    vn = (y < -.04); c = mix(c, hexf('b0564a') + 0 * c, np.exp(-(dn / .0032) ** 2) * .7 * vn); c = mix(c, hexf('f8d0b4') + 0 * c, np.exp(-(dn / .0014) ** 2) * .95 * vn)
    w = np.zeros(len(x)); n = fbm(Q @ rahmen((1, 0, .45), (0, 0, 1)).T * [.35, 1, 1], 130, 9, 3)                                      # Ruß
    for o, r, k in (((.062, -.055, -.038), (.018, .03, .010), .85), ((-.066, -.040, -.072), (.012, .03, .016), .45), ((.036, -.09, .056), (.026, .04, .009), .60), ((-.03, .01, -.160), (.03, .04, .02), .35)): w = np.maximum(w, k * fleck(o, r))
    return mix(c, hexf('4a333a') + 0 * c, np.clip(w * stufe(-.30, .60, n + w * .4) * .70, 0, .65))


def auge(s, blick):
    """Augapfel mit gemalter Iris, Pupille und zwei Glanzlichtern."""
    c = AUGEN[s]; b = norm(A(*blick)); n1, n2 = 40, 28
    th = np.linspace(0, 1.75, n2); ph = np.linspace(0, 2 * np.pi, n1, endpoint=False); PH, TH = np.meshgrid(ph, th, indexing='ij')
    R = rahmen(b, (0, 0, 1)); k = np.stack([np.cos(TH), np.cos(PH) * np.sin(TH), np.sin(PH) * np.sin(TH)], -1)
    woelb = 1 + .035 * np.exp(-(TH / .42) ** 4)
    m = gitter((k * woelb[..., None]) @ R * R_AUGE + c, True, name='auge', art='auge', farbe='f2ece4', Q=k * R_AUGE, dichte=2.6, ziel=420)
    if (m.N * (m.V - c)).sum() < 0: m.F = m.F[:, ::-1]; m.N = -m.N

    def mal(T, c_):
        y, z = T.Q[:, 1], T.Q[:, 2]; r = np.hypot(y, z); a = np.arctan2(z, y)
        c_ = mix(hexf('e4d9c9') + 0 * c_, hexf('b98a86') + 0 * c_, stufe(.013, .021, r) * .6); K = R_AUGE / .0236
        iris = mix(hexf('183d49') + 0 * c_, hexf('4da8b4') + 0 * c_, np.clip(.55 - z / .012 + .16 * np.sin(a * 11 + 2 * np.sin(a * 5)), 0, 1)); iris = mix(iris, hexf('122a34') + 0 * c_, stufe(.0082 * K, .0092 * K, r))
        c_ = mix(c_, iris, 1 - stufe(.0096 * K, .0102 * K, r)); c_ = mix(c_, hexf('111525') + 0 * c_, 1 - stufe(.0040 * K, .0045 * K, r))
        c_ = c_ * (1 - .45 * stufe(.0035, .0085, z))[:, None]                        # Schatten des Oberlids
        l1 = np.hypot(y - .0034 * L1, (z - .0030) * 1.15); return mix(c_, hexf('fff0d7') + 0 * c_, 1 - stufe(.0022, .0026, l1))
    L1 = 1.0 if (R @ A(-1, 0, 0))[1] > 0 else -1.0                                # Licht oben von seiner Rechten
    m.mal = mal
    return m


BRAUE = {-1: [(.0110, .0165), (.0120, .0285), (.0460, .0395), (.0700, .0265), (.0450, .0285)],
         1: [(.0110, .0125), (.0120, .0245), (.0470, .0325), (.0690, .0175), (.0460, .0215)]}


def braue(s):
    """Kantige, flach aufliegende Braue: innen breit, außen spitz; rechts hochgezogen und von der Narbe geteilt, links tief."""
    pts = [(s * x, z) for x, z in BRAUE[s]][::s]

    def f(P):
        q = np.c_[P[:, 0] + (P[:, 2] - .03) * .05, P[:, 2]]; v = polyfeld(q, pts); w = .00025 * np.sin((P[:, 0] * s * 1.0 - P[:, 2] * .8) * 1100)
        d = smax(gesichtsfeld(P) - np.clip(.0006 - v * .8, 0, .0040) - w * .6, v + w, .0010)
        return smax(d, .0016 - np.abs(P[:, 0] + .0465 + (P[:, 2] - .04) * .25), .0008) if s < 0 else d
    m = feld(f, (min(0, s * .076), -.125, .008), (max(0, s * .076), -.05, .046), .0009, True, name='braue', art='haar', farbe='30202a', ziel=260, dichte=2.0)
    m.mal = lambda T, c: mix(c, hexf('6b4030') + 0 * c, .7 * stufe(.35, .8, rausch(np.c_[(T.Q[:, 0] * s - T.Q[:, 2] * .8), T.Q[:, 0] * .12, 0 * T.Q[:, 0]], 900, 3)))
    return m


def straehne(pts, br, dick=.0100, weg=None, farbe='2e1c18', dreh=0.0, saat=0, voll=.55):
    """Eine große Haargruppe: kantig gewölbter Keil, der in eine scharfe Spitze läuft."""
    n, k = 49, 32; C = kurve(pts, n); t = norm(np.gradient(C, axis=0)); N = C - (A(0, .02, .0) if weg is None else A(*weg)); N = norm(N - t * (N * t).sum(1, keepdims=True)); B = np.cross(t, N); u = np.linspace(0, 1, n)
    b = br * (voll + (1 - voll) * stufe(0, .40, u)) * np.clip(1 - np.clip((u - .45) / .55, 0, 1) ** 1.5, 0, 1) + .0002; d = dick * np.minimum(1, b / br * 1.5) + .0001; ph = 2 * np.pi * np.arange(k) / k; x, y = np.cos(ph), np.sin(ph)
    h = np.where(y > 0, 1 - np.abs(x - .18) ** 1.4 * .85, -.55 * np.sqrt(np.clip(1 - x * x, 0, 1))) ; h = np.where((y > 0) & (np.abs(x) > .97), .05, h); w = dreh * u
    B2, N2 = B * np.cos(w)[:, None] + N * np.sin(w)[:, None], N * np.cos(w)[:, None] - B * np.sin(w)[:, None]
    V = C[:, None] + B2[:, None] * (x * b[:, None])[..., None] + N2[:, None] * (h * d[:, None])[..., None]; Q = np.stack([np.broadcast_to(x * .5, V.shape[:2]) + saat, np.broadcast_to(u[:, None], V.shape[:2]), 0 * V[..., 0]], -1)
    m = gitter(np.swapaxes(V, 0, 1), True, name='haar', art='haar', farbe=farbe, Q=np.swapaxes(Q, 0, 1), dichte=1.3, ziel=70)
    if (m.N * (m.V - np.tile(C, (k, 1)))).sum() < 0: m.F = m.F[:, ::-1]; m.N = -m.N
    I = np.arange(k * n).reshape(k, n)[[0, 3, 7, 11, 16, 21, 27]][:, [0, 12, 24, 33, 42, 48]]; a, c = I, np.roll(I, -1, 0); q = np.stack([a[:, :-1], c[:, :-1], c[:, 1:], a[:, 1:]], -1).reshape(-1, 4); G = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    X = m.V[G]; o = (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * m.N[G].sum(1)).sum(); m.grobF = G if o > 0 else G[:, ::-1]

    ton_ = 1 + .16 * np.sin(saat * 2.4)                                       # ein Grundton je Strähne

    def nach(T, c):                                                         # ein Glanzstreifen entlang der Strähne, wenige dunkle Haarlinien, dunkle Wurzel
        x, u = (T.Q[:, 0] - saat) * 2, T.Q[:, 1]; b = x - .18 + .10 * np.sin(u * 4 + saat); g = stufe(.17, .10, np.abs(b)) * stufe(.12, .30, u) * stufe(.86, .55, u); l = np.minimum(np.abs(b + .52), np.abs(b - .48))
        c = np.broadcast_to(hexf('372220') * ton_, c.shape) * (.72 + .28 * stufe(.0, .30, u))[:, None] * (1 + .05 * rausch(np.c_[x * 5 + saat, u * 1.5, 0 * u], 1.0, 4))[:, None]
        return mix(mix(c, hexf('80503c') + 0 * c, g * .75), hexf('1a1014') + 0 * c, stufe(.045, .02, l) * stufe(.1, .3, u) * .7)
    m.nach = nach; return m


def _pol(a, h, auf=0.0):
    """Punkt über der Haut: a = Winkel um den Kopf (0 vorn, + links), h = Höhe in Grad."""
    a, h = np.radians(a), np.radians(h); r = A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h)); return G.strahl(A(0, .025, .030), r) + r * auf


def haare():
    """Dunkler kurzer Grund, darüber wenige große Strähnen: oben länger und unordentlich nach hinten links, drei fallen unter dem Helm in die Stirn, Seiten und Nacken kurz.
    Alles bleibt unter der Helmschale (oben 5 cm, seitlich 2 cm Luft)."""
    def kappe(P):
        y, z, x = P[:, 1], P[:, 2], np.abs(P[:, 0]); g = gesichtsfeld(P); kante = np.interp(y, [-.080, -.058, -.030, -.012, .008, .045, .075, .13], [.082, .070, .052, -.020, -.022, .030, -.062, -.086])
        voll = .0060 + .0070 * stufe(.075, .125, z) * stufe(-.095, -.055, y) + .0050 * stufe(.05, .09, y) * stufe(-.05, .02, z)
        return smax(smax(g - voll, -g - .001, .001), kante + .003 * np.sin(x * 260 + y * 150) - z, .003)
    k = feld(kappe, (-.112, -.10, -.10), (.112, .15, .165), .0030, True, name='haarkappe', art='haar', farbe='241613', ziel=700); T = [k]; P = _pol
    def zug(pts, b, d, saat, **kw): T.append(straehne([P(*q) for q in pts], b, d, dreh=kw.pop('dreh', 0), saat=saat, **kw))
    # Oberkopf: breite, überlappende Bahnen vom Ansatz nach hinten links, vorn hochgestellt
    for i, (a, h0, h1, e, b, auf) in enumerate(((-58, 40, 62, -140, .030, .013), (-36, 46, 70, -156, .031, .019), (-14, 49, 78, -172, .033, .025), (10, 49, 78, 172, .034, .027), (34, 46, 70, 158, .032, .021), (57, 40, 62, 142, .030, .014))):
        zug([(a, h0, .002), (a * 1.08, h0 + 10, auf), (a * 1.45, h1, auf + .004), (e, 74, auf + .002), (e, 44 - 5 * (i % 2), .012)], b, .0120, 10 + i, voll=.8, dreh=(.12, -.1)[i % 2])
    for i, (a, h, e, f, b, auf) in enumerate(((-20, 58, -62, 80, .021, .031), (22, 57, -10, 86, .023, .034), (48, 60, 90, 76, .019, .027), (-150, 80, -168, 46, .023, .024), (120, 78, 166, 42, .024, .025))): zug([(a, h, auf - .016), ((a + e) / 2, (h + f) / 2, auf), (e, f, auf - .002)], b, .0105, 20 + i, voll=.8)
    # Stirn: drei markante Strähnen und eine kleine Spitze, bewusst ungleich; unter dem Helmrand bleiben sie flach
    zug([(-30, 58, .012), (-27, 36, .005), (-19, 15, .0065), (-27, 1, .007)], .0220, .0060, 1, voll=.8, dreh=.25)
    zug([(6, 58, .013), (9, 37, .005), (22, 16, .0070), (16, -1, .008)], .0250, .0062, 2, voll=.8, dreh=-.2)
    zug([(36, 55, .012), (37, 34, .005), (47, 15, .0065), (41, 2, .007)], .0210, .0060, 3, voll=.8)
    zug([(-50, 52, .010), (-49, 32, .009), (-44, 8, .007)], .0175, .0065, 4, voll=.8, dreh=.2)
    zug([(-8, 54, .010), (-5, 38, .009), (1, 21, .006)], .0130, .0060, 5, voll=.8, dreh=-.15)
    # Seiten: kurz, nach hinten gekämmt; Koteletten
    for s in (-1, 1):
        for i, (q, b) in enumerate((([(s * 60, 42, .006), (s * 84, 34, .008), (s * 112, 16, .007)], .0250), ([(s * 64, 24, .003), (s * 84, 16, .011), (s * 106, 5, .005)], .0205), ([(s * 94, 46, .008), (s * 120, 30, .009), (s * 146, 9, .007)], .0270), ([(s * 104, 20, .004), (s * 126, 8, .011), (s * 148, -10, .005)], .0215))): zug(q, b, .0085, 30 + i * 2 + s, voll=.8)
        zug([(s * 72, 14, .003), (s * 76, -4, .006), (s * 74, -20, .003)], .0110, .0055, 40 + s, voll=.8)
    # Hinterkopf und Nacken
    for i, (a, h1, b) in enumerate(((-146, -26, .0250), (-164, -38, .0260), (178, -32, .0270), (161, -39, .0260), (145, -26, .0250))): zug([(a, 40, .010), (a + 3, 8, .015), (a - 3, h1, .006)], b, .0105, 50 + i, voll=.85)
    return T


def _seite(s, y, z): return G.strahl(A(0, y, z), (s, 0, 0))
def _hinten(x, z): return G.strahl(A(x, 0, z), (0, 1, 0))[1]


# ------------------------------------------------------------------------------------------------ Helm

HZ, HY = .0620, .0180                       # Helmrand über den Brauen, Mitte


KERBE = 2 * np.pi - 1.95                    # Schaden an seiner rechten Seite: ausgebrochener Rand, darüber eine Delle


def helmform(ph, s):
    """Ober- und Unterseite als Profil: s 0 Scheitel .. .55 Ansatz .. 1 Krempenkante .. 1.4 Unterseite innen."""
    c, si = -np.cos(ph), np.sin(ph); hinten, vorn = np.maximum(c, 0), np.maximum(-c, 0)
    n = 2.15; rx, ry = .1075, np.where(c < 0, .1310, .1330)
    ro = ((np.abs(si) / rx) ** n + (np.abs(c) / ry) ** n) ** (-1 / n)
    ek = np.abs((ph + np.pi / 8) % (np.pi / 4) - np.pi / 8); kant = np.cos(np.pi / 8) / np.cos(np.pi / 8 - ek)            # acht ebene Felder zwischen den Rippen
    ro = ro * (1 + .62 * (kant - 1))
    a = np.abs((ph + np.pi) % (2 * np.pi) - np.pi)                                 # Schirm: vorn zwei Ecken und ein flacher Bug, hinten lang und tief gezogen
    weit = .024 + .024 * vorn ** 5 + .024 * np.exp(-((a - .62) / .15) ** 2) + .010 * np.exp(-(a / .12) ** 2) + .106 * hinten ** 2.2; ab = .002 + .013 * vorn ** 4 + .116 * hinten ** 2.4 + .004 * np.abs(si)
    weit = weit * (1 - .50 * np.exp(-((ph - KERBE) / .055) ** 2) - .22 * np.exp(-((ph - KERBE - .13) / .05) ** 2))
    k = np.clip(s / .55, 0, 1); w = k * np.pi / 2
    r = ro * np.sin(w) ** (2 / 2.25); z = .1270 * np.maximum(np.cos(w), 0) ** (2 / 2.25)
    b = np.clip((s - .55) / .45, 0, 1); u = np.clip((s - 1) / .4, 0, 1)
    hohl = .012 * np.exp(-((b - .0) / .22) ** 2) * (s > .4)                      # weicher Übergang Kalotte -> Krempe
    r = r + weit * b - hohl * 0; z = z - ab * b ** 1.5 + .0035 * stufe(.86, 1, b)
    r = np.where(u > 0, ro + weit * (1 - u) - .003, r); zu = -ab * (1 - u) ** 1.5 - .0065; z = np.where(u > 0, zu, z)
    return r, z, si, c, ro


def helm():
    nu = 384; ph = np.linspace(0, 2 * np.pi, nu, endpoint=False); grob = [.004, .06, .12, .18, .24, .30, .37, .45, .53, .56, .62, .73, .85, .95, .994, 1.0, 1.02, 1.20, 1.40]
    s = np.unique(np.r_[grob, np.linspace(.004, .55, 80), np.linspace(.555, 1, 90), np.linspace(1.004, 1.4, 40)])
    PH, S = np.meshgrid(ph, s, indexing='ij'); r, z, si, c, ro = helmform(PH, S)
    # acht Nähte mit Wulst, vorn-hinten am kräftigsten
    d = 1e9
    for i in range(8):
        a = (PH - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi; d = np.minimum(d, np.abs(a) * np.maximum(r, .001))
    rip = np.exp(-(d / .0080) ** 2) * stufe(.02, .10, S) * stufe(.60, .50, S) * (1 - .75 * stufe(.95, .75, np.abs((PH + np.pi) % (2 * np.pi) - np.pi)) * stufe(.18, .30, S)); feldw = .0030 * np.cos(4 * PH) ** 2 * 0
    V = np.stack([si * r, HY + c * r, HZ + z], -1); du = np.gradient(V, axis=0); dv = np.gradient(V, axis=1); n = norm(np.cross(du, dv)); n[:, 0] = [0, 0, 1]
    aus = np.sign((n * (V - A(0, HY, HZ + .02))).sum(-1, keepdims=True)); n = np.where(S[..., None] <= 1, n * aus, n)
    h = .0115 * rip + .0016 * np.exp(-((S - .56) / .012) ** 2) + .0024 * np.exp(-((S - .975) / .014) ** 2)
    delle = .0100 * np.exp(-(((V - A(-.098, .020, .125)) / A(.03, .026, .020)) ** 2).sum(-1)) + .0030 * np.exp(-(((V - A(.05, -.08, .15)) / .016) ** 2).sum(-1)); h = h - delle
    V = V + n * h[..., None]
    m = gitter(V, True, name='helm', art='kunst', farbe='a3161f', Q=V.copy(), H=h * .5, ziel=1900, dichte=1.25)
    I = np.arange(nu * len(s)).reshape(nu, -1)[::8][:, np.searchsorted(s, grob)]; a, b = I, np.roll(I, -1, 0); q = np.stack([a[:, :-1], b[:, :-1], b[:, 1:], a[:, 1:]], -1).reshape(-1, 4); G = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    if (m.N * (m.V - A(0, HY, HZ - .03))).sum() < 0: m.F = m.F[:, ::-1]; m.N = -m.N
    X = m.V[G]; m.grobF = G if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * m.N[G].sum(1)).sum() > 0 else G[:, ::-1]
    m.innen = np.where(S > 1.16, 1., np.where(S > .955, .45, 0.)).reshape(-1)

    def mal(T, c_):
        Q = T.Q; x, y, z = Q.T; w = np.arctan2(x, -(y - HY)); g = z - HZ
        c_ = mix(c_, hexf('cf2c28') + 0 * c_, stufe(.03, .11, g) * .6); c_ = mix(c_, hexf('7c101c') + 0 * c_, stufe(.02, -.03, g) * .55)
        a = np.abs((w * 4 / np.pi + .5) % 1 - .5) * np.pi / 4 * np.hypot(x, y - HY)
        c_ = naht(c_, a - .0060, Q[:, 2] * 1.3 + np.hypot(x, y - HY), 'f0a07a', (g > .008) & (T.innen < .5), .0060, .0007)
        c_ = np.where((T.innen > .22)[:, None], hexf('35202a'), c_); c_ = np.where((T.innen > .5)[:, None], hexf('2a1218'), c_)
        return c_

    def nach(T, c_):
        Q = T.Q; x, y, z = Q.T; g = z - HZ; k = .7 * fbm(Q, 48, 3, 4) + .5 * fbm(Q, 170, 8, 3) - .10 + .10 * stufe(60, 300, T.K)
        c_ = np.where((kratzer(Q, (1, .6, .2), 200) & (T.innen < .5))[:, None], hexf('f08a70'), c_)                          # Kratzer
        ab_ = stufe(.40, .45, k) * (T.innen < .5); c_ = mix(c_, hexf('5a1a1c') + 0 * c_, ab_ * .85); c_ = mix(c_, hexf('c7a48c') + 0 * c_, stufe(.47, .50, k) * (T.innen < .5) * .8)
        c_ = mix(c_, hexf('2c1a20') + 0 * c_, .85 * stufe(.25, .75, np.exp(-(((Q - A(-.105, .03, .115)) / A(.05, .040, .030)) ** 2).sum(1)) + .35 * k)); c_ = mix(c_, hexf('b9a79c') + 0 * c_, .8 * stufe(.42, .46, k + .55 * np.exp(-(((Q - A(-.110, .025, .125)) / .022) ** 2).sum(1))) * (Q[:, 0] < -.06) * (T.innen < .2))
        r = np.exp(-(((Q - A(.075, .03, .12)) / A(.05, .06, .045)) ** 2).sum(1)) + .8 * stufe(.0, -.045, g) * (y > .08) + .5 * np.exp(-(((Q - A(-.05, -.12, .05)) / .03) ** 2).sum(1))
        return russ(c_, Q, r * .85, 71, 24)
    m.mal = mal; m.nach = nach; m.pinsel = 'lack'
    T = [m]
    # Kamm: läuft vom Schild über den Scheitel nach hinten
    def kamm(P):
        a = np.arctan2(P[:, 2] - HZ + .012, -(P[:, 1] - HY)); q = np.hypot((P[:, 1] - HY) / np.where(P[:, 1] < HY, .1315, .1335), (P[:, 2] - HZ) / .1270)
        rr = np.hypot(P[:, 1] - HY, P[:, 2] - HZ); d = rr - rr / q; ho = .0165 * stufe(.5, 1.1, a) * stufe(3.05, 2.3, a)
        return smax(np.abs(P[:, 0]) - .0068 + .16 * np.clip(d, 0, .02), smax(d - ho, -d - .006, .002), .0025)
    k = feld(kamm, (-.012, -.142, HZ + .01), (.012, .17, HZ + .155), .0015, True, name='kamm', art='kunst', farbe='a81a22', ziel=220); k.mal = mal_kamm; k.pinsel = 'lack'; T.append(k)
    # Zierband und Lederschild
    n2 = 120; ph = np.linspace(0, 2 * np.pi, n2); vv = np.linspace(.0010, .0135, 8); PH, VV = np.meshgrid(ph, vv, indexing='ij')
    ro = helmform(PH, np.full_like(PH, .55))[4]; na = np.abs((PH + np.pi / 8) % (np.pi / 4) - np.pi / 8) * ro            # das Band läuft über die Rippen
    ro = ro * (1 - .10 * (VV / .118) ** 2) + .0040 + .0095 * np.exp(-(na / .0115) ** 2)
    M = np.stack([np.sin(PH) * ro, HY - np.cos(PH) * ro, HZ + .003 + VV], -1)
    b = bahn(M, .0045, Q=np.stack([PH * .1, VV, 0 * VV], -1), name='helmband', art='leder', farbe='2a2028', ziel=220)
    b.mal = lambda T, c: naht(c, np.minimum(T.Q[:, 1] - .003, .0125 - T.Q[:, 1]), T.Q[:, 0], 'c79a5c', True, .006, .0006); T.append(b)
    T += schild() + lampe() + klappen()
    return T


def mal_kamm(T, c):
    c = mix(c, hexf('d8a03c') + 0 * c, .40 * stufe(.55, .8, T.kante + .2 * fbm(T.Q, 80, 3, 2)))
    return russ(c, T.Q, .25 + 0 * T.Q[:, 0], 72, 30)


def polyfeld(q, pts):
    """Abstand zu einem Vieleck (2D)."""
    p = np.array(pts, float); d = np.full(len(q), 1e9); s = np.ones(len(q))
    for i in range(len(p)):
        a, b = p[i], p[i - 1]; e = b - a; w = q - a
        k = w - e * np.clip((w @ e) / (e @ e), 0, 1)[:, None]; d = np.minimum(d, (k * k).sum(1))
        c1 = q[:, 1] >= a[1]; c2 = q[:, 1] < b[1]; c3 = e[0] * w[:, 1] > e[1] * w[:, 0]
        s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)


def relief(t, p, R, hoehe, dick, h=.0011, breit=None, **kw):
    """Buchstaben als erhabenes Netz; R Zeilen = (Leserichtung, hoch, nach außen)."""
    M = _maske(t); H, W = M.shape; k = (H - 20) / hoehe
    S = (ndimage.distance_transform_edt(M < .5) - ndimage.distance_transform_edt(M >= .5)) / k
    bx = (W / 2) / k + .002; by = hoehe / 2 + .003

    def f(P):
        q = (P - p) @ R.T; d = ndimage.map_coordinates(S, [H / 2 - q[:, 1] * k, W / 2 + q[:, 0] * k], order=1, cval=1)
        return smax(d - .0004, np.abs(q[:, 2]) - dick / 2, .0008)
    m = feld(lambda q: f(q @ R + p), (-bx, -by, -dick), (bx, by, dick), h, **kw)          # im eigenen Rahmen rastern
    m.V = m.V @ R + p; m._neu(); m.Q = m.V.copy()
    return m


SCHILD = [(x * 1.12, z * 1.12) for x, z in [(0, .056), (.010, .049), (.020, .052), (.031, .043), (.034, .030), (.033, .004), (.027, -.016), (.012, -.030), (0, -.036), (-.012, -.030), (-.027, -.016), (-.033, .004), (-.034, .030), (-.031, .043), (-.020, .052), (-.010, .049)]]


def schild():
    n = norm(A(0, -1, .50)); R = np.array([A(1, 0, 0), np.cross(A(1, 0, 0), n) * -1, n]); R[1] = np.cross(n, R[0]); p = A(0, -.1185, HZ + .0530)
    wo = lambda P: (P - p) @ R.T
    bieg = lambda q: q[:, 2] + 5.0 * q[:, 0] ** 2
    platte = lambda ab, d, z0: (lambda P: (lambda q: smax(polyfeld(q[:, :2], SCHILD) - ab, np.abs(bieg(q) - z0) - d / 2, .0018))(wo(P)))
    a = feld(platte(0, .0060, 0), (-.045, -.180, .05), (.045, -.060, .20), .0013, True, name='schild', art='leder', farbe='2a1c22', ziel=300)
    rand = lambda P: np.maximum(platte(.0010, .0085, .0004)(P), -platte(-.0050, .03, 0)(P))
    b = feld(rand, (-.045, -.180, .05), (.045, -.060, .20), .0013, True, name='schildrand', art='metall', farbe='c98a2c', ziel=280)
    z = relief('9', p + n * .0042 + R[1] * .0085, R, .0605, .0068, name='neun', art='metall', farbe='e2a233', ziel=230)
    a.mal = lambda T, c: mix(c, hexf('5a3428') + 0 * c, .7 * stufe(.1, .6, fbm(T.Q, 50, 3, 3)))
    return [a, b, z]


def lampe():
    """Kleine Taschenlampe links am Helm, in einer Klammer."""
    c = A(.1225, -.030, HZ + .034); d = norm(A(.10, -1, -.06)); e = A(1, 0, 0)
    f = lambda P: smin(smax(kapsel(P, c + d * .060, c - d * .050, .0135), (P - c) @ d - .046, .002), smax(kapsel(P, c + d * .06, c + d * .020, .0175), np.abs((P - c) @ d - .037) - .014, .002), .003)
    m = feld(f, c - A(.03, .07, .03), c + A(.03, .07, .03), .0014, True, name='lampe', art='kunst', farbe='2d2935', ziel=240)
    m.nach = lambda T, k: np.where((np.abs((T.Q - c) @ d - .013) < .0045)[:, None], hexf('f0701e'), np.where((np.abs((T.Q - c) @ d + .034) < .003)[:, None], hexf('c9c5d0'), k))
    g = feld(lambda P: smax(np.linalg.norm(P - c - d * .044, axis=1) - .0145, -(P - c) @ d + .044, .002), c + d * .05 - .02, c + d * .05 + .02, .0021, name='linse', art='leucht', farbe='fff0c0', ziel=70)
    h = feld(lambda P: np.minimum(smax(np.abs(np.linalg.norm((P - c) - ((P - c) @ d)[:, None] * d, axis=1) - .0150) - .0022, np.abs((P - c) @ d + .012) - .0085, .001),
                                  quaderf(P, c + A(-.017, .012, -.004), (.027, .034, .022), .004)), c - A(.032, .03, .03), c + A(.025, .035, .025), .0021, name='halter', art='metall', farbe='4a4854', ziel=110)
    return [m, g, h]


def klappen():
    """Zwei hochgeklappte, bernsteinfarben getönte Visierklappen (nach alter Feuerwehrart) links und rechts vom Schild."""
    T = []
    for s in (-1, 1):
        w = np.radians(38); r = helmform(np.array([s * w]), np.array([.55]))[4][0]; n = norm(A(s * np.sin(w), -np.cos(w), .42)); c = A(s * np.sin(w) * (r + .005), HY - np.cos(w) * (r + .005), HZ + .0400); x = norm(np.cross(A(0, 0, 1), n)) * s; y = np.cross(n, x) * s; y = y if y[2] > 0 else -y; R = np.array([x, y, n])
        F = [(-.0270, -.0235), (.0230, -.0235), (.0330, -.0060), (.0290, .0190), (.0130, .0255), (-.0230, .0215), (-.0300, .0050)]
        lo = lambda P, R=R, c=c: (P - c) @ R.T
        fl = lambda P, ab, d, z=0, F=F, lo=lo: (lambda q: smax(polyfeld(q[:, :2], F) - ab, np.abs(q[:, 2] + 3.4 * q[:, 0] ** 2 - z) - d / 2, .0014))(lo(P))
        g = feld(lambda P: fl(P, -.0035, .0040), c - .045, c + .045, .0014, True, name='visierglas', art='glas', farbe='d98a2c', ziel=80)

        def mal(T_, k, lo=lo):
            q = lo(T_.Q); k = mix(hexf('7a3a22') + 0 * k, hexf('f2b04a') + 0 * k, stufe(-.02, .022, q[:, 1])); v = q[:, 0] + .55 * q[:, 1]
            return mix(k, hexf('fff0c4') + 0 * k, .75 * ((np.abs(v + .004) < .0036) | (np.abs(v - .0055) < .0014)))
        g.mal = mal
        b = feld(lambda P: np.maximum(fl(P, .0012, .0075), -fl(P, -.0036, .03)), c - .045, c + .045, .0012, True, name='visierrahmen', art='gummi', farbe='2b2835', ziel=130)
        h = feld(lambda P: np.minimum(smax(np.hypot(lo(P)[:, 1] + .0270, lo(P)[:, 2] + .001) - .0042, np.abs(lo(P)[:, 0]) - .0210, .001), quaderf(P, c - y * .0270, (.012, .012, .012), .002, R)), c - .045, c + .045, .0014, True, name='scharnier', art='metall', farbe='b98a4a', ziel=70)
        T += [g, b, h]
    return T


def gesicht():
    m = Netz(_g['V'], _g['F'], name='gesicht', art='haut', farbe='cf9068', dichte=2.0, ziel=1); m.innen = _g['lippen'].copy(); m.grobF = _g['G']; m.mal = mal_haut; m.nach = nach_haut; return m


def zaehne():
    T = []
    for V, F, _ in _g['zaehne']: m = Netz(V, F, name='zahn', art='haut', farbe='e9ddc8', dichte=.8); m.pinsel = 'kunst'; T.append(m)
    return T


def kopf():
    T = [gesicht()] + zaehne()
    for s, b in ((-1, (-.03, -1, -.03)), (1, (-.05, -1, -.03))): T += [auge(s, b), braue(s)]
    return T + haare() + helm()
