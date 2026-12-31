"""Eigene Kleidung der Story-Personen (Justin, 31.12.): Kopf, Arme und Beine kommen vom Bürger, dem sie bisher glichen,
der Rumpf ist neu. Jede ergibt in modelle/story.glb einen Knoten mit ihrem Namen; quelle/leute.js nimmt ihn statt des Bürgers.
Die Kopfhöhe bleibt, damit modelle/koepfe.glb weiter passt."""
import bpy
from helden_teile import V, band, auf_rumpf
from helden_form import glied, klotz, kugelform, huellring
import leute_buerger as B
import leute_stoff as S
from leute import rock
from leute_teile import rumpf_st, jacke, kragen
from gemeinsam import mat


def _person(name, buerger, rumpf, **anders):
    """buerger bauen lassen, aber statt ihn zu setzen: seinen Rumpf durch rumpf(F, M, Md) ersetzen."""
    merk = {}
    echt, B.figur = B.figur, lambda n, F, R, arme, hoehe, **kw: merk.update(F=F, R=R, arme=arme, hoehe=hoehe, kw=kw)
    try: buerger()
    finally: B.figur = echt
    F, R, kw = merk['F'], merk['R'], merk['kw']
    if callable(anders.get('schoss')): anders['schoss'] = anders['schoss'](F)
    k = F['kopfab']; neu = rumpf(F, F['mantel'], F['mantel_d'])
    if 'schoss' in anders:
        for o in (kw.get('schoss') or ())[:2]: bpy.data.objects.remove(o)
    for o in R[:k]: bpy.data.objects.remove(o)
    F['kopfab'] = len(neu); kw.update(anders)
    return echt(name, F, neu + R[k:], merk['arme'], merk['hoehe'], **kw)


def _scheibe(name, st, x, z, r, m, ab):
    return kugelform(name, auf_rumpf(st, x, z, True, ab)[0], (r, 0.006, r), m, u=16, v=8)


def nora():
    """Kioskbesitzerin: Strickpulli mit Rundkragen, lange Schürze mit Latz, Tasche, Gebrauchsspuren und Stift."""
    def rumpf(F, M, Md):
        st = rumpf_st(1.0, frau=1.0)
        stoff, dunkel, fleck, riemen = mat('matt', 'd8c9a8'), mat('matt', 'b7a684'), mat('matt', 'b9a47e'), mat('matt', '5a4632')
        R = jacke(F, st, M, saum=0.84, weit=0.006)
        R.append(band('bund', st, 0.84, 0.88, 0.008, Md, 22))
        R.append(huellring('kragen', [(1.46, 0, 0.010, 0.105, 0.094, 0.100, 2.2, 0), (1.52, 0, 0.014, 0.090, 0.082, 0.092, 2.2, 0)], 0.022, Md, 16, 0))
        weit = lambda pts, m, ab=0.012: S.platte('schuerze', [auf_rumpf(st, -b, z, True, ab) for b, z in pts], [auf_rumpf(st, b, z, True, ab) for b, z in pts], 0.008, m, 0.003)
        R.append(weit([(0.085, 1.36), (0.10, 1.22), (0.12, 1.08)], stoff, 0.016))                       # Latz
        R.append(weit([(0.165, 1.08), (0.175, 0.95), (0.182, 0.84)], stoff, 0.018))
        A, Bn = [(-0.180, -0.150, 0.84), (-0.190, -0.165, 0.68), (-0.200, -0.180, 0.52)], [(0.180, -0.150, 0.84), (0.190, -0.165, 0.68), (0.200, -0.180, 0.52)]
        R.append(S.platte('schoss', [(V(*p), V(0, -1, 0)) for p in A], [(V(*p), V(0, -1, 0)) for p in Bn], 0.008, stoff, 0.003))
        R.append(band('schurzband', st, 1.06, 1.095, 0.024, riemen, 22))
        for sx in (-1, 1):
            R.append(glied('traeger', [auf_rumpf(st, sx * x, z, True, 0.024)[0] for x, z in ((0.075, 1.36), (0.078, 1.45), (0.07, 1.50))], [(0.014, 0.005)] * 3, riemen, (0, -1, 0), 6, 2.0, True, 2))
        R.append(S.platte('tasche', [auf_rumpf(st, -0.10, z, True, 0.028) for z in (1.01, 0.91)], [auf_rumpf(st, 0.10, z, True, 0.028) for z in (1.01, 0.91)], 0.008, dunkel, 0.003))
        R.append(glied('stift', [auf_rumpf(st, 0.055, z, True, 0.040)[0] for z in (0.97, 1.07)], [0.007] * 2, mat('matt', 'e0a830'), (0, -1, 0), 6, 2.0, True, 1))
        for x, z, r in ((-0.07, 0.95, 0.022), (0.04, 1.20, 0.014), (0.11, 0.89, 0.012)):                 # Flecken
            q, n = auf_rumpf(st, x, z, True, 0.030 if z < 1.02 else 0.019); R.append(kugelform('fleck', q, (r * 1.6, 0.004, r * 0.8), fleck, u=10, v=6))
        R.append(kugelform('fleck', V(-0.06, -0.171, 0.68), (0.06, 0.004, 0.022), fleck, u=12, v=6))
        return R
    return _person('nora', B.buerger_b, rumpf, schoss=None)


