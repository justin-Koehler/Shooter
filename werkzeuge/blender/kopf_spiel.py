"""Neue Heldenköpfe fürs Spiel (gemeinsam für alle): aus der bemalten Skulptur (kopf_<held>_farbe.py) ein leichtes Netz, zwei Texturblätter
mit Farbe, Normalen und Rauheit, Lidschlag als Form. Rezept je Held: kopf_<held>_spiel.py.

Haut: das MakeHuman-Grundnetz selbst, nicht verkleinert. Jeder Punkt behält seine Nummer ('alt'), dadurch passen alle Mimik-Ziele (formen()).
Kurzes Haar, Bart und Brauen sind kein eigenes Netz: die Haut wird bis auf ihre Hülle angehoben, der Rest steckt in Farbe und Normalen.
So gibt es keine Kanten zwischen Haut und Bart, und jede Mimik bewegt ihn mit. Strähnen (straehne()) werden auf wenige Ringe verkleinert.
Maße bis zum Schluss wie in kopf_basis.py (cm, Gesicht nach -y); erst spielmass() dreht in das Spiel (y oben, Gesicht nach +z).
"""
import io, os
from multiprocessing import get_context
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, uniform_filter1d
from PIL import Image
from kopf_basis import Kopf, A, norm, stufe, DATEN

dreiecke = lambda F: np.r_[F[:, [0, 1, 2]], F[:, [0, 2, 3]]]
RAND = .02                                                                  # ab dieser Anhebung (cm) gilt die Haut als behaart


def normalen(V, T):
    g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return norm(np.stack([sum(np.bincount(T[:, a], g[:, b], len(V)) for a in range(3)) for b in range(3)], 1))


def baum(V, F): return BVHTree.FromPolygons(V.tolist(), F.tolist())


def strahl(b, P, R, weit):
    """Je Punkt Entfernung bis zum ersten Treffer (inf) und Nummer der Fläche."""
    d, f = np.full(len(P), np.inf), np.full(len(P), -1)
    for i, (p, r) in enumerate(zip(P.tolist(), R.tolist())):
        h = b.ray_cast(p, r, weit)
        if h[0] is not None: d[i], f[i] = h[3], h[2]
    return d, f


def inseln(alt, F):
    """Körperteil je Fläche aus den Texturinseln des MakeHuman-Netzes: 0 Gesicht, 2 Hals, sonst Mundhöhle und Augentaschen."""
    import scipy.sparse as sp, scipy.sparse.csgraph as cs
    Q, g = {}, None
    for l in open(DATEN + '/3dobjs/base.obj'):
        s = l.split()
        if l.startswith('g '): g = s[1]
        elif l.startswith('f ') and g == 'body': e = [[int(q) - 1 for q in x.split('/')[:2]] for x in s[1:]]; Q[frozenset(a for a, _ in e)] = e[0][1], [b for _, b in e]
    u = [Q[frozenset(f)] for f in alt[F].tolist()]; E = np.array([q[1] for q in u]); n = E.max() + 1
    _, t = cs.connected_components(sp.coo_matrix((np.ones(E.size), (E.ravel(), np.roll(E, -1, 1).ravel())), (n, n))); return t[E[:, 0]]


def haut(d, T, huelle, decke, unten=-19., hoch=2.2, schulter=9.5):
    """Leichtes Hautnetz. huelle = Namen der Schalen in T (Bart, Brauen), auf die angehoben wird; decke = Namen der Strähnenteile, unter denen die Kopfhaut wegfällt."""
    V, F, alt = d['V'].astype(float), d['F'], d['alt']; D = T['haut']; N = normalen(D['V'], dreiecke(D['F']))[:len(V)]; assert np.abs(D['V'][:len(V)] - V).max() < .3
    V = D['V'][:len(V)].astype(float); t = inseln(alt, F); gr = np.bincount(t, minlength=3); rest = np.argsort(-gr)[:3]; gesicht = t == rest[0]
    hals = np.isin(t, [q for q in np.unique(t) if V[F[t == q]][:, :, 1].max() > 15]); F = F[(gesicht | hals) & (V[F][:, :, 2].max(1) > unten) & ~((V[F][:, :, 2] < -11.5) & (np.hypot(V[F][:, :, 0], V[F][:, :, 1] - 5) > schulter)).any(1)]   # Schultern steckt die Jacke weg
    bh = baum(D['V'], D['F']); ns = norm(N); frei = strahl(bh, V + ns * .03, ns, 4)[0] > 3.9
    SV, SF = zusammen([T[n] for n in huelle]); w = strahl(baum(SV, SF), V + ns * hoch, -ns, hoch + .1)[0]; h = np.where(np.isfinite(w) & frei, np.maximum(hoch - w, 0), 0)
    nah = cKDTree(SV).query(V + ns * h[:, None])[0] < .3; h = np.where(nah, h, 0)
    L = netz(V, F)._nachbar(); soll = h.copy(); K = np.r_[np.c_[F[:, 0], F[:, 1]], np.c_[F[:, 1], F[:, 2]], np.c_[F[:, 2], F[:, 3]], np.c_[F[:, 3], F[:, 0]]]; K = np.r_[K, K[:, ::-1]]; l = np.linalg.norm(V[K[:, 0]] - V[K[:, 1]], axis=1)
    for _ in range(40): m = np.full(len(V), 9.); np.minimum.at(m, K[:, 0], h[K[:, 1]] + .55 * l); h = np.minimum(h, m)          # am Rand sanft ansteigen, sonst falten sich die großen Flächen an Mund und Nase
    h = np.where(frei, .6 * h + .4 * (L @ h), 0)
    if decke:                                                               # Kopfhaut unter den Strähnen: nur, was auch eine Reihe weiter noch verdeckt ist
        DV, DF = zusammen([T[n] for n in decke]); zu = np.isfinite(strahl(baum(DV, DF), V + ns * .02, ns, 4)[0]) & (V[:, 2] > 5); zu = zu & (L @ zu.astype(float) > .99); F = F[~zu[F].all(1)]
    i, f = np.unique(F, return_inverse=True); return dict(V=V[i], N=ns[i], h=h[i], soll=np.maximum(soll, h)[i], F=f.reshape(-1, 4), alt=alt[i])


def netz(V, F): k = Kopf.__new__(Kopf); k.V, k.F = V, F; return k


def zusammen(teile):
    V, F, o = [], [], 0
    for t in teile: V.append(t['V']); F.append(t['F'] + o); o += len(t['V'])
    return np.concatenate(V).astype(float), np.concatenate(F)


