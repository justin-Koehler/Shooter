"""Station 9: Captain Ruiz und drei Feuerwehrleute -> modelle/feuerwehr.glb (Wurzeln ruiz, wehr1, wehr2, wehr3, wehraxt).

Aufruf:  KOERPER_DATEN=<anny/data/mpfb2> python3 feuerwehr.py [ruiz|wehr1|wehr2|wehr3 ...] [+glb]
  ohne Namen: alle; Zwischenstände je Person liegen in $SCHMIER/wehr_<name>.blend, +glb fügt sie zusammen.

Kleidung, Hände, Stiefel und Helm sind Funkes Bauteile (funke_koerper, funke_hand, funke_geraet, funke_kopf3) mit eigener Statur (MASS),
eigenen Farben (FARBE übersetzt Funkes Farbwerte beim Malen) und eigener Ausrüstung; die Köpfe macht wehr_kopf.py. Funke selbst bleibt unberührt.
Aufbau je Figur wie leute.glb, Blick nach -z im Spiel: rumpf -> kopf, arm_l, arm_r (-> griff, griffb); bein_l, bein_r. Jedes Glied hat ein
leichtes Netz <glied>_fern. Formen: Kopf 'mund' (sprechen), Arme 'beuge' (Unterarm 90 Grad vor), Beine 'hocke' (knien) und 'knie' (Schwungbein)."""
import math, os, sys, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
import funke_form as F
import funke_koerper as K
import funke_hand as HA
import funke_geraet as GE
import funke_malen as M
import funke_schrift as SR
import funke_kopf3 as KO
import funke_gesicht as GS
import wehr_kopf as W
from funke_form import A, norm, stufe, feld, kapsel, quaderf, smin, smax, glied, kurve, rausch, fbm
from funke_malen import mix

HIER = os.path.dirname(os.path.abspath(__file__)); SCHMIER = os.environ.get('SCHMIER', '/tmp'); ZIEL = os.path.join(HIER, '..', '..', 'modelle', 'feuerwehr.glb')
ALLE = ('ruiz', 'wehr1', 'wehr2', 'wehr3'); M.EIGEN = True; KO.KERBE = 99.                      # die Kerbe im Helm gehört Funke


# ------------------------------------------------------------------------------------------------ Farben

def jacke(grund, dunkel, hell, koller, naht, futter='2c2a3c'):
    """Funkes Jackenfarben -> eigene."""
    d = '%02x%02x%02x' % tuple(int(int(dunkel[k:k + 2], 16) * .62) for k in (0, 2, 4))
    return {'e8641c': grund, 'c94c14': dunkel, 'f0782a': hell, 'ee7426': hell, 'f2a067': hell, 'a83a10': dunkel, 'b8420f': koller, '8f3110': koller, 'b9430f': dunkel, '5e2008': d, '6a240a': d, '7a2c0a': d, '8a3a10': d, 'ffc68a': naht, 'f6e3b8': naht, '33365a': futter, '2c3358': futter, '6b2c12': d, 'ffb45a': naht}


def hose(g, h, d): return {'30384f': g, '434d6a': h, '6a7490': h, '242b47': d, '1a2038': d, '1a2036': d, '2a3044': d, '363e58': g, '6f7896': h, '7c86a6': h}
def helmfarbe(g, h, d, naht, ab): return {'a3161f': g, 'cf2c28': h, '7c101c': d, 'f0a07a': naht, 'f08a70': naht, '5a1a1c': d, 'c7a48c': ab, '2c1a20': g, 'b9a79c': g, 'a81a22': g, 'd8a03c': ab, 'c0221a': g}


FARBE = dict(
    ruiz={**jacke('c39c66', '9a7446', 'd8b480', '4a3a36', 'f1ddb2', '3a2c2c'), '213663': 'cdbfa6', '172747': 'a8977f', **hose('40363a', '5d5052', '2a2228'), **helmfarbe('e6d9b8', 'f3ead0', 'bfa983', 'a88d62', '8a7355'), '2a1c22': '3a201c', '5a3428': '6a3626', '2a2f4c': '39303a', '454c70': '574b55', '18224a': '4a1f22', '1c2440': '3a2224', 'a5683a': '7a5236'},
    wehr1={**jacke('8a2f33', '66222b', 'a5433e', '3c1c26', 'e2b08a', '2a2436'), '213663': '3a4a66', '172747': '26334c', **hose('33303f', '4d495e', '211e2b'), **helmfarbe('dfa224', 'f2c040', 'a8701a', '7d5216', '8a6a30'), '2a2f4c': '24324a', '454c70': '3c4f6c'},
    wehr2={**jacke('74412f', '533026', '8b5540', '352628', 'edc394', '2e2830'), '213663': '5a5450', '172747': '3d3836', **hose('3f3734', '5c514a', '2a2422'), **helmfarbe('33303a', '4a4654', '201d26', '8b8494', '8b8494'), '2a2f4c': '3d3a3c', '454c70': '57524f', 'ead9ac': 'd9b23c'},
    wehr3={**jacke('5a3044', '40212f', '754258', '262031', 'd9a7a0', '262a3c'), '213663': 'b9a27c', '172747': '94805f', **hose('272b3c', '3e4459', '1a1d2a'), **helmfarbe('8a1f26', 'a8302e', '5e1420', 'd98a6a', 'b08a72'), '2a2f4c': '6a4a2c', '454c70': '8a6640', '18224a': '2a2a44'})
