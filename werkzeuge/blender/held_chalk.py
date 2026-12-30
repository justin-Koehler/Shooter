"""Chalk (Mateo Rivera): hochwertige Figur für Heldenwahl, Menü und Mitspieler.

    KOERPER_DATEN=<anny/data/mpfb2> python3 held_chalk.py <schritt> [n]
Schritte: koerper -> hose, hemd, jacke (Stoffsimulation) -> kleid, kram, kopf (Bauteile) -> backen [2048] -> malen -> bauen. Ablage: $SCHMIER/chalk3.
"""
import os, sys, pickle, types, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from gemeinsam import leeren
from held_stoff import *

S = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'chalk3/'); os.makedirs(S, exist_ok=True)
lade = lambda n: (lambda d: (d['X'], d['F']))(np.load(S + 's_%s.npz' % n))
sichere = lambda n, x: pickle.dump([{k: v for k, v in t.__dict__.items() if k != 'naht'} for t in x], open(S + 't_%s.pkl' % n, 'wb'))
teile = lambda n: [types.SimpleNamespace(**d) for d in pickle.load(open(S + 't_%s.pkl' % n, 'rb'))]
mass = lambda: pickle.load(open(S + 'kopfmass.pkl', 'rb'))


def figur(): import chalk_kleid as O; return O.Figur(S + 'koerper.npz')


def koerper():
    import chalk_leib as L; k = L.koerper(); P, Q, T = k.fein('body', 1); np.savez(S + 'koerper.npz', P=P, Q=Q, T=T, W=k.gewichte_fein('body', 1), namen=k.namen, **{'j_' + n: v for n, v in k.ort.items()})


def stoff(n):
    import chalk_kleid as O; X, F = dict(hose=O.hose, hemd=lambda f: O.hemd(f, lade('hose')), jacke=lambda f: O.jacke_grund(f, lade('hemd')))[n](figur()); np.savez(S + 's_%s.npz' % n, X=X, F=F)


def kleid():
    import chalk_kleid as O; f = figur(); te = O.hosenteile(f, lade('hose')); X, F = verfeinere(*lade('hemd')); te.append(O.Teil('hemd', *O.dick(X, F, .004, 'hemd', 'hemd'), budget=2600)); j, _ = O.jackenteile(f, lade('jacke'), lade('hemd')); sichere('kleid', te + j)


def kopf(stufen=2):
    import chalk_leib as L, chalk_kopf as O; k = L.koerper(); te, _, au = O.kopf(k, stufen); sichere('kopf', te); pickle.dump(dict(augen=au, auge=k.punkt('joint-l-eye'), R=k.R['head'], ko=k.kopf['head'], o=k.ort['head'], ohr=k.ohr), open(S + 'kopfmass.pkl', 'wb'))


if __name__ == '__main__':
    a = sys.argv[1]; t0 = time.time()
    if a != 'bauen': leeren()
    {'koerper': koerper, 'kleid': kleid, 'kopf': kopf}.get(a, lambda: stoff(a))(); print(a, '%.0f s' % (time.time() - t0))
