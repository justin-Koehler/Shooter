#!/usr/bin/env python3
"""Renders every spoken line (werkzeuge/stimmen_liste.mjs) with Kokoro TTS into stimmen.mp3 + stimmen.json.

  pip install kokoro-onnx soundfile ; model files kokoro-v1.0.onnx + voices-v1.0.bin (kokoro-onnx GitHub release)
  python3 werkzeuge/stimmen.py /path/to/kokoro-models [--nur text-or-key,...]     (needs node and ffmpeg)

Every line gets an emotion (ton): auto-tagged from text, speaker and situation (lage), or set by hand (TOENE below,
or a `ton` field on the line). The emotion drives Kokoro (speed, a blend toward a stronger or softer voice, pauses,
punctuation of the spoken text only) and the post-processing (pitch level, an intonation contour per phrase, a
loudness curve, effort and breath for shouts). Lines that play again and again (oft) get 2–3 takes that differ in
tempo, pitch and blend; stimme.js picks a different one each time. Everything is derived from the line key, so a
re-run gives the same files.

Three caches in werkzeuge/.stimmen/: roh/ the raw TTS, vor/ after the emotion processing, the mp3 next to them the
finished line (character filter, silence trimmed to LEAD/TAIL, set to ZIEL+lu LUFS, true peak at most SPITZE dBTP).
"""
import hashlib, json, os, re, subprocess, sys, tempfile

import numpy as np
import soundfile as sf

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
RATE, KBIT = 24000, '48k'
ZIEL, SPITZE = -16.0, -1.5       # integrated loudness (LUFS) and true-peak ceiling (dBTP) of every line
LEAD, TAIL = 0.07, 0.08          # silence kept before and after the voice (s)
GRENZE = 4.0e6
RUBBERBAND = 'rubberband' in subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout                   # warn above this pack size (bytes)

# radio: the voice in the ear – wider band and gentler slopes than a hard telephone cut, a small mid lift
#   for the radio colour, de-essed and lightly compressed (keeps the words clear without the harsh edge)
FUNK = ('highpass=f=230,lowpass=f=4800:p=1,lowpass=f=6500,equalizer=f=1500:t=o:w=1.4:g=2.5,'
        'equalizer=f=3400:t=o:w=1:g=-1.5,deesser=i=0.45,acompressor=threshold=0.08:ratio=2.5:attack=6:release=110')
# am: Benno's battery radio (a broadcast, not an earpiece: narrow and boxy on purpose)
AM = 'highpass=f=420,lowpass=f=3100,equalizer=f=1100:t=o:w=1:g=2,acompressor=threshold=0.1:ratio=4:attack=4:release=70'
ROBO = "afftfilt=real='hypot(re,im)*cos(0)':imag='hypot(re,im)*sin(0)':win_size=512:overlap=0.75,highpass=f=180,lowpass=f=5200,aecho=0.8:0.5:11:0.25"
# near: beside you in the street – rumble cut, gentle levelling, a few soft early reflections (tail < 0.1 s)
NAH = ('highpass=f=80,deesser=i=0.3,acompressor=threshold=0.1:ratio=2.2:attack=8:release=140,'
       'aecho=1:1:17|29|43|61:0.09|0.07|0.05|0.035')