def abwickeln(q, gewicht, naht=lambda V: (np.abs(V[:, 0]) < .02) & (V[:, 1] > 6)):
    """Texturlage mit einer Naht hinten (Blender, kleinste Verzerrung). gewicht je Punkt: 1 = mehr Platz im Blatt. Liefert Ecken je Fläche, Breite 0..1."""
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    V = q['V']; me = bpy.data.meshes.new('u'); me.from_pydata(V.tolist(), [], q['F'].tolist()); o = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    s = naht(V); me.edges.foreach_set('use_seam', np.array([s[a] and s[b] for a, b in (e.vertices[:] for e in me.edges)])); me.uv_layers.new(name='u'); g = o.vertex_groups.new(name='g')
    for i, w in enumerate(gewicht): g.add([i], float(w), 'REPLACE')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='MINIMUM_STRETCH', fill_holes=True, iterations=60, use_weights=True, weight_group='g', weight_factor=1.6, margin=0); bpy.ops.object.mode_set(mode='OBJECT')
    U = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', U); return U.reshape(-1, 4, 2)


# ---------------------------------------------------------------- Backen
def rastern(uv, T, gr):
    """Bildpunkte je Dreieck: (Zeile, Spalte), Dreieck, Gewichte. uv mit v nach unten (glTF)."""
    O, D, W = [], [], []; P = uv * gr
    for i, f in enumerate(T):
        a, b, c = P[f]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); X, Y = X.ravel(), Y.ravel()
        de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(de) < 1e-9: continue
        w0 = ((b[1] - c[1]) * (X + .5 - c[0]) + (c[0] - b[0]) * (Y + .5 - c[1])) / de; w1 = ((c[1] - a[1]) * (X + .5 - c[0]) + (a[0] - c[0]) * (Y + .5 - c[1])) / de; w = np.stack([w0, w1, 1 - w0 - w1], 1); g = (w > -.01).all(1) & (X >= 0) & (Y >= 0) & (X < gr) & (Y < gr)
        O.append(np.c_[Y[g], X[g]]); D.append(np.full(g.sum(), i)); W.append(w[g])
    return np.concatenate(O), np.concatenate(D), np.concatenate(W)


def relief(V, uv, T, wer, n, ziel):
    """Zielnormale im Raum, den three.js je Dreieck aus Lage und Texturlage bildet (getTangentFrame). n = Normale des leichten Netzes je Bildpunkt."""
    e1, e2 = V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]; u1, u2 = uv[T[:, 1]] - uv[T[:, 0]], uv[T[:, 2]] - uv[T[:, 0]]; e1, e2, u1, u2 = e1[wer], e2[wer], u1[wer], u2[wer]
    p, q = np.cross(e2, n), np.cross(n, e1); t, b = p * u1[:, :1] + q * u2[:, :1], p * u1[:, 1:] + q * u2[:, 1:]; s = 1 / np.sqrt(np.maximum(np.maximum((t * t).sum(1), (b * b).sum(1)), 1e-20))[:, None]
    M = np.stack([t * s, -b * s, n], 2); M = M + np.eye(3) * 1e-9; c = np.linalg.solve(M, ziel[..., None])[..., 0]; c[:, 2] = np.maximum(c[:, 2], .12); return norm(c)


_G = {}
def _treffer(k): P, n, vor, tief = _G['q']; P, n = P[k], n[k]; d, f = strahl(_G['b'], P + n * vor[k, None], -n, tief); return d, f


def abtasten(quellen, P, n, vor=.5, tief=1.6):
    """Farbe, Rauheit und Normale der feinen Netze an den Bildpunkten: Strahl von außen, erster Treffer."""
    V, F = zusammen(quellen); T3 = dreiecke(F); C, r = np.concatenate([q['C'][:, :3] for q in quellen]), np.concatenate([q['rau'] for q in quellen]); N = np.concatenate([normalen(q['V'].astype(float), dreiecke(q['F'])) for q in quellen])
    _G.update(b=baum(V, T3), q=(P, n, np.broadcast_to(vor, len(P)).astype(float), tief))
    with get_context('fork').Pool(os.cpu_count()) as p: E = p.map(_treffer, np.array_split(np.arange(len(P)), 64))
    f = np.concatenate([e[1] for e in E]); ok = f >= 0; aus = [np.zeros((len(P), 3)), np.zeros(len(P)), n.copy()]
    t = T3[f[ok]]; a, b, c = V[t[:, 0]], V[t[:, 1]], V[t[:, 2]]; x = (P + n * (_G['q'][2] - np.concatenate([e[0] for e in E]).clip(0, 9))[:, None])[ok]
    g = np.cross(b - a, c - a); l = np.maximum((g * g).sum(1), 1e-18); w1 = (np.cross(c - b, x - b) * g).sum(1) / l; w2 = (np.cross(a - c, x - c) * g).sum(1) / l; w = np.clip(np.stack([w1, w2, 1 - w1 - w2], 1), 0, 1); w /= w.sum(1, keepdims=True)
    for z, q in zip(aus, (C, r, N)): z[ok] = np.einsum('ij,ij...->i...', w, q[t])
    return aus[0], aus[1], norm(aus[2]), ok


def naechste(q, P, n):
    """Wie abtasten, aber der nächste Punkt mit ähnlicher Richtung: für Lippen, Lider und Nase, wo ein Strahl die falsche Seite träfe."""
    V = q['V'].astype(float); N = normalen(V, dreiecke(q['F'])); d, i = cKDTree(np.c_[V, N * .35]).query(np.c_[P, n * .35], k=4, workers=-1); w = 1 / (d + .01); w /= w.sum(1, keepdims=True)
    return tuple(np.einsum('ij,ij...->i...', w, z[i]) for z in (q['C'][:, :3], q['rau'])) + (norm(np.einsum('ij,ijk->ik', w, N[i])),)


