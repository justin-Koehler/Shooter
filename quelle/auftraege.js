// Paid jobs in the free city (Justin, 31.12.: "und missionen durch die man geld bekommt"): a parcel for Nora, a bounty for
// RESTWERT. Pure rules, no picture; auftragspiel.js puts them into the game, tests/auftraege.test.mjs checks them.
// Pay follows doku/vorgaben/open-world-2.md section 8: delivery 50–120 ₵, bounty 80–250 ₵.

// where a parcel goes: [x, z] on the pavement, who takes it and what they say
export const ZIELE = [
  { id: 'wache', name: 'Fire Station 9', ort: [36, 43], wer: 'Firefighter', satz: 'Nora’s? Finally. Nobody tell the captain.' },
  { id: 'rosa', name: 'Rosa’s coffee cart', ort: [64.6, 17], wer: 'Rosa', satz: 'Sugar! You just saved my morning.' },
  { id: 'bank', name: 'Meridian Bank', ort: [-18.8, -53], wer: 'Clerk', satz: 'Lunch. I owe Nora one. Again.' },
  { id: 'karussell', name: 'the carousel', ort: [77.6, 82.5], wer: 'Attendant', satz: 'Right on time. The horses can wait.' },
  { id: 'willow', name: 'Willow Street', ort: [-174, -62], wer: 'Neighbor', satz: 'All the way out here? Bless you.' },
  { id: 'heights', name: 'the basketball court', ort: [-164, 49], wer: 'Coach', satz: 'Drinks are here. Two minutes, everybody!' },
];
// who RESTWERT wants taken apart: kind of AEGIS unit, where it stands, what it pays
export const KOEPFE = [
  { art: 'trooper', name: 'AEGIS trooper', ort: [0, 72], lohn: 80 },
  { art: 'hound', name: 'AEGIS hound', ort: [-178, 4], lohn: 120 },
  { art: 'marksman', name: 'AEGIS marksman', ort: [71, -84], lohn: 150 },
  { art: 'bulwark', name: 'AEGIS bulwark', ort: [64, -100], lohn: 250 },
];
export const KIOSK = [-102.5, 8.5];
export const PAUSE = 45;   // seconds before the same counter has something new

// the further, the better paid, in steps of five
export const lieferLohn = ([x, z], von = KIOSK) => Math.max(50, Math.min(120, Math.round((40 + Math.hypot(x - von[0], z - von[1]) * 0.45) / 5) * 5));

// one job per counter at a time: at most a parcel and a bounty together
export class Auftraege {
  constructor() { this.liefern = null; this.jagen = null; this.nr = { liefern: 0, jagen: 0 }; this.pause = { liefern: 0, jagen: 0 }; }
  // what the counter offers now, or null while one runs or it is too soon
  angebot(art) {
    if (this[art] || this.pause[art] > 0) return null;
    const L = art === 'liefern' ? ZIELE : KOEPFE, q = L[this.nr[art] % L.length];
    return art === 'liefern' ? { ...q, lohn: lieferLohn(q.ort) } : q;
  }
  nimm(art) { const q = this.angebot(art); if (q) this[art] = q; return q; }
  // given back: nothing paid, the next offer is another one
  lass(art) { if (this[art]) this._weiter(art); }
  // → what it pays, once
  fertig(art) { const q = this[art]; if (!q) return 0; this._weiter(art); return q.lohn; }
  _weiter(art) { this[art] = null; this.nr[art]++; this.pause[art] = PAUSE; }
  schritt(dt) { for (const a in this.pause) if (this.pause[a] > 0) this.pause[a] -= dt; }
}
