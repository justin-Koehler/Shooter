// HEIST 06, High Society (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7: a luxury gala, social
// decisions, 9,000 ₵). Pure rules and everything that is said; galaspiel.js puts it into the game, tests/gala.test.mjs checks
// it. Only the gala, the social decisions and the 9,000 are Justin's; names, lines, numbers and the other payouts are a first proposal.

// stages: '' not started → tipp (ask Mint) → tuer (at the door) → drin → flucht → wahl → fertig
export const STUFEN = ['', 'tipp', 'tuer', 'drin', 'flucht', 'wahl', 'fertig'];
// phases inside: three guests, the safe, the house security, the way back to the door
export const PHASEN = ['gaeste', 'tresor', 'wache', 'raus'];

export const HILFEN = {
  mantel: { titel: 'Rent a proper coat', unter: 'People look at you a lot less hard', satz: 'Midnight blue. Bring it back without holes.' },
  liste: { titel: 'Buy the guest list', unter: 'You know what every guest wants to hear', satz: 'Three names, three weak spots. Read before you talk.' },
};

// the guests one has to get past: [dx, dz] from the middle of the ballroom. verdacht: how much harder they look at you
export const GAESTE = [
  { id: 'holm', figur: 1, name: 'Councillor Holm', ort: [-5.5, 4], farbe: 0x5a1f4a, tipp: 'Holm never admits that she does not know a foundation.',
    frage: 'I do not think we have met. Which foundation did you say you are with?', antworten: [
      { id: 'still', satz: '“The Ashby Fund. We prefer to stay quiet.”', verdacht: 0, ruf: {}, dann: 'Ashby, of course. Do give them my best.' },
      { id: 'echt', satz: '“The one that fixes what HELIOS breaks.”', verdacht: 2, ruf: { volk: 4, helios: -3 }, dann: 'How very… direct. Excuse me.' },
      { id: 'buffet', satz: '“Honestly? I came for the food.”', verdacht: 1, ruf: {}, dann: 'Charming. Somebody should check the list.' },
    ] },
  { id: 'teo', figur: 4, name: 'Teo, a waiter', ort: [5.5, 0.5], farbe: 0xd8d2c4, tipp: 'The waiter knows every door in the house. He remembers who was on his side.',
    frage: 'A guest is shouting at him over a spilled glass. “Tell this boy what he is worth,” the man says to you.', antworten: [
      { id: 'helfen', satz: '“Enough. It is a glass. He is a person.”', verdacht: 1, ruf: { volk: 6, helios: -4 }, hilft: true, dann: 'Nobody has done that all night. The side door to the security room? It is stuck now. Very stuck.' },
      { id: 'schweigen', satz: 'Look away and say nothing.', verdacht: 0, ruf: {}, dann: 'Teo picks up the pieces alone.' },
      { id: 'lachen', satz: 'Laugh along with the guest.', verdacht: -1, ruf: { volk: -6, helios: 3 }, dann: 'The guest claps your shoulder. Teo does not look at you again.' },
    ] },
  { id: 'vale', figur: 3, name: 'Director Vale', ort: [-1.5, -5], farbe: 0x1c2a44, tipp: 'Vale only trusts people who drink to his programme.',
    frage: 'Raise your glass with me. To order, and to the people who pay for it!', antworten: [
      { id: 'trinken', satz: 'Raise the glass and drink.', verdacht: -1, ruf: { helios: 4, unterwelt: -2 }, dann: 'Good. One of us. Enjoy the evening.' },
      { id: 'nippen', satz: 'Raise it, and only pretend to drink.', verdacht: 0, ruf: {}, dann: 'Vale is already looking past you.' },
      { id: 'fragen', satz: '“Who paid for it with their homes?”', verdacht: 2, ruf: { volk: 5, helios: -6 }, dann: 'Vale stops smiling and touches his earpiece.' },
    ] },
];
export const GAST = Object.fromEntries(GAESTE.map((g) => [g.id, g]));
export const ARGWOHN = 2;   // from here on the house is watching

export const TRESOR = { ort: [0, -11.6], dauer: 6, schnell: 'ori', was: 'Open the pledge safe' };
export const NAH = 1.3;

