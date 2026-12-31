"""Funke: Jonas Keller, Feuerwehrmann der Wache 9 in Brooklyn – organisch modelliert und bemalt.
Offene orange Einsatzjacke über dunkelblauem Shirt, roter Lederhelm mit messingner 9, Gewehr lässig an der rechten Schulter, linke
Hand am Gürtel, große Axt und Druckflaschen auf dem Rücken.

Dateien: funke_form.py (Formwerkzeug), funke_koerper.py (Kleidung, Stiefel), funke_hand.py, funke_geraet.py (Ausrüstung, Axt),
helden_funke_kopf.py (Kopf, Helm), funke_malen.py (Texturblatt), funke_schau.py (Schaubilder).
Aufbau (helden.py): held_funke -> rumpf -> kopf, arm_l, arm_r, waffe (-> muendung); bein_l, bein_r. Starre Teile: die Haltung
(rechts Standbein, links Spielbein, Brust zur Linken, Kopf zur Kamera) steckt in den Netzen; Rumpf und Arme entstehen gerade.
"""
import math, os, tempfile
import numpy as np
import bpy
from PIL import Image
from mathutils import Vector
import funke_form as F
import funke_koerper as K
import funke_hand as HA
import funke_geraet as G
import funke_malen as M
import helden_funke_kopf as KO
import funke_maske as MA
from funke_form import A, norm
from funke_waffe import gewehr
from helden_teile import ellbogen, wurzel, leer
from gemeinsam import eltern

ST = K.MANTEL                                        # Prüfkörper für helden.py
HOEHE = 1.83                                         # Helmoberkante; der bloße Kopf endet bei 1,78
KOPFMASS, KOPFORT = .88, A(0, -.015, 1.67)           # Helm, Maske, Kopf: 7,1 Kopfhöhen statt 5,6
BEINE = [0, .18, .925, 1.52, 2.5], [0, .18, 1.0, 1.53, 2.51]   # Höhe vorher -> nachher: längere Beine, kürzerer Rumpf, Kinn bleibt
SPAR = .62                                           # Dreieckshaushalt: Anteil der Ziele je Teil
rot = lambda a, w: np.array({'x': [[1, 0, 0], [0, math.cos(w), -math.sin(w)], [0, math.sin(w), math.cos(w)]],
                             'y': [[math.cos(w), 0, math.sin(w)], [0, 1, 0], [-math.sin(w), 0, math.cos(w)]],
                             'z': [[math.cos(w), -math.sin(w), 0], [math.sin(w), math.cos(w), 0], [0, 0, 1]]}[a])
STAND = dict(
    becken=(6.5, -8.0, 0), brust=(-5.0, 11.0, -1.5), schub=(-.028, 0, 0), kopf=(-6.0, 5.0, -2.0),
    hand_l=(.300, -.100, 1.000), pol_l=(1, .55, 0), hand_l_d=(-.42, -.30, -.86), hand_l_n=(.62, -.74, .05), finger=(.55, .75, .55),
    griff=(-.455, -.225, 1.130), lauf=(-.40, .22, .89), oben=(.90, .10, .42), pol_r=(-.6, .45, -.7),
    fuss_r=(-.138, .020, .112, -16), fuss_l=(.232, -.100, .112, 26), knie_r=(-.05, -1, 0), knie_l=(.35, -1, 0), hueft=.112, axt='ruecken')

LAUF = dict(                                         # nur fürs Schaubild: Sprung nach vorn, Axt in der Rechten
    becken=(2.0, -16.0, 8.0), brust=(4.0, 20.0, 19.0), schub=(0, 0, -.115), kopf=(-5.0, 4.0, 4.0),
    hand_l=(.215, -.385, 1.265), pol_l=(.8, .35, -.7), hand_l_d=(-.30, -.55, .78), hand_l_n=(.55, -.80, -.2), finger=(1.30, 1.45, .95),
    griff=(-.470, -.120, 1.400), lauf=(-.10, -.80, .60), oben=(-.30, .58, .78), pol_r=(-.5, .5, -.8),
    fuss_r=(-.125, .500, .330, -6, 'luft'), fuss_l=(.135, -.400, .112, 6), knie_r=(-.1, -1, 0), knie_l=(.2, -1, .2), hueft=.112, axt='hand')


def _dreh(roll, gier, nick):
    r = math.radians; return rot('z', r(gier)) @ rot('y', r(roll)) @ rot('x', r(nick))


KOPF = ('kopf', 'maske', 'glut_maske')                # eigenes Blatt mit Normal Map; die Maske lässt sich ausblenden, das Gesicht darunter ist ganz
KUPPLUNG = A(.176, -.100, 1.500), A(.10, .75, .55)  # Schlauchkupplung am linken Schultergurt: Ort, Laufrichtung nach hinten


