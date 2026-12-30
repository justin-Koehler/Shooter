"""Malt Gewehr und Hände der Ich-Sicht auf ein gemeinsames Texturblatt, gerechnet wie eine Comicseite: sichtbare Pinselstriche,
Licht in Flächen, Schatten Richtung #51416B mit Schraffur und Halftone, warme orange Lichtkanten, Tuschelinien wechselnder Stärke,
abgeplatzte Farbe und Ruß. Blatt, Abwicklung und Verdeckung kommen aus funke_malen.py, hier steht nur der Pinsel.
Braucht wie funke_form.py: numpy scipy scikit-image embreex xatlas pillow
"""
import os, math
import numpy as np
import bpy
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from scipy.spatial import cKDTree
import funke_malen as FM
from funke_malen import hexf, mix, offen, szene
from funke_form import Netz, norm, stufe, rausch, fbm

SCHATTEN = hexf('51416b')
TUSCHE = hexf('1d1428')
WARM = hexf('ff9a45')
SCHRIFTEN = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'schrift'))
# je Farbe: was unter abgeplatztem Lack liegt, wie viel abplatzt (0..1)
UNTER = {'ead3a2': ('6d5a63', 0.62), 'c4301f': ('4a3b49', 0.66), 'ee6d1e': ('51434e', 0.45), '5b5668': ('a59db0', 0.42), '37323f': ('7f788c', 0.35), 'cc7440': ('5f8f86', 0.42), 'cf9240': ('7a4a2c', 0.45), 'b9b4bd': ('6a6474', 0.35)}
_S = {}


# ------------------------------------------------------------------------------------------------ Teile -> Netze

def netze(o, dichte=1.0):
    """bpy-Teil -> ein Netz je Material, Normalen je Ecke wie in Blender (Kanten ab o['winkel'] hart)."""
    bpy.context.view_layer.update()
    me = o.data.copy(); me.transform(o.matrix_basis)
    if o.matrix_basis.determinant() < 0: me.flip_normals()
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(o.get('winkel', 35))); me.update()
    me.calc_loop_triangles(); n = len(me.loop_triangles)
    V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3).astype(float)
    F = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get('vertices', F); F = F.reshape(-1, 3)
    E = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get('loops', E); E = E.reshape(-1, 3)
    mi = np.empty(n, np.int32); me.loop_triangles.foreach_get('material_index', mi)
    CN = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', CN); CN = CN.reshape(-1, 3).astype(float)
    aus = []; name = o.name.split('.')[0]
    gross = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1) > 1e-13
    for k in np.unique(mi):
        ok = (mi == k) & gross
        if not ok.any(): continue
        art, farbe = me.materials[k].name.split('.')[0].rsplit('_', 1)
        u, inv = np.unique(F[ok], return_inverse=True)
        m = Netz(V[u], inv.reshape(-1, 3), art=art, farbe=farbe, name=name, dichte=DICHTE.get(name, dichte), ecken=norm(CN[E[ok]]))
        m.kanten = _kanten(m); aus.append(m)
    return aus


DICHTE = {'uhrblatt': 3.2, 'platte_h0': 1.25, 'platte_h1': 1.25, 'platte_h2': 1.25, 'klappe_l1': 1.35, 'klappe_l2': 1.2, 'platte_v': 1.2, 'schlauch': 0.7, 'haltebuegel': 0.7, 'schulterpolster': 0.6,
          'griff': 0.7, 'griffgummi': 0.7, 'lauf': 0.6, 'bankwand': 0.6, 'blockwanne': 0.6, 'buegel': 0.7, 'aermel': 0.62}


