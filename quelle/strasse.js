// Things that happen in the street while one walks about (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 9):
// no menu, no radio call, no mark on the map. A first handful: a lost wallet, a broken drinks machine, a pickpocket, somebody
// who fell. Pure rules, no picture; strassespiel.js puts them into the game, tests/strasse.test.mjs checks them.
// The dog, the photos and the auction need things the game does not have yet.

// ort: where it happens; besitzer: who lost the wallet; weg: where the pickpocket runs (straight, open pavement)
export const ARTEN = {
  brieftasche: {
    orte: [{ ort: [64.6, 12], besitzer: [62, 24] }, { ort: [-20, -36], besitzer: [-32, -36] }, { ort: [-160, 30], besitzer: [-160, 44] }, { ort: [9, -14], besitzer: [9, -26] }],
  },
  automat: { lohn: 35, orte: [{ ort: [57.2, -8.6] }] },   // the drinks machine in the shore park
  dieb: {
    lohn: 60,
    orte: [{ ort: [62, -30], weg: [[62, 0], [62, 30]] }, { ort: [-20, -36], weg: [[-42, -36], [-64, -36]] }, { ort: [-160, 74], weg: [[-160, 52], [-160, 30]] }],
  },
  unfall: { lohn: 80, orte: [{ ort: [66, -56] }, { ort: [-120, 88] }, { ort: [-18.8, -48] }, { ort: [62, 110] }] },
};
export const ERST = 45, PAUSE = 90, BLEIBT = 180;   // seconds: before the first, between two, and until nobody waits any more
const NAH = 22, FERN = 95;

const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const finderlohn = (r) => Math.round((20 + r * 130) / 5) * 5;   // 20–150 ₵

export class Strasse {
  constructor(r = Math.random) { this.r = r; this.jetzt = null; this.pause = ERST; this.nr = 0; this.zuletzt = null; }
  // frei: nothing else is going on → 'neu', 'weg' or null
  schritt(dt, ort, frei) {
    const q = this.jetzt;
    if (q) { q.zeit += dt; if (!q.dran && (q.zeit > BLEIBT || weg(ort, q.ort) > FERN * 1.8)) { this.ende(); return 'weg'; } return null; }
    if (!frei || (this.pause -= dt) > 0) return null;
    const L = Object.entries(ARTEN).filter(([art]) => art !== this.zuletzt)
      .flatMap(([art, a]) => a.orte.filter((o) => { const d = weg(ort, o.ort); return d > NAH && d < FERN; }).map((o) => ({ art, lohn: a.lohn, ...o })));
    if (!L.length) { this.pause = 5; return null; }
    // every kind is as likely as the next, however many places it has
    const arten = [...new Set(L.map((o) => o.art))], art = arten[Math.floor(this.r() * arten.length)], M = L.filter((o) => o.art === art), o = M[Math.floor(this.r() * M.length)];
    this.jetzt = { ...o, lohn: o.lohn ?? finderlohn(this.r()), nr: ++this.nr, zeit: 0, dran: false, gefunden: false };
    return 'neu';
  }
  ende() { if (this.jetzt) this.zuletzt = this.jetzt.art; this.jetzt = null; this.pause = PAUSE; }
}
