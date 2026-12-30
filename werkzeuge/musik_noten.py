"""The notes PANTHEON's pieces share: the signature, its chords, and a sketch pad (Spur) with the figures of the band.
One step = an eighth note, 8 steps a bar, sixteenths swing a little."""
SWING = .08                         # how late the off sixteenth comes (steps)

# The signature is one shape: a rising fourth, short-LONG-short-LONG, then the same again from C. It returns in every piece.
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
SIRENE = [(0, 1), (1, 3), (4, 1), (5, 3)]                               # short LONG short LONG


def bis(noten, ab, ende): return [(s - ab, n, d) for s, n, d in noten if ab <= s < ende]
def takte(akk, ab, ende): return [(s - ab, d, w, t) for s, d, w, t in akk if ab <= s < ende]


class Spur:                                                             # a set of voices: {name: [(step, note, steps, velocity[, articulation])]}
    def __init__(self): self.ev = {}

    def note(self, st, s, n, d, v=96, art=''):
        if abs(s % 1 - .5) < 1e-6: s += SWING
        self.ev.setdefault(st, []).append((s, n, d, min(127, v), art))

    def linie(self, st, ab, noten, v=100, tr=0, bogen=True):            # a melody: it breathes. The top of a phrase is stronger, tied notes get no new attack
        hoch = max(n for _, n, _ in noten); ende = None
        for s, n, d in noten:
            self.note(st, ab + s, n + tr, d * (.98 if bogen else .8), v + (6 if d >= 3 else -6) - .9 * (hoch - n), 'eng' if bogen and ende == s and d < 3 else ''); ende = s + d

    def flaeche(self, st, ab, akk, v=80, tr=0, toene=None):
        for s, d, _, t in akk:
            for n in t[:toene]: self.note(st, ab + s, n + tr, d, v)

    def schlag(self, st, ab, takte, muster, n=60, v=100, je=1, d=1):    # percussion: [(step, strength 0..1)] every `je` bars
        for t in range(0, takte, je):
            for s, x in muster:
                if t * 8 + s < takte * 8: self.note(st, ab + t * 8 + s, n, d, v * x)

    def wurzel(self, st, ab, akk, muster, v=100, tr=0):                 # bass: [(step in the bar, semitones above the root, steps, strength)]
        for s, d, w, _ in akk:
            for a, i, l, x in muster:
                if a < d: self.note(st, ab + s + a, w + i + tr, min(l, d - a), v * x)

    def griffe(self, st, ab, akk, muster, v=100, tr=0, art=''):         # chords: [(step in the bar, steps, strength)]
        for s, d, _, t in akk:
            for a, l, x in muster:
                if a < d:
                    for i, n in enumerate(t): self.note(st, ab + s + a + .02 * i, n + tr, min(l, d - a), v * x, art)

    def lauf(self, st, ab, akk, v=90, tr=0, teil=.5, fig=(0, 1, 2, 3, 4, 3, 2, 1)):    # running figures through the chord
        for s, d, _, t in akk:
            q = [*t[:3], t[0] + 12, t[1] + 12, t[2] + 12]
            for i in range(int(d / teil)): self.note(st, ab + s + i * teil, q[fig[i % len(fig)]] + tr, teil * .85, v * (1.08 if i % 4 == 0 else .82 + .06 * (i % 3)))

    def pauken(self, ab, n, akk, v=100):
        laenge = akk[-1][0] + akk[-1][1]
        for t in range(n):
            w = next(a[2] for a in akk if a[0] <= (t * 8) % laenge < a[0] + a[1]); w += 12 if w < 38 else 0
            for s, x in ((0, 0), (3, -24), (4, -8), (7, -20), (7.5, -14)): self.note('pauke', ab + t * 8 + s, w, 2, v + x)

    def wand(self, ab, akk, rhythmus, v=100, tr=0):                     # the wall of guitars: power chords, two takes
        for s, d, w, _ in akk:
            for a, l in rhythmus:
                if a < d:
                    for st in ('wandL', 'wandR'):
                        for n in (w, w + 7, w + 12): self.note(st, ab + s + a, n + (12 if w < 40 else 0) + tr, min(l, d - a) * .92, v)

    def wirbel(self, ab, dauer, v0=30, v1=100, st='geist', n=38, teil=.25):   # a roll that a drummer could play: hands alternate, it swells
        k = int(dauer / teil)
        for i in range(k): u = i / k; self.note(st, ab + i * teil + 1e-4, n, .2, (v0 + (v1 - v0) * u ** 1.6) * (1 if i % 2 == 0 else .84) * (1.1 if i % 4 == 0 else 1))