# casting (bible): who sounds how. stimme: Kokoro voice blend; kraft / sanft: the voice blended in for intense /
# soft emotions; ausdruck: how far the emotions move this speaker (Funke steady, Mara and Benno lively, the Architect
# barely); grund: emotion when nothing else fits; st: pitch level (semitones); knack: radio click (stimme.js)
BESETZUNG = {
    'mara':      {'stimme': [('af_heart', 1.0)], 'tempo': 1.04, 'filter': FUNK, 'knack': 1, 'ausdruck': 1.2, 'grund': 'warm',
                  'kraft': 'af_bella', 'sanft': 'af_nicole'},                                         # warm, quick, worried; in the ear
    'funke':     {'stimme': [('am_michael', 0.6), ('am_onyx', 0.4)], 'tempo': 0.95, 'filter': NAH, 'ausdruck': 0.6,
                  'grund': 'trocken', 'kraft': 'am_fenrir', 'grunzt': 1},                             # ex-firefighter, dry, steady
    'oskar':     {'stimme': [('bm_george', 0.7), ('am_michael', 0.3)], 'tempo': 0.9, 'filter': NAH, 'ausdruck': 0.8,
                  'grund': 'warm', 'kraft': 'bm_lewis'},                                              # 61, tired but kind
    'benno':     {'stimme': [('am_puck', 1.0)], 'tempo': 1.08, 'filter': AM, 'ausdruck': 1.3, 'grund': 'froh',
                  'kraft': 'am_fenrir'},                                                              # radio host, playful
    'hartmann':  {'stimme': [('bm_lewis', 0.65), ('am_onyx', 0.35)], 'tempo': 1.0, 'filter': FUNK, 'knack': 1, 'st': -0.8,
                  'ausdruck': 0.8, 'grund': 'barsch', 'kraft': 'am_fenrir'},                         # gruff chief inspector
    'kommissar': {'stimme': [('bm_lewis', 0.65), ('am_onyx', 0.35)], 'tempo': 1.04, 'filter': NAH, 'st': -0.8,
                  'ausdruck': 1.0, 'grund': 'ruf', 'kraft': 'am_fenrir'},                            # the same man on the plaza
    'schirm':    {'stimme': [('af_sarah', 1.0)], 'tempo': 0.95, 'filter': AM + ',aecho=0.8:0.5:40:0.2', 'ausdruck': 0.2, 'grund': 'hoeflich'},   # Brask Bau screens: a friendly announcement voice
    'brask':     {'stimme': [('bm_fable', 0.75), ('bm_daniel', 0.25)], 'tempo': 0.92, 'filter': AM, 'st': -1.0, 'ausdruck': 0.5, 'grund': 'warm'},   # Brask in public: the same voice, but warm (later: the Architect)
    'ruiz':      {'stimme': [('am_fenrir', 0.7), ('am_onyx', 0.3)], 'tempo': 1.0, 'filter': NAH, 'ausdruck': 0.9, 'grund': 'barsch'},   # site foreman, rough but warm (prologue)
    'teo':       {'stimme': [('am_liam', 1.0)], 'tempo': 1.08, 'filter': NAH, 'ausdruck': 1.2, 'grund': 'ruhig'},                    # young site worker (prologue)
    'nour':      {'stimme': [('af_bella', 1.0)], 'tempo': 1.05, 'filter': FUNK, 'knack': 1, 'ausdruck': 1.0, 'grund': 'sorge',
                  'sanft': 'af_nicole'},                                                              # young fitter, guilty
    'architekt': {'stimme': [('bm_fable', 0.75), ('bm_daniel', 0.25)], 'tempo': 0.88, 'filter': FUNK + ',aecho=0.8:0.6:60:0.18',
                  'st': -1.2, 'ausdruck': 0.3, 'grund': 'kalt', 'doppel': 1},                        # cold, measured, eerie
    'laeufer':   {'stimme': [('bm_daniel', 1.0)], 'tempo': 0.92, 'filter': ROBO, 'ausdruck': 0.5, 'grund': 'hoeflich', 'robo': 1},
    'bauro':     {'stimme': [('am_puck', 1.0)], 'tempo': 0.98, 'filter': ROBO, 'st': 1.5, 'ausdruck': 0.5, 'grund': 'hoeflich', 'robo': 1},   # Brask Bau worker robots (prologue): chirpy, helpful
    'spaeher':   {'stimme': [('af_kore', 1.0)], 'tempo': 1.12, 'filter': ROBO + ',asetrate=24000*1.12,aresample=24000,atempo=0.893',
                  'ausdruck': 0.5, 'grund': 'hoeflich', 'robo': 1},
}

