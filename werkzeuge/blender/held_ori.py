"""Ori (Ren Akiyama), der Buchbinder: hochwertige Figur für Heldenwahl, Menü und Mitspieler -> modelle/ori.glb

    KOERPER_DATEN=<anny/data/mpfb2> python3 held_ori.py <schritt> [n]
Schritte (jeder legt sein Ergebnis in $SCHMIER/ori ab, so lässt sich einzeln weiterarbeiten):
    koerper -> hose, hemd, mantelgrund (Stoffsimulation) -> mantel, kram, kopf (Bauteile) -> backen [2048] -> malen -> bauen
Bausteine: ori_leib (Körper, Haltung), held_stoff (Stoff, Origami-Felder), ori_kleid, ori_kram, ori_kopf, held_back (UV, Normal Map), ori_malen (Farben), held_skelett (Knochen, Gewichte, Mimik).
Ergebnis: ein Netz mit einem Material (Farbe, Normalen, Verdeckung/Rauheit/Metall), Skelett, fünf Mimikformen, dazu eine leichte Stufe für die Ferne.
"""
import os, sys, pickle, types, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from mathutils import Vector
from mathutils.kdtree import KDTree
from gemeinsam import leeren
from held_stoff import *

S = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'ori/'); os.makedirs(S, exist_ok=True)
MAT = ['papier', 'futter', 'rot', 'gold', 'messing', 'leder', 'leder2', 'hemd', 'stoff', 'hose', 'schuh', 'sohle', 'handschuh', 'seiten', 'haut', 'haar', 'weisshaar', 'auge']
lade = lambda n: (lambda d: (d['X'], d['F']))(np.load(S + 's_%s.npz' % n))
sichere = lambda n, x: pickle.dump([{k: v for k, v in t.__dict__.items() if k != 'naht'} for t in x], open(S + 't_%s.pkl' % n, 'wb'))
teile = lambda n: [types.SimpleNamespace(**d) for d in pickle.load(open(S + 't_%s.pkl' % n, 'rb'))]
HOCH = .082                                             # so viel höher sitzt die Hüfte als im Schnittmaß der Oberteile (1,05 m)
runter = lambda XF: (XF[0] - A(0, 0, HOCH), XF[1])
hoch = lambda XF: (XF[0] + A(0, 0, HOCH), XF[1])


def tief(f): import ori_kleid as O; return O.senke(f, HOCH)


def heben(te, d=HOCH):
    for t in te:
        t.P = t.P + A(0, 0, d)
        for k in ('leicht', 'felder'):
            if hasattr(t, k): setattr(t, k, (getattr(t, k)[0] + A(0, 0, d), getattr(t, k)[1]))
        t.gold = [np.asarray(g) + A(0, 0, d) for g in t.gold if len(g)]
    return te


mass = lambda: pickle.load(open(S + 'kopfmass.pkl', 'rb'))


def koerper():
    import ori_leib; k = ori_leib.koerper(); P, Q, T = k.fein('body', 1); W = k.gewichte_fein('body', 1); np.savez(S + 'koerper.npz', P=P, Q=Q, T=T, W=W, namen=k.namen, **{'j_' + n: v for n, v in k.ort.items()})
    w = k.maske_fein('mpfb_lips.jpg', stufen=2); X = k.fein('body', 2)[0]; g = X[:, 2] > 1.4; lid = [k.fein(n, 1)[0] for n in sorted(k.F) if 'eyelashes-2' in n]; np.savez(S + 'lippen.npz', P=X[g], w=w[g], lid=np.concatenate(lid))


def stoff(n):
    import ori_kleid as O; f = O.Figur(S + 'koerper.npz'); X, F = dict(hose=O.hose, hemd=lambda f: hoch(O.hemd(tief(f))), mantelgrund=lambda f: hoch(O.mantel_grund(tief(f), runter(lade('hemd')))))[n](f); np.savez(S + 's_%s.npz' % n, X=X, F=F)


def mantel():
    import ori_kleid as O, ori_mantel as N; sichere('mantel', heben(N.mantel(tief(O.Figur(S + 'koerper.npz')), runter(lade('hemd')), runter(lade('hose')))))