def _kanten(m):
    """Punkte auf den scharfen Kanten des Teils (alle 0,7 mm) mit Schärfe 0..1; offene Ränder zählen als scharf."""
    _, e = np.unique(np.round(m.V, 5), axis=0, return_inverse=True); f = e.ravel()[m.F]; W = np.zeros((e.max() + 1, 3)); W[e.ravel()] = m.V
    n = norm(np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]])); D = {}
    for i, t in enumerate(f):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if a != b: D.setdefault((min(a, b), max(a, b)), []).append(i)
    P, S = [], []
    for (a, b), l in D.items():
        w = 90 if len(l) < 2 else math.degrees(math.acos(max(-1, min(1, float(n[l[0]] @ n[l[1]])))))
        if w < 27: continue
        k = max(2, int(np.linalg.norm(W[a] - W[b]) / 0.0007)); t = np.linspace(0, 1, k)[:, None]
        P.append(W[a] * (1 - t) + W[b] * t); S.append(np.full(k, min(1, 0.45 + (w - 27) / 60)))
    return (cKDTree(np.concatenate(P)), np.concatenate(S)) if P else None


# ------------------------------------------------------------------------------------------------ Schablonen

def _tafel(b, h, fn, k=16):
    """Bild b × h mm, k Punkte je mm; fn(Zeichner, Bild, k)."""
    im = Image.new('RGBA', (int(b * k), int(h * k)), (0, 0, 0, 0)); fn(ImageDraw.Draw(im), im, k)
    return np.asarray(im, float) / 255


def schrift(t, gr, schnitt='900-italic'):
    f = ImageFont.truetype(os.path.join(SCHRIFTEN, 'barlow-condensed-latin-%s.woff2' % schnitt), 200)
    x0, y0, x1, y1 = f.getbbox(t); im = Image.new('L', (x1 - x0 + 24, y1 - y0 + 24), 0); ImageDraw.Draw(im).text((12 - x0, 12 - y0), t, 255, font=f)
    return np.asarray(im, float) / 255, (y1 - y0 + 24) / (y1 - y0) * gr


def lage(T, mitte, quer, hoch, breit, tief=0.03):
    """Koordinaten u, v (m) eines Aufdrucks in der Ebene quer × hoch; Maske, wo die Fläche ihm zugewandt ist."""
    q = norm(np.array(quer, float)); o = np.array(hoch, float); o = norm(o - q * (o @ q)); n = np.cross(q, o); d = T.Q - np.array(mitte, float)
    return d @ q, d @ o, (T.N @ n > 0.25) & (np.abs(d @ n) < tief) & (np.abs(d @ q) < breit)


def stempel(c, M, u, v, hoehe, wo, farbe=None, deck=1.0, rauh=None):
    """Legt Maske oder RGBA-Bild M (Höhe 'hoehe' m) auf; rauh 0..1 je Texel frisst Farbe weg."""
    H, B = M.shape[:2]; k = H / hoehe; xy = [H / 2 - v * k - 0.5, B / 2 + u * k - 0.5]; h = lambda X: ndimage.map_coordinates(X, xy, order=1, cval=0)
    if M.ndim == 2: a, f = h(M), hexf(farbe)
    else: a = h(M[..., 3]); f = np.stack([ndimage.map_coordinates(M[..., i], xy, order=1, mode='nearest') for i in range(3)], -1)
    a = a * wo * deck * (1 if rauh is None else rauh)
    return mix(c, f, a), a


def gravur(T, c, t, mitte, quer, hoch, hoehe, breit=0.05):
    """Eingeschlagene Ziffern: dunkle Rille, beleuchtete Unterkante, Rest von roter Farbe in der Tiefe."""
    M, h = schrift(t, hoehe, '800-italic'); u, v, wo = lage(T, mitte, quer, hoch, breit)
    c, _ = stempel(c, M, u - 0.0006, v + 0.0008, h, wo, 'fff2d0', 0.95)
    c, _ = stempel(c, M, u, v, h, wo, '33203a')
    return stempel(c, M, u + 0.0005, v - 0.0009, h, wo & (stempel(np.zeros_like(c), M, u, v, h, wo, 'ffffff')[1] > 0.6), 'a5301f', 0.9)[0]


