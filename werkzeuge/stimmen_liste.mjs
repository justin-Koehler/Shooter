// Lines that the code itself speaks (mission machine, calls) and the robots' barks; they get a recorded voice.
// node werkzeuge/stimmen_liste.mjs  → JSON [{ wer, text, key, lage, oft?, ton? }] on stdout (read by werkzeuge/stimmen.py)
// lage: what is going on (funk = story radio, else the step type: kampf, halte, sicher …, ruf = bark) – the emotion tagger reads it.
// oft: the line can play again and again → several takes. ton: optional emotion override (a field on the step or line,
// or the third entry in FESTE; see TOENE in stimmen.py).
import { RUFE } from '../quelle/taktik.js';
import { stimmKey } from '../quelle/stimme.js';
import { SPRUECHE } from '../quelle/kampagne.js';

// lines the code says itself (kampagne.js, main.js) – keep in step with the code
// [wer, text, ton?, einmal?] – all of them may repeat (boxes, abductions, spotting) unless einmal
export const FESTE = [
  ['oskar', 'Thank you. My knees thank you too.', 'warm'],
  ['mara', 'They took him, Jonas.', 'sorge', 1],
  ['laeufer', 'Sir, this district is being secured.'],
  ['oskar', "I'm sixty-one. I've been escorted out of better places.", 'trocken', 1],
  ['oskar', "Lights on. Let's see them measure anything now."],
  ['oskar', 'Red light. They actually stop for those.'],
  ['laeufer', 'Please step back.'],
  ['spaeher', 'Position measured. Crews, to this point.'],
  // Funke's ultimate (main.js, bible: spoken quietly)
  ['funke', 'Backfire.', 'leise'],
  // the crowd at the monument (kampagne.js _leute)
  ['laeufer', "Ma'am, please come with us. You will not be harmed."],
  ['mara', "They're taking someone from the monument! Ten seconds, Jonas!", 'angst'],
  ['mara', 'Got them back. Keep that circle tight.', 'erleichtert'],
  ['mara', "They're gone. Into a drone. I couldn't see where.", 'sorge'],
  // Oskar calls out robots (kampagne.js _begleite)
  ...['Up high, ahead!', 'Up high, left!', 'Up high, right!', 'Up high, behind you!', 'Behind you!', 'Straight ahead!', 'Left, on the street!', 'Right, on the street!'].map((t) => ['oskar', t, 'dringend']),
];

export function zeilen() {
  const aus = [], schon = new Set();
  const dazu = (wer, text, lage, mehr = {}) => {
    if (!wer || !text) return;
    const key = stimmKey(wer, text); if (schon.has(key)) return; schon.add(key);
    const z = { wer, text, key, lage };
    if (mehr.oft) z.oft = 1;
    if (mehr.ton) z.ton = mehr.ton;
    aus.push(z);
  };
  for (const [wer, text, ton, einmal] of FESTE) dazu(wer, text, 'fest', { ton, oft: !einmal });
  // the varied calls (kampagne.js SPRUECHE): Mara at the monument and for Oskar, the Walkers' polite words – said often
  const WER = { leuteFort: 'mara', leuteFrei: 'mara', leuteWeg: 'mara', laeuferLeute: 'laeufer', laeuferOskar: 'laeufer', oskarWeg: 'mara' };
  const TON = { leuteFort: 'dringend', leuteFrei: 'erleichtert', leuteWeg: 'sorge', oskarWeg: 'sorge' };
  for (const [art, L] of Object.entries(SPRUECHE)) for (const t of L) dazu(WER[art], t, 'fest', { ton: TON[art], oft: 1 });
  for (const L of Object.values(RUFE)) for (const t of L) dazu('laeufer', t, 'ruf', { oft: 1 });
  return aus;
}

if (import.meta.url === `file://${process.argv[1]}`) process.stdout.write(JSON.stringify(zeilen(), null, 1));
