// The trains of Line A: the hand-made line and RING (stadt_bahn.js) are one closed loop. Their only stop is Station 9. Three
// trains in each direction, each on its right-hand track, so the platform is always on the right of the train. They stop there, open the doors that stand at the platform, and one can walk in, along the train, ride it, stand on its roof. The cars are
// Traeger (mitfahrt.js). Picture: Wagenpark with the meshes of bahn_neu.glb, the bellows between the cars are one mesh made anew.
import * as THREE from 'three';
import { bahnlinie, HB } from './brooklynplan.js';
import { RING } from './stadt_bahn.js';
import { PLATTFORM, gleis } from './brooklynoben.js';
import { BAHN, BAHN_KOLLISION } from './bahnplan.js';
import { Traeger } from './mitfahrt.js';
import { Wagenpark, fahrzeugStoff, ladeBahn } from './fahrzeuge.js';
import { beimBlick, blickNeu, jedesBild } from './sicht.js';
import { lcg } from './zufallsfolge.js';

const Y = HB.geh, GLEIS = 2, TEIL = 0.5, ZUEGE = 3, L = BAHN.laenge, KOPF = 1.5 * L + 0.1, PIVOT = 2.6;   // KOPF: front of the train before its middle
const V_MAX = 14, AN = 1.15, AB = 1.0, NOT = 3.4, QUER = 1.6, HALTEN = 13, TUER_ZEIT = 1.15;
const TUEREN = [-5.2, 0, 5.2], WEIT = { kartoffel: [0, 18, 170], niedrig: [8, 32, 260], mittel: [8, 48, 420], hoch: [12, 64, 620] }, FEST = 34, GAESTE = 40;

// ---- places for people in one car, in its own space: [x, y of the floor under them, z, direction they look (x, z), what they do]
const SITZ_Y = 0.92 - 0.45;   // hips stand 0.45 over the origin of a sitting figure (as in stadtverkehr.js)
function plaetze(art) {
  const P = []; for (let i = 0; i < 6; i++) { P.push([1.2 + i * 0.555, SITZ_Y, 0.95, 0, -1, 'sitzt'], [-1.2 - i * 0.555, SITZ_Y, -0.95, 0, 1, 'sitzt']); }
  for (const [x, f] of [[1.2, 1], [2.42, -1], [2.96, 1], [4, -1]]) for (const z of [0.7, 1.09]) P.push([x, SITZ_Y, -z, f, 0, 'sitzt'], [-x, SITZ_Y, z, -f, 0, 'sitzt']);
  for (const e of art === 'kopf' ? [-1] : [-1, 1]) for (const s of [-1, 1]) for (const x of [6.36, 6.98]) P.push([e * x, SITZ_Y, s * 1.0, 0, -s, 'sitzt']);
  for (const x of TUEREN) for (const w of [0.7, 2.5, 4.3]) P.push([x + Math.cos(w) * 0.42, BAHN.boden, Math.sin(w) * 0.42, -Math.cos(w), -Math.sin(w), 'festhalten']);
  for (const [x, z, f] of [[-6.6, 0.3, 1], [-3.4, 0.1, -1], [2.1, 0.12, 1], [3.6, 0.05, -1], [-4.6, -0.85, 1], [0.72, 0.86, -1]]) P.push([x, BAHN.boden, z, f * 0.94, z > 0 ? -0.34 : 0.34, 'steht']);
  return P;
}
const PLAETZE = { kopf: plaetze('kopf'), mitte: plaetze('mitte') }, FAHRER = [6.42, 0.99 - 0.45, 0.68, 1, 0, 'sitzt'];