def zifferblatt():
    """Druckskala 0 … 16 bar über 240 Grad, grün, gelb, rot; unten Platz für das Zählfenster (schuss.js)."""
    def z(d, im, k):
        m = 25 * k; f = lambda r: [m - r * k, m - r * k, m + r * k, m + r * k]
        d.ellipse(f(24.9), fill='#efe3c4')
        w = lambda a: 150 + 240 * a                                     # Bildgrad: 0 rechts, im Uhrzeigersinn
        d.arc(f(22.8), w(0), w(0.5), fill='#3f8f7f', width=int(3.4 * k)); d.arc(f(22.8), w(0.5), w(0.75), fill='#eda92f', width=int(3.4 * k)); d.arc(f(22.8), w(0.75), w(1), fill='#cf3420', width=int(3.4 * k))
        for i in range(33):
            a = math.radians(w(i / 32)); g = i % 8 == 0; r0 = 23.4; r1 = 16.6 if g else 18.4 if i % 4 == 0 else 19.8
            d.line([m + math.cos(a) * r0 * k, m + math.sin(a) * r0 * k, m + math.cos(a) * r1 * k, m + math.sin(a) * r1 * k], fill='#241a2c', width=int((1.15 if g else 0.55) * k))
        fo = ImageFont.truetype(os.path.join(SCHRIFTEN, 'barlow-condensed-latin-700-normal.woff2'), int(7.4 * k))
        for i, t in enumerate(('0', '4', '8', '12', '16')):
            a = math.radians(w(i / 4)); d.text((m + math.cos(a) * 13.4 * k, m + math.sin(a) * 13.4 * k), t, fill='#241a2c', font=fo, anchor='mm')
        d.text((m, m + 6.6 * k), 'BAR', fill='#a5301f', font=ImageFont.truetype(os.path.join(SCHRIFTEN, 'barlow-condensed-latin-700-normal.woff2'), int(4.2 * k)), anchor='mm')
        d.rounded_rectangle([m - 7.6 * k, m + 11.4 * k, m + 7.6 * k, m + 19.6 * k], 1.4 * k, fill='#241a2c')
    return _tafel(50, 50, z, 24)


def flamme():
    """Flamme aus zwei geschlossenen Bögen (Bildtafel 64 × 72)."""
    def bogen(p):
        aus = []
        for (a, b, c, d) in p:
            for i in range(10): t = i / 10; aus.append(tuple((1 - t) ** 3 * a[k] + 3 * t * (1 - t) ** 2 * b[k] + 3 * t * t * (1 - t) * c[k] + t ** 3 * d[k] for k in (0, 1)))
        return aus
    A = bogen([((34, 2), (38, 22), (60, 32), (58, 50)), ((58, 50), (56, 64), (44, 70), (32, 70)), ((32, 70), (16, 70), (6, 62), (7, 47)), ((7, 47), (8, 36), (17, 34), (18, 23)), ((18, 23), (24, 28), (26, 33), (26, 38)), ((26, 38), (34, 28), (37, 15), (34, 2))])
    I = bogen([((33, 40), (36, 48), (46, 51), (43, 60)), ((43, 60), (41, 68), (25, 68), (23, 60)), ((23, 60), (21, 53), (31, 50), (33, 40))])
    def z(d, im, k):
        for P, f in ((A, '#a5301f'), (I, '#e6d8ba')): d.polygon([(x * k, y * k) for x, y in P], fill=f)
    return _tafel(64, 72, z, 6)


