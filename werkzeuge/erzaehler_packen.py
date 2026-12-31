#!/usr/bin/env python3
"""Puts the finished Qwen clips (characters: werkzeuge/figurenstimmen/,
werkzeuge/figuren_stimmen.py) into stimmen.mp3 + stimmen.json.

  python3 werkzeuge/erzaehler_packen.py      (needs ffprobe; run again after a clip was added, changed or removed)

Recordings of lines the game no longer says (not in stimmen_liste.mjs / figuren_liste.mjs) are left out, so they are not downloaded.
Every other (Kokoro) voice stays byte for byte as it is. A clip is named like its key in the game: <speaker>_<hash>.mp3 (stimmKey in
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
    clips = sorted(
        f for f in glob.glob(os.path.join(HIER, 'figurenstimmen', '*.mp3')) if not os.path.basename(f).startswith('vorlage_'))
    neu = {os.path.basename(f)[:-4].replace('_', ':'): f for f in clips}
    listen = "Promise.all([import('./werkzeuge/stimmen_liste.mjs'), import('./werkzeuge/figuren_liste.mjs')]).then(([a, b]) => console.log(JSON.stringify([...a.zeilen(), ...b.figurenZeilen()].map((z) => z.key))))"
    gesagt = set(json.loads(subprocess.check_output(['node', '-e', listen], cwd=WURZEL)))
    alt, neu = ({k: v for k, v in d.items() if k in gesagt} for d in (alt, neu))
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
