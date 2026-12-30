"""The sound of PANTHEON's music (used by musik.py): synths, firehouse tools as percussion, a sampler (fluidsynth), mix helpers."""
import os, subprocess
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import mido
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 44100
SF = '/usr/share/sounds/sf3/MuseScore_General.sf3'

# name: (GM program, 'drum:<kit>' or 'synth', level in dB, pan, reverb send, ducked by the kick of the same track)
# level = RMS while the voice sounds. Voices in SPITZE are levelled by their peak instead.
STIMMEN = {
    'klavier': (0, -20, -.1, .30, 0), 'altklavier': (0, -20, -.05, .35, 0), 'epiano': (4, -24, .1, .25, .1), 'clavi': (7, -26, -.35, .12, 0),
    'wah': (28, -26, .4, .12, 0), 'glocken': (9, -27, .3, .45, 0), 'pizz': (45, -26, -.35, .3, 0),
    'streicher': (48, -27, -.2, .35, .15), 'staccato': (48, -27, .3, .25, 0), 'hoch': (48, -26, .25, .45, 0), 'cello': (42, -24, .15, .3, 0),
    'horn': (60, -23, -.2, .4, 0), 'trompete': (56, -21, .15, .25, 0), 'dumpf': (59, -23, .2, .35, 0), 'posaune': (57, -23, .1, .3, 0),
    'blech': (61, -24, 0, .3, 0), 'chor': (52, -23, 0, .5, 0), 'verzerrt': (30, -27, -.45, .1, 0), 'verzerrt2': (29, -27, .45, .1, 0),
    'pauke': (47, -21, 0, .35, 0), 'kit': ('drum:16', -21, 0, .10, 0), 'besen': ('drum:40', -31, .1, .2, 0), 'kontra': (32, -24, 0, .1, 0), 'fbass': (33, -21, 0, .02, .2),
    'lead': ('synth', -22, 0, .28, .15), 'pad': ('synth', -30, 0, .4, .2), 'bass': ('synth', -21, 0, 0, .3), 'pluck': ('synth', -26, .2, .3, 0),
    'kick': ('synth', -2, 0, .02, 0), 'snare': ('synth', -5, 0, .16, 0), 'hat': ('synth', -17, .2, .04, 0), 'tick': ('synth', -18, -.3, .15, 0),
    'karabiner': ('synth', -13, -.4, .15, 0), 'spind': ('synth', -8, .3, .22, 0), 'axtklirr': ('synth', -13, .45, .3, 0), 'ventil': ('synth', -15, -.25, .2, 0),
    'tor': ('synth', -13, 0, .25, 0), 'gleis': ('synth', -8, .15, .35, 0), 'schrott': ('synth', -7, -.1, .35, 0),
    'zug': ('synth', -31, 0, .35, 0), 'knister': ('synth', -20, 0, 0, 0), 'ferne': ('synth', -33, 0, .3, 0),
}
SPITZE = ('kick', 'snare', 'hat', 'tick', 'karabiner', 'spind', 'axtklirr', 'ventil', 'tor', 'gleis', 'schrott', 'knister')
TIEF = ('kick', 'bass', 'fbass', 'kontra', 'pauke', 'kit', 'cello', 'posaune', 'gleis', 'schrott', 'spind', 'tor', 'ferne')   # keep their low end


def pegel(y, st, ev, laut):                                             # brings a voice to its level (full velocity = 100)
    if st in SPITZE: return y * 10 ** (laut / 20) / max(np.abs(y).max(), 1e-9) * min(1, max(e[3] for e in ev) / 110)
    e = (y[:len(y) // 2048 * 2048] ** 2).mean(1).reshape(-1, 2048).mean(1); an = e[e > e.max() * .01]
    return y * 10 ** (laut / 20) / np.sqrt(an.mean()) * min(1.1, np.mean([x[3] for x in ev]) / 95)


# ---------------------------------------------------------------- tools and the train as percussion
def _ring(rng, fs, dauer, n):                                           # struck metal: inharmonic partials
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * (1 + .004 * rng.normal()) * t + rng.random() * 6) * np.exp(-t / (dauer / (1 + i * .5))) / (1 + i * .35) for i, f in enumerate(fs))


