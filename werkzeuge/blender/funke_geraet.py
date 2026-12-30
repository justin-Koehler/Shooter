"""Funkes Ausrüstung: Tragegestell mit Druckflaschen, Schläuchen, Manometer; Funkgerät, Atemmaske, Namensschild, Karabiner, Gürtel mit
Glücksbringer, Hosentaschen, zwei verschiedene Knieschoner und die große Feuerwehraxt in ihrer Halterung."""
import math
import numpy as np
from funke_form import (A, Netz, norm, stufe, smin, smax, kapsel, kette, ellipsoid, quaderf, rumpffeld, _zwischen, feld, versatz, bahn, kurve, glied, rahmen, rahmen_laengs, rausch, fbm)
from funke_malen import hexf, mix
from funke_schrift import text, naht
from funke_koerper import kratzer, MANTEL, SHIRT, GELB, SILBER, auf, aussen, russ, schnalle, reflex
from helden_funke_kopf import polyfeld, relief

GURT = '2c2833'


def grad(f, P, e=.003):
    return norm(np.stack([f(P + e * v) - f(P - e * v) for v in np.eye(3)], 1))


def gurt(pts, breite, dicke, ab, st=MANTEL, frei=(), n=90, farbe=GURT, ziel=260, name='gurt', wander=0.0, rand='6a6474'):
    """Gurtband, das der Jacke folgt; frei: Nummern der Punkte, die nicht angelegt werden."""
    C = kurve(pts, n); f = lambda P: rumpffeld(P, st)
    for _ in range(5): C = C - grad(f, C) * (f(C) - ab)[:, None]
    C = np.c_[[np.convolve(np.pad(C[:, k], 3, 'edge'), np.ones(7) / 7, 'valid') for k in range(3)]].T
    N = grad(f, C); T = norm(np.gradient(C, axis=0)); q = norm(np.cross(T, N)); v = np.linspace(-.5, .5, 6)
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    M = C[:, None] + q[:, None] * (v * breite)[None, :, None]
    m = bahn(M, dicke, Q=np.stack([*np.broadcast_arrays(l[:, None], v[None] * breite), np.zeros((n, 6))], -1), name=name, art='kunst', farbe=farbe, ziel=ziel)

    def mal(T_, c):
        x, y = T_.Q[:, 0], T_.Q[:, 1]; c = c * (1 - .12 * ((x / .0034) % 1 < .4))[:, None]
        c = np.where((np.abs(np.abs(y) - breite * .32) < breite * .035)[:, None], hexf(rand), c)
        return russ(c, T_.Q, .25 + 0 * x, 51, 12)
    m.mal = mal; m.C, m.NN, m.TT = C, N, T
    return m


def dose(p, gr, R, rund, art, farbe, h=.0032, ziel=140, mal=None, name='dose', f=None, dichte=1.0):
    p = A(*p); e = np.linalg.norm(gr) / 2 + .006; g = (lambda P: quaderf(P, p, gr, rund, R)) if f is None else (lambda P: f((P - p) @ np.asarray(R).T))
    return feld(g, p - e, p + e, h, name=name, art=art, farbe=farbe, ziel=ziel, mal=mal, dichte=dichte)


def schlauch(pts, r, farbe='2a2632', ziel=420, rippe=.0065, n=150):
    m = glied(pts, lambda t, ph: r + 0 * t, vorn=(.3, -1, .2), nt=n, nu=20, falten=lambda t, ph, L: .0016 * np.sin(t * L / rippe * 2 * np.pi), name='schlauch', art='gummi', farbe=farbe, ziel=ziel); return m


# ------------------------------------------------------------------------------------------------ vorn

