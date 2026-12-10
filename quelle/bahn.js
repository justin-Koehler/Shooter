// Lighthaven's elevated railway (lichthafen.js linien.hochbahn) on the viaduct deck (lichtgrau.js, top at 10.4 m):
// two tracks, parapets, catenary masts and two three-car trains that run back and forth, stop at Central Station and
// at both ends, cross over to the other track before each end. No power, no train: it brakes, stands and goes dark.
// Kit: modelle/bahn.glb (werkzeuge/blender/bahn.py). Every kit part is one InstancedMesh per material art.
import * as THREE from 'three';
import { LICHTHAFEN as L, ort } from './lichthafen.js';
import { artMaterial } from './material.js';

export const DECK = 10.4, SCHIENE = 0.47, SPUR = 2.0, RAND = 4.5;   // deck top, rail top above it, track and deck edge from the line
export const VMAX = 14, ANFAHR = 0.9, BREMS = 1.0, NOT = 1.6;       // m/s, m/s² (NOT: braking when the power fails)
export const HALT = 15, WENDE = 10;                                 // dwell at the station and at the ends (s)
export const WAGEN = 13.45, ACHSE = 4.45, HALBZUG = 20.35;          // car centre spacing, bogie pivot from the car centre, half a train
const KREUZ = 30, STUECK = 6, SPANNE = 36;                          // crossover length, track piece, catenary span (m)

// the line: arc length, points shifted sideways (mitred at the corners), nearest point
export class Weg {
  constructor(punkte) {
    this.p = punkte; this.s = [0];
    for (let i = 1; i < punkte.length; i++) this.s.push(this.s[i - 1] + Math.hypot(punkte[i].x - punkte[i - 1].x, punkte[i].z - punkte[i - 1].z));
    this.laenge = this.s[this.s.length - 1];
    const n = (i) => { const a = punkte[i], b = punkte[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); return { x: -(b.z - a.z) / l, z: (b.x - a.x) / l }; };   // right of travel towards +s
    this.m = punkte.map((_, i) => {
      if (i === 0) return n(0);
      if (i === punkte.length - 1) return n(i - 1);
      const a = n(i - 1), b = n(i), x = a.x + b.x, z = a.z + b.z, l2 = x * x + z * z;
      return { x: 2 * x / l2, z: 2 * z / l2 };   // mitre: unit bisector / cos(half angle)
    });
  }
  _seg(s) { let i = 0; while (i < this.p.length - 2 && s > this.s[i + 1]) i++; return i; }
  // point at arc length s, q metres to the right of travel towards +s; dx/dz: direction of the line there
  punkt(s, q = 0, o = {}) {
    s = Math.max(0, Math.min(this.laenge, s));
    const i = this._seg(s), A = this.p[i], B = this.p[i + 1], l = this.s[i + 1] - this.s[i], f = (s - this.s[i]) / l, mA = this.m[i], mB = this.m[i + 1];
    o.x = A.x + (B.x - A.x) * f + q * (mA.x + (mB.x - mA.x) * f); o.z = A.z + (B.z - A.z) * f + q * (mA.z + (mB.z - mA.z) * f);
    o.dx = (B.x - A.x) / l; o.dz = (B.z - A.z) / l;
    return o;
  }
  naechst(x, z) {
    let best = Infinity, bs = 0;
    for (let i = 0; i < this.p.length - 1; i++) {
      const A = this.p[i], B = this.p[i + 1], vx = B.x - A.x, vz = B.z - A.z, l2 = vx * vx + vz * vz;
      const t = Math.max(0, Math.min(1, ((x - A.x) * vx + (z - A.z) * vz) / l2)), d = Math.hypot(A.x + vx * t - x, A.z + vz * t - z);
      if (d < best) { best = d; bs = this.s[i] + t * Math.sqrt(l2); }
    }
    return bs;
  }
}

// the timetable of one line: stops (sorted), the ends and the crossovers
export function fahrplan(weg, haltS) {
  const min = HALBZUG + 3, max = weg.laenge - HALBZUG - 3;
  const w1 = min + HALBZUG + 4, x2 = max - HALBZUG - 4;
  return { min, max, w1, w2: w1 + KREUZ, x1: x2 - KREUZ, x2, halte: [{ s: min, dauer: WENDE }, { s: haltS, dauer: HALT }, { s: max, dauer: WENDE }] };
}

