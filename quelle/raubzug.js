// HEIST 01, The Last Withdrawal (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7): five chapters from
// Moth's table to the decision. Pure rules and everything that is said, no picture; raubzugspiel.js puts it into the game,
// tests/raubzug.test.mjs checks it. The bank is the Meridian Bank. All lines, spots and reputation values are a first proposal;
// the payouts are Justin's.
import { BANK } from './stadt_bank.js';

// stages: '' not started → besuche → team → bank → drin → wahl → fertig
export const STUFEN = ['', 'besuche', 'team', 'bank', 'drin', 'wahl', 'fertig'];

// chapter 1: the three whose money is frozen. ort: [x, z]; code: what the vault later asks for
export const BETROFFENE = [
  { id: 'familie', wer: 'Mr. Okafor', ort: [-122, 28], figur: 2, code: 27, satz: ['Flat 27. The notice is on the door: out by the first.', 'We paid into Meridian for nine years. Now it says “security measure”.'], dank: { behalten: 'We read the news. All of it gone, and our account is still empty.', halb: 'Half came back. It buys us one month.', zurueck: 'You brought it back. All of it. We are staying.', daten: 'They say the court will unfreeze it. Because of what you published.' } },
  { id: 'kueche', wer: 'Rosalind', ort: [-100, 29.5], figur: 4, code: 9, satz: ['Nine tables, four people on the payroll. I cannot pay one of them.', 'The bank shows me a screen. The screen shows me HELIOS.'], dank: { behalten: 'I let my cook go on Monday. Enjoy your money.', halb: 'I can pay two of them. That is something.', zurueck: 'Everybody got paid. You eat here free, understood?', daten: 'Reporters at my tables. For once I am glad about the queue.' } },
  { id: 'alt', wer: 'Mrs. Lind', ort: [-136, 28], figur: 3, code: 63, satz: ['Box 63. My husband opened it the year we married.', 'Forty years of savings. The young man said the machine will not let me.'], dank: { behalten: 'You look tired, dear. My box is still empty.', halb: 'Some of it is back. He would have said: some is not none.', zurueck: 'Box 63, full again. I cried at the counter.', daten: 'I saw the man from HELIOS on the news. He did not know where to look.' } },
];
export const BETROFFEN = Object.fromEntries(BETROFFENE.map((b) => [b.id, b]));

// chapter 2
export const TREFF = [44, 56];   // the table in Fire Station 9
export const HELDENSAETZE = {
  funke: 'I open the front door. Nobody inside gets hurt, that is the whole rule.',
  ori: 'I fold the plan small enough to carry. Ledgers are only paper.',
  chalk: 'Their cameras are very grey. I can fix that.',
};

// chapter 3: the hero tasks, each needs its hero. ort: [x, z] inside the bank
export const AUFGABEN = [
  { id: 'tuer', held: 'funke', ort: [-23.8, -72.3], was: 'tuer', knopf: 'Cut the jammed door', fertig: 'The hinges give. Behind it, the floor is breathing.' },
  { id: 'kamera', held: 'chalk', ort: [-22.6, -76.8], was: 'kasten', knopf: 'Paint out the camera relay', fertig: 'The cameras see yellow. Nothing else.' },
  { id: 'buch', held: 'ori', ort: [-14.9, -69.7], was: 'kasten', knopf: 'Read the founder’s ledger', fertig: '“First what you saved, then where you sleep, then where you work.”' },
];
export const ZIVILISTEN = [[-24.6, -60], [-20.2, -65.6], [-14.8, -61.6]];
// the dial: saved (box 63), home (flat 27), work (9 tables)
export const CODE = [63, 27, 9];
export const ZIFFERN = [3, 9, 14, 27, 41, 63, 88];
export const RAD = [-19.7, -77.3];   // the dial in front of the round door
export const BEUTEORTE = [{ id: 'geld', ort: [-15, -75.6], knopf: 'Bag the money' }, { id: 'kapsel', ort: [-17, -78.9], knopf: 'Take the data capsule' }];

// who comes, when: [kind, x, z]
export const TRUPPS = {
  halle: [['trooper', -19, -58.5], ['trooper', -13.5, -63.5], ['hound', -24.6, -58.8]],
  hinten: [['trooper', -20, -70], ['hound', -18, -71.6]],
  alarm: [['trooper', -17, -70], ['trooper', -21, -70.5]],
  tresor: [['commander', -19, -59.5], ['trooper', -13.8, -62], ['bulwark', -16, -59.6]],
};

