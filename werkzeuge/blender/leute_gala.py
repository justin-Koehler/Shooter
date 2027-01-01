"""Abendkleidung der HELIOS-Gala (quelle/galaspiel.js): drei Gäste, mit denen man spricht, und drei für die anderen.
Kopf und Beine kommen von einem Bürger (leute_buerger.py), Rumpf und Arme sind neu. Alles geht nach modelle/gala.glb.
Auf Hoch/Mittel tragen die Köpfe die gemalte Fassung (person_buerger.py: gala_holm, gala_teo, gala_vale).
'mantel' ist die Hauptfarbe, die das Spiel je Figur setzt."""
import bpy
from helden_teile import V, band, auf_rumpf, loft
from helden_form import glied, klotz, kugelform, huellring, fein
import leute_buerger as B
import leute_stoff as S
from leute import rock, standarme, hockarme, ring
from leute_teile import rumpf_st, jacke, kragen
from gemeinsam import mat


def _gast(name, buerger, rumpf, arme, haare=None, hose=None, haut=None, **anders):
    """buerger bauen lassen, aber Rumpf und Arme durch rumpf(F, M, Md) und arme(F, M, Md) ersetzen; haare/hose/haut: Farbe
    (die Köpfe hier sind die der schwachen Stufen, sie sollen zu den gemalten passen)."""
    merk = {}
    echt, B.figur = B.figur, lambda n, F, R, a, hoehe, **kw: merk.update(F=F, R=R, a=a, hoehe=hoehe, kw=kw)
    try: buerger()
    finally: B.figur = echt
    F, R, kw = merk['F'], merk['R'], merk['kw']
    k = F['kopfab']; kopfteile = R[k:]
    weg = list(R[:k]) + [o for a in merk['a'] for o in a[0]] + list(kw.get('hockarme') or ()) + list((kw.get('schoss') or ())[:2])
    for o in weg: bpy.data.objects.remove(o)
    for k_, farbe in (('haar', haare), ('hose', hose), ('hose_d', hose), ('haut', haut)):
        if farbe:
            alt = F[k_]; F[k_] = neu = mat(alt.name.split('_')[0], farbe)
            for o in kopfteile:   # Materialien sind geteilt: nur die eigenen Teile umfärben
                if o.type == 'MESH':
                    for i, m in enumerate(o.data.materials):
                        if m == alt: o.data.materials[i] = neu
    neu = rumpf(F, F['mantel'], F['mantel_d'])
    A, hock = arme(F, F['mantel'], F['mantel_d'])
    F['kopfab'] = len(neu)
    schoss = anders.pop('schoss', None)
    kw.update(anders, hockarme=hock, schoss=schoss(F) if schoss else None)
    return echt(name, F, neu + kopfteile, A, merk['hoehe'], **kw)


def _arme(breit, r, stoff=None, stulpe=None, **k):
    """Arme aus dem Stoff stoff(F) (Vorgabe: Hauptfarbe), stehend und in der Hocke."""
    def bau(F, M, Md):
        m = stoff(F) if stoff else M
        st = stulpe(F) if stulpe else None
        (a_r, S_r, *_), (a_l, S_l, *_) = standarme(F, m, breit, r, st, falten=None if stoff else Md, **k)
        return ((a_r, S_r), (a_l, S_l)), hockarme(F, m, 'kopf', breit, stulpe=st)
    return bau


def _frack(F, st, M, Md, saum, revers_m, schleife='141218'):
    """Smoking: Jacke, Hemdbrust, Satinrevers, Schleife, Manschettenknöpfe vorn, Einstecktuch."""
    hemd, schwarz = mat('matt', 'f2efe8'), mat('glanz', schleife)
    R = jacke(F, st, M, saum=saum, weit=0.008)
    R.append(S.platte('hemd', [auf_rumpf(st, x, z, True, 0.006) for x, z in ((-0.085, 1.50), (-0.05, 1.32), (-0.008, 1.12))],
                      [auf_rumpf(st, x, z, True, 0.006) for x, z in ((0.085, 1.50), (0.05, 1.32), (0.008, 1.12))], 0.005, hemd, 0.0015))
    R += kragen(st, hemd, 0.035, 26, 0.008)
    for sx in (-1, 1):
        R.append(S.revers('revers', st, sx, revers_m, 1.51, 1.10, 0.075))
        R.append(glied('schleife', [auf_rumpf(st, sx * x, z, True, 0.026)[0] for x, z in ((0.004, 1.478), (0.052, 1.478))], [(0.008, 0.008), (0.024, 0.01)], schwarz, (0, -1, 0), 6, 2.0, True, 1))
    R.append(kugelform('knoten', auf_rumpf(st, 0, 1.478, True, 0.03)[0], (0.012, 0.01, 0.012), schwarz, u=8, v=5))
    R += S.knoepfe('knopf', st, [(0.0, z) for z in (1.36, 1.27, 1.18)], schwarz, 0.008)
    R += S.knoepfe('knopf', st, [(0.0, z) for z in (1.02, 0.94)], revers_m, 0.012)
    R.append(S.platte('einstecktuch', [auf_rumpf(st, x, z, True, 0.018) for x, z in ((0.095, 1.335), (0.095, 1.305))],
                      [auf_rumpf(st, x, z, True, 0.018) for x, z in ((0.145, 1.35), (0.145, 1.305))], 0.004, hemd, 0.0015))
    return R


