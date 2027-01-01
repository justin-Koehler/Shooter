// The underworld (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 5 and DEAD LETTER in section 6): seven
// contacts under the tracks and in the yards, each with a story, an interest of their own and a level of trust, and the jobs
// they give. Pure rules, no picture; unterweltspiel.js puts them into the game, tests/unterwelt.test.mjs checks them.
// Everything said here and every number is a first proposal. Not here yet: Rook's cars, June's vehicle races.
// Bishop's pit is in pit.js; nr.pit: titles won, nr.duo: pairs beaten, nr.turnier: cups won, nr.wellen: best survival run,
// nr.fahrt: pots carried out.

export const STUFEN = [0, 3, 8];                              // points of trust from which the next level counts
export const STUFENNAME = ['Stranger', 'Known', 'Trusted'];

// ort: [x, z]; geschichte: what they say, one line per level of trust
export const KONTAKTE = [
  { id: 'moth', name: 'Mara “Moth” Velez', kurz: 'Moth', rolle: 'Brokers the bigger jobs', ort: [-118, -48.5], will: 'People who do not open the envelope.', geschichte: ['You found the light under the tracks. Moths do that. What are you after?', 'My brother drove for HELIOS. One night he asked what was in the crate. Nobody has seen him since.', 'The night he vanished there was a manifest. I am buying it back, one favour at a time.'] },
  { id: 'rook', name: 'Rook', kurz: 'Rook', rolle: 'Vehicle dealer and mechanic', ort: [-66, -31.5], will: 'Parts. Good ones.', geschichte: ['No wheels for sale. No roof for them either. Bring me parts and we talk.', 'I built patrol drones once. Then they flew one over my daughter’s school.', 'When I have a garage again, you get the first car out of it.'] },
  { id: 'mint', name: 'Silas “Mint” Ward', kurz: 'Mint', rolle: 'Buys rare things, no questions', ort: [-33, 14.5], will: 'Things with a history.', geschichte: ['RESTWERT weighs it. I look at it. That is why I pay more.', 'Every watch I buy, I wind. Somebody should.', 'My mother’s ring went through three fences before mine. I still look for it in every bag.'] },
  { id: 'june', name: 'June', kurz: 'June', rolle: 'Runs the night races', ort: [-165, 29.5], will: 'A good race, clean or not.', geschichte: ['Cars are later. Legs are now. Fifty in, winner takes the purse.', 'AEGIS took my bike and my license in one evening. They did not take my stopwatch.', 'You run like somebody who has been chased. Me too.'] },
  { id: 'bishop', name: 'Bishop', kurz: 'Bishop', rolle: 'Holds the underground fights', ort: [-96.5, -62], will: 'Fighters who get up again.', geschichte: ['The pit is open. Come down when you want to find out what you are.', 'I fought for money until a man did not get up. Now I count, and I stop it in time.', 'The ring lights are old work lamps from the station. They still buzz. So do I.'] },
  { id: 'echo', name: 'Echo', kurz: 'Echo', rolle: 'Trades in information', ort: [-173.5, -48.5], will: 'To know before anyone else.', geschichte: ['I sell what I hear. You pay, I talk. Simple.', 'HELIOS listens to everything. I only listen to HELIOS.', 'My real name is in their files. I check every week that it is still spelled wrong.'] },
  { id: 'mercy', name: 'Mother Mercy', kurz: 'Mercy', rolle: 'Looks after the people down here', ort: [-40, 66], will: 'Soup for whoever is cold.', geschichte: ['Sit if you are tired. Give if you can.', 'I was a nurse until HELIOS decided who counts as a patient.', 'Forty people sleep behind this door. You did not see it.'] },
];
export const KONTAKT = Object.fromEntries(KONTAKTE.map((k) => [k.id, k]));

