"""Funke 3.0: Gesicht aus dem Körpernetz (wie Ori und Chalk), damit Mimik möglich ist. Jonas Keller, 31: breiter Kiefer, gerade Nase, schwere Brauen, Narbe rechts.

KOERPER_DATEN=<anny/data/mpfb2>. Geformt wird um die Augenmitte, Blick nach -y."""
import numpy as np
import chalk_leib as L
from held_koerper import Koerper, A, norm

w = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))


def ziele():
    MA = L.MA; b = MA + 'universal-male-'
    z = {b + 'young-averagemuscle-averageweight': .40, b + 'young-maxmuscle-averageweight': .40, b + 'young-maxmuscle-minweight': .20, MA + 'caucasian-male-young': 1.0,
         'head/head-age-decr': .9, 'head/head-oval': .25, 'head/head-square': .10, 'head/head-fat-decr': .10, 'head/head-back-scale-depth-decr': .5, 'head/head-scale-vert-incr': .10, 'forehead/forehead-temple-incr': .4, 'forehead/forehead-scale-vert-decr': .15,
         'chin/chin-width-incr': .30, 'chin/chin-prominent-incr': .85, 'chin/chin-bones-incr': .55, 'chin/chin-cleft-incr': .35, 'chin/chin-height-decr': .15, 'chin/chin-prognathism-incr': .15,
         'nose/nose-scale-vert-decr': .75, 'nose/nose-scale-depth-incr': .25, 'nose/nose-width1-decr': .10, 'nose/nose-width2-incr': .10, 'nose/nose-point-up': .30, 'nose/nose-nostrils-width-decr': .2, 'nose/nose-hump-incr': .10,
         'neck/neck-scale-horiz-incr': .10, 'neck/neck-scale-depth-decr': .3,
         'mouth/mouth-scale-horiz-incr': .35, 'mouth/mouth-lowerlip-volume-incr': .15, 'mouth/mouth-cupidsbow-incr': .4, 'mouth/mouth-trans-up': .15,
         'eyebrows/eyebrows-trans-forward': .25, 'browDownLeft': .35, 'browOuterUpRight': .35, 'eyeSquintLeft': .75, 'eyeSquintRight': .55}
    for s in 'lr':
        z.update({'cheek/%s-cheek-bones-incr' % s: .75, 'cheek/%s-cheek-volume-decr' % s: .15, 'cheek/%s-cheek-trans-up' % s: .3, 'eyes/%s-eye-scale-incr' % s: .15, 'eyes/%s-eye-trans-out' % s: .15, 'eyes/%s-eye-corner2-up' % s: .25, 'eyes/%s-eye-bag-decr' % s: 1.,
                  'eyes/%s-eye-height1-incr' % s: .30, 'eyes/%s-eye-height2-incr' % s: .32, 'eyes/%s-eye-height3-incr' % s: .35})
    z['ears/l-ear-wing-incr'] = .10; z['nose/nose-trans-in'] = .10
    return z


SCHUB = [  # Ort (gespiegelt), Halbmesser, Weg: Meter um die Augenmitte
    ((.062, .050, -.078), (.022, .030, .020), (.0075, .000, -.0030)),        # Kieferwinkel breit und kantig
    ((.045, .012, -.102), (.022, .024, .014), (.0060, -.0010, -.0010)),       # Kieferlinie
    ((.016, -.010, -.108), (.014, .016, .013), (.0045, -.0045, -.0010)),      # Kinn breit, zwei Ecken
    ((.058, .012, -.020), (.017, .018, .011), (.0030, -.0040, .0010)),        # Jochbein
    ((.052, .012, -.052), (.016, .020, .014), (-.0045, .0035, .0)),           # Wange darunter eingezogen
    ((.024, -.006, .020), (.022, .016, .007), (.0, -.0035, -.0015)),          # Brauenbogen
    ((.066, .030, .030), (.012, .026, .020), (-.0025, .0, .0)),               # Schläfe
    ((.030, .000, -.0560), (.010, .020, .012), (.0035, .0, .0)),              # Mund breiter
]
EBENEN = [  # Ort, Richtung, Halbmesser, Anteil: ruhige Flächen statt runder Haut
    ((.000, -.008, .058), (0, -1, .35), .030, .55), ((.043, .004, .052), (.55, -1, .30), .018, .7), ((.066, .036, .030), (1, -.35, .10), .020, .7),
    ((.050, .008, -.030), (.70, -1, -.10), .016, .65), ((.062, .034, -.052), (1, -.55, -.20), .022, .7), ((.038, .010, -.082), (.70, -1, -.25), .018, .65), ((.000, -.008, -.104), (0, -1, -.10), .013, .6)]