def _rausch(rng, n, band, dauer):
    return filt(rng.standard_normal(n), band, 'band') * np.exp(-np.arange(n) / SR / dauer)


def _karabiner(rng, v):                                                 # snap hook: two clicks, the second one locks
    n = int(.16 * SR); y = np.zeros(n)
    for ab, l in ((0, .6), (.032, 1)):
        i = int(ab * SR); y[i:] += l * (_ring(rng, (3150, 4720, 6900), .018, n - i) + .8 * _rausch(rng, n - i, [2500, 9000], .004))
    return y


def _spind(rng, v):                                                     # locker door: thump and thin sheet metal
    n = int(.4 * SR); return 1.3 * _ring(rng, (92, 148), .06, n) + .5 * _ring(rng, (410, 733, 1180, 1660), .07, n) + _rausch(rng, n, [300, 3000], .02)


def _axtklirr(rng, v): n = int(.7 * SR); return _ring(rng, (1240, 2130, 3370, 4810, 6200), .2, n) + .7 * _rausch(rng, n, [2000, 8000], .006)


def _ventil(rng, v):                                                    # pressure valve
    n = int(.34 * SR); t = np.arange(n) / SR; return filt(rng.standard_normal(n), [3000, 11000], 'band') * np.minimum(1, t / .012) * np.exp(-t / .085)


def _tor(rng, v):                                                       # garage door: slats rattling, getting faster
    n = int(2.1 * SR); y = np.zeros(n); t = 0.0
    while t < 1.9:
        i = int(t * SR); m = min(n - i, 5000); y[i:i + m] += (.35 + t / 3) * (_ring(rng, (170, 390, 820), .02, m) + .6 * _rausch(rng, m, [500, 4000], .012)); t += .13 - .045 * t
    return y


def _gleis(rng, v):                                                     # one wheel over a rail joint
    n = int(.3 * SR); return 1.2 * _ring(rng, (74, 121), .07, n) + .35 * _ring(rng, (540, 912, 1490), .05, n) + .5 * _rausch(rng, n, [200, 1800], .025)


def _schrott(rng, v): n = int(.9 * SR); return 1.4 * _ring(rng, (58, 87), .16, n) + .5 * _ring(rng, (230, 377, 641, 1013, 1630), .22, n) + _rausch(rng, n, [150, 2500], .05)


WERKZEUG = {'karabiner': _karabiner, 'spind': _spind, 'axtklirr': _axtklirr, 'ventil': _ventil, 'tor': _tor, 'gleis': _gleis, 'schrott': _schrott}


def knistern(n, rng, dichte=9):                                         # vinyl: sparse pops over a thin hiss
    y = np.zeros((n, 2)); k = rng.poisson(dichte * n / SR)
    for i, l, p in zip(rng.integers(0, n - 60, k), rng.random(k) ** 3, rng.random(k)): y[i:i + 60] += (l * np.exp(-np.arange(60) / 9) * rng.choice((-1, 1)))[:, None] * np.array([p, 1 - p])
    return y + .012 * filt(rng.standard_normal((n, 2)), [1500, 9000], 'band')


def ferne(n, rng):                                                      # the city far away: traffic rumble that swells and falls
    y = filt(rng.standard_normal((n, 2)), [70, 480], 'band', 1); w = np.interp(np.arange(n), np.linspace(0, n, 12), .5 + rng.random(12)); return y * w[:, None]


def verstimmt(ev, n, STEP):
    y = np.zeros(n)
    for s, m, d, v in ev:
        i = int(s * STEP); k = min(n - i, int(1.4 * SR))
        if k > 0: t = np.arange(k) / SR; f = 440 * 2 ** ((m - 69 + .17) / 12); y[i:i + k] += v / 100 * (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * 1.001 * t)) * np.exp(-t / .5) * np.minimum(1, t / .003)
    return y / max(np.abs(y).max(), 1e-9)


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


