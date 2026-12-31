// Kollision ohne Grafik: Kästen (achsparallel) in einem Gitter, ein stehender Zylinder als Körper, Strahlen für Schüsse und Sicht.
import { rampe } from './chalkloch.js';

const G = 20;        // Schwerkraft m/s²
const STUFE = 0.5;   // so hoch darf eine Kante sein, um einfach hinaufzusteigen
const NICHTS = -Infinity;   // _stoss: nothing to stand on

export class Raum {
  constructor(kaesten, zelle = 12) {
    this.z = zelle;
    this.gitter = new Map();
    this.marke = 0;
    this.loecher = [];   // holes for a while (Chalk's eraser, chalkloch.js): { x, z, y0, y1, nx, nz, w, l, zu }: from the face of a wall inwards along -n
    this.gruben = [];   // areas where the ground is lower than 0 (cellars, shafts): { x0, x1, z0, z1, tief }
    this.mobil = [];    // things that move (cars, trains): { x0, x1, z0, z1, y0, y1, teile: [boxes] }, mitfahrt.js; their owners move the boxes
    this.nurMobil = false;   // inside a moving train the city outside does not touch (mitfahrt.js)
    this.rand = [];   // Randmauern der Karte: durch sie führt nie ein Loch
    for (const b of kaesten) this.dazu(b);
  }

  // Ground height at (x, z) without boxes: 0, or the bottom of a pit
  grund(x, z) {
    for (const g of this.gruben) if (x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1) return -g.tief;
    return this.gelaende ? this.gelaende(x, z) : 0;
  }

