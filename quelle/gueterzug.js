// HEIST 03, Dead Freight (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7: a freight train, the fight is on
// the moving train, 3,500 ₵). Pure rules, the cars and everything that is said; gueterzugspiel.js puts it into the game,
// tests/gueterzug.test.mjs checks it. Story, cars, lines, reputation and the two smaller payouts are a first proposal.

// stages: '' not started → tipp → lauer → fahrt (fight forward) → kiste → bremse → halt (rolls into Station 9) → flucht → wahl → fertig
export const STUFEN = ['', 'tipp', 'lauer', 'fahrt', 'kiste', 'bremse', 'halt', 'flucht', 'wahl', 'fertig'];
const UNTERWEGS = ['fahrt', 'kiste', 'bremse', 'halt'];

export const HILFEN = {
  plan: { titel: 'Forge the guard roster', unter: 'One guard less on every car', satz: 'Somebody is having a very long breakfast. Three somebodies.' },
  kuppel: { titel: 'Grease the brake wheel', unter: 'Brake and box open twice as fast', satz: 'I oiled it myself. Do not ask how I got up there.' },
};

// the train, front first: cars PITCH metres apart along the track, car 0 is the locomotive
export const PITCH = 10, DECK = 0.6;   // floor of the wagons over the rails
export const WAGEN = ['lok', 'tresor', 'waechter', 'kisten', 'kisten', 'ende'];
export const EINSTIEG = 5;
// who holds which car: [kind, along the car, to the side]
export const WACHEN = { 4: [['trooper', 1.5, -0.6], ['trooper', -1, 0.6]], 3: [['trooper', 2.5, 0.6], ['bulwark', 0.5, 0]], 2: [['commander', 1, 0], ['trooper', 3, -0.6], ['trooper', 2, 0.7]] };
export const wache = (wagen, hilfe) => (WACHEN[wagen] || []).slice(0, hilfe === 'plan' ? -1 : undefined);

// the two places one holds by simply standing there: the strongbox in car 1, the brake wheel at the back of the locomotive
// (car, u along it, v to the side); schnell: this hero needs half the time
export const KISTE = { wagen: 1, u: -4.2, v: 0.4, schnell: 'funke', was: 'Cut the strongbox open' };
export const BREMSE = { wagen: 0, u: -3.9, v: 0, schnell: 'chalk', was: 'Wind the brake wheel' };
export const DAUER = 4, NAH = 1.2;
export const TEMPO = 6;   // m/s

export const WAHLEN = [
  { id: 'behalten', titel: 'Sell the lot', lohn: 3500, unter: 'Mint pays well for HELIOS crates', ruf: { unterwelt: 8, haendler: 4, volk: -10, aegis: -10 }, trauen: { mint: 4 }, moth: 'Three and a half thousand. That crate had names on it. I stopped reading.', news: 'HELIOS reports a freight loss on Line A. It declines to say what the train carried.' },
  { id: 'medizin', titel: 'Take it to Mercy', lohn: 900, unter: 'It was medicine. Moth covers your costs', ruf: { volk: 20, aegis: -10, helios: -6 }, trauen: { mercy: 4, moth: 1 }, moth: 'Forty people sleep behind her door. Tonight they sleep with medicine.', news: 'A clinic under the tracks says it has insulin for a year. It does not say from whom.' },
  { id: 'teilen', titel: 'Half and half', lohn: 1900, unter: 'Half to Mercy, half to Mint', ruf: { volk: 8, unterwelt: 6, aegis: -10 }, trauen: { mercy: 2, mint: 2 }, moth: 'Half a good deed. Around here that counts.', news: 'Crates with HELIOS stamps are turning up in Brooklyn, some on a market table, some on sickbeds.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));

export class Gueterzug {
  constructor(s = {}) {
    // a ride that was interrupted starts again on the platform
    this.stufe = STUFEN.includes(s.stufe) ? ([...UNTERWEGS, 'flucht'].includes(s.stufe) ? 'lauer' : s.stufe) : '';
    this.hilfe = HILFEN[s.hilfe] ? s.hilfe : null; if (this.stufe === 'lauer' && !this.hilfe) this.stufe = 'tipp';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.halten = 0;
  }
  stand() { return { stufe: this.stufe, hilfe: this.hilfe, wahl: this.wahl }; }
  get drin() { return UNTERWEGS.includes(this.stufe); }
  starte() { if (this.stufe) return false; this.stufe = 'tipp'; return true; }
  vorbereite(h) { if (this.stufe !== 'tipp' || !HILFEN[h]) return false; this.hilfe = h; this.stufe = 'lauer'; return true; }
  los() { if (this.stufe !== 'lauer') return false; this.stufe = 'fahrt'; this.halten = 0; return true; }
  // all guard cars are cleared
  frei(feinde, wagenOffen) { if (this.stufe !== 'fahrt' || feinde > 0 || wagenOffen > 0) return false; this.stufe = 'kiste'; return true; }
  // the spot to hold now, or null
  get stelle() { return this.stufe === 'kiste' ? KISTE : this.stufe === 'bremse' ? BREMSE : null; }
  dauer(held) { const q = this.stelle; return q ? DAUER / (held === q.schnell ? 2 : 1) / (this.hilfe === 'kuppel' ? 2 : 1) : 0; }
  // u, v: where the hero stands in the car of the spot (null: not on it). → true: done
  halte(dt, u, v, held) {
    const q = this.stelle;
    if (!q || u === null || Math.hypot(u - q.u, v - q.v) > NAH) { this.halten = Math.max(0, this.halten - dt); return false; }
    if ((this.halten += dt) < this.dauer(held)) return false;
    this.halten = 0; this.stufe = q === KISTE ? 'bremse' : 'halt'; return true;
  }
  angekommen() { if (this.stufe !== 'halt') return false; this.stufe = 'flucht'; return true; }
  entkommen(weit, fahndung) { if (this.stufe !== 'flucht' || fahndung > 0 || weit < 40) return false; this.stufe = 'wahl'; return true; }
  abbruch() { if (!this.drin && this.stufe !== 'flucht') return false; this.stufe = 'lauer'; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}

// how far along the track car n sits when the front car (0) is at s
export const platz = (s, n) => s - n * PITCH;
// speed while rolling into the station: brakes so that it comes to rest after `rest` metres
export const bremsTempo = (v, rest) => (rest < 0.05 ? 0 : Math.min(v, Math.sqrt(1.2 * rest)));

// a body kept on a car while it moves: from the car's old pose (x, z, a) to its new one, never over the edge.
// k: { x, z }, g: Traeger after stelle() → the turn of the car (rad)
export function mitnehmen(k, g, hu = 4.4, hv = 1.2) {
  const c0 = Math.cos(g.pa), s0 = Math.sin(g.pa), c = Math.cos(g.a), s = Math.sin(g.a), x = k.x - g.px, z = k.z - g.pz;
  const u = Math.max(-hu, Math.min(hu, x * c0 + z * s0)), v = Math.max(-hv, Math.min(hv, -x * s0 + z * c0));
  k.x = g.x + u * c - v * s; k.z = g.z + u * s + v * c; return Math.atan2(Math.sin(g.a - g.pa), Math.cos(g.a - g.pa));
}
