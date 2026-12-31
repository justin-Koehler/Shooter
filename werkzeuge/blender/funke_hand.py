"""Funkes Hände: große gepolsterte Handschuhe (rechts am Gewehrgriff, links im Gürtel), nackter Unterarm rechts, dunkler
Armschutz mit orangen Hitzeanzeigen links."""
import math
import numpy as np
from funke_form import A, norm, stufe, smin, smax, kapsel, kette, ellipsoid, quaderf, _zwischen, feld, versatz, bahn, kurve, glied, rahmen, rahmen_laengs, rausch, fbm
from funke_malen import hexf, mix
from funke_schrift import naht
from funke_koerper import russ, schnalle, kratzer

KOHLE, BRAUN = '46302a', '8a5c3c'                  # beides Leder: dunkle Innenhand, abgegriffener Rücken (#60402E im Schatten)
# Fingerlage am Griff im Rahmen des Gewehrs (x Lauf, y links, z oben), Griff im Ursprung
GRIFF = dict(
    zeige=[(-.010, -.036, .045), (.044, -.031, .046), (.076, -.013, .045), (.083, .012, .043)], mittel=[(-.010, -.036, .024), (.040, -.028, .014), (.045, .004, .014), (.030, .026, .018)],
    ring=[(-.016, -.036, .002), (.033, -.028, -.009), (.039, .004, -.009), (.023, .026, -.004)], klein=[(-.022, -.034, -.019), (.027, -.026, -.030), (.032, .004, -.030), (.018, .024, -.026)],
    daumen=[(-.074, .004, .006), (-.044, .036, .044), (-.008, .043, .060), (.026, .043, .064)], n=(0, -1, 0), daumen_aus=(-.3, 1, .1), wurzel=(-.092, -.012, -.028))


def hand_locker(kr=(.35, .55, .40), spreiz=.10, daumen=None):
    """Lockere Hand im eigenen Rahmen: x zu den Fingern, y zur Daumenseite, z Handrücken; Handgelenk im Ursprung."""
    J = {}
    for i, (n, k, l) in enumerate((('zeige', (.090, .031, .000), (.046, .029, .024)), ('mittel', (.095, .009, .003), (.050, .031, .025)), ('ring', (.090, -.013, .001), (.046, .029, .024)), ('klein', (.081, -.033, -.004), (.038, .024, .021)))):
        w = 0; p = A(*k); L = [p]; sp = spreiz * (1.2 - i)
        for a, b in zip(kr, l):
            w += a * (1 + .10 * i); p = p + b * A(math.cos(w) * math.cos(sp), math.cos(w) * math.sin(sp), -math.sin(w)); L.append(p)
        J[n] = L
    J['daumen'] = [A(*p) for p in (daumen or ((.022, .030, -.010), (.050, .052, -.022), (.078, .058, -.036), (.100, .052, -.046)))]
    J['n'] = A(0, 0, 1); J['wurzel'] = A(0, 0, 0)
    return J


