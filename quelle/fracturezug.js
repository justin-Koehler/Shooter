// FRACTURE: the subway train on Brooklyn's elevated railway – cars with roofs worth fighting on, one of them torn open, a train that comes
// the other way out of a rift, low bridges, and the world that tips over for the Impossible Line. Collision and pictures; the rules are in infinity_zug.js.
import * as THREE from 'three';
import { schraegerKasten } from './kollision.js';
import { S, F, Form, lcg } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';
import { zugdach } from './zugdach.js';
import { limousine } from './brooklynplatz.js';
import { Riss, stueck } from './fracturestuecke.js';

export const GLEIS = 7.95, DACH = 11.2, WAGEN = 12.6, LUECKE = 0.7, SCHRITT = WAGEN + LUECKE;   // rail height, roof, length of a car, gap
const { sin, cos, PI, min, max, abs, hypot } = Math, L = WAGEN / 2, B = 1.55, H = DACH - GLEIS, LOCH = [0.7, 4.1], BODEN = 1.15;
const klemm = (v, a, b) => max(a, min(b, v)), weich = (u) => u * u * (3 - 2 * u);
// what stands on the roofs: tall air conditioners as cover [u, v]; 'offen': the car with the torn roof
const KISTEN = [[[4.3, 0.6]], [[-3.4, 0.55], [2.6, -0.6]], [[-3.6, -0.55]], [[-3.4, 0.55], [2.6, -0.6]]];