# emotions. tempo: speed factor; st: pitch level; span: intonation contour size (declination per phrase, 1 = normal);
# bogen: shout arch (rise at the start of a phrase); wackel: slow pitch movement (st); kraft/sanft: blend weight of the
# character's intense/soft voice; muehe: effort (soft saturation, presence, breath noise); atem: breath before the line;
# lu: loudness offset (LU, kept small: the game mixes by line type); dyn: loudness at start/end of the line (dB);
# pause: Kokoro sentence/clause pause (s); strich: what ' – ' becomes in the spoken text
EMO = {
    'ruhig':       dict(tempo=1.0,  st=0.0,  span=1.0, wackel=0.3),
    'warm':        dict(tempo=0.98, st=0.3,  span=1.2, wackel=0.5, lu=-0.5),
    'sorge':       dict(tempo=1.03, st=0.8,  span=0.8, wackel=0.4, sanft=0.25, lu=-1.0, dyn=(0, -4), pause=(0.35, 0.15), strich='... '),
    'angst':       dict(tempo=1.1,  st=1.5,  span=1.0, wackel=0.6, sanft=0.15, kraft=0.15, muehe=0.3, atem=1.0, lu=-0.5, dyn=(1, -2), pause=(0.15, 0.06), strich=', '),
    'dringend':    dict(tempo=1.1,  st=1.0,  span=1.3, wackel=0.3, kraft=0.25, muehe=0.4, atem=0.7, lu=0.5, dyn=(1.5, -1), pause=(0.15, 0.06), strich=', '),
    'ruf':         dict(tempo=1.06, st=2.0,  span=1.3, bogen=1.6, wackel=0.2, kraft=0.35, muehe=0.8, atem=1.0, lu=1.0, dyn=(2.5, -1), pause=(0.18, 0.06), strich=', ', ausruf=1),
    'trocken':     dict(tempo=0.95, st=-0.7, span=0.6, wackel=0.2, lu=-0.5, pause=(0.4, 0.12), strich='... '),
    'barsch':      dict(tempo=1.02, st=-0.5, span=0.9, wackel=0.2, kraft=0.15, muehe=0.2, dyn=(1.5, -1), pause=(0.2, 0.08), strich=', '),
    'froh':        dict(tempo=1.06, st=0.8,  span=1.5, wackel=0.9, kraft=0.1, dyn=(0.5, 0)),
    'muede':       dict(tempo=0.9,  st=-0.8, span=0.7, wackel=0.3, sanft=0.1, lu=-0.5, dyn=(0, -2), pause=(0.4, 0.15), strich='... '),
    'erleichtert': dict(tempo=0.98, st=0.5,  span=1.3, wackel=0.5, atem=0.5, dyn=(0.5, -1)),
    'kalt':        dict(tempo=0.9,  st=-0.5, span=0.4, wackel=0.0, lu=-0.5, pause=(0.55, 0.2), strich='... '),
    'leise':       dict(tempo=0.92, st=-0.5, span=0.6, wackel=0.1, sanft=0.3, lu=-2.5),
    'hoeflich':    dict(tempo=0.97, st=0.0,  span=0.5, wackel=0.0),
}

# hand overrides, keyed by the subtitle text (the step data may also carry `ton`); unmatched ones are reported
TOENE = {
    'Mara? ... Mara. Great. Radio silence.': 'trocken',
    "That was the landing. But there's still – krrz – do you hear that? Funke? Something is blanketing every fre– krrz –": 'angst',
    'Crane, get away from the window!': 'ruf',
    'I like him.': 'warm',
    'Two down. Two. Out of all of those.': 'muede',
    "Thirty-one years and nobody ever said thank you for a fuse. Don't start now, I'd cry.": 'warm',
    'The order had the right form. It said \'for the festival blackout\'. I signed in two seconds.': 'sorge',
    # chapter 1, big story draft (10 Dec)
    'Six years. It still smells like smoke and coffee. ...The board. Two hundred and twelve names.': 'leise',
    "And Wendt's helmet. He gave me the name, you know. 'Funke – you always catch first.'": 'warm',
    '...I know who he was, Jonas.': 'leise',
    "That is my job, Mr Funke. Not yours. Next time I find you on a scene, I'll arrest you.": 'barsch',
    'Mara... there are hundreds of them. All switched off. All the same core.': 'angst',
    'Project KERN. Donor: K.W. What kind of donor does a machine need?': 'sorge',
    '...Jonas. We need to go. Now.': 'angst',
    'They tracked the core! They want it back!': 'ruf',
    'Three. Two. One. Lights out, Lighthaven. The dark minute. For the two hundred and twelve.': 'leise',
    # prologue (Day Shift)
    "Ruiz! It won't let go – it's got my arm! Ruiz!": 'angst',
    "That's not in its program! Jonas – the fire cabinet by the trailer, the red one!": 'ruf',
    'Van! Move, Jonas, move!': 'ruf',
    'You moved like a firefighter out there.': 'warm',
    'Used to be.': 'trocken',
    'Station 9. They still engrave them.': 'leise',
    "Keep the axe, Jonas. I'll keep the core. Something tells me we'll both need them.": 'warm',
    # chapter 1 rework (10 Dec): the plaza finale must feel lost, then the police come in
    "Jonas... there are too many. I count forty. Fifty. I can't—": 'angst',
    'Then stop counting, Mara.': 'barsch',
    "Wave 44. I can see the plaza from the roof. I'm sorry, folks. I don't know how to say this.": 'sorge',
    'Lighthaven Police! Weapons free – fire at those machines!': 'ruf',
    'Hold the line! Nobody else goes into a drone tonight!': 'ruf',
    "Jonas Funke. Twelve years at Station 9 and you still run toward the fire. They'll call you Funke again after tonight.": 'warm',
    "Don't stand there, Jonas. The flak battery on the quay – get to it. Run!": 'dringend',
    "Ignore the sparks. They've jumped to my hands since I was a kid. Static, the doctors said.": 'leise',
    'Jonas. I know you quit. Look at the water.': 'sorge',
    "Don't listen. He's giving a lecture, you have work to do.": 'dringend',
    'Now would be a good time for "please".': 'trocken',
    'Now is a good time for "fire".': 'barsch',
    'One of them is coming down right in front of me.': 'barsch',
    'Haddad. Who told you to hand over the grid?': 'barsch',
    'Jonas, look up. The sky over the park is full. Everything they have left is coming down at once.': 'angst',
    "Funke, something big is coming down over Linden Park. Police are sealing the northwest corner. Hartmann sounds like he needs you. He'd never say it.": 'dringend',
    'Wave 44, Benny Crane. Weather: rain. Traffic: robots. And if Funke is listening: the things are standing in my lobby. Taking requests.': 'froh',
    "The lobby is clear again. Funke, you've got a request coming. For life. But please, no pop ballads.": 'froh',
    'Breaker one... breaker two... come on, old girl.': 'muede',
}

