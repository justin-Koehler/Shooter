"""Leute der Ereignisse (quelle/leute.js) -> modelle/leute.glb; mit +bild Vorschau doku/entwuerfe/leute.png.

Aufruf:  python3 leute.py [+bild]
Im Spiel blickt jede Figur nach −z, Füße auf y = 0. Knoten (Ursprung am Gelenk):
  techniker   Oskar Lenz:  rumpf -> arm_l, arm_r -> kiste, lampe (Punkt);  bein_l, bein_r, hockbeine
  polizist    rumpf -> arm_l, arm_r -> waffe, licht;  bein_l, bein_r
  kommissar   Hartmann: ein Netz, Funkgerät am Mund (steht nur da)
  buerger_a..d  rumpf -> arm_l, arm_r, hockarme;  bein_l, bein_r, hockbeine
Hocke (leute_teile.NEIG): rumpf an den Punkt von 'hockbeine', um x geneigt; Beine und Arme der Hocke sind eigene Netze.
Stoffe "<art>_<rrggbb>": 'mantel' färbt das Spiel um (figurNetz(farbe)), 'reflex' leuchtet nachts schwach, 'leucht' ganz.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren, mat
from helden_teile import V, RAD, band, stab, auf_rumpf, loft
from helden_form import glied, klotz, kugelform, huellring, verforme, schale
import leute_teile as L
from leute_teile import H, HAUPT, kopf, kappe, haar, rumpf_st, jacke, kragen, arm, beine, hockbeine, hocke, zurueck, baum

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'leute.glb'))
BILD = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe', 'leute.png'))


def farben(haut='dca07a', haar='3a2a20', hose='2e3646', schuh='2a2420', sohle='1c1a18', menge=False, **mehr):
    F = dict(haut=mat('matt', haut), auge=mat('matt', '2a1a10'), weiss=mat('matt', '2a1a10' if menge else 'ece4da'), braue=mat('matt', haar), lippe=mat('matt', 'a05a50'),
             haar=mat('matt', haar), hose=mat('matt', hose), schuh=mat('matt', schuh), sohle=mat('matt', sohle))
    for k, v in mehr.items():
        F[k] = mat(*v.split('_')) if isinstance(v, str) else v
    return F


def ring(a, b, r, m, ecken=8):
    """Streifen um ein Glied zwischen a und b."""
    return glied('ring', [Vector(a), Vector(b)], [r, r], m, (0, -1, 0), ecken, 2.0, 'flach', 1)


def schultern(breit):
    x = 0.205 * breit
    return V(-x, 0.006, 1.40), V(x, 0.006, 1.40)


def figur(name, F, R, arme, hoehe, hock=True, hockarme=None, extra=None):
    """R: Rumpfteile (Standhaltung), arme: ((teile_r, S_r), (teile_l, S_l)), hockarme: Teile in der Hockhaltung (Weltlage).
    extra: {glied: (teile, gelenk, eltern)}. -> Wurzel"""
    (b_r, b_l), (P_r, P_l) = beine(F, **(F.get('_bein') or {}))
    T = {'rumpf': R, 'arm_r': arme[0][0], 'arm_l': arme[1][0], 'bein_r': b_r, 'bein_l': b_l}
    G = {'rumpf': H, 'arm_r': arme[0][1], 'arm_l': arme[1][1], 'bein_r': P_r, 'bein_l': P_l}
    E = {'rumpf': None, 'arm_r': 'rumpf', 'arm_l': 'rumpf', 'bein_r': None, 'bein_l': None}
    if hock:
        T['hockbeine'] = hockbeine(F, **(F.get('_bein') or {})); G['hockbeine'] = L.HOCK_H; E['hockbeine'] = None
    if hockarme:
        verforme(hockarme, zurueck)               # in die Standlage des Rumpfs zurück: das Spiel neigt den Rumpf
        T['hockarme'] = hockarme; G['hockarme'] = H; E['hockarme'] = 'rumpf'
    for g, (t, p, e) in (extra or {}).items():
        T[g] = t; G[g] = p; E[g] = e
    return baum(name, T, G, E, hoehe)


def hockarme(F, m, art, breit=1.0, hand_m=None):
    """Arme in der Hocke (Weltlage der Hocke): 'knie' umarmt die Knie, 'kopf' legt die Hände auf den Hinterkopf."""
    T = []
    for sx in (-1, 1):
        S = hocke(schultern(breit)[0 if sx < 0 else 1])
        if art == 'knie':
            Wg, pol, aus = V(sx * 0.06, -0.38, 0.50), V(sx * 1, 0.2, -0.3), V(0, -1, 0)
        else:
            Wg, pol, aus = hocke(HAUPT + V(sx * 0.05, 0.075, 0.075)), V(sx * 0.8, -1, -0.2), hocke(V(0, 0.3, 2.0)) - hocke(V(0, 0, 1))
        t, _ = arm(S, Wg, pol, F, m, breit, hand_m=hand_m, vor=aus, schlank=True)
        T += t
    return T


# ================================================================================================ Oskar Lenz

def techniker():
    F = farben(haut='d89c78', haar='c4c0b8', hose='2a3442', schuh='4a3020', sohle='1a1614', bart='matt_b89a88', jacke='reflex_ff6a10',
               streifen='reflex_e4ecf0', helm='lack_f4c418', kiste='lack_c42a1e', dunkel='matt_26282c', handschuh='matt_55565c', glas='leucht_fff0c0')
    F['_bein'] = dict(saum=F['streifen'], hoch=0.04)
    st = rumpf_st(1.04, bauch=0.055)
    R = jacke(F, st, F['jacke'], saum=0.73, weit=0.02)
    for z in (1.05, 1.24):
        R += L.streifen('streifen', st, z, z + 0.04, F, 0.006)
    R += kragen(st, F['jacke'], 0.055)
    K, kst = kopf(F, 1.0, 1.08, 0.12)
    # Schnauzbart (grau, buschig), Haarkranz unter dem Helm
    R += K + [glied('bart', [HAUPT + V(x, -0.100 + abs(x) * 0.5, z) for x, z in ((-0.040, -0.075), (-0.020, -0.050), (0, -0.046), (0.020, -0.050), (0.040, -0.075))],
                    [(0.007, 0.006), (0.013, 0.010), (0.014, 0.011), (0.013, 0.010), (0.007, 0.006)], F['haar'], (0, -1, 0), 8, 2.0, True, 2),
              haar('haar', kst, F['haar'], 0.06, 0.012, -0.075, 0.010)]
    # Bauarbeiterhelm mit Kamm, Krempe und Stirnlampe
    c = HAUPT + V(0, 0.006, 0.036)
    R.append(kappe('helm', F['helm'], r=(0.100, 0.118, 0.118), v=(4, 88), mitte=c, dicke=0.012, nu=12, nv=4))
    R.append(loft('krempe', [(c.z + 0.002, 0, c.y - 0.010, 0.124, 0.150, 0.134, 2.2), (c.z + 0.014, 0, c.y - 0.008, 0.118, 0.140, 0.128, 2.2)], F['helm'], 20, winkel=60))
    R.append(glied('kamm', [c + V(0, -0.100, 0.060), c + V(0, -0.045, 0.112), c + V(0, 0.045, 0.112), c + V(0, 0.100, 0.060)],
                   [(0.016, 0.012)] * 4, F['helm'], (0, 0, 1), 8, 2.0, True, 2))
    lp = c + V(0, -0.118, 0.052)
    R.append(klotz('lampe', (0.050, 0.030, 0.034), lp, (1, 0, 0), (0, 0, 1), F['dunkel'], 0.006, 1))
    R.append(stab('lampenglas', lp + V(0, -0.014, 0), lp + V(0, -0.020, 0), 0.014, F['glas'], 10))
    S_r, S_l = schultern(1.04)
    Wr, Wl = V(-0.315, -0.03, 0.86), V(0.30, -0.06, 0.88)
    a_r, E_r = arm(S_r, Wr, V(-0.2, 1, 0), F, F['jacke'], 1.05, F['streifen'], F['handschuh'])
    a_l, E_l = arm(S_l, Wl, V(0.3, 1, 0), F, F['jacke'], 1.05, F['streifen'], F['handschuh'])
    for t, S, E, Wg in ((a_r, S_r, E_r, Wr), (a_l, S_l, E_l, Wl)):
        t += [ring(S.lerp(E, 0.55), S.lerp(E, 0.72), 0.069, F['streifen']), ring(E.lerp(Wg, 0.40), E.lerp(Wg, 0.58), 0.059, F['streifen'])]
    # Werkzeugkiste in der rechten Hand
    kiste = [klotz('kiste', (0.17, 0.42, 0.19), Wr + V(-0.01, 0, -0.16), (1, 0, 0), (0, 0, 1), F['kiste'], 0.014, 1),
             klotz('deckel', (0.176, 0.426, 0.025), Wr + V(-0.01, 0, -0.085), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.006, 1),
             glied('griff', [Wr + V(-0.01, 0.07, -0.07), Wr + V(-0.01, 0.05, 0.0), Wr + V(-0.01, -0.05, 0.0), Wr + V(-0.01, -0.07, -0.07)],
                   [0.011] * 4, F['dunkel'], (1, 0, 0), 6, 2.0, True, 1)]
    return figur('techniker', F, R, ((a_r, S_r), (a_l, S_l)), 1.74,
                 extra={'kiste': (kiste, Wr, 'arm_r'), 'lampe': ([], lp + V(0, -0.02, 0), 'rumpf')})


# ================================================================================================ Polizist

def polizist():
    F = farben(haut='c48660', haar='2a1c14', hose='1c2846', schuh='141518', sohle='0c0d10', jacke='matt_1e2c4c', weste='reflex_d2e02a',
               streifen='reflex_e4ecf0', schirm='lack_0e1014', band='matt_2f74d8', abzeichen='metall_e0c050', gurt='gummi_16171a',
               waffe='metall_2a2d32', licht='leucht_ffffff')
    st = rumpf_st(1.12, brust=0.012)
    R = jacke(F, st, F['jacke'], saum=0.78)
    R.append(band('weste', st, 1.00, 1.47, 0.016, F['weste'], 18))
    for z in (1.10, 1.30):
        R.append(band('streifen', st, z, z + 0.035, 0.022, F['streifen'], 18))
    R.append(band('guertel', st, 0.93, 0.985, 0.026, F['gurt'], 18))
    R.append(klotz('holster', (0.05, 0.10, 0.16), V(-0.20, 0.0, 0.88), (0, 1, 0), (0, 0, 1), F['gurt'], 0.012, 1))
    p, n = auf_rumpf(st, 0.11, 1.38, True, 0.03)
    R.append(klotz('funk', (0.05, 0.03, 0.09), p, (1, 0, 0), (0, 0, 1), F['gurt'], 0.008, 1))
    R.append(klotz('rueckenfeld', (0.22, 0.02, 0.10), V(0, 0.142, 1.36), (1, 0, 0), (0, 0, 1), F['jacke'], 0.006, 1))
    R += kragen(st, F['jacke'], 0.04)
    K, kst = kopf(F, 1.0, 1.06, 0.2)
    R += K + [haar('haar', kst, F['haar'], 0.07, 0.02, -0.07, 0.010)]
    # Schirmmütze: Krone, hellblaues Band, schwarzer Schirm, Abzeichen
    z = HAUPT.z
    ms = [(z + 0.040, 0, 0.006, 0.090, 0.106, 0.110, 2.2), (z + 0.090, 0, 0.012, 0.098, 0.118, 0.120, 2.3), (z + 0.120, 0, 0.018, 0.104, 0.126, 0.124, 2.4),
          (z + 0.135, 0, 0.018, 0.096, 0.116, 0.116, 2.4)]
    R.append(loft('muetze', ms, F['jacke'], 20, winkel=60))
    R.append(band('band', ms, z + 0.046, z + 0.080, 0.004, F['band'], 20))
    R.append(schale('schirm', V(0, 0.006, z + 0.046), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), (0.098, 0.165, 0.05), (-150, -30), (-38, 0), 0.008, F['schirm'], 8, 2, 0))
    R.append(klotz('abzeichen', (0.030, 0.010, 0.034), V(0, -0.124, z + 0.098), (1, 0, 0), (0, -0.25, 1), F['abzeichen'], 0.004, 1))
    S_r, S_l = schultern(1.12)
    Wr = V(-0.30, -0.05, 0.86)
    a_r, _ = arm(S_r, Wr, V(-0.2, 1, 0), F, F['jacke'], 1.08)
    a_l, _ = arm(S_l, V(0.30, -0.05, 0.86), V(0.2, 1, 0), F, F['jacke'], 1.08)
    # Pistole in der rechten Hand, Lauf längs des Unterarms (zeigt beim Zielen nach vorn)
    f = (Wr - S_r).normalized()
    waffe = [klotz('schlitten', (0.034, 0.040, 0.19), Wr + f * 0.10 + V(0, -0.012, 0), (1, 0, 0), f, F['waffe'], 0.006, 1),
             klotz('griffstueck', (0.030, 0.10, 0.04), Wr + f * 0.02 + V(0, 0.01, 0), (1, 0, 0), f, F['waffe'], 0.006, 1)]
    lp = S_l + V(0.02, 0.0, 0.085)
    licht = [kugelform('licht', lp + V(0, 0, 0.02), (0.032, 0.032, 0.026), F['licht'], u=10, v=6),
             klotz('lichtfuss', (0.05, 0.05, 0.016), lp, (1, 0, 0), (0, 0, 1), F['gurt'], 0.005, 1)]
    return figur('polizist', F, R, ((a_r, S_r), (a_l, S_l)), 1.82, hock=False,
                 extra={'waffe': (waffe, Wr, 'arm_r'), 'licht': (licht, lp, 'rumpf')})


# ================================================================================================ Hartmann

def kommissar():
    F = farben(haut='d8a07c', haar='b4b0aa', hose='34363c', schuh='18181a', sohle='101012', bart='matt_a89488', mantel='matt_a8845a',
               gurt='matt_4a3020', schal='matt_9c2a2a', abzeichen='metall_e0c050', dunkel='matt_1a1b1e')
    st = rumpf_st(1.06, bauch=0.02)
    R = jacke(F, st, F['mantel'], saum=0.80, lang=0.46, weit=0.04)
    R.append(band('guertel', st, 1.02, 1.065, 0.020, F['gurt'], 18))
    R.append(huellring('schal', [(1.47, 0, 0.010, 0.112, 0.098, 0.104, 2.2, 0), (1.53, 0, 0.016, 0.100, 0.088, 0.098, 2.2, 0)], 0.03, F['schal'], 12, 0))
    R.append(glied('schalende', [auf_rumpf(st, x, z, True, 0.012)[0] for x, z in ((0.04, 1.47), (0.05, 1.36), (0.055, 1.25))], [(0.034, 0.010)] * 3, F['schal'], (0, -1, 0), 6, 2.0, 'flach', 1))
    R += kragen(st, F['mantel'], 0.085, 34, 0.02)
    K, kst = kopf(F, 1.0, 1.12, -0.05)
    R += K + [haar('haar', kst, F['haar'], 0.085, 0.0, -0.07, 0.010, oben=0.006)]
    p, _ = auf_rumpf(st, 0.10, 1.03, True, 0.03)
    R.append(klotz('abzeichen', (0.04, 0.012, 0.05), p, (1, 0, 0), (0, 0, 1), F['abzeichen'], 0.006, 1))
    S_r, S_l = schultern(1.06)
    Wr = V(-0.07, -0.150, 1.40)                        # spricht ins Funkgerät am Kragen
    a_r, _ = arm(S_r, Wr, V(-1, 0.3, -0.8), F, F['mantel'], 1.08, vor=V(0, -1, 0.3))
    a_l, _ = arm(S_l, V(0.30, -0.05, 0.86), V(0.2, 1, 0), F, F['mantel'], 1.08)
    funk = [klotz('funk', (0.045, 0.03, 0.085), Wr + V(0.035, 0.0, 0.035), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.008, 1),
            stab('antenne', Wr + V(0.05, 0.0, 0.07), Wr + V(0.06, 0.0, 0.12), 0.006, F['dunkel'], 6)]
    return baum('kommissar', {'rumpf': R + a_r + a_l + funk + sum(beine(F)[0], [])}, {'rumpf': V(0, 0, 0)}, {'rumpf': None}, 1.80)[0]


# ================================================================================================ Bürger

def buerger_a():
    """Mann in Blousonjacke, Jeans, Turnschuhe, kurzes Haar."""
    F = farben(menge=True, haut='e0ac88', haar='4a2e1c', hose='3a5a8a', schuh='e8e4dc', sohle='f4f2ee', mantel='mantel_c0442e', dunkel='matt_26282c')
    st = rumpf_st(1.0)
    R = jacke(F, st, F['mantel'], saum=0.75) + kragen(st, F['mantel'], 0.045)
    R.append(band('bund', st, 0.80, 0.83, 0.016, F['dunkel'], 16))
    K, kst = kopf(F, 1.0, 1.0, 0.3, klein=True)
    R += K + [haar('haar', kst, F['haar'], 0.075, -0.004, -0.07, 0.011, oben=0.008)]
    S_r, S_l = schultern(1.0)
    a_r, _ = arm(S_r, V(-0.29, -0.05, 0.87), V(-0.2, 1, 0), F, F['mantel'], 1.0, F['dunkel'])
    a_l, _ = arm(S_l, V(0.29, -0.03, 0.87), V(0.2, 1, 0), F, F['mantel'], 1.0, F['dunkel'])
    return figur('buerger_a', F, R, ((a_r, S_r), (a_l, S_l)), 1.80, hockarme=hockarme(F, F['mantel'], 'knie'))


def buerger_b():
    """Frau im langen Mantel mit Schal, Haarknoten, Stiefel."""
    F = farben(menge=True, haut='f0c4a0', haar='6a2a1a', hose='2a2a33', schuh='3a2418', sohle='1a1210', mantel='mantel_2f6fb0', schal='matt_e8b830', lippe='matt_b04a4a')
    F['_bein'] = dict(hoch=0.05, r=0.92)
    st = rumpf_st(0.92)
    R = jacke(F, st, F['mantel'], saum=0.80, lang=0.50, weit=0.02)
    R.append(huellring('schal', [(1.46, 0, 0.010, 0.106, 0.094, 0.100, 2.2, 0), (1.53, 0, 0.016, 0.096, 0.084, 0.094, 2.2, 0)], 0.03, F['schal'], 12, 0))
    R.append(glied('schalende', [auf_rumpf(st, x, z, True, 0.012)[0] for x, z in ((-0.05, 1.47), (-0.06, 1.36), (-0.065, 1.25))], [(0.034, 0.010)] * 3, F['schal'], (0, -1, 0), 6, 2.0, 'flach', 1))
    K, kst = kopf(F, 0.97, 0.94, 0.35, 1.0, klein=True)
    R += K + [haar('haar', kst, F['haar'], 0.07, -0.02, -0.06, 0.010, oben=0.008)]
    R.append(kugelform('knoten', HAUPT + V(0, 0.105, 0.06), (0.048, 0.042, 0.044), F['haar'], u=10, v=6))
    S_r, S_l = schultern(0.92)
    a_r, _ = arm(S_r, V(-0.27, -0.04, 0.88), V(-0.2, 1, 0), F, F['mantel'], 0.92)
    a_l, _ = arm(S_l, V(0.27, -0.04, 0.88), V(0.2, 1, 0), F, F['mantel'], 0.92)
    return figur('buerger_b', F, R, ((a_r, S_r), (a_l, S_l)), 1.70, hockarme=hockarme(F, F['mantel'], 'kopf', 0.92))


def buerger_c():
    """Mann mit Basecap, Kapuzenpulli, Bart, Cargohose."""
    F = farben(menge=True, haut='8d5a3c', haar='1e1612', hose='8a7c5c', schuh='2c2e34', sohle='e8e4dc', bart='matt_3a2a20', mantel='mantel_3a8a4a', kappe='matt_f0b020', dunkel='matt_26282c')
    st = rumpf_st(1.02, bauch=0.015)
    R = jacke(F, st, F['mantel'], saum=0.74, weit=0.01) + [band('bund', st, 0.80, 0.83, 0.018, F['mantel'], 16)]
    R.append(kugelform('kapuze', V(0, 0.105, 1.50), (0.12, 0.06, 0.065), F['mantel'], u=12, v=6))
    for sx in (-1, 1):
        R.append(glied('kordel', [V(sx * 0.03, -0.13, 1.47), V(sx * 0.035, -0.15, 1.36)], [0.006, 0.006], F['dunkel'], (0, -1, 0), 5, 2.0, True, 1))
    K, kst = kopf(F, 1.0, 1.04, 0.25, klein=True)
    R += K + [haar('haar', kst, F['haar'], 0.05, 0.0, -0.065, 0.008),
              haar('cap', kst, F['kappe'], 0.045, 0.035, 0.0, 0.018, oben=0.01),
              schale('capschirm', HAUPT + V(0, 0.004, 0.046), ((1, 0, 0), (0, 1, 0), (0, 0, 1)), (0.094, 0.175, 0.06), (-145, -35), (-34, 0), 0.008, F['kappe'], 8, 2, 0)]
    S_r, S_l = schultern(1.02)
    a_r, _ = arm(S_r, V(-0.30, -0.04, 0.87), V(-0.2, 1, 0), F, F['mantel'], 1.02, F['mantel'])
    a_l, _ = arm(S_l, V(0.30, -0.04, 0.87), V(0.2, 1, 0), F, F['mantel'], 1.02, F['mantel'])
    return figur('buerger_c', F, R, ((a_r, S_r), (a_l, S_l)), 1.82, hockarme=hockarme(F, F['mantel'], 'knie', 1.02))


def buerger_d():
    """Ältere Frau mit grauem Bob in Steppjacke."""
    F = farben(menge=True, haut='e8b898', haar='cac6c2', hose='4a4048', schuh='5a3a2a', sohle='2a1c16', mantel='mantel_c89020', dunkel='matt_3a3036')
    st = rumpf_st(0.95, bauch=0.03)
    R = jacke(F, st, F['mantel'], saum=0.80, lang=0.66, weit=0.03)
    for z in (1.04, 1.22):
        R.append(band('naht', st, z, z + 0.012, 0.006, F['dunkel'], 14))
    R += kragen(st, F['mantel'], 0.05)
    K, kst = kopf(F, 0.97, 0.96, 0.3, 0.8, klein=True)
    R += K + [haar('haar', kst, F['haar'], 0.055, -0.04, -0.09, 0.016, unten=0.02, oben=0.014, p=1.2)]
    S_r, S_l = schultern(0.95)
    a_r, _ = arm(S_r, V(-0.28, -0.05, 0.88), V(-0.2, 1, 0), F, F['mantel'], 0.95)
    a_l, _ = arm(S_l, V(0.28, -0.05, 0.88), V(0.2, 1, 0), F, F['mantel'], 0.95)
    return figur('buerger_d', F, R, ((a_r, S_r), (a_l, S_l)), 1.66, hockarme=hockarme(F, F['mantel'], 'kopf', 0.95))


MODELLE = [techniker, polizist, kommissar, buerger_a, buerger_b, buerger_c, buerger_d]


def main():
    leeren()
    wurzeln = []
    for f in MODELLE:
        w = f()
        wurzeln.append(w[0] if isinstance(w, tuple) else w)
    L.ausgabe(wurzeln, ZIEL)
    if '+bild' in sys.argv:
        import leute_bild
        leute_bild.bild(wurzeln, BILD)


if __name__ == '__main__':
    main()