// ---- one track: a closed line in even steps, how fast one may go where, and the timetable
class Gleis {
  constructor(linie, seite) {
    const n0 = linie.length, P = linie.map((q) => [q.x + q.nx * seite * GLEIS, q.z + q.nz * seite * GLEIS]); if (seite < 0) P.reverse(); const S = [0]; for (let i = 0; i < n0; i++) { const a = P[i], b = P[(i + 1) % n0]; S.push(S[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    this.seite = seite; this.l = S[n0]; const n = this.n = Math.round(this.l / TEIL); this.h = this.l / n; this.X = new Float64Array(n); this.Z = new Float64Array(n);
    for (let i = 0, k = 0; i < n; i++) { const s = i * this.h; while (S[k + 1] < s) k++; const a = P[k], b = P[(k + 1) % n0], u = (s - S[k]) / (S[k + 1] - S[k]); this.X[i] = a[0] + (b[0] - a[0]) * u; this.Z[i] = a[1] + (b[1] - a[1]) * u; }
    // radius over six metres, then the slowest place under the whole train
    const K = this.K = new Float64Array(n), d = Math.round(3 / this.h), lok = new Float64Array(n); for (let i = 0; i < n; i++) { const a = (i - d + n) % n, b = (i + d) % n, w = Math.atan2(this.Z[b] - this.Z[i], this.X[b] - this.X[i]) - Math.atan2(this.Z[i] - this.Z[a], this.X[i] - this.X[a]); K[i] = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) / (d * this.h); lok[i] = Math.min(V_MAX, Math.sqrt(QUER / Math.max(K[i], 1e-4))); }
    const V = this.V = new Float64Array(n), z = Math.ceil(2 * KOPF / this.h); for (let i = 0; i < n; i++) { let v = V_MAX; for (let j = 0; j <= z; j++) v = Math.min(v, lok[(i - j + n) % n]); V[i] = v; }
    for (let r = 0; r < 2; r++) for (let i = n - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[(i + 1) % n] ** 2 + 2 * AB * 0.8 * this.h));
    this.halte = []; this.zuege = [];
  }
  tempo(s) { const q = this._mod(s) / this.h, i = Math.floor(q) % this.n; return this.V[i] + (this.V[(i + 1) % this.n] - this.V[i]) * (q - Math.floor(q)); }
  _mod(s) { s %= this.l; return s < 0 ? s + this.l : s; }
  punkt(s, o) { const q = this._mod(s) / this.h, i = Math.floor(q) % this.n, j = (i + 1) % this.n, u = q - Math.floor(q); o.x = this.X[i] + (this.X[j] - this.X[i]) * u; o.z = this.Z[i] + (this.Z[j] - this.Z[i]) * u; return o; }
  // nearest place on the track → { s, d: metres beside it }
  nah(x, z, o) { let b = Infinity, i0 = 0; for (let i = 0; i < this.n; i += 2) { const d = (this.X[i] - x) ** 2 + (this.Z[i] - z) ** 2; if (d < b) { b = d; i0 = i; } } o.s = i0 * this.h; o.d = Math.sqrt(b); return o; }
  // Z(s): seconds from s = 0 with all stops, for the display on the platform
  fahrplan() {
    const n = this.n, F = new Float64Array(n); for (let i = 0; i < n; i++) F[i] = this.V[i]; for (const h of this.halte) { const s = this._mod(h.s + KOPF); for (let d = 0; d < 110; d += this.h) { const i = Math.floor(this._mod(s - d) / this.h) % n, j = Math.floor(this._mod(s + d) / this.h) % n; F[i] = Math.min(F[i], Math.sqrt(2 * AB * 0.85 * d) + 0.35); F[j] = Math.min(F[j], Math.sqrt(2 * AN * 0.9 * d) + 0.35); } }
    const T = this.T = new Float64Array(n + 1); for (let i = 0; i < n; i++) { T[i + 1] = T[i] + this.h / F[i]; } this.runde = T[n];
  }
  zeit(s) { return this.T[Math.floor(this._mod(s) / this.h)]; }
}

const _a = { x: 0, z: 0 }, _b = { x: 0, z: 0 }, _q = { s: 0, d: 0 }, _m = new THREE.Matrix4(), klemm = (v, a, b) => (v < a ? a : v > b ? b : v);
const mod = (w) => Math.atan2(Math.sin(w), Math.cos(w));

export class Hochbahn {
  constructor({ raum, scene = null, stufe = 'hoch', klang = null, zufall = lcg(77) } = {}) {
    Object.assign(this, { raum, stufe, klang, r: zufall }); this.fahrgaeste = []; this._gast = []; this.dienst = true; this.nacht = false; this.uhr = 0; this.auf = null; this.wagen = [];
    const hand = bahnlinie(), linie = hand.slice(0, -1).filter((q, i) => !(i > hand.length - 6 && q.x < RING[0].x + 1)).concat(RING.slice(0, -1).map((q) => ({ x: q.x, z: q.z, nx: q.nx, nz: q.nz }))), n = linie.length;
    linie.forEach((q, i) => { const a = linie[(i + n - 1) % n], b = linie[(i + 1) % n], l = Math.hypot(b.x - a.x, b.z - a.z); q.nx = -(b.z - a.z) / l; q.nz = (b.x - a.x) / l; });
    this.gleise = [new Gleis(linie, 1), new Gleis(linie, -1)];
    const m = gleis((PLATTFORM.z0 + PLATTFORM.z1) / 2), orte = [{ name: 'STATION 9', x: m.x, z: m.z, l: (PLATTFORM.z0 - PLATTFORM.z1) / 2 + 0.2, seiten: [1] }]; this.orte = orte;
    for (const g of this.gleise) { for (const h of orte) if (h.seiten.includes(g.seite)) g.halte.push({ name: h.name, l: h.l, s: g.nah(h.x, h.z, _q).s }); g.halte.sort((a, b) => a.s - b.s); g.fahrplan(); }
    // where two trains would touch in passing: the tight curves. One direction at a time.
    this.engen = []; { const [A, B] = this.gleise; let i = 0; const eng = (k) => A.K[(k + A.n) % A.n] > 1 / 28; while (eng(i)) i++; for (let k = i; k < i + A.n; k++) if (eng(k)) { let e = k; while (eng(e)) e++; const q = { a: [A._mod(k * A.h - 5), 0], b: [A._mod(e * A.h + 5), 0], richtung: 0, n: 0 }; A.punkt(q.b[0], _a); q.a[1] = B.nah(_a.x, _a.z, _q).s; A.punkt(q.a[0], _a); q.b[1] = B.nah(_a.x, _a.z, _q).s; const v = this.engen[this.engen.length - 1]; if (v && A._mod(q.a[0] - v.b[0]) < 60) { v.b[0] = q.b[0]; v.a[1] = q.a[1]; } else this.engen.push(q); k = e; } }
    this.zuege = []; for (const [i, g] of this.gleise.entries()) for (let j = 0; j < ZUEGE; j++) this.zuege.push(this._zug(g, i, j)); this.stelleAuf(0.13);
    this.kraft = null; if (scene) this._bild(scene);
  }
  _zug(g, i, nr) {
    const z = { g, i, nr, s: 0, v: 0, a: 0, zustand: 'fahrt', uhr: 0, halt: null, tuer: 0, nah: false, wagen: [], balg: [], hupt: 0, geladen: 0, letzter: null };
    for (let k = 0; k < 3; k++) {
      const art = k === 1 ? 'mitte' : 'kopf', dreh = k === 2, roh = BAHN_KOLLISION[art], w = { zug: z, art, dreh, typ: 'bahn_' + art, m: new THREE.Matrix4(), farbe: null, bremse: 0, licht: 1, blinker: 0, blaulicht: 0, weg: 0, versatz: (1 - k) * L, auf: [false, false, false], k: new Traeger(roh, { art: 'bahn', raum: [BAHN.boden, 2.7], zu: true }), plaetze: PLAETZE[art].map(() => 0), x: 0, z: 0, a: 0, anbau: (p, s, q) => this._anbau(p, s, q) };
      w.tueren = roh.map((b, j) => (b[6] === 'tuer' ? [w.k.teile[j], TUEREN.reduce((n, x, d) => (Math.abs(x - (b[0] + b[1]) / 2) < 1 ? d : n), 0), Math.sign(b[4] + b[5])] : null)).filter(Boolean); w.k.wagen = w; z.wagen.push(w);
      for (let p = 0; p < w.plaetze.length; p++) if (this.r() < 0.3) w.plaetze[p] = 1 + Math.floor(this.r() * 1e6);
    }
    // between two cars: floor, walls, ceiling of the bellows
    for (let k = 0; k < 2; k++) z.balg.push(new Traeger([[-1.25, 1.25, 0.2, BAHN.boden, -0.5, 0.5, 'boden'], [-0.5, 0.5, BAHN.boden, 2.6, 0.47, 0.75, 'wand'], [-0.5, 0.5, BAHN.boden, 2.6, -0.75, -0.47, 'wand'], [-0.9, 0.9, 2.55, 3.1, -1.1, 1.1, 'dach']], { art: 'bahn', balg: true, raum: [BAHN.boden, 2.55], zu: true })); return z;
  }
  // even spaces in time; anteil: where in the round everybody starts
  stelleAuf(anteil = 0) {
    for (const g of this.gleise) g.zuege.length = 0; for (const q of this.engen) { q.richtung = 0; q.n = 0; }
    for (const z of this.zuege) { const g = z.g; let t = ((z.nr + (z.i ? 0.5 : 0)) / ZUEGE + anteil) % 1 * g.runde, i = 0; while (g.T[i + 1] < t) i++; let s = i * g.h; for (let k = 0; k < 40 && this._inEnge(z, s); k++) s = g._mod(s + 6); z.s = s; z.v = 0; z.a = 0; z.zustand = 'fahrt'; z.tuer = 0; z.halt = this._naechster(z); z.enge = null; g.zuege.push(z); this._setze(z, 0, true); }
  }
  _inEnge(z, s) { for (const q of this.engen) if (z.g._mod(s - q.a[z.i]) < z.g._mod(q.b[z.i] - q.a[z.i]) + 2 * KOPF + 40) return true; return false; }
  _naechster(z) { let b = null, d = Infinity; for (const h of z.g.halte) { const q = z.g._mod(h.s + KOPF - z.s); if (q > 1 && q < d) { d = q; b = h; } } return b; }