def haltung(P):
    """Lage gerade -> Lage in der Haltung: f biegt Kleidung weich zwischen Becken und Brust, brust ist starr, starr trägt das Gestell mit Flaschen und Axt
    starr und aufrecht am Rücken, trage ist starr am Rücken und geht nach vorn in f über (Schlauch zur Schulter)."""
    mitte = A(0, 0, 1.0); schub = A(*P['schub']); Rc = _dreh(*P['brust'])

    def f(p):                                                       # Haltung: unten Becken, oben Brust, dazwischen weich
        p = np.atleast_2d(p); t = F.stufe(1.0, 1.28, p[:, 2])[:, None]
        w = [b + (c - b) * t[:, 0] for b, c in zip(P['becken'], P['brust'])]; q = p - mitte; r = np.radians
        x, y, z = q.T; c, s = np.cos(r(w[2])), np.sin(r(w[2])); y, z = y * c - z * s, y * s + z * c
        c, s = np.cos(r(w[0])), np.sin(r(w[0])); x, z = x * c + z * s, -x * s + z * c; c, s = np.cos(r(w[1])), np.sin(r(w[1])); x, y = x * c - y * s, x * s + y * c
        return np.stack([x, y, z], 1) + mitte + schub
    brust = lambda p: (np.atleast_2d(p) - mitte) @ Rc.T + mitte + schub
    r = np.array([(x, .20, z) for x in (-.11, 0, .11) for z in np.linspace(1.08, 1.47, 9)]); q = f(r); m, n = r.mean(0), q.mean(0); U, _, Vt = np.linalg.svd((q - n).T @ (r - m)); w = U @ Vt     # beste starre Lage
    hoch = norm(A(0, w[1, 2], w[2, 2])); hinten = norm(w[:, 1] - hoch * (w[:, 1] @ hoch)); w = np.stack([np.cross(hinten, hoch), hinten, hoch], 1)      # ohne Neigung zur Seite
    starr = lambda p: (np.atleast_2d(p) - m) @ w.T + n
    trage = lambda p: (lambda t: f(p) * (1 - t) + starr(p) * t)(F.stufe(.0, .15, np.atleast_2d(p)[:, 1])[:, None])
    return f, starr, trage, brust


TRAGE = ('gestell', 'flasche', 'flasche2', 'ventil', 'handrad', 'manometer', 'schlauch', 'atemschlauch', 'klaue', 'hebel')      # starr am Rücken


