// SECOND ALARM, the volunteer fire calls (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 3): sign up at
// the radio of the old firehouse, get to the address, look around, free the people, put the fires out, get paid and rated.
// Pure rules, no picture; secondalarmspiel.js puts them into the game, tests/secondalarm.test.mjs checks them.
// Built: seven of Justin's eight kinds. The rift fire stays out: rifts belong to the story. Ori's paper drones stay out too
// (Justin: Ori's abilities are never changed).

export const RABATT = 0.85;             // what a rescued shop owner charges one from then on
export const POSTEN = [29.9, 42.6];   // the volunteer radio in front of Fire Station 9
export const PAUSE = 45;              // seconds between two calls
export const LOHN_GRENZEN = [120, 350];
export const HIEBE = 3;               // axe blows for Funke where others pull with their hands
export const AUFGEBEN = 600, ZU_WEIT = 140;   // seconds; metres away once one had arrived

// stufen: one after the other; a task is [kind of handle, x, z, label]. `axt`: Funke chops it. `eins`: only one of them is real.
// autos, feuer, truemmer: what stands, burns and lies there from the start ([x, z, size]; fire also [.., height above the ground]). hund: the trapped dog [x, z].
// kabel: a live wire hanging from the railway [x, z]. dank: the rescued runs this shop and gives friend prices there from now on.
export const EINSAETZE = [
  {
    id: 'kueche', titel: 'Kitchen Fire', viertel: 'heights', ort: [-186, -70], grund: 180, soll: 150,
    funk: 'Kitchen fire on Willow Street. A neighbor says somebody is still inside.',
    stufen: [
      [['reden', -185.3, -67.8, 'Ask the neighbor']],
      [['truemmer', -185.8, -68.2, 'Force the way in', 'axt']],
      [['mensch', -185.6, -69.4, 'Get them out']],
      [['feuer', -186.6, -70.7, 'Put out the stove fire'], ['feuer', -186.6, -73.4, 'Put out the fire']],
    ],
    feuer: [[-188.85, -70.7, 0.7, 2.15], [-188.85, -73.4, 0.55, 2.15]], nachbar: [-185.9, -66.9],   // in the two front windows of the brownstone west of Willow Street
  },
  {
    id: 'wagen', titel: 'Burning Car', viertel: 'station', ort: [-6, -84], grund: 150, soll: 120,
    dank: { laden: 'pixel', wer: 'Driver', jetzt: 'I run Pixel & Pappe. Come by, you pay friend prices from now on.', laden_ruf: 'My rescuer! Friend prices for you.' },
    funk: 'A car is burning on Station Street. The driver cannot get the door open.',
    stufen: [
      [['reden', -6.8, -82.6, 'Check on the driver']],
      [['truemmer', -4.4, -85.4, 'Pry the door open', 'axt']],
      [['mensch', -3, -84.6, 'Pull the driver out']],
      [['feuer', -2.2, -87, 'Put out the car']],
    ],
    autos: [[-3, -87.4, 0.5]], feuer: [[-3, -87.4, 0.8]],
  },
  {
    id: 'einsturz', titel: 'Collapsed Workshop', viertel: 'station', ort: [70, -108], grund: 260, soll: 180,
    dank: { laden: 'restwert', wer: 'Trader', jetzt: 'I sell at RESTWERT. From today you pay less there.', laden_ruf: 'You held that beam for me. I knock something off for you.' },
    funk: 'A roof came down at the north end of the promenade. Somebody is knocking.',
    stufen: [
      [['reden', 70, -103.5, 'Listen for the knocking']],
      [['truemmer', 68, -107, 'Lift the rubble', 'axt'], ['truemmer', 72, -106.5, 'Lift the rubble', 'axt']],
      [['nimm', 70, -108.6, 'Take the weight of the beam', 'balken']],
      [['mensch', 70, -105, 'Get them out']],
    ],
    truemmer: [[68.3, -110.4, 1.7], [71.8, -110.2, 1.9], [70, -109.6, 1.2]],
  },
  {
    id: 'vermisst', titel: 'Missing Resident', viertel: 'station', ort: [66, -96], grund: 120, soll: 150,
    funk: 'An old man left home this morning and never came back. Last seen by the playground.',
    stufen: [
      [['reden', 66, -91, 'Ask who saw him']],
      [['nimm', 61, -99, 'Search here', 'eins'], ['nimm', 72, -97, 'Search here', 'eins'], ['nimm', 66, -103, 'Search here', 'eins']],
      [['mensch', 0, 0, 'Help him up']],   // stands where he was found
    ],
    nachbar: [66, -90],
  },
  {
    id: 'helios', titel: 'HELIOS Explosion', viertel: 'station', ort: [48, -47], grund: 240, soll: 160, knall: true,
    funk: 'Explosion at the HELIOS office on Water Street. One technician is unaccounted for.',
    stufen: [
      [['reden', 46, -45.2, 'Ask the HELIOS clerk']],
      [['kasten', 43, -48.6, 'Cut the generator']],
      [['feuer', 45.2, -48.8, 'Put out the fire'], ['feuer', 50.6, -48.6, 'Put out the fire']],
      [['mensch', 52.8, -48.2, 'Get the technician out']],
    ],
    truemmer: [[48, -49.4, 0.9]], feuer: [[45.2, -48.8, 0.7], [50.6, -48.6, 0.8]], nachbar: [45, -44.4],
  },
  {
    id: 'hochbahn', titel: 'Live Wire', viertel: 'station', ort: [14.4, 36], grund: 220, soll: 130,
    funk: 'A power line came down from the elevated railway. Somebody is trapped behind it.',
    stufen: [
      [['reden', 12.6, 40.4, 'Ask the track worker']],
      [['kasten', 17.4, 39.2, 'Cut the track power']],
      [['nimm', 14.4, 36, 'Drag the cable clear', 'kabel']],
      [['mensch', 13.2, 32.8, 'Help them out']],
    ],
    kabel: [14.4, 36], nachbar: [12, 41.4],
  },
  {
    id: 'tiere', titel: 'Trapped Dog', viertel: 'station', ort: [-40, -84], grund: 130, soll: 100,
    funk: 'A dog is stuck under a fallen wall. The owner cannot lift it alone.',
    stufen: [
      [['reden', -40, -79.6, 'Calm the owner']],
      [['truemmer', -40, -83.2, 'Lift the rubble', 'axt']],
      [['nimm', -40, -85, 'Coax the dog out', 'hund']],
    ],
    truemmer: [[-41.9, -85.4, 1.1], [-38.2, -85.2, 1]], hund: [-40, -85], nachbar: [-39, -79],
  },
];