function wagenForm(i, n, art) {
  const f = new Form(), r = lcg(31 + i * 17), SI = F('#c9d3dc'), offen = art === 'offen', rot = F(art === 'geist' ? '#7a3fd0' : '#d8432f'), y0 = 0.7;
  const dachteil = (a, b, l) => { f.k(a, b, H - 0.24, H, -B, B, F('#e4eaef'), S.lack, '', 0.06); if (l) f.in((a + b) / 2, 0, 0, 0, () => zugdach(f, (b - a) / 2, B, H, { nr: `92${10 + i * 7}`, art: i })); };
  if (offen) {   // roof torn open between LOCH: jagged plates bent up, one can drop into the car
    dachteil(-L, LOCH[0], true); dachteil(LOCH[1], L, false); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const u = LOCH[0] + 0.3 + k * 0.56, h = 0.12 + r() * 0.3; f.dreieck([u - 0.3, H, s * B], [u + 0.3, H, s * B], [u + (r() - 0.5) * 0.3, H + h, s * (B + 0.16)], F('#8d99a6'), S.metall, [0, 0, s]); f.dreieck([u - 0.3, H, s * B], [u + 0.3, H, s * B], [u, H + 0.02, s * (B - 0.28 - r() * 0.2)], F('#5a6580'), S.metall, [0, 1, 0]); }
    for (const [u, s] of [[LOCH[0], 1], [LOCH[1], -1]]) for (let k = 0; k < 6; k++) { const v = -1.3 + k * 0.52; f.dreieck([u, H, v - 0.27], [u, H, v + 0.27], [u + s * (0.25 + r() * 0.3), H + (k % 2 ? 0.26 : -0.35), v], F(k % 2 ? '#8d99a6' : '#5a6580'), S.metall, [s, 0.4, 0]); }
    // inside: warm light, benches, poles, a crate to climb out
    f.k(-L + 0.1, L - 0.1, BODEN - 0.12, BODEN, -B + 0.08, B - 0.08, F('#8a4a3e'), S.stoff, 'u'); f.quad([-L, H - 0.25, -B], [LOCH[0], H - 0.25, -B], [LOCH[0], H - 0.25, B], [-L, H - 0.25, B], F('#fbf0d8'), S.lack, [0, -1, 0]); for (const s of [-1, 1]) { f.k(LOCH[0] - 3.4, LOCH[1], BODEN, BODEN + 0.45, s * 1.42 - 0.24, s * 1.42 + 0.06, F('#ffb03a'), S.lack, '', 0.04); f.k(LOCH[0] - 3.4, LOCH[1], BODEN + 0.45, BODEN + 0.95, s * 1.5 - 0.05, s * 1.5 + 0.02, F('#ffb03a'), S.lack); f.k(-L + 0.4, LOCH[0] - 0.2, H - 0.3, H - 0.26, s * 0.45 - 0.1, s * 0.45 + 0.1, F('#fff0cc'), S.leucht); }
    for (const u of [LOCH[0] - 1.6, LOCH[0] + 1.2]) f.stab([u, BODEN, 0.55], [u, H - 0.3, 0.55], 0.05, F('#ffc63e'), S.metall); f.k(3.0, 4.0, BODEN, BODEN + 1.0, -0.6, 0.6, F('#3d5a8f'), S.lack, 'u', 0.05); f.k(2.98, 4.02, BODEN + 0.42, BODEN + 0.58, -0.62, 0.62, F('#ffc63e'), S.lack, 'uo');
    for (const [e, c] of [[-L + 0.04, '#f1e3c4'], [L - 0.04, '#f1e3c4']]) f.k(e - 0.02, e + 0.02, BODEN, H - 0.24, -B, B, F(c), S.lack);
  } else dachteil(-L, L, true);
  if (!offen) f.k(-L + 0.05, L - 0.05, y0, H - 0.24, -B + 0.12, B - 0.12, F('#1c2b44'), S.lack, 'ou');
  for (const s of [-1, 1]) {   // sides: panels between windows and doors, band, dirt streaks from the gutter
    f.in(0, 0, 0, s > 0 ? 0 : PI, () => {
      const O = []; for (let k = 0; k < 7; k++) { const x = -L + 1.1 + k * 1.74, t = k % 3 === 1; O.push(t ? [x - 0.6, x + 0.6, y0 + 0.12, 2.72] : [x - 0.6, x + 0.6, 1.55, 2.5]); }
      f.wand(L, y0, H, O, SI, S.lack, B, -L); O.forEach((o, k) => { const t = k % 3 === 1, an = r() < 0.75; for (const [a, b, c, d] of [[o[0] - 0.05, o[0], o[2], o[3]], [o[1], o[1] + 0.05, o[2], o[3]], [o[0], o[1], o[3], o[3] + 0.06]]) f.k(a, b, c, d, B, B + 0.035, F('#7d8a9a'), S.metall, 'h'); if (t) { f.k(o[0], o[1], o[2], o[3], B - 0.09, B - 0.05, F('#9fb0be'), S.metall, 'h'); for (const u of [-0.3, 0.3]) f.k((o[0] + o[1]) / 2 + u - 0.2, (o[0] + o[1]) / 2 + u + 0.2, 1.6, 2.5, B - 0.05, B - 0.04, F(an ? '#ffdf9a' : '#33506a'), an ? S.leucht : S.glas, 'h'); f.k((o[0] + o[1]) / 2 - 0.015, (o[0] + o[1]) / 2 + 0.015, o[2], o[3], B - 0.05, B - 0.03, F('#26345a'), S.lack, 'h'); } else if (!offen) f.quad([o[0], o[2], B - 0.1], [o[1], o[2], B - 0.1], [o[1], o[3], B - 0.1], [o[0], o[3], B - 0.1], F(an ? '#ffdf9a' : '#33506a'), an ? S.leucht : S.glas, [0, 0, 1]); });
      f.k(-L, L, 0.92, 1.24, B, B + 0.02, rot, S.lack, 'h'); f.k(-L, L, 1.27, 1.34, B, B + 0.024, F('#f2b233'), S.lack, 'h'); for (let k = 0; k < 16; k++) { const x = -L + 0.3 + r() * (WAGEN - 0.6), l = 0.25 + r() * 0.8; if (O.every((o) => x < o[0] - 0.08 || x > o[1] + 0.08)) f.quad([x - 0.025, H - 0.1 - l, B + 0.004], [x + 0.025, H - 0.1 - l, B + 0.004], [x + 0.04, H - 0.08, B + 0.004], [x - 0.04, H - 0.08, B + 0.004], F('#9099a6'), S.lack, [0, 0, 1]); }
    });
    for (const x of [-L + 2.2, L - 2.2]) { f.k(x - 1.2, x + 1.2, 0.02, 0.42, s * 0.95 - 0.12, s * 0.95 + 0.12, F('#1a2233'), S.metall); for (const u of [-0.7, 0.7]) f.mit(new THREE.Matrix4().makeRotationX(PI / 2).setPosition(x + u, 0.36, s * 1.08), () => f.zyl(0, 0, -0.07, 0.07, 0.36, 0.36, 12, F('#4a5670'), S.metall, 'ou')); }
  }
  if (i % 2) f.in(-1.2, 1.02, B + 0.03, 0, () => { });
  f.k(-L + 0.4, L - 0.4, 0.4, y0, -1.2, 1.2, F('#22304a'), S.metall); for (let k = 0; k < 4; k++) f.k(-3 + k * 1.7, -2 + k * 1.7, 0.12, 0.5, -0.9, 0.9, F(k % 2 ? '#2c3a56' : '#36435e'), S.metall, '', 0.04);
  for (const s of [-1, 1]) { f.k(s > 0 ? L - 0.01 : -L - 0.03, s > 0 ? L + 0.03 : -L + 0.01, y0, H - 0.1, -B, B, SI, S.lack); f.k(s > 0 ? L + 0.02 : -L - 0.06, s > 0 ? L + 0.06 : -L - 0.02, y0 + 0.1, 2.7, -0.42, 0.42, F('#2a3852'), S.lack); if ((s > 0 && i === n - 1) || (s < 0 && !i)) { for (const z of [-1.05, 1.05]) f.k(s > 0 ? L + 0.03 : -L - 0.08, s > 0 ? L + 0.08 : -L - 0.03, 0.9, 1.16, z - 0.17, z + 0.17, F(s > 0 ? '#fff1b8' : '#ff4a3a'), S.leucht); for (const z of [-0.95, 0.95]) f.k(s > 0 ? L + 0.02 : -L - 0.05, s > 0 ? L + 0.05 : -L - 0.02, 1.6, 2.6, z - 0.34, z + 0.34, F('#33506a'), S.glas); } }
  for (const [u, v] of art === 'geist' ? [] : KISTEN[i % 4]) {   // tall cooling units, cover for a body
    f.k(u - 0.95, u + 0.95, H, H + 0.95, v - 0.67, v + 0.67, F('#aab6c0'), S.lack, 'u', 0.05); f.zyl(u - 0.45, v, H + 0.95, H + 0.99, 0.4, 0.38, 14, F('#5a6580'), S.metall); f.zyl(u + 0.45, v, H + 0.95, H + 0.99, 0.4, 0.38, 14, F('#5a6580'), S.metall); for (const e of [-0.45, 0.45]) for (let k = 0; k < 4; k++) f.in(u + e, H + 0.995, v, k * 0.785, () => f.k(-0.36, 0.36, 0, 0.015, -0.03, 0.03, F('#dfe6ec'), S.metall, 'u'));
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) f.k(u - 0.8 + k * 0.24, u - 0.66 + k * 0.24, H + 0.15, H + 0.8, v + s * 0.675 - 0.006, v + s * 0.675 + 0.006, F('#3a4258'), S.metall, 'lruo'); f.k(u - 0.96, u + 0.96, H + 0.02, H + 0.1, v - 0.69, v + 0.69, F('#ffc63e'), S.lack, 'uo'); f.stab([u + 0.95, H + 0.3, v], [u + 1.7, H + 0.05, v * 0.4], 0.07, F('#3a4258'), S.lack);
  }
  return f.geometrie();
}
const formen = {}; const form = (i, n, art) => formen[`${i}${n}${art}`] || (formen[`${i}${n}${art}`] = wagenForm(i, n, art));
// solid parts of a car in its own space: [u, v, length, width, y0, y1]
function teile(i, art) {
  const K = art === 'geist' ? [] : KISTEN[i % 4].map(([u, v]) => [u, v, 1.9, 1.35, H, H + 0.95]); if (art !== 'offen') return [[0, 0, WAGEN + 0.2, 3.1, 0.4, H], ...K];
  const m = (LOCH[0] + LOCH[1]) / 2, l = LOCH[1] - LOCH[0]; return [[0, 0, WAGEN + 0.2, 3.1, 0.4, BODEN], [(-L + LOCH[0]) / 2, 0, L + LOCH[0], 3.1, H - 0.24, H], [(L + LOCH[1]) / 2, 0, L - LOCH[1] + 0.2, 3.1, H - 0.24, H], ...[-1, 1].map((s) => [m, s * 1.5, l + 0.2, 0.12, BODEN, H]), ...[-1, 1].map((s) => [(-L + LOCH[0]) / 2, s * 1.5, L + LOCH[0], 0.12, BODEN, H - 0.24]), [-L + 0.1, 0, 0.14, 3, BODEN, H], [LOCH[1] + 0.1, 0, 0.14, 3, BODEN, H], [3.5, 0, 1.0, 1.2, BODEN, BODEN + 1.0], ...K];
}

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
export class Bahn {
  // linie: the track (brooklynplan.js, moved sideways); s: metres along it of the train's middle; arten: kind of every car
  constructor(linie, s, arten, gruppe) {
    this.linie = linie; this.s = s; this.n = arten.length; this.hub = 0; this.gruppe = gruppe; this.wagen = arten.map((art, i) => { const netz = new THREE.Mesh(form(i, arten.length, art), (Bahn.stoff = Bahn.stoff || bauStoff())); netz.castShadow = netz.receiveShadow = true; gruppe.add(netz); const T = teile(i, art); return { netz, art, T, b: T.map(() => ({})), los: 0, v: 0, lage: null, da: true }; });
    this.balg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x2a3148, roughness: 0.9 }), max(1, (this.n - 1) * 8)); this.balg.frustumCulled = false; gruppe.add(this.balg); this.t = 0; this.stelle();
  }
  _aufLinie(s) { const P = this.linie; let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], u = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u }; }
  _lage(s) { const a = this._aufLinie(s - WAGEN * 0.36), b = this._aufLinie(s + WAGEN * 0.36); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, w: Math.atan2(b.z - a.z, b.x - a.x) }; }
  stelle(dt = 0) {
    this.t += dt; this.wagen.forEach((w, i) => {
      const s = this.s + (i - (this.n - 1) / 2) * SCHRITT + w.los, l = w.lage = this._lage(s), c = cos(l.w), z = sin(l.w); w.s = s; w.da = !this.von || (s > this.von && s < this.bis);
      w.netz.visible = w.da; w.netz.position.set(l.x, GLEIS + this.hub, l.z); w.netz.rotation.set(sin(this.t * 2.1 + i) * 0.004, -l.w, 0, 'YXZ');
      w.T.forEach(([u, v, a, b, y0, y1], k) => { Object.assign(w.b[k], schraegerKasten(l.x + u * c - v * z, l.z + u * z + v * c, a, b, l.w, GLEIS + y0 + this.hub, GLEIS + y1 + this.hub, { art: 'stahl' }), { aus: !w.da }); });
    });
    // bellows between the cars bend with the curve
    let n = 0; for (let i = 0; i + 1 < this.n; i++) { const a = this.wagen[i], b = this.wagen[i + 1]; if (!a.da || !b.da || abs(a.los - b.los) > 0.4) continue; const p = this.punkt(i, L, 0), q = this.punkt(i + 1, -L, 0); for (let k = 0; k < 7; k++) { const u = (k + 0.5) / 7; _m.compose(_p.set(p.x + (q.x - p.x) * u, GLEIS + 1.62 + this.hub, p.z + (q.z - p.z) * u), _q.setFromEuler(_e.set(0, -(a.lage.w + (b.lage.w - a.lage.w) * u), 0)), _s.set(0.07, k % 2 ? 2.05 : 1.9, k % 2 ? 1.15 : 1.0)); this.balg.setMatrixAt(n++, _m); } _m.compose(_p.set((p.x + q.x) / 2, GLEIS + 0.55 + this.hub, (p.z + q.z) / 2), _q, _s.set(LUECKE + 0.3, 0.16, 0.24)); this.balg.setMatrixAt(n++, _m); } this.balg.count = n; this.balg.instanceMatrix.needsUpdate = true;
  }
  punkt(i, u = 0, v = 0) { const l = this.wagen[i].lage, c = cos(l.w), s = sin(l.w); return { x: l.x + u * c - v * s, z: l.z + u * s + v * c, y: DACH + 0.02 + this.hub, w: l.w }; }
  innen(i, k) { const l = this.wagen[i].lage, c = cos(l.w), s = sin(l.w), x = k.x - l.x, z = k.z - l.z; return [x * c + z * s, -x * s + z * c]; }
  // the car under (or right below) a body
  unter(k) { if (k.y < GLEIS + 0.9 + this.hub || k.y > DACH + 4.5 + this.hub) return -1; for (let i = 0; i < this.n; i++) if (this.wagen[i].da) { const [u, v] = this.innen(i, k); if (abs(u) < L + 0.4 && abs(v) < 1.95) return i; } return -1; }
  kaesten() { return this.wagen.flatMap((w) => w.b); }
  weg() { for (const w of this.wagen) this.gruppe.remove(w.netz); this.gruppe.remove(this.balg); this.balg.dispose(); }
}
// moves the trains and takes along who stands on them. koerper: [{ k, dreh(angle), fest: [train, car], frei: flies beside it, not held on the roof }]
export function fahre(bahnen, dt, koerper) {
  const alt = bahnen.map((b) => b.wagen.map((w) => w.lage));
  for (const q of koerper) {   // who rides where, before anything moves
    if (q.fest) { q.auf = q.fest; continue; } let auf = null; bahnen.forEach((b, j) => { const i = b.unter(q.k); if (i >= 0) auf = [j, i]; });
    if (auf && (q.k.boden || !q.k.zug)) q.k.zug = auf; else if (!auf && q.k.boden) q.k.zug = null; q.auf = q.k.zug; if (q.auf && !(bahnen[q.auf[0]] && bahnen[q.auf[0]].wagen[q.auf[1]].da)) q.auf = q.k.zug = null;
  }
  for (const b of bahnen) { b.s += (b.v || 0) * dt; for (const w of b.wagen) w.los += w.v * dt; b.stelle(dt); }
  for (const { k, dreh, fest, frei, auf } of koerper) {
    if (!auf) continue; const [j, i] = auf, l = alt[j][i], n = bahnen[j].wagen[i].lage, hub = bahnen[j].hub, c = cos(l.w), s = sin(l.w), x = k.x - l.x, z = k.z - l.z; let u = x * c + z * s, v = -x * s + z * c;
    if (fest && !frei) { u = klemm(u, -L + 0.5, bahnen[j].wagen[i].art === 'offen' ? LOCH[0] - 0.5 : L - 0.5); v = klemm(v, -1.1, 1.1); if (k.y < DACH - 0.3 + hub || k.y > DACH + 6 + hub) { k.y = DACH + 0.05 + hub; k.vy = 0; } }
    const C = cos(n.w), Z = sin(n.w); k.x = n.x + u * C - v * Z; k.z = n.z + u * Z + v * C; if (dreh) dreh(n.w - l.w);
  }
}