KAMPF = {'kampf', 'halte', 'sicher', 'boss', 'zerstoere', 'begleite', 'ruf'}
WORTE = {
    'angst': r"\b(krrz|took|taking|gone|can't see|couldn't|won't last|stamped out|they took)\b",
    'sorge': r"\b(dark|sirens|bad news|damn|crashed|dead|flicker\w*|a test|pressed|tracked|walking)\b",
    'eile': r"\b(\w+ seconds|\w+ minutes|run|hurry|fast|quick)\b|^(shoot|run|hold|stay|keep|get|cover|bring|look|move)\b",
    'trocken': r"\b(great|of course|used to|my day|report|hobbies|discuss|ducks|pop ballads|apology|monuments?|heroism|lick)\b",
}


def sprich(k, text, stimme, tempo, sprache, satz, teil):
    """Kokoro with pauses between sentences and clauses. Newer kokoro-onnx builds take sentence_pause/clause_pause;
    the released 0.4.x does not, so there the text is spoken piece by piece and the silences are put in between."""
    try:
        return k.create(text, voice=stimme, speed=tempo, lang=sprache, sentence_pause=satz, clause_pause=teil)
    except TypeError:
        pass
    stuecke = []   # (piece, pause after it)
    for s_ in re.findall(r'[^.!?…]+[.!?…]*', text):
        teile = re.findall(r'[^,;:]+[,;:]?', s_)
        for i, t in enumerate(teile):
            if re.search(r'[A-Za-z0-9]', t):   # pieces without letters ('...', '–') have nothing to say
                stuecke.append((t.strip(), satz if i == len(teile) - 1 else teil))
    if not stuecke:
        return k.create(text, voice=stimme, speed=tempo, lang=sprache)
    teile_audio, rate = [], 24000
    for i, (t, pause) in enumerate(stuecke):
        a, rate = k.create(t, voice=stimme, speed=tempo, lang=sprache)
        teile_audio.append(a)
        if i < len(stuecke) - 1 and pause > 0:
            teile_audio.append(np.zeros(int(rate * pause), dtype=np.float32))
    return np.concatenate(teile_audio), rate


