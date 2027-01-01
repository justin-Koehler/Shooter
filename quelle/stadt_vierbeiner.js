// Dogs on a leash and rats at the bins (Justin, 31.12.: the living city). Rules first (Hunde, Ratten), then the painted models
// (doku/art/gemalter-stil.md: the colour is painted in brush strokes, the light only turns softly) and one instanced mesh each.
import * as THREE from 'three';
import { zufall } from './zufall.js';
import { LEBENDINGE } from './stadtdaten.js';
import { STRASSE_GA } from './stadt_grandavenue.js';
import { EINGANG } from './volk_wege.js';
import { tierLaut } from './tierklang.js';

export const ANZAHL = { hunde: { hoch: 4, mittel: 3, niedrig: 1, kartoffel: 1 }, ratten: { hoch: 8, mittel: 5, niedrig: 3, kartoffel: 2 } };
export const SICHT = { hoch: 55, mittel: 42, niedrig: 30, kartoffel: 22 };
export const HUND = { neu: 55, ab: 30, bis: 48, schau: 5 };   // metres: owner farther than neu -> the dog goes to another one, ab..bis from the player
// seconds between two barks of the same dog: after a fright, as a greeting, and now and then on its own
export const BELLEN = { schreck: 3, gruss: 20, sonst: [18, 45], knall: 22 };
export const RATTE = { scheu: 4.5, knall: 22, weit: 45, revier: 0.9, pause: [6, 12] };
// where rats live: the bins and the stairs down to the subway
export const RATTENLOECHER = [...LEBENDINGE.filter((d) => d.art === 'muell').map((d) => [d.x, d.z]), ...STRASSE_GA.muell.map((p) => [p[0], p[1]]), ...STRASSE_GA.tonnen.map((p) => [p[0], p[1]]), [EINGANG[0] + 0.9, EINGANG[1] - 0.6], [EINGANG[0] - 0.9, EINGANG[1] + 0.6]];

const wende = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ab = (x, z, o) => (o ? Math.hypot(x - o.x, z - o.z) : Infinity);
const gassi = (v) => v.unterwegs && !v.kind && !v.mit && !v.fort && !v.weg && v.y === undefined && (v.tempo || 1) < 2;

export class Hunde {
  constructor(n, r = zufall(53)) { this.r = r; this.uhr = 0; this.laute = []; this.h = Array.from({ length: n }, (_, i) => ({ nr: i, halter: -1, x: 0, z: 0, w: 0, v: 0, sitz: 0, kopf: 0, phase: r() * 6, wedel: 0, da: false, t: 0, still: 0, bald: -1, gruss: 0, zufall: BELLEN.sonst[0] + r() * BELLEN.sonst[1] })); }
  _bellt(h, art = 'bellen') { h.still = BELLEN.schreck; h.zufall = BELLEN.sonst[0] + this.r() * (BELLEN.sonst[1] - BELLEN.sonst[0]); this.laute.push({ art, x: h.x, z: h.z, hoch: h.nr % 2 ? 1.6 : 1 }); }
  // something loud or something wrong: the dogs in reach bark, one after the other (knurrt: they growl first)
  schreck(x, z, knurrt = false) { for (const h of this.h) if (h.da && h.still <= 0 && h.bald < 0 && ab(h.x, h.z, { x, z }) < BELLEN.knall) { if (knurrt) this._bellt(h, 'knurren'); h.bald = (knurrt ? 1.1 : 0.15) + this.r() * 0.7; } }
  // leute: the residents (volk.leben.v); held: the player { x, z } or null
  schritt(dt, leute, held) {
    this.uhr += dt;
    for (const h of this.h) {
      let v = leute[h.halter];
      // the owner is gone for the night or out of reach: the same dog model goes out with somebody nearer
      if (!v || v.fort || (held && ab(v.x, v.z, held) > HUND.neu)) {
        const frei = held ? leute.filter((q) => gassi(q) && !this.h.some((o) => o !== h && o.halter === q.nr) && ab(q.x, q.z, held) > HUND.ab && ab(q.x, q.z, held) < HUND.bis) : leute.filter((q) => gassi(q) && !this.h.some((o) => o.halter === q.nr));
        if (frei.length) { v = frei[(this.r() * frei.length) | 0]; h.halter = v.nr; h.x = v.x + Math.cos(v.w) * 0.7; h.z = v.z - Math.sin(v.w) * 0.7; h.w = v.w; h.v = 0; }
        else if (!v || v.fort) { h.halter = -1; h.da = false; continue; }
      }
      h.da = true;
      // at the side and a little ahead; while the owner is inside, it waits at the door
      const drin = v.weg, laeuft = !drin && v.sw > 0.3, seite = h.nr % 2 ? -0.65 : 0.65, vor = laeuft ? 0.55 + Math.sin(this.uhr * 0.6 + h.nr) * 0.35 : 0.2;
      const zx = drin ? h.x : v.x + Math.cos(v.w) * seite + Math.sin(v.w) * vor, zz = drin ? h.z : v.z - Math.sin(v.w) * seite + Math.cos(v.w) * vor;
      const dx = zx - h.x, dz = zz - h.z, d = Math.hypot(dx, dz), angst = v.angst > 0;
      if (d > 6) { h.x = zx; h.z = zz; h.v = 0; }
      else {
        const soll = d < (h.v > 0.05 ? 0.12 : 0.45) ? 0 : Math.min(angst ? 4.5 : 2.6, d * 2.2);
        h.v += (soll - h.v) * Math.min(1, 8 * dt);
        if (d > 1e-3 && h.v > 0.05) { const s = Math.min(d, h.v * dt); h.x += dx / d * s; h.z += dz / d * s; }
      }
      const nah = ab(h.x, h.z, held) < HUND.schau, geht = h.v > 0.12;
      const blick = geht ? Math.atan2(dx, dz) : nah ? Math.atan2(held.x - h.x, held.z - h.z) : h.w;
      h.w += wende(blick - h.w) * Math.min(1, 7 * dt);
      h.t = geht ? 0 : h.t + dt;
      h.sitz += ((h.t > 2.5 && !angst && (drin || h.nr % 2 === 0 || h.t > 7) ? 1 : 0) - h.sitz) * Math.min(1, 5 * dt);
      // sniffs while it stands, lifts the head for whoever comes close
      const schnueffelt = !geht && !nah && !angst && h.sitz < 0.3 && Math.sin(this.uhr * 0.7 + h.nr * 2) > 0.2;
      h.kopf += ((schnueffelt ? 1 : nah || angst ? -0.25 : 0) - h.kopf) * Math.min(1, 4 * dt);
      h.phase += dt * (4 + h.v * 4.5);
      h.wedel += dt * (nah && !angst ? 13 : geht ? 6 : 2.2);
      // voice: the answer to a fright, a hello to the hero, now and then on its own
      h.still -= dt; h.gruss -= dt; h.zufall -= dt;
      if (h.bald >= 0 && (h.bald -= dt) < 0) this._bellt(h);
      else if (nah && !angst && h.gruss <= 0 && h.still <= 0) { h.gruss = BELLEN.gruss; this._bellt(h); }
      else if (h.zufall <= 0 && h.still <= 0) this._bellt(h);
    }
  }
}

