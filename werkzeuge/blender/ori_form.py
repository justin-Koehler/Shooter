"""Oris Kopfform: Schaedel, Gesicht und Hals aus Querschnitten ueber die Hoehe, Merkmale als weiche Werkzeuge.

Masse aus doku/bilder/helden/ori-konzept.jpg, Vorder- und Seitenansicht (cm, x = seine linke Seite,
y = hinten, z = oben, z = 0 Augenhoehe, etwa 40 Punkte je cm im zwoelffach vergroesserten Ausschnitt)."""
from stil_figur import *
from scipy.interpolate import PchipInterpolator as P
from scipy.ndimage import gaussian_filter1d

AC, AR = A(3.1, .30, -.08), 1.45                    # Augapfel
kurve = lambda z, *paare: P(*zip(*sorted(paare)))(np.clip(z, min(p[0] for p in paare), max(p[0] for p in paare))).astype('f')
lid_z = lambda x: -.08 + .19 * (x - 3.1)            # Lidachse, aussen angehoben
LID_O, LID_U, LID_B = .47, .50, 1.68                # Oeffnung oben, unten, halbe Breite


def rohr(f, punkte, radien):
    """Abstand zu einer Linie mit veraenderlicher Dicke (Lippen, Ohrrand, Halsmuskel)."""
    Q = F.kurve([A(*p) for p in punkte], 60); r = np.interp(np.linspace(0, 1, len(Q)), np.linspace(0, 1, len(radien)), radien)
    lo, hi = Q.min(0) - max(radien) - 1.5, Q.max(0) + max(radien) + 1.5; aus = np.full(f.X.shape, 2., 'f')
    s = tuple(slice(*np.searchsorted(a, (lo[i], hi[i]))) for i, a in enumerate(f.ax)); G = np.stack([f.X[s], f.Y[s], f.Z[s]], -1)
    d, i = cKDTree(Q).query(G.reshape(-1, 3)); aus[s] = (d - r[i]).reshape(G.shape[:3]); return aus


