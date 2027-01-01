"""Leute der Ereignisse (quelle/leute.js) -> modelle/leute.glb; mit +bild Vorschau doku/entwuerfe/leute.png.

Aufruf:  python3 leute.py [+bild] [nur=name,name]
Im Spiel blickt jede Figur nach −z, Füße auf y = 0. Knoten (Ursprung am Gelenk):
  techniker   Oskar Lenz:  rumpf -> arm_l, arm_r -> kiste, lampe (Punkt);  bein_l, bein_r, hockbeine
  polizist    rumpf -> arm_l, arm_r -> waffe, licht;  bein_l, bein_r
  kommissar   Hartmann: ein Netz, Funkgerät am Mund (steht nur da)
  buerger_a..f  rumpf -> arm_l, arm_r, hockarme;  bein_l, bein_r, hockbeine   (leute_buerger.py)
Hocke (leute_teile.NEIG): rumpf an den Punkt von 'hockbeine', um x geneigt; Beine und Arme der Hocke sind eigene Netze.
Mantelschöße hängen an bein_l/bein_r (schwingen beim Gehen mit), in der Hocke liegen sie drapiert in 'hockbeine'.
Stoffe "<art>_<rrggbb>": 'mantel' färbt das Spiel um (figurNetz(farbe)), 'manteld'/'mantelh' dunkler/heller mit;
'reflex' leuchtet nachts schwach, 'signal' kaum, 'leucht' ganz. Rauheit je Art: leute.js RAUH.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy
from mathutils import Vector
from gemeinsam import leeren, mat
from helden_teile import V, RAD, band, stab, auf_rumpf, loft
from helden_form import glied, klotz, kugelform, huellring, verforme, schale
import leute_teile as L
from leute_teile import H, HAUPT, rumpf_st, jacke, kragen, arm, beine, hockbeine, hocke, zurueck, baum, HUEFTE
import leute_kopf as K
import leute_stoff as S

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'leute.glb'))
BILD = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe', 'leute.png'))


def ton(h, f):
    """Farbe heller (f > 1) oder dunkler (f < 1)."""
    return ''.join('%02x' % max(0, min(255, round(int(h[i:i + 2], 16) * f))) for i in (0, 2, 4))


def farben(haut='dca07a', haar='3a2a20', hose='2e3646', schuh='2a2420', sohle='1c1a18', auge='5a3a24', lippe=None, mantel=None, **mehr):
    """Stoffe einer Figur. Zu jeder Farbe eine dunklere (_d) für Nähte, Säume, Schatten. mantel: Hauptkleidung (umfärbbar)."""
    F = dict(haut=mat('haut', haut), falte=mat('haut', ton(haut, 0.84)), auge=mat('glanz', auge), weiss=mat('glanz', 'f4eee6'),
             braue=mat('haar', ton(haar, 0.8)), lippe=mat('haut', lippe or ton(haut, 0.78)), pupille=mat('glanz', '0e0c0c'),
             haar=mat('haar', haar), haar_d=mat('haar', ton(haar, 0.72)), bart_h=mat('haar', ton(haar, 0.9)),
             hose=mat('matt', hose), hose_d=mat('matt', ton(hose, 0.7)), schuh=mat('leder', schuh), sohle=mat('gummi', sohle))
    if mantel:
        F.update(mantel=mat('mantel', mantel), mantel_d=mat('manteld', ton(mantel, 0.72)), mantel_h=mat('mantelh', ton(mantel, 1.2)))
    for k, v in mehr.items():
        F[k] = mat(*v.split('_')) if isinstance(v, str) else v
        if isinstance(v, str) and k + '_d' not in mehr:
            a, h = v.split('_')
            F[k + '_d'] = mat(a, ton(h, 0.72))
    return F


def kopf(F, *a, **k):
    T, st = K.kopf(F, *a, **k)
    for o in T:
        if o.name.startswith('pupille'):
            o.data.materials[0] = F['pupille']
    return T, st


def ring(a, b, r, m, ecken=10):
    """Streifen um ein Glied zwischen a und b."""
    return glied('ring', [Vector(a), Vector(b)], [r, r], m, (0, -1, 0), ecken, 2.0, 'flach', 1)


def schultern(breit):
    x = 0.190 * breit
    return V(-x, 0.006, 1.39), V(x, 0.006, 1.39)


def rock(F, m, unten, oben=0.86, weit=0.0, luecke=14, schlitz=8, dicke=0.010):
    """Mantelschoß von 'oben' bis 'unten' in zwei Hälften (vorn offen, hinten Schlitz). -> ((rechts, links), stationen)"""
    w = weit
    st = [(unten, 0, 0.016, 0.210 + w, 0.156 + w, 0.160 + w, 2.3), ((unten + oben) / 2, 0, 0.013, 0.200 + w * 0.55, 0.140 + w * 0.55, 0.144 + w * 0.55, 2.3),
          (oben, 0, 0.010, 0.192, 0.130, 0.130, 2.3)]
    from helden_form import fein
    st = fein(st, 2)
    rechts = S.rockteil('rock', st, 90 + schlitz, 270 - luecke, dicke, m, 8)
    links = S.rockteil('rock', st, -90 + luecke, 90 - schlitz, dicke, m, 8)
    return (rechts, links)


def figur(name, F, R, arme, hoehe, hock=True, hockarme=None, extra=None, bk=None, schoss=None):
    """R: Rumpfteile (Standhaltung), arme: ((teile_r, S_r), (teile_l, S_l)), hockarme: Teile in der Hockhaltung (Weltlage).
    bk: Beinoptionen, schoss: (rechts, links, z_oben) Mantelschöße.
    kopfab: ab hier ist R der Kopf (eigener Knoten 'kopf', den das Spiel gegen einen gemalten tauschen kann). extra: {glied: (teile, gelenk, eltern)}. -> Wurzel"""
    bk = bk or {}
    (b_r, b_l), (P_r, P_l) = beine(F, **bk)
    T = {'rumpf': R, 'arm_r': arme[0][0], 'arm_l': arme[1][0], 'bein_r': b_r, 'bein_l': b_l}
    G = {'rumpf': H, 'arm_r': arme[0][1], 'arm_l': arme[1][1], 'bein_r': P_r, 'bein_l': P_l}
    E = {'rumpf': None, 'arm_r': 'rumpf', 'arm_l': 'rumpf', 'bein_r': None, 'bein_l': None}
    if hock:
        hb, HK = hockbeine(F, **bk)
        if schoss:
            for o, P, (P2, K2) in zip(schoss[:2], HUEFTE, HK):
                kopie = o.copy(); kopie.data = o.data.copy(); bpy.context.scene.collection.objects.link(kopie)
                S.drapiere([kopie], P, P2, K2, hocke, schoss[2])
                hb.append(kopie)
        T['hockbeine'] = hb; G['hockbeine'] = L.HOCK_H; E['hockbeine'] = None
    if schoss:
        b_r.append(schoss[0]); b_l.append(schoss[1])
    if hockarme:
        verforme(hockarme, zurueck)               # in die Standlage des Rumpfs zurück: das Spiel neigt den Rumpf
        T['hockarme'] = hockarme; G['hockarme'] = H; E['hockarme'] = 'rumpf'
    kopfab = F.get('kopfab')
    if kopfab:
        T['rumpf'], T['kopf'] = R[:kopfab], R[kopfab:]; G['kopf'] = HAUPT; E['kopf'] = 'rumpf'
    for g, (t, p, e) in (extra or {}).items():
        T[g] = t; G[g] = p; E[g] = e
    return baum(name, T, G, E, hoehe)


def hockarme(F, m, art, breit=1.0, hand_m=None, stulpe=None):
    """Arme in der Hocke (Weltlage der Hocke): 'knie' umarmt die Knie, 'kopf' legt die Hände auf den Hinterkopf."""
    T = []
    for sx in (-1, 1):
        S_ = hocke(schultern(breit)[0 if sx < 0 else 1])
        if art == 'knie':
            Wg, pol, aus = V(sx * 0.06, -0.38, 0.50), V(sx * 1, 0.2, -0.3), V(0, -1, 0)
        else:
            Wg, pol, aus = hocke(HAUPT + V(sx * 0.05, 0.075, 0.075)), V(sx * 0.8, -1, -0.2), hocke(V(0, 0.3, 2.0)) - hocke(V(0, 0, 1))
        t, _ = arm(S_, Wg, pol, F, m, breit, stulpe, hand_m=hand_m, vor=aus, schlank=True, krumm=0.6)
        T += t
    return T


def standarme(F, m, breit, r, stulpe=None, hand_m=None, falten=None, wr=None, wl=None, **k):
    S_r, S_l = schultern(breit)
    Wr = wr or V(-0.21 - 0.085 * breit, -0.04, 0.87)
    Wl = wl or V(0.21 + 0.085 * breit, -0.04, 0.87)
    a_r, E_r = arm(S_r, Wr, V(-0.2, 1, 0), F, m, r, stulpe, hand_m, falten=falten, **k)
    a_l, E_l = arm(S_l, Wl, V(0.2, 1, 0), F, m, r, stulpe, hand_m, falten=falten, **k)
    return (a_r, S_r, E_r, Wr), (a_l, S_l, E_l, Wl)


# ================================================================================================ Oskar Lenz

def techniker():
    """Oskar Lenz, 61, Netztechniker: Warnjacke mit Reflexstreifen, Helm mit Stirnlampe, grauer Schnauzer, Werkzeugkiste."""
    F = farben(haut='d89c78', haar='c8c4bc', hose='26304a', schuh='4a3020', sohle='1a1614', auge='4a6a88', jacke='signal_ff6a10',
               streifen='reflex_e4ecf0', helm='lack_f4c418', kiste='lack_c42a1e', dunkel='matt_26282c', handschuh='matt_55565c',
               glas='leucht_fff0c0', knie='gummi_1e2228', senkel='matt_8a6a40', metall='metall_b0b4ba')
    bk = dict(saum=F['streifen'], hoch=0.04, art='stiefel', knie=F['knie'], tasche=F['hose_d'])
    st = rumpf_st(1.04, bauch=0.055)
    J, Jd = F['jacke'], F['jacke_d']
    R = jacke(F, st, J, saum=0.73, weit=0.02)
    for z in (1.04, 1.22):
        R += L.streifen('streifen', st, z, z + 0.04, F, 0.006)
    for sx in (-1, 1):                             # Streifen über die Schultern (Hosenträger-Muster)
        R.append(S.naht('streifen', st, [(sx * 0.10, 1.26), (sx * 0.105, 1.38), (sx * 0.11, 1.47)], F['streifen'], True, 0.011, 0.004))
        R.append(S.naht('streifen', st, [(sx * 0.11, 1.47), (sx * 0.105, 1.38), (sx * 0.10, 1.26)], F['streifen'], False, 0.011, 0.004))
        R += S.klappe('klappe', st, sx * 0.115, 1.32, 0.075, 0.04, Jd)
        R += S.tasche('tasche', st, sx * 0.12, 0.90, 0.09, 0.10, J, Jd)
        R.append(S.seitennaht('naht', st, sx, 0.75, 1.40, Jd))
    R += S.zipper('zip', st, 0.74, 1.49, F['dunkel'], F['metall'])
    R += kragen(st, J, 0.06)
    R.append(band('bund', st, 0.73, 0.76, 0.012, Jd, 22))
    guertel, stahl, griff = mat('leder', '5a3a22'), mat('metall', 'a8adb4'), mat('gummi', 'c42a1e')     # Werkzeughalter mit Schlüssel
    R.append(band('werkzeuggurt', st, 0.85, 0.92, 0.055, guertel, 22))
    for sx in (-1, 1):
        R.append(klotz('halter', (0.085, 0.05, 0.12), auf_rumpf(st, sx * 0.13, 0.82, True, 0.085)[0], (1, 0, 0), (0, 0, 1), guertel, 0.012, 1))
    p = auf_rumpf(st, -0.13, 0.88, True, 0.118)[0]
    R.append(glied('schluessel', [p + V(0, 0, -0.09), p + V(0, 0, 0.09)], [(0.011, 0.007)] * 2, stahl, (0, -1, 0), 6, 2.0, True, 1))
    R.append(S.bogen('maul', p + V(0, 0, 0.115), (0, 1, 0), (1, 0, 0), 0.024, 140, 400, 0.010, stahl, 10))
    for dx in (-0.018, 0.02):
        q = auf_rumpf(st, 0.13 + dx, 0.88, True, 0.118)[0]
        R.append(glied('dreher', [q + V(0, 0, -0.04), q + V(0, 0, 0.06)], [0.010] * 2, griff, (0, -1, 0), 6, 2.0, True, 1))
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.0, 1.08, 0.18, alter=1.0, tiefe=0.6)
    R += Kt + K.schnauzer(F, 1.0, 1.15)
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.03, -0.005, -0.075, 1.3), 0.009, nu=32, nv=4, rillen=22, rtief=0.5))
    for sx in (-1, 1):                             # buschige Brauen
        R.append(K.straehne('braue', [HAUPT + V(sx * x, -0.094 + abs(x) * 0.25, z) for x, z in ((0.012, 0.022), (0.03, 0.028), (0.05, 0.026), (0.062, 0.016))],
                            0.0075, 0.004, F['haar'], (0, -1, 0.2), 5))
    # Bauarbeiterhelm mit Kamm, Krempe und Stirnlampe
    c = HAUPT + V(0, 0.006, 0.036)
    R.append(K.weich(schale('helm', c, ((1, 0, 0), (0, 1, 0), (0, 0, 1)), (0.100, 0.118, 0.118), (0, 360), (4, 88), 0.012, F['helm'], 24, 6, 0), 60))
    R.append(loft('krempe', [(c.z + 0.002, 0, c.y - 0.010, 0.124, 0.150, 0.134, 2.2), (c.z + 0.014, 0, c.y - 0.008, 0.118, 0.140, 0.128, 2.2)], F['helm'], 28, winkel=60))
    R.append(glied('kamm', [c + V(0, -0.100, 0.060), c + V(0, -0.045, 0.112), c + V(0, 0.045, 0.112), c + V(0, 0.100, 0.060)],
                   [(0.016, 0.012)] * 4, F['helm'], (0, 0, 1), 8, 2.0, True, 2))
    for sx in (-1, 1):
        R.append(glied('kinnriemen', [c + V(sx * 0.10, 0, -0.01), HAUPT + V(sx * 0.072, -0.03, -0.09), HAUPT + V(sx * 0.03, -0.075, -0.13), HAUPT + V(0, -0.08, -0.138)],
                       [0.0035] * 4, F['dunkel'], (sx, 0, 0), 4, 2.0, True, 1))
    lp = c + V(0, -0.118, 0.052)
    R.append(klotz('lampe', (0.050, 0.030, 0.034), lp, (1, 0, 0), (0, 0, 1), F['dunkel'], 0.006, 1))
    R.append(stab('lampenglas', lp + V(0, -0.014, 0), lp + V(0, -0.020, 0), 0.014, F['glas'], 10))
    (a_r, S_r, E_r, Wr), (a_l, S_l, E_l, Wl) = standarme(F, J, 1.04, 1.05, F['streifen'], F['handschuh'], Jd,
                                                       wr=V(-0.315, -0.03, 0.86), wl=V(0.30, -0.06, 0.88), krumm=0.75)
    for t, S_, E_, Wg in ((a_r, S_r, E_r, Wr), (a_l, S_l, E_l, Wl)):
        t += [ring(S_.lerp(E_, 0.55), S_.lerp(E_, 0.72), 0.067, F['streifen']), ring(E_.lerp(Wg, 0.40), E_.lerp(Wg, 0.58), 0.057, F['streifen'])]
    kiste = [klotz('kiste', (0.17, 0.42, 0.19), Wr + V(-0.01, 0, -0.16), (1, 0, 0), (0, 0, 1), F['kiste'], 0.014, 1),
             klotz('deckel', (0.176, 0.426, 0.025), Wr + V(-0.01, 0, -0.085), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.006, 1),
             klotz('schloss', (0.03, 0.012, 0.03), Wr + V(-0.01, -0.215, -0.10), (1, 0, 0), (0, 0, 1), F['metall'], 0.003, 1),
             glied('griff', [Wr + V(-0.01, 0.07, -0.07), Wr + V(-0.01, 0.05, 0.0), Wr + V(-0.01, -0.05, 0.0), Wr + V(-0.01, -0.07, -0.07)],
                   [0.011] * 4, F['dunkel'], (1, 0, 0), 6, 2.0, True, 1)]
    return figur('techniker', F, R, ((a_r, S_r), (a_l, S_l)), 1.74, bk=bk,
                 extra={'kiste': (kiste, Wr, 'arm_r'), 'lampe': ([], lp + V(0, -0.02, 0), 'rumpf')})


# ================================================================================================ Polizist

def polizist():
    F = farben(haut='c48660', haar='2a1c14', hose='1c2846', schuh='141518', sohle='0c0d10', auge='3a2a1c', jacke='matt_1e2c4c',
               weste='signal_d2e02a', streifen='reflex_e4ecf0', schirm='lack_0e1014', band='matt_2f74d8', abzeichen='metall_e0c050',
               gurt='leder_16171a', waffe='metall_2a2d32', licht='leucht_ffffff', senkel='matt_141518', metall='metall_b0b4ba')
    bk = dict(art='stiefel', hoch=0.03)
    st = rumpf_st(1.12, brust=0.012)
    R = jacke(F, st, F['jacke'], saum=0.78)
    R.append(band('weste', st, 1.00, 1.47, 0.016, F['weste'], 22))
    wst = [(z, cx, cy, rx + 0.016, yv + 0.016, yh + 0.016, n) for z, cx, cy, rx, yv, yh, n in st]
    for z in (1.10, 1.30):
        R.append(band('streifen', st, z, z + 0.035, 0.022, F['streifen'], 22))
    R += S.zipper('zip', wst, 1.01, 1.46, F['weste_d'], F['metall'])
    for sx in (-1, 1):
        R += S.klappe('klappe', wst, sx * 0.11, 1.24, 0.07, 0.035, F['weste_d'])
        R.append(S.seitennaht('naht', wst, sx, 1.0, 1.44, F['weste_d']))
        R.append(klotz('schulterklappe', (0.10, 0.045, 0.012), V(sx * 0.15, 0.006, 1.468), (1, 0, 0), (sx * -0.35, 0, 1), F['jacke_d'], 0.004, 1))
    R.append(band('guertel', st, 0.93, 0.985, 0.026, F['gurt'], 22))
    R.append(klotz('schnalle', (0.05, 0.012, 0.04), auf_rumpf(st, 0, 0.957, True, 0.03)[0], (1, 0, 0), (0, 0, 1), F['metall'], 0.004, 1))
    R.append(klotz('holster', (0.05, 0.10, 0.16), V(-0.20, 0.0, 0.88), (0, 1, 0), (0, 0, 1), F['gurt'], 0.012, 1))
    for x in (0.10, 0.16, -0.10, -0.15):
        p, n = auf_rumpf(st, x, 0.95, True, 0.04)
        R.append(klotz('tasche', (0.045, 0.03, 0.06), p, (1, 0, 0), (0, 0, 1), F['gurt'], 0.006, 1))
    p, n = auf_rumpf(st, 0.11, 1.38, True, 0.03)
    R.append(klotz('funk', (0.05, 0.03, 0.09), p, (1, 0, 0), (0, 0, 1), F['gurt'], 0.008, 1))
    R.append(klotz('rueckenfeld', (0.22, 0.02, 0.10), V(0, 0.142, 1.36), (1, 0, 0), (0, 0, 1), F['jacke'], 0.006, 1))
    R += kragen(st, F['jacke'], 0.04)
    Kt, kst = kopf(F, 1.04, 1.06, 0.15, tiefe=0.5, dez=0.65)
    R += Kt + [K.schopf('haar', kst, F['haar'], K.ansatz(0.05, 0.01, -0.06, 1.4), 0.007, nu=32, nv=4, rillen=26, rtief=0.4)]
    z = HAUPT.z                                    # Schirmmütze: Krone, hellblaues Band, schwarzer Schirm, Abzeichen
    ms = [(z + 0.040, 0, 0.006, 0.090, 0.106, 0.110, 2.2), (z + 0.090, 0, 0.012, 0.098, 0.118, 0.120, 2.3), (z + 0.120, 0, 0.018, 0.104, 0.126, 0.124, 2.4),
          (z + 0.135, 0, 0.018, 0.096, 0.116, 0.116, 2.4)]
    R.append(loft('muetze', ms, F['jacke'], 28, winkel=60))
    R.append(band('band', ms, z + 0.046, z + 0.080, 0.004, F['band'], 28))
    R.append(schale('schirm', V(0, 0.006, z + 0.046), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), (0.098, 0.165, 0.05), (-150, -30), (-38, 0), 0.008, F['schirm'], 10, 2, 0))
    R.append(klotz('abzeichen', (0.030, 0.010, 0.034), V(0, -0.124, z + 0.098), (1, 0, 0), (0, -0.25, 1), F['abzeichen'], 0.004, 1))
    (a_r, S_r, _, Wr), (a_l, S_l, _, Wl) = standarme(F, F['jacke'], 1.12, 1.08, F['jacke_d'], falten=F['jacke_d'],
                                                     wr=V(-0.30, -0.05, 0.86), wl=V(0.30, -0.05, 0.86))
    f = (Wr - S_r).normalized()                    # Pistole längs des Unterarms (zeigt beim Zielen nach vorn)
    waffe = [klotz('schlitten', (0.034, 0.040, 0.19), Wr + f * 0.10 + V(0, -0.012, 0), (1, 0, 0), f, F['waffe'], 0.006, 1),
             klotz('griffstueck', (0.030, 0.10, 0.04), Wr + f * 0.02 + V(0, 0.01, 0), (1, 0, 0), f, F['waffe'], 0.006, 1)]
    lp = S_l + V(0.02, 0.0, 0.085)
    licht = [kugelform('licht', lp + V(0, 0, 0.02), (0.032, 0.032, 0.026), F['licht'], u=10, v=6),
             klotz('lichtfuss', (0.05, 0.05, 0.016), lp, (1, 0, 0), (0, 0, 1), F['gurt'], 0.005, 1)]
    return figur('polizist', F, R, ((a_r, S_r), (a_l, S_l)), 1.82, hock=False, bk=bk,
                 extra={'waffe': (waffe, Wr, 'arm_r'), 'licht': (licht, lp, 'rumpf')})


# ================================================================================================ Hartmann

def kommissar():
    """Kommissar Hartmann: zweireihiger Trenchcoat mit Revers, Gürtel, Schulterklappen; grau, Bartschatten; Funkgerät am Mund."""
    F = farben(haut='d8a07c', haar='b8b4ae', hose='34363c', schuh='2a1c14', sohle='101012', auge='5a6a5a', bart='haut_b8907a', mantel_='matt_b08a5c',
               gurt='matt_5a3e22', schal='matt_9c2a2a', knopf='leder_3a2a1a', metall='metall_c0a060', dunkel='matt_1a1b1e', senkel='matt_1a1410')
    M_, Md = F['mantel_'], F['mantel__d']
    st = rumpf_st(1.06, bauch=0.02)
    R = jacke(F, st, M_, saum=0.80, lang=0.46, weit=0.04, ecken=30)
    R.append(band('guertel', st, 1.02, 1.065, 0.020, F['gurt'], 22))
    R.append(klotz('schnalle', (0.05, 0.012, 0.05), auf_rumpf(st, 0.03, 1.043, True, 0.026)[0], (1, 0, 0), (0, 0, 1), F['metall'], 0.004, 1))
    R.append(glied('gurtende', [auf_rumpf(st, x, z, True, 0.024)[0] for x, z in ((0.06, 1.04), (0.085, 1.0), (0.09, 0.93))], [(0.02, 0.004)] * 3, F['gurt'], (0, -1, 0), 4, 2.0, True, 1))
    for sx in (-1, 1):
        R.append(S.revers('revers', st, sx, M_, 1.50, 1.18, 0.085))
        R += S.knoepfe('knopf', st, [(sx * 0.075, z) for z in (1.14, 0.96, 0.82)], F['knopf'])
        R.append(klotz('schulterklappe', (0.11, 0.04, 0.01), V(sx * 0.15, 0.006, 1.468), (1, 0, 0), (sx * -0.35, 0, 1), Md, 0.004, 1))
        R += S.klappe('tasche', st, sx * 0.13, 0.90, 0.10, 0.045, Md)
    R.append(S.platte('sturmklappe', [auf_rumpf(st, -0.02 - 0.0 * t, 1.46 - 0.18 * t, True, 0.006) for t in (0, 0.5, 1)],
                      [auf_rumpf(st, -0.15, 1.40 - 0.13 * t, True, 0.006) for t in (0, 0.5, 1)], 0.006, M_, 0.002))
    R.append(huellring('schal', [(1.47, 0, 0.010, 0.112, 0.098, 0.104, 2.2, 0), (1.53, 0, 0.016, 0.100, 0.088, 0.098, 2.2, 0)], 0.03, F['schal'], 16, 0))
    R += kragen(st, M_, 0.085, 34, 0.02)
    Kt, kst = kopf(F, 1.04, 1.12, -0.05, alter=0.7, tiefe=0.6, dez=0.65)
    R += Kt
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.075, 0.0, -0.075, 1.4, schlaefe=0.012), 0.013, nu=40, nv=6, rillen=11, rtief=0.75, drall=0.3, spitzen=12, spitz_h=0.008,
                      oben=0.008, scheitel=90))
    S_r, S_l = schultern(1.06)
    Wr = V(-0.07, -0.150, 1.40)
    a_r, _ = arm(S_r, Wr, V(-1, 0.3, -0.8), F, M_, 1.08, Md, vor=V(0, -1, 0.3), krumm=0.8)   # spricht ins Funkgerät am Kragen
    a_l, E_l = arm(S_l, V(0.30, -0.05, 0.86), V(0.2, 1, 0), F, M_, 1.08, Md, falten=Md)
    a_l.append(ring(E_l.lerp(V(0.30, -0.05, 0.86), 0.72), E_l.lerp(V(0.30, -0.05, 0.86), 0.78), 0.056, F['gurt']))     # Ärmelriegel
    for x in (-0.16, 0.16, -0.08, 0.08):              # Gürtelschlaufen
        p, n = auf_rumpf(st, x, 1.043, True, 0.022)
        R.append(klotz('schlaufe', (0.014, 0.008, 0.06), p, (1, 0, 0), (0, 0, 1), M_, 0.003, 1))
    funk = [klotz('funk', (0.045, 0.03, 0.085), Wr + V(0.035, 0.0, 0.035), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.008, 1),
            stab('antenne', Wr + V(0.05, 0.0, 0.07), Wr + V(0.06, 0.0, 0.12), 0.006, F['dunkel'], 6)]
    return baum('kommissar', {'rumpf': R + a_r + a_l + funk + sum(beine(F, art='leder')[0], [])}, {'rumpf': H}, {'rumpf': None}, 1.80)[0]


def modelle():
    import leute_buerger as B
    from leute_story import PERSONEN
    from leute_gala import GALA
    return [techniker, polizist, kommissar] + B.BUERGER + PERSONEN + GALA


def main():
    leeren()
    nur = next((a[4:].split(',') for a in sys.argv if a.startswith('nur=')), None)
    wurzeln = []
    for f in modelle():
        if nur and f.__name__ not in nur:
            continue
        w = f()
        wurzeln.append(w[0] if isinstance(w, tuple) else w)
    if nur:
        L.ausgabe(wurzeln, os.path.join(os.environ.get('SCHMIER', '/tmp'), 'leute_probe.glb'))
    else:                                          # die Menge in leute.glb (klein gehalten), die eigens gekleideten in story.glb
        from leute_story import PERSONEN
        from leute_gala import GALA
        eigene, abend = {f.__name__ for f in PERSONEN}, {f.__name__ for f in GALA}
        L.ausgabe([w for w in wurzeln if w.name not in eigene | abend], ZIEL)
        L.ausgabe([w for w in wurzeln if w.name in abend], os.path.join(os.path.dirname(ZIEL), 'gala.glb'))
        L.ausgabe([w for w in wurzeln if w.name in eigene], os.path.join(os.path.dirname(ZIEL), 'story.glb'))
    if '+bild' in sys.argv or nur:
        import leute_bild
        leute_bild.bild(wurzeln, BILD if not nur else os.path.join(os.environ.get('SCHMIER', '/tmp'), 'leute_probe.png'))


if __name__ == '__main__':
    main()