class Blatt:
    """Ein Satz Bilder: Farbe, Normalen, Rauheit."""
    def __init__(self, gr): self.gr = gr; self.C, self.N, self.r, self.da = np.zeros((gr, gr, 3)), np.zeros((gr, gr, 3)), np.zeros((gr, gr)), np.zeros((gr, gr), bool); self.N[:] = (0, 0, 1)
    def male(self, O, C, r, N=None):
        o = (O[:, 0], O[:, 1]); self.C[o], self.r[o], self.da[o] = C, r, True; self.N[o] = (0, 0, 1) if N is None else N
    def fleck(self, x, y, b, C, r): Y, X = np.mgrid[y:y + b, x:x + b]; self.male(np.c_[Y.ravel(), X.ravel()], C, r); return (x + b / 2) / self.gr, (y + b / 2) / self.gr
    def bilder(self, guete=(84, 86, 80), rau=4):
        i = tuple(distance_transform_edt(~self.da, return_indices=True)[1]); aus = []
        def jpg(a, g, modus=0): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(b, 'JPEG', quality=g, subsampling=modus, optimize=True); return b.getvalue()
        k = self.gr // rau; r = self.r[i].reshape(k, rau, k, rau).mean((1, 3)); aus = jpg(self.C[i], guete[0], 1), jpg(self.N[i] * .5 + .5, guete[1]), jpg(np.stack([0 * r + 1, r, 0 * r], 2), guete[2], 1)
        print('Blatt', self.gr, 'gefüllt %.2f' % self.da.mean(), [len(b) // 1024 for b in aus], 'KB'); return aus


def verdeckt(V, N, quellen, n=40, weit=5., saat=0):
    """Umgebungslicht je Punkt 0..1 (Strahlen über die Halbkugel)."""
    VQ, FQ = zusammen(quellen); _G.update(ao=baum(VQ, FQ), aop=(V + N * .06, N, n, weit, saat))
    with get_context('fork').Pool(os.cpu_count()) as p: return np.concatenate(p.map(_ao, np.array_split(np.arange(len(V)), 32)))


def _ao(k):
    P, N, n, weit, s = _G['aop']; z = np.random.default_rng(s + int(k[0]) if len(k) else 0); aus = []
    for i in k: R = norm(norm(z.normal(size=(n, 3))) + N[i] * 1.001); d = strahl(_G['ao'], np.repeat(P[i:i + 1], n, 0), R, weit)[0]; aus.append(np.mean(np.where(np.isfinite(d), d / weit, 1)))
    return np.array(aus)


# ---------------------------------------------------------------- Strähnen
def straehnen(t, n=48, m=44, ringe=11, seiten=8, spalten=2, lage=None):
    """Strähnen aus kopf_haar.straehne auf wenige Ringe; liefert Netz, Texturlage und je Bildpunkt die Stelle im feinen Netz.
    seiten: Anzahl oder die Stellen selbst (Nummern 0..m, für Querschnitte mit Kanten). lage = (Beginn, Höhe je Zeile) im Blatt, sonst füllen die Strähnen es ganz."""
    V = t['V'].astype(float); je = n * m + 2; z = len(V) // je; assert z * je == len(V), 'Maße der Strähnen stimmen nicht'; r = np.unique(np.round(np.linspace(0, 1, ringe) ** .9 * (n - 1)).astype(int)); s = np.round(np.linspace(0, m, seiten + 1) if np.isscalar(seiten) else seiten).astype(int); y_, h_ = lage or (0, 1 / -(-z // spalten)); aus = dict(V=[], uv=[], T=[], G=[])
    o = 0
    for i in range(z):
        q = V[i * je:][:n * m].reshape(n, m, 3); x0, y0 = (i % spalten) / spalten + .004, y_ + (i // spalten + .04) * h_; R, S = np.meshgrid(r, s, indexing='ij')
        aus['V'].append(q[R, S % m].reshape(-1, 3)); aus['uv'].append(np.stack([x0 + (1 / spalten - .008) * R / (n - 1), y0 + .92 * h_ * S / m], -1).reshape(-1, 2)); aus['G'].append(np.stack([R + 0., S + 0., R * 0 + i], -1).reshape(-1, 3))
        I = np.arange(R.size).reshape(R.shape) + o; a, b, c, d = I[:-1, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, 1:].ravel(), I[1:, :-1].ravel(); aus['T'] += [np.c_[a, b, c], np.c_[a, c, d]]; o += R.size
    aus = {k: np.concatenate(v) for k, v in aus.items()}; N = normalen(V, dreiecke(t['F'])); Q = V[:n * m].reshape(n, m, 3); N = N * np.sign(((Q - Q.mean(1, keepdims=True)) * N[:n * m].reshape(n, m, 3)).sum()); g = aus['G'].astype(int); aus['N'] = N[g[:, 2] * je + g[:, 0] * m + g[:, 1] % m]
    f = aus['T'][0]; k = aus['V'][aus['T']]; kn = np.cross(k[:, 1] - k[:, 0], k[:, 2] - k[:, 0]); falsch = (kn * aus['N'][aus['T']].mean(1)).sum() < 0
    if falsch: aus['T'] = aus['T'][:, ::-1]
    def fein(G):                                                             # Farbe, Rauheit, Normale an (Ring, Seite, Strähne), zwischen den Punkten gemischt
        R, S, i = np.clip(G[:, 0], 0, n - 1.001), G[:, 1], np.round(G[:, 2]).astype(int); a, b = np.floor(R).astype(int), np.floor(S).astype(int); u, v = R - a, S - b; e = 0
        for da, db, w in ((0, 0, (1 - u) * (1 - v)), (1, 0, u * (1 - v)), (0, 1, (1 - u) * v), (1, 1, u * v)): j = i * je + (a + da) * m + (b + db) % m; e = e + w[:, None] * np.c_[t['C'][j][:, :3], t['rau'][j], N[j]]
        return e[:, :3], e[:, 3], norm(e[:, 4:])
    return aus, fein


def gitter(teile, rand=3.):
    """Wie straehnen, aber für Strähnen verschiedener Dichte und andere geschlossene Schläuche (Dutt, Haarband). Je Teil: V (Ringe, Seiten, 3), C, rau,
    ringe, seiten (fürs Spiel), platz (Anteil im Blatt). Die Ringe liegen dicht, wo sich die Strähne biegt. Liefert netz(faktor) für jede Detailstufe
    (die Texturlage bleibt gleich) und fein wie bei straehnen."""
    spalte = [0., 0.]; lage = [None] * len(teile); feld = []
    for i in sorted(range(len(teile)), key=lambda i: -teile[i]['platz']): a = int(spalte[1] < spalte[0]); lage[i] = a, spalte[a]; spalte[a] += teile[i]['platz']
    for t in teile:
        V = t['V']; n, m = V.shape[:2]; I = np.arange(n * m).reshape(n, m); J = np.roll(I, -1, 1); N = normalen(V.reshape(-1, 3), dreiecke(np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4))); aussen = (V - V.mean(1, keepdims=True)).reshape(-1, 3)
        c = V.mean(1); d = np.gradient(c, axis=0); l = np.linalg.norm(d, axis=1); k = np.linalg.norm(np.gradient(norm(d), axis=0), axis=1); feld.append((N * np.sign((aussen * N).sum()), np.r_[0, np.cumsum((l / max(l.sum(), 1e-6) + .35 * k)[1:])]))
    def netz_(ringe=1., seiten=1.):
        aus, o = dict(V=[], N=[], uv=[], T=[], G=[], teil=[]), 0
        for i, (t, (N, weg)) in enumerate(zip(teile, feld)):
            V = t['V']; n, m = V.shape[:2]; R = np.unique(np.round(np.interp(np.linspace(0, weg[-1], max(3, round(t['ringe'] * ringe))), weg, np.arange(n))).astype(int)); S = np.round(np.linspace(0, m, max(3, round(t['seiten'] * seiten)) + 1)).astype(int); a, y = lage[i]; h = t['platz'] / spalte[a]
            R, S = np.meshgrid(R, S, indexing='ij'); g = (R * m + S % m).ravel(); aus['V'].append(V.reshape(-1, 3)[g]); aus['N'].append(N[g]); aus['uv'].append(np.stack([.5 * a + .004 + .492 * R / (n - 1), y / spalte[a] + h * (.06 + .88 * S / m)], -1).reshape(-1, 2)); aus['G'].append(np.stack([R + 0., S + 0., R * 0 + i], -1).reshape(-1, 3)); aus['teil'].append(np.full(len(g), i))
            I = np.arange(R.size).reshape(R.shape); a, b, c, d = I[:-1, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, 1:].ravel(), I[1:, :-1].ravel(); T = np.r_[np.c_[a, b, c], np.c_[a, c, d]]; k = aus['V'][-1][T]; f = np.cross(k[:, 1] - k[:, 0], k[:, 2] - k[:, 0]); T = T[np.linalg.norm(f, axis=1) > 1e-9]
            if (f * aus['N'][-1][np.r_[np.c_[a, b, c], np.c_[a, c, d]]].mean(1)).sum() < 0: T = T[:, ::-1]
            aus['T'].append(T + o); o += R.size
        return {k: np.concatenate(v) for k, v in aus.items()}
    def fein(G):
        aus = np.zeros((len(G), 7)); nr = np.round(G[:, 2]).astype(int)
        for i, (t, (N, _)) in enumerate(zip(teile, feld)):
            q = np.where(nr == i)[0]; n, m = t['V'].shape[:2]; R, S = np.clip(G[q, 0], 0, n - 1.001), G[q, 1]; a, b = np.floor(R).astype(int), np.floor(S).astype(int); u, v = R - a, S - b; D = np.c_[t['C'], t['rau'], N]
            for da, db, w in ((0, 0, (1 - u) * (1 - v)), (1, 0, u * (1 - v)), (0, 1, (1 - u) * v), (1, 1, u * v)): aus[q] += w[:, None] * D[(a + da) * m + (b + db) % m]
        return aus[:, :3], aus[:, 3], norm(aus[:, 4:])
    return netz_, fein


def leichter(z, ziel):
    """Fernstufe: Netz aus kopf() auf ziel Dreiecke verkleinern (Blender), Texturlage bleibt, ohne Formen."""
    me = bpy.data.meshes.new('f'); me.from_pydata(z['V'].tolist(), [], z['T'].tolist()); u = me.uv_layers.new(name='u'); u.data.foreach_set('uv', z['uv'][z['T'].ravel()].ravel()); me.update(); o = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(o)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, ziel / len(z['T'])); d.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    V = np.array([v.co[:] for v in e.vertices]); L = np.array([t.loops[:] for t in e.loop_triangles]); ev = np.array([l.vertex_index for l in e.loops]); U = np.zeros(len(ev) * 2); e.uv_layers[0].data.foreach_get('uv', U)
    key, inv = np.unique(np.c_[ev, np.round(U.reshape(-1, 2), 5)], axis=0, return_inverse=True); v = V[key[:, 0].astype(int)]; i = cKDTree(z['V']).query(v)[1]; bpy.data.objects.remove(o); return dict(V=v, N=z['N'][i], uv=key[:, 1:], T=inv.ravel()[L], ao=z['ao'][i], formen={})


# ---------------------------------------------------------------- Formen (Mimik)
def form(k, name, alt, mal=1.):
    """Ein MakeHuman-Ziel (eyeBlinkLeft, jawOpen, mouthSmileLeft ...) als Verschiebung der Punkte alt, in cm und Achsen des Kopfs."""
    d = k.ziel(name)[alt]; return np.stack([d[:, 0], -d[:, 2], d[:, 1]], 1) * 10 * mal


def augenrand(q, mitte):
    """Lidkante: Randpunkte des Augenlochs im Netz q, oben und unten."""
    F = q['F']; K = np.sort(np.stack([F.ravel(), np.roll(F, -1, 1).ravel()], 1), 1); u, n = np.unique(K, axis=0, return_counts=True); r = np.unique(u[n == 1]); r = r[np.linalg.norm(q['V'][r] - mitte, axis=1) < 3.2]; return r


def lidschlag(k, q, mitte, r, seite, schluss=.80, bis=None, glatt=0):
    """Lid zu: das MakeHuman-Ziel eyeBlink gibt an, welche Haut mitgeht; wie weit, bestimmt die Lücke dieses Auges. Die Haut gleitet dabei auf der Kugel.
    Liefert (zu, bogen): zu = Verschiebung bei geschlossenem Lid, bogen = Ausgleich auf halbem Weg, Gewicht 4 w (1 - w).
    bis: statt dessen nur die Verschiebung bei diesem Anteil (kopf_mimik.py: Unterlid heben, Auge weiten). schluss = Anteil des Oberlids.
    glatt: Runden, in denen sich der Weg abseits der Lidkante ausgleicht; große Augen werfen sonst am äußeren Winkel eine Zacke."""
    V = q['V']; d = form(k, 'eyeBlink' + seite, q['alt']); R = V - mitte; rand = augenrand(q, mitte); E = R[rand]; x = E[:, 0]; a_, e_ = E[x.argmin()], E[x.argmax()]; z = E[:, 2] - np.interp(x, [a_[0], e_[0]], [a_[2], e_[2]]); mz = 0.
    # Ober- und Unterkante als Kurven über x, gemessen von der Linie zwischen den Augenwinkeln; der Rand besteht aus innerer und äußerer Lidkante, die vordere zählt
    X = np.linspace(x.min(), x.max(), 25)
    o, u = [np.array([f(z[q_]) if (q_ := s & (np.abs(x - a) < .32)).any() else mz for a in X]) for f, s in ((np.min, z > mz), (np.max, z <= mz))]
    spalt = np.maximum(np.interp(R[:, 0], X, o) - np.interp(R[:, 0], X, u), 0) + .17; oben = d[:, 2] < 0
    g = np.abs(d[:, 2]); b = np.maximum(np.interp(R[:, 0], X, [max(np.abs(d[rand[(s := np.abs(x - a) < .32)], 2] * (z[s] > mz)).max(initial=0), 1e-3) for a in X]), 1e-3); un = np.maximum(np.abs(d[rand][z <= mz][:, 2]).max(initial=0), 1e-3)
    dz = np.where(oben, -spalt * schluss * np.minimum(g / b, 1), spalt * (1 - schluss) * np.minimum(g / un, 1) * (np.linalg.norm(R, axis=1) < 3.2)) * (np.linalg.norm(R, axis=1) < 4)
    if glatt:
        L = netz(V, q['F'])._nachbar(); weg = dz.copy()
        for _ in range(glatt): dz = .5 * dz + .5 * (L @ dz); dz[rand] = weg[rand]
    def bei(w):
        P = V + np.c_[0 * dz, 0 * dz, dz * w]; Q = P - mitte; rho = np.linalg.norm(R, axis=1); l = np.linalg.norm(Q, axis=1)
        m = np.minimum(1, np.abs(dz) / .05); ziel = np.minimum(rho, np.maximum(l, r * 1.05)); return P + Q * ((np.maximum(ziel, np.minimum(rho, r * 1.05)) / l - 1) * m)[:, None]
    if bis is not None: return bei(bis) - V
    zu, halb = bei(1.) - V, bei(.5) - V; return zu, halb - zu / 2


def folge(P, q, mitte, D, oben=True):
    """Wimpern und Tränenlinie gehen mit der Lidkante: Verschiebung der nächsten Randpunkte."""
    r = augenrand(q, mitte); r = r[(q['V'][r][:, 2] > q['V'][r][:, 2].mean()) == oben]; d, i = cKDTree(q['V'][r]).query(P, k=3); w = 1 / (d + .02); w /= w.sum(1, keepdims=True); return np.einsum('ij,ijk->ik', w, D[r[i]])


def fernhaut(V, N, F, U, ziel):
    """Hautnetz für die Ferne: auf etwa ziel Dreiecke verkleinert, Texturlage bleibt. U = Ecken je Fläche."""
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    me = bpy.data.meshes.new('f'); me.from_pydata(V.tolist(), [], F.tolist()); me.uv_layers.new(name='u'); me.uv_layers[0].data.foreach_set('uv', U.ravel()); o = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = ziel / (2 * len(F)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = o.data
    P = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); i = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', i); u = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', u)
    key, T = np.unique(np.c_[i, np.round(u.reshape(-1, 2), 6)], axis=0, return_inverse=True); v = P[key[:, 0].astype(int)]; return dict(V=v, N=N[cKDTree(V).query(v)[1]], uv=key[:, 1:], T=T.reshape(-1, 3))