def dekor(T, m, c):
    """Aufdrucke und Gravuren je Teil. Links liest man von hinten (−x) nach vorn … der Lauf zeigt nach links: quer = −x."""
    n = m.name; l = (-1, 0, 0); r = (1, 0, 0); ab = 0.25 + 0.75 * stufe(-0.62, -0.42, fbm(T.Q, 170, 71, 2))        # abgeriebene Schrift
    if n == 'uhrblatt':
        import waffe_gewehr as G
        N = np.array(G.UHR_N); q = norm(np.cross([0, 0, 1], N)); u, v, wo = lage(T, G.UHR, q, np.cross(N, q), 0.05)
        return stempel(c, _S.setdefault('uhr', zifferblatt()), u, v, 2 * (G.UHR_R - 0.002), wo)[0]
    if n == 'klappe_l1': c = gravur(T, c, '09', (0.146, 0.058, 0.0870), l, (0, 0, 1), 0.034)
    if n in ('platte_h0', 'platte_h1', 'platte_h2'):
        s = (0, -0.52, 0.85); a = math.radians(58); p = lambda x, w=58: (x, -0.018 + 0.055 * math.cos(math.radians(w)), 0.096 + 0.055 * math.sin(math.radians(w)))
        if n == 'platte_h2': c = gravur(T, c, '09', p(0.006, 60), l, (0, -0.86, 0.5), 0.0225)
        if n == 'platte_h1':
            for t, w, h, f in (('STATION 9', 62, 0.0125, 'a5301f'),):
                M, hh = schrift(t, h, '700-normal'); u, v, wo = lage(T, p(-0.0800, w), l, (0, -math.sin(math.radians(w)), math.cos(math.radians(w))), 0.05); c, _ = stempel(c, M, u, v, hh, wo, f, 0.92, ab)
        if n == 'platte_h0':                       # Warnstreifen
            u, v, wo = lage(T, p(-0.177, 72), l, (0, -math.sin(math.radians(72)), math.cos(math.radians(72))), 0.06); band = wo & (np.abs(v) < 0.0060) & (np.abs(u) < 0.036); s_ = ((u + v) / 0.0125) % 1 < 0.5
            c = mix(c, np.where(s_[:, None], hexf('d9531f'), hexf('33203a')), band * 0.94 * ab)
    if n == 'klappe_l2':
        M, h = schrift('VENT', 0.0130, '800-italic'); u, v, wo = lage(T, (0.268, 0.049, 0.109), l, (0, -0.35, 0.94), 0.05); c, _ = stempel(c, M, u, v, h, wo, 'a5301f', 0.95, ab)
        c = mix(c, hexf('a5301f'), wo * (np.abs(v + 0.0115) < 0.0013) * (np.abs(u) < 0.022) * ab)
    if n == 'platte_v': u, v, wo = lage(T, (0.368, 0.048, 0.110), l, (0, -0.35, 0.94), 0.04); c, _ = stempel(c, _S.setdefault('fl', flamme()), u, v, 0.030, wo, None, 0.95, ab)
    if n == 'klappe_r1':
        M, h = schrift('STATION 9', 0.0130, '800-italic'); u, v, wo = lage(T, (0.314, -0.049, 0.109), r, (0, 0.35, 0.94), 0.08); c, _ = stempel(c, M, u, v, h, wo, 'a5301f', 0.92, ab)
    if n == 'block':
        M, h = schrift('09', 0.036, '800-italic'); u, v, wo = lage(T, (0.143, -0.047, 0.090), r, (0, 0, 1), 0.06); c, _ = stempel(c, M, u, v, h, wo, 'e6d8ba', 0.9, ab)
    if n == 'kartuschenband':
        for s, q in ((1, l), (-1, r)): c, _ = stempel(c, _S.setdefault('fl', flamme()), *lage(T, (0.158, 0.029 * s, -0.036), q, (0, 0, 1), 0.02)[:2], 0.026, lage(T, (0.158, 0.029 * s, -0.036), q, (0, 0, 1), 0.02)[2], None, 0.95, ab)
    if n == 'flasche':
        M, h = schrift('09', 0.024, '900-italic'); u, v, wo = lage(T, (-0.080, -0.062, 0.080), r, (0, 0, 1), 0.06); c, _ = stempel(c, M, u, v, h, wo, 'e6d8ba', 0.9, ab)
    return c


# ------------------------------------------------------------------------------------------------ Pinsel

