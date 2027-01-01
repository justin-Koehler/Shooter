"""'The City That Broke', the main theme, version 2: 96 BPM, 56 bars = 2:20. City and piano, the elevated train whose clatter turns into the
beat, New York hip-hop, the heroes' colours, the break between two worlds, half a second of nothing, the full orchestra in two steps, the
piano again. Also the menu loop that follows it, and the theme as separate stems."""
import numpy as np
from musik_klang import SR, filt, meister, schreibe, lufs, begrenze, spur, presse
from musik_instrumente import instrument
from musik_noten import AKK, GEGEN, HOOK, JAZZ, SIRENE, Spur, bis, kicks, takte, trommler

T = 8
TIEF = [(0, 0, 1.4, 1), (1.5, 0, .5, .75), (3.5, 12, .4, .7), (4.5, 0, 1.2, .95), (6, 7, .7, .8), (7, 10, .5, .85), (7.5, 12, .4, .75)]
G = [(0, 1), (.5, .8), (4, .9), (4.5, .7)]                              # the elevated train: ta-tak, ta-tak
STILLE = .42                                                            # seconds of absolute silence before the orchestra


def beat(p, ab, n, v=1.0, fuell=()):                                    # the clatter's two kicks are the hip-hop beat
    for t in range(0, n, 2):
        for st, note, m in (('kick', 36, [(0, 1), (.5, .78), (4.5, .92), (7.5, .5), (8, 1), (8.5, .72), (11, .75), (12.5, .95)]), ('snare', 38, [(2, 1), (6, 1), (10, 1), (14, 1)]), ('geist', 38, [(1.5, .36), (3, .3), (3.5, .44), (5.5, .3), (7.5, .5), (9.5, .34), (11.5, .46), (13, .3), (15, .5), (15.5, .4)])):
            for s, x in m:
                if t + s // 8 < n and not ((t + s // 8) in fuell and s % 8 >= 6 and st != 'kick'): p.note(st, ab + t * T + s, note, 1, 100 * x * v)
        for i in range(32):
            s = i / 2
            if t + s // 8 < n and not ((t + s // 8) in fuell and s % 8 >= 6): p.note('hut', ab + t * T + s, 46 if i in (13, 27) else 42, 1, (94 if i % 4 == 0 else 74 if i % 2 == 0 else 40 + (i * 7) % 22) * v)
    for f in fuell:
        for s, st, m, x in ((6, 'snare', 38, .8), (6.5, 'geist', 38, .7), (6.75, 'geist', 38, .6), (7, 'toms', 48, .85), (7.25, 'toms', 45, .8), (7.5, 'toms', 43, .95)): p.note(st, ab + f * T + s, m, 1, 100 * x * v)


def satz(p, ab, A, J, v=86):
    p.griffe('epiano', ab, J, [(0, 2.6, 1), (3.5, 2, .85), (6, 1.6, .78)], v); p.wurzel('fbass', ab, A, TIEF, 98); p.wurzel('tief', ab, A, [(0, 0, 4, 1), (4.5, 0, 3, .92)], 92)


