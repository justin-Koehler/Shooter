"""The sound of PANTHEON's music (used by musik.py): voices, amplifier, rooms, group busses, loudness. Recordings: musik_instrumente.py."""
import os, subprocess
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import mido
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, resample_poly, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from musik_instrumente import SR, dehne, filt, flaeche, instrument

SF = {'m': '/usr/share/sounds/sf3/MuseScore_General.sf3', 'f': '/usr/share/sounds/sf2/FluidR3_GM.sf2'}   # both MIT
if not os.path.exists(SF['f']): SF['f'] = SF['m']

# name: (source, level dB, pan, room send, hall send, group, options). Sources: a recorded instrument, 'gm:<font><program>' or 'synth'.
# options: sp = players of the section, br = how wide they sit, spaet = ms behind the beat, um = octave shift
STIMMEN = {
    # keys and colour
    'altklavier': ('gm:m0', -15, -.05, .1, .35, 'tasten', {}), 'klavier': ('gm:m0', -15, -.1, .1, .3, 'tasten', {}), 'epiano': ('gm:m4', -23, .1, .2, .12, 'tasten', {}),
    'chor': ('gm:m52', -21, 0, 0, .8, 'chor', {}), 'chor2': ('gm:f52', -22, 0, 0, .8, 'chor', {}), 'glocken': ('gm:m9', -26, .3, 0, .6, 'tasten', {}), 'dumpf': ('gm:m59', -20, .2, .15, .35, 'tasten', {}),
    # First Response: a steel-string acoustic guitar and a plucked upright bass
    'akustik': ('gm:m25', -16, -.25, .16, .2, 'tasten', {}), 'zupfbass': ('gm:m32', -13, .05, .05, .08, 'bass', {}),
    # guitars: chops, palm mutes, distorted (left and right are two different takes), one singing string
    'funk': ('gm:m27', -15, .45, .12, .05, 'gitarre', {}), 'stopp': ('gm:m28', -23, -.35, .1, .03, 'gitarre', {}), 'stoppR': ('gm:f28', -25, .5, .1, .03, 'gitarre', {}),
    'wandL': ('gm:m27', -17, -.75, .1, .08, 'gitarre', {}), 'wandR': ('gm:f27', -17, .75, .1, .08, 'gitarre', {}), 'saite': ('gm:m27', -22, -.15, .1, .45, 'gitarre', {}),
    # orchestra
    'horn': ('horn', -16, -.3, .1, .38, 'blech', {'sp': 3, 'br': .3}), 'posaune': ('posaune', -17, .3, .12, .3, 'blech', {'sp': 2, 'br': .25}), 'tuba': ('tuba', -21, .15, .05, .3, 'blech', {}),
    'trompete': ('trompete', -18, .12, .14, .26, 'blech', {'sp': 3, 'br': .3}), 'trompgm': ('gm:m56', -17, .1, .1, .3, 'blech', {}),
    'geigen': ('geigen', -15, -.45, .05, .42, 'streicher', {'sp': 2, 'br': .3}), 'bratschen': ('bratschen', -20, .15, .05, .4, 'streicher', {'sp': 2, 'br': .2}),
    'celli': ('celli', -17, .4, .05, .36, 'streicher', {'sp': 2, 'br': .15}), 'baesse': ('baesse', -22, .3, 0, .25, 'streicher', {}), 'spicc': ('cellikurz', -18, .35, .12, .25, 'streicher', {'sp': 2, 'br': .3}),
    'schnell': ('geigen', -11, -.4, .12, .26, 'streicher', {'sp': 2, 'br': .4}), 'pauke': ('pauke', -17, 0, .1, .35, 'gross', {}), 'gran': ('gran', -1, 0, .1, .35, 'gross', {}),
    'becken': ('becken', -6, .1, .05, .25, 'gross', {}),
    # drums
    'kick': ('synth', -7, 0, .04, 0, 'schlag', {}), 'snare': ('synth', -2, .03, .2, .03, 'schlag', {'spaet': 7}), 'geist': ('kit', -6, .05, .25, 0, 'schlag', {'spaet': 5}),
    'hut': ('kit', -10, .3, .08, 0, 'schlag', {'spaet': 3}), 'toms': ('kit', -6, 0, .3, .05, 'schlag', {}), 'crash': ('kit', -9, -.35, .15, .1, 'schlag', {}), 'ekick': ('hop', -6, 0, 0, 0, 'schlag', {}), 'esnare': ('hop', -8, -.1, .15, .05, 'schlag', {}),
    # bass
    'fbass': ('ebass', -11, 0, .02, 0, 'bass', {}), 'tief': ('synth', -15, 0, 0, 0, 'sub', {}), 'wucht': ('synth', -18, 0, 0, 0, 'bass', {}),
    # electronics
    'impuls': ('synth', -24, .3, .15, .2, 'synth', {}), 'pad': ('synth', -30, 0, 0, .5, 'synth', {}), 'saege': ('synth', -24, 0, .1, .25, 'synth', {}), 'sirene': ('synth', -30, -.2, 0, .7, 'synth', {}), 'zelle': ('synth', -25, .35, .15, .35, 'synth', {}),
    # fire station, city, effects
    'wache': ('wache', -3, 0, .22, .06, 'wache', {'br': .5}), 'effekt': ('effekt', -8, 0, .1, .2, 'frei', {'br': .4}), 'ventil': ('synth', -9, -.25, .2, .05, 'wache', {}), 'atem': ('synth', -30, .1, .1, 0, 'wache', {}),
    'tor': ('synth', -9, 0, .25, .1, 'wache', {}), 'gleis': ('synth', -8, .15, .3, .15, 'wache', {}), 'schrott': ('synth', -8, -.1, .3, .2, 'wache', {}), 'zug': ('synth', -29, 0, 0, .3, 'frei', {}), 'anstieg': ('synth', -24, 0, 0, .3, 'frei', {}), 'grollen': ('synth', -16, 0, 0, .2, 'frei', {}),
    'stadt': ('traffic', -33, 0, 0, 0, 'frei', {}), 'feuer': ('campfire', -36, 0, .05, 0, 'frei', {}), 'knister': ('synth', -15, 0, 0, 0, 'frei', {}),
}
# Justin, 30.12.: Verkehrsrauschen, Lagerfeuer und Schallplattenknistern klingen wie Regen. Sie bleiben in den Noten, klingen aber nicht.
STUMM = ('stadt', 'feuer', 'knister')
SPITZE = ('kick', 'snare', 'ventil', 'tor', 'gleis', 'schrott', 'knister')      # levelled by their peak, other synths by RMS
# low cut per group in Hz: room for kick and bass
SCHNITT = {'tasten': 130, 'gitarre': 110, 'blech': 70, 'streicher': 60, 'chor': 160, 'synth': 160, 'wache': 60, 'schlag': 30, 'bass': 45, 'sub': 28, 'gross': 32, 'frei': 30}