def male(T, m):
    q = T.Q; c = np.broadcast_to(hexf(m.farbe), q.shape).copy(); hand = getattr(m, 'hand', None)
    s = q if hand is None else q @ hand                                    # Strichrichtung: längs des Laufs, am Arm längs des Arms
    if hand is None: s = np.where(np.abs(T.N[:, :1]) > 0.75, q[:, [2, 1, 0]], q)           # Stirnflächen: Striche von oben nach unten
    weichstoff = m.art in ('matt', 'leder', 'leucht'); glanz = m.farbe in ('cf9240', 'cc7440', 'b9b4bd')
    z = sum(map(ord, m.name)); c = c * (0.80 if weichstoff else 0.86) * (1 + 0.05 * math.sin(z * 7.7 + m.V[0, 0] * 90))
    # Pinselstriche: breite Bahnen, darin Borsten; warm und kühl gegeneinander
    v = rausch(q, 30, 5)[:, None] * 0.006
    a = fbm((s + v) * [26, 120, 120], 1, 7, 2); b = rausch((s + v) * [60, 620, 620], 1, 9); d = rausch(s * [40, 95, 95], 1.0, 21)
    st = np.tanh(a * 5) * 0.6 + np.tanh(d * 6) * 0.4
    if m.name != 'uhrblatt':
        c = c * (1 + 0.15 * st + 0.06 * b)[:, None] * (1 + st[:, None] * np.array([0.05, 0.0, -0.09]))
        # Deckstriche: einzelne satte Züge mit harter Kante, hell und warm oder dunkel und kühl
        e = fbm((s + v * 1.6) * [30, 190, 190], 1, 13, 2) + 0.10 * b
        c = mix(c, c * [1.20, 1.12, 0.98], stufe(0.20, 0.25, e) * (0.45 if weichstoff else 0.75)); c = mix(c, c * [0.74, 0.66, 0.84], stufe(-0.22, -0.27, e) * (0.40 if weichstoff else 0.70))
    if m.dekor: c = dekor(T, m, c)
    # Licht in Flächen: Himmel oben links, drei Töne mit gemaltem Rand
    L = norm(np.array([-0.35, 0.50, 0.80])); li = T.N @ L * 0.5 + 0.5 + 0.055 * st + 0.10 * np.clip(T.H, -1, 1)
    ao = 1 - stufe(0.12, 0.72, T.ao + 0.07 * st)
    dunkel = np.clip((1 - stufe(0.34, 0.44, li)) * 0.75 + ao * 0.80, 0, 1); mittel = (1 - stufe(0.66, 0.72, li)) * 0.30; hell = stufe(0.86, 0.92, li)
    c = c * (1 - mittel[:, None] * np.array([0.75, 0.95, 0.55]))
    c = mix(c, c * 1.20 + WARM * 0.05, hell * 0.85)
    if glanz:                                                              # Metall: gemalter Glanzstreifen und dunkle Gegenlinie
        c = mix(c, hexf('ffeec4'), stufe(0.045, 0.02, np.abs(li - 0.90 + 0.02 * b)) * 0.75); c = mix(c, c * [0.50, 0.34, 0.50], stufe(0.06, 0.03, np.abs(li - 0.58)) * 0.55)
    c = c * mix(np.ones(3), np.array([0.60, 0.46, 0.80]), dunkel) ; c = mix(c, SCHATTEN * (0.55 + 0.6 * c.mean(1, keepdims=True)), dunkel * 0.42)
    if m.H.any(): c = c * (1 + np.clip(T.H, -1, 1)[:, None] * np.array([0.20, 0.32, 0.10]))
    # Halftone am Übergang, Schraffur im Tiefen
    w = np.abs(T.N0).argmax(1); e1 = np.where(w == 0, q[:, 1], q[:, 0]); e2 = np.where(w == 2, q[:, 1], q[:, 2])
    p = 0.0021; k = ((e1 + e2) / p, (e1 - e2) / p); punkt = np.hypot((k[0] % 1) - .5, (k[1] % 1) - .5); ton = np.clip(dunkel * 1.2 + mittel * 1.1, 0, 1)
    c = mix(c, c * [0.55, 0.42, 0.74], (punkt < 0.42 * ton * (dunkel < 0.62)) * 0.34)
    lin = ((e1 * 0.62 + e2 + 0.0012 * rausch(q, 70, 31)) / 0.0031) % 1
    c = mix(c, SCHATTEN * 0.55, (np.abs(lin - .5) < 0.06 + 0.16 * stufe(0.5, 1.0, dunkel)) * stufe(0.45, 0.7, dunkel + 0.25 * rausch(q, 55, 33)) * 0.50)
    # Kanten: Abplatzer, warme Lichtkante, Tusche mit wechselnder Stärke
    if m.kanten:
        dk, i = m.kanten[0].query(q, workers=-1); sch = m.kanten[1][i]; r = rausch(q, 48, 41); g = rausch(q, 21, 43)
        breit = (0.00030 + 0.00085 * np.clip(0.5 + 0.7 * g + 0.25 * r, 0, 1)) * (0.5 + 0.6 * sch) * (0.8 if weichstoff else 1)
        oben = np.clip(T.N @ norm(np.array([-0.45, 0.35, 0.85])) * 1.1 + 0.25, 0, 1)
        x = stufe(0.0040, 0.0012, dk - breit + 0.0010 * d) * oben * (1 - ao) * stufe(-0.5, 0.1, g + 0.3 * r) * sch
        c = mix(c, 1 - (1 - c * 0.75) * (1 - WARM * 0.85), x * (0.45 if weichstoff else 0.80))
        if m.farbe in UNTER and m.name != 'uhrblatt':
            uf, vi = UNTER[m.farbe]; ch = fbm(q, 105, 51, 3) + 0.62 * np.exp(-dk / 0.0030) - (1.02 - 0.55 * vi)
            rand = stufe(-0.10, -0.02, ch); c = mix(c, 1 - (1 - c) * 0.45, rand * 0.8 * (vi > 0.4)); c = mix(c, hexf(uf) * (0.85 + 0.25 * st[:, None]) * (1 - 0.4 * dunkel[:, None]), stufe(-0.01, 0.03, ch))
        luecke = stufe(-0.75, -0.45, r + 0.4 * g); c = mix(c, TUSCHE, stufe(breit * 1.35, breit * 0.75, dk) * luecke * (0.80 if weichstoff else 0.92))
    # Ruß: um Düse, Klappen und Unterseiten, in Wischern
    x = q[:, 0]; ru = np.zeros(len(q))
    if hand is None: ru = 0.72 * stufe(0.44, 0.61, x) + 0.35 * np.exp(-((x - 0.225) / 0.022) ** 2) + 0.35 * np.exp(-((x - 0.080) / 0.018) ** 2)
    ru = np.clip(ru + 0.40 * fbm(s * [9, 26, 26], 1, 61, 3) - 0.05 + 0.18 * ao, 0, 1) * (0.45 if weichstoff else 0.75) * (m.name != 'uhrblatt')
    c = mix(c, c * [0.34, 0.27, 0.38], ru * (0.80 + 0.2 * st))
    # Tusche in den Fugen: wo ein anderes Teil dicht anliegt
    ko = offen(_S['szene'], T.P, T.N, 12, 0.0060, 11, 0.0004)
    c = mix(c, TUSCHE, stufe(0.60, 0.34, ko + 0.10 * rausch(q, 60, 45)) * 0.86)
    return np.clip(c, 0.012, 1)


