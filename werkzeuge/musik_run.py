"""'Run Back In', Funke's fight music, version 2: 110 BPM, D minor. Sixteen bars as synchronous stems, some of them in two takes (A and B)
that can be swapped every eight bars, the build-up to White Heat, and the calm end of a mission. Cinematic hip-hop, funk rock, breakbeats."""
from musik_noten import AKK, GEGEN, HOOK, JAZZ, SIRENE, Spur, bis, kicks, takte, trommler

EBENEN = ['flaeche', 'schlagzeug', 'bass', 'perkussion', 'gitarre', 'held', 'orchester', 'glut', 'boss', 'not']
ZWEI = ['schlagzeug', 'bass', 'gitarre', 'held', 'orchester']           # these exist in two takes
LAUT = {'flaeche': 6, 'schlagzeug': 8, 'bass': 3, 'perkussion': 9, 'gitarre': 6, 'held': 3.5, 'orchester': -3, 'glut': 1, 'boss': 0, 'not': 0}    # balance in dB
# merged files for weaker machines: name -> stems
GEMISCHT = {'grund': ['flaeche', 'perkussion', 'bass'], 'rhythmus': ['perkussion', 'bass'], 'oben': ['gitarre', 'held', 'orchester'], 'bruecke': ['held', 'orchester'], 'voll': ['schlagzeug', 'gitarre', 'held', 'orchester']}
SCHRITTE = 128

GROOVE = [(0, 0, 1.3, 1), (1.5, 12, .4, .8), (3, 0, .9, .95), (4, 7, .4, .7), (4.5, 10, .4, .75), (5, 12, .9, .9), (6.5, 10, .4, .7), (7, 7, .5, .8), (7.5, -2, .4, .7)]
TREIBEND = [(0, 0, .45, 1), (.5, 0, .4, .7), (1, 12, .4, .85), (1.5, 0, .45, .9), (3, 0, .9, .95), (4, 0, .4, .8), (4.5, 12, .4, .8), (5, 0, .9, .95), (6, 3, .45, .8), (6.5, 5, .45, .85), (7, 7, .45, .9), (7.5, 10, .4, .8)]


def flaeche():                                                          # 1 Brooklyn: warm electric piano, traffic, vinyl, the elevated train, a guitar far off
    p = Spur(); p.note('stadt', 0, 60, 1, 100); p.note('knister', 0, 60, 1, 100); p.note('feuer', 0, 60, 1, 70)
    for t in (0, 64):
        p.griffe('epiano', t, JAZZ, [(0, 2.6, 1), (3.5, 1.4, .82), (6, 1.8, .74)], 88); p.wurzel('epiano', t, AKK, [(0, 0, 3.6, .8), (5, 12, 1.4, .5)], 88)
        p.schlag('gleis', t, 8, [(0, .8), (.5, .62), (4, .72), (4.5, .55)], v=74); p.schlag('geist', t, 8, [(2, .7), (6, .74), (7.5, .34)], 37, 62)
        p.linie('klavier', t + 16, bis(HOOK, 16, 32) if not t else bis(HOOK, 0, 16), 66); p.linie('dumpf', t + 32, bis(HOOK, 32, 48) if t else [(0, 69, 1), (1, 74, 5)], 74)
        for s, n in ((6, 81), (22, 77), (39, 76), (55, 74)): p.note('saite', t + s, n - 12, 3, 52); p.note('saite', t + s + .5, n - 5, 2.5, 44)
        p.note('sirene', t + 24, 57, 14, 60)
    return p


def perkussion():                                                       # 4 the fire station plays along
    p = Spur()
    for t in (0, 32, 64, 96):
        p.schlag('wache', t, 4, [(0, .7), (1.5, .55), (3, .85), (4.5, .6), (5.5, .5), (7, .7)], 1, 92)              # snap hooks keep the time
        p.schlag('wache', t, 4, [(3.5, .8), (11.5, .75), (12, .95)], 2, 96, 2); p.schlag('wache', t, 4, [(6, 1), (15, .6)], 4, 86, 2)    # couplings lock, a steel plate
        p.schlag('ventil', t, 4, [(2.5, .5), (7, .9), (10.5, .5), (14.5, .8)], v=96, je=2); p.schlag('wache', t, 4, [(4, .8), (28, .9), (29.5, .7), (30, 1)], 3, 100, 4)       # valves open, the axe on metal
        p.schlag('atem', t, 4, [(0, .75), (4, .5)], v=92, d=2.2); p.note('wache', t + 23, 7, 1, 74); p.schlag('wache', t, 4, [(i + .5, .35 + .1 * (i % 3)) for i in range(8)], 9, 74)            # breathing apparatus, a chain, tin
    p.note('wache', 62, 11, 1, 62); p.note('wache', 126, 12, 1, 66); p.note('tor', 56, 60, 1, 74); p.note('ventil', 120, 60, 5, 92)      # radio between the phrases, the garage door
    return p


