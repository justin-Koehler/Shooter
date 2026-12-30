// The end of a run: what is worth telling (Chronik), and the issue made of it (ausgabe): title, sentence, panels, numbers, synergies.
// No DOM, no three.js: comicstudio.js takes the pictures, comicblatt.js paints the page, comicregal.js keeps the issues.
import { GEGNER_NAMEN } from './gegnerliste.js';
import { karte, FUSIONEN } from './infinity_karten.js';

const en = (n) => Math.round(n).toLocaleString('en-US');
export const uhr = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const ART = { feuer: 'An explosion', rakete: 'A rocket', welle: 'A shock wave' };
const RAUM_TOD = { flucht: 'The collapsing dimension', zug: 'The fall off the train' };
const HELDEN = {
  funke: { tod: 'THE LAST SPARK', wer: 'One firefighter', heil: 'OUT OF THE FIRE' }, ballast: { tod: 'END OF THE LINE', wer: 'One conductor', heil: 'STILL ON TRACK' }, patch: { tod: 'BEYOND REPAIR', wer: 'One small robot', heil: 'GOOD AS NEW' },
  chalk: { tod: 'OUT OF INK', wer: 'One artist', heil: 'SIGNED AND GONE' }, ori: { tod: 'THE FINAL FOLD', wer: 'One bookbinder', heil: 'A THOUSAND CRANES' }, button: { tod: 'OUT OF STUFFING', wer: 'One teddy bear', heil: 'STILL HOLDING ON' },
};
const ZAHLWORT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const TOENE = { hieb: ['KRAKOOM', 'WHAM', 'KRUNCH', 'THWACK'], boss: ['CRASH', 'BA-DOOM', 'KLANG'], serie: ['BOOM', 'KA-BLAM', 'ZWOOSH'], ende: ['KRRSH', 'THUD', 'SLAM'] };

