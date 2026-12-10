#!/usr/bin/env python3
"""Renders every spoken line (werkzeuge/stimmen_liste.mjs) with Kokoro TTS into stimmen.mp3 + stimmen.json.

  pip install kokoro-onnx soundfile ; model files kokoro-v1.0.onnx + voices-v1.0.bin (kokoro-onnx GitHub release)
  python3 werkzeuge/stimmen.py /path/to/kokoro-models      (needs node and ffmpeg)

Two caches in werkzeuge/.stimmen/: roh/ holds the raw TTS (only new or changed lines or voices are spoken again),
the mp3 next to it the finished line (filter, loudness). Changing a filter only re-runs ffmpeg, not the TTS.
Every line: character filter, silence trimmed to LEAD/TAIL, then measured and set to ZIEL LUFS with a true peak
of at most SPITZE dBTP (static gain + limiter, measured again on the mp3 and corrected once).
"""
import json, os, re, subprocess, sys, tempfile

import numpy as np
import soundfile as sf

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
RATE, KBIT = 24000, '48k'
ZIEL, SPITZE = -16.0, -1.5       # integrated loudness (LUFS) and true-peak ceiling (dBTP) of every line
LEAD, TAIL = 0.07, 0.08          # silence kept before and after the voice (s)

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

# casting (bible): who sounds how. knack: radio click at start and end of the line (stimme.js)
BESETZUNG = {
    'mara':      {'stimme': [('af_heart', 1.0)], 'tempo': 1.0, 'filter': FUNK, 'knack': 1},             # calm technician, voice in the ear
    'funke':     {'stimme': [('am_michael', 0.6), ('am_onyx', 0.4)], 'tempo': 0.93, 'filter': NAH},  # tired ex-firefighter, low and dry (F0 ~100 Hz)
    # 61, warm, beside you: George alone sat at F0 ~150 Hz; a little Michael makes him lower and rounder (~136 Hz)
    'oskar':     {'stimme': [('bm_george', 0.7), ('am_michael', 0.3)], 'tempo': 0.9, 'filter': NAH},
    'benno':     {'stimme': [('am_puck', 1.0)], 'tempo': 1.06, 'filter': AM},                        # radio host on battery power
    'hartmann':  {'stimme': [('bm_lewis', 0.7), ('am_onyx', 0.3)], 'tempo': 1.0, 'filter': FUNK, 'knack': 1},   # gruff chief inspector
    'kommissar': {'stimme': [('bm_lewis', 0.7), ('am_onyx', 0.3)], 'tempo': 1.04, 'filter': NAH},    # the same man, shouting on the plaza
    'nour':      {'stimme': [('af_bella', 1.0)], 'tempo': 1.05, 'filter': FUNK, 'knack': 1},         # young fitter in the control room
    'architekt': {'stimme': [('bm_fable', 1.0)], 'tempo': 0.88, 'filter': FUNK + ',aecho=0.8:0.6:60:0.18'},  # calm, friendly, a little too slow (on the plaza screens)
    'laeufer':   {'stimme': [('bm_daniel', 1.0)], 'tempo': 0.92, 'filter': ROBO},                    # polite clearance crew
    'spaeher':   {'stimme': [('af_kore', 1.0)], 'tempo': 1.12, 'filter': ROBO + ',asetrate=24000*1.12,aresample=24000,atempo=0.893'},
}


def ff(*args, **kw):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *args], capture_output=True, check=True, **kw)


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