def noten():
    p = Spur()
    p.note('knister', 0, 60, 1); p.note('stadt', 0, 60, 1); L = p.linie  # 0:00 city, vinyl, single piano notes: the signature, very slowly
    L('altklavier', T, [(0, 69, 1), (1, 74, 6), (8, 76, 1), (9, 77, 6), (16, 77, 2), (18, 76, 1), (19, 74, 5)], 84)
    p.note('sirene', 3 * T, 57, 20, 70); p.note('saite', 4 * T + 4, 69, 6, 46)
    for t in range(5, 28): p.schlag('gleis', t * T, 1, G, v=110 * min(1, .35 + .13 * (t - 5)) * (1 if t < 12 else .5))    # 0:12 the train. It stays on as the beat's pulse
    L('altklavier', 6 * T, bis(HOOK, 0, 16), 74); p.schlag('wache', 7 * T, 3, [(3, .5), (7, .6)], 9, 72); p.schlag('kick', 8 * T, 2, [(0, .6), (4.5, .5)], 36, 100); p.flaeche('bratschen', 7 * T, [(0, 24, 38, (57, 62))], 56)
    p.schlag('hut', 8 * T, 2, [(i, .5 + .1 * (i % 2)) for i in range(8)], 42, 84); p.schlag('snare', 9 * T, 1, [(6, .6), (7.5, .7)], 38, 100); p.note('geist', 9 * T + 7, 38, 1, 60); p.note('effekt', 9 * T + 6.5, 8, 1, 70)
    A, J = takte(AKK, 0, 48), takte(JAZZ, 0, 48)
    a = 10 * T; beat(p, a, 6, .95, (5,)); satz(p, a, A, J); L('dumpf', 12 * T, bis(HOOK, 16, 48), 92)     # 0:25 hip-hop under the elevated train
    p.griffe('funk', a + 2 * T, takte(AKK, 16, 48), [(1.5, .3, .9), (3, .25, .55), (3.5, .4, 1), (6.5, .3, .8)], 84, 12); p.lauf('zelle', a + 4 * T, takte(AKK, 32, 48), 74, 24, .5, (0, 2, 4, 1, 3, 2))
    p.schlag('wache', a, 6, [(3, .8), (7, .7), (11.5, .9)], 1, 84, 2); p.schlag('ventil', a, 6, [(7, .8), (14.5, .7)], v=84, je=2); p.schlag('wache', a, 6, [(12, .9)], 2, 84, 2)
    for s, n in ((15, 11), (15.5, 11), (30, 8), (31, 10), (46, 9)): p.note('effekt', a + s, n, .5, 64)
    a = 16 * T; beat(p, a, 6, 1, (3, 5)); satz(p, a, A, J, 82)          # 0:40 Funke: trumpets, funk guitar, axe on metal
    L('horn', a, bis(HOOK, 0, 48), 100, -12); L('trompete', a + 2 * T, bis(HOOK, 16, 48), 104); L('trompgm', a + 2 * T, bis(HOOK, 16, 48), 96); L('posaune', a + 4 * T, bis(HOOK, 32, 48), 98, -12)
    p.griffe('funk', a, A, [(.5, .25, .6), (1.5, .35, 1), (3, .3, .7), (3.5, .4, 1), (5.5, .3, .8), (7, .4, .95)], 98, 12); p.schlag('wache', a, 6, [(2, .8), (6, 1), (7.5, .6)], 3, 92); p.schlag('wache', a, 6, [(0, .6), (1.5, .5), (3, .8), (4.5, .6)], 1, 84); p.flaeche('bratschen', a, A, 74)
    a = 22 * T; beat(p, a, 5, 1, (1, 3)); satz(p, a, takte(AKK, 0, 40), takte(JAZZ, 0, 40), 74)            # 0:55 Ballast: low brass, heavy drums, the rails
    p.schlag('gran', a, 2, [(0, 1), (4.5, .8)], 36, 104); p.schlag('gleis', a, 2, [(0, 1), (.5, .9), (2, .7), (2.5, .6), (4, 1), (4.5, .9), (6, .7), (6.5, .6)], v=100); p.schlag('wache', a, 2, [(2, .9), (6, 1)], 10, 92)
    for st, tr, v in (('tuba', -24, 116), ('posaune', -24, 114), ('posaune', -12, 104)): L(st, a, bis(HOOK, 0, 16), v, tr)
    b = 24 * T; p.lauf('zelle', b, takte(AKK, 16, 40), 104, 24, .5, (0, 2, 4, 1, 3, 2)); L('impuls', b, bis(HOOK, 16, 32), 96, 12)                            # Patch: plucks and small mechanics
    for i in range(24): p.note('wache', b + i, 1 if i % 3 else 9, .5, 50 + 12 * (i % 4 == 0))
    L('geigen', a, bis(GEGEN, 0, 48), 96); L('celli', b, bis(HOOK, 16, 48), 96, -12); p.flaeche('bratschen', a, A, 82); L('horn', 25 * T, bis(HOOK, 24, 48), 98, -12); p.lauf('spicc', 25 * T, takte(AKK, 24, 48), 96, -12, .5, (0, 0, 2, 0, 1, 0, 2, 1))
    p.note('zug', 26 * T, 60, 16, 100); p.note('kick', 27 * T, 36, 1, 90); p.note('kick', 27 * T + 4.5, 36, 1, 60); p.note('snare', 27 * T + 2, 38, 1, 74)     # the beat loses its parts
    for s, n in ((-6, 6), (-2, 6), (1, 7), (3, 6), (4.5, 5), (6, 7), (7, 5)): p.note('effekt', 27 * T + s, n, 1, 58 + 3 * s)                              # the glass gives way
    for s, n in ((0, 93), (2.5, 88), (4, 94), (6, 89), (7, 100)): p.note('glocken', 27 * T + s, n, 3, 60)

    gross(p, 34 * T, takte(AKK, 0, 48), 0, 106); gross(p, 40 * T, takte(AKK, 48, 64), 48, 114, True); gross(p, 42 * T, takte(AKK, 32, 64), 32, 118, True)    # 1:25, 1:40 the choir and everything
    p.wirbel(39 * T + 4, 4, 36, 104, teil=.25); p.wirbel(41 * T + 4, 4, 44, 112, teil=.25)
    o = 45 * T                                                          # 1:52 the band closes the door together
    for s in (4, 5, 6): p.note('gran', o + s, 36, 1, 116); p.note('schrott', o + s, 60, 1, 84); p.note('pauke', o + s, 38, 1, 118)
    o = 46 * T                                                          # 1:55 what is left: the piano, the train far away, the city
    p.note('crash', o, 49, 8, 112); p.note('becken', o, 49, 8, 104); p.note('gran', o, 36, 1, 114); p.note('kick', o, 36, 1, 108); p.wand(o, [(0, 16, 38, ())], [(0, 12)], 96)
    for st, tr in (('horn', -12), ('posaune', -12), ('chor', 0)): [p.note(st, o, n + tr, 5, 100) for n in (62, 65, 69)]
    p.flaeche('bratschen', o, [(0, 16, 38, (57, 62)), (16, 16, 34, (58, 62)), (32, 16, 41, (57, 60)), (48, 20, 38, (57, 65))], 62); p.wurzel('celli', o, [(0, 16, 38, ()), (16, 16, 34, ()), (32, 16, 41, ()), (48, 20, 38, ())], [(0, 0, 15, 1)], 62, 12)
    L('altklavier', o + 4, bis(HOOK, 0, 32), 82); L('altklavier', o + 40, [(0, 69, 1), (1, 74, 5), (8, 76, 1), (9, 77, 5), (16, 76, 2), (18, 74, 10)], 72)
    for t in range(47, 54): p.schlag('gleis', t * T, 1, G, v=66 - 8 * (t - 47))
    return p