def wimpernlage(v, q, mitte, r, zu, bogen, spalten):
    """Wimpern mit dem Oberlid führen: gleichmäßig die Kante entlang und immer knapp vor der Lidhaut, sonst taucht der Strich stückweise unter."""
    fo = [uniform_filter1d(folge(v, q, mitte, D).reshape(-1, spalten, 3), 9, axis=0, mode='nearest').reshape(-1, 3) for D in (zu, bogen)]; soll = np.maximum(np.linalg.norm(v - mitte, axis=1), r * 1.05 + .07)
    def vor(P): R = P - mitte; return mitte + R * np.maximum(soll / np.linalg.norm(R, axis=1), 1)[:, None]
    ganz = vor(v + fo[0]) - v; halb = vor(v + fo[0] / 2 + fo[1]) - v; return ganz, halb - ganz / 2


def mundgrund(q, mitte=(0, -3.5, -7.2)):
    """Dunkle Tasche hinter den Lippen, sonst sieht man durch den feinen Spalt ins Freie. Liefert Netz und die Nummern der Randpunkte in q (-1 = Mitte)."""
    F = q['F']; K = np.stack([F.ravel(), np.roll(F, -1, 1).ravel()], 1); u, i, n = np.unique(np.sort(K, 1), axis=0, return_index=True, return_counts=True); K = K[i[n == 1]]; K = K[(np.abs(q['V'][K] - mitte) < (4, 4, 1.6)).all((1, 2))]
    if not len(K): return None
    r, k = np.unique(K, return_inverse=True); k = k.reshape(-1, 2); V = q['V'][r]; m = V.mean(0) + (0, 1.2, 0); T = np.c_[k, np.full(len(k), len(r))]; return np.r_[V, m[None]], np.r_[T, T[:, ::-1]], r