def bass(b):                                                            # 3 recorded electric bass, a sub under it
    p = Spur()
    for t in (0, 64):
        p.wurzel('fbass', t, AKK, TREIBEND if b else GROOVE, 100); p.wurzel('tief', t, AKK, [(0, 0, 2.6, 1), (3, 0, 1.6, .9), (5, 0, 2.4, .95)], 96)
        if b: p.wurzel('wucht', t, AKK, [(0, 0, .5, 1), (1.5, 0, .5, .8), (3, 0, .9, .9), (5, 0, .9, .95), (6.5, 0, .4, .8)], 92)
        for i, n in enumerate((38, 41, 43, 45)): p.note('fbass', t + 62 + i / 2, n, .4, 88 + 5 * i)
    return p


def schlagzeug(b):                                                      # 2 hip-hop, in take B a rolling breakbeat
    p = Spur()
    for t in (0, 32, 64, 96):
        trommler(p, t, 4, 'bruch' if b else 'hop', 1.0, True, (3,)); p.note('crash', t, 49, 4, 92 if t % 64 == 0 else 70)
        p.note('effekt', t + 15.5, 10, 1, 58); p.schlag('esnare', t, 4, [(2, .8), (6, .8)], 39 if b else 40, 78)
        if b: p.schlag('hut', t, 4, [(i / 2 + .25, .5) for i in (3, 7, 11, 15)], 42, 90)
    for s, n in ((30, 8), (94, 9 if b else 8)): p.note('effekt', s, n, 1, 74)            # a scratch at the end of a phrase
    for s in (47, 47.25, 47.5, 111, 111.25): p.note('effekt', s, 11, .2, 62)            # a glitch
    return p


def gitarre(b):                                                         # 5 funk chops right, palm mutes left, short synth impulses
    p = Spur(); CHOP = [(1.5, .35, 1), (3, .3, .7), (3.5, .45, .95), (5.5, .3, .8), (6, .3, .6), (7, .45, 1)]
    for t in (0, 64):
        p.griffe('funk', t, AKK, CHOP if not b else [(.5, .3, .7), (1, .3, .8), (1.5, .4, 1), (3.5, .4, .95), (4.5, .3, .7), (5, .3, .85), (5.5, .4, 1), (7, .3, .8), (7.5, .3, .9)], 96, 0 if b else 12)
        for s, d, w, ton in AKK:
            w += 12 if w < 40 else 0
            for a, i, x in ((0, 0, 1), (.5, 0, .7), (1.5, 0, .85), (2, 3, .8), (3, 0, .95), (3.5, 0, .65), (4.5, 5, .85), (5, 7, .95), (5.5, 5, .75), (6.5, 3, .8), (7, 0, .9)) if not b else ((0, 0, 1), (.5, 0, .75), (1, 0, .8), (1.5, 0, .9), (2.5, 10, .85), (3, 12, .95), (4, 0, .95), (4.5, 0, .75), (5, 0, .85), (5.5, 3, .8), (6, 5, .85), (6.5, 7, .85), (7, 10, .95)):
                if a < d: p.note('stopp', t + s + a, w + i, .4, 104 * x); p.note('stoppR', t + s + a, w + i, .4, 98 * x)
            for a in ((.5, 4) if b else (2.5, 6)):
                if a < d: [p.note('impuls', t + s + a + i * .25, n + 12, .25, 92 - 10 * i) for i, n in enumerate(ton)]
        for s in (28, 60): p.wand(t + s, [(0, 4, AKK[3][2] if s == 28 else 38, ())], [(0, 1.2), (1.5, .5), (2, 2)], 100)    # the band leans into the end of each phrase
        p.note('saite', t + 30, 69, .5, 96); p.note('saite', t + 30.5, 72, .5, 100); p.note('saite', t + 31, 74, 3 if b else 1, 108)
    return p