FUER = {}                                                             # gilt gerade: Funkes Farbwert -> eigener
_um = lambda h: FUER.get(h, h)
_naht, _text = SR.naht, SR.text; NAME = ['STATION 9']


def _text_(t, u, v, hoehe, richtung=1):
    if t != 'KELLER': return _text(t, u, v, hoehe, richtung)
    return _text(NAME[0], u, v, hoehe * min(1, 7.2 / len(NAME[0])), richtung)


for m in (K, HA, GE, KO, W):                                          # die Malfunktionen lesen ihre Farben beim Malen
    m.hexf = lambda h: M.hexf(_um(h))
    if hasattr(m, 'naht'): m.naht = lambda c, d, s, farbe, *a, **k: _naht(c, d, s, _um(farbe), *a, **k)
    if hasattr(m, 'text'): m.text = _text_


# ------------------------------------------------------------------------------------------------ Statur

MASS = dict(  # x-Faktoren je Höhe; bauch: Vorwölbung; arm, hand, bein, stiefel: Dicke; kopf: Größe; groesse: Meter bis zum Scheitel
    ruiz=dict(schulter=1.07, brust=1.13, taille=1.30, saum=1.10, tief=1.12, bauch=.030, arm=1.10, hand=1.04, bein=1.08, stiefel=1.0, kopf=1.02, groesse=1.78, kragen=.56, schoss=1.12),
    wehr1=dict(schulter=.90, brust=.90, taille=.80, saum=.92, tief=.90, bauch=0, arm=.86, hand=.88, bein=.90, stiefel=.92, kopf=.99, groesse=1.71, kragen=.62, schoss=.80),
    wehr2=dict(schulter=1.17, brust=1.24, taille=1.42, saum=1.24, tief=1.24, bauch=.040, arm=1.24, hand=1.14, bein=1.20, stiefel=1.10, kopf=1.0, groesse=1.90, kragen=.70, schoss=1.0),
    wehr3=dict(schulter=.96, brust=.90, taille=.88, saum=.90, tief=.90, bauch=0, arm=.90, hand=.95, bein=.90, stiefel=.95, kopf=1.0, groesse=1.76, kragen=.66, schoss=.95))
HALS = A(0, .012, 1.535); HUEFT = .112
rx = lambda w: np.array([[1, 0, 0], [0, math.cos(w), math.sin(w)], [0, -math.sin(w), math.cos(w)]])      # + = nach vorn (-y) heben


class Statur:
    def __init__(s, m):
        s.m = m; s.fx = lambda z: np.interp(z, [.74, .88, 1.0, 1.18, 1.33, 1.45, 1.6], [m['saum'], (m['saum'] + m['taille']) / 2, m['taille'], m['brust'], m['schulter'], (1 + m['schulter']) / 2, 1])

    def rumpf(s, V):
        q = V.copy(); z = V[:, 2]; m = s.m; q[:, 0] *= s.fx(z); t = 1 + (m['tief'] - 1) * stufe(1.52, 1.40, z); q[:, 1] = V[:, 1] * t - m['bauch'] * np.exp(-((z - 1.07) / .13) ** 2) * stufe(.04, -.10, V[:, 1]) * np.exp(-(V[:, 0] / .20) ** 4)
        q[:, 2] = np.where(z < 1.0, 1.0 - (1.0 - z) * m['schoss'], z); return q

    def kragen(s, V): q = V.copy(); q[:, 2] = 1.452 + (V[:, 2] - 1.452) * s.m['kragen']; return s.rumpf(q)

    def arm(s, V, S, E, Wr):
        """Dicker oder dünner um die Knochen, Schulter mit der Jacke nach außen."""
        def fuss(P, a, b): d = b - a; t = np.clip((P - a) @ d / (d @ d), 0, 1.6 if b is Wr else 1); return a + t[:, None] * d
        p, q = fuss(V, S, E), fuss(V, E, Wr); w = stufe(-.05, .05, np.linalg.norm(V - p, axis=1) - np.linalg.norm(V - q, axis=1))[:, None]; c = p * (1 - w) + q * w
        f = (s.m['arm'] + (s.m['hand'] - s.m['arm']) * stufe(.02, -.05, (V - Wr) @ norm(E - Wr)))[:, None]; return c + (V - c) * f + s.schub(S)

    def schub(s, S): return A(S[0] * (s.m['schulter'] - 1), 0, 0)

    def bein(s, V, si):
        x0 = si * HUEFT; b = s.m['bein']; f = 1 + (b - 1) * stufe(.18, .40, V[:, 2]); g = 1 + (s.m['stiefel'] - 1) * stufe(.40, .18, V[:, 2])
        return np.stack([x0 * (.35 + .65 * s.m['saum'] ** .9) + (V[:, 0] - x0) * f * g, .01 + (V[:, 1] - .01) * f * g, V[:, 2]], 1)


