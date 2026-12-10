"""Die Häuser von Lighthaven im Stil der Wache 9 -> modelle/haeuser.glb

Aufruf:  <python-mit-bpy> werkzeuge/blender/haeuser.py [nur_typ] [+bild]

Gleicher Werkzeugkasten wie wache9.py (Seite: Fenster in Laibungen, Gesimse mit Konsolen, schiefe Steinpfeiler, Türen,
Markisen), gleiche gemalte Stoffe. Pro Viertel eigene Haustypen, je eine kleine (10 x 10 m) und eine große (16 x 15 m)
Grundfläche; das Spiel streckt sie auf die Grundstücke. Die Straßenseite ist -y (im Spiel +z), Ursprung Boden-Mitte.
Wände: 'ziegel_…' (Backstein, das Spiel malt den Verband) oder 'putz_ffffff' (weiß: das Spiel färbt jedes Haus anders ein).
Sparsam: nur die Straßenseite hat volle Fenster; Seiten schlichter, Rückseite nur Glas.
"""
import os, sys, math, random

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from mathutils import Matrix
from gemeinsam import leeren, mat, quader, zylinder, fuege, exportiere
import wache9 as W
from wache9 import Seite, runde, prisma, schneide

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'haeuser.glb'))
PI = math.pi
GESCHOSS = 3.4


def farben():
    W.STEIN, W.CREME = mat('stein', 'e4d3b0'), mat('matt', 'f4ecda')
    W.ROT, W.ROTD = mat('lack', 'c8362a'), mat('lack', '9e2419')
    W.DUNKEL, W.GLAS, W.LICHT = mat('metall', '3a3f48'), mat('glas', '35607f'), mat('licht', 'ffd28a')
    W.GOLD, W.MESSING, W.ZINK = mat('gold', 'f0b93a'), mat('gold', 'd69a34'), mat('metall', '9aa4ab')
    W.DACH, W.GELB, W.GRUEN, W.KUPFER = mat('dach', '4a4b54'), mat('lack', 'ffc21a'), mat('lack', '237a62'), mat('matt', '3fb39c')


# ------------------------------------------------------------------------------------------------ Bauteile

def fenster_leicht(S, xc, z0, b, h, rahmen=None, glas_an=None, sims=True):
    """Fenster für Seiten und viele Geschosse: Laibung, Rahmen, Glas (manche hell), Sims – ohne Schmuck."""
    x0, x1, z1, f = xc - b / 2, xc + b / 2, z0 + h, 0.1
    S.loch(x0, x1, z0, z1)
    R = rahmen or W.CREME
    for (a, c, d, e) in [(x0, x1, z0, z0 + f), (x0, x1, z1 - f, z1), (x0, x0 + f, z0, z1), (x1 - f, x1, z0, z1)]:
        S.q(a, c, d, e, -0.28, -0.16, R)
    an = W.rnd.random() < 0.35 if glas_an is None else glas_an
    S.q(x0 + f, x1 - f, z0 + f, z1 - f, -0.22, -0.2, W.LICHT if an else W.GLAS)
    S.q(xc - 0.035, xc + 0.035, z0 + f, z1 - f, -0.21, -0.16, R)
    if sims:
        S.q(x0 - 0.14, x1 + 0.14, z0 - 0.16, z0, -0.3, 0.16, W.STEIN, 0.04)


def blumenkasten(S, xc, z, b):
    S.q(xc - b / 2, xc + b / 2, z, z + 0.26, 0.16, 0.44, mat('lack', '7a4a2a'), 0.03)
    for i in range(int(b / 0.3)):
        x = xc - b / 2 + 0.15 + i * 0.3
        S.kugel(x, z + 0.34, 0.3, 0.17, mat('matt', W.rnd.choice(['4f8c3c', '3f7a36', '5a9a44'])), (1, 0.8, 0.9))
        if W.rnd.random() < 0.5:
            S.kugel(x + 0.08, z + 0.44, 0.36, 0.07, mat('matt', W.rnd.choice(['e8506a', 'f2c230', 'f4f1e8'])))


