"""Funkes Kopf: gemeißeltes Gesicht (Abstandsfeld) mit schiefem Grinsen, Stoppeln, Ruß, Narbe über der rechten Braue; dunkle Strähnen;
roter Lederhelm nach amerikanischer Art mit Kamm, langer Nackenkrempe, Schild mit messingner 9 und seitlicher Lampe.
Gebaut um die Augenmitte (Ursprung), Blick nach −y; helden_funke.py setzt ihn auf den Hals."""
import math
import numpy as np
from scipy import ndimage
from funke_form import (A, Netz, norm, stufe, smin, smax, kapsel, kette, ellipsoid, quaderf, feld, versatz, gitter, bahn, kurve, glied, rahmen, rausch, fbm, punktgrate)
from funke_malen import hexf, mix
from funke_schrift import _maske, naht, text
from funke_koerper import russ, kratzer

R_AUGE = 0.0178
AUGEN = {-1: A(-0.0335, -0.0760, 0.0005), 1: A(0.0335, -0.0760, -0.0005)}
MUND = [(-0.0265, -0.0660), (-0.013, -0.0668), (0.0, -0.0662), (0.014, -0.0638), (0.0310, -0.0545)]      # Mundlinie (x, z): links hoch


def _mund(x):
    return np.interp(x, [p[0] for p in MUND], [p[1] for p in MUND])


def lider(P, s):
    """Abstand zur Lidöffnung (innen negativ). Rechts offen und neugierig, links leicht zugekniffen."""
    c = AUGEN[s]; u = np.clip((P[:, 0] - c[0]) / 0.0172, -1.2, 1.2) * s           # −1 innen, +1 außen
    q = np.clip(1 - u * u, 0, 1)
    ob = np.interp(u, [-1, -.82, -.40, .40, .84, 1], A(-.0016, .0014, .0040, .0050, .0040, .0022) * (1.0 if s < 0 else .84))      # geknickte Lidkante
    un = np.interp(u, [-1, -.45, .30, .75, 1], [-.0016, -.0042, -.0046, -.0024, .0020])
    z = P[:, 2] - c[2]
    return np.maximum(np.maximum(z - ob, un - z), (np.abs(u) - 1) * 0.0172)


# Meißelflächen: Ort, Richtung, Halbmesser, Tiefe – große ruhige Ebenen statt runder Haut
FLAECHEN = [((.0000, -.0850, .0560), (0, -1, .32), .024, .0020), ((.0420, -.0760, .0560), (.55, -1, .32), .020, .0030), ((.0660, -.0480, .0340), (1, -.55, .15), .020, .0030),
            ((.0560, -.0640, -.0180), (.62, -1, .35), .015, .0030), ((.0660, -.0420, -.0420), (1, -.62, -.28), .022, .0030), ((.0440, -.0700, -.0500), (.75, -1, -.10), .016, .0020),
            ((.0600, -.0200, -.0820), (1, -.35, -.35), .022, .0030), ((.0230, -.0800, -.1050), (.70, -1, -.25), .013, .0025), ((.0000, -.0950, -.1080), (0, -1, -.15), .010, .0020),
            ((.0330, -.0880, .0230), (.12, -1, .55), .015, .0018)]


def _flaechen(ax, d):
    if _ROH: return d
    for c, n, r, t in FLAECHEN:
        n = norm(A(*n)); q = ax - A(*c); h = q @ n; s = np.linalg.norm(q - h[:, None] * n, axis=1); nah = (s < r * 2.4) & (np.abs(d) < .03)
        if not nah.any(): continue
        # Höhe der Haut über der Ebene am Ort, einmalig je Fläche bestimmt
        if (c, t) not in _HOEHE: _HOEHE[(c, t)] = _antasten(A(*c), n) - t
        e = h[nah] - _HOEHE[(c, t)] - .55 * np.maximum(s[nah] - r, 0); d[nah] = smax(d[nah], e, .0022)
    return d


_HOEHE = {}


