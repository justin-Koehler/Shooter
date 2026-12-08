// Kollision ohne Grafik: Kästen (achsparallel) in einem Gitter, ein stehender Zylinder als Körper, Strahlen für Schüsse und Sicht.
const G = 20;        // Schwerkraft m/s²
const STUFE = 0.5;   // so hoch darf eine Kante sein, um einfach hinaufzusteigen

export class Raum {
  constructor(kaesten, zelle = 12) {
    this.z = zelle;
    this.gitter = new Map();
    this.marke = 0;
    for (const b of kaesten) this.dazu(b);
  }

  dazu(b) {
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

  // Bewegt den Körper k = { x, y, z, vy, r, h, boden } um (dx, dz), lässt ihn fallen und löst Zusammenstöße.
  bewege(k, dx, dz, dt, extra = null, grenze = null) {
    const weg = Math.hypot(dx, dz);
    let n = Math.max(1, Math.ceil(weg / (k.r * 0.5)), Math.ceil(dt / 0.02));
    if (n > 40) { const f = 40 / n; n = 40; dx *= f; dz *= f; dt = Math.min(dt, 0.8); }
    const sx = dx / n, sz = dz / n, h = dt / n;
    for (let s = 0; s < n; s++) {
      k.x += sx; k.z += sz;
      k.vy -= G * h;
      k.y += k.vy * h;
      let boden = 0;
      for (let lauf = 0; lauf < 2; lauf++) {
        const z = this.z, m = ++this.marke;
        const ix0 = Math.floor((k.x - k.r) / z), ix1 = Math.floor((k.x + k.r) / z), iz0 = Math.floor((k.z - k.r) / z), iz1 = Math.floor((k.z + k.r) / z);
        for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
          const a = this.gitter.get(ix * 4096 + iz);
          if (!a) continue;
          for (let i = 0; i < a.length; i++) { const b = a[i]; if (b._m === m) continue; b._m = m; boden = Math.max(boden, this._stoss(k, b)); }
        }
        if (extra) for (let i = 0; i < extra.length; i++) boden = Math.max(boden, this._stoss(k, extra[i]));
      }
      if (k.y <= boden) { k.y = boden; if (k.vy < 0) k.vy = 0; k.boden = true; } else k.boden = false;
    }
    if (grenze) {
      if (k.x < grenze.x0) k.x = grenze.x0; else if (k.x > grenze.x1) k.x = grenze.x1;
      if (k.z < grenze.z0) k.z = grenze.z0; else if (k.z > grenze.z1) k.z = grenze.z1;
    }
  }

  // Ein Kasten gegen den Körper. Liefert die Höhe, auf der der Körper stehen kann (0 = keine).
  _stoss(k, b) {
    const cx = k.x < b.x0 ? b.x0 : k.x > b.x1 ? b.x1 : k.x, cz = k.z < b.z0 ? b.z0 : k.z > b.z1 ? b.z1 : k.z;
    const ax = k.x - cx, az = k.z - cz, d2 = ax * ax + az * az;
    if (d2 >= k.r * k.r) return 0;
    if (k.y + k.h <= b.y0) return 0;
    if (k.y >= b.y1 - STUFE) return b.y1;
    if (k.y + k.h * 0.6 < b.y0) { k.y = b.y0 - k.h; if (k.vy > 0) k.vy = 0; return 0; }   // Kopf stößt an
    if (d2 > 1e-10) {
      const d = Math.sqrt(d2);
      k.x = cx + ax / d * k.r; k.z = cz + az / d * k.r;
    } else {
      const l = k.x - b.x0, r = b.x1 - k.x, o = k.z - b.z0, u = b.z1 - k.z, mn = Math.min(l, r, o, u);
      if (mn === l) k.x = b.x0 - k.r; else if (mn === r) k.x = b.x1 + k.r; else if (mn === o) k.z = b.z0 - k.r; else k.z = b.z1 + k.r;
    }
    return 0;
  }

  // Strahl ab (ox, oy, oz) in Richtung (dx, dy, dz) (Länge 1). Liefert { t, kasten } des nächsten Treffers oder null.
  strahl(ox, oy, oz, dx, dy, dz, max, extra = null) {
    let best = max, treffer = null;
    const pruef = (b) => {
      let t0 = 0, t1 = best;
      if (Math.abs(dx) < 1e-9) { if (ox < b.x0 || ox > b.x1) return; } else { let a = (b.x0 - ox) / dx, c = (b.x1 - ox) / dx; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return; }
      if (Math.abs(dy) < 1e-9) { if (oy < b.y0 || oy > b.y1) return; } else { let a = (b.y0 - oy) / dy, c = (b.y1 - oy) / dy; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return; }
      if (Math.abs(dz) < 1e-9) { if (oz < b.z0 || oz > b.z1) return; } else { let a = (b.z0 - oz) / dz, c = (b.z1 - oz) / dz; if (a > c) { const q = a; a = c; c = q; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return; }
      if (t0 < best) { best = t0; treffer = b; }
    };
    if (extra) for (let i = 0; i < extra.length; i++) pruef(extra[i]);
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

  // Freie Sicht zwischen zwei Punkten?
  sicht(ax, ay, az, bx, by, bz, extra = null) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz);
    if (l < 1e-6) return true;
    return this.strahl(ax, ay, az, dx / l, dy / l, dz / l, l, extra) === null;
  }
}
