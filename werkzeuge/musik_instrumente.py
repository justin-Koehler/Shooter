"""Recorded instruments for PANTHEON's music: downloads free recordings (all CC0, public domain) once and plays them like instruments.

Sources (npm packages, pinned; kept in ~/.cache/pantheon-musik):
  VSCO 2 Community Edition (Versilian Studios): horn, trombone, tuba, cellos, violins, timpani, bass drum, and as small files trumpet,
  violas, double basses, cymbals, snare roll. Virtuosity Drums (Versilian, Karoryfer): the drum kit, up to 8 strengths and 4 takes each.
  Black and Blue Basses (Karoryfer): electric bass. Kenney, OpenGameArt, FSD50K and the SFX Kit by Wyzowl: metal, steam, fire, glass, city.
  Sonic Pi samples (single hits only, never the loops).
A note is never the same twice: takes rotate, neighbouring recordings are borrowed, time, tune and strength vary a little.
"""
import base64, functools, glob, hashlib, io, json, os, re, subprocess, tarfile, urllib.request
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
LAGER = os.environ.get('PANTHEON_MUSIK', os.path.expanduser('~/.cache/pantheon-musik'))
PAKETE = {   # folder: (package, version, sha512 as npm lists it)
    'vsco1': ('@minicut/music-samples-1', '1.0.0', 'DIUjmXIgTzib3fxJ4sHPWRfDsabTB/ye+DY3o0rb/wABJPyKmoWFsY6pDMICWDwNq3bVhJx/UpuJ9BViWxrZcg=='),
    'vsco2': ('@minicut/music-samples-2', '1.0.0', 'TETf6WB3y8GYYPDMOE9NWZjXsg4coqSOfr/5USmDjRxztzfD6Kf5obuZlKy5IKbKrjhLwyaWUKr6p9wy3tIeIQ=='),
    'klein': ('tiny-orchestra', '0.2.0', 'k7TuzY9s9ArGUY2pE/quv69q26BiJ60E3N8gyMrf5UFrGQa/NwnV8+J3mGiBLHqirk0T1JumHfC7w7KbPAWCxQ=='),
    'kit': ('@kition/resource-instruments-acoustic-drums', '1.0.0', 'lch14dpW0FyjYt/IoUyFxmruQbPOV5xDviUpoNQi/Y84dOz6Xh/rh6kQYvBaGwPMpOF4gFjvhWyFtKT4UcNCsg=='),
    'ebass': ('@kition/resource-instruments-electric-bass', '1.0.0', 'sv72SIA8DtailfgiWpqBXtfax28O4WZKfg7lBiBrHJsoB4+V7IW0g7ykFKRhykZSAivZXWNmaIFuSsYFiBVRVQ=='),
    'spiel': ('game-sound-effects', '0.2.6', 'UlGBPUNKQkBYkjfxy1ICoTiQS0xQ2VcJZCHHJ4VnSmKhlN1KbJuBCqMO+ZYi5YsyrN2MjuAAInTz24ifacO6Zw=='),
    'sfx': ('sfx-brain-kit', '1.0.1', 'Cr03pKPJuYEX52mnf1EY42TAFMhQtn4BLGGcmDUKYQwnkK0NxOuF59ddpWm3EZw7OuEOQWm5IVHxIUr+H0qilQ=='),
    'pi': ('supersonic-scsynth-samples', '0.107.2', 'N5nR/jTI9uprAzZemSyRT4YPYtP8SUlOJ14SU+ZSPoFfNHVlVNAQXkNwoHZyFeCmnoTsxm62kV/w8otQyahLUQ=='),
}


def hole():                                                             # fetch what is missing, checked against its checksum
    for ordner, (name, v, summe) in PAKETE.items():
        ziel = f'{LAGER}/{ordner}'
        if os.path.isdir(ziel): continue
        with urllib.request.urlopen(f'https://registry.npmjs.org/{name}/-/{name.split("/")[-1]}-{v}.tgz') as r: roh = r.read()
        if base64.b64encode(hashlib.sha512(roh).digest()).decode() != summe: raise SystemExit(f'{name}: wrong checksum')
        os.makedirs(ziel + '.neu', exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(roh)) as t: t.extractall(ziel + '.neu', filter='data')
        os.rename(ziel + '.neu', ziel)