def gross(p, ab, A, h, v, stufe2=False):                                # the orchestra: horns and trombones carry the signature, a modern beat below it
    n = (A[-1][0] + A[-1][1]) // T; H, Q = bis(HOOK, h, h + n * T), bis(GEGEN, h, h + n * T); L = p.linie
    for st, tr, l in (('horn', -12, 4), ('trompete', 0, 0), ('trompgm', 0, 0), ('posaune', -12, 0), ('celli', -12, -4)): L(st, ab, H, v + l, tr)
    L('geigen', ab, Q, v); L('geigen', ab, Q, v - 8, -12); p.flaeche('bratschen', ab, A, v - 12); p.lauf('schnell', ab, A, v - 10, 12, .5, (0, 1, 2, 1, 3, 2, 1, 2)); p.lauf('spicc', ab, A, v - 6, -12, .5, (0, 0, 2, 0, 1, 0, 2, 1))
    p.wurzel('tuba', ab, A, [(0, 0, 4.4, 1), (4.5, 0, 3.2, .95)], v); p.wurzel('baesse', ab, A, [(0, 0, 7.8, 1)], v - 6); p.pauken(ab, n, A, v - 2)
    p.schlag('gran', ab, n, [(0, 1), (4.5, .8)] if stufe2 else [(0, 1)], 36, v); p.note('becken', ab, 49, 6, v); p.note('crash', ab, 49, 6, v); p.note('becken', ab + n * T - 8, 50, 8, 84)
    p.wurzel('fbass', ab, A, TIEF, v - 4); p.wurzel('tief', ab, A, [(0, 0, 4, 1), (4.5, 0, 3.2, .95)], v + 6); beat(p, ab, n, 1.08 if not stufe2 else 1.14, (n - 1,)); p.flaeche('chor', ab, A, v - 26)
    p.griffe('funk', ab, A, [(1.5, .35, 1), (3.5, .4, 1), (7, .4, .9)], 92, 12); p.schlag('wache', ab, n, [(2, .8), (6, 1)], 3, 92); p.schlag('gleis', ab, n, G, v=74); p.lauf('zelle', ab, A, 92, 24, .5, (0, 2, 4, 1, 3, 2))     # all three heroes
    p.wand(ab, A, [(0, 1), (1, 2.6)] if not stufe2 else SIRENE, v - 14 if not stufe2 else v - 4)
    if stufe2:
        for st in ('chor', 'chor2'): L(st, ab, H, v + 4)
        L('trompgm', ab, H, v - 10, 12); p.lauf('schnell', ab, A, v, 24, .5, (0, 2, 1, 2, 3, 2, 1, 2)); p.schlag('schrott', ab, n, [(0, 1)], v=90, je=2); p.schlag('toms', ab, n, [(3.5, .7), (7, .8), (7.5, .9)], 43, 96)
        for t in range(1, n): p.note('crash', ab + t * T, 49, 5, 84)
        for t in range(0, n * T, 8): p.note('glocken', ab + t, H[0][1] + 12 if t == 0 else 86, 4, 78)


