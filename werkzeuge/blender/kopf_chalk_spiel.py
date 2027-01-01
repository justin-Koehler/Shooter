"""Chalks bemalter Kopf (kopf_chalk_farbe.py) fürs Spiel: ersetzt Kopf und Haar in modelle/chalk.glb, nah und fern. Beliebig oft aufrufbar.

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 kopf_chalk_spiel.py ordner [ziel.glb]     danach npm run bauen
Nimmt ordner/kopf.npz und ordner/farbe.npz aus kopf_chalk_farbe.py. Körper und Skelett bleiben, wie chalk_frau_spiel.py sie gebaut hat.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from scipy.interpolate import CubicSpline
from kopf_spiel import *
from kopf_malen import auge, mix
from kopf_chalk_farbe import AUGE, Kopf_
from kopf_chalk import ZIELE
import kopf_chalk_haar as CH
import kopf_mimik

GLB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'chalk.glb')
S = .0106                                                                   # Meter je cm
kopf_mimik.BOGEN = kopf_mimik.BOGEN * A(.93, 1) + A(0, .12)                      # schmaler Mund: die Zähne stünden sonst in den Mundwinkeln heraus
HEBE = A(0, .014, 0)                                                        # etwas höher als die alten Augen: das neue Kinn reicht tiefer, der Hals bleibt frei
JE = 90 * 44 + 2                                                            # Punkte je Strähne (Zug in kopf_chalk_haar.py)


def strang(T, n, von, bis, ringe, seiten, platz, ab=0):
    t = T[n]; return [dict(V=t['V'][o:o + 3960].astype(float).reshape(90, 44, 3), C=t['C'][o:o + 3960], rau=t['rau'][o:o + 3960], ringe=ringe, seiten=seiten, platz=platz, name=n) for o in (ab + i * JE for i in range(von, bis))]


def haarteile(T):
    """53 Strähnen, Kern des Dutts und Haarband: straffe Züge grob, Locken und Hauptsträhne feiner."""
    zahl = len(T['masse']['V']) // JE; aus = strang(T, 'masse', 0, 15, 9, 7, 1.) + strang(T, 'masse', 15, zahl, 17, 7, 1.15) + strang(T, 'farbe', 0, 1, 26, 10, 2.2) + strang(T, 'farbe', 1, 2, 22, 7, 1.3) + strang(T, 'locken', 0, len(T['locken']['V']) // JE, 13, 5, .45) + strang(T, 'dutt', 0, 9, 10, 7, .9, 2304)
    d, b = T['dutt'], T['band']; aus.append(dict(V=d['V'][:2304].astype(float).reshape(48, 48, 3), C=d['C'][:2304], rau=d['rau'][:2304], ringe=7, seiten=10, platz=.3, name='kern'))
    for s in (1, -1):                                                       # goldene Kreolen am Ohrläppchen
        a, q = np.meshgrid(np.linspace(0, 2 * np.pi, 49), np.linspace(0, 2 * np.pi, 16, endpoint=False), indexing='ij'); w = .88 + .11 * np.cos(q); V = A(7.3 * s, 6.65, -4.72) + np.stack([.11 * np.sin(q) * s - .14 * s * w * np.cos(a), w * np.sin(a), w * np.cos(a)], -1)
        aus.append(dict(V=V, C=np.tile(A(.80, .52, .16), (V[..., 0].size, 1)), rau=np.full(V[..., 0].size, .3), ringe=21, seiten=6, platz=.2, name='ring'))
    r = np.r_[0:1920, 0:20]; aus.append(dict(V=b['V'][r].astype(float).reshape(97, 20, 3), C=b['C'][r], rau=b['rau'][r], ringe=33, seiten=5, platz=.35, name='band')); return aus


def linien(d, T):
    """Die rasierten Linien je Bildpunkt neu ziehen: das feine Netz ist gröber als ihre Kante. Das Fell daneben wird von weiter außen gespiegelt."""
    k = Kopf_(d); K = [k.anlegen(CubicSpline(np.linspace(0, 1, len(l)), np.array(l, float))(np.linspace(0, 1, 260))) for l in CH.LINIEN]; K = np.concatenate([CubicSpline(np.linspace(0, 1, 260), q)(np.linspace(0, 1, 2000)) for q in K])
    b = cKDTree(K); R = T['rasur']; RV = R['V'].astype(float); RN = normalen(RV, dreiecke(R['F'])); rb = cKDTree(RV); weit = .36
    def nach(P, C, ra, N):
        dd, i = b.query(P, distance_upper_bound=weit); j = np.where(np.isfinite(dd))[0]; dd, i = dd[j], i[j]; p = P[j]; u = (i % 2000) / 1999; f = p + (p - K[i]) / np.maximum(dd, 1e-4)[:, None] * 2 * (weit - dd)[:, None]
        a, q = rb.query(f, k=3); w = 1 / (a + .01); w /= w.sum(1, keepdims=True); misch = lambda z: np.einsum('ij,ij...->i...', w, z[q]); nah = stufe(.5, .2, a[:, 0])[:, None]                          # ohne Fell daneben (Ohr, Stirn) bleibt alles, wie es ist
        hc, hr, hn = naechste(T['haut'], p, N[j]); breit = .5 * (.30 + .12 * np.sin(np.pi * u)) * stufe(0, .07, u) * stufe(1, .93, u); l = stufe(breit + .025, breit - .025, dd)[:, None]; saum = (stufe(breit + .11, breit + .01, dd)[:, None] * (1 - l))
        c = misch(R['C'][:, :3]) * (1 - .25 * saum) * (1 - l) + hc * 1.06 * l; n = norm(misch(RN) * (1 - l) + hn * l)
        C[j] = C[j] * (1 - nah) + c * nah; N[j] = norm(N[j] * (1 - nah) + n * nah); ra[j] = ra[j] * (1 - nah[:, 0]) + (misch(R['rau']) * (1 - l[:, 0]) + hr * l[:, 0]) * nah[:, 0]; return C, ra, N
    return nach


def gewichte(z, art, teil=None):
    """Kopf starr am Kopfknochen, Hals weich zur Brust, lose Strähnen links federn am Knochen locke."""
    V = z['V']; x, y, h = V.T
    if art == 'haut': a = stufe(-6.5, -10, h - .25 * np.clip(y, 0, 6)); b = stufe(-12, -16.5, h); return dict(kopf=1 - a, hals=a * (1 - b), brust=a * b)
    if art == 'auge': return dict(kopf=1 + 0 * x)
    w = np.isin(teil, ['masse', 'farbe']) * stufe(2.5, 4.5, x) * stufe(2.5, -8, h) * .8; return dict(kopf=1 - w, locke=w)


def kopfschmuck(g):
    """Nach chalk_frau_spiel.py: vom früheren Kopf bleiben nur die Kopfhörer um den Hals (starr an der Brust), nah und fern, samt ihrem Teil der Bilder."""
    import io
    j = g.j; G = g.gelenke(); brust = G['brust'][0]; wurzel = j['nodes'][g.knoten('held_chalk')]
    for knoten, name in (('haarnah', 'hoerer'), ('fern', 'hoererfern')):
        m = j['meshes'][j['nodes'][g.knoten(knoten)]['mesh']]; p = next(p for p in m['primitives'] if j['materials'][p['material']]['name'] == 'kopf_ffffff'); a = p['attributes']
        roh = lambda i, typ, n: np.frombuffer(g.teile[j['accessors'][i]['bufferView']], typ).reshape(-1, n); T = roh(p['indices'], '<u4', 3); J, W = roh(a['JOINTS_0'], 'u1', 4), roh(a['WEIGHTS_0'], '<f4', 4); ganz = ((J == brust) * W).sum(1) > .99; V = roh(a['POSITION'], '<f4', 3)
        import scipy.sparse as sp, scipy.sparse.csgraph as cs
        ort, nr = np.unique(np.round(V, 5), axis=0, return_inverse=True); nr = nr.ravel(); n = len(ort); _, t = cs.connected_components(sp.coo_matrix((np.ones(3 * len(T)), (nr[T].ravel(), nr[np.roll(T, -1, 1)].ravel())), (n, n))); t = t[nr]     # der Halsansatz der Haut hängt auch an der Brust: nur ganze Teile zählen
        gut = np.bincount(t, ganz) == np.bincount(t); T = T[gut[t[T]].all(1)]; i, f = np.unique(T, return_inverse=True); uv = roh(a['TEXCOORD_0'], '<f4', 2)[i].astype(float); T = f.reshape(-1, 3); print(name, len(T), 'Dreiecke')
        st = j['materials'][p['material']]; bild = j['textures'][st['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; B = np.array(Image.open(io.BytesIO(g.teile[j['images'][bild]['bufferView']]))); da = np.zeros(B.shape[:2], bool); O, _, _ = rastern(uv, T, len(B)); da[O[:, 0], O[:, 1]] = True
        nah = distance_transform_edt(~da) < 5; B[~nah] = B[da].mean(0); b = io.BytesIO(); Image.fromarray(B).save(b, 'JPEG', quality=86, subsampling=1); j['materials'].append({'name': 'bild_ffffff', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': g.bild('chalk_' + name, b.getvalue())}, 'metallicFactor': 0, 'roughnessFactor': .6}})
        f4 = lambda x: x.astype('<f4'); w = np.zeros((len(i), 4)); w[:, 0] = 1; jo = np.zeros((len(i), 4), 'u1'); jo[:, 0] = brust
        j['meshes'].append({'name': name, 'primitives': [{'attributes': {'POSITION': g.feld(f4(V[i]), 'VEC3'), 'NORMAL': g.feld(f4(roh(a['NORMAL'], '<f4', 3)[i]), 'VEC3'), 'TEXCOORD_0': g.feld(f4(uv), 'VEC2'), 'JOINTS_0': g.feld(jo, 'VEC4', 5121), 'WEIGHTS_0': g.feld(f4(w), 'VEC4')}, 'indices': g.feld(T.ravel().astype('<u4'), 'SCALAR', 5125), 'material': len(j['materials']) - 1}]})
        j['nodes'].append({'name': name, 'mesh': len(j['meshes']) - 1, 'skin': 0}); wurzel['children'].append(len(j['nodes']) - 1)


if __name__ == '__main__':
    t0 = time.time(); ordner = sys.argv[1]; d = dict(np.load(ordner + '/kopf.npz')); E = np.load(ordner + '/farbe.npz'); T = {}
    for a in E.files: n, b = a.rsplit('_', 1); T.setdefault(n, {})[b] = E[a]
    def eins(*namen): V, F = zusammen([T[n] for n in namen]); return dict(V=V, F=F, C=np.concatenate([T[n]['C'][:, :3] for n in namen]), rau=np.concatenate([T[n]['rau'] for n in namen]))
    T['kurz'] = eins('kappe', 'rasur'); T['schopf'] = eins('masse', 'dutt', 'band', 'farbe', 'locken'); r = float(d['augr']) * 1.02; HT = haarteile(T); H = gitter(HT); namen = np.array([t['name'] for t in HT])
    K = kopf(d, T, {n: auge(d['VS'], d['FS'], d['auge'] * [s, 1, 1], r, AUGE, mit_iris=False, wimpern=.42)[0] for s, n in ((1, 'l'), (-1, 'r'))}, gr_haar=2048, haar=H, nach=linien(d, T), gesicht=ZIELE, ruhige=('laecheln_l', 'laecheln_r', 'braue_l', 'braue_r', 'braue_tief', 'braue_druck', 'wange'), lidglatt=6)
    fh = H[0](.6, .72); fh = dict(V=fh['V'], N=fh['N'], uv=fh['uv'], T=fh['T'], teil=namen[fh['teil']], formen={}); fh['ao'] = K['haar']['ao'][cKDTree(K['haar']['V']).query(fh['V'])[1]]; K['haar']['teil'] = namen[H[0]()['teil']]; fk = leichter(K['haut'], 3800); print('fern', len(fk['T']), '+', len(fh['T']), 'Dreiecke')
    # ---- in die GLB: bisherigen Kopf abhängen, die Augen kommen an ihren alten Platz
    g = Glb(GLB); j = g.j; alt = g.knoten('hoerer') is None
    if alt: kopfschmuck(g)
    weg = [i for i, k in enumerate(j['nodes']) if k.get('name') in ('kopfnah', 'haarnah', 'augen', 'kopffern', 'haarfern')]; wurzel = j['nodes'][g.knoten('held_chalk')]; wurzel['children'] = [c for c in wurzel['children'] if c not in weg]
    neu = {i: n for n, i in enumerate(i for i in range(len(j['nodes'])) if i not in weg)}; j['nodes'] = [j['nodes'][i] for i in neu]; wurzel['children'] = [neu[c] for c in wurzel['children']]; assert max(j['skins'][0]['joints'], default=0) < min(weg)
    fern = j['meshes'][j['nodes'][g.knoten('fern')]['mesh']]; fern['primitives'] = [p for p in fern['primitives'] if j['materials'][p['material']]['name'] != 'kopf_ffffff']
    G = g.gelenke(); ort = (G['auge_l'][1] + G['auge_r'][1]) / 2; print('Augenmitte', ort, 'Augenabstand alt %.2f cm, neu %.2f' % ((G['auge_l'][1] - G['auge_r'][1])[0] / S, 2 * d['auge'][0])); ort += HEBE; ort[0] = 0
    st = {}
    for a, n, B in (('haut', 'chalk_gesicht', K['blatt']), ('haar', 'chalk_haar', K['blatt_haar'])): st[a] = [g.bild(n + e, b) for e, b in zip(('', '_n', '_r'), B.bilder())]
    st['auge'] = st['haut']; st = {a: g.stoff(a + '_fffffa', b) for a, b in st.items()}; t = {k: AUGE[k] for k in ('weiss', 'rand', 'tief', 'mitte', 'hell', 'kranz')}; me = spielmass(d['auge'][None], S)[0]
    for name, art, z in (('kopfnah', 'haut', K['haut']), ('haarnah', 'haar', K['haar']), ('augen', 'auge', K['auge']), ('kopffern', 'haut', fk), ('haarfern', 'haar', fh)):
        j['meshes'].append({'name': name, 'primitives': [g.netz(name, z, st[art], S, ort, gewichte(z, art, z.get('teil')))], **({'weights': [0] * len(z['formen']), 'extras': {'targetNames': list(z['formen'])}} if z['formen'] else {})})
        j['nodes'].append({'name': name, 'mesh': len(j['meshes']) - 1, 'skin': 0, **({'extras': {'kopf': {'wer': 'chalk', 'formen': list(z['formen']), 'lage': [round(float(v), 5) for v in ort] + [0, 0, 0, 1], 'auge': [round(float(v), 5) for v in me], 'r': round(r * S, 5), 'iris': .53, 'pupille': .215, 'senk': 1.7, 'toene': t}}} if name == 'kopfnah' else {})}); wurzel['children'].append(len(j['nodes']) - 1)
    g.schreibe(sys.argv[2] if len(sys.argv) > 2 else GLB); print(round(time.time() - t0), 's')