def balkon(S, xc, z, b):
    """Austritt: Steinplatte auf zwei Konsolen, schwarzes Eisengitter."""
    S.q(xc - b / 2, xc + b / 2, z - 0.18, z, -0.03, 1.0, W.STEIN, 0.05)
    for x in (xc - b / 2 + 0.3, xc + b / 2 - 0.3):
        S.prisma([(x - 0.12, z - 0.18), (x + 0.12, z - 0.18), (x + 0.12, z - 0.7), (x - 0.12, z - 0.5)], -0.03, 0.6, W.STEIN, 0.03)
    E = mat('metall', '24272e')
    S.q(xc - b / 2, xc + b / 2, z + 0.92, z + 1.0, 0.86, 0.98, E, 0.02)
    for i in range(int(b / 0.34) + 1):
        x = xc - b / 2 + 0.06 + (b - 0.12) * i / max(1, int(b / 0.34))
        S.q(x - 0.025, x + 0.025, z, z + 0.92, 0.9, 0.95, E)
    for xs in (xc - b / 2, xc + b / 2 - 0.08):
        S.q(xs, xs + 0.08, z, z + 0.98, 0.0, 0.98, E)


def ladenfront(S, x0, x1, farbe, schild=None, markise=True, z1=4.0):
    """Erdgeschoss als Laden: große Scheiben in dunklem Lack, Tür in der Mitte, Schildband, Streifen-Markise."""
    b = x1 - x0
    S.loch(x0 + 0.3, x1 - 0.3, 0.45, z1 - 0.9)
    S.q(x0 + 0.3, x1 - 0.3, 0.0, 0.45, -0.02, 0.12, W.STEIN, 0.05)                              # Sockel
    for x in (x0 + 0.3, x1 - 0.42) + tuple(x0 + b * k / 3 for k in (1, 2)):
        S.q(x, x + 0.12, 0.45, z1 - 0.9, -0.3, -0.12, farbe)
    S.q(x0 + 0.3, x1 - 0.3, z1 - 1.02, z1 - 0.9, -0.3, -0.12, farbe)
    S.q(x0 + 0.42, x1 - 0.42, 0.45, z1 - 1.02, -0.24, -0.22, W.LICHT)                             # Schaufenster: abends hell
    xm = (x0 + x1) / 2
    S.q(xm - 0.55, xm + 0.55, 0.45, 2.75, -0.2, -0.1, farbe, 0.03)                               # Tür
    S.q(xm - 0.42, xm + 0.42, 1.0, 2.5, -0.1, -0.08, W.GLAS)
    S.q(x0 + 0.1, x1 - 0.1, z1 - 0.9, z1 - 0.1, -0.03, 0.18, farbe, 0.05)                         # Schildband
    if schild:
        S.text(schild, xm, z1 - 0.72, 0.2, 0.52, W.CREME, 0.06)
    if markise:
        n, zt, tief = max(4, int(b / 0.7)), z1 - 0.95, 1.3
        for i in range(n):
            xa, xb = x0 + 0.2 + (b - 0.4) * i / n, x0 + 0.2 + (b - 0.4) * (i + 1) / n
            m = farbe if i % 2 == 0 else mat('lack', 'f6eedc')
            o = prisma('t', [(0.0, zt), (-tief, zt - 0.62), (-tief, zt - 0.86), (-tief + 0.06, zt - 0.86), (-tief + 0.06, zt - 0.66), (0.0, zt - 0.08)], -xb, -xa, m)
            o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update(); S.teile.append(o)


