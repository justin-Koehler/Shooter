// DASH, the courier service (Justin, 31.12., doku/vorgaben/wirtschaft-und-lieferdienst.md, section 3): pick an order at the post,
// collect it at the restaurant, take any way there, hand it to the right person, get a tip and stars. Pure rules, no picture;
// dashspiel.js puts them into the game, tests/dash.test.mjs checks them. No smartphone yet: the post is the app.

export const POSTEN = [58, 34];   // the DASH post on the square between Station 9 and Rosa’s cart
export const LOKALE = {
  rosa: { name: 'Rosa’s coffee cart', ort: [64.6, 17], ware: 'Two coffees' },
  nora: { name: 'Nora’s', ort: [-102.5, 8.5], ware: 'Sandwiches' },
  diner: { name: 'the diner', ort: [-102.2, 28.4], ware: 'Soup of the day' },
  slice: { name: 'Lucky Slice', ort: [-134.8, -23.1], ware: 'One large pizza' },
};
// `dach`: waits on a roof (the one over VOLT, up the iron stair in the yard behind it); height comes from the house
export const KUNDEN = [
  { id: 'wache', wer: 'Firefighter', ort: [36, 43], satz: 'Still warm. You are hired, forever.' },
  { id: 'bank', wer: 'Teller', ort: [-18.8, -53], satz: 'Lunch at the desk. Again. Thank you.' },
  { id: 'karussell', wer: 'Attendant', ort: [77.6, 82.5], satz: 'Perfect. The horses can wait.' },
  { id: 'willow', wer: 'Mrs. Abara', ort: [-174, -62], satz: 'All the way out here? Bless you.' },
  { id: 'court', wer: 'Coach', ort: [-164, 49], satz: 'Food is here. Two minutes, everybody!' },
  { id: 'dach', wer: 'Sunbather', ort: [-135.7, -6.4], dach: 'volt', satz: 'Up the stairs and everything. Respect.' },
];
export const ARTEN = ['', 'adresse', '', 'stamm'];   // what happens on the way: nothing, a wrong address, a regular who asks you in
export const PAUSE = 8;

const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// 40–65 ₵ for the way, up to 25 ₵ tip: 40–90 in all, as the table says
export const lohn = (von, nach) => Math.max(40, Math.min(65, Math.round((35 + weg(von, nach) * 0.15) / 5) * 5));
export const frist = (von, nach, q = '', dach = false) => Math.round(30 + weg(von, nach) / 4 + (q === 'adresse' ? 30 : 0) + (dach ? 35 : 0));
export function trinkgeld(zeit, soll) { return zeit <= soll ? { tip: 20, sterne: 5 } : zeit <= soll * 1.5 ? { tip: 10, sterne: 4 } : { tip: 0, sterne: 3 }; }

export class Dash {
  // s: { n, sterne } – what is kept: orders delivered and the stars they brought
  constructor(s = {}) { this.n = s.n > 0 ? Math.floor(s.n) : 0; this.sterne = s.sterne > 0 ? s.sterne : 0; this.nr = this.n; this.lauf = null; this.pause = 0; }
  stand() { return { n: this.n, sterne: this.sterne }; }
  bewertung() { return this.n ? Math.round(this.sterne / this.n * 10) / 10 : null; }
  // three orders on the post, none while one runs
  angebote() {
    if (this.lauf || this.pause > 0) return [];
    const L = Object.keys(LOKALE);
    return [0, 1, 2].map((i) => {
      const n = this.nr + i, von = L[n % L.length], k = KUNDEN[(n * 5 + 1) % KUNDEN.length], R = LOKALE[von], art = ARTEN[n % ARTEN.length];
      return { n: i, von, kunde: k, art, lohn: lohn(R.ort, k.ort), soll: frist(R.ort, k.ort, art, !!k.dach) };
    });
  }
  nimm(i) { const q = this.angebote()[i]; if (!q) return null; this.lauf = { ...q, geholt: false, zeit: 0, ziel: q.kunde.ort, falsch: q.art === 'adresse' }; return this.lauf; }
  lass() { if (this.lauf) this._weiter(); }
  hole() { const q = this.lauf; if (!q || q.geholt) return false; q.geholt = true; return true; }
  // at the door → 'falsch' (once: somebody else lives here, now the real goal) or the payment
  gib() {
    const q = this.lauf; if (!q || !q.geholt) return null;
    if (q.falsch) {   // the real customer is another one on the list
      q.falsch = false; const L = KUNDEN.filter((k) => k.id !== q.kunde.id && !k.dach); q.kunde = L[this.nr % L.length]; q.ziel = q.kunde.ort; q.soll += Math.round(weg(q.ziel, LOKALE[q.von].ort) / 5);
      return 'falsch';
    }
    const t = trinkgeld(q.zeit, q.soll), stamm = q.art === 'stamm' ? 5 : 0, r = { ...t, stamm: q.art === 'stamm', summe: q.lohn + t.tip + stamm };
    this.n++; this.sterne += t.sterne; this._weiter(); return r;
  }
  _weiter() { this.lauf = null; this.nr++; this.pause = PAUSE; }
  schritt(dt) { if (this.pause > 0) this.pause -= dt; if (this.lauf?.geholt) this.lauf.zeit += dt; }
}