def funke(P=STAND, gr=2048, strahlen=40, ueber=1.5, nur_kopf=False):
    Rc = _dreh(*P['brust']); f, starr, trage, brust = haltung(P)
    # ---- Arme in der Ruhelage der Brust
    Sr, Sl = A(-K.SCHULTER, .004, K.SZ), A(K.SCHULTER, .004, K.SZ)
    x = norm(A(*P['lauf'])); z = A(*P['oben']); z = norm(z - x * (z @ x)); y = np.cross(z, x); s_w = 1.10
    Mr = np.c_[np.stack([x, y, z], 1) * s_w, A(*P['griff'])]
    Wr = Mr[:, :3] @ A(*HA.GRIFF['wurzel']) + Mr[:, 3]; Wl = A(*P['hand_l'])
    El = np.array(ellbogen(Sl, Wl, .295, .265, P['pol_l'])); Er = np.array(ellbogen(Sr, Wr, .295, .265, P['pol_r']))
    print('  Reichweite rechts %.3f links %.3f (max 0.56)' % (np.linalg.norm(Wr - Sr), np.linalg.norm(Wl - Sl)))
    ar, mr = K.aermel(Sr, Er, Wr, .72, False); al, ml = K.aermel(Sl, El, Wl, .50, True)
    dx = norm(A(*P['hand_l_d'])); dz = A(*P['hand_l_n']); dz = norm(dz - dx * (dz @ dx)); dy = -np.cross(dz, dx)       # Daumenseite der Linken
    Ml = np.c_[np.stack([dx, dy, dz], 1) * 1.08, Wl]
    fr, fl = norm(Er - Wr), norm(El - Wl); ul_ = norm(El - Sl)
    T = {}
    T['arm_r'] = [ar] + HA.handschuh(HA.GRIFF, Mr, False) + HA.stulpe(Wr, Er, (0, -1, 0), (-.3, -1, .3)) + [HA.unterarm(Wr + fr * .06, mr['Z'], (0, -1, 0), False)]
    T['arm_l'] = [al] + HA.handschuh(HA.hand_locker(P['finger'], .09), Ml, True) + HA.stulpe(Wl, El, (0, -1, 0), (.2, -1, 0), .060) + [HA.unterarm(Wl + fl * .03, ml['Z'], (0, -1, 0), True)] + HA.armschutz(Wl, El, norm(A(.75, -.75, .1)))
    v = norm(A(.62, -.78, .12) - ul_ * (A(.62, -.78, .12) @ ul_)); T['arm_l'].append(K.aufnaeher(Sl + ul_ * .135 + v * .106, v, -ul_, .050, 3.4))
    # ---- Rumpf
    ur, ul = norm(Er - Sr), norm(El - Sl)
    T['rumpf'] = [K.mantel(ur, ul), K.kragen(), K.halstuch(), K.shirt(), K.hosenbund()] + G.vorne() + G.guertel() + G.ruecken()
    if P['axt'] == 'ruecken':
        a, b = A(-.190, .345, .950), A(.300, .345, 1.690); axt, R = G.axt(a, b, q=(.84, 0, -.56), flach=(0, 1, 0)); T['axt'] = axt; axtort = (a + b) / 2; T['rumpf'] += G.halterung(a, b, R)
    else:                                                           # in der rechten Hand: Stiel steht im Griffrahmen auf z
        a, b = Mr[:, 3] - z * .30 - x * .004, Mr[:, 3] + z * .52 - x * .004; axt, R = G.axt(a, b, q=x, flach=y); T['arm_r'] += axt
        T['rumpf'] += G.halterung(A(-.215, .322, .900), A(.262, .322, 1.640), np.array([(.84, 0, -.54), (.54, 0, .84), (0, 1, 0)]))
    # ---- Gewehr
    if P['axt'] == 'ruecken':
        T['waffe'], mund = gewehr(Mr); mund = brust(mund)[0]
    # ---- Kopf
    hals = A(0, .012, 1.535); KR = Rc.T @ _dreh(*P['kopf'])        # Kopf blickt unabhängig von der Brust
    T['kopf'] = [m for m in KO.kopf() if m.name not in ('gesicht', 'braue', 'haar', 'haarkappe')];   # Gesicht und Haare: funke_neu_kopf.py; die Augen richten den neuen Kopf aus
    ziel = ((KUPPLUNG[0] - hals) @ KR + hals - KOPFORT) / KOPFMASS
    T['maske'], T['glut_maske'] = MA.maske(ziel, KUPPLUNG[1] @ KR)
    # ---- alles in die Haltung
    huefte = {}
    for s, n in ((-1, 'r'), (1, 'l')):
        h = f(A(s * P['hueft'], .004, .925))[0]; kn = A(*P['fuss_' + n][:3]); huefte[n] = (h, np.array(ellbogen(h, kn, .425, .420, P['knie_' + n])), kn)
    for g, netze in T.items():
        for m in netze:
            if g in KOPF:
                m.bewege(lambda V: V * KOPFMASS + KOPFORT); m.bewege(lambda V: (V - hals) @ KR.T + hals if m.name != 'gesicht' else _halsdreh(V, hals, KR))
            m.bewege(starr if g == 'axt' else trage if g == 'rumpf' and m.name in TRAGE else f if g == 'rumpf' else brust); m.R0 = Rc
            if m.name == 'mantel': _ueber_beine(m, huefte)
    # ---- Beine
    for s, n in ((-1, 'r'), (1, 'l')):
        fu = P['fuss_' + n]; h, k, kn = huefte[n]
        b, me = K.hosenbein(h, k, kn, s > 0); T['bein_' + n] = [b] + K.stiefel(kn if len(fu) < 5 else A(0, 0, 0), fu[3], s > 0, norm(k - kn) if len(fu) < 5 else (0, 0, 1)) + G.beintaschen(me, s > 0)
        if len(fu) > 4:                                             # Fuß in der Luft: Stiefel um den Knöchel kippen
            sch = norm(k - kn); ki = math.degrees(math.atan2(-sch[1], sch[2]))
            for m in T['bein_' + n][1:]:
                if m.name in ('stiefel', 'sohle', 'stahlkappe', 'riemen', 'schnalle', 'schnuerung'):
                    m.starr(_dreh(0, 0, ki), (0, 0, 0), (0, 0, .112)); m.V = m.V + kn - A(0, 0, .112)
    gel = {'rumpf': f(A(0, 0, .95))[0], 'kopf': brust(hals)[0], 'arm_l': brust(Sl)[0], 'arm_r': brust(Sr)[0], 'bein_l': f(A(P['hueft'], .004, .925))[0], 'bein_r': f(A(-P['hueft'], .004, .925))[0]}
    gel['maske'] = gel['glut_maske'] = gel['kopf']
    if 'axt' in T: gel['axt'] = starr(axtort)[0]
    if 'waffe' in T: gel['waffe'] = brust(A(*P['griff']))[0]
    # ---- ausdünnen, Unsichtbares weg, malen
    zahl = {}
    for g in T:
        T[g] = [F.ausduennen(m, int(m.ziel * (1 if g in KOPF else .80 if m.name in ('mantel', 'kragen') else SPAR))) if m.ziel else m for m in T[g]]
        for m in T[g]:
            if m.fein is None: m.fein = None
        T[g] = M.verdecktes_weg(T[g]); zahl[g] = sum(len(m.F) for m in T[g])
        if os.environ.get('HELD_TEILE'):
            z_ = {}
            for m in T[g]: z_[m.name] = z_.get(m.name, 0) + len(m.F)
            print('  %-7s %5d  ' % (g, zahl[g]) + ' '.join('%s:%d' % kv for kv in sorted(z_.items(), key=lambda kv: -kv[1])[:22]))
    alle = [m for g in T for m in T[g]]
    zmin = min(m.V[:, 2].min() for m in alle) if P is STAND else 0.0; k = HOEHE / (max(m.V[:, 2].max() for m in T['kopf']) - zmin) if P is STAND else 1.0
    lang = lambda V: np.c_[V[..., :2].reshape(-1, 2), np.interp(V[..., 2].ravel() - zmin, *BEINE)].reshape(V.shape) if P is STAND else V
    hub = {g: A(0, 0, np.interp(gel[g][2] - zmin, *BEINE) - (gel[g][2] - zmin)) if P is STAND else 0 for g in ('waffe', 'axt') if g in gel}   # Waffe und Axt nicht stauchen
    for g in T:
        for m in T[g]:
            neu = (lambda V, g=g: V - A(0, 0, zmin) + hub[g]) if g in hub else lang
            m.V = neu(m.V) * k
            if m.fein is not None: m.fein = (neu(m.fein[0]) * k, *m.fein[1:])
    gel = {g: ((p - A(0, 0, zmin) + hub[g]) if g in hub else lang(p)) * k for g, p in gel.items()}
    if 'waffe' in T: mund = mund - A(0, 0, zmin) + hub['waffe']
    print('  Maßstab %.3f' % k)
    ordner = tempfile.mkdtemp(prefix='funke_'); lade = lambda b, n: (b.save(os.path.join(ordner, n + '.jpg'), quality=86, subsampling=1), bpy.data.images.load(os.path.join(ordner, n + '.jpg')))[1]
    o = {}
    if not nur_kopf:
        b, n = M.blatt([m for g in T if g not in KOPF for m in T[g]], gr, strahlen, ueber, True); b, n = lade(b, 'funke'), lade(n, 'funke_n'); o = {g: M.objekt(g, T[g], gel[g], b, n) for g in T if g not in KOPF}
    b, n = M.blatt([m for g in KOPF for m in T[g]], gr, strahlen, ueber, True, T['maske'] + T['glut_maske']); b, n = lade(b, 'funke_kopf'), lade(n, 'funke_kopf_n')
    o.update({g: M.objekt(g, T[g], gel[g], b, n) for g in KOPF}); w = wurzel('held_funke'); w['massstab'] = k
    if nur_kopf: return w, o, ST
    bpy.context.view_layer.update()
    for g in ('rumpf', 'bein_l', 'bein_r'): eltern(o[g], w)
    for g in ('kopf', 'arm_l', 'arm_r', 'waffe', 'axt'):
        if g in o: eltern(o[g], o['rumpf'])
    bpy.context.view_layer.update(); eltern(o['maske'], o['kopf']); bpy.context.view_layer.update(); eltern(o['glut_maske'], o['maske'])
    if 'waffe' in o:
        e = leer('muendung', Vector(mund * k)); bpy.context.view_layer.update(); eltern(e, o['waffe'])
    bpy.context.view_layer.update()
    return w, o, ST


def _ueber_beine(m, huefte):
    """Der Jackenschoß legt sich über die Oberschenkel statt hindurchzugehen."""
    for _ in range(2):
        for h, k, _k in huefte.values():
            d = k - h; t = np.clip((m.V - h) @ d / (d @ d), 0, 1); q = m.V - h - t[:, None] * d; l = np.linalg.norm(q, axis=1)
            soll = .112 + .012 * F.stufe(.05, .3, t) + .016 * (m.innen < .5); weg = np.maximum(soll - l, 0) * F.stufe(1.02, .93, m.V[:, 2]); weg = weg * F.stufe(-.02, .05, np.abs(q[:, 0]) + np.maximum(-q[:, 1], 0) - .04)
            r = q / np.maximum(l, 1e-6)[:, None]; m.V = m.V + r * weg[:, None]
    m._neu()


def _halsdreh(V, c, R):
    """Kopf dreht ganz, der Hals verwindet sich nach unten bis zum Kragen."""
    t = F.stufe(-.085, .045, V[:, 2] - c[2])[:, None]; return V + ((V - c) @ R.T + c - V) * t