# ---------------------------------------------------------------- 1:10 to 1:25, the break
def strecke(x, n, rng, fenster=.36):                                    # time stands still: one short sound becomes an endless one (random phases, long windows)
    w = int(fenster * SR) // 2 * 2; h = np.hanning(w + 1)[:w]; x = np.vstack([x, np.zeros((w, 2))]); y = np.zeros((n + w, 2)); k = 0; q = w // 4
    while k < n:
        i = int(k / n * (len(x) - w)); s = np.fft.rfft(x[i:i + w] * h[:, None], axis=0); y[k:k + w] += np.fft.irfft(np.abs(s) * np.exp(1j * rng.uniform(0, 2 * np.pi, s.shape)), w, axis=0) * h[:, None]; k += q
    return y[:n] / np.sqrt((y[:n] ** 2).mean() + 1e-12) * .1


def tempo(x, r): i = np.arange(0, len(x) - 1, r) if np.isscalar(r) else np.cumsum(r); i = i[i < len(x) - 1]; j = i.astype(int); f = (i - j)[:, None]; return x[j] * (1 - f) + x[j + 1] * f


def bruch(vorher, step, tmp):                                           # vorher: the bar before the break. Returns bars 28–34
    rng = np.random.default_rng(12); n = 48 * step; aus = np.zeros((n, 2)); sek = lambda s: int(s * SR)
    def setz(t, y, l=1.0, an=.02, ab=.05):
        i = sek(t); y = y[:max(0, n - i)].copy(); a, b = min(len(y), sek(an)), min(len(y), sek(ab)); y[:a] *= np.linspace(0, 1, a)[:, None]; y[len(y) - b:] *= np.linspace(1, 0, b)[:, None]; aus[i:i + len(y)] += l * y
    def wandern(y, von, nach): w = np.linspace(von, nach, len(y)); m = y.mean(1); return np.stack([m * np.minimum(1, 1 - w), m * np.minimum(1, 1 + w)], 1)
    def spiel(ev, takte_n): return spur(ev, takte_n * step, 9999, step, tmp)
    # 1:10 the last chord does not end; its two halves drift apart, glass grinds
    rest = strecke(vorher[-sek(.7):], sek(6.5), rng)
    setz(0, tempo(rest, 1 - .06 * np.linspace(0, 1, len(rest)) ** 1.5) * [1, .35], 2.3, .004, 4); setz(0, tempo(rest, 1 + .055 * np.linspace(0, 1, len(rest)) ** 1.5) * [.35, 1], 2.1, .004, 4)
    glas = instrument('effekt')
    for t, nr, l, w in ((.05, 5, .5, -.3), (.9, 7, .5, .5), (1.6, 6, .35, -.8), (2.0, 7, .6, -.4), (2.55, 5, .7, .2), (2.62, 6, .5, .8), (3.1, 7, .5, .7), (4.2, 6, .4, -.7), (5.0, 7, .55, .1), (5.9, 5, .4, -.5), (6.8, 6, .3, .6), (8.9, 7, .4, -.6), (10.6, 5, .4, .6), (12.6, 6, .5, -.2), (13.6, 5, .6, .4)):
        y = glas.note(nr, 1, 0, rng); setz(t, wandern(tempo(y, rng.choice((.5, .7, 1, 1.3))), w, -w), .5 * l, .001, .1)
    p = Spur()                                                          # crystals wander from side to side
    for i, m in enumerate((86, 93, 98, 88, 95, 89, 101, 94, 86, 100, 93, 105, 88, 98)): p.note('glocken', 2 + i * 2.35 + .4 * (i % 3), m, 4, 62 + 6 * (i % 3)); p.note('zelle', 2.2 + i * 2.35, m, 3, 60)
    k = spiel(p.ev, 40); u = np.sin(2 * np.pi * .23 * np.arange(len(k)) / SR); setz(0, k * np.stack([1 - .75 * u, 1 + .75 * u], 1), 1.0, .01, 2)
    # 1:13 the signature backwards, in pieces
    p = Spur(); p.linie('horn', 0, bis(HOOK, 0, 8), 104, -12); p.linie('altklavier', 0, bis(HOOK, 0, 8), 100); p.linie('geigen', 0, bis(HOOK, 0, 8), 84, 0); motiv = spiel(p.ev, 16)
    r = motiv[::-1]; setz(2.6, r[len(r) - sek(3.1):], .9, 1.2, .015)
    for t, ab, d, w, l, v in ((3.15, 0, .5, -.7, .5, 1), (4.35, 1, .34, .8, .5, 1), (5.75, 4, .5, .6, .55, 1), (6.15, 5, .9, -.6, .5, .5), (7.5, 0, 1.2, .3, .4, .5)): setz(t, wandern(tempo(motiv[int(ab * step):int(ab * step) + sek(d * v + .2)], v), w, -w * .5), l, .01, .2)
    p = Spur()
    for s, v in ((10.4, 124), (17.6, 116), (22, 112)): p.note('effekt', s, 4, 1, v)        # a deep impulse goes through the room
    p.note('effekt', 19.2, 1, 1, 104); p.note('gran', 10.4, 36, 1, 110); p.note('grollen', 18, 26, 20, 104); p.note('grollen', 18, 38, 19, 108); setz(0, spiel(p.ev, 48), 1.25, .01, .1)
    # 1:16 the other world: voices without words, an orchestra seen through water, the old city for a moment
    p = Spur(); [p.note(st, 0, m, 8, 100) for st in ('chor', 'chor2') for m in (57, 62, 69, 76)]; st = strecke(spiel(p.ev, 10)[step:], sek(8), rng, .5)
    setz(5.6, st * (1 + .4 * np.sin(2 * np.pi * .31 * np.arange(len(st)) / SR))[:, None], .95, 2.4, 2.2)
    p = Spur(); [p.note('geigen', 0, m, 8, 100) for m in (62, 63, 69, 75)]; [p.note('horn', 0, m, 8, 100) for m in (50, 57)]; o = strecke(spiel(p.ev, 10)[step:], sek(8.2), rng, .3); o = filt(np.tanh(o * 14) / 14, 2600); setz(5.8, tempo(o, 1 + .02 * np.sin(2 * np.pi * .4 * np.arange(len(o)) / SR)), .85, 2.2, 1.6)
    p = Spur(); p.note('stadt', 0, 60, 1, 100); p.note('gleis', 3, 60, 1, 110); p.note('gleis', 3.5, 60, 1, 90); p.linie('altklavier', 1, bis(HOOK, 16, 24), 90); stadt = spiel(p.ev, 14)
    for t, d in ((6.6, .5), (7.4, .22), (7.7, .8), (9.3, .4), (9.85, .15), (10.1, .6)): setz(t, stadt[sek(t - 6.6):sek(t - 6.6 + d)], 1.6, .03, .06)
    # 1:21 everything is pulled together: a pulse that gets faster, drums, rising strings
    p = Spur(); s, d = 34., 1.9
    while s < 46.4: u = (s - 34) / 12.4; p.note('gran', s, 36, 1, 74 + 46 * u); p.note('toms', s, 41 if int(s * 7) % 2 else 43, 1, 50 + 60 * u); s += d; d = max(.25, d * .87)
    p.wirbel(40, 6.6, 26, 112, teil=.25); p.wirbel(38, 8.6, 24, 84, 'pauke', 38, .25); p.note('anstieg', 36, 50, 10.5, 118); p.note('becken', 38, 50, 9, 96)
    for i, (a, m) in enumerate(((34, 62), (36, 65), (38, 69), (40, 74), (41.5, 77), (43, 81), (44.5, 86))):
        for q in range(int((46.5 - a) / .25)): p.note('schnell', a + q * .25 + 1e-4, m, .22, 46 + 58 * ((a - 34) + q * .25) / 12.5)
    p.lauf('spicc', 38, [(0, 8.5, 38, (62, 65, 69))], 96, -12, .5, (0, 0, 1, 0, 2, 0, 1, 0)); setz(0, spiel(p.ev, 48), 1.15, .01, .01); return aus