# ---------------------------------------------------------------- tools
def huelle(n, an, ab):
    e = np.ones(n); a, r = min(n, int(an * SR)), min(n, int(ab * SR)); e[:a] = np.linspace(0, 1, a); e[n - r:] *= np.linspace(1, 0, r) ** 1.5; return e


def glocke(x, f, db, q=.8):                                             # one bell of an equaliser
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / q; c = -2 * np.cos(w); a0 = 1 + al / A
    return lfilter(np.array([1 + al * A, c, 1 - al * A]) / a0, np.array([1, c / a0, (1 - al / A) / a0]), x, axis=0)


def hell(x, f, db): return x + (10 ** (db / 20) - 1) * (x - filt(x, f, o=1))      # treble shelf
def schmal(x, f=200): m = x.mean(1, keepdims=True); s = x - m; return m + s - filt(s, f)      # lows in the middle


def saettige(x, k): y = resample_poly(x, 2, 1, axis=0); return resample_poly(np.tanh(y * k + .08) - np.tanh(.08), 1, 2, axis=0)[:len(x)] / k   # tape: rounder peaks, warm overtones


def presse(x, schwelle, mass, hz=18):                                   # compressor: threshold in dB, ratio
    e = np.sqrt(np.maximum(sosfilt(butter(1, hz, fs=SR, output='sos'), (x ** 2).mean(1)), 1e-12)); d = 20 * np.log10(e) - schwelle; return x * 10 ** (-np.maximum(d, 0) * (1 - 1 / mass) / 20)[:, None]