def ton_auto(z, b):
    """emotion from text, speaker and situation"""
    t, wer = z['text'], z['wer']
    if b.get('robo'):
        return 'hoeflich'
    if wer == 'architekt':
        return 'kalt'
    low, kampf = t.lower(), z.get('lage') in KAMPF
    ex, worte = t.count('!'), len(t.split())
    hat = lambda k: re.search(WORTE[k], low)
    if ex and (worte <= 7 or kampf or ex >= 2):
        return 'ruf'
    if ex:
        return 'dringend'
    if hat('angst'):
        return 'angst' if kampf or 'krrz' in low else 'sorge'
    if hat('eile') and kampf:
        return 'dringend'
    if hat('sorge'):
        return 'sorge' if wer != 'funke' else 'barsch'
    if hat('trocken'):
        return 'trocken'
    return b['grund']


def zufall(*teile):
    """deterministic numbers in [-1, 1) from the line key + purpose"""
    h = hashlib.sha1('|'.join(map(str, teile)).encode()).digest()
    return [int.from_bytes(h[i:i + 2], 'big') / 32768 - 1 for i in range(0, 16, 2)]


def plan(z, b, ton, take):
    """everything that decides how one take sounds (also its cache signature)"""
    e, a = EMO[ton], b.get('ausdruck', 1.0)
    r = zufall(z['key'], take)
    tempo = b['tempo'] * (1 + (e['tempo'] - 1) * a)
    st = b.get('st', 0) + e['st'] * a
    kraft, sanft = e.get('kraft', 0) * min(1, a), e.get('sanft', 0) * min(1, a)
    # another take: take 1 quicker and higher with more push, take 2 slower and lower (fixed direction, so takes
    # always differ; a little jitter on top)
    rich = (0, 1, -1)[take]
    if take:
        tempo *= 1 + rich * (0.06 + 0.02 * r[0]); st += rich * (0.7 + 0.2 * r[1])
        if kraft: kraft += 0.08 * max(0, rich)
    stimme = [(n, w * (1 - kraft - sanft)) for n, w in b['stimme']]
    if kraft and b.get('kraft'): stimme.append((b['kraft'], kraft))
    if sanft and b.get('sanft'): stimme.append((b['sanft'], sanft))
    stimme = [(n, round(w / sum(w for _, w in stimme), 3)) for n, w in stimme]
    text = z['text'].replace('*', '')
    if e.get('strich'): text = re.sub(r'\s+–\s+(?!krrz)', e['strich'], text)
    if e.get('ausruf'): text = re.sub(r'\.$', '!', text)
    return dict(text=text, stimme=stimme, tempo=round(float(np.clip(tempo, 0.6, 1.6)), 3), pause=e.get('pause', (0.25, 0.1)),
                st=round(float(st), 2), span=e['span'] * (1 + (a - 1) * 0.5), bogen=e.get('bogen', 0) * a, wackel=e['wackel'] * a,
                phase=r[3:6], muehe=e.get('muehe', 0) * a, atem=e.get('atem', 0) * a, dyn=tuple(d * a for d in e.get('dyn', (0, 0))),
                lu=e.get('lu', 0), frage=text.rstrip().endswith('?') and not re.match(r'(how|what|who|where|why|which)\b', text.split('.')[-1].strip().lower()),
                grunzt=bool(b.get('grunzt')) and e.get('muehe', 0) >= 0.4, doppel=bool(b.get('doppel')), robo=bool(b.get('robo')),
                rate=round(1 + 0.045 * rich, 3) if b.get('robo') else 1)   # robots: the pitch only survives after their filter


def ff(*args, **kw):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *args], capture_output=True, check=True, **kw)


def phrasen(x):
    """voiced stretches split at pauses ≥ 120 ms (sample ranges)"""
    w = RATE // 100; m = len(x) // w
    rms = np.sqrt((x[:m * w].reshape(m, w) ** 2).mean(1) + 1e-12)
    an = rms > rms.max() * 0.03
    out, start, still = [], None, 0
    for i, v in enumerate(an):
        if v:
            if start is None: start = i
            still = 0
        elif start is not None:
            still += 1
            if still >= 12: out.append((start * w, (i - still + 1) * w)); start = None
    if start is not None: out.append((start * w, m * w))
    return out or [(0, len(x))]