# ------------------------------------------------------------------------------------------------ Aufbau

HALSWEITE = dict(ruiz=1.13, wehr1=1.0, wehr2=1.30, wehr3=1.04)
FEIN = dict(ruiz=1.0, wehr1=.62, wehr2=.57, wehr3=.62)                # Dreiecke: Anteil an den Zielen unten
ZIELE = dict(mantel=3300, kragen=620, halstuch=1, bund=160, shirt=150, aermel=700, handschuh=1050, polster=0, knoechel=190, stulpe=260, riemen=110, schnalle=52, hosenbein=1, tasche=150, klappe=110, lasche=0, werkzeug=0, knieschale=300, knieschoner=260, kniegurt=0,
             stiefel=620, sohle=330, stahlkappe=220, schnuerung=0, guertel=260, schnalle9=90, schnallenfeld=0, neun=110, schlaufe=36, haken=74, gurt=190, funk=150, antenne=40, drehknopf=24, muschel=70, kabel=150, namensschild=44, aufnaeher=110, karabiner=90, verschluss=0,
             gestell=170, flasche=260, flasche2=0, ventil=150, handrad=0, manometer=0, schlauch=130, reflexpolster=110, kupplung=0,
             helm=1, kamm=130, helmband=150, schild=140, schildrand=190, lampe=130, linse=36, halter=60, visierglas=40, visierrahmen=76, scharnier=36)
KOPF_WEG = dict(ruiz={'lampe', 'linse', 'halter', 'visierglas', 'visierrahmen', 'scharnier'}, wehr1={'visierglas', 'visierrahmen', 'scharnier'}, wehr2={'lampe', 'linse', 'halter'}, wehr3={'lampe', 'linse', 'halter', 'visierglas', 'visierrahmen', 'scharnier'})
VORN = dict(ruiz={'funk', 'antenne', 'drehknopf', 'muschel', 'kabel', 'namensschild', 'aufnaeher'}, wehr1={'aufnaeher'}, wehr2={'gurt', 'funk', 'antenne', 'aufnaeher'}, wehr3={'gurt', 'karabiner', 'namensschild'})
STOFF = {'gummi': 'leder', 'stahl': 'metall', 'kunst': 'leder', 'glas': 'lack', 'leucht': 'lack'}      # weniger Stoffe je Glied: jeder ist ein Zeichenaufruf


def schlauchrolle():
    """Zusammengelegter Schlauch, quer über Schulter und Brust getragen (wehr1)."""
    T = []; f = lambda P: F.rumpffeld(P, K.MANTEL)
    for i in range(3):
        o = (i - 1) * .040; q = lambda a, z: K.auf(a, z, ab=.024)
        C = kurve([q(28, 1.05 + o), q(8, 1.17 + o), q(-14, 1.29 + o), A(-.118 - o * .6, -.050, 1.478 + o * .1), A(-.128 - o * .6, .050, 1.484 + o * .1), q(-160, 1.33 + o), q(165, 1.18 + o), q(130, 1.05 + o), q(88, .99 + o), q(50, 1.0 + o), q(28, 1.05 + o)], 90)
        for _ in range(4): n = GE.grad(f, C); d = f(C); C = C + n * np.maximum(.024 - d, 0)[:, None]
        m = glied(C, lambda t, ph: .0200 + 0 * t, vorn=(.3, .2, 1), nt=90, nu=24, name='rolle', art='stoff', farbe=('d8c096', 'cdb287', 'e0caa2')[i], ziel=230)
        m.mal = lambda T_, c: K.russ(np.where((np.abs(np.abs(np.arctan2(T_.Q[:, 0], -T_.Q[:, 1])) - 1.6) < .16)[:, None], M.hexf('a8322c'), c * (1 - .07 * ((T_.Q[:, 2] / .006) % 1 < .4))[:, None]), T_.Q, .25 + 0 * T_.H, 91, 14); T.append(m)
    p = K.auf(28, 1.05, ab=.046); n = K.aussen(28, 1.05); R = F.rahmen(np.cross((0, 0, 1), n), n); T.append(GE.dose(p, (.060, .150, .024), R, .008, 'metall', 'c9a14a', .004, 70, None, 'schlauchklammer')); return T