def kopf(schritt=.11):
    f = Form(kasten=(11.5, -7, 19, -23, 12.5), schritt=schritt); X, Y, Z = f.X, f.Y, f.Z; z = f.ax[2]
    # ---- Schaedel und Gesicht: halbe Breite, Vorder- und Hinterkante, breiteste Stelle, Kantigkeit je Hoehe
    w = kurve(z, (9.7, .4), (8.9, 3.6), (7.6, 5.4), (5.6, 6.3), (3, 6.6), (1, 6.6), (-1.6, 6.85), (-4, 6.55), (-6, 6.25), (-8, 5.85), (-9.3, 5.05), (-10.3, 4.05), (-11, 2.9), (-11.6, 1.5))
    vorn = kurve(z, (9.7, 5.5), (8.9, 2.6), (7.3, .2), (5.6, -.7), (4, -1.45), (2, -2.0), (1.1, -2.1), (0, -1.75), (-2, -1.85), (-4.9, -2.4), (-6.4, -2.4), (-7.2, -2.15), (-8.6, -1.8), (-9.7, -2.2), (-10.5, -1.9), (-11.1, -.9), (-11.6, .6))
    hinten = kurve(z, (9.7, 8), (8.9, 12.2), (7.2, 15), (4.6, 16.4), (1, 16.2), (-2, 15.2), (-4.5, 13.6), (-7, 12), (-11.6, 9))
    breit = kurve(z, (11.2, 7), (2, 7), (0, 6), (-6, 6), (-8, 6), (-10, 4.2), (-11.6, 2.5))
    eck = kurve(z, (11.2, 2), (6, 2.3), (1, 2.7), (-3, 2.6), (-6, 2.25), (-8.5, 2.5), (-10, 2.4), (-11.6, 2.2))
    W, V_, H, B, N = (gaussian_filter1d(a, .28 / schritt, mode='nearest').astype('f')[None, None, :] for a in (w, vorn, hinten, breit, eck))
    d = np.where(Y < B, B - V_, H - B); n = np.where(Y < B, N, 2.2).astype('f')
    g = ((X / W) ** 2) ** (n / 2) + (((Y - B) / d) ** 2) ** (n / 2); rho = np.sqrt(X ** 2 + (Y - B) ** 2)
    s = (rho * (1 - np.maximum(g, 1e-6) ** (-1 / n))).astype('f'); s = np.maximum(s, -3)
    s = smax(s, Z - 9.6, 1.6)
    # Unterkante: die Kieferlinie laeuft in einem Zug vom Kinn zum Ohr
    zk = kurve(Y, (-7, -11.05), (-1.6, -11.15), (1, -11.1), (4, -10.3), (6.8, -9.2), (8.4, -6.8), (10, -5.2), (19, -4.6)) + .05 * np.clip(np.abs(X), 0, 5) ** 2 * kurve(Y, (-7, 1), (1, 1), (6, .25), (19, .25))   # vorn runder Bogen statt Kante (Justin, 31.12.: Kinn war zu spitz)
    f.dazu(smax(s, zk - Z, 1.0))
    # ---- Hals und Schultern
    zn = z
    cy = kurve(zn, (12.5, 9), (-3, 9), (-9, 8.2), (-13, 8.2), (-17, 9.2), (-23, 9.6)); ax_ = kurve(zn, (12.5, 4.4), (-3, 4.75), (-9, 5.2), (-13, 5.25), (-17, 5.55), (-20, 6.6), (-23, 9))
    ay = kurve(zn, (12.5, 4), (-3, 4.8), (-9, 5.6), (-13, 5.2), (-17, 4.9), (-23, 5.6))
    C, AX, AY = (a[None, None, :] for a in (cy, ax_, ay)); g = np.sqrt((X / AX) ** 2 + ((Y - C) / AY) ** 2)
    hals = ((g - 1) * np.minimum(AX, AY)).astype('f'); f.dazu(smax(hals, Z + 3.5, 1.5), .7)
    f.dazu(f.koerper([(2.5, 9, -12), (1, 12, -12), (11, 9.5, -22.5), (9, 13, -23), (2, 14.5, -20), (3, 8, -22), (1, 7, -15)], .6, True), 2.4)
    f.dazu(rohr(f, [(5.2, 9.6, -5), (3.9, 6.4, -10), (2.2, 4.6, -14), (1.0, 4.4, -18)], [.85, .75, .45, .05]), 1.1)     # Kopfnicker
    f.dazu(rohr(f, [(0, 3.3, -13.4), (0, 3.5, -14.2)], [.4, .35]), 1.3)                                        # Kehlkopf, dezent
    # ---- Augenhoehle flach, Nase aus eigenen Querschnitten
    f.weg(np.sqrt(((X - 3.0) / 1.9) ** 2 + ((Y + 2.55) / 1.55) ** 2 + ((Z - .1) / 1.25) ** 2).astype('f') * 1.3 - 1.3, .8)
    nw = kurve(z, (.9, .3), (0, .48), (-1.5, .5), (-3, .68), (-3.9, .9), (-4.5, .95), (-5.1, .55)); nv = kurve(z, (.9, -1.75), (0, -2.32), (-1.3, -2.93), (-2.6, -3.55), (-3.9, -4.18), (-4.35, -4.05), (-4.75, -3.25), (-5.1, -2.2))
    NW, NV = nw[None, None, :], nv[None, None, :]; d = np.clip(-1.0 - NV, .3, None); g = np.sqrt((X / NW) ** 2 + ((Y + 1.0) / d) ** 2)
    g = (np.abs(X / NW) ** 2.8 + np.abs((Y + 1.0) / d) ** 2.8) ** (1 / 2.8); nase = ((g - 1) * np.minimum(NW, d)).astype('f'); nase = smax(smax(nase, Z - .9, .5), -4.95 - Z, .25); f.dazu(nase, .45)
    for c, r in (((.76, -2.7, -4.45), .42), ((0, -3.55, -4.0), .34)): f.dazu(f.kugel(c, r), .45)
    f.weg(np.sqrt(((X - .55) / .34) ** 2 + ((Y + 3.05) / .55) ** 2 + ((Z + 4.95) / .28) ** 2).astype('f') * .3 - .3, .08)
    # ---- Lider als Schalen um den Augapfel, mandelfoermige Oeffnung
    bog = np.clip(1 - ((X - 3.1) / LID_B) ** 2, 0, 1); ober, unter = Z - (lid_z(X) + LID_O * bog), (lid_z(X) - LID_U * bog) - Z
    schale = smax(f.kugel(AC, AR + .22), np.maximum(X - 4.75, 1.45 - X), .25).astype('f')
    f.dazu(smax(schale, -ober, .06), .28).dazu(smax(schale, -unter, .06), .28)
    f.weg(np.maximum(np.maximum(ober, unter), f.kugel(AC, AR + .9)).astype('f'), .05)
    f.weg(f.kugel(AC, AR + .02), .03)
    def lidrand(hoehe, dicke):                                      # Lidkante als weicher Wulst auf dem Augapfel
        xs = np.linspace(AC[0] - LID_B, AC[0] + LID_B, 9); zs = lid_z(xs) + hoehe * np.clip(1 - ((xs - AC[0]) / LID_B) ** 2, 0, 1)
        ys = AC[1] - np.sqrt(np.clip((AR + .24) ** 2 - (xs - AC[0]) ** 2 - (zs - AC[2]) ** 2, .15, None))
        return rohr(f, list(zip(xs, ys, zs)), [.09, dicke, dicke, dicke, .09])
    f.dazu(lidrand(LID_O + .02, .24), .08).dazu(lidrand(-LID_U - .02, .17), .08)
    # ---- Lippen als weiche Wuelste (Amorbogen), Ohren
    f.dazu(rohr(f, [(0, -2.22, -6.48), (.55, -2.32, -6.34), (1.5, -1.9, -6.68), (2.6, -1.22, -7.08)], [.18, .20, .16, .03]), .28)
    f.dazu(rohr(f, [(0, -1.95, -7.45), (1.0, -1.88, -7.45), (1.8, -1.55, -7.34), (2.5, -1.18, -7.16)], [.27, .26, .16, .03]), .28)
    u = (Y - 10.0) * .96 + (X - 6.4) * .28; v = Z + 1.75 - .0; t = (X - 6.35) * .96 - (Y - 10.0) * .28 - .16 * (Y - 10.0)
    ue = u - .16 * v                                                                                           # Ohr leicht nach hinten geneigt
    ohr = (np.sqrt((ue / 1.55) ** 2 + (v / 2.55) ** 2 + (t / .62) ** 2) - 1).astype('f') * .62
    f.dazu(ohr, .35)
    f.dazu(rohr(f, [(6.9, 9.0, -.3), (7.25, 9.7, .55), (7.45, 10.9, .35), (7.4, 11.5, -.9), (7.0, 11.0, -2.5), (6.6, 10.0, -3.6)], [.2, .3, .3, .28, .2, .12]), .2)
    f.weg(np.sqrt(((ue + .1) / .75) ** 2 + ((v + .15) / 1.25) ** 2 + ((t - .75) / .5) ** 2).astype('f') * .5 - .5, .2)
    V, T = f.netz(glaetten=8)
    return werkzeuge(V, T), T


