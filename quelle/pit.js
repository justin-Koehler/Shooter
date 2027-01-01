// THE PIT (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 6 "Untergrundkämpfe"): Bishop's ring under the
// disused station. Six ranks with his prize money, each with a champion who has a name and a story, survival waves,
// two against two with a partner, and two knockout cups.
// Pure rules and everything that is said; pitspiel.js puts them into the game, tests/pit.test.mjs checks them.
// The prizes are Justin's; champions, line-ups, wave pay and lines are a first proposal. The champions are rebuilt machines,
// not new human figures. The pair and cup prizes are a proposal too. Not here yet: fights without abilities (and so no
// melee-only cup), rift effects.

// gegner: [kind (aegis.js), life factor, name colour or null]; the first one is the champion
export const RAENGE = [
  { id: 'neuling', titel: 'Rookie', preis: 80, champion: 'Tin Lou', farbe: '#d8a34a', geschichte: 'A patrol unit Bishop pulled out of the river. It still salutes before it shoots.', gegner: [['trooper', 1.5]] },
  { id: 'strasse', titel: 'Street Fighter', preis: 160, champion: 'Two-Step', farbe: '#4ac1a8', geschichte: 'A guard hound from a closed scrapyard. It never came alone then either.', gegner: [['hound', 3], ['hound', 1]] },
  { id: 'heraus', titel: 'Contender', preis: 300, champion: 'The Door', farbe: '#5b8fe0', geschichte: 'Carried a shield at every eviction on Water Street. Now it fights the ones it locked out.', gegner: [['bulwark', 1.2]] },
  { id: 'veteran', titel: 'Veteran', preis: 550, champion: 'Old Glass', farbe: '#b06fd0', geschichte: 'Broke through windows for AEGIS for six years. Bishop says it hesitates now.', gegner: [['breacher', 2], ['trooper', 1]] },
  { id: 'champion', titel: 'Champion', preis: 1200, champion: 'Sister Static', farbe: '#e0563c', geschichte: 'A warden that went deaf to HELIOS. The crowd hums so it does not fall asleep.', gegner: [['warden', 1.6]] },
  { id: 'legende', titel: 'Legend', preis: 3000, champion: 'The Foreman', farbe: '#f2d24b', geschichte: 'Ran the loading crews at the depot until HELIOS gave it soldiers instead. It kept the habit of giving orders.', gegner: [['commander', 3], ['bulwark', 1], ['hound', 1]] },
];

// Two against two: Tin Lou, the first champion beaten, fights at your side from then on
export const PARTNER = { name: 'Tin Lou', leben: 100, schaden: 9, takt: 1.2, druck: 6 };   // druck: life lost per second with an opponent on him
export const DUOS = [
  { id: 'duo1', titel: 'The Scrap Pair', preis: 200, runden: [[['trooper', 1.5], ['hound', 2]]], duo: true },
  { id: 'duo2', titel: 'The Night Shift', preis: 500, runden: [[['bulwark', 1.2], ['breacher', 1.5]]], duo: true },
  { id: 'duo3', titel: 'The Headliners', preis: 1000, runden: [[['warden', 1.3], ['breacher', 2]]], duo: true },
];
// Knockout cups: three rounds in a row, no way up in between except giving up. titel: title fights needed first
export const TURNIERE = [
  { id: 'cup', titel: 'Street Cup', preis: 800, titelNoetig: 2, duoNoetig: 0, runden: [[['trooper', 2]], [['hound', 3], ['hound', 1.5]], [['breacher', 2.5]]] },
  { id: 'teamcup', titel: 'Team Cup', preis: 1800, titelNoetig: 2, duoNoetig: 1, duo: true, runden: [[['trooper', 2], ['trooper', 2]], [['hound', 3], ['bulwark', 1.2]], [['warden', 1.3], ['breacher', 2]]] },
];
export const RUNDENPAUSE = 5;   // s between two rounds of a cup

export const ZAEHLEN = 3;    // s before the machines come in
export const PAUSE = 7;      // s between two survival waves: time to walk out with the money
export const SIEG = 4;       // s in the ring after the last knockout
export const wellenLohn = (n) => 20 * n;
const ART = ['trooper', 'hound', 'trooper', 'bulwark', 'hound', 'breacher'];
// wave n (from 1): one more machine every second wave, at most five, tougher from wave 6 on
export function welle(n) {
  const zahl = Math.min(5, 1 + Math.floor(n / 2)), staerke = 1 + Math.max(0, n - 5) * 0.15;
  return Array.from({ length: zahl }, (_, i) => [ART[(n + i - 1) % ART.length], staerke]);
}

export class Kampf {
  // rang: index into RAENGE; karte: an entry of DUOS or TURNIERE; neither: survival
  constructor(rang = null, karte = null) {
    this.rang = rang; this.karte = karte || (rang === null ? null : { runden: [RAENGE[rang].gegner] });
    this.phase = 'zaehlen'; this.t = ZAEHLEN; this.runde = 0; this.welle = this.karte ? 0 : 1; this.topf = 0;
  }
  get duo() { return !!this.karte?.duo; }
  aufstellung() { return this.karte ? this.karte.runden[this.runde] : welle(this.welle); }
  // lebend: machines still standing → 'los' (put them up) | 'welle' (wave cleared) | 'runde' (cup round won) | 'sieg' | 'raus' | null
  schritt(dt, lebend) {
    if (this.phase === 'kampf') {
      if (lebend > 0) return null;
      if (this.karte && this.runde < this.karte.runden.length - 1) { this.runde++; this.phase = 'zaehlen'; this.t = RUNDENPAUSE; return 'runde'; }
      if (this.karte) { this.phase = 'sieg'; this.t = SIEG; return 'sieg'; }
      this.topf += wellenLohn(this.welle); this.welle++; this.phase = 'zaehlen'; this.t = PAUSE; return 'welle';
    }
    if ((this.t -= dt) > 0) return null;
    if (this.phase === 'sieg') return 'raus';
    this.phase = 'kampf'; return 'los';
  }
}