  // seconds until the next train stands at the platform (0: it stands there with open doors, Infinity: none). richtung: 1 | -1 | 0 for both
  wartet(name, richtung = 0) {
    if (!this.dienst || this.durch) return Infinity; let best = Infinity; for (const g of this.gleise) if (!richtung || g.seite === richtung) for (const h of g.halte) if (h.name === name) for (const z of g.zuege) {
      if (z.halt === h && z.zustand === 'offen') return 0; const s = h.s + KOPF; let t = g.zeit(s) - g.zeit(z.s); if (t < 0 || (z.zustand !== 'fahrt' && z.halt === h)) t += g.runde; let haelt = 0; for (const o of g.halte) if (o !== h && g._mod(o.s + KOPF - z.s) > 0.5 && g._mod(o.s + KOPF - z.s) < g._mod(s - z.s)) haelt++; t += haelt * (HALTEN + 2.4); if (z.zustand === 'fahrt') t += Math.max(0, (g.V[Math.floor(z.s / g.h) % g.n] - z.v) / AN * 0.5); else t += Math.max(0, HALTEN - z.uhr) + 2; if (t < best) best = t;
    } return best;
  }
  // the open doors at a stop, for the residents: { x, z, y, ein(), aus() } — ein fills a place in the car, aus empties one
  offeneTueren(name) {
    const L = []; if (!this.dienst) return L; for (const z of this.zuege) if (z.zustand === 'offen' && z.halt && z.halt.name === name) for (const w of z.wagen) for (let j = 0; j < 3; j++) if (w.auf[j]) {
      const v = w.dreh ? -1.6 : 1.6, c = Math.cos(w.a), s = Math.sin(w.a), P = w.plaetze, frei = (voll) => P.findIndex((p) => !p === !voll);
      L.push({ x: w.x + TUEREN[j] * c - v * s, z: w.z + TUEREN[j] * s + v * c, y: Y + BAHN.boden, ein: () => { const i = frei(false); if (i >= 0) P[i] = 1 + Math.floor(this.r() * 1e6); }, aus: () => { const i = frei(true); if (i >= 0) P[i] = 0; } });
    } return L;
  }
  ort(name) { return this.orte.find((h) => h.name === name) || null; }
  // run the timetable ahead until a train is about to arrive there (only while nobody can see it)
  vorspulen(name, richtung, rest = 7) { for (let i = 0; i < 5000 && this.wartet(name, richtung) > rest; i++) this.schritt(0.1, null); }

