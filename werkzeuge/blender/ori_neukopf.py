"""Oris bemalter Kopf (ori_stil.py, Form aus ori_form.py) als Bauteile für die Figur: ersetzt im Schritt `kopf` von
held_ori.py den alten Kopf. Die Farben (je Punkt) übernimmt ori_malen unverändert ins Texturblatt."""
import numpy as np
from ori_kleid import Teil
from funke_spielkopf_teile import weniger
from ori_form import AC, AR, lid_z, LID_O, LID_U, A, norm, stufe, hexf
import ori_stil

CM = .01
OHNE = ('kragen', 'mantel', 'futter', 'gold', 'falz', 'revers', 'rg', 'hemd', 'bahn', 'sen_')     # nur für den Entwurf: Papier am Hals


def mimik(V):
    """Fünf Ausdrücke als Verschiebung (cm) je Punkt; Namen wie bisher, damit quelle/orifigur.js sie findet."""
    x, y, z = V.T; ax = np.abs(x); vorn = stufe(2.0, .0, y); bog = np.clip(1 - ((ax - 3.1) / 1.75) ** 2, 0, 1)
    fleck = lambda cx, cz, rx, rz: np.exp(-(((ax - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)) * vorn
    D = {n: np.zeros_like(V) for n in ('blinzeln', 'laecheln', 'ernst', 'sprechen', 'staunen')}
    zo = lid_z(ax) + LID_O * bog; w = stufe(zo + 1.1, zo + .15, z) * stufe(zo - .35, zo - .1, z) * (bog > 0) * vorn
    z1 = z - (LID_O + LID_U + .06) * bog * w; ball = AC[1] - np.sqrt(np.clip((AR + .26) ** 2 - (ax - 3.1) ** 2 - (z1 - AC[2]) ** 2, 0, None))
    D['blinzeln'][:, 2] = z1 - z; D['blinzeln'][:, 1] = np.where(w > .02, np.minimum(y, ball) - y, 0)
    m = fleck(2.4, -7.1, 1.0, .9); D['laecheln'][:, 2] = .32 * m + .12 * fleck(4.0, -3.5, 1.4, 1.2); D['laecheln'][:, 0] = .18 * m * np.sign(x)
    D['ernst'][:, 2] = -.30 * fleck(1.6, 1.2, 1.4, .8)
    D['staunen'][:, 2] = .42 * fleck(2.6, 1.5, 2.6, .9)
    D['sprechen'][:, 2] = -.45 * stufe(-6.9, -7.05, z) * stufe(-10.8, -9.0, z) * stufe(3.4, 1.5, ax) * vorn
    return D


def ersetze(alt, augen, R):
    """alt: Teile des bisherigen Kopfs, augen: {l, r: (Mitte, Blick, Radius)}, R: Drehung des Kopfs. -> Teile, Augen, Knoten."""
    mitte = (augen['l'][0] + augen['r'][0]) / 2
    welt = lambda v: ((v - A(0, AC[1], AC[2])) * CM) @ R.T + mitte
    neu = ori_stil.teile; aus = []
    # vom alten Kopf bleibt nur die Brust im offenen Kragen
    g = next(t for t in alt if t.name == 'gesicht'); q = (g.P - mitte) @ R; T = g.T[(q[g.T][:, :, 2] < -.135).all(1)]; u, i = np.unique(T, return_inverse=True)
    h = Teil('hals', g.P[u], i.reshape(-1, 3), 'haut', 'koerper', 900, dichte=1.5); h.farben = np.tile(hexf('bb805f'), (len(u), 1)); aus.append(h)
    def einziehen(v):                                     # unten taucht der neue Hals in die Brust: kein Absatz
        v = v.copy(); k = 1 - .07 * stufe(-11.8, -15.2, v[:, 2]); v[:, 0] *= k; v[:, 1] = 9 + (v[:, 1] - 9) * k
        return welt(v)
    haare = [n for n in neu if not n.startswith(OHNE) and n != 'haut' and not n.startswith('auge') and n != 'braue']
    summe = sum(len(neu[n][1]) for n in haare)
    for n, (v, t, c, art) in neu.items():
        if n.startswith(OHNE): continue
        if n.startswith('auge'):
            s = 'l' if v[:, 0].mean() > 0 else 'r'; e = Teil('auge_' + s, welt(v), t, 'auge', 'auge_' + s, 420, dichte=4.0)
        elif n == 'haut':
            t = t[(v[t][:, :, 2] > -15.5).all(1)]; u, i = np.unique(t, return_inverse=True); v, t, c = v[u], i.reshape(-1, 3), c[u]
            e = Teil('gesicht', einziehen(v), t, 'haut', 'koerper', 10000, dichte=3.8)
            a, b = weniger(v, t, 10000); e.leicht = (einziehen(a), b); e.formen = {n_: (d * CM) @ R.T for n_, d in mimik(a).items()}
        elif n == 'braue':
            e = Teil('wimper', welt(v), t, 'haar', 'kopf', 320, dichte=2.0)
        else:
            kn = 'knoten' if n == 'band' or n[0] == 'k' and n != 'kappe' else 'locke' if n[0] == 'w' else 'kopf'
            e = Teil(n, welt(v), t, 'haar', kn, 900 if n == 'kappe' else max(70, int(len(t) / summe * 14000)), dichte=1.2)
        e.farben = np.clip(c, 0, 1); aus.append(e)
    neue_augen = {s: (welt((AC * A(1 if s == 'l' else -1, 1, 1))[None])[0], augen[s][1], AR * CM) for s in 'lr'}
    return aus, neue_augen, welt(A(0, 12.8, 11.0)[None])[0]