def _kleid(F, st, M, Md, oben=1.40, guertel=None, halter=False):
    """Abendkleid: Oberteil bis oben, darüber Haut; Schultern frei, halter: Band in den Nacken."""
    haut = F['haut']
    unten = [s for s in st if s[0] < oben - 0.02]
    rand = unten[-1]
    R = jacke(F, unten, M, saum=0.80, weit=0.004)
    R.append(loft('dekollete', [(rand[0] - 0.01, rand[1], rand[2], rand[3] - 0.006, rand[4] - 0.006, rand[5] - 0.006, rand[6])] +
                  [s for s in fein(st, 1) if s[0] > rand[0] + 0.01], haut, 22, (True, True), winkel=70))
    R.append(band('saum', st, rand[0] - 0.03, rand[0] + 0.006, 0.010, Md, 22))
    if guertel: R.append(band('guertel', st, 1.06, 1.10, 0.012, guertel, 22))
    if halter:
        for sx in (-1, 1):
            R.append(glied('traeger', [auf_rumpf(st, sx * x, z, True, 0.008)[0] for x, z in ((0.10, rand[0]), (0.065, 1.47), (0.035, 1.53))], [(0.022, 0.006)] * 3, M, (0, -1, 0), 6, 2.0, True, 2))
    return R


def _rock(F, unten=0.04, weit=0.05):
    return (*rock(F, F['mantel'], unten, 0.88, weit, luecke=1, schlitz=1), 0.88)


def _kette(st, F, farbe, z=1.47, tief=0.07, perle=0.009):
    gold = mat('metall', farbe)
    return [kugelform('kette', auf_rumpf(st, x, z - tief * (1 - (x / 0.09) ** 2), True, 0.006)[0], (perle, perle, perle), gold, u=6, v=4)
            for x in [-0.09 + 0.015 * i for i in range(13)]]


def gala_holm():
    """Ratsfrau Holm: pflaumenfarbene Robe bis zum Boden, cremefarbene Stola, lange Handschuhe, Perlen."""
    st = rumpf_st(0.90, bauch=0.02, frau=1.0)
    def rumpf(F, M, Md):
        gold, stola = mat('metall', 'd8b060'), mat('matt', 'e8ddc6')
        R = _kleid(F, st, M, Md, 1.41, guertel=Md)
        R += _kette(st, F, 'f0e8dc', 1.50, 0.10, 0.010)
        R.append(huellring('stola', [(1.36, 0, 0.014, 0.245, 0.150, 0.160, 2.2, 38), (1.44, 0, 0.014, 0.225, 0.135, 0.150, 2.2, 52)], 0.034, stola, 22, 0))
        R.append(kugelform('brosche', auf_rumpf(st, 0.10, 1.34, True, 0.020)[0], (0.022, 0.012, 0.022), gold, u=8, v=5))
        return R
    def arme(F, M, Md):
        handschuh = mat('leder', '3a1630')
        (a, hock) = _arme(0.88, 0.80, stoff=lambda F: F['haut'])(F, M, Md)
        for teile, S_ in a:
            hand = [o for o in teile if not o.name.startswith('arm')]
            for o in hand: o.data.materials[0] = handschuh
            wx = -0.28 if S_.x < 0 else 0.28
            teile.append(glied('handschuh', [S_.lerp(V(wx, -0.04, 0.87), 0.55), V(wx, -0.04, 0.875)], [0.047, 0.040], handschuh, (0, -1, 0), 10, 2.0, 'flach', 1))
        return a, hock
    return _gast('gala_holm', B.buerger_d, rumpf, arme, haare='4c4450', schoss=_rock, bk=dict(r=0.80))