def dachkram(teile, B, T, z, rnd, tank=True):
    """Auf dem Flachdach: Wassertank auf Stelzen, Klimakästen, Schornsteine, Ausstieg."""
    D = mat('metall', '3a3f48')
    if tank:
        x, y = rnd.uniform(-B / 4, B / 4), rnd.uniform(0, T / 4)
        for dx in (-0.9, 0.9):
            for dy in (-0.9, 0.9):
                teile.append(quader('t', (0.18, 0.18, 2.0), (x + dx, y + dy, z + 1.0), D))
        teile.append(runde(quader('t', (2.3, 2.3, 0.14), (x, y, z + 2.05), D), 0.04))
        holz = mat('matt', '8a6a48')
        teile.append(runde(zylinder('t', 1.3, 2.4, (x, y, z + 3.3), holz, 16), 0.06))
        for zz in (2.6, 3.7):
            teile.append(zylinder('t', 1.33, 0.1, (x, y, z + zz), mat('metall', '5a4430'), 16))
        teile.append(runde(zylinder('t', 1.42, 0.8, (x, y, z + 4.9), mat('dach', '4a3a2a'), 16, r2=0.1), 0.04))
    for _ in range(rnd.randint(1, 3)):
        x, y = rnd.uniform(-B / 2 + 1.5, B / 2 - 1.5), rnd.uniform(-T / 2 + 1.5, -0.5)
        teile.append(runde(quader('t', (1.3, 0.9, 0.8), (x, y, z + 0.4), mat('metall', 'c9ccd0')), 0.06))
        teile.append(zylinder('t', 0.3, 0.04, (x, y - 0.46, z + 0.42), D, 12, 'y'))
    for s in (-1, 1):
        if rnd.random() < 0.7:
            x = s * (B / 2 - 1.2)
            teile.append(runde(quader('t', (0.8, 0.8, 1.8), (x, T / 2 - 1.2, z + 0.9), mat('ziegel', '9e4532')), 0.05))
            teile.append(runde(quader('t', (1.0, 1.0, 0.16), (x, T / 2 - 1.2, z + 1.85), W.STEIN), 0.04))


def schale(B, T, H, wand, cutter):
    """Massiver Hauskörper; alle Laibungen auf einmal herausschneiden."""
    k = quader('wand', (B, T, H), (0, 0, H / 2), wand)
    if cutter:
        c = fuege('schnitt', cutter)
        schneide(k, c)
    return k


def seiten(B, T):
    return Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2), Seite(PI / 2, (0, 0), B / 2), Seite(-PI / 2, (0, 0), B / 2)


def fertigbau(name, B, T, H, wand, seitenliste, extra):
    teile, schnitte = [], []
    for S in seitenliste:
        S.fertig(); teile += S.teile; schnitte += S.schnitte
    teile.insert(0, schale(B, T, H, wand, schnitte))
    teile += extra
    return fuege(name, teile)


def geschosse(H, unten=4.2):
    n = max(1, int((H - unten - 1.0) / GESCHOSS + 0.35))
    return [unten + 0.9 + i * GESCHOSS for i in range(n)]


def achsen(L, b=1.4, rand=1.6, abstand=3.0):
    n = max(1, int((L - 2 * rand) / abstand + 0.5))
    return [(-L / 2 + rand) + (L - 2 * rand) * (i + 0.5) / n for i in range(n)]


# ------------------------------------------------------------------------------------------------ Haustypen

LAEDEN = [('BAKERY', 'c8362a'), ('CAFE', '237a62'), ('BOOKS', '2a5590'), ('DELI', 'b9480f'), ('TAILOR', '6a3a8a'), ('HARDWARE', '3a3f48'), ('FLOWERS', '2f8a5a'), ('', 'c8362a')]


def backstein(name, B, T, H, rnd, ziegel='b8523a'):
    """Florian/Linden: rotes Backstein-Bürgerhaus. Laden unten, Fenster mit Steinsturz und Schlussstein, Blumenkästen,
    dickes Gesims mit Konsolen, Steinpfeiler an den Ecken, Wassertank auf dem Dach."""
    V, Hs, R, L = seiten(B, T)
    schild, farbe = rnd.choice(LAEDEN)
    ladenfront(V, -B / 2 + 0.9, B / 2 - 0.9, mat('lack', farbe), schild)
    V.pfeiler(B, 0, H - 1.0, 0.75)
    for i, z in enumerate(geschosse(H)):
        for x in achsen(B):
            V.fenster(x, z, 1.35, 2.0, rund=0.45 if z == geschosse(H)[-1] else 0.0, schmuck=True)
            if i == 0 and rnd.random() < 0.6:
                blumenkasten(V, x, z - 0.55, 1.6)
    V.gesims(B, H - 1.2)
    for S, L_ in ((R, T), (L, T)):
        for z in geschosse(H):
            for x in achsen(L_, rand=2.0, abstand=3.4):
                fenster_leicht(S, x, z, 1.2, 1.9)
        S.q(-L_ / 2 - 0.1, L_ / 2 + 0.1, H - 1.2, H - 0.8, -0.03, 0.2, W.STEIN, 0.05)
        S.q(-L_ / 2, L_ / 2, 0, 0.6, -0.03, 0.1, W.STEIN, 0.04)
    for z in geschosse(H):
        for x in achsen(B, abstand=3.6):
            fenster_leicht(Hs, x, z, 1.2, 1.8, sims=False)
    V.fallrohr(B / 2 - 0.4, H - 1.3)
    extra = []
    dachkram(extra, B, T, H, rnd, tank=B > 12)
    extra.append(runde(quader('t', (B + 0.1, T + 0.1, 0.25), (0, 0, H + 0.12), W.STEIN), 0.06))   # Abdeckung der Brüstung
    return fertigbau(name, B, T, H, mat('ziegel', ziegel), [V, Hs, R, L], extra)


