"""Malt Funke: ein Texturblatt für die ganze Figur (xatlas), Farbe je Texel aus Ruhelage, Falten, Umgebungsverdeckung und
Kanten – handgemalt: Oberkanten heller, Unterseiten dunkler, Schatten violett, Abrieb und Ruß. Leuchtendes bleibt ohne Bild."""
import os, math
import numpy as np
import bpy
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
from funke_form import norm, stufe, rausch, fbm, eckennormalen, hartnormalen, rahmen

hexf = lambda h: np.array([int(h[k:k + 2], 16) / 255 for k in (0, 2, 4)])
mix = lambda a, b, t: a * (1 - np.asarray(t)[..., None]) + b * np.asarray(t)[..., None]
VIOLETT = np.array([0.50, 0.40, 0.70])
LEUCHT = ('leucht', 'licht', 'glimm')


def szene(Vs, Fs):
    s = rtcs.EmbreeScene()
    T = np.concatenate([v[f] for v, f in zip(Vs, Fs)]).astype(np.float32)
    TriangleMesh(s, T)
    return s


def _halbkugel(n, k, saat):
    r = np.random.default_rng(saat)
    out = []
    a = norm(np.cross(n, np.where(np.abs(n[:, :1]) < 0.7, [[1.0, 0, 0]], [[0, 1.0, 0]]))); b = np.cross(n, a)
    for j in range(k):
        u, w = (j + r.random(len(n))) / k, r.random(len(n)) * 2 * np.pi
        q = np.sqrt(u)
        out.append(a * (q * np.cos(w))[:, None] + b * (q * np.sin(w))[:, None] + n * np.sqrt(1 - u)[:, None])
    return out


def offen(s, P, N, k, weit, saat=1, ab=0.0012):
    """Anteil freier Strahlen in die Halbkugel um N bis zur Entfernung 'weit' (nahe Treffer zählen voll, ferne weniger)."""
    o = (P + N * ab).astype(np.float32); z = np.zeros(len(P))
    for d in _halbkugel(N, k, saat):
        t = s.run(o, d.astype(np.float32), query='DISTANCE')
        z += np.clip(t / weit, 0, 1) ** 0.8
    return z / k


def verdecktes_weg(netze, k=40):
    """Wirft Dreiecke weg, die von außen nie zu sehen sind (nur gegen das eigene Glied geprüft, denn Glieder schwingen)."""
    s = szene([m.V for m in netze], [m.F for m in netze])
    for m in netze:
        c = m.V[m.F].mean(1); n = norm(np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]))
        frei = np.zeros(len(c), bool); o = (c + n * 0.0006).astype(np.float32)
        for w in (None, 0, 1, 2):                                      # Mitte und nahe jeder Ecke
            if w is not None: o = (c * .25 + m.V[m.F[:, w]] * .75 + n * .0006).astype(np.float32)
            for d in _halbkugel(n, k, 3 + (w or 0)):
                frei |= s.run(o, d.astype(np.float32), query='INTERSECT') < 0
        ecke = np.zeros(len(m.V), bool); ecke[m.F[frei]] = True          # ein Ring Nachbarn bleibt
        ok = ecke[m.F].any(1) & (m.F[:, 0] != m.F[:, 1]) & (m.F[:, 1] != m.F[:, 2]) & (m.F[:, 0] != m.F[:, 2])
        eins = np.zeros(len(m.F), bool); eins[np.unique(np.sort(m.F, 1), axis=0, return_index=True)[1]] = True; ok &= eins      # doppelte Flächen
        m.F = m.F[ok]
        if m.EN is not None: m.EN = m.EN[ok]
        u, inv = np.unique(m.F, return_inverse=True)
        m.V, m.N, m.Q, m.H, m.innen, m.F = m.V[u], m.N[u], m.Q[u], m.H[u], m.innen[u], inv.reshape(-1, 3)
    return [m for m in netze if len(m.F)]


