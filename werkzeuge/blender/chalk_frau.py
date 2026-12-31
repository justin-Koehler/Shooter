"""Entwurf Chalk als Frau: weiblicher Körper unter Chalks heutiger Kleidung. Nichts davon geht ins Spiel.

    KOERPER_DATEN=<anny/data/mpfb2> SCHMIER=/tmp/frau python3 chalk_frau.py <schritt wie held_chalk.py>
"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chalk_leib as L

_alt = L.ziele
HOEHE = 1.72


def ziele():
    z = {k: v for k, v in _alt().items() if 'universal-male' not in k and 'male-young' not in k}
    for k in ('torso/torso-vshape-incr', 'torso/measure-shoulder-dist-incr', 'hip/hip-scale-horiz-decr'): z.pop(k)
    b = L.MA + 'universal-female-young-'
    z.update({b + 'averagemuscle-minweight': .45, b + 'averagemuscle-averageweight': .30, b + 'maxmuscle-minweight': .25,
              L.MA + 'african-female-young': .40, L.MA + 'caucasian-female-young': .60,
              'torso/measure-shoulder-dist-decr': .15, 'torso/measure-waist-circ-decr': .55, 'hip/hip-scale-horiz-incr': .25,
              'neck/neck-scale-horiz-decr': .7, 'chin/chin-prominent-incr': .2, 'chin/chin-bones-incr': .2})
    for s in 'lr':
        z.update({'hands/%s-hand-scale-incr' % s: .35, 'feet/%s-foot-scale-incr' % s: .25, 'arms/%s-lowerarm-muscle-incr' % s: .25, 'arms/%s-upperarm-shoulder-muscle-incr' % s: 0})
    return z


L.ziele = ziele


def schnitze(k):      # das alte Gesicht wird durch den gemalten Kopf ersetzt, also nicht nachformen
    k.mundz = L.MUND; k.ring = L.np.full(len(k.V), 99)


L.schnitze = schnitze
_K = L.Koerper
L.Koerper = lambda z, h, **kw: _K(z, HOEHE, **kw)

import held_chalk as H

# Stoff weich statt in ebenen Facetten: rundere Falten, mehr Dreiecke für Jacke und Hose, zweiter Schultergurt
import chalk_kleid as KL, chalk_kram as KR
KL.facette = lambda X, F, ziel, weichheit=2, st=1.: KL.glaette(X, F, 5, .5)
_falten = KL.zellfalten
KL.zellfalten = lambda X, F, mass, tiefe, saat, wo=1.: KL.glaette(_falten(X, F, mass, tiefe * (1.15 if saat == 9 else .75), saat, wo), F, 7, .5)   # saat 9 = Jacke: größere Falten
_jacke = KL.jackenteile


def jackenteile(f, ja, he):
    te, x = _jacke(f, ja, he)
    for t in te:
        if t.name == 'kragen':                      # der Kragen steht links höher
            z0 = t.P[:, 2].min(); li = t.P[:, 0] > f.J['neck_01'][0]; t.P[:, 2] = z0 + (t.P[:, 2] - z0) * KL.np.where(li, 1.18, .82)
    return te, x


KL.jackenteile = jackenteile
H.SPAR.update(jacke=.85, hose=.85, kragen=1., bund=.8, hemd=.5)
_taschen = KR.taschen


def taschen(f, bvh, jb, sch):
    g, _ = KR.gurt(bvh, KR.A(f.J['upperarm_r'][0] + .085, .020, 1.400), (-.10, 0, 1), (0, -1, 0), -40, 128, .046, .009, 'gurtdunkel', 60, .012, 'brust', 420)
    return _taschen(f, bvh, jb, sch) + [g]


KR.taschen = taschen

if __name__ == '__main__':
    a = sys.argv[1]; t0 = time.time(); H.leeren()
    {'koerper': H.koerper, 'kleid': H.kleid, 'kopf': H.kopf, 'kram': H.kram, 'malen': H.malen, 'backen': lambda: H.backen(2048)}.get(a, lambda: H.stoff(a))(); print(a, '%.0f s' % (time.time() - t0))
