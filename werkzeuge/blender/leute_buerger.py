"""Bürger für leute.py: sechs Passanten verschiedenen Alters, Wuchses und Stils. Die Hauptkleidung ist 'mantel'
(im Spiel umgefärbt), Säume und Nähte 'manteld', Lichtkanten 'mantelh'."""
from helden_teile import V, band, auf_rumpf, loft
from helden_form import glied, klotz, kugelform, huellring
from leute import farben, kopf, figur, hockarme, standarme, rock, ton
from leute_teile import HAUPT, rumpf_st, jacke, kragen
import leute_kopf as K
import leute_stoff as S


def buerger_a():
    """Junger Mann (25): Blouson mit Rippbündchen, Reißverschluss, Ärmeltasche; T-Shirt, Jeans, Turnschuhe; Tolle mit Seitenscheitel."""
    F = farben(haut='e0ac88', haar='5a3622', hose='3a5a8a', schuh='f0ece4', sohle='f8f6f2', auge='4a78a8', mantel='c0442e',
               rippe='matt_2a2c30', shirt='matt_eeeae2', naht='matt_c8944a', senkel='matt_e8e4dc', schuh2='matt_2a5ab0', metall='metall_b0b4ba')
    bk = dict(art='turn')
    st = rumpf_st(1.02)
    M, Md = F['mantel'], F['mantel_d']
    R = jacke(F, st, M, saum=0.80, weit=0.012)
    R.append(band('bund', st, 0.80, 0.85, 0.016, F['rippe'], 22))
    R += kragen(st, F['rippe'], 0.045, 24, 0.014)
    R.append(loft('shirt', [(1.47, 0, -0.01, 0.09, 0.10, 0.09, 2.0), (1.52, 0, 0.0, 0.08, 0.094, 0.09, 2.0)], F['shirt'], 14))
    R += S.zipper('zip', st, 0.82, 1.44, Md, F['metall'])
    for sx in (-1, 1):
        R += S.klappe('tasche', st, sx * 0.12, 0.94, 0.10, 0.02, Md)
        R.append(S.seitennaht('naht', st, sx, 0.82, 1.40, Md))
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.08, 1.04, 0.35, tiefe=0.3)
    R += Kt
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.075, 0.012, -0.065, 1.4, schlaefe=0.006), 0.011, nu=40, nv=6, rillen=18, rtief=0.5,
                      drall=0.6, oben=0.012, scheitel=300))
    R += K.buschel('haar', kst, F['haar'], [([(a, 0.075, 0.008), (a + 4, 0.10, 0.026), (a + 12, 0.118, 0.034), (a + 28, 0.11, 0.03)], 0.026, 0.010)
                                             for a in (240, 256, 272, 288)] +
                   [])
    (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, M, 1.02, 1.0, F['rippe'], falten=Md)
    a_l.append(klotz('aermeltasche', (0.06, 0.012, 0.07), S_l + V(0.06, -0.01, -0.12), (0, -1, 0), (0.15, 0, 1), Md, 0.004, 1))
    return figur('buerger_a', F, R, ((a_r, S_r), (a_l, S_l)), 1.80, bk=bk, hockarme=hockarme(F, M, 'knie', 1.02, stulpe=F['rippe']))


