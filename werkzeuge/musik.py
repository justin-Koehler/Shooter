#!/usr/bin/env python3
"""Composes and renders the music of PANTHEON into musik/*.mp3 (quelle/musikdirektor.js plays it, quelle/musikdaten.js lists it).

  python3 werkzeuge/musik.py [ziel] [name ...]     names: thema run akzente. Needs: numpy scipy mido, fluidsynth, ffmpeg and
                                                   MuseScore_General.sf3 (MIT; apt: musescore-general-soundfont)

Everything is our own composition. One step = an eighth note, 8 steps a bar, sixteenths swing a little.
The signature (HOOK) is one shape: a rising fourth, short-LONG-short-LONG, then the same again from C. It returns in every piece.
  thema    "The City That Broke", main theme, 96 BPM, 2:20: city, piano, the elevated train whose clatter turns into the beat,
           brass, the dimension break, the full orchestra, the city again.
  run      "Run Back In", Funke, 110 BPM, D minor, 16 bars as synchronous stems (EBENEN), plus merged files for weak machines.
  akzente  short hits for the same grid: the end of a fight and White Heat (one per chord), ready, style ranks.
"""
import os, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from musik_klang import SR, spur, filt, lufs, schreibe, begrenze

RAND = 0.1                          # seconds of the neighbouring pass kept on both sides of a loop (mp3 edges)
SWING = .07                         # how late the off sixteenth comes (steps)

# ---------------------------------------------------------------- the material (step, MIDI note, steps)
HOOK = [(0, 69, 1), (1, 74, 3), (4, 76, 1), (5, 77, 3), (8, 77, 2), (10, 76, 1), (11, 74, 3), (14, 72, 2),
        (16, 72, 1), (17, 77, 3), (20, 79, 1), (21, 81, 3), (24, 79, 2), (26, 77, 1), (27, 76, 3), (30, 72, 2),
        (32, 69, 1), (33, 74, 3), (36, 76, 1), (37, 77, 3), (40, 77, 2), (42, 79, 1), (43, 81, 3), (46, 82, 2),
        (48, 81, 3), (51, 79, 1), (52, 77, 2), (54, 76, 2), (56, 76, 3), (59, 72, 1), (60, 74, 4)]
# (step, steps, root, chord tones)
AKK = [(0, 8, 38, (62, 65, 69)), (8, 8, 34, (62, 65, 70)), (16, 8, 41, (60, 65, 69)), (24, 8, 36, (60, 64, 67)),
       (32, 8, 38, (62, 65, 69)), (40, 8, 34, (62, 65, 70)), (48, 8, 41, (60, 65, 69)), (56, 4, 36, (60, 64, 67)), (60, 4, 38, (62, 65, 69))]
JAZZ = [(0, 8, 38, (60, 64, 65, 69)), (8, 8, 34, (57, 60, 62, 65)), (16, 8, 41, (57, 60, 64, 67)), (24, 8, 36, (58, 62, 64, 69)),
        (32, 8, 38, (60, 64, 65, 69)), (40, 8, 34, (57, 60, 62, 65)), (48, 8, 41, (57, 60, 64, 67)), (56, 4, 36, (58, 62, 64)), (60, 4, 38, (60, 64, 65))]
GEGEN = [(0, 81, 8), (8, 82, 8), (16, 84, 8), (24, 84, 4), (28, 79, 4), (32, 81, 8), (40, 86, 8), (48, 84, 8), (56, 79, 4), (60, 81, 4)]


def bis(noten, ab, ende): return [(s - ab, n, d) for s, n, d in noten if ab <= s < ende]


