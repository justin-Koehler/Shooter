#!/usr/bin/env python3
"""Composes and renders the music of PANTHEON into musik/*.mp3 (quelle/musik.js plays them).

  python3 werkzeuge/musik.py [ziel] [name ...]     needs: numpy scipy mido, fluidsynth, ffmpeg and
                                                   MuseScore_General.sf3 (MIT; apt: musescore-general-soundfont)

Everything is our own composition. 150 BPM, one step = an eighth note = 0.2 s, 8 steps a bar.
The hero theme ("the hook") grows out of Funke's motif: the rising fourth A-D in the rhythm short-LONG-short-LONG,
then the same shape again from C (C-F). Over i-VI-III-VII. In the city it sits in B minor, the relative of D major,
so it shares the key with the Lichterlied. All loops have whole bars, so musik.js can switch between them at any bar.
"""
import os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import mido
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 44100
STEP = SR // 5                      # 0.2 s
SF = '/usr/share/sounds/sf3/MuseScore_General.sf3'
RAND = 0.1                          # seconds of the neighbouring pass kept on both sides of a loop (mp3 edges)

# ---------------------------------------------------------------- the material (step, MIDI note, steps)
HOOK = [(0, 69, 1), (1, 74, 3), (4, 76, 1), (5, 77, 3),
        (8, 77, 2), (10, 76, 1), (11, 74, 3), (14, 72, 2),
        (16, 72, 1), (17, 77, 3), (20, 79, 1), (21, 81, 3),
        (24, 79, 2), (26, 77, 1), (27, 76, 3), (30, 72, 2),
        (32, 69, 1), (33, 74, 3), (36, 76, 1), (37, 77, 3),
        (40, 77, 2), (42, 79, 1), (43, 81, 3), (46, 82, 2),
        (48, 81, 3), (51, 79, 1), (52, 77, 2), (54, 76, 2),
        (56, 76, 3), (59, 72, 1), (60, 74, 4)]
# (step, steps, root, chord tones)
HOOK_AKK = [(0, 8, 38, (62, 65, 69)), (8, 8, 34, (62, 65, 70)), (16, 8, 41, (60, 65, 69)), (24, 8, 36, (60, 64, 67)),
            (32, 8, 38, (62, 65, 69)), (40, 8, 34, (62, 65, 70)), (48, 8, 41, (60, 65, 69)), (56, 4, 36, (60, 64, 67)), (60, 4, 38, (62, 65, 69))]
GEGEN = [(0, 81, 8), (8, 82, 8), (16, 84, 8), (24, 84, 4), (28, 79, 4), (32, 81, 8), (40, 86, 8), (48, 84, 8), (56, 79, 4), (60, 81, 4)]
LIED = [(0, 74, 2), (2, 78, 2), (4, 81, 4), (8, 83, 2), (10, 81, 2), (12, 78, 4), (16, 79, 2), (18, 81, 2), (20, 83, 2), (24, 86, 8)]
LIED_AKK = [(0, 8, 38, (62, 66, 69)), (8, 8, 35, (62, 66, 71)), (16, 8, 31, (62, 67, 71)), (24, 8, 33, (61, 64, 69))]
MOLL = {78: 77, 83: 82}
LIED_M = [(s, MOLL.get(n, n), d) for s, n, d in LIED]
LIED_M_AKK = [(0, 8, 38, (62, 65, 69)), (8, 8, 34, (62, 65, 70)), (16, 8, 31, (62, 67, 70)), (24, 8, 33, (61, 64, 69))]
KERN = [(0, 74, 2), (2, 77, 2), (4, 81, 4), (8, 82, 2), (10, 81, 2), (12, 77, 4), (16, 79, 2), (18, 81, 2), (20, 82, 2), (22, 86, 8)]  # 15 beats: no pause