def vorne():
    T = []; g = {}
    for s in (-1, 1):
        q = lambda a, z: auf(s * a, z)
        g[s] = gurt([q(155, 1.24), q(152, 1.36), A(s * .108, .085, 1.480), A(s * .112, .010, 1.490), q(37, 1.40), q(52, 1.30), q(66, 1.215), q(90, 1.140), q(118, 1.10)], .040, .0085, .0125, ziel=330)
        T.append(g[s])
        i = 53; C, N, D = g[s].C[i], g[s].NN[i], g[s].TT[i]; T += schnalle(C + N * .006, N, np.cross(N, D), .050, 'metall', '8f8b99')
    p, n = auf(27, 1.330), aussen(27, 1.330); n = norm(n * [1, 1, .5]); R = rahmen(np.cross((0, 0, 1), n), n)                  # x quer, y hoch, z außen
    if R[1][2] < 0: R[1] *= -1
    C = g[1].C[47]; n = g[1].NN[47]; hoch = norm(-g[1].TT[47]); R = np.array([np.cross(hoch, n), hoch, n]); p = C + n * .022
    # Funkgerät am linken Gurt
    def funk(q): return smin(quaderf(q, (0, 0, 0), (.054, .098, .030), .008), quaderf(q, (0, .030, .0135), (.040, .026, .010), .003), .002)
    def mal_f(T_, c):
        q = (T_.Q - p) @ R.T; sp = (np.abs(q[:, 1] + .014) < .020) & (np.abs(q[:, 0]) < .017) & (q[:, 2] > .008) & ((q[:, 1] / .0062) % 1 < .5)
        c = np.where(sp[:, None], hexf('0e0c14'), c); c = np.where(((np.abs(q[:, 1] - .030) < .0085) & (np.abs(q[:, 0]) < .015) & (q[:, 2] > .012))[:, None], hexf('ffb347'), c)
        c = mix(c, hexf('5a2408') + 0 * c, text('CH 9', q[:, 0], q[:, 1] - .030, .009) * (q[:, 2] > .012)); return np.where(((np.abs(q[:, 1] + .042) < .003) & (q[:, 2] > 0))[:, None], hexf('ea6a1e'), c)
    T.append(dose(p, (.06, .11, .05), R, 0, 'kunst', '39343f', .0024, 340, mal_f, 'funk', funk, 1.3))
    T.append(feld(lambda P: kette(P, [p + hoch * .045 + R[0] * -.016, p + hoch * .072 + R[0] * -.016, p + hoch * .135 + R[0] * -.018], [.0075, .0062, .0042]), p - .05 + hoch * .09, p + .05 + hoch * .11, .0026, name='antenne', art='gummi', farbe='1f1b26', ziel=80))
    T.append(dose(p + hoch * .053 + R[0] * .012, (.014, .014, .014), R, .004, 'kunst', 'ea6a1e', .002, 50, name='drehknopf'))
    # Sprechmuschel am Kragen, Wendelkabel
    k = g[1].C[34]; kn = g[1].NN[34]; ko = norm(-g[1].TT[34]); Rk = np.array([np.cross(ko, kn), ko, kn]); km = k + kn * .016
    T.append(dose(km, (.040, .046, .024), Rk, .009, 'kunst', '39343f', .0026, 150, lambda T_, c: np.where(((np.linalg.norm(((T_.Q - km) @ Rk.T)[:, :2], axis=1) < .013) & (((T_.Q - km) @ Rk.T)[:, 0] / .005 % 1 < .5))[:, None], hexf('0e0c14'), c), 'muschel'))
    w = kurve([km - Rk[1] * .022, km - Rk[1] * .040 + Rk[0] * -.026 + kn * .012, p + R[0] * -.040 + hoch * .020 + n * .014, p + R[0] * -.026 + hoch * .040], 260); t_, v_, s_ = rahmen_laengs(w, (0, -1, .1)); a = np.linspace(0, 11 * 2 * np.pi, 260)[:, None]
    W = w + (v_ * np.cos(a) + s_ * np.sin(a)) * .0065; T.append(glied(W[::2], lambda t, ph: .0024 + 0 * t, vorn=(.2, .3, 1), nt=190, nu=5, name='kabel', art='gummi', farbe='1f1b26', ziel=420))
    # Namensschild rechts
    m, nn = auf(-32, 1.262, ab=.013), norm(aussen(-32, 1.262)); R2 = rahmen(np.cross((0, 0, 1), nn), nn); R2 = np.array([R2[0], np.cross(nn, R2[0]), nn])
    lies = R2[0]
    def mal_n(T_, c):
        q = (T_.Q - m) @ R2.T; c = np.where((np.maximum(np.abs(q[:, 0]) - .0335, np.abs(q[:, 1]) - .0085) > 0)[:, None], hexf('d9a53e'), c)
        return mix(c, hexf('ffe9b8') + 0 * c, text('KELLER', q[:, 0], q[:, 1], .0125) * (q[:, 2] > 0))
    T.append(dose(m, (.074, .024, .008), R2, .0025, 'kunst', '1c2440', .0018, 90, mal_n, 'namensschild', dichte=2.4))
    # Atemmaske hängt links am Gurt
    pm = auf(41, 1.150, ab=.050); nm = norm(aussen(41, 1.150) + A(-.15, 0, .10)); Rm = np.array([np.cross((0, 0, 1), nm) / np.linalg.norm(np.cross((0, 0, 1), nm)), (0, 0, 0), nm]); Rm[1] = np.cross(nm, Rm[0])
    def maske(q):
        a = np.c_[np.abs(q[:, 0]), q[:, 1:]]
        d = smin(ellipsoid(q, (0, .012, 0), (.030, .042, .034)), ellipsoid(q, (0, -.018, .002), (.043, .034, .032)), .014); d = smax(d, -ellipsoid(q, (0, 0, -.022), (.036, .044, .034)), .004); d = smax(d, -q[:, 2] - .016, .004)
        return smin(d, kapsel(a, (.026, -.022, .016), (.046, -.030, .026), .015, .016), .006)
    T.append(dose(pm, (.13, .11, .09), Rm, 0, 'gummi', '2f2a38', .0026, 460, lambda T_, c: np.where((np.abs(((T_.Q - pm) @ Rm.T)[:, 2] + .010) < .0028)[:, None], hexf('5a5468'), c), 'maske', maske))
    for s in (-1, 1):
        d = norm(A(s * .60, -.22, .55)); ort = A(s * .046, -.030, .026)
        def filt(q, d=d, ort=ort):
            v = q - ort; h = v @ d; r = np.linalg.norm(v - h[:, None] * d, axis=1); return smax(smax(r - .0245 + .0012 * (np.abs((h / .005) % 1 - .5) < .25), np.abs(h - .010) - .010, .003), -np.maximum(r - .017, .0165 - h), .0015)
        mk = dose(pm, (.16, .13, .12), Rm, 0, 'kunst', 'e8651c', .0022, 190, None, 'filter', filt)
        mk.mal = lambda T_, c, d=d, ort=ort: (lambda v: (lambda h, r: np.where(((r < .0165) & (h > .012))[:, None], np.where((((r / .0038) % 1) < .45)[:, None], hexf('1a1620'), hexf('6a6474')), c))(v @ d, np.linalg.norm(v - (v @ d)[:, None] * d, axis=1)))((T_.Q - pm) @ Rm.T - ort)
        T.append(mk)
    C = [pm + Rm.T @ A(-.03, .030, .0), pm + Rm.T @ A(-.026, .075, .004), g[1].C[56] + g[1].NN[56] * .010, pm + Rm.T @ A(.030, .080, .002), pm + Rm.T @ A(.034, .028, .0)]
    T.append(glied(C, lambda t, ph: .0032 + .0034 * np.abs(np.sin(ph)), vorn=nm, nt=60, nu=12, name='maskenband', art='kunst', farbe='c9581c', ziel=190))
    # Karabiner rechts am Gurt mit Schlaufe
    k = g[-1].C[60] + g[-1].NN[60] * .010; T += karabiner(k, (0, -.10, -1), norm(np.cross(g[-1].NN[60], (0, 0, 1))), 'd9a53e', .070)
    k = g[-1].C[66] + g[-1].NN[66] * .010; T += karabiner(k, (0, -.02, -1), norm(np.cross(g[-1].NN[66], (0, 0, 1))), 'c8242a', .060)
    return T