def buerger_b():
    """Frau (35): langer Wollmantel mit Revers, Gürtel, Knöpfen, Senfschal; Stiefel; Dutt mit Seitenpony."""
    F = farben(haut='f0c4a0', haar='7a2e1a', hose='2a2a33', schuh='3a2418', sohle='1a1210', auge='4a8a5a', lippe='c0605a', mantel='2f6fb0',
               schal='matt_e0a830', knopf='leder_2a2228', metall='metall_c0a060')
    bk = dict(hoch=0.05, r=0.90, art='leder')
    st = rumpf_st(0.92, frau=1.0)
    M, Md = F['mantel'], F['mantel_d']
    R = jacke(F, st, M, saum=0.84, weit=0.012)
    R.append(band('guertel', st, 1.06, 1.10, 0.012, M, 22))
    R.append(klotz('schnalle', (0.045, 0.01, 0.045), auf_rumpf(st, 0.02, 1.08, True, 0.018)[0], (1, 0, 0), (0, 0, 1), F['metall'], 0.004, 1))
    for sx in (-1, 1):
        R.append(S.revers('revers', st, sx, M, 1.50, 1.24, 0.07))
        R.append(S.seitennaht('naht', st, sx, 0.84, 1.40, Md))
    R += S.knoepfe('knopf', st, [(0.03, z) for z in (1.20, 0.98, 0.88)], F['knopf'])
    R.append(huellring('schal', [(1.46, 0, 0.010, 0.108, 0.096, 0.102, 2.2, 0), (1.53, 0, 0.016, 0.098, 0.086, 0.096, 2.2, 0)], 0.03, F['schal'], 16, 0))
    R.append(glied('schalende', [auf_rumpf(st, x, z, True, 0.016)[0] for x, z in ((-0.05, 1.47), (-0.06, 1.36), (-0.065, 1.22))], [(0.026, 0.014)] * 3, F['schal'], (0, -1, 0), 6, 2.0, 'flach', 1))
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.04, 0.94, 0.4, 1.0, tiefe=0.2)
    R += Kt
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.07, -0.01, -0.06, 1.3), 0.010, rillen=20, rtief=0.45, drall=1.2, oben=0.006, scheitel=300))
    R += K.buschel('haar', kst, F['haar'], [([(300, 0.098, 0.012), (278, 0.088, 0.026), (255, 0.066, 0.022), (232, 0.040, 0.012)], 0.032, 0.010),
                                             ([(296, 0.10, 0.012), (270, 0.098, 0.03), (248, 0.08, 0.026), (226, 0.058, 0.014)], 0.028, 0.009),
                                             ([(205, 0.035, 0.008), (200, -0.02, 0.014), (198, -0.075, 0.012)], 0.020, 0.007),
                                             ([(335, 0.035, 0.008), (340, -0.02, 0.014), (342, -0.07, 0.012)], 0.018, 0.007)])
    knoten = HAUPT + V(0, 0.112, 0.075)
    R.append(kugelform('dutt', knoten, (0.046, 0.040, 0.044), F['haar'], u=12, v=8))
    for w in (0, 60, 120):
        R.append(S.bogen('dutt', knoten, (0, 1, 0.2), (1, 0, 0), 0.044, w, w + 200, 0.012, F['haar_d'], 6))
    (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, M, 0.92, 0.9, Md, falten=Md)
    rr, rl = rock(F, M, 0.50, 0.88, 0.03)
    return figur('buerger_b', F, R, ((a_r, S_r), (a_l, S_l)), 1.70, bk=bk, schoss=(rr, rl, 0.88),
                 hockarme=hockarme(F, M, 'kopf', 0.92, stulpe=Md))