def _raster(UV, F, gr):
    """Texel -> (Dreieck, baryzentrische Gewichte); −1 = leer."""
    tri = np.full((gr, gr), -1, np.int32); bar = np.zeros((gr, gr, 3), np.float32)
    P = UV * gr - 0.5
    for i, (a, b, c) in enumerate(P[F]):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, gr - 1), min(y1, gr - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(de) < 1e-12: continue
        u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / de
        v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / de
        w = 1 - u - v
        rand = 0.6 / max(1.0, math.sqrt(abs(de)))
        ok = (u >= -rand) & (v >= -rand) & (w >= -rand)
        neu = ok & ((tri[y0:y1 + 1, x0:x1 + 1] < 0) | ((u >= 0) & (v >= 0) & (w >= 0)))
        tri[y0:y1 + 1, x0:x1 + 1][neu] = i
        bar[y0:y1 + 1, x0:x1 + 1][neu] = np.stack([u, v, w], -1)[neu]
    return tri, bar


class Texel:
    """Was ein Malpinsel sieht: Q Ruhelage, P Ort, N Normale, H Faltenhöhe (m), ao 0..1, kante 0..1, licht (Feinlicht)."""


# ------------------------------------------------------------------------------------------------ Pinsel

LICHT, GEGEN = norm(np.array([-0.55, -0.62, 0.62])), norm(np.array([0.80, 0.30, 0.45]))      # Hauptlicht von seiner Rechten, warmes Gegenlicht von links hinten
KALT, WARM, SCHATTEN = np.array([0.46, 0.36, 0.60]), np.array([1.0, 0.60, 0.24]), hexf('51416B')      # Comic-Schatten
#        Licht, Kantenlicht, Strichlänge, Strichbreite (m), Lagen, Streuung
PINSEL = {'haut': (.85, .45, .015, .0068, 5, .026), 'haar': (.7, .7, .010, .0022, 2, .05), 'lack': (1.0, .65, .019, .0060, 5, .060), 'kunst': (1.0, 1.0, .014, .0050, 5, .090), 'metall': (.8, 1.0, .008, .0026, 4, .09), 'stahl': (1.0, 1.1, .010, .0032, 4, .08),
          'gummi': (.9, .8, .009, .0028, 4, .07), 'leder': (.9, .8, .010, .0032, 4, .08), 'stoff': (1.0, .42, .036, .0150, 5, .048), 'glas': (.4, .8, .010, .0030, 2, .05)}


def punktraster(Q, N, weite):
    """Halbtonpunkte: Abstand zur Punktmitte (0..1) in der Ebene, die der Fläche am nächsten liegt."""
    a = np.abs(N); k = a.argmax(1); u = np.where(k == 0, Q[:, 1], Q[:, 0]); v = np.where(k == 2, Q[:, 1], Q[:, 2]); s, t = (u + v) * .7071 / weite, (u - v) * .7071 / weite
    return np.hypot(s % 1 - .5, t % 1 - .5) * 2


EIGEN = False               # True (Funke 3.0): nur Eigenfarbe, Pinselstriche und leichte Verdeckung; Licht, Lichtkanten, Raster und Schraffur macht der Shader


def stofflich(T, pi, c):
    """Was Leder, Metall, Stoff und Gummi im Nahbereich unterscheidet; nach den Pinselstrichen, damit es scharf bleibt."""
    P = T.P; n = len(c)
    spiegel = T.NF @ norm(LICHT + np.array([0, -1.0, .1])) + .05 * fbm(P, 28, 99, 2)          # wo ein glatter Stoff die Sonne zurückwirft
    if pi == 'stoff':                                              # Canvas: Köpergrat und ausgeblichene Stellen
        grat = np.abs(((P[:, 0] + P[:, 1] + P[:, 2] * 1.6) / .0075) % 1 - .5) * 2
        c = c * (1 + .075 * (stufe(.25, .75, grat) - .5))[:, None]
        blass = stufe(.12, .42, fbm(P, 9, 91, 3)) * stufe(-.1, .8, T.N[:, 2])
        return mix(c, c * .6 + .4 * c.mean(1, keepdims=True) + .10, .80 * blass)
    if pi == 'leder':                                              # Narben, Knickfalten, blank gescheuerte Kanten
        c = c * (1 - .16 * stufe(.15, .45, rausch(P, 330, 92)))[:, None]
        knick = (np.abs(rausch(P * [1, 1, 2.4], 75, 93)) < .035) & (rausch(P, 30, 94) > .1)
        c = np.where(knick[:, None], c * .62, c)
        blank = stufe(35, 140, T.K + 40 * fbm(P, 60, 95, 2))
        c = mix(c, np.clip(c * 1.35 + [.12, .08, .05], 0, 1), .7 * blank)
        c = c * (.86 + 0 * spiegel)[:, None]                                                       # satter als Stoff, mit hartem Glanz
        return mix(c, np.clip(c * 1.3 + [.30, .20, .13], 0, 1), .75 * stufe(.86, .91, spiegel))
    if pi in ('metall', 'stahl'):                                   # gebürstet, Schrammen, helle Kanten
        zug = rausch(P * [.12, .12, 1], 420, 96); c = c * (1 + .13 * zug)[:, None]
        kr = (np.abs(rausch(P @ rahmen((1, .4, .2), (0, 0, 1)).T * [.07, 1, 1], 190, 97)) < .022) & (rausch(P, 35, 98) > .15)
        c = np.where(kr[:, None], np.clip(c * 1.5 + .14, 0, 1), c)
        c = mix(c, np.clip(c * 1.3 + .12, 0, 1), .45 * stufe(90, 300, T.K))
        c = c * (.62 + .50 * stufe(.30, .55, spiegel))[:, None]                                     # harte Hell-Dunkel-Sprünge lesen sich als Metall
        return mix(c, np.array([1.0, .93, .84]) + 0 * c, .7 * stufe(.90, .93, spiegel))
    return c


def gemalt(T, m):
    """Wie in Öl: Grundton mit gemaltem Licht in Stufen, darüber einzelne Pinselstriche, zuletzt Tuschkehlen, Kantenlicht, Raster.
    -> Farbe, Höhe des Farbauftrags"""
    c = np.broadcast_to(hexf(m.farbe), T.P.shape).copy()
    if m.mal is not None: c = m.mal(T, c)
    n = len(c)
    if m.art == 'auge': return c * (0.70 + 0.30 * stufe(0.05, 0.5, T.ao))[:, None], np.zeros(n)
    pi = getattr(m, 'pinsel', m.art); li, ka, L, B, lagen, streu = PINSEL.get(pi, PINSEL['kunst']); P, N = T.P, T.NF; haut = pi == 'haut'; stoff = pi == 'stoff'; roh = c.astype(np.float32)
    # gemaltes Licht: drei Töne mit weichem Bruch, die Grenze wandert leicht
    w = .5 + .5 * (N @ LICHT) + .07 * fbm(P, 55, 4, 2); ton = .45 * stufe(.30, .44, w) + .35 * stufe(.62, .74, w) + .20 * stufe(.86, .94, w)
    zu = 1 - stufe(.12, .72, T.ao); dunkel = np.clip(1 - ton * 1.6, 0, 1) * (.50 if stoff else .68) + zu * .9; dunkel = np.clip(dunkel, 0, 1) * li
    sch = np.array([.80, .50, .60]) if haut else KALT; c = c * (1 - (1 - sch * (.94 if haut else .80)) * (dunkel * (.72 if haut else .80))[:, None])
    c = mix(c, SCHATTEN * (.35 + .65 * c.max(1, keepdims=True)), dunkel * (.16 if haut else .26))                 # Schatten kippen Richtung #51416B statt ins Schwarze
    auf = li * (.13 * stufe(.62, .74, w) + .15 * stufe(.86, .94, w)) * (1 - zu) * (.6 if haut else .55 if pi == 'lack' else 1) * (.45 + .75 * c.max(1)); c = 1 - (1 - c) * (1 - auf[:, None] * (.35 * np.array([1, .78, .62]) + .65 * c / np.maximum(c.max(1, keepdims=True), .05))); c = c * (1 + auf * .6)[:, None]      # Licht warm überlagert, die Farbe bleibt
    c = c * (1 - .10 * (1 - ton))[:, None]
    if EIGEN: c = roh * (1 - .26 * stufe(.30, 1, zu)[:, None] * np.array([.8, 1, .75])); dunkel = 0 * dunkel; ton = 1 + 0 * ton
    # Pinselstriche: jeder trägt den Ton seiner Mitte
    r = np.random.default_rng(len(c) % 9973 + 5); hoch = np.zeros(n)
    fl = m.flaeche; aus = c
    for la, (l, b) in enumerate(((L, B), (L * .55, B * .50))):
        k = int(min(n * .5, fl / (l * b) * lagen * (1 if la == 0 else .55))); k = max(k, 12)
        i = r.choice(n, min(k, n), replace=False); C, Nc = P[i], N[i]
        zug = np.cross(Nc, norm(LICHT + .55 * np.stack([rausch(C, 18, 30 + j) for j in range(3)], 1))); zug = norm(zug + 1e-6); qu = np.cross(Nc, zug)
        f = aus[i] * (1 + streu * r.normal(size=(len(i), 1)) + .30 * streu * r.normal(size=(len(i), 3)))
        ll = l * r.uniform(.55, 1.15, len(i)); bb = b * r.uniform(.55, 1.2, len(i)); rang = r.random(len(i)); neu = aus.copy(); hn = hoch.copy(); baum = cKDTree(C)
        for a in range(0, n, 200000):
            q = slice(a, a + 200000); d, j = baum.query(P[q], k=min(14, len(i)), distance_upper_bound=l * .62, workers=-1); gut = np.isfinite(d); j = np.where(gut, j, 0); gut &= np.abs(roh[q][:, None] - roh[i][j]).max(2) < .10                  # Striche halten an Nähten, Bändern und Schrift an
            e = P[q][:, None] - C[j]; u = (e * zug[j]).sum(2) / (ll[j] * .5); v = (e * qu[j]).sum(2) / (bb[j] * .5); fa = np.sin(v * 9 + rang[j] * 40) * .5 + np.sin(v * 21 + rang[j] * 90) * .5
            inn = np.abs(u + .16 * fa) ** 5 + v * v; ok = gut & (inn < 1) & ((N[q][:, None] * Nc[j]).sum(2) > .72)
            z = np.where(ok, rang[j], -1); g = z.argmax(1); zl = np.arange(len(g)); da = z[zl, g] >= 0; jj = j[zl, g]; deck = (stufe(1.0, .80, inn[zl, g]) * (.80 + .16 * fa[zl, g]) * da * (1 if la == 0 else .85))
            neu[q] = mix(aus[q], f[jj], deck); hn[q] = np.where(da, (.5 * fa[zl, g] + 1.2 * stufe(.45, .95, inn[zl, g])) * stufe(1.0, .9, inn[zl, g]), hoch[q] * .5)
        aus, hoch = neu, hn
    # Feines der Malfunktion nach den Strichen
    if getattr(m, 'nach', None) is not None: aus = m.nach(T, aus)
    aus = stofflich(T, pi, aus)
    if EIGEN: return np.clip(aus, .012, 1), hoch
    # Tusche in Kehlen, wechselnd stark; Glanzkanten, vom Gegenlicht warm
    un = .55 + .45 * fbm(P, 70, 12, 2); t = stufe(*((-45, -150) if stoff else (-110, -420)), T.K + (45 if stoff else 130) * fbm(P, 30 if stoff else 45, 9, 2)) * np.clip(un + .35, 0, 1); aus = mix(aus, aus * .25 + np.array([.028, .016, .055]), t * (.45 if haut else 0 if m.art == 'haar' else .92))
    k = stufe(*((40, 130) if stoff else (90, 330)), T.K + (30 if stoff else 90) * fbm(P, 60, 13, 3)) * stufe(.25, .6, T.ao); ge = stufe(.05, .55, N @ GEGEN); hl = stufe(.45, .8, w)
    aus = mix(aus, 1 - (1 - aus) * (1 - np.array([1, .86, .74]) * .42), k * ka * hl * .8 * (.5 if haut else 1)); aus = mix(aus, WARM * (.92 + .1 * un)[:, None], k * ka * ge * (1 - .4 * hl) * (.35 if haut else .78))
    s = np.clip(dunkel * 1.15 - .25, 0, 1); gross = m.flaeche > .12; punkt = stufe(.10, -.10, punktraster(P, N, .0056 if gross else .0032) - np.sqrt(s) * .70) * stufe(.05, .25, s) * stufe(.62, .42, s)
    weg = (P @ np.array([.52, .36, .78]) + .0016 * fbm(P, 40, 15, 2)) / (.0092 if gross else .0050); strich = stufe(.30, .22, np.abs(weg % 1 - .5) + .16 * (fbm(P, 28, 16, 2) + .25)) * stufe(.42, .70, s)      # Schraffur im tiefen Schatten
    aus = aus * (1 - (1 - np.array([.62, .54, .84])) * ((.50 * punkt + .55 * strich) * (1 - .7 * zu))[:, None])
    if pi in ('lack', 'kunst', 'metall', 'stahl', 'leder'):                               # gemaltes Glanzlicht: harte, gebrochene Form statt Spiegelung
        gl = N @ norm(LICHT + np.array([0, -.55, .35])); g = stufe(.972, .980, gl + .020 * fbm(P, 38, 17, 2) + .012 * np.sin(weg * 5)) * (1 - zu); aus = mix(aus, np.clip(aus * 1.15 + .30 * np.array([1, .72, .55]), 0, 1), g * {'lack': .75, 'metall': .8, 'stahl': .7, 'kunst': .30, 'leder': .55}[pi])
    return np.clip(aus, .012, 1) ** .84, hoch                                    # etwas heller: das Spiel legt seinen Comic-Schatten noch darüber


def blatt(netze, gr=2048, strahlen=40, ueber=1.0, oel=False, ohne=()):
    """UV für alle Netze ohne Leuchten, malt das Blatt. -> Bild (gr, gr, 3) uint8; setzt je Netz: Fv, Vv (Ecke je UV-Punkt), UV"""
    import xatlas
    M = [m for m in netze if not m.art.startswith(LEUCHT)]
    at = xatlas.Atlas()
    for m in M:
        # Haarrisse zwischen gleichen Orten schließen, damit Karten groß bleiben
        at.add_mesh((m.V * m.dichte).astype(np.float32), m.F.astype(np.uint32), m.N.astype(np.float32))
    co = xatlas.ChartOptions(); co.max_cost = 3.0; co.normal_deviation_weight = 1.2; co.normal_seam_weight = 0.5; co.max_iterations = 2
    po = xatlas.PackOptions(); po.padding = 3; po.bilinear = True; po.create_image = False
    fl = sum((np.linalg.norm(np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]), axis=1).sum() / 2) * m.dichte ** 2 for m in M)
    po.texels_per_unit = math.sqrt(gr * gr * 0.66 / fl)
    at.generate(co, po)
    print('  Blatt %dx%d, Fläche %.2f m², %d Karten, Füllung %.2f' % (at.width, at.height, fl, at.chart_count, at.utilization))
    UV, F, welche, off = [], [], [], 0
    for i, m in enumerate(M):
        vm, fi, uv = at.get_mesh(i)
        m.Vv = vm.astype(np.int64); m.Fv = fi.astype(np.int64); m.UV = uv
        UV.append(uv); F.append(m.Fv + off); welche.append(np.full(len(m.F), i)); off += len(uv)
    UV, F, welche = np.concatenate(UV), np.concatenate(F), np.concatenate(welche)
    ziel, gr = gr, int(gr * ueber) // 2 * 2
    s = szene([m.V for m in netze if m not in ohne], [m.F for m in netze if m not in ohne]); s2 = szene([m.V for m in netze], [m.F for m in netze]) if ohne else s      # ohne: abnehmbar, wirft keinen gemalten Schatten
    ecke = lambda f: np.concatenate([f(m) for m in M])                      # (Dreiecke, 3, k)
    EV, EQ = ecke(lambda m: m.V[m.F]), ecke(lambda m: m.Q[m.F])
    EN = ecke(lambda m: m.EN if m.EN is not None else m.N[m.F]); EH = ecke(lambda m: m.H[m.F])

    def werte(g):
        tri, bar = _raster(UV, F, g); y, x = np.nonzero(tri >= 0); t = tri[y, x]; b = np.clip(bar[y, x], 0, 1); b = b / b.sum(1, keepdims=True)
        ip = lambda E: (E[t] * (b[..., None] if E.ndim == 3 else b)).sum(1)
        return tri, y, x, t, ip
    klein = gr // 2                                                       # Verdeckung und Kanten in halber Auflösung
    tri, y, x, t, ip = werte(klein)
    P, N = ip(EV), norm(ip(EN)); G = norm(np.cross(EV[t, 1] - EV[t, 0], EV[t, 2] - EV[t, 0]))
    ao = offen(s, P + G * 0.001, N, strahlen, 0.22)
    if ohne: ab_ = np.isin(welche[t], [i for i, m in enumerate(M) if m in ohne]); ao[ab_] = offen(s2, (P + G * .001)[ab_], N[ab_], strahlen, .22)
    # Kante: wie schnell trifft man von innen wieder nach draußen?
    ka = 1 - offen(s2, P, -N, 14, 0.030, 5, 0.0006) if not oel else 0 * ao
    # Kanten: zurück durch die Wand heißt dünn oder Ecke; Mitte großer Flächen ist 0
    bilder = []
    for w in (ao, ka):
        B = np.zeros((klein, klein)); B[y, x] = w; m0 = tri >= 0
        B = ndimage.gaussian_filter(B * m0, 0.9) / np.maximum(ndimage.gaussian_filter(m0 * 1.0, 0.9), 1e-3)
        i = ndimage.distance_transform_edt(~m0, return_distances=False, return_indices=True)
        bilder.append(B[i[0], i[1]])
    tri, y, x, t, ip = werte(gr)
    f = [ndimage.map_coordinates(B, [(y + 0.5) / 2 - 0.5, (x + 0.5) / 2 - 0.5], order=1, mode='nearest') for B in bilder]
    P, Q, N, H = ip(EV), ip(EQ), norm(ip(EN)), ip(EH)
    wer_f = [np.nonzero(welche == i)[0] for i in range(len(M))]
    bild = np.zeros((gr, gr, 3)); wer = welche[t]; farbe = np.zeros((len(t), 3))
    L = norm(np.array([-0.45, -0.55, 0.75])); hoch = np.zeros((gr, gr)); NB = np.zeros((gr, gr, 3))
    if oel:                                                                # Tangenten je Dreieck (Richtung der Bildachsen)
        e1, e2 = EV[:, 1] - EV[:, 0], EV[:, 2] - EV[:, 0]; W = UV[F] * [1, -1]; d1, d2 = W[:, 1] - W[:, 0], W[:, 2] - W[:, 0]; de = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; de = np.where(np.abs(de) < 1e-14, 1e-14, de)[:, None]
        TA = norm((e1 * d2[:, 1:] - e2 * d1[:, 1:]) / de); BI = norm((e2 * d1[:, :1] - e1 * d2[:, :1]) / de)
    for i, m in enumerate(M):
        k = np.nonzero(wer == i)[0]
        if not len(k): continue
        T = Texel(); T.P, T.Q, T.N, T.H, T.ao, T.kante = P[k], Q[k], N[k], H[k], f[0][k], np.clip(f[1][k], 0, 1)
        T.licht = np.zeros(len(k)); T.innen = np.zeros(len(k)); T.m = m; T.N0 = T.N @ m.R0 if m.R0 is not None else T.N
        if m.fein is not None:
            d, j = cKDTree(m.fein[0]).query(T.P, k=6)
            g = 1 / (d + 4e-4) * np.clip((m.fein[1][j] * T.N[:, None]).sum(2), 0.001, 1) ** 2; g /= g.sum(1, keepdims=True)
            nf = norm((m.fein[1][j] * g[..., None]).sum(1)); T.H = (m.fein[2][j] * g).sum(1); T.innen = (m.fein[3][j] * g).sum(1)
            T.licht = (nf - T.N) @ L; T.K = (m.fein[4][j] * g).sum(1)
        else: nf, T.K = T.N, np.zeros(len(k))
        if not oel: farbe[k] = male(T, m); continue
        T.NF = nf; X = EV[wer_f[i]]; m.flaeche = np.linalg.norm(np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]), axis=1).sum() / 2
        farbe[k], h = gemalt(T, m); hoch[y[k], x[k]] = h * (.30 if m.art == 'haut' else 1.0)
        ta = norm(TA[t[k]] - T.N * (TA[t[k]] * T.N).sum(1, keepdims=True)); bi = np.cross(T.N, ta); bi = bi * np.sign((bi * BI[t[k]]).sum(1, keepdims=True)); NB[y[k], x[k]] = np.stack([(nf * ta).sum(1), (nf * bi).sum(1), np.maximum((nf * T.N).sum(1), .15)], 1)
    bild[y, x] = farbe
    m0 = tri >= 0
    i = ndimage.distance_transform_edt(~m0, return_distances=False, return_indices=True)
    B = Image.fromarray((np.clip(bild[i[0], i[1]], 0, 1) * 255 + 0.5).astype(np.uint8))
    B = B if gr == ziel else B.resize((ziel, ziel), Image.LANCZOS)
    if not oel: return B
    hoch = ndimage.gaussian_filter(hoch, .8); dx = np.zeros_like(hoch); dy = np.zeros_like(hoch); dx[:, 1:-1] = hoch[:, 2:] - hoch[:, :-2]; dy[1:-1] = hoch[2:] - hoch[:-2]; rand = ndimage.binary_erosion(m0, iterations=2)
    NB[..., 0] -= dx * .10 * rand; NB[..., 1] += dy * .10 * rand; NB[~m0] = [0, 0, 1]; NB = NB[i[0], i[1]]; NB /= np.linalg.norm(NB, axis=2, keepdims=True)
    NB = Image.fromarray(((NB * .5 + .5) * 255 + .5).astype(np.uint8))
    return B, NB if gr == ziel else NB.resize((ziel, ziel), Image.LANCZOS)