def stoss(p, ab, akk, rhythmus, v=108):                                 # brass hits: trumpets on top, trombones below, never exactly together
    for s, d, w, ton in akk:
        for a, l, x, art in rhythmus:
            if a < d:
                l = min(l, d - a)
                for n in ton[-2:]: p.note('trompete', ab + s + a, n + 12 if n < 65 else n, l, v * x, art); p.note('trompgm', ab + s + a, n + 12 if n < 65 else n, l, v * x)
                for n in ton[:2]: p.note('posaune', ab + s + a, n - 12, l, v * x, art)
                p.note('horn', ab + s + a, ton[0], l, v * x * .9, art)


STOSS = [(0, .4, 1, 'kurz'), (1.5, .4, .85, 'kurz'), (3, .9, 1.05, 'fall')]
STOSS2 = [(2.5, .3, .8, 'kurz'), (3, .4, 1, 'kurz'), (5, .35, .85, 'kurz'), (5.5, .35, .9, 'kurz'), (6.5, 1.1, 1.08, 'fall')]


def held(b):                                                            # 6 Funke: the motif in short, sure statements, brass hits between them
    p = Spur()
    for t in (0, 64):
        def motiv(ab, noten, v=108):
            for st, tr, l in (('trompete', 0, 0), ('trompgm', 0, -4), ('posaune', -12, -6)): p.linie(st, t + ab, noten, v + l, tr)
        if not b:
            motiv(0, bis(HOOK, 0, 8)); stoss(p, t + 8, takte(AKK, 8, 16), STOSS2); stoss(p, t + 16, takte(AKK, 16, 24), STOSS); motiv(24, [(0, 72, 1), (1, 76, 2), (4, 79, 1), (5, 76, 2)], 104)
            motiv(32, bis(HOOK, 32, 48), 112); stoss(p, t + 48, takte(AKK, 48, 56), STOSS2); motiv(56, bis(HOOK, 56, 64), 114)
        else:
            stoss(p, t, takte(AKK, 0, 16), STOSS); stoss(p, t + 16, takte(AKK, 16, 32), STOSS2); motiv(5, [(0, 69, 1), (1, 74, 2)], 100)
            stoss(p, t + 32, takte(AKK, 32, 40), STOSS); motiv(40, bis(HOOK, 40, 56), 112); stoss(p, t + 56, takte(AKK, 56, 64), [(0, .4, .9, 'kurz'), (1, .4, 1, 'kurz'), (2, .5, 1.05, 'kurz')], 112)
        for s in (1.5, 3.5): p.note('wache', t + 60 + s - 1.5, 3, 1, 96)
    return p


def streicher(p, t, v=100):                                             # low strings hack sixteenths, violins race above
    p.lauf('spicc', t, AKK, v, -12, .5, (0, 0, 2, 0, 1, 0, 2, 1)); p.lauf('schnell', t, AKK, v - 6, 12, .5, (0, 1, 2, 1, 3, 2, 1, 2))


def orchester(b):                                                       # 7 the full signature in the horns, strings, timpani
    p = Spur()
    for t in (0, 64):
        if not b:
            p.linie('horn', t, HOOK, 108, -12); p.linie('celli', t, HOOK, 96, -12); streicher(p, t, 98)
        else:                                                           # take B: the answer. High strings sing, the horns hold
            p.linie('geigen', t, GEGEN, 100); p.linie('bratschen', t, GEGEN, 94, -12); p.flaeche('horn', t, AKK, 92, -12, 2); p.lauf('spicc', t, AKK, 104, -12, .5, (0, 2, 0, 1, 0, 2, 0, 3))
        p.flaeche('bratschen', t, AKK, 84); p.wurzel('tuba', t, AKK, [(0, 0, 3.6, 1), (5, 0, 2.6, .9)], 96); p.wurzel('baesse', t, AKK, [(0, 0, 7.8, 1)], 92); p.pauken(t, 8, AKK, 96)
        for s in (0, 32): p.note('gran', t + s, 36, 2, 100); p.note('becken', t + s, 49, 4, 76)
        p.note('becken', t + 24, 50, 8, 78)
    return p


