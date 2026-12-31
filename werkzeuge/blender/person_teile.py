"""Was die Köpfe der Personen teilen, als Ergänzung zu stil_figur.py: Lider, Schläuche, Grundbemalung, Bildtafel."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stil_figur import *


def lider(f, AC, AR, hoch, tief, schraeg=.10, sack=True):
    """Lider um den Augapfel (Augenmitte AC, Radius AR): Höhle vorher selbst ausheben. hoch/tief = Öffnung in Radien."""
    u = (f.X - AC[0]) / (AR + .25); bog = np.sqrt(np.clip(1 - u ** 2, 0, 1)); oben = AC[2] + hoch * bog + schraeg * u; unten = AC[2] - tief * bog + schraeg * .6 * u
    s = f.kugel(AC, AR + .27); f.dazu(smax(s, oben - f.Z, .08), .16).dazu(smax(s, f.Z - unten, .08), .16)
    f.weg(smax(smax(f.Z - oben, unten - f.Z, .02), np.maximum(f.kugel(AC, AR + 1.0), f.Y - AC[1]), .02), .04)
    if sack: f.dazu(smax(f.kugel(AC + [0, .25, -.55], AR + .25), f.Z - (unten - .35), .2), .35)


def lidkanten(m, AC, AR, hoch, tief, schraeg=.10, oben=('5a2e26', .13, .85), unten=('8f4f45', .09, .6)):
    for h, sg, (farbe, br, deck) in ((hoch, 1, oben), (tief, -1, unten)):
        m.linie([(AC[0] + u * (AR + .25), AC[1] - AR - .3 + .9 * u * u, AC[2] + sg * h * np.sqrt(1 - u * u) + schraeg * (1 if sg > 0 else .6) * u) for u in np.linspace(-.93, .93, 9)], br, farbe, deck)


def rohr(pts, r, farbe, n=120, duenn=False):
    """Schlauch entlang einer Kurve (Brillengestell, Ringe, Wimpern). duenn: läuft zu den Enden spitz aus."""
    C = F.kurve([A(*p) for p in pts], n); q = 14; t = norm(np.gradient(C, axis=0)); a = norm(np.cross(t, A(.3, .5, .8))); b = np.cross(t, a); ph = 2 * np.pi * np.arange(q) / q
    rr = r * (np.sin(np.pi * np.linspace(.04, .96, n))[:, None, None] ** .6 if duenn else np.ones((n, 1, 1)))
    P = (C[:, None] + rr * (np.cos(ph)[None, :, None] * a[:, None] + np.sin(ph)[None, :, None] * b[:, None])).reshape(-1, 3); I = np.arange(n * q).reshape(n, q); J = np.roll(I, -1, 1)
    s = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); T = np.r_[s[:, [0, 1, 2]], s[:, [0, 2, 3]]]; return P, T, np.tile(hexf(farbe), (len(P), 1))


def haut(m, farben, bart=0., bartfarbe='9a7a68', lippen=None, augen=(3.0, -.3), nase=(-4.6, -4.6), mund=-8.3):
    """Lokale Farben eines Gesichts: farben = (Grund, Stirn, Wange, Nase, Augenpartie, Ohr). Setzt auch die Strichrichtungen und malt."""
    V, S = m.V, m.S; x, y, z = S.T
    def fleck(c, r): return stufe(1, .35, np.linalg.norm((S - A(*c)) / A(*r), axis=1))
    grund, stirn, wange, nas, aug, ohr = farben; c = np.broadcast_to(hexf(grund), V.shape).copy()
    c = mix(c, hexf(stirn), stufe(2.5, 4.5, z) * .8); c = mix(c, hexf(wange), fleck((4.2, -2, -4.2), (2.4, 2.6, 2.0)) * .7); c = mix(c, hexf(nas), fleck((0, nase[0], nase[1]), (2.3, 2, 2.0)) * .8)
    c = mix(c, hexf(aug), fleck((augen[0], -2, augen[1]), (2.6, 2.4, 2.0)) * .6); c = mix(c, hexf(ohr), stufe(6.3, 7.0, x) * stufe(-5, -3.5, z) * stufe(3.5, 2.5, z) * .7)
    b = stufe(-5.6, -7.6, z) * stufe(3.5, 0, y) * (1 - fleck((0, nase[0], nase[1]), (2.6, 2.4, 2.0))) * stufe(-15, -13, z); c = mix(c, hexf(bartfarbe), b * bart)
    if lippen: c = mix(c, hexf(lippen), np.clip(fleck((0, -3.2, mund + .45), (2.4, 1.6, .6)) + fleck((0, -3.1, mund - .65), (2.2, 1.6, .75)), 0, 1) * .85)
    m.grund(c)
    m.richtung(fleck((4.5, -1, -4), (3, 4, 3.5)), A(.7, .4, .55)); m.richtung(stufe(-6, -9, z), A(.3, .25, -.9)); m.richtung(fleck((0, -4, -2.5), (1.8, 3, 4)), A(.1, -.3, -1))
    r = S - A(augen[0], -.3, augen[1]); m.richtung(fleck((augen[0], -2, augen[1]), (2.8, 3, 2.3)), np.c_[-r[:, 2], 0 * x, r[:, 0]])
    vorn = stufe(9, 4, y) * stufe(-16, -14, z); ruhig = 1 - .7 * fleck((augen[0], -2, augen[1]), (2.4, 2.5, 1.6))
    m.striche(1500, 1.15, .36, .55, vorn * ruhig, warm=.022); m.striche(2600, .6, .17, .45, vorn, warm=.022); m.C = mix(m.C, m.B, .12)
    if bart: m.striche(1300, .34, .05, .45, b * vorn, farbe=lambda j: m.B[j] * .74, streu=.12, warm=.01)
    return fleck


ANSICHTEN = {'vorn': 0, 'schraeg': 35, 'seite': 90}


def bilder(teile, o, titel, grau=False):
    """Grau und bemalt rendern und zu einer Tafel setzen."""
    from PIL import Image, ImageDraw, ImageFont
    zeige(teile, {n + '-grau': g for n, g in ANSICHTEN.items()}, o, ton=True)
    if not grau: zeige(teile, ANSICHTEN, o, proben=24)
    b = Image.new('RGB', (1920, 1720), (20, 20, 23)); d = ImageDraw.Draw(b); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 32)
    for y, s, t in ((0, '' if not grau else '-grau', titel), (860, '-grau', 'Derselbe Kopf ohne Farbe')):
        d.text((20, y + 10), t, fill='white', font=f)
        for i, n in enumerate(ANSICHTEN): b.paste(Image.open(os.path.join(o, n + s + '.png')).convert('RGB'), (i * 640, y + 60))
    b.save(os.path.join(o, 'tafel.jpg'), quality=92); print('Dreiecke', sum(len(q[1]) for q in teile.values()))


def kappe(f, grund, dick, linie, toene, strich=6, gl=.5):
    """Haarkappe auf dem Schädelfeld grund. linie = ([Winkel 0 vorn .. 180 hinten], [unterste Höhe])."""
    th = np.degrees(np.arctan2(np.abs(f.X), -(f.Y - 4.5))); v, t = f.netz(smax(grund - dick, (np.interp(th, *linie) - f.Z) * .8, .25), 8)
    az = np.arctan2(v[:, 0], -(v[:, 1] - 4)); return v, t, haarfarbe(np.clip((v[:, 1] + 3) / 12, 0, 1), az * strich + v[:, 2] * .4, 3., toene, gl), 'haar'


def ring(n, fn, offen=0, k=180):
    """Raster für stoff(): fn(s, ph), s 0..1 von oben nach unten. offen: Grad, die vorn frei bleiben (sonst Naht hinten)."""
    ph = np.radians(np.linspace(offen, 360 - offen, k)) if offen else np.linspace(np.pi, 3 * np.pi, k)
    return np.stack([fn(s, ph) for s in np.linspace(0, 1, n)])


def rumpf(oben, weit, z, y=6.0, falte=.2):
    """Schultern: Radius oben, Zuwachs nach unten, Höhe des Halsausschnitts."""
    return lambda s, p: np.c_[(oben + weit * s ** .65) * np.sin(p), y - (oben + .2 + 4.8 * s ** .8) * np.cos(p), z - 2.0 * (np.cos(p) * .5 + .5) - 9.5 * s ** 1.9 + falte * np.sin(p * 9 + s * 5) * s]


def kragen(radius, z, hoch, um=0., y=6.0):
    return lambda s, p: np.c_[(radius + 1.8 * s) * np.sin(p), y - (radius + .2 + 1.9 * s) * np.cos(p), z - 2.0 * (np.cos(p) * .5 + .5) + hoch * np.sin(s * np.pi * .62) - um * s ** 3]


def hals(f, breit, tief=0):
    b = breit
    f.dazu(f.koerper([(0, .6 + tief, -8), (b * .75, 2, -8), (b, 5, -6), (b * .95, 8, -2), (0, 9.4, -2), (0, .8 + tief, -22), (b, 2.6, -22), (b * 1.25, 7, -22), (0, 11.5, -22)], .7, True), 1.2)


def schlaefe(f, x, k=.8):
    """Füllt die Grube zwischen Braue, Wange und Ohr (sonst sieht man von der Seite durch)."""
    f.dazu(f.koerper([(x - 1.8, -1.0, 2.4), (x - .3, 0, 2.4), (x, 2, 1), (x - .1, 2, -2.6), (x - 1.5, -1, -2.6), (x - 2.8, 4, 0), (x - 2.8, 4, 3)], .6), k)


def nacken(f, x, k=1.0):
    """Verbindet Kiefer und Hals hinter der Wange."""
    f.dazu(f.koerper([(0, -1, -7), (x * .72, -.5, -7.5), (x * .97, 2, -5), (x, 4, -1), (x * .95, 7, -1), (x * .75, 8.5, -6), (0, 9, -7), (x * .66, 4, -11), (0, 0, -12), (0, 7, -11)], .8, True), k)


# ---------------------------------------------------------------- Anatomie je Person (Justin, 31.12., 14:07)
# Alles wirkt auf alle Teile gleich, damit Lider, Haare und Brille sitzen bleiben. Lage in cm: x links, -y vorn, z hoch.
#   breite: (z, Faktor) quer;  hoehe: (z alt, z neu) für kürzeres Gesicht, Kinn und Hals
#   mass:   (Mitte, Radius, (sx, sy, sz)) vergrößert um die Mitte;  schub: (Mitte, Radius, (dx, dy, dz));  x != 0 gilt gespiegelt
def beide(c, v=None):
    """Ein Eintrag links und rechts gespiegelt; v: Verschiebung, ihr x spiegelt mit."""
    return [(c, v)] if not c[0] else [(c, v), ((-c[0], *c[1:]), None if v is None else (-v[0], *v[1:]))]


ANATOMIE = dict(
    levin=dict(breite=((10, 2, -4, -8, -11.5, -15), (1, 1.02, 1.09, 1.07, .9, .8)), hoehe=((-11, -15, -22), (-11, -13.6, -19)),
               mass=[((3, -2.2, -.2), 3.0, (1.14, 1.06, 1.18)), ((0, -4, -3.6), 3.6, (1, .9, .82))]),
    ruiz=dict(breite=((10, 2, -4, -9, -12, -16), (1, 1, 1.05, 1.15, 1.18, 1.16)), hoehe=((-11, -15, -22), (-11, -14, -20)),
              mass=[((5.2, -1.4, -2.4), 2.6, (1.1, 1.14, 1)), ((0, -3.8, -3.4), 3.8, (1.18, .9, .86))], schub=[((2.8, -3, 1.9), 2.6, (0, -.55, -.1))]),
    nora=dict(breite=((10, 2, -3, -7, -11, -15), (1.05, 1.08, 1.18, 1.16, 1.06, 1.08)), hoehe=((0, -5, -9, -11, -15, -22), (0, -4.5, -7.8, -9.2, -12, -17.5)),
              mass=[((0, -3.9, -3.9), 1.9, (1.14, .93, 1.06)), ((0, -3.1, -7.4), 2.2, (1, 1.12, 1.28))]),
    aydin=dict(breite=((10, 2, -3, -7, -10, -15), (1, 1.02, 1.1, 1.11, 1.02, 1.12)), hoehe=((-10, -14, -22), (-10, -12, -17.5)),
               schub=[((4.2, -1.2, -6.4), 2.6, (.2, -.1, -.8)), ((2.9, -2.8, .6), 1.4, (0, -.1, -.34))]),
    mara=dict(breite=((10, 0, -5, -9, -12), (.98, 1.03, 1, .92, .92)), hoehe=((0, -4.5, -8.5, -12, -15, -22), (0, -3.9, -7.3, -10.4, -13, -19)),
              mass=[((0, -4.6, -3.8), 4.6, (.8, .68, .8)), ((4.6, -1.5, -2), 2.3, (1.1, 1.16, 1.05)), ((2.9, -2.3, -.1), 2.6, (1.12, 1, .9))]),
    ben=dict(breite=((10, -3, -8, -11, -15), (1, .98, 1.02, 1.14, 1.05)), hoehe=((-13, -17, -22), (-13, -15.6, -20)),
             schub=[((4.8, -1.6, -5.8), 2.8, (-.85, .5, 0))], mass=[((0, -4.8, -2.4), 4.2, (1.12, 1.04, .9))], einzeln=[((3, -2.9, .5), 1.3, (0, 0, -.36))]),
    oskar=dict(breite=((10, 2, -4, -9, -15), (1, 1.04, 1.08, 1.02, 1)), hoehe=((0, -6, -12, -15, -22), (0, -5.5, -10.6, -13, -18)),
               mass=[((0, -5, -4.4), 3.8, (1.3, 1.18, 1.18)), ((7.8, 5, -.6), 4.2, (1.16, 1.12, 1.22))], einzeln=[((2.8, -2.2, -7.8), 2.2, (0, 0, .7))]))


def glaetten(V, T, n=40):
    """Taubin-Glättung der Haut: nimmt Facetten und die Kante über der Stirn, ohne zu schrumpfen. Augen und Mund bleiben scharf."""
    from scipy.sparse import coo_matrix
    E = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; A_ = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(V), len(V))).tocsr(); A_ = A_ + A_.T; A_.data[:] = 1
    grad = np.maximum(np.asarray(A_.sum(1)).ravel(), 1)[:, None]
    frei = np.ones((len(V), 1))
    for c, r in (((3, -2.2, -.2), 2.6), ((-3, -2.2, -.2), 2.6), ((0, -3, -7.8), 2.8)):
        frei = np.minimum(frei, np.clip(np.linalg.norm((V - A(*c)) / A(1, 1.6, 1), axis=1) / r, .1, 1)[:, None])
    for i in range(2 * n): V = V + (.6 if i % 2 == 0 else -.62) * frei * (A_ @ V / grad - V)
    # Stirn und Brauenbogen zusätzlich weich: dort lief eine waagrechte Kante quer (Lider ausgenommen)
    x, y, z = V.T; band = (np.clip((z - 1.3) / .8, 0, 1) * np.clip((8 - z) / 1.5, 0, 1) * np.clip((2 - y) / 2, 0, 1))[:, None]
    for i in range(350): V = V + .6 * band * (A_ @ V / grad - V)
    return V


def formen(name, teile):
    p = ANATOMIE[name]

    def forme(v):
        v = np.array(v, float); w = v.copy()
        for c, r, s in [e for q in p.get('mass', []) for e in [(c, q[1], q[2]) for c, _ in beide(q[0])]]:
            d = v - A(*c); g = np.clip(1 - (np.linalg.norm(d, axis=1) / r) ** 2, 0, 1) ** 2; w += d * g[:, None] * (A(*s) - 1)
        schuebe = [(c, q[1], u) for q in p.get('schub', []) for c, u in beide(q[0], q[2])] + list(p.get('einzeln', []))
        for c, r, u in schuebe:
            g = np.clip(1 - (np.linalg.norm(v - A(*c), axis=1) / r) ** 2, 0, 1) ** 2; w += g[:, None] * A(*u)
        z, f = p['breite']; w[:, 0] *= np.interp(v[:, 2], z[::-1], f[::-1])
        alt_, neu = p['hoehe']; o = w[:, 2]; z_ = np.interp(o, alt_[::-1], neu[::-1])
        w[:, 2] = np.where(o > alt_[0], o, np.where(o < alt_[-1], o + neu[-1] - alt_[-1], z_)); return w
    haut_alt = teile['haut'][0]; haut_neu = glaetten(haut_alt, teile['haut'][1]); baum = cKDTree(haut_alt)
    aus = {}
    for n, q in teile.items():
        v, rest = q[0], list(q[1:])
        if n == 'haut': v, rest[1] = haut_neu, ruhige_farbe(haut_alt, q[1], rest[1])
        elif n.startswith(('braue', 'bart', 'schnurrbart')): i = baum.query(v)[1]; v = v + haut_neu[i] - haut_alt[i]   # wandert mit der Haut
        aus[n] = (forme(v), *rest)
    return aus


def ruhige_farbe(V, T, C, n=40, anteil=.65):
    """Weniger fleckig: die Pinselstriche zur weichen Farbfläche ziehen. Augen und Mund behalten ihre Zeichnung."""
    from scipy.sparse import coo_matrix
    E = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; L_ = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(V), len(V))).tocsr(); L_ = L_ + L_.T; L_.data[:] = 1
    grad = np.maximum(np.asarray(L_.sum(1)).ravel(), 1)[:, None]; W = C
    for i in range(n): W = .3 * W + .7 * (L_ @ W) / grad
    frei = np.ones(len(V))
    for c, r in (((3, -2.2, -.2), 2.6), ((-3, -2.2, -.2), 2.6), ((0, -3, -7.8), 2.8)):
        frei = np.minimum(frei, np.clip(np.linalg.norm((V - A(*c)) / A(1, 1.6, 1), axis=1) / r - .5, 0, 1))
    return C + (W - C) * (anteil * frei)[:, None]