  // Where a ray meets the bare ground (0, or the bottom of a pit): its length, or Infinity
  bodenStrahl(ox, oy, oz, dx, dy, dz) {
    if (this.gelaende && (oy > 0.3 || dy < 0) && ox > -470 && ox < 110 && oz > -400 && oz < 215) { // hills: step along, then narrow down
      let a = 0; for (let l = 1; l < 160; l += 1) { const h = this.grund(ox + dx * l, oz + dz * l); if (oy + dy * l < h) { let b = l; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (oy + dy * m < this.grund(ox + dx * m, oz + dz * m)) b = m; else a = m; } return b; } a = l; if (dy >= 0 && oy + dy * l > 13) break; }
    }
    if (dy > -1e-6) return Infinity;
    const t = -oy / dy, tief = (l) => this.grund(ox + dx * l, oz + dz * l);
    if (!this.gruben.length || (t >= 0 && tief(t) === 0)) return t;
    let best = Infinity;
    for (const g of this.gruben) { const l = (-g.tief - oy) / dy; if (l >= 0 && l < best && tief(l) === -g.tief) best = l; }
    return best;
  }

  dazu(b) {
    if (b.rand) this.rand.push(b);
    b._m = 0;
    const z = this.z;
    for (let ix = Math.floor(b.x0 / z); ix <= Math.floor(b.x1 / z); ix++) {
      for (let iz = Math.floor(b.z0 / z); iz <= Math.floor(b.z1 / z); iz++) {
        const k = ix * 4096 + iz;
        let a = this.gitter.get(k);
        if (!a) this.gitter.set(k, a = []);
        a.push(b);
      }
    }
  }

  // takes a box out again (scenery that only stands for a while)
  raus(b) {
    if (b.rand) this.rand = this.rand.filter((q) => q !== b);
    const z = this.z;
    for (let ix = Math.floor(b.x0 / z); ix <= Math.floor(b.x1 / z); ix++) for (let iz = Math.floor(b.z0 / z); iz <= Math.floor(b.z1 / z); iz++) { const a = this.gitter.get(ix * 4096 + iz), i = a ? a.indexOf(b) : -1; if (i >= 0) a.splice(i, 1); }
  }

  // Bewegt den Körper k = { x, y, z, vy, r, h, boden } um (dx, dz), lässt ihn fallen und löst Zusammenstöße.
  bewege(k, dx, dz, dt, extra = null, grenze = null) {
    // a body that lost its place (Infinity/NaN) would make the grid loop below run forever: freeze it instead
    if (!Number.isFinite(k.x + k.z + dx + dz)) { if (!Number.isFinite(k.x + k.z)) { k.x = k.alt ? k.alt.x : 0; k.z = k.alt ? k.alt.z : 0; } return; }
    if (!Number.isFinite(k.y)) { k.y = 0; k.vy = 0; }
    const weg = Math.hypot(dx, dz);
    let n = Math.max(1, Math.ceil(weg / (k.r * 0.5)), Math.ceil(dt / 0.02));
    if (n > 40) { const f = 40 / n; n = 40; dx *= f; dz *= f; dt = Math.min(dt, 0.8); }
    const sx = dx / n, sz = dz / n, h = dt / n;
    for (let s = 0; s < n; s++) {
      k.x += sx; k.z += sz;
      k.vy -= G * h;
      k.y += k.vy * h;
      let boden = this.gruben.length || this.gelaende ? this.grund(k.x, k.z) : 0, auf = null;
      if (k.faellt) boden = -60;   // falls through the ground (a hole under a robot)
      for (let lauf = 0; lauf < 2 && !k.faellt; lauf++) {
        const L = this.loecher.length ? this._imLoch(k) : null;
        if (L) { const a = -((k.x - L.x) * L.nx + (k.z - L.z) * L.nz), f = rampe(L, a); boden = L.y2 !== undefined && a > 0 && a < L.l ? f : Math.max(boden, f); }   // in a rising tunnel the ramp counts, not the hill above it
        const z = this.z, m = ++this.marke;
        const ix0 = Math.floor((k.x - k.r) / z), ix1 = Math.floor((k.x + k.r) / z), iz0 = Math.floor((k.z - k.r) / z), iz1 = Math.floor((k.z + k.r) / z);
        if (!this.nurMobil) for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
          const a = this.gitter.get(ix * 4096 + iz);
          if (!a) continue;
          for (let i = 0; i < a.length; i++) { const b = a[i]; if (b._m === m) continue; b._m = m; if (b.aus || (L && !b.robot && b.y1 > L.y0 + 0.1)) continue; boden = Math.max(boden, this._stoss(k, b)); }
        }
        if (extra) for (let i = 0; i < extra.length; i++) if (!L || extra[i].robot || extra[i].y1 <= L.y0 + 0.1) boden = Math.max(boden, this._stoss(k, extra[i]));
        for (let i = 0; i < this.mobil.length; i++) {
          const g = this.mobil[i]; if (k.x + k.r < g.x0 || k.x - k.r > g.x1 || k.z + k.r < g.z0 || k.z - k.r > g.z1 || k.y > g.y1 + 0.1 || k.y + k.h < g.y0) continue;
          for (let j = 0; j < g.teile.length; j++) { if (g.teile[j].aus) continue; const h = this._stoss(k, g.teile[j]); if (h > boden) { boden = h; auf = g; } }
        }
      }
      if (k.y <= boden) { k.y = boden; if (k.vy < 0) k.vy = 0; k.boden = true; k.traeger = auf; } else k.boden = false;
    }
    if (grenze && !(k.faehrt && k.y > grenze.deck)) {   // the edge of the map holds at every height; only who rides a train leaves it, above deck
      if (k.x < grenze.x0) k.x = grenze.x0; else if (k.x > grenze.x1) k.x = grenze.x1;
      if (k.z < grenze.z0) k.z = grenze.z0; else if (k.z > grenze.z1) k.z = grenze.z1;
    }
  }

  // Is the body in one of the holes? Keeps it between the sides of the tunnel
  _imLoch(k) {
    for (const L of this.loecher) {
      const x = k.x - L.x, z = k.z - L.z, a = -(x * L.nx + z * L.nz), q = -x * L.nz + z * L.nx; if (a < -k.r || a > L.l + (L.zu ? 0.2 : k.r) || k.y < L.y0 - 0.5 || k.y + 1 > L.y1) continue;
      const tief = a > 0.15 && a < L.l - 0.15, frei = Math.max(0.1, L.w - k.r * 0.6); if (Math.abs(q) > (tief ? L.w + 0.25 : frei)) continue;
      const q1 = tief ? Math.max(-frei, Math.min(frei, q)) : q, a1 = L.zu ? Math.min(a, L.l - k.r) : a; if (q1 !== q || a1 !== a) { k.x = L.x - L.nx * a1 - L.nz * q1; k.z = L.z - L.nz * a1 + L.nx * q1; }
      if (a > -k.r * 0.5 && a < L.l + k.r * 0.5) { const decke = Math.max(L.y0, L.y1 - k.h); if (k.y > decke) { k.y = decke; if (k.vy > 0) k.vy = 0; } }   // a jump ends at the top of the hole
      return L;
    }
    return null;
  }
  // A ray meets the box b after t: does it go on through a hole? Returns where it ends up (Infinity: out on the other side)
  _durchLoch(b, ox, oy, oz, dx, dy, dz, t) {
    const p = { x: ox + dx * (t + 1e-3), y: oy + dy * (t + 1e-3), z: oz + dz * (t + 1e-3) };
    for (const L of this.loecher) {
      const x = p.x - L.x, z = p.z - L.z, a = -(x * L.nx + z * L.nz), q = -x * L.nz + z * L.nx, l = L.l + (L.zu ? 0 : 0.4); if (a < -0.2 || a > l || Math.abs(q) > L.w || p.y < rampe(L, a) || p.y > rampe(L, a) + L.y1 - (L.y2 ?? L.y0)) continue;
      const da = -(dx * L.nx + dz * L.nz), dq = -dx * L.nz + dz * L.nx; let s = Infinity; for (const [o, r, lo, hi] of [[a, da, -1, l], [q, dq, -L.w, L.w], [p.y, dy, L.y0, L.y1]]) if (Math.abs(r) > 1e-9) s = Math.min(s, ((r > 0 ? hi : lo) - o) / r);
      return s >= dicke(b, p, { x: dx, y: dy, z: dz }) - 0.01 ? Infinity : t + s;
    }
    return t;
  }
  // The box around a point, or null
  innen(x, y, z, extra = null) {
    const da = (b) => !b.aus && y > b.y0 && y < b.y1 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && (b.dreh === undefined || (Math.abs((x - b.cx) * b.c + (z - b.cz) * b.s) < b.hw && Math.abs(-(x - b.cx) * b.s + (z - b.cz) * b.c) < b.hd));
    return (this.gitter.get(Math.floor(x / this.z) * 4096 + Math.floor(z / this.z)) || []).find(da) || (extra && extra.find(da)) || null;
  }

  // Ein Kasten gegen den Körper. Liefert die Höhe, auf der der Körper stehen kann (0 = keine).
  _stoss(k, b) {
    if (b.dreh !== undefined) return this._stossSchraeg(k, b);
    const cx = k.x < b.x0 ? b.x0 : k.x > b.x1 ? b.x1 : k.x, cz = k.z < b.z0 ? b.z0 : k.z > b.z1 ? b.z1 : k.z;
    const ax = k.x - cx, az = k.z - cz, d2 = ax * ax + az * az;
    if (d2 >= k.r * k.r) return NICHTS;
    if (k.y + k.h <= b.y0) return NICHTS;
    if (k.y >= b.y1 - STUFE) return b.y1;
    if (k.y + k.h * 0.6 < b.y0) { k.y = b.y0 - k.h; if (k.vy > 0) k.vy = 0; return NICHTS; }   // Kopf stößt an
    if (d2 > 1e-10) {
      const d = Math.sqrt(d2);
      k.x = cx + ax / d * k.r; k.z = cz + az / d * k.r;
    } else {
      const l = k.x - b.x0, r = b.x1 - k.x, o = k.z - b.z0, u = b.z1 - k.z, mn = Math.min(l, r, o, u);
      if (mn === l) k.x = b.x0 - k.r; else if (mn === r) k.x = b.x1 + k.r; else if (mn === o) k.z = b.z0 - k.r; else k.z = b.z1 + k.r;
    }
    return NICHTS;
  }

  // Wie _stoss, für einen gedrehten Kasten: den Körper in die Lage des Kastens drehen, dort prüfen, zurückdrehen.
  _stossSchraeg(k, b) {
    if (k.x + k.r < b.x0 || k.x - k.r > b.x1 || k.z + k.r < b.z0 || k.z - k.r > b.z1) return NICHTS;
    const rx = k.x - b.cx, rz = k.z - b.cz, lx = rx * b.c + rz * b.s, lz = -rx * b.s + rz * b.c;
    const cx = lx < -b.hw ? -b.hw : lx > b.hw ? b.hw : lx, cz = lz < -b.hd ? -b.hd : lz > b.hd ? b.hd : lz;
    const ax = lx - cx, az = lz - cz, d2 = ax * ax + az * az;
    if (d2 >= k.r * k.r) return NICHTS;
    if (k.y + k.h <= b.y0) return NICHTS;
    if (k.y >= b.y1 - STUFE) return b.y1;
    if (k.y + k.h * 0.6 < b.y0) { k.y = b.y0 - k.h; if (k.vy > 0) k.vy = 0; return NICHTS; }
    let nx, nz;
    if (d2 > 1e-10) { const d = Math.sqrt(d2); nx = cx + ax / d * k.r; nz = cz + az / d * k.r; } else {
      const l = lx + b.hw, r = b.hw - lx, o = lz + b.hd, u = b.hd - lz, mn = Math.min(l, r, o, u);
      nx = lx; nz = lz;
      if (mn === l) nx = -b.hw - k.r; else if (mn === r) nx = b.hw + k.r; else if (mn === o) nz = -b.hd - k.r; else nz = b.hd + k.r;
    }
    k.x = b.cx + nx * b.c - nz * b.s; k.z = b.cz + nx * b.s + nz * b.c;
    return NICHTS;
  }

  // Strahl ab (ox, oy, oz) in Richtung (dx, dy, dz) (Länge 1). Liefert { t, kasten } des nächsten Treffers oder null.
  strahl(ox, oy, oz, dx, dy, dz, max, extra = null) {
    let best = max, treffer = null; const loecher = this.loecher.length > 0;
    const pruef = (b) => {
      if (b.aus || b.gitter) return;   // railings and grilles hold a body, shots and looks pass
      if (b.dreh !== undefined) { let t = strahlSchraeg(b, ox, oy, oz, dx, dy, dz, best); if (t !== null && loecher && !b.robot) t = this._durchLoch(b, ox, oy, oz, dx, dy, dz, t); if (t !== null && t < best) { best = t; treffer = b; } return; }
      let t0 = 0, t1 = best;
      if (Math.abs(dx) < 1e-9) { if (ox < b.x0 || ox > b.x1) return; } else { let a = (b.x0 - ox) / dx, c = (b.x1 - ox) / dx; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return; }
      if (Math.abs(dy) < 1e-9) { if (oy < b.y0 || oy > b.y1) return; } else { let a = (b.y0 - oy) / dy, c = (b.y1 - oy) / dy; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return; }
      if (Math.abs(dz) < 1e-9) { if (oz < b.z0 || oz > b.z1) return; } else { let a = (b.z0 - oz) / dz, c = (b.z1 - oz) / dz; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return; }
      if (t0 < best && loecher && !b.robot) t0 = this._durchLoch(b, ox, oy, oz, dx, dy, dz, t0);
      if (t0 < best) { best = t0; treffer = b; }
    };
    if (extra) for (let i = 0; i < extra.length; i++) pruef(extra[i]);
    for (let i = 0; i < this.mobil.length; i++) { const g = this.mobil[i]; if (trifft(g, ox, oy, oz, dx, dy, dz, best)) for (let j = 0; j < g.teile.length; j++) pruef(g.teile[j]); }
    // Gitter in der Ebene durchlaufen
    const z = this.z, m = ++this.marke;
    let ix = Math.floor(ox / z), iz = Math.floor(oz / z);
    const stx = dx > 0 ? 1 : -1, stz = dz > 0 ? 1 : -1;
    const tdx = Math.abs(dx) < 1e-9 ? Infinity : z / Math.abs(dx), tdz = Math.abs(dz) < 1e-9 ? Infinity : z / Math.abs(dz);
    let tmx = Math.abs(dx) < 1e-9 ? Infinity : ((dx > 0 ? (ix + 1) * z - ox : ox - ix * z) / Math.abs(dx));
    let tmz = Math.abs(dz) < 1e-9 ? Infinity : ((dz > 0 ? (iz + 1) * z - oz : oz - iz * z) / Math.abs(dz));
    let t = 0;
    for (let schritt = 0; schritt < 400 && t <= best; schritt++) {
      const a = this.gitter.get(ix * 4096 + iz);
      if (a) for (let i = 0; i < a.length; i++) { const b = a[i]; if (b._m !== m) { b._m = m; pruef(b); } }
      if (tmx < tmz) { t = tmx; tmx += tdx; ix += stx; } else { t = tmz; tmz += tdz; iz += stz; }
      if (t === Infinity) break;
    }
    return treffer ? { t: best, kasten: treffer } : null;
  }

  // Ist über dem Körper Platz bis zur Höhe h?
  kopffrei(k, h, extra = null) {
    const r = k.r * 0.7, y = k.y + 0.55;
    for (const [x, z] of [[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]]) if (this.strahl(k.x + x, y, k.z + z, 0, 1, 0, h - 0.55, extra)) return false;
    return true;
  }

  // Freie Sicht zwischen zwei Punkten?
  sicht(ax, ay, az, bx, by, bz, extra = null) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz);
    if (l < 1e-6) return true;
    return this.strahl(ax, ay, az, dx / l, dy / l, dz / l, l, extra) === null;
  }
}