def gala_teo():
    """Teo, Kellner: weiße Kurzjacke, schwarze Weste und Fliege, lange Schürze, Serviertuch über dem Arm, Tablett."""
    st = rumpf_st(1.0)
    def rumpf(F, M, Md):
        schwarz, weinrot = mat('matt', '221e26'), mat('matt', '6a1e2c')
        R = _frack(F, st, M, Md, 0.90, schwarz)
        R.append(band('weste', st, 0.90, 1.10, 0.012, schwarz, 22))
        R.append(klotz('namensschild', (0.06, 0.008, 0.02), auf_rumpf(st, -0.11, 1.33, True, 0.018)[0], (1, 0, 0), (0, 0, 1), mat('metall', 'd8b060'), 0.003, 1))
        R.append(band('schurzband', st, 0.93, 0.975, 0.018, weinrot, 22))
        A, Bn = [(-0.17, -0.150, 0.95), (-0.175, -0.150, 0.72), (-0.18, -0.150, 0.52)], [(0.17, -0.150, 0.95), (0.175, -0.150, 0.72), (0.18, -0.150, 0.52)]
        R.append(S.platte('schuerze', [(V(*p), V(0, -1, 0)) for p in A], [(V(*p), V(0, -1, 0)) for p in Bn], 0.008, weinrot, 0.003))
        return R
    def arme(F, M, Md):
        weiss, silber = mat('matt', 'f6f4ee'), mat('metall', 'c8ccd4')
        hand = V(0.20, -0.30, 1.12)
        (a, hock) = _arme(1.0, 0.94, wl=hand)(F, M, Md)
        teile = a[1][0]
        teile.append(loft_scheibe('tablett', hand + V(0.02, -0.07, 0.065), 0.15, 0.014, silber))
        for dx, dy in ((0.06, -0.02), (-0.05, -0.05), (0.0, 0.06)):
            o = hand + V(0.02 + dx, -0.07 + dy, 0.075)
            teile.append(glied('glas', [o, o + V(0, 0, 0.05), o + V(0, 0, 0.11)], [0.004, 0.020, 0.024], mat('glanz', 'e8d8a0'), (0, -1, 0), 8, 2.0, True, 1))
        tuch = hand.lerp(a[1][1], 0.28)
        teile.append(klotz('serviertuch', (0.10, 0.07, 0.19), tuch + V(0, 0, -0.07), (1, 0, 0), (0, 0, 1), weiss, 0.012, 1))
        return a, hock
    return _gast('gala_teo', B.buerger_a, rumpf, arme, hose='26232c', haare='221812', haut='a86e4c')


def loft_scheibe(name, o, r, d, m):
    return loft(name, [(o.z, o.x, o.y, r, r, r, 2.0), (o.z + d, o.x, o.y, r * 1.04, r * 1.04, r * 1.04, 2.0)], m, 20, (True, True), winkel=60)


def gala_vale():
    """Direktor Vale: mitternachtsblauer Smoking mit Satinrevers, rote Schärpe, Orden und HELIOS-Nadel, graues Haar."""
    st = rumpf_st(1.10, bauch=0.015)
    def rumpf(F, M, Md):
        satin, rot, gold = mat('glanz', '303a5c'), mat('matt', 'a01c30'), mat('metall', 'e8b848')
        R = _frack(F, st, M, Md, 0.78, satin)
        R.append(glied('schaerpe', [auf_rumpf(st, x, z, True, 0.024)[0] for x, z in ((-0.17, 1.46), (-0.07, 1.33), (0.04, 1.17), (0.16, 1.02))], [(0.034, 0.006)] * 4, rot, (0, -1, 0), 6, 2.0, True, 3))
        R.append(kugelform('nadel', auf_rumpf(st, 0.115, 1.40, True, 0.030)[0], (0.020, 0.008, 0.020), gold, u=10, v=6))
        for i, x in enumerate((0.085, 0.125)):
            R.append(klotz('orden', (0.022, 0.008, 0.05), auf_rumpf(st, x, 1.265, True, 0.022)[0], (1, 0, 0), (0, 0, 1), (rot, satin)[i], 0.003, 1))
            R.append(kugelform('muenze', auf_rumpf(st, x, 1.23, True, 0.026)[0], (0.018, 0.007, 0.018), gold, u=8, v=5))
        return R
    return _gast('gala_vale', B.buerger_a, rumpf, _arme(1.12, 1.08, stulpe=lambda F: mat('matt', 'f2efe8')), haare='a8a6a8', hose='141a2a', bk=dict(art='leder', r=1.08))


def gala_herr():
    """Herr im Smoking (Nebenfiguren)."""
    st = rumpf_st(1.04)
    return _gast('gala_herr', B.buerger_a, lambda F, M, Md: _frack(F, st, M, Md, 0.78, mat('glanz', '443c52')),
                 _arme(1.04, 1.0, stulpe=lambda F: mat('matt', 'f2efe8')), hose='1c1a22', bk=dict(art='leder'))


def gala_dame():
    """Dame im Neckholder-Kleid mit freien Armen (Nebenfiguren)."""
    st = rumpf_st(0.88, frau=1.0)
    def rumpf(F, M, Md):
        return _kleid(F, st, M, Md, 1.38, guertel=mat('metall', 'd8b060'), halter=True) + _kette(st, F, 'd8b060', 1.50, 0.06, 0.007)
    return _gast('gala_dame', B.buerger_b, rumpf, _arme(0.86, 0.78, stoff=lambda F: F['haut']), schoss=lambda F: _rock(F, 0.04, 0.02), bk=dict(r=0.80))


def gala_lady():
    """Ältere Dame in weitem Kleid mit Ärmeln und Halskette (Nebenfiguren)."""
    st = rumpf_st(0.94, bauch=0.03, frau=0.9)
    def rumpf(F, M, Md):
        return _kleid(F, st, M, Md, 1.46) + _kette(st, F, 'd8b060', 1.52, 0.11, 0.011)
    return _gast('gala_lady', B.buerger_d, rumpf, _arme(0.92, 0.90), schoss=lambda F: _rock(F, 0.10, 0.09), bk=dict(r=0.88))


GALA = [gala_holm, gala_teo, gala_vale, gala_herr, gala_dame, gala_lady]