class Spur:                                                             # a set of voices: {name: [(step, note, steps, velocity)]}
    def __init__(self): self.ev = {}

    def note(self, st, s, n, d, v=96):
        if abs(s % 1 - .5) < 1e-6: s += SWING
        self.ev.setdefault(st, []).append((s, n, d, min(127, v)))

    def linie(self, st, ab, noten, v=100, tr=0, dehn=1):
        for s, n, d in noten: self.note(st, ab + s * dehn, n + tr, d * dehn * .96, v + (9 if d >= 3 else -5))

    def flaeche(self, st, ab, akk, v=80, tr=0):
        for s, d, _, t in akk:
            for n in t: self.note(st, ab + s, n + tr, d, v)

    def wurzel(self, st, ab, akk, muster, v=100, tr=0):                 # bass: [(step in the bar, semitones above the root, steps)]
        for s, d, w, _ in akk:
            for a, i, l in muster:
                if a < d: self.note(st, ab + s + a, w + i + tr, min(l, d - a), v if a % 2 == 0 else v - 10)

    def ostinato(self, st, ab, akk, v=90, tr=0, teil=1, fig=(0, 2, 3, 2)):
        for s, d, _, t in akk:
            q = [*t[:3], t[0] + 12, t[1] + 12]
            for i in range(int(d / teil)): self.note(st, ab + s + i * teil, q[fig[i % len(fig)]] + tr, teil * .8, v + (14 if i % 4 == 0 else 0))

    def schlag(self, st, ab, takte, muster, n=60, v=100, je=1):         # percussion: [(step, velocity 0..1)] every `je` bars
        for t in range(0, takte, je):
            for s, x in muster: self.note(st, ab + t * 8 + s, n, 1, v * x)

    def pauken(self, ab, takte, akk, v=100):
        laenge = akk[-1][0] + akk[-1][1]
        for t in range(takte):
            w = next(a[2] for a in akk if a[0] <= (t * 8) % laenge < a[0] + a[1]); w += 12 if w < 38 else 0
            for s, x in ((0, 0), (3, -18), (4, -4), (7, -14)): self.note('pauke', ab + t * 8 + s, w, 2, v + x)

    def riff(self, ab, akk, rhythmus, v=100, tr=0):                     # power chords
        for s, d, w, _ in akk:
            for a, l in rhythmus:
                if a < d:
                    for st in ('verzerrt', 'verzerrt2'):
                        for n in (w + 12, w + 19): self.note(st, ab + s + a, n + tr, min(l, d - a) * .9, v)


# breakbeat, two bars: the ghost notes and the late kick make it roll
KICK = [(0, 1), (1, .8), (4.5, .9), (5, .7), (8, 1), (9, .8), (11.5, .75), (13, .95)]
SNARE = [(2, 1), (6, 1), (10, 1), (14, 1), (3.5, .3), (5.5, .22), (7.5, .35), (11, .3), (15, .4), (15.5, .5)]
HAT = [(i / 2, 1 if i % 4 == 0 else .75 if i % 2 == 0 else .42) for i in range(32)]
SIRENE = [(0, 1), (1, 3), (4, 1), (5, 3)]                               # short LONG short LONG


def breakbeat(p, ab, takte, v=1.0, hut=True, kit=True):
    p.schlag('kick', ab, takte, KICK, 36, 120 * v, 2); p.schlag('snare', ab, takte, SNARE, 38, 112 * v, 2)
    if kit: p.schlag('kit', ab, takte, [(s, x) for s, x in SNARE if x == 1], 38, 98 * v, 2)
    if hut: p.schlag('hat', ab, takte, HAT, 42, 110 * v, 2)


# ---------------------------------------------------------------- "Run Back In": sixteen bars, seven stems (and the boss)
EBENEN = ['flaeche', 'perkussion', 'bass', 'schlagzeug', 'synth', 'held', 'orchester', 'boss']
# balance between the stems, in dB
EBENEN_LAUT = {'flaeche': 3, 'perkussion': 9, 'bass': 2, 'synth': 2, 'held': 2, 'orchester': -3}
# merged files (weak machines play fewer tracks): name -> stems
GEMISCHT = {'grund': EBENEN[:3], 'rhythmus': EBENEN[1:3], 'oben': EBENEN[4:7], 'bruecke': EBENEN[5:7], 'voll': EBENEN[3:7]}


