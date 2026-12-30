// Street life of the big city: what stands before the houses of each quarter. Pure data, its own dice, so nothing else moves.
// Everything keeps within 1.5 m of the facade: the rest of the pavement stays free for people.
import { lcg } from './zufallsfolge.js';

// what a quarter puts out; names are the things of stadt_leben.js
const SORTEN = {
  heights: ['kuebel', 'kuebel', 'rad', 'bank', 'muell', 'kuebel'], station: ['stand', 'cafe', 'bank', 'kuebel', 'kisten', 'post', 'rad'],
  riverside: ['cafe', 'cafe', 'stand', 'kuebel', 'bank', 'rad'], downtown: ['bank', 'kuebel', 'post', 'cafe', 'kuebel'], zero: ['muell', 'kisten'],
  iron: ['kisten', 'fass', 'fass', 'muell'], depot: ['kisten', 'fass', 'rad', 'muell'], kraft: ['fass', 'kisten'], hafen: ['kisten', 'fass', 'kisten', 'muell'],
};
// size on the ground [width, depth, height]; only solid ones get a box
export const MASS = { stand: [2.4, 1.1, 1.1], cafe: [1.9, 1.1, 0.8], bank: [1.7, 0.6, 0.5], kuebel: [1, 0.6, 0.7], kisten: [1.3, 0.9, 1.1], fass: [1.4, 0.8, 1], post: [0.6, 0.6, 1.3], muell: [1.2, 0.8, 0.7], rad: [1.7, 0.4, 1] };
const LADEN = { station: 0.8, riverside: 0.8, downtown: 0.5, heights: 0.3, depot: 0.2 };   // share of fronts with an awning

// haeuser with { art, x, z, a, s }, breite(h) in metres, viertel(x, z), frei(x, z): may something stand there, boden(x, z)
export function stadtleben(haeuser, breite, viertel, frei, boden) {
  const r = lcg(8123), dinge = [], markisen = [];
  for (const h of haeuser) {
    const c = Math.cos(h.a), s = Math.sin(h.a), w = breite(h), P = (u, v) => [h.x + c * u + s * v, h.z - s * u + c * v];
    const [mx, mz] = P(w / 2, 1), q = viertel(mx, mz), sorten = SORTEN[q];
    if (!sorten || w < 5 || !frei(mx, mz)) continue;
    if (h.art[0] === 'z' && r() < (LADEN[q] || 0)) markisen.push({ x: P(w / 2, 0)[0], z: P(w / 2, 0)[1], y: h.y, a: h.a, b: Math.min(w - 1.2, 7), farbe: r() * 3 | 0 });
    for (let u = 1.6 + r() * 2; u < w - 1.4; u += 2.4 + r() * 2.2) {
      const art = sorten[r() * sorten.length | 0], [bw, bd] = MASS[art]; if (u + bw / 2 > w - 0.4) continue;
      // house doors stay clear (brownstones: the stoop on the left)
      if (h.art[0] === 'b' && u - bw / 2 < 3) continue;
      const [x, z] = P(u, 0.25 + bd / 2); if (!frei(x, z)) continue;
      dinge.push({ art, x, z, a: h.a, y: boden(x, z) });
    }
  }
  return { dinge, markisen };
}