def augenkappe(mitte, r, weit=1.25, ringe=8, seiten=20):
    """Vordere Kappe des Augapfels; Texturlage = Blick von vorn."""
    w = np.linspace(0, weit, ringe + 1)[1:]; b = np.linspace(0, 2 * np.pi, seiten, endpoint=False); W, B = np.meshgrid(w, b, indexing='ij'); N = np.r_[[[0, -1, 0]], np.stack([np.sin(W) * np.cos(B), -np.cos(W), np.sin(W) * np.sin(B)], -1).reshape(-1, 3)]
    I = np.arange(ringe * seiten).reshape(ringe, seiten) + 1; J = np.roll(I, -1, 1); T = np.r_[np.c_[np.zeros(seiten, int), I[0], J[0]], np.c_[I[:-1].ravel(), I[1:].ravel(), J[1:].ravel()], np.c_[I[:-1].ravel(), J[1:].ravel(), J[:-1].ravel()]]
    return mitte + N * r, N, T, N[:, [0, 2]]


def sparsam(t, form, zeilen, spalten, rund):
    """Regelmäßiges Netz (Zeilen x Spalten) auf ausgewählte Zeilen und Spalten verkleinern."""
    n, m = form; V = t['V'].astype(float)[:n * m].reshape(n, m, 3); a = np.unique(np.round(np.linspace(0, n - 1, zeilen)).astype(int)); b = np.unique(np.round(np.linspace(0, m, spalten, endpoint=False) if rund else np.linspace(0, m - 1, spalten)).astype(int)); q = V[np.ix_(a, b)]
    I = np.arange(len(a) * len(b)).reshape(len(a), len(b)); J = np.roll(I, -1, 1); I, J = (I, J) if rund else (I[:, :-1], J[:, :-1]); T = np.r_[np.c_[I[:-1].ravel(), J[:-1].ravel(), J[1:].ravel()], np.c_[I[:-1].ravel(), J[1:].ravel(), I[1:].ravel()]]; return q.reshape(-1, 3), T


def nach_aussen(V, T, von):
    """Umlaufsinn so, dass die Flächen von den Punkten von wegzeigen (Mittel über das ganze Teil)."""
    k = V[T]; return T if (np.cross(k[:, 1] - k[:, 0], k[:, 2] - k[:, 0]) * (k.mean(1) - von)).sum() > 0 else T[:, ::-1]


