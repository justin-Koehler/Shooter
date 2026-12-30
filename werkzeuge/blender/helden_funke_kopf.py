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
    ob = (0.0088 if s < 0 else 0.0068) * q ** 0.62 * (1 + 0.10 * u) + 0.0010 * u
    un = -(0.0072 if s < 0 else 0.0058) * q ** 0.75 + 0.0010 * u
    z = P[:, 2] - c[2]
    return np.maximum(np.maximum(z - ob, un - z), (np.abs(u) - 1) * 0.0172)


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
    c = mix(c, hexf('f2bd90') + 0 * c, np.clip(.50 * fleck((0, -.10, .0), (.006, .03, .03)) + .40 * ab((.046, -.07, -.008), (.014, .03, .008)) + .3 * fleck((0, -.09, -.105), (.014, .02, .010)), 0, .6))
    c = mix(c, hexf('a35a4a') + 0 * c, .55 * np.clip(ab((.0335, -.08, .0), (.021, .03, .013)), 0, 1))                       # Augenhöhle wärmer
    # Stoppeln: Kiefer, Kinn, Oberlippe, Koteletten – kein Vollbart
    wange = -.047 + .030 * stufe(.030, .072, ax) + .10 * stufe(.066, .078, ax)
    bart = stufe(.010, -.006, z - wange) * stufe(-.148, -.122, z) * stufe(.050, .020, y)
    ob = np.exp(-((z + .0510) / .0062) ** 2) * stufe(.036, .024, ax) * (y < -.07); bart = np.maximum(bart, .9 * ob)
    lip = np.minimum(np.abs(z - _mund(x)) , 1)
    bart = bart * (1 - np.exp(-((z + .078) / .0045) ** 2) * stufe(.022, .012, ax) * .7) * stufe(.0085, .012, np.where(z > _mund(x), lip * 1.5, lip) + stufe(.024, .030, ax) * .02)
    korn = stufe(.10, .55, rausch(Q * [1, 1, .6], 1500, 3)) ; dick = .62 + .30 * fbm(Q, 60, 4, 2)
    c = mix(c, hexf('6d4a40') + 0 * c, np.clip(bart * dick * .70, 0, 1)); c = mix(c, hexf('2c1a18') + 0 * c, bart * korn * .42)
    # Lippen
    d = z - _mund(x); l = stufe(1.0, .72, (d / np.where(d > 0, .0074, .0115)) ** 2 + (x - .002) ** 2 / .0290 ** 2) * (y < -.068)
    c = mix(c, hexf('b25a4b') + 0 * c, l * .80); c = mix(c, hexf('e39a82') + 0 * c, l * np.exp(-((d + .0068) / .0022) ** 2) * .55)
    sp = np.exp(-(d / .0012) ** 2) * stufe(.0335, .029, np.abs(x - .002)) * (y < -.066); c = mix(c, hexf('3a1518') + 0 * c, sp * .92)
    # Lidkanten, Wimpern, Tränensack
    for s in (-1, 1):
        q = lider(Q, s); a = AUGEN[s]; dz = z - a[2]; nah = (np.linalg.norm(Q - a, axis=1) < R_AUGE + .0055) & (y < -.076) & (np.abs(x - a[0]) < .0182)
        u = np.clip((x - a[0]) * s / .0172, -1.3, 1.3)
        w = np.where(dz > 0, .0019 + .0011 * stufe(-.2, 1, u), .0006)
        c = np.where((nah & (q < w))[:, None], np.where((dz > 0)[:, None], hexf('1f1013'), hexf('8c4a42')), c)
        falte = np.exp(-((q - .0056) / .0011) ** 2) * (dz > .002) * (np.abs(u) < 1.1) * (y < -.07); c = mix(c, hexf('8a4438') + 0 * c, falte * .75)
        sack = np.exp(-((q - .0062) / .0018) ** 2) * (dz < -.002) * (np.abs(u) < .9) * (y < -.07); c = mix(c, hexf('a85e50') + 0 * c, sack * .40)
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
        c_ = mix(c_, hexf('d9a79a') + 0 * c_, stufe(.010, .017, r) * .5)
        iris = mix(hexf('2f79c4') + 0 * c_, hexf('9be0f5') + 0 * c_, np.clip(.45 - z / .012 + .22 * np.sin(a * 17 + 3 * np.sin(a * 5)), 0, 1))
        iris = mix(iris, hexf('e8c987') + 0 * c_, np.exp(-((r - .0047) / .0010) ** 2) * .5)
        iris = mix(iris, hexf('12264a') + 0 * c_, stufe(.0070, .0086, r))
        c_ = mix(c_, iris, 1 - stufe(.0084, .0090, r)); c_ = mix(c_, hexf('0a0b16') + 0 * c_, 1 - stufe(.0036, .0041, r))
        c_ = c_ * (1 - .38 * stufe(.002, .009, z))[:, None]                       # Schatten des Oberlids
        l1 = np.hypot(y - .0036 * L1, z - .0036); l2 = np.hypot(y + .0040 * L1, z + .0040)
        c_ = mix(c_, np.ones_like(c_), 1 - stufe(.0019, .0024, l1)); return mix(c_, np.ones_like(c_), .7 * (1 - stufe(.0008, .0014, l2)))
    L1 = 1.0 if (R @ A(-1, 0, 0))[1] > 0 else -1.0                                # Licht oben von seiner Rechten
    m.mal = mal
    return m