// Ein gedrehter Kasten: Mitte (cx, cz), Länge w entlang der Richtung dreh (Bogenmaß, 0 = +x), Tiefe d quer dazu, Höhe y0..y1.
// x0..z1 ist die achsparallele Hülle (für das Gitter); weitere Eigenschaften (z. B. haus) kommen aus extra.
export function schraegerKasten(cx, cz, w, d, dreh, y0, y1, extra = {}) {
  const c = Math.cos(dreh), s = Math.sin(dreh), hw = w / 2, hd = d / 2;
  const ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd;
  return { ...extra, x0: cx - ex, x1: cx + ex, z0: cz - ez, z1: cz + ez, y0, y1, cx, cz, hw, hd, dreh, c, s };
}

// Turns and moves a box of schraegerKasten() without making a new one: middle, direction (c, s) of its long side, heights
export function setzeKasten(b, cx, cz, c, s, dreh, y0, y1) {
  const ex = Math.abs(c) * b.hw + Math.abs(s) * b.hd, ez = Math.abs(s) * b.hw + Math.abs(c) * b.hd;
  b.x0 = cx - ex; b.x1 = cx + ex; b.z0 = cz - ez; b.z1 = cz + ez; b.y0 = y0; b.y1 = y1; b.cx = cx; b.cz = cz; b.c = c; b.s = s; b.dreh = dreh; return b;
}
// does a ray touch the hull of a moving thing at all?
function trifft(g, ox, oy, oz, dx, dy, dz, max) {
  let t0 = 0, t1 = max, a, b;
  if (Math.abs(dx) < 1e-9) { if (ox < g.x0 || ox > g.x1) return false; } else { a = (g.x0 - ox) / dx; b = (g.x1 - ox) / dx; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }
  if (Math.abs(dz) < 1e-9) { if (oz < g.z0 || oz > g.z1) return false; } else { a = (g.z0 - oz) / dz; b = (g.z1 - oz) / dz; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }
  if (Math.abs(dy) < 1e-9) return t0 <= t1 && oy >= g.y0 && oy <= g.y1; a = (g.y0 - oy) / dy; b = (g.y1 - oy) / dy; return Math.max(t0, Math.min(a, b)) <= Math.min(t1, Math.max(a, b));
}

