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
import { readFileSync } from 'node:fs';
import { STIMME_VON } from '../quelle/raubsprache.js';
import * as BANKRAUB from '../quelle/raubzug.js';
import * as FRACHT from '../quelle/gueterzug.js';
import * as MUSEUM from '../quelle/sammler.js';
import * as STROM from '../quelle/blackout.js';
import * as GALA from '../quelle/gala.js';
import * as GOD from '../quelle/godcomplex.js';
import { stimmKey } from '../quelle/stimme.js';
import { WACHE_ZEILEN } from '../quelle/erste_wache.js';
import { STRASSE_ZEILEN } from '../quelle/erste_strasse.js';
import { GESPRAECH, SCAN } from '../quelle/offenzug.js';
import { WARNUNGEN } from '../quelle/erste_grenze.js';
import { SAETZE as SCHLUSS } from '../quelle/neues_brooklyn.js';
import { ZEILEN as NACHRISS } from '../quelle/nach_dem_riss.js';
import { ZEILEN as HOLLOW } from '../quelle/erstes_hollow.js';
import { VERLETZTE } from '../quelle/erste_sammelpunkt.js';
import { ENTDECKEN, MELDUNGEN } from '../quelle/wache_danach.js';

// lines the code says itself (offenspiel.js, offenleben.js, main.js) – keep in step with the code
export const FEST = [
  ['ruiz', 'Keller, coffee is ready and the truck is not. Come outside when you are awake.'],
  ['zentrale', 'All units: something just opened over Downtown. Stay where you are. Watch it.'],
  ['aegis', 'Unregistered activity. A unit has been sent to verify.'],
  ['aegis', 'Extermination protocol. All units. No more questions.'],
  ['funke', 'Got you. Run – that way, away from the street.'],
  ['aegis', 'Attention. Security protocol activated. All residents are requested to leave the streets.'],
  ['aegis', 'Security area cleared. Regular city operation resumes.'],
  ['aegis', 'Evacuation order. Residents, get indoors. Line A is not stopping at Station 9.'],
  // erste_grenze.js, offenzug.js
  ['funke', 'Hey. Your mum is right there. I have got you.'],
  ['frau', 'Run! Baby, run!'],
  ['funke', 'Get your head down!'],
  ['diaz', 'Jonas! Hold it, I am coming.'],
  ...[0, 1, 2].map((n) => ['funke', finisherSpruch('funke', n)]),
];

// Heists 01 and 03 to 07: what is written in the rules files, plus every sentence written out inside a sage(d, …) call.
function raubZeilen() {
  const L = [], sag = (name, text) => L.push([STIMME_VON[name], text]);
  for (const b of BANKRAUB.BETROFFENE) for (const t of [...b.satz, ...Object.values(b.dank)]) sag(b.wer, t);
  for (const [held, t] of Object.entries(BANKRAUB.HELDENSAETZE)) L.push([held, t]);
  for (const a of BANKRAUB.AUFGABEN) L.push([a.held, a.fertig]);
  for (const R of [BANKRAUB, FRACHT, MUSEUM, STROM, GALA, GOD]) for (const w of R.WAHLEN) { sag('Moth', w.moth); sag('Metro 9', w.news); }
  for (const [name, R] of [['Mint', FRACHT], ['Echo', MUSEUM], ['Rook', STROM], ['Mint', GALA], ['Echo', GOD]]) for (const h of Object.values(R.HILFEN)) sag(name, h.satz);
  for (const q of Object.values(MUSEUM.STELLEN)) sag('Echo', q.satz);
  for (const q of Object.values(STROM.STELLEN)) if (q !== STROM.STELLEN.zelle) sag('Rook', q.satz);   // the last one only as 'Lights out. …'
  sag('Rook', `Lights out. All of them. ${STROM.STELLEN.zelle.satz}`);
  for (const t of Object.values(GOD.SAETZE)) sag('Echo', t);
  for (const g of GALA.GAESTE) { if (g.id !== 'teo') sag(g.name, g.frage); for (const a of g.antworten) if (!/^(Teo|Vale|The guest) /.test(a.dann)) sag(g.name, a.dann); }   // narration stays silent
  for (const n of ['raubzug', 'gueterzug', 'sammler', 'blackout', 'gala', 'god']) {
    const code = readFileSync(new URL(`../quelle/${n}spiel.js`, import.meta.url), 'utf8');
    for (const [, name, rest] of code.matchAll(/sage\(d, '([^']+)', (?=(.*))/g)) {
      const arg = rest.slice(0, rest.search(/, [\d.]+\);/));   // up to the seconds
      for (const [, t] of arg.matchAll(/'((?:[^'\\]|\\.){8,})'/g)) sag(name, t);
    }
  }
  return L;
}

export function figurenZeilen() {
  const aus = new Map(), gesehen = new Set();
  const dazu = (wer, text) => { if (wer === 'erzaehler' || !text) return; const t = text.replace(/\|/g, ' '), key = stimmKey(wer, t); aus.set(key, { wer, text: t, key }); };
  const geh = (o) => {
    if (!o || typeof o !== 'object' || gesehen.has(o)) return; gesehen.add(o);
    if (typeof o.wer === 'string' && typeof o.text === 'string') dazu(o.wer, o.text);
    for (const v of Object.values(o)) geh(v);
  };
  geh([MISSION01, LOCKDOWN, OFFEN_MISSIONEN]);
  for (const [wer, text] of [...raubZeilen(), ...FEST, ...RETTUNG, ...WACHE_ZEILEN, ...STRASSE_ZEILEN, ...RISS, ...Object.values(NACHRISS), ...Object.values(HOLLOW)]) dazu(wer, text);
  for (const [, wer, text] of SAETZE) dazu(STIMME[wer], text);
  for (const [held, liste] of Object.entries(TAETIG)) for (const [, text] of liste) dazu(held, text);
  for (const h of Object.values(HILFEN)) dazu('echo', h.satz);
  for (const text of [...Object.values(MOTH), ...SCHLOESSER.map((q) => q.satz), ...WAHLEN.map((w) => w.moth)]) dazu('moth', text);
  for (const w of WAHLEN) dazu('reyes', w.news);
  for (const [, wer, text] of [...GESPRAECH, ...SCAN, ...SCHLUSS]) dazu(wer, text);
  for (const [, text] of WARNUNGEN) dazu('voss', text);
  for (const t of DURCHSAGEN) dazu('aegis', t);
  for (const q of [...VERLETZTE.map((v) => v.zeilen), ...ENTDECKEN.map((e) => e[3])]) for (const [wer, text] of q) dazu(wer, text);
  for (const t of MELDUNGEN) dazu('radio', t);
  for (const e of EINSAETZE) dazu('zentrale', e.text);
  for (const e of FAHNDUNG) dazu('ruiz', e.text);
  for (const L of Object.values(RUIZ)) for (const t of L) dazu('ruiz', t);
  for (const t of Object.values(METRO)) dazu('reyes', t);
  return [...aus.values()];
}

if (import.meta.url === `file://${process.argv[1]}`) process.stdout.write(JSON.stringify(figurenZeilen(), null, 1));