// chapter 5: Justin's four ways. ruf: standing per group (ansehen.js); trauen: trust per contact (unterwelt.js)
export const WAHLEN = [
  { id: 'behalten', titel: 'Keep everything', lohn: 8000, unter: 'The underworld will wonder about you', ruf: { volk: -20, haendler: -15, unterwelt: -10 }, trauen: { moth: -3, mercy: -2, mint: -1 }, moth: 'All of it. Huh. I will remember how you count.', news: 'The Meridian money is still missing. Families on Fulton Avenue say they were never asked.' },
  { id: 'halb', titel: 'Give half back', lohn: 4000, unter: 'Mixed reactions', ruf: { volk: 8, haendler: 5, unterwelt: 3 }, trauen: { moth: 1 }, moth: 'Half. That is what reasonable people do. I hate reasonable.', news: 'Envelopes of cash appeared on Fulton Avenue overnight. Some accounts are still short.' },
  { id: 'zurueck', titel: 'Give it all back', lohn: 800, unter: 'For your trouble. New friends, better prices', ruf: { volk: 30, haendler: 30, unterwelt: 8, helios: -8 }, trauen: { moth: 4, mercy: 3 }, moth: 'You walked out with eight thousand and gave it back. Sit down. You are one of us.', news: 'Every frozen account on Fulton Avenue was paid out in cash last night. Nobody is saying by whom.' },
  { id: 'daten', titel: 'Publish the data', lohn: 1500, unter: 'Political consequences', ruf: { volk: 20, forscher: 20, helios: -35, aegis: -15 }, trauen: { moth: 3, echo: 3 }, moth: 'The Pulse has it. HELIOS will want a name. It will not get one from me.', news: 'Leaked ledgers show HELIOS moved frozen savings into a research project called in one file only “Eden”.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));
export const NACHRICHT_NACH = 40;   // seconds until Metro 9 has it (the game has no days yet)

export const inDerBank = (x, z, rand = 0) => x > BANK.x0 - rand && x < BANK.x1 + rand && z > BANK.z0 - rand && z < BANK.z1 + rand;

export class Raubzug {
  constructor(json) {
    let s = {}; try { s = JSON.parse(json) || {}; } catch { /* nothing kept yet */ }
    // a break-in that was interrupted starts again at the front door
    this.stufe = STUFEN.includes(s.stufe) ? (s.stufe === 'drin' ? 'bank' : s.stufe) : '';
    this.besucht = BETROFFENE.filter((b) => s.besucht?.includes(b.id)).map((b) => b.id);
    this.fuehrt = HELDENSAETZE[s.fuehrt] ? s.fuehrt : 'funke';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.drin = null;
  }
  stand() { return { stufe: this.stufe === 'drin' ? 'bank' : this.stufe, besucht: this.besucht, fuehrt: this.fuehrt, wahl: this.wahl }; }
  get laeuft() { return !['', 'fertig'].includes(this.stufe); }
  starte() { if (this.stufe) return false; this.stufe = 'besuche'; return true; }
  besuche(id) {
    if (this.stufe !== 'besuche' || !BETROFFEN[id] || this.besucht.includes(id)) return false;
    this.besucht.push(id); if (this.besucht.length === BETROFFENE.length) this.stufe = 'team'; return true;
  }
  team(held) { if (this.stufe !== 'team' || !HELDENSAETZE[held]) return false; this.fuehrt = held; this.stufe = 'bank'; return true; }
  // ----- inside: halle → hinten → tresor → beute → flucht -----
  hinein() { if (this.stufe !== 'bank') return false; this.stufe = 'drin'; this.drin = { phase: 'halle', zivil: 0, getan: [], beute: [], dreh: [0, 0, 0] }; return true; }
  gerettet() { if (this.drin?.phase === 'halle') this.drin.zivil++; }
  // the hall is clear once all three are out and nobody stands any more
  halleFrei(feinde) { const q = this.drin; if (q?.phase !== 'halle' || q.zivil < ZIVILISTEN.length || feinde > 0) return false; q.phase = 'hinten'; return true; }
  aufgabe(id) {
    const q = this.drin; if (q?.phase !== 'hinten' || q.getan.includes(id) || !AUFGABEN.some((a) => a.id === id)) return false;
    q.getan.push(id); if (q.getan.length === AUFGABEN.length) q.phase = 'tresor'; return true;
  }
  drehe(i) { const q = this.drin; if (q?.phase !== 'tresor') return; q.dreh[i] = (q.dreh[i] + 1) % ZIFFERN.length; }
  zahlen() { return this.drin.dreh.map((i) => ZIFFERN[i]); }
  // → true: the round door swings open
  pruefe() { const q = this.drin; if (q?.phase !== 'tresor' || this.zahlen().some((n, i) => n !== CODE[i])) return false; q.phase = 'beute'; return true; }
  nimm(id) {
    const q = this.drin; if (q?.phase !== 'beute' || q.beute.includes(id)) return false;
    q.beute.push(id); if (q.beute.length === BEUTEORTE.length) q.phase = 'flucht'; return true;
  }
  // out of the bank and nobody after you
  entkommen(x, z, fahndung) { if (this.drin?.phase !== 'flucht' || fahndung > 0 || inDerBank(x, z, 12)) return false; this.stufe = 'wahl'; this.drin = null; return true; }
  // fell, or walked into a mission: back to the door
  abbruch() { if (this.stufe !== 'drin') return false; this.stufe = 'bank'; this.drin = null; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}
