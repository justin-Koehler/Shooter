"""Das Innere des Mechs, wie Patch es sieht. Auge im Ursprung, Blick nach −y, oben +z, links +x (im Spiel mit halber Drehung vor die Kamera
gesetzt). Alles steht in Bildkoordinaten: B(sx, sy, d) mit sx, sy in −1..1 am Rand eines 16:9-Bilds bei 52° Sichtfeld, d Abstand in Metern.
Die Mitte bleibt frei: Rahmen außen, Pult nur im unteren Siebtel, wo ohnehin die Anzeigen stehen."""
import math
from held_patch_form import *
from held_patch_form import _netz

X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
TH = math.tan(math.radians(26)); TB = TH * 16 / 9


def B(sx, sy, d=0.72):
    return V(-sx * TB * d, -d, sy * TH * d)


def oval(w, s=1.0, n=3.0):
    c, q = math.cos(w), math.sin(w); f = lambda x: math.copysign(abs(x) ** (2.0 / n), x)
    return f(c) * s, f(q) * s


def band(name, profil, material, ecken=72, von=0.0, bis=2 * math.pi, bx=1.0, by=1.0, n=3.0):
    """Fläche um die Scheibe: profil [(Größe, Abstand)] von innen nach außen, zum Auge gewandt."""
    bm = bmesh.new(); zu = bis - von > 6.28; R = []
    for i in range(ecken if zu else ecken + 1):
        w = von + (bis - von) * i / ecken; R.append([bm.verts.new(B(oval(w, s, n)[0] * bx, oval(w, s, n)[1] * by, d)) for s, d in profil])
    for i in range(ecken):
        a, b = R[i], R[(i + 1) % len(R)]
        for j in range(len(profil) - 1): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.normal_update()
    if sum(f.normal.dot(-f.calc_center_median()) for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return _netz(name, bm, material, 50)


def cockpit(F):
    creme, dunkel = F['creme'], F['dunkel']; bx, by = 1.0, 1.0
    zum = lambda p: (-Vector(p)).normalized()                        # vom Bauteil zum Auge
    # Runder Rahmen: Gummilippe, dicker oranger Wulst, dahinter die geflickte Innenwand
    T = [band('lippe', [(0.955, 0.98), (0.945, 0.94), (0.965, 0.90)], F['gummi']), band('rahmen', [(0.960, 0.915), (0.965, 0.84), (0.995, 0.79), (1.045, 0.775), (1.095, 0.79), (1.12, 0.84)], F['orange']),
         band('innenwand', [(1.10, 0.83), (1.22, 0.70), (1.60, 0.48), (2.2, 0.40)], F['stahl']), band('wandrippe', [(1.185, 0.735), (1.20, 0.695), (1.235, 0.680), (1.26, 0.690)], F['metall'])]
    arten = [('metall', 8), ('messing', 6), ('kupfer', 10)]
    for i in range(26):                                               # ungleiche Schrauben im Rahmen
        w = 2 * math.pi * (i + 0.35 * math.sin(i * 1.9)) / 26; x, y = oval(w, 1.035); p = B(x, y, 0.772); g = 0.0125 + 0.0035 * (i % 3); f, e = arten[(i * 7) % 3]
        T.append(drehteil('schraube', [(g, -g * 0.3), (g, g * 0.35), (g * 0.65, g * 0.62), (0, g * 0.66)], p, zum(p), F[f], e, winkel=30))
        if e != 6: T.append(klotz('schlitz', (g * 1.4, g * 0.3, g * 0.2), p + zum(p) * g * 0.62, Matrix.Rotation(i * 1.3, 3, zum(p)) @ zum(p).orthogonal().normalized(), zum(p), F['fuge'], 0.0004, 1))
    def leitung(P, r, f, d=0.765): return glied('leitung', [B(x, y, dd) for x, y, dd in P], [r] * len(P), F[f], Y, 8, 2.0, True, 4)
    # Kabel links oben, mit Klebeband am Rahmen gehalten
    T += [leitung([(-1.02, 0.02, 0.72), (-0.965, 0.40, 0.76), (-0.90, 0.72, 0.76), (-0.66, 0.925, 0.76), (-0.36, 0.975, 0.76), (-0.20, 1.08, 0.72)], 0.0095, 'rot'), leitung([(-1.03, 0.10, 0.70), (-0.985, 0.44, 0.75), (-0.86, 0.80, 0.755), (-0.60, 0.955, 0.75), (-0.42, 1.06, 0.72)], 0.0065, 'gelb')]
    for x, y, r in ((-0.945, 0.52, 1.25), (-0.76, 0.865, 0.55), (-0.45, 0.965, 0.10)):
        p = B(x, y, 0.752); n = zum(p); a = (V(-math.cos(r), 0, math.sin(r)) - n * V(-math.cos(r), 0, math.sin(r)).dot(n)).normalized(); T.append(klotz('klebeband', (0.026, 0.078, 0.0225), p, a, n, F['band'], 0.006, 2))
    # Pult: flache Wanne unten, in der Mitte am niedrigsten
    ob = lambda x: -0.80 + 0.13 * min(1, abs(x)) ** 2
    bm = bmesh.new(); R = []
    for i in range(25):
        x = -1.25 + 2.5 * i / 24; o = ob(x); R.append([bm.verts.new(B(x, y, d)) for y, d in ((o + 0.01, 0.80), (o + 0.02, 0.77), (o + 0.005, 0.735), (o - 0.05, 0.70), (o - 0.25, 0.62), (o - 0.60, 0.50))])
    for a, b in zip(R[:-1], R[1:]):
        for j in range(5): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.normal_update()
    if sum(f.normal.dot(-f.calc_center_median()) for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    T.append(_netz('pult', bm, F['panzer2'], 60))
    T.append(glied('pultkante', [B(-1.2 + 0.24 * i, ob(-1.2 + 0.24 * i) + 0.012, 0.765) for i in range(11)], [0.011] * 11, F['gelb'], Y, 8, 2.0, True, 3))
    # Kinderzimmer eines Bastlers: Sticker auf dem Rahmen
    def eb(x, y, d=0.755, w=0.0):
        p = B(x, y, d); n = zum(p); u = (-X - n * (-X).dot(n)).normalized(); v = n.cross(u); return Ebene(p, u * math.cos(w) + v * math.sin(w), v * math.cos(w) - u * math.sin(w))
    T += pflaster(eb(0.925, 0.66, 0.765, -0.9), '', (0, 0), 0.040, F) + katze(eb(-0.985, -0.34, 0.74, 0.2), '', (0, 0), 0.027, F) + stationsschild(eb(0.27, 0.955, 0.765, -0.05), '', (0, 0), 0.075, F, 'STATION 9', 0)
    KI = {}
    # Monitor links: improvisiert, schief, am Gelenkarm; zeigt Patchs Gesicht
    m = eb(-0.70, -0.47, 0.70, 0.07); M = m.m
    nach = lambda u, v, t=0.0: M + m.u * u + m.v * v + m.n_ * t
    T += [klotz('monitor', (0.176, 0.122, 0.040), nach(0, 0, -0.022), m.u, m.n_, creme, 0.014, 3), klotz('monitorruecken', (0.130, 0.090, 0.050), nach(0, 0, -0.050), m.u, m.n_, dunkel, 0.012, 2), platte('monitorrand', m, '', (0, 0.004), (0.077, 0.050), F['fuge'], 0.003, 0.002, 0.001, 6.0, 32, 1),
          glied('monitorarm', [nach(-0.02, -0.05, -0.04), nach(-0.035, -0.085, -0.03), nach(-0.02, -0.125, 0.0)], [0.012, 0.011, 0.012], F['metall'], Y, 10, 2.0, True, 3), klotz('monitorband', (0.034, 0.128, 0.004), nach(0.074, 0.0, 0.0), m.u * 0.97 + m.v * 0.10, m.n_, F['band'], 0.001, 1)]
    for i, f in enumerate(('orange', 'gelb', 'mint')): T.append(buchse('monitorknopf', nach(-0.05 + 0.022 * i, -0.055, 0), nach(-0.05 + 0.022 * i, -0.055, 0.006), 0.0055, F[f], 0.001, 10))
    T += handschrift('ME', m, '', (0.034, -0.0535), 0.013, F, 'rot', 0.05, 0.0025)
    KI['display'] = {'teile': [display(m, '', (0, 0.004), (0.140, 0.086), F['display'], 0.0045, 0.0, None, 4, 3)], 'ort': M}
    # Analoger Druckmesser mit Zeiger
    q = eb(-0.215, -0.715, 0.70); n = q.n_
    T += [drehteil('druckmesser', [(0, -0.03), (0.042, -0.03), (0.046, 0.0), (0.046, 0.010), (0.040, 0.014), (0.037, 0.008), (0, 0.008)], q.m, n, F['messing'], 28), drehteil('zifferblatt', [(0.0375, 0.0085), (0, 0.0088)], q.m, n, F['weiss'], 24), drehteil('zeigerachse', [(0.006, 0.008), (0.006, 0.015), (0, 0.016)], q.m, n, F['fuge'], 10)]
    for i in range(9):
        w = math.radians(215 - 250 * i / 8); T.append(platte('teilstrich', q, '', (math.cos(w) * 0.0295, math.sin(w) * 0.0295), (0.0048, 0.0014 if i % 2 else 0.0022), F['rot' if i > 5 else 'fuge'], 0.0098, 0.0, 0.0002, 8.0, 10, 1, dreh=w))
    KI['zeiger'] = {'teile': [klotz('zeiger', (0.030, 0.0042, 0.002), q.m + q.u * 0.011 + n * 0.012, q.u, n, F['rot'], 0.0006, 1)], 'ort': q.m}
    # Drei Akkus: die Restzeit
    for i in range(3):
        a = B(-0.070 + 0.085 * i, -0.715, 0.70); h = Z * 0.076
        T += [buchse('akkufuss', a - Z * 0.02, a + Z * 0.010, 0.0215, F['messing'], 0.003, 18), buchse('akkukappe', a + h, a + h + Z * 0.013, 0.0205, F[('messing', 'metall', 'kupfer')[i]], 0.003, 18), buchse('akkupol', a + h + Z * 0.012, a + h + Z * 0.020, 0.009, F['metall'], 0.002, 10)]
        for k in range(3): w = math.radians(-90 + (k - 1) * 82); T.append(stab('akkusteg', a + V(math.cos(w + math.pi) * 0.0185, -math.sin(w) * 0.0185, 0.008), a + V(math.cos(w + math.pi) * 0.0185, -math.sin(w) * 0.0185, 0.078), 0.0022, dunkel, 6))
        T.append(buchse('akkuleer', a + Z * 0.008, a + h, 0.0125, F['fuge'], 0.001, 14)); KI['akku%d' % (i + 1)] = {'teile': [buchse('akkuladung', a + Z * 0.010, a + h, 0.0165, F['mint'], 0.002, 18)], 'ort': a + Z * 0.010}
    # Schalter mit gemalten Pfeilen, roter Knopf
    s = eb(0.235, -0.775, 0.70)
    T += [klotz('schalterblech', (0.115, 0.060, 0.008), s.m, s.u, s.n_, F['weiss'], 0.003, 2), drehteil('knopf', [(0, 0), (0.021, 0), (0.021, 0.005), (0.016, 0.006), (0.016, 0.014), (0.012, 0.018), (0, 0.019)], s.m + s.u * 0.030, s.n_, F['rot'], 20)] + handschrift('NO!', s, '', (-0.024, 0.012), 0.017, F, 'rot', 0.12, 0.0055)
    T.append(form('pfeil', s, '', (-0.018, -0.013), [(-0.022, 0.0035), (0.004, 0.0045), (0.003, 0.012), (0.022, 0.0), (0.004, -0.012), (0.004, -0.004), (-0.021, -0.003)], F['gelb'], 0.10, 0.0055))
    s = eb(0.60, -0.815, 0.70); T += [klotz('kippblech', (0.080, 0.050, 0.008), s.m, s.u, s.n_, F['stahl'], 0.003, 2)]
    for i in (-1, 1): T += [stab('kipphebel', s.m + s.u * i * 0.018, s.m + s.u * i * 0.018 + s.n_ * 0.020 + s.v * 0.012 * i, 0.0045, F['metall'], 8), kugelform('kippknauf', s.m + s.u * i * 0.018 + s.n_ * 0.022 + s.v * 0.013 * i, (0.0075,) * 3, F['orange'], u=10, v=8)]
    # Warnleuchten links und rechts am Rahmen
    for k, x in (('l', -0.80), ('r', 0.80)):
        p = B(x, 0.70, 0.745); n = zum(p); T += [drehteil('warnfuss', [(0, 0), (0.027, 0), (0.028, 0.006), (0.024, 0.010), (0, 0.010)], p, n, dunkel, 20), kugelform('warnglas', p + n * 0.010, (0.0175,) * 3, F['rot'], u=14, v=10)]
        KI['warn_' + k] = {'teile': [kugelform('warnlicht', p + n * 0.011, (0.0192,) * 3, F['warn'], u=14, v=10)], 'ort': p}
    # Gesammelte Module: vier Steckplätze am linken Rahmen, jeder mit eigenem Zeichen
    for i, art in enumerate(('medi', 'buddy', 'bumper', 'dome')):
        y = 0.27 - 0.15 * i; x = -0.965; e = eb(x, y, 0.735); T.append(platte('modulplatz', e, '', (0, 0), (0.0185, 0.0185), F['fuge'], 0.004, 0.010, 0.001, 5.0, 20, 1)); L = []
        if art == 'medi': L.append(relief('zeichen', e, '', (0, 0), PLUS, 0.0088, F['rosa'], 0.008, 0.0, 1))
        elif art == 'buddy': L += [platte('zeichen', e, '', (-0.004, 0), (0.009, 0.008), F['orange'], 0.008, 0, 0.001, 5.0, 12, 1), platte('zeichen', e, '', (0.009, 0.002), (0.006, 0.003), F['orange'], 0.008, 0, 0.001, 6.0, 10, 1)]
        elif art == 'bumper': L += [form('zeichen', e, '', (0, 0.003), [(-0.012, 0), (0, 0.012), (0.012, 0), (0.004, 0), (0.004, -0.006), (-0.004, -0.006), (-0.004, 0)], F['gelb'], 0, 0.008), platte('zeichen', e, '', (0, -0.010), (0.012, 0.0022), F['gelb'], 0.008, 0, 0.0005, 6.0, 10, 1)]
        else: L.append(form('zeichen', e, '', (0, -0.002), [(-0.013, -0.006)] + [(0.013 * math.cos(math.pi - math.pi * j / 8), -0.006 + 0.016 * math.sin(math.pi * j / 8)) for j in range(1, 8)] + [(0.013, -0.006)], F['mint'], 0, 0.008))
        KI['mod_' + art] = {'teile': L, 'ort': e.m}
    # Anhänger: Duftbäumchen am Faden, wackelt
    h = B(0.555, 0.955, 0.745); L = [stab('faden', h, h - Z * 0.060, 0.0014, F['weiss'], 5)]; e = Ebene(h - Z * 0.100, -X, Z)
    for g, f, ab in ((1.0, 'baumgruen', 0.0), ):
        P = [(0, 0.044), (0.012, 0.022), (0.007, 0.022), (0.019, 0.002), (0.011, 0.002), (0.026, -0.022), (0.006, -0.022), (0.006, -0.036), (-0.006, -0.036), (-0.006, -0.022), (-0.026, -0.022), (-0.011, 0.002), (-0.019, 0.002), (-0.007, 0.022), (-0.012, 0.022)]
        L.append(an(prisma('baum', P, 0.007, F[f], 0.0), e.m, X, Z))
    L += [platte('baumauge', e, '', (x, -0.006), (0.0030, 0.0042), F['weiss'], 0.0050, 0, 0.0004, 2.0, 10, 1) for x in (-0.007, 0.007)]
    KI['anhaenger'] = {'teile': L, 'ort': h}
    # Zwei Steuerhebel mit Patchs Händen; jeder ein eigener Knoten mit Gelenk unten
    for k, x in (('l', -0.40), ('r', 0.355)):
        q = -1 if x < 0 else 1; g = B(x, -0.60, 0.56); fu = B(x * 0.98, -1.12, 0.60); L = [stab('hebel', fu, g - Z * 0.020, 0.0115, F['metall'], 12), balg('hebelbalg', fu, fu + (g - fu) * 0.35, 0.026, 3, F['gummi'], 16)]
        a, b = g + V(0.052, 0.004, 0.006 * q), g + V(-0.052, 0.004, -0.006 * q)
        L += [buchse('griff', a, b, 0.0165, F['orange' if q < 0 else 'gelb'], 0.004, 18), buchse('griffende', a, a + X * 0.010, 0.0195, dunkel, 0.003, 16), buchse('griffende', b, b - X * 0.010, 0.0195, dunkel, 0.003, 16)]
        for i in (-1, 0, 1)[:3]:                                      # drei dicke Finger um den Griff
            c = g + X * (0.030 * i); r = 0.0118
            finger_teile(L, [c + V(0, 0.034, 0.012), c + V(0, 0.010, 0.031), c + V(0, -0.022, 0.024), c + V(0, -0.028, -0.004)], r, F)
        w = g + V(-q * 0.012, 0.085, -0.040); L.append(klotz('teller', (0.088, 0.060, 0.032), g + V(0, 0.046, 0.002), X, V(0, 0.35, 1), dunkel, 0.013, 3)); L.append(klotz('handplatte', (0.052, 0.034, 0.010), g + V(0, 0.044, 0.021), X, V(0, 0.35, 1), F['orange'], 0.004, 2))
        ell = V(-q * 0.13 * 1.0 + g.x, 0.02, g.z - 0.20); d = (ell - w).normalized()
        L += [stab('handgelenk', g + V(0, 0.070, -0.004), w + d * 0.03, 0.020, F['gummi'], 14), drehteil('stulpe', [(0, 0), (0.030, 0), (0.035, 0.004), (0.035, 0.022), (0.030, 0.027), (0, 0.027)], w, d, F['orange'], 22), drehteil('unterarm', [(0, 0.024), (0.031, 0.024), (0.035, 0.05), (0.036, 0.30), (0, 0.30)], w, d, creme, 22), buchse('klebering', w + d * 0.055, w + d * 0.085, 0.0365, F['band'], 0.002, 18)]
        KI['hebel_' + k] = {'teile': L, 'ort': fu}
    return baue('patch_cockpit', {'teile': T, 'kinder': KI})