def schnitze(k):
    """Markante Flächen über die Netzziele hinaus."""
    k.mundz = -.0600; e = k.punkt('joint-l-eye'); o = A(0, e[1], e[2]); n = 13380; V = k.V
    for _ in range(1):
        for c, r, t in SCHUB:
            for s in (1, -1):
                q = (V[:n] - o) * A(s, 1, 1); g = np.exp(-(((q - A(*c)) / A(*r)) ** 2).sum(1)); V[:n] += g[:, None] * A(*t) * A(s, 1, 1)
    for c, r, t, a in EBENEN:
        for s in ((1, -1) if c[0] else (1,)):
            r_ = norm(A(*r)); q = (V[:n] - o) * A(s, 1, 1) - A(*c); h = q @ r_; l = np.linalg.norm(q - h[:, None] * r_, axis=1); g = np.exp(-(l / t) ** 4) * (np.abs(h) < .02)
            if g.sum() < 2: print('Ebene ohne Punkte', c); continue
            m = (g * h).sum() / g.sum(); V[:n] += (g * a * (m - h))[:, None] * r_ * A(s, 1, 1)
    k.V = V + L.laecheln(k, .45, .12); k.V = L.vor_auge(k, k.V)


def kopf():
    """Körper mit Funkes Gesicht in Ruhelage."""
    k = Koerper(ziele(), 1.80, beine=1.08, kopf=1.17, augen=1.40); schnitze(k)
    return k


# ------------------------------------------------------------------------------------------------ im Rahmen des Kopfes (Augenmitte = Ursprung wie bei Helm und Maske)
VOR = -.0700
_ab = {}


def lade():
    """Einmal bauen: Netz, Suchbaum, Augen, Lippen, Lidkanten. Alles in Metern um die Augenmitte."""
    if _ab: return _ab
    import bpy
    from mathutils.bvhtree import BVHTree
    k = kopf(); e = k.punkt('joint-l-eye'); o = A(0, e[1] - VOR, e[2]); hals = lambda V: _schlank(V - o)
    X, Q, T = k.fein('body', 2); Q = hals(Q); lip = np.clip(k.maske_fein('mpfb_lips.jpg', stufen=2) * 1.2, 0, 1) * (np.abs(Q[:, 0]) < .045) * (Q[:, 1] < -.03) * (np.abs(Q[:, 2] + .078) < .03); g = lambda q: (q[:, 2] > -.205) & (np.abs(q[:, 0]) < .125)
    _, Q0, T0 = k.fein('body', 0); n0 = len(Q0); T = T[g(Q)[T].all(1)]; T0 = T0[g(Q)[T0].all(1)]                       # die ersten n0 Punkte des feinen Netzes sind die groben, schon an ihrem Endort
    be, inv = np.unique(np.concatenate([T.ravel(), T0.ravel()]), return_inverse=True); F, G = inv[:T.size].reshape(-1, 3), inv[T.size:].reshape(-1, 3)
    au = {}
    for s, q in ((-1, 'r'), (1, 'l')):
        u = np.concatenate([k.V[a:b + 1] for a, b in k.gr['helper-%s-eye' % q]]) - o; au[s] = ((u.max(0) + u.min(0)) / 2, np.ptp(u, 0)[2] / 2 * .955)
    li = {(s, j): k.fein('helper-%s-eyelashes-%d' % (q, j), 2)[1] - o for s, q in ((-1, 'r'), (1, 'l')) for j in (1, 2)}
    _ab.update(k=k, o=o, V=Q[be], F=F, G=G, wer=be, n0=n0, lippen=lip[be], augen=au, lid=li, baum=BVHTree.FromPolygons(Q[be].tolist(), F.tolist())); return _ab


