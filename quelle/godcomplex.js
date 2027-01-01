// HEIST 07, God Complex (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7: a HELIOS research centre,
// experimental enemies, 15,000 ₵). Pure rules and everything that is said; godspiel.js puts it into the game,
// tests/godcomplex.test.mjs checks it. Only the place, the experimental enemies and the 15,000 are Justin's; names, the three
// experiments, Subject Zero, lines, numbers and the other payouts are a first proposal.

// stages: '' not started → tipp (ask Echo) → tuer (at the door) → drin → flucht → wahl → fertig
export const STUFEN = ['', 'tipp', 'tuer', 'drin', 'flucht', 'wahl', 'fertig'];
// phases inside: three experiments, the data core, Subject Zero, the way back to the door
export const PHASEN = ['teilt', 'springt', 'heilt', 'daten', 'subjekt', 'raus'];
export const VERSUCHE = ['teilt', 'springt', 'heilt', 'subjekt'];

export const HILFEN = {
  akte: { titel: 'Buy the test file', unter: 'Subject Zero comes without its shield', satz: 'Page forty: the shield runs off a plug. I pulled it. You are welcome.' },
  hemmer: { titel: 'Buy a suppressor', unter: 'Prototypes jump half as often and heal half as fast', satz: 'Clip it to your belt. It makes their newest tricks stutter.' },
};

// [kind, x, z] from the middle of the hall
export const WELLEN = {
  teilt: [['trooper', -4, -6], ['trooper', 4, -6], ['hound', 0, -8]],
  springt: [['trooper', -5, -7], ['trooper', 5, -7], ['warden', 0, -9]],
  heilt: [['warden', -3, -8], ['warden', 3, -8], ['trooper', 0, -4]],
  subjekt: [['warden', 0, -8]],
};
export const SAETZE = {
  teilt: 'Chamber one: REPLICA. Kill one and see what falls out of it.',
  springt: 'Chamber two: PHASE. They do not walk the distance any more.',
  heilt: 'Chamber three: MEND. The tank feeds them. Starve it at the glowing circle, or hit harder than it heals.',
  daten: 'All three. The data core is behind the big glass. Take everything.',
  subjekt: 'That was never the core of it. SUBJECT ZERO is awake. Everything they tried, in one body.',
  raus: 'It is down. Out, before they count their machines.',
};
export const TEILE = 2;                    // splitters out of every REPLICA body
export const ZERO_REST = 3;                // and out of Subject Zero
export const SPRUNG = { takt: 3.2, zero: 4.5 };
export const HEILEN = 28;                  // life per second while the tank feeds
// Subject Zero is a Warden grown too big: its size and what it can take
export const ZERO = { gross: 1.7, leben: 1400, ruestung: 400 };
export const SCHILD = 600;                 // Subject Zero's

export const PANZER = { ort: [-8, -1], dauer: 5, schnell: 'chalk', was: 'Shut off the feed tank' };
export const KERN = { ort: [0, -12], dauer: 7, schnell: 'ori', was: 'Copy the data core' };
export const NAH = 1.3;
// where an experiment can reappear: free spots of the hall
export const PLAETZE = [[-6, -10], [0, -9], [6, -10], [-5, -4], [5, -4], [0, -1], [-6, 4], [6, 4], [0, 7]];
// the free spot a blinking machine takes: around the hero, never on top of them, never where it stands
export function sprungZiel(r, held, alt) {
  const weit = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const L = PLAETZE.filter((p) => weit(p, held) > 3.5 && weit(p, alt) > 2).sort((a, b) => weit(a, held) - weit(b, held)).slice(0, 4);
  return L[Math.min(L.length - 1, Math.floor(r * L.length))];
}