def aydin():
    """Frau Aydin: dicke Strickjacke mit Zopfmuster, breitem Schalkragen, Holzknöpfen und Taschen."""
    def rumpf(F, M, Md):
        st = rumpf_st(1.06, bauch=0.05, frau=0.8)
        holz, bluse = mat('leder', '8a5a30'), mat('matt', 'e8dcc4')
        R = jacke(F, st, M, saum=0.74, weit=0.03)
        for z0, z1 in ((0.74, 0.80),): R.append(band('buendchen', st, z0, z1, 0.014, Md, 22))
        for x in (-0.135, -0.085, 0.085, 0.135):                                                      # Zöpfe
            for dx in (-0.012, 0.012):
                R.append(glied('zopf', [auf_rumpf(st, x + dx * (1 if i % 2 else -1), 0.81 + 0.07 * i, True, 0.012)[0] for i in range(9)], [0.008] * 9, M if dx > 0 else Md, (0, -1, 0), 6, 2.0, True, 2))
        R.append(S.platte('bluse', [auf_rumpf(st, x, z, True, 0.006) for x, z in ((-0.06, 1.50), (-0.02, 1.36))], [auf_rumpf(st, x, z, True, 0.006) for x, z in ((0.06, 1.50), (0.02, 1.36))], 0.004, bluse, 0.0015))
        for sx in (-1, 1):
            R.append(glied('schalkragen', [auf_rumpf(st, sx * x, z, True, 0.014)[0] for x, z in ((0.085, 1.51), (0.075, 1.42), (0.035, 1.30), (0.018, 1.20))], [(0.030, 0.016), (0.034, 0.018), (0.026, 0.014), (0.016, 0.012)], Md, (0, -1, 0), 8, 2.0, True, 3))
            R += S.tasche('tasche', st, sx * 0.115, 0.90, 0.095, 0.09, M, Md)
        R += kragen(st, Md, 0.035, 40, 0.026)
        R += S.knoepfe('knopf', st, [(0.0, z) for z in (1.14, 1.02, 0.90)], holz, 0.016)
        return R
    return _person('aydin', B.buerger_d, rumpf)


def mara():
    """Mara, Daily Pulse: Trenchcoat mit Revers und Gürtel, Presseausweis am Band, Ledertasche."""
    def rumpf(F, M, Md):
        st = rumpf_st(0.90, frau=0.8)
        leder, band_, karte, rot, metall = mat('leder', '6a3f26'), mat('matt', 'c0342c'), mat('matt', 'f2eee4'), mat('matt', 'c0342c'), mat('metall', 'c0a060')
        R = jacke(F, st, M, saum=0.78, weit=0.012)
        R.append(band('guertel', st, 1.04, 1.09, 0.012, Md, 22))
        for sx in (-1, 1):
            R.append(S.revers('revers', st, sx, Md, 1.51, 1.22, 0.07))
            R.append(S.seitennaht('naht', st, sx, 0.80, 1.40, Md))
        R += kragen(st, M, 0.055, 26, 0.016)
        R += S.knoepfe('knopf', st, [(sx * 0.045, z) for sx in (-1, 1) for z in (1.00, 0.90)], leder, 0.011)
        for sx in (-1, 1):
            R.append(glied('band', [auf_rumpf(st, sx * x, z, True, 0.022)[0] for x, z in ((0.075, 1.49), (0.04, 1.34), (0.0, 1.20))], [(0.008, 0.003)] * 3, band_, (0, -1, 0), 4, 2.0, True, 2))
        p, n = auf_rumpf(st, 0.0, 1.16, True, 0.030)
        R.append(klotz('ausweis', (0.075, 0.008, 0.095), p, (1, 0, 0), (0, 0, 1), karte, 0.004, 1))
        R.append(klotz('kopfzeile', (0.075, 0.010, 0.022), p + V(0, -0.002, 0.032), (1, 0, 0), (0, 0, 1), rot, 0.002, 1))
        R.append(klotz('foto', (0.028, 0.010, 0.032), p + V(-0.016, -0.002, -0.008), (1, 0, 0), (0, 0, 1), mat('matt', '8a7a70'), 0.002, 1))
        R.append(glied('riemen', [V(0.13, -0.02, 1.47), V(0.05, -0.15, 1.30), V(-0.09, -0.15, 1.08), V(-0.21, -0.04, 0.93)], [(0.016, 0.006)] * 4, leder, (0, -1, 0), 6, 2.0, True, 3))
        o = V(-0.235, -0.02, 0.83)
        R.append(klotz('mappe', (0.08, 0.26, 0.20), o, (1, 0, 0), (0, 0, 1), leder, 0.02, 2))
        R.append(klotz('klappe', (0.092, 0.27, 0.085), o + V(-0.004, 0, 0.065), (1, 0, 0), (0, 0, 1), mat('leder', '56321e'), 0.014, 2))
        R.append(klotz('schnalle', (0.012, 0.035, 0.04), o + V(-0.052, 0, 0.03), (1, 0, 0), (0, 0, 1), metall, 0.004, 1))
        return R
    return _person('mara', B.buerger_e, rumpf)