def kontur(n, p, ph):
    """pitch contour over the input samples (semitones): declination per phrase, shout arch, question rise, slow wobble"""
    c = np.zeros(n)
    P = phrasen(ph)
    for j, (a, b) in enumerate(P):
        u = np.linspace(0, 1, b - a)
        k = p['span'] * (0.8 - 1.4 * u) * (1 if j == 0 else 0.8)                  # falls through the phrase
        if p['bogen']: k += p['bogen'] * np.minimum(u / 0.15, 1) * (1 - u) ** 1.5 * (1 if j == 0 else 0.6)
        if p['frage'] and j == len(P) - 1: k += 2.2 * p['span'] * np.clip((u - 0.7) / 0.3, 0, 1) ** 1.5 + 1.0 * p['span'] * u
        c[a:b] = k
        if j + 1 < len(P): c[b:P[j + 1][0]] = k[-1]                                  # hold through the pause
    t = np.arange(n) / RATE
    c += p['wackel'] * (0.6 * np.sin(2 * np.pi * 1.7 * t + 3 * p['phase'][0]) + 0.4 * np.sin(2 * np.pi * 2.9 * t + 3 * p['phase'][1]))
    k = int(RATE * 0.06); c = np.convolve(np.pad(c, k, mode='edge'), np.ones(k) / k, 'same')[k:-k]
    return np.clip(c, -2.5, 2.5)


def warp(x, c):
    """resample with a time-varying rate 2^(c/12): raises pitch where c > 0 (and speeds up there a little)"""
    r = 2 ** (c / 12)
    t_out = np.concatenate([[0], np.cumsum(1 / r)])[:-1]
    p = np.interp(np.arange(int(t_out[-1])), t_out, np.arange(len(x)))
    return np.interp(p, np.arange(len(x)), x).astype(np.float32)


def rauschen(n, seed, glatt):
    """noise, low-passed by a moving average of `glatt` samples (1 = white), high-passed by differencing"""
    q = np.random.default_rng(seed).standard_normal(n + glatt + 1)
    if glatt > 1: q = np.convolve(q, np.ones(glatt) / glatt, 'same')
    return np.diff(q)[:n].astype(np.float32)


def bearbeite(roh, vor, p, seed):
    """emotion post-processing before the character filter: contour, loudness curve, effort, breath, pitch level"""
    x, sr = sf.read(roh, dtype='float32')
    x = x / (np.abs(x).max() + 1e-9) * 0.7
    if not p['robo']:                     # the robot filter throws the phase away: a contour would not survive it
        x = warp(x, kontur(len(x), p, x))
    n = len(x); u = np.linspace(0, 1, n)
    x *= 10 ** ((p['dyn'][0] + (p['dyn'][1] - p['dyn'][0]) * u ** 1.3) / 20)
    hull = np.convolve(np.abs(x), np.ones(480) / 480, 'same')
    if p['muehe']:
        d = 1 + 2.5 * p['muehe']; x = np.tanh(x * d) / np.tanh(d) * 0.7
        x += rauschen(n, seed, 1) * hull * 0.25 * p['muehe']                       # breath riding on the voice
    if p['doppel']:                       # eerie: a second voice a few cents off, slowly drifting against the first
        y = np.interp(np.arange(n) * 1.006, np.arange(n), x, right=0); x = (x + 0.35 * y) / 1.35
    if p['atem']:                         # breath in before the line (Funke grunts out instead: darker and shorter)
        m = int(RATE * (0.13 if p['grunzt'] else 0.2))
        h = np.sin(np.linspace(0, np.pi, m)) ** (0.6 if p['grunzt'] else 2)
        b = rauschen(m, seed + 1, 6 if p['grunzt'] else 2) * h
        b *= 0.09 * p['atem'] / (np.abs(b).max() + 1e-9)
        x = np.concatenate([b, np.zeros(int(RATE * 0.06), np.float32), x])
    with tempfile.TemporaryDirectory() as d:
        t = os.path.join(d, 't.wav'); sf.write(t, x, sr, subtype='FLOAT')
        f_ = 2 ** (p["st"] / 12)
        # rubberband keeps the formants; ffmpeg builds without librubberband (Homebrew's) shift by resampling instead
        kette = ([f'rubberband=pitch={f_:.4f}:formant=preserved'] if RUBBERBAND else [f'asetrate={RATE}*{f_:.4f},aresample={RATE},atempo={1 / f_:.4f}']) if abs(p['st']) > 0.05 else []
        if p['muehe']: kette.append(f'equalizer=f=2600:t=o:w=1.2:g={3.5 * p["muehe"]:.1f}')
        ff('-i', t, '-af', ','.join(kette or ['anull']), '-ac', '1', '-ar', str(RATE), '-c:a', 'pcm_f32le', vor)