// one train: s = middle of the middle car, r = +1 towards the east end, -1 back. Runs on the right-hand track.
export class Zug {
  constructor(plan, s, r, halt = 0) { this.plan = plan; this.s = s; this.r = r; this.v = 0; this.halt = halt; this.ankunft = null; }
  kopie() { const z = new Zug(this.plan, this.s, this.r, this.halt); z.v = this.v; return z; }
  // sideways offset of a bogie at s: right of travel; before each end it crosses to the track it will leave on
  seite(s) {
    const P = this.plan;
    if (this.r > 0) return s <= P.x1 ? SPUR : s >= P.x2 ? -SPUR : SPUR - 2 * SPUR * (s - P.x1) / KREUZ;
    return s >= P.w2 ? -SPUR : s <= P.w1 ? SPUR : SPUR - 2 * SPUR * (s - P.w1) / KREUZ;
  }
  ziel() {
    const H = this.plan.halte;
    if (this.r > 0) return H.find((h) => h.s > this.s + 0.01) || H[H.length - 1];
    for (let i = H.length - 1; i >= 0; i--) if (H[i].s < this.s - 0.01) return H[i];
    return H[0];
  }
  schritt(dt, strom = true) {
    this.ankunft = null;
    if (!strom) { if (this.v > 0) this._fahr(Math.max(0, this.v - NOT * dt), dt); return; }   // brakes and stands; the dwell waits too
    if (this.halt > 0) {
      this.halt -= dt;
      if (this.halt > 0) return;
      this.halt = 0;
      if (this.s <= this.plan.min + 0.01 || this.s >= this.plan.max - 0.01) this.r = -this.r;
      return;
    }
    const z = this.ziel(), d = (z.s - this.s) * this.r, soll = Math.min(VMAX, Math.sqrt(2 * BREMS * Math.max(0, d)));
    const a = ANFAHR * (0.4 + 0.6 * Math.min(1, this.v / 3));   // a soft start
    this._fahr(this.v < soll ? Math.min(soll, this.v + a * dt) : soll, dt, z);
  }
  _fahr(v, dt, z = this.ziel()) {
    const d = (z.s - this.s) * this.r, w = (this.v + v) / 2 * dt;
    if (w >= d - 0.02) { this.s = z.s; this.v = 0; this.halt = z.dauer; this.ankunft = z; return; }
    this.s += this.r * w; this.v = v;
  }
}

// the three cars of a train: centre, heading (yaw for a model whose front is +z), east-facing or not, from two bogies each
const _a = {}, _b = {};
export function wagen(weg, zug, out = []) {
  out.length = 0;
  for (const [k, versatz] of [[0, WAGEN], [1, 0], [2, -WAGEN]]) {
    const c = zug.s + versatz, s1 = c + ACHSE, s2 = c - ACHSE;
    weg.punkt(s1, zug.seite(s1), _a); weg.punkt(s2, zug.seite(s2), _b);
    const gier = Math.atan2(_a.x - _b.x, _a.z - _b.z);
    out.push({ kopf: k !== 1, x: (_a.x + _b.x) / 2, z: (_a.z + _b.z) / 2, gier: k === 2 ? gier + Math.PI : gier, vorn: k === 0 ? zug.r > 0 : k === 2 ? zug.r < 0 : false });
  }
  return out;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
const _AN = new THREE.Color(1, 1, 1), _AUS = new THREE.Color(0, 0, 0);
const matrix = (x, y, z, gier, lang = 1) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromAxisAngle(_Y, gier), _s.set(1, 1, lang));