def bemale(glieder, drehpunkte, pfad, gr=2048, ueber=1.5, hand=None):
    """glieder: { Knoten: [bpy-Teile] } -> { Knoten: bpy-Objekt } mit gemeinsamem gemaltem Blatt."""
    N = {}
    for g, l in glieder.items():
        N[g] = [m for t in l for m in netze(t, 0.85 if g.startswith('hand') else 1.0)]
        for m in N[g]:
            m.dekor = not g.startswith('hand'); m.hand = (hand or {}).get(g, (None,))[0]
            if g.startswith('hand') and m.name == 'aermel': m.H = hand[g][1](m.Q)
        vorher = sum(len(m.F) for m in N[g]); N[g] = FM.verdecktes_weg(N[g])
        z = {}
        for m in N[g]: z[m.name] = z.get(m.name, 0) + len(m.F)
        if os.environ.get('WAFFE_TEILE'): print('  %-10s %5d (vorher %d)  ' % (g, sum(z.values()), vorher) + ' '.join('%s:%d' % kv for kv in sorted(z.items(), key=lambda kv: -kv[1])[:16]))
    alle = [m for l in N.values() for m in l]
    _S['szene'] = szene([m.V for m in alle], [m.F for m in alle])
    alt, FM.male = FM.male, male
    try: FM.blatt(alle, gr, 40, ueber).save(pfad, quality=86, subsampling=0)
    finally: FM.male = alt
    bild = bpy.data.images.load(pfad); bild.name = 'waffe'
    return {g: FM.objekt(g, l, drehpunkte[g], bild) for g, l in N.items() if l}