def _schlank(q):
    """Hals unter dem Kragen schmal auslaufen lassen, Schultern gehören zur Jacke."""
    c = A(0, .055, 0); r = np.hypot(q[:, 0], q[:, 1] - c[1]); t = w(-.120, -.165, q[:, 2]); f = 1 - t * (1 - np.minimum(1, .066 / np.maximum(r, 1e-6))); q = q.copy(); q[:, 0] *= f; q[:, 1] = c[1] + (q[:, 1] - c[1]) * f; return q


def abstand(P):
    """Vorzeichenabstand zur Haut (außen +)."""
    from mathutils import Vector
    b = lade()['baum']; aus = np.empty(len(P))
    for i, p in enumerate(P):
        o, n, _, d = b.find_nearest(Vector(p)); aus[i] = d if (Vector(p) - o).dot(n) > 0 else -d
    return aus


def strahl(o, r):
    """Äußerster Treffer von außen auf die Haut in Richtung r ab o."""
    from mathutils import Vector
    r = norm(np.asarray(r, float)); x = lade()['baum'].ray_cast(Vector(np.asarray(o) + r * .5), Vector(-r)); return np.array(x[0])


if __name__ == '__main__':
    import bpy, sys, funke_schau as S
    from PIL import Image
    from held_koerper import netz
    bpy.ops.wm.read_factory_settings(use_empty=True)
    k = kopf(); e = k.punkt('joint-l-eye'); P, Q, T = k.fein('body', 2); g = Q[:, 2] > e[2] - .22; T = T[g[T].all(1)]; T = T[(np.abs(Q[T, 0]) < .13).all(1)]
    m = bpy.data.materials.new('ton'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.36, .22, .16, 1); b.inputs['Roughness'].default_value = .6
    o = netz('kopf', Q - A(0, 0, e[2] - 1.66), T, m); h = Q[Q[:, 2] > e[2] - .11]; print('MASS Scheitel bis Auge', (Q[:, 2].max() - e[2]).round(4), 'Breite', np.ptp(h[:, 0]).round(3), 'Auge', e.round(4))
    we = bpy.data.materials.new('auge'); we.use_nodes = True; we.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.8, .75, .7, 1)
    for s in 'lr':
        ix = np.concatenate([np.arange(a, b_ + 1) for a, b_ in k.gr['helper-%s-eye' % s]]); q = k.V[ix]; c = (q.max(0) + q.min(0)) / 2; r = np.ptp(q, 0)[2] / 2 * .955
        for rr, dy, ma in ((r, 0, we), (r * .56, -r * .50, None)):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=rr, location=c + A(0, dy - .0, 1.66 - e[2]), segments=32, ring_count=16); u = bpy.context.active_object; [setattr(p, 'use_smooth', True) for p in u.data.polygons]
            u.scale[1] = 1 if ma else .9
            if ma: u.data.materials.append(ma)
            else:
                n = bpy.data.materials.new('iris'); n.use_nodes = True; n.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.02, .10, .12, 1); u.data.materials.append(n)
    li = S.buehne(32); B = []
    for g in (0, -35, 90):
        S.knipse('/tmp/funke_k.png', g, 700, 800, (0, -.04, 1.66), .40, 1, li); B.append(Image.open('/tmp/start/k.png').convert('RGB'))
    b = Image.new('RGB', (2100, 800)); [b.paste(x, (i * 700, 0)) for i, x in enumerate(B)]; b.save(sys.argv[1], quality=90)