export class Bahn {
  // kit: { name: [{ art, geo }] } (modelle.js flach). klang: optional, for the rumble of a passing train.
  constructor(scene, M, kit, { schatten = false, klang = null, zuege = 2 } = {}) {
    this.M = M; this.klang = klang; this.an = true; this.hell = 1; this.uhr = 0; this.takt = 0;
    const hb = L.linien.hochbahn, halt = ort(hb.halt);
    this.weg = new Weg(hb.punkte);
    this.plan = fahrplan(this.weg, this.weg.naechst(halt.x, halt.z));
    // own lights: they go dark with the city's power; the brightness follows the time of day (himmel.js sets M.*)
    this.mFenster = new THREE.MeshStandardMaterial({ color: '#27323e', roughness: 0.22, metalness: 0.35, emissive: '#ffc06a', emissiveIntensity: 1 });
    // lamps and wires write no depth: the ambient occlusion pass (bild.js) leaves them out, one draw call each less
    const ohneTiefe = { vertexColors: true, transparent: true, depthWrite: false };
    this.mVorn = new THREE.MeshBasicMaterial(ohneTiefe); this.mHinten = new THREE.MeshBasicMaterial(ohneTiefe); this.mLampe = new THREE.MeshBasicMaterial(ohneTiefe);
    this.mDraht = new THREE.MeshStandardMaterial({ ...ohneTiefe, roughness: 0.6, metalness: 0.3 });
    const stoff = (art) => (art === 'leucht' ? this.mFenster : art === 'lichtvorn' ? this.mVorn : art === 'lichthinten' ? this.mHinten : art === 'licht' ? this.mLampe : artMaterial(M, art));
    this.gruppe = new THREE.Group(); this.gruppe.name = 'hochbahn'; scene.add(this.gruppe);
    const lagen = (name, n, schatten2, eigen) => (kit[name] || []).map(({ art, geo }) => {
      const im = new THREE.InstancedMesh(geo, eigen || stoff(art), n);
      im.name = 'bahn_' + name + '_' + art; im.count = 0; im.visible = false; im.frustumCulled = false;
      im.castShadow = schatten2 && /^(lack|metall|matt)$/.test(art); im.receiveShadow = !/^licht|leucht/.test(art);
      this.gruppe.add(im); return { art, im };
    });
    // the fixed parts: tracks, parapets, masts, wires (drawn near the camera only, refreshed twice a second)
    this.fest = [];
    const setze = (name, liste, weit, eigen) => { if (kit[name] && liste.length) this.fest.push({ liste, weit, lagen: lagen(name, liste.length, false, eigen) }); };
    setze('bahn_gleis', this.gleise(), 320);
    setze('bahn_gelaender', this.gelaender(), 300);
    const { maste, draehte } = this.oberleitung();
    setze('bahn_mast', maste, 260); setze('bahn_draht', draehte, 220, this.mDraht);
    // the trains: start one at the station (towards the west, on the station side), the others spread over the cycle
    const a = new Zug(this.plan, this.plan.halte[1].s, -1, HALT * 0.6), T = zyklus(a);
    this.zuege = Array.from({ length: zuege }, (_, i) => { const z = a.kopie(); for (let t = 0; t < T * i / zuege; t += 0.1) z.schritt(0.1); return z; });
    this.kopf = lagen('bahn_kopf', 2 * zuege, schatten); this.mitte = lagen('bahn_mitte', zuege, schatten);
    for (const l of this.kopf) if (l.art === 'lichtvorn' || l.art === 'lichthinten') for (let i = 0; i < 2 * zuege; i++) l.im.setColorAt(i, _AUS);
    this._w = [];
  }