@functools.lru_cache(400)
def lies(datei):                                                        # any audio file as (n, 2)
    x = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', datei, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.float32).reshape(-1, 2).astype(np.float64)


def filt(x, f, art='low', o=2): return sosfilt(butter(o, f, art, fs=SR, output='sos'), x, axis=0)


def dehne(x, rate, n):                                                  # play x at a (changing) speed, cubic interpolation
    p = np.cumsum(np.broadcast_to(rate, n)) - (rate if np.isscalar(rate) else rate[0]); k = int(np.searchsorted(p, len(x) - 3)); p = p[:k]
    i = p.astype(int); f = (p - i)[:, None]; a, b, c, d = x[np.maximum(i - 1, 0)], x[i], x[i + 1], x[i + 2]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


def ansatz(x, teil=.12):                                                # cut the silence before the note
    e = np.abs(x).max(1); i = int(np.argmax(e > teil * e.max())); return x[max(0, i - 90):]


def tonhoehe(x):                                                        # MIDI pitch of a recording (autocorrelation, 0.1–0.7 s)
    y = x[int(.12 * SR):int(.8 * SR)].mean(1); y = filt(y, 1800) - filt(y, 35); y = y - y.mean(); n = len(y)
    a = np.fft.irfft(np.abs(np.fft.rfft(y, 2 * n)) ** 2)[:n]; a = a / a[0] * n / (n - np.arange(n) * .9); lo, hi = SR // 1300, SR // 27
    k = lo + int(np.argmax(a[lo:hi])); s = [j for j in range(lo + 1, k + 1) if a[j] > .88 * a[k] and a[j] >= a[j - 1] and a[j] >= a[j + 1]]; k = s[0] if s else k
    if not lo < k < hi - 1: return np.nan
    d = a[k - 1] - 2 * a[k] + a[k + 1]; return 69 + 12 * np.log2(SR / (k + (.5 * (a[k - 1] - a[k + 1]) / d if d else 0)) / 440)


NOTEN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


class Instrument:
    """zones: [(pitch, strength 0..1, recording)]. Every recording is brought to the same loudness, strength then sets level and colour."""
    def __init__(self, zonen):
        self.z = []; self.st = sorted({z[1] for z in zonen})
        for r, v, x in zonen:
            x = ansatz(x); k = x[:int(.6 * SR)]; self.z.append((r, v, x / max(np.sqrt((k ** 2).mean()), 1e-6) * .1))

    def note(self, m, v, dauer, rng, art='', cent=0.0):                 # m MIDI pitch, v 0..1.27, dauer in seconds
        z = sorted(self.z, key=lambda q: abs(q[0] - m) + 8 * abs(q[1] - min(v, 1.05))); k = lambda q: abs(q[0] - m) + 8 * abs(q[1] - min(v, 1.05))
        nah = [q for q in z[:3] if k(q) < k(z[0]) + 2.2]; r, _, x = nah[rng.integers(len(nah))]
        n = int((dauer + .28) * SR); t = np.arange(n) / SR; c = (m - r) * 100 + cent + rng.normal(0, 3)
        if art == 'fall': c = c - 500 * np.clip((t - dauer * .55) / .3, 0, 1) ** 1.6      # brass drops off the note
        elif art == 'hin': c = c - 130 * np.exp(-t / .035)                                  # scoops up into the note
        if art == 'eng': x = x[int(.05 * SR):]                                              # tied to the note before: no new tongue stroke
        y = dehne(x, 2 ** (c / 1200), n); k = len(y); t = t[:k]
        ab = .05 if art == 'kurz' else .16; e = np.minimum(1, t / (.035 if art == 'eng' else .003)) * np.where(t < dauer, 1, np.exp(-(t - dauer) / ab * 3))
        e *= np.minimum(1, (k - np.arange(k)) / 800)
        if dauer > .5 and art not in ('kurz', 'fall'):                                      # a held note lives: it gives way, then grows
            u = np.clip(t / dauer, 0, 1); h = 1 - .28 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)) + .22 * u; dunkel = filt(y, 1500, o=1); w = np.clip(h, 0, 1)[:, None]; y = dunkel * (1 - w) + y * w; e *= h
        return y * e[:, None] * v ** 1.5