def buerger_c():
    """Großer Mann (40): Kapuzenpulli unter Steppweste, Cargohose, Stiefel, Basecap, Vollbart."""
    F = farben(haut='8d5a3c', haar='1e1612', hose='7a6e52', schuh='5a3a22', sohle='2a2018', auge='3a2414', mantel='3a8a4a',
               weste='matt_2c3238', kappe='matt_f0b020', dunkel='matt_26282c', senkel='matt_d8c8a0', metall='metall_b0b4ba', bart='haut_6a4430', bart_h='haar_2a1c14')
    bk = dict(r=1.1, art='stiefel', hoch=0.02, tasche=F['hose_d'])
    st = rumpf_st(1.12, bauch=0.05)
    M, Md = F['mantel'], F['mantel_d']
    R = jacke(F, st, M, saum=0.76, weit=0.012)
    R.append(band('bund', st, 0.76, 0.80, 0.016, Md, 22))
    p, n = auf_rumpf(st, 0, 0.88, True, 0.004)
    R.append(klotz('bauchtasche', (0.26, 0.016, 0.12), p, (1, 0, 0), (0, 0.2, 1), M, 0.01, 1, oben=(0.8, 1)))
    wst = [(z, cx, cy, rx + 0.02, yv + 0.022, yh + 0.02, n) for z, cx, cy, rx, yv, yh, n in st]
    R.append(band('weste', st, 0.93, 1.47, 0.02, F['weste'], 22))
    R += S.steppung('steppung', wst, [1.0 + 0.09 * i for i in range(5)], F['weste'], 0.006, 16)
    R += S.zipper('zip', wst, 0.93, 1.46, F['weste_d'], F['metall'])
    R.append(kugelform('kapuze', V(0, 0.105, 1.50), (0.13, 0.07, 0.07), M, u=12, v=6))
    R.append(glied('kapuzenrand', [V(-0.10, -0.03, 1.49), V(-0.095, 0.07, 1.545), V(0, 0.115, 1.565), V(0.095, 0.07, 1.545), V(0.10, -0.03, 1.49)],
                   [0.018] * 5, Md, (0, 0, 1), 6, 2.0, True, 2))
    for sx in (-1, 1):
        R.append(glied('kordel', [V(sx * 0.05, -0.105, 1.49), V(sx * 0.055, -0.16, 1.40), V(sx * 0.058, -0.17, 1.33)], [0.005] * 3, F['dunkel'], (0, -1, 0), 4, 2.0, True, 1))
        R.append(S.seitennaht('naht', wst, sx, 0.94, 1.40, F['weste_d']))
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.1, 1.1, 0.3, tiefe=0.5)
    R += Kt + [K.vollbart(kst, F, 0.009, 0.012)] + K.schnauzer(F, 1.1, 0.8)
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.05, 0.0, -0.065, 1.4), 0.007, rillen=24, rtief=0.3))
    R += K.muetze_schirm('cap', F['kappe'], HAUPT.z + 0.025, 0.125, 0.085, 1.24, F['kappe_d'])
    (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, M, 1.12, 1.12, Md, falten=Md)
    return figur('buerger_c', F, R, ((a_r, S_r), (a_l, S_l)), 1.88, bk=bk, hockarme=hockarme(F, M, 'knie', 1.12, stulpe=Md))


def buerger_d():
    """Ältere Frau (68): Steppjacke mit Stehkragen, Handtasche über der Schulter, grauer Bob."""
    F = farben(haut='eab89a', haar='b4b0b0', hose='4a3a48', schuh='6a4430', sohle='2a1c16', auge='5a7088', lippe='b86a66', mantel='c89020',
               tasche='leder_6a3a22', metall='metall_c0a060', senkel='matt_3a2418')
    bk = dict(r=0.95)
    st = rumpf_st(0.98, bauch=0.04, frau=0.8)
    M, Md = F['mantel'], F['mantel_d']
    R = jacke(F, st, M, saum=0.78, weit=0.02)
    R += S.steppung('steppung', st, [0.84 + 0.09 * i for i in range(6)], M, 0.007, 16)
    R += kragen(st, M, 0.06, 26, 0.018)
    R += S.zipper('zip', st, 0.79, 1.50, Md, F['metall'])
    for sx in (-1, 1):
        R += S.klappe('tasche', st, sx * 0.12, 0.92, 0.10, 0.025, Md)
    R.append(glied('riemen', [V(-0.12, -0.02, 1.47), V(-0.06, -0.14, 1.30), V(0.08, -0.14, 1.10), V(0.21, -0.03, 0.94)], [(0.012, 0.004)] * 4, F['tasche'], (0, -1, 0), 4, 2.0, True, 2))
    R.append(klotz('handtasche', (0.07, 0.22, 0.17), V(0.24, -0.02, 0.86), (0, 1, 0), (0, 0, 1), F['tasche'], 0.02, 2, oben=(0.8, 0.85)))
    R.append(klotz('verschluss', (0.012, 0.04, 0.03), V(0.278, -0.02, 0.90), (0, 1, 0), (0, 0, 1), F['metall'], 0.004, 1))
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.02, 0.96, 0.35, 0.8, alter=0.7, tiefe=0.3)
    R += Kt
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.05, -0.055, -0.085, 1.2), 0.010, rillen=13, rtief=0.75, drall=0.5, spitzen=18, spitz_h=0.006,
                      haengt=HAUPT.z - 0.01, weit=0.006, unten=0.010, oben=0.005, scheitel=270))
    R += K.buschel('haar', kst, F['haar'], [([(292, 0.10, 0.012), (272, 0.085, 0.024), (252, 0.06, 0.02), (236, 0.035, 0.014)], 0.030, 0.010),
                                             ([(300, 0.095, 0.012), (318, 0.07, 0.02), (330, 0.04, 0.016)], 0.026, 0.009)])
    (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, M, 0.98, 0.98, Md, falten=Md)
    return figur('buerger_d', F, R, ((a_r, S_r), (a_l, S_l)), 1.62, bk=bk, hockarme=hockarme(F, M, 'kopf', 0.98, stulpe=Md))