# name: (GM program or 'drum:<kit>' or 'synth', level in dB, pan, reverb send, ducked by the kick)
# level = RMS while the voice sounds; the tune sits on top. Drums ('peak') are levelled by their peak instead.
STIMMEN = {
    'klavier': (0, -20, -.1, .30, 0), 'glocken': (9, -27, .3, .45, 0), 'kalimba': (108, -26, -.3, .3, 0), 'gitarre': (25, -25, .35, .2, 0),
    'pizz': (45, -26, -.35, .3, 0), 'streicher': (48, -28, -.2, .35, .25), 'staccato': (48, -28, .3, .25, .1), 'hoch': (48, -27, .25, .45, .1),
    'cello': (42, -24, .15, .3, 0), 'horn': (60, -23, -.2, .4, 0), 'trompete': (56, -21, .15, .3, 0), 'posaune': (57, -23, .1, .3, 0),
    'blech': (61, -25, 0, .3, 0), 'chor': (52, -23, 0, .5, .1), 'ooh': (53, -21, 0, .5, 0), 'pfeif': (78, -22, .1, .45, 0),
    'klar': (71, -21, -.15, .35, 0), 'verzerrt': (30, -30, -.45, .1, .2), 'verzerrt2': (29, -30, .45, .1, .2), 'pauke': (47, -21, 0, .35, 0),
    'kit': ('drum:16', -23, 0, .12, 0),
    'lead': ('synth', -22, 0, .28, .15), 'pad': ('synth', -31, 0, .4, .35), 'bass': ('synth', -20, 0, 0, .5), 'pluck': ('synth', -30, .2, .3, .2),
    'kick': ('synth', -2, 0, .02, 0), 'snare': ('synth', -4, 0, .22, 0), 'hat': ('synth', -16, .2, .04, 0), 'tick': ('synth', -16, -.3, .15, 0),
    'zug': ('synth', -33, 0, .35, 0),
}
SPITZE = ('kick', 'snare', 'hat', 'tick')