def _antasten(c, n):
    global _ROH
    lo, hi = -.05, .05; _ROH = True
    for _ in range(24):
        m = (lo + hi) / 2
        if gesichtsfeld((c + n * m)[None])[0] < 0: lo = m
        else: hi = m
    _ROH = False; return lo


_ROH = False


def gesichtsfeld(P):
    ax = P.copy(); ax[:, 0] = np.abs(ax[:, 0])                                  # Spiegelhälfte für das Symmetrische
    d = ellipsoid(ax, (0, .020, .045), (.0800, .100, .088))
    d = smin(d, ellipsoid(ax, (0, -.026, -.022), (.0625, .064, .080)), .030)
    d = smin(d, kette(ax, [(.0560, .012, -.034), (.0480, -.012, -.080), (.0260, -.058, -.1080), (.0, -.074, -.1130)], [.0165, .0165, .0155, .0165]), .026)
    d = smin(d, ellipsoid(ax, (.0080, -.0845, -.1080), (.0155, .0125, .0125)), .014)                       # Kinn
    d = smin(d, ellipsoid(ax, (0, -.0720, -.0640), (.0330, .0235, .0270)), .016)                            # Mundpartie
    d = smin(d, ellipsoid(ax, (.0470, -.0520, -.0200), (.0200, .0190, .0125), rahmen((.8, .6, .1), (0, .15, 1))), .018)   # Jochbein
    d = smax(d, -ellipsoid(ax, (.0600, -.060, -.0620), (.0200, .030, .0260)), .022)                         # Wangenhöhle
    d = smin(d, kette(ax, [(.0100, -.0865, .0165), (.0340, -.0850, .0250), (.0560, -.0650, .0190)], [.0105, .0125, .0095]), .012)  # Brauenbogen
    d = smax(d, -ellipsoid(ax, (.0335, -.1030, .0000), (.0195, .0200, .0135)), .010)                        # Augenhöhle
    n = kette(P, [(0, -.0865, .0140), (.0007, -.0990, -.0060), (.0003, -.1115, -.0290)], [.0082, .0088, .0116], .006)
    n = smin(n, ellipsoid(P, (0, -.1150, -.0320), (.0112, .0095, .0092)), .005)
    n = smin(n, ellipsoid(ax, (.0128, -.1005, -.0365), (.0072, .0115, .0078)), .005)
    d = smin(d, n, .009)
    d = smax(d, -kapsel(ax, (.0070, -.1065, -.0440), (.0092, -.0990, -.0400), .0032), .0030)                # Nasenloch
    d = smax(d, -kapsel(P, (0, -.1000, -.0460), (0, -.0975, -.0560), .0022), .006)                          # Philtrum
    d = _flaechen(ax, d)
    # Lippen entlang der schiefen Mundlinie
    x = np.array([p[0] for p in MUND]); z = np.array([p[1] for p in MUND])
    y = -.0955 + 14.0 * x * x + np.where(x > 0, 2.5, 0) * x * x
    ob = [(a, b - .0002, c + h) for a, b, c, h in zip(x, y, z, (.0010, .0044, .0036, .0044, .0010))]; un = [(a, b + .0008, c - h) for a, b, c, h in zip(x, y, z, (.0010, .0056, .0072, .0056, .0010))]
    d = smin(d, kette(P, ob, [.0022, .0043, .0046, .0043, .0022], .003), .0050)
    d = smin(d, kette(P, un, [.0022, .0050, .0062, .0050, .0022], .003), .0050)
    sp = [(a * 1.03, b - .0055, c) for a, b, c in zip(x, y, z)]
    d = smax(d, -kette(P, sp, [.0016, .0012, .0011, .0012, .0022]), .0026)
    d = smax(d, -ellipsoid(P, (.0345, -.0830, -.0545), (.0042, .0060, .0062)), .0060)                       # Grübchen links
    d = smax(d, -kette(P, [(.0195, -.1010, -.0350), (.0330, -.0880, -.0480), (.0400, -.0770, -.0640)], [.0010, .0026, .0008]), .0070)   # Lachfalte
    d = smax(d, -kette(P, [(-.0195, -.1010, -.0360), (-.0310, -.0890, -.0500), (-.0360, -.0810, -.0640)], [.0006, .0014, .0004]), .0060)
    d = smin(d, ellipsoid(P, (.0400, -.0720, -.0330), (.0160, .0120, .0120)), .012)                          # Wange hochgezogen
    d = smax(d, -kapsel(P, (-.012, -.1020, -.0860), (.012, -.1020, -.0850), .0030), .010)                    # Falte unter der Lippe
    d = smax(d, -kapsel(P, (0, -.1010, -.1010), (0, -.0980, -.1130), .0016), .006)
    # Lider: Schale um den Augapfel
    for s in (-1, 1):
        k = np.linalg.norm(P - AUGEN[s], axis=1); sch = k - (R_AUGE + .0030)
        sch = np.maximum(sch, P[:, 1] + .062)
        d = smin(d, sch, .0045)
        d = smax(d, -np.maximum(lider(P, s), np.maximum(P[:, 1] + .070, -.03 - 0 * k)), .0016)
        d = np.maximum(d, -(k - R_AUGE + .0008))
    # Ohren
    R = rahmen((1, .28, 0), (0, .22, 1))
    o = ellipsoid(ax, (.0800, .0180, -.0140), (.0085, .0190, .0310), R); o = smax(o, -ellipsoid(ax, (.0890, .0130, -.0100), (.0060, .0100, .0180), R), .005)
    d = smin(d, o, .005)
    # Hals
    h = kapsel(P, (0, .0240, -.060), (0, .0380, -.215), .0530, .0600)
    h = smin(h, kette(ax, [(.0560, .0300, -.050), (.0400, -.0020, -.120), (.0170, -.0260, -.190)], [.0130, .0125, .0100]), .014)
    h = smin(h, ellipsoid(P, (0, -.0290, -.140), (.0100, .0110, .0130)), .012)
    h = smin(h, kapsel(ax, (.030, .055, -.110), (.110, .050, -.215), .026, .030), .030)
    d = smin(d, h, .014)
    return smax(d, -.205 - P[:, 2], .003)