def braue(s):
    """Kräftige, spitz auslaufende Braue mit Haarzug; rechts hochgezogen und von der Narbe geteilt, links tief."""
    z = ((.0185, .0300, .0350, .0240) if s < 0 else (.0125, .0185, .0225, .0140)); x = (.0105, .0260, .0410, .0580)
    C = kurve([auf_haut(s * a, b, .0010) for a, b in zip(x, z)], 40); t = np.linspace(0, 1, 40); r = .0066 * (1 - .72 * t ** 2.4) * (.62 + .38 * stufe(0, .12, t))

    def f(P):
        q = P - C[:, None]; l = np.linalg.norm(q * [[[1, 1.35, 1]]], axis=2) - r[:, None]; d = l.min(0); i = l.argmin(0)
        d = d + .0008 * np.sin((P[:, 2] - C[i, 2]) * 1900 + s * (P[:, 0]) * 1500)
        return smax(d, .0026 - np.hypot(P[:, 0] + .0392 + (P[:, 2] - .03) * .1, 0), .001) if s < 0 else d
    lo, hi = C.min(0) - .010, C.max(0) + .010
    m = feld(f, lo, hi, .0011, name='braue', art='haar', farbe='2a1814', ziel=230)
    m.mal = lambda T, c: mix(c, hexf('5a3a2c') + 0 * c, .6 * stufe(.2, .9, np.sin((T.Q[:, 2]) * 2400 + s * T.Q[:, 0] * 1900)))
    return m


def straehne(pts, b, d, kipp=(0, -1, 0), farbe='33201a', ziel=70):
    def r(t, ph):
        f = np.sqrt(np.clip(1 - t ** 2.6, 0, 1)) * (.55 + .45 * stufe(0, .25, t)) + .02
        return f * (b * d) / np.sqrt((d * np.sin(ph)) ** 2 + (b * np.cos(ph)) ** 2) * (1 + .10 * np.cos(ph * 5 + t * 3))
    m = glied(pts, r, vorn=kipp, nt=30, nu=22, name='haar', art='haar', farbe=farbe, ziel=ziel)
    m.mal = lambda T, c: mix(c, hexf('6f4634') + 0 * c, .55 * stufe(.1, .8, np.sin(np.arctan2(T.Q[:, 0], T.Q[:, 1]) * 9)) * (T.N[:, 2] > -.3))
    return m


