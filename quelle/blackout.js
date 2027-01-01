// HEIST 05, Blackout (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 7: a power plant, the whole city goes
// dark, 6,500 ₵). Pure rules and everything that is said; blackoutspiel.js puts it into the game, tests/blackout.test.mjs checks
// it. Only the place, the city-wide blackout and the 6,500 are Justin's; names, hazards, lines and the other payouts are a first proposal.

// stages: '' not started → tipp (ask Rook) → tor (at the gate) → drin → flucht → wahl → fertig
export const STUFEN = ['', 'tipp', 'tor', 'drin', 'flucht', 'wahl', 'fertig'];
// phases inside: three breakers, the reserve cell, the emergency crew, the way back to the gate
export const PHASEN = ['west', 'ost', 'haupt', 'zelle', 'notdienst', 'raus'];

export const HILFEN = {
  stiefel: { titel: 'Buy insulated boots', unter: 'Arcs and live floor hurt half as much', satz: 'Rubber to the knee. Ugly. You will thank me.' },
  plan: { titel: 'Buy the shift plan', unter: 'The emergency crew comes with fewer machines', satz: 'Half the night crew is on paper only. Go while it is.' },
};

// what is held by standing there, per phase: [dx, dz] from the middle of the hall, seconds, and the hero who needs half of them
export const STELLEN = {
  west: { ort: [-6, 2], dauer: 5, schnell: 'funke', was: 'Pull the west breaker', satz: 'West breaker first. The bus bar throws arcs across the floor. Jump them.' },
  ost: { ort: [6, -2], dauer: 5, schnell: 'ori', was: 'Pull the east breaker', satz: 'East breaker. The floor plates go live by halves. Blue glow means move.' },
  haupt: { ort: [0, -11], dauer: 6, schnell: 'chalk', was: 'Throw the main switch', satz: 'Main switch. Arcs and plates together. Then Brooklyn goes to sleep.' },
  zelle: { ort: [0, 7], dauer: 4, schnell: null, was: 'Take the reserve cell', satz: 'The HELIOS reserve cell, by the gate. That is what the whole city pays for.' },
};
export const NAH = 1.2;
export const BOGEN = { tempo: 5, breit: 0.45, hoch: 0.45, schaden: 15 };   // the arc runs along the hall and back
export const BODENPLATTE = { takt: 3.2, warn: 1, schaden: 20 };            // one half of the floor per beat, announced first

export const WAHLEN = [
  { id: 'verkaufen', titel: 'Sell it to Rook’s buyer', lohn: 6500, unter: 'A battery that could run a factory', ruf: { unterwelt: 12, haendler: 4, volk: -8, helios: -6 }, trauen: { rook: 4 }, moth: 'Six and a half. Somebody is going to run something very big with that.', news: 'HELIOS says the night of the blackout cost it nothing it will name.' },
  { id: 'netz', titel: 'Feed it into the neighbourhood', lohn: 1200, unter: 'The blocks HELIOS throttles get power for a winter. Moth covers your costs', ruf: { volk: 22, kuenstler: 6, helios: -12, unterwelt: 4 }, trauen: { moth: 4, mercy: 3 }, moth: 'Lifts running, heaters on. My aunt thinks it is a miracle. Let her.', news: 'Whole streets in Brooklyn report power that does not show on any meter.' },
  { id: 'helios', titel: 'Sell it back to HELIOS', lohn: 4000, unter: 'Quietly, through a man in a clean coat', ruf: { helios: 15, aegis: 8, unterwelt: -12, volk: -4 }, trauen: { echo: 2 }, moth: 'You sold them their own battery. I am not sure if I am impressed or sick.', news: 'HELIOS announces that the grid is stable again and thanks unnamed partners.' },
];
export const WAHL = Object.fromEntries(WAHLEN.map((w) => [w.id, w]));