// a low signal bridge across the track: bottom at roof + 1.3 m
let brueckenform = null; export const BRUECKE = 1.3;
export function bruecke(gruppe, p) {
  if (!brueckenform) { const f = new Form(), ST = F('#24548a'), y = H + BRUECKE; for (const v of [-2.35, 1.98]) f.k(-0.14, 0.14, 0, y + 0.75, v - 0.12, v + 0.12, ST, S.metall, '', 0.03); f.k(-0.22, 0.22, y, y + 0.62, -2.5, 2.1, ST, S.metall, '', 0.04); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = -2.3 + i * 0.48; f.quad([s * 0.226, y + 0.06, a], [s * 0.226, y + 0.06, a + 0.24], [s * 0.226, y + 0.36, a + 0.36], [s * 0.226, y + 0.36, a + 0.12], F(i % 2 ? '#ff5a3a' : '#ffc63e'), S.leucht, [s, 0, 0]); } for (const v of [-1.5, 1.1]) { f.k(-0.3, 0.3, y + 0.62, y + 1.0, v - 0.16, v + 0.16, F('#1a2233'), S.lack, '', 0.03); for (const s of [-1, 1]) f.kugel(s * 0.3, y + 0.81, v, 0.11, 8, F('#ff3b30'), S.leucht); } brueckenform = f.geometrie(); }
  const n = new THREE.Mesh(brueckenform, (Bahn.stoff = Bahn.stoff || bauStoff())); n.castShadow = true; n.position.set(p.x, GLEIS, p.z); n.rotation.y = -p.w; gruppe.add(n); return n;
}