def glut():                                                             # 8 White Heat: it comes on top of everything
    p = Spur()
    for t in (0, 64):
        p.wand(t, AKK, SIRENE, 112); p.wurzel('wucht', t, AKK, [(i / 2, 0 if i % 4 else 12, .4, 1 if i % 4 == 0 else .75) for i in range(16)], 104); p.wurzel('tief', t, AKK, [(0, 0, 7.5, 1)], 108)
        for st, tr, v in (('trompete', 0, 116), ('trompgm', 12, 100), ('horn', -12, 116), ('chor', 0, 112), ('chor2', 0, 108), ('saite', 0, 108)): p.linie(st, t, HOOK, v, tr)
        for s, d, w, _ in AKK: [p.note('posaune', t + s + a, w + (12 if w < 40 else 0) + i, l * .9, 116) for a, l in SIRENE if a < d for i in (0, 7)]
        p.lauf('schnell', t, AKK, 112, 12, .5, (0, 2, 3, 2, 4, 3, 2, 1)); p.schlag('wache', t, 8, [(2, 1), (6, 1), (7.5, .7)], 3, 112); p.schlag('wache', t, 8, [(0, .9), (4.5, .7)], 5, 88, 2)
        for i in range(8): trommler(p, t + i * 8, 1, 'renn', .8, False); p.note('crash', t + i * 8, 49, 4, 84 if i % 2 else 104)
        p.schlag('ventil', t, 8, [(3.5, .7), (7, 1)], v=104); p.schlag('schrott', t, 8, [(0, 1)], v=100, je=2)
        for s in (6, 22, 38, 54): p.wirbel(t + s, 2, 40, 92, 'hut', 42, .25)
        for s in (16, 48): p.note('sirene', t + s, 69, 12, 110)
    p.note('feuer', 0, 60, 1, 126)
    return p


def boss():                                                             # 9 the boss: scrap metal, low brass, a choir that leans on the flat second
    p = Spur()
    for t in (0, 64):
        p.schlag('schrott', t, 8, [(0, 1), (3, .7), (4.5, .8), (7, .6)], v=106); p.schlag('wache', t, 8, [(3, .9), (12, 1)], 10, 100, 2)
        for s, d, w, ton in AKK:
            for st, tr in (('posaune', 0), ('posaune', 7), ('tuba', 0)): p.note(st, t + s, w + tr, min(3, d), 116); p.note(st, t + s + 3, w + tr, .8, 104, 'kurz')
            for n in ton: p.note('chor', t + s, n - 12, d, 104); p.note('chor2', t + s, n - 12, d, 104)
        for k in (7, 23, 39, 55): p.note('chor', t + k, 63, 1, 116); p.note('posaune', t + k, 39, 1, 116); p.note('tuba', t + k, 39, 1, 112)
    return p


def knapp():                                                            # 10 hardly any health left: a clock, one nervous string note, two high ones that rub, the motif alone
    p = Spur()
    for t in (0, 64):
        for i in range(128): p.note('spicc', t + i / 2, 50 if i % 16 not in (6, 14) else 51 if i % 32 < 16 else 53, .45, 112 if i % 4 == 0 else 84); i % 2 or p.note('stopp', t + i / 2, 38, .4, 92 if i % 8 == 0 else 66)
        p.schlag('wache', t, 8, [(i, .9 if i % 2 == 0 else .6) for i in range(8)], 1, 96)
        for s, n in ((0, 81), (16, 82), (32, 81), (48, 85)): p.note('geigen', t + s, n, 15.5, 92); p.note('bratschen', t + s, 69 if n != 85 else 73, 15.5, 88)
        p.wurzel('baesse', t, [(0, 64, 38, (62, 65, 69))], [(0, 0, 7.8, 1)], 92)
        for s, a, b in ((4, 69, 74), (36, 69, 77)): p.note('altklavier', t + s, a, 1, 92); p.note('altklavier', t + s + 1, b, 6, 100)
        for s in (13, 29, 45, 61): p.wirbel(t + s, 3, 24, 80)
    return p


def druck():                                                            # one bar before White Heat: the band is gone, a valve opens, something locks, the bass swells
    p = Spur(); p.note('ventil', 0, 60, 3.4, 112); p.note('wache', .1, 8, 1, 52); p.note('wache', 3, 1, 1, 104); p.note('wache', 3.5, 2, 1, 120); p.note('wache', 5, 2, 1, 124); p.note('wache', 6, 3, 1, 90)
    p.note('grollen', 0, 26, 8, 120); p.note('anstieg', 2, 50, 5.5, 118); p.note('atem', 1, 60, 3, 124); p.note('becken', 1, 50, 7, 96); p.note('feuer', 0, 60, 1, 127)
    for i in range(12): p.note('wache', 5.4 + 2.1 * (1 - (1 - i / 12) ** 1.6), 9, 1, 50 + 5 * i)                # sparks, faster and faster
    p.wirbel(6, 1.5, 40, 104); return p


