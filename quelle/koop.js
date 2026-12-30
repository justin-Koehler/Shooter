// Co-op mirror: the host's battle as a small picture for the guest, and how the guest rebuilds it.
// The host owns the robots; the guest only draws them and sends its hits back.
import { Nachlauf } from './netz.js';

const r2 = (v) => Math.round(v * 100) / 100;
const kurz = (o) => { const a = {}; for (const n in o) { const v = o[n]; if (typeof v === 'number') a[n] = r2(v); else if (typeof v === 'string' || typeof v === 'boolean') a[n] = v; } return a; };

// Infinity online: what the new enemies, marks and bosses show beyond the old Walkers. Only what is there; undefined: nothing
export function zusatz(g) {
  const x = {}, f = (g.duckt ? 1 : 0) | (g.decke ? 2 : 0) | (g.nackt ? 4 : 0) | (g.zaeh ? 8 : 0);
  if (f) x.f = f;
  if (g.az !== undefined) x.a = [g.az, r2(g.at || 0), r2(g.atVoll || 0)];
  if (g.ruestung > 0) x.r = Math.round(g.ruestung); if (g.schild > 0) x.s = Math.round(g.schild); if (g.schirm !== undefined) x.h = Math.round(g.schirm);
  if (g.generator !== undefined) x.g = Math.round(g.generator); if (g.kerne) x.k = g.kerne.map(Math.round); if (g.wand) x.w = [r2(g.wand.nx), r2(g.wand.nz)]; if (g.quer) x.y = r2(g.quer); if (g.a.dauer) x.u = Math.min(99, r2(g.rest || 0));
  if (g.staunt > 0) x.t = r2(g.staunt); if (g.furcht > 0) x.p = r2(g.furcht);
  if (g.warn) x.n = kurz(g.warn); if (g.linie) x.l = kurz(g.linie); if (g.riss) x.i = kurz(g.riss);
  if (g.strahl) x.b = g.strahl.ort ? { o: kurz(g.strahl.ort), f: r2(g.strahl.f) } : g.strahl.g ? { g: g.strahl.g.nr, f: r2(g.strahl.f) } : undefined;
  if (g.marken && g.marken.length) x.m = g.marken; if (g.elite) x.e = g.elite; if (g.bild) { x.z = g.bild; x.q = [r2(g.a.r), r2(g.a.h)]; }
  return Object.keys(x).length ? x : undefined;
}
function nimm(g, x, S) {
  const f = x.f || 0; g.duckt = !!(f & 1); g.decke = f & 2 ? g.decke || {} : null; g.nackt = !!(f & 4); g.zaeh = !!(f & 8);
  if (x.a) { [g.az, g.at, g.atVoll] = x.a; }
  g.ruestung = x.r || 0; g.schild = x.s || 0; if (x.h !== undefined) g.schirm = x.h; if (x.g !== undefined) g.generator = x.g; if (x.k) g.kerne = x.k; if (x.u !== undefined) g.rest = x.u;
  g.wand = x.w ? { nx: x.w[0], nz: x.w[1] } : null; g.quer = x.y || 0; g.staunt = x.t || 0; g.furcht = x.p || 0; g.warn = x.n || null; g.linie = x.l || null; g.riss = x.i || null;
  g.strahl = x.b ? (x.b.o ? { ort: x.b.o, f: x.b.f } : { g: S.gegner.find((o) => o.fern === x.b.g), f: x.b.f }) : null;
  g.marken = x.m || null; g.elite = x.e;
  if (x.q && g.a.h !== x.q[1]) { g.a = { ...g.a, r: x.q[0], h: x.q[1] }; g.k.r = x.q[0]; g.k.h = x.q[1]; }
}
const ZUSTAND = ['landet', 'jagt', 'tot'];
const zIdx = (z) => { const i = ZUSTAND.indexOf(z); return i < 0 ? 1 : i; };

// flags: 1 frost, 2 burning, 4 stunned, 8 sees a player, 16 measures (Späher), 32 from a ship
const FLAG = (g) => (g.frost ? 1 : 0) | (g.brand > 0 ? 2 : 0) | (g.starr > 0 ? 4 : 0) | (g.sieht ? 8 : 0) | (g.misst ? 16 : 0) | (g.ausSchiff ? 32 : 0);

// host: everything the guest must see this tick
// tote: host numbers of robots that died since the last picture (the guest plays their end; the others just vanish)
export function bildDerSchlacht(S, schiffe = [], tote = [], voll = false) {
  const r = [];
  for (const g of S.gegner) {
    if (g.boss) continue;   // bosses stay with the host for now
    r.push([g.nr, g.art, r2(g.k.x), r2(g.k.y), r2(g.k.z), r2(g.gier), Math.round(g.leben), Math.round(g.max), zIdx(g.zustand), r2(g.schlag || 0), r2(g.stampf || 0), r2(g.eis || 0), FLAG(g)]); if (voll) { const x = zusatz(g); if (x) r[r.length - 1].push(x); }
  }
  const s = schiffe.map((q) => [q.nr, q.zustand, r2(q.x), r2(q.y), r2(q.z), r2(q.gier), r2(q.neig || 0), r2(q.getroffen || 0), Math.round(q.leben), r2(q.t || 0)]);
  return { r, s, tt: tote };   // not 't': that is the message type
}

// host: the robot shots of this tick, so the guest can fly them as pictures
// f: factor on the damage (online: the host's own armour card does not protect the partner)
export function schuesse(liste, f = 1) {
  return liste.map(({ s, nr }) => [nr, s.art, r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vy), r2(s.vz), r2(s.rest), r2(s.schaden * f), s.ziel && s.ziel.partner ? 1 : 0]);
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
      const [nr, art, x, y, zz, gier, leben, max, zu, schlag, stampf, eis, f, x_] = z;
      da.add(nr);
      const tot = this.weg.get(nr);
      if (tot !== undefined) { if (jetzt - tot < 1.2) continue; this.weg.delete(nr); }
      let g = S.gegner.find((o) => o.fern === nr);
      if (!g) { g = setze(art, x, zz, x_); if (!g) continue; g.fern = nr; g.k.y = y; g.gier = gier; g.spur = new Nachlauf(0.1); }
      g.spur.dazu(jetzt, { x, y, z: zz, gier });
      g.leben = leben; g.max = max; g.zustand = ZUSTAND[zu] || 'jagt';
      g.schlag = schlag; g.stampf = stampf; g.eis = eis;
      g.frost = !!(f & 1); g.brand = f & 2 ? 1 : 0; g.starr = f & 4 ? 1 : 0; g.sieht = !!(f & 8); g.misst = !!(f & 16); g.ausSchiff = !!(f & 32);
      if (x_ && typeof x_ === 'object') nimm(g, x_, S);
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
      g.getroffen = Math.max(0, (g.getroffen || 0) - dt); if (g.at > 0) g.at -= dt;
    }
    const L = [];
    for (const s of this.schiffe.values()) { const p = s.spur.bei(jetzt); if (p) Object.assign(s, p); L.push(s); }
    return L;
  }

  // the guest killed this one itself: it stays gone until the host agrees
  getoetet(g, jetzt) { if (g.fern !== undefined) this.weg.set(g.fern, jetzt); }
  leeren() { this.weg.clear(); this.tote.clear(); this.schiffe.clear(); }
}
