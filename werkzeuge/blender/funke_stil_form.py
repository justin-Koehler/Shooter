"""Kopfform: Verformungen im Augenrahmen (Augenmitte y=-.07), x seitlich, z oben."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import funke_gesicht as G
from held_koerper import Koerper, A, norm

def ziele(alt=G.ziele):
    z = alt()
    z.update({'nose/nose-scale-vert-decr': 0, 'nose/nose-scale-vert-incr': .2, 'nose/nose-scale-depth-incr': .6, 'mouth/mouth-lowerlip-volume-decr': .3, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-lowerlip-volume-incr': 0, 'nose/nose-hump-incr': .5, 'nose/nose-point-up': 0, 'nose/nose-width2-incr': .2,
              'eyeSquintLeft': .25, 'eyeSquintRight': .15, 'eyeBlinkLeft': 0, 'eyeBlinkRight': 0, 'browDownLeft': .5, 'browOuterUpRight': .4, 'eyebrows/eyebrows-trans-forward': .8, 'chin/chin-height-decr': 0,
              'mouth/mouth-scale-horiz-incr': .8, 'head/head-oval': 0, 'head/head-square': .35, 'neck/neck-scale-horiz-incr': 0})
    for s in 'lr': z.update({'ears/%s-ear-scale-incr' % s: 1.0, 'ears/%s-ear-wing-incr' % s: .35, 'eyes/%s-eye-bag-decr' % s: .3, 'cheek/%s-cheek-volume-decr' % s: .65, 'eyes/%s-eye-scale-incr' % s: 0})
    return z

sm = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))
def bump(q, c, r): return np.exp(-(((q - A(*c)) / A(*r)) ** 2).sum(1))[:, None]

def seg(q, a, b):
    a, b = A(*a), A(*b); e = b - a; t = np.clip((q - a) @ e / (e @ e), 0, 1); return q - (a + t[:, None] * e), t

def warp(q):
    x = q[:, 0]; s = np.where(x >= 0, 1.0, -1.0); p = q.copy(); p[:, 0] = np.abs(x)
    def schub(c, r, d): p[:] += bump(p, c, r) * A(*d)
    # Untergesicht länger
    p[:, 2] -= .011 * sm(-.050, -.115, p[:, 2]) * sm(.055, -.040, p[:, 1])
    # Nase: lang, Spitze hängt, gerader harter Rücken
    schub((0, -.128, -.040), (.018, .022, .020), (0, -.011, -.021))
    schub((0, -.118, -.014), (.008, .022, .026), (0, -.0065, 0))
    schub((.016, -.110, -.040), (.009, .016, .011), (.003, -.002, -.006))
    # Jochbein hart, darunter eingefallen
    schub((.055, -.072, -.016), (.016, .022, .010), (.007, -.008, .001))
    schub((.043, -.078, -.056), (.017, .030, .017), (-.0042, .0034, 0))
    schub((.055, -.050, -.050), (.018, .026, .018), (-.0045, .001, 0))
    # Brauenwulst, tiefe Augenhöhle
    schub((.028, -.098, .020), (.024, .016, .007), (0, -.008, -.003))
    # Kinn: breit, vorgeschoben, eckig
    schub((.018, -.095, -.122), (.020, .024, .018), (.011, -.006, -.004))
    schub((0, -.100, -.118), (.020, .022, .018), (0, -.004, -.001))
    # Kieferecke unter dem Ohr und gerade Kante zum Kinn
    schub((.062, -.016, -.090), (.016, .022, .016), (.014, .002, -.012))
    schub((.052, -.050, -.103), (.016, .024, .013), (.008, 0, -.003))
    d, t = seg(p, (.064, -.010, -.092), (.022, -.092, -.126)); dl = np.linalg.norm(d, axis=1)
    p[:] += np.exp(-(dl / .010) ** 2)[:, None] * A(.0045, -.001, -.001)
    # darunter hart zurück: Unterschnitt, sichtbarer Hals
    kante = np.interp(p[:, 1], [-.105, -.092, -.010, .020, .060], [-.130, -.130, -.094, -.072, -.050])
    unter = sm(0, .014, kante - p[:, 2]); mitte = A(0, -.008, 0)
    r = np.hypot(p[:, 0], p[:, 1] - mitte[1]); ziel = np.interp(p[:, 2], [-.30, -.16, -.12, -.07], [.076, .062, .059, .062])
    f = 1 - unter * (1 - np.minimum(1, ziel / np.maximum(r, 1e-6)))
    p[:, 0] *= f; p[:, 1] = mitte[1] + (p[:, 1] - mitte[1]) * f
    # Adamsapfel
    schub((0, -.058, -.158), (.010, .014, .011), (0, -.006, 0))
    # Ohr etwas nach vorn und höher abstehend
    ohr = sm(.058, .072, p[:, 0]) * bump(p, (.085, .018, -.012), (.05, .030, .048))[:, 0]
    p[:, 1] -= .008 * np.clip(ohr * 1.4, 0, 1)
    p[:, 2] -= .10 * np.clip(p[:, 2] - .06, 0, None)          # Schädel flacher
    ohr2 = (sm(.060, .076, p[:, 0]) * bump(p, (.090, .012, -.012), (.05, .034, .050))[:, 0])[:, None]
    p += np.clip(ohr2 * 1.5, 0, 1) * (p - A(.074, .008, -.020)) * .20
    p[:, 0] *= s
    return p

def schnitze(k, alt=G.schnitze):
    alt(k)
    e = k.punkt('joint-l-eye'); o = A(0, e[1] - G.VOR, e[2])
    k.V = warp(k.V - o) + o

def anwenden():
    G.ziele = ziele
    G.kopf = lambda: (lambda k: (schnitze(k), k)[1])(Koerper(G.ziele(), 1.80, beine=1.08, kopf=1.17, augen=1.10))
    G._schlank = lambda q: q                      # der Hals wird in warp() geformt
