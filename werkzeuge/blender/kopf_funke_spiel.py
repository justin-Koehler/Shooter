"""Funkes bemalter Kopf (kopf_funke_farbe.py) fürs Spiel: ersetzt den Knoten "offen" samt "schopf" in modelle/helden.glb. Beliebig oft aufrufbar.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_funke_spiel.py ordner [ziel.glb]     danach npm run bauen
Nimmt ordner/kopf.npz und ordner/farbe.npz aus kopf_funke_farbe.py.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_spiel import *
from kopf_malen import auge
from kopf_funke_farbe import AUGE
from kopf_funke import ZIELE

GLB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'helden.glb')
LAGE = dict(mitte=(-.0062, .152, .090), gier=4.7, nick=4., roll=5., s=.0102)        # Augenmitte am Knoten "kopf" (m), Drehung (Grad), Meter je cm
OHNE = [((0, -1.75, -8.22), (1.1, 1.03, .52)), ((1.1, -3, -4.2), (1.2, 2, .58))]         # Flusen unter der Lippe und im Nasenloch
NASE = (1., -3.2, -4.25), .7

if __name__ == '__main__':
    t0 = time.time(); ordner = sys.argv[1]; d = dict(np.load(ordner + '/kopf.npz')); E = np.load(ordner + '/farbe.npz'); T = {}
    for a in E.files: n, b = a.rsplit('_', 1); T.setdefault(n, {})[b] = E[a]
    r = float(d['augr']) * 1.02; K = kopf(d, T, {n: auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE, mit_iris=False)[0] for s, n in ((1, 'l'), (-1, 'r'))}, ohne=OHNE, nase=NASE, gesicht=ZIELE)
    g = Glb(GLB); s = LAGE['s']; blatt = lambda n, B: [g.bild(n + e, b) for e, b in zip(('', '_n', '_r'), B.bilder())]; hb, sb = blatt('funke_gesicht', K['blatt']), blatt('funke_schopf', K['blatt_haar'])
    offen, schopf = g.knoten('offen'), g.knoten('schopf'); ho = g.stoff('haut_fffffa', hb)
    g.j['meshes'] += [{'name': 'offen', 'primitives': [g.netz('haut', K['haut'], ho, s)]}, {'name': 'augapfel', 'primitives': [g.netz('auge', K['auge'], g.stoff('auge_fffffa', hb), s)]}, {'name': 'schopf', 'primitives': [g.netz('haar', K['haar'], g.stoff('haar_fffffa', sb), s)]}]; m = len(g.j['meshes'])
    y, x, z = np.radians([LAGE['gier'], LAGE['nick'], LAGE['roll']]) / 2; from mathutils import Quaternion as Q; q = Q((np.cos(y), 0, np.sin(y), 0)) @ Q((np.cos(x), np.sin(x), 0, 0)) @ Q((np.cos(z), 0, 0, np.sin(z)))
    if g.knoten('augapfel') is None: g.j['nodes'].append({})
    aug = g.knoten('augapfel') or len(g.j['nodes']) - 1; g.j['nodes'][aug] = {'name': 'augapfel', 'mesh': m - 2}           # eigener Knoten: ein Netz mit Formen darf keine Teile ohne Formen haben
    me = spielmass(d['auge'][None], s)[0]; t = {k: AUGE[k] for k in ('weiss', 'rand', 'tief', 'mitte', 'hell', 'kranz')}
    g.j['nodes'][offen] = {'name': 'offen', 'mesh': m - 3, 'children': [aug, schopf], 'translation': list(LAGE['mitte']), 'rotation': [q.x, q.y, q.z, q.w],
                           'extras': {'kopf': {'wer': 'funke', 'formen': list(K['haut']['formen']), 'auge': [round(float(v), 5) for v in me], 'r': round(r * s, 5), 'iris': .44, 'pupille': .17, 'senk': 5.7, 'toene': t}}}
    g.j['nodes'][schopf] = {'name': 'schopf', 'mesh': m - 1}; g.schreibe(sys.argv[2] if len(sys.argv) > 2 else GLB); print(round(time.time() - t0), 's')