def luftflasche():
    """Funkes Gestell mit nur einer Flasche: sie sitzt in der Mitte, das Rohr vom Ventil geht ins Gestell statt zur zweiten Flasche."""
    T = [m for m in GE.ruecken() if m.name in ('gestell', 'flasche', 'reflexpolster')]
    for m in T:
        if m.name == 'flasche': m.bewege(lambda V: V - A(.046, 0, 0))

    def ventil(P):
        d = smin(kapsel(P, (0, .262, 1.445), (0, .262, 1.492), .017, .014), kapsel(P, (0, .262, 1.476), (-.062, .250, 1.470), .010, .010), .005)
        return smin(smin(d, kapsel(P, (-.062, .250, 1.470), (-.084, .200, 1.385), .010, .011), .005), quaderf(P, (.012, .262, 1.488), (.052, .024, .018), .005), .003)
    return T + [feld(ventil, (-.12, .17, 1.35), (.06, .30, 1.53), .0032, name='ventil', art='metall', farbe='c99a48', ziel=300)]


def person(wer):
    """-> {glied: [Netz]}, Gelenke, Skelettpunkte; fertig in Metern, Blick nach -y, Füße auf 0."""
    FUER.clear(); W.lade(wer); iris = W.P['iris']; FUER.update({**FARBE[wer], '183d49': iris[0], '4da8b4': iris[1], '122a34': iris[2]}); NAME[0] = 'RUIZ' if wer == 'ruiz' else 'STATION 9'
    s = Statur(MASS[wer]); T = {}; gel = {'rumpf': A(0, 0, .95), 'kopf': HALS}; Sk = {}
    v = {n: A(si * a, b, -c) for n, si in (('r', -1), ('l', 1)) for a, b, c in ((.24, .03, .97),)}; ar = {}
    for n, si in (('r', -1), ('l', 1)):
        S_ = A(si * K.SCHULTER, .004, K.SZ); E = S_ + norm(v[n]) * .295; Wr = E + norm(A(si * .05, -.30, -.95)) * .262; f = norm(Wr - E); faust = n == 'r'
        a, me = K.aermel(S_, E, Wr, .74, si > 0); J = HA.hand_locker((1.25, 1.60, .95) if faust else (.42, .62, .45), .02 if faust else .08, ((.026, .030, -.012), (.060, .044, -.036), (.090, .026, -.054), (.104, -.002, -.060)) if faust else None)
        dz = norm(A(si, 0, .05) - f * (A(si, 0, .05) @ f)); dy = np.cross(dz, f) * (-si); Mh = np.c_[np.stack([f, dy, dz], 1) * 1.08, Wr]
        N = [a] + HA.handschuh(J, Mh, si > 0) + HA.stulpe(Wr, E, (0, -1, 0), (si * .3, -1, .2), .100)
        if si > 0: u = norm(E - S_); w = norm(A(.92, -.38, .12) - u * (A(.92, -.38, .12) @ u)); N.append(K.aufnaeher(S_ + u * .135 + w * .106, w, -u, .046, 3.4))
        griff = Mh[:, :3] @ np.mean([J['mittel'][k] for k in range(4)] + [J['ring'][k] for k in range(4)], 0) + Wr
        for m in N: m.bewege(lambda V: s.arm(V, S_, E, Wr))
        T['arm_' + n] = N; d = s.schub(S_); gel['arm_' + n] = S_ + d; Sk['arm_' + n] = [q + d for q in (S_, E, Wr, griff, griff + dy)]; ar[n] = norm(E - S_)
    # ---- Rumpf
    R = [K.mantel(ar['r'], ar['l']), K.halstuch(), K.hosenbund(), K.shirt()] + [m for m in GE.guertel() if m.name in ('guertel', 'schnalle9', 'schnallenfeld', 'neun', 'schlaufe', 'haken')] + [m for m in GE.vorne() if m.name in VORN[wer] or (m.name == 'schnalle' and 'gurt' in VORN[wer])]
    if wer == 'wehr2': R += luftflasche()
    if wer == 'wehr1': R += schlauchrolle()
    for m in R: m.bewege(s.rumpf if m.name != 'halstuch' else lambda V: s.rumpf(A(0, .012, 0) + (V - A(0, .012, 0)) * [HALSWEITE[wer], HALSWEITE[wer], 1]))
    kr = K.kragen(); kr.bewege(s.kragen); T['rumpf'] = R + [kr]
    # ---- Beine
    for n, si in (('r', -1), ('l', 1)):
        h, kn = A(si * HUEFT, .004, .925), A(si * .128, .010, .112); k = np.array(K_ell(h, kn, .409, .407, (si * .08, -1, 0))); b, me = K.hosenbein(h, k, kn, si > 0); N = [b] + K.stiefel(kn, si * 9, si > 0, norm(k - kn))
        ta = GE.beintaschen(me, si > 0); N += [m for m in ta if (m.name in ('tasche', 'klappe') and (wer != 'wehr1' or si > 0)) or (wer in ('wehr1', 'wehr2') and m.name in ('knieschale', 'knieschoner', 'kniegurt'))]
        for m in N: m.bewege(lambda V: s.bein(V, si))
        T['bein_' + n] = N; h, k, kn = s.bein(np.array([h, k, kn]), si); gel['bein_' + n] = h; Sk['bein_' + n] = [h, k, kn]
    # ---- Kopf
    kg = 1.12 * s.m['kopf']; T['kopf'] = [m for m in W.kopf(wer, ziel=8000 if wer == 'ruiz' else 4300) if m.name not in KOPF_WEG[wer]]
    for m in T['kopf']:
        m.mund = GS.form_an(m.Q)['sprechen'] * kg if m.name in ('gesicht', 'bart') else None; m.bewege(lambda V: V * kg + A(0, -.020, 1.709))
    for m, z in zip([m for m in T['kopf'] if m.name == 'zahn'], KO._g['zaehne']): m.mund = z[2]['sprechen'] * kg
    # ---- ausdünnen, Unsichtbares weg
    for g in T:
        aus = []
        for m in T[g]:
            m.R0 = None; m.farbe = _um(m.farbe); haupt = m.name in ('gesicht', 'bart', 'haar', 'zopf', 'zahn', 'auge', 'braue', 'haarband', 'rolle', 'schlauchklammer')
            z = m.ziel if haupt else ZIELE.get(m.name, m.ziel); 
            if z == 0: continue
            if z and z > 1 and m.name not in ('gesicht', 'auge', 'braue', 'haar'): z = int(z * FEIN[wer] if m.name != 'bart' else z)
            alt = m.V, m.mund if g == 'kopf' else None
            if m.name == 'aermel' or m.name == 'hosenbein' or m.name == 'halstuch' or m.name == 'helm': m.grobF = _gitter(m, wer)
            m = F.ausduennen(m, z) if z else m
            if g == 'kopf': m.mund_ = alt
            if m.art in STOFF: m.pinsel = getattr(m, 'pinsel', m.art); m.art = STOFF[m.art]
            if g[:3] in ('arm', 'bei') and m.art == 'metall': m.pinsel = 'metall'; m.art = 'leder'
            aus.append(m)
        T[g] = M.verdecktes_weg(aus)
        if g == 'kopf':
            from scipy.spatial import cKDTree
            for m in T[g]:
                V, D = m.mund_; m.mund = None if D is None else D[cKDTree(V).query(m.V)[1]]
    # ---- auf Größe: Scheitel (ohne Helm) auf m['groesse']
    g = T['kopf'][0]; zu = min(m.V[:, 2].min() for t in ('bein_l', 'bein_r') for m in T[t]); f = s.m['groesse'] / (g.V[:, 2].max() - zu)
    for t in T:
        for m in T[t]:
            m.V = (m.V - A(0, 0, zu)) * f
            if m.fein is not None: m.fein = ((m.fein[0] - A(0, 0, zu)) * f, *m.fein[1:])
            if getattr(m, 'mund', None) is not None: m.mund = m.mund * f
    um = lambda p: (np.asarray(p) - A(0, 0, zu)) * f
    return T, {k: um(p) for k, p in gel.items()}, {k: [um(p) for p in q] for k, q in Sk.items()}