def auf_haut(x, z, ab=0.0):
    """Punkt vorn auf dem Gesicht."""
    lo, hi = -.14, -.02
    for _ in range(26):
        m = (lo + hi) / 2
        if gesichtsfeld(A(x, m, z)[None])[0] > 0: lo = m
        else: hi = m
    return A(x, lo - ab, z)


NARBE = [(-.0415, .0520), (-.0385, .0400), (-.0400, .0300), (-.0370, .0190)]


def mal_haut(T, c):
    Q = T.Q; x, y, z = Q.T; ax = np.abs(x); vorn = stufe(.0, -.05, y)
    fleck = lambda p, r: np.exp(-(((Q - A(*p)) / A(*r)) ** 2).sum(1))
    ab = lambda p, r: np.exp(-(((np.c_[ax, y, z] - A(*p)) / A(*r)) ** 2).sum(1))
    c = mix(c, hexf('cf6f4e') + 0 * c, np.clip(.60 * ab((.044, -.07, -.026), (.022, .03, .018)) + .55 * fleck((0, -.115, -.032), (.016, .02, .014)) + .7 * ab((.084, .02, -.012), (.012, .03, .03)), 0, .8))
    c = mix(c, hexf('e8ab7e') + 0 * c, np.clip(.50 * fleck((0, -.10, .0), (.006, .03, .03)) + .40 * ab((.046, -.07, -.008), (.014, .03, .008)) + .3 * fleck((0, -.09, -.105), (.014, .02, .010)), 0, .6))
    c = mix(c, hexf('a35a4a') + 0 * c, .55 * np.clip(ab((.0335, -.08, .0), (.021, .03, .013)), 0, 1))                       # Augenhöhle wärmer
    # Stoppeln: Kiefer, Kinn, Oberlippe, Koteletten – kein Vollbart
    wange = -.047 + .030 * stufe(.030, .072, ax) + .10 * stufe(.066, .078, ax)
    bart = stufe(.010, -.006, z - wange) * stufe(-.148, -.122, z) * stufe(.050, .020, y)
    ob = np.exp(-((z + .0510) / .0062) ** 2) * stufe(.036, .024, ax) * (y < -.07); bart = np.maximum(bart, .9 * ob)
    lip = np.minimum(np.abs(z - _mund(x)) , 1)
    bart = bart * (1 - np.exp(-((z + .078) / .0045) ** 2) * stufe(.022, .012, ax) * .7) * stufe(.0085, .012, np.where(z > _mund(x), lip * 1.5, lip) + stufe(.024, .030, ax) * .02)
    korn = stufe(.10, .55, rausch(Q * [1, 1, .6], 1500, 3)) ; dick = .62 + .30 * fbm(Q, 60, 4, 2)
    c = mix(c, hexf('644a50') + 0 * c, np.clip(bart * dick * .95, 0, .72))
    s_ = np.abs(((z * .9 + ax * .55 + .0012 * fbm(Q, 90, 5, 2)) / .0052) % 1 - .5); c = mix(c, hexf('3a2a38') + 0 * c, bart * stufe(.20, .11, s_ + .10 * fbm(Q, 120, 6, 2) + .12 * fbm(Q, 35, 9, 2)) * .15)      # Stoppeln als Schraffur
    fl_ = lambda p, r: stufe(.50, .58, ab(p, r) + .07 * fbm(Q, 60, 7, 2))                                                  # gemalte Schattenflächen: Wangenhöhle, unter Nase, Kiefer
    c = mix(c, hexf('8f4f4c') + 0 * c, .62 * np.maximum(np.maximum(fl_((.062, -.045, -.052), (.022, .040, .017)), fl_((.0, -.103, -.0440), (.014, .02, .0055)) * .8), fl_((.024, -.085, -.004), (.0065, .02, .017)) * .55))
    return c