def verstaerker(x, gas):                                                # guitar amplifier: drive into two stages, then the speaker box
    x = x - filt(x, 140, o=1); x = glocke(x, 750, 5); y = resample_poly(x / .1, 4, 1, axis=0) * gas; y = np.tanh(y + .15) - np.tanh(.15); y = np.tanh(1.6 * y); y = resample_poly(y, 1, 4, axis=0)[:len(x)]
    y = glocke(glocke(glocke(y, 115, 3), 420, -4), 2700, 5, 1.1); return filt(y - filt(y, 80), 5200, o=4) * .35


def raum(t60, hoehen, vor, saat, frueh):                                # a room: early reflections, then a tail that loses its highs first
    rng = np.random.default_rng(saat); n = int(t60 * 1.25 * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for lo, hi, f in ((150, 500, 1), (500, 2000, .9), (2000, 6000, hoehen), (6000, 12000, hoehen * .6)): y += filt(rng.standard_normal((n, 2)), [lo, hi], 'band') * np.exp(-6.9 * t / (t60 * f))[:, None]
    y *= np.minimum(1, t / .03)[:, None]; y /= np.sqrt((y ** 2).sum(0)); aus = np.zeros((n + int(vor * SR), 2)); aus[-n:] = y
    for _ in range(frueh): aus[int((vor * .4 + rng.random() * .06) * SR), rng.integers(2)] += .22 * rng.choice((-1, 1)) * rng.random()
    return aus


RAEUME = {'nah': raum(.55, .7, .004, 1, 12), 'saal': raum(2.5, .55, .028, 2, 8)}


# ---------------------------------------------------------------- synthesised voices
def saege(f, n, ph=0.0):                                                # band-limited saw (polyBLEP), f may move
    dt = np.broadcast_to(f / SR, n); p = (ph + np.cumsum(dt)) % 1.0; y = 2 * p - 1; a = p < dt; x = p[a] / dt[a]; y[a] -= x + x - x * x - 1
    b = p > 1 - dt; x = (p[b] - 1) / dt[b]; y[b] -= x * x + x + x + 1; return y


def _ring(rng, fs, dauer, n):                                           # struck metal: inharmonic partials
    t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * (1 + .004 * rng.normal()) * t + rng.random() * 6) * np.exp(-t / (dauer / (1 + i * .5))) / (1 + i * .35) for i, f in enumerate(fs))


def _rausch(rng, n, band, dauer): return filt(rng.standard_normal(n), band, 'band') * np.exp(-np.arange(n) / SR / dauer)


def _ventil(rng, d): n = int(max(.3, d) * SR); t = np.arange(n) / SR; return filt(rng.standard_normal(n), [2600, 11000], 'band') * np.minimum(1, t / .012) * np.exp(-t / max(.075, d * .4))   # pressure valve


def _tor(rng, d):                                                       # garage door: slats rattling, getting faster
    n = int(2.1 * SR); y = np.zeros(n); t = 0.0
    while t < 1.9:
        i = int(t * SR); m = min(n - i, 5000); y[i:i + m] += (.35 + t / 3) * (_ring(rng, (170, 390, 820), .02, m) + .6 * _rausch(rng, m, [500, 4000], .012)); t += .13 - .045 * t
    return y