# Abrieb je Art: (Kantenfarbe, Stärke, Feinlicht, Pinsel)
ART = {'stoff': ('ffe2c0', 0.10, 0.55, 0.075), 'leder': ('c08a5c', 0.42, 0.40, 0.09), 'gummi': ('8b8694', 0.26, 0.25, 0.06), 'metall': ('ffffff', 0.55, 0.25, 0.08),
       'stahl': ('f2ecff', 0.50, 0.25, 0.09), 'lack': ('ffd9b8', 0.38, 0.20, 0.05), 'haut': ('ffd2b0', 0.0, 0.18, 0.018), 'haar': ('a0705a', 0.25, 0.5, 0.06), 'kunst': ('d8d4de', 0.30, 0.2, 0.04), 'glas': ('ffffff', 0.2, 0.0, 0.0),
       'auge': ('ffffff', 0.0, 0.0, 0.0)}


def male(T, m):
    c = np.broadcast_to(hexf(m.farbe), T.P.shape).copy()
    kf, ks, fl, pi = ART.get(m.art, ('ffffff', 0.2, 0.3, 0.05))
    if m.mal is not None:
        c = m.mal(T, c)
    if m.art == 'auge':
        return c * (0.62 + 0.38 * stufe(0.05, 0.5, T.ao))[:, None]
    # Pinsel: ruhige, gestreckte Farbflecken; dazu wenig feines Korn
    p = fbm(T.Q * [1, 1, 0.55], 26, 7, 3); korn = rausch(T.Q, 420, 3)
    c = c * (1 + pi * p + 0.012 * korn)[:, None]
    # gemaltes Licht: Falten, oben hell, unten dunkel
    c = c * (1 + np.clip(T.H / 0.007, -1.3, 1.2) * (0.17 if m.art == 'stoff' else 0.10) + np.clip(T.licht, -0.5, 0.5) * fl)[:, None]
    c = c * (1 + 0.10 * T.N[:, 2] + 0.05 * np.clip(-T.N[:, 1], -1, 1))[:, None]
    # Kanten: abgerieben, unregelmäßig, oben stärker
    k = stufe(0.42, 0.80, T.kante + 0.16 * fbm(T.Q, 60, 11, 2)) * stufe(0.35, 0.75, T.ao) * (0.6 + 0.4 * np.clip(T.N[:, 2] + 0.5, 0, 1))
    c = mix(c, 1 - (1 - c) * (1 - hexf(kf) * 0.62), k * ks)
    # Verdeckung: violett statt schwarz
    a = 1 - stufe(0.10, 0.74, T.ao)
    if m.art == 'haut':
        c = c * mix(np.ones(3), np.array([0.70, 0.40, 0.42]), a * 0.75)
    else:
        c = c * mix(np.ones(3), VIOLETT, a * 0.85)
    return np.clip(c, 0.012, 1)