def pegel(y, st, ev, laut):                                             # brings a voice to its level (full velocity = 100)
    if st in SPITZE: return y * 10 ** (laut / 20) / max(np.abs(y).max(), 1e-9) * min(1, max(e[3] for e in ev) / 110)
    e = (y[:len(y) // 2048 * 2048] ** 2).mean(1).reshape(-1, 2048).mean(1); an = e[e > e.max() * .01]
    return y * 10 ** (laut / 20) / np.sqrt(an.mean()) * min(1.1, np.mean([x[3] for x in ev]) / 95)


class Stueck:
    def __init__(self, name, takte, schleife=True, lufs=-15.0):
        self.name, self.n, self.schleife, self.lufs, self.ev = name, takte * 8, schleife, lufs, {}

    def note(self, st, s, n, d, v=96): self.ev.setdefault(st, []).append((s, n, d, v))

    def linie(self, st, ab, noten, v=100, tr=0):
        for s, n, d in noten:
            self.note(st, ab + s, n + tr, d, min(127, v + (9 if d >= 3 else -5)))

    def flaeche(self, st, ab, akk, v=80, tr=0):
        for s, d, _, t in akk:
            for n in t: self.note(st, ab + s, n + tr, d, v)

    def bass(self, ab, akk, muster='achtel', v=100, tr=0, st='bass'):
        for s, d, w, _ in akk:
            for i in range(d):
                if muster == 'achtel': self.note(st, ab + s + i, w + tr + (12 if i % 4 == 3 else 0), .85, v if i % 2 == 0 else v - 16)
                elif muster == 'puls' and i % 2 == 0: self.note(st, ab + s + i, w + tr, 1.2, v)
                elif muster == 'lang' and i == 0: self.note(st, ab + s, w + tr, d, v)

    def ostinato(self, st, ab, akk, v=90, tr=0, doppelt=False):
        for s, d, _, t in akk:
            fig = [t[0], t[2], t[0] + 12, t[2]]
            for i in range(d * (2 if doppelt else 1)):
                self.note(st, ab + s + i / (2 if doppelt else 1), fig[i % 4] + tr, .45 if doppelt else .8, v + (14 if i % 4 == 0 else 0))

    def riff(self, ab, akk, v=96, tr=0):       # power chords in the hook's rhythm: short LONG short LONG
        for s, d, w, _ in akk:
            for a, l in ((0, 1), (1, 3), (4, 1), (5, 3)):
                if a < d:
                    for st in ('verzerrt', 'verzerrt2'):
                        for n in (w + 12, w + 19): self.note(st, ab + s + a, n + tr, min(l, d - a) * .92, v)

    def schlagzeug(self, ab, takte, art='treib', v=1.0):
        for t in range(takte):
            o = ab + t * 8; fuell = t % 8 == 7
            if art == 'treib': k, sn = (0, 3, 5), (2, 6)
            elif art == 'halb': k, sn = (0, 3), (4,)
            elif art == 'vier': k, sn = (0, 2, 4, 6), (2, 6)
            elif art == 'doppel': k, sn = (0, .5, 1, 3, 3.5, 4, 5, 5.5, 7), (2, 6)
            else: k, sn = (0,), ()
            for s in k: self.note('kick', o + s, 36, 1, 120 * v)
            for s in sn:
                if not (fuell and s == 6): self.note('snare', o + s, 38, 1, 112 * v); self.note('kit', o + s, 38, 1, 100 * v)
            if art != 'nur':
                for i in range(8): self.note('hat', o + i, 42, 1, (110 if i % 2 == 0 else 70) * v)
            if fuell and art != 'nur':
                for i, n in enumerate((38, 38, 48, 47, 45, 43)): self.note('kit', o + 5 + i / 2, n, 1, (92 + i * 6) * v)
            if t % 8 == 0 and art != 'nur': self.note('kit', o, 49, 8, 104 * v)

    def pauken(self, ab, takte, akk, v=100):
        for t in range(takte):
            w = next(a[2] for a in akk if a[0] <= (t * 8) % (akk[-1][0] + akk[-1][1]) < a[0] + a[1]); w += 12 if w < 38 else 0
            for s, x in ((0, 0), (3, -18), (4, -4), (7, -14)): self.note('pauke', ab + t * 8 + s, w, 2, v + x)

    def anlauf(self, bis, takte=2, v=100):     # riser + accelerating snare into bar `bis`
        self.note('zug', bis - takte * 8, 60, takte * 8, v)
        for i in range(takte * 8):
            self.note('kit', bis - takte * 8 + i, 38, 1, 40 + 70 * i / (takte * 8))
            if i >= takte * 8 - 8: self.note('kit', bis - takte * 8 + i + .5, 38, 1, 40 + 70 * i / (takte * 8))

    def refrain(self, ab, tr=0, art='treib', chor=False, gegen=False, v=104):   # the full hook, eight bars
        self.linie('lead', ab, HOOK, v, tr); self.linie('trompete', ab, HOOK, v, tr); self.linie('horn', ab, HOOK, v, tr - 12); self.linie('blech', ab, HOOK, v - 8, tr - 12)
        self.flaeche('pad', ab, HOOK_AKK, 84, tr); self.flaeche('streicher', ab, HOOK_AKK, 82, tr)
        self.bass(ab, HOOK_AKK, tr=tr); self.riff(ab, HOOK_AKK, tr=tr); self.schlagzeug(ab, 8, art)
        self.ostinato('staccato', ab, HOOK_AKK, 78, tr)
        if chor: self.linie('chor', ab, HOOK, 112, tr); self.linie('chor', ab, HOOK, 100, tr - 12)
        if gegen: self.linie('hoch', ab, GEGEN, 92, tr)


# ---------------------------------------------------------------- the pieces
def titel():
    p = Stueck('titel', 60, lufs=-14.5); b = 8
    for t in (0, 2): p.note('horn', t * b + 0, 57, 1, 84); p.note('horn', t * b + 1, 62, 6, 100)     # the siren call, alone
    p.note('horn', 3 * b, 60, 1, 88); p.note('horn', 3 * b + 1, 65, 6, 104)
    p.flaeche('pad', 0, [(0, 32, 38, (50, 57, 62))], 70); p.note('pauke', 0, 38, 4, 90); p.note('pauke', 16, 38, 4, 90)
    o = 4 * b                                                           # the hook, small: piano and whistle
    p.linie('klavier', o, HOOK, 96); p.linie('klavier', o, HOOK, 74, -12); p.linie('pfeif', o, HOOK, 88)
    p.flaeche('pad', o, HOOK_AKK, 76); p.bass(o, HOOK_AKK, 'lang', 84); p.ostinato('pizz', o, HOOK_AKK, 72)
    p.schlagzeug(o + 4 * b, 4, 'nur', .7); p.anlauf(o + 8 * b, 2)
    p.refrain(12 * b, art='halb'); p.refrain(20 * b, art='treib', chor=True, gegen=True)
    o = 28 * b                                                          # the city's song, everybody
    for i in (0, 32):
        p.linie('ooh' if i == 0 else 'chor', o + i, LIED, 108, -12); p.linie('horn', o + i, LIED, 86 + i // 3, -12)
        p.linie('glocken', o + i, LIED, 80); p.flaeche('streicher', o + i, LIED_AKK, 84); p.flaeche('pad', o + i, LIED_AKK, 80)
        p.bass(o + i, LIED_AKK, 'lang' if i == 0 else 'puls', 90)
    p.linie('trompete', o + 32, LIED, 88); p.schlagzeug(o + 32, 4, 'halb', .8)
    o = 36 * b                                                          # build on B major, up into E minor
    H = [(0, 32, 35, (59, 63, 66))]
    p.ostinato('staccato', o, H, 90); p.bass(o, H, 'achtel', 92); p.flaeche('pad', o, H, 84); p.pauken(o, 4, H, 92); p.anlauf(o + 32, 4, 115)
    for t in range(4): p.note('horn', o + t * b, 59, 1, 96); p.note('horn', o + t * b + 1, 63 + (t > 1) * 3, 6, 108)
    p.refrain(40 * b, 2, 'treib', chor=True, gegen=True, v=110); p.refrain(48 * b, 2, 'vier', chor=True, gegen=True, v=112)
    o = 56 * b
    p.note('kit', o, 49, 8, 118); p.note('pauke', o, 40, 8, 120); p.flaeche('chor', o, [(0, 14, 40, (52, 59, 64, 67))], 100)
    p.flaeche('pad', o, [(0, 14, 40, (52, 59, 64)), (16, 14, 33, (57, 61, 64))], 80); p.note('bass', o, 28, 8, 100)
    p.linie('klavier', o + 8, [(0, 71, 1), (1, 76, 6), (8, 69, 1), (9, 73, 6)], 84)
    return p


def _zupf(p, ab, akk, v=76, tr=0):
    for s, d, w, t in akk:
        fig = [w + 12, t[0], t[1], t[2], t[0] + 12, t[2], t[1], t[2]]
        for i in range(d): p.note('gitarre', ab + s + i, fig[i % 8] + tr, 2.5, v + (12 if i % 4 == 0 else 0))


def stadt():
    p = Stueck('stadt', 32, lufs=-19); L2 = LIED_AKK
    for t in (0, 16):
        for i in (0, 32):
            _zupf(p, t * 8 + i, L2); p.flaeche('pad', t * 8 + i, L2, 66); p.bass(t * 8 + i, L2, 'lang', 76)
        p.linie('pfeif', t * 8 + 32, LIED, 92); p.linie('glocken', t * 8 + 32, LIED, 62)
        o = (t + 8) * 8                                                 # the hero theme, relaxed, B minor / D major
        _zupf(p, o, HOOK_AKK, 74, -3); p.flaeche('pad', o, HOOK_AKK, 66, -3); p.bass(o, HOOK_AKK, 'puls', 74, -3)
        p.linie('klavier' if t == 0 else 'klar', o, HOOK, 88, -3); p.linie('kalimba', o, HOOK, 74, -3)
        for k in range(8):
            for s in (2, 6): p.note('tick', o + k * 8 + s, 60, 1, 84)
            p.note('kick', o + k * 8, 36, 1, 58); p.note('kick', o + k * 8 + 5, 36, 1, 44)
    p.linie('cello', 16 * 8 + 32, LIED, 74, -24); p.linie('hoch', 24 * 8, GEGEN, 62, -3)
    return p


def fest():                                                             # the whole city hums, every four bars, with the pause
    p = Stueck('fest', 16, lufs=-17)
    for r in range(4):
        o = r * 32
        p.linie('ooh', o, LIED, 112, -12); p.linie('chor', o, LIED, 70 + r * 12, -12); p.linie('chor', o, LIED, 60 + r * 8, -24)
        p.flaeche('streicher', o, LIED_AKK, 60 + r * 6); p.flaeche('pad', o, LIED_AKK, 64); p.bass(o, LIED_AKK, 'lang', 78); _zupf(p, o, LIED_AKK, 70)
        if r % 2: p.linie('glocken', o, LIED, 74)
        for k in range(4): p.note('kick', o + k * 8, 36, 1, 60); p.note('tick', o + k * 8 + 4, 60, 1, 90)
    return p


def gefahr():
    p = Stueck('gefahr', 32, lufs=-18)
    for r in range(4):
        o = r * 64
        p.bass(o, HOOK_AKK, 'achtel', 84); p.flaeche('streicher', o, HOOK_AKK, 60 + r % 2 * 14, -12)
        for i in range(64): p.note('tick', o + i, 60, 1, 100 if i % 4 == 0 else 58)
        for k in range(8): p.note('kick', o + k * 8, 36, 1, 82); p.note('kick', o + k * 8 + 3, 36, 1, 56)
        if r % 2 == 0:                                                  # only the beginning of the hook, waiting for the rest
            p.linie('posaune', o, [n for n in HOOK if n[0] < 8 or 32 <= n[0] < 40], 82, -12)
            p.linie('cello', o, [n for n in HOOK if 16 <= n[0] < 24], 92, -12)
        else:
            p.linie('horn', o, [n for n in HOOK if n[0] < 32], 80, -12); p.ostinato('pizz', o, HOOK_AKK, 78); p.pauken(o + 56, 1, [(0, 8, 38, ())], 84)
    return p


def kampf():
    p = Stueck('kampf', 32, lufs=-14.5)
    p.refrain(0)
    o = 64; p.bass(o, HOOK_AKK); p.riff(o, HOOK_AKK, 100); p.ostinato('staccato', o, HOOK_AKK, 98); p.ostinato('pluck', o, HOOK_AKK, 90, 12); p.schlagzeug(o, 8, 'treib')
    p.linie('posaune', o + 32, [n for n in HOOK if n[0] < 32], 98, -24); p.linie('horn', o + 32, [n for n in HOOK if n[0] < 32], 94, -12)
    p.refrain(128, chor=True, gegen=True)
    for i in (0, 32):                                                   # the Lichterlied in minor: what they fight for
        o = 192 + i
        p.linie('horn', o, LIED_M, 106, -12); p.linie('blech', o, LIED_M, 98, -12); p.linie('chor', o, LIED_M, 80 + i, -12)
        if i: p.linie('trompete', o, LIED_M, 96)
        p.flaeche('streicher', o, LIED_M_AKK, 84); p.flaeche('pad', o, LIED_M_AKK, 80); p.bass(o, LIED_M_AKK); p.ostinato('staccato', o, LIED_M_AKK, 88); p.pauken(o, 4, LIED_M_AKK, 90)
        p.schlagzeug(o, 4, 'halb' if i == 0 else 'treib')
    p.anlauf(256, 1)
    return p


def boss():
    p = Stueck('boss', 32, lufs=-14)
    R = [(0, 16, 38, (62, 65, 69)), (16, 16, 39, (63, 67, 70)), (32, 16, 38, (62, 65, 69)), (48, 8, 39, (63, 67, 70)), (56, 8, 33, (61, 64, 69))]
    p.bass(0, R, v=108); p.riff(0, R, 106); p.ostinato('staccato', 0, R, 98, 0, True); p.schlagzeug(0, 8, 'doppel'); p.pauken(0, 8, R, 108)
    for s, d, w, t in R:
        for a, l in ((0, 1), (1, 3), (8, 1), (9, 5)):
            if a < d:
                for n in t: p.note('chor', s + a, n, l, 116); p.note('posaune', s + a, n - 12, l, 104)
    def gross(o):
        p.refrain(o, art='doppel', chor=True, gegen=True, v=112); p.pauken(o, 8, HOOK_AKK, 106); p.ostinato('staccato', o, HOOK_AKK, 84, 12, True)
    gross(64)
    o = 128                                                             # KERN's version: minor, no pause, so it slips against the bar
    for i in (0, 30):
        p.linie('chor', o + i, KERN, 118, -12); p.linie('chor', o + i, KERN, 104, -24); p.linie('posaune', o + i, KERN, 108, -24); p.linie('lead', o + i, KERN, 84, -12)
    D = [(0, 64, 38, (62, 65, 69))]
    p.bass(o, D, v=106); p.pauken(o, 8, D, 104); p.schlagzeug(o, 4, 'halb'); p.schlagzeug(o + 32, 4, 'treib'); p.flaeche('streicher', o, D, 80, -12); p.anlauf(192, 2, 110)
    gross(192)
    return p


def _schluss(name, ab, takte):                                          # the end of the hook, landing on D major
    p = Stueck(name, takte + 2, False, -14.5); cut = lambda L: [(s - ab, *r) for s, *r in L if s >= ab]
    h = cut(HOOK)[:-1] + [(60 - ab, 74, 12)]
    for st, tr, v in (('lead', 0, 100), ('trompete', 0, 110), ('horn', -12, 110), ('chor', -12, 104)): p.linie(st, 0, h, v, tr)
    akk = cut(HOOK_AKK)[:-1] + [(60 - ab, 12, 38, (62, 66, 69, 74))]
    p.flaeche('streicher', 0, akk, 92); p.flaeche('pad', 0, akk, 84); p.bass(0, akk[:-1]); p.bass(0, akk[-1:], 'lang')
    p.riff(0, akk[:-1]); p.schlagzeug(0, takte - 1, 'treib')
    e = 60 - ab
    for n, st in ((49, 'kit'), (57, 'kit')): p.note(st, e, n, 12, 116)
    p.note('kick', e, 36, 1, 120); p.note('pauke', e, 38, 10, 120); p.flaeche('blech', 0, akk[-1:], 100)
    return p


STUECKE = {'titel': titel, 'stadt': stadt, 'fest': fest, 'gefahr': gefahr, 'kampf': kampf, 'boss': boss,
           'sieg': lambda: _schluss('sieg', 32, 4), 'geschafft': lambda: _schluss('geschafft', 48, 2)}


# ---------------------------------------------------------------- the sound
def saege(f, n, ph=0.0):                                                # band-limited saw (polyBLEP)
    dt = f / SR; p = (ph + dt * np.arange(n)) % 1.0; y = 2 * p - 1
    a = p < dt; x = p[a] / dt; y[a] -= x + x - x * x - 1
    b = p > 1 - dt; x = (p[b] - 1) / dt; y[b] -= x * x + x + x + 1
    return y


def huelle(n, an, ab):
    e = np.ones(n); a, r = min(n, int(an * SR)), min(n, int(ab * SR))
    e[:a] = np.linspace(0, 1, a); e[n - r:] *= np.linspace(1, 0, r) ** 1.5
    return e


def filt(x, f, art='low', o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x, axis=0)


def zufall(s, m, runde): return np.random.default_rng([int((s % runde) * 4), int(m)])   # the same in every pass: exact loop seams


def synth(name, ev, n, runde):
    y = np.zeros((n, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    for s, m, d, v in ev:
        i = int(round(s * STEP)); v = v / 100; rng = zufall(s, m, runde)
        if i >= n: continue
        def hin(x, pan=0.0):
            k = min(len(x), n - i); y[i:i + k, 0] += x[:k] * v * np.sqrt((1 - pan) / 2) * 1.414; y[i:i + k, 1] += x[:k] * v * np.sqrt((1 + pan) / 2) * 1.414
        if name in ('lead', 'pad'):
            lang = int(d * STEP * (.95 if name == 'lead' else 1.0) + (.08 if name == 'lead' else .25) * SR)
            e = huelle(lang, .008 if name == 'lead' else .12, .09 if name == 'lead' else .3)
            for det, pan in ((-14, -.8), (-8, .5), (-3, -.2), (3, .2), (8, -.5), (14, .8)): hin(saege(hz(m) * 2 ** (det / 1200), lang, rng.random()) * e / 3, pan)
        elif name == 'bass':
            lang = int(d * STEP + .04 * SR); t = np.arange(lang) / SR; x = saege(hz(m), lang) + saege(hz(m) * 1.006, lang, .3)
            lp = filt(x, 260); x = lp + (x - lp) * np.exp(-t / .07) * .55 + 1.1 * np.sin(2 * np.pi * hz(m) * t)
            hin(np.tanh(x * .8) * huelle(lang, .004, .04))
        elif name == 'pluck':
            lang = int(.35 * SR); t = np.arange(lang) / SR; x = saege(hz(m), lang) * np.exp(-t / .07); hin(x * huelle(lang, .003, .05))
        elif name == 'kick':
            lang = int(.32 * SR); t = np.arange(lang) / SR; f = 48 + 150 * np.exp(-t / .022)
            x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .11); x[:400] += rng.standard_normal(400) * .3 * np.linspace(1, 0, 400); hin(np.tanh(1.7 * x))
        elif name == 'snare':
            lang = int(.24 * SR); t = np.arange(lang) / SR; r = rng.standard_normal(lang); r = r - filt(r, 900)
            hin(r * .5 * np.exp(-t / .06) + np.sin(2 * np.pi * (185 + 60 * np.exp(-t / .01)) * t) * np.exp(-t / .05))
        elif name in ('hat', 'tick'):
            lang = int(.07 * SR); t = np.arange(lang) / SR; r = rng.standard_normal(lang)
            hin((r - filt(r, 7000)) * np.exp(-t / .018) if name == 'hat' else filt(r, [3800, 5600], 'band') * np.exp(-t / .008) * 2.4)
        elif name == 'zug':
            lang = int(d * STEP); t = np.linspace(0, 1, lang); r = rng.standard_normal(lang); hin(((r - filt(r, 2500)) * t ** 2.2 + .3 * saege(180, lang) * t ** 3) * huelle(lang, .1, .02))
    if name == 'lead': y = filt(y, 5200, o=1)
    if name == 'pad': y = filt(y, 1700)
    return y


def sampler(name, prog, ev, n, tmp, runde):                               # one MIDI file per voice through fluidsynth
    f = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=400000))
    drum = isinstance(prog, str); ch = 9 if drum else 0
    tr.append(mido.Message('program_change', channel=ch, program=int(prog.split(':')[1]) if drum else prog))
    al = []
    for s, m, d, v in ev:
        z = zufall(s, m, runde).normal(0, 1, 2); a = max(0, int(round(s * 240 + z[0]))); v = int(np.clip(v + 4 * z[1], 1, 127))
        al += [(a, 1, m, v), (a + max(20, int(d * 240) - 12), 0, m, 0)]
    al.sort(key=lambda e: (e[0], e[1])); t = 0
    for a, an, m, v in al: tr.append(mido.Message('note_on' if an else 'note_off', channel=ch, note=int(m), velocity=v, time=a - t)); t = a
    mid, wav = f'{tmp}/{name}.mid', f'{tmp}/{name}.raw'; f.save(mid)
    subprocess.run(['fluidsynth', '-ni', '-q', '-o', 'synth.dynamic-sample-loading=1', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-T', 'raw', '-O', 'float', '-F', wav, SF, mid], check=True, capture_output=True)
    x = np.fromfile(wav, np.float32).reshape(-1, 2).astype(float); y = np.zeros((n, 2)); k = min(n, len(x)); y[:k] = x[:k]
    if name.startswith('verzerrt'): y = filt(np.tanh(y * 5) * .4, [110, 4200], 'band', 1)
    return y


def lufs(datei):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', datei, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.rsplit('I:', 1)[1].split()[0])


def schreibe(x, datei, extra=()):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *extra, datei], input=x.astype(np.float32).tobytes(), check=True)


def begrenze(x, decke=.89):                                             # look-ahead limiter
    p = maximum_filter1d(np.abs(x).max(1), 441); g = np.minimum(1, decke / np.maximum(p, 1e-9)); return x * uniform_filter1d(g, 441)[:, None]


def rendere(arg):
    name, ziel = arg; p = STUECKE[name](); rng = np.random.default_rng(9)
    L = p.n * STEP; durch = 2 if p.schleife else 1; n = L * durch + int((.5 if p.schleife else 1.5) * SR)
    mix = np.zeros((n, 2)); hall = np.zeros((n, 2)); duck = np.zeros(n)
    form = np.exp(-np.arange(int(.2 * SR)) / SR / .06)
    for s, *_ in p.ev.get('kick', []):
        for d in range(durch + 1):
            i = int((s + d * p.n) * STEP); k = min(len(form), n - i)
            if k > 0: duck[i:i + k] = np.maximum(duck[i:i + k], form[:k])
    with tempfile.TemporaryDirectory() as tmp:
        for st, ev in p.ev.items():
            prog, laut, pan, send, weg = STIMMEN[st]
            alle = [(s + d * p.n, m, l, v) for d in range(durch + (1 if p.schleife else 0)) for s, m, l, v in ev if (s + d * p.n) * STEP < n]
            y = synth(st, alle, n, p.n) if prog == 'synth' else sampler(st, prog, alle, n, tmp, p.n)
            if st not in ('kick', 'bass', 'pauke', 'kit', 'orch', 'cello', 'posaune'): y -= filt(y, 130)
            y = pegel(y, st, ev, laut) * np.array([min(1, 1 - pan), min(1, 1 + pan)]) * (1 - weg * duck)[:, None]
            mix += y; hall += y * send
        t = np.arange(int(2.2 * SR)) / SR; imp = rng.standard_normal((len(t), 2)) * np.exp(-t / .42)[:, None]; imp = filt(imp, 5200, o=1); imp -= filt(imp, 220); imp[:int(.018 * SR)] = 0
        imp /= np.sqrt((imp ** 2).sum(0)); mix += fftconvolve(hall, imp, axes=0)[:n] * .9
        mix = mix - filt(mix, 28) - .3 * filt(mix, 110, o=1); mix += .25 * (mix - filt(mix, 6000, o=1))
        r = int(RAND * SR)
        x = mix[L - r:2 * L + r] if p.schleife else mix * np.minimum(1, (n - np.arange(n)) / SR)[:, None]
        x = x / np.abs(x).max()
        for _ in range(3):
            schreibe(x, f'{tmp}/m.wav', ('-c:a', 'pcm_f32le')); x = begrenze(np.tanh(x * 10 ** ((p.lufs - lufs(f'{tmp}/m.wav')) / 20) * .9) / .9)
    os.makedirs(ziel, exist_ok=True); aus = f'{ziel}/{name}.mp3'
    schreibe(x, aus, ('-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1'))
    return f'{name:10s} {len(x) / SR:6.1f} s  {lufs(aus):6.1f} LUFS  Spitze {np.abs(x).max():.2f}  {os.path.getsize(aus) / 1e6:.2f} MB'


if __name__ == '__main__':
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'musik')
    with ProcessPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as ex:
        for z in ex.map(rendere, [(n, ziel) for n in (sys.argv[2:] or STUECKE)]): print(z, flush=True)