def nach_haut(T, c):
    Q = T.Q; x, y, z = Q.T
    fleck = lambda p, r: np.exp(-(((Q - A(*p)) / A(*r)) ** 2).sum(1))
    # Lippen
    d = z - _mund(x); l = stufe(1.0, .72, (d / np.where(d > 0, .0074, .0115)) ** 2 + (x - .002) ** 2 / .0290 ** 2) * (y < -.068)
    c = mix(c, hexf('b25a4b') + 0 * c, l * .80); c = mix(c, hexf('e39a82') + 0 * c, l * np.exp(-((d + .0068) / .0022) ** 2) * .55)
    sp = np.exp(-(d / .0012) ** 2) * stufe(.0335, .029, np.abs(x - .002)) * (y < -.066); c = mix(c, hexf('3a1518') + 0 * c, sp * .92)
    # Lidkanten, Wimpern, Tränensack
    for s in (-1, 1):
        q = lider(Q, s); a = AUGEN[s]; dz = z - a[2]; nah = (np.linalg.norm(Q - a, axis=1) < R_AUGE + .0055) & (y < -.074)
        u = np.clip((x - a[0]) * s / .0172, -1.3, 1.3)
        w = np.where(dz > 0, .0023 + .0014 * stufe(-.2, .8, u), .0005) * stufe(1.18, .92, np.abs(u))
        c = np.where((nah & (q < w))[:, None], np.where((dz > 0)[:, None], hexf('1f1013'), hexf('8c4a42')), c)
        falte = np.exp(-((q - .0056) / .0011) ** 2) * (dz > .002) * (np.abs(u) < 1.1) * (y < -.07); c = mix(c, hexf('8a4438') + 0 * c, falte * .75)
        sack = np.exp(-((q - .0062) / .0018) ** 2) * (dz < -.002) * (np.abs(u) < .9) * (y < -.07); c = mix(c, hexf('7a4450') + 0 * c, np.clip(sack * .25 + .16 * stufe(.0120, .0050, q) * (dz < -.001) * (np.abs(u) < 1.05) * (y < -.066), 0, .8))
    # Narbe: heller, wulstiger Strich quer durch die rechte Braue
    p = np.array(NARBE); dn = np.full(len(x), 1.0)
    for a, b in zip(p, p[1:]):
        t = np.clip((np.c_[x, z] - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); dn = np.minimum(dn, np.linalg.norm(np.c_[x, z] - a - t[:, None] * (b - a), axis=1))
    vn = (y < -.04); c = mix(c, hexf('b0564a') + 0 * c, np.exp(-(dn / .0030) ** 2) * .7 * vn); c = mix(c, hexf('f8d0b4') + 0 * c, np.exp(-(dn / .0013) ** 2) * .95 * vn)
    # Ruß: Wischer auf linker Wange, Nase, Stirn, Hals
    w = np.zeros(len(x)); n = fbm(Q @ rahmen((1, 0, .45), (0, 0, 1)).T * [.35, 1, 1], 130, 9, 3)
    for o, r, k in (((.052, -.065, -.026), (.020, .03, .011), .95), ((-.056, -.055, -.060), (.014, .03, .018), .60), ((.006, -.115, -.018), (.010, .02, .007), .60), ((.030, -.09, .046), (.030, .04, .010), .8), ((-.03, -.01, -.150), (.03, .04, .02), .35),):
        w = np.maximum(w, k * fleck(o, r))
    return mix(c, hexf('33242c') + 0 * c, np.clip(w * stufe(-.35, .55, n + w * .4) * .78, 0, .8))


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
        c_ = mix(hexf('ddd3cc') + 0 * c_, hexf('b98a86') + 0 * c_, stufe(.009, .015, r) * .6)
        iris = mix(hexf('274f7c') + 0 * c_, hexf('5f9fc0') + 0 * c_, np.clip(.40 - z / .010 + .20 * np.sin(a * 13 + 3 * np.sin(a * 5)), 0, 1)); iris = mix(iris, hexf('101c34') + 0 * c_, stufe(.0056, .0066, r))
        c_ = mix(c_, iris, 1 - stufe(.0067, .0072, r)); c_ = mix(c_, hexf('0a0b16') + 0 * c_, 1 - stufe(.0027, .0031, r))
        c_ = c_ * (1 - .60 * stufe(-.0005, .0045, z))[:, None]                       # Schatten des Oberlids
        l1 = np.hypot(y - .0028 * L1, z - .0018); l2 = np.hypot(y + .0030 * L1, z + .0026)
        c_ = mix(c_, np.ones_like(c_), 1 - stufe(.0012, .0016, l1)); return mix(c_, np.ones_like(c_), .7 * (1 - stufe(.0005, .0009, l2)))
    L1 = 1.0 if (R @ A(-1, 0, 0))[1] > 0 else -1.0                                # Licht oben von seiner Rechten
    m.mal = mal
    return m


BRAUE = {-1: [(.0070, .0095), (.0085, .0205), (.0430, .0305), (.0630, .0215), (.0420, .0215)],
         1: [(.0070, .0065), (.0085, .0170), (.0440, .0235), (.0620, .0125), (.0425, .0140)]}


def braue(s):
    """Kantige, flach aufliegende Braue: innen breit, außen spitz; rechts hochgezogen und von der Narbe geteilt, links tief."""
    pts = [(s * x, z) for x, z in BRAUE[s]][::s]

    def f(P):
        q = np.c_[P[:, 0] + (P[:, 2] - .02) * .05, P[:, 2]]; v = polyfeld(q, pts); w = .00025 * np.sin((P[:, 0] * s * 1.0 - P[:, 2] * .8) * 1100)
        d = smax(gesichtsfeld(P) - np.clip(.0006 - v * .8, 0, .0040) - w * .6, v + w, .0010)
        return smax(d, .0016 - np.abs(P[:, 0] + .0395 + (P[:, 2] - .03) * .25), .0008) if s < 0 else d
    m = feld(f, (min(0, s * .07), -.12, .002), (max(0, s * .07), -.04, .042), .0009, True, name='braue', art='haar', farbe='2a1814', ziel=190, dichte=2.0)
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

    def nach(T, c):                                                         # drei, vier breite Pinselzüge und ein gebrochenes Glanzband
        x, u = T.Q[:, 0] - saat, T.Q[:, 1]; z = rausch(np.c_[x * 11 + saat * 7, u * 1.1, 0 * u], 1.0, 4); zi = .10 * rausch(np.c_[x * 7 + saat, 0 * u, 0 * u], 1.0, 8); g = stufe(.075, .055, np.abs(u - .40 + zi)) + .6 * stufe(.028, .016, np.abs(u - .60 + zi))
        c = c * (1 + .28 * np.round(z * 2) / 2)[:, None]; return mix(c, hexf('7a4a38') + 0 * c, np.clip(g, 0, 1) * .42)
    m.nach = nach; return m


def haare():
    """Kurzer Grund, darüber wenige große Gruppen: Stirn nach links gefegt, Schläfen kurz, Nacken kurz ausgefranst."""
    def kappe(P):
        y, z, x = P[:, 1], P[:, 2], np.abs(P[:, 0]); g = gesichtsfeld(P); an = np.maximum(-.040 - y, 0) + np.maximum(np.where(y < .034, -.012 + .55 * np.clip(y + .01, -.03, .05), -.062) - z, 0)
        return smax(smax(g - .0060, -g - .001, .001), an - .0005 + np.maximum(z - .075, 0), .003)
    k = feld(kappe, (-.10, -.06, -.115), (.10, .14, .08), .0024, True, name='haarkappe', art='haar', farbe='241613', ziel=360); T = [k]
    H = auf_haut
    for i, (x0, z0, x1, z1, b, dr) in enumerate([(-.052, .060, -.062, .012, .017, .25), (-.030, .066, -.046, .026, .018, .15), (.004, .068, -.016, .031, .020, .20), (.034, .066, .016, .029, .019, .1), (.056, .058, .063, .014, .016, -.2)]):
        T.append(straehne([H(x0, z0, .004), H(x0 * .5 + x1 * .5 + .004, z0 * .5 + z1 * .5, .0165), H(x1, z1, .0060)], b, .0085, dreh=dr, saat=i))
    q = lambda s, y, z, ab: _seite(s, y, z) + A(s * ab, 0, 0)
    for s in (-1, 1):
        for i, (y0, y1, z1, b) in enumerate(((-.022, -.034, -.026, .017), (.050, .058, -.052, .024), (.082, .098, -.060, .022))):
            T.append(straehne([q(s, y0, .055, .003), q(s, (y0 + y1) / 2, .014, .010), q(s, y1, z1, .006)], b, .0110, saat=20 + i * 2 + s, voll=.8))
    for i, (x, dx, z1) in enumerate(((-.036, -.010, -.076), (.004, .006, -.086), (.040, .010, -.074))):
        r = lambda X, z, ab: A(X, _hinten(X, z) + ab, z); T.append(straehne([r(x, .030, .003), r(x, -.026, .010), r(x + dx, z1, .012)], .027, .0120, saat=40 + i, voll=.8))
    return T


def _such(f, lo, hi):
    for _ in range(24):
        m = (lo + hi) / 2
        if f(m) < 0: lo = m
        else: hi = m
    return lo


def _seite(s, y, z): return A(s * _such(lambda x: ellipsoid(A(x, y, z)[None], (0, .020, .045), (.0800, .100, .088))[0] if z > .0 else kapsel(A(x, y, z)[None], (0, .020, .02), (0, .030, -.11), .078, .056)[0], 0, .2), y, z)
def _hinten(x, z): return _such(lambda y: gesichtsfeld(A(x, y, z)[None])[0], .02, .3)


# ------------------------------------------------------------------------------------------------ Helm

HZ, HY = .0620, .0180                       # Helmrand über den Brauen, Mitte


def helmform(ph, s):
    """Ober- und Unterseite als Profil: s 0 Scheitel .. .55 Ansatz .. 1 Krempenkante .. 1.4 Unterseite innen."""
    c, si = -np.cos(ph), np.sin(ph); hinten, vorn = np.maximum(c, 0), np.maximum(-c, 0)
    n = 2.15; rx, ry = .1060, np.where(c < 0, .1220, .1330)
    ro = ((np.abs(si) / rx) ** n + (np.abs(c) / ry) ** n) ** (-1 / n)
    ek = np.abs((ph + np.pi / 8) % (np.pi / 4) - np.pi / 8); kant = np.cos(np.pi / 8) / np.cos(np.pi / 8 - ek)            # acht ebene Felder zwischen den Rippen
    ro = ro * (1 + .62 * (kant - 1))
    weit = .027 + .026 * vorn ** 5 + .100 * hinten ** 2.2; ab = .002 + .013 * vorn ** 4 + .066 * hinten ** 2.2 + .004 * np.abs(si)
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
    rip = np.exp(-(d / .0042) ** 2) * stufe(.02, .10, S) * stufe(.60, .50, S); feldw = .0030 * np.cos(4 * PH) ** 2 * 0
    V = np.stack([si * r, HY + c * r, HZ + z], -1); du = np.gradient(V, axis=0); dv = np.gradient(V, axis=1); n = norm(np.cross(du, dv)); n[:, 0] = [0, 0, 1]
    aus = np.sign((n * (V - A(0, HY, HZ + .02))).sum(-1, keepdims=True)); n = np.where(S[..., None] <= 1, n * aus, n)
    h = .0052 * rip + .0016 * np.exp(-((S - .56) / .012) ** 2) + .0024 * np.exp(-((S - .975) / .014) ** 2)
    delle = .0030 * np.exp(-(((V - A(-.07, -.04, .13)) / .018) ** 2).sum(-1)); h = h - delle
    V = V + n * h[..., None]
    m = gitter(V, True, name='helm', art='kunst', farbe='a3161f', Q=V.copy(), H=h * .5, ziel=1900, dichte=1.25)
    I = np.arange(nu * len(s)).reshape(nu, -1)[::8][:, np.searchsorted(s, grob)]; a, b = I, np.roll(I, -1, 0); q = np.stack([a[:, :-1], b[:, :-1], b[:, 1:], a[:, 1:]], -1).reshape(-1, 4); G = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    if (m.N * (m.V - A(0, HY, HZ - .03))).sum() < 0: m.F = m.F[:, ::-1]; m.N = -m.N
    X = m.V[G]; m.grobF = G if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * m.N[G].sum(1)).sum() > 0 else G[:, ::-1]
    m.innen = (S > 1.16).astype(float).reshape(-1)

    def mal(T, c_):
        Q = T.Q; x, y, z = Q.T; w = np.arctan2(x, -(y - HY)); g = z - HZ
        c_ = mix(c_, hexf('cf2c28') + 0 * c_, stufe(.03, .11, g) * .6); c_ = mix(c_, hexf('7c101c') + 0 * c_, stufe(.02, -.03, g) * .55)
        a = np.abs((w * 4 / np.pi + .5) % 1 - .5) * np.pi / 4 * np.hypot(x, y - HY)
        c_ = naht(c_, a - .0060, Q[:, 2] * 1.3 + np.hypot(x, y - HY), 'f0a07a', (g > .008) & (T.innen < .5), .0060, .0007)
        c_ = np.where((T.innen > .5)[:, None], hexf('2a1218'), c_)
        return c_

    def nach(T, c_):
        Q = T.Q; x, y, z = Q.T; g = z - HZ; k = .7 * fbm(Q, 48, 3, 4) + .5 * fbm(Q, 170, 8, 3) - .10 + .10 * stufe(60, 300, T.K)
        c_ = np.where((kratzer(Q, (1, .6, .2), 200) & (T.innen < .5))[:, None], hexf('f08a70'), c_)                          # Kratzer
        ab_ = stufe(.40, .45, k) * (T.innen < .5); c_ = mix(c_, hexf('5a1a1c') + 0 * c_, ab_ * .85); c_ = mix(c_, hexf('c7a48c') + 0 * c_, stufe(.47, .50, k) * (T.innen < .5) * .8)
        r = np.exp(-(((Q - A(.075, .03, .12)) / A(.05, .06, .045)) ** 2).sum(1)) + .8 * stufe(.0, -.045, g) * (y > .08) + .5 * np.exp(-(((Q - A(-.05, -.12, .05)) / .03) ** 2).sum(1))
        return russ(c_, Q, r * .85, 71, 24)
    m.mal = mal; m.nach = nach; m.pinsel = 'lack'
    T = [m]
    # Kamm: läuft vom Schild über den Scheitel nach hinten
    def kamm(P):
        a = np.arctan2(P[:, 2] - HZ + .012, -(P[:, 1] - HY)); q = np.hypot((P[:, 1] - HY) / np.where(P[:, 1] < HY, .1225, .1335), (P[:, 2] - HZ) / .1270)
        rr = np.hypot(P[:, 1] - HY, P[:, 2] - HZ); d = rr - rr / q; ho = .0165 * stufe(.5, 1.1, a) * stufe(3.05, 2.3, a)
        return smax(np.abs(P[:, 0]) - .0068 + .16 * np.clip(d, 0, .02), smax(d - ho, -d - .006, .002), .0025)
    k = feld(kamm, (-.012, -.13, HZ + .01), (.012, .17, HZ + .155), .0015, True, name='kamm', art='kunst', farbe='a81a22', ziel=220); k.mal = mal_kamm; k.pinsel = 'lack'; T.append(k)
    # Zierband und Lederschild
    n2 = 120; ph = np.linspace(0, 2 * np.pi, n2); vv = np.linspace(.0010, .0135, 8); PH, VV = np.meshgrid(ph, vv, indexing='ij')
    ro = helmform(PH, np.full_like(PH, .55))[4] * (1 - .10 * (VV / .118) ** 2) + .0035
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