def _gleis(rng, d): n = int(.3 * SR); return 1.2 * _ring(rng, (74, 121), .07, n) + .35 * _ring(rng, (540, 912, 1490), .05, n) + .5 * _rausch(rng, n, [200, 1800], .025)    # a wheel over a rail joint


def _schrott(rng, d): n = int(.9 * SR); return 1.4 * _ring(rng, (58, 87), .16, n) + .5 * _ring(rng, (230, 377, 641, 1013, 1630), .22, n) + _rausch(rng, n, [150, 2500], .05)


def _atem(rng, d):                                                      # breathing apparatus: the valve clicks, air rushes in
    n = int(d * SR); t = np.linspace(0, 1, n); y = filt(rng.standard_normal(n), [700, 3400], 'band') * np.sin(np.pi * t) ** .8 * (1 + .25 * np.sin(2 * np.pi * 27 * t * d)); k = min(n, 1500); y[:k] += 1.2 * _ring(rng, (620, 1400), .006, k); return y


def _kick(rng, d):                                                      # deep hip-hop kick: recorded drum, clicky beater, a body that drops to 48 Hz
    n = int(.42 * SR); t = np.arange(n) / SR; f = 47 + 95 * np.exp(-t / .028) + 160 * np.exp(-t / .006); y = np.stack([1.0 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .13)] * 2, 1)
    for name, m, l in (('kit', 36, .75), ('hop', 37, .35)): x = instrument(name).note(m, 1.0, 0, rng); k = min(n, len(x)); y[:k] += l * x[:k]
    return np.tanh(1.5 * y * huelle(n, 0, .06)[:, None])


def _snare(rng, d):                                                     # layers: recorded snare, dry hip-hop snare, a clap, the axe on metal
    n = int(.45 * SR); y = np.zeros((n, 2))
    for name, m, l in (('kit', 38, .8), ('hop', 38, .55), ('effekt', 14, .22), ('wache', 3, .2)): x = instrument(name).note(m, 1.0, 0, rng); k = min(n, len(x)); y[:k] += l * x[:k]
    t = np.arange(n) / SR; y += (.4 * np.sin(2 * np.pi * (182 + 70 * np.exp(-t / .012)) * t) * np.exp(-t / .055))[:, None]; return np.tanh(1.3 * y) * np.exp(-np.maximum(0, t - .12) / .09)[:, None]


WERK = {'ventil': _ventil, 'tor': _tor, 'gleis': _gleis, 'schrott': _schrott, 'atem': _atem, 'kick': _kick, 'snare': _snare}


