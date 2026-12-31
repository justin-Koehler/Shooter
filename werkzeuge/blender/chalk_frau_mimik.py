"""Chalks Gesichtsausdrücke als Verschiebung der Punkte (cm, Kopfmaße). Gleiche Punkte, gleiche Dreiecke: taugt für Formschlüssel im Spiel."""
import numpy as np

MZ = -5.6
AUGE = np.array([2.95, .75, -.35])                      # linkes Auge; rechts gespiegelt
# je Ausdruck: (Name der Regung, Stärke links, Stärke rechts). Die Zahlen folgen den Muskelbewegungen (AU) aus Justins Vorgabe.
AUSDRUCK = dict(
    neutral={}, laecheln=dict(winkel=(.75, .4), lippen=.55, wange=(.6, .35), lidU=(.25, .15)),
    grinsen=dict(winkel=(1.25, .55), lippen=.9, wange=(1, .5), lidU=(.55, .3), braueA=(.5, 0)),
    selbstbewusst=dict(winkel=(.8, .2), braueA=(.8, -.1), lidO=(.18, .18)),
    skeptisch=dict(braueA=(1.2, -.6), winkel=(.25, -.35), lidO=(.12, .25)),
    ueberrascht=dict(braueA=(1, 1), braueI=(.9, .9), lidO=(-.35, -.35), kiefer=.7, lippen=.3),
    konzentriert=dict(braueI=(-.7, -.7), lidO=(.22, .22), lidU=(.35, .35), winkel=(-.1, -.1)),
    veraergert=dict(braueI=(-1.3, -1.3), braueA=(.3, .3), lidU=(.45, .45), winkel=(-.5, -.5), lippen=.35),
    enttaeuscht=dict(braueI=(.3, .3), lidO=(.3, .3), winkel=(-.6, -.45)),
    traurig=dict(braueI=(1.1, 1.1), braueA=(-.5, -.5), lidO=(.25, .25), winkel=(-.8, -.8)),
    lachend=dict(winkel=(1.2, .9), lippen=.8, kiefer=1.0, wange=(1.1, .9), lidO=(.55, .55), lidU=(.7, .7)),
    nervoes=dict(braueI=(.8, .5), winkel=(.2, -.3), lippen=.4, lidO=(-.1, -.1)),
    erschrocken=dict(braueA=(.9, .9), braueI=(1.2, 1.2), lidO=(-.45, -.45), kiefer=.95, winkel=(-.5, -.5), lippen=.5),
    blinzeln=dict(lidO=(1, 1)),
    # Namen, die quelle/chalkleben.js und orifigur.js abrufen
    kampfgrinsen=dict(winkel=(1.1, .6), lippen=.7, braueI=(-.9, -.9), lidU=(.35, .35)),
    schmerz=dict(braueI=(.9, .9), lidO=(.7, .7), lidU=(.7, .7), winkel=(-.5, -.5), lippen=.5))
# die Liste aus der zweiten Art Direction (31.12.)
AUSDRUCK.update(
    schmunzeln=dict(winkel=(.45, .15), wange=(.25, 0)),
    schief=dict(winkel=(1.3, .15), lippen=.55, wange=(.9, .1), lidU=(.45, 0), lidO=(.08, .08), braueA=(.9, -.2)),
    freude=dict(winkel=(1.15, .85), lippen=.85, wange=(1, .85), lidU=(.45, .4), braueA=(.4, .4)),
    angst=dict(braueI=(1.3, 1.3), braueA=(-.3, -.3), lidO=(-.35, -.35), winkel=(-.45, -.45), lippen=.2),
    blinzeln_l=dict(lidO=(1, 0)), blinzeln_r=dict(lidO=(0, 1)),
    braue_hoch_l=dict(braueA=(1.3, 0), braueI=(.6, 0)), braue_hoch_r=dict(braueA=(0, 1.3), braueI=(0, .6)),
    braue_runter=dict(braueI=(-1.1, -1.1), braueA=(-.4, -.4)),
    kneifen=dict(lidO=(.3, .3), lidU=(.7, .7)), kiefer_auf=dict(kiefer=1.0))
