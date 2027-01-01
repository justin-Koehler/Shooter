"""Haarwerkzeuge für die Köpfe aus kopf_basis.py: kurzes Haar als geschnitzte Schale, langes Haar als gezogene Strähnen.

fell()      Schale auf der Kopfhaut (Bart, kurze Seiten, Brauen): Locken liegen wie Schindeln in Wuchsrichtung, am Rand läuft sie in die Haut aus.
            Gleiche Kantenschleifen wie der Kopf, also bewegt dieselbe Mimik sie mit.
straehne()  eine Haargruppe entlang einer Kurve mit eigenem Querschnitt, Rillen, Verjüngung und Drehung.
"""
import numpy as np
from mathutils.bvhtree import BVHTree
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from kopf_basis import Kopf, A, norm, stufe


def teilnetz(V, F, drin):
    F = F[drin[F].any(1)]; i, n = np.unique(F, return_inverse=True); o = Kopf.__new__(Kopf); o.V, o.F = V[i], n.reshape(-1, 4); return o


def fell(k, maske, dicke, fluss, locke, abstand, stufen=1, samen=1, glatt=6, grund=.55):
    """k: Kopf mit V, F. maske(P) 0..1, dicke(P) in cm, fluss(P, N) Wuchsrichtung, locke(P) -> (Länge, halbe Breite), abstand = Wurzelabstand längs in Lockenlängen.
    grund = Anteil der Dicke, der überall liegt; der Rest steckt in den Locken. Liefert (V, F, Maske)."""
    t = teilnetz(k.V, k.F, maske(k.V) > .002); t.glaetten_einfach(glatt); t.verfeinern(stufen) if stufen else t
    V, F, N = t.V, t.F, t.normalen(); M = maske(V); D = dicke(V); z = np.random.default_rng(samen)
    b = BVHTree.FromPolygons(V.tolist(), F.tolist()); K = cKDTree(V); h = np.zeros(len(V))
    LB = locke(V); R = norm(fluss(V, N)); Q = np.cross(N, R); wurzeln, frei = [], np.ones(len(V), bool)
    for i in z.permutation(np.where(M > .12)[0]):                     # Wurzeln: längs halb überdeckt, quer dicht an dicht
        if not frei[i]: continue
        wurzeln.append(i); a, q = abstand * LB[0][i], 1.15 * LB[1][i]; n = np.array(K.query_ball_point(V[i], max(a, q))); d = V[n] - V[i]
        frei[n[((d @ R[i]) / a) ** 2 + ((d @ Q[i]) / q) ** 2 < 1]] = False
    for i in wurzeln:
        L, B = LB[0][i] * z.uniform(.75, 1.25), LB[1][i] * z.uniform(.75, 1.3); n = 14; p = V[i].copy(); P = []; kr = z.normal(0, .16)
        for s in range(n):
            P.append(p); j = K.query(p)[1]; f = norm(fluss(V[j:j + 1], N[j:j + 1])[0]); q = np.cross(N[j], f); f = norm(f + q * kr * (s / n - .35) * 2)
            p = np.array(b.find_nearest((p + f * L / n).tolist())[0])
        P = np.array(P); fein = np.linspace(0, n - 1, 60); P = np.stack([np.interp(fein, range(n), P[:, a]) for a in range(3)], 1)
        nah = np.unique(np.concatenate([np.array(x, int) for x in K.query_ball_point(P[::4], B * 1.15)])); d, j = cKDTree(P).query(V[nah]); u = j / 59
        breit = B * np.minimum(1, .55 + 1.6 * u) * np.sqrt(np.clip((1 - u) / .55, 0, 1)) + 1e-3; r = d / breit
        T = norm(np.gradient(P, axis=0))[j]; seit = (np.cross(N[nah], T) * (V[nah] - P[j])).sum(1) / breit
        hoehe = z.uniform(.85, 1.0) * (.25 + .75 * stufe(0, .7, u)) * (1 - .55 * stufe(.72, 1, u)) * np.sqrt(np.clip(1 - r ** 2, 0, 1)) * (1 - .16 * (1 + np.cos(seit * np.pi * 3)) / 2 * stufe(1, .6, r))
        h[nah] = np.maximum(h[nah], hoehe)
    L = t._nachbar(); h = .7 * h + .3 * (L @ h)
    M = np.clip(M + 2.6 * (h - .5) * M * (1 - M), 0, 1); rand = stufe(0, .55, M);                     # Locken fransen den Rand aus
    W = V + N * (-.14 * (1 - rand) + rand * .04 + D * M * (grund + (1 - grund) * h) - .03 * (M < .01))[:, None]
    return W, F, M


