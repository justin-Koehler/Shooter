"""Grauer Kopf ohne Haare aus mehreren Winkeln: python3 ori_ton.py ausgabeordner [alle]"""
import sys
from ori_form import *

aus = sys.argv[1]; os.makedirs(aus, exist_ok=True)
V, T = kopf(); np.savez(os.path.join(aus, 'netz.npz'), v=V, t=T)
grau = lambda v: np.full(v.shape, .60)
teile = {'haut': (V, T, grau(V), 'haut'), **augen(('555555', '6a6a6a', '333333'), 'a4a4a4')}


def neigen(grad):
    a = np.radians(grad); R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); m = A(0, 5, -3)
    return {n: ((v - m) @ R.T + m, t, c, w) for n, (v, t, c, w) in teile.items()}


zeige(teile, {'ton-vorn': 0, 'ton-links': 90, 'ton-schraeg': 35}, aus, brenn=2400, hoehe=-2.4, proben=24)
if 'alle' in sys.argv:
    zeige(teile, {'ton-rechts': -90, 'ton-hinten': 180}, aus, brenn=2400, hoehe=-2.4, proben=16)
    zeige(neigen(25), {'ton-oben': 25}, aus, brenn=2400, hoehe=-2.4, proben=16); zeige(neigen(-25), {'ton-unten': 25}, aus, brenn=2400, hoehe=-2.4, proben=16)