AUSDRUCK.update(lachen=AUSDRUCK['lachend'], stolz=AUSDRUCK['schief'], staunen=AUSDRUCK['ueberrascht'])


# Mund gerade (Justin, 31.12.): beide Mundwinkel und Wangen bewegen sich gleich
for _a in AUSDRUCK.values():
    for _k in ('winkel', 'wange'):
        if _k in _a: _a[_k] = (sum(_a[_k]) / 2,) * 2


def _g(x, mitte, r): return np.exp(-((x - mitte) / r) ** 2)


def forme(name, teil, v):
    """teil: Name des Netzes (Zähne oben bleiben am Schädel, Zähne unten und Zunge gehen mit dem Kiefer)."""
    w = AUSDRUCK[name]; v = np.array(v, float)
    if not w or teil.startswith(('zahn_o', 'auge', 'wimper', 'ph_', 'locke', 'dutt', 'kappe', 'band', 'creole')):
        if not (teil.startswith('wimper') and 'lidO' in w): return v
    x, y, z = v.T.copy(); ax = np.abs(x); s = np.where(x >= 0, 0, 1); vorn = np.clip((2.5 - y) / 1.5, 0, 1)
    zm = MZ + .065 * x ** 2; d = v.copy()                                # Mundspalt
    paar = lambda k: np.take(np.array(w.get(k, (0, 0)), float), s)
    seite = np.where(x >= 0, 1.0, -1.0)
    kiefer = w.get('kiefer', 0); lippen = w.get('lippen', 0)
    if teil.startswith('zahn_u') or teil == 'zunge':
        d[:, 2] -= kiefer * 1.15 + lippen * .15; return d
    unten = np.clip((zm - z) / .05 + .5, 0, 1); breit = np.exp(-(ax / 2.3) ** 4)
    if teil == 'haut':
        tief = np.clip((zm - z) / 1.8, 0, 1); weit = np.clip((2.5 - ax) / 1.1, 0, 1) * (1 - tief) + np.exp(-(ax / 4.2) ** 4) * tief      # Mundwinkel bleiben ganz
        d[:, 2] -= unten * vorn * (kiefer * 1.15 * weit * np.clip((z + 14) / 4, 0, 1) + lippen * .38 * breit * _g(z, zm, 2.0))
        d[:, 2] += (1 - unten) * vorn * lippen * .16 * breit * _g(z, zm, .9)
    ecke = _g(ax, 2.3, 1.2) * _g(z, zm, 1.2) * vorn; k = paar('winkel')
    d[:, 2] += .62 * k * ecke; d[:, 0] += .34 * seite * np.maximum(k, 0) * ecke; d[:, 1] += .2 * np.maximum(k, 0) * ecke
    wange = _g(ax, 3.5, 1.7) * _g(z, -3.0, 1.5) * vorn; k = paar('wange'); d[:, 2] += .38 * k * wange; d[:, 1] -= .18 * k * wange
    braue = _g(z, 2.0, 1.25) * vorn
    d[:, 2] += braue * (.55 * paar('braueA') * _g(ax, 4.0, 1.7) + .5 * paar('braueI') * _g(ax, 1.3, 1.3))
    # Lider drehen um den Augapfel
    ry, rz = y - AUGE[1], z - AUGE[2]; rx = ax - AUGE[0]; r = np.sqrt(rx ** 2 + ry ** 2 + rz ** 2); el = np.degrees(np.arctan2(rz, -ry))
    nah = np.clip((3.0 - r) / .5, 0, 1) * (ry < 0) * np.clip((2.3 - np.abs(rx)) / .7, 0, 1)
    ob = nah * np.clip((el + 6) / 8, 0, 1) * np.clip((62 - el) / 34, 0, 1); un = nah * np.clip((2 - el) / 8, 0, 1) * np.clip((el + 58) / 30, 0, 1)
    if teil.startswith('braue'): ob = ob * 0; un = un * 0
    a = np.radians(16 * paar('lidU') * un - 43 * paar('lidO') * ob)        # lidO/lidU > 0: Lid schließt
    d[:, 1] += (ry * np.cos(a) - rz * -np.sin(a)) - ry; d[:, 2] += (-ry * np.sin(a) + rz * np.cos(a)) - rz
    return d
