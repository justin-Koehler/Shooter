// Interiors you can walk through (bible, Missionen: "Innen – Halle, Flur, Tunnel"). Pure data, no graphics.
// A building is drawn in its own frame: u along the street front, v from the back (−) to the front (+), y up.
// The builder turns walls with door gaps, floor slabs, stair flights, furniture and lamps into
//   teile   – boxes for the picture (lichtbild.js draws them),
//   kaesten – collision boxes (Raum, Jolt),
//   knoten  – a walk graph for the robots (door → hall → stairs → landings),
//   lampen  – ceiling lamps (they go out in the dark minute), personen – residents, gruben – ground below 0.
import { schraegerKasten } from './kollision.js';

// Sizes checked by tests/innen_proben.test.mjs: rise 0.45 m (the body steps up 0.5 m), tread 0.5 m.
export const MASS = { stufe: 0.45, tritt: 0.5, platte: 0.3, wand: 0.3, tuerB: 1.4, tuerH: 2.3, geschoss: 3.6 };

export const FARBE = {
  putz: '#d8d0c0', putzWarm: '#e2cfae', treppenhaus: '#b9c2a8', stein: '#9d9a92', holz: '#8a6a4a', fliese: '#b8b8b0',
  aussen: '#a8765a', dach: '#5a5450', moebel: '#6e5a48', stoff: '#7a8a9a', bett: '#c8c0b0', blech: '#8a9098', rot: '#c0392b',
  messing: '#c9a050', backstein: '#a8452f', beton: '#8c8c88', glas: '#9fc4d8', gelb: '#e0b030', gruen: '#4a7a5a',
};

export class Bau {
  // lot: { x, z, dreh } – the centre of the building and the direction of its front (u axis)
  constructor(name, lot) {
    this.name = name; this.lot = lot;
    this.c = Math.cos(lot.dreh); this.s = Math.sin(lot.dreh);
    this.teile = []; this.kaesten = []; this.knoten = {}; this.lampen = []; this.personen = []; this.gruben = []; this.orte = {};
  }

  // local (u, v) → world { x, z }
  welt(u, v) { return { x: this.lot.x + u * this.c - v * this.s, z: this.lot.z + u * this.s + v * this.c }; }
  punkt(u, v, y = 0) { const p = this.welt(u, v); return [p.x, p.z, y]; }

