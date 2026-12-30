// Awards on the end screen (Justin's design, section 23). Only what the run really counted; at most three, the best first.
// w: { roboter, combo, kopf, bosse, welle, sekunden, rekord, raus }
const LISTE = [
  ['Trickshot', 'crosshair', (w) => w.kopf >= 10 && w.kopf / Math.max(1, w.roboter) >= 0.4, (w) => `${w.kopf} headshots`],
  ['Unstoppable', 'chain', (w) => w.combo >= 12, (w) => `combo of ${w.combo}`],
  ['Boss Breaker', 'crown', (w) => w.bosse >= 1, (w) => `${w.bosse} ${w.bosse === 1 ? 'boss' : 'bosses'} down`],
  ['Way Out', 'door', (w) => w.raus, () => 'left on your own terms'],
  ['Spark Storm', 'flame', (w) => w.sekunden >= 60 && w.roboter / (w.sekunden / 60) >= 14, (w) => `${Math.round(w.roboter / (w.sekunden / 60))} robots a minute`],
  ['Holding On', 'shield', (w) => w.sekunden >= 480, (w) => `${Math.floor(w.sekunden / 60)} minutes`],
  ['Scrapyard', 'gear', (w) => w.roboter >= 60, (w) => `${w.roboter} robots`],
];
const WIE = ['Ten headshots in one run', 'A combo of twelve', 'Beat a boss', 'Extract from Infinity', 'Fourteen robots a minute', 'Stand for eight minutes', 'Sixty robots in one run'];
export const ALLE_ORDEN = LISTE.map(([name, zeichen], i) => ({ name, zeichen, wie: WIE[i] }));
export function auszeichnungen(w = {}) {
  const v = { roboter: 0, combo: 0, kopf: 0, bosse: 0, sekunden: 0, ...w };
  return LISTE.filter((l) => l[2](v)).slice(0, 3).map(([name, zeichen, , text]) => ({ name, zeichen, text: text(v) }));
}