class Schlaege:                                                         # percussion: {note: [(strength, recording)]}
    def __init__(self, z):
        self.z = {n: [(v, (lambda y: y / np.abs(y).max())(ansatz(x, .05))) for v, x in l] for n, l in z.items()}; self.zuletzt = {}

    def note(self, m, v, dauer, rng, art='', cent=0.0):
        l = self.z[m]; stufe = min({q[0] for q in l}, key=lambda s: abs(s - min(1, v))); g = [q for q in l if q[0] == stufe]
        x = g[rng.integers(len(g))][1]; c = cent + rng.normal(0, 12); y = dehne(x, 2 ** (c / 1200), int(len(x) / 2 ** (c / 1200))); return y * v ** 1.5


def _vsco(muster, stufen, lage):                                        # names like "..._A#1_v2_..."; lage: MIDI range the instrument can play
    z = []
    for f in sorted(glob.glob(f'{LAGER}/{muster}')):
        t = re.search(r'_([A-G])(#?)(\d)_v(\d)', os.path.basename(f)); x = lies(f); h = tonhoehe(ansatz(x)); pc = NOTEN[t[1]] + bool(t[2])
        z.append((int(t[3]) * 12 + pc, stufen[int(t[4])], x, h))
    return _oktave(z, lage)


def _oktave(z, lage):                                                   # libraries count octaves differently: ask the recordings, then fine tune
    o = int(np.median([round((h - r) / 12) for r, _, _, h in z if h == h])) * 12; aus = []
    for r, v, x, h in z:
        d = (h - r - o + 6) % 12 - 6 if h == h else 0; aus.append((r + o + (d if abs(d) < .6 else 0), v, x))
    assert lage[0] <= min(a[0] for a in aus) + 1 and max(a[0] for a in aus) <= lage[1] + 1, (o, [round(a[0]) for a in aus]); return aus


def _klein(name, lage, staerke=lambda f: 1.0):
    z = []
    for f in sorted(glob.glob(f'{LAGER}/klein/package/samples/{name}/*.mp3')):
        t = re.match(r'([A-G])(s?)(\d)', os.path.basename(f)); x = lies(f); z.append(((int(t[3]) + 1) * 12 + NOTEN[t[1]] + bool(t[2]), staerke(f), x, tonhoehe(ansatz(x))))
    return _oktave(z, lage)


def _zonen(ordner, name):                                               # one long file and a table of where each recording is
    p = glob.glob(f'{LAGER}/{ordner}/package/instruments/*/{name}.json')[0]; x = lies(p[:-4] + 'opus'); f = SR / 48000
    return [(q['root'], q['velocity'], x[int(q['start'] * f):int(q['end'] * f)] * q['gain']) for q in json.load(open(p))['zones']]


def g(*namen): return [(1.0, lies(f)) for n in namen for f in sorted(glob.glob(f'{LAGER}/{n}'))]
def spiel(*namen): return g(*(f'spiel/package/public/sounds/{n}.mp3' for n in namen))
def sfx(*namen): return g(*(f'sfx/package/audio/*/{n}.wav' for n in namen))
def pi(*namen): return g(*(f'pi/package/samples/{n}.flac' for n in namen))