def ben():
    """Ben: ausgeblichene Arbeitsjacke mit Flicken, offenem Reißverschluss und dem alten Abzeichen der Wache 9."""
    def rumpf(F, M, Md):
        st = rumpf_st(1.04)
        hemd, flick, rand, rot, creme, metall = mat('matt', '6a6660'), mat('matt', '55503f'), mat('matt', 'a08c5c'), mat('matt', '94564a'), mat('matt', 'c9bb94'), mat('metall', '8a8478')
        R = jacke(F, st, M, saum=0.79, weit=0.018)
        R.append(band('bund', st, 0.79, 0.85, 0.014, Md, 22))
        R.append(S.platte('hemd', [auf_rumpf(st, x, z, True, 0.008) for x, z in ((-0.07, 1.50), (-0.01, 1.24))], [auf_rumpf(st, x, z, True, 0.008) for x, z in ((0.07, 1.50), (0.01, 1.24))], 0.004, hemd, 0.0015))
        for sx in (-1, 1):
            R.append(S.revers('revers', st, sx, M, 1.50, 1.24, 0.06))
            R.append(S.seitennaht('naht', st, sx, 0.82, 1.40, Md))
            R += S.tasche('tasche', st, sx * 0.12, 0.93, 0.095, 0.09, Md, flick)
        R += S.zipper('zip', st, 0.80, 1.22, Md, metall)
        R.append(_scheibe('abzeichen', st, -0.105, 1.32, 0.040, rand, 0.010))
        R.append(_scheibe('abzeichen_i', st, -0.105, 1.32, 0.031, rot, 0.014))
        neun = [(0.010, 0.006), (-0.002, 0.014), (-0.012, 0.006), (-0.002, -0.001), (0.010, 0.006), (0.009, -0.006), (-0.006, -0.018)]
        R.append(glied('neun', [auf_rumpf(st, -0.105 - x, 1.32 + z, True, 0.022)[0] for x, z in neun], [0.0035] * 7, creme, (0, -1, 0), 5, 2.0, True, 2))
        for x, z, b, h in ((0.11, 1.30, 0.06, 0.05), (-0.04, 0.95, 0.045, 0.05)):
            R.append(S.platte('flicken', [auf_rumpf(st, x - b / 2, q, True, 0.012) for q in (z + h / 2, z - h / 2)], [auf_rumpf(st, x + b / 2, q, True, 0.012) for q in (z + h / 2, z - h / 2)], 0.004, flick, 0.0015))
        return R
    return _person('ben', B.buerger_a, rumpf)


def alvarez():
    """Mrs. Alvarez, die alte Nachbarin: Hauskleid bis zu den Waden, Strickjacke und ein gehäkeltes Schultertuch mit Fransen."""
    def rumpf(F, M, Md):
        st = rumpf_st(0.90, bauch=0.05, frau=0.9)
        tuch, rand = mat('matt', 'd9cdb4'), mat('matt', 'a8967a')
        R = jacke(F, st, M, saum=0.80, weit=0.012)
        R.append(band('bund', st, 0.80, 0.85, 0.010, Md, 22))
        R += S.knoepfe('knopf', st, [(0.0, z) for z in (1.10, 0.99, 0.88)], mat('leder', '5a3a22'), 0.010)
        R.append(huellring('tuch', [(1.33, 0, 0.012, 0.225, 0.135, 0.140, 2.2, 0), (1.43, 0, 0.012, 0.215, 0.120, 0.128, 2.2, 0),
                                   (1.515, 0, 0.012, 0.100, 0.090, 0.096, 2.2, 0)], 0.016, tuch, 24, 0))
        for sx in (-1, 1):                                                                             # die Zipfel vorn
            R.append(glied('zipfel', [auf_rumpf(st, sx * x, z, True, 0.026)[0] for x, z in ((0.095, 1.38), (0.05, 1.26), (0.012, 1.17))],
                           [(0.034, 0.008), (0.026, 0.008), (0.016, 0.007)], rand, (0, -1, 0), 8, 2.0, True, 3))
            for i in range(4):
                p = auf_rumpf(st, sx * (0.004 + 0.009 * i), 1.175, True, 0.032)[0]
                R.append(glied('franse', [p, p + V(0, -0.002, -0.05)], [0.003] * 2, rand, (0, -1, 0), 4, 2.0, True, 1))
        R.append(_scheibe('brosche', st, 0.0, 1.20, 0.018, mat('metall', 'c0a060'), 0.040))
        return R
    return _person('alvarez', B.buerger_d, rumpf, schoss=lambda F: (*rock(F, mat('matt', '4a3550'), 0.30, 0.88, 0.045, luecke=1, schlitz=1), 0.88))


PERSONEN = [nora, aydin, mara, ben, alvarez]
