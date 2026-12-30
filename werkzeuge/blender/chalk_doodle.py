"""Doodle, das Monster aus Chalks Kindheit (Ultimate MASTERPIECE): Körper als weich verschmolzene Formen (Abstandsfeld -> Netz),
Skelett, gebackene Schatten, gemalte Wachsmalkreide. Augen und Brauen setzt das Spiel ein (Mimik).

  KOERPER... wird nicht gebraucht.  python3 chalk_doodle.py          -> modelle/chalk_doodle.glb
                                    python3 chalk_doodle.py +schau   -> dazu Bilder nach $TMP_CHALK (sonst /tmp/chalk)
Maße in Metern, z oben, vorn ist -y.
"""
import math, os, sys
import numpy as np
import bpy
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skulptur import *
from chalk_ego import aufkleber, stempel, leeren

TMP = os.environ.get('TMP_CHALK', '/tmp/chalk'); ZIEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../modelle/chalk_doodle.glb')
A = lambda *z: np.array(z, 'f')
FARBEN = ['#ff4f9e', '#20c4b6', '#2b2350', '#ffc42c', '#fbf1d8', '#8c1546', '#22123a', '#ff8fc0']   # 0 Körper, 1 Hände, 2 Füße, 3 Krone, 4 Zähne/Krallen, 5 Zunge, 6 Rachen, 7 Bauch