  // track pieces along both tracks (mitred at the corners) and the two crossovers
  gleise() {
    const W = this.weg, P = this.plan, out = [], a = {}, b = {};
    const strecke = (A, B) => {
      const l = Math.hypot(B.x - A.x, B.z - A.z), n = Math.max(1, Math.round(l / STUECK)), g = Math.atan2(B.x - A.x, B.z - A.z);
      for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = A.x + (B.x - A.x) * f, z = A.z + (B.z - A.z) * f; out.push({ x, z, m: matrix(x, DECK, z, g, l / n / STUECK) }); }
    };
    for (const q of [SPUR, -SPUR]) for (let i = 0; i < W.p.length - 1; i++) strecke(W.punkt(W.s[i], q, { ...a }), W.punkt(W.s[i + 1], q, { ...b }));
    strecke(W.punkt(P.w1, SPUR, { ...a }), W.punkt(P.w2, -SPUR, { ...b }));
    strecke(W.punkt(P.x1, SPUR, { ...a }), W.punkt(P.x2, -SPUR, { ...b }));
    return out;
  }
  // parapets on both deck edges, per deck segment like the deck boxes (lichtgrau.js); the model's outside is -x
  gelaender() {
    const p = this.weg.p, out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const A = p[i], B = p[i + 1], l = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / l, dz = (B.z - A.z) / l, n = Math.round((l + 1) / STUECK), g = Math.atan2(dx, dz);
      for (const sd of [1, -1]) for (let k = 0; k < n; k++) {
        const t = -0.5 + (l + 1) * (k + 0.5) / n, x = A.x + dx * t - dz * RAND * sd, z = A.z + dz * t + dx * RAND * sd;
        out.push({ x, z, m: matrix(x, DECK, z, sd > 0 ? g : g + Math.PI, (l + 1) / n / STUECK) });
      }
    }
    return out;
  }
  // catenary: a mast every 36 m on both edges (the arm reaches over the near track), a wire span between two masts
  oberleitung() {
    const W = this.weg, maste = [], draehte = [], o = {};
    for (const sd of [1, -1]) {
      let vor = null;
      for (let s = SPANNE / 2; s < W.laenge - 8; s += SPANNE) {
        W.punkt(s, RAND * sd, o); const g = Math.atan2(o.dx, o.dz);
        maste.push({ x: o.x, z: o.z, m: matrix(o.x, DECK, o.z, sd > 0 ? g : g + Math.PI) });
        const d = W.punkt(s, SPUR * sd, {});
        if (vor) { const x = (vor.x + d.x) / 2, z = (vor.z + d.z) / 2; draehte.push({ x, z, m: matrix(x, DECK, z, Math.atan2(d.x - vor.x, d.z - vor.z), Math.hypot(d.x - vor.x, d.z - vor.z) / SPANNE) }); }
        vor = d;
      }
    }
    return { maste, draehte };
  }

  strom(an) { this.an = !!an; }
  // tests and screenshots: put train i at s, heading r, standing
  setze(i, s, r = 1) { const z = this.zuege[i]; z.s = s; z.r = r; z.v = 0; z.halt = 0; }

  schritt(dt, kam) {
    const M = this.M;
    // the lights: out at once when the power fails, back with a flicker
    this.hell = this.an ? Math.min(1, this.hell + dt * 1.5) : 0;
    const h = this.hell < 1 && Math.sin(this.hell * 40) > 0.3 ? 0.15 : this.hell;
    const l = M.leucht ? M.leucht.color.r : 1; this.mFenster.emissiveIntensity = h * Math.min(1.3, 0.05 + 0.95 * l * l);   // by day dark glass, lit at night
    if (M.lichtvorn) this.mVorn.color.copy(M.lichtvorn.color).multiplyScalar(h);
    if (M.lichthinten) this.mHinten.color.copy(M.lichthinten.color).multiplyScalar(h);
    if (M.lampe) this.mLampe.color.copy(M.lampe.color).multiplyScalar(h);
    for (const z of this.zuege) z.schritt(dt, this.an);
    // the trains, every frame
    let nk = 0, nm = 0, nah = Infinity, tempo = 0;
    for (const z of this.zuege) {
      for (const w of wagen(this.weg, z, this._w)) {
        const d = Math.hypot(w.x - kam.x, w.z - kam.z);
        if (d < nah && z.v > 1.5) { nah = d; tempo = z.v; }
        if (d > 650) continue;
        _m.compose(_p.set(w.x, DECK + SCHIENE, w.z), _q.setFromAxisAngle(_Y, w.gier), _s.set(1, 1, 1));
        if (w.kopf) {
          for (const l of this.kopf) {
            l.im.setMatrixAt(nk, _m);
            if (l.art === 'lichtvorn') l.im.setColorAt(nk, w.vorn ? _AN : _AUS);
            else if (l.art === 'lichthinten') l.im.setColorAt(nk, w.vorn ? _AUS : _AN);
          }
          nk++;
        } else { for (const l of this.mitte) l.im.setMatrixAt(nm, _m); nm++; }
      }
    }
    for (const [lagen, n] of [[this.kopf, nk], [this.mitte, nm]]) for (const l of lagen) {
      l.im.count = n; l.im.visible = n > 0; l.im.instanceMatrix.needsUpdate = true;
      if (l.im.instanceColor) l.im.instanceColor.needsUpdate = true;
      if (n) { l.im.frustumCulled = true; l.im.computeBoundingSphere(); }
    }
    // the rumble and the clack of the rail joints, faster with speed
    this.takt -= dt;
    if (this.klang && this.klang.bahn && nah < 120 && this.takt <= 0) { this.klang.bahn(nah, tempo / VMAX); this.takt = Math.max(0.22, Math.min(0.6, 7 / tempo)); }
    // the fixed parts near the camera
    this.uhr -= dt;
    if (this.uhr > 0) return;
    this.uhr = 0.5;
    for (const f of this.fest) {
      const w2 = f.weit * f.weit; let n = 0;
      for (const t of f.liste) {
        const dx = t.x - kam.x, dz = t.z - kam.z;
        if (dx * dx + dz * dz > w2) continue;
        for (const l of f.lagen) l.im.setMatrixAt(n, t.m);
        n++;
      }
      for (const l of f.lagen) { l.im.count = n; l.im.visible = n > 0; l.im.instanceMatrix.needsUpdate = true; }
    }
  }
}

// time for one full round trip (from leaving the station westwards back to the same point)
export function zyklus(zug) {
  const z = zug.kopie(); let t = 0;
  for (; t < 3600; t += 0.1) { z.schritt(0.1); if (z.ankunft && z.ankunft.dauer === HALT && z.r === zug.r) break; }
  return t + 0.1 + HALT - zug.halt;
}
