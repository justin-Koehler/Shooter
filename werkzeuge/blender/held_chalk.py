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


def kram():
    import chalk_kram as O; f = figur(); kl = teile('kleid'); X = lade('jacke'); ho = lade('hose'); he = lade('hemd'); jb = O.baum(*X); alle = lambda *t: O.baum(np.concatenate([q[0] for q in t]), np.concatenate([q[1] + sum(len(r[0]) for r in t[:i]) for i, q in enumerate(t)])); bv = alle(X, he, ho); J = f.J
    ru, c = O.rucksack(f, jb); te = O.kopfhoerer(f) + ru + O.taschen(f, bv, jb, c) + O.sneaker(f) + O.knoechel(f); ha = [t for t in O.haende(f) if not (t.name == 'stulpe' and 'handschuh' in t.mat)]
    for t in ha: t.mat = np.where(t.mat == 'leder', 'leder2', t.mat)
    # Waffe: Lauf in Richtung der Knöchel, Griff quer in der Handfläche
    k = [J[a + '_01_r'] for a in ('index', 'middle', 'ring', 'pinky')]; h = J['hand_r']; d = O.norm(np.mean(k, 0) - h); q = O.norm(k[0] - k[3]); q = O.norm(q - d * (q @ d)); r = np.cross(d, q); m = (h + np.mean(k, 0)) / 2; fi = np.mean([J[a + '_03_r'] for a in ('middle', 'ring', 'pinky')], 0); innen = np.sign((fi - m) @ r); ort = m + (np.mean(k, 0) - h) * .42 + r * innen * .030 + q * -.004
    wa = O.scribbler(ort, np.stack([r, d, q], 1), m=1.18); pickle.dump(dict(rucksack=c - O.A(0, .07, -.05), waffe=ort), open(S + 'kram.pkl', 'wb')); sichere('kram', te + ha + wa)


def kopf(stufen=2):
    import chalk_leib as L, chalk_kopf as O; k = L.koerper(); te, _, au = O.kopf(k, stufen); sichere('kopf', te); pickle.dump(dict(augen=au, auge=k.punkt('joint-l-eye'), R=k.R['head'], ko=k.kopf['head'], o=k.ort['head'], ohr=k.ohr, mund=-.0565), open(S + 'kopfmass.pkl', 'wb'))
    P = k.fein('body', 2)[0]; g = P[:, 2] > 1.4; np.savez(S + 'lippen.npz', P=P[g], w=k.maske_fein('mpfb_lips.jpg', stufen=2)[g], lid=np.concatenate([k.fein(n, 1)[0] for n in sorted(k.F) if 'eyelashes-2' in n]))


MAT = ('jacke jacke2 futter hemd hose hose2 bund metall gelb gelb2 pink tuerkis creme creme2 rucksack rucksack2 netz leder leder2 handschuh polster gurtdunkel marine marine2 gummi schwarz papier doodle klar tinte messer waffe waffe2 griff griff2 haut haar haar2 zahn gold auge').split()


def backen(n=2048):
    import held_back as B; te = teile('kleid') + teile('kram') + teile('kopf'); h = mass()['o']
    for t in te:
        if t.name == 'gesicht': t.naht = lambda a, b: a[1] > h[1] + .03 and b[1] > h[1] + .03 and min(a[0], b[0]) <= h[0] <= max(a[0], b[0])
    o, K, teil, _ = B.backe(te, MAT, n, offen=('bildflaeche',)); sichere('alle', te); np.savez(S + 'karten.npz', teil=teil, **K); bpy.ops.wm.save_as_mainfile(filepath=S + 'figur.blend')


def malen():
    import chalk_malen as M; from ori_malen import normal_dazu; from PIL import Image; from mathutils import Vector; from mathutils.kdtree import KDTree
    D = np.load(S + 'karten.npz'); D = {k: D[k] for k in D.files}; n = D['normal'].shape[0]; um = D['normal'][..., 2] < .55; D['objn'][um, :3] = 1 - D['objn'][um, :3]; D['normal'][um, :3] = (.5, .5, 1); ms = mass(); Li = np.load(S + 'lippen.npz'); kd = KDTree(len(Li['P'])); [kd.insert(Vector(p), i) for i, p in enumerate(Li['P'])]; kd.balance(); w = Li['w']
    def lippen(X):
        o = np.zeros(len(X)); z = (X - ms['o']) @ ms['R'] + ms['ko']; e = ms['auge']
        for i in np.nonzero((z[:, 2] < e[2] - .04) & (z[:, 2] > e[2] - .09) & (np.abs(z[:, 0]) < .05) & (z[:, 1] < e[1] + .03))[0]: q = kd.find_n(Vector(X[i]), 3); a = np.array([1 / (x[2] + 1e-5) for x in q]); o[i] = (a * w[[x[1] for x in q]]).sum() / a.sum()
        return o
    ms['lippen'] = lippen; ms['lid'] = Li['lid']; F, O, H, da = M.male(D, teile('alle'), {m: i + 1 for i, m in enumerate(MAT)}, ms, n, figur()); N = normal_dazu(D['normal'], H, None, .16 * n / 2048); from scipy.ndimage import distance_transform_edt as nah; i = nah(~da, return_distances=False, return_indices=True); F, O, N = F[i[0], i[1]], O[i[0], i[1]], N[i[0], i[1]]      # Lücken der Backstube und Ränder mit der nächsten Farbe füllen
    im = lambda a, p: Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + .5).astype('uint8')).save(S + p); im(F, 'farbe.png'); im(O, 'orm.png'); im(N, 'normal.png')


def bauen():
    t = teile('alle')
    for x in t:   # nur die Ausdrücke, die quelle/chalkleben.js zeigt; der Rest bleibt in chalk_kopf.MIMIK
        if x.name == 'gesicht': x.formen = {n: x.formen[n] for n in ('blinzeln', 'grinsen', 'kampfgrinsen')}
    import held_skelett as K; m = mass(); kr = pickle.load(open(S + 'kram.pkl', 'rb')); locke = (m['auge'] * A(0, 1, 1) + A(.030, -.01, .100) - m['ko']) @ m['R'].T + m['o']
    K.baue(S, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../modelle/chalk.glb'), t, m, dict(rucksack=('brust', kr['rucksack']), waffe=('hand_r', kr['waffe']), locke=('kopf', locke), auge_l=('kopf', m['augen']['l'][0]), auge_r=('kopf', m['augen']['r'][0])), .22)


if __name__ == '__main__':
    a = sys.argv[1]; t0 = time.time()
    if a != 'bauen': leeren()
    {'koerper': koerper, 'kleid': kleid, 'kopf': kopf, 'kram': kram, 'malen': malen, 'bauen': bauen, 'backen': lambda: backen(int(sys.argv[2]) if len(sys.argv) > 2 else 2048)}.get(a, lambda: stoff(a))(); print(a, '%.0f s' % (time.time() - t0))
