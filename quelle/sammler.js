// HEIST 04, The Collector (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7: a private museum, cursed
// exhibits, 5,000 ₵). Pure rules and everything that is said; sammlerspiel.js puts it into the game, tests/sammler.test.mjs checks
// it. Only the place, the exhibits' theme and the 5,000 are Justin's; names, curses, lines and the other payouts are a first proposal.

// stages: '' not started → spur (ask Echo) → tuer (at the museum door) → drin → flucht → wahl → fertig
export const STUFEN = ['', 'spur', 'tuer', 'drin', 'flucht', 'wahl', 'fertig'];
// phases inside: three seals in a row, the heart, its keeper, the way back to the door
export const PHASEN = ['heilige', 'uhr', 'dose', 'herz', 'kurator', 'raus'];

export const HILFEN = {
  kerze: { titel: 'Buy a ward candle', unter: 'The curses hurt half as much', satz: 'Beeswax, salt and something I will not name. Keep it lit.' },
  schluessel: { titel: 'Buy the alarm key', unter: 'No guards at the music box', satz: 'The night guard sold it to me. The night guard quit.' },
};

// what is held by standing there, per phase: [dx, dz] from the middle of the hall, seconds, and the hero who needs half of them
export const STELLEN = {
  heilige: { ort: [-4, 6], dauer: 5, schnell: 'ori', was: 'Seal the Patient Saint', satz: 'The Patient Saint only walks while nobody looks. Keep your eyes on it.' },
  uhr: { ort: [2.6, -1], dauer: 6, schnell: 'chalk', was: 'Stop the Late Clock', satz: 'The Late Clock strikes in rings. Jump over them.' },
  dose: { ort: [-4, -7], dauer: 4, schnell: 'funke', was: 'Shut the Music Box', satz: 'The Music Box wakes the night watch. Silence them, then shut the lid.' },
  herz: { ort: [0, -11], dauer: 3, schnell: null, was: 'Take the Quiet Heart', satz: 'There it is. The Quiet Heart. Take it.' },
};
export const NAH = 1.2, SEHEN = 0.5;   // SEHEN: cosine of the half angle in which the statue counts as watched
export const HEILIGE = { tempo: 2.4, griff: 1.1, schaden: 25 };
export const RING = { takt: 3, tempo: 4.5, breit: 0.4, hoch: 0.45, schaden: 15 };

export const WAHLEN = [
  { id: 'behalten', titel: 'Sell it to Mint', lohn: 5000, unter: 'Somebody pays five thousand for a heart that does not beat', ruf: { unterwelt: 10, haendler: 4, forscher: -10, volk: -6 }, trauen: { mint: 4 }, moth: 'Five thousand. I hope whoever has it now sleeps badly.', news: 'The Ashby Collection reports a break in. It will not say what is missing.' },
  { id: 'zurueck', titel: 'Give the heirlooms back', lohn: 900, unter: 'Half his shelves were taken from people who owed him. Moth covers your costs', ruf: { volk: 20, kuenstler: 6, unterwelt: -4 }, trauen: { moth: 4, mercy: 2 }, moth: 'A wedding ring, a violin, a child’s shoe. You should have seen their faces.', news: 'Families in Brooklyn say things they had pawned years ago turned up on their doorsteps.' },
  { id: 'forschen', titel: 'Take it to the researchers', lohn: 2200, unter: 'Somebody should find out why it is quiet', ruf: { forscher: 20, helios: -8, volk: 4 }, trauen: { echo: 3 }, moth: 'Science. Fine. Tell them not to hold it at night.', news: 'A university lab measures a stone that swallows sound. HELIOS has asked for it twice.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));

export class Sammler {
  constructor(s = {}) {
    // a night that was interrupted starts again at the door
    this.stufe = STUFEN.includes(s.stufe) ? (['drin', 'flucht'].includes(s.stufe) ? 'tuer' : s.stufe) : '';
    this.hilfe = HILFEN[s.hilfe] ? s.hilfe : null; if (this.stufe === 'tuer' && !this.hilfe) this.stufe = 'spur';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.phase = null; this.halten = 0;
  }
  stand() { return { stufe: this.stufe, hilfe: this.hilfe, wahl: this.wahl }; }
  starte() { if (this.stufe) return false; this.stufe = 'spur'; return true; }
  vorbereite(h) { if (this.stufe !== 'spur' || !HILFEN[h]) return false; this.hilfe = h; this.stufe = 'tuer'; return true; }
  hinein() { if (this.stufe !== 'tuer') return false; this.stufe = 'drin'; this.phase = PHASEN[0]; this.halten = 0; return true; }
  get stelle() { return this.stufe === 'drin' ? STELLEN[this.phase] || null : null; }
  dauer(held) { const q = this.stelle; return q ? q.dauer / (held === q.schnell ? 2 : 1) : 0; }
  schutz(schaden) { return this.hilfe === 'kerze' ? schaden / 2 : schaden; }
  // x, z: the hero from the middle of the hall. → true: sealed
  halte(dt, x, z, held) {
    const q = this.stelle;
    if (!q || Math.hypot(x - q.ort[0], z - q.ort[1]) > NAH) { this.halten = Math.max(0, this.halten - dt); return false; }
    if ((this.halten += dt) < this.dauer(held)) return false;
    this.halten = 0; this.phase = PHASEN[PHASEN.indexOf(this.phase) + 1]; return true;
  }
  besiegt(feinde) { if (this.stufe !== 'drin' || this.phase !== 'kurator' || feinde > 0) return false; this.phase = 'raus'; return true; }
  hinaus() { if (this.stufe !== 'drin' || this.phase !== 'raus') return false; this.stufe = 'flucht'; this.phase = null; return true; }
  entkommen(weit, fahndung) { if (this.stufe !== 'flucht' || fahndung > 0 || weit < 40) return false; this.stufe = 'wahl'; return true; }
  abbruch() { if (this.stufe !== 'drin' && this.stufe !== 'flucht') return false; this.stufe = 'tuer'; this.phase = null; this.halten = 0; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}

// is the thing at (dx, dz) from the hero in view when he looks along gier?
export const gesehen = (gier, dx, dz) => { const l = Math.hypot(dx, dz); return l < 0.01 || (-Math.sin(gier) * dx - Math.cos(gier) * dz) / l > SEHEN; };
// radius of the clock's ring t seconds into the curse
export const ringWeite = (t) => (t % RING.takt) * RING.tempo;
export const ringTrifft = (t, abstand, hoehe) => Math.abs(abstand - ringWeite(t)) < RING.breit && hoehe < RING.hoch;