def fertig(roh, filt, datei):
    """filter, set loudness, limit, encode; measure the mp3 and correct the gain once"""
    with tempfile.TemporaryDirectory() as d:
        b = os.path.join(d, 'b.wav')
        ff('-i', roh, '-af', filt, '-ac', '1', '-ar', str(RATE), '-c:a', 'pcm_f32le', b)
        y, sr = sf.read(b, dtype='float32')
        sf.write(b, schneide(y, sr), sr, subtype='FLOAT')
        I, _ = messe(b)
        dauer = sf.info(b).duration
        gain, decke = ZIEL - I, SPITZE - 1.3
        for _ in range(3):
            kette = (f'volume={gain:.2f}dB,alimiter=limit={10 ** (decke / 20):.4f}:attack=2:release=60:level=0:latency=1,'
                     f'afade=t=in:d=0.005,afade=t=out:st={max(0, dauer - 0.03):.3f}:d=0.03')
            ff('-i', b, '-af', kette, '-ac', '1', '-ar', str(RATE), '-c:a', 'libmp3lame', '-b:a', KBIT, datei)
            I2, tp = messe(datei)
            if abs(I2 - ZIEL) <= 0.4 and tp <= SPITZE:
                break
            gain += ZIEL - I2
            if tp > SPITZE:
                decke -= tp - SPITZE + 0.2
    return I2, tp


def main():
    modelle = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('KOKORO', '.')
    zeilen = json.loads(subprocess.check_output(['node', os.path.join(HIER, 'stimmen_liste.mjs')], cwd=WURZEL))
    lager = os.path.join(HIER, '.stimmen'); os.makedirs(os.path.join(lager, 'roh'), exist_ok=True)
    lies = lambda p: open(p).read() if os.path.exists(p) else None
    k, stile = None, {}
    for z in zeilen:
        b = BESETZUNG.get(z['wer'])
        if not b:
            print('no voice for', z['wer']); continue
        name = z['key'].replace(':', '_')
        roh, datei = os.path.join(lager, 'roh', name + '.wav'), os.path.join(lager, name + '.mp3')
        sprache = 'en-gb' if b['stimme'][0][0].startswith('b') else 'en-us'
        sig_roh = json.dumps([z['text'], b['stimme'], b['tempo'], sprache])
        if lies(roh + '.sig') != sig_roh or not os.path.exists(roh):
            if k is None:
                from kokoro_onnx import Kokoro
                k = Kokoro(os.path.join(modelle, 'kokoro-v1.0.onnx'), os.path.join(modelle, 'voices-v1.0.bin'))
            key = json.dumps(b['stimme'])
            if key not in stile:
                stile[key] = sum(k.get_voice_style(n) * w for n, w in b['stimme'])
            ton, rate = k.create(z['text'], voice=stile[key], speed=b['tempo'], lang=sprache)
            sf.write(roh, ton, rate, subtype='FLOAT')
            open(roh + '.sig', 'w').write(sig_roh)
            print('spoken', z['wer'], z['text'][:50], flush=True)
        sig = json.dumps([sig_roh, b['filter'], ZIEL, SPITZE, LEAD, TAIL, KBIT, 2])
        if lies(datei + '.sig') != sig or not os.path.exists(datei):
            I, tp = fertig(roh, b['filter'], datei)
            open(datei + '.sig', 'w').write(sig)
            print(f'  {I:6.1f} LUFS {tp:5.1f} dBTP', z['wer'], z['text'][:40], flush=True)
    # pack: header (key -> offset, length, seconds[, 1 = radio click]) + mp3 data
    liste, daten = {}, bytearray()
    for z in zeilen:
        datei = os.path.join(lager, z['key'].replace(':', '_') + '.mp3')
        if not os.path.exists(datei):
            continue
        roh = open(datei, 'rb').read()
        sek = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', datei]))
        liste[z['key']] = [len(daten), len(roh), round(sek, 2)] + ([1] if BESETZUNG[z['wer']].get('knack') else [])
        daten += roh
    # stimmen.mp3: all recordings one after the other (still a valid mp3); stimmen.json: where each one sits
    open(os.path.join(WURZEL, 'stimmen.mp3'), 'wb').write(daten)
    open(os.path.join(WURZEL, 'stimmen.json'), 'w').write(json.dumps(liste, separators=(',', ':')))
    print(len(liste), 'lines,', round(len(daten) / 1e6, 2), 'MB')


if __name__ == '__main__':
    main()