def karabiner(c, tief, quer, farbe, h=.066, r=.0040):
    c, t, q = A(*c), norm(A(*tief)), norm(A(*quer)); b = h * .52
    f = [(.0, .0), (.42, .03), (.52, .25), (.46, .78), (.18, 1), (-.24, .98), (-.44, .80), (-.44, .22), (-.28, .02), (0, 0)]; P_ = [c + q * x * b + t * y * h for x, y in f]
    m = glied(P_, lambda t_, ph: r + 0 * t_, vorn=np.cross(t, q), nt=54, nu=8, name='karabiner', art='metall', farbe=farbe, ziel=150)
    v = feld(lambda P: kapsel(P, c + q * -.44 * b + t * h * .34, c + q * -.44 * b + t * h * .64, r * 1.6), c + t * h * .5 - .035, c + t * h * .5 + .035, .0022, name='verschluss', art='metall', farbe='c9c5d0', ziel=60)
    s = feld(lambda P: quaderf(P, c - t * .004, (.022, .010, .026), .004, rahmen(q, np.cross(t, q) if False else np.cross(q, t))), c - .03, c + .03, .0026, name='schlaufe', art='kunst', farbe=GURT, ziel=50)
    return [m, v, s]


# ------------------------------------------------------------------------------------------------ Gürtel

def guertel():
    st = [(z, a, b, rx + .014, v + .014, h + .012, n) for z, a, b, rx, v, h, n in SHIRT if .85 < z < 1.2]
    ph = np.linspace(0, 2 * np.pi, 120); v = np.linspace(-.5, .5, 6)
    M = np.array([[auf(math.degrees(p), 1.010 + t * .050 - .008 * math.cos(p), st) for t in v] for p in ph])
    g = bahn(M, .010, Q=np.stack([*np.meshgrid(ph * .16, v * .05, indexing='ij'), np.zeros((120, 6))], -1), name='guertel', art='leder', farbe='5a3828', ziel=420)
    g.mal = lambda T, c: russ(naht(c, np.abs(T.Q[:, 1]) - .019, T.Q[:, 0], 'e0b27a'), T.Q, .3 + 0 * T.Q[:, 0], 55, 20); T = [g]
    p = auf(0, 1.002, st, .012); n = norm(A(0, -1, .05)); R = np.array([(1, 0, 0), np.cross(n, (1, 0, 0)), n])
    T.append(dose(p, (.078, .062, .02), R, 0, 'metall', 'd9a53e', .0022, 170, None, 'schnalle9', lambda q: np.minimum(smax(polyfeld(q[:, :2], [(-.036, .020), (-.024, .029), (.024, .029), (.036, .020), (.036, -.020), (.024, -.029), (-.024, -.029), (-.036, -.020)]), np.abs(q[:, 2]) - .0045, .0025),
                  1e3) + 0 - .0 * q[:, 0]))
    f = dose(p + n * .0035, (.062, .046, .006), R, .003, 'lack', 'a81a22', .0022, 60, None, 'schnallenfeld'); T.append(f)
    T.append(relief('9', p + n * .0072, R, .036, .004, name='neun', art='metall', farbe='f2bd4b', ziel=200))
    for x in (-.075, .080):
        a = 32 if x > 0 else -30; q, nn = auf(a, 1.006, st, .008), aussen(a, 1.006, st); T.append(dose(q, (.020, .064, .011), rahmen(np.cross((0, 0, 1), nn), nn), .004, 'leder', '3b241c', .003, 60, None, 'schlaufe'))
    return T + gluecksbringer(auf(19, .992, st, .016))


