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

falz = lambda f, m=64: (lambda k: [0, k // 2, k, (k + m // 2) // 2, m // 2, m - (k + m // 2) // 2, m - k, m - k // 2, m])(round(np.arccos(f) / 2 / np.pi * m))      # Seiten eines Papierbands: Kanten und Falz
STRAEHNEN = [('strang', 48, 44, 10, 7), ('bueschel', 48, 44, 11, 8), ('haarband', 90, 44, 17, 5, {'platz': .7, 'fern': (9, 4)}),
             ('weiss1', 80, 64, 16, falz(.25), {'platz': 2.2, 'fern': (8, 4)}), ('weiss2', 48, 64, 11, falz(0), {'platz': 1.2}), ('klammern', 48, 44, 4, 6, {'platz': .6, 'fern': (2, 4)})]
MIMIK = {'laecheln': [('mouthSmileLeft', 1.), ('mouthSmileRight', .8), ('cheekSquintLeft', .5), ('cheekSquintRight', .5)], 'staunen': [('browInnerUp', .8), ('browOuterUpLeft', .8), ('browOuterUpRight', .8)]}
NASE = (1., -3.2, -4.25), .7


def lade(ordner):
    d = dict(np.load(ordner + '/kopf.npz')); E = np.load(ordner + '/farbe.npz'); T = {}
    for a in E.files: n, b = a.rsplit('_', 1); T.setdefault(n, {})[b] = E[a]
    def teile(name, *neu):                                                  # ein Teil in Strähnen gleicher Maße zerlegen: neu = (Name, Punkte)
        t = T.pop(name); o = 0
        for n, k in neu: g = (t['F'] >= o).all(1) & (t['F'] < o + k).all(1); T[n] = dict(V=t['V'][o:o + k], F=t['F'][g] - o, C=t['C'][o:o + k], rau=t['rau'][o:o + k]); o += k
        assert o == len(t['V'])
    teile('zopf', ('bueschel', 11 * 2114), ('haarband', 2 * 3962)); teile('weiss', ('weiss1', 5122), ('weiss2', 3 * 3074)); return d, T


if __name__ == '__main__':
    t0 = time.time(); ordner = sys.argv[1]; d, T = lade(ordner); r = float(d['augr']) * 1.02
    K = kopf(d, T, {n: auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE, mit_iris=False)[0] for s, n in ((1, 'l'), (-1, 'r'))}, nase=NASE, gr_haar=1536, schalen=('schale', 'brauen'), straehnen_=STRAEHNEN, decke=(), spalten=3, mimik=MIMIK, ferne=2200)
    import pickle; pickle.dump({k: v for k, v in K.items() if 'blatt' not in k} | {k: K[k].bilder() for k in ('blatt', 'blatt_haar')}, open('/tmp/k/K.pkl', 'wb')); print(round(time.time() - t0), 's')