export class Chronik {
  // lage(): where the hero stands and who is near: { x, y, z, w, gegner: [kind], fern }
  constructor(lage = null) { this.lage = lage; this.m = new Map(); this.hieb = 0; this.womit = ''; this.von = ''; this.vonWem = null; this.tiefst = 1; }
  // a moment worth a panel; the same kind again replaces the older one
  merk(art, titel, text, ebene, mehr = {}) { const L = this.lage ? this.lage() : { x: 0, y: 0, z: 0, w: 0, gegner: [] }; this.m.set(art, { ...L, art, titel, text, ebene, ...mehr, gegner: [...(mehr.gegner || []), ...L.gegner].slice(0, 6) }); }
  leben(teil) { if (teil < this.tiefst) this.tiefst = teil; }
  schlag(w, name, ebene, wer = null) {
    if (w <= this.hieb) return false; this.hieb = w;
    if (w >= 150) this.merk('hieb', en(w), `HARDEST HIT: ${name.toUpperCase()}`, ebene, { gegner: wer ? [wer] : [], wert: w }); return true;
  }
  serie(n, ebene) { if (n >= 4) this.merk('serie', `${n} AT ONCE`, 'BEST CHAIN', ebene, { wert: n }); }
  boss(name, ebene, wer) { this.merk('boss', name.replace(/^THE /, ''), 'BEATEN', ebene, { gegner: wer ? [{ boss: wer }] : [], wer }); }
  // who did it: the nearest robot, the boss for its own traps, otherwise the room
  aua(e, gegner, kampf, aufgabe, chef = null, wer = null) {
    if (e.art === 'feuer') { this.von = kampf ? kampf : RAUM_TOD[aufgabe] || ART.feuer; this.vonWem = kampf && wer ? { boss: wer } : null; return; }
    let b = null, n = 1e9; for (const g of gegner) { const d = Math.hypot(g.k.x - e.x, g.k.z - e.z); if (d < n) { n = d; b = g; } }
    const istChef = !!(b && kampf && b === chef); this.von = b ? (istChef ? kampf : GEGNER_NAMEN[b.typ] || GEGNER_NAMEN[b.art]) || ART[e.art] || 'A robot' : ART[e.art] || ART.feuer; this.vonWem = b ? (istChef && wer ? { boss: wer } : b.typ || b.art) : null;
  }
  // the panels by their job on the page: the big one, the boss, the chain, the rarest find, the end
  panels(stufen = {}, fusionen = []) {
    const M = this.m, H = M.get('hieb'), S = M.get('serie'), gross = H && S ? ((S.wert || 0) / 12 > (H.wert || 0) / 1200 ? S : H) : H || S || null, zweit = H && S ? (gross === H ? S : H) : null, L = [gross, M.get('boss'), zweit].filter(Boolean), f = seltenste(stufen, fusionen);
    if (!L.length && M.get('start')) L.push(M.get('start')); if (f) L.push({ art: 'fund', titel: f.name, text: f.fusion ? 'NEW FUSION' : 'RAREST FIND', ebene: (M.get('fusion') || {}).ebene || Math.max(1, ...L.map((e) => e.ebene)), id: f.id }); if (M.get('ende')) L.push(M.get('ende')); return L;
  }
}
export function seltenste(stufen, fusionen = []) {
  if (fusionen.length) return karte(fusionen[fusionen.length - 1]) || FUSIONEN.find((f) => f.id === fusionen[fusionen.length - 1]);
  return Object.keys(stufen).filter((id) => stufen[id] > 0).map(karte).filter(Boolean).sort((a, b) => b.rang - a.rang)[0] || null;
}
// the three pairs (or fusions) that carried the build, dearest first; too few pairs: single cards fill up
export function synergien(stufen, fusionen, paare) {
  const L = fusionen.map((id) => karte(id) || FUSIONEN.find((f) => f.id === id)).filter(Boolean).map((f) => ({ name: f.name, text: f.text, fusion: true, ids: [f.id], wert: 100 })), rang = (id) => (karte(id) || { rang: 0 }).rang;
  for (const p of paare) L.push({ name: `${karte(p.ia).name} + ${karte(p.ib).name}`, text: p.text, ids: [p.ia, p.ib], wert: rang(p.ia) + rang(p.ib) + 1 }); L.sort((a, b) => b.wert - a.wert);
  const aus = [], da = new Set(); for (const q of L) if (aus.length < 3 && !q.ids.every((id) => da.has(id))) { aus.push(q); q.ids.forEach((id) => da.add(id)); }
  for (const k of Object.keys(stufen).filter((id) => stufen[id] > 0 && !da.has(id)).map(karte).filter(Boolean).sort((a, b) => b.rang - a.rang)) if (aus.length < 3) aus.push({ name: k.name, text: k.text, ids: [k.id], wert: k.rang });
  return aus.map(({ wert, ...q }) => q);
}
// title and special cover out of what happened
export function titel(d) {
  const H = HELDEN[d.held] || HELDEN.funke;
  if (d.heil) return ['FRACTURE CLOSED', 'gold']; const cover = d.bosse >= 3 ? 'gott' : d.fluch >= 2 ? 'fluch' : d.raus && d.tiefst <= 0.12 ? 'wunder' : d.funde > 0 ? 'fund' : d.erste ? 'erste' : 'normal';
  if (d.raus && d.tiefst <= 0.12) return ['AGAINST ALL ODDS', cover]; if (d.bosse >= 3) return ['GODSLAYER', cover]; return [d.raus ? H.heil : H.tod, cover];
}
export function satz(d) {
  const H = HELDEN[d.held] || HELDEN.funke, K = d.kills ? `${en(d.kills)} machine${d.kills === 1 ? '' : 's'} destroyed.` : 'Not a single machine down.', B = d.bosse ? `${ZAHLWORT[d.bosse] || d.bosse} boss${d.bosse === 1 ? '' : 'es'} down.` : '', w = d.seed % 3;
  if (d.heil) return `${K} ${H.wer}. The sky over Brooklyn is whole again.`; if (d.raus) return d.tiefst <= 0.12 ? `${K} Almost no health left. Still walking.` : `${K} ${H.wer}. One way out.`;
  if (d.ebene <= 3) return `${K} A short story. The next one will be longer.`; if (d.chef) return `${K} ${d.von.replace(/^THE /, 'The ').replace(/ ([A-Z])([A-Z]+)/g, (_, a, b) => ` ${a}${b.toLowerCase()}`)} had the last word.`;
  return [`${K} ${H.wer}. One last stand.`, `${K} ${B || H.wer + '.'} It took a ${d.von.replace(/^(A|An|The) /, '').toLowerCase()} to end it.`, `Level ${d.ebene}. ${K} ${H.wer} against all of them.`][w];
}
const aus = (L, s) => L[s % L.length];
// d: { held, ebene, punkte, kills, zeit, hieb, serie, combo, geheim, von, chef, seed, raus, heil, bosse, tiefst, erste, fluch, funde, neu: Set, stufen, fusionen, paare, panels, datum }
export function ausgabe(d) {
  const [t, cover] = titel(d), k = (name, wert, rekord) => ({ name, wert: String(wert), neu: !!(rekord && d.neu.has(rekord)) });
  return {
    v: 1, id: `${d.datum}-${d.seed}`, datum: d.datum, held: d.held, ort: 'BROOKLYN', ebene: d.ebene, punkte: d.punkte, kills: d.kills, titel: t, cover, satz: satz(d), seed: d.seed, raus: !!d.raus, von: d.von, fav: false,
    klein: [k('Time', uhr(d.zeit), 'zeit30'), k('Highest hit', en(d.hieb), 'schaden'), k('Longest chain', d.serie, 'serie'), k('Best combo', `×${d.combo}`, 'combo'), k('Secrets', d.geheim)], neu: [...d.neu], roh: { zeit: d.zeit, hieb: Math.round(d.hieb), serie: d.serie, combo: d.combo, geheim: d.geheim },
    synergien: synergien(d.stufen, d.fusionen, d.paare), anzahlKarten: Object.values(d.stufen).reduce((s, n) => s + n, 0), karten: { ...d.stufen }, fusionen: [...d.fusionen],
    panels: d.panels.map((p, i) => ({ ...p, raus: d.raus && p.art === 'ende', ton: TOENE[p.art] && !(p.art === 'ende' && d.raus) ? aus(TOENE[p.art], d.seed + i) : '' })),
  };
}