// the ground beside each hole: a rat sits and scurries there and slips back under the bin
export function rattenPlaetze(orte = RATTENLOECHER, boden = () => 0.14) {
  return orte.map(([x, z]) => { const L = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [x + dx, z + dz, boden(x + dx, z + dz)]); const q = L.reduce((a, b) => (b[2] < a[2] ? b : a)); return Object.assign([q[0], q[1]], { loch: [x, z], y: q[2] }); });
}

export class Ratten {
  constructor(n, orte = RATTENLOECHER, frei = () => true, r = zufall(61)) {
    this.r = r; this.orte = orte; this.frei = frei; this.laute = [];
    this.m = Array.from({ length: n }, (_, i) => { const o = orte[(i * 5) % orte.length]; return { heim: o, x: o[0], z: o[1], w: r() * 6.283, az: 'sitzt', t: r() * 2, zx: o[0], zz: o[1], v: 0, da: true }; });
  }
  // something loud: everybody in reach runs for the hole
  schreck(x, z, weit = RATTE.knall) { for (const m of this.m) if (m.da && ab(m.x, m.z, { x, z }) < weit) this._heim(m); }
  _heim(m) { if (m.az !== 'flieht') this.laute.push({ art: 'quieken', x: m.x, z: m.z }); m.az = 'flieht'; [m.zx, m.zz] = m.heim.loch || m.heim; }
  schritt(dt, held) {
    for (const m of this.m) {
      // the player is far from this hole: the rat lives at one nearer by (never in sight of the player)
      if (held && ab(m.heim[0], m.heim[1], held) > RATTE.weit) {
        const L = this.orte.filter((o) => { const d = ab(o[0], o[1], held); return d < RATTE.weit && d > 12 && this.m.filter((q) => q.heim === o).length < 2; });
        if (L.length) { const o = L[(this.r() * L.length) | 0]; Object.assign(m, { heim: o, x: o[0], z: o[1], zx: o[0], zz: o[1], az: 'sitzt', da: true, t: this.r() * 2 }); }
      }
      m.t -= dt;
      if (m.az === 'weg') { m.v = 0; if (m.t <= 0 && ab(m.heim[0], m.heim[1], held) > RATTE.scheu * 1.6) { m.az = 'sitzt'; m.x = m.heim[0]; m.z = m.heim[1]; m.da = true; m.t = 0.5; } continue; }
      if (m.az !== 'flieht' && ab(m.x, m.z, held) < RATTE.scheu) this._heim(m);
      if (m.az === 'sitzt') {
        m.v = 0; if (m.t > 0) continue;
        const w = this.r() * 6.283, s = 0.3 + this.r() * (RATTE.revier - 0.3), x = m.heim[0] + Math.sin(w) * s, z = m.heim[1] + Math.cos(w) * s;
        if (this.frei(m.x, m.z, x, z)) { m.az = 'huscht'; m.zx = x; m.zz = z; } else m.t = 0.3;
        continue;
      }
      const dx = m.zx - m.x, dz = m.zz - m.z, d = Math.hypot(dx, dz), v = m.az === 'flieht' ? 4.2 : 1.6;
      if (d > 0.02) { m.w = Math.atan2(dx, dz); const s = Math.min(d, v * dt); m.x += dx / d * s; m.z += dz / d * s; m.v = v; }
      if (d <= v * dt + 0.02) {
        if (m.az === 'flieht') { m.az = 'weg'; m.da = false; m.t = RATTE.pause[0] + this.r() * (RATTE.pause[1] - RATTE.pause[0]); }
        else { m.az = 'sitzt'; m.t = 0.4 + this.r() * 2.4; }
      }
    }
  }
}