// --- the Impossible Line: Brooklyn as one group that tips over around the train, a tower front under the wheels, tracks and cars in the sky
let turmform = null; const TURM = 26;
function turm() {
  if (turmform) return turmform; const f = new Form(), r = lcg(77), W = 17;
  f.mit(new THREE.Matrix4().makeRotationX(-PI / 2), () => { const O = []; for (let i = 0; i < 8; i++) for (const y of [-W + 1.5, -W + 5, -W + 8.5, 5.5, 9, 12.5]) O.push([-TURM / 2 + 0.7 + i * 3.25, -TURM / 2 + 2.6 + i * 3.25, y, y + 2.4]); f.wand(TURM / 2, -W, W, O, F('#3b4a86'), S.beton, 0, -TURM / 2); for (const o of O) { f.laibung(o, 0.35, F('#27316a'), S.beton); const a = r(); f.quad([o[0], o[2], -0.3], [o[1], o[2], -0.3], [o[1], o[3], -0.3], [o[0], o[3], -0.3], F(a < 0.45 ? '#ffd27a' : a < 0.6 ? '#5fe6ff' : '#22306a'), a < 0.6 ? S.leucht : S.glas); } });
  for (let i = 0; i < 8; i++) f.k(-TURM / 2 + i * 3.25 - 0.05, -TURM / 2 + i * 3.25 + 0.3, 0, 0.3, -W, W, F('#5a6bb0'), S.beton, 'u'); for (const z of [-W, W]) f.k(-TURM / 2, TURM / 2, -8, 0.2, z - 0.2, z + 0.2, F('#2e3b78'), S.beton);
  for (const v of [-8, 0, 8]) { for (let i = 0; i < 26; i++) f.k(-TURM / 2 + i + 0.2, -TURM / 2 + i + 0.55, 0.3, 0.5, v - 1.3, v + 1.3, F('#8c5a44'), S.holz, 'u'); for (const s of [-0.78, 0.78]) f.k(-TURM / 2, TURM / 2, 0.5, 0.62, v + s - 0.05, v + s + 0.05, F('#aab5c4'), S.metall, 'u'); for (const s of [-1, 1]) f.k(-TURM / 2, TURM / 2, 0.32, 0.36, v + s * 1.55 - 0.05, v + s * 1.55 + 0.05, F('#ffd36a'), S.leucht, 'u'); }
  return (turmform = f.geometrie());
}
const WELT = /^(brooklyn|himmelsriss|himmelsleben|wolken|autos|b_|leitlicht)/;
const SCHRAEG = 0.95;
export class Kippwelt {
  // p: the pivot { x, y, z, w } in the world, w: the direction the train looks
  constructor(scene, himmel, gruppe, p) {
    this.scene = scene; this.himmel = himmel; this.p = p; this.o = new THREE.Group(); this.fort = [];
    for (const c of [...scene.children]) { if (c === gruppe || !c.visible || c.isLight || c.isCamera) continue; if (WELT.test(c.name)) this.o.add(c); else if (c.isPoints) { c.visible = false; this.fort.push(c); } }
    scene.add(this.o); this.o.matrixAutoUpdate = false; this.lokal = new THREE.Group(); this.lokal.position.set(p.x, p.y, p.z); this.lokal.rotation.y = -p.w; gruppe.add(this.lokal); this.gruppe = gruppe;
    const st = Bahn.stoff = Bahn.stoff || bauStoff(); this.front = Array.from({ length: 9 }, () => { const n = new THREE.Mesh(turm(), st); n.receiveShadow = true; n.frustumCulled = true; this.lokal.add(n); return n; });
    this.flug = Array.from({ length: 12 }, (_, i) => { const n = new THREE.Mesh(i % 4 === 3 ? stueck('taxi') : i % 4 === 2 ? stueck('gleis') : form(i % 4, 4, i % 3 ? 'zu' : 'geist'), st), r = lcg(i * 91 + 3); this.lokal.add(n); return { n, u: -120 + i * 24, v: (i % 2 ? 1 : -1) * (19 + r() * 22), y: 5 + r() * 26, a: r() * 6, b: r() * 6, g: 4 + r() * 9 }; });
    this.weg0 = 0; this.stelle(0, 0, 0, 0);
  }
  // kipp: angle the world has turned (PI/2: up the wall, PI: head down); hoch: metres climbed; weg: metres driven; turm 1..0: the wall ends
  stelle(kipp, hoch, weg, t, turmda = 1) {
    const { p } = this, u = min(1, kipp / (PI / 2)), kopf = Math.max(0, kipp / (PI / 2) - 1), dreh = SCHRAEG * u * u * (1 - kopf), auf = new THREE.Vector3(0, 1, 0);
    // tipped over the train's nose and turned a little, so that the city hangs beside the train and not only behind it
    const q = new THREE.Quaternion().setFromAxisAngle(auf, dreh).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-sin(p.w), 0, cos(p.w)), -kipp)), f = new THREE.Vector3(cos(p.w), 0, sin(p.w)).applyAxisAngle(auf, dreh);
    // the pivot of the world lies at the foot of the wall; the train has gone "hoch" along it
    const M = new THREE.Matrix4().makeTranslation(p.x - f.x * hoch * u, p.y + kopf * hoch, p.z - f.z * hoch * u).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y0, -p.z)); this.o.matrix.copy(M); this.o.matrixWorldNeedsUpdate = true; if (this.himmel) this.himmel.quaternion.copy(q);
    this.front.forEach((n, i) => { const u = ((i * TURM - weg) % (9 * TURM) + 9 * TURM) % (9 * TURM) - 3 * TURM; n.position.set(u, -0.62 - (1 - turmda) * 46, 0); n.visible = turmda > 0.02; });
    for (const f of this.flug) { const u = ((f.u - weg * 0.55) % 288 + 288) % 288 - 120; f.n.position.set(u, f.y + sin(t * 0.7 + f.a) * 1.5, f.v); f.n.rotation.set(f.a + t * 0.12, f.b + t * 0.09, sin(t * 0.3 + f.a) * 0.6); }
  }
  weg() { this.o.matrix.identity(); this.o.updateMatrixWorld(true); for (const c of [...this.o.children]) { this.scene.add(c); c.updateMatrixWorld(true); } this.scene.remove(this.o); for (const c of this.fort) c.visible = true; if (this.himmel) this.himmel.quaternion.identity(); this.gruppe.remove(this.lokal); }
}
export { Riss, weich, klemm };