  schritt(dt, k) {
    if (!this.dienst || this.steht) return; this.uhr += dt;   // steht: the current is gone (risssequenzbild.js)
    let sk0 = -1, sk1 = -1; if (k && k.y > Y - 0.6 && k.y < Y + 2.6 && !(this.auf && this.auf.art === 'bahn')) { for (let i = 0; i < 2; i++) { this.gleise[i].nah(k.x, k.z, _q); if (_q.d < 1.4 + k.r + 0.25) { if (i) sk1 = _q.s; else sk0 = _q.s; } } }
    for (let i = 0; i < this.zuege.length; i++) { const z = this.zuege[i]; this._fahre(z, dt, z.i ? sk1 : sk0, k); this._setze(z, dt, false, k); }
    this._mobil(); this._gaeste(k);
  }
  // the line is closed (a wreck hangs in it) and opens again
  setzeDienst(an) { if (an === this.dienst) return; this.dienst = an; if (an) this.stelleAuf(this.r()); else { this.fahrgaeste.length = 0; const M = this.raum.mobil; for (let i = M.length - 1; i >= 0; i--) if (M[i].art === 'bahn') M.splice(i, 1); } }
  _fahre(z, dt, sk, k) {
    const g = z.g; z.uhr += dt; z.hupt -= dt;
    if (z.zustand !== 'fahrt') {
      z.v = 0; z.a = 0; if (z.zustand === 'oeffnet') { z.tuer = Math.min(1, z.tuer + dt / TUER_ZEIT); if (z.tuer === 1) { z.zustand = 'offen'; z.uhr = 0; z.wechsel = 0; z.gong = false; } }
      else if (z.zustand === 'offen') { this._wechsel(z, dt); const dabei = this._inTuer(z, k); if (!z.gong && z.uhr > HALTEN - 2.4) { z.gong = true; this._ton(z, 'tuerGong'); } if (z.uhr > HALTEN && !dabei) { z.zustand = 'schliesst'; z.uhr = 0; } }
      else if (z.zustand === 'schliesst') { if (this._inTuer(z, k)) { z.zustand = 'oeffnet'; z.gong = false; } else { z.tuer = Math.max(0, z.tuer - dt / TUER_ZEIT); if (z.tuer === 0) { z.zustand = 'bereit'; z.uhr = 0; } } }
      else if (z.uhr > 0.9) { z.zustand = 'fahrt'; z.letzter = z.halt; z.s = g._mod(z.s + 0.04); z.halt = this._naechster(z); }   // past the mark: with only one stop the next is this one, a round later
      return;
    }
    // free way: the next stop, the train ahead, a tight curve with somebody coming the other way, a person on the track
    // wanted level (stadtalarm.js): trains run through; the one the player rides still stops. One already too close to brake stays through
    let zuHalt = z.halt ? g._mod(z.halt.s + KOPF - z.s) : Infinity;
    if (this.durch && z !== this.fahrt()) z.vorbei = true; else if (zuHalt > z.v * z.v / (2 * AB) + 10) z.vorbei = false;
    if (z.vorbei) zuHalt = Infinity;
    let soll = g.tempo(z.s), ende = zuHalt, brems = AB;
    if (g.zuege.length > 1) for (const q of g.zuege) if (q !== z) { const d = g._mod(q.s - 2 * KOPF - z.s) - 12; if (d < ende) ende = Math.max(0, d); }
    // one curve at a time and always the next one first: nobody holds a curve while waiting for another
    let vorn = null, dv = z.v * z.v / (1.88 * AB) + 9; for (const q of this.engen) {
      const d = g._mod(q.a[z.i] - z.s), drin = g._mod(z.s - q.a[z.i]) < g._mod(q.b[z.i] - q.a[z.i]) + 2 * KOPF;
      if (z.enge === q && !drin && d > 130) { z.enge = null; if (--q.n === 0) q.richtung = 0; } if (!drin && z.enge !== q && d < dv) { dv = d; vorn = q; }
    }
    if (vorn && zuHalt > dv) { if (!z.enge && (vorn.richtung === 0 || vorn.richtung === z.i + 1)) { z.enge = vorn; vorn.richtung = z.i + 1; vorn.n++; } else if (dv - 1 < ende) ende = Math.max(0, dv - 1); }
    if (sk >= 0) { const d = g._mod(sk - z.s) - 1.6; if (d < 70 || d > g.l - 3) { const u = d > g.l - 3 ? 0 : Math.max(0, d); if (u < ende) { ende = u; brems = z.v * z.v / (2 * Math.max(u, 0.2)) > AB ? NOT : AB; } if (z.hupt <= 0 && (z.v > 1 || u < 6)) { z.hupt = 3.2; this._ton(z, 'zugHorn'); } } }
    soll = Math.min(soll, Math.sqrt(2 * brems * 0.94 * ende), ende * 4 + 0.02); const a = (soll - z.v) / Math.max(dt, 1e-3);
    z.a = a > z.a ? Math.min(a, AN, Math.max(z.a, 0) + 0.8 * dt) : Math.max(a, -NOT); z.v = klemm(z.v + z.a * dt, 0, V_MAX); let ds = Math.min(z.v * dt, ende); z.s = g._mod(z.s + ds); z.ds = ds; z.klack = (z.klack || 0) + ds; if (z.klack > 7.5) { z.klack = 0; const p = this.ohr; if (p && this.klang && this.klang.bahn) { let d = 99; for (let i = 0; i < 3; i++) d = Math.min(d, Math.hypot(z.wagen[i].x - p.x, z.wagen[i].z - p.z, Y + 1 - p.y)); if (d < 90) this.klang.bahn(d, 0.25 + 0.75 * z.v / V_MAX); } }
    if (zuHalt - ds < 0.03) { z.s = g._mod(z.halt.s + KOPF); z.ds = zuHalt; z.v = 0; z.a = 0; z.zustand = 'oeffnet'; z.uhr = 0; for (const w of z.wagen) for (let i = 0; i < 3; i++) { const x = w.versatz + (w.dreh ? -TUEREN[i] : TUEREN[i]); w.auf[i] = Math.abs(x) + 0.75 < z.halt.l; } this._ton(z, 'tuerAuf'); }
  }
  // the body in an open doorway of this train
  _inTuer(z, k) { if (!k || !z.nah || k.y < Y - 0.3 || k.y > Y + 2) return false; for (let i = 0; i < 3; i++) { const w = z.wagen[i], u = w.k.u(k), v = w.k.v(k) * (w.dreh ? -1 : 1); if (v < 0.95 || v > 1.95) continue; for (let j = 0; j < 3; j++) if (w.auf[j] && Math.abs(u - TUEREN[j]) < 0.75 + k.r) return true; } return false; }
  _setze(z, dt, neu) {
    const g = z.g, p = this.ohr; for (let i = 0; i < 3; i++) {
      const w = z.wagen[i], m = z.s - KOPF + w.versatz; g.punkt(m + PIVOT, _a); g.punkt(m - PIVOT, _b); let dx = _a.x - _b.x, dz = _a.z - _b.z; const l = Math.hypot(dx, dz), x = (_a.x + _b.x) / 2, zz = (_a.z + _b.z) / 2; if (w.dreh) { dx = -dx; dz = -dz; } const c = dx / l, s = dz / l;
      w.x = x; w.z = zz; w.a = Math.atan2(s, c); if (!neu) w.weg += (w.dreh ? -1 : 1) * (z.ds || 0); const e = w.m.elements; e[0] = c; e[1] = 0; e[2] = s; e[4] = 0; e[5] = 1; e[6] = 0; e[8] = -s; e[9] = 0; e[10] = c; e[12] = x; e[13] = Y; e[14] = zz;
      if (!i || w.nah === undefined) z.nah = false; w.nah = !!p && Math.hypot(x - p.x, zz - p.z) < FEST; z.nah = z.nah || w.nah; w.bremse = z.a < -0.3 || z.v === 0 ? 1 : 0;
      w.k.stelle(x, Y, zz, w.a, neu ? 0 : dt, w.nah); w.k.zu = z.tuer === 0; for (const [b, t, sd] of w.tueren) b.aus = z.tuer > 0.55 && w.auf[t] && sd === (w.dreh ? -1 : 1);
    }
    z.ds = 0; if (!z.nah && !neu && z.balgDa === false) return; z.balgDa = z.nah || neu;
    for (let i = 0; i < 2; i++) { const A = z.wagen[i], B = z.wagen[i + 1], ax = A.x - (A.dreh ? -1 : 1) * Math.cos(A.a) * 7.4, az = A.z - (A.dreh ? -1 : 1) * Math.sin(A.a) * 7.4, bx = B.x + (B.dreh ? -1 : 1) * Math.cos(B.a) * 7.4, bz = B.z + (B.dreh ? -1 : 1) * Math.sin(B.a) * 7.4, a1 = A.a + (A.dreh ? Math.PI : 0), a2 = B.a + (B.dreh ? Math.PI : 0), k = mod(a1 - a2), q = z.balg[i]; q.knick = k; q.stelle((ax + bx) / 2, Y, (az + bz) / 2, a2 + k / 2, neu ? 0 : dt, z.nah); }
  }
  // solid parts near the player. In a tight curve the corners of two cars lie in each other: whoever is inside only feels his own car,
  // the next one from the bellows on
  _mobil() {
    const M = this.raum.mobil; let n = 0; for (let i = 0; i < M.length; i++) if (M[i].art !== 'bahn') M[n++] = M[i]; M.length = n; const k = this.koerper, auf = this.auf && this.auf.art === 'bahn' ? this.auf : null;
    for (let i = 0; i < this.zuege.length; i++) { const z = this.zuege[i]; if (!z.nah) continue; for (let j = 0; j < 3; j++) { const w = z.wagen[j]; if (w.nah && !(auf && k && auf !== w.k && this._fremd(z, j, auf, k))) M.push(w.k); } for (let j = 0; j < 2; j++) if (z.wagen[j].nah || z.wagen[j + 1].nah) M.push(z.balg[j]); }
  }
  _fremd(z, j, auf, k) {
    if (k.y > Y + 2.4) return false; let i = -1; for (let q = 0; q < 3; q++) if (z.wagen[q].k === auf) i = q; if (i < 0 || Math.abs(i - j) !== 1) return false; const b = z.balg[Math.min(i, j)]; if (Math.abs(b.knick) < 0.12) return false;
    return !(Math.abs(auf.u(k)) > 6.5 && Math.abs(auf.v(k)) < 0.7);
  }
  // people get on and off while the doors are open
  _wechsel(z, dt) { z.wechsel += dt; while (z.wechsel > 0.35) { z.wechsel -= 0.35; for (const w of z.wagen) { if (!w.auf[0] && !w.auf[1] && !w.auf[2]) continue; const P = w.plaetze, i = Math.floor(this.r() * P.length), sitz = PLAETZE[w.art][i]; if (P[i]) { if (this.r() < 0.45) P[i] = 0; } else if (this.r() < (sitz[5] === 'sitzt' ? 0.28 : 0.16) && !this._belegt(w, sitz)) P[i] = 1 + Math.floor(this.r() * 1e6); } } }
  _belegt(w, p) { const k = this.koerper; return !!k && Math.hypot(w.k.u(k) - p[0], w.k.v(k) - p[2]) < 0.9; }
  _gaeste(k) {
    let n = 0; const p = this.ohr; for (let i = 0; p && i < this.zuege.length; i++) for (let j = 0; j < 3; j++) {
      const w = this.zuege[i].wagen[j]; if (Math.hypot(w.x - p.x, w.z - p.z) > GAESTE) continue; const A = PLAETZE[w.art]; if (j === 0) this._person(n++, w, FAHRER, 4242 + i * 31, true);
      for (let q = 0; q < A.length; q++) if (w.plaetze[q] && !(k && A[q][5] !== 'sitzt' && this._belegt(w, A[q]))) this._person(n++, w, A[q], w.plaetze[q], false);
    } this.fahrgaeste.length = n;
  }
  _person(n, w, p, saat, fahrer) { const q = this._gast[n] || (this._gast[n] = { m: new THREE.Matrix4(), saat: 0, tut: '', fahrer: false }), e = _m.elements; e[0] = p[4]; e[1] = 0; e[2] = -p[3]; e[3] = 0; e[4] = 0; e[5] = 1; e[6] = 0; e[8] = p[3]; e[9] = 0; e[10] = p[4]; e[12] = p[0]; e[13] = p[1]; e[14] = p[2]; q.m.multiplyMatrices(w.m, _m); q.saat = saat; q.tut = p[5]; q.fahrer = fahrer; q.wagen = w; this.fahrgaeste[n] = q; }
  // the player as body and who carries him, the ear (camera) for distances; before schritt()
  hoere(ohr, koerper = null, auf = null) { this.ohr = ohr; this.koerper = koerper; this.auf = auf; }
  _ton(z, was) { const p = this.ohr, w = z.wagen[was === 'zugHorn' ? 0 : 1]; if (!p || !this.klang || !this.klang[was]) return; const d = Math.hypot(w.x - p.x, w.z - p.z); if (d < 120) this.klang[was](d); }
  // the train the player rides, its next stop: { zug, halt } or null
  fahrt() { const g = this.auf && this.auf.art === 'bahn' ? this.auf : null; if (!g) return null; for (const z of this.zuege) for (let i = 0; i < 3; i++) if (z.wagen[i].k === g || (i < 2 && z.balg[i] === g)) return z; return null; }