# ---------------------------------------------------------------- the drummer. Two bars each: (step, strength)
BEATS = {
    'hop': dict(kick=[(0, 1), (3, .82), (5, .95), (8, 1), (9.5, .6), (11, .88), (13, .95), (15.5, .5)], snare=[(2, 1), (6, 1), (10, 1), (14, 1)],
                geist=[(1.5, .34), (3.5, .4), (7.5, .5), (8.5, .28), (11.5, .42), (12.5, .3), (15, .52)], offen=[7, 15.5]),
    'bruch': dict(kick=[(0, 1), (1, .85), (4.5, .7), (5, .95), (8, 1), (9, .8), (11.5, .75), (13, 1)], snare=[(2, 1), (6, 1), (10, 1), (14, 1), (7.5, .62), (15.5, .7)],
                  geist=[(.5, .3), (3, .42), (3.5, .5), (6.5, .3), (8.5, .3), (10.5, .34), (11, .46), (12.5, .4), (15, .55)], offen=[3.5, 13.5]),
    'renn': dict(kick=[(0, 1), (1.5, .8), (3, .85), (4.5, .75), (5, .95), (8, 1), (9.5, .8), (10.5, .7), (11, .9), (13, 1), (14.5, .8)], snare=[(2, 1), (6, 1), (10, 1), (14, 1), (3.5, .6), (7.5, .66), (15, .7), (15.5, .85)],
                 geist=[(1, .4), (2.5, .35), (4, .4), (6.5, .4), (8.5, .4), (11.5, .5), (12.5, .45), (13.5, .4)], offen=[1, 5, 9, 13]),
}


def trommler(p, ab, n, art='hop', v=1.0, hut=True, fuell=()):           # fuell: bars that end with a fill
    B = BEATS[art]
    for t in range(0, n, 2):
        for st, note, laut in (('kick', 36, 100), ('snare', 38, 100), ('geist', 38, 100)):
            for s, x in B[st]:
                takt = t + int(s // 8)
                if takt < n and not (takt in fuell and s % 8 >= 6 and st != 'kick'): p.note(st, ab + t * 8 + s, note, 1, laut * x * v)
        for i in range(32):
            s = i / 2; takt = t + int(s // 8)
            if hut and takt < n and not (takt in fuell and s % 8 >= 6):
                if s in B['offen']: p.note('hut', ab + t * 8 + s, 46, 1, 84 * v)
                elif i % 2 == 0 or (i * 7) % 5 < 3: p.note('hut', ab + t * 8 + s, 42, 1, (98 if i % 4 == 0 else 80 if i % 2 == 0 else 50 + (i * 5) % 14) * v)
    for f in fuell:                                                     # around the drums
        for i, (s, st, m, x) in enumerate((((6, 'snare', 38, .8), (6.5, 'toms', 50, .8), (7, 'toms', 47, .9), (7.5, 'toms', 43, 1)) if f % 8 != 7 else ((6, 'snare', 38, .85), (6.25, 'geist', 38, .6), (6.5, 'snare', 38, .8), (6.75, 'toms', 50, .8), (7, 'toms', 48, .9), (7.25, 'toms', 45, .9), (7.5, 'toms', 43, 1), (7.75, 'toms', 41, 1)))): p.note(st, ab + f * 8 + s, m, 1, 100 * x * v)


def kicks(p): return sorted(e[0] for e in p.ev.get('kick', []))