// DEAD LETTER: the client pays well; `sonst` is the other receiver, who pays little but is worth it
export const BRIEFE = [
  { id: 'medizin', was: 'A cooler of insulin and antibiotics', lohn: 300, ort: [58, -64], wer: 'Pharmacist without a sign', sonst: { kontakt: 'mercy', lohn: 60, satz: 'These were going to be sold? Bless you. They stay here.' } },
  { id: 'helios', was: 'A stolen HELIOS control unit', lohn: 450, heiss: true, ort: [46, -100], wer: 'Buyer in a grey coat', sonst: { kontakt: 'echo', lohn: 180, satz: 'Now that is something I can listen with.' } },
  { id: 'beweis', was: 'Photos of a councilman taking HELIOS money', lohn: 350, ort: [-96.5, 72], wer: 'The councilman’s fixer', sonst: { ort: [-157, -31], name: 'the Daily Pulse', wer: 'Editor', lohn: 80, ruf: { volk: 6, helios: -6 }, satz: 'Front page. Tomorrow. Your name stays out of it.' } },
  { id: 'essen', was: 'Food meant for a sealed block', lohn: 220, ort: [-120, 75], wer: 'Reseller', sonst: { kontakt: 'mercy', lohn: 40, satz: 'This feeds the whole stair. Sit, eat something first.' } },
];
export const RUF_KUNDE = { unterwelt: 6, aegis: -2 }, RUF_SONST = { volk: 4, unterwelt: 2, helios: -2 };

export const BESTELLUNGEN = [{ teil: 'schrott', n: 3, lohn: 60 }, { teil: 'elektro', n: 2, lohn: 90 }, { teil: 'heliosteil', n: 1, lohn: 380 }];
export const MINT = [1.15, 1.3, 1.45];                        // on top of what RESTWERT pays, by trust
export const RENNEN = { einsatz: 50, preis: [150, 200, 250] };
export const BAHN = [[-150, 34], [-120, 40], [-150, 34]];   // June’s course, then back to her
export const TIPP_ORTE = [[-186.5, -70], [-150, 34], [62, 62], [-98, -86.5], [7.5, -76.5]];
export const TIPP = { preis: 40, pause: 180, funde: ['uhr', 'schmuck', 'datenspeicher'] };
export const VERWISCHEN = { preis: 150, bis: 3 };             // ₵ per wanted level, up to this level
export const SPENDE = { preis: 20, pause: 60 };
export const BRIEF_PAUSE = 30;

const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const stufeVon = (p) => STUFEN.filter((s) => p >= s).length - 1;
// seconds June gives for her course: its length at a brisk run, and a little
export const rennzeit = (punkte) => Math.round(punkte.reduce((s, p, i) => s + weg(i ? punkte[i - 1] : KONTAKT.june.ort, p), 0) / 6.5 + 6);
export const briefFrist = (von, nach) => Math.round(40 + weg(von, nach) / 3);

export class Unterwelt {
  constructor(json) {
    let s = {}; try { s = JSON.parse(json) || {}; } catch { /* nothing kept yet */ }
    this.v = {}; this.kennt = []; this.nr = { brief: 0, teil: 0, tipp: 0, pit: 0, duo: 0, turnier: 0, wellen: 0, fahrt: 0 }; this.lauf = null; this.pause = { brief: 0, tipp: 0, spende: 0 };
    for (const { id } of KONTAKTE) { if (s.v?.[id] > 0) this.v[id] = Math.floor(s.v[id]); if (s.kennt?.includes(id)) this.kennt.push(id); }
    for (const a in this.nr) if (s.nr?.[a] > 0) this.nr[a] = Math.floor(s.nr[a]);
  }
  stand() { return { v: this.v, kennt: this.kennt, nr: this.nr }; }
  stufe(id) { return stufeVon(this.v[id] || 0); }
  vertraue(id, n) { this.v[id] = Math.max(0, (this.v[id] || 0) + n); }
  triff(id) { if (this.kennt.includes(id)) return false; this.kennt.push(id); return true; }
  schritt(dt) { for (const a in this.pause) if (this.pause[a] > 0) this.pause[a] -= dt; if (this.lauf) this.lauf.zeit += dt; }

