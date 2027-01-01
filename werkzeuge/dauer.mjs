// How long the first minutes take, step by step (node werkzeuge/dauer.mjs). An estimate, not a play test:
// radio lines come from the recorded clips, scenes from their timelines; walking, searching and fighting are
// assumed for a player who does not know the way (the numbers below).
import { readFileSync } from 'node:fs';
import { FIRST } from '../quelle/erste_first.js';
import { SEKUNDEN } from '../quelle/erste_sekunden.js';
import { lesezeit } from '../quelle/kampagne.js';
import { stimmKey } from '../quelle/stimme.js';
import * as intro from '../quelle/intro.js';
import * as schluss from '../quelle/neues_brooklyn.js';

const LISTE = JSON.parse(readFileSync(new URL('../stimmen.json', import.meta.url)));
const satz = ({ wer, text }) => { const e = LISTE[stimmKey(wer, text)]; return Math.max(lesezeit(text), e ? e[2] + 0.5 : 0); };
const TEMPO = 5, UMWEG = 1.35, SUCHEN = 5, GRIFF = 1.5;   // m/s with looking around, detour, seconds to find a thing, one held key
const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * UMWEG / TEMPO;
const JE_GEGNER = { crawler: 5, drifter: 14 }, ANLAUF = 8;
// seconds a player needs for a scene (timeline in the code + what has to be done)
const SZENE = { spind: 3.6, aufstehen: 8, ben: 45, loeschen: 35, 'bringen:sand': 30, 'bringen:kisten': 30, tuer: 12, last: 10, trage: 35, bahre: 45, maedchen: 35, sammel: 22, treppe: 35, heimweg: 30, schluss: schluss.DAUER };
const ZUG = 140;

function mission(M, ort) {
  let t = 0, funkFrei = 0; const zeilen = [];
  for (const s of M.schritte) {
    const vor = t; let tun = 0;
    const ziel = s.ort || (s.orte && [s.orte.at(-1)[1], s.orte.at(-1)[2]]);
    if (s.typ === 'funk') { t = Math.max(t, funkFrei) + satz(s); funkFrei = t; }
    else {
      for (const l of s.dabei || []) funkFrei = Math.max(funkFrei, t) + satz(l);
      if (s.typ === 'geh') tun = weg(ort, s.ort) + 2;
      else if (s.typ === 'tue') { let p = ort; for (const o of s.orte) { tun += weg(p, [o[1], o[2]]) + SUCHEN + GRIFF; p = [o[1], o[2]]; } }
      else if (s.typ === 'szene') tun = (ziel ? weg(ort, ziel) + SUCHEN : 0) + SZENE[s.szene + (s.was ? ':' + s.was : '')];
      else if (s.typ === 'kampf') tun = ANLAUF + Object.entries(s.gegner).reduce((a, [g, n]) => a + JE_GEGNER[g] * n, s.vorhanden ? 3 * JE_GEGNER.crawler : 0);
      else if (s.typ === 'zug') tun = ZUG;
      t += tun;
    }
    if (ziel) ort = ziel;
    if (t > vor) zeilen.push({ s, dauer: t - vor, cp: s.cp });
  }
  return { t, zeilen, ort };
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
let summe = intro.DAUER; console.log('Intro', mmss(summe));
let ort = FIRST.start;
for (const M of [FIRST, SEKUNDEN]) {
  const r = mission(M, ort); ort = r.ort; let teil = 0;
  console.log('\n' + M.titel);
  for (const z of r.zeilen) { teil += z.dauer; console.log(`  ${mmss(summe + teil).padStart(5)}  +${z.dauer.toFixed(0).padStart(3)} s  ${z.s.typ}  ${z.s.text || z.s.ziel || ''}`); }
  summe += r.t; console.log(M.titel, mmss(r.t));
}
console.log('\nGesamt', mmss(summe));