from helden_teile import ellbogen as K_ell


def _gitter(m, wer):
    """Leichtere Raster als bei Funke: Ärmel, Hosenbein, Halstuch, Helm."""
    fein = wer == 'ruiz'; g = m.grobF
    if m.name == 'aermel': K.grobgitter(m, 150, 241, 15 if not fein else 10, 16 if not fein else 12)
    elif m.name == 'hosenbein': K.grobgitter(m, 168, 265, 14 if not fein else 12, 24 if not fein else 22)
    elif m.name == 'halstuch': K.grobgitter(m, 120, 121, 12 if not fein else 10, 12)
    else:                                                             # Helm: jede zweite Spalte, bei den anderen auch weniger Ringe
        return g if fein else _helmraster(m)
    return m.grobF


def _helmraster(m):
    nu = 384; n = len(m.V) // nu; I = np.arange(nu * n).reshape(nu, n)[::16]; alt = np.unique(m.grobF % n); alt = alt[[0, 2, 4, 6, 7, 8, 9, 10, 12, 14, 15, 17, 18]]; I = I[:, alt]; a, b = I, np.roll(I, -1, 0)
    q = np.stack([a[:, :-1], b[:, :-1], b[:, 1:], a[:, 1:]], -1).reshape(-1, 4); G = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; X = m.V[G]; return G if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * m.N[G].sum(1)).sum() > 0 else G[:, ::-1]