def gluecksbringer(p):
    """Filzstern mit Knopfaugen und schiefem Garnlächeln – Geschenk eines geretteten Kindes."""
    c = p + A(.004, -.012, -.074); n = norm(A(.10, -1, .10)); R = rahmen((1, .1, .06), n); R = np.array([R[0], np.cross(n, R[0]), n]); T = []
    stern = [(math.sin(i * math.pi / 5 + .08) * (.034 if i % 2 == 0 else .0165), math.cos(i * math.pi / 5 + .08) * (.034 if i % 2 == 0 else .0165)) for i in range(10)]
    f = lambda q: smax(polyfeld(q[:, :2], stern) - .0045, np.abs(q[:, 2]) - .0085 + .45 * np.maximum(polyfeld(q[:, :2], stern) + .011, 0), .003)

    def mal(T_, c_):
        q = (T_.Q - c) @ R.T; r = polyfeld(q[:, :2], stern); w = np.arctan2(q[:, 0], q[:, 1]); c_ = c_ * (1 + .10 * rausch(T_.Q, 700, 2))[:, None]; c_ = naht(c_, r + .001, w * .03, 'd8432a', True, .0072, .0011)
        vo = q[:, 2] > 0; a = np.hypot(q[:, 0] - .0002, q[:, 1] + .001); m_ = (np.abs(a - .0085) < .0010) & (q[:, 1] < -.0035) & vo; return np.where(m_[:, None], hexf('5a2a20'), c_)
    T.append(dose(c, (.085, .085, .025), R, 0, 'stoff', 'ffd23e', .0018, 240, mal, 'stern', f, 2.0))
    for x, r, fa in ((-.0072, .0044, '2b2f6a'), (.0072, .0036, '6a2b22')): T.append(dose(c + R.T @ A(x, .0045, .0085), (.012, .012, .006), R, 0, 'kunst', fa, .0013, 44, None, 'knopf', lambda q, r=r: smax(np.hypot(q[:, 0], q[:, 1]) - r, np.abs(q[:, 2]) - .0014, .0008)))
    for x in (-1, 1): T.append(glied([p + A(x * .005, 0, .012), p + A(x * .007, -.012, -.014), c + R.T @ A(0, .036, 0)], lambda t, ph: .0017 + .0003 * np.sin(ph * 2 + t * 40), nt=16, nu=6, name='schnur', art='stoff', farbe='d8432a', ziel=60))
    b = dose(p + A(0, -.010, -.030), (.011, .011, .011), np.eye(3), .0045, 'kunst', '3f8fd0', .002, 40, None, 'perle'); return T + [b]


# ------------------------------------------------------------------------------------------------ Beine