def buerger_e():
    """Jugendliche (16): Regenjacke mit Kapuze, Leggings, klobige Turnschuhe, hoher Pferdeschwanz, Kopfhörer um den Hals."""
    F = farben(haut='c89070', haar='241814', hose='1e1e24', schuh='f2f0ea', sohle='e8e4dc', auge='3a2618', lippe='a85a50', mantel='8a3ab0',
               dunkel='matt_222226', schuh2='matt_e04a6a', senkel='matt_f0eee8', metall='metall_b0b4ba', gummi_='gummi_e04a6a')
    bk = dict(r=0.84, art='turn')
    st = rumpf_st(0.88, frau=0.6)
    M, Md = F['mantel'], F['mantel_d']
    R = jacke(F, st, M, saum=0.80, weit=0.016)
    R.append(band('bund', st, 0.80, 0.83, 0.010, Md, 22))
    R += S.zipper('zip', st, 0.81, 1.50, Md, F['metall'])
    R += kragen(st, M, 0.055, 18, 0.014)
    R.append(kugelform('kapuze', V(0, 0.10, 1.52), (0.11, 0.06, 0.06), M, u=12, v=6))
    for sx in (-1, 1):
        R += S.klappe('tasche', st, sx * 0.11, 0.93, 0.09, 0.03, Md)
        R.append(S.naht('naht', st, [(sx * 0.03, 1.34), (sx * 0.12, 1.34), (sx * 0.19, 1.30)], Md))
        R.append(glied('kordel', [V(sx * 0.045, -0.10, 1.52), V(sx * 0.05, -0.12, 1.44), V(sx * 0.052, -0.125, 1.38)], [0.004] * 3, F['dunkel'], (0, -1, 0), 4, 2.0, True, 1))
        R.append(kugelform('hoerer', V(sx * 0.07, -0.06, 1.52), (0.024, 0.03, 0.03), F['dunkel'], ((0, 0, 1), (0, 1, 0), (1, 0, 0)), 8, 5))
    R.append(glied('buegel', [V(-0.07, -0.05, 1.53), V(-0.06, 0.04, 1.56), V(0, 0.09, 1.57), V(0.06, 0.04, 1.56), V(0.07, -0.05, 1.53)], [0.007] * 5, F['gummi_'], (0, 0, 1), 5, 2.0, True, 2))
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.05, 0.92, 0.45, 1.0, tiefe=0.1)
    R += Kt
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.085, 0.0, -0.05, 1.5), 0.009, rillen=20, rtief=0.4, drall=-1.0, oben=0.004, scheitel=90))
    zopf = K.kopfpunkt(kst, 90, HAUPT.z + 0.10, 0.012)
    R.append(S.bogen('gummi', zopf + V(0, 0.016, 0), (0, 1, 0.4), (1, 0, 0), 0.016, 0, 360, 0.007, F['gummi_'], 9))
    for x, w in ((-0.012, 0.030), (0.012, 0.030), (0, 0.026)):
        R.append(K.straehne('zopf', [zopf + V(x * 0.3, 0.01, 0), zopf + V(x, 0.05, 0.0), zopf + V(x * 1.4, 0.085, -0.07), zopf + V(x, 0.08, -0.16), zopf + V(x * 0.5, 0.06, -0.24)],
                            w, w * 0.7, F['haar'], (0, 1, 0.3), 6))
    R += K.buschel('haar', kst, F['haar'], [([(285, 0.11, 0.012), (262, 0.095, 0.022), (242, 0.07, 0.018)], 0.024, 0.008)])
    (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, M, 0.88, 0.86, Md, falten=Md)
    return figur('buerger_e', F, R, ((a_r, S_r), (a_l, S_l)), 1.64, bk=bk, hockarme=hockarme(F, M, 'knie', 0.88, stulpe=Md))