def zufall(s, m, runde): return np.random.default_rng([int(round((s % runde) * 16)), int(m)])   # the same in every pass: exact loop seams


def synth(name, ev, n, runde, STEP):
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
        elif name in WERKZEUG: hin(WERKZEUG[name](rng, v))
        elif name == 'zug':
            lang = int(d * STEP); t = np.linspace(0, 1, lang); r = rng.standard_normal(lang); hin(((r - filt(r, 2500)) * t ** 2.2 + .3 * saege(180, lang) * t ** 3) * huelle(lang, .1, .02))
    if name == 'knister': return knistern(n, np.random.default_rng(3))
    if name == 'ferne': return ferne(n, np.random.default_rng(5))
    if name == 'lead': y = filt(y, 5200, o=1)
    if name == 'pad': y = filt(y, 1700)
    return y


def sampler(name, prog, ev, n, tmp, runde, STEP):                               # one MIDI file per voice through fluidsynth
    f = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=round(2e6 * STEP / SR)))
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
    if name == 'altklavier':                                            # an old piano: a second, detuned string set and a slow wobble
        t = np.arange(n); y = .75 * y + .6 * np.stack([np.interp(t + 30 * np.sin(2 * np.pi * .45 * t / SR), t, y[:, c]) for c in (0, 1)], 1)
        y += .35 * np.stack([verstimmt(ev, n, STEP)] * 2, 1) * np.abs(y).max()
    if name == 'epiano': y *= 1 + .25 * np.sin(2 * np.pi * 4.6 * np.arange(n) / SR)[:, None] * np.array([1, -1])
    if name.startswith('verzerrt'): y = filt(np.tanh(y * 5) * .4, [110, 4200], 'band', 1)
    return y


def lufs(datei):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', datei, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.rsplit('I:', 1)[1].split()[0])


def schreibe(x, datei, extra=()):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *extra, datei], input=x.astype(np.float32).tobytes(), check=True)


def begrenze(x, decke=.89):                                             # look-ahead limiter
    p = maximum_filter1d(np.abs(x).max(1), 441); g = np.minimum(1, decke / np.maximum(p, 1e-9)); return x * uniform_filter1d(g, 441)[:, None]


def spur(ev, n, runde, step, tmp, rng, kennung=''):                       # mixes one group of voices {name: events}, dry + reverb
    mix = np.zeros((n, 2)); hall = np.zeros((n, 2)); duck = np.zeros(n); form = np.exp(-np.arange(int(.2 * SR)) / SR / .06)
    for s, *_ in ev.get('kick', []):
        i = int(s * step); k = min(len(form), n - i)
        if k > 0: duck[i:i + k] = np.maximum(duck[i:i + k], form[:k])
    for st, al in ev.items():
        prog, laut, pan, send, weg = STIMMEN[st]
        al = [e for e in al if e[0] * step < n]
        if not al: continue
        y = synth(st, al, n, runde, step) if prog == 'synth' else sampler(st, prog, al, n, tmp, runde, step)
        if st not in TIEF: y -= filt(y, 130)
        y = pegel(y, st, al, laut) * np.array([min(1, 1 - pan), min(1, 1 + pan)]) * (1 - weg * duck)[:, None]; mix += y; hall += y * send
    t = np.arange(int(2.0 * SR)) / SR; imp = np.random.default_rng(9).standard_normal((len(t), 2)) * np.exp(-t / .38)[:, None]
    imp = filt(imp, 5200, o=1); imp -= filt(imp, 220); imp[:int(.018 * SR)] = 0; imp /= np.sqrt((imp ** 2).sum(0))
    mix += fftconvolve(hall, imp, axes=0)[:n] * .9; mix = mix - filt(mix, 28) - .3 * filt(mix, 110, o=1)
    return mix + .25 * (mix - filt(mix, 6000, o=1))
