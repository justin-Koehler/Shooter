"""Oris bemalter Kopf (kopf_ori_farbe.py) fürs Spiel: ersetzt den Kopf in modelle/ori.glb. Beliebig oft aufrufbar.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_ori_spiel.py ordner [ziel.glb]     danach npm run bauen
Nimmt ordner/kopf.npz und ordner/farbe.npz aus kopf_ori_farbe.py.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_spiel import *
from kopf_malen import auge
from kopf_ori_farbe import AUGE
from kopf_ori import ZIELE

falz = lambda f, m=64: (lambda k: [0, k // 2, k, (k + m // 2) // 2, m // 2, m - (k + m // 2) // 2, m - k, m - k // 2, m])(round(np.arccos(f) / 2 / np.pi * m))      # Seiten eines Papierbands: Kanten und Falz
STRAEHNEN = [('strang', 48, 44, 10, 7), ('bueschel', 48, 44, 11, 8), ('haarband', 90, 44, 17, 5, {'platz': .7, 'fern': (9, 4)}),
             ('weiss1', 80, 64, 16, falz(.25), {'platz': 2.2, 'fern': (12, 6)}), ('weiss2', 48, 64, 11, falz(0), {'platz': 1.2}), ('klammern', 48, 44, 4, 6, {'platz': .6, 'fern': (2, 4)})]
MIMIK = {'laecheln': [('mouthSmileLeft', .8), ('mouthSmileRight', .65), ('cheekSquintLeft', .4), ('cheekSquintRight', .4)], 'staunen': [('browInnerUp', .8), ('browOuterUpLeft', .8), ('browOuterUpRight', .8)]}
GLB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'ori.glb')
LAGE = dict(mitte=(-.0077, 1.903, .150), gier=0., nick=0., roll=0., s=.0100)          # Augenmitte in der stehenden Figur (m), Drehung (Grad), Meter je cm
KOPF = ('kopf', 'knoten', 'locke', 'auge_l', 'auge_r')
NASE = (1., -3.2, -4.25), .7


def lade(ordner):
    d = dict(np.load(ordner + '/kopf.npz')); E = np.load(ordner + '/farbe.npz'); T = {}
    for a in E.files: n, b = a.rsplit('_', 1); T.setdefault(n, {})[b] = E[a]
    def teile(name, *neu):                                                  # ein Teil in Strähnen gleicher Maße zerlegen: neu = (Name, Punkte)
        t = T.pop(name); o = 0
        for n, k in neu: g = (t['F'] >= o).all(1) & (t['F'] < o + k).all(1); T[n] = dict(V=t['V'][o:o + k], F=t['F'][g] - o, C=t['C'][o:o + k], rau=t['rau'][o:o + k]); o += k
        assert o == len(t['V'])
    teile('zopf', ('bueschel', 11 * 2114), ('haarband', 2 * 3962)); teile('weiss', ('weiss1', 5122), ('weiss2', 3 * 3074)); return d, T


def lippen_zu(d, T, rest=.3):
    """Die Skulptur lässt zwischen den Lippen 1,5 mm offen; davor standen dunkle Flächen, jetzt Zähne. Spalt auf den Anteil rest schließen, in Skulptur und Grundnetz gleich."""
    q = haut(d, T, ['schale', 'brauen'], [], -34., schulter=14.); R = q['V'][mundgrund(q)[2]]; x = R[:, 0]; p = np.polyfit(x, R[:, 2], 4); o = R[:, 2] > np.polyval(p, x)
    X = np.linspace(x.min(), x.max(), 41); zo, zu = [(lambda k: np.interp(X, x[i][k], R[i, 2][k]))(np.argsort(x[i])) for i in (o, ~o)]; zo, zu = [uniform_filter1d(z, 5, mode='nearest') for z in (zo, zu)]
    def schliesse(V):
        V = V.astype(float).copy(); m, g = np.interp(V[:, 0], X, (zo + zu) / 2), np.interp(V[:, 0], X, np.maximum(zo - zu, 0)); h = V[:, 2] - m
        V[:, 2] -= np.clip(h / .04, -1, 1) * g / 2 * (1 - rest) * np.exp(-(h / .4) ** 2) * stufe(x.max() + .15, x.max() - .15, np.abs(V[:, 0] - (x.max() + x.min()) / 2)) * stufe(1, 0, V[:, 1]); return V
    d['V'] = schliesse(d['V']); T['haut']['V'] = schliesse(T['haut']['V'])


def nachform(q, F_):
    """Oris glatte Haut zeigt jede Stauchung: Brauen und Lächeln weicher auslaufen lassen. Die Lidkante bleibt, wie sie ist."""
    from kopf_mimik import ruhig
    V = q['V']; a = np.min([np.linalg.norm(V - q_, axis=1) for q_ in MITTEN], 0); w = .5 * stufe(1.5, 2.1, a) * stufe(-4, -2, V[:, 2])
    for n in ('braue_tief', 'braue_druck'): F_[n] = 1.15 * ruhig(q, F_[n], 30, w)
    mund_ = np.linalg.norm(V - [0, -2, -7.2], axis=1)
    for n in ('laecheln_l', 'laecheln_r', 'laecheln', 'falte', 'wange'): F_[n] = ruhig(q, F_[n], 30, .5 * stufe(2.4, 3.2, mund_) * stufe(1.5, 2.4, a))


def roh(g, a, n=1):
    a = g.j['accessors'][a]; dt = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; return np.frombuffer(g.teile[a['bufferView']], dt, a['count'] * n, a.get('byteOffset', 0)).reshape(-1, n)


def alter_kopf_weg(g, netz_):
    """Aus einem Netz der Figur alles entfernen, was fest am Kopf hängt (Gesicht, Haar, Augen), samt dessen Mimik. Beim zweiten Mal ändert sich nichts."""
    p = netz_['primitives'][0]; at = p['attributes']; J = [g.j['nodes'][i]['name'] for i in g.j['skins'][0]['joints']]; V = g.lies(at['POSITION']); T = roh(g, p['indices']).reshape(-1, 3).astype(int)
    an = np.where(np.isin(np.array(J)[roh(g, at['JOINTS_0'], 4)], KOPF), roh(g, at['WEIGHTS_0'], 4), 0).sum(1); c = inseln_(V, T)
    m = np.zeros(c.max() + 1); np.maximum.at(m, c, an); weg = m > .9; T_ = T[~weg[c[T[:, 0]]]]; print(netz_['name'], 'alter Kopf:', len(T) - len(T_), 'Dreiecke weg')
    p.pop('targets', None); netz_.pop('weights', None); netz_.pop('extras', None)
    if len(T_) == len(T): return
    u, neu = np.unique(T_, return_inverse=True); p['indices'] = g.feld(neu.ravel().astype('<u4'), 'SCALAR', 5125)
    for k, (w, ct) in {'POSITION': (3, 5126), 'NORMAL': (3, 5126), 'TEXCOORD_0': (2, 5126), 'JOINTS_0': (4, 5121), 'WEIGHTS_0': (4, 5126)}.items(): at[k] = g.feld(roh(g, at[k], w)[u], 'VEC%d' % w, ct)


class Brust:
    """Die Haut im offenen Kragen, wie sie in der Figur liegt: der neue Hals läuft auf ihr aus (sie bleibt verdeckt darunter) und bewegt sich dort wie sie. Ort in cm des Kopfs."""
    def __init__(self, g):
        p = next(m for m in g.j['meshes'] if m['name'] == 'leicht0')['primitives'][0]; at = p['attributes']; self.J = [g.j['nodes'][i]['name'] for i in g.j['skins'][0]['joints']]; V = g.lies(at['POSITION']); T = roh(g, p['indices']).reshape(-1, 3).astype(int)
        c = inseln_(V, T); W = np.zeros((len(V), len(self.J))); np.add.at(W, (np.arange(len(V))[:, None], roh(g, at['JOINTS_0'], 4).astype(int)), roh(g, at['WEIGHTS_0'], 4)); n = np.bincount(c)
        k = np.argmax(np.bincount(c, W[:, self.J.index('hals')]) / n * (n > 150) * (np.bincount(c, W[:, self.J.index('kopf')]) / n < .5)); i = np.where(c == k)[0]; nr = np.full(len(V), -1); nr[i] = np.arange(len(i)); self.T = nr[T[c[T[:, 0]] == k]]; self.W = W[i]
        q = (V[i] - LAGE['mitte']) / LAGE['s']; self.V = np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1); print('Brust', len(self.T), 'Dreiecke', self.V.min(0).round(1), self.V.max(0).round(1))

    def anteil(self, V): return stufe(-12.5, -16.5, V[:, 2]) * stufe(9, 6, V[:, 1])

    def leg(self, z, hoch=.12):
        """Netz z unten auf die Brust legen, hoch cm darüber; was daneben liegt, fällt weg."""
        V = z['V'].copy(); k = 1 - .07 * stufe(-11.8, -15.2, V[:, 2]) * (1 - self.anteil(V)); V[:, 0] *= k; V[:, 1] = 9 + (V[:, 1] - 9) * k
        w = self.anteil(z['V']); i = np.where(w > 0)[0]; o = V[i] * [1, 0, 1] - [0, 40, 0]; d = strahl(baum(self.V, self.T), o, np.tile([0., 1, 0], (len(i), 1)), 80)[0]; e, n = cKDTree(self.V[:, [0, 2]]).query(z['V'][i][:, [0, 2]]); nah = ~np.isfinite(d) & (e < 3); d[nah] = self.V[n[nah], 1] + 40; ok = np.isfinite(d); j = i[ok]; V[j, 1] = V[j, 1] * (1 - w[j]) + (d[ok] - 40 - hoch) * w[j]
        weg = (V[:, 2] < -15.5); weg[j] = False; T = z['T'][~weg[z['T']].any(1)]; u, t = np.unique(T, return_inverse=True); T = t.reshape(-1, 3); aus = {k_: v[u] for k_, v in z.items() if k_ not in ('V', 'T', 'formen')} | dict(V=V[u], T=T, formen={n: (a[u], b[u]) for n, (a, b) in z.get('formen', {}).items()})
        e = np.unique(np.round(aus['V'], 4), axis=0, return_inverse=True)[1].ravel(); N = normalen(aus['V'][np.unique(e, return_index=True)[1]], e[T])[e]; m = stufe(-11, -13, z['V'][u][:, 2])[:, None]; aus['N'] = norm(aus['N'] * (1 - m) + N * m); aus['brust'] = self.anteil(z['V'])[u]; return aus


def inseln_(V, T):
    """Nummer des zusammenhängenden Teils je Punkt."""
    import scipy.sparse as sp, scipy.sparse.csgraph as cs
    i = np.unique(np.round(V, 5), axis=0, return_inverse=True)[1].ravel(); t = i[T]; n = i.max() + 1; return cs.connected_components(sp.coo_matrix((np.ones(t.size), (t.ravel(), np.roll(t, -1, 1).ravel())), (n, n)))[1][i]


def gewichte(z, brust):
    """Gewichte je Punkt des Netzes z: (Punkte, Knochen in der Reihenfolge des Skeletts). Der Hals geht weich in die Brust über, Zopf und weiße Strähne schwingen an eigenen Knochen."""
    V = z['V']; G = np.zeros((len(V), len(brust.J))); k = {n: brust.J.index(n) for n in ('kopf', 'hals', 'brust', 'knoten', 'locke')}
    if 'teil' in z:
        zopf = np.isin(z['teil'], ('bueschel', 'haarband')) * 1.; weiss = np.char.startswith(z['teil'].astype(str), 'weiss') * stufe(5, -4, V[:, 2]); G[:, k['knoten']], G[:, k['locke']], G[:, k['kopf']] = zopf, weiss, 1 - zopf - weiss; return G
    G[:, k['kopf']] = a = stufe(-11.5, -6.5, V[:, 2] - .35 * (V[:, 1] - 4)); b = stufe(-12.5, -17, V[:, 2]); G[:, k['hals']], G[:, k['brust']] = (1 - a) * (1 - b), (1 - a) * b
    d, i = cKDTree(brust.V).query(V, k=4); w = 1 / (d + .05); w /= w.sum(1, keepdims=True); B = np.einsum('ij,ijk->ik', w, brust.W[i]); m = z.get('brust', np.zeros(len(V)))[:, None]; return G * (1 - m) + B * m


def brust_zurueck(g, netz_, tief=.0035):
    """Die grobe Brusthaut des leichten Körpers unter dem neuen Hals tief m nach innen: auf Kartoffel sitzt aus der Nähe der feine Hals darauf, sonst stoßen einzelne Ecken als helle Splitter durch."""
    p = netz_['primitives'][0]; at = p['attributes']; J = [g.j['nodes'][i]['name'] for i in g.j['skins'][0]['joints']]; V = g.lies(at['POSITION']).copy(); T = roh(g, p['indices']).reshape(-1, 3).astype(int); c = inseln_(V, T)
    h = next(m for m in g.j['meshes'] if m['name'] == 'kopfnah')['primitives'][0]; H = g.lies(h['attributes']['POSITION']); d, i = cKDTree(H).query(V); N = g.lies(h['attributes']['NORMAL'])[i]; tiefe = ((H[i] - V) * N).sum(1)
    hals = np.where(roh(g, at['JOINTS_0'], 4) == J.index('hals'), roh(g, at['WEIGHTS_0'], 4), 0).sum(1); n = np.bincount(c); k = np.argmax(np.bincount(c, hals) / n * (n > 40) * (np.bincount(c, d) / n < .03)); m = (c == k) & (d < .02) & (tiefe < tief)
    V[m] -= N[m] * (tief - tiefe[m])[:, None]; at['POSITION'] = g.feld(V.astype('<f4'), 'VEC3'); print('Brust', (c == k).sum(), 'Punkte, zurück:', m.sum())


if __name__ == '__main__':
    t0 = time.time(); ordner = sys.argv[1]; d, T = lade(ordner); lippen_zu(d, T); MITTEN = [d['auge'] * [s, 1, 1] for s in (1, -1)]; r = float(d['augr']) * 1.02
    K = kopf(d, T, {n: auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE, mit_iris=False)[0] for s, n in ((1, 'l'), (-1, 'r'))}, nase=NASE, gr_haar=1536, schalen=('schale', 'brauen'), straehnen_=STRAEHNEN, decke=(), spalten=3, mimik=MIMIK, ferne=2600, unten=-34., schulter=14., gesicht=ZIELE, zaehne=((0, .2, .1), (0, .25, -.06)), nachform=nachform)
    for z in ('haut', 'haut_fern'): K[z]['formen'] = K[z].get('formen', {})
    g = Glb(ziel := sys.argv[2] if len(sys.argv) > 2 else GLB); brust = Brust(g); nah, fern = (next(m for m in g.j['meshes'] if m['name'] == n) for n in ('leicht0', 'leicht0.001')); alter_kopf_weg(g, nah); alter_kopf_weg(g, fern)
    for z in ('haut', 'haut_fern'): K[z] = brust.leg(K[z], .12 if z == 'haut' else .4)
    blatt = lambda n, B: [g.bild(n + e, b) for e, b in zip(('', '_n', '_r'), B.bilder())]; hb, sb = blatt('ori_gesicht', K['blatt']), blatt('ori_haar', K['blatt_haar']); haut, auge_, haar = g.stoff('haut_fffffa', hb), g.stoff('auge_fffffa', hb), g.stoff('haar_fffffa', sb)
    s = LAGE['s']; me = spielmass(d['auge'][None], s)[0]; ort = np.array(LAGE['mitte']); formen = list(K['haut']['formen']); t = {k: AUGE[k] for k in ('weiss', 'rand', 'tief', 'mitte', 'hell', 'kranz')}
    extras = {'kopf': {'wer': 'ori', 'formen': formen, 'lage': [*LAGE['mitte'], 0, 0, 0, 1], 'auge': [round(float(v), 5) for v in me], 'r': round(r * s, 5), 'iris': .385, 'pupille': .15, 'senk': 4., 'toene': t}}
    wurzel = g.j['nodes'][g.knoten('held_ori')]
    for name, z, stoff in (('kopfnah', 'haut', haut), ('augen', 'auge', auge_), ('haarnah', 'haar', haar), ('kopffern', 'haut_fern', haut), ('haarfern', 'haar_fern', haar)):
        q = K[z]; w = {'kopf': np.ones(len(q['V']))} if z == 'auge' else {n: a for n, a in zip(brust.J, gewichte(q, brust).T) if a.any()}
        m = {'name': name, 'primitives': [g.netz(name, q, stoff, s, ort, w)]}; n = {'name': name, 'mesh': len(g.j['meshes']), 'skin': 0}
        if name == 'kopfnah': m['extras'] = {'targetNames': formen}; n['extras'] = extras
        g.j['meshes'].append(m); i = g.knoten(name)
        if i is None: i = len(g.j['nodes']); g.j['nodes'].append({}); wurzel['children'].append(i)
        g.j['nodes'][i] = n
    brust_zurueck(g, fern); g.schreibe(ziel); print(round(time.time() - t0), 's')
