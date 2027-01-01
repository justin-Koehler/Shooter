// The lines of today's game (mission 01, lockdown, open world) that get a Qwen voice (werkzeuge/figuren_stimmen.py).
// node werkzeuge/figuren_liste.mjs → JSON [{ wer, text, key }]
import { MISSION01 } from '../quelle/mission01.js';
import { LOCKDOWN } from '../quelle/lockdown.js';
import { OFFEN_MISSIONEN } from '../quelle/offenmissionen.js';
import { EINSAETZE, FAHNDUNG, RUIZ, METRO } from '../quelle/offenplan.js';
import { finisherSpruch } from '../quelle/finisher.js';
import { DURCHSAGEN } from '../quelle/stadt_propaganda.js';
import { ZEILEN as RETTUNG } from '../quelle/rettung.js';
import { STIMMEN as RISS } from '../quelle/risssequenz.js';
import { SAETZE, STIMME } from '../quelle/intro.js';
import { TAETIG } from '../quelle/heldenalltag.js';
import { HILFEN, MOTH, SCHLOESSER, WAHLEN } from '../quelle/schwermetall.js';
import { stimmKey } from '../quelle/stimme.js';
import { WACHE_ZEILEN } from '../quelle/erste_wache.js';
import { GESPRAECH, SCAN } from '../quelle/offenzug.js';
import { WARNUNGEN } from '../quelle/erste_grenze.js';
import { SAETZE as SCHLUSS } from '../quelle/neues_brooklyn.js';
import { ZEILEN as NACHRISS } from '../quelle/nach_dem_riss.js';
import { ZEILEN as HOLLOW } from '../quelle/erstes_hollow.js';

// lines the code says itself (offenspiel.js, offenleben.js, main.js) – keep in step with the code
export const FEST = [
  ['ruiz', 'Keller, coffee is ready and the truck is not. Come outside when you are awake.'],
  ['zentrale', 'All units: something just opened over Downtown. Stay where you are. Watch it.'],
  ['aegis', 'Unregistered activity. A unit has been sent to verify.'],
  ['aegis', 'Extermination protocol. All units. No more questions.'],
  ['funke', 'Got you. Run – that way, away from the street.'],
  // erste_grenze.js, offenzug.js
  ['funke', 'Hey. Your mum is right there. I have got you.'],
  ['frau', 'Run! Baby, run!'],
  ['funke', 'Get your head down!'],
  ['diaz', 'Jonas! Hold it, I am coming.'],
  ...[0, 1, 2].map((n) => ['funke', finisherSpruch('funke', n)]),
];

export function figurenZeilen() {
  const aus = new Map(), gesehen = new Set();
  const dazu = (wer, text) => { if (wer === 'erzaehler' || !text) return; const t = text.replace(/\|/g, ' '), key = stimmKey(wer, t); aus.set(key, { wer, text: t, key }); };
  const geh = (o) => {
    if (!o || typeof o !== 'object' || gesehen.has(o)) return; gesehen.add(o);
    if (typeof o.wer === 'string' && typeof o.text === 'string') dazu(o.wer, o.text);
    for (const v of Object.values(o)) geh(v);
  };
  geh([MISSION01, LOCKDOWN, OFFEN_MISSIONEN]);
  for (const [wer, text] of [...FEST, ...RETTUNG, ...WACHE_ZEILEN, ...RISS, ...Object.values(NACHRISS), ...Object.values(HOLLOW)]) dazu(wer, text);
  for (const [, wer, text] of SAETZE) dazu(STIMME[wer], text);
  for (const [held, liste] of Object.entries(TAETIG)) for (const [, text] of liste) dazu(held, text);
  for (const h of Object.values(HILFEN)) dazu('echo', h.satz);
  for (const text of [...Object.values(MOTH), ...SCHLOESSER.map((q) => q.satz), ...WAHLEN.map((w) => w.moth)]) dazu('moth', text);
  for (const w of WAHLEN) dazu('reyes', w.news);
  for (const [, wer, text] of [...GESPRAECH, ...SCAN, ...SCHLUSS]) dazu(wer, text);
  for (const [, text] of WARNUNGEN) dazu('voss', text);
  for (const t of DURCHSAGEN) dazu('aegis', t);
  for (const e of EINSAETZE) dazu('zentrale', e.text);
  for (const e of FAHNDUNG) dazu('ruiz', e.text);
  for (const L of Object.values(RUIZ)) for (const t of L) dazu('ruiz', t);
  for (const t of Object.values(METRO)) dazu('reyes', t);
  return [...aus.values()];
}

if (import.meta.url === `file://${process.argv[1]}`) process.stdout.write(JSON.stringify(figurenZeilen(), null, 1));