# ---------------------------------------------------------------- Abstandsfelder
def ell(P, m, r): q = (P - A(*m)) / A(*r); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r) * np.where(k < 1, 1, 1 + .35 * (np.clip(k, 1, 2) - 1))
def stab(P, a, b, ra, rb): a, b = A(*a), A(*b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def weichmin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def weichmax(a, b, k): return -weichmin(-a, -b, k)


ARM = {s: ((s * 1.02, .12, 2.02), (s * 1.78, .22, 1.62), (s * 2.12, -.22, 1.12)) for s in (-1, 1)}
BEIN = {s: ((s * .42, .08, .95), (s * .50, .04, .30)) for s in (-1, 1)}
AUGE = {1: ((.56, -1.02, 3.20), .47), -1: ((-.55, -1.05, 3.12), .31)}                                            # verschieden groß; x>0 ist seine linke Seite
mund = lambda x: 2.10 + .30 * (x / 1.05) ** 2 + .05 * x
offen = lambda x: .37 * np.sqrt(np.clip(1 - (x / 1.12) ** 2, 0, 1))


def finger(s):
    """Übergroße Hände: Ballen, drei dicke Finger, Daumen; leicht gekrümmt."""
    h = A(*ARM[s][2]) + A(s * .12, -.10, -.34); L = [('ell', h, (.40, .36, .42))]
    for i, (w, l) in enumerate(((-.55, .92), (-.02, 1.0), (.52, .88))):
        a = h + A(s * .10 * abs(w), -.02 + w * .50, -.24); b = a + A(s * (.10 - .03 * i), -.02 + w * .20, -.34 * l); c = b + A(-s * .13, w * .05 - .02, -.26 * l); L += [('stab', a, b, .175, .165), ('stab', b, c, .165, .150)]
    a = h + A(-s * .24, -.20, -.02); b = a + A(-s * .20, -.12, -.24); c = b + A(-s * .02, -.04, -.20); L += [('stab', a, b, .17, .155), ('stab', b, c, .155, .14)]; return L


def teile(P):
    """-> {name: Abstand}. Reihenfolge der Knochen siehe KNOCHEN."""
    D = {}; x, y, z = P[..., 0], P[..., 1], P[..., 2]
    kopf = weichmin(ell(P, (.02, .05, 2.98), (1.42, 1.20, 1.10)), ell(P, (0, -.10, 2.28), (1.55, 1.18, .86)), .45)                                          # oben schmaler, unten dicke Backen
    kopf = weichmin(kopf, ell(P, (-.62, -.78, 3.50), (.44, .36, .24)), .28); kopf = weichmin(kopf, ell(P, (.62, -.70, 3.62), (.56, .40, .26)), .28)          # Wülste über den Augen
    for s in (-1, 1): kopf = weichmin(kopf, stab(P, (s * 1.08, .1, 3.45), (s * (1.62 if s > 0 else 1.50), .12, 3.98 if s > 0 else 3.80), .27, .10), .20)      # Hörnchen/Ohren, ungleich
    kopf = weichmin(kopf, ell(P, (0, -.25, 1.62), (.95, .82, .36)), .25)                                                                                     # Kinn
    for s, (m, r) in AUGE.items(): kopf = weichmax(kopf, -(np.linalg.norm(P - A(*m), axis=-1) - r * 1.03), .06)
    zc, h = mund(x), offen(x); spalt = np.maximum(np.abs(z - zc) - h, y + .30) * .85; D['rachen'] = np.maximum(kopf, -(spalt - .10)); D['kopf'] = weichmax(kopf, -spalt, .07)
    leib = weichmin(ell(P, (0, .10, 1.42), (.88, .74, .66)), ell(P, (0, -.12, 1.12), (.74, .66, .46)), .2); D['leib'] = leib
    for s, n in ((1, 'l'), (-1, 'r')):
        a, b, c = ARM[s]; D['ober_' + n] = stab(P, a, b, .27, .215); D['unter_' + n] = stab(P, b, c, .215, .27); H = finger(s); D['hand_' + n] = ell(P, *H[0][1:]); f = None
        for q in H[1:]: d = stab(P, *q[1:]); f = d if f is None else weichmin(f, d, .05)
        D['finger_' + n] = f; a, b = BEIN[s]; D['bein_' + n] = stab(P, a, b, .33, .27); fu = ell(P, (s * .56, -.24, .20), (.37, .56, .235))
        for i in (-1, 0, 1): fu = weichmin(fu, ell(P, (s * .56 + i * .22, -.70 + .05 * abs(i), .15), (.135, .17, .13)), .05)
        D['fuss_' + n] = np.maximum(fu, .0 - z)
    # Zähne: große schiefe Zacken, oben und unten versetzt
    rn = np.random.default_rng(5); oben = unten = None
    for i, xm in enumerate(np.linspace(-.88, .88, 7)): b = .155 * (1 + .25 * (rn.random() - .5)); l = .40 * (1 - .34 * abs(xm)) * (.85 + .3 * rn.random()); z0 = mund(xm) + offen(xm) + .05; yy = -1.12 + .42 * (xm / 1.05) ** 2; t = np.clip((z0 - z) / l, 0, 1); w = b * (1 - t * .86); d = weichmax(weichmax(np.abs(x - xm - .03 * t) - w, np.abs(y - yy) - .095 * (1 - .5 * t), .05), np.maximum(z0 - l - z, z - z0 - .06), .05) * .9; oben = d if oben is None else np.minimum(oben, d)
    for i, xm in enumerate(np.linspace(-.72, .72, 6)): b = .150 * (1 + .25 * (rn.random() - .5)); l = .36 * (1 - .32 * abs(xm)) * (.8 + .35 * rn.random()); z0 = mund(xm) - offen(xm) - .05; yy = -.86 + .40 * (xm / 1.05) ** 2; t = np.clip((z - z0) / l, 0, 1); w = b * (1 - t * .86); d = weichmax(weichmax(np.abs(x - xm + .02 * t) - w, np.abs(y - yy) - .095 * (1 - .5 * t), .05), np.maximum(z - z0 - l, z0 - .06 - z), .05) * .9; unten = d if unten is None else np.minimum(unten, d)
    D['zahn_o'], D['zahn_u'] = oben, unten; D['zunge'] = weichmin(ell(P, (.05, -.55, 1.86), (.55, .48, .13)), ell(P, (.10, -.88, 1.90), (.36, .22, .10)), .1)
    # Krone: schief aufgesetzter Reif mit fünf Zacken, handgeschnitten
    Q = (P - A(-.12, .02, 3.98)) @ np.array(Matrix.Rotation(.13, 3, 'Y') @ Matrix.Rotation(-.10, 3, 'X')); r = np.hypot(Q[..., 0], Q[..., 1]); w = np.arctan2(Q[..., 1], Q[..., 0]); q = (w / (2 * math.pi) * 5 + .25) % 1; nr = np.floor(w / (2 * math.pi) * 5 + .25).astype(int) % 5; spitz = A(.56, .74, .60, .86, .66)[nr]; ho = .26 + spitz * (1 - np.abs(q - .5) * 2); rad = .66 + .14 * np.clip(Q[..., 2], 0, 1.2)
    D['krone'] = weichmax(np.abs(r - rad) - .055, np.maximum((Q[..., 2] - ho) * .42, -.12 - Q[..., 2]), .04)
    for i in range(5): a = (i + .25) / 5 * 2 * math.pi; e = A(.56, .74, .60, .86, .66)[i] + .26; rr = .66 + .14 * e; D['krone'] = np.minimum(D['krone'], np.linalg.norm(Q - A(math.cos(a) * rr, math.sin(a) * rr, e), axis=-1) - .085)
    return D


KNOCHEN = {'leib': (None, (0, .05, 1.15)), 'kopf': ('leib', (0, .10, 1.80)), 'kiefer': ('kopf', (0, .05, 2.30)), 'krone': ('kopf', (-.12, .02, 3.95))}
for s, n in ((1, 'l'), (-1, 'r')): KNOCHEN.update({'ober_' + n: ('leib', ARM[s][0]), 'unter_' + n: ('ober_' + n, ARM[s][1]), 'hand_' + n: ('unter_' + n, ARM[s][2]), 'finger_' + n: ('hand_' + n, tuple(A(*ARM[s][2]) + A(s * .14, -.12, -.60))), 'bein_' + n: ('leib', BEIN[s][0]), 'fuss_' + n: ('bein_' + n, BEIN[s][1])})
GLIED = ['ober', 'unter', 'hand', 'finger']


def feld(P):
    """Gesamtform und Farbnummer."""
    D = teile(P); k = D['kopf']; g = weichmin(k, D['leib'], .22)
    for n in 'lr':
        arm = weichmin(D['ober_' + n], D['unter_' + n], .10); ha = weichmin(D['hand_' + n], D['finger_' + n], .09); arm = weichmin(arm, ha, .09); g = weichmin(g, arm, .16); be = weichmin(D['bein_' + n], D['fuss_' + n], .10); g = weichmin(g, be, .12)
    for n in ('krone', 'zahn_o', 'zahn_u'): g = np.minimum(g, D[n])
    return np.minimum(g, weichmin(D['zunge'], g, .02)), D


def farbnummer(P, D):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; nr = np.zeros(P.shape[:-1], int); arm = {n: np.minimum(D['hand_' + n], D['finger_' + n]) for n in 'lr'}
    for s, n in ((1, 'l'), (-1, 'r')): c = A(*ARM[s][2]); v = c - A(*ARM[s][1]); v /= np.linalg.norm(v); nr[((P - c) @ v > -.12 + .05 * np.sin(np.arctan2(y - c[1], x - c[0]) * 5)) & (np.abs(x) > 1.35)] = 1; nr[(np.minimum(D['bein_' + n], D['fuss_' + n]) < .05) & (z < .46 + .05 * np.sin(np.arctan2(y, x - s * .5) * 6))] = 2
    nr[(((x / .56) ** 2 + ((z - 1.18) / .48) ** 2) < 1) & (y < -.2) & (z < 1.62)] = 7
    innen = (np.abs(z - mund(x)) < offen(x) + .01) & (y < -.2) & (y > -.98 + .42 * (x / 1.05) ** 2); nr[innen] = 6
    nr[D['zunge'] < .025] = 5; nr[np.minimum(D['zahn_o'], D['zahn_u']) < .012] = 4; nr[D['krone'] < .02] = 3; return nr


def hoch():
    from skimage.measure import marching_cubes
    s = .024; lo, hi = A(-2.75, -1.55, -.03), A(2.75, 1.45, 5.15); n = np.ceil((hi - lo) / s).astype(int); F = np.empty(n, 'f'); gx, gy, gz = [lo[i] + np.arange(n[i], dtype='f') * s for i in range(3)]
    for a in range(0, n[0], 24): X = np.stack(np.meshgrid(gx[a:a + 24], gy, gz, indexing='ij'), -1); F[a:a + 24] = feld(X)[0]
    F[:, :, 0] = np.maximum(F[:, :, 0], .01); v, f, _, _ = marching_cubes(F, 0, spacing=(s,) * 3); v = v + lo; o = netz('hoch', v, f); P = np.asarray(v, 'f'); D = feld(P)[1]; nr = farbnummer(P, D)
    # größtes Stück behalten, falls irgendwo Krümel schweben
    c = np.array([lin(h) for h in FARBEN])[nr]; at = o.data.color_attributes.new('grund', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f').ravel()); at = o.data.color_attributes.new('stoff', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[nr / 8, nr * 0, nr * 0, nr * 0 + 1].astype('f').ravel()); print('hoch', len(f)); return o


def gewichte(P):
    D = feld(P)[1]; x, y, z = P.T; B = {n: np.full(len(P), 9.) for n in KNOCHEN}; w = {}
    B['leib'] = D['leib']; B['kopf'] = np.minimum(D['kopf'], 9); B['krone'] = D['krone'] - .02
    for n in 'lr':
        for g in GLIED + ['bein', 'fuss']: B[g + '_' + n] = D[g + '_' + n]
    M = np.stack([B[n] for n in KNOCHEN], -1); M = np.maximum(M, -.02); W = np.exp(-(M - M.min(1, keepdims=True)) / .055); N = list(KNOCHEN); i = N.index
    fest_ = {'zahn_o': 'kopf', 'zunge': 'kiefer', 'zahn_u': 'kiefer', 'krone': 'krone'}
    # Unterkiefer: alles unter der Mundlinie, nach hinten und außen weich auslaufend
    unter = stufe(.02, -.16, z - mund(x)) * stufe(.25, -.45, y) * stufe(1.40, .95, np.abs(x)) * stufe(1.30, 1.75, z); kw = W[:, i('kopf')].copy(); W[:, i('kiefer')] = kw * unter; W[:, i('kopf')] = kw * (1 - unter)
    for t, b in fest_.items(): m = D[t] < .02; W[m] = 0; W[m, i(b)] = 1
    W /= W.sum(1, keepdims=True); W[W < .03] = 0; q = np.sort(W, 1)[:, -4][:, None]; W[W < q] = 0; W /= W.sum(1, keepdims=True); return N, W


def gerippe(o):
    a = bpy.data.armatures.new('skelett'); r = bpy.data.objects.new('doodle_skelett', a); bpy.context.scene.collection.objects.link(r); bpy.ops.object.select_all(action='DESELECT'); r.select_set(True); bpy.context.view_layer.objects.active = r; bpy.ops.object.mode_set(mode='EDIT')
    for n, (e, p) in KNOCHEN.items(): b = a.edit_bones.new(n); b.head = p; b.tail = Vector(p) + Vector((0, 0, .3)); b.roll = 0; b.parent = a.edit_bones[e] if e else None
    bpy.ops.object.mode_set(mode='OBJECT'); P = np.zeros(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', P); N, W = gewichte(P.reshape(-1, 3).astype('f'))
    for j, n in enumerate(N):
        g = o.vertex_groups.new(name=n)
        for i in np.nonzero(W[:, j])[0]: g.add([int(i)], float(W[i, j]), 'REPLACE')
    m = o.modifiers.new('skelett', 'ARMATURE'); m.object = r; o.parent = r; return r


def male(K):
    """Wachsmalkreide: Fläche mit sichtbaren Strichen, Rand kräftiger, dunkle Tiefen mit Schraffur, dazu Kritzeleien."""
    P, N, ao, ka = K['lage'], K['normale'], K['ao'][..., 0], K['kante'][..., 0]; nr = np.rint(K['stoff'][..., 0] * 8).astype(int); x, y, z = P[..., 0], P[..., 1], P[..., 2]; f = lambda h: lin(h)[None, None]
    c = np.array([lin(h) for h in FARBEN])[np.clip(nr, 0, 7)]; krone, gesicht = aufkleber()
    # Kreidezüge: gestrecktes Rauschen, zwei Lagen in verschiedener Richtung
    def zug(rich, breite, lang, saat): r = A(*rich); r /= np.linalg.norm(r); t = P @ r; Q = P - t[..., None] * r; return rauschen(Q * breite + (t[..., None] * r) * lang + .12 * rauschen(P, 1.3, saat + 5)[..., None], 1, saat, 3)
    a, b = zug((.75, .25, .62), 11, .7, 1), zug((-.35, .3, .9), 13, .8, 2); korn = rauschen(P, 46, 3, 2); fl = rauschen(P, 1.1, 4); kreid = np.isin(nr, (0, 1, 2, 3, 7))
    hell = stufe(.50, .62, a * .8 + korn * .2); dunkel = stufe(.55, .66, b * .8 + korn * .2)
    c = misch(c, c * .62 + f('#fff0f6') * .30, hell * .42 * kreid); c = misch(c, c * np.array([.62, .40, .66])[None, None], dunkel * .50 * kreid); c = misch(c, f('#ff9a5a') * .9, (nr == 0) * stufe(.55, .75, fl) * .22)
    papier = stufe(.66, .72, korn * .55 + a * .45) * kreid; c = misch(c, f('#fff2df'), papier * .55)                      # Lücken, durch die Papier scheint
    # unten kühler, oben wärmer: eine gemalte Beleuchtung
    c = misch(c, c * np.array([.60, .50, .95])[None, None], (nr == 0) * stufe(2.3, .6, z) * .45)
    # Kritzeleien
    def strich(m, farbe, st=.95): nonlocal c; c = misch(c, f(farbe), np.clip(m, 0, 1) * stufe(.30, .42, korn + .12) * st)
    vorn = N[..., 1] < -.15; bauch = vorn & (z < 1.65) & (z > .7); r = np.hypot(x, z - 1.18); w = np.arctan2(z - 1.18, x); sp = np.abs(((r * 7.5 - w / (2 * math.pi)) % 1) - .5) < .15; strich(bauch * sp * (r < .42) * (r > .05), '#2b2350')
    for (px, pz, g, bild, h, dr) in ((-1.10, 2.62, .34, krone, '#ffc42c', .3), (.02, 3.72, .0001, krone, '#ffc42c', 0)): strich(stempel(bild, x, z, px, pz, g, dr) * vorn, h)
    for s, hx in ((1, '#20c4b6'), (-1, '#ffc42c')):                                                                       # drei Backenstriche je Seite
        for i in range(3): u = np.abs(x) - 1.02 - .13 * i; strich((np.sign(x) == s) * (np.abs(u - .12 * (z - 2.72)) < .035) * (np.abs(z - 2.72 + .03 * i) < .15) * vorn, hx)
    ruck = N[..., 1] > .2; strich(stempel(krone, -x, z, .1, 2.95, .95, -.1) * ruck, '#ffc42c'); strich(stempel(gesicht, -x, z, .0, 2.15, 1.35, .05) * ruck, '#20c4b6')
    for s in (-1, 1):                                                                                                      # Ringel an den Armen, Knöchelstriche
        e, h = A(*ARM[s][1]), A(*ARM[s][2]); v = (h - e) / np.linalg.norm(h - e); t = (P - e) @ v; strich((nr == 0) * (np.abs(x) > 1.55) * (np.sign(x) == s) * (np.abs(((t + .02 * np.sin(z * 30)) * 5.2) % 1 - .5) < .17), '#ffc42c' if s > 0 else '#2b2350')
    tup = rauschen(P, 5.2, 9, 2); strich((nr == 0) * stufe(.73, .75, tup) * (z > 2.2), '#ff9fcb', .8)
    zahn = nr == 4; c = misch(c, f('#d9b67e'), zahn * stufe(.5, .7, a) * .45); c = misch(c, f('#7b2a52'), zahn * stufe(.35, .75, 1 - ao) * .6)
    kr = nr == 3; c = misch(c, f('#ff8a1f'), kr * stufe(.45, .65, b) * .55); c = misch(c, f('#fff0a8'), kr * stufe(.53, .60, ka) * .8)
    # dunkle Kritzel-Kanten: Umrisse von Mund, Augenhöhlen, Farbgrenzen
    from scipy.ndimage import gaussian_filter
    m = np.abs(np.abs(z - mund(x)) - offen(x)) * 1.0; lippe = (y < -.35) * (np.abs(x) < 1.22) * (nr == 0) * stufe(.095, .055, m + .03 * (korn - .5)); c = misch(c, f('#3a1238'), lippe * .92)
    for s, (q, rr) in AUGE.items(): d = np.abs(np.linalg.norm(P - A(*q), axis=-1) - rr * 1.09); c = misch(c, f('#3a1238'), (nr == 0) * stufe(.075, .04, d + .03 * (korn - .5)) * .9)
    tief = 1 - ao; c = misch(c, c * np.array([.46, .30, .66])[None, None], stufe(.15, .8, tief) * .85); sch = stufe(.34, .6, tief) * (np.sin((x * .8 + y * .5 + z) * 62 + 2 * korn) > .30); c = misch(c, f('#3a1748'), sch * .55 * kreid)
    rauh = np.clip(.86 + .1 * (korn - .5) - .45 * zahn - .5 * (nr == 5) - .3 * (nr == 6), .2, 1); h = kreid * (a * 1.6 + b * 1.2 + korn * 1.4 + papier * -1.0); return np.clip(c, 0, 1), rauh, np.zeros_like(rauh), h


def baue(schau):
    ho = hoch(); ti = kopie(ho, 'doodle'); leicht(ti, 15000); uv(ti, 66, .003); K = backe(ti, ho, 2048, .05, ao=12); c, r, m, h = male(K); mk = K['maske']; F = lambda q: fuelle(q, mk); p = lambda q: os.path.join(TMP, 'doodle' + q + '.webp'); tn = hoehe_auf_normale(K['tn'], F(h), .30); halb = lambda q: q.reshape(1024, 2, 1024, 2, 3).mean((1, 3))
    mat = material('doodle', als_bild('doodle_f', F(c), p('_f'), guete=86), als_bild('doodle_o', halb(F(np.stack([K['ao'][..., 0], r, m], -1))), p('_o'), True, guete=78), als_bild('doodle_n', halb(F(tn)), p('_n'), True, guete=86)); ti.data.materials.clear(); ti.data.materials.append(mat)
    for a in ('grund', 'stoff'):
        if a in ti.data.attributes: ti.data.attributes.remove(ti.data.attributes[a])
    bpy.data.objects.remove(ho); r = gerippe(ti); bpy.ops.object.select_all(action='DESELECT'); ti.select_set(True); r.select_set(True); print('Dreiecke', dreiecke(ti))
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_animations=False, export_image_format='WEBP', export_image_quality=86, export_tangents=False, export_skins=True); print('GLB', os.path.getsize(ZIEL))


if __name__ == '__main__': leeren(); os.makedirs(TMP, exist_ok=True); baue('+schau' in sys.argv)