def handschuh(J, M, links):
    """J: Fingerlagen, M: 3x4 (Rahmen -> Körper). Finger aus gepolsterten Gliedern, Knöchelschutz, Lederinnenseite."""
    M = np.asarray(M, float); wo = lambda p: M[:, :3] @ A(*p) + M[:, 3]; k_ = abs(np.linalg.det(M[:, :3])) ** (1 / 3) * 1.20      # dicke Einsatzhandschuhe
    n = norm(M[:, :3] @ A(*J['n'])); W = wo(J['wurzel']); FR = dict(zeige=.0144, mittel=.0149, ring=.0143, klein=.0130, daumen=.0162)
    F = {f: [wo(p) for p in J[f]] for f in FR}; kn = [F[f][0] for f in ('zeige', 'mittel', 'ring', 'klein')]

    def finger(P):
        d = np.full(len(P), 1e3)
        for f, r in FR.items():
            r = r * k_; g = F[f]; e = None
            for i in range(3):
                a, b = g[i], g[i + 1]; u = norm(b - a); l = np.linalg.norm(b - a); r1 = r * (1.02 - .07 * i)
                s = kapsel(P, a, b, r1 * .90, r1 * (.86 if i < 2 else .84))                 # an den Gelenken schmaler ...
                s = smin(s, ellipsoid(P, (a + b) / 2, (l * .56, r1 * 1.13, r1 * 1.10), rahmen(u, n)), .003)   # ... Polster dazwischen
                e = s if e is None else smin(e, s, .0022)
            d = np.minimum(d, e)
        return d

    def hand(P):
        h = None
        for i, k in enumerate(kn):
            s = kapsel(P, W + (k - np.mean(kn, 0)) * .55, k - n * .002, .0215 * k_, (.0190 - .001 * i) * k_); h = s if h is None else smin(h, s, .016)
        d = F['daumen']; h = smin(h, kapsel(P, W + (d[0] - W) * .4, d[1], .0190 * k_, .0165 * k_), .016)
        h = smin(h, kapsel(P, W, W + (W - np.mean(kn, 0)) * .2, .0275 * k_, .029 * k_), .014)
        return smin(h, finger(P), .0045)
    pts = np.array([p for g in F.values() for p in g] + [W]); lo, hi = pts.min(0) - .045, pts.max(0) + .045
    m = feld(hand, lo, hi, .0021, name='handschuh', art='leder', farbe=KOHLE, dichte=1.25, ziel=1300)
    versatz(m, .0009 * fbm(m.V, 70, 81, 2)); m.N0 = 1
    seg = []                                                                # (Anfang, Ende, Streckseite) je Fingerglied
    for f in FR:
        ach = np.cross(norm(F[f][1] - F[f][0]), n if f != 'daumen' else norm(M[:, :3] @ A(*J.get('daumen_aus', (0, .5, .8)))))
        for i in range(3): seg.append((F[f][i], F[f][i + 1], norm(np.cross(ach, F[f][i + 1] - F[f][i]))))

    def mal(T, c):
        D = np.stack([kapsel(T.Q, a, b, 0) for a, b, _ in seg], 1); j = D.argmin(1); aus = np.array([s[2] for s in seg])[j]
        aus = norm(mix(aus, n + 0 * aus, stufe(.022, .034, D.min(1)))); i = -(T.N0 * aus).sum(1); b = stufe(-.05, .10, i + .10 * rausch(T.Q, 60, 4))
        c = mix(c, hexf(BRAUN) * (1 + .14 * fbm(T.Q, 90, 5, 3))[:, None], b); c = np.where((np.abs(i - .02) < .035)[:, None], hexf('1d1820'), c)
        for f in ('zeige', 'mittel', 'ring', 'klein', 'daumen'):                             # Gelenkfalten dunkel, Fingerspitzen verstärkt
            for j in (1, 2):
                g = F[f][j]; u = norm(F[f][j + 1] - F[f][j - 1]); s = np.abs((T.Q - g) @ u); na = np.linalg.norm(T.Q - g, axis=1) < .021
                c = np.where((na & (s < .0011))[:, None], c * .55, c)
            e = F[f][3]; u = norm(e - F[f][2]); s = (T.Q - e) @ u; na = np.linalg.norm(T.Q - e, axis=1) < .022
            c = np.where((na & (s > -.004))[:, None], hexf('59402f') + 0 * c, c); c = np.where((na & (np.abs(s + .0045) < .0009))[:, None], hexf('e0b27a'), c)
        return russ(c, T.Q, .30 + 0 * i, 41, 30)
    m.mal = mal; T = [m]
    # Rückenpolster je Fingerglied, Knöchelschutz
    for f in ('zeige', 'mittel', 'ring', 'klein'):
        for i in range(2):
            a, b = F[f][i], F[f][i + 1]; u = norm(b - a); 
            v = norm(b - a); q = np.cross(v, np.cross(norm(F[f][1] - F[f][0]), n)); aus = -norm(q)
            l = np.linalg.norm(b - a); r = FR[f] * k_; R = rahmen(v, aus); p = (a + b) / 2 + aus * r * (.98 - .05 * i)
            g = lambda P, p=p, R=R, l=l, r=r: smax(quaderf(P, p, (l * .66, r * 1.45, r * .75), r * .30, R), -np.abs(np.abs((P - p) @ R[0]) - l * .11) + .0011, .001)
            T.append(feld(g, p - .032, p + .032, .0021, name='polster', art='gummi', farbe='26222e', ziel=44 if i else 54))
    b = [k + n * .0205 * k_ - norm(np.mean(kn, 0) - W) * .006 for k in kn]; C = kurve([b[0] + (b[0] - b[1]) * .35] + b + [b[3] + (b[3] - b[2]) * .3], 40); u = norm(np.mean(kn, 0) - W)
    R0 = rahmen(norm(b[0] - b[3]), n)

    def knoechel(P):
        d = None
        for i, q in enumerate(b):
            s = quaderf(P, q, ((.0225, .0225, .0235, .0225)[i] * k_, .034 * k_, .0165 * k_), .0050, R0); s = smin(s, ellipsoid(P, q + n * .004, (.0090, .0115, .0085)), .003); d = s if d is None else smin(d, s, .0016)
        return d
    c = np.mean(b, 0); kp = feld(knoechel, c - .062, c + .062, .0019, name='knoechel', art='stahl', farbe='777570', ziel=330)
    kp.mal = lambda T_, c_: np.where((np.abs((T_.Q - c) @ u + .0085) < .0019)[:, None], hexf('ea6a1e'), c_); T.append(kp)
    return T