def run():
    e = {n: Spur() for n in EBENEN}
    for t in (0, 64):                                                   # eight bars, played twice with changes
        a = e['flaeche']                                                # 1 the city at ease: electric piano, brushes, hints of the signature
        a.flaeche('pad', t, AKK, 70)
        for s, d, _, ton in JAZZ:
            for ab, l in ((0, 2.4), (3.5, 1.5), (5, 2.5)):
                if ab < d:
                    for n in ton: a.note('epiano', t + s + ab, n, min(l, d - ab), 88 - 8 * (ab > 0))
        a.schlag('besen', t, 8, [(0, .8), (2, 1), (3.5, .5), (4, .8), (6, 1), (7.5, .6)], 38, 92)
        if t: a.linie('dumpf', t, bis(HOOK, 0, 16) + [(32 + s, n, d) for s, n, d in bis(HOOK, 32, 40)], 88)
        else: a.linie('klavier', t + 16, bis(HOOK, 16, 32), 72)
        p = e['perkussion']                                             # 2 the fire station plays along
        p.schlag('karabiner', t, 8, [(0, .7), (1.5, .5), (3, .9), (4.5, .5), (6, .7), (7, .5)], v=105)
        p.schlag('ventil', t, 8, [(2, .9), (6, .6), (14, 1)], v=105, je=2); p.schlag('spind', t, 8, [(4, .8), (11.5, .5), (12, 1)], v=105, je=2)
        p.schlag('axtklirr', t, 8, [(7, .6), (23, .8), (30.5, .6), (31, 1)], v=105, je=4); p.schlag('tick', t, 8, [(i / 2, .9 if i % 3 == 0 else .4) for i in range(16)], v=95)
        b = e['bass']                                                   # 3 warm finger bass, a synth an octave below its long notes
        b.wurzel('fbass', t, AKK, [(0, 0, .9), (1, 0, .4), (1.5, 12, .4), (3, 0, .8), (4, 7, .8), (5, 0, .9), (6.5, 10, .4), (7, 12, .8)], 104)
        b.wurzel('bass', t, AKK, [(0, 0, 2.6), (5, 0, 1.6)], 92)
        breakbeat(e['schlagzeug'], t, 8)                                # 4 the full breakbeat, a fill at the end
        for i, n in enumerate((50, 50, 48, 47, 45, 45, 43, 43)): e['schlagzeug'].note('kit', t + 60 + i / 2, n, .5, 84 + i * 5)
        e['schlagzeug'].note('kit', t, 49, 8, 104)
        y = e['synth']                                                  # 5 electronics: sixteenth arpeggio, stabs, more metal
        y.ostinato('pluck', t, AKK, 96, 12, .5, (0, 1, 2, 3, 4, 3, 2, 1)); y.flaeche('pad', t, AKK, 92, 12)
        y.schlag('hat', t, 8, [(.5, .6), (1.5, .8), (2.5, .5), (4.5, .7), (5.5, .8), (6.5, .9)], 42, 100); y.schlag('axtklirr', t, 8, [(4, .7), (12, 1)], v=90, je=2)
        for s, d, _, ton in AKK:
            for ab in (3, 6.5):
                if ab < d: [y.note('lead', t + s + ab, n, .4, 90) for n in ton]
        h = e['held']                                                   # 6 Funke: guitars in the siren's rhythm, trumpets answer, then take the hook
        h.riff(t, AKK, SIRENE, 104)
        for s, d, _, ton in AKK:
            for ab, l in ((1.5, .4), (3.5, .4), (6, .4), (7, .4)):
                if ab < d: [h.note('wah', t + s + ab, n, l, 92) for n in ton]
        if t: h.linie('trompete', t, HOOK, 106)
        else:
            for s, d, _, ton in AKK:
                for ab, i, l in ((0, 2, .5), (1.5, 2, .5), (3, 1, .8), (5, 2, 2.4)):
                    if ab < d: h.note('trompete', t + s + ab, ton[i], min(l, d - ab), 108); h.note('blech', t + s + ab, ton[i] - 12, min(l, d - ab), 98)
        o = e['orchester']                                              # 7 orchestra: the hook in the horns, strings race, high line
        o.linie('horn', t, HOOK, 108, -12); o.linie('posaune', t, HOOK, 96, -24 if t else -12); o.ostinato('staccato', t, AKK, 96, 0, .5); o.linie('hoch', t, GEGEN, 92)
        o.flaeche('streicher', t, AKK, 88); o.pauken(t, 8, AKK, 96)
        if t: o.linie('chor', t, HOOK, 100)
        z = e['boss']                                                   # 10 the boss: scrap metal, low brass, a choir that leans on the flat second
        z.schlag('schrott', t, 8, [(0, 1), (3, .7), (4.5, .8), (7, .6)], v=108)
        for s, d, w, ton in AKK:
            z.note('posaune', t + s, w, min(3, d), 112); z.note('blech', t + s, w + 12, min(3, d), 104)
            for n in ton: z.note('chor', t + s, n - 12, d, 100)
        for k in (7, 23, 39, 55): z.note('chor', t + k, 63, 1, 112); z.note('posaune', t + k, 39, 1, 112)
    return e