export const WAHLEN = [
  { id: 'behalten', titel: 'Keep the pledges', lohn: 9000, unter: 'Nine thousand in unmarked chips', ruf: { unterwelt: 10, haendler: 4, volk: -8, helios: -8 }, trauen: { mint: 4 }, moth: 'Nine thousand. You wear the evening well.', news: 'HELIOS says its relief gala was robbed, and names no sum.' },
  { id: 'teilen', titel: 'Send half where the invitation said', lohn: 4500, unter: 'The relief it was raised for, without HELIOS in between', ruf: { volk: 14, kuenstler: 3, helios: -8 }, trauen: { moth: 3, mercy: 4 }, moth: 'Half of it arrives tonight. That is half more than they planned.', news: 'A shelter reports a gift larger than anything the gala ever sent.' },
  { id: 'liste', titel: 'Publish who paid, and for what', lohn: 1500, unter: 'The ledger from the safe goes to the Daily Pulse', ruf: { volk: 20, helios: -18, aegis: -6, unterwelt: 3 }, trauen: { echo: 4, moth: 2 }, moth: 'Every name, every favour bought. Some people will not sleep for a year.', news: 'Daily Pulse prints the gala ledger. Two councillors do not answer their phones.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));

export class Gala {
  constructor(s = {}) {
    // an evening that was interrupted starts again at the door
    this.stufe = STUFEN.includes(s.stufe) ? (['drin', 'flucht'].includes(s.stufe) ? 'tuer' : s.stufe) : '';
    this.hilfe = HILFEN[s.hilfe] ? s.hilfe : null; if (this.stufe === 'tuer' && !this.hilfe) this.stufe = 'tipp';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.phase = null; this.halten = 0; this.antworten = {};
  }
  stand() { return { stufe: this.stufe, hilfe: this.hilfe, wahl: this.wahl }; }
  starte() { if (this.stufe) return false; this.stufe = 'tipp'; return true; }
  vorbereite(h) { if (this.stufe !== 'tipp' || !HILFEN[h]) return false; this.hilfe = h; this.stufe = 'tuer'; return true; }
  hinein() { if (this.stufe !== 'tuer') return false; this.stufe = 'drin'; this.phase = PHASEN[0]; this.halten = 0; this.antworten = {}; return true; }
  get verdacht() { return Math.max(0, Object.entries(this.antworten).reduce((s, [g, a]) => s + GAST[g].antworten.find((q) => q.id === a).verdacht, this.hilfe === 'mantel' ? -1 : 0)); }
  get argwohn() { return this.verdacht >= ARGWOHN; }
  get hilfeVomKellner() { return this.antworten.teo === 'helfen'; }
  // → the answer given, or null. After the third guest the safe is next
  antworte(gast, id) {
    if (this.stufe !== 'drin' || this.phase !== 'gaeste' || this.antworten[gast]) return null;
    const a = GAST[gast]?.antworten.find((q) => q.id === id); if (!a) return null;
    this.antworten[gast] = id; if (GAESTE.every((g) => this.antworten[g.id])) this.phase = 'tresor'; return a;
  }
  dauer(held) { return TRESOR.dauer / (held === TRESOR.schnell ? 2 : 1); }
  // x, z: the hero from the middle of the room. → true: the safe is open
  halte(dt, x, z, held) {
    if (this.stufe !== 'drin' || this.phase !== 'tresor' || Math.hypot(x - TRESOR.ort[0], z - TRESOR.ort[1]) > NAH) { this.halten = Math.max(0, this.halten - dt); return false; }
    if ((this.halten += dt) < this.dauer(held)) return false;
    this.halten = 0; this.phase = 'wache'; return true;
  }
  besiegt(feinde) { if (this.stufe !== 'drin' || this.phase !== 'wache' || feinde > 0) return false; this.phase = 'raus'; return true; }
  hinaus() { if (this.stufe !== 'drin' || this.phase !== 'raus') return false; this.stufe = 'flucht'; this.phase = null; return true; }
  entkommen(weit, fahndung) { if (this.stufe !== 'flucht' || fahndung > 0 || weit < 40) return false; this.stufe = 'wahl'; return true; }
  abbruch() { if (this.stufe !== 'drin' && this.stufe !== 'flucht') return false; this.stufe = 'tuer'; this.phase = null; this.halten = 0; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}

// the house security in two waves, [kind, x, z] from the middle. A watched house brings more; the waiter's stuck door one less
export function wellen(argwohn, kellner) {
  const erste = [['trooper', -4, -6], ['trooper', 4, -6], ['hound', 0, -2], ...(argwohn ? [['hound', -6, 2], ['trooper', 6, 2]] : [])];
  if (kellner) erste.splice(1, 1);
  return [erste, [['warden', 0, 8], ...(argwohn ? [['trooper', -5, 8]] : [])]];
}