// Strahl gegen einen gedrehten Kasten: Abstand des ersten Treffers (≤ max) oder null.
function strahlSchraeg(b, ox, oy, oz, dx, dy, dz, max) {
  const rx = ox - b.cx, rz = oz - b.cz;
  const lox = rx * b.c + rz * b.s, loz = -rx * b.s + rz * b.c, ldx = dx * b.c + dz * b.s, ldz = -dx * b.s + dz * b.c;
  let t0 = 0, t1 = max;
  for (const [o, d, lo, hi] of [[lox, ldx, -b.hw, b.hw], [oy, dy, b.y0, b.y1], [loz, ldz, -b.hd, b.hd]]) {
    if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return null; continue; }
    let a = (lo - o) / d, c = (hi - o) / d;
    if (a > c) { const q = a; a = c; c = q; }
    if (a > t0) t0 = a; if (c < t1) t1 = c;
    if (t0 > t1) return null;
  }
  return t0 < max ? t0 : null;
}

// The rectangle [x0, x1, z0, z1] without the holes (same form): the rectangles that are left
export function ohne(r, loecher) {
  let L = [r];
  for (const [c0, c1, d0, d1] of loecher) L = L.flatMap((q) => {
    const [a0, a1, b0, b1] = q; if (c1 <= a0 || c0 >= a1 || d1 <= b0 || d0 >= b1) return [q];
    const x0 = Math.max(a0, c0), x1 = Math.min(a1, c1), rest = [];
    if (x0 > a0) rest.push([a0, x0, b0, b1]); if (x1 < a1) rest.push([x1, a1, b0, b1]); if (d0 > b0) rest.push([x0, x1, b0, d0]); if (d1 < b1) rest.push([x0, x1, d1, b1]);
    return rest;
  });
  return L;
}

