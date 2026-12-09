// Co-op mirror: the host's battle as a small picture for the guest, and how the guest rebuilds it.
// The host owns the robots; the guest only draws them and sends its hits back.
import { Nachlauf } from './netz.js';

const r2 = (v) => Math.round(v * 100) / 100;
const ZUSTAND = ['landet', 'jagt', 'tot'];
const zIdx = (z) => { const i = ZUSTAND.indexOf(z); return i < 0 ? 1 : i; };

// flags: 1 frost, 2 burning, 4 stunned, 8 sees a player, 16 measures (Späher), 32 from a ship
const FLAG = (g) => (g.frost ? 1 : 0) | (g.brand > 0 ? 2 : 0) | (g.starr > 0 ? 4 : 0) | (g.sieht ? 8 : 0) | (g.misst ? 16 : 0) | (g.ausSchiff ? 32 : 0);

// host: everything the guest must see this tick
// tote: host numbers of robots that died since the last picture (the guest plays their end; the others just vanish)
export function bildDerSchlacht(S, schiffe = [], tote = []) {
  const r = [];
  for (const g of S.gegner) {
    if (g.boss) continue;   // bosses stay with the host for now
    r.push([g.nr, g.art, r2(g.k.x), r2(g.k.y), r2(g.k.z), r2(g.gier), Math.round(g.leben), Math.round(g.max), zIdx(g.zustand), r2(g.schlag || 0), r2(g.stampf || 0), r2(g.eis || 0), FLAG(g)]);
  }
  const s = schiffe.map((q) => [q.nr, q.zustand, r2(q.x), r2(q.y), r2(q.z), r2(q.gier), r2(q.neig || 0), r2(q.getroffen || 0), Math.round(q.leben), r2(q.t || 0)]);
  return { r, s, tt: tote };   // not 't': that is the message type
}

// host: the robot shots of this tick, so the guest can fly them as pictures
export function schuesse(liste) {
  return liste.map(({ s, nr }) => [nr, s.art, r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy), r2(s.vz), r2(s.rest)]);
}

// guest: rebuild the robots from the host's picture.
// S: the guest's Schlacht (no AI), setze(art, x, z) makes a robot, jetzt in seconds.
// Robots the guest itself just killed (weg: Map nr → time) stay gone for a second, so they do not pop back.
// Returns the robots that vanished on the host (died there): the caller plays their end.
export class Spiegel {
  constructor() { this.weg = new Map(); this.tote = new Map(); this.schiffe = new Map(); }

  wende(S, bild, jetzt, setze) {
    const da = new Set();
    for (const z of bild.r) {
      const [nr, art, x, y, zz, gier, leben, max, zu, schlag, stampf, eis, f] = z;
      da.add(nr);
      const tot = this.weg.get(nr);
      if (tot !== undefined) { if (jetzt - tot < 1.2) continue; this.weg.delete(nr); }
      let g = S.gegner.find((o) => o.fern === nr);
      if (!g) { g = setze(art, x, zz); if (!g) continue; g.fern = nr; g.k.y = y; g.gier = gier; g.spur = new Nachlauf(0.1); }
      g.spur.dazu(jetzt, { x, y, z: zz, gier });
      g.leben = leben; g.max = max; g.zustand = ZUSTAND[zu] || 'jagt';
      g.schlag = schlag; g.stampf = stampf; g.eis = eis;
      g.frost = !!(f & 1); g.brand = f & 2 ? 1 : 0; g.starr = f & 4 ? 1 : 0; g.sieht = !!(f & 8); g.misst = !!(f & 16); g.ausSchiff = !!(f & 32);
    }
    const fort = [];
    for (const nr of bild.tt || []) this.tote.set(nr, jetzt);
    for (let i = S.gegner.length - 1; i >= 0; i--) {
      const g = S.gegner[i];
      if (g.fern !== undefined && !da.has(g.fern)) { S.gegner.splice(i, 1); if (!this.weg.has(g.fern) && this.tote.has(g.fern)) fort.push(g); }
    }
    for (const [nr, t] of this.weg) if (jetzt - t > 5) this.weg.delete(nr);
    for (const [nr, t] of this.tote) if (jetzt - t > 3) this.tote.delete(nr);
    // ships: plain objects the ship painter understands
    const sda = new Set();
    for (const q of bild.s || []) {
      const [nr, zustand, x, y, z, gier, neig, getroffen, leben, t] = q;
      sda.add(nr);
      let s = this.schiffe.get(nr);
      if (!s) { s = { nr, fracht: [], spur: new Nachlauf(0.1) }; this.schiffe.set(nr, s); }
      Object.assign(s, { zustand, getroffen, leben, t });
      s.spur.dazu(jetzt, { x, y, z, gier, neig });
    }
    for (const nr of [...this.schiffe.keys()]) if (!sda.has(nr)) this.schiffe.delete(nr);
    return fort;
  }

  // every frame: move robots and ships along their sampled paths
  schritt(S, jetzt, dt) {
    for (const g of S.gegner) {
      if (!g.spur) continue;
      const p = g.spur.bei(jetzt); if (!p) continue;
      const x0 = g.k.x, z0 = g.k.z;
      g.k.x = p.x; g.k.y = p.y; g.k.z = p.z; g.gier = p.gier;
      g.tempo = dt > 0 ? Math.hypot(g.k.x - x0, g.k.z - z0) / dt : 0;
      g.gang += g.tempo * dt;
      g.getroffen = Math.max(0, (g.getroffen || 0) - dt);
    }
    const L = [];
    for (const s of this.schiffe.values()) { const p = s.spur.bei(jetzt); if (p) Object.assign(s, p); L.push(s); }
    return L;
  }

  // the guest killed this one itself: it stays gone until the host agrees
  getoetet(g, jetzt) { if (g.fern !== undefined) this.weg.set(g.fern, jetzt); }
  leeren() { this.weg.clear(); this.tote.clear(); this.schiffe.clear(); }
}