def schluss():                                                          # six bars: the last hit rings, a warm bass stays, the piano has the motif, Brooklyn comes back
    p = Spur(); A = (62, 65, 69, 74)
    for st, tr, v in (('horn', -12, 112), ('trompete', 0, 110), ('posaune', -12, 112), ('geigen', 0, 100)): [p.note(st, 0, n + tr, 3, v) for n in A[:3]]
    p.wand(0, [(0, 16, 38, ())], [(0, 12)], 112); p.note('kick', 0, 36, 1, 118); p.note('snare', 0, 38, 1, 104); p.note('gran', 0, 36, 1, 116); p.note('crash', 0, 49, 8, 118); p.note('becken', 0, 49, 8, 104); p.note('schrott', 0, 60, 1, 96); p.note('pauke', 0, 38, 4, 118)
    p.note('wache', 3, 1, 1, 100); p.note('ventil', 5, 60, 3, 90); p.note('wache', 8, 4, 1, 72)                  # the axe goes back in its holder, the bottle vents
    for s, n, d in ((0, 38, 7), (8, 38, 7), (16, 34, 8), (24, 41, 8), (32, 36, 8), (40, 38, 8)): p.note('fbass', s, n, d, 74); p.note('tief', s, n, d, 58)
    for s, d, t in ((8, 8, JAZZ[0][3]), (16, 8, JAZZ[1][3]), (24, 8, JAZZ[2][3]), (32, 8, JAZZ[3][3]), (40, 8, JAZZ[0][3])): [p.note('epiano', s + .06 * i, n, d - .5, 66) for i, n in enumerate(t)]
    p.linie('altklavier', 8, [(0, 69, 1), (1, 74, 5), (8, 76, 1), (9, 77, 5), (16, 79, 1), (17, 81, 5), (24, 79, 2), (26, 76, 3), (30, 72, 2), (32, 74, 8)], 78)
    p.note('stadt', 0, 60, 1, 110); p.note('knister', 0, 60, 1, 100); p.schlag('gleis', 16, 4, [(0, .7), (.5, .55), (4, .6), (4.5, .5)], v=66); p.note('saite', 24, 69, 6, 56); p.note('saite', 40, 74, 6, 50); return p


# ---------------------------------------------------------------- hits on the grid
FACH = 12                                                               # every hit has a slot of 12 steps
AKZENTE = ['ende0', 'ende1', 'ende2', 'ende3', 'glut0', 'glut1', 'glut2', 'glut3', 'bereit', 'rang', 'kampf0', 'kampf1', 'kampf2', 'kampf3', 'not', 'heil']