// Woraus ein Kasten ist, entscheidet, was ein Glutschuss dort tut (Justins Gameplay-Design, 30. Dezember):
//   prall: Anteil des Schadens nach dem Abprallen (0 = prallt nicht), durch: Anteil nach dem Durchschlag, dick: höchstens so dick (m)
export const STOFFE = {
  stahl: { prall: 0.75 }, beton: { prall: 0.5 }, glas: { durch: 0.9, dick: 0.6 }, holz: { durch: 0.5, dick: 0.5 },
  aether: { prall: 1, lenkt: true },   // lenkt: der Schuss biegt zum nächsten Roboter ab
  weich: {},
};
const DING_STOFF = { pflanze: 'weich', litfass: 'weich', kisten: 'holz', container: 'stahl' };
const ART_STOFF = { ziegel: 'beton', strasse: 'beton', stein: 'beton', putz: 'beton', blech: 'stahl', eisen: 'stahl' };
// Karten setzen art (oder stoff) am Kasten, dazu geht prall: true | false vor. Roboter und Missionsziele (ding = Nummer) fangen den Schuss.
export function stoffVon(b) {
  if (!b || b.aus || b.robot || typeof b.ding === 'number') return 'weich';
  if (b.prall === false) return 'weich';
  const s = b.stoff || b.art, a = STOFFE[s] ? s : ART_STOFF[s];
  if (b.prall === true) return a && STOFFE[a].prall ? a : 'stahl';
  return a || (b.glas ? 'glas' : b.auto || b.stahl ? 'stahl' : DING_STOFF[b.ding] || 'beton');
}
export const prallt = (b) => STOFFE[stoffVon(b)].prall > 0;
// Strecke, die ein Strahl ab p (auf der Oberfläche) in Richtung d (Länge 1) im Kasten zurücklegt
export function dicke(b, p, d) {
  const s = b.dreh !== undefined, rx = p.x - b.cx, rz = p.z - b.cz;
  const A = s ? [[rx * b.c + rz * b.s, d.x * b.c + d.z * b.s, -b.hw, b.hw], [-rx * b.s + rz * b.c, -d.x * b.s + d.z * b.c, -b.hd, b.hd]] : [[p.x, d.x, b.x0, b.x1], [p.z, d.z, b.z0, b.z1]];
  let t = Infinity;
  for (const [o, r, lo, hi] of [...A, [p.y, d.y, b.y0, b.y1]]) if (Math.abs(r) > 1e-9) t = Math.min(t, ((r > 0 ? hi : lo) - o) / r);
  return Math.max(0, t);
}
// Einfallsrichtung d (Länge 1) an der Fläche mit Normale n (Länge 1) gespiegelt; null, wenn d nicht auf die Fläche zeigt
export function spiegeln(d, n) {
  const s = d.x * n.x + d.y * n.y + d.z * n.z;
  return s >= -1e-6 ? null : { x: d.x - 2 * s * n.x, y: d.y - 2 * s * n.y, z: d.z - 2 * s * n.z };
}