def putz(name, B, T, H, rnd):
    """Nordstadt/Theater: verputztes Stadthaus in Pastell (Spiel färbt). Stein-Erdgeschoss mit Bögen, Balkone in der Mitte,
    Fenster mit cremigen Faschen, oben ein Mansarddach mit Gauben."""
    V, Hs, R, L = seiten(B, T)
    schild, farbe = rnd.choice(LAEDEN)
    ladenfront(V, -B / 2 + 0.6, B / 2 - 0.6, mat('lack', farbe), schild, markise=rnd.random() < 0.7)
    V.q(-B / 2 - 0.05, B / 2 + 0.05, 0, 4.2, -0.03, 0.06, W.STEIN)                                 # Stein-Erdgeschoss
    V.q(-B / 2 - 0.12, B / 2 + 0.12, 4.2, 4.55, -0.03, 0.22, W.STEIN, 0.06)
    gs = geschosse(H - 2.5)
    for i, z in enumerate(gs):
        xs = achsen(B)
        for k, x in enumerate(xs):
            V.fenster(x, z, 1.3, 2.1, schmuck=(i % 2 == 0), rollo=True)
            if k in (len(xs) // 2, (len(xs) - 1) // 2) and i % 2 == 1:
                balkon(V, x, z - 0.1, 2.2)
    zt = H - 2.5
    V.gesims(B, zt - 0.7, konsolen=False)
    for S, L_ in ((R, T), (L, T)):
        for z in gs:
            for x in achsen(L_, rand=2.0, abstand=3.4):
                fenster_leicht(S, x, z, 1.2, 1.9)
    for z in gs:
        for x in achsen(B, abstand=3.6):
            fenster_leicht(Hs, x, z, 1.2, 1.8, sims=False)
    # Mansarde: schräger Dachkörper, Gauben zur Straße, Kupfer-Kamm
    extra = []
    D = mat('dach', '4f5a6a')
    m = prisma('t', [(-T / 2 + 0.1, zt), (T / 2 - 0.1, zt), (T / 2 - 1.4, H), (-T / 2 + 1.4, H)], -B / 2 + 0.1, B / 2 - 0.1, D)
    m.data.transform(Matrix.Rotation(PI / 2, 4, 'Z')); runde(m, 0.08); extra.append(m)      # Neigung zur Straße
    for x in achsen(B, abstand=3.4):
        g = quader('t', (1.5, 1.4, 1.7), (x, -T / 2 + 0.9, zt + 1.0), W.CREME); runde(g, 0.06); extra.append(g)
        extra.append(quader('t', (1.0, 0.1, 1.1), (x, -T / 2 + 0.17, zt + 0.95), W.LICHT if rnd.random() < 0.4 else W.GLAS))
        d = prisma('t', [(x - 0.95, zt + 1.85), (x + 0.95, zt + 1.85), (x, zt + 2.6)], -T / 2 + 0.1, -T / 2 + 1.7, D); runde(d, 0.04); extra.append(d)
    extra.append(runde(quader('t', (B - 2.6, 0.3, 0.3), (0, 0, H + 0.1), W.KUPFER), 0.08))
    for s in (-1, 1):
        extra.append(runde(quader('t', (0.9, 0.9, 2.2), (s * (B / 2 - 2.2), T / 4, H), mat('ziegel', '9e4532')), 0.05))
    return fertigbau(name, B, T, zt, mat('putz', 'ffffff'), [V, Hs, R, L], extra)


def lichter(name, B, T, H, rnd):
    """Lichterviertel: Varieté-Haus. Großes Vordach mit Glühbirnen, senkrechtes Leuchtschild an der Ecke, Putz in Pastell."""
    V, Hs, R, L = seiten(B, T)
    farbe = mat('lack', rnd.choice(['6a3a8a', 'c8362a', '2a5590']))
    ladenfront(V, -B / 2 + 0.6, B / 2 - 0.6, farbe, None, markise=False)
    # Vordach mit Glühbirnenrand
    V.q(-B / 2 + 0.4, B / 2 - 0.4, 3.4, 4.0, -0.03, 2.2, farbe, 0.08)
    for i in range(int(B / 0.55)):
        x = -B / 2 + 0.7 + i * 0.55
        V.kugel(x, 3.3, 2.15, 0.09, mat('leucht', 'ffe2a8'))
    V.q(-B / 2 + 0.6, B / 2 - 0.6, 4.0, 4.9, 1.6, 1.9, mat('leucht', 'fff1c8'))                  # Leuchtband über dem Vordach
    gs = geschosse(H)
    for z in gs:
        for x in achsen(B):
            V.fenster(x, z, 1.3, 2.1, schmuck=False)
    V.gesims(B, H - 1.2)
    # senkrechtes Schild an der Ecke
    xs = B / 2 - 0.4
    V.q(xs - 0.35, xs + 0.35, 5.0, min(H - 1.5, 14), 0.2, 1.6, farbe, 0.1)
    V.q(xs - 0.38, xs + 0.38, 5.2, min(H - 1.7, 13.8), 0.6, 1.3, mat('leucht', rnd.choice(['ff5a8a', '46d2ff', 'ffd060'])))
    for S, L_ in ((R, T), (L, T)):
        for z in gs:
            for x in achsen(L_, rand=2.0, abstand=3.4):
                fenster_leicht(S, x, z, 1.2, 1.9)
    for z in gs:
        for x in achsen(B, abstand=3.6):
            fenster_leicht(Hs, x, z, 1.2, 1.8, sims=False)
    extra = []
    dachkram(extra, B, T, H, rnd)
    extra.append(runde(quader('t', (B + 0.1, T + 0.1, 0.25), (0, 0, H + 0.12), W.STEIN), 0.06))
    return fertigbau(name, B, T, H, mat('putz', 'ffffff'), [V, Hs, R, L], extra)


def turm(name, B, T, H, rnd):
    """Münzviertel: Art-déco-Bürohaus. Steinsockel, durchgehende Steinlisenen, dunkle Brüstungsfelder, abgestufte Krone
    mit Goldkanten und einem Licht oben."""
    V, Hs, R, L = seiten(B, T)
    G = mat('metall', '2c3440')
    zk = H * 0.82
    for S, L_, voll in ((V, B, True), (Hs, B, False), (R, T, False), (L, T, False)):
        S.q(-L_ / 2 - 0.1, L_ / 2 + 0.1, 0, 5.0, -0.03, 0.14, W.STEIN, 0.06)                      # Sockel
        if voll:
            S.loch(-1.6, 1.6, 0.0, 4.2)
            S.q(-1.6, 1.6, 0.0, 4.2, -0.3, -0.26, W.LICHT)
            S.q(-2.0, 2.0, 4.2, 4.8, -0.03, 0.4, W.GOLD, 0.05)
            S.text('BRASK', 0, 5.4, 0.16, 0.9, W.GOLD, 0.08) if rnd.random() < 0.3 else None
        xs = achsen(L_, rand=1.4, abstand=2.6)
        breite = (L_ - 2.8) / len(xs)
        for x in xs:
            S.loch(x - breite / 2 + 0.3, x + breite / 2 - 0.3, 5.6, zk - 0.8)
            S.q(x - breite / 2 + 0.3, x + breite / 2 - 0.3, 5.6, zk - 0.8, -0.24, -0.22, W.GLAS)
            for z in range(int((zk - 6.4) / GESCHOSS)):
                zz = 5.6 + (z + 1) * GESCHOSS - 0.5
                S.q(x - breite / 2 + 0.3, x + breite / 2 - 0.3, zz, zz + 0.5, -0.2, -0.12, G)
                if rnd.random() < 0.3:
                    S.q(x - breite / 2 + 0.4, x + breite / 2 - 0.4, zz - 2.6, zz - 0.3, -0.215, -0.2, W.LICHT)
        for x in [-L_ / 2 + 0.7] + [x + breite / 2 for x in xs[:-1]] + [L_ / 2 - 0.7]:
            S.q(x - 0.3, x + 0.3, 5.0, zk + 0.6, -0.03, 0.22, W.STEIN, 0.05)                      # Lisenen
        S.q(-L_ / 2 - 0.15, L_ / 2 + 0.15, zk, zk + 0.6, -0.03, 0.3, W.STEIN, 0.06)
    extra = []
    # Krone: zwei Stufen, Goldkanten, Lichtspitze
    z, b, t = zk + 0.6, B - 3, T - 3
    for k in range(2):
        h = (H - zk) * (0.55 if k == 0 else 0.45)
        extra.append(runde(quader('t', (b, t, h), (0, 0, z + h / 2), mat('putz', 'ffffff')), 0.1))
        extra.append(runde(quader('t', (b + 0.4, t + 0.4, 0.3), (0, 0, z + h), W.GOLD), 0.06))
        for s in (-1, 1):
            extra.append(runde(quader('t', (0.5, 0.3, h * 0.8), (s * b / 4, -t / 2 - 0.1, z + h * 0.45), W.STEIN), 0.05))
        z += h; b -= 3; t -= 3
    extra.append(zylinder('t', 0.25, 5.0, (0, 0, z + 2.5), W.DUNKEL, 8, r2=0.08))
    extra.append(W.kugel if False else quader('t', (0.5, 0.5, 0.5), (0, 0, z + 5.2), mat('leucht', 'ff3a22')))
    return fertigbau(name, B, T, zk + 0.6, mat('putz', 'ffffff'), [V, Hs, R, L], extra)


def speicher(name, B, T, H, rnd):
    """Hafen: Backstein-Speicher mit Satteldach, großen Ladetoren übereinander, Kranbalken mit Rolle, Schrift am Giebel."""
    V, Hs, R, L = seiten(B, T)
    zt = H - 3.0
    HOLZ, HOLZD = mat('lack', '2f6b5a'), mat('lack', '23574a')
    # Ladetore übereinander in der Mitte, Fenster daneben
    for z0, h in ((0.0, 3.6), (4.4, 2.6)):
        if z0 + h > zt - 0.6:
            break
        V.loch(-1.4, 1.4, z0, z0 + h)
        for k in range(5):
            V.q(-1.35 + k * 0.54, -0.85 + k * 0.54, z0 + 0.05, z0 + h - 0.05, -0.3, -0.18, HOLZ if k % 2 else HOLZD, 0.02)
        V.q(-1.35, 1.35, z0 + h * 0.48, z0 + h * 0.56, -0.17, -0.12, W.DUNKEL)
        V.q(-1.7, 1.7, z0 + h, z0 + h + 0.4, -0.03, 0.2, W.STEIN, 0.05)
    for x in (-B / 2 + 1.8, B / 2 - 1.8):
        for z in (1.6, 5.2):
            if z + 1.6 < zt:
                fenster_leicht(V, x, z, 1.1, 1.6, rahmen=W.DUNKEL)
    # Kranbalken mit Rolle und Seil
    V.q(-0.25, 0.25, zt - 0.4, zt + 0.1, -0.03, 1.8, W.DUNKEL, 0.04)
    V.zyl(0, zt - 0.6, 1.55, 0.22, 0.14, W.DUNKEL, 'x', 16)
    V.q(-0.02, 0.02, 2.0, zt - 0.6, 1.53, 1.57, mat('matt', '9a8a6a'))
    V.q(-0.18, 0.18, 1.9, 2.3, 1.45, 1.65, W.DUNKEL, 0.03)
    # Seiten: Reihen kleiner Fenster, Lisenen
    for S, L_ in ((R, T), (L, T)):
        for z in (1.8, 5.0):
            if z + 1.5 < zt:
                for x in achsen(L_, rand=1.8, abstand=3.0):
                    fenster_leicht(S, x, z, 1.0, 1.5, rahmen=W.DUNKEL, sims=False)
        for x in (-L_ / 2 + 0.3, L_ / 2 - 0.3):
            S.q(x - 0.3, x + 0.3, 0, zt, -0.03, 0.12, mat('ziegel', '8e3c2a'))
    # Satteldach (First parallel zur Straße) mit Giebel vorn
    extra = []
    D = mat('dach', '545b66')
    gieb = prisma('t', [(-B / 2, zt), (B / 2, zt), (0, H)], -T / 2, T / 2, mat('ziegel', 'a84a34'))
    extra.append(gieb)
    for s in (-1, 1):
        a = math.atan2(H - zt, B / 2); l = math.hypot(B / 2, H - zt) + 0.5
        p = quader('t', (l, T + 0.8, 0.22), (s * B / 4, 0, (zt + H) / 2 + 0.1), D, 0, (0, s * a, 0)); runde(p, 0.05); extra.append(p)
    extra.append(runde(quader('t', (0.4, T + 0.9, 0.3), (0, 0, H + 0.1), W.DUNKEL), 0.08))
    if rnd.random() < 0.7:
        V.text(rnd.choice(['DOCK 3', 'PIER 7', 'LIGHTHAVEN', 'SALT & CO', 'BRASK']), 0, zt + 0.5, 0.06, 0.8, mat('matt', 'f4ecda'), 0.03)
    return fertigbau(name, B, T, zt, mat('ziegel', rnd.choice(['a84a34', '9e4532', 'b8523a'])), [V, Hs, R, L], extra)


# name: (Bauer, B, T, H, Saat); Viertel → Typen in haeuserbild.js
TYPEN = {
    'backstein_k': (backstein, 10, 10, 11.5, 1), 'backstein_g': (backstein, 16, 15, 11.5, 2), 'backstein_hoch': (backstein, 16, 15, 16, 3),
    'putz_k': (putz, 10, 10, 15, 4), 'putz_g': (putz, 16, 15, 15, 5), 'putz_hoch_k': (putz, 10, 10, 22, 6), 'putz_hoch_g': (putz, 16, 15, 24, 7),
    'lichter_k': (lichter, 10, 10, 18, 8), 'lichter_g': (lichter, 16, 15, 22, 9),
    'turm_k': (turm, 12, 12, 40, 10), 'turm_g': (turm, 18, 16, 45, 11), 'turm_hoch': (turm, 18, 16, 70, 12),
    'speicher_k': (speicher, 10, 12, 8, 13), 'speicher_g': (speicher, 16, 14, 10, 14), 'speicher_hoch': (speicher, 16, 14, 14, 15),
}


_runde = W.runde


def spielfasen():
    """Fürs Spiel: Fasen nur 1 Segment, kleine Fasen weg (Probebild behält die feinen)."""
    def r(o, w, seg=2):
        return o if w < 0.05 else _runde(o, w, 1)
    W.runde = r
    globals()['runde'] = r


def main():
    nur = [a for a in sys.argv[1:] if not a.startswith('+')]
    leeren(); farben()
    if '+bild' not in sys.argv and '+fein' not in sys.argv:
        spielfasen()
    wurzeln = []
    for n, (f, B, T, H, saat) in TYPEN.items():
        if nur and n not in nur:
            continue
        W.rnd.seed(saat)
        o = f(n, B, T, H, random.Random(saat))
        wurzeln.append(o)
        print('%-14s %6d Dreiecke' % (n, sum(len(p.vertices) - 2 for p in o.data.polygons)), flush=True)
    if '+bild' in sys.argv:
        return wurzeln
    exportiere(ZIEL, wurzeln)
    return wurzeln


if __name__ == '__main__':
    main()