def stille(x, step):                                                    # half a second of nothing before bar 34, echoes included
    e = 34 * T * step - int(.004 * SR); a = 34 * T * step - int(STILLE * SR); f = int(.05 * SR); x[a - f:a] *= np.linspace(1, 0, f)[:, None] ** 2; x[a:e] = 0; return x


# ---------------------------------------------------------------- the menu: 32 bars that go round. The theme leads into it
MENUE_TAKTE = 32


def menue():
    p = Spur(); p.note('knister', 0, 60, 1); p.note('stadt', 0, 60, 1); L = p.linie
    for t in range(4):
        a = t * 64; J, A = JAZZ, AKK
        p.griffe('epiano', a, J, [(0, 3, 1), (3.5, 2, .8), (6, 1.8, .7)], 78); p.wurzel('tief', a, A, [(0, 0, 4, 1), (4.5, 0, 3, .85)], 74); p.wurzel('fbass', a, A, [(0, 0, 1.6, 1), (3.5, 12, .4, .6), (4.5, 0, 1.2, .9), (7, 7, .8, .75)], 82)
        for s, x in G: p.schlag('gleis', a, 8, [(s, x)], v=58)
        if t % 4 in (1, 2, 3):
            for b in range(8):
                p.schlag('kick', a + b * T, 1, [(0, 1), (.5, .7), (4.5, .85)], 36, 70); p.schlag('geist', a + b * T, 1, [(2, 1), (6, .95)], 37, 84); p.schlag('geist', a + b * T, 1, [(3.5, .4), (7.5, .5)], 38, 74); p.schlag('hut', a + b * T, 1, [(i / 2, .9 if i % 4 == 0 else .6 if i % 2 == 0 else .4) for i in range(16) if i % 4 != 3 or b % 2], 42, 66)
    L('altklavier', 4, bis(HOOK, 0, 32), 74); L('altklavier', 36, bis(HOOK, 32, 60), 78)
    L('dumpf', 64, bis(HOOK, 0, 32), 80); p.griffe('funk', 96, takte(AKK, 32, 64), [(1.5, .3, .9), (3.5, .35, .9), (6.5, .3, .7)], 66, 12); p.flaeche('bratschen', 64, AKK, 62)
    L('celli', 128, HOOK, 84, -12); L('geigen', 128, GEGEN, 74, -12); p.lauf('zelle', 128, takte(AKK, 0, 32), 66, 24, .5, (0, 2, 4, 1, 3, 2)); p.flaeche('bratschen', 128, AKK, 66); L('klavier', 160, bis(HOOK, 32, 64), 70)
    L('horn', 192, bis(HOOK, 0, 32), 78, -12); L('altklavier', 224, bis(HOOK, 32, 56), 74); p.flaeche('bratschen', 192, AKK, 66); p.griffe('funk', 192, takte(AKK, 0, 32), [(1.5, .3, .9), (3.5, .35, .9), (7, .3, .7)], 64, 12)
    for s, n in ((60, 81), (126, 77), (188, 74), (250, 69)): p.note('saite', s, n - 12, 5, 56)
    for s in (62, 158, 254): p.note('ventil', s, 60, 2, 56)
    p.note('sirene', 40, 57, 18, 56); return p