export const WAHLEN = [
  { id: 'verkaufen', titel: 'Sell the research', lohn: 15000, unter: 'Somebody will finish what HELIOS started', ruf: { unterwelt: 14, forscher: 6, volk: -14, helios: -10 }, trauen: { echo: 4, mint: 2 }, moth: 'Fifteen thousand. I will not ask who ends up in the next tank.', news: 'HELIOS denies rumours that test data is being offered for sale.' },
  { id: 'veroeffentlichen', titel: 'Give it all to the Daily Pulse', lohn: 3000, unter: 'Names, dates, and what was done. Moth collects a finder’s fee', ruf: { volk: 22, forscher: 4, helios: -22, aegis: -10 }, trauen: { echo: 2, moth: 4 }, moth: 'Front page. My brother’s year is in there. Thank you.', news: 'Daily Pulse prints the God Complex files. Protesters stand in front of the research centre.' },
  { id: 'loeschen', titel: 'Burn every copy', lohn: 1000, unter: 'Nobody builds this again, not them and not anyone else. Moth covers your costs', ruf: { volk: 8, unterwelt: -6, forscher: -6, helios: -8 }, trauen: { mercy: 4, moth: 2 }, moth: 'Smoke. Fifteen thousand in smoke. My mother would have liked you.', news: 'A fire alarm at the HELIOS research centre. Nothing else burned, says the company.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));

export class GodComplex {
  constructor(s = {}) {
    // a night that was interrupted starts again at the door
    this.stufe = STUFEN.includes(s.stufe) ? (['drin', 'flucht'].includes(s.stufe) ? 'tuer' : s.stufe) : '';
    this.hilfe = HILFEN[s.hilfe] ? s.hilfe : null; if (this.stufe === 'tuer' && !this.hilfe) this.stufe = 'tipp';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.phase = null; this.halten = 0; this.tankAus = false;
  }
  stand() { return { stufe: this.stufe, hilfe: this.hilfe, wahl: this.wahl }; }
  starte() { if (this.stufe) return false; this.stufe = 'tipp'; return true; }
  vorbereite(h) { if (this.stufe !== 'tipp' || !HILFEN[h]) return false; this.hilfe = h; this.stufe = 'tuer'; return true; }
  hinein() { if (this.stufe !== 'tuer') return false; this.stufe = 'drin'; this.phase = PHASEN[0]; this.halten = 0; this.tankAus = false; return true; }
  get sprungTakt() { return (this.phase === 'subjekt' ? SPRUNG.zero : SPRUNG.takt) * (this.hilfe === 'hemmer' ? 2 : 1); }
  get heilung() { return this.tankAus ? 0 : HEILEN / (this.hilfe === 'hemmer' ? 2 : 1); }
  get schild() { return this.hilfe === 'akte' ? 0 : SCHILD; }
  // what is held by standing there right now, or null
  get stelle() { return this.stufe !== 'drin' ? null : this.phase === 'daten' ? KERN : this.phase === 'heilt' && !this.tankAus ? PANZER : null; }
  dauer(held) { const q = this.stelle; return q ? q.dauer / (held === q.schnell ? 2 : 1) : 0; }
  // x, z: the hero from the middle of the hall. → 'tank' | 'kern' when done, else null
  halte(dt, x, z, held) {
    const q = this.stelle;
    if (!q || Math.hypot(x - q.ort[0], z - q.ort[1]) > NAH) { this.halten = Math.max(0, this.halten - dt); return null; }
    if ((this.halten += dt) < this.dauer(held)) return null;
    this.halten = 0;
    if (q === PANZER) { this.tankAus = true; return 'tank'; }
    this.phase = 'subjekt'; return 'kern';
  }
  // all machines of the phase are down → the next phase
  besiegt(feinde) {
    if (this.stufe !== 'drin' || !VERSUCHE.includes(this.phase) || feinde > 0) return false;
    this.phase = PHASEN[PHASEN.indexOf(this.phase) + 1]; this.halten = 0; return true;
  }
  hinaus() { if (this.stufe !== 'drin' || this.phase !== 'raus') return false; this.stufe = 'flucht'; this.phase = null; return true; }
  entkommen(weit, fahndung) { if (this.stufe !== 'flucht' || fahndung > 0 || weit < 40) return false; this.stufe = 'wahl'; return true; }
  abbruch() { if (this.stufe !== 'drin' && this.stufe !== 'flucht') return false; this.stufe = 'tuer'; this.phase = null; this.halten = 0; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}