def beintaschen(mess, links):
    """Werkzeugtasche außen am Oberschenkel und Knieschoner (rechts Stahlschale, links gestepptes Leder)."""
    P, K, Kn = mess['P'], mess['K'], mess['Kn']; o, s = norm(K - P), norm(Kn - K); si = 1 if links else -1; T = []
    aus = norm(A(si, -.10, 0) - o * (A(si, -.10, 0) @ o)); t = .56 if links else .52; p = P + (K - P) * t + aus * .100; R = np.array([np.cross(-o, aus), -o, aus]); gr = (.108, .128, .044) if links else (.120, .150, .050)

    def tasche(q):
        d = quaderf(q, (0, 0, 0), gr, .018); d = d + .0035 * np.cos(q[:, 0] / gr[0] * 9) * stufe(.0, .012, q[:, 2]) * stufe(gr[1] * .25, 0, q[:, 1])
        return d
    a = dose(p, gr, R, 0, 'stoff', '2a3044', .0040, 230, None, 'tasche', tasche)

    def mal(T_, c):
        q = (T_.Q - p) @ R.T; r = np.maximum(np.abs(q[:, 0]) - gr[0] / 2, np.abs(q[:, 1]) - gr[1] / 2); c = naht(c, r + .012, q[:, 0] + q[:, 1], '6f7896', q[:, 2] > .01); return russ(c, T_.Q, .25 + 0 * r, 57, 14)
    a.mal = mal; T.append(a); fz = gr[1] * .5 - .020
    k = dose(p + R.T @ A(0, fz, .004), (gr[0] * 1.10, .060, gr[2] * 1.10), R, 0, 'stoff', '363e58', .0036, 170, None, 'klappe', lambda q: smax(quaderf(q, (0, 0, 0), (gr[0] * 1.10, .062, gr[2] * 1.10), .015), -(q[:, 1] + .026 + 6 * q[:, 0] ** 2 * -1 + .004), .006))
    k.mal = lambda T_, c: naht(c, np.abs(((T_.Q - p) @ R.T)[:, 1] - fz + .018), ((T_.Q - p) @ R.T)[:, 0], '7c86a6'); T.append(k)
    T.append(dose(p + R.T @ A(0, fz - .016, gr[2] * .56), (.017, .026, .008), R, .003, 'kunst', 'ea6a1e', .0024, 60, None, 'lasche'))
    if not links:                                                         # Keil und Zange schauen heraus
        for x, l, fa, ar in ((-.026, .046, 'c8242a', 'gummi'), (.004, .056, 'b5b0c0', 'metall'), (.030, .038, 'c8242a', 'gummi')): b = p + R.T @ A(x, fz + .020, .0); T.append(feld(lambda P_, b=b, l=l: kapsel(P_, b, b - o * l, .0092, .0078), b - .07, b + .07, .0032, name='werkzeug', art=ar, farbe=fa, ziel=70))
    vorn = norm(A(0, -1, 0) - s * s[1] * -1); lo = norm(-s * .5 - o * .5); R = np.array([np.cross(lo, vorn), lo, vorn]); R[2] = np.cross(R[0], R[1]); p = K + R[2] * .072
    halb = lambda q: np.linalg.norm(np.c_[q[:, 0] / .075, (q[:, 2] + .066) / .080], axis=1)
    if links:
        def knie(q):                                                       # weich, fünf Querpolster
            r = np.hypot(q[:, 0], q[:, 2] + .075); d = np.abs(r - .096 - .0030 * np.abs(np.sin((q[:, 1] + .075) / .030 * np.pi)) ** .6 + .10 * np.abs(q[:, 1]) ** 1.5 * 3) - .0085
            return smax(d, polyfeld(np.c_[np.arctan2(q[:, 0], q[:, 2] + .075) * .09, q[:, 1]], [(-.044, .078), (.044, .078), (.062, .050), (.060, -.040), (.034, -.082), (-.034, -.082), (-.060, -.040), (-.062, .050)]) - .002, .010)
        m = dose(p, (.16, .19, .13), R, 0, 'leder', '7a4a2e', .0034, 420, None, 'knieschoner', knie)
        def mal(T_, c):
            q = (T_.Q - p) @ R.T; w = np.arctan2(q[:, 0], q[:, 2] + .075) * .09; f = np.abs(((q[:, 1] + .075) / .030) % 1 - .5); c = np.where((f > .47)[:, None], hexf('2e1a14'), c); c = naht(c, (np.abs(f - .42)) * .03, w, 'e8c795')
            return russ(mix(c, hexf('b07a50') + 0 * c, .5 * stufe(.3, 1, T_.N @ R[2]) * stufe(-.2, .5, fbm(T_.Q, 30, 3, 3))), T_.Q, .3 + 0 * w, 58, 14)
        m.mal = mal; T.append(m)
    else:
        UMR = [(-.034, .094), (.034, .094), (.060, .066), (.070, .012), (.052, -.050), (.026, -.090), (-.026, -.090), (-.052, -.050), (-.070, .012), (-.060, .066)]
        u_ = lambda q, w: polyfeld(np.c_[w, q[:, 1]], UMR)

        def knie(q):                                                       # harte Schale: Mittelplatte mit Kanten, Wulstrand, Lüftungskerben
            r = np.hypot(q[:, 0], q[:, 2] + .070); w = np.arctan2(q[:, 0], q[:, 2] + .070) * .096; u = u_(q, w); mi = polyfeld(np.c_[w, q[:, 1] - .012], [(-.024, .058), (.024, .058), (.036, .010), (.024, -.044), (-.024, -.044), (-.036, .010)])
            soll = .097 + .0085 * stufe(.004, -.004, mi) + .0040 * stufe(-.012, -.008, u) + .004 * np.exp(-((q[:, 1] - .015) / .03) ** 2) - 4.5 * np.maximum(np.abs(q[:, 1]) - .035, 0) ** 2
            d = np.abs(r - soll) - .0050; d = smax(d, u - .002, .0045)
            for k in (-1, 0, 1): d = smax(d, -np.maximum(np.maximum(np.abs(q[:, 1] - .016 - k * .016) - .0030, np.abs(w) - .015), soll + .0015 - r), .0012)
            return d
        m = dose(p, (.17, .20, .13), R, 0, 'stahl', '4a4656', .0027, 560, None, 'knieschale', knie)
        def mal(T_, c):
            q = (T_.Q - p) @ R.T; w = np.arctan2(q[:, 0], q[:, 2] + .070) * .096; c = np.where(((np.abs(q[:, 1] + .052) < .013) & (((w + q[:, 1]) / .018) % 1 < .5))[:, None], hexf('f0a81e'), c)
            c = np.where((u_(q, w) > -.009)[:, None], hexf('8a8496') + 0 * c, c); c = np.where(kratzer(T_.Q, (.5, 0, 1), 170, .018, .2)[:, None], hexf('d6d2de'), c); c = mix(c, hexf('a86a3c') + 0 * c, .4 * stufe(.1, .6, fbm(T_.Q, 30, 6, 2)))
            return russ(c, T_.Q, .35 + 0 * w, 59, 14)
        m.mal = mal; T.append(m)
    for h in (.055, -.058):                                                # Gurte ums Knie
        ph = np.linspace(0, 2 * np.pi, 60); v = np.linspace(-.5, .5, 5); PH, VV = np.meshgrid(ph, v, indexing='ij'); c = K + R[1] * h + A(0, .006, 0); rr = .0885 if h > 0 else .0915
        M = c + (np.sin(PH)[..., None] * R[0] * (rr + .002) + np.cos(PH)[..., None] * R[2] * rr) + R[1] * (VV * .022)[..., None]; b = bahn(M, .007, Q=np.stack([PH * .09, VV * .022, 0 * VV], -1), name='kniegurt', art='kunst', farbe=GURT, ziel=170); T.append(b)
    return T


# ------------------------------------------------------------------------------------------------ Rücken