FRAGIL_TAKTE = 16


def fragil():                                                            # after the seven seconds: the motif, broken into single notes
    p = Spur(); N = p.note
    for s, n, d, v in ((2, 69, 3, 58), (6, 74, 8, 52), (20, 76, 2, 46), (23, 77, 9, 50), (37, 77, 3, 44), (42, 76, 2, 40), (44, 74, 10, 46),
                       (66, 69, 3, 50), (70, 74, 6, 48), (78, 81, 10, 38), (94, 77, 3, 42), (98, 76, 9, 44), (112, 72, 4, 38), (117, 74, 9, 42)): N('altklavier', s, n, d, v)
    for s, n in ((0, 38), (32, 34), (64, 41), (96, 36)): N('altklavier', s, n + 12, 14, 30); N('bratschen', s, n + 24, 30, 22)
    return p


# ---------------------------------------------------------------- rendering
SPUREN = {   # the separate stems of the theme
    'stadt': ('stadt', 'knister', 'gleis', 'zug', 'sirene'), 'klavier': ('altklavier', 'klavier', 'epiano', 'glocken'), 'schlagzeug': ('kick', 'snare', 'geist', 'hut', 'toms', 'crash', 'esnare', 'ekick', 'effekt'),
    'bass': ('fbass', 'tief', 'wucht'), 'gitarre_elektronik': ('funk', 'wandL', 'wandR', 'saite', 'stopp', 'stoppR', 'zelle', 'impuls', 'saege', 'pad'), 'blech': ('horn', 'posaune', 'tuba', 'trompete', 'trompgm', 'dumpf'),
    'streicher': ('geigen', 'bratschen', 'celli', 'baesse', 'spicc', 'schnell'), 'chor_pauken': ('chor', 'chor2', 'pauke', 'gran', 'becken', 'schrott', 'wache', 'ventil', 'atem', 'tor')}
