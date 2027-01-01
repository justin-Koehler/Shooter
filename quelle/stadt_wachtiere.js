// Fire Station 9 has a dog and a cat (Justin's ecosystem concept, 30.12.): Spark, a young dalmatian with one black ear and a red
// collar, comes to greet and walks beside whoever is in the station; Miso, a small orange cat with a white chest and a torn ear,
// sleeps on the old couch, wakes, meows and purrs. Both notice trouble. Rules first (Spark, Miso), then the painted models.
import * as THREE from 'three';
import { BORD, DEPOT, WACHE_MOEBEL } from './brooklynplan.js';
import { sammler, kugel, FELD, stoff, netz, hundGeo } from './stadt_vierbeiner.js';
import { tierLaut } from './tierklang.js';

export const SPARK = { platz: [45.2, 49.6], w: -2.6, merkt: 11, halt: 1.3, tempo: 2.4, gross: 0.9, gruss: 25, knall: 25 };
export const MISO = { platz: [52.35, 55.6], h: 0.56, w: -1.9, nah: 2.4, wach: 6, schnurrt: 7, knall: 25 };
export const SICHT = 45;   // metres: farther from the station nothing is moved or drawn

const wende = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ab = (x, z, o) => (o ? Math.hypot(x - o.x, z - o.z) : Infinity);
export const inDerWache = (o) => !!o && o.x > DEPOT.x0 && o.x < DEPOT.x1 && o.z > DEPOT.z0 && o.z < DEPOT.z1 && (o.y ?? 0) < 3;
const moebel = (x, z, r = 0.3) => Object.values(WACHE_MOEBEL).some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r);

export class Spark {
  constructor(frei = () => true) { Object.assign(this, { frei, x: SPARK.platz[0], z: SPARK.platz[1], w: SPARK.w, v: 0, sitz: 1, kopf: 0, phase: 0, wedel: 0, gruss: 0, bald: -1, still: 0, da: false, laute: [] }); }
  _laut(art) { this.still = 3; this.laute.push({ art, x: this.x, z: this.z, hoch: 1.25 }); }
  schreck(x, z, knurrt = false) { if (this.still <= 0 && this.bald < 0 && ab(this.x, this.z, { x, z }) < SPARK.knall) { if (knurrt) this._laut('knurren'); this.bald = knurrt ? 1.2 : 0.3; } }
  schritt(dt, held) {
    this.still -= dt; this.gruss -= dt;
    const folgt = inDerWache(held) && ab(this.x, this.z, held) < SPARK.merkt;
    const [zx, zz] = folgt ? [held.x, held.z] : SPARK.platz, dx = zx - this.x, dz = zz - this.z, d = Math.hypot(dx, dz), halt = folgt ? SPARK.halt : 0.12;
    const soll = d < halt + (this.v > 0.05 ? 0 : 0.35) ? 0 : Math.min(SPARK.tempo, (d - halt + 0.3) * 2);
    this.v += (soll - this.v) * Math.min(1, 7 * dt);
    let geht = false;
    if (d > 1e-3 && this.v > 0.08) {
      const s = Math.min(d, this.v * dt), w = Math.atan2(dx, dz);
      // straight on, else round the furniture on one side or the other
      for (const k of [0, 0.8, -0.8, 1.5, -1.5]) {
        const x = this.x + Math.sin(w + k) * s, z = this.z + Math.cos(w + k) * s, vor = [this.x + Math.sin(w + k) * 0.45, this.z + Math.cos(w + k) * 0.45];
        if (moebel(vor[0], vor[1]) || !this.frei(this.x, this.z, vor[0], vor[1])) continue;
        this.x = x; this.z = z; this.w += wende(w + k - this.w) * Math.min(1, 8 * dt); geht = true; break;
      }
    }
    if (!geht) { this.v = 0; this.w += wende((folgt ? Math.atan2(held.x - this.x, held.z - this.z) : SPARK.w) - this.w) * Math.min(1, 5 * dt); }
    this.sitz += ((!geht && !folgt ? 1 : 0) - this.sitz) * Math.min(1, 5 * dt);
    this.kopf += ((folgt ? -0.25 : 0) - this.kopf) * Math.min(1, 4 * dt);
    this.phase += dt * (4 + this.v * 4.5); this.wedel += dt * (folgt ? 14 : 2);
    if (this.bald >= 0 && (this.bald -= dt) < 0) this._laut('bellen');
    // the hello: once when somebody has come to him
    if (folgt && !this.da && this.gruss <= 0 && this.still <= 0) { this.gruss = SPARK.gruss; this._laut('bellen'); }
    this.da = folgt;
  }
}