def ton(name, m, d, rng):                                               # one note of a synthesiser (d in seconds)
    if name in WERK: return WERK[name](rng, d)
    f = 440 * 2 ** ((m - 69) / 12); n = int((d + (.3 if name == 'pad' else .06)) * SR); t = np.arange(n) / SR
    if name in ('saege', 'pad'):
        e = huelle(n, .01 if name == 'saege' else .15, .09 if name == 'saege' else .3); y = np.zeros((n, 2))
        for det, p in ((-13, .1), (-5, .7), (4, .3), (12, .9)): y += (saege(f * 2 ** (det / 1200), n, rng.random()) * e)[:, None] * np.array([1 - p, p])
        return filt(y, 1500) if name == 'pad' else filt(y, 3800, o=1)
    if name == 'tief': return np.tanh(1.4 * np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t / .02))) / SR)) * huelle(n, .006, .05)
    if name == 'wucht': x = saege(f, n) + saege(f * 1.007, n, .3); lp = filt(x, 240); return np.tanh((lp + (x - lp) * (.25 + .6 * np.exp(-t / .09))) * 1.6) * huelle(n, .004, .05)
    if name == 'impuls': x = saege(f, n) + .5 * np.sign(np.sin(2 * np.pi * f * .5 * t)); lp = filt(x, 700); return (lp + (x - lp) * np.exp(-t / .03)) * np.exp(-t / .11) * huelle(n, .002, .03)
    if name == 'zelle': return (np.sin(2 * np.pi * f * t + 2.4 * np.exp(-t / .05) * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / .16) + .3 * _rausch(rng, n, [3000, 8000], .003)) * huelle(n, .001, .03)   # Patch: little tuned mechanics
    if name == 'sirene': u = .5 - .5 * np.cos(2 * np.pi * t / d); return filt(saege(f * 2 ** (u * 5 / 12), n), [350, 1500], 'band') * huelle(n, .25 * d, .25 * d)   # a siren, far away: it climbs the fourth of the signature
    if name == 'zug': u = np.linspace(0, 1, n); r = rng.standard_normal(n); return ((r - filt(r, 2500)) * u ** 2.2 + .3 * saege(180., n) * u ** 3) * huelle(n, .1, .02)
    if name == 'anstieg': u = np.linspace(0, 1, n); r = filt(rng.standard_normal((n, 2)), [400, 9000], 'band'); return (r * (u ** 2)[:, None] + .35 * (saege(f * 2 ** (2 * u ** 1.5), n) * u ** 2)[:, None]) * huelle(n, .05, .01)[:, None]
    if name == 'grollen': u = np.linspace(0, 1, n); return (np.sin(2 * np.pi * np.cumsum(f * (1 - .25 * u)) / SR) + .35 * filt(rng.standard_normal(n), 90)*4) * huelle(n, .4 * d, .3 * d)
    raise KeyError(name)


def knistern(n, rng, dichte=9):                                         # vinyl: sparse pops over a thin hiss
    y = np.zeros((n, 2)); k = rng.poisson(dichte * n / SR)
    for i, l, p in zip(rng.integers(0, n - 60, k), rng.random(k) ** 3, rng.random(k)): y[i:i + 60] += (l * np.exp(-np.arange(60) / 9) * rng.choice((-1, 1)))[:, None] * np.array([p, 1 - p])
    return y + .012 * filt(rng.standard_normal((n, 2)), [1500, 9000], 'band')


# ---------------------------------------------------------------- voices → sound
def zufall(s, m, runde, nr=0): return np.random.default_rng([int(round((s % runde) * 16)), int(m), nr])   # the same in every pass: exact loop seams