def akzente():
    p = Spur()
    for i, (_, _, w, t) in enumerate(AKK[:4]):
        o = i * FACH; t2 = (*t, t[0] + 12); hoch = w + 12 if w < 40 else w
        for st, tr, v in (('trompete', 0, 104), ('posaune', -12, 106), ('horn', -12, 104), ('geigen', 0, 92)): [p.note(st, o, n + tr, 1.6, v, 'kurz') for n in t2[:3]]   # the fight is over: one chord, a cymbal, the axe goes back in its holder
        p.wand(o, [(0, 12, w, ())], [(0, 3)], 100); p.note('fbass', o, w, 4, 100); p.note('tief', o, w, 3, 100); p.note('kick', o, 36, 1, 112); p.note('snare', o, 38, 1, 90); p.note('crash', o, 49, 8, 100); p.note('wache', o + 3, 1, 1, 100); p.note('wache', o + 4, 2, 1, 84)
        o += 4 * FACH                                                   # White Heat: everything at once
        for st, tr, v in (('trompete', 0, 122), ('trompgm', 12, 116), ('horn', -12, 122), ('posaune', -12, 122), ('geigen', 12, 112), ('chor', 0, 122), ('chor2', 0, 120)): [p.note(st, o, n + tr, 6.5, v) for n in t2[:3]]
        p.wand(o, [(0, 12, w, ())], [(0, 8)], 122); p.note('tief', o, w, 8, 122); p.note('tuba', o, w, 6, 118); p.note('kick', o, 36, 1, 126); p.note('gran', o, 36, 1, 122); p.note('pauke', o, hoch, 6, 122); p.note('crash', o, 49, 8, 122); p.note('becken', o, 49, 8, 116); p.note('effekt', o, 3, 1, 108); p.note('schrott', o, 60, 1, 112); p.note('ventil', o + .5, 60, 3, 104)
    o = 8 * FACH
    for i, n in enumerate((69, 74, 77, 81)): p.note('glocken', o + i / 2, n, 4, 84 + i * 8); p.note('impuls', o + i / 2, n, 1, 90)
    p.note('ventil', o, 60, 1, 90); p.note('horn', o + 1.5, 62, 1, 84); p.note('horn', o + 2.5, 69, 4, 98)
    o = 9 * FACH
    for n in (62, 69, 74): p.note('trompete', o, n, .6, 108, 'kurz'); p.note('posaune', o, n - 12, .6, 106, 'kurz')
    p.note('wache', o, 3, 1, 104); p.note('snare', o, 38, 1, 74)
    for i, (_, _, w, t) in enumerate(AKK[:4]):                          # a fight begins: the whole band on one hit, brass and guitars, the axe comes out
        o = (10 + i) * FACH
        for st, tr, v in (('trompete', 0, 118), ('trompgm', 0, 110), ('posaune', -12, 120), ('horn', -12, 116)): [p.note(st, o, n + tr, .5, v, 'kurz') for n in t]; [p.note(st, o + 1.5, n + tr, 1.6, v, 'fall') for n in t]
        p.wand(o, [(0, 12, w, ())], [(0, .8), (1.5, 2.5)], 118); p.note('tief', o, w, 5, 116)
        for s in (0, 1.5): p.note('kick', o + s, 36, 1, 122); p.note('gran', o + s, 36, 1, 108)
        p.note('snare', o + 1.5, 38, 1, 112); p.note('crash', o, 49, 8, 118); p.note('schrott', o, 60, 1, 108); p.note('wache', o + .5, 3, 1, 112)
    o = 14 * FACH                                                       # health runs out: the floor drops away
    for n in (38, 39): p.note('posaune', o, n, 4, 108); p.note('tuba', o, n, 4, 108)
    p.note('gran', o, 36, 1, 122); p.note('tief', o, 26, 8, 122); p.note('grollen', o, 26, 8, 108); p.note('bratschen', o, 63, 6, 104); p.note('geigen', o, 74, 6, 100); p.note('geigen', o, 75, 6, 100)
    o = 15 * FACH                                                       # healed: a breath from the bottle, the brass opens up
    p.note('atem', o, 60, 2, 116)
    for i, n in enumerate((62, 69, 74, 81)): p.note('trompete', o + i / 2, n, 4 - i / 2, 104 + 4 * i); p.note('horn', o + i / 2, n - 12, 4 - i / 2, 108); p.note('glocken', o + i / 2, n, 4, 96)
    p.note('crash', o + 1.5, 49, 6, 96); return p


def alles():                                                            # {file: events}: the takes of every stem
    T = {'flaeche': flaeche(), 'perkussion': perkussion(), 'glut': glut(), 'boss': boss(), 'not': knapp()}
    for n, f in (('schlagzeug', schlagzeug), ('bass', bass), ('gitarre', gitarre), ('held', held), ('orchester', orchester)): T[n] = f(False); T[n + '_b'] = f(True)
    return {k: v.ev for k, v in T.items()}


def pumpe(): p = Spur(); trommler(p, 0, 16, 'hop', 1.0, False); return kicks(p)    # the kick that all stems breathe with


# the piece as a listening sample: (from bar, to bar, {file: level}). Exactly what the game can do
STUECK = [(0, 4, {'flaeche': 1}), (4, 8, {'flaeche': .8, 'schlagzeug': .86, 'bass': .95, 'perkussion': 1}), (8, 12, {'flaeche': .6, 'schlagzeug_b': 1, 'bass': 1, 'perkussion': 1, 'gitarre': 1, 'held_b': .5}),
          (12, 16, {'flaeche': .4, 'schlagzeug_b': 1, 'bass_b': 1, 'perkussion': .9, 'gitarre_b': .75, 'held': .92, 'orchester': .9}), (16, 17, {}),
          (17, 24, {'schlagzeug_b': 1, 'bass_b': 1, 'perkussion': .9, 'gitarre_b': .6, 'held': .6, 'orchester': 1, 'glut': 1})]
