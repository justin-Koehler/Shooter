// Plaza waves as a run (11 Dec): score with a combo multiplier, upgrades between waves, power-ups, run stats.
// Pure rules, no picture; platzlauf.js wires it to the fight.
import { ARTEN } from './gegner.js';

// Punkte für einen erledigten Roboter: spätere Level zählen mehr, Kopftreffer geben einen Zuschlag.
export const punkteFuer = (art, welle, kopf) => Math.round(ARTEN[art].punkte * (1 + (Math.max(1, welle) - 1) * 0.1) * (kopf ? 1.25 : 1));

export const FENSTER = 3.5;                 // seconds between kills that keep the combo alive
export const KRAFT_DAUER = 10;              // Overdrive power-up: double damage
// combo → multiplier: the steps are few and easy to read
export const STUFEN = [[25, 4], [15, 3], [10, 2.5], [6, 2], [3, 1.5]];
export const multi = (combo) => (STUFEN.find(([ab]) => combo >= ab) || [0, 1])[1];

// Upgrades offered between waves (three at random, never past max).
export const GABEN = [
  { id: 'wut', name: 'Overdrive Core', text: '+20% damage', max: 3 },
  { id: 'panzer', name: 'Plating', text: 'take 15% less damage', max: 3 },
  { id: 'blut', name: 'Leech', text: 'every kill heals 3', max: 3 },
  { id: 'leben', name: 'Second Wind', text: 'one extra life – get up where you fell', max: 2 },
  { id: 'kette', name: 'Chain', text: 'combo lasts 1.5 s longer', max: 2 },
  { id: 'beute', name: 'Scavenger', text: 'robots drop health and power-ups more often', max: 2 },
  { id: 'gier', name: 'Greed', text: '+25% points', max: 3 },
  { id: 'flicken', name: 'Field Repair', text: 'full health now, +25 max health', max: 4 },
];
// chance that a kill leaves an Overdrive power-up (health drops stay in gefecht.js)
const KRAFT = { trooper: 0.035, hound: 0.03, drifter: 0.035, crawler: 0.01, bulwark: 0.12, breacher: 0.25, warden: 0.25, laeufer: 0.035, spaeher: 0.03, brecher: 0.35, krabbler: 0.004, koloss: 1 };

export class PlatzSpiel {
  constructor() {
    this.punkte = 0; this.combo = 0; this.comboUhr = 0; this.besteCombo = 0; this.roboter = 0; this.kopf = 0; this.zeit = 0;
    this.gaben = {}; this.extra = 0; this.kraftUhr = 0; this.unberuehrt = true; this.genommen = [];
  }
  hat(id) { return this.gaben[id] || 0; }
  get fenster() { return FENSTER + 1.5 * this.hat('kette'); }
  get mult() { return multi(this.combo); }
  get schaden() { return (1 + 0.2 * this.hat('wut')) * (this.kraftUhr > 0 ? 2 : 1); }   // what the hero deals
  get schutz() { return Math.pow(0.85, this.hat('panzer')); }                            // what the hero takes
  get heilung() { return 3 * this.hat('blut'); }
  get mehrLeben() { return 25 * this.hat('flicken'); }
  kraftChance(art) { return (KRAFT[art] || 0) * (1 + 0.6 * this.hat('beute')); }

  schritt(dt) {
    this.zeit += dt; this.kraftUhr = Math.max(0, this.kraftUhr - dt);
    if (this.combo && (this.comboUhr -= dt) <= 0) this.combo = 0;
  }
  // a robot fell: combo up, points with the multiplier. plan: this wave (its number and modifier points)
  abschuss(art, welle, kopf, plan = {}, elite = false) {
    this.combo++; this.comboUhr = this.fenster; this.besteCombo = Math.max(this.besteCombo, this.combo);
    this.roboter++; if (kopf) this.kopf++;
    const pk = Math.round((punkteFuer(art, welle, kopf) + (elite ? 1500 : 0)) * this.mult * (plan.punkte || 1) * (1 + 0.25 * this.hat('gier')));
    this.punkte += pk;
    return pk;
  }
  getroffen() { this.unberuehrt = false; }
  // wave cleared: bonus, ×1.5 without a hit taken. Returns { bonus, unberuehrt }.
  geschafft(welle) {
    const u = this.unberuehrt, bonus = Math.round(150 * welle * (u ? 1.5 : 1));
    this.punkte += bonus; this.unberuehrt = true;
    return { bonus, unberuehrt: u };
  }
  dazu(p) { this.punkte += Math.round(p); }
  // three different upgrades that are not maxed out yet
  angebot(r) {
    const frei = GABEN.filter((g) => this.hat(g.id) < g.max), aus = [];
    while (aus.length < 3 && frei.length) aus.push(frei.splice(Math.floor(r() * frei.length), 1)[0]);
    return aus;
  }
  nimm(id) {
    const g = GABEN.find((x) => x.id === id);
    if (!g || this.hat(id) >= g.max) return null;
    this.gaben[id] = this.hat(id) + 1; this.genommen.push(g.name);
    if (id === 'leben') this.extra++;
    return g;
  }
  // the hero fell: true = an extra life is used up
  aufstehen() { if (this.extra <= 0) return false; this.extra--; this.gaben.leben = this.extra; this.combo = 0; return true; }
}