def straehne(P, N, breite, hoehe, rillen=3, tiefe=.12, drehung=0., n=48, m=44, spitze=.55, wurzel=.5, woelb=.0, profil=None):
    """P: Stützpunkte, N: Außenrichtung je Stützpunkt. breite/hoehe: halbe Maße in cm an der dicksten Stelle; spitze: ab wo sie sich verjüngt.
    profil(x, y): eigener Querschnitt, liefert die Höhe zu x = cos, y = sin (etwa band() für ein gefaltetes Band)."""
    P, N = np.array(P, float), np.array(N, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1) ** .5)]; t /= t[-1]; u = np.linspace(0, 1, n)
    C = CubicSpline(t, P)(u); T = norm(np.gradient(C, axis=0)); N = CubicSpline(t, N)(u); N = norm(N - (N * T).sum(1, keepdims=True) * T); B = np.cross(T, N)
    w = drehung * u; N, B = N * np.cos(w)[:, None] + B * np.sin(w)[:, None], B * np.cos(w)[:, None] - N * np.sin(w)[:, None]
    r = (wurzel + (1 - wurzel) * stufe(0, .35, u)) * np.minimum(np.clip((1 - u) / (1 - spitze), 0, 1) ** .7, 1) + .004; f = r ** .8 * (.35 + .65 * stufe(0, .25, u)); r = r * (.3 + .7 * stufe(-.02, .13, u)) if wurzel < .5 else r
    a = np.linspace(0, 2 * np.pi, m, endpoint=False); x, y = np.cos(a), np.sin(a)
    oben = np.sign(y) * np.abs(y) ** .8 * np.where(y > 0, 1, .55); rl = 1 - tiefe * (1 + np.cos(a * rillen * 2 + .9 * np.sin(a * 3))) * (y > 0) * np.abs(y) ** .5
    if profil: oben, rl = profil(x, y), 1
    Q = C[:, None] + (breite * r)[:, None, None] * x[None, :, None] * B[:, None] + (hoehe * f)[:, None, None] * (oben * rl - woelb * x ** 2)[None, :, None] * N[:, None]
    I = np.arange(n * m).reshape(n, m); J = np.roll(I, -1, 1); F = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4)
    V = np.r_[Q.reshape(-1, 3), C[:1], C[-1:]]; a, e = n * m, n * m + 1                                    # Enden schließen
    F = np.r_[F, [[a, I[0, j + 2 if j + 2 < m else 0], I[0, j + 1], I[0, j]] for j in range(0, m, 2)], [[e, I[-1, j], I[-1, j + 1], I[-1, (j + 2) % m]] for j in range(0, m, 2)]]
    return V, F


def band(falz=.2, dicke=.45):
    """Querschnitt eines gefalteten Papierbands: zwei ebene Flächen, die sich an einer Falzkante treffen."""
    def f(x, y): g = 1 - np.abs(x - falz) / np.where(x > falz, 1 - falz, 1 + falz); return np.where(y >= 0, g, g - dicke)
    return f


def zusammen(teile):
    V, F, o = [], [], 0
    for v, f in teile: V.append(v); F.append(f + o); o += len(v)
    return np.concatenate(V), np.concatenate(F)