def ruecken():
    T = []; Y = .182
    def platte(P):
        q = P - A(0, Y, 1.245); d = smax(polyfeld(q[:, [0, 2]], [(-.085, .175), (.085, .175), (.125, .120), (.118, -.10), (.085, -.170), (-.085, -.170), (-.118, -.10), (-.125, .120)]) - .008, np.abs(q[:, 1] + .9 * q[:, 0] ** 2) - .017, .008)
        for s in (-1, 1): d = smax(d, -quaderf(np.c_[np.abs(q[:, 0]), q[:, 1:]], (.088, 0, s * .055), (.030, .2, .066), .010), .004)
        return d
    m = feld(platte, (-.15, .13, 1.05), (.15, .23, 1.45), .0044, name='gestell', art='kunst', farbe='3c3846', ziel=340)
    m.mal = lambda T_, c: russ(np.where((np.abs(T_.Q[:, 2] - 1.245) < .004)[:, None], hexf('ea6a1e'), c), T_.Q, .3 + 0 * T_.Q[:, 0], 61, 14); T.append(m)
    # Hauptflasche: Kompositflasche mit Netz, Band, Aufkleber und Kinderzeichnung
    def r(t, ph): return .0660 * np.minimum(1, np.maximum(1 - np.clip(.13 - t, 0, 1) ** 2 / .13 ** 2 * .62, .0) ** .5) * np.maximum(1 - np.clip(t - .80, 0, 1) ** 2 / .20 ** 2 * .90, .02) ** .5
    fx, fy = .046, .262; f = glied([(fx, fy, 1.090), (fx, fy, 1.27), (fx, fy, 1.462)], r, vorn=(0, 1, 0), nt=130, nu=72, falten=lambda t, ph, L: .0022 * ((np.abs(t - .27) < .035) | (np.abs(t - .70) < .035)), name='flasche', art='lack', farbe='ead9ac', ziel=400)

    def mal(T_, c):
        z = -T_.Q[:, 2]; L = f.L; w = np.arctan2(T_.Q[:, 0], -T_.Q[:, 1]); u = -w * .066; t = z / L; c = np.where(((np.abs(t - .27) < .035) | (np.abs(t - .70) < .035))[:, None], hexf('2c2833'), c)
        c = np.where((t < .15)[:, None], hexf('c8242a'), c); c = np.where((np.abs(t - .155) < .008)[:, None], hexf('f6f0e0'), c); v = (.49 - t) * L
        ra = np.abs(u + .012) + np.abs(v - .022); c = np.where((ra < .026)[:, None], np.where((ra < .022)[:, None], hexf('f7cf2e'), hexf('1a1620')), c); c = mix(c, hexf('1a1620') + 0 * c, text('!', u + .012, v - .022, .024))
        c = mix(c, hexf('3a3542') + 0 * c, text('300 BAR', u + .012, v + .022, .014))
        q = np.hypot(u - .050, v - .002); c = np.where((((np.abs(q - .012) < .0014) | ((np.hypot(np.abs(u - .050) - .0042, v - .005) < .0016)) | ((np.abs(q - .0065) < .0011) & (v < -.0005))))[:, None], hexf('2f79c4'), c)     # Strichgesicht
        for k in range(4): c = np.where(((np.abs(u - .036 - k * .006) < .0011) & (np.abs(v + .032) < .009))[:, None], hexf('d8432a'), c)   # vier Striche: gerettete Leute
        c = np.where(((np.abs(v + .032 - (u - .045) * .8) < .0012) & (np.abs(u - .045) < .015))[:, None], hexf('d8432a'), c)
        ab = stufe(.40, .46, fbm(T_.Q, 44, 9, 4)); c = mix(c, hexf('8b8794') + 0 * c, ab); return russ(c, T_.Q, .30 + .5 * (t > .75), 62, 14)
    f.mal = mal; T.append(f)
    k = glied([(-.074, .236, 1.075), (-.074, .236, 1.20), (-.074, .236, 1.345)], lambda t, ph: .0410 * np.sqrt(np.clip(1 - np.abs(t * 2 - 1) ** 7, .03, 1)), vorn=(0, 1, 0), nt=70, nu=44, name='flasche2', art='lack', farbe='e8651c', ziel=280)
    k.mal = lambda T_, c: russ(np.where((np.abs(T_.Q[:, 2] + .135) < .016)[:, None], hexf('f0e6cc'), np.where((np.abs(T_.Q[:, 2] + .135) < .019)[:, None], hexf('2c2833'), c)), T_.Q, .4 + 0 * T_.Q[:, 0], 63, 16); T.append(k)
    # Ventile, Verteiler, Manometer
    def ventil(P):
        d = smin(kapsel(P, (fx, fy, 1.445), (fx, fy, 1.492), .017, .014), kapsel(P, (fx - .004, fy, 1.478), (-.030, .246, 1.470), .010, .010), .005); d = smin(d, kapsel(P, (-.030, .246, 1.470), (-.074, .236, 1.350), .010, .013), .005)
        return smin(d, quaderf(P, (-.034, .246, 1.468), (.034, .030, .030), .006), .003)
    T.append(feld(ventil, (-.11, .20, 1.33), (.085, .29, 1.52), .0032, name='ventil', art='metall', farbe='c99a48', ziel=300))
    def rad(P): q = P - A(fx, fy, 1.502); w = np.arctan2(q[:, 0], q[:, 1]); return smax(np.hypot(q[:, 0], q[:, 1]) - .026 - .0022 * np.cos(w * 7), np.abs(q[:, 2]) - .0075, .004)
    T.append(feld(rad, (fx - .035, fy - .035, 1.485), (fx + .035, fy + .035, 1.52), .0026, name='handrad', art='lack', farbe='c8242a', ziel=170))
    c0 = A(-.036, .272, 1.474); n = norm(A(-.15, 1, .20)); R = rahmen((-1, -.15, 0), n); R = np.array([R[0], np.cross(n, R[0]), n]); g = dose(c0, (.066, .066, .03), R, 0, 'metall', 'd6d2de', .0021, 170, None, 'manometer', lambda q: smax(np.hypot(q[:, 0], q[:, 1]) - .0275, np.abs(q[:, 2]) - .009, .0025), 1.8)

    def mal_m(T_, c):
        q = (T_.Q - c0) @ R.T; r = np.hypot(q[:, 0], q[:, 1]); w = np.degrees(np.arctan2(q[:, 0], q[:, 1])); vo = (q[:, 2] > .006) & (r < .0235); c = np.where(vo[:, None], hexf('fbf4e2'), c)
        bo = vo & (np.abs(r - .0185) < .0026) & (np.abs(w) < 135); fa = np.where((w < -50)[:, None], hexf('d8302a'), np.where((w < 30)[:, None], hexf('f2b82e'), hexf('4aa84a'))); c = np.where(bo[:, None], fa, c); e = A(.55, .83); l = q[:, :2] @ e; s = np.abs(q[:, :2] @ A(-e[1], e[0]))
        return np.where((vo & (((l > -.004) & (l < .0165) & (s < .0014)) | (r < .0034)))[:, None], hexf('1a1620'), c)
    g.mal = mal_m; T.append(g)
    # Schläuche: Hauptschlauch über die linke Schulter zur Maske, Hochdruck unten herum
    T.append(schlauch([(fx + .012, fy, 1.476), (.100, .235, 1.512), (.158, .130, 1.532), (.176, .010, 1.516), (.178, -.105, 1.440), (.186, -.182, 1.300), (.196, -.212, 1.225), (.172, -.232, 1.160)], .0112, ziel=460, rippe=.0095, n=170))
    T.append(schlauch([(-.074, .236, 1.085), (-.080, .245, 1.035), (-.020, .265, 1.050), (fx, fy, 1.095)], .0078, 'c8242a', 150, .02, 50))
    # Rückenpolster mit großer Reflexfläche
    p = A(0, .190, 1.036); R = np.array([(-1, 0, 0), (0, 0, 1), (0, 1, 0)], float)

    def mal_r(T_, c):
        q = (T_.Q - p) @ R.T; s = (q[:, 1] + np.abs(q[:, 0]) * .8) / .034; a = np.maximum(np.abs(q[:, 0]) - .108, np.abs(q[:, 1]) - .036); m_ = (a < 0) & (q[:, 2] > 0); c = np.where(m_[:, None], np.where((s % 1 < .5)[:, None], hexf(GELB), hexf(SILBER)), c); return naht(c, a - .004, q[:, 0] + q[:, 1], 'e8c795', q[:, 2] > 0)
    T.append(dose(p, (.24, .092, .040), R, 0, 'stoff', GURT, .004, 230, mal_r, 'reflexpolster', lambda q: quaderf(q + np.c_[0 * q[:, 0], 0 * q[:, 0], 1.3 * q[:, 0] ** 2], (0, 0, 0), (.238, .092, .036), .014)))
    return T


