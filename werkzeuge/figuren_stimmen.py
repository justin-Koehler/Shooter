#!/usr/bin/env python3
"""Voices for today's game with Qwen3-TTS (Apache 2.0), like the narrator (doku/erzaehler.md).

  pip install qwen-tts soundfile      (needs node and ffmpeg; CPU works)
  python3 werkzeuge/figuren_stimmen.py vorlagen [who …]   design one reference voice per character from the description
  python3 werkzeuge/figuren_stimmen.py zeilen [who …]     speak every line that has no clip yet, with that voice
  python3 werkzeuge/erzaehler_packen.py                   put all clips into stimmen.mp3, then raise STIMMEN_V

The voices are invented from a text description, none copies a real person. Clips: werkzeuge/figurenstimmen/<who>_<hash>.mp3.
Every line is checked with Whisper; a wrong word means another take (the closest of three stays).
"""
import difflib, glob, json, os, re, subprocess, sys

import soundfile as sf
import torch

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
ORT = os.path.join(HIER, 'figurenstimmen')
sys.path.insert(0, HIER)
from stimmen import FUNK, NAH, ROBO, ZIEL, fertig  # noqa: E402  (same loudness and radio colour as the old voices)

# who: (description for the voice design, sound filter)
ROLLEN = {
    'radlerin': ('A young woman bike courier from Brooklyn, hurt, breathing through pain, quiet.', NAH),
    'musiker':  ('A thin American street musician, about thirty, soft husky voice, frightened and calling out.', NAH),
    'lena':     ('A young American woman, dazed and shaken, small clear voice.', NAH),
    'laden':    ('An older Brooklyn shopkeeper, male, nasal, anxious, speaks fast and loud through a door.', NAH),
    'halter':   ('An elderly New York woman with a warm, thin, trembling voice.', NAH),
    'passant':  ('A middle aged man from Brooklyn, ordinary, agitated, mid high voice.', NAH),
    'funke':    ('A 31 year old American man from Brooklyn, a firefighter. Warm low baritone, slightly rough, calm and dry humour, speaks naturally and quietly confident.', NAH),
    'ruiz':     ('A 55 year old Latino American fire captain from Brooklyn. Deep, gravelly, fatherly but commanding voice, short clipped sentences.', NAH),
    'voss':     ('A cold military commander, woman in her forties, American accent. Low, precise, emotionless, quietly threatening.', FUNK),
    'ballast':  ('A very big Latino American subway driver, forty years old. Very deep, booming, warm chest voice, out of breath from effort.', NAH),
    'patch':    ('A small friendly repair robot with a young, light, gender neutral voice. Precise, polite, cheerful, evenly paced.', NAH + ',aecho=0.8:0.6:9:0.3'),
    'mia':      ('A nine year old girl, American. Small, sleepy, gentle, curious voice.', FUNK + ',aecho=0.8:0.5:60:0.3'),
    'frau':     ('A frightened American mother in her thirties calling from behind a door. Urgent, breathless, loud.', NAH),
    'gast':     ('A scared older man stuck inside a coffee house, American, nervous and loud.', NAH),
    'fahrer':   ('A middle aged New York taxi driver who just escaped a burning car. Hoarse, shaken, coughing, grateful.', NAH),
    'kollege':  ('A 40 year old American firefighter from Brooklyn, a big man. Rough, loud, steady voice, strained from holding something heavy.', NAH),
    'daniel':   ('A middle aged New York delivery driver who was just pulled out of a burning car. Hoarse, weak, shaken, coughing.', NAH),
    'trooper':  ('A robot police officer. Flat, hard, loud male voice giving orders, no emotion.', ROBO),
    'aegis':    ('A calm synthetic public announcement voice, female, slow, perfectly polite and unsettling.', ROBO),
    'zentrale': ('A female fire department radio dispatcher from New York. Fast, clear, professional, focused.', FUNK),
    'reyes':    ('A female American television news anchor. Bright, polished, confident broadcast delivery.', FUNK),
    'okafor':   ('A Nigerian American school teacher in her fifties. Warm, firm, motherly voice, relieved and worried at once.', NAH),
    'junge':    ('A seven year old American boy. High, honest, brave voice.', NAH),
    'sal':      ('A seventy year old Italian American man from Brooklyn, a street musician. Raspy, slow, warm, amused.', NAH),
    'lindgren': ('A Swedish scientist, a woman in her sixties, speaking English with a light Swedish accent. Curious, dry, delighted.', NAH),
    'diaz':     ('A Puerto Rican American firefighter, a man around thirty. Bright, quick, teasing voice, loud across a garage.', NAH),
    'alte':     ('A seventy five year old woman from Brooklyn. Thin, high, lively voice, calling after a neighbour, affectionate and scolding.', NAH),
    'medic':    ('A calm American paramedic, a man in his thirties. Steady, soft, reassuring voice.', NAH),
    'maedchen': ('An eight year old American girl. Small, quiet voice, frightened but cheeky.', NAH),
    'elias':    ('A very big Latino American man in his forties, desperate, calling for his child over a bad radio. Very deep, cracking voice.', FUNK + ',acrusher=bits=8:mix=0.35'),
    'relief':   ('A friendly synthetic helper robot voice, male, soft, warm and smooth like a corporate hotline, unnaturally calm.', NAH + ',aecho=0.8:0.6:7:0.35'),
    'walter':   ('An American man in his seventies. Thin, unsteady, worried voice, out of breath, calling for his wife.', NAH),
    'ruth':     ('An American woman in her seventies. Quiet, shaky but determined voice, close to tears.', NAH),
    'ori':      ('A Japanese man in his mid twenties living in New York, a paper artist. Soft, calm, thoughtful voice, gentle Japanese accent, unhurried.', NAH),
    'chalk':    ('A Latina woman in her twenties from Brooklyn, a street artist. Lively, confident, playful, slightly husky voice.', NAH),
    'moth':     ('A Latina woman around forty from Brooklyn who brokers illegal jobs. Low, dry, unhurried, sharp.', NAH),
    'echo':     ('A young information broker with a quiet, low, gender neutral voice. Sly, relaxed, speaks close and softly.', NAH),
    'rook':     ('A gruff American mechanic in their fifties, a man. Gravelly, laconic, unimpressed, low voice.', NAH),
    'mint':     ('A smooth older New York dealer in rare things, a man around sixty. Refined, dry, quietly amused.', NAH),
    'mrokafor': ('A Nigerian American man in his fifties. Deep, tired, dignified, quiet voice.', NAH),
    'rosalind': ('A Caribbean American woman in her forties who runs a small restaurant. Full, direct, proud voice.', NAH),
    'lind':     ('A frail Swedish American widow around eighty. Soft, slow, gentle, slightly trembling voice.', NAH),
    'holm':     ('A suspicious city councillor, a woman in her fifties, American. Crisp, condescending, polite.', NAH),
    'teo':      ('A young American waiter, male, about twenty. Quiet, nervous, grateful, light voice.', NAH),
    'vale':     ('A charming but dangerous corporate director, a man in his fifties, American. Rich, loud after-dinner voice.', NAH),
    'arbeiter1': ('A New York road worker, a man in his fifties. Gruff, flat, fed up, working class Brooklyn accent.', NAH),
    'arbeiter2': ('A young Black American road worker, a man in his twenties. Easy going, dry, mid voice.', NAH),
    'helios':   ('A polished American spokesman in a television commercial, a man in his forties. Warm, smooth, optimistic, measured.', FUNK),
}
# speakers without a voice of their own: the radio in Fire Station 9 is METRO 9, so the anchor reads it
VORLAGE = {'radio': 'reyes', 'bennett': 'ballast'}
ROLLEN['radio'] = ROLLEN['reyes']
ROLLEN['bennett'] = ROLLEN['ballast']
PROBE = 'Listen to me. The street is not safe any more, so we go now, together, and nobody stays behind.'