  // ----- Moth: the envelope -----
  brief() { return this.lauf || this.pause.brief > 0 ? null : BRIEFE[this.nr.brief % BRIEFE.length]; }
  // trust pays: a tenth more per level
  briefLohn(b) { return Math.round(b.lohn * (1 + this.stufe('moth') / 10) / 5) * 5; }
  nimmBrief() { const b = this.brief(); if (b) this.lauf = { art: 'brief', b, lohn: this.briefLohn(b), zeit: 0, soll: briefFrist(KONTAKT.moth.ort, b.ort) }; return this.lauf; }
  // where the other receiver stands
  sonstOrt(b) { return b.sonst.ort || KONTAKT[b.sonst.kontakt].ort; }
  // handed over, to the client or to somebody else → { lohn, ruf, spaet }, or null
  gib(sonst) {
    const q = this.lauf; if (q?.art !== 'brief') return null;
    const spaet = q.zeit > q.soll, s = q.b.sonst;
    if (sonst) { this.vertraue('moth', -1); if (s.kontakt) this.vertraue(s.kontakt, 3); }
    else this.vertraue('moth', spaet ? 1 : 3);
    this._weiter('brief');
    return { lohn: sonst ? s.lohn : Math.round(spaet ? q.lohn / 2 : q.lohn), ruf: sonst ? s.ruf || RUF_SONST : RUF_KUNDE, spaet };
  }
  // ----- Rook: parts -----
  bestellung() { const q = BESTELLUNGEN[this.nr.teil % BESTELLUNGEN.length]; return { ...q, lohn: Math.round(q.lohn * (1 + this.stufe('rook') / 10)) }; }
  // beute: the loot bag of geld.js → what Rook pays, or 0 (not enough)
  liefereTeil(beute) {
    const q = this.bestellung(); if (!(beute[q.teil] >= q.n)) return 0;
    if (!(beute[q.teil] -= q.n)) delete beute[q.teil];
    this.vertraue('rook', 3); this.nr.teil++; return q.lohn;
  }
  // ----- June: a run against her watch, three points and back -----
  starte() { if (this.lauf) return null; const punkte = [...BAHN, KONTAKT.june.ort]; this.lauf = { art: 'rennen', punkte, i: 0, zeit: 0, soll: rennzeit(punkte) }; return this.lauf; }
  // → 'weiter' | 'gewonnen' | 'verloren' | null
  rennschritt(ort) {
    const q = this.lauf; if (q?.art !== 'rennen') return null;
    if (q.zeit > q.soll) { this.lauf = null; return 'verloren'; }
    if (weg(ort, q.punkte[q.i]) > 3.5) return null;
    if (++q.i < q.punkte.length) return 'weiter';
    this.vertraue('june', 3); this.lauf = null; return 'gewonnen';
  }
  preisgeld() { return RENNEN.preis[this.stufe('june')]; }
  // ----- Echo: a tip -----
  tipp() { if (this.lauf || this.pause.tipp > 0) return null; const n = this.nr.tipp++; this.pause.tipp = TIPP.pause; this.vertraue('echo', 1); return (this.lauf = { art: 'tipp', ort: TIPP_ORTE[n % TIPP_ORTE.length], fund: TIPP.funde[n % TIPP.funde.length], zeit: 0 }); }
  lass() { if (this.lauf?.art === 'brief') { this.vertraue('moth', -1); this._weiter('brief'); } else this.lauf = null; }
  _weiter(art) { this.lauf = null; this.nr[art]++; this.pause[art] = BRIEF_PAUSE; }
  // ----- Mercy -----
  spende() { if (this.pause.spende > 0) return false; this.pause.spende = SPENDE.pause; this.vertraue('mercy', 1); return true; }
}
