#!/usr/bin/env python3
"""Puts the finished Qwen clips (narrator: werkzeuge/erzaehler/, doku/erzaehler.md; characters: werkzeuge/figurenstimmen/,
werkzeuge/figuren_stimmen.py) into stimmen.mp3 + stimmen.json.

  python3 werkzeuge/erzaehler_packen.py      (needs ffprobe; run again after a clip was added, changed or removed)

Every other (Kokoro) voice stays byte for byte as it is. A clip is named like its key in the game: erzaehler_<hash>.mp3 (stimmKey in
quelle/stimme.js). Afterwards raise STIMMEN_V there, or browsers keep the old file.
"""
import glob, json, os, subprocess

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)


def packe():
    j, m = os.path.join(WURZEL, 'stimmen.json'), os.path.join(WURZEL, 'stimmen.mp3')
    alt, quelle = json.load(open(j)), open(m, 'rb').read()
    liste, daten = {}, bytearray()

    def dazu(stueck):
        o = len(daten); daten.extend(stueck); return o
    # narrator folder (erzaehler_*, reyes_*) first, then the characters: for a line in both, the character clip wins
    clips = sorted(glob.glob(os.path.join(HIER, 'erzaehler', '*_*.mp3'))) + sorted(
        f for f in glob.glob(os.path.join(HIER, 'figurenstimmen', '*.mp3')) if not os.path.basename(f).startswith('vorlage_'))
    neu = {os.path.basename(f)[:-4].replace('_', ':'): f for f in clips}
    for key, e in alt.items():
        if key.startswith('erzaehler:') or key in neu: continue
        n = [dazu(quelle[e[0]:e[0] + e[1]])] + e[1:]
        if len(n) > 4: n[4] = [[dazu(quelle[t[0]:t[0] + t[1]])] + t[1:] for t in n[4]]
        liste[key] = n
    for key, f in neu.items():
        s = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
        b = open(f, 'rb').read(); liste[key] = [dazu(b), len(b), round(s, 2)]
    open(m, 'wb').write(daten); open(j, 'w').write(json.dumps(liste, separators=(',', ':')))
    print(len(neu), 'Qwen clips,', len(liste), 'lines,', round(len(daten) / 1e6, 2), 'MB')


if __name__ == '__main__':
    packe()