def stulpe(W, E, vorn, schnallenseite, lang=.105):
    """Weite Stulpe über dem Handgelenk mit Riemen und Schnalle."""
    W, E = A(*W), A(*E); f = norm(E - W)
    st = [(0, .0430, .0390), (.18, .0460, .0420), (.42, .0530, .0500), (.80, .0650, .0630), (1, .0700, .0680)]

    def r(t, ph):
        w = _zwischen(st, t.ravel()).reshape(*t.shape, 2); return np.sqrt((w[..., 0] * np.sin(ph)) ** 2 + (w[..., 1] * np.cos(ph)) ** 2)
    fal = lambda t, ph, L: .0032 * np.exp(-((t - .36) / .05) ** 2) * np.sin(ph * 5 + 1) - .0040 * np.exp(-((t - .30) / .045) ** 2) + .0024 * stufe(.90, .93, t) + .0014 * fbm(np.stack([np.sin(ph), np.cos(ph), t * 2], -1), 3, 9, 2)
    m = glied([W - f * .012, W + f * .035, W + f * lang], r, vorn=vorn, nt=90, nu=96, falten=fal, name='stulpe', art='leder', farbe=KOHLE, ziel=420); L = m.L

    def mal(T, c):
        s = -T.Q[:, 2]; w = np.arctan2(T.Q[:, 0], -T.Q[:, 1]); c = np.where((s > L * .905)[:, None], hexf(BRAUN), c); c = naht(c, s - L * .885, w * .05, 'e0b27a')
        c = np.where((np.abs(np.abs(w) - 1.2) * .05 < .0012)[:, None], hexf('17131b'), c); c = naht(c, np.abs(np.abs(w) - 1.2) * .05 - .005, s, 'e0b27a')
        return russ(c, T.Q, .35 + 0 * s, 43, 22)
    m.mal = mal
    T, v, s_ = rahmen_laengs(np.stack([W, W + f * .05, W + f * .1]), vorn); t = .30
    ph = np.linspace(0, 2 * np.pi, 60); vv = np.linspace(-.5, .5, 5); PH, VV = np.meshgrid(ph, vv, indexing='ij'); c = W - f * .012 + f * (lang + .012) * t
    w = _zwischen(st, np.array([t]))[0] + .0030; rr = np.sqrt((w[0] * np.sin(PH)) ** 2 + (w[1] * np.cos(PH)) ** 2)
    B = c + (np.cos(PH)[..., None] * v[1] + np.sin(PH)[..., None] * s_[1]) * rr[..., None] + f * (VV * .021)[..., None]
    b = bahn(B, .0055, Q=np.stack([PH * .045, VV * .021, 0 * VV], -1), name='riemen', art='leder', farbe='6b4128', ziel=190)
    if (b.N * (b.V - c)).sum() * 1.0 < 0 and False: pass
    b.mal = lambda T_, c_: naht(c_, np.abs(T_.Q[:, 1]) - .0078, T_.Q[:, 0], 'e8c795', True, .006, .0007)
    nn = norm(A(*schnallenseite) - f * (A(*schnallenseite) @ f)); a = math.atan2(nn @ s_[1], nn @ v[1]); q = c + nn * (math.hypot(w[0] * math.sin(a), w[1] * math.cos(a)) + .0045)
    return [m, b] + schnalle(q, nn, f, .030)


def unterarm(W, Z, vorn, links):
    """Nackter, kräftiger Unterarm zwischen Ärmel und Handschuh."""
    W, Z = A(*W), A(*Z); f = norm(Z - W)

    def r(t, ph): return .0335 + .0150 * stufe(0, .75, t) + .004 * np.maximum(np.cos(ph * 2 + 1), 0) * t + .0016 * np.maximum(np.cos(ph * 5), 0) ** 3 * t
    m = glied([W, (W + Z) / 2, Z + f * .02], r, vorn=vorn, nt=50, nu=64, name='unterarm', art='haut', farbe='dba27a', ziel=230, dichte=1.3)

    def mal(T, c):
        c = mix(c, hexf('b8694a') + 0 * c, .35 * stufe(.1, .8, fbm(T.Q, 40, 3, 2))); h = stufe(.35, .8, rausch(T.Q @ rahmen((1, 0, .5), (0, 0, 1)).T * [1, 1, .25], 700, 6)); c = mix(c, hexf('5e3a2c') + 0 * c, h * .30)
        return russ(c, T.Q, .45 + 0 * h, 45, 24)
    m.mal = mal; return m