// ---- the models. A body is a tube through rings [x, y, z, rx, ry]; every tube has its own field in the painted sheet:
// across = round the tube (middle = top or front, edges = underneath), down = from the first ring to the last.
export function sammler() {
  const P = [], U = [], B = [], T = [], I = [];
  // feld: [x, y, w, h] in the sheet; bein: [pivot y, pivot z, swing sign]; teil: 1 head, 2 tail, 3 hind leg, 4 front leg
  function rohr(ringe, n, feld, teil = 0, bein = [0, 0, 0]) {
    const start = P.length / 3, m = ringe.length, p = ringe.map((q) => new THREE.Vector3(q[0], q[1], q[2])), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    const oben = Math.abs(p[m - 1].y - p[0].y) > Math.abs(p[m - 1].z - p[0].z) ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < m; i++) {
      t.copy(p[Math.min(m - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize();
      a.copy(oben).addScaledVector(t, -oben.dot(t)).normalize(); b.crossVectors(t, a);
      for (let j = 0; j <= n; j++) {
        const w = (j / n) * 6.2832 - Math.PI, c = Math.cos(w), s = Math.sin(w), [, , , rx, ry] = ringe[i];
        P.push(p[i].x + a.x * c * ry + b.x * s * rx, p[i].y + a.y * c * ry + b.y * s * rx, p[i].z + a.z * c * ry + b.z * s * rx);
        U.push(feld[0] + feld[2] * (0.02 + 0.96 * j / n), 1 - feld[1] - feld[3] * (0.02 + 0.96 * i / (m - 1))); B.push(...bein); T.push(teil);
      }
    }
    for (let i = 0; i + 1 < m; i++) for (let j = 0; j < n; j++) { const q = start + i * (n + 1) + j, u = q + n + 1; I.push(q, q + 1, u, q + 1, u + 1, u); }
  }
  function geo() {
    const g = new THREE.BufferGeometry();
    for (const [name, a, k] of [['position', P, 3], ['uv', U, 2], ['aBein', B, 3], ['aTeil', T, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, k));
    g.setIndex(I); g.computeVertexNormals(); return g;
  }
  return { rohr, geo };
}
// a small ball as a tube (eyes, nose)
export const kugel = (S, x, y, z, r, n, feld, teil) => S.rohr([[x, y, z - r, 0.001, 0.001], [x, y, z - r * 0.6, r * 0.8, r * 0.8], [x, y, z, r, r], [x, y, z + r * 0.6, r * 0.8, r * 0.8], [x, y, z + r, 0.001, 0.001]], n, feld, teil);

// fields of the sheets (x, y, w, h in 0..1)
export const FELD = { rumpf: [0, 0, 0.5, 0.5], kopf: [0.5, 0, 0.5, 0.3], hals: [0.5, 0.3, 0.5, 0.2], bein: [0, 0.5, 0.25, 0.5], rute: [0.25, 0.5, 0.25, 0.5], ohr: [0.5, 0.5, 0.25, 0.25], band: [0.75, 0.5, 0.25, 0.12], nase: [0.75, 0.62, 0.12, 0.12], auge: [0.87, 0.62, 0.12, 0.12], glanz: [0.75, 0.75, 0.12, 0.12], ohr2: [0.5, 0.75, 0.25, 0.25] };

// zweiOhren: the second ear takes its own field of the sheet (Spark has one black ear)
export function hundGeo({ ohr = 'steh', zottel = 0, fein = true, zweiOhren = false, halsband = true } = {}) {
  const S = sammler(), n = fein ? 14 : 8, k = fein ? 10 : 6, F = FELD;
  S.rohr([[0, 0.47, -0.33, 0.004, 0.004], [0, 0.47, -0.3, 0.07, 0.08], [0, 0.465, -0.22, 0.115, 0.125], [0, 0.47, -0.08, 0.098, 0.112], [0, 0.455, 0.06, 0.122, 0.148], [0, 0.45, 0.17, 0.128, 0.162], [0, 0.47, 0.26, 0.095, 0.12], [0, 0.49, 0.31, 0.004, 0.004]].map((q, i) => [q[0], q[1], q[2], q[3] * (1 + zottel * (i % 2 ? 0.12 : 0.05)), q[4] * (1 + zottel * 0.1)]), n, F.rumpf);
  S.rohr([[0, 0.47, 0.19, 0.092, 0.11], [0, 0.57, 0.27, 0.07 + zottel * 0.012, 0.082], [0, 0.66, 0.33, 0.062, 0.068]], n, F.hals, 1);
  S.rohr([[0, 0.69, 0.265, 0.004, 0.004], [0, 0.69, 0.29, 0.062, 0.062], [0, 0.695, 0.35, 0.088 + zottel * 0.008, 0.085], [0, 0.685, 0.405, 0.07, 0.07], [0, 0.662, 0.44, 0.046, 0.046], [0, 0.652, 0.5, 0.036, 0.034], [0, 0.65, 0.53, 0.028, 0.026], [0, 0.65, 0.54, 0.002, 0.002]], n, F.kopf, 1);
  kugel(S, 0, 0.668, 0.537, 0.024, k, F.nase, 1);
  for (const s of [-1, 1]) {
    const O = zweiOhren && s > 0 ? F.ohr2 : F.ohr;
    kugel(S, s * 0.047, 0.717, 0.408, 0.0135, 8, F.auge, 1); kugel(S, s * 0.05, 0.722, 0.421, 0.0038, 5, F.glanz, 1);
    if (ohr === 'steh') S.rohr([[s * 0.055, 0.745, 0.33, 0.038, 0.02], [s * 0.072, 0.8, 0.322, 0.028, 0.012], [s * 0.085, 0.855, 0.315, 0.002, 0.002]], k, O, 1);
    else S.rohr([[s * 0.058, 0.755, 0.33, 0.016, 0.034], [s * 0.098, 0.732, 0.33, 0.012, 0.04], [s * 0.112, 0.665, 0.345, 0.01, 0.028], [s * 0.11, 0.64, 0.355, 0.002, 0.004]], k, O, 1);
    // front leg: shoulder, elbow, wrist, paw
    S.rohr([[s * 0.075, 0.48, 0.17, 0.045, 0.062], [s * 0.084, 0.31, 0.155, 0.033, 0.04], [s * 0.084, 0.19, 0.165, 0.027 + zottel * 0.006, 0.029], [s * 0.084, 0.07, 0.175, 0.023, 0.025], [s * 0.084, 0.033, 0.19, 0.034, 0.036], [s * 0.084, 0.014, 0.215, 0.031, 0.022], [s * 0.084, 0.012, 0.24, 0.004, 0.004]], k, F.bein, 4, [0.44, 0.17, s]);
    // hind leg with the hock bent back
    S.rohr([[s * 0.072, 0.47, -0.22, 0.05, 0.085], [s * 0.09, 0.32, -0.19, 0.038, 0.062], [s * 0.088, 0.2, -0.275, 0.026, 0.032], [s * 0.088, 0.07, -0.255, 0.022, 0.024], [s * 0.088, 0.033, -0.235, 0.033, 0.036], [s * 0.088, 0.014, -0.21, 0.03, 0.022], [s * 0.088, 0.012, -0.185, 0.004, 0.004]], k, F.bein, 3, [0.44, -0.22, -s]);
  }
  S.rohr([[0, 0.5, -0.29, 0.032, 0.032], [0, 0.55, -0.39, 0.036 + zottel * 0.02, 0.036 + zottel * 0.02], [0, 0.63, -0.45, 0.028 + zottel * 0.02, 0.028 + zottel * 0.02], [0, 0.71, -0.45, 0.003, 0.003]], k, F.rute, 2);
  if (halsband) {   // collar with a tag
    S.rohr([[0, 0.585, 0.282, 0.082, 0.094], [0, 0.605, 0.296, 0.078, 0.09]], n, F.band, 1);
    kugel(S, 0, 0.53, 0.355, 0.017, 6, F.glanz, 1);
  }
  return S.geo();
}

export function rattenGeo(fein = true) {
  const S = sammler(), n = fein ? 10 : 6, F = FELD;
  S.rohr([[0, 0.062, -0.125, 0.004, 0.004], [0, 0.07, -0.1, 0.048, 0.05], [0, 0.074, -0.04, 0.062, 0.064], [0, 0.064, 0.03, 0.048, 0.048], [0, 0.062, 0.07, 0.036, 0.036], [0, 0.068, 0.1, 0.033, 0.034], [0, 0.058, 0.14, 0.017, 0.017], [0, 0.052, 0.165, 0.002, 0.002]], n, F.rumpf);
  kugel(S, 0, 0.054, 0.162, 0.009, 6, F.ohr, 0);
  for (const s of [-1, 1]) {
    S.rohr([[s * 0.022, 0.092, 0.075, 0.014, 0.004], [s * 0.032, 0.118, 0.07, 0.022, 0.004], [s * 0.035, 0.137, 0.066, 0.004, 0.002]], 6, F.ohr);
    kugel(S, s * 0.026, 0.083, 0.118, 0.008, 6, F.auge, 0);
    for (const [z, v] of [[0.055, s], [-0.075, -s]]) S.rohr([[s * 0.035, 0.05, z, 0.015, 0.018], [s * 0.045, 0.015, z + 0.008, 0.008, 0.008], [s * 0.046, 0.006, z + 0.038, 0.003, 0.003]], 5, F.bein, 4, [0.05, z, v]);
  }
  S.rohr([[0, 0.058, -0.11, 0.012, 0.012], [0, 0.028, -0.18, 0.009, 0.009], [0, 0.012, -0.25, 0.007, 0.007], [0, 0.011, -0.31, 0.004, 0.004], [0, 0.018, -0.36, 0.001, 0.001]], 6, F.rute, 2);
  return S.geo();
}

// ---- the painted sheets
const mische = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const stufe = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a)));
// soft patches, the same every time
const fleck = (u, v, x, y, rx, ry) => 1 - stufe(0.75, 1.15, Math.hypot((u - x) / rx, (v - y) / ry) + Math.sin(u * 23 + v * 17) * 0.08 + Math.sin(u * 41 - v * 29) * 0.06);

