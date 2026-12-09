// All lines that get a recorded voice: chapter 1 (radio, "dabei", Oskar) and the robots' barks.
// node werkzeuge/stimmen_liste.mjs  → JSON [{ wer, text, key }] on stdout (read by werkzeuge/stimmen.py)
import { MISSIONEN } from '../quelle/kampagne_daten.js';
import { RUFE } from '../quelle/taktik.js';
import { stimmKey } from '../quelle/stimme.js';

// lines the code says itself (kampagne.js, main.js) – keep in step with the code
export const FESTE = [
  ['oskar', 'Thank you. My knees thank you too.'],
  ['mara', 'They took him, Jonas.'],
  ['laeufer', 'Sir, this district is being secured.'],
  ['oskar', "I'm sixty-one. I've been escorted out of better places."],
  ['oskar', "Lights on. Let's see them measure anything now."],
  ['oskar', 'Red light. They actually stop for those.'],
  ['laeufer', 'Please step back.'],
  ['spaeher', 'Position measured. Crews, to this point.'],
  // Funke's ultimate (main.js, bible: spoken quietly)
  ['funke', 'Backfire.'],
  // the crowd at the monument (kampagne.js _leute)
  ['laeufer', "Ma'am, please come with us. You will not be harmed."],
  ['mara', "They're taking someone from the monument! Ten seconds, Jonas!"],
  ['mara', 'Got them back. Keep that circle tight.'],
  ['mara', "They're gone. Into a drone. I couldn't see where."],
  // Oskar calls out robots (kampagne.js _begleite)
  ...['Up high, ahead!', 'Up high, left!', 'Up high, right!', 'Up high, behind you!', 'Behind you!', 'Straight ahead!', 'Left, on the street!', 'Right, on the street!'].map((t) => ['oskar', t]),
];

export function zeilen() {
  const aus = [], schon = new Set();
  const dazu = (wer, text) => { if (!wer || !text) return; const key = stimmKey(wer, text); if (schon.has(key)) return; schon.add(key); aus.push({ wer, text, key }); };
  for (const m of MISSIONEN.filter((m) => m.kapitel === 1)) {
    for (const s of m.schritte) {
      if (s.typ === 'funk') dazu(s.wer, s.text);
      for (const l of s.dabei || []) dazu(l.wer, l.text);
      for (const t of s.frei || []) dazu(s.wer, t);
      if (s.weg) dazu('mara', s.weg);
      if (s.abgefuehrt) dazu(s.wer, s.abgefuehrt);
    }
  }
  for (const [wer, text] of FESTE) dazu(wer, text);
  for (const L of Object.values(RUFE)) for (const t of L) dazu('laeufer', t);
  return aus;
}

if (import.meta.url === `file://${process.argv[1]}`) process.stdout.write(JSON.stringify(zeilen(), null, 1));