def modell(name):
    from qwen_tts import Qwen3TTSModel
    torch.manual_seed(9)
    return Qwen3TTSModel.from_pretrained(name, device_map='cpu', dtype=torch.float32)


def worte(t):
    return re.findall(r"[a-z']+|\d+", t.lower().replace('’', "'"))


def vorlagen(wer):
    m = modell('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign')
    for w in wer:
        a, sr = m.generate_voice_design(text=PROBE, language='English', instruct=ROLLEN[w][0])
        sf.write(os.path.join(ORT, f'vorlage_{w}.wav'), a[0], sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ORT, f'vorlage_{w}.wav'), '-b:a', '64k', os.path.join(ORT, f'vorlage_{w}.mp3')], check=True)
        os.remove(os.path.join(ORT, f'vorlage_{w}.wav'))
        print('vorlage', w, flush=True)


def zeilen(wer):
    from transformers import pipeline
    alle = json.loads(subprocess.check_output(['node', os.path.join(HIER, 'figuren_liste.mjs')], cwd=WURZEL))
    datei = lambda z: os.path.join(ORT, z['key'].replace(':', '_') + '.mp3')
    offen = [z for z in alle if z['wer'] in wer and not os.path.exists(datei(z))]
    if not offen:
        return print('nothing to do')
    m = modell('Qwen/Qwen3-TTS-12Hz-1.7B-Base')
    hoer = pipeline('automatic-speech-recognition', model='openai/whisper-base.en', device='cpu')
    for w in wer:
        meine = [z for z in offen if z['wer'] == w]
        if not meine:
            continue
        stimme = m.create_voice_clone_prompt(ref_audio=os.path.join(ORT, f'vorlage_{VORLAGE.get(w, w)}.mp3'), ref_text=PROBE)
        for z in meine:
            text = z['text'].replace('AEGIS', 'Aegis').replace('HELIOS', 'Helios').replace('raus da', 'rouse dah').replace('*', '')
            best = None
            for versuch in range(3):
                torch.manual_seed(9 + versuch)
                a, sr = m.generate_voice_clone(text=text, language='English', voice_clone_prompt=stimme,
                                               max_new_tokens=min(600, 60 + len(text) * 2))
                sf.write('/tmp/figur.wav', a[0], sr)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/figur.wav', '-ar', '16000', '/tmp/figur16.wav'], check=True)
                gehoert = hoer('/tmp/figur16.wav')['text']
                g = difflib.SequenceMatcher(None, worte(text), worte(gehoert)).ratio()
                if best is None or g > best[0]:
                    best = (g, a[0], sr, gehoert)
                if g > 0.93:
                    break
            sf.write('/tmp/figur.wav', best[1], best[2])
            fertig('/tmp/figur.wav', ROLLEN[w][1], datei(z), ZIEL)
            print(f'{best[0]:.2f}', w, len(best[1]) / best[2], 's |', text[:60], '' if best[0] > 0.93 else '| heard: ' + best[3], flush=True)


if __name__ == '__main__':
    os.makedirs(ORT, exist_ok=True)
    was, wer = sys.argv[1], sys.argv[2:] or list(ROLLEN)
    {'vorlagen': vorlagen, 'zeilen': zeilen}[was](wer)