// Nach außen zeigende Normale der Kastenfläche, die dem Punkt p am nächsten liegt (achsparallel oder gedreht).
export function normaleAn(b, p) {
  if (b.dreh === undefined) {
    const a = [[p.x - b.x0, -1, 0, 0], [b.x1 - p.x, 1, 0, 0], [p.y - b.y0, 0, -1, 0], [b.y1 - p.y, 0, 1, 0], [p.z - b.z0, 0, 0, -1], [b.z1 - p.z, 0, 0, 1]];
    let best = a[0];
    for (const e of a) if (Math.abs(e[0]) < Math.abs(best[0])) best = e;
    return { x: best[1], y: best[2], z: best[3] };
  }
  const rx = p.x - b.cx, rz = p.z - b.cz, lx = rx * b.c + rz * b.s, lz = -rx * b.s + rz * b.c;
  const a = [[lx + b.hw, -1, 0, 0], [b.hw - lx, 1, 0, 0], [p.y - b.y0, 0, -1, 0], [b.y1 - p.y, 0, 1, 0], [lz + b.hd, 0, 0, -1], [b.hd - lz, 0, 0, 1]];
  let best = a[0];
  for (const e of a) if (Math.abs(e[0]) < Math.abs(best[0])) best = e;
  const [, nx, ny, nz] = best;
  return { x: nx * b.c - nz * b.s, y: ny, z: nx * b.s + nz * b.c };
}
