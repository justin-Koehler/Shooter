// Was die Helden in Brooklyn benutzen können und wo es steht: nur Daten, abgeleitet aus dem Plan der Karte (Regeln: umwelt.js).
// a = rotation.y; an Wänden schaut die Vorderseite nach lokal +z von der Wand weg. Zerbrechliches steht in bruchplan.js.
import { AUTOS_B, SEDAN, ZEITUNG_P, HAEUSER, DEPOT, BORD, lage, biege } from './brooklynplan.js';

const haus = (id) => HAEUSER.find((h) => h.id === id);
// Punkt an einer Hauswand. s: 'l' | 'r' (Seiten, u = Meter hinter der Front) | 'h' (Rückwand, u = Meter vom linken Rand)
export function wand(id, s, u) {
  if (id === 'wache') return s === 'l' ? { x: DEPOT.x0, z: DEPOT.z0 + u, a: -Math.PI / 2 } : { x: DEPOT.x0 + u, z: DEPOT.z0, a: Math.PI };
  const h = haus(id), l = lage(h), [x, z, d] = s === 'r' ? [h.w, -u, Math.PI / 2] : s === 'l' ? [0, -u, -Math.PI / 2] : [u, -h.d, Math.PI]; return { ...l.welt(x, z), a: l.a + d };
}
const an = (art, id, s, u, mehr = {}) => { const p = wand(id, s, u); return { art, x: p.x + Math.sin(p.a) * 0.03, y: BORD, z: p.z + Math.cos(p.a) * 0.03, a: p.a, ...mehr }; };

// Zebrastreifen der Karte (brooklyn.js, zebra): Rechteck und ob die Streifen entlang z laufen
export const ZEBRAS = [[-6, 6, 54.5, 58, true], [-6, 6, -33.4, -30, true], [-6, 6, -50, -46.6, true], [-10.4, -7, -46, -34, false], [7, 10.4, -46, -34, false]];
export const streifen = (x0, x1, z0, z1, laengs) => { const L = [], n = Math.floor((laengs ? x1 - x0 : z1 - z0) / 1.1); for (let i = 0; i < n; i++) { const m = (laengs ? x0 : z0) + 0.55 + i * 1.1; L.push(laengs ? { x: m, z: (z0 + z1) / 2, w: 0.55, d: z1 - z0 } : { x: (x0 + x1) / 2, z: m, w: x1 - x0, d: 0.55 }); } return L; };

export const SCHILDER_U = [['stop', 6.75, 49.6, 0], ['einbahn', -6.75, 26.4, 0], ['stop', -6.8, -28.2, Math.PI], ['achtung', 6.9, 16.6, 0], ['achtung', -23, -46.9, Math.PI / 2], ['stop', 24.6, -33, -Math.PI / 2]];
// versteckte Zeichnungen, die nur Chalk sieht; was, Text beim Finden
export const GRAFFITI = [
  { was: 'krone', name: 'THE CROWN', text: 'Every kid on this block was a king once.' }, { was: 'ratten', name: 'THE RAT KING', text: 'He remembers me. Good rat.' }, { was: 'radio', name: 'THE BOOMBOX', text: 'Everybody dance. Yes, you too, tin man.' },
  { was: 'fisch', name: 'THE WHALE', text: 'There was never enough ocean in Brooklyn.' }, { was: 'tauben', name: 'THE PIGEONS', text: 'Go on. Tell the whole city.' }, { was: 'tuer', name: 'THE FIRST DOOR', text: 'I drew this one the day the sky cracked.' },
];

export function umweltPlan() {
  const L = [];
  AUTOS_B.forEach(([typ, x, z, a], i) => { if (SEDAN[typ] && typ !== 'polizei' && !(typ === 'limo' && x < 0)) L.push({ art: 'auto', typ, x, y: 0, z, a, hm: 0.75, auto: i, farbe: typ === 'limo' ? '#a8352b' : SEDAN[typ] }); });
  for (const [bild, x, z, a] of SCHILDER_U) L.push({ art: 'strassenschild', bild, x: Math.abs(x) < 8 ? biege(x, z) : x, y: BORD, z, a, hm: 2.15 });
  for (const [x, z, a, n] of ZEITUNG_P) L.push({ art: 'zeitung', x, y: BORD, z, a, n, hm: 0.8 });
  for (const [id, s, u, bild] of [['bodega', 'r', 7.2, 0], ['buch', 'l', 4.4, 1], ['eckhaus', 'r', 11.6, 2], ['wache', 'r', 13, 3], ['wache', 'l', 23.4, 0], ['o1', 'l', 3, 1], ['n1', 'r', 7.6, 2], ['e1', 'l', 9.6, 3]]) L.push(an('plakat', id, s, u, { bild, hm: 1.75 }));
  for (const [x0, x1, z0, z1, laengs] of ZEBRAS) L.push({ art: 'zebra', x: (x0 + x1) / 2, y: 0.02, z: (z0 + z1) / 2, a: 0, hm: 0.1, streifen: streifen(x0, x1, z0, z1, laengs), w: x1 - x0, d: z1 - z0 });
  // Türen: immer zwei gehören zusammen (paar)
  [[['bodega', 'r', 3], ['friseur', 'h', 7]], [['wache', 'l', 3], ['eckhaus', 'r', 6]], [['o1', 'l', 8], ['buch', 'h', 6]]].forEach((P, paar) => P.forEach(([id, s, u]) => L.push(an('wand', id, s, u, { paar, hm: 1.1 }))));
  [['bodega', 'h', 4], ['schmal', 'h', 2.4], ['eckhaus', 'h', 7], ['e1', 'l', 5.4], ['n1', 'r', 11.4], ['friseur', 'h', 11.6]].forEach(([id, s, u], nr) => L.push(an('graffito', id, s, u, { nr, hm: 1.6 })));
  [['wache', 'l', 20.6], ['buch', 'l', 9], ['eckhaus', 'h', 13]].forEach(([id, s, u], nr) => L.push(an('unterschrift', id, s, u, { nr, hm: 1.6 })));
  return L;
}