# ---------------------------------------------------------------- Alles zusammen
def kopf(d, T, augen, formen=('zu_l', 'zu_r', 'bogen_l', 'bogen_r', 'glatt'), ohne=(), nase=None, gr=2048, gr_haar=1024, unten=-19., schulter=9.5,
         schalen=('kurz', 'brauen'), straehnen_=(('schopf', 48, 44, 11, 8),), decke=('schopf',), spalten=2, mimik=None, ferne=None, haar=None, nach=None, gesicht=None, ruhige=('laecheln_l', 'laecheln_r'), lidglatt=0, zaehne=((0, 0, 0), (0, 0, 0)), nachform=None):
    """d = kopf.npz, T = Teile aus farbe.npz, augen = {'l': Teile aus kopf_malen.auge(mit_iris=False), 'r': ...}. ohne = [(Ort, Halbmaße)]: dort fallen Reste der Schalen weg. nase = (Ort, Halbmaß) eines Nasenlochs: dort wird Verdecktes dunkel und bleibt frei von Bart.
    schalen = Teile, auf die die Haut angehoben wird. straehnen_ = [(Teil, Ringe, Seiten fein, Ringe, Seiten im Spiel, mehr)], mehr = {'platz': Höhe im Blatt, 'fern': (Ringe, Seiten)}. decke = Teile, unter denen die Kopfhaut wegfällt.
    mimik = {Form: [(MakeHuman-Ziel, Gewicht), ...]}, wird hinten an formen gehängt. ferne = Zahl der Hautdreiecke in der Ferne.
    haar = gitter(...) statt straehnen_ für das Haarnetz. nach(P, C, ra, N) ändert die Bildpunkte der Haut nach dem Backen.
    gesicht = ZIELE aus kopf_<held>.py: alle Gesichtsbewegungen und der Mund innen (kopf_mimik.py).
    ruhige = Bewegungen, die geglättet werden (kopf_mimik.ruhig), lidglatt siehe lidschlag(). zaehne = Versatz der oberen und unteren Zahnreihe (cm). nachform(q, F_) bessert die Formen der Haut nach ({Name: Verschiebung}).
    Liefert {'haut', 'auge', 'haar'}: je V, N, uv, T, ao (Umgebungslicht), formen {name: (dV, dN)}; 'haar' dazu teil (Name je Punkt); mit ferne auch 'haut_fern', 'haar_fern'; dazu 'blatt', 'blatt_haar'."""
    bpy.ops.wm.read_factory_settings(use_empty=True); r = float(d['augr']) * 1.02; schalen = [n for n in schalen if n in T]; import kopf_mimik as M; mimik = dict(mimik or {}) | (M.EINHEITEN if gesicht else {}); mit = (*mimik, *(M.EIGENE if gesicht else ())); formen = tuple(formen) + mit; T = dict(T); S = A(1, 0, 0), A(0, 1, 1)
    drin = lambda P: np.any([(np.abs((np.abs(P) * S[0] + P * S[1] - A(*o)) / A(*b)) < 1).all(1) for o, b in ohne] + [np.zeros(len(P), bool)], 0)
    for n in schalen: T[n] = T[n] | dict(F=T[n]['F'][~drin(T[n]['V'][T[n]['F']].mean(1))])
    q = haut(d, T, schalen, list(decke), unten, schulter=schulter); V0, F = q['V'], q['F']; mitten = {'l': d['auge'] * 1., 'r': d['auge'] * [-1, 1, 1]}
    ohr = np.exp(-(((np.abs(V0) * [1, 0, 0] + V0 * [0, 1, 1] - A(8, 7.7, -1.6)) / A(2, 3, 3.5)) ** 2).sum(1) ** 2); U = abwickeln(q, np.maximum(stufe(4, 0, V0[:, 1]) * stufe(-13, -10, V0[:, 2]), ohr)) * .985 + .006; U[..., 1] = 1 - U[..., 1]
    # Ecken mit eigener Texturlage trennen
    key, inv = np.unique(np.c_[F.reshape(-1, 1), np.round(U.reshape(-1, 2), 6)], axis=0, return_inverse=True); nr, uv, E = key[:, 0].astype(int), key[:, 1:], inv.reshape(-1, 4)
    Vh = V0 + q['N'] * q['h'][:, None]; kurz = np.linalg.norm(Vh[F[:, 0]] - Vh[F[:, 2]], axis=1) <= np.linalg.norm(Vh[F[:, 1]] - Vh[F[:, 3]], axis=1); T4 = np.r_[np.where(kurz[:, None], E[:, [0, 1, 2]], E[:, [0, 1, 3]]), np.where(kurz[:, None], E[:, [0, 2, 3]], E[:, [1, 2, 3]])]
    hb = stufe(0, .1, q['h'])[:, None]; eigen = lambda P: normalen(P, nr[T4]); glatt0 = eigen(V0); Nh = norm(eigen(Vh) * hb + q['N'] * (1 - hb))
    loch = np.zeros(len(V0))
    if nase is not None: i = np.where(np.linalg.norm(np.abs(V0) * S[0] + V0 * S[1] - A(*nase[0]), axis=1) < nase[1])[0]; loch[i] = 1 - stufe(.45, .7, verdeckt(V0[i], q['N'][i], [dict(V=T['haut']['V'], F=T['haut']['F'])], n=120))
    # ---- Haut backen
    B = Blatt(gr); O, wer, w = rastern(uv, T4, gr); e = nr[T4[wer]]; P = np.einsum('ij,ijk->ik', w, Vh[e]); n = norm(np.einsum('ij,ijk->ik', w, Nh[e])); ur = norm(np.einsum('ij,ijk->ik', w, q['N'][e])); h = (w * q['h'][e]).sum(1); lo = (w * loch[e]).sum(1)
    C, ra, N = naechste(T['haut'], P, n); SV = np.concatenate([T[s]['V'] for s in schalen]).astype(float); hm = (h > RAND) | (cKDTree(SV).query(P, distance_upper_bound=.12, workers=-1)[0] < .12) & (np.linalg.norm(np.abs(P) * [1, 0, 0] + P * [0, 1, 1] - mitten['l'], axis=1) > r + .55); hm &= (lo < .15) & ~drin(P)
    j = np.where(hm)[0]; c_, r_, n_, ok = abtasten([T['haut']] + [T[s] for s in schalen], P[j], ur[j], vor=(q['soll'][e].max(1) - h)[j] + .22, tief=1.6); j = j[ok]; C[j], ra[j], N[j] = c_[ok], r_[ok], n_[ok]; C *= 1 - lo[:, None] * A(.72, .84, .86); ra = np.maximum(ra, lo * .9)
    if nach: C, ra, N = nach(P, C, ra, N)
    B.male(O, C, ra, relief(Vh[nr], uv, T4, wer, n, N)); print('Haut', len(T4), 'Dreiecke,', len(O), 'Bildpunkte')
    def platz(b, rand=10):                                                   # freie Ecke im Blatt
        zu = np.pad(B.da.astype(int).cumsum(0).cumsum(1), ((1, 0), (1, 0))); c = b + 2 * rand; s = zu[c:, c:] - zu[:-c, c:] - zu[c:, :-c] + zu[:-c, :-c]; y, x = np.argwhere(s == 0)[0]; return x + rand, y + rand
    teile = {'haut': [dict(V=Vh[nr], N=Nh[nr], uv=uv, T=T4)], 'auge': []}; F_ = {n: np.zeros((len(V0), 3)) for n in formen}; k = Kopf.__new__(Kopf); dazu = []
    for name, L in mimik.items(): F_[name] = sum(form(k, z, q['alt'], w) for z, w in L)
    if gesicht: F_.update(M.eigene(k, q, mitten, r)); F_.update({n: M.ruhig(q, F_[n]) for n in ruhige})
    if nachform: nachform(q, F_)
    for s, name in (('l', 'Left'), ('r', 'Right')):
        zu, bo = lidschlag(k, q, mitten[s], r, name, glatt=lidglatt); F_['zu_' + s], F_['bogen_' + s] = zu, bo; a = augen[s]; m = mitten[s]
        x, y = platz(200); b = 200; Y, X = np.mgrid[y:y + b, x:x + b]; gx, gz = ((X - x + .5) / b * 2 - 1) * 1.02, (1 - (Y - y + .5) / b * 2) * 1.02; rr = np.hypot(gx, gz); f = np.minimum(1, .985 / np.maximum(rr, 1e-6)); gx, gz = gx * f, gz * f; D = np.stack([gx, -np.sqrt(np.maximum(1 - gx ** 2 - gz ** 2, 0)), gz], -1).reshape(-1, 3)
        ap = a['augapfel']; _, i = cKDTree(ap['V'] - m).query(D * r, k=3); B.male(np.c_[Y.ravel(), X.ravel()], ap['C'][i].mean(1), .2); v, nn, t, g = augenkappe(m, r); u = np.stack([x + (g[:, 0] / 1.02 + 1) / 2 * b, y + (1 - g[:, 1] / 1.02) / 2 * b], 1) / gr; teile['auge'].append(dict(V=v, N=nn, uv=u, T=nach_aussen(v, t, m)))
        for tn, netz_, oben in (('traene', sparsam(a['traene'], (len(a['traene']['V']) // 10, 10), 18, 4, True), False), ('karunkel', sparsam(a['karunkel'], (24, 32), 6, 8, True), None), ('wimpern', sparsam(a['wimpern'], (260, 5), 52, 3, False), True)):
            v, t = netz_; t = nach_aussen(v, t, v.mean(0)) if tn != 'wimpern' else np.r_[t, t[:, ::-1]]; u = np.tile(B.fleck(*platz(20, 6), 20, a[tn]['C'][0][:3], a[tn]['rau'][0]), (len(v), 1)); fo = {} if oben is None else {'zu_' + s: folge(v, q, m, zu, oben), 'bogen_' + s: folge(v, q, m, bo, oben)} | {n: folge(v, q, m, F_[n], oben) for n in mit}
            if tn == 'wimpern':
                fo['zu_' + s], fo['bogen_' + s] = wimpernlage(v, q, m, r, zu, bo, 3)
                for n in mit: fo[n] = uniform_filter1d(fo[n].reshape(-1, 3, 3), 9, axis=0, mode='nearest').reshape(-1, 3)
            dazu.append(dict(V=v, N=norm(v - m) if tn == 'wimpern' else normalen(v, t), uv=u, T=t, fest=fo, art=tn))         # Wimpern haben zwei Seiten, ihre Flächen höben sich auf
    if gesicht: K0 = Kopf(gesicht); dazu += M.mund(K0, d, q, inseln(d['alt'], d['F']), B, platz, gr, F_, zaehne)
    if (mg := mundgrund(q)) is not None and (not gesicht or ferne):
        v, t, i = mg; dazu.append(dict(V=v, N=np.tile([0., -1, 0], (len(v), 1)), uv=np.tile(B.fleck(*platz(20, 6), 20, A(.20, .07, .065), .9), (len(v), 1)), T=t, art='mund', fest={n: np.r_[F_[n][i], F_[n][i].mean(0)[None]] for n in formen})); print('Mund', len(i), 'Randpunkte')
    F_['glatt'] = V0 - Vh
    fo = {n: (D[nr], ((glatt0 if n == 'glatt' else norm(Nh + eigen(Vh + D) - eigen(Vh))) - Nh)[nr] * (np.abs(D[nr]).max(1) > 1e-4)[:, None]) for n, D in F_.items()}; teile['haut'][0]['formen'] = fo
    for t in dazu: t['formen'] = {n: (t['fest'].get(n, 0 * t['V']), 0 * t['V']) for n in formen}
    teile['haut'] += [t for t in dazu if not (gesicht and t['art'] == 'mund')]                 # der dunkle Grund dient nur noch der Ferne
    # ---- Strähnen
    BH = Blatt(gr_haar); teile['haar'] = []; y = 0; mehr = lambda t: t[5] if len(t) > 5 else {}; hoch = lambda t: -(-(len(T[t[0]]['V']) // (t[1] * t[2] + 2)) // spalten) * mehr(t).get('platz', 1.); summe = sum(map(hoch, straehnen_))
    if ferne: teile['haut_fern'] = [fernhaut(Vh, norm(Nh), F, uv[E], ferne)] + [{b: t[b] for b in ('V', 'N', 'uv', 'T')} for t in dazu if t['art'] in ('wimpern', 'mund')]; teile['haar_fern'] = []
    if haar: S, fein = haar[0](), haar[1]; O, wer, w = rastern(S['uv'], S['T'], gr_haar); G = np.einsum('ij,ijk->ik', w, S['G'][S['T'][wer]]); C, ra, N = fein(G); n = norm(np.einsum('ij,ijk->ik', w, S['N'][S['T'][wer]])); BH.male(O, C, ra, relief(S['V'], S['uv'], S['T'], wer, n, N)); teile['haar'] = [dict(V=S['V'], N=S['N'], uv=S['uv'], T=S['T'], name='schopf')]
    for st in () if haar else straehnen_:
        name, n_, m_, ri, se = st[:5]; lage = (y, mehr(st).get('platz', 1.) / summe); y += hoch(st) / summe
        S, fein = straehnen(T[name], n_, m_, ri, se, spalten, lage); O, wer, w = rastern(S['uv'], S['T'], gr_haar); G = np.einsum('ij,ijk->ik', w, S['G'][S['T'][wer]]); C, ra, N = fein(G); n = norm(np.einsum('ij,ijk->ik', w, S['N'][S['T'][wer]])); BH.male(O, C, ra, relief(S['V'], S['uv'], S['T'], wer, n, N)); teile['haar'].append(dict(V=S['V'], N=S['N'], uv=S['uv'], T=S['T'], name=name))
        if ferne: S = straehnen(T[name], n_, m_, *mehr(st).get('fern', (5, 4)), spalten, lage)[0]; teile['haar_fern'].append(dict(V=S['V'], N=S['N'], uv=S['uv'], T=S['T'], name=name))
    # ---- Umgebungslicht, dann je Werkstoff ein Netz
    alles = [dict(V=D['V'], F=D['F']) for D in [T['haut']] + [T[n] for n in schalen] + [T[t[0]] for t in straehnen_]]; aus = {}
    for art, L in teile.items():
        o, z = 0, {k: [] for k in ('V', 'N', 'uv', 'T')}
        for t in L: [z[k].append(t[k]) for k in ('V', 'N', 'uv')]; z['T'].append(t['T'] + o); o += len(t['V'])
        z = {k: np.concatenate(v) for k, v in z.items()}; z['ao'] = np.ones(len(z['V'])) if art == 'auge' else stufe(-.1, .62, verdeckt(z['V'], z['N'], alles))
        if art == 'haut': z['ao'][len(nr):] = np.concatenate([t.get('ao', np.ones(len(t['V']))) for t in L[1:]]); i = z['ao'][:len(nr)]; m = np.bincount(nr, i, len(V0)) / np.maximum(np.bincount(nr, minlength=len(V0)), 1); m = .5 * m + .5 * (netz(V0, F)._nachbar() @ m); z['ao'][:len(nr)] = m[nr]
        if art == 'haut_fern': z['ao'] = aus['haut']['ao'][cKDTree(aus['haut']['V']).query(z['V'])[1]]          # selbst gerechnet träfe ein einzelner verdeckter Punkt ein ganzes Dreieck (dunkler Fleck auf Oris Stirn)
        z['formen'] = {n: tuple(np.concatenate([t['formen'][n][a] for t in L]) for a in (0, 1)) for n in formen} if art == 'haut' else {}; aus[art] = z
        if 'haar' in art: z['teil'] = np.concatenate([np.full(len(t['V']), t['name']) for t in L])
        print(art, len(z['T']), 'Dreiecke')
    return aus | dict(blatt=B, blatt_haar=BH)


# ---------------------------------------------------------------- GLB
spielmass = lambda V, s=1.: np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1) * s


class Glb:
    """Eine GLB-Datei lesen, Knoten ersetzen, ohne Reste schreiben."""
    def __init__(self, pfad):
        import json, struct
        b = open(pfad, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; self.j = json.loads(b[20:20 + n]); roh = b[28 + n:]; self.teile = [roh[v.get('byteOffset', 0):][:v['byteLength']] for v in self.j['bufferViews']]
    def knoten(self, name): return next((i for i, k in enumerate(self.j['nodes']) if k.get('name') == name), None)
    def lies(self, a): a = self.j['accessors'][a]; n = {'VEC3': 3, 'VEC2': 2, 'SCALAR': 1}[a['type']]; return np.frombuffer(self.teile[a['bufferView']], '<f4', a['count'] * n, a.get('byteOffset', 0)).reshape(-1, n).astype(float)
    def roh(self, b): self.teile.append(bytes(b)); self.j['bufferViews'].append({'buffer': 0, 'byteLength': len(b)}); return len(self.teile) - 1
    def feld(self, a, typ, ct=5126, norm_=False):
        a = np.ascontiguousarray(a); q = {'bufferView': self.roh(a.tobytes()), 'componentType': ct, 'count': len(a), 'type': typ, **({'normalized': True} if norm_ else {})}
        if typ == 'VEC3' and ct == 5126: q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
        self.j['accessors'].append(q); return len(self.j['accessors']) - 1
    def bild(self, name, b): self.j['images'].append({'name': name, 'mimeType': 'image/jpeg', 'bufferView': self.roh(b)}); self.j['textures'].append({'source': len(self.j['images']) - 1, **({'sampler': 0} if self.j.get('samplers') else {})}); return len(self.j['textures']) - 1
    def stoff(self, name, blatt, rau=1.):
        c, n, r = blatt; self.j['materials'].append({'name': name, 'pbrMetallicRoughness': {'baseColorTexture': {'index': c}, 'metallicRoughnessTexture': {'index': r}, 'metallicFactor': 0, 'roughnessFactor': rau}, 'normalTexture': {'index': n}}); return len(self.j['materials']) - 1
    def gelenke(self):
        """Figur mit Knochen: {Name: (Nummer im Skelett, Ort in Ruhe)}. Alle Knochen stehen in Ruhe ohne Drehung."""
        K = self.j['nodes']; eltern = {c: i for i, k in enumerate(K) for c in k.get('children', [])}; aus = {}
        for a, i in enumerate(self.j['skins'][0]['joints']):
            p, n = np.zeros(3), i
            while n is not None: assert np.allclose(K[n].get('rotation', (0, 0, 0, 1)), (0, 0, 0, 1), atol=1e-4); p += K[n].get('translation', (0, 0, 0)); n = eltern.get(n)
            aus[K[i]['name']] = a, p
        return aus
    def netz(self, name, z, stoff, s, ort=(0, 0, 0), gewichte=None, dreh=np.eye(3)):
        """z aus kopf(); Formen als Morph Targets, Umgebungslicht als Eckfarbe. ort in m und dreh (3x3): Lage des Kopfraums in der Figur (extras.kopf.lage). gewichte {Knochen: je Punkt 0..1}, Summe 1: das Netz hängt am Skelett."""
        f4 = lambda a: a.astype('<f4'); ao = np.repeat(np.round(z['ao'] * 255).astype('u1')[:, None], 4, 1); ao[:, 3] = 255; at = {'POSITION': self.feld(f4(spielmass(z['V'], s) @ dreh.T + ort), 'VEC3'), 'NORMAL': self.feld(f4(spielmass(z['N']) @ dreh.T), 'VEC3'), 'TEXCOORD_0': self.feld(f4(z['uv']), 'VEC2'), 'COLOR_0': self.feld(ao, 'VEC4', 5121, True)}
        p = {'attributes': at, 'indices': self.feld(z['T'].ravel().astype('<u4'), 'SCALAR', 5125), 'material': stoff}
        if gewichte:
            G = self.gelenke(); W = np.zeros((len(z['V']), len(G)))
            for n, w in gewichte.items(): W[:, G[n][0]] = w
            k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); at['JOINTS_0'] = self.feld(np.where(w > 0, k, 0).astype('u1'), 'VEC4', 5121); at['WEIGHTS_0'] = self.feld(f4(w), 'VEC4')
        if z['formen']: p['targets'] = [{'POSITION': self.feld(f4(spielmass(a, s) @ dreh.T), 'VEC3'), 'NORMAL': self.feld(f4(spielmass(b) @ dreh.T), 'VEC3')} for a, b in z['formen'].values()]
        return p
    def schreibe(self, pfad):
        import json, struct
        j = self.j
        def nutze(liste, wo):                                               # unbenutzte Einträge weg, Verweise nachziehen
            da = sorted({i for _, _, i in wo}); neu = {a: b for b, a in enumerate(da)}; j[liste] = [j[liste][i] for i in da]
            for o, k, i in wo: o[k] = neu[i]
            return da
        netze = [(k, 'mesh', k['mesh']) for k in j['nodes'] if 'mesh' in k]; nutze('meshes', netze); P = [p for m in j['meshes'] for p in m['primitives']]; nutze('materials', [(p, 'material', p['material']) for p in P])
        def texte(o): return [(v, 'index', v['index']) for v in o.values() if isinstance(v, dict) and 'index' in v] + [q for v in o.values() if isinstance(v, dict) for q in texte(v)]
        nutze('textures', [q for m in j['materials'] for q in texte(m)]); nutze('images', [(t, 'source', t['source']) for t in j['textures']])
        nutze('accessors', [(p, 'indices', p['indices']) for p in P] + [(o, k, i) for p in P for o in [p['attributes'], *p.get('targets', [])] for k, i in list(o.items())] + [(q, 'inverseBindMatrices', q['inverseBindMatrices']) for q in j.get('skins', [])] + [(q, k, q[k]) for a in j.get('animations', []) for q in a['samplers'] for k in ('input', 'output')])
        da = nutze('bufferViews', [(o, 'bufferView', o['bufferView']) for o in j['accessors'] + j['images']]); bn = bytearray()
        for i, v in zip(da, j['bufferViews']): bn += b'\0' * (-len(bn) % 4); v['byteOffset'] = len(bn); bn += self.teile[i]
        bn += b'\0' * (-len(bn) % 4); j['buffers'] = [{'byteLength': len(bn)}]; J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
        open(pfad, 'wb').write(struct.pack('<4sIIII', b'glTF', 2, 28 + len(J) + len(bn), len(J), 0x4E4F534A) + J + struct.pack('<II', len(bn), 0x004E4942) + bytes(bn)); print('geschrieben', pfad, os.path.getsize(pfad) // 1024, 'KB')