# ---------------------------------------------------------------- hits on the grid of "Run Back In"
FACH = 12                                                               # every hit has a slot of 12 steps
AKZENTE = ['ende0', 'ende1', 'ende2', 'ende3', 'glut0', 'glut1', 'glut2', 'glut3', 'bereit', 'rang']


def akzente():
    p = Spur(); ton = [a[1:] for a in AKK[:4]]
    for i, (_, w, t) in enumerate(ton):
        o = i * FACH; t2 = (*t, t[0] + 12)                              # the fight is over: one chord, a cymbal, the axe goes back in its holder
        for st, tr, v in (('blech', 0, 108), ('trompete', 0, 100), ('streicher', 0, 96), ('horn', -12, 104)): [p.note(st, o, n + tr, 2.6, v) for n in t2]
        p.note('bass', o, w, 4, 104); p.note('kick', o, 36, 1, 116); p.note('kit', o, 49, 8, 104); p.note('karabiner', o + 3, 60, 1, 100); p.note('spind', o + 4, 60, 1, 74)
        o += 4 * FACH                                                   # White Heat: everything at once
        for st, tr, v in (('blech', 0, 124), ('trompete', 12, 122), ('horn', 0, 122), ('chor', 0, 124), ('posaune', -12, 122), ('verzerrt', -12, 122), ('verzerrt2', -12, 122)): [p.note(st, o, n + tr, 7, v) for n in t2[:4 if st != 'trompete' else 2]]
        p.note('bass', o, w, 8, 120); p.note('kick', o, 36, 1, 127); p.note('schrott', o, 60, 1, 120); p.note('kit', o, 57, 8, 124); p.note('pauke', o, w if w > 37 else w + 12, 6, 124); p.note('ventil', o + .5, 60, 1, 110)
    o = 8 * FACH
    for i, n in enumerate((74, 77, 81)): p.note('glocken', o + i / 2, n, 4, 92 + i * 8); p.note('pluck', o + i / 2, n, 1, 88)
    p.note('horn', o + 1.5, 69, 1, 84); p.note('horn', o + 2.5, 74, 4, 96)
    o = 9 * FACH
    for n in (62, 69, 74): p.note('blech', o, n, .8, 112); p.note('lead', o, n, .6, 96)
    p.note('axtklirr', o, 60, 1, 90)
    return p