def buerger_f():
    """Älterer Herr (74): Strickjacke mit Knöpfen über Hemd, Cordhose, Schiebermütze, Brille."""
    F = farben(haut='e2aa88', haar='e6e2dc', hose='a08a62', schuh='5a3420', sohle='1e1612', auge='6a7a8a', mantel='7a2a30',
               hemd='matt_b8d0e8', kappe='matt_5a5448', brille='metall_3a3430', knopf='leder_3a2a1a', senkel='matt_2a1a10')
    bk = dict(r=0.94)
    st = rumpf_st(0.97, bauch=0.045)
    M, Md = F['mantel'], F['mantel_d']
    R = jacke(F, st, M, saum=0.78, weit=0.01)
    R.append(band('bund', st, 0.78, 0.82, 0.008, Md, 22))
    A = [auf_rumpf(st, x, z, True, 0.003) for x, z in ((-0.07, 1.50), (-0.035, 1.40), (-0.005, 1.27))]
    B = [auf_rumpf(st, x, z, True, 0.003) for x, z in ((0.07, 1.50), (0.035, 1.40), (0.005, 1.27))]
    R.append(S.platte('hemd', A, B, 0.004, F['hemd'], 0.0015))
    R += kragen(st, F['hemd'], 0.03, 20, 0.008)
    for sx in (-1, 1):
        R.append(S.kragenecke('kragen', st, sx, F['hemd'], 1.50, 0.05, 0.035))
        R.append(S.naht('blende', st, [(sx * 0.075, 1.50), (sx * 0.04, 1.40), (sx * 0.008, 1.27), (sx * 0.008, 0.80)], Md, True, 0.006, 0.004))
        R += S.tasche('tasche', st, sx * 0.11, 0.92, 0.10, 0.10, M)
    R += S.knoepfe('knopf', st, [(-0.012, z) for z in (1.22, 1.10, 0.98, 0.86)], F['knopf'], 0.008)
    F['kopfab'] = len(R)    # ab hier Kopf (eigener Knoten)
    Kt, kst = kopf(F, 1.03, 1.0, 0.3, alter=1.0, tiefe=0.8)
    R += Kt + K.brille(1.03, F['brille'])
    R.append(K.schopf('haar', kst, F['haar'], K.ansatz(0.0, -0.01, -0.07, 1.2), 0.008, rillen=26, rtief=0.4))
    R += K.muetze_schirm('muetze', F['kappe'], HAUPT.z + 0.03, 0.10, 0.055, 1.2, F['kappe_d'], knopf=True)
    (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, M, 0.97, 0.94, Md, falten=Md)
    return figur('buerger_f', F, R, ((a_r, S_r), (a_l, S_l)), 1.74, bk=bk, hockarme=hockarme(F, M, 'kopf', 0.97, stulpe=Md))


BUERGER = [buerger_a, buerger_b, buerger_c, buerger_d, buerger_e, buerger_f]