LAUT = {'altklavier': 0, 'epiano': -1, 'gleis': 2, 'kick': 1, 'snare': 1, 'hut': 0, 'horn': 0, 'geigen': 1}


def mache(name, ziel, ex, tmp, step, _spur, MP3, schleifen):
    if name == 'menue':
        p = menue(); g = {k: {s: p.ev[s] for s in v if s in p.ev} for k, v in SPUREN.items()}; roh, L, r = schleifen(ex, {k: v for k, v in g.items() if v}, MENUE_TAKTE * T, step, kicks(p)); x = sum(roh.values()); n = len(x)
        x = meister(np.vstack([x[:L + r], x[r:r + L], x[r:]]), -19, tmp)[L + r - r:L + r - r + L + 2 * r]     # mastered in the middle of three passes: the seam stays exact
        schreibe(x, f'{ziel}/thema_menue.mp3', (*MP3, '-b:a', '128k')); return f'menue: Schleife {L / SR:.3f} s'
    if name == 'fragil':
        p = fragil(); roh, L, r = schleifen(ex, {'alles': p.ev}, FRAGIL_TAKTE * T, step, ()); x = roh['alles']; x = meister(np.vstack([x[:L + r], x[r:r + L], x[r:]]), -24, tmp)[L:2 * L + 2 * r]
        schreibe(x, f'{ziel}/fragil.mp3', (*MP3, '-b:a', '128k')); return f'fragil: Schleife {L / SR:.3f} s'
    p = noten(); n = 56 * T * step; k = kicks(p); g = {q: {s: p.ev[s] for s in v if s in p.ev} for q, v in SPUREN.items()}; fehlt = set(p.ev) - {s for v in SPUREN.values() for s in v}; assert not fehlt, fehlt
    s = {q: v.astype(float) for q, v in zip(g, ex.map(_spur, [(v, n, 9999, step, 1, k, {a: b for a, b in LAUT.items() if a in v}) for v in g.values()]))}
    b0 = 28 * T * step; riss = np.zeros((n, 2)); v = sum(s.values()); f = int(.25 * SR)
    for y in s.values(): y[b0:34 * T * step] *= np.concatenate([np.linspace(1, 0, f) ** 2, np.zeros(34 * T * step - b0 - f)])[:, None]
    riss[b0:34 * T * step] = bruch(v[b0 - T * step:b0], step, tmp); s['riss'] = riss
    ein = np.ones(n); m = T * step; ein[:m // 2] = np.linspace(0, 1, m // 2); q = int(2.4 * m); ein[n - q:] *= np.linspace(1, 0, q) ** 1.5
    ein *= 10 ** (np.interp(np.arange(n) / m, (0, 8, 10, 46.5, 48, 56), (6, 5, 0, 0, 4.5, 5)) / 20)       # the quiet ends must carry on small speakers too
    for y in s.values(): stille(y, step); y *= ein[:, None]
    if name == 'spuren':
        h = .8 / np.abs(sum(s.values())).max()
        for q, y in s.items(): schreibe(begrenze(y * h * 1.6, .95), f'{ziel}/{q}.mp3', (*MP3, '-b:a', '160k'))
        return 'spuren: ' + ' '.join(s)
    x = meister(sum(s.values()), -15, tmp); stille(x, step); schreibe(x, f'{ziel}/thema.mp3', (*MP3, '-b:a', '160k'))
    t = x[34 * T * step:][:15 * SR].copy(); t[:SR // 20] *= np.linspace(0, 1, SR // 20)[:, None]; t[-4 * SR:] *= np.linspace(1, 0, 4 * SR)[:, None]; schreibe(t, f'{ziel}/titel.mp3', (*MP3, '-b:a', '160k'))   # the title card
    return f'thema: {n / SR:.1f} s'