SCHILD = [(0, .056), (.010, .049), (.020, .052), (.031, .043), (.034, .030), (.033, .004), (.027, -.016), (.012, -.030), (0, -.036), (-.012, -.030), (-.027, -.016), (-.033, .004), (-.034, .030), (-.031, .043), (-.020, .052), (-.010, .049)]


def schild():
    n = norm(A(0, -1, .50)); R = np.array([A(1, 0, 0), np.cross(A(1, 0, 0), n) * -1, n]); R[1] = np.cross(n, R[0]); p = A(0, -.1085, HZ + .0500)
    wo = lambda P: (P - p) @ R.T
    bieg = lambda q: q[:, 2] + 5.0 * q[:, 0] ** 2
    platte = lambda ab, d, z0: (lambda P: (lambda q: smax(polyfeld(q[:, :2], SCHILD) - ab, np.abs(bieg(q) - z0) - d / 2, .0018))(wo(P)))
    a = feld(platte(0, .0060, 0), (-.04, -.165, .05), (.04, -.055, .19), .0013, True, name='schild', art='leder', farbe='2a1c22', ziel=300)
    rand = lambda P: np.maximum(platte(.0010, .0085, .0004)(P), -platte(-.0050, .03, 0)(P))
    b = feld(rand, (-.04, -.165, .05), (.04, -.055, .19), .0013, True, name='schildrand', art='metall', farbe='c98a2c', ziel=280)
    z = relief('9', p + n * .0042 + R[1] * .0085, R, .054, .0065, name='neun', art='metall', farbe='e2a233', ziel=230)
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
                                  quaderf(P, c + A(-.017, .012, -.004), (.020, .024, .017), .003)), c - A(.032, .03, .03), c + A(.025, .035, .025), .0021, name='halter', art='metall', farbe='4a4854', ziel=110)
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


def kopf():
    g = feld(gesichtsfeld, (-.115, -.135, -.21), (.115, .135, .14), .0017, True, name='gesicht', art='haut', farbe='cf9068', dichte=2.0, ziel=2100, mal=mal_haut); g.nach = nach_haut
    T = [g]
    for s, b in ((-1, (-.16, -1, -.02)), (1, (-.06, -1, -.02))): T += [auge(s, b), braue(s)]
    return T + haare() + helm()