def haare():
    T = []; H = auf_haut
    vorn = [(-.050, .060, -.048, .022), (-.030, .062, -.026, .030), (-.012, .064, -.022, .036), (.010, .064, .004, .020), (.026, .062, .034, .026), (.046, .060, .056, .012), (.036, .062, .046, .032), (-.040, .061, -.062, .010)]
    for i, (x0, z0, x1, z1) in enumerate(vorn):
        a = H(x0, z0, .010); b = H((x0 * .5 + x1 * .5) * 1.02, z0 * .45 + z1 * .55, .017); c = H(x1, z1, .010)
        T.append(straehne([a, b, c], .0085 - .0008 * (i % 3), .0050, ziel=60))
    for s in (-1, 1):                                                            # Schläfen, Koteletten, Nacken
        for y0, z0, y1, z1, b in ((-.036, .055, -.030, -.022, .0085), (-.020, .055, -.012, -.036, .0095), (-.004, .055, .004, -.020, .0085), (-.046, .052, -.050, .004, .0060)):
            q = lambda y, z, ab: A(s * (.0785 - 2.2 * (y + .0 - .015) ** 2 * 3 + ab), y, z)
            T.append(straehne([q(y0, z0, -.004), q((y0 + y1) / 2, (z0 + z1) / 2, .003), q(y1, z1, -.003)], b, .0045, (s, 0, 0), ziel=52))
    for i in range(9):
        a = math.radians(-72 + 18 * i); r = .094; x, y = math.sin(a) * .080, .022 + math.cos(a) * r
        T.append(straehne([(x, y, .040), (x * 1.04, y + .010, -.020), (x * .92, y - .006 + .012 * (i % 2), -.074 - .014 * (i % 3))], .0125, .0065, (math.sin(a), math.cos(a), 0), ziel=48))
    return T


# ------------------------------------------------------------------------------------------------ Helm

HZ, HY = .0590, .0180                       # Helmrand über den Brauen, Mitte


def helmform(ph, s):
    """Ober- und Unterseite als Profil: s 0 Scheitel .. .55 Ansatz .. 1 Krempenkante .. 1.4 Unterseite innen."""
    c, si = -np.cos(ph), np.sin(ph); hinten, vorn = np.maximum(c, 0), np.maximum(-c, 0)
    n = 2.15; rx, ry = .1060, np.where(c < 0, .1220, .1330)
    ro = ((np.abs(si) / rx) ** n + (np.abs(c) / ry) ** n) ** (-1 / n)
    weit = .030 + .016 * vorn ** 2 + .088 * hinten ** 1.8; ab = .003 + .009 * vorn ** 2 + .050 * hinten ** 2.0 + .006 * np.abs(si)
    k = np.clip(s / .55, 0, 1); w = k * np.pi / 2
    r = ro * np.sin(w) ** (2 / 2.25); z = .1180 * np.maximum(np.cos(w), 0) ** (2 / 2.25)
    b = np.clip((s - .55) / .45, 0, 1); u = np.clip((s - 1) / .4, 0, 1)
    hohl = .012 * np.exp(-((b - .0) / .22) ** 2) * (s > .4)                      # weicher Übergang Kalotte -> Krempe
    r = r + weit * b - hohl * 0; z = z - ab * b ** 1.5 + .0035 * stufe(.86, 1, b)
    r = np.where(u > 0, ro + weit * (1 - u) - .003, r); zu = -ab * (1 - u) ** 1.5 - .0065; z = np.where(u > 0, zu, z)
    return r, z, si, c, ro


