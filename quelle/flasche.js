// Funke's pressure tank (E), without graphics: thrown far, lies harmless until something hits it.
//   rifle round  -> blows up (the game takes the blast from the rifle's heat at that moment: flaschenKnall in funke.js)
//   Halligan     -> the valve is ripped off: it shoots like a rocket, hits every robot along its path, blows up where it stops
//   Breaker      -> tears it open like cover: full blast (handled by the game through the Breaker's cover list)
// raum: { strahl(x,y,z, dx,dy,dz, max) -> { t } | null } (walls, floors, cars). One tank at a time.
import { FUNKE } from './funke.js';

export class Flaschen {
  constructor() { this.liste = []; this.nr = 0; }

  leeren() { this.liste.length = 0; }

  // p: where it leaves the hand, d: unit look direction, w: { wurf, hoch, schwere } from Brenner.flasche()
  wirf(p, d, w) {
    while (this.liste.length > FUNKE.flasche.reserve) this.liste.shift();   // one tank at a time (plus the spare one): the oldest hisses empty
    const f = { nr: ++this.nr, zustand: 'fliegt', t: 0, p: { x: p.x, y: p.y, z: p.z }, v: { x: d.x * w.wurf, y: d.y * w.wurf + w.hoch, z: d.z * w.wurf }, schwere: w.schwere, weg: 0, getroffen: new Set(), dreh: 0 };
    this.liste.push(f);
    return f;
  }

  // nearest tank hit by a ray from o along unit d (within max): { f, t } or null
  strahl(o, d, max = 300) {
    const r = FUNKE.flasche.r;
    let best = null;
    for (const f of this.liste) {
      const mx = f.p.x - o.x, my = f.p.y + 0.3 - o.y, mz = f.p.z - o.z;
      const t = mx * d.x + my * d.y + mz * d.z;
      if (t < 0 || t > max) continue;
      const qx = mx - d.x * t, qy = my - d.y * t, qz = mz - d.z * t;
      if (qx * qx + qy * qy + qz * qz > r * r) continue;
      if (!best || t < best.t) best = { f, t };
    }
    return best;
  }

  // a lying (or flying) tank within reach of a blow at (x, z) facing d: the tank or null
  nahe(x, z, reichweite, d) {
    let best = null, bw = Infinity;
    for (const f of this.liste) {
      if (f.zustand === 'rakete') continue;
      const dx = f.p.x - x, dz = f.p.z - z, w = Math.hypot(dx, dz);
      if (w > reichweite || w >= bw) continue;
      if (w > 0.6 && d && (dx * d.x + dz * d.z) / (w * (Math.hypot(d.x, d.z) || 1)) < 0.35) continue;   // must be in front
      best = f; bw = w;
    }
    return best;
  }

  // Halligan: the valve comes off – it flies flat along d (horizontal part of the look direction)
  zuende(f, d) {
    const R = FUNKE.flasche.rakete, l = Math.hypot(d.x, d.z) || 1;
    f.zustand = 'rakete'; f.t = 0; f.weg = 0;
    f.v = { x: d.x / l * R.tempo, y: 0, z: d.z / l * R.tempo };
    f.p.y = Math.max(f.p.y, 0.9);
  }

  // take a tank out (it blew up): returns its place
  platzt(f) {
    const i = this.liste.indexOf(f);
    if (i >= 0) this.liste.splice(i, 1);
    return { x: f.p.x, y: f.p.y, z: f.p.z };
  }

  // gegner: robots [{ k:{x,y,z}, a:{r,h}, leben }]. Events: { typ: 'rakete', f, g } for each robot the rocket passes,
  // { typ: 'knall', f, x, y, z } when the rocket stops (the game decides the blast), { typ: 'aus', f } when a tank lay too long.
  schritt(dt, raum, gegner = []) {
    const aus = [], F = FUNKE.flasche;
    for (let i = this.liste.length - 1; i >= 0; i--) {
      const f = this.liste[i]; f.t += dt;
      if (f.zustand === 'fliegt') {
        f.v.y -= f.schwere * dt; f.dreh += dt * 9;
        const l = Math.hypot(f.v.x, f.v.y, f.v.z) * dt || 1e-6;
        const wand = raum ? raum.strahl(f.p.x, f.p.y, f.p.z, f.v.x * dt / l, f.v.y * dt / l, f.v.z * dt / l, l) : null;
        const s = wand ? Math.max(0, wand.t - 0.05) / l : 1;
        f.p.x += f.v.x * dt * s; f.p.y += f.v.y * dt * s; f.p.z += f.v.z * dt * s;
        if (wand && f.v.y > 0 && Math.abs(f.v.x) + Math.abs(f.v.z) > 1) { f.v.x *= -0.25; f.v.z *= -0.25; f.v.y = 0; continue; }   // off a wall: drops
        if (wand || f.p.y <= 0.15) { f.zustand = 'liegt'; f.t = 0; f.v = { x: 0, y: 0, z: 0 }; if (f.p.y < 0.15) f.p.y = 0.15; }
      } else if (f.zustand === 'liegt') {
        if (f.t > F.liegt) { this.liste.splice(i, 1); aus.push({ typ: 'aus', f }); }
      } else if (f.zustand === 'rakete') {
        const R = F.rakete, l = R.tempo * dt;
        const wand = raum ? raum.strahl(f.p.x, f.p.y, f.p.z, f.v.x / R.tempo, 0, f.v.z / R.tempo, l + 0.4) : null;
        const s = wand ? Math.max(0, wand.t - 0.4) / l : 1;
        const x0 = f.p.x, z0 = f.p.z;
        f.p.x += f.v.x * dt * s; f.p.z += f.v.z * dt * s; f.weg += l * s;
        // every robot along this bit of the path
        for (const g of gegner) {
          if (g.leben <= 0 || f.getroffen.has(g) || f.p.y < g.k.y - 0.5 || f.p.y > g.k.y + g.a.h + 0.5) continue;
          const ax = f.p.x - x0, az = f.p.z - z0, L = ax * ax + az * az || 1e-9;
          const u = Math.max(0, Math.min(1, ((g.k.x - x0) * ax + (g.k.z - z0) * az) / L));
          if (Math.hypot(g.k.x - (x0 + ax * u), g.k.z - (z0 + az * u)) < R.breite / 2 + g.a.r) { f.getroffen.add(g); aus.push({ typ: 'rakete', f, g }); }
        }
        if (wand || f.weg >= R.weite) { this.liste.splice(i, 1); aus.push({ typ: 'knall', f, x: f.p.x, y: f.p.y, z: f.p.z }); }
      }
    }
    return aus;
  }
}
