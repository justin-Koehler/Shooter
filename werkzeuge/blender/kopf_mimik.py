"""Mimik der Heldenköpfe (gemeinsam für alle): Gesichtsbewegungen als Formen und das Innere des Mundes mit Zähnen und Zunge.
Einschalten im Rezept: kopf(..., gesicht=ZIELE aus kopf_<held>.py) in kopf_spiel.py. Welche Bewegungen zusammen ein Gefühl ergeben, steht je Held in quelle/mimik.js.

Grundlage sind die Mimik-Ziele aus MakeHuman; sie passen, weil die Haut das Grundnetz selbst ist. Lider, Brauendruck und Falte sind eigene Formen.
Auch Mundhöhle, Gebiss und Zunge liegen schon im MakeHuman-Netz und gehen mit dem Kiefer mit.
"""
import numpy as np
import kopf_spiel as KS
from kopf_basis import A, norm, stufe, DATEN

beide = lambda n, w=1.: [(n + 'Left', w), (n + 'Right', w)]
EINHEITEN = {   # Name im Spiel: [(MakeHuman-Ziel, Gewicht)]
    'braue_innen': [('browInnerUp', 2.)], 'braue_l': [('browOuterUpLeft', 1.7), ('browInnerUp', .5)], 'braue_r': [('browOuterUpRight', 1.7), ('browInnerUp', .5)], 'braue_tief': beide('browDown', 1.7),
    'laecheln_l': [('mouthSmileLeft', 1.), ('mouthDimpleLeft', .25)], 'laecheln_r': [('mouthSmileRight', 1.), ('mouthDimpleRight', .25)], 'mund_tief': beide('mouthFrown', 1.5), 'mund_press': beide('mouthPress', .8) + [('mouthRollLower', .35), ('mouthRollUpper', .25)],
    'mund_spitz': [('mouthPucker', 1.)], 'mund_rund': [('mouthFunnel', 1.)], 'mund_breit': beide('mouthStretch'), 'mund_winkel': beide('mouthDimple'), 'kiefer': [('jawOpen', .7)],
    'lippe_hoch': beide('mouthUpperUp'), 'lippe_runter': beide('mouthLowerDown'), 'backen': [('cheekPuff', 1.5)], 'nase': beide('noseSneer', 2.)}
EIGENE = ('kneif_l', 'kneif_r', 'weit', 'braue_druck', 'falte', 'wange')
FORMEN = (*EINHEITEN, *EIGENE)


def eigene(k, q, mitten, r):
    """Formen, für die es kein brauchbares Ziel gibt. Lider gleiten wie beim Lidschlag auf dem Augapfel."""
    V, N, F = q['V'], q['N'], {n: np.zeros((len(q['V']), 3)) for n in EIGENE}
    for s, name in (('l', 'Left'), ('r', 'Right')):
        backe = KS.form(k, 'cheekSquint' + name, q['alt']) * stufe(r * 1.2, r * 2.2, np.linalg.norm(V - mitten[s], axis=1))[:, None]; F['wange'] += 1.3 * backe      # dicht am Auge nicht, sonst legt sich die Haut unter dem Lid in eine Tasche
        F['kneif_' + s] = KS.lidschlag(k, q, mitten[s], r, name, 0., .42) + .6 * backe          # Unterlid hebt sich: lächelnde oder prüfende Augen
        F['weit'] += KS.lidschlag(k, q, mitten[s], r, name, 1., -.32)
    x = np.abs(V[:, 0]); s = np.sign(V[:, 0]); g = np.exp(-(((np.c_[x, V[:, 1:]] - A(1.5, -2.6, 1.7)) / A(1.3, 2.2, 1.0)) ** 2).sum(1)); F['braue_druck'] = (g * np.minimum(x, .3) * 1.2)[:, None] * np.c_[-s, 0 * s - .35, 0 * s - .5]   # Brauen zueinander
    a = np.array([(1.55, -3.5), (2.6, -4.9), (3.45, -6.3), (3.6, -7.0)]); t = np.linspace(0, 3, 90); L = np.stack([np.interp(t, range(4), a[:, i]) for i in (0, 1)], 1); d = np.linalg.norm(np.c_[x, V[:, 2]][:, None] - L[None], axis=2); i = d.argmin(1); d = d.min(1)
    innen = (x < L[i, 0]) * 1.; h = np.sin(np.pi * np.clip(t[i] / 3, 0, 1)) ** .6 * (V[:, 1] < 1.5); F['falte'] = N * (h * (-.16 * np.exp(-(d / .42) ** 2) + .17 * np.exp(-((d - .85) / .6) ** 2) * (1 - innen)))[:, None]; return F    # Nase-Mund-Falte, außen die gehobene Wange