# ---------------------------------------------------------------- "The City That Broke": 56 bars at 96 BPM = 2:20
def thema():
    p, T = Spur(), 8
    p.note('knister', 0, 60, 1); p.note('ferne', 0, 60, 1)              # 0:00 city, vinyl, single piano notes: the signature, very slowly
    p.linie('altklavier', T, [(0, 69, 1), (1, 74, 6), (8, 76, 1), (9, 77, 6), (16, 77, 2), (18, 76, 1), (19, 74, 5)], 84)
    G = [(0, 1), (.5, .8), (4, .9), (4.5, .7)]                          # 0:12 the elevated train: ta-tak, ta-tak. It stays on as the beat's pulse
    for t in range(5, 28): p.schlag('gleis', t * T, 1, G, v=110 * min(1, .35 + .13 * (t - 5)) * (1 if t < 12 else .55))
    p.schlag('axtklirr', 7 * T, 3, [(3, .4), (7, .5)], v=80); p.linie('altklavier', 6 * T, bis(HOOK, 0, 16), 74); p.schlag('kick', 8 * T, 2, [(0, .5), (4.5, .4)], 36, 110)
    p.schlag('hat', 8 * T, 2, [(i, .5) for i in range(8)], 42, 90); p.schlag('snare', 9 * T, 1, [(6, .5), (7, .4), (7.5, .6)], 38, 100)
    hip_k, hip_s = [(0, 1), (.5, .8), (4.5, .9), (8, 1), (8.5, .7), (11, .7), (12.5, .9)], [(2, 1), (6, 1), (10, 1), (14, 1), (15.5, .35)]
    def beat(ab, n, v=1.0):                                             # 0:25 the clatter's two kicks are the hip-hop beat
        p.schlag('kick', ab, n, hip_k, 36, 118 * v, 2); p.schlag('snare', ab, n, hip_s, 38, 104 * v, 2); p.schlag('kit', ab, n, [(2, 1), (6, 1)], 38, 88 * v)
        p.schlag('hat', ab, n, [(i / 2, .9 if i % 2 == 0 else .4) for i in range(16)], 42, 100 * v)
    TIEF = [(0, 0, 1.4), (1.5, 0, .5), (4.5, 0, 1.2), (6, 7, .7), (7, 10, .8)]
    def satz(ab, takte):
        for s, d, w, t in JAZZ:
            if s >= takte * T: break
            for a, l in ((0, 2.6), (3.5, 2), (6, 1.6)):
                if a < d: [p.note('epiano', ab + s + a, n, min(l, d - a), 86) for n in t]
        A = [a for a in AKK if a[0] < takte * T]
        p.wurzel('fbass', ab, A, TIEF, 104); p.wurzel('bass', ab, A, [(0, 0, 4), (4.5, 0, 3)], 88)
    beat(10 * T, 6); satz(10 * T, 6); p.linie('dumpf', 12 * T, bis(HOOK, 16, 48), 84)
    beat(16 * T, 6); satz(16 * T, 6)                                    # 0:40 first brass
    p.linie('horn', 16 * T, bis(HOOK, 0, 48), 104, -12); p.linie('trompete', 18 * T, bis(HOOK, 16, 48), 98); p.flaeche('pad', 16 * T, AKK[:6], 74)
    beat(22 * T, 6); satz(22 * T, 6)                                    # 0:55 strings against electronics
    p.linie('hoch', 22 * T, bis(GEGEN, 0, 48), 96); p.flaeche('streicher', 22 * T, AKK[:6], 92); p.ostinato('pluck', 22 * T, AKK[:6], 98, 12, .5, (0, 2, 4, 1, 3, 2)); p.linie('cello', 22 * T, bis(HOOK, 0, 48), 96, -12); p.linie('horn', 24 * T, bis(HOOK, 16, 48), 92, -12)
    p.note('zug', 26 * T, 60, 16, 100)
    p.note('zug', 31 * T, 60, 24, 116); p.pauken(32 * T, 2, [(0, 16, 33, ())], 92)    # 1:10 the break itself is made from the recording (bruch)
    for i in range(16): p.note('kit', 33 * T + i / 2, 38, .5, 48 + i * 4)
    def gross(ab, teil, v=108):                                         # 1:25 the full orchestra
        H, A, Q = bis(HOOK, *teil), [(s - teil[0], d, w, t) for s, d, w, t in AKK if teil[0] <= s < teil[1]], bis(GEGEN, *teil); n = (teil[1] - teil[0]) // T
        for st, tr, l in (('trompete', 0, 4), ('horn', -12, 4), ('blech', -12, 0), ('posaune', -24, 0), ('chor', 0, 0), ('lead', -12, -14)): p.linie(st, ab, H, v + l, tr)
        p.linie('hoch', ab, Q, 100, 0); p.flaeche('streicher', ab, A, 96); p.flaeche('chor', ab, A, 78, -12); p.flaeche('pad', ab, A, 84); p.ostinato('staccato', ab, A, 96, 0, .5); p.pauken(ab, n, A, 104)
        p.wurzel('fbass', ab, A, TIEF, 106); p.wurzel('bass', ab, A, [(0, 0, 4), (4.5, 0, 3)], 100); beat(ab, n, 1.05); p.riff(ab, A, SIRENE, 92); p.note('kit', ab, 49, 8, 118); p.schlag('gleis', ab, n, G, v=60)
    gross(34 * T, (0, 64)); gross(42 * T, (32, 64), 114)
    o = 46 * T                                                          # 1:55 what is left: the piano, the train far away, the city
    p.note('kit', o, 49, 10, 108); p.note('kick', o, 36, 1, 118); p.flaeche('streicher', o, [(0, 16, 38, (50, 57, 62)), (16, 16, 34, (50, 58, 62)), (32, 16, 41, (53, 57, 60)), (48, 20, 38, (50, 57, 65))], 60)
    p.linie('altklavier', o + 4, bis(HOOK, 0, 32), 82); p.linie('altklavier', o + 40, [(0, 69, 1), (1, 74, 5), (8, 76, 1), (9, 77, 5), (16, 76, 2), (18, 74, 10)], 72)
    for t in range(47, 54): p.schlag('gleis', t * T, 1, G, v=62 - 8 * (t - 47))
    return p


