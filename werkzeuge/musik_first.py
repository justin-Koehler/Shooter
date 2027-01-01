"""The music of First Response (doku/vorgaben/mission-1-first-response.md, section 16): Station 9, the way there, the crash,
and the calm after with Daniel. One small motif is Jonas'. Rendered by musik.py (names wache, weg, unfall, daniel).

The motif starts with the rising fourth of PANTHEON's signature, then stays at home in D major: warm, not heroic.
"""
from musik_noten import Spur

T = 8                               # steps a bar
TAKTE = 16                          # every piece is a loop of 16 bars
# (step in the motif, note, steps): four bars
JONAS = [(0, 69, 1), (1, 74, 3), (4, 76, 2), (6, 78, 4), (10, 76, 2), (12, 74, 4), (17, 71, 1), (18, 74, 5), (24, 69, 6)]
# (bass note, chord), one a bar: D  G  Bm  A
AKK = [(38, (62, 66, 69)), (43, (62, 67, 71)), (35, (62, 66, 71)), (33, (61, 64, 69))]
MOLL = [(38, (62, 65, 69)), (34, (62, 65, 70)), (31, (62, 67, 70)), (33, (61, 64, 69))]   # the crash: D minor


def takte(akk):                     # (start step, bar number, bass, chord) for all bars
    return [(t * T, t, *akk[t % 4]) for t in range(TAKTE)]


def motiv(p, st, ab, v, tr=0):
    for s, n, d in JONAS: p.note(st, ab + s, n + tr, d * .95, v)


def zupfen(p, v=58):                # fingerpicked guitar: bass, then the chord rolled upwards
    for s, t, w, (a, b, c) in takte(AKK):
        for i, n in enumerate((w + 12, a, b, c, a + 12, c, b, a)):
            p.note('akustik', s + i, n, 2.2, v + (8 if i == 0 else 0) - (4 if i % 2 else 0))


def wache():                        # sparse: the guitar, the motif twice on the piano, a soft upright bass in the second half
    p = Spur(); zupfen(p)
    motiv(p, 'altklavier', 2 * T, 56); motiv(p, 'akustik', 10 * T, 66, 0); motiv(p, 'altklavier', 10 * T, 40, -12)
    for s, t, w, _ in takte(AKK):
        if t >= 8: p.note('zupfbass', s, w, 3, 62); p.note('zupfbass', s + 4, w + 7, 3, 50)
    return {'alles': p}


def weg():                          # a light walking rhythm under the same chords, the motif only hinted at
    p = Spur()
    for s, t, w, akk in takte(AKK):
        for i, n in ((0, w), (3, w + 7), (4, w + 12), (7, w + 7)): p.note('zupfbass', s + i, n, 1.4, 74 if i == 0 else 58)
        for i in (1, 3, 5, 7):
            for n in akk: p.note('stopp', s + i, n, .5, 46)
        for i in range(8): p.note('hut', s + i, 42, .5, 52 if i % 2 == 0 else 34)
        p.note('geist', s + 2, 37, .5, 55); p.note('geist', s + 6, 37, .5, 62); p.note('kick', s, 36, 1, 52)
        if t % 4 == 3:
            for n in akk: p.note('akustik', s + 4, n, 3, 52)
    motiv(p, 'akustik', 4 * T, 64); motiv(p, 'akustik', 12 * T, 58)
    return {'alles': p}


def unfall():                       # reduced: low strings that hardly move, a quiet pulse like a clock, now and then a deep drum
    p = Spur()
    for s, t, w, akk in takte(MOLL):
        p.note('baesse', s, w, T, 62); p.note('celli', s, w + 12, T, 52 + 10 * (t % 2))
        if t >= 8: p.note('bratschen', s, akk[1] - 12, T, 40)
        for i in (0, 1.5, 4): p.note('zupfbass', s + i, w + 12, .6, 44 if i else 54)
        if t % 2: p.note('geist', s + 6, 37, .5, 36); p.note('geist', s + 7, 37, .5, 28)
        if t % 4 == 0: p.note('pauke', s, w, 3, 46)
    return {'alles': p}


def daniel():                       # the motif, slow and warm, in three layers that can leave one after another
    a, b, c = Spur(), Spur(), Spur()
    for ab, v in ((0, 54), (8 * T, 48)):
        for s, n, d in JONAS: a.note('altklavier', ab + s * 2, n, d * 1.9, v)   # half speed: 8 bars
    for s, t, w, (x, y, z) in takte(AKK):
        for i, n in enumerate((w + 12, x, y, z)): b.note('akustik', s + i * 2, n, 3, 48 if i == 0 else 40)
        c.note('celli', s, w + 12, T, 44); c.note('bratschen', s, y, T, 34); c.note('geigen', s, z, T, 26)
    return {'1': a, '2': b, '3': c}


STUECKE = {'wache': wache, 'weg': weg, 'unfall': unfall, 'daniel': daniel}
LAUT = {'wache': -22, 'weg': -21, 'unfall': -23, 'daniel': -22}   # LUFS of the whole piece: under the voices