export class Miso {
  constructor() { Object.assign(this, { x: MISO.platz[0], z: MISO.platz[1], wach: 0, uhr: 0, schnurr: 0, still: 0, nah: false, laute: [] }); }
  _laut(art) { this.laute.push({ art, x: this.x, z: this.z }); }
  get schlaeft() { return this.wach <= 0; }
  schreck(x, z) { if (ab(this.x, this.z, { x, z }) < MISO.knall) { this.wach = MISO.wach; if (this.still <= 0) { this.still = 4; this._laut('miau'); } } }
  schritt(dt, held) {
    this.uhr += dt; this.wach -= dt; this.schnurr -= dt; this.still -= dt;
    const nah = inDerWache(held) && ab(this.x, this.z, held) < MISO.nah;
    if (nah) {
      this.wach = MISO.wach;
      if (!this.nah && this.still <= 0) { this.still = 4; this._laut('miau'); this.schnurr = 1.2; }
      else if (this.schnurr <= 0) { this.schnurr = MISO.schnurrt; this._laut('schnurren'); }
    }
    this.nah = nah;
  }
}

// ---- Miso's two bodies: curled up asleep and sitting. Same tubes and painted sheet as the dogs.
export function katzenGeo(sitzt, fein = true) {
  const S = sammler(), n = fein ? 14 : 8, k = fein ? 10 : 6, F = FELD;
  // the head, at (x, y, z), looking along +z
  const kopf = (x, y, z, zu) => {
    S.rohr([[0, 0, -0.07, 0.003, 0.003], [0, 0, -0.05, 0.055, 0.05], [0, 0, 0, 0.072, 0.064], [0, -0.008, 0.045, 0.058, 0.048], [0, -0.022, 0.072, 0.03, 0.022], [0, -0.022, 0.085, 0.002, 0.002]].map((q) => [q[0] + x, q[1] + y, q[2] + z, q[3], q[4]]), n, F.kopf);
    kugel(S, x, y - 0.012, z + 0.084, 0.009, 6, F.nase, 0);
    for (const s of [-1, 1]) {
      if (zu) S.rohr([[x + s * 0.045, y + 0.012, z + 0.058, 0.003, 0.003], [x + s * 0.028, y + 0.006, z + 0.067, 0.004, 0.004], [x + s * 0.012, y + 0.012, z + 0.069, 0.003, 0.003]], 5, F.auge);
      else { kugel(S, x + s * 0.028, y + 0.012, z + 0.064, 0.013, 8, F.auge, 0); kugel(S, x + s * 0.031, y + 0.016, z + 0.076, 0.0035, 5, F.glanz, 0); }
      // the left ear is torn: shorter and notched off flat
      const zipfel = s < 0 ? [x + s * 0.052, y + 0.092, z, 0.016, 0.006] : [x + s * 0.066, y + 0.118, z - 0.006, 0.002, 0.002];
      S.rohr([[x + s * 0.042, y + 0.045, z + 0.002, 0.032, 0.016], [x + s * 0.052, y + 0.078, z, 0.022, 0.009], zipfel], k, F.ohr);
    }
  };
  const halsband = (x, y, z, r) => { S.rohr([[x, y, z, r, r], [x, y + 0.018, z + 0.004, r * 0.97, r * 0.97]], n, F.band); kugel(S, x, y - 0.004, z + r + 0.004, 0.013, 6, F.glanz, 0); };
  if (sitzt) {
    S.rohr([[0, 0.02, -0.09, 0.004, 0.004], [0, 0.065, -0.085, 0.09, 0.065], [0, 0.11, -0.055, 0.095, 0.09], [0, 0.17, -0.005, 0.072, 0.075], [0, 0.23, 0.035, 0.058, 0.06], [0, 0.28, 0.05, 0.042, 0.042]], n, F.rumpf);
    halsband(0, 0.262, 0.05, 0.05); kopf(0, 0.33, 0.065, false);
    for (const s of [-1, 1]) {
      S.rohr([[s * 0.036, 0.2, 0.06, 0.025, 0.03], [s * 0.038, 0.07, 0.085, 0.018, 0.019], [s * 0.038, 0.018, 0.095, 0.024, 0.022], [s * 0.038, 0.012, 0.125, 0.003, 0.003]], k, F.bein);
      S.rohr([[s * 0.075, 0.075, -0.08, 0.036, 0.048], [s * 0.086, 0.028, -0.02, 0.024, 0.024], [s * 0.082, 0.014, 0.045, 0.022, 0.014], [s * 0.08, 0.012, 0.07, 0.003, 0.003]], k, F.bein);
    }
    S.rohr([[0, 0.035, -0.13, 0.028, 0.028], [0.1, 0.028, -0.1, 0.027, 0.027], [0.135, 0.026, 0.01, 0.025, 0.025], [0.09, 0.024, 0.11, 0.021, 0.021], [0.04, 0.022, 0.14, 0.003, 0.003]], k, F.rute);
  } else {
    // a round loaf: the body bends round, the head rests on it, the tail closes the ring
    const bogen = (a, R) => [Math.sin(a) * R, Math.cos(a) * R];
    S.rohr([-2.6, -2.1, -1.4, -0.7, 0, 0.6, 1.1].map((a, i) => { const [x, z] = bogen(a, 0.085), dick = [0.02, 0.066, 0.085, 0.084, 0.078, 0.065, 0.03][i]; return [x, dick * 0.95, z, dick, dick * 0.95]; }), n, F.rumpf);
    kopf(0.03, 0.082, 0.095, true); halsband(0.075, 0.062, 0.062, 0.055);
    S.rohr([-2.5, -3.2, -3.9, -4.6, -5.3].map((a, i) => { const [x, z] = bogen(a, 0.15), d = [0.03, 0.028, 0.027, 0.024, 0.004][i]; return [x, d, z, d, d]; }), k, F.rute);
    for (const s of [-1, 1]) S.rohr([[0.03 + s * 0.035, 0.03, 0.11, 0.022, 0.02], [0.03 + s * 0.04, 0.016, 0.175, 0.02, 0.014], [0.03 + s * 0.04, 0.012, 0.19, 0.003, 0.003]], k, F.bein);
  }
  return S.geo();
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();

export class Wachtiere {
  constructor(scene, boden = () => BORD, frei = () => true, klang = null) {
    this.boden = boden; this.klang = klang; this.spark = new Spark(frei); this.miso = new Miso();
    const miso = stoff('miso');
    this.hundNetz = netz(hundGeo({ ohr: 'haengt', zweiOhren: true }), stoff('spark'), 1, 'spark');
    this.schlafNetz = netz(katzenGeo(false), miso, 1, 'miso'); this.sitzNetz = netz(katzenGeo(true), miso, 1, 'miso_sitzt');
    this.netze = [this.hundNetz, this.schlafNetz, this.sitzNetz]; for (const m of this.netze) { m.castShadow = false; scene.add(m); }
  }
  schreck(x, z, knurrt) { this.spark.schreck(x, z, knurrt); this.miso.schreck(x, z); }
  _setze(m, x, y, z, w, g) { m.count = 1; m.visible = true; m.setMatrixAt(0, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, w, 0)), _s.setScalar(g))); m.instanceMatrix.needsUpdate = true; }
  schritt(dt, held, rechts = null) {
    for (const m of this.netze) m.visible = false;
    const S = this.spark, M = this.miso;
    if (held && ab(SPARK.platz[0], SPARK.platz[1], held) > SICHT) { S.laute.length = M.laute.length = 0; return; }
    S.schritt(dt, held); M.schritt(dt, held);
    for (const q of [S, M]) { for (const l of q.laute) tierLaut(this.klang, l, held, rechts); q.laute.length = 0; }
    const geht = Math.min(1, S.v * 1.4), h = this.hundNetz;
    this._setze(h, S.x, this.boden(S.x, S.z) + Math.abs(Math.sin(S.phase)) * 0.012 * geht, S.z, S.w, SPARK.gross);
    h.geometry.attributes.aLauf.setXYZW(0, S.phase, 0.5 * geht, S.kopf, S.wedel); h.geometry.attributes.aSitz.setX(0, S.sitz);
    h.geometry.attributes.aLauf.needsUpdate = h.geometry.attributes.aSitz.needsUpdate = true;
    // asleep it breathes, awake it sits up and turns to the visitor
    const w = M.nah ? Math.atan2(held.x - M.x, held.z - M.z) : MISO.w;
    this._setze(M.schlaeft ? this.schlafNetz : this.sitzNetz, M.x, BORD + MISO.h, M.z, w, M.schlaeft ? 1 + Math.sin(M.uhr * 1.8) * 0.018 : 1);
  }
}
