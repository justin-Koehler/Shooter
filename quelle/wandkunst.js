// Street art for money (Justin, 31.12., economy text "Make Your Mark"): owners look for painters, the finished mural stays on
// the wall, and whoever is known gets bigger walls. Painting over AEGIS/HELIOS ads pays nothing but the underworld likes it.
// Pure rules, no picture; wandkunstspiel.js puts them into the game. Pay follows the table of the text: 30–150 ₵.

// haus, seite (0 front, 1 / -1 side wall, 2 back wall), u: metres along that wall to the middle, y: height of the middle,
// w x h: size in metres; ab: murals finished before the owner asks
export const AUFTRAEGE = [
  { id: 'hof', haus: 'h3', seite: 2, u: 4, y: 1.9, w: 3, h: 2, ab: 0, lohn: [30, 60], titel: 'Backyard wall', wer: 'Mr. Okafor', wunsch: 'Anything but grey. My kids look at this wall all day.' },
  { id: 'lager', haus: 'h3', seite: 2, u: 18, y: 1.9, w: 3, h: 2, ab: 0, lohn: [30, 60], titel: 'Behind the warehouse', wer: 'Dee', wunsch: 'Make it loud, so people stop dumping junk here.' },
  { id: 'kite', haus: 'n3', seite: -1, u: 7, y: 2.2, w: 3.6, h: 2.4, ab: 2, lohn: [60, 100], titel: 'Wall on Willow side', wer: 'Ms. Lind', wunsch: 'Something the whole block can read.' },
  { id: 'wiese', haus: 'o3', seite: 1, u: 7, y: 2.2, w: 4, h: 2.6, ab: 2, lohn: [60, 100], titel: 'Wall by the lawn', wer: 'Sal', wunsch: 'Style. My customers have it, that wall does not.' },
  { id: 'fassade', haus: 'h4', seite: 2, u: 11.5, y: 3.2, w: 7, h: 4.6, ab: 4, lohn: [100, 150], titel: 'Whole facade', wer: 'The neighbors', wunsch: 'We saw your work. The big one is yours.' },
];
// the AEGIS posters of stadt_propaganda.js; only there to paint over while they hang
export const WERBUNG = [
  { id: 'ad_bodega', haus: 'bodega', seite: 1, u: 3.55, y: 1.85, w: 4.1, h: 2.2 },
  { id: 'ad_buch', haus: 'buch', seite: -1, u: 3.35, y: 1.85, w: 4.1, h: 2.2 },
  { id: 'ad_q1', haus: 'q1', seite: -1, u: 4.35, y: 1.85, w: 4.1, h: 2.2 },
].map((q) => ({ ...q, illegal: true, titel: 'AEGIS ad', wer: 'Nobody asked for this' }));

export const MINDEST = 0.2;   // share of the wall that has to carry paint before it counts as a piece
export const RUF = { unterwelt: 6, kuenstler: 4, aegis: -5, helios: -5 };   // for a painted-over ad

// → ₵, in steps of five: how much of the wall, how many colours, signed or not
export function lohn(a, deckung, farben, signiert) {
  if (a.illegal || deckung < MINDEST) return 0;
  const g = 0.55 * Math.min(1, (deckung - MINDEST) / 0.5) + 0.3 * Math.min(1, (farben - 1) / 2) + (signiert ? 0.15 : 0);
  return Math.round((a.lohn[0] + (a.lohn[1] - a.lohn[0]) * Math.max(0, g)) / 5) * 5;
}

// what is painted stays: id → picture (data URL)
export class Wandkunst {
  constructor(json) {
    let s = {}; try { s = JSON.parse(json) || {}; } catch { /* nothing painted yet */ }
    const bekannt = new Set([...AUFTRAEGE, ...WERBUNG].map((a) => a.id));
    this.werke = Object.fromEntries(Object.entries(s.werke || {}).filter(([id, b]) => bekannt.has(id) && typeof b === 'string'));
  }
  // murals done on commission: what the owners talk about
  get bekannt() { return AUFTRAEGE.filter((a) => this.werke[a.id]).length; }
  // walls still waiting; werbung: the posters hang
  offene(werbung) { const n = this.bekannt; return [...AUFTRAEGE.filter((a) => n >= a.ab), ...(werbung ? WERBUNG : [])].filter((a) => !this.werke[a.id]); }
  fertig(id, bild) { if (this.werke[id]) return false; this.werke[id] = bild; return true; }
  stand() { return { werke: this.werke }; }
}