def bruch(x, step):                                                     # 1:10-1:25: reality tears. Only material that was just heard
    T = 8 * step; a, e = 28 * T, 34 * T; v = lambda t0, n: x[t0:t0 + n].copy(); aus = np.zeros((e - a, 2)); q = 22 * T
    def setz(ab, y, l=1.0):
        i = int(ab * step); m = min(len(y), len(aus) - i); f = min(200, m // 2); y = y[:m]; y[:f] *= np.linspace(0, 1, f)[:, None]; y[m - f:] *= np.linspace(1, 0, f)[:, None]; aus[i:i + m] += l * y
    t = np.cumsum(np.linspace(1, 0, T)); setz(0, np.stack([np.interp(t, np.arange(T), v(q, T)[:, c]) for c in (0, 1)], 1))         # the tape stops
    setz(8, v(q + T, T)[::-1], .9)                                                                                                # a bar backwards
    for i in range(8): setz(16 + i / 2, v(q + 2 * T + step * (i // 4), step // 2) * (1 if i % 2 else np.array([1, .2])), .95)     # stutter
    for i in range(16): setz(20 + i / 4, v(q + 3 * T, step // 4) * (np.array([.3, 1]) if i % 2 else np.array([1, .3])), .5 + i / 32)
    g = v(q + 3 * T, 2 * T); g = np.round(g * 9) / 9; g = np.repeat(g[::7], 7, 0)[:2 * T]; m = 1 + .8 * np.sin(2 * np.pi * 37 * np.arange(len(g)) / SR)
    setz(24, filt(g * m[:, None], [200, 5200], 'band'), .8)                                                                       # another reality, broken digital
    h = x[a:e] * np.linspace(.4, 1, e - a)[:, None]; aus[:3 * T] += .5 * h[:3 * T]; aus[3 * T:] += h[3 * T:]
    n = int(1.4 * step); aus[-n:] *= np.linspace(1, 0, n)[:, None] ** .4 * (np.arange(n) < n - .5 * step)[:, None]                 # a breath of silence, then the orchestra
    x[a:e] = aus; return x


def stadtrand(x, step):                                                 # city and vinyl fade in and out
    n = len(x); T = 8 * step; x[:T // 2] *= np.linspace(0, 1, T // 2)[:, None]; k = int(2.4 * T); x[n - k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; return x


# ---------------------------------------------------------------- rendering
RUN_STEP, THEMA_STEP = 12027, 13781                                     # samples per eighth: 110.0 and 96.0 BPM
MP3 = ('-c:a', 'libmp3lame', '-map_metadata', '-1')


def _spur(arg):
    ev, n, runde, step, durch = arg
    al = {st: [(s + d * runde, m, l, v) for d in range(durch) for s, m, l, v in e] for st, e in ev.items()}
    with tempfile.TemporaryDirectory() as tmp: return spur(al, n, runde, step, tmp, None).astype(np.float32)


def auf_pegel(x, ziel, tmp):                                            # loudness, then the limiter
    x = x / np.abs(x).max(); f = f'{tmp}/m.wav'
    for _ in range(2): schreibe(x, f, ('-c:a', 'pcm_f32le')); x = begrenze(np.tanh(x * 10 ** ((ziel - lufs(f)) / 20) * .9) / .9)
    return x


def naht(x, L, r, f=1500):                                              # exact loop: the end fades into what comes before the start
    b = np.linspace(0, 1, f)[:, None]; x[r + L - f:r + L] = x[r + L - f:r + L] * (1 - b) + x[r - f:r] * b; x[r + L:] = x[r:2 * r]; x[:r] = x[L:L + r]; return x


def mache(name, ziel, ex):
    with tempfile.TemporaryDirectory() as tmp:
        if name == 'run':
            e = run(); L = 128 * RUN_STEP; r = int(RAND * SR); n = 2 * L + r + SR // 4
            roh = dict(zip(EBENEN, ex.map(_spur, [(e[k].ev, n, 128, RUN_STEP, 3) for k in EBENEN])))
            roh = {k: naht(v[L - r:2 * L + r].astype(float), L, r) * 10 ** (EBENEN_LAUT.get(k, 0) / 20) for k, v in roh.items()}; voll = sum(roh[k] for k in EBENEN[:7]); schreibe(voll / 8, f'{tmp}/v.wav', ('-c:a', 'pcm_f32le'))
            g = 10 ** ((-14 - lufs(f'{tmp}/v.wav')) / 20) / 8           # one gain for all stems: the mix stays the mix
            for k, teile in {**{k: [k] for k in EBENEN}, **GEMISCHT}.items(): schreibe(begrenze(sum(roh[t] for t in teile) * g, .95), f'{ziel}/run_{k}.mp3', (*MP3, '-b:a', '128k'))
            schreibe(begrenze(voll * g), f'{tmp}/v.wav'); return f'run: Schleife {L / SR:.3f} s, voll {lufs(f"{tmp}/v.wav")} LUFS; ' + ' '.join(f'{k} {20 * np.log10(np.sqrt((v ** 2).mean()) * g):.1f}' for k, v in roh.items())
        if name == 'akzente':
            p = akzente(); n = len(AKZENTE) * FACH * RUN_STEP; x = next(iter(ex.map(_spur, [(p.ev, n, 9999, RUN_STEP, 1)]))); x = begrenze(x / np.abs(x).max() * 1.6, .85).mean(1)
            f = np.tile(np.minimum(1, (FACH * RUN_STEP - np.arange(FACH * RUN_STEP)) / (1.5 * RUN_STEP)), len(AKZENTE)); x = x * f
            schreibe(np.stack([x, x], 1), f'{ziel}/run_akzente.mp3', (*MP3, '-ac', '1', '-b:a', '80k')); return f'akzente: {n / SR:.1f} s'
        p = thema(); n = 56 * 8 * THEMA_STEP; gruppen = [{}, {}, {}, {}]
        for i, (st, ev) in enumerate(p.ev.items()): gruppen[i % 4][st] = ev
        x = sum(ex.map(_spur, [(g, n, 9999, THEMA_STEP, 1) for g in gruppen])).astype(float); x = stadtrand(auf_pegel(bruch(x, THEMA_STEP), -15, tmp), THEMA_STEP)
        schreibe(x, f'{ziel}/thema.mp3', (*MP3, '-b:a', '160k')); return f'thema: {n / SR:.1f} s, {lufs(f"{ziel}/thema.mp3")} LUFS'


if __name__ == '__main__':
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'musik'); os.makedirs(ziel, exist_ok=True)
    with ProcessPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as ex:
        for n in sys.argv[2:] or ('thema', 'run', 'akzente'): print(mache(n, ziel, ex), flush=True)