const klemm = (n, a, b) => Math.max(a, Math.min(b, n));
export const sterne = (zeit, soll) => (zeit <= soll ? 5 : zeit <= soll * 1.5 ? 4 : 3);
// the pay: the kind of call, a bonus for speed, one for a marked way out → 120–350 ₵
export function lohn(e, zeit, markiert = false) {
  const s = sterne(zeit, e.soll);
  return klemm(e.grund + (s - 3) * 30 + (markiert ? 30 : 0), ...LOHN_GRENZEN);
}

export class SecondAlarm {
  // s: { n, sterne, dank: [shop] } – what is kept
  constructor(s = {}, r = Math.random) { this.n = s.n > 0 ? Math.floor(s.n) : 0; this.sterne = s.sterne > 0 ? s.sterne : 0; this.dank = Array.isArray(s.dank) ? [...s.dank] : []; this.gegruesst = new Set(); this.r = r; this.lauf = null; this.pause = 0; this.nr = this.n; }
  stand() { return { n: this.n, sterne: this.sterne, dank: this.dank }; }
  rabatt(laden) { return this.dank.includes(laden) ? RABATT : 1; }
  // the owner's words the first time one walks into their shop in a session, or null
  gruss(laden) {
    const d = this.dank.includes(laden) && !this.gegruesst.has(laden) && EINSAETZE.find((e) => e.dank?.laden === laden)?.dank;
    if (!d) return null; this.gegruesst.add(laden); return [d.wer, d.laden_ruf];
  }
  bewertung() { return this.n ? Math.round(this.sterne / this.n * 10) / 10 : null; }
  angebot() { return this.lauf || this.pause > 0 ? null : EINSAETZE[this.nr % EINSAETZE.length]; }
  nimm() {
    const e = this.angebot(); if (!e) return null;
    this.lauf = { e, stufe: 0, zeit: 0, da: false, markiert: false, fund: null, echt: Math.floor(this.r() * 3), fertig: new Set() };
    return this.lauf;
  }
  // the tasks of the stage one is in
  aufgaben() {
    const q = this.lauf; if (!q) return [];
    return q.e.stufen[q.stufe].map(([was, x, z, knopf, art], i) => ({ i, was, knopf, art, x: was === 'mensch' && q.fund ? q.fund[0] : x, z: was === 'mensch' && q.fund ? q.fund[1] : z }));
  }
  // task i of this stage is done → 'weiter' (more here) | 'stufe' (next stage) | 'ende' | 'leer' (searched in vain)
  getan(i) {
    const q = this.lauf, a = q && this.aufgaben()[i]; if (!a || q.fertig.has(i)) return null;
    q.fertig.add(i);
    if (a.art === 'eins') {
      if (q.fertig.size - 1 !== q.echt && q.fertig.size < q.e.stufen[q.stufe].length) return 'leer';   // the n-th place searched has him
      q.fund = [a.x, a.z];
    } else if (q.fertig.size < q.e.stufen[q.stufe].length) return 'weiter';
    q.fertig.clear(); return ++q.stufe < q.e.stufen.length ? 'stufe' : 'ende';
  }
  markiere() { if (this.lauf) this.lauf.markiert = true; }
  // → the result, once all stages are done
  zahle() {
    const q = this.lauf; if (!q || q.stufe < q.e.stufen.length) return null;
    const s = sterne(q.zeit, q.e.soll), r = { e: q.e, sterne: s, lohn: lohn(q.e, q.zeit, q.markiert) };
    this.n++; this.sterne += s; const laden = q.e.dank?.laden; if (laden && !this.dank.includes(laden)) { this.dank.push(laden); r.dank = q.e.dank; } this._weiter(); return r;
  }
  lass() { if (this.lauf) this._weiter(); }
  _weiter() { this.lauf = null; this.nr++; this.pause = PAUSE; }
  // ort: where the player is → 'weg' when the call is lost
  schritt(dt, ort) {
    if (this.pause > 0) this.pause -= dt;
    const q = this.lauf; if (!q) return null;
    q.zeit += dt; const d = Math.hypot(ort[0] - q.e.ort[0], ort[1] - q.e.ort[1]); if (d < 30) q.da = true;
    if (q.zeit > AUFGEBEN || (q.da && d > ZU_WEIT)) { this._weiter(); return 'weg'; }
    return null;
  }
}