def kram():
    import ori_kram as O; f = O.Figur(S + 'koerper.npz'); J = f.J; ma = teile('mantel'); he, ho = runter(lade('hemd')), runter(lade('hose')); bahnen = heben([types.SimpleNamespace(P=t.P, T=t.T, gold=[]) for t in ma if t.name == 'bahn'], -HOCH); te = heben(O.hemd_teile(tief(f), he) + O.guertel(tief(f), he, ho, bahnen)) + O.haende(f) + O.stiefel(f) + O.beine(f, lade('hose'))
    te.append(O.klinge((J['index_02_r'] + J['thumb_03_r']) / 2 + A(0, .015, 0), (.10, -.92, -.30), (-1, 0, .25))); tu = next(t for t in ma if t.name == 'tuch2'); p = O.baum(tu.P, tu.T).ray_cast(Vector(J['upperarm_l'] + A(.045, -.005, .5)), Vector((0, 0, -1)))[0]
    te += O.kranich(np.array(p) + A(0, 0, .012), .135, -58)
    X, F = verfeinere(*lade('hose')); te.append(O.Teil('hose', *O.dick(X, F, .004, 'hose', 'hose'), budget=4200)); P, T = f.P, f.T; m = (P[T][:, :, 2].max(1) < .34) & (P[T][:, :, 2].min(1) > .12); u, i = np.unique(T[m], return_inverse=True); te.append(O.Teil('knoechel', P[u], i.reshape(-1, 3), 'haut', budget=300)); sichere('kram', te)


def kopf():
    import ori_leib, ori_kopf as O, ori_neukopf as N; k = ori_leib.koerper(); te, _, au, kn = O.kopf(k); te, au, kn = N.ersetze(te, au, k.R['head']); sichere('kopf', te); pickle.dump(dict(augen=au, knoten=kn, auge=k.punkt('joint-l-eye'), R=k.R['head'], ko=k.kopf['head'], o=k.ort['head'], ohr=k.ohr, mund=-.0812), open(S + 'kopfmass.pkl', 'wb'))


def backen(n=2048):
    import held_back as B; te = teile('mantel') + teile('kram') + teile('kopf'); h = mass()['o']
    for t in te:
        if t.name == 'gesicht': t.naht = lambda a, b: a[1] > h[1] + .03 and b[1] > h[1] + .03 and min(a[0], b[0]) <= h[0] <= max(a[0], b[0])      # Naht am Hinterkopf, unter dem Haar
    o, K, teil, _ = B.backe(te, MAT, n, offen=('hals',)); sichere('alle', te); np.savez(S + 'karten.npz', teil=teil, **K); bpy.ops.wm.save_as_mainfile(filepath=S + 'figur.blend')


def malen():
    import ori_malen as M; from PIL import Image
    D = np.load(S + 'karten.npz'); n = D['normal'].shape[0]; te = teile('alle'); ms = mass(); Li = np.load(S + 'lippen.npz'); ms['mitte'] = np.load(S + 'koerper.npz')['j_pelvis'] * A(1, 0, 0) + A(0, .012, 0); kd = KDTree(len(Li['P'])); [kd.insert(Vector(p), i) for i, p in enumerate(Li['P'])]; kd.balance(); w = Li['w']
    def lippen(X):
        o = np.zeros(len(X)); z = (X - ms['o']) @ ms['R'] + ms['ko']; e = ms['auge']
        for i in np.nonzero((z[:, 2] < e[2] - .05) & (z[:, 2] > e[2] - .11) & (np.abs(z[:, 0]) < .04) & (z[:, 1] < e[1] + .03))[0]: q = kd.find_n(Vector(X[i]), 3); a = np.array([1 / (x[2] + 1e-5) for x in q]); o[i] = (a * w[[x[1] for x in q]]).sum() / a.sum()
        return o
    ms['lippen'] = lippen; ms['lid'] = Li['lid']; D = dict(D); F, O, H, da = M.male(D, te, {m: i + 1 for i, m in enumerate(MAT)}, ms, n); N = M.normal_dazu(D['normal'], H, None, .16 * n / 2048); N[~da] = (.5, .5, 1)
    im = lambda a, p: Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + .5).astype('uint8')).save(S + p); im(F, 'farbe.png'); im(O, 'orm.png'); im(N, 'normal.png')


def bauen():
    import held_skelett as K; K.baue(S, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../modelle/ori.glb'), teile('alle'), mass(), ferne=.30)


if __name__ == '__main__':
    a = sys.argv[1]; t0 = time.time()
    if a not in ('bauen',): leeren()
    {'koerper': koerper, 'mantel': mantel, 'kram': kram, 'kopf': kopf, 'backen': lambda: backen(int(sys.argv[2]) if len(sys.argv) > 2 else 2048), 'malen': malen, 'bauen': bauen}.get(a, lambda: stoff(a))(); print(a, '%.0f s' % (time.time() - t0))
