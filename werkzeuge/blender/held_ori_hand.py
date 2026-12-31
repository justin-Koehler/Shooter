"""Oris rechte Hand für die Ich-Sicht -> modelle/ori_hand.glb (links wird sie im Spiel gespiegelt).

Aufruf:  KOERPER_DATEN=<anny/data/mpfb2> python3 held_ori_hand.py [+glb] [+bild]
Eine Form je Haltung (Shape Keys, das Spiel blendet dazwischen): Grundform = ruhig, dazu wurf, griff, offen, faust.
Ursprung am Handgelenk, Finger nach −y (im Spiel +z), Handrücken nach +z, Daumen nach +x (rechte Hand, Handrücken oben, von hinten gesehen links).
"""
import os, sys, struct, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from mathutils import Matrix, Vector
from gemeinsam import leeren, eltern
import ori_leib
from held_koerper import netz, schnitt, normalen, norm, A
import helden_teile as H

#            Zeige-, Mittel-, Ring-, kleiner Finger (Grund, Mitte, Spitze); Daumen; Spreizung
HALTUNG = dict(ruhig=([(14, 24, 14), (20, 28, 16), (27, 34, 18), (34, 38, 20)], (6, 12, 12), 5),
               wurf=([(-4, 4, 2), (-2, 5, 3), (46, 60, 34), (54, 64, 36)], (14, 26, 22), 3),
               griff=([(44, 46, 22), (40, 38, 18), (30, 30, 16), (22, 24, 14)], (20, 24, 26), 4),
               offen=([(-10, 4, 2), (-6, 5, 3), (-5, 6, 4), (-6, 8, 5)], (-12, 2, 0), 13),
               faust=([(66, 82, 44), (70, 86, 46), (72, 86, 46), (72, 84, 44)], (24, 34, 34), 0))


def punkte(k, h):
    """Arm und Hand in der Haltung h, im Rahmen der Hand."""
    K = k.kopf; f, d, sp = HALTUNG[h]; k.eigen, k.fest = {}, {}; v = norm(K['hand_r'] - K['lowerarm_r']); r = norm(K['middle_01_r'] - K['hand_r']); q = norm(K['index_01_r'] - K['pinky_01_r']); n = norm(np.cross(q, r)) * -1
    k.hand('r', r, n, f, d, sp); P = k.verform(k.V); W = k.kopf['hand_r']; b = norm(K['middle_01_r'] - W); n = norm(k.hr - b * b.dot(k.hr)); s = np.cross(n, b)
    M = np.stack([s, -b, n]); return (P - (k.ort['hand_r'])) @ M.T, (K['lowerarm_r'] - W) @ M.T


def lin(c): c = np.clip(np.asarray(c, float), 0, 1); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def hx(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def weich(a, b, x): x = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def rausch(P, f, saat): r = np.random.default_rng(saat); w = r.normal(size=(5, 3)) * f; q = r.random(5) * 6.28; return .5 + .5 * np.sin(P @ w.T + q + 1.3 * np.sin(P @ w[::-1].T * .7)).mean(1) * 1.6
def misch(a, b, t): t = np.asarray(t)[:, None]; return a * (1 - t) + np.asarray(b) * t


def unterteilt(P, F, stufen):
    me = bpy.data.meshes.new('t'); me.from_pydata(np.asarray(P).tolist(), [], F); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = stufen; s.boundary_smooth = 'PRESERVE_CORNERS'
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); p = np.array([list(v.co) for v in e.vertices]); e.calc_loop_triangles(); T = np.array([list(t.vertices) for t in e.loop_triangles]); bpy.data.objects.remove(o); return p, T