export class Blackout {
  constructor(s = {}) {
    // a night that was interrupted starts again at the gate
    this.stufe = STUFEN.includes(s.stufe) ? (['drin', 'flucht'].includes(s.stufe) ? 'tor' : s.stufe) : '';
    this.hilfe = HILFEN[s.hilfe] ? s.hilfe : null; if (this.stufe === 'tor' && !this.hilfe) this.stufe = 'tipp';
    this.wahl = WAHL[s.wahl] ? s.wahl : null; if (this.stufe === 'fertig' && !this.wahl) this.stufe = 'wahl';
    this.vorher = typeof s.vorher === 'string' ? s.vorher : null;   // the time of day the blackout replaced
    this.phase = null; this.halten = 0;
  }
  stand() { return { stufe: this.stufe, hilfe: this.hilfe, wahl: this.wahl, vorher: this.vorher }; }
  starte() { if (this.stufe) return false; this.stufe = 'tipp'; return true; }
  vorbereite(h) { if (this.stufe !== 'tipp' || !HILFEN[h]) return false; this.hilfe = h; this.stufe = 'tor'; return true; }
  hinein() { if (this.stufe !== 'tor') return false; this.stufe = 'drin'; this.phase = PHASEN[0]; this.halten = 0; return true; }
  get stelle() { return this.stufe === 'drin' ? STELLEN[this.phase] || null : null; }
  // the city is dark from the main switch until the decision
  get dunkel() { return this.stufe === 'flucht' || this.stufe === 'wahl' || this.stufe === 'drin' && PHASEN.indexOf(this.phase) > PHASEN.indexOf('haupt'); }
  dauer(held) { const q = this.stelle; return q ? q.dauer / (held === q.schnell ? 2 : 1) : 0; }
  schutz(schaden) { return this.hilfe === 'stiefel' ? schaden / 2 : schaden; }
  // x, z: the hero from the middle of the hall. → true: done
  halte(dt, x, z, held) {
    const q = this.stelle;
    if (!q || Math.hypot(x - q.ort[0], z - q.ort[1]) > NAH) { this.halten = Math.max(0, this.halten - dt); return false; }
    if ((this.halten += dt) < this.dauer(held)) return false;
    this.halten = 0; this.phase = PHASEN[PHASEN.indexOf(this.phase) + 1]; return true;
  }
  besiegt(feinde) { if (this.stufe !== 'drin' || this.phase !== 'notdienst' || feinde > 0) return false; this.phase = 'raus'; return true; }
  hinaus() { if (this.stufe !== 'drin' || this.phase !== 'raus') return false; this.stufe = 'flucht'; this.phase = null; return true; }
  entkommen(weit, fahndung) { if (this.stufe !== 'flucht' || fahndung > 0 || weit < 40) return false; this.stufe = 'wahl'; return true; }
  abbruch() { if (this.stufe !== 'drin' && this.stufe !== 'flucht') return false; this.stufe = 'tor'; this.phase = null; this.halten = 0; return true; }
  entscheide(id) { if (this.stufe !== 'wahl' || !WAHL[id]) return null; this.wahl = id; this.stufe = 'fertig'; return WAHL[id]; }
}

// where the arc stands t seconds after it started, z from the middle of the hall: back and forth between the ends
export const bogenZ = (t, tief) => { const l = tief * 2, u = (t * BOGEN.tempo) % (l * 2); return (u < l ? u : l * 2 - u) - tief; };
export const bogenTrifft = (t, tief, z, hoehe) => Math.abs(z - bogenZ(t, tief)) < BOGEN.breit && hoehe < BOGEN.hoch;
// which half of the floor is live (-1 west, 1 east, 0 none) and which one is announced
export const platte = (t) => { const n = Math.floor(t / BODENPLATTE.takt), r = t - n * BODENPLATTE.takt, seite = n % 2 ? 1 : -1; return r < BODENPLATTE.warn ? { warnt: seite, scharf: 0 } : { warnt: 0, scharf: seite }; };
export const platteTrifft = (t, x, hoehe) => { const s = platte(t).scharf; return !!s && x * s > 0.3 && hoehe < BOGEN.hoch; };