def ruhig(q, D, runden=14, w=None):
    """Lächeln schiebt die Wange am Bartrand zusammen, kleine Flächen klappen dabei um: abseits der Lippen die Verschiebung glätten. w je Punkt (0..0,5): statt dessen dort glätten."""
    from scipy.spatial import cKDTree
    if w is None: w = .5 * stufe(1.0, 2.0, cKDTree(q['V'][KS.mundgrund(q)[2]]).query(q['V'])[0])
    w = w[:, None]; L = KS.netz(q['V'], q['F'])._nachbar()
    for _ in range(runden): D = D + w * (L @ D - D)
    return D


# ---------------------------------------------------------------- Mund innen
BOGEN = A((0, -1.90), (.8, -1.86), (1.55, -1.64), (2.15, -1.18), (2.6, -.45), (2.92, .4), (3.2, 1.3), (3.45, 2.2), (3.6, 2.95))      # Zahnbogen von oben (x, y) im Grundkopf ohne Rezept
ZAHN = {'oben': (.88, .68, .78, .72, .70, 1.0, .95), 'unten': (.55, .60, .70, .72, .72, 1.05, .9)}                        # Breite je Zahn ab der Mitte


def helfer(k, name):
    """Punkte eines Hilfsteils (Zähne, Zunge) in der Lage dieses Kopfs, mit Nummern im MakeHuman-Netz und Flächen."""
    a, b = k.gr['helper-' + name][0]; nr = np.arange(a, b + 1); g, F = None, []
    for l in open(DATEN + '/3dobjs/base.obj'):
        if l.startswith('g '): g = l.split()[1]
        elif l.startswith('f ') and g == 'helper-' + name: F.append([int(x.split('/')[0]) - 1 - a for x in l.split()[1:]])
    return k.alle[nr], np.array(F), nr


def gebiss(k, P, nr, seite):
    """Eine Zahnreihe als ein Band: je Zahn vier Spalten, leicht gewölbt, Schneidekante gerundet. Führt die Bewegung der Hilfszähne mit."""
    from scipy.spatial import cKDTree
    oben = seite == 'oben'; f = P[np.abs(P[:, 0]) < .1]; kante = f[:, 2].min() if oben else f[:, 2].max(); rum = -1 if oben else 1
    br = np.cumsum(np.r_[0, ZAHN[seite]]); c = BOGEN.copy(); c[:, 1] += f[:, 1].min() + 1.9 + (.0 if oben else .08); c[:, 0] *= np.abs(P[:, 0]).max() / 3.63 * (1. if oben else .96)
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; u = np.concatenate([br[i] + (br[i + 1] - br[i]) * A(0, .25, .75) for i in range(len(br) - 1)] + [br[-1:]]); u = u * min(1, l[-1] / br[-1]); nz = np.concatenate([(i, i, i) for i in range(len(br) - 1)] + [(len(br) - 2,)]); ri = np.tile((0, 1, 1), len(br) - 1); ri = np.r_[ri, 0]
    u, nz, ri, sg = (np.r_[w * u[:0:-1], u] if w else np.r_[a[:0:-1], a] for a, w in ((u, -1), (nz, 0), (ri, 0), (np.ones(len(u)), 0))); x, y = np.sign(u) * np.interp(np.abs(u), l, c[:, 0]), np.interp(np.abs(u), l, c[:, 1])
    t = np.gradient(np.c_[x, y], axis=0); n = norm(np.c_[t[:, 1], -t[:, 0]]); laenge = (A(.0, .10, .03, .12, .14, .16, .2) if oben else A(.04, .0, -.03, .06, .08, .1, .12))[nz]
    zeilen = ((1.55, -.10, 0.), (1.02, .05, .22), (.55, .10, .5), (.12, .05, .9), (.0, -.10, 1.), (.25, -.34, .97), (1.3, -.42, .05))    # Höhe über der Kante, Vorstand, Texturzeile
    V, uv = [], []
    for h, vor, v in zeilen: b = vor + .055 * ri * (h < 1.2) * (vor > -.2); z_ = kante - rum * (h + laenge * (h < 1.) * (1 - h) - .05 * ri * (h < .2)); V.append(np.c_[x + n[:, 0] * b, y + n[:, 1] * b, z_]); uv.append(np.c_[(u / np.abs(u).max() + 1) / 2, 0 * u + v])
    V, uv = np.concatenate(V), np.concatenate(uv); m = len(u); I = np.arange(m * len(zeilen)).reshape(-1, m); a, b, c_, d = I[:-1, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, 1:].ravel(), I[1:, :-1].ravel(); T = np.r_[np.c_[a, b, c_], np.c_[a, c_, d]]; N = KS.normalen(V, T)
    if N[m:2 * m][:, 1].mean() > 0: T, N = T[:, ::-1], -N
    ao = (stufe(3.4, -.6, V[:, 1]) * .55 + .3) * np.repeat((1, 1, 1, 1, .6, .15, .08), m); w, i = cKDTree(P).query(V, k=3); w = 1 / (w + .1); w /= w.sum(1, keepdims=True); return dict(V=V, N=N, T=T, uv=uv, ao=ao * (.8 if oben else .9), geht=lambda D: np.einsum('ij,ijk->ik', w, D[i]), nr=nr, art='zaehne')


