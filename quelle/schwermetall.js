// HEIST 02, Heavy Metal (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7: an AEGIS transporter, a moving
// arena, 1,800 ₵). Pure rules, the route and everything that is said; schwermetallspiel.js puts it into the game,
// tests/schwermetall.test.mjs checks it. Story, spots, lines, reputation and the two smaller payouts are a first proposal.

import { strassenHoehe } from './gelaende.js';

// stages: '' not started → tipp → lauer → fahrt → halt → ladung → flucht → wahl → fertig
export const STUFEN = ['', 'tipp', 'lauer', 'fahrt', 'halt', 'ladung', 'flucht', 'wahl', 'fertig'];
export const LAUER = [-48, -32.5];   // where you wait for it, on the south kerb of Water Street

// preparation at Echo's: one edge, not both
export const HILFEN = {
  rohr: { titel: 'Spike the roof cannon', unter: 'No shells when it stops', satz: 'I sent its cannon a software update. It is a very quiet cannon now.' },
  funk: { titel: 'Jam the drone link', unter: 'Only one drone answers each time', satz: 'Half their drones will be listening to late-night radio.' },
};

export const MOTH = { da: 'There it is. Get on the roof and cut three locks. It will not stop for you.', weg: 'You have it. Every AEGIS unit has your face now. Lose them!' };

// the three locks on the roof, [u, v] in the transporter's own space (x forward); schnell: this hero is through in half the time
export const SCHLOESSER = [
  { u: -2.8, v: 0, schnell: 'funke', was: 'Cut the rear lock', satz: 'Lock one. The crate knows we are here.' },
  { u: -0.8, v: 0.8, schnell: 'ori', was: 'Open the side seal', satz: 'Two. They are sending more, hold on!' },
  { u: 0.9, v: -0.8, schnell: 'chalk', was: 'Blind the lock sensor', satz: 'Three. That is the hatch. It is braking!' },
];
export const DAUER = 3;   // s to hold a spot on the roof; half for the lock's own hero
export const NAH = 1.1;   // m round the lock

export const TEMPO = [5, 6, 7];   // m/s, faster with every lock that gives (the heroes run 8.6)
export const DROHNEN = 2;         // per wave: one at the start, one after each of the first two locks
export const DROHNEN_HOECHSTENS = 3;   // in the air at once
// who gets out when it stops: [kind, metres behind the middle, to the side]
export const WACHE = [['commander', 7, 0], ['bulwark', 9, -2], ['trooper', 8, 2], ['trooper', 10, 1]];

