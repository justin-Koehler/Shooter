#!/usr/bin/env python3
"""Renders every spoken line (werkzeuge/stimmen_liste.mjs) with Kokoro TTS into stimmen.mp3 + stimmen.json.

  pip install kokoro-onnx soundfile ; model files kokoro-v1.0.onnx + voices-v1.0.bin (kokoro-onnx GitHub release)
  python3 werkzeuge/stimmen.py /path/to/kokoro-models      (needs node and ffmpeg)

Only lines that are new or changed are rendered again (cache in werkzeuge/.stimmen/).
"""
import json, os, subprocess, sys, tempfile

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)

# radio: the voice in the ear; am: Benno's battery radio; pa: plaza speakers; roboter: phase-flattened (robotized)
FUNK = 'highpass=f=260,lowpass=f=4300,acompressor=threshold=0.12:ratio=4:attack=4:release=80'
AM = 'highpass=f=420,lowpass=f=3100,acompressor=threshold=0.1:ratio=6:attack=3:release=60,volume=1.2'
ROBO = "afftfilt=real='hypot(re,im)*cos(0)':imag='hypot(re,im)*sin(0)':win_size=512:overlap=0.75,highpass=f=180,lowpass=f=5200,aecho=0.8:0.5:11:0.25"
NAH = 'highpass=f=80'

# casting (bible): who sounds how
BESETZUNG = {
    'mara':      {'stimme': [('af_heart', 1.0)], 'tempo': 1.0, 'filter': FUNK},                       # calm technician, voice in the ear
    'funke':     {'stimme': [('am_michael', 0.6), ('am_onyx', 0.4)], 'tempo': 0.93, 'filter': NAH},  # tired ex-firefighter, low and dry
    'oskar':     {'stimme': [('bm_george', 1.0)], 'tempo': 0.9, 'filter': NAH},                      # 61, warm, beside you
    'benno':     {'stimme': [('am_puck', 1.0)], 'tempo': 1.06, 'filter': AM},                        # radio host on battery power
    'hartmann':  {'stimme': [('bm_lewis', 0.7), ('am_onyx', 0.3)], 'tempo': 1.0, 'filter': FUNK},    # gruff chief inspector
    'kommissar': {'stimme': [('bm_lewis', 0.7), ('am_onyx', 0.3)], 'tempo': 1.04, 'filter': NAH},    # the same man, shouting on the plaza
    'nour':      {'stimme': [('af_bella', 1.0)], 'tempo': 1.05, 'filter': FUNK},                     # young fitter in the control room
    'architekt': {'stimme': [('bm_fable', 1.0)], 'tempo': 0.88, 'filter': FUNK + ',aecho=0.8:0.6:60:0.18'},  # calm, friendly, a little too slow
    'laeufer':   {'stimme': [('bm_daniel', 1.0)], 'tempo': 0.92, 'filter': ROBO},                    # polite clearance crew
    'spaeher':   {'stimme': [('af_kore', 1.0)], 'tempo': 1.12, 'filter': ROBO + ',asetrate=24000*1.12,aresample=24000,atempo=0.893'},
}


def main():
    modelle = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('KOKORO', '.')
    zeilen = json.loads(subprocess.check_output(['node', os.path.join(HIER, 'stimmen_liste.mjs')], cwd=WURZEL))
    lager = os.path.join(HIER, '.stimmen'); os.makedirs(lager, exist_ok=True)
    k = None
    stile = {}
    for z in zeilen:
        b = BESETZUNG.get(z['wer'])
        if not b:
            print('no voice for', z['wer']); continue
        sig = json.dumps([z['text'], b], sort_keys=True)
        datei = os.path.join(lager, z['key'].replace(':', '_') + '.mp3')
        if os.path.exists(datei) and open(datei + '.sig').read() == sig:
            continue
        if k is None:
            k = Kokoro(os.path.join(modelle, 'kokoro-v1.0.onnx'), os.path.join(modelle, 'voices-v1.0.bin'))
        key = json.dumps(b['stimme'])
        if key not in stile:
            stile[key] = sum(k.get_voice_style(n) * w for n, w in b['stimme'])
        ton, rate = k.create(z['text'], voice=stile[key], speed=b['tempo'], lang='en-us' if not b['stimme'][0][0].startswith('b') else 'en-gb')
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as t:
            sf.write(t.name, ton, rate)
            roh = t.name
        kette = b['filter'] + ',loudnorm=I=-17:TP=-1.5:LRA=9,afade=t=in:d=0.01,apad=pad_dur=0.08'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', roh, '-af', kette, '-ac', '1', '-ar', '24000',
                        '-c:a', 'libmp3lame', '-b:a', '40k', datei], check=True)
        os.unlink(roh)
        open(datei + '.sig', 'w').write(sig)
        print('rendered', z['wer'], z['text'][:50])
    # pack: header (key -> offset, length, seconds) + mp3 data
    liste, daten = {}, bytearray()
    for z in zeilen:
        datei = os.path.join(lager, z['key'].replace(':', '_') + '.mp3')
        if not os.path.exists(datei):
            continue
        roh = open(datei, 'rb').read()
        sek = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', datei]))
        liste[z['key']] = [len(daten), len(roh), round(sek, 2)]
        daten += roh
    # stimmen.mp3: all recordings one after the other (still a valid mp3); stimmen.json: where each one sits
    open(os.path.join(WURZEL, 'stimmen.mp3'), 'wb').write(daten)
    open(os.path.join(WURZEL, 'stimmen.json'), 'w').write(json.dumps(liste, separators=(',', ':')))
    print(len(liste), 'lines,', round(len(daten) / 1e6, 2), 'MB')


if __name__ == '__main__':
    main()