# ------------------------------------------------------------------------------------------------ nach Blender

def material(art, farbe, bild=None, normal=None):
    n = '%s_%s' % (art, farbe if bild is None or bild.name != 'funke_kopf.jpg' else 'fffffc')
    m = bpy.data.materials.get(n)
    if m and (bild is None) == (m.get('blatt') is None):
        m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*(hexf(farbe) ** 2.2), 1); return m
    m = bpy.data.materials.new(n)
    c = hexf(farbe) ** 2.2
    m.diffuse_color = (*c, 1); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1)
    if bild is not None:
        m['blatt'] = 1
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bild
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if normal is not None:
            t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = normal; normal.colorspace_settings.name = 'Non-Color'; k = m.node_tree.nodes.new('ShaderNodeNormalMap'); m.node_tree.links.new(t.outputs['Color'], k.inputs['Color']); m.node_tree.links.new(k.outputs['Normal'], b.inputs['Normal'])
    return m


def objekt(name, netze, pivot, bild, normal=None):
    """Alle Netze eines Glieds -> ein bpy-Objekt mit Ursprung am Gelenk, UV und fertigen Normalen."""
    V, F, U, EN, mi, mats, off = [], [], [], [], [], [], 0
    for m in netze:
        le = m.art.startswith(LEUCHT)
        mt = material({'stahl': 'panzer', 'kunst': 'schale'}.get(m.art, m.art), m.farbe if le else 'fffffe' if normal is None else 'fffffd', None if le else bild, None if le else normal)
        if mt not in mats: mats.append(mt)
        V.append(m.V); F.append(m.F + off); off += len(m.V)
        U.append(np.zeros((len(m.F), 3, 2)) if le else m.UV[m.Fv]); EN.append(m.EN if m.EN is not None else m.N[m.F])
        mi.append(np.full(len(m.F), mats.index(mt)))
    V, F, U, EN, mi = [np.concatenate(x) for x in (V, F, U, EN, mi)]
    me = bpy.data.meshes.new('netz_' + name)
    me.from_pydata((V - np.asarray(pivot, float)).tolist(), [], F.tolist())
    for mt in mats: me.materials.append(mt)
    me.polygons.foreach_set('material_index', mi.astype(np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    uv = me.uv_layers.new(name='UVMap'); W = U.reshape(-1, 2).copy(); W[:, 1] = 1 - W[:, 1]
    uv.data.foreach_set('uv', W.astype(np.float32).ravel())
    me.update()
    me.normals_split_custom_set(EN.reshape(-1, 3).tolist())
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = tuple(pivot)
    return o
