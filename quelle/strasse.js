// Things that happen in the street while one walks about (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 9):
// no menu, no radio call, no mark on the map. All fourteen of the list; the stuck car is pushed free by hand, since nothing can
// be driven. Pure rules, no picture; strassespiel.js puts them into the game, tests/strasse.test.mjs checks them.

// ort: where it happens (where the owner or parent waits); wo: where the dog or child is; besitzer: who lost the wallet;
// weg: where the pickpocket runs (straight, open pavement)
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
  hund: { lohn: 25, orte: [{ ort: [62, 0], wo: [62, 30] }, { ort: [-32, -36], wo: [-58, -36] }, { ort: [-160, 30], wo: [-160, 44] }] },
  kind: { lohn: 120, orte: [{ ort: [62, -30], wo: [62, -6] }, { ort: [-42, -36], wo: [-64, -36] }, { ort: [-160, 44], wo: [-160, 30] }] },
  foto: { lohn: 90, orte: [{ ort: [62, -6] }, { ort: [-18.8, -48] }, { ort: [-173.5, -48.5] }] },           // a fox
  musiker: { lohn: 0, orte: [{ ort: [-96.8, 12.5] }, { ort: [62, -30] }, { ort: [-160, 44] }] },
  wagen: { lohn: 100, orte: [{ ort: [-18.8, -48] }, { ort: [7.5, -76.5] }, { ort: [-96.5, -62] }] },
  riss: { lohn: 250, orte: [{ ort: [-98, -86.5] }, { ort: [7.5, -76.5] }, { ort: [-150, 34] }] },
  roboter: { lohn: 180, orte: [{ ort: [-178, 4] }, { ort: [62, -30] }, { ort: [7.5, -76.5] }] },
  auktion: { lohn: 0, orte: [{ ort: [-96.5, -62] }, { ort: [-173.5, -48.5] }] },
  aegis: { lohn: 0, orte: [{ ort: [58, -64] }, { ort: [-98, -86.5] }, { ort: [-64, -36] }] },
  haendler: { lohn: 0, orte: [{ ort: [-173.5, -48.5] }, { ort: [7.5, -76.5] }] },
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
    if (q) { q.zeit += dt; const l = weg(ort, q.ort); if (q.dran ? l > FERN * 2.5 : q.zeit > BLEIBT || l > FERN * 1.8) { this.ende(); return 'weg'; } return null; }
    if (!frei || (this.pause -= dt) > 0) return null;
    const L = Object.entries(ARTEN).filter(([art]) => (this.nur ? art === this.nur : art !== this.zuletzt))
      .flatMap(([art, a]) => a.orte.filter((o) => { const d = weg(ort, o.ort); return d > NAH && d < FERN; }).map((o) => ({ art, lohn: a.lohn, ...o })));
    if (!L.length) { this.pause = 5; return null; }
    // every kind is as likely as the next, however many places it has
    const arten = [...new Set(L.map((o) => o.art))], art = arten[Math.floor(this.r() * arten.length)], M = L.filter((o) => o.art === art), o = M[Math.floor(this.r() * M.length)];
    this.jetzt = { ...o, lohn: o.lohn ?? finderlohn(this.r()), nr: ++this.nr, zeit: 0, dran: false, gefunden: false };
    return 'neu';
  }
  ende() { if (this.jetzt) this.zuletzt = this.jetzt.art; this.jetzt = null; this.pause = PAUSE; }
}