def werkzeuge(V, T):
    """Weiche Verschiebungen wie Grab und Clay: Wangenknochen, Kiefer, Brauenbogen, Mundlinie."""
    N = normalen(V, richten(V, T)[0]); ax = np.abs(V[:, 0]); S = np.c_[ax, V[:, 1], V[:, 2]]

    def zieh(mitte, radius, um, richtung=None):
        nonlocal V
        h = np.exp(-(((S - A(*mitte)) / A(*radius)) ** 2).sum(1))
        V = V + (N if richtung is None else np.where(V[:, :1] < 0, [-1, 1, 1], [1, 1, 1]) * A(*richtung)) * (um * h)[:, None]
    zieh((5.2, -.2, -2.2), (1.3, 2.2, .8), .34)          # Wangenknochen
    zieh((4.3, -.4, -5.3), (1.3, 2.4, 1.6), -.13)         # feine Flaeche darunter
    zieh((5.6, 6.6, -8.2), (1.5, 2.2, 1.4), .24)
    zieh((5.7, 5.0, -5.8), (1.3, 1.8, 1.6), .14)          # Kieferwinkel
    zieh((0, -1.9, -9.8), (1.9, 1.4, .9), .12, (0, -1, 0))        # rundes Kinnpolster
    zieh((2.9, -1.9, 1.35), (2.2, 1.6, .55), .22, (0, -1, 0))     # Brauenbogen, weich
    for p_, h_ in (((1.25, -2.1, .65), .22), ((2.3, -2.0, 1.1), .20), ((3.4, -1.7, 1.6), .18), ((4.5, -1.1, 1.95), .13)):
        zieh(p_, (.75, 1.2, .3), h_, (0, -1, 0))                  # Braue als flacher Bogen
    zieh((.32, -2.4, 1.0), (.14, 1.2, .55), -.09, (0, -1, 0))     # Spannung zwischen den Brauen
    zieh((3.0, -1.4, .58), (1.5, 1.2, .16), -.10, (0, -1, 0))     # Lidfalte
    zieh((0, -2.6, -5.6), (.22, 1.2, .5), -.09, (0, -1, 0))       # Philtrum
    zieh((0, -2.4, -8.6), (1.3, 1.2, .45), -.08, (0, -1, 0))      # unter der Lippe
    # Mundlinie: keine Kerbe im Netz, nur eine weiche Falte; sein linker Winkel etwas hoeher
    x = V[:, 0]; zm = -6.93 - .24 * np.clip(np.abs(x) / 2.5, 0, 1) ** 2 + .04 * np.exp(-((np.abs(x) - .6) / .4) ** 2)
    h = np.exp(-((V[:, 2] - zm) / .12) ** 2) * stufe(2.75, 2.2, ax) * (V[:, 1] < -.2)
    V = V + A(0, 1, 0) * (.30 * h)[:, None]
    return glatt(V, T, 3)


def augen(ton_iris=('3a2114', '8a5a34', '170b07'), weiss='cdbcae'):
    return {'auge%d' % s: (*auge(AC, AR, s, iris=ton_iris, weiss=weiss, blick=(.02, -.05)), 'auge') for s in (1, -1)}