def messe(datei):
    """integrated loudness (LUFS) and true peak (dBTP); short lines are measured looped (gating needs 0.4 s blocks)"""
    x, sr = sf.read(datei, dtype='float32') if datei.endswith('.wav') else (None, None)
    if x is None:
        x = np.frombuffer(ff('-v', 'error', '-i', datei, '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-').stdout, np.float32); sr = RATE
    if len(x) < 2.5 * sr:
        x = np.tile(x, int(np.ceil(2.5 * sr / max(1, len(x)))))
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as t:
        sf.write(t.name, x, sr, subtype='FLOAT')
    r = ff('-i', t.name, '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr.decode()
    os.unlink(t.name)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.inf]+) dBFS', r)[-1])


def schneide(x, sr):
    """trim silence before and after the voice: 10 ms windows 40 dB under the loudest one (after the filter, so
    TTS breath noise the filter removes counts as silence). Never inside: '...' pauses stay."""
    w = int(sr * 0.01); m = len(x) // w
    rms = np.sqrt((x[:m * w].reshape(m, w) ** 2).mean(axis=1) + 1e-12)
    laut = np.where(rms > rms.max() * 0.01)[0]
    return x[max(0, laut[0] * w - int(LEAD * sr)): min(len(x), (laut[-1] + 1) * w + int(TAIL * sr))]


def fertig(roh, filt, datei, ziel):
    """filter, set loudness, limit, encode; measure the mp3 and correct the gain once"""
    with tempfile.TemporaryDirectory() as d:
        b = os.path.join(d, 'b.wav')
        ff('-i', roh, '-af', filt, '-ac', '1', '-ar', str(RATE), '-c:a', 'pcm_f32le', b)
        y, sr = sf.read(b, dtype='float32')
        sf.write(b, schneide(y, sr), sr, subtype='FLOAT')
        I, _ = messe(b)
        dauer = sf.info(b).duration
        gain, decke = ziel - I, SPITZE - 1.3
        for _ in range(3):
            kette = (f'volume={gain:.2f}dB,alimiter=limit={10 ** (decke / 20):.4f}:attack=2:release=60:level=0:latency=1,'
                     f'afade=t=in:d=0.005,afade=t=out:st={max(0, dauer - 0.03):.3f}:d=0.03')
            ff('-i', b, '-af', kette, '-ac', '1', '-ar', str(RATE), '-c:a', 'libmp3lame', '-b:a', KBIT, datei)
            I2, tp = messe(datei)
            if abs(I2 - ziel) <= 0.4 and tp <= SPITZE:
                break
            gain += ziel - I2
            if tp > SPITZE:
                decke -= tp - SPITZE + 0.2
    return I2, tp