// colour of part at (u 0..1 round, 0.5 = top; v 0..1 along)
export const FELLE = {
  schaefer: (teil, u, v) => {
    const hell = hex('#e2b880'), loh = hex('#b9763a'), schwarz = hex('#2b2430'), o = Math.abs(u - 0.5) * 2;   // 0 on top, 1 underneath
    let c = mische(loh, hell, stufe(0.55, 0.9, o));
    if (teil === 'rumpf') c = mische(c, schwarz, fleck(u, v, 0.5, 0.46, 0.27, 0.42));
    if (teil === 'kopf') { c = mische(c, schwarz, stufe(0.62, 0.82, v)); c = mische(c, schwarz, fleck(u, v, 0.5, 0.2, 0.1, 0.25) * 0.8); c = mische(c, hell, Math.max(fleck(u, v, 0.36, 0.34, 0.05, 0.05), fleck(u, v, 0.64, 0.34, 0.05, 0.05))); }
    if (teil === 'bein') c = mische(loh, hell, stufe(0.35, 0.9, v));
    if (teil === 'rute') c = mische(mische(loh, schwarz, 1 - stufe(0.3, 0.8, o)), schwarz, stufe(0.65, 0.95, v));
    if (teil === 'ohr') c = mische(mische(loh, schwarz, stufe(0.25, 0.7, v)), hex('#d9907e'), fleck(u, v, 0.5, 0.45, 0.18, 0.4));
    return c;
  },
  terrier: (teil, u, v) => {
    const creme = hex('#f1e4c8'), braun = hex('#a85f2e'), dunkel = hex('#6e3a22'), o = Math.abs(u - 0.5) * 2;
    let c = mische(creme, hex('#c9b59a'), stufe(0.7, 1, o));
    if (teil === 'rumpf') c = mische(c, braun, Math.max(fleck(u, v, 0.42, 0.25, 0.22, 0.2), fleck(u, v, 0.66, 0.68, 0.2, 0.17)));
    if (teil === 'kopf') { c = mische(c, braun, fleck(u, v, 0.34, 0.32, 0.22, 0.3)); c = mische(c, braun, fleck(u, v, 0.72, 0.28, 0.14, 0.24)); }
    if (teil === 'ohr') c = mische(braun, dunkel, stufe(0.4, 0.9, v));
    if (teil === 'rute') c = mische(creme, braun, 1 - stufe(0.25, 0.55, v));
    if (teil === 'bein') c = mische(creme, hex('#d8c3a0'), stufe(0.7, 1, v));
    return c;
  },
  fuchs: (teil, u, v) => {
    const rot = hex('#d8702a'), weiss = hex('#f6ecd8'), schwarz = hex('#2b2028'), o = Math.abs(u - 0.5) * 2;
    let c = mische(rot, weiss, stufe(0.62, 0.88, o));
    if (teil === 'bein') c = mische(rot, schwarz, stufe(0.3, 0.6, v));
    if (teil === 'ohr') c = mische(rot, schwarz, stufe(0.3, 0.7, v));
    if (teil === 'rute') c = mische(rot, weiss, stufe(0.6, 0.8, v));
    return c;
  },
  spark: (teil, u, v) => {
    const weiss = hex('#f6f0e4'), schwarz = hex('#241d29'), o = Math.abs(u - 0.5) * 2;
    if (teil === 'ohr2') return schwarz;
    let c = mische(weiss, hex('#cfc3c8'), stufe(0.65, 1, o));
    const punkte = { rumpf: [[0.3, 0.14], [0.55, 0.22], [0.68, 0.4], [0.36, 0.42], [0.5, 0.56], [0.24, 0.66], [0.72, 0.7], [0.45, 0.78], [0.6, 0.9], [0.3, 0.9]], hals: [[0.35, 0.3], [0.66, 0.65]], kopf: [[0.3, 0.2], [0.68, 0.34], [0.55, 0.1]], bein: [[0.4, 0.25], [0.65, 0.55], [0.35, 0.75]], rute: [[0.5, 0.3], [0.4, 0.65]] }[teil] || [];
    for (const [x, y] of punkte) c = mische(c, schwarz, fleck(u, v, x, y, teil === 'bein' || teil === 'rute' ? 0.19 : 0.11, 0.085));
    return c;
  },
  miso: (teil, u, v) => {
    const orange = hex('#e8862f'), dunkel = hex('#b4531d'), creme = hex('#fbf0dc'), o = Math.abs(u - 0.5) * 2;
    if (teil === 'ohr' || teil === 'ohr2') return mische(orange, hex('#e59a8c'), fleck(u, v, 0.5, 0.5, 0.2, 0.4));
    if (teil === 'bein') return mische(orange, creme, stufe(0.6, 0.8, v));
    let c = mische(orange, dunkel, stufe(0.55, 1, Math.sin(v * 26) * 0.5 + 0.5) * (1 - stufe(0.35, 0.7, o)));   // tabby stripes on top
    if (teil === 'rumpf') c = mische(c, creme, Math.max(stufe(0.72, 0.92, o), fleck(u, v, 0.5, 0.9, 0.6, 0.22) * stufe(0.35, 0.6, o)));
    if (teil === 'kopf') c = mische(c, creme, Math.max(stufe(0.66, 0.9, v), stufe(0.75, 0.95, o)));
    if (teil === 'rute') c = mische(c, creme, stufe(0.82, 0.95, v));
    return c;
  },
  ratte: (teil, u, v) => {
    const fell = hex('#6d5a55'), bauch = hex('#b9a89a'), rosa = hex('#d58f8a'), o = Math.abs(u - 0.5) * 2;
    if (teil === 'rute') return mische(rosa, hex('#8a5f63'), stufe(0.2, 1, o));
    if (teil === 'ohr') return mische(rosa, fell, stufe(0.35, 0.8, o));
    if (teil === 'bein') return mische(fell, rosa, stufe(0.35, 0.7, v));
    let c = mische(mische(fell, hex('#46383c'), 1 - stufe(0.1, 0.55, o)), bauch, stufe(0.62, 0.88, o));
    return mische(c, rosa, stufe(0.86, 0.96, v));
  },
};
const FEST = { band: (art) => (art === 'terrier' ? '#2f8fd0' : '#c8372c'), nase: () => '#241c22', auge: () => '#1b1216', glanz: (art) => (art === 'ratte' ? '#ffffff' : '#ffe6a8') };