  // ---- picture
  _bild(scene) {
    this.g = new THREE.Group(); this.g.name = 'hochbahn'; scene.add(this.g); this.park = null; this.wagen = this.zuege.flatMap((z) => z.wagen); let ort = null, blick = null;
    this.geladen = typeof document === 'undefined' ? Promise.resolve(false) : ladeBahn().then((n) => { this.park = new Wagenpark(this.g, n, { plaetze: 6, schatten: false, stoff: fahrzeugStoff({ bahn: true, schmutz: 0.6 }) }); blickNeu(); return true; }).catch((e) => { console.warn('bahn_neu.glb', e); return false; });
    this.balg = new Balg(this.g); beimBlick((o, s) => { ort = o; blick = s; }); jedesBild(() => { if (!this.park || !ort) return; this.g.visible = this.dienst; if (!this.dienst) return; this.park.weiten = WEIT[this.stufe] || WEIT.hoch; this.park.zeichne(this.wagen, ort, blick); this.balg.zeichne(this.zuege, ort, this.stufe === 'kartoffel' ? 30 : 75); });
  }
  _anbau(p, s, w) {
    if (s > 1) return; const z = w.zug, T = BAHN.tueren; for (let i = 0; i < T.length; i++) { const t = T[i], j = t.x < -1 ? 0 : t.x > 1 ? 2 : 1, offen = w.auf[j] && t.seite === (w.dreh ? -1 : 1) ? weich(z.tuer) * BAHN.weg * t.zu : 0; const e = _m.elements, c = t.dreh ? -1 : 1; e[0] = c; e[1] = 0; e[2] = 0; e[3] = 0; e[4] = 0; e[5] = 1; e[6] = 0; e[7] = 0; e[8] = 0; e[9] = 0; e[10] = c; e[11] = 0; e[12] = t.x + offen; e[13] = 0; e[14] = 0; e[15] = 1; p._lege(t.netz === 'a' ? TUER_A[s] : TUER_B[s], _m.premultiply(w.m), w, 36); }
    const A = BAHN.achsen, a = -w.weg / BAHN.radR; for (let i = 0; i < A.length; i++) { _m.makeRotationZ(a).setPosition(A[i], BAHN.radR, 0); p._lege(RAD[s], _m.premultiply(w.m), w, 24); }
  }
}
const TUER_A = ['bahn_tuer_a_0', 'bahn_tuer_a_1'], TUER_B = ['bahn_tuer_b_0', 'bahn_tuer_b_1'], RAD = ['bahn_rad_0', 'bahn_rad_1'], weich = (t) => t * t * (3 - 2 * t);

// ---- bellows between the cars: folded rubber from door frame to door frame, one mesh for all that are near
const FALTEN = 13, PROFIL = [[-0.62, 0.42], [-0.78, 0.58], [-0.78, 2.5], [-0.62, 2.66], [0.62, 2.66], [0.78, 2.5], [0.78, 0.58], [0.62, 0.42]], MAX_BALG = 6;
class Balg {
  constructor(g) {
    const N = PROFIL.length, n = MAX_BALG * FALTEN * N, ix = [], farbe = new Float32Array(n * 3); for (let b = 0; b < MAX_BALG; b++) for (let i = 0; i < FALTEN; i++) for (let j = 0; j < N; j++) { const o = (b * FALTEN + i) * N; if (i < FALTEN - 1) { const p = o + j, q = o + (j + 1) % N; ix.push(p, q, p + N, q, q + N, p + N); } const f = i % 2 ? 0.055 : 0.02, k = (o + j) * 3; farbe[k] = f; farbe[k + 1] = f * 0.95; farbe[k + 2] = f * 1.25; }
    this.geo = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); this.geo.setAttribute('position', this.pos); this.geo.setAttribute('color', new THREE.BufferAttribute(farbe, 3)); this.geo.setIndex(ix); this.je = (FALTEN - 1) * N * 6;
    this.netz = new THREE.Mesh(this.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, flatShading: true })); this.netz.name = 'bahn_balg'; this.netz.frustumCulled = false; g.add(this.netz);
  }
  zeichne(zuege, auge, weit) {
    let b = 0; const P = this.pos.array, N = PROFIL.length; for (let q = 0; q < zuege.length; q++) for (let k = 0; k < 2 && b < MAX_BALG; k++) {
      const A = zuege[q].wagen[k], B = zuege[q].wagen[k + 1]; if (Math.hypot(A.x - auge.x, Y - auge.y, A.z - auge.z) > weit) continue; const sa = A.dreh ? -1 : 1, sb = B.dreh ? -1 : 1, ca = Math.cos(A.a) * sa, ha = Math.sin(A.a) * sa, cb = Math.cos(B.a) * sb, hb = Math.sin(B.a) * sb, ax = A.x - ca * 7.36, az = A.z - ha * 7.36, bx = B.x + cb * 7.36, bz = B.z + hb * 7.36;
      for (let i = 0; i < FALTEN; i++) { const t = i / (FALTEN - 1), c = ca + (cb - ca) * t, h = ha + (hb - ha) * t, l = Math.hypot(c, h) || 1, x = ax + (bx - ax) * t, z = az + (bz - az) * t, f = i % 2 ? 0.93 : 1; for (let j = 0; j < N; j++) { const o = ((b * FALTEN + i) * N + j) * 3, v = PROFIL[j][0] * f; P[o] = x - h / l * v; P[o + 1] = Y + 1.54 + (PROFIL[j][1] - 1.54) * (PROFIL[j][1] < 1 ? 1 : f); P[o + 2] = z + c / l * v; } }
      b++;
    }
    this.netz.visible = b > 0; this.geo.setDrawRange(0, b * this.je); if (b) this.pos.needsUpdate = true;
  }
}