def armschutz(W, E, aus):
    """Links: drei überlappende dunkle Metallschalen um die Außenseite des Unterarms, Gurte, orange Hitzeanzeigen."""
    W, E = A(*W), A(*E); f = norm(E - W); a = norm(A(*aus) - f * (A(*aus) @ f)); q = np.cross(f, a); R = np.array([f, q, a]); T = []
    for i, (t0, t1, r0, r1, w0, w1, ab) in enumerate(((.030, .098, .0500, .0590, 1.10, 1.30, 0), (.085, .152, .0600, .0690, 1.30, 1.40, .0045), (.142, .205, .0690, .0750, 1.35, 1.05, .009))):
        def g(P, t0=t0, t1=t1, r0=r0, r1=r1, w0=w0, w1=w1, ab=ab, i=i):
            p = (P - W) @ R.T; t = (p[:, 0] - t0) / (t1 - t0); w = np.arctan2(p[:, 1], p[:, 2]); r = np.hypot(p[:, 1], p[:, 2]); tt = np.clip(t, 0, 1)
            soll = r0 + (r1 - r0) * tt + ab * .4 + .0035 * np.maximum(1 - np.abs(w) / .42, 0) - .0030 * stufe(.75, .95, np.abs(w) / (w0 + (w1 - w0) * tt))    # Mittelkante
            d = np.abs(r - soll) - .0036; ra = (np.abs(w) - (w0 + (w1 - w0) * tt)) * r; sp = np.maximum(t0 + .010 * np.abs(w) ** 1.5 - p[:, 0], p[:, 0] - t1 - .008 * np.cos(w * 2))
            d = smax(d, np.maximum(ra, sp), .0040)
            if i < 2:                                                                       # Fenster für die Anzeigen
                for k in (-1, 0, 1): d = smax(d, -np.maximum(np.maximum(np.abs(p[:, 0] - (t0 + t1) / 2 - .006 - k * .0125) - .0034, np.abs(w - .52) * r - .0135), .0005 * 0 + soll - .001 - r), .0012)
            return d
        c = W + f * (t0 + t1) / 2 + a * .02; m = feld(g, c - .10, c + .10, .0023, name='armschutz', art='stahl', farbe='777570', ziel=(330, 330, 260)[i])

        def mal(T_, c_, i=i):
            p = (T_.Q - W) @ R.T; w = np.arctan2(p[:, 1], p[:, 2]); c_ = mix(c_, hexf('7a4a8a') + 0 * c_, .30 * stufe(0, .5, fbm(T_.Q, 24, 4, 2))); c_ = mix(c_, hexf('b5763c') + 0 * c_, .30 * stufe(.15, .6, fbm(T_.Q, 30, 14, 2)))
            c_ = np.where(kratzer(T_.Q, f)[:, None], hexf('d6d2de'), c_)
            if i == 2: c_ = np.where((np.abs(np.abs(w) - .0) < .16)[:, None] & (((p[:, 0] + w * .03) / .012 % 1) < .5)[:, None] & (np.abs(p[:, 0] - .178) < .018)[:, None], hexf('f0a81e'), c_)
            return russ(c_, T_.Q, .30 + 0 * w, 46, 22)
        m.mal = mal; T.append(m)
        if i < 2:
            for k in (-1, 0, 1):
                w = .52; t = (t0 + t1) / 2 + .006 + k * .0125; r = r0 + (r1 - r0) * (t - t0) / (t1 - t0) + ab * .4 + .0008; no = a * math.cos(w) + q * math.sin(w)
                T.append(feld(lambda P, p=W + f * t + no * r, no=no: quaderf(P, p, (.0066, .027, .0052), .0016, rahmen(f, no)), W + f * t + no * r - .02, W + f * t + no * r + .02, .0021, name='hitze', art='leucht', farbe=('ffb12e', 'ff7a14', 'ff5208')[k + 1], ziel=26))
        for s in (-1, 1):                                                                   # Nieten
            w = s * .95; t = t0 + (t1 - t0) * .62; no = a * math.cos(w) + q * math.sin(w); r = r0 + (r1 - r0) * .62 + ab * .4 + .0015
            p = W + f * t + no * r; T.append(feld(lambda P, p=p, no=no: ellipsoid(P, p, (.0048, .0048, .0030), rahmen(f, no)), p - .008, p + .008, .0016, name='niete', art='metall', farbe='b9b4c4', ziel=26))
    return T