// paints the sheet as brush strokes: every stroke takes the colour of its middle and drags it along the body
export function blatt(art, r = zufall(art.length * 97)) {
  if (typeof document === 'undefined') return null;
  const G = 512, c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d');
  const rgb = (f, hell) => `rgb(${f.map((v) => Math.min(255, Math.max(0, v * hell)) | 0).join(',')})`;
  for (const [teil, [fx, fy, fw, fh]] of Object.entries(FELD)) {
    const X = fx * G, Y = fy * G, W = fw * G, H = fh * G; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    if (FEST[teil]) { x.fillStyle = FEST[teil](art); x.fillRect(X, Y, W, H); x.restore(); continue; }
    const farbe = (u, v) => FELLE[art](teil, u, v);
    for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { x.fillStyle = rgb(farbe((i + 0.5) / 24, (j + 0.5) / 24), 1); x.fillRect(X + i * W / 24, Y + j * H / 24, W / 24 + 1, H / 24 + 1); }
    x.lineCap = 'round';
    // big strokes first, then fine ones
    for (const [anzahl, lang, breit, streu] of [[130, 0.14, 0.07, 0.09], [340, 0.09, 0.028, 0.17]]) for (let i = 0; i < anzahl * (W * H) / (G * G / 4); i++) {
      const u = r(), v = r(), hell = 1 + (r() - 0.5) * 2 * streu, kalt = farbe(u, v);
      x.strokeStyle = rgb(hell < 1 ? mische(kalt, [70, 45, 90], (1 - hell) * 0.8) : kalt, hell);   // shade leans violet
      x.lineWidth = breit * W * (0.6 + r() * 0.8); x.globalAlpha = 0.8;
      const px = X + u * W, py = Y + v * H, dx = (r() - 0.5) * 0.04 * W, dy = lang * H * (0.6 + r() * 0.8);
      x.beginPath(); x.moveTo(px - dx, py - dy / 2); x.quadraticCurveTo(px + dx, py, px - dx * 0.5, py + dy / 2); x.stroke();
    }
    x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// legs swing about their pivot, the head sniffs, the tail wags, a dog sits down: aLauf = step phase, step width, head, tail; aSitz 0..1
const GANG = `
  float bS = aSitz;
  if ( aTeil > 2.5 ) {
    float a = sin( aLauf.x ) * aLauf.y * aBein.z, c = cos( a ), s = sin( a );
    vec2 q = transformed.yz - aBein.xy; transformed.yz = aBein.xy + vec2( c * q.x - s * q.y, s * q.x + c * q.y );
    transformed.y += max( 0.0, cos( aLauf.x ) * aBein.z ) * aLauf.y * 0.09 * max( 0.0, 1.0 - transformed.y / max( aBein.x, 0.01 ) );
  }
  if ( aTeil > 0.5 && aTeil < 1.5 ) { float c = cos( aLauf.z ), s = sin( aLauf.z ); vec2 q = transformed.yz - vec2( 0.5, 0.22 ); transformed.yz = vec2( 0.5, 0.22 ) + vec2( c * q.x - s * q.y, s * q.x + c * q.y ); }
  if ( aTeil > 1.5 && aTeil < 2.5 ) transformed.x += sin( aLauf.w ) * max( 0.0, -transformed.z - 0.1 ) * 0.45;
  if ( bS > 0.001 ) {
    if ( aTeil > 2.5 && aTeil < 3.5 ) {   // hind legs fold: thigh and hock sink, the paw comes forward under the belly
      transformed.z += bS * 0.17 * ( 1.0 - smoothstep( 0.04, 0.2, transformed.y ) ); transformed.x *= 1.0 + 0.25 * bS;
      transformed.y *= 1.0 - 0.52 * bS * smoothstep( 0.03, 0.12, transformed.y );
    } else if ( aTeil < 3.5 && transformed.z < 0.17 ) {   // the back tips down behind the shoulders
      float c = cos( 0.52 * bS ), s = sin( 0.52 * bS ); vec2 q = transformed.yz - vec2( 0.45, 0.17 ); transformed.yz = vec2( 0.45, 0.17 ) + vec2( c * q.x + s * q.y, -s * q.x + c * q.y );
      if ( aTeil > 1.5 && aTeil < 2.5 ) transformed.y = max( 0.03, transformed.y - 0.12 * bS );
    }
  }
`;
export function stoff(art) {
  const map = blatt(art), m = new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : 0x9a7a5a, roughness: 0.92, metalness: 0, defines: { COMIC_GEMALT: 1 } });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec3 aBein; attribute float aTeil; attribute vec4 aLauf; attribute float aSitz;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GANG); };
  m.customProgramCacheKey = () => 'vierbeiner';
  return m;
}
export function netz(geo, material, n, name) {
  geo.setAttribute('aLauf', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); geo.setAttribute('aSitz', new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
  const m = new THREE.InstancedMesh(geo, material, n); m.name = name; m.frustumCulled = false; m.receiveShadow = true; m.count = 0; return m;
}

// one dog (or the fox) on its own, for a street event (strassespiel.js): a group member that walks and sits
export function einTier(art) {
  const q = art === 'fuchs' ? { ohr: 'steh', zottel: 1, halsband: false, gross: 0.8 } : HUNDE_ARTEN.find((h) => h.art === art);
  const m = netz(hundGeo(q), stoff(art), 1, art); m.count = 1; m.setMatrixAt(0, new THREE.Matrix4().makeScale(q.gross, q.gross, q.gross)); m.castShadow = true;
  // phase: step, weite: how far the legs swing, wedel: tail, sitz: 0..1
  m.userData.gang = (phase, weite, wedel, sitz = 0) => { const g = m.geometry.attributes; g.aLauf.setXYZW(0, phase, weite, 0, wedel); g.aSitz.setX(0, sitz); g.aLauf.needsUpdate = g.aSitz.needsUpdate = true; };
  return m;
}

export const HUNDE_ARTEN = [{ art: 'schaefer', ohr: 'steh', zottel: 0, gross: 1.05 }, { art: 'terrier', ohr: 'haengt', zottel: 1, gross: 0.72 }];
const RATTE_GROSS = 1.05, GLIEDER = 5;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), OBEN = new THREE.Vector3(0, 1, 0);

