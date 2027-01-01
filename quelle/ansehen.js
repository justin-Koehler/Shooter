// What the groups of the city think of the player (Justin, 31.12., economy text, section 10: no good/evil bar, one standing
// per group, felt through what the world does). One standing for all heroes. Pure rules, no picture; ansehenspiel.js shows
// it, tests/ansehen.test.mjs checks it. The numbers are a first proposal.
import { MISSIONEN } from './station9.js';

export const GRUPPEN = ['volk', 'helios', 'aegis', 'unterwelt', 'haendler', 'kuenstler', 'forscher'];
export const GRENZE = 100, STUFE = [20, 50], SPERRE = 60;   // value range; from where it shows; seconds between two counted purchases or paintings
// → 2, 1, 0, -1, -2
export const stufe = (n) => Math.sign(n) * STUFE.filter((s) => Math.abs(n) >= s).length || 0;

const ROBOTER = { aegis: -4, helios: -5, unterwelt: 3 };
const TATEN = {
  CIVILIAN_RESCUED: () => ({ volk: 6, haendler: 2 }),
  CIVILIAN_INJURED: () => ({ volk: -8, haendler: -4 }),
  BUILDING_DAMAGED: () => ({ volk: -1, haendler: -2 }),
  VEHICLE_DESTROYED: () => ({ volk: -3, aegis: -6, helios: -4 }),
  AEGIS_ATTACKED: () => ({ aegis: -6, helios: -3, unterwelt: 3 }),
  AEGIS_DESTROYED: (e) => (e.daten.frei ? ROBOTER : null),   // fights inside a mission are not the player's choice
  DISTRICT_LOCKDOWN: () => ({ aegis: -8, helios: -8, unterwelt: 8 }),
  ROBBERY_COMPLETED: () => ({ volk: -10, haendler: -15, aegis: -10, unterwelt: 10 }),
  ITEM_PURCHASED: () => ({ haendler: 1 }),
  ART_PAINTED: () => ({ kuenstler: 4 }),
  MISSION_COMPLETED: (e) => {
    if (e.daten.ruf) return e.daten.ruf;   // the underworld says itself who minds (unterwelt.js)
    const id = String(e.targetId);
    if (id.startsWith('dash_') || id.startsWith('liefern_')) return { haendler: 4, volk: 1 };
    if (id.startsWith('kunst_')) return { kuenstler: 6, volk: 2 };
    if (id.startsWith('wehr_')) return { volk: 4, haendler: 2 };
    if (MISSIONEN[id]) return { volk: 3, forscher: 5 };   // STATION 9: the capsule
    return { volk: 3, aegis: 2, helios: 1 };
  },
};
const SELTEN = new Set(['ITEM_PURCHASED', 'ART_PAINTED']);

export class Ansehen {
  constructor(json) {
    let s = {}; try { s = JSON.parse(json) || {}; } catch { /* nothing kept yet */ }
    this.s = Object.fromEntries(GRUPPEN.map((g) => [g, Number.isFinite(s[g]) ? Math.max(-GRENZE, Math.min(GRENZE, s[g])) : 0])); this.zuletzt = {};
  }
  stufe(g) { return stufe(this.s[g]); }
  // a world event (weltbus.js) → true if it changed anything
  ereignis(e) {
    if (e.actorId !== 'player') return false;
    const w = TATEN[e.type]?.(e); if (!w) return false;
    if (SELTEN.has(e.type)) { if (e.timestamp - (this.zuletzt[e.type] ?? -1e12) < SPERRE * 1000) return false; this.zuletzt[e.type] = e.timestamp; }
    for (const [g, n] of Object.entries(w)) this.s[g] = Math.max(-GRENZE, Math.min(GRENZE, this.s[g] + n));
    return true;
  }
  // traders: what a price is multiplied with
  preisfaktor() { return { 2: 0.85, 1: 0.92, 0: 1, '-1': 1.15, '-2': 1.3 }[this.stufe('haendler')]; }
  // the underworld pays its own more for loot
  beutefaktor() { return { 2: 1.3, 1: 1.15 }[this.stufe('unterwelt')] || 1; }
  // AEGIS and HELIOS: within how many metres a unit at peace stops and scans (0: it does not)
  argwohn() { return [0, 10, 16][-Math.min(0, this.stufe('aegis'), this.stufe('helios'))]; }
}

// what somebody says in passing, per group: [who, line]; `+` the group thinks well of you, `-` badly
export const SAETZE = {
  volk: { '+': [['Neighbor', 'That is them! The one from the news!'], ['Kid', 'Look! I drew you!'], ['Neighbor', 'You ever need a couch, third floor.']], '-': [['Neighbor', 'Keep walking. We saw what you did.'], ['Parent', 'Stay close to me. Do not look.']] },
  haendler: { '+': [['Vendor', 'Good customer! Come by, I make you a price.']], '-': [['Vendor', 'For you it costs extra today.']] },
  aegis: { '+': [['AEGIS unit', 'Citizen on the cooperation list. Carry on.']], '-': [['AEGIS unit', 'Identity check. Stay where you are.']] },
  helios: { '+': [['HELIOS', 'HELIOS thanks you for keeping order.']], '-': [['HELIOS', 'Your profile has been flagged.']] },
  unterwelt: { '+': [['Stranger', 'Word under the tracks is, you are all right.']], '-': [['Stranger', 'Helios lapdog.']] },
  kuenstler: { '+': [['Street artist', 'Saw your piece on the wall. Respect.']], '-': [] },
  forscher: { '+': [['Researcher', 'You were near the capsule. Did it hum for you too?']], '-': [] },
};