export const WAHLEN = [
  { id: 'behalten', titel: 'Keep the haul', lohn: 1800, unter: 'Moth shrugs. Cash is cash', ruf: { volk: -8, unterwelt: 5, aegis: -10 }, trauen: {}, moth: 'Eighteen hundred. Clean work. I will not ask whose it was.', news: 'AEGIS lost a transporter load on Water Street. Owners of confiscated property are told to expect nothing back.' },
  { id: 'zurueck', titel: 'Give the things back', lohn: 600, unter: 'A finder’s share only', ruf: { volk: 20, haendler: 10, aegis: -10 }, trauen: { mercy: 3, moth: 1 }, moth: 'Rings, a violin, somebody’s papers. You will knock on all those doors? Of course you will.', news: 'Things seized by AEGIS are turning up on doorsteps in Brooklyn. Nobody saw who brought them.' },
  { id: 'liste', titel: 'Hand Moth the manifest', lohn: 1200, unter: 'She has been looking for one like it', ruf: { unterwelt: 10, forscher: 10, aegis: -10, helios: -10 }, trauen: { moth: 4, echo: 1 }, moth: 'A HELIOS manifest. Not the night my brother drove. But the same handwriting.', news: 'AEGIS will not say what was in the transporter stopped on Water Street. HELIOS says there was no transporter.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));

// the loop it drives: Water Street, Fulton Avenue, Myrtle Avenue, Station Street. Only the corners are given; between them it
// takes the shortest free way, round whatever stands in the street (like the backup in anfahrt.js)
export const ECKEN = [[-80, -38], [-6, -40], [0, -80], [-6, -125], [-62, -125], [-116, -125], [-92, -90], [-90, -46]];
// A: an Anfahrt (anfahrt.js) for its grid of free street cells → the way, or null
export function route(A) {
  const Z = ECKEN.map(([x, z]) => A._zelle(x, z, 0, 10)); if (Z.some((z) => !z)) return null;
  let P = [];
  for (let n = 0; n < Z.length; n++) {
    // flooded from the next corner, so the chain from this one leads there
    let q = A._flut(Z[(n + 1) % Z.length]).get(Z[n][0] * 4096 + Z[n][1]); if (!q) return null;
    for (; q.vor; q = q.vor) P.push([q.i * 2, q.j * 2]);
  }
  // round off the steps of the grid
  for (let n = 0; n < 4; n++) P = P.map((p, i) => { const a = P.at(i - 1), b = P[(i + 1) % P.length]; const q = [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; return A.V._frei(q[0], q[1], 1.3, strassenHoehe(q[0], q[1])) ? q : p; });
  const S = [0]; for (let i = 1; i <= P.length; i++) S.push(S[i - 1] + Math.hypot(P[i % P.length][0] - P[i - 1][0], P[i % P.length][1] - P[i - 1][1]));
  const l = S[P.length];
  // two laps in a row, so that the front and rear axle can always be read ahead of the middle
  return { P: [...P, ...P, P[0]], S: [...S.slice(0, -1), ...S.map((s) => s + l)], l };
}

export class Schwermetall {
  constructor(s = {}) {
    // a ride that was interrupted starts again at the ambush spot
    this.stufe = STUFEN.includes(s.stufe) ? (['fahrt', 'halt', 'ladung', 'flucht'].includes(s.stufe) ? 'lauer' : s.stufe) : '';
    this.hilfe = HILFEN[s.hilfe] ? s.hilfe : null; if (this.stufe === 'lauer' && !this.hilfe) this.stufe = 'tipp';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.schloss = 0; this.halten = 0;
  }
  stand() { return { stufe: this.stufe, hilfe: this.hilfe, wahl: this.wahl }; }
  get drin() { return ['fahrt', 'halt', 'ladung'].includes(this.stufe); }
  starte() { if (this.stufe) return false; this.stufe = 'tipp'; return true; }
  vorbereite(h) { if (this.stufe !== 'tipp' || !HILFEN[h]) return false; this.hilfe = h; this.stufe = 'lauer'; return true; }
  los() { if (this.stufe !== 'lauer') return false; this.stufe = 'fahrt'; this.schloss = this.halten = 0; return true; }
  get welle() { return this.hilfe === 'funk' ? DROHNEN - 1 : DROHNEN; }
  // u, v: where the hero stands on the roof (null: not on it). → true: a lock has just given
  knacke(dt, u, v, held) {
    const q = SCHLOESSER[this.schloss];
    if (this.stufe !== 'fahrt' || u === null || Math.hypot(u - q.u, v - q.v) > NAH) { this.halten = Math.max(0, this.halten - dt); return false; }
    if ((this.halten += dt) < (held === q.schnell ? DAUER / 2 : DAUER)) return false;
    this.halten = 0; if (++this.schloss === SCHLOESSER.length) this.stufe = 'halt'; return true;
  }
  frei(feinde) { if (this.stufe !== 'halt' || feinde > 0) return false; this.stufe = 'ladung'; return true; }
  nimm() { if (this.stufe !== 'ladung') return false; this.stufe = 'flucht'; return true; }
  entkommen(weit, fahndung) { if (this.stufe !== 'flucht' || fahndung > 0 || weit < 40) return false; this.stufe = 'wahl'; return true; }
  abbruch() { if (!this.drin && this.stufe !== 'flucht') return false; this.stufe = 'lauer'; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}