# ------------------------------------------------------------------------------------------------ Axt

BLATT = [(.018, .056), (.060, .058), (.105, .078), (.145, .118), (.170, .156), (.186, .164), (.204, .120), (.216, .062), (.220, .000), (.215, -.060), (.202, -.112), (.184, -.150), (.168, -.146), (.140, -.108), (.100, -.076), (.058, -.058), (.018, -.056)]
DORN = [(.018, .050), (-.030, .048), (-.070, .040), (-.110, .020), (-.150, -.014), (-.178, -.050), (-.140, -.030), (-.100, -.022), (-.066, -.034), (-.030, -.044), (.018, -.050)]
KANTE = kurve([(x, y, 0) for x, y in BLATT[5:12]], 80)[:, :2]


def axt(a, b, q=None, flach=(0, 1, 0)):
    """a Stielende, b Mitte des Kopfs; q Richtung der Schneide, 'flach' die Blattfläche nach außen."""
    from scipy.spatial import cKDTree
    a, b = A(*a), A(*b); ax = norm(b - a); w = norm(A(*flach) - ax * (A(*flach) @ ax)); q = np.cross(ax, w) if q is None else norm(A(*q) - ax * (A(*q) @ ax)); w = np.cross(q, ax) if np.cross(q, ax) @ w > 0 else -np.cross(q, ax); R = np.array([q, ax, w])
    lok = lambda P: (P - b) @ R.T; tr = cKDTree(KANTE); rng = np.random.default_rng(4)
    scharten = [(KANTE[i] + rng.normal(0, .001, 2), r) for i, r in ((14, .0050), (23, .0030), (41, .0062), (47, .0030), (62, .0042), (70, .0026))]

    def kopf(P, dick=0.0):
        p = lok(P); d2 = np.minimum(polyfeld(p[:, :2], BLATT), polyfeld(p[:, :2], DORN)); ke = tr.query(p[:, :2])[0]
        th = np.where(p[:, 0] > 0, .0185 * stufe(-.005, .105, ke) ** .8 + .0016, .0175 - .0135 * stufe(-.03, -.17, p[:, 0]))
        th = th - .0022 * stufe(.004, .0, polyfeld(p[:, :2], FENSTER)); d = smax(d2 + .001, np.abs(p[:, 2]) - th, .0045)
        for c, r in scharten: d = smax(d, -(np.linalg.norm(p[:, :2] - c, axis=1) - r), .0012)
        d = smin(d, quaderf(p, (0, 0, 0), (.058, .128, .050), .010), .006); return d - dick
    FENSTER = [(.036, .034), (.085, .038), (.126, .072), (.140, .060), (.140, -.050), (.122, -.064), (.085, -.040), (.036, -.036)]
    e = .25; k = feld(kopf, b - A(e, .24 if abs(w[1]) > .8 else e, e), b + A(e, .24 if abs(w[1]) > .8 else e, e), .0030, name='axtkopf', art='lack', farbe='cf2620', ziel=1000, dichte=1.15) if abs(w[1]) < .8 else feld(kopf, b - A(e, .035, e), b + A(e, .035, e), .0027, name='axtkopf', art='lack', farbe='cf2620', ziel=1000, dichte=1.15)

    def mal(T, c):
        p = lok(T.Q); ke = tr.query(p[:, :2])[0]; fe = polyfeld(p[:, :2], FENSTER); bl = p[:, 0] > .02; c = mix(c, hexf('e8412c') + 0 * c, .5 * stufe(0, .15, p[:, 1])); c = mix(c, hexf('8a1420') + 0 * c, .5 * stufe(0, -.12, p[:, 1]))
        fl = np.abs(T.N @ w) > .5
        st_ = (fe < 0) & fl; c = np.where(st_[:, None], hexf('4a4458') * (1 + .15 * rausch(p * [.15, 1, 1], 500, 3))[:, None], c); c = np.where((np.abs(fe) < .0016)[:, None] & fl[:, None], hexf('1d1722'), c)
        t = text('09', (p[:, 0] - .088) * (1 if (np.cross(ax, w) @ q) > 0 else -1) * np.sign(T.N @ w), p[:, 1] - .002, .050) * fl; c = mix(c, hexf('f2bd4b') + 0 * c, t * .95)
        au = quaderf(p, (0, 0, 0), (.058, .128, .056), .010) < .001; c = np.where(au[:, None], hexf('3c3848'), c)
        dn = stufe(-.105, -.125, p[:, 0]); c = mix(c, hexf('6a6478') + 0 * c, dn)
        ab = stufe(.40, .46, fbm(T.Q, 52, 19, 4)) * (~st_); c = mix(c, hexf('9a93a4') + 0 * c, ab * .9)
        # Schliff: dunkler Stahl -> Glut, feine goldene Risse
        gr = ke + .003 * rausch(T.Q, 120, 5); c = np.where((bl & (gr < .044))[:, None], hexf('55495c') + 0 * c, c); c = np.where((bl & (np.abs(gr - .044) < .0012))[:, None], hexf('e8d6c8'), c)
        g = bl * stufe(.042, .004, ke + .006 * fbm(T.Q, 60, 8, 2)); c = mix(c, hexf('c2380e') + 0 * c, np.clip(g * 1.6, 0, 1)); c = mix(c, hexf('ff8a1e') + 0 * c, stufe(.45, .85, g)); c = mix(c, hexf('ffd674') + 0 * c, stufe(.80, 1.0, g))
        ri = np.abs(rausch(p * [1, 1, .1], 95, 12) + .5 * rausch(p * [1, 1, .1], 210, 13)); c = mix(c, hexf('ffc64a') + 0 * c, (1 - stufe(.012, .040, ri)) * bl * stufe(.070, .030, ke) * .95)
        return c
    k.mal = mal; T = [k]
    schn = lambda P: (lambda p: smax(kopf(P, .0008), tr.query(p[:, :2])[0] - .0075, .001))(lok(P))
    lo, hi = (b - A(e, .02, e), b + A(e, .02, e)) if abs(w[1]) > .8 else (b - e, b + e); T.append(feld(schn, lo, hi, .0026, name='schneide', art='leucht', farbe='ffa22e', ziel=230))
    l = np.linalg.norm(b - a)

    def r(t, ph): return np.sqrt((.0195 * np.cos(ph)) ** 2 + (.0150 * np.sin(ph)) ** 2) * (1 + .38 * stufe(.09, .0, t) + .10 * np.exp(-((t - .30) / .18) ** 2))
    band = lambda t: (t > .10) & (t < .52); dreh = lambda t, ph, L: ((t * L / .036 + ph / (2 * np.pi)) % 1)
    s = glied([a, a + (b - a) * .10 - q * .010, a + (b - a) * .45 + q * .004, b + ax * .078], r, vorn=q, nt=190, nu=36, falten=lambda t, ph, L: .0022 * band(t) * np.abs(np.sin(dreh(t, ph, L) * np.pi)) ** .35, name='stiel', art='kunst', farbe='a8703c', ziel=420)

    def mal_s(T_, c):
        L = s.L; t = -T_.Q[:, 2] / L; ph = np.arctan2(T_.Q[:, 0], -T_.Q[:, 1]) % (2 * np.pi); d = dreh(t, ph, L); u = ((t * L / .072 + ph / (4 * np.pi)) % 1) < .5
        c = c * (1 + .16 * rausch(T_.Q * [6, 6, .5], 60, 3))[:, None]; b_ = band(t); c = np.where(b_[:, None], np.where(((t * L / .036 + ph / (2 * np.pi)) % 2 < 1)[:, None], hexf('f2c22a'), hexf('25212b')), c); c = np.where((t < .055)[:, None], hexf('b82420'), c); c = np.where((t > .86)[:, None], hexf('3c3848'), c); return russ(c, T_.Q, .30 + 0 * t, 66, 16)
    s.mal = mal_s; return T + [s], R


def halterung(a, b, R):
    """Zwei Klauen am Gestell, die obere mit Hebel zum Entriegeln."""
    a, b = A(*a), A(*b); T = []
    for t, he in ((.30, False), (.66, True)):
        c = a + (b - a) * t; K = np.array([R[1], R[0], R[2]])

        def f(P, c=c):
            q = (P - c) @ K.T; d = np.abs(np.hypot(q[:, 1], q[:, 2] / 1.0) - .0275) - .0055; d = smax(d, np.abs(q[:, 0]) - .017, .003); d = smax(d, q[:, 2] - .012 + 0 * q[:, 1], .003); return smin(d, quaderf(q, (0, 0, -.046), (.034, .050, .044), .006), .004)
        T.append(feld(f, c - .075, c + .06, .0033, name='klaue', art='metall', farbe='5a5666', ziel=170))
        if he: h = c + R[0] * .037 + R[2] * .004; T.append(feld(lambda P, h=h: smin(quaderf(P, h, (.060, .014, .016), .0045, K), ellipsoid(P, h + R[1] * .030, (.014, .012, .011), K), .004), h - .05, h + .05, .0028, name='hebel', art='lack', farbe='f2c22a', ziel=130))
    return T