class Stueck:   # Ecken je Haltung, Dreiecke, Farbe je Ecke (sRGB)
    def __init__(self, art, Q, T, farbe, glatt=True): self.art, self.Q, self.T, self.c, self.glatt = art, Q, np.asarray(T), farbe, glatt
    def netz(self, name):
        if not self.glatt: f = self.T.ravel(); self.Q = {h: q[f] for h, q in self.Q.items()}; self.c = self.c[f]; self.T = np.arange(len(f)).reshape(-1, 3)
        m = bpy.data.materials.get(self.art + '_ffffff') or bpy.data.materials.new(self.art + '_ffffff'); o = netz(name, self.Q['ruhig'], self.T, m); a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([self.c if self.art in ('stick', 'falz') else lin(self.c), np.ones((len(self.c), 1))], 1).astype(np.float32).ravel())
        if len(self.Q) > 1:
            o.shape_key_add(name='ruhig')
            for h in list(HALTUNG)[1:]: s = o.shape_key_add(name=h); s.data.foreach_set('co', self.Q[h].ravel())
        return o


def main():
    a = sys.argv[1:]; leeren(); k = ori_leib.koerper(); k.stufen = 1; gew = lambda *n: sum(k.W[:, k.namen.index(x)] for x in n)
    fi = [x for x in k.namen if x.endswith('_r') and x[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; arm = gew('hand_r', 'lowerarm_r', *fi)
    L = {h: punkte(k, h) for h in HALTUNG}; P0, ell = L['ruhig']; drin = (arm > .5) & (P0[:, 1] < .17); Fl = [f for f in k.F['body'] if all(drin[i] for i in f)]; ix = sorted({i for f in Fl for i in f}); m = {v: i for i, v in enumerate(ix)}; Fl = [[m[i] for i in f] for f in Fl]
    X = {}
    for h in HALTUNG: X[h], T = unterteilt(L[h][0][ix], Fl, 2)
    def trage(*w): return unterteilt(np.stack([*w, *[np.zeros(len(k.V))] * (3 - len(w))], 1)[ix], Fl, 2)[0]
    f1 = trage(gew(*[x for x in fi if '_02_' in x or '_03_' in x]), P0[:, 1], gew(*[x for x in fi if '_03_' in x])); f2 = trage(*[gew(*[x for x in fi if x[:4] == n]) for n in ('inde', 'midd', 'ring')]); f3 = trage(*[gew(*[x for x in fi if x[:4] == n]) for n in ('pink', 'thum')])
    fern, y0, spitz = f1.T; ind, mit, rin = f2.T; kl, dau = f3[:, 0], f3[:, 1]; Of = X['offen']; NO = normalen(Of, T); N = {h: normalen(X[h], T) for h in HALTUNG}; E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
    def gl(w, n=1):
        for _ in range(n): s = np.zeros_like(w); c = np.zeros(len(w)); np.add.at(s, E[:, 0], w[E[:, 1]]); np.add.at(s, E[:, 1], w[E[:, 0]]); np.add.at(c, E.ravel(), 1); w = s / c.reshape(-1, *[1] * (w.ndim - 1))
        return w
    hohl = ((gl(X['ruhig'], 6) - X['ruhig']) * N['ruhig']).sum(1); hohl = np.clip(hohl / .0016, -1, 1); unten = weich(.25, -.6, N['ruhig'][:, 2])          # Mulden und Unterseite dunkeln violett ab, Kuppen hellen auf
    def licht(c, hell='FFF2D8'): c = misch(c, c * hx('7A5C96'), .75 * np.clip(hohl, 0, 1)); c = misch(c, c * hx('8E78B0'), .55 * unten); return misch(c, np.clip(c * 1.35 + .03, 0, 1), .55 * np.clip(-hohl, 0, 1))
    S = []
    def flaeche(art, w, ab, farbe, wand=True, dk=.0016, rest=1.):   # Feld mit w > 0 genau ausgeschnitten, um ab abgehoben, Rand nach unten; rest: Anteil der Dreiecke, der bleibt
        w = np.where(np.abs(w) < 1e-7, 1e-7, w); Z, neu, t = [], {}, []; t.extend(T[(w[T] > 0).all(1)].tolist()); nn = len(Of)
        def ecke(x, y):
            q = (min(x, y), max(x, y))
            if q not in neu: neu[q] = nn + len(Z); Z.append((*q, w[q[0]] / (w[q[0]] - w[q[1]])))
            return neu[q]
        for tr in T[(w[T] > 0).any(1) & ~(w[T] > 0).all(1)].tolist():
            po = []
            for e in range(3):
                x, y = tr[e], tr[(e + 1) % 3]
                if w[x] > 0: po.append(x)
                if (w[x] > 0) != (w[y] > 0): po.append(ecke(x, y))
            t.extend([po[0], po[e], po[e + 1]] for e in range(1, len(po) - 1))
        if not t: return
        Z = np.array(Z).reshape(-1, 3); ia, ib, tt_ = Z[:, 0].astype(int), Z[:, 1].astype(int), Z[:, 2:]; dazu = lambda v: np.concatenate([v, v[ia] * (1 - tt_) + v[ib] * tt_]); be, inv = np.unique(np.array(t), return_inverse=True); t = inv.reshape(-1, 3)
        c = dazu(farbe)[be]; XX = {h: dazu(X[h])[be] for h in HALTUNG}; NN = {h: dazu(N[h])[be] for h in HALTUNG}
        if rest < 1:                                            # ausdünnen auf der offenen Hand, alle Haltungen wandern mit
            me = bpy.data.meshes.new('t'); me.from_pydata(XX['offen'].tolist(), [], t.tolist()); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); z = o.modifiers.new('z', 'DECIMATE'); z.ratio = rest; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); p = np.array([list(v.co) for v in e.vertices]); t2 = np.array([list(q.vertices) for q in e.loop_triangles]); bpy.data.objects.remove(o)
            from mathutils.bvhtree import BVHTree; bv = BVHTree.FromPolygons(XX['offen'].tolist(), t.tolist()); f = np.array([bv.find_nearest(Vector(x))[2] for x in p]); A_, B_, C_ = (XX['offen'][t[f, q]] for q in range(3)); u_, v_, q_ = B_ - A_, C_ - A_, p - A_; uu, uv, vv, qu, qv = [(x * y).sum(1) for x, y in ((u_, u_), (u_, v_), (v_, v_), (q_, u_), (q_, v_))]; de = np.maximum(uu * vv - uv * uv, 1e-18); b1 = np.clip((vv * qu - uv * qv) / de, 0, 1); b2 = np.clip((uu * qv - uv * qu) / de, 0, 1); b0 = 1 - b1 - b2
            auf = lambda v: v[t[f, 0]] * b0[:, None] + v[t[f, 1]] * b1[:, None] + v[t[f, 2]] * b2[:, None]; c, XX, NN, t = auf(c), {h: auf(v) for h, v in XX.items()}, {h: auf(v) for h, v in NN.items()}, t2
        be = np.arange(len(c)); Q = {h: XX[h] + NN[h] * ab for h in HALTUNG}
        if wand:
            e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); sch = {(x, y) for x, y in e.tolist()}; r = np.array([(x, y) for x, y in sch if (y, x) not in sch]); rd = np.unique(r); n = len(be); nr = {v: n + i for i, v in enumerate(rd.tolist())}
            for h in HALTUNG: Q[h] = np.concatenate([Q[h], (XX[h] + NN[h] * (ab - dk))[rd]])
            c = np.concatenate([c, c[rd] * .55]); c[rd] = np.clip(c[rd] * 1.45 + .05, 0, 1); t = np.concatenate([t, [q for x, y in r.tolist() for q in ((y, x, nr[x]), (y, nr[x], nr[y]))]])       # heller, abgewetzter Rand
        S.append(Stueck(art, Q, t, c))
    # ---- Haut: warme Knöchel und Kuppen, Nägel, Tuscheflecken
    sch = np.minimum(.62 - fern, .050 - y0); strich = lambda saat, f=150: rausch(Of * A(1, .3, 1), f, saat); c = np.tile(hx('CB906C'), (len(Of), 1)) * (.94 + .12 * strich(21))[:, None]; c = misch(c, hx('D8A17A'), .5 * weich(.55, .8, strich(22, 230))); c = misch(c, hx('C37862'), .45 * weich(.55, 1, spitz) + .25 * weich(.3, .6, fern) * (1 - weich(.6, .8, spitz))); c = licht(c)
    fl = np.stack([ind, mit, rin, kl, dau], 1).argmax(1); nagel = np.full(len(Of), -1.)
    for j in range(5):
        w = (fl == j) & (spitz > .6)
        if w.sum() < 9: continue
        q = Of[w]; o = Of[(fl == j) & (fern > .3)]; d = norm(q.mean(0) - o.mean(0)); hoch = norm((A(0, 0, 1) if j < 4 else A(.55, .1, .75)) - d * ((A(0, 0, 1) if j < 4 else A(.55, .1, .75)) @ d)); sp = (q @ d).max(); se = np.cross(d, hoch); mi = (q @ se).mean()
        nagel[w] = 1 - np.hypot((q @ d - sp + .0085) / .0066, (q @ se - mi) / .0052); nagel[w] = np.where(NO[w] @ hoch > .35, nagel[w], -1)
    c = misch(c, hx('DCA691'), weich(0, .12, nagel)); c = misch(c, hx('A8604E'), .7 * weich(-.28, -.05, nagel) * (nagel < 0)); flaeche('haut', np.minimum(.030 - sch, 1), 0, c, wand=False, rest=.16)
    # ---- Handschuh: weiches dunkles Leder, darüber Rückenplatte, Daumen- und Zeigefingerverstärkung, Bund an jedem Finger, Handflächenpolster
    ko = rausch(Of, 60, 1); na = lambda w: weich(.0009, .0004, np.abs(w)); g0 = np.tile(hx('1C2340'), (len(Of), 1)) * (.84 + .32 * rausch(Of * A(1, .3, 1), 130, 31))[:, None]; g0 = misch(g0, hx('2C365C'), .5 * weich(.42, .6, fern) * weich(.5, .7, rausch(Of, 210, 2))); g0 = misch(g0, hx('10152C'), .7 * na(Of[:, 0] * .8 + .012 + .004 * np.sin(Of[:, 1] * 60))); flaeche('leder', sch, .0026, licht(g0), dk=.0026, rest=.24)
    br = np.tile(hx('20294A'), (len(Of), 1)) * (.82 + .36 * rausch(Of * A(1, .3, 1), 110, 3))[:, None]; br = misch(br, hx('303B62'), .5 * weich(.62, .8, rausch(Of, 160, 4))); br = licht(br); stich = lambda c, w, q: misch(c, hx('5A678F'), .7 * (np.abs(w - .0035) < .0011) * (np.sin(q * 1500) > -.1))
    mx = Of[(fern < .1) & (dau < .3) & (y0 < -.03) & (y0 > -.08)][:, 0].mean(); u, v = Of[:, 0] - mx, -Of[:, 1]; platte = np.minimum.reduce([v - .036, .056 - v, (NO[:, 2] - .15) * .1, (.35 - dau) * .1]); flaeche('leder', platte, .0052, stich(br, platte, Of[:, 0] + Of[:, 1]), dk=.003)
    zp = np.minimum.reduce([(ind - .55) * .03, (.40 - fern) * .03, (NO[:, 2] + .15) * .05]); dp = np.minimum.reduce([(dau - .55) * .03, (.42 - fern) * .03, (NO @ norm(A(.6, 0, .6)) + .2) * .05])
    for w in (zp, dp): flaeche('leder', w, .0048, stich(br, w + .0025, Of[:, 1]), dk=.0026)
    flaeche('leder', np.minimum.reduce([(-.35 - NO[:, 2]) * .05, .034 - np.abs(u), v - .018, .082 - v, (.4 - dau) * .1]), .0046, licht(np.tile(hx('171D36'), (len(Of), 1)) * (.8 + .4 * ko)[:, None]), dk=.0022)
    bund = np.minimum(fern - .40, .61 - fern); flaeche('leder', bund, .0044, licht(np.tile(hx('181F3A'), (len(Of), 1)) * (.9 + .4 * ko)[:, None]), dk=.003)
    # ---- Goldnieten auf den Knöcheln, goldene Raute auf der Platte
    def niete(ort, r, hoehe, lang=1.):
        i = int(np.argmin(np.linalg.norm(Of - ort, axis=1) + (NO[:, 2] < .2))); j = int(np.argmin(np.linalg.norm(Of - (Of[i] + A(0, -.012, 0)), axis=1))); Q = {}
        for h in HALTUNG: n = gl(N[h], 2)[i]; n = norm(n); t = X[h][j] - X[h][i]; t = norm(t - n * (t @ n)); s = np.cross(n, t); o = X[h][i] + n * .0046; Q[h] = np.array([o + t * r * lang, o + s * r, o - t * r * lang, o - s * r, o + n * hoehe, o + t * r * lang - n * .003, o + s * r - n * .003, o - t * r * lang - n * .003, o - s * r - n * .003])
        S.append(Stueck('metall', Q, [q for e in range(4) for q in ((e, (e + 1) % 4, 4), (e + 5, (e + 1) % 4 + 5, (e + 1) % 4), (e + 5, (e + 1) % 4, e))], np.array([hx(x) for x in ('E0B25E', 'BD9250', 'A57A3E', 'BD9250', 'FFE3A0', '6E4A28', '6E4A28', '6E4A28', '6E4A28')]), False))
    # ---- Goldstickerei auf der Seite des Handschuhs, die der Spieler sieht (Daumenseite vor dem Handgelenk): rechts ein gefalteter
    # Flieger (Shift), links eine kleine Falzlinie (E). Jede Ecke hängt an einem Dreieck des Handschuhs und geht mit allen Haltungen mit
    zu = norm(A(.92, .20, .12)); ey = norm(A(0, -1, 0) - zu * -zu[1]); ex = np.cross(ey, zu); UV = np.stack([Of @ ex, Of @ ey], 1)
    platz = np.where((sch[T].min(1) > 0) & (NO[T].mean(1) @ zu > .45) & (dau[T].max(1) < .5) & (fern[T].max(1) < .2))[0]; tri = T[platz]; A_, B_, C_ = (UV[tri[:, i]] for i in range(3))
    def ort(p):
        v0, v1, v2 = B_ - A_, C_ - A_, p - A_; de = v0[:, 0] * v1[:, 1] - v1[:, 0] * v0[:, 1]; de = np.where(np.abs(de) < 1e-12, 1e-12, de); b1 = (v2[:, 0] * v1[:, 1] - v1[:, 0] * v2[:, 1]) / de; b2 = (v0[:, 0] * v2[:, 1] - v2[:, 0] * v0[:, 1]) / de
        gut = np.where((b1 > -.02) & (b2 > -.02) & (b1 + b2 < 1.02))[0]
        if not len(gut): raise SystemExit('Stickerei liegt neben dem Handschuh: %s' % p)
        i = max(gut, key=lambda i: Of[tri[i]].mean(0) @ zu); return tri[i], np.array([1 - b1[i] - b2[i], b1[i], b2[i]])
    def band(art, mitte, linien, breite=.0019, hoch=.0033):
        P_, G_, tt = [], [], []; laenge = sum(np.hypot(*np.subtract(b_, a_)) for a_, b_ in linien); weit = 0.
        for a_, b_ in linien:
            a_, b_ = np.array(a_) + mitte, np.array(b_) + mitte; l = np.hypot(*(b_ - a_)); quer = np.array([-(b_ - a_)[1], (b_ - a_)[0]]) / l * breite / 2; n = max(2, int(l / .0015)); erst = len(P_)
            for i in range(n + 1):
                for s_ in (-1, 1): P_.append(ort(a_ + (b_ - a_) * i / n + quer * s_)); G_.append((weit + l * i / n) / laenge)
            for i in range(n): j = erst + 2 * i; tt += [(j, j + 3, j + 2), (j, j + 1, j + 3)]
            weit += l
        Q = {h: np.array([(X[h][ix_] * w_[:, None]).sum(0) + norm((N[h][ix_] * w_[:, None]).sum(0)) * hoch for ix_, w_ in P_]) for h in HALTUNG}
        return Stueck(art, Q, np.array(tt), np.stack([np.array(G_)] + [np.zeros(len(G_))] * 2, 1))
    mitte = UV[int(np.argmin(np.linalg.norm(Of - A(.026, -.021, .001), axis=1)))]
    s_, l_, r_, m_ = (0, .015), (-.0115, -.012), (.0115, -.012), (0, -.007)
    stick = band('stick', mitte, [(s_, l_), (l_, m_), (m_, r_), (r_, s_), (s_, m_)])
    falz = band('falz', mitte, [((-.009, -.009), (-.003, .006)), ((-.003, .006), (.003, -.005)), ((.003, -.005), (.009, .010))])
    # ---- starr am Unterarm: rechts Lederriemen mit Goldschnalle, links violette Stoffbinden; Bündchen; gefalteter Papierärmel
    d = norm(ell); teile = {'r': [], 'l': [], '': []}; from mathutils.bvhtree import BVHTree; lb = BVHTree.FromPolygons(X['ruhig'].tolist(), T.tolist())
    def ring(t0, t1, ab, art, farbe, seite, schraeg=0., saat=0, n=26):
        u = norm(np.cross(d, A(0, 0, 1))); w = np.cross(d, u); r = np.random.default_rng(saat); g = []; C = []; c = hx(farbe)
        for z, (t, o) in enumerate(((t0, 0), (t0, 1), ((t0 + t1) / 2, 1.35), (t1, 1), (t1, 0))):
            for j in range(n):
                b = 2 * np.pi * j / n; e = u * np.cos(b) + w * np.sin(b); m_ = d * (t + schraeg * np.sin(b + saat)); h = lb.ray_cast(Vector(m_), Vector(e)); g.append(m_ + e * ((min(h[3], .05) if h[0] is not None else .03) + ab * o)); f = c * (.82 + .30 * (z == 1 or z == 3) + .25 * r.random() - .25 * (z in (0, 4))); C.append(np.clip(f * (1 if e[2] > -.2 else np.array([.62, .52, .80])), 0, 1))
        tt = [q for z in range(4) for j in range(n) for q in ((z * n + j, z * n + (j + 1) % n, (z + 1) * n + (j + 1) % n), (z * n + j, (z + 1) * n + (j + 1) % n, (z + 1) * n + j))]; g = np.array(g); q = np.array(tt)
        if (np.cross(g[q[:, 1]] - g[q[:, 0]], g[q[:, 2]] - g[q[:, 0]]) * (g[q].mean(1) - np.outer(g[q].mean(1) @ d, d))).sum() < 0: q = q[:, ::-1]
        teile[seite].append(Stueck(art, {'ruhig': g}, q, np.array(C)))
    for seite in ('r', 'l'):
        for i, t in enumerate((.006, .034, .062, .090, .116)): ring(t, t + .030, .0052 + .0012 * (i % 2), 'stoff', ('1D2544', '181F39')[i % 2], seite, .004 * (-1) ** i, i + (0 if seite == 'r' else 9))
        if seite == 'r': ring(.040, .056, .0092, 'leder', '1D181F', seite, 0, 3)
    ring(.142, .172, .010, 'stoff', '1D2544', '', 0, 5)
    teile['l'].append(falz)
    teile['r'].append(stick)
    def kasten(m_, ax, gr, farbe, seite):   # kleiner Kasten in Achsen ax
        q = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * np.array(gr) / 2; P = m_ + q @ ax; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; teile[seite].append(Stueck('metall', {'ruhig': P}, [t for a_, b_, c_, d_ in f for t in ((a_, b_, c_), (a_, c_, d_))], np.array([hx(farbe) * (.75 + .5 * (y[2] > 0)) for y in q]).clip(0, 1), False))
    q = norm(np.cross(d, A(0, 0, 1))); up = norm(np.cross(q, d)); ax = np.stack([q, d, up])
    for seite in ('r',):   # links steckt dort das Papier (orianzeige.js)
        h = lb.ray_cast(Vector(d * .048 + up * .09), Vector(-up)); m_ = np.array(h[0]) + up * .0125
        for s_ in (-1, 1): kasten(m_ + q * .0075 * s_, ax, (.003, .018, .0035), 'BD9250', seite); kasten(m_ + d * .0080 * s_, ax, (.017, .003, .0035), 'BD9250', seite)
    # Ärmel: gefaltetes Papier, jede Fläche mit eigenem Ton, umgeschlagener Saum mit Goldkante, rotes Futter
    r = np.random.default_rng(4); n = 9; R = [(.168, .046), (.200, .056), (.255, .053), (.300, .062), (.365, .058), (.420, .068), (.500, .066)]; g = []
    for z, (t, w) in enumerate(R):
        for j in range(n): b = 2 * np.pi * (j + .5 * (z % 2)) / n; g.append(d * (t + .010 * np.sin(b * 2 + z)) + (q * np.cos(b) * 1.08 + up * (np.sin(b) * .98 + .06)) * w * (1 + .10 * ((j + z) % 2)))
    g = np.array(g); tt = np.array([x for z in range(len(R) - 1) for j in range(n) for x in (((z * n + j, z * n + (j + 1) % n, (z + 1) * n + j), (z * n + (j + 1) % n, (z + 1) * n + (j + 1) % n, (z + 1) * n + j)) if z % 2 == 0 else ((z * n + j, z * n + (j + 1) % n, (z + 1) * n + (j + 1) % n), (z * n + j, (z + 1) * n + (j + 1) % n, (z + 1) * n + j)))])
    if (np.cross(g[tt[:, 1]] - g[tt[:, 0]], g[tt[:, 2]] - g[tt[:, 0]]) * (g[tt].mean(1) - np.outer(g[tt].mean(1) @ d, d))).sum() < 0: tt = tt[:, ::-1]
    G, TT = g, tt
    P_, C_, T_ = [], [], []
    for t in TT:                                                # jedes Feld in 16 Dreiecke, damit Kanten hell und Mulden dunkel gemalt werden können
        a_, b_, c_ = G[t]; nn = norm(np.cross(b_ - a_, c_ - a_)); ton = .5 + .5 * nn[2] + .18 * (r.random() - .5); gr = hx('E9D6B6') * (1.04 if ton > .7 else .97) if ton > .35 else hx('B9A6BC'); gr = gr if ton > .15 else hx('9A88AC'); N_ = 5; nr = {}
        for i in range(N_ + 1):
            for j in range(N_ + 1 - i): u_, v_ = i / N_, j / N_; w_ = 1 - u_ - v_; nr[i, j] = len(P_); P_.append(a_ * w_ + b_ * u_ + c_ * v_); ra = min(u_, v_, w_); f = gr * (.97 + .06 * r.random()); C_.append(np.clip(f * 1.0 + (.10 if ra == 0 and nn[2] > 0 else 0) - (.10 * np.array([.6, 1, .5]) if ra == 0 and nn[2] <= 0 else 0), 0, 1))
        T_ += [x for i in range(N_) for j in range(N_ - i) for x in ([(nr[i, j], nr[i + 1, j], nr[i, j + 1])] + ([(nr[i + 1, j], nr[i + 1, j + 1], nr[i, j + 1])] if i + j < N_ - 1 else []))]
    teile[''].append(Stueck('papier', {'ruhig': np.array(P_)}, T_, np.array(C_), True))
    s0 = G[:n]; mi = d * .168 + up * .003; inn = np.concatenate([s0, mi + (s0 - mi) * .93, mi + (s0 - mi) * .9 + d * .10]); tt = [x for z in range(2) for j in range(n) for x in ((z * n + j, (z + 1) * n + (j + 1) % n, z * n + (j + 1) % n), (z * n + j, (z + 1) * n + j, (z + 1) * n + (j + 1) % n))]; teile[''].append(Stueck('papier', {'ruhig': inn}, tt, np.array([hx('C8993F')] * n + [hx('B82C32')] * n + [hx('5A1422')] * n), False))
    w = H.wurzel('ori_hand'); alleO = []
    for art in ('haut', 'leder', 'metall'):                     # gleiche Stoffe zusammen, sonst zeichnet das Spiel jedes Teil einzeln
        L_ = [s for s in S if s.art == art]
        if not L_: continue
        for s in L_:
            if not s.glatt: f = s.T.ravel(); s.Q = {h: x[f] for h, x in s.Q.items()}; s.c = s.c[f]; s.T = np.arange(len(f)).reshape(-1, 3)
        of = np.cumsum([0] + [len(s.c) for s in L_]); alleO.append(Stueck(art, {h: np.concatenate([s.Q[h] for s in L_]) for h in HALTUNG}, np.concatenate([s.T + o for s, o in zip(L_, of)]), np.concatenate([s.c for s in L_])).netz(art))
    for o in alleO: eltern(o, w)
    for seite, L_ in teile.items():
        gr = w
        if seite: gr = bpy.data.objects.new('nur_' + seite, None); bpy.context.scene.collection.objects.link(gr); eltern(gr, w)
        for i, s in enumerate(L_): o = s.netz('fest%s%d' % (seite, i)); eltern(o, gr); alleO.append(o)
        if seite: alleO.append(gr)
    print('Dreiecke', sum(len(o.data.polygons) for o in alleO if o.type == 'MESH'), 'Ellbogen', ell.round(3))
    if '+glb' in a:
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in alleO + [w]]; ziel_ = os.path.join(os.path.dirname(H.ZIEL), 'ori_hand.glb')
        bpy.ops.export_scene.gltf(filepath=ziel_, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_animations=False, export_morph=True, export_morph_normal=False, export_materials='EXPORT', export_normals=True, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False); print(os.path.getsize(ziel_))
    if '+bild' in a:
        from held_studio import studio, foto
        for m_ in bpy.data.materials:
            if m_.name.endswith('_ffffff'): m_.use_nodes = True; b = next(n_ for n_ in m_.node_tree.nodes if n_.type == 'BSDF_PRINCIPLED'); v_ = m_.node_tree.nodes.new('ShaderNodeVertexColor'); v_.layer_name = 'Col'; m_.node_tree.links.new(v_.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .4 if 'metall' in m_.name else .75; b.inputs['Metallic'].default_value = .5 if 'metall' in m_.name else 0
        studio('b9aab0', (1, .82, .62), (.75, .8, 1), kraft=.62, umgebung=.6); w.location.z = 1.2
        for o in bpy.data.objects:
            if o.parent and o.parent.name == 'nur_l': o.hide_render = True
        for h in HALTUNG:
            for o in alleO:
                if o.type == 'MESH' and o.data.shape_keys:
                    for kb in o.data.shape_keys.key_blocks[1:]: kb.value = 1.0 if kb.name == h else 0
            foto('/tmp/ori/hand_%s.png' % h, (0, .02, 1.2), (-.7, .5, 1.0) if h != 'offen' else (.5, -.5, -1), 1.2, 110, (500, 500), 8)


if __name__ == '__main__': main()
