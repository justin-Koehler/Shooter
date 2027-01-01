#!/usr/bin/env python3
"""Composes and renders the music of PANTHEON into musik/*.mp3 (quelle/musikdirektor.js plays it, quelle/musikdaten.js lists it).

  python3 werkzeuge/musik.py [ziel] [name ...]     names: thema (also titel) menue run akzente schluss fragil wache weg unfall daniel (game files); stueck (listening sample
                                                   of Run Back In), spuren (the main theme as separate stems)
Needs: numpy scipy mido, ffmpeg, fluidsynth with MuseScore_General.sf3 and FluidR3_GM.sf2 (both MIT; apt: musescore-general-soundfont
fluid-soundfont-gm). The recorded instruments (CC0) are downloaded once, see musik_instrumente.py.

Everything is our own composition: musik_noten.py (signature, chords, figures), musik_run.py ("Run Back In", Funke), musik_thema.py
("The City That Broke", main theme). musik_klang.py turns the notes into sound.
"""
import os, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import musik_first as F
import musik_run as R
import musik_thema as H
from musik_klang import SR, spur, lufs, schreibe, begrenze, meister, glocke
from musik_noten import kicks

RAND = 0.1                          # seconds of the neighbouring pass kept on both sides of a loop (mp3 edges)
RUN_STEP, THEMA_STEP = 12027, 13781 # samples per eighth: 110.0 and 96.0 BPM
MP3 = ('-c:a', 'libmp3lame', '-map_metadata', '-1')


def _spur(arg):
    ev, n, runde, step, durch, kick, laut = arg
    al = {st: [(s + d * runde, *r) for d in range(durch) for s, *r in e] for st, e in ev.items()}
    with tempfile.TemporaryDirectory() as tmp: return spur(al, n, runde, step, tmp, [k + d * runde for d in range(durch) for k in kick], laut).astype(np.float32)


def naht(x, L, r, f=1500):                                              # exact loop: the end fades into what comes before the start
    b = np.linspace(0, 1, f)[:, None]; x[r + L - f:r + L] = x[r + L - f:r + L] * (1 - b) + x[r - f:r] * b; x[r + L:] = x[r:2 * r]; x[:r] = x[L:L + r]; return x


def schleifen(ex, spuren, runde, step, pumpe):                          # every stem as an exact loop with a margin
    L = runde * step; r = int(RAND * SR); n = 2 * L + r + SR // 4
    roh = ex.map(_spur, [(ev, n, runde, step, 3, pumpe, {}) for ev in spuren.values()]); return {k: naht(v[L - r:2 * L + r].astype(float), L, r) for k, v in zip(spuren, roh)}, L, r


def verstaerkung(x, ziel, tmp): schreibe(x / 8, f'{tmp}/v.wav', ('-c:a', 'pcm_f32le')); return 10 ** ((ziel - lufs(f'{tmp}/v.wav')) / 20) / 8


def run_roh(ex):
    roh, L, r = schleifen(ex, R.alles(), R.SCHRITTE, RUN_STEP, R.pumpe()); return {k: v * 10 ** (R.LAUT[k.split('_')[0]] / 20) for k, v in roh.items()}, L, r


_merk = {}


def mache(name, ziel, ex):
    with tempfile.TemporaryDirectory() as tmp:
        if name in ('run', 'stueck'): roh, L, r = _merk.get('run') or _merk.setdefault('run', run_roh(ex))
        if name == 'run':
            g = verstaerkung(sum(roh[k] for k in R.EBENEN[:7]), -14.5, tmp)      # one gain for all stems: the mix stays the mix
            for k, teile in {**{k: [k] for k in roh}, **R.GEMISCHT}.items(): schreibe(begrenze(sum(roh[t] for t in teile) * g, .95), f'{ziel}/run_{k}.mp3', (*MP3, '-b:a', '128k'))
            schreibe(begrenze(sum(roh[k] for k in R.EBENEN[:7]) * g), f'{tmp}/v.wav'); return f'run: Schleife {L / SR:.3f} s, voll {lufs(f"{tmp}/v.wav")} LUFS; ' + ' '.join(f'{k} {20 * np.log10(np.sqrt((v ** 2).mean()) * g):.1f}' for k, v in roh.items())
        if name == 'stueck':                                            # the listening sample: the stems as the game would mix them, build-up, White Heat, end
            T = 8 * RUN_STEP; x = np.zeros((30 * T + 2 * SR, 2)); f = 600
            for a, b, m in R.STUECK:
                for k, v in m.items():
                    i = np.arange(a * T - f, b * T) if a else np.arange(0, b * T); w = np.minimum(1, (i - i[0]) / f) if a else 1; ab = np.minimum(1, (b * T - i) / f); x[i] += v * roh[k][r + i % L] * (w * ab)[:, None]
            d, s = ex.map(_spur, [(R.druck().ev, T, 9999, RUN_STEP, 1, (), {}), (R.schluss().ev, 6 * T + 2 * SR, 9999, RUN_STEP, 1, (), {})]); x[16 * T:17 * T] += d; x[24 * T:] += s; k = int(2.5 * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
            x = meister(x, -13, tmp); schreibe(x, f'{ziel}/run-back-in-v2.mp3', (*MP3, '-b:a', '192k')); return f'stueck: {len(x) / SR:.1f} s'
        if name == 'akzente':
            p = R.akzente(); n = len(R.AKZENTE) * R.FACH * RUN_STEP; x = next(iter(ex.map(_spur, [(p.ev, n, 9999, RUN_STEP, 1, (), {})]))); x = begrenze(x / np.abs(x).max() * 1.6, .85).mean(1)
            f = np.tile(np.minimum(1, (R.FACH * RUN_STEP - np.arange(R.FACH * RUN_STEP)) / (1.5 * RUN_STEP)), len(R.AKZENTE)); schreibe(np.stack([x * f] * 2, 1), f'{ziel}/run_akzente.mp3', (*MP3, '-ac', '1', '-b:a', '80k')); return f'akzente: {n / SR:.1f} s'
        if name == 'schluss':
            x = next(iter(ex.map(_spur, [(R.schluss().ev, 48 * RUN_STEP, 9999, RUN_STEP, 1, (), {})]))).astype(float); k = 2 * SR; x[-k:] *= np.linspace(1, 0, k)[:, None]; schreibe(meister(x, -17, tmp), f'{ziel}/run_schluss.mp3', (*MP3, '-b:a', '128k')); return 'schluss'
        if name in F.STUECKE:
            stems = F.STUECKE[name](); roh, L, r = schleifen(ex, {k: p.ev for k, p in stems.items()}, F.TAKTE * F.T, THEMA_STEP, ()); g = verstaerkung(sum(roh.values()), F.LAUT[name], tmp)
            for k, x in roh.items(): schreibe(begrenze(x * g), f'{ziel}/{name}{"" if k == "alles" else "_" + k}.mp3', (*MP3, '-b:a', '112k'))
            return f'{name}: Schleife {L / SR:.3f} s'
        return H.mache(name, ziel, ex, tmp, THEMA_STEP, _spur, MP3, schleifen)


if __name__ == '__main__':
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'musik'); os.makedirs(ziel, exist_ok=True)
    with ProcessPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as ex:
        for n in sys.argv[2:] or ('thema', 'menue', 'run', 'akzente', 'schluss', 'fragil', 'wache', 'weg', 'unfall', 'daniel'): print(mache(n, ziel, ex), flush=True)