def pegel(y, st, ev):                                                   # synths and sound fonts: bring them to the level of the recordings
    if st in SPITZE: return y / max(np.abs(y).max(), 1e-9) * min(1.1, max(e[3] for e in ev) / 100) ** 1.5
    e = (y[:len(y) // 2048 * 2048] ** 2).mean(1).reshape(-1, 2048).mean(1); an = e[e > e.max() * .02]; return y * .1 / np.sqrt(an.mean() + 1e-20) * min(1.2, np.mean([x[3] for x in ev]) / 100) ** 1.5


def sampler(st, quelle, ev, n, tmp, runde, step):                       # one MIDI file per voice through fluidsynth
    font, prog = SF[quelle[3]], int(quelle[4:]); f = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=round(2e6 * step / SR))); tr.append(mido.Message('program_change', program=prog)); al = []
    for s, m, d, v, *_ in ev:
        z = zufall(s, m, runde, len(st)).normal(0, 1, 2); a = max(0, int(round(s * 480 + 3.5 * z[0]))); v = int(np.clip(v + 6 * z[1], 1, 127)); al += [(a, 1, m, v), (a + max(30, int(d * 480) - 16), 0, m, 0)]
    al.sort(key=lambda e: (e[0], e[1])); t = 0
    for a, an, m, v in al: tr.append(mido.Message('note_on' if an else 'note_off', note=int(m), velocity=v, time=a - t)); t = a
    mid, wav = f'{tmp}/{st}.mid', f'{tmp}/{st}.raw'; f.save(mid)
    subprocess.run(['fluidsynth', '-ni', '-q', '-o', 'synth.dynamic-sample-loading=1', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-T', 'raw', '-O', 'float', '-F', wav, font, mid], check=True, capture_output=True)
    x = np.fromfile(wav, np.float32).reshape(-1, 2).astype(float); y = np.zeros((n, 2)); k = min(n, len(x)); y[:k] = x[:k]; t = np.arange(n)
    if st == 'altklavier':                                              # an old piano: a second, detuned string set and a slow wobble
        y = .75 * y + .6 * np.stack([np.interp(t + 30 * np.sin(2 * np.pi * .45 * t / SR), t, y[:, c]) for c in (0, 1)], 1); h = np.zeros(n)
        for s, m, d, v, *_ in ev:
            i = int(s * step); k = min(n - i, int(1.4 * SR))
            if k > 0: u = np.arange(k) / SR; w = 440 * 2 ** ((m - 69 + .17) / 12); h[i:i + k] += v / 100 * (np.sin(2 * np.pi * w * u) + .3 * np.sin(4 * np.pi * w * 1.001 * u)) * np.exp(-u / .5) * np.minimum(1, u / .003)
        y += .35 * (h / max(np.abs(h).max(), 1e-9))[:, None] * np.abs(y).max()
    if st == 'epiano': y = saettige(y / np.abs(y).max(), 1.6) * (1 + .22 * np.sin(2 * np.pi * 4.6 * t / SR)[:, None] * np.array([1, -1]))
    return y


GAS = {'funk': 1.1, 'stopp': 3.2, 'stoppR': 3.2, 'wandL': 9, 'wandR': 8, 'saite': 5}   # how hard each guitar drives its amplifier


def stimme(st, ev, n, runde, step, tmp):
    quelle, _, _, _, _, _, opt = STIMMEN[st]; y = np.zeros((n, 2)); spaet = opt.get('spaet', 0) / 1000
    if st in STUMM: return y
    if quelle in ('traffic', 'campfire'):
        x = flaeche(f'{"freesound" if quelle == "traffic" else "opengameart"}/{quelle}-*', n, np.random.default_rng(5)); x = filt(x, 5000, o=1) if quelle == 'traffic' else 2 * (x - filt(x, 900)); return np.stack([x[:, 0], np.roll(x[:, 1], 1700)], 1)
    if st == 'knister': return pegel(knistern(n, np.random.default_rng(3)), st, ev)
    if quelle[:3] == 'gm:':
        y = pegel(sampler(st, quelle, ev, n, tmp, runde, step), st, ev); return pegel(verstaerker(y, GAS[st]), st, ev) if st in GAS else y
    sp, br = opt.get('sp', 1), opt.get('br', 0)
    for s, m, d, v, *art in ev:
        for p in range(sp):
            rng = zufall(s, m, runde, p + 7 * sum(map(ord, st))); i = int(round(s * step + (spaet + (rng.normal(0, .006) if sp > 1 else rng.normal(0, .0025) if quelle != 'synth' else 0)) * SR)); lang = d * step / SR
            x = ton(st, m, lang, rng) if quelle == 'synth' else instrument(quelle).note(m, v / 100 * (1 + .05 * rng.normal()), lang, rng, *art[:1], cent=(p - (sp - 1) / 2) * 5 + rng.normal(0, 3) * (sp > 1))
            if x.ndim == 1: x = np.stack([x, x], 1)
            if quelle == 'synth': x = x * (v / 100) ** 1.5
            w = (2 * p / (sp - 1) - 1) * br if sp > 1 else br * rng.uniform(-1, 1); j = max(0, -i); i = max(0, i); k = min(len(x) - j, n - i)
            if k > 0: y[i:i + k] += x[j:j + k] * np.array([min(1, 1 - w), min(1, 1 + w)]) / sp ** .5
    return pegel(y, st, ev) if quelle == 'synth' else y


def gruppe(g, y):                                                       # what a group goes through together
    if g == 'schlag': y = hell(glocke(glocke(schmal(y), 330, -2.5), 4800, 3), 7000, 4); y = y + .45 * presse(saettige(y, 2.5), -30, 6); return saettige(y, 1.2)
    if g == 'bass': y = presse(y, -22, 3); return saettige(y, 3.2) + .12 * filt(np.tanh(9 * y), [500, 3000], 'band', 1)
    if g == 'blech': return schmal(hell(glocke(glocke(presse(saettige(y, 3), -20, 2.2), 350, -2), 2600, 6, .7), 5000, 5))
    if g == 'streicher': return schmal(hell(glocke(glocke(y, 320, -3), 3200, 3), 6000, 4))
    if g == 'gitarre': return presse(y, -20, 2.5)
    if g == 'wache': return hell(saettige(y, 1.8), 5000, 2)
    if g == 'tasten': return hell(saettige(y, 1.5), 3000, 3)
    if g == 'gross': return schmal(hell(saettige(y, 1.3), 6000, 3))
    if g == 'chor': return hell(y, 2500, 4)
    return y


DUCK = {'bass': .45, 'sub': .75, 'gitarre': .18, 'synth': .35, 'tasten': .12, 'streicher': .15, 'chor': .2, 'blech': .1, 'frei': .15}   # how far the kick pushes each group down


def spur(ev, n, runde, step, tmp, kick=(), laut={}):                    # mixes voices {name: [(step, note, steps, velocity[, articulation])]}: dry, room, hall
    duck = np.zeros(n); t = np.arange(int(.26 * SR)) / SR; form = np.minimum(1, t / .003) * np.exp(-t / .075); gr = {}; nah = np.zeros((n, 2)); saal = np.zeros((n, 2))
    for s in kick:
        i = int(s * step); k = min(len(form), n - i)
        if k > 0: duck[i:i + k] = np.maximum(duck[i:i + k], form[:k])
    for st, al in ev.items():
        al = [e for e in al if e[0] * step < n]
        if not al: continue
        _, db, pan, a, b, g, _ = STIMMEN[st]; y = stimme(st, al, n, runde, step, tmp) * 10 ** ((db + laut.get(st, 0) + (20 if st not in SPITZE and STIMMEN[st][0] not in ('kit', 'hop', 'wache', 'effekt', 'becken', 'gran') else 0)) / 20)
        y = y * np.array([min(1, 1 - pan), min(1, 1 + pan)]); y = y - filt(y, SCHNITT[g]); y *= (1 - DUCK.get(g, 0) * duck)[:, None]; gr[g] = gr.get(g, 0) + y; nah += a * y; saal += b * y
    mix = sum((gruppe(g, y) for g, y in gr.items()), np.zeros((n, 2))); saal = saal - filt(saal, 180)
    for x, r in ((nah, 'nah'), (saal, 'saal')): mix += fftconvolve(x, RAEUME[r], axes=0)[:n]
    return mix


# ---------------------------------------------------------------- files
def lufs(datei): r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', datei, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(r.rsplit('I:', 1)[1].split()[0])


def schreibe(x, datei, extra=()): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *extra, datei], input=x.astype(np.float32).tobytes(), check=True)


def begrenze(x, decke=.89): p = maximum_filter1d(np.abs(x).max(1), 441); g = np.minimum(1, decke / np.maximum(p, 1e-9)); return x * uniform_filter1d(g, 441)[:, None]   # look-ahead limiter


def meister(x, ziel, tmp, decke=.89):                                   # the finished mix: glue, a little tape, loudness
    f = f'{tmp}/m.wav'; x = x / np.abs(x).max() * .7; x = glocke(x, 9000, 1.5, .5); x = presse(x, -17, 1.6, 8)
    for _ in range(3): schreibe(x, f, ('-c:a', 'pcm_f32le')); x = begrenze(saettige(x * 10 ** ((ziel - lufs(f)) / 20), .55), decke)
    return x