# ------------------------------------------------------------------------------------------------ Formen (Lage im Raum -> Lage in der Haltung)


def _biege(V, G, w, t):
    """Weiche Beuge um die x-Achse durch G: je Punkt der Anteil t (0..1) des Winkels w."""
    q = V - G; c, s = np.cos(w * t), np.sin(w * t); return np.stack([q[:, 0], q[:, 1] * c + q[:, 2] * s, -q[:, 1] * s + q[:, 2] * c], 1) + G


def beinform(V, S, huefte, knie, knoechel, weg=0.0):
    H, Kn, Fu = S; t = stufe(.075, -.075, V[:, 2] - Kn[2]); fu = stufe(.05, -.05, V[:, 2] - Fu[2]); r = np.radians
    P = _biege(V, Fu, r(knoechel), fu); P = _biege(P, Kn, r(knie), t); return _biege(P, H, r(huefte), np.ones(len(V)))


def armform(V, S, w=88):
    Sch, E, Wr = S[:3]; f = norm(Wr - Sch); t = stufe(-.07, .07, (V - E) @ f); return _biege(V, E, math.radians(w), t)


HOCKE = dict(bein_l=(80, -80, 0), bein_r=(6, -92, 58))                # links aufgestellt, rechts kniend


# ------------------------------------------------------------------------------------------------ nach Blender

def bauen(wer):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    T, gel, Sk = person(wer); KP = ('kopf',); nr = ALLE.index(wer); zahl = {g: sum(len(m.F) for m in T[g]) for g in T}; print(wer, sum(zahl.values()), zahl)
    if os.environ.get('HELD_TEILE'):
        for g in T:
            z = {}; [z.__setitem__(m.name, z.get(m.name, 0) + len(m.F)) for m in T[g]]; print('  ', g, z)
    alt = M.material; dreh = lambda P: np.asarray(P, float) * [-1, -1, 1]; O = {}
    for teile, gr, code, name in ((tuple(g for g in T if g not in KP), 1024 if wer != 'ruiz' else 1536, 'fffff%x' % (nr * 2), wer), (KP, 1024, 'fffff%x' % (nr * 2 + 1), wer + '_kopf')):
        b, n = M.blatt([m for g in teile for m in T[g]], gr, 28, 1.5, True); b.save('%s/wehr_%s.png' % (SCHMIER, name)); n.save('%s/wehr_%s_n.png' % (SCHMIER, name)); b, n = (bpy.data.images.load('%s/wehr_%s.png' % (SCHMIER, name + q)) for q in ('', '_n'))
        M.material = lambda art, farbe, bild=None, normal=None: _stoff(art, code, bild, normal)
        for g in teile:
            for m in T[g]: m.V = dreh(m.V); m.N = dreh(m.N); m.EN = None if m.EN is None else dreh(m.EN)
            O[g] = M.objekt(g, T[g], dreh(gel[g]), b, n); O[g + '_fern'] = _fern(O[g], dict(kopf=2000, rumpf=900).get(g, 300), _stoff('stoff', code, b, n), g)
    M.material = alt
    # Formen
    def form(o, name, V): o.shape_key_add(name='Basis') if not o.data.shape_keys else None; k = o.shape_key_add(name=name, from_mix=False); k.data.foreach_set('co', np.asarray(V, np.float32).ravel()); k.value = 0
    lage = lambda o: np.array([v.co[:] for v in o.data.vertices]) + np.array(o.location)
    for g in list(O):
        o = O[g]; kurz = g.replace('_fern', ''); zurueck = lambda V: dreh(V) - np.array(o.location)
        if kurz[:3] == 'bei':
            V = dreh(lage(o)); form(o, 'hocke', zurueck(beinform(V, Sk[kurz], *HOCKE[kurz]))); form(o, 'knie', zurueck(beinform(V, Sk[kurz], 8, -62, 14)))
        if kurz[:3] == 'arm': V = dreh(lage(o)); form(o, 'beuge', zurueck(armform(V, Sk[kurz])))
    D = np.concatenate([dreh(m.mund) if m.mund is not None else np.zeros((len(m.V), 3)) for m in T['kopf']]); form(O['kopf'], 'mund', np.array([v.co[:] for v in O['kopf'].data.vertices]) + D)
    # Baum
    w = bpy.data.objects.new(wer, None); bpy.context.scene.collection.objects.link(w); w['tief'] = round(min(beinform(dreh(lage(O[g])), Sk[g], *HOCKE[g])[:, 2].min() for g in HOCKE), 4)      # so weit sinkt der Körper beim Knien
    for n in 'lr':                                                    # Griff: Ort in der Faust, z zeigt den Stiel entlang (Daumenseite); griffb dasselbe bei gebeugtem Arm
        S_ = Sk['arm_' + n]; pts = np.array(S_[3:5])
        for nn, q in (('griff', pts), ('griffb', _biege(pts, S_[1], math.radians(88), np.ones(2)))):
            e = bpy.data.objects.new('%s_%s' % (nn, n), None); bpy.context.scene.collection.objects.link(e); d = norm(dreh(q[1] - q[0])); e.location = dreh(q[0])
            from mathutils import Vector
            e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = Vector(d).to_track_quat('Y', 'Z'); O['%s_%s' % (nn, n)] = e
    bpy.context.view_layer.update(); hat = dict(rumpf=w, bein_l=w, bein_r=w, kopf=O['rumpf'], arm_l=O['rumpf'], arm_r=O['rumpf'], griff_l=O['arm_l'], griff_r=O['arm_r'], griffb_l=O['arm_l'], griffb_r=O['arm_r'])
    for g, o in O.items(): _eltern(o, O[g[:-5]] if g.endswith('_fern') else hat[g])
    bpy.context.view_layer.update(); bpy.ops.wm.save_as_mainfile(filepath='%s/wehr_%s.blend' % (SCHMIER, wer)); return w