def zahnbild(b, seite):
    """Gemalte Zahnreihe: warmes, gebrochenes Weiß, weiche Trennlinien, Zahnfleisch. Zeile 0 = Wurzel, letzte = Kante."""
    h = b // 2; Y, X = np.mgrid[0:h, 0:b]; v = (Y + .5) / h; br = np.cumsum(np.r_[0, ZAHN[seite]]); u = np.abs((X + .5) / b * 2 - 1) * br[-1]; i = np.clip(np.searchsorted(br, u) - 1, 0, len(br) - 2); f = (u - br[i]) / (br[i + 1] - br[i])
    saum = .24 + .09 * (2 * f - 1) ** 2; rand = np.minimum(f, 1 - f) * (br[i + 1] - br[i]); C = A(.82, .755, .655) * (1 + .06 * stufe(.3, .8, v))[..., None] * (1 - .035 * (i % 2))[..., None]
    C = C * (1 - .42 * stufe(.075, .0, rand) * stufe(1.05, .75, v))[..., None]; z = stufe(saum + .04, saum - .04, v)[..., None]; C = C * (1 - z) + A(.56, .25, .23) * z; C *= (1 - .25 * np.exp(-((v - saum) / .05) ** 2))[..., None]; return C, np.where(z[..., 0] > .5, .45, .26)


def mund(k, d, q, t, B, platz, gr, F_, zaehne=((0, 0, 0), (0, 0, 0))):
    """Mundhöhle (Insel 1 des Grundnetzes, schließt an die Lippen an), Zähne, Zunge. zaehne = Versatz der oberen und unteren Reihe (cm). t = Körperteil je Fläche aus inseln()."""
    V, alt = d['V'].astype(float), d['alt']; F = d['F']; lippe = np.isin(alt, q['alt'])
    for n in np.unique(t):
        P = V[F[t == n]].reshape(-1, 3)
        if (np.abs(P[:, 0]) < .1).any() and P[:, 2].max() < -1 and P[:, 2].min() > -14 and lippe[F[t == n]].any(): F = F[t == n]; break
    else: raise ValueError('Mundhöhle nicht gefunden')
    i, f = np.unique(F, return_inverse=True); Vm = V[i]; T = KS.dreiecke(f.reshape(-1, 4)); tief = stufe(-2.6, 2.5, Vm[:, 1]); farbe = lambda c, rau: B.fleck(*platz(20, 6), 20, A(*c), rau)
    gehe = lambda nr: {n: sum((KS.form(k, z, nr, w) for z, w in EINHEITEN[n]), np.zeros((len(nr), 3))) for n in EINHEITEN}
    aus = [dict(V=Vm, N=KS.normalen(Vm, T), T=T, uv=np.tile(farbe((.40, .14, .13), .95), (len(Vm), 1)), ao=.75 - .68 * tief, fest=gehe(alt[i]), art='mundhoehle')]
    x, y = platz(200)
    for a, seite in enumerate(('oben', 'unten')):
        P, _, nr = helfer(k, ('upper', 'lower')[a] + '-teeth'); z = gebiss(k, P + zaehne[a], nr, seite); C, rau = zahnbild(200, seite); Y, X = np.mgrid[y + 100 * a:y + 100 * a + 100, x:x + 200]; B.male(np.c_[Y.ravel(), X.ravel()], C.reshape(-1, 3), rau.ravel())
        z['uv'] = np.c_[x + 2 + 196 * z['uv'][:, 0], y + 100 * a + 2 + 96 * z['uv'][:, 1]] / gr; z['fest'] = {n: z['geht'](D) for n, D in gehe(nr).items()}; aus.append(z)
    P, Fz, nr = helfer(k, 'tongue'); P = P * A(.94, 1, .72) + A(0, .25, -2.25); T = KS.dreiecke(Fz); T = T[P[T][:, :, 1].mean(1) < 3.5]; aus.append(dict(V=P, N=KS.normalen(P, T), T=T, uv=np.tile(farbe((1., .42, .38), .9), (len(P), 1)), ao=(.02 + .15 * stufe(1.6, -1., P[:, 1])) * (1 - .3 * np.exp(-(P[:, 0] / .16) ** 2)), fest=gehe(nr), art='zunge')); print('Mund innen', sum(len(a['T']) for a in aus), 'Dreiecke'); return aus