export class Vierbeiner {
  // boden(x, z): height of the ground; frei(x1, z1, x2, z2): is the way clear (both from volk.js)
  constructor(scene, stufe = 'hoch', boden = () => 0.14, frei = () => true, klang = null) {
    Object.assign(this, { scene, boden, frei, klang, uhr: 0, netze: [] }); this.stoffe = new Map(); this.stufe = stufe;
  }
  set stufe(n) {
    if (this._stufe === n) return; this._stufe = n;
    for (const m of this.netze) { this.scene.remove(m); m.geometry.dispose(); m.dispose(); }
    const nh = ANZAHL.hunde[n] ?? ANZAHL.hunde.hoch, nr = ANZAHL.ratten[n] ?? ANZAHL.ratten.hoch, fein = n === 'hoch' || n === 'mittel', mat = (art) => { let m = this.stoffe.get(art); if (!m) this.stoffe.set(art, (m = stoff(art))); return m; };
    this.sicht = SICHT[n] || SICHT.hoch;
    this.hunde = new Hunde(nh); this.ratten = new Ratten(nr, this.plaetze || (this.plaetze = rattenPlaetze(RATTENLOECHER, this.boden)), this.frei);
    this.hundNetze = HUNDE_ARTEN.slice(0, Math.min(nh, HUNDE_ARTEN.length)).map((q) => netz(hundGeo({ ...q, fein }), mat(q.art), nh, 'hunde'));
    this.rattenNetz = netz(rattenGeo(fein), mat('ratte'), nr, 'ratten');
    // the leashes: short pieces of one thin tube
    this.leinen = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 4, 1, true), this.leinenStoff || (this.leinenStoff = new THREE.MeshLambertMaterial({ color: '#5a2a22' })), nh * GLIEDER); this.leinen.name = 'leinen'; this.leinen.frustumCulled = false; this.leinen.count = 0;
    this.netze = [...this.hundNetze, this.rattenNetz, this.leinen]; for (const m of this.netze) this.scene.add(m);
  }
  // something loud
  schreck(x, z, knurrt) { this.ratten.schreck(x, z); this.hunde.schreck(x, z, knurrt); }
  // leute: volk.leben.v; held: { x, z } or null; rechts: the camera's right { x, z }, so a voice comes from its side
  schritt(dt, leute, held, rechts = null) {
    this.uhr += dt; this.hunde.schritt(dt, leute, held); this.ratten.schritt(dt, held);
    for (const q of [this.hunde, this.ratten]) { for (const l of q.laute) tierLaut(this.klang, l, held, rechts); q.laute.length = 0; }
    for (const m of this.netze) m.count = 0;
    const nah = (x, z) => !held || Math.hypot(x - held.x, z - held.z) < this.sicht;
    for (const h of this.hunde.h) {
      if (!h.da || !nah(h.x, h.z)) continue;
      const i = h.nr % this.hundNetze.length, m = this.hundNetze[i], g = HUNDE_ARTEN[i].gross, y = this.boden(h.x, h.z), k = m.count++, geht = Math.min(1, h.v * 1.4);
      m.setMatrixAt(k, _m.compose(_p.set(h.x, y + Math.abs(Math.sin(h.phase)) * 0.012 * geht, h.z), _q.setFromEuler(_e.set(0, h.w, 0)), _s.setScalar(g)));
      m.geometry.attributes.aLauf.setXYZW(k, h.phase, 0.5 * geht, h.kopf * 0.95 + Math.sin(this.uhr * 9 + h.nr) * 0.05 * Math.max(0, h.kopf), h.wedel);
      m.geometry.attributes.aSitz.setX(k, h.sitz);
      const v = leute[h.halter]; if (!v || v.weg || v.fort) continue;
      // from the owner's hand to the collar, sagging
      _a.set(v.x + Math.cos(v.w) * (h.nr % 2 ? -0.24 : 0.24), this.boden(v.x, v.z) + 0.82, v.z - Math.sin(v.w) * (h.nr % 2 ? -0.24 : 0.24));
      _b.set(h.x + Math.sin(h.w) * 0.24 * g, y + (0.65 - h.sitz * 0.03 - Math.max(0, h.kopf) * 0.2) * g, h.z + Math.cos(h.w) * 0.24 * g);
      const durch = Math.max(0, 1.3 - _a.distanceTo(_b)) * 0.18;
      let vx = _a.x, vy = _a.y, vz = _a.z;
      for (let j = 1; j <= GLIEDER; j++) {
        const t = j / GLIEDER, x = _a.x + (_b.x - _a.x) * t, yy = _a.y + (_b.y - _a.y) * t - Math.sin(t * Math.PI) * durch, z = _a.z + (_b.z - _a.z) * t, l = Math.hypot(x - vx, yy - vy, z - vz) || 1e-3;
        this.leinen.setMatrixAt(this.leinen.count++, _m.compose(_p.set((x + vx) / 2, (yy + vy) / 2, (z + vz) / 2), _q.setFromUnitVectors(OBEN, _d.set((x - vx) / l, (yy - vy) / l, (z - vz) / l)), _s.set(1, l, 1)));
        vx = x; vy = yy; vz = z;
      }
    }
    for (const r of this.ratten.m) {
      if (!r.da || !nah(r.x, r.z)) continue;
      const m = this.rattenNetz, k = m.count++, sitzt = r.az === 'sitzt', nase = sitzt ? Math.max(0, Math.sin(this.uhr * 11 + k * 2)) * 0.008 : 0;
      m.setMatrixAt(k, _m.compose(_p.set(r.x, (r.heim.y ?? this.boden(r.x, r.z)) + nase, r.z), _q.setFromEuler(_e.set(0, r.w, 0)), _s.setScalar(RATTE_GROSS)));
      m.geometry.attributes.aLauf.setXYZW(k, this.uhr * (r.v > 3 ? 30 : 20) + k, r.v ? 0.7 : 0, 0, this.uhr * (r.v ? 14 : 2) + k); m.geometry.attributes.aSitz.setX(k, 0);
    }
    for (const m of this.netze) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; const g = m.geometry.attributes; if (g.aLauf) g.aLauf.needsUpdate = g.aSitz.needsUpdate = true; }
  }
}
