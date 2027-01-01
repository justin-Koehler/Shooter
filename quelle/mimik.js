// What a hero's face can do (Justin, 1 Jan, 11:18, chapter 12). The single movements are shapes of the model (werkzeuge/blender/kopf_mimik.py),
// here they become feelings: MIMIK[hero][feeling] = { movement: 0..1 }. Feelings lie over each other and flow into one another.
// Two are no shapes but turn the eyes: blick_ab casts them down, blick_seit throws one short glance aside while it rises to 1 (and while it fades).
// 'lid' is no shape of its own: it lowers the lids for as long as the feeling lasts (heldenkopf.js).
// A hero without an entry, or a head without the shapes, simply keeps still. Lids and gaze stay with heldenkopf.js.
export const MIMIK = {
  // Funke: warm, a little cocky; his resting smile is already carved into the head
  funke: {
    freude: { laecheln_l: 0.62, laecheln_r: 0.48, wange: 0.7, kneif_l: 0.7, kneif_r: 0.75, lippe_hoch: 0.6, kiefer: 0.22, lippe_runter: 0.1, falte: 0.8, braue_l: 0.35, braue_r: 0.2 },
    wut: { braue_tief: 0.9, braue_druck: 0.3, kneif_l: 0.6, kneif_r: 0.6, nase: 0.7, mund_press: 0.9, mund_tief: 0.6, falte: 0.5 },                                // clenched jaw, the mouth stays shut
    trauer: { braue_innen: 1, braue_druck: 0.8, mund_tief: 0.9, mund_press: 0.4, kneif_l: 0.4, kneif_r: 0.4, falte: 0.3 },                                    // held back
    angst: { braue_innen: 0.9, braue_l: 0.4, braue_r: 0.4, braue_druck: 0.9, weit: 0.9, mund_breit: 0.8, kiefer: 0.3, lippe_runter: 0.6, mund_tief: 0.3 },
    ueberraschung: { braue_l: 1, braue_r: 0.6, weit: 1, kiefer: 0.6, mund_rund: 0.3 },                                                                       // one brow higher
    entschlossen: { braue_tief: 0.7, braue_druck: 0.6, kneif_l: 0.45, kneif_r: 0.45, mund_press: 0.6, laecheln_l: 0.15 },
    schmerz: { braue_tief: 0.8, braue_innen: 0.2, kneif_l: 1, kneif_r: 1, nase: 1, wange: 0.9, lippe_hoch: 0.8, lippe_runter: 0.8, mund_breit: 0.8, kiefer: 0.1, falte: 0.8 },
    schmunzeln: { laecheln_l: 0.55, laecheln_r: 0.05, mund_winkel: 0.3, braue_l: 0.7, kneif_r: 0.45, kneif_l: 0.25, wange: 0.3, falte: 0.45 },
  },
  // Ori: controlled; little moves, and what moves is mostly eyes and brows
  ori: {
    freude: { laecheln_l: 0.5, laecheln_r: 0.44, wange: 0.35, kneif_l: 0.5, kneif_r: 0.5, falte: 0.2, braue_innen: 0.15 },                 // a quiet smile, lips closed
    wut: { braue_tief: 1, braue_druck: 0.8, kneif_l: 0.55, kneif_r: 0.55, mund_press: 0.5, mund_tief: 0.15 },                                               // a calm, hard look
    trauer: { braue_innen: 0.8, braue_druck: 0.5, mund_tief: 0.55, mund_press: 0.2, blick_ab: 1 },                                                           // eyes cast down
    angst: { braue_innen: 0.8, braue_druck: 1, weit: 0.8, mund_press: 0.5, mund_breit: 0.35, nase: 0.15 },                                                  // tense concentration
    ueberraschung: { braue_l: 0.7, braue_r: 0.45, weit: 0.7, kiefer: 0.22, mund_rund: 0.15, blick_seit: 1.25 },                                               // a short glance aside
    entschlossen: { braue_tief: 0.7, braue_druck: 0.5, kneif_l: 0.4, kneif_r: 0.4, mund_press: 0.25 },
    schmerz: { braue_tief: 0.9, braue_innen: 0.3, braue_druck: 0.9, kneif_l: 1, kneif_r: 0.9, nase: 0.5, wange: 0.5, lippe_hoch: 0.35, lippe_runter: 0.5, mund_breit: 0.6, falte: 0.35 },   // through the teeth
    schmunzeln: { laecheln_l: 0.45, braue_l: 0.45, kneif_r: 0.3, kneif_l: 0.2, wange: 0.15, falte: 0.15 },
  },
  // Chalk: everything shows at once, and never quite even; the last two are hers alone (chalkleben.js)
  chalk: {
    freude: { laecheln_l: 0.8, laecheln_r: 0.7, wange: 0.7, kneif_l: 0.6, kneif_r: 0.7, lippe_hoch: 0.5, kiefer: 0.5, falte: 0.5, braue_l: 0.5, braue_r: 0.3 },                      // laughs with an open mouth
    wut: { braue_tief: 0.85, kneif_l: 0.5, kneif_r: 0.7, lid: 0.12, nase: 0.55, lippe_hoch: 0.5, lippe_runter: 0.6, mund_breit: 0.5, kiefer: 0.2, falte: 0.5 },                    // straight out
    trauer: { braue_innen: 1, braue_druck: 0.9, mund_tief: 0.7, mund_breit: 0.3, lippe_hoch: 0.3, kiefer: 0.28, kneif_l: 0.7, kneif_r: 0.8, lid: 0.28, nase: 0.2, falte: 0.3 },                  // loses hold of her face
    angst: { braue_innen: 1, braue_l: 0.5, braue_r: 0.5, braue_druck: 0.7, weit: 1, mund_breit: 0.6, kiefer: 0.3, lippe_runter: 0.4, mund_tief: 0.3 },
    ueberraschung: { braue_l: 1, braue_r: 0.9, braue_innen: 0.2, weit: 1, kiefer: 0.7, mund_rund: 0.5 },
    entschlossen: { braue_tief: 0.5, braue_druck: 0.5, kneif_l: 0.5, kneif_r: 0.6, mund_press: 0.5, mund_spitz: 0.15, laecheln_l: 0.2 },
    schmerz: { braue_tief: 0.85, braue_druck: 0.2, kneif_l: 1, kneif_r: 1, lid: 0.55, nase: 0.9, wange: 0.7, lippe_hoch: 0.7, lippe_runter: 0.7, mund_breit: 0.8, kiefer: 0.12, falte: 0.6 },
    schmunzeln: { laecheln_l: 0.7, laecheln_r: 0.05, mund_winkel: 0.3, braue_l: 0.9, kneif_r: 0.4, kneif_l: 0.2, wange: 0.3, falte: 0.3 },
    grinsen: { laecheln_l: 0.85, laecheln_r: 0.55, wange: 0.5, kneif_l: 0.45, kneif_r: 0.55, lippe_hoch: 0.55, kiefer: 0.12, falte: 0.4, braue_l: 0.6 },
    kampfgrinsen: { laecheln_l: 0.9, laecheln_r: 0.35, braue_tief: 0.5, braue_druck: 0.3, braue_l: 0.3, kneif_l: 0.5, kneif_r: 0.6, lippe_hoch: 0.5, lippe_runter: 0.2, kiefer: 0.08, falte: 0.5 },
  },
};
// mouth shapes of speech
const LAUTE = [{ kiefer: 0.3, lippe_runter: 0.25 }, { kiefer: 0.2, mund_breit: 0.3, lippe_hoch: 0.2 }, { kiefer: 0.2, mund_rund: 0.6 }, { kiefer: 0.1, mund_spitz: 0.6 }, { mund_press: 0.5 }, { kiefer: 0.12, lippe_runter: 0.45, mund_winkel: 0.2 }, { kiefer: 0.15, lippe_hoch: 0.25 }];
const MUND = /^(mund_|lippe_|laecheln_|kiefer|backen|falte|nase|wange)/;   // under the mask nothing of this may move
const kl = (x) => Math.max(0, Math.min(1, x));