def _eltern(o, p): m = o.matrix_world.copy(); o.parent = p; o.matrix_parent_inverse = p.matrix_world.inverted(); o.matrix_world = m; bpy.context.view_layer.update(); l = o.matrix_local.copy(); o.matrix_parent_inverse.identity(); o.matrix_basis = l


def _stoff(art, code, bild, normal):
    n = '%s_%s' % (art, code); m = bpy.data.materials.get(n)
    if m: return m
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; t = N.new('ShaderNodeTexImage'); t.image = bild; L.new(t.outputs['Color'], b.inputs['Base Color'])
    t = N.new('ShaderNodeTexImage'); t.image = normal; normal.colorspace_settings.name = 'Non-Color'; k = N.new('ShaderNodeNormalMap'); L.new(t.outputs['Color'], k.inputs['Color']); L.new(k.outputs['Normal'], b.inputs['Normal']); return m


def _fern(o, ziel, stoff, g):
    """Leichtes Netz desselben Glieds: ausgedünnt, ein Stoff, gleiches Blatt."""
    f = o.copy(); f.data = o.data.copy(); bpy.context.scene.collection.objects.link(f); f.name = g + '_fern'; md = f.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, ziel / len(o.data.polygons))
    if g == 'kopf':                                                     # Gesicht zuletzt ausdünnen, der Helm verträgt es
        v = f.vertex_groups.new(name='w'); [v.add([p.index], .12 if p.co.y > .035 and p.co.z < .05 else 1, 'REPLACE') for p in f.data.vertices]; md.vertex_group = 'w'; md.vertex_group_factor = 1
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(f.evaluated_get(bpy.context.evaluated_depsgraph_get())); f.modifiers.clear(); f.data = me; me.materials.clear(); me.materials.append(stoff); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32)); me.update(); return f


# ------------------------------------------------------------------------------------------------ Axt der Mannschaft