def helm():
    nu, nv = 300, 170; ph = np.linspace(0, 2 * np.pi, nu, endpoint=False); s = np.r_[np.linspace(0.004, .55, 70), np.linspace(.555, 1, 60), np.linspace(1.004, 1.4, 40)]
    PH, S = np.meshgrid(ph, s, indexing='ij'); r, z, si, c, ro = helmform(PH, S)
    # acht Nähte mit Wulst, vorn-hinten am kräftigsten
    d = 1e9
    for i in range(8):
        a = (PH - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi; d = np.minimum(d, np.abs(a) * np.maximum(r, .001))
    rip = np.exp(-(d / .0036) ** 2) * stufe(.02, .10, S) * stufe(.60, .50, S); feldw = .0030 * np.cos(4 * PH) ** 2 * 0
    V = np.stack([si * r, HY + c * r, HZ + z], -1); du = np.gradient(V, axis=0); dv = np.gradient(V, axis=1); n = norm(np.cross(du, dv)); n[:, 0] = [0, 0, 1]
    aus = np.sign((n * (V - A(0, HY, HZ + .02))).sum(-1, keepdims=True)); n = np.where(S[..., None] <= 1, n * aus, n)
    h = .0052 * rip + .0016 * np.exp(-((S - .56) / .012) ** 2) + .0024 * np.exp(-((S - .975) / .014) ** 2)
    delle = .0030 * np.exp(-(((V - A(-.07, -.04, .13)) / .018) ** 2).sum(-1)); h = h - delle
    V = V + n * h[..., None]
    m = gitter(V, True, name='helm', art='lack', farbe='c8242a', Q=V.copy(), H=h * .5, ziel=1900, dichte=1.25)
    if (m.N * (m.V - A(0, HY, HZ - .03))).sum() < 0: m.F = m.F[:, ::-1]; m.N = -m.N
    m.innen = (S > 1.16).astype(float).reshape(-1)

    def mal(T, c_):
        Q = T.Q; x, y, z = Q.T; w = np.arctan2(x, -(y - HY)); g = z - HZ
        c_ = mix(c_, hexf('e23a30') + 0 * c_, stufe(.03, .11, g) * .6); c_ = mix(c_, hexf('8e1520') + 0 * c_, stufe(.02, -.03, g) * .55)
        a = np.abs((w * 4 / np.pi + .5) % 1 - .5) * np.pi / 4 * np.hypot(x, y - HY)
        c_ = naht(c_, a - .0060, Q[:, 2] * 1.3 + np.hypot(x, y - HY), 'f0a07a', (g > .008) & (T.innen < .5), .0060, .0007)
        c_ = np.where((T.innen > .5)[:, None], hexf('2a1218'), c_)
        k = fbm(Q, 48, 3, 4); 
        c_ = np.where((kratzer(Q, (1, .6, .2), 200) & (T.innen < .5))[:, None], hexf('f08a70'), c_)                          # Kratzer
        ab_ = stufe(.42, .50, k) * (T.innen < .5); c_ = mix(c_, hexf('5a1a1c') + 0 * c_, ab_ * .85); c_ = mix(c_, hexf('c7a48c') + 0 * c_, stufe(.52, .56, k) * (T.innen < .5) * .8)
        r = np.exp(-(((Q - A(.075, .03, .12)) / A(.05, .06, .045)) ** 2).sum(1)) + .8 * stufe(.0, -.045, g) * (y > .08) + .5 * np.exp(-(((Q - A(-.05, -.12, .05)) / .03) ** 2).sum(1))
        return russ(c_, Q, r * .85, 71, 24)
    m.mal = mal
    T = [m]
    # Kamm: läuft vom Schild über den Scheitel nach hinten
    def kamm(P):
        a = np.arctan2(P[:, 2] - HZ + .012, -(P[:, 1] - HY)); q = np.hypot((P[:, 1] - HY) / np.where(P[:, 1] < HY, .1225, .1335), (P[:, 2] - HZ) / .1185)
        rr = np.hypot(P[:, 1] - HY, P[:, 2] - HZ); d = rr - rr / q; ho = .0125 * stufe(.5, 1.1, a) * stufe(3.05, 2.3, a)
        return smax(np.abs(P[:, 0]) - .0052 + .20 * np.clip(d, 0, .02), smax(d - ho, -d - .006, .002), .0025)
    k = feld(kamm, (-.012, -.13, HZ + .01), (.012, .17, HZ + .14), .0021, name='kamm', art='lack', farbe='a81a22', ziel=330); k.mal = mal_kamm; T.append(k)
    # Zierband und Lederschild
    n2 = 120; ph = np.linspace(0, 2 * np.pi, n2); vv = np.linspace(.0010, .0135, 8); PH, VV = np.meshgrid(ph, vv, indexing='ij')
    ro = helmform(PH, np.full_like(PH, .55))[4] * (1 - .10 * (VV / .118) ** 2) + .0035
    M = np.stack([np.sin(PH) * ro, HY - np.cos(PH) * ro, HZ + .003 + VV], -1)
    b = bahn(M, .0045, Q=np.stack([PH * .1, VV, 0 * VV], -1), name='helmband', art='leder', farbe='2a2028', ziel=220)
    b.mal = lambda T, c: naht(c, np.minimum(T.Q[:, 1] - .003, .0125 - T.Q[:, 1]), T.Q[:, 0], 'c79a5c', True, .006, .0006); T.append(b)
    T += schild() + lampe() + kinnriemen()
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
    n = norm(A(0, -1, .30)); R = np.array([A(1, 0, 0), np.cross(A(1, 0, 0), n) * -1, n]); R[1] = np.cross(n, R[0]); p = A(0, -.1120, HZ + .0480)
    wo = lambda P: (P - p) @ R.T
    bieg = lambda q: q[:, 2] + 5.0 * q[:, 0] ** 2
    platte = lambda ab, d, z0: (lambda P: (lambda q: smax(polyfeld(q[:, :2], SCHILD) - ab, np.abs(bieg(q) - z0) - d / 2, .0018))(wo(P)))
    a = feld(platte(0, .0060, 0), (-.04, -.165, .05), (.04, -.075, .18), .0018, name='schild', art='leder', farbe='2a1c22', ziel=300)
    rand = lambda P: np.maximum(platte(.0010, .0085, .0004)(P), -platte(-.0050, .03, 0)(P))
    b = feld(rand, (-.04, -.165, .05), (.04, -.075, .18), .0015, name='schildrand', art='metall', farbe='d9a53e', ziel=260)
    z = relief('9', p + n * .0042 + R[1] * .0085, R, .054, .0065, name='neun', art='metall', farbe='f2bd4b', ziel=240)
    a.mal = lambda T, c: mix(c, hexf('5a3428') + 0 * c, .7 * stufe(.1, .6, fbm(T.Q, 50, 3, 3)))
    return [a, b, z]


def lampe():
    """Kleine Taschenlampe links am Helm, in einer Klammer."""
    c = A(.1225, -.030, HZ + .034); d = norm(A(.10, -1, -.06)); e = A(1, 0, 0)
    f = lambda P: smin(smax(kapsel(P, c + d * .060, c - d * .050, .0135), (P - c) @ d - .046, .002), smax(kapsel(P, c + d * .06, c + d * .020, .0175), np.abs((P - c) @ d - .037) - .014, .002), .004)
    m = feld(f, c - A(.03, .07, .03), c + A(.03, .07, .03), .0021, name='lampe', art='kunst', farbe='2d2935', ziel=240)
    m.mal = lambda T, k: np.where((np.abs((T.Q - c) @ d - .013) < .0045)[:, None], hexf('f0701e'), np.where((np.abs((T.Q - c) @ d + .034) < .003)[:, None], hexf('c9c5d0'), k))
    g = feld(lambda P: smax(np.linalg.norm(P - c - d * .044, axis=1) - .0145, -(P - c) @ d + .044, .002), c + d * .05 - .02, c + d * .05 + .02, .0021, name='linse', art='leucht', farbe='fff0c0', ziel=70)
    h = feld(lambda P: np.minimum(smax(np.abs(np.linalg.norm((P - c) - ((P - c) @ d)[:, None] * d, axis=1) - .0150) - .0022, np.abs((P - c) @ d + .012) - .0085, .001),
                                  quaderf(P, c + A(-.017, .012, -.004), (.020, .024, .017), .003)), c - A(.032, .03, .03), c + A(.025, .035, .025), .0021, name='halter', art='metall', farbe='8b8794', ziel=130)
    return [m, g, h]


def kinnriemen():
    """Offener Kinnriemen: hängt rechts herunter, mit Schnalle."""
    p = [(-.090, -.012, .046), (-.0935, -.022, .004), (-.0880, -.030, -.045), (-.0790, -.040, -.092), (-.0740, -.046, -.120)]; C = kurve(p, 50); T_ = norm(np.gradient(C, axis=0))
    q = norm(np.cross(T_, A(-1, .1, 0) + 0 * C)); v = np.linspace(-.0065, .0065, 6); M = C[:, None] + q[:, None] * v[None, :, None]
    m = bahn(M, .0030, Q=np.stack([*np.meshgrid(np.linspace(0, .17, 50), v, indexing='ij'), np.zeros((50, 6))], -1), name='kinnriemen', art='leder', farbe='3b2a26', ziel=170)
    m.mal = lambda T, c: naht(c, np.abs(T.Q[:, 1]) - .0045, T.Q[:, 0], 'c9a06a', True, .006, .0005)
    from funke_koerper import schnalle
    i = 38; return [m] + schnalle(C[i], A(-1, 0, 0), q[i], .017)


def kopf():
    g = feld(gesichtsfeld, (-.115, -.135, -.21), (.115, .135, .14), .0019, name='gesicht', art='haut', farbe='dba27a', dichte=2.3, ziel=4300, mal=mal_haut)
    T = [g]
    for s, b in ((-1, (-.16, -1, -.02)), (1, (-.06, -1, -.02))): T += [auge(s, b), braue(s)]
    return T + haare() + helm()