export class Mimik {
  constructor(wer, zufall = Math.random) { this.gefuehle = MIMIK[wer] || {}; this.r = zufall; this.an = new Map(); this.ist = {}; this.t = 0; this.regung = 2; this.redet = 0; this.laut = null; this.lautUhr = 0; this.maske = false; }
  // show a feeling: how strong, for how long (s), how fast it comes (1/s)
  zeige(name, staerke = 1, dauer = Infinity, tempo = 7) { if (this.gefuehle[name]) this.an.set(name, { staerke, bis: this.t + dauer, tempo }); return this; }
  ruhe() { this.an.clear(); this.redet = 0; return this; }
  rede(dauer) { this.redet = Math.max(0, dauer); this.lautUhr = 0; }
  // → { movement: 0..1 } for this picture
  schritt(dt) {
    this.t += dt; const soll = {}, r = this.r, ist = this.ist, dazu = (G, w) => { for (const n in G) soll[n] = (soll[n] || 0) + G[n] * w; }; let tempo = 5;
    for (const [n, a] of this.an) { if (this.t > a.bis) { this.an.delete(n); continue; } dazu(this.gefuehle[n], a.staerke); tempo = Math.max(tempo, a.tempo); }
    // in rest the face is never quite still: now and then one corner of the mouth or a brow
    if ((this.regung -= dt) < 0) { this.regung = 1.5 + 4 * r(); this.klein = { [['laecheln_l', 'laecheln_r', 'braue_l', 'braue_innen', 'mund_press', 'kneif_r'][Math.floor(r() * 6)]]: 0.08 + 0.14 * r() }; }
    if (this.klein && this.gefuehle.freude) dazu(this.klein, 1);
    for (const n in soll) if (!(n in ist)) ist[n] = 0;
    const sprich = this.redet > 0;
    if (sprich) {
      this.redet -= dt; if ((this.lautUhr -= dt) < 0) { this.lautUhr = 0.08 + 0.1 * r(); this.laut = r() < 0.12 ? {} : LAUTE[Math.floor(r() * LAUTE.length)]; this.betont = 0.6 + 0.5 * r(); }
      for (const n in soll) if (/^(mund_|kiefer|lippe_)/.test(n)) soll[n] *= 0.35;   // the words need the mouth
      dazu(this.laut, this.betont); dazu({ braue_l: 0.3, braue_r: 0.3 }, this.betont > 0.95 ? 1 : 0); for (const n in soll) if (!(n in ist)) ist[n] = 0;
    }
    for (const n in ist) { const z = this.maske && MUND.test(n) ? 0 : kl(soll[n] || 0), v = sprich && /^(mund_|kiefer|lippe_)/.test(n) ? 22 : tempo; ist[n] += (z - ist[n]) * (1 - Math.exp(-dt * v)); if (ist[n] < 1e-3 && !z) ist[n] = 0; }
    return ist;
  }
}