def axt():
    """Schlichte rote Feuerwehraxt: Eschenstiel, Blatt mit blanker Schneide, Dorn. Ursprung am Griff, Stiel längs -z im Spiel (Kopf vorn)."""
    BL = [(-.012, .040), (.050, .034), (.110, .056), (.150, .078), (.165, .020), (.160, -.040), (.140, -.080), (.105, -.050), (.050, -.034), (-.012, -.040)]; DO = [(-.010, .034), (-.050, .024), (-.120, -.002), (-.150, -.020), (-.110, -.022), (-.050, -.028), (-.010, -.034)]
    # eigener Rahmen: x Schneide, y Stiel zum Kopf, z Dicke
    def kopf(p):
        d = np.minimum(KO.polyfeld(p[:, :2], BL), KO.polyfeld(p[:, :2], DO)); th = np.where(p[:, 0] > 0, .0150 - .0135 * stufe(.03, .160, p[:, 0]), .0140 - .0100 * stufe(-.02, -.14, p[:, 0])); d = smax(d, np.abs(p[:, 2]) - th, .003); return smin(d, quaderf(p, (0, 0, 0), (.046, .092, .038), .008), .005)
    k = feld(kopf, (-.17, -.10, -.03), (.18, .10, .03), .0030, name='axtkopf', art='metall', farbe='a82a26', ziel=300); k.pinsel = 'lack'
    def mal(T, c): x = T.Q[:, 0] + .006 * rausch(T.Q, 70, 2); c = np.where((x > .118)[:, None], M.hexf('b9bcc8'), c); c = np.where((np.abs(x - .118) < .0022)[:, None], M.hexf('3a2226'), c); c = mix(c, M.hexf('8f8a98') + 0 * c, stufe(-.095, -.110, x)); return mix(c, M.hexf('7c6a6c') + 0 * c, stufe(.38, .46, fbm(T.Q, 50, 4, 4)) * .8)
    k.mal = mal; l = .74
    s = glied([(0, .065, 0), (0, -.20, 0), (.010, -.45, 0), (-.006, .06 - l, 0)], lambda t, ph: np.sqrt((.0185 * np.cos(ph)) ** 2 + (.0140 * np.sin(ph)) ** 2) * (1 + .30 * stufe(.92, 1, t)), vorn=(1, 0, 0), nt=60, nu=24, name='stiel', art='leder', farbe='b0804e', ziel=130)
    s.mal = lambda T, c: K.russ(np.where(((T.Q[:, 2] < -.50) & (T.Q[:, 2] > -.72))[:, None], M.hexf('33303a'), c * (1 + .16 * rausch(T.Q * [6, 6, .5], 60, 3))[:, None]), T.Q, .25 + 0 * T.H, 5, 16)
    T = [F.ausduennen(m, m.ziel) for m in (k, s)]
    for m in T: P = lambda V: np.stack([V[:, 2], V[:, 1] + .36, -V[:, 0]], 1); m.V = P(m.V); m.N = P(m.N) - A(0, .36, 0); m.fein = (P(m.fein[0]), P(m.fein[1]) - A(0, .36, 0), *m.fein[2:]); m.R0 = None      # Griff 36 cm unter dem Kopf, Schneide nach unten
    b, n = M.blatt(T, 256, 24, 2, True); b.save(SCHMIER + '/wehr_axt.png'); n.save(SCHMIER + '/wehr_axt_n.png'); b, n = (bpy.data.images.load('%s/wehr_axt%s.png' % (SCHMIER, q)) for q in ('', '_n')); alt = M.material; M.material = lambda art, farbe, bild=None, normal=None: _stoff(art, 'fffff8', bild, normal)
    o = M.objekt('wehraxt', T, (0, 0, 0), b, n); M.material = alt; print('Axt', len(o.data.polygons)); return o


# ------------------------------------------------------------------------------------------------ Ausgabe

def ausgeben():
    from PIL import Image
    import io
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for wer in ALLE:
        with bpy.data.libraries.load('%s/wehr_%s.blend' % (SCHMIER, wer)) as (a, b): b.objects = a.objects
        for o in b.objects: bpy.context.scene.collection.objects.link(o); o.name = o.name.split('.')[0] + '@' + wer if o.name != wer else wer
    axt(); bpy.context.view_layer.update(); bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_animations=False, export_morph=True, export_morph_normal=True, export_materials='EXPORT', export_normals=True, export_texcoords=True, export_extras=True)
    d = open(ZIEL, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j, bin_ = json.loads(d[20:20 + n]), d[28 + n:]
    for k in j['nodes']: k['name'] = k['name'].split('@')[0]
    raus = b''; bild = {i['bufferView']: i for i in j['images']}
    for k, v in enumerate(j['bufferViews']):                         # Blätter als JPEG, Reliefs kleiner
        t = bin_[v.get('byteOffset', 0):][:v['byteLength']]
        if k in bild:
            b = Image.open(io.BytesIO(t)).convert('RGB'); n_ = bild[k]['name'].endswith('_n'); r = bild[k]['name'].startswith('wehr_ruiz')
            gr = min(b.width, (1024 if r else 512) if n_ else 1536 if bild[k]['name'] == 'wehr_ruiz' else 1024 if r or '_kopf' not in bild[k]['name'] else 768); b = b.resize((gr, gr), Image.LANCZOS) if gr != b.width else b
            s = io.BytesIO(); b.save(s, 'JPEG', quality=86, optimize=True); t = s.getvalue(); bild[k]['mimeType'] = 'image/jpeg'
        raus += b'\0' * (-len(raus) % 4); v['byteOffset'], v['byteLength'] = len(raus), len(t); raus += t
    raus += b'\0' * (-len(raus) % 4); j['buffers'][0]['byteLength'] = len(raus); t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    open(ZIEL, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(raus)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(raus), b'BIN\0') + raus); print('geschrieben', os.path.getsize(ZIEL), [m['name'] for m in j['materials']])


if __name__ == '__main__':
    namen = [a for a in sys.argv[1:] if a in ALLE]
    if namen or '+glb' not in sys.argv: [bauen(w) for w in namen or ALLE]
    if '+glb' in sys.argv: ausgeben()