VS = 'package/VSCO-2-CE'
BAU = {
    'horn': lambda: Instrument(_vsco(f'vsco1/{VS}/Brass/F Horn/sus/*.wav', {1: .5, 2: .75, 3: 1.0, 4: 1.0}, (28, 84))),
    'posaune': lambda: Instrument(_vsco(f'vsco1/{VS}/Brass/Tenor Trombone/sus/*.wav', {1: .55, 2: .8, 3: 1.05}, (32, 78))),
    'tuba': lambda: Instrument(_vsco(f'vsco1/{VS}/Brass/Tuba/sus/*.wav', {1: .55, 2: .8, 3: 1.05}, (22, 66))),
    'trompete': lambda: Instrument(_klein('trumpet', (50, 88))),
    'celli': lambda: Instrument(_vsco(f'vsco2/{VS}/Strings/Cello Section/susvib/*.wav', {1: .6, 3: 1.0}, (34, 80))),
    'cellikurz': lambda: Instrument(_vsco(f'vsco2/{VS}/Strings/Cello Section/spic/*.wav', {1: .65, 2: 1.0}, (34, 80))),
    'geigen': lambda: Instrument(_vsco(f'vsco2/{VS}/Strings/Violin Section/susVib/*.wav', {1: .6, 2: 1.0}, (54, 92))),
    'bratschen': lambda: Instrument(_klein('violas', (46, 86))),
    'baesse': lambda: Instrument(_klein('basses', (22, 64))),
    'ebass': lambda: Instrument([(r, v, x) for r, v, x in _zonen('ebass', 'electricBass')]),
    'kit': lambda: Schlaege(_je_note(_zonen('kit', 'acousticDrums'))),
    'pauke': lambda: Instrument([(h, 1.0, lies(f)) for nr, h in ((1, 41.5), (3, 49.5), (5, 54.6)) for f in sorted(glob.glob(f'{LAGER}/vsco2/{VS}/Percussion/Timpani/Timpani{nr}*.wav'))]),
    'gran': lambda: Schlaege({36: [(v, lies(f)) for k, v in (('mp', .5), ('ff_', .8), ('fff', 1.0)) for f in glob.glob(f'{LAGER}/vsco2/{VS}/VSCO 1 Percussion/drums/bass/bdrum_{k}*.wav')]}),
    'becken': lambda: Schlaege({49: g('klein/package/samples/cymbal/crash*.mp3'), 50: g('klein/package/samples/cymbal/swell*.mp3'), 51: g('klein/package/samples/cymbal/soft*.mp3'), 52: g('klein/package/samples/snareRoll/*.mp3')}),
    # the fire station and the city. The numbers are only names here
    'wache': lambda: Schlaege({
        1: spiel('rpg-audio/metalClick', 'rpg-audio/metalLatch') + sfx('mechanical-latch-light', 'mechanical-latch-heavy'),   # snap hook
        2: sfx('mechanical-lock-heavy') + spiel('opengameart/unlock-1', 'opengameart/unlock-4', 'opengameart/lever-1'),       # hose coupling locks
        3: spiel('impact-sounds/impactMetal_heavy_00[0-4]'),                                                              # axe on metal
        4: spiel('impact-sounds/impactPlate_heavy_00[0-4]'),                                                              # locker, steel plate
        5: spiel('opengameart/clang-[1-4]'), 6: spiel('opengameart/hiss-[1-4]'), 7: spiel('opengameart/chain-[2-4]'),
        8: spiel('opengameart/steam_whistle-[12]'), 9: spiel('impact-sounds/impactTin_medium_00[0-4]'), 10: spiel('impact-sounds/impactMining_00[0-4]'),
        11: sfx('digital-radio'), 12: sfx('digital-static'), 13: spiel('freesound/gate-[1-4]'), 14: spiel('opengameart/hammer-[1-5]')}),
    'effekt': lambda: Schlaege({
        1: sfx('cinematic-metal-massive'), 2: sfx('cinematic-metal-big'), 3: sfx('impact-deep-hard', 'impact-deep-firm'), 4: sfx('bass-sub-drop-long'),
        5: spiel('impact-sounds/impactGlass_heavy_00[0-4]'), 6: spiel('impact-sounds/impactGlass_light_00[0-4]'), 7: spiel('opengameart/ice-[1-4]'),
        8: pi('vinyl_scratch'), 9: pi('vinyl_backspin'), 10: pi('glitch_perc[1-5]'), 11: sfx('digital-glitch-*'), 12: pi('misc_cineboom'),
        13: spiel('opengameart/ground_slam-[1-3]'), 14: spiel('opengameart/clap-[1-3]') + pi('perc_snap')}),
    'hop': lambda: Schlaege({36: pi('bd_fat', 'bd_boom'), 37: pi('bd_haus'), 38: pi('sn_dub', 'sn_generic'), 39: pi('sn_dolf'), 40: pi('elec_hi_snare')}),
}


def _je_note(z):
    d = {}
    for r, v, x in z: d.setdefault(int(r), []).append((v, x))
    return d


@functools.lru_cache(None)
def instrument(name): hole(); return BAU[name]()


def flaeche(muster, n, rng):                                            # a long recording as a texture of any length (pieces overlap)
    x = [q[1] for q in spiel(muster)]; y = np.zeros((n + SR * 16, 2)); i = 0
    while i < n:
        s = x[rng.integers(len(x))]; k = len(s); f = min(SR, k // 3); w = np.minimum(1, np.minimum(np.arange(k), np.arange(k)[::-1]) / f) ** .5; s = s / np.sqrt((s ** 2).mean() + 1e-12) * .1
        y[i:i + k] += s[:, ::rng.choice((-1, 1))] * w[:, None]; i += k - f
    return y[:n]