def main():
    arg = [a for a in sys.argv[1:] if not a.startswith('--')]
    nur = sys.argv[sys.argv.index('--nur') + 1].split(',') if '--nur' in sys.argv else None
    if nur: arg = [a for a in arg if a != ','.join(nur)]
    modelle = arg[0] if arg else os.environ.get('KOKORO', '.')
    zeilen = json.loads(subprocess.check_output(['node', os.path.join(HIER, 'stimmen_liste.mjs')], cwd=WURZEL))
    lager = os.path.join(HIER, '.stimmen')
    for u in ('roh', 'vor'): os.makedirs(os.path.join(lager, u), exist_ok=True)
    lies = lambda p: open(p).read() if os.path.exists(p) else None
    texte = {z['text'] for z in zeilen}
    for t in TOENE:
        if t not in texte: print('TOENE: no such line any more:', t[:60])
    k, stile, toene, takes = None, {}, {}, {}
    for z in zeilen:
        b = BESETZUNG.get(z['wer'])
        if not b:
            print('no voice for', z['wer']); continue
        if nur and not any(s in z['key'] or s in z['text'] for s in nur):
            continue
        ton = z.get('ton') or TOENE.get(z['text']) or ton_auto(z, b)
        if ton not in EMO: print('unknown ton', ton, 'for', z['text'][:40]); ton = b['grund']
        toene[z['key']] = ton
        name = z['key'].replace(':', '_')
        # a short repeated line gets 3 takes, a longer one 2 (size)
        n = (3 if len(z['text']) < 40 else 2) if z.get('oft') else 1
        takes[z['key']] = n
        for take in range(n):
            tn = name + ('~%d' % take if take else '')
            roh, vor, datei = (os.path.join(lager, 'roh', tn + '.wav'), os.path.join(lager, 'vor', tn + '.wav'), os.path.join(lager, tn + '.mp3'))
            p = plan(z, b, ton, take)
            sprache = 'en-gb' if p['stimme'][0][0].startswith('b') else 'en-us'
            sig_roh = json.dumps([p['text'], p['stimme'], p['tempo'], sprache, p['pause']])
            if lies(roh + '.sig') != sig_roh or not os.path.exists(roh):
                if k is None:
                    from kokoro_onnx import Kokoro
                    k = Kokoro(os.path.join(modelle, 'kokoro-v1.0.onnx'), os.path.join(modelle, 'voices-v1.0.bin'))
                key = json.dumps(p['stimme'])
                if key not in stile:
                    stile[key] = sum(k.get_voice_style(v) * w for v, w in p['stimme'])
                tts, rate = sprich(k, p['text'], stile[key], p['tempo'], sprache, p['pause'][0], p['pause'][1])
                sf.write(roh, tts, rate, subtype='FLOAT')
                open(roh + '.sig', 'w').write(sig_roh)
                print(f'spoken {z["wer"]:9} {ton:11} {take} {z["text"][:50]}', flush=True)
            sig_vor = json.dumps([sig_roh, {q: p[q] for q in p if q not in ('text', 'stimme', 'tempo', 'pause')}, 3], default=float)
            if lies(vor + '.sig') != sig_vor or not os.path.exists(vor):
                bearbeite(roh, vor, p, int(zufall(z['key'], take, 's')[0] * 1e6) + 2 ** 21)
                open(vor + '.sig', 'w').write(sig_vor)
            filt = b['filter'] + (f',asetrate={RATE}*{p["rate"]},aresample={RATE}' if p['rate'] != 1 else '')
            sig = json.dumps([sig_vor, filt, ZIEL + p['lu'], SPITZE, LEAD, TAIL, KBIT, 3])
            if lies(datei + '.sig') != sig or not os.path.exists(datei):
                I, tp = fertig(vor, filt, datei, ZIEL + p['lu'])
                open(datei + '.sig', 'w').write(sig)
                print(f'  {I:6.1f} LUFS {tp:5.1f} dBTP', z['wer'], z['text'][:40], flush=True)
    if nur:
        print('--nur: pack not written'); return
    # pack: header (key -> offset, length, seconds[, radio click 0/1[, [[offset, length, seconds] of the other takes]]]) + mp3 data
    liste, daten = {}, bytearray()
    dauer = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    for z in zeilen:
        if z['key'] not in takes:
            continue
        name = os.path.join(lager, z['key'].replace(':', '_'))
        teile = []
        for take in range(takes[z['key']]):
            f = name + ('~%d' % take if take else '') + '.mp3'
            mp3 = open(f, 'rb').read()
            teile.append([len(daten), len(mp3), round(dauer(f), 2)]); daten += mp3
        e = teile[0] + ([1] if BESETZUNG[z['wer']].get('knack') else [])
        if len(teile) > 1: e = e[:3] + [e[3] if len(e) > 3 else 0, teile[1:]]
        liste[z['key']] = e
    # stimmen.mp3: all recordings one after the other (still a valid mp3); stimmen.json: where each one sits
    open(os.path.join(WURZEL, 'stimmen.mp3'), 'wb').write(daten)
    open(os.path.join(WURZEL, 'stimmen.json'), 'w').write(json.dumps(liste, separators=(',', ':')))
    zahl = {}
    for t in toene.values(): zahl[t] = zahl.get(t, 0) + 1
    import erzaehler_packen; erzaehler_packen.packe()   # the narrator's finished clips come on top
    print(len(liste), 'lines,', sum(takes.values()), 'takes,', round(len(daten) / 1e6, 2), 'MB;', ' '.join(f'{t}:{n}' for t, n in sorted(zahl.items())))
    if len(daten) > GRENZE: print('WARNING: stimmen.mp3 is over', GRENZE / 1e6, 'MB – fewer takes or a lower KBIT')


if __name__ == '__main__':
    main()