  // a box, axis-aligned in the building frame
  kasten(u0, u1, v0, v1, y0, y1, farbe, opt = {}) {
    if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3 || y1 - y0 < 1e-3) return;
    const p = this.welt((u0 + u1) / 2, (v0 + v1) / 2);
    const teil = { art: opt.art || 'innen', cx: p.x, cz: p.z, w: u1 - u0, d: v1 - v0, dreh: this.lot.dreh, y0, y1, farbe, bau: this.name };
    this.teile.push(teil);
    if (opt.koll !== false) this.kaesten.push(schraegerKasten(p.x, p.z, u1 - u0, v1 - v0, this.lot.dreh, y0, y1, { innen: this.name, ...(opt.extra || {}) }));
    return teil;
  }

  // floor slab: walkable top at y
  platte(u0, u1, v0, v1, y, farbe = FARBE.holz) { this.kasten(u0, u1, v0, v1, y - MASS.platte, y, farbe); }

  // wall along u at v (from u0 to u1) or along v at u; gaps: [{ a, b, unten, oben }] in wall coordinates
  wandU(v, u0, u1, y0, y1, gaps = [], farbe = FARBE.putz, dicke = MASS.wand) { this._wand('u', v, u0, u1, y0, y1, gaps, farbe, dicke); }
  wandV(u, v0, v1, y0, y1, gaps = [], farbe = FARBE.putz, dicke = MASS.wand) { this._wand('v', u, v0, v1, y0, y1, gaps, farbe, dicke); }
  _wand(achse, q, a0, a1, y0, y1, gaps, farbe, dicke) {
    const box = (a, b, ya, yb) => achse === 'u' ? this.kasten(a, b, q - dicke / 2, q + dicke / 2, ya, yb, farbe) : this.kasten(q - dicke / 2, q + dicke / 2, a, b, ya, yb, farbe);
    const g = gaps.map((x) => ({ unten: y0, oben: y0 + MASS.tuerH, ...x }));
    // cut the wall into strips at every gap edge; in each strip keep what no gap takes away (doors and windows can stack)
    const kanten = [...new Set([a0, a1, ...g.flatMap((x) => [x.a, x.b]).filter((t) => t > a0 && t < a1)])].sort((p, r) => p - r);
    for (let i = 0; i < kanten.length - 1; i++) {
      const a = kanten[i], b = kanten[i + 1], m = (a + b) / 2;
      const loecher = g.filter((x) => x.a < m && x.b > m).map((x) => [Math.max(y0, x.unten), Math.min(y1, x.oben)]).sort((p, r) => p[0] - r[0]);
      let y = y0;
      for (const [u, o] of loecher) { if (u > y) box(a, b, y, u); y = Math.max(y, o); }
      if (y < y1) box(a, b, y, y1);
    }
  }
  tuer(a, breite = MASS.tuerB) { return { a: a - breite / 2, b: a + breite / 2 }; }
  fenster(a, breite, y0, unten = 0.9, oben = 2.3) { return { a: a - breite / 2, b: a + breite / 2, unten: y0 + unten, oben: y0 + oben }; }

  // a straight flight: starts at (u, v), climbs n steps along richtung ('+u', '-u', '+v', '-v'); breite across.
  // Each step is a thin block (0.6 m) so there is headroom under the flight above.
  treppe(u, v, richtung, breite, n, y0, farbe = FARBE.stein, voll = false) {
    const t = MASS.tritt, sgn = richtung[0] === '+' ? 1 : -1, ach = richtung[1];
    for (let k = 0; k < n; k++) {
      const a = sgn > 0 ? k * t : -(k + 1) * t, b = a + t, top = y0 + (k + 1) * MASS.stufe, unten = voll ? y0 : Math.max(y0, top - 0.6);
      if (ach === 'u') this.kasten(u + a, u + b, v - breite / 2, v + breite / 2, unten, top, farbe);
      else this.kasten(u - breite / 2, u + breite / 2, v + a, v + b, unten, top, farbe);
    }
  }

  lampe(u, v, y, farbe = [1, 0.82, 0.55]) { const p = this.welt(u, v); this.lampen.push({ x: p.x, y, z: p.z, farbe }); this.kasten(u - 0.25, u + 0.25, v - 0.25, v + 0.25, y - 0.12, y, '#fff2d0', { art: 'lampe', koll: false }); }
  knot(id, u, v, y, nach = []) { const p = this.welt(u, v); this.knoten[id] = { id, x: p.x, z: p.z, y, nach: [...nach] }; for (const n of nach) if (this.knoten[n] && !this.knoten[n].nach.includes(id)) this.knoten[n].nach.push(id); }
  person(u, v, y, name) { const p = this.welt(u, v); this.personen.push({ x: p.x, z: p.z, y, name }); }
  ort(name, u, v, y) { const p = this.welt(u, v); this.orte[name] = [p.x, p.z, y]; }
  grube(u0, u1, v0, v1, tief) {
    const a = this.welt(u0, v0), b = this.welt(u1, v0), c = this.welt(u1, v1), d = this.welt(u0, v1);
    const xs = [a.x, b.x, c.x, d.x], zs = [a.z, b.z, c.z, d.z];
    this.gruben.push({ x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), tief });
  }

  ergebnis(extra = {}) {
    return { name: this.name, lot: this.lot, teile: this.teile, kaesten: this.kaesten, knoten: this.knoten, lampen: this.lampen, personen: this.personen, gruben: this.gruben, orte: this.orte, ...extra };
  }
}

// Is a world point inside the building (footprint in its frame, plus a height range)?
export function imBau(bau, x, z, y = 0) {
  const { lot } = bau, c = Math.cos(lot.dreh), s = Math.sin(lot.dreh), rx = x - lot.x, rz = z - lot.z;
  const u = rx * c + rz * s, v = -rx * s + rz * c;
  return Math.abs(u) < lot.w / 2 && Math.abs(v) < lot.d / 2 && y > (bau.unten || -0.5) - 0.5 && y < bau.oben;
}

// Shortest walk through the graph from the node nearest a to the node nearest b. Returns [node, …] or [].
export function naechsterKnoten(bau, x, y, z) {
  let best = null, bd = Infinity;
  for (const k of Object.values(bau.knoten)) { const d = Math.hypot(k.x - x, k.z - z) + Math.abs(k.y - y) * 4; if (d < bd) { bd = d; best = k; } }
  return best;
}
export function wegDurch(bau, a, b) {
  const start = naechsterKnoten(bau, a.x, a.y, a.z), ziel = naechsterKnoten(bau, b.x, b.y, b.z);
  if (!start || !ziel) return [];
  const dist = new Map([[start.id, 0]]), vor = new Map(), offen = [start.id], K = bau.knoten;
  while (offen.length) {
    offen.sort((p, q) => dist.get(p) - dist.get(q));
    const id = offen.shift();
    if (id === ziel.id) break;
    for (const n of K[id].nach) {
      const nd = dist.get(id) + Math.hypot(K[n].x - K[id].x, K[n].z - K[id].z, K[n].y - K[id].y);
      if (nd < (dist.has(n) ? dist.get(n) : Infinity)) { dist.set(n, nd); vor.set(n, id); offen.push(n); }
    }
  }
  if (!dist.has(ziel.id)) return [];
  const weg = [ziel.id];
  while (weg[0] !== start.id) weg.unshift(vor.get(weg[0]));
  return weg.map((id) => K[id]);
}
