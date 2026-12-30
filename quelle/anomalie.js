// The anomaly over Ground Zero (Justin, Environment Review 30 Dec, section 11): what moves there. Pieces of buildings turn slowly over
// the city as a landmark, rubble rises, rifts pulse, the air bends, and close to the middle things weigh less than half. It changes
// with the story. The torn crossing itself, the hanging cars and the laboratory stand still in stadt_zero.js.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { bauStoff } from './brooklynstoff.js';

export const ANOMALIE = { x: 281, z: -295, r: 47, schwere: 0.42 };   // middle, reach of the light ground, weight in it
const N = 22, STEINE = 150, HOCH = 74, T = Math.PI * 2;
// what the story does to it: pieces in the air, how fast they turn, how wild (1: every piece for itself, 0: one ring in step), pulse
export const PHASEN = [null, { teile: 12, tempo: 0.018, wild: 1, puls: 0.5 }, { teile: N, tempo: 0.03, wild: 1, puls: 1 }, { teile: N, tempo: 0.045, wild: 0, puls: 0.8 }];
export const phaseVon = (w) => (w.fertig('schwerelos') ? 3 : w.fertig('ausnahme') ? 2 : w.fertig('sekunden') ? 1 : 0);
// how much a body weighs at a place: 1 outside, eased over the last metres so that nobody trips over the border
export const schwereBei = (x, z) => { const d = Math.hypot(x - ANOMALIE.x, z - ANOMALIE.z), t = Math.max(0, Math.min(1, (ANOMALIE.r - d) / 6)); return ANOMALIE.schwere + (1 - ANOMALIE.schwere) * (1 - t); };

const ERDE = F('#4a3a58'), V = F('#a344ff'), CREME = F('#ecd9c0');
// torn underside: from a rectangle down to a point
function unten(f, w, d, t, r) { const U = [[-1, -1], [0, -1.1], [1, -1], [1.1, 0], [1, 1], [0, 1.1], [-1, 1], [-1.1, 0]].map(([a, b]) => [a * w / 2 * (1 - r() * 0.2), b * d / 2 * (1 - r() * 0.2)]), M = U.map(([a, b]) => [a * 0.55, -t * (0.4 + r() * 0.25), b * 0.55]); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, a = [U[i][0], 0, U[i][1]], b = [U[j][0], 0, U[j][1]], m = [a[0] + b[0], -1, a[2] + b[2]], c = i % 3 ? ERDE : F('#6a5070'); f.dreieck(a, b, M[i], c, S.stein, m); f.dreieck(b, M[j], M[i], F('#5a4668'), S.stein, m); f.dreieck(M[i], M[j], [w * 0.05, -t, 0], i % 4 ? ERDE : V, i % 4 ? S.stein : S.leucht, m); } }
const STUECKE = [
  (f, r) => {   // the corner of a house, two and a half floors, one side open
    const c = F('#c4543c'), P = F('#17606a'); f.k(-5, 5, 0, 0.5, -4, 4, CREME, S.stein, '', 0.08); for (let e = 0; e < 3; e++) { const y = 0.5 + e * 3.4, b = e === 2 ? 1.6 : 5; f.k(-5, b, y, y + 1, 3.6, 4, c, S.ziegel); f.k(-5, b, y + 2.7, y + 3.4, 3.6, 4, c, S.ziegel); f.k(-5, -4.6, y, y + 3.4, -3.6 + e * 1.5, 3.6, c, S.ziegel); for (let u = -5; u < b - 1; u += 2.2) { f.k(u, u + 0.8, y + 1, y + 2.7, 3.6, 4, c, S.ziegel); f.k(u + 0.8, Math.min(b, u + 2.2), y + 0.9, y + 1.05, 3.55, 4.2, CREME, S.stein); if (u + 2.2 <= b) f.k(u + 0.85, u + 2.15, y + 1.05, y + 2.65, 3.72, 3.8, F(r() < 0.5 ? '#ffd394' : '#22344e'), r() < 0.5 ? S.leucht : S.glas); } f.k(-4.6, b - 0.4, y + 3.1, y + 3.4, -2.6 + e * 1.4, 3.6, F('#d9b49c'), S.holz); }
    f.k(-5.4, -1, 10.7, 11.3, 3.4, 4.6, P, S.putz, '', 0.1); unten(f, 11, 9, 7, r);
  },
  (f, r) => {   // a slab of street with its lamp and a hydrant
    f.k(-6, 6, -0.6, 0, -3, 3, F('#565a68'), S.stein); for (const z of [-0.2, 0.12]) f.k(-6, 6, 0, 0.03, z, z + 0.1, F('#ffc63e'), S.lack, 'u'); for (const s of [-1, 1]) f.k(-6, 6, -0.4, 0.16, s * 3 - 0.9, s * 3 + 0.9, F('#d2c0ab'), S.stein, '', 0.05); f.stab([2, 0.1, 3.3], [2, 5.4, 3.3], 0.16, F('#17606a'), S.metall); f.stab([2, 5.3, 3.3], [2, 5.5, 1.7], 0.12, F('#17606a'), S.metall); f.kugel(2, 5.3, 1.7, 0.3, 8, F('#ffe2b0'), S.leucht); f.k(-3.2, -2.8, 0.16, 0.9, 3, 3.4, F('#d8432f'), S.lack, 'u', 0.06); f.in(0, -0.6, 0, 0, () => unten(f, 12, 7.6, 5, r));
  },
  (f, r) => {   // a roof with its water tank and chimney
    const c = F('#d98b5c'); f.k(-4.5, 4.5, -2.6, 0, -4, 4, c, S.ziegel); f.k(-4.8, 4.8, -0.2, 0.5, -4.3, 4.3, CREME, S.stein, '', 0.08); f.k(-4.2, 4.2, 0.1, 0.55, -3.7, 3.7, F('#8d7484'), S.dach); for (const a of [-1, 1]) for (const b of [-1, 1]) f.stab([1.4 + a, 0.5, b], [1.4 + a, 2.8, b], 0.14, F('#33405a'), S.metall); f.zyl(1.4, 0, 2.8, 5.6, 1.6, 1.55, 14, F('#a86a3a'), S.holz, 'u'); f.zyl(1.4, 0, 5.6, 7, 1.8, 0.1, 14, F('#6f5138'), S.holz, 'u'); f.k(-3.4, -2.2, 0.5, 2.8, 1.4, 2.6, F('#a54a36'), S.ziegel); f.in(0, -2.6, 0, 0, () => unten(f, 9, 8, 6, r));
  },
];
// the brick pattern hangs in the world; on something that turns it would swim over the walls, so here it hangs on the piece itself
function stueckStoff() { const m = bauStoff(), alt = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { alt.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('vWP = ( modelMatrix * ortP ).xyz; vWN = normalize( mat3( modelMatrix ) * ortN );', 'vWP = position + vec3( 200.0, 30.0, -300.0 ); vWN = objectNormal;'); }; m.customProgramCacheKey = () => 'anomaliestueck'; return m; }

const RISS_F = `uniform float uT, uP; varying vec2 vU; float h( float x ) { return fract( sin( x * 91.7 ) * 437.5 ); }
  void main() { float y = vU.y * 2.0 - 1.0, z = vU.y * 11.0, m = mix( h( floor( z ) ), h( floor( z ) + 1.0 ), fract( z ) ) - 0.5, b = ( 1.0 - y * y ) * ( 0.2 + 0.07 * sin( uT * 2.1 + vU.y * 5.0 ) * uP ), d = abs( vU.x - 0.5 - m * 0.34 * ( 1.0 - abs( y ) ) );
    if ( d > b ) discard; float k = d / b; vec3 c = k > 0.8 ? vec3( 2.6, 1.6, 0.45 ) : k > 0.52 ? vec3( 0.62, 0.2, 1.25 ) : mix( vec3( 0.2, 0.06, 0.46 ), vec3( 1.1, 0.4, 1.7 ), smoothstep( 0.9, 1.0, sin( vU.y * 26.0 - uT * 3.0 + vU.x * 9.0 ) ) ); gl_FragColor = vec4( c * ( 0.85 + 0.25 * uP * sin( uT * 2.6 ) ), 1.0 ); }`;
const FELD_F = `uniform float uT, uP; varying vec3 vO; varying vec3 vN; varying vec3 vB;
  void main() { float f = pow( 1.0 - abs( dot( normalize( vN ), normalize( vB ) ) ), 2.6 ), w = sin( vO.y * 0.55 - uT * 1.3 + 2.4 * sin( atan( vO.z, vO.x ) * 3.0 + uT * 0.25 ) ), s = smoothstep( 0.86, 0.98, w ); float a = ( f * 0.34 + s * f * 0.5 ) * ( 0.7 + 0.3 * uP * sin( uT * 1.7 ) ) * smoothstep( 0.0, 5.0, vO.y ); gl_FragColor = vec4( mix( vec3( 0.55, 0.25, 1.0 ), vec3( 1.0, 0.8, 0.5 ), s * 0.6 ), a ); }`;
const BODEN_F = `uniform float uT, uP; varying vec2 vU;
  void main() { vec2 p = vU * 2.0 - 1.0; float r = length( p ); if ( r > 1.0 ) discard; float q = fract( uT * 0.16 ), k = r + 0.012 * sin( atan( p.y, p.x ) * 11.0 ), w = smoothstep( 0.035, 0.0, abs( k - q ) ) * ( 1.0 - q ) * uP + smoothstep( 0.02, 0.0, abs( k - 0.975 ) ) * 0.7; gl_FragColor = vec4( mix( vec3( 0.6, 0.25, 1.1 ), vec3( 1.5, 1.0, 0.45 ), step( 0.96, k ) ), w * 0.75 ); }`;
// where rifts stand in the air: x, y, z, height
const RISSE = [[250, 14, -298, 14], [303, 21, -272, 17], [266, 36, -328, 24], [298, 56, -302, 30], [258, 27, -264, 16]];

export class Anomalie {
  constructor(scene) {
    this.o = new THREE.Group(); this.o.name = 'anomalie'; this.o.visible = false; scene.add(this.o); this.t = 0; this.phase = 0; this.wild = 1; this.uhr = 0; this.u = { uT: { value: 0 }, uP: { value: 0.5 } }; this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3();
    const r = lcg(77), M = stueckStoff();
    this.formen = STUECKE.map((fn, i) => { const f = new Form(); fn(f, lcg(i * 7 + 3)); const n = Math.ceil((N - i) / STUECKE.length), m = new THREE.InstancedMesh(f.geometrie(), M, n); m.frustumCulled = false; this.o.add(m); return m; });
    this.teile = Array.from({ length: N }, (_, i) => ({ a: i / N * T + r() * 0.2, r: 40 + r() * 34, y: 132 + r() * 44, g: 0.8 + r() * 0.75, d: [r() * 6, r() * 6, r() * 6], v: 0.05 + r() * 0.09 }));
    this.steine = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.55, 0.8), new THREE.MeshStandardMaterial({ roughness: 0.9 }), STEINE); this.steine.frustumCulled = false; const C = ['#c4543c', '#d98b5c', '#d2c0ab', '#565a68', '#8d6bd0', '#2f8f90'].map((c) => new THREE.Color(c));
    this.st = Array.from({ length: STEINE }, (_, i) => { this.steine.setColorAt(i, C[i % 6]); return { a: r() * T, r: 7 + Math.sqrt(r()) * 34, p: r(), v: 0.012 + r() * 0.02, g: 0.16 + r() * r() * 0.85, d: r() * 6 }; }); this.o.add(this.steine);
    const netz = (g, fs, mehr, vs = 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }') => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vs, fragmentShader: fs, ...mehr })); this.o.add(m); return m; };
    this.risse = RISSE.map(([x, y, z, h]) => { const m = netz(new THREE.PlaneGeometry(h * 0.62, h), RISS_F, { side: THREE.DoubleSide }); m.position.set(x, y, z); return m; });
    const luft = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    this.feld = netz(new THREE.SphereGeometry(ANOMALIE.r, 40, 20, 0, T, 0, Math.PI / 2), FELD_F, { ...luft, side: THREE.DoubleSide }, 'varying vec3 vO, vN, vB; void main() { vO = position; vN = normalMatrix * normal; vec4 q = modelViewMatrix * vec4( position, 1.0 ); vB = q.xyz; gl_Position = projectionMatrix * q; }'); this.feld.position.set(ANOMALIE.x, 0, ANOMALIE.z);
    this.grund = netz(new THREE.PlaneGeometry(ANOMALIE.r * 2, ANOMALIE.r * 2).rotateX(-Math.PI / 2), BODEN_F, luft); this.grund.position.set(ANOMALIE.x, 0.24, ANOMALIE.z);
  }
  ordne() { this.phase = 3; }   // in the mission: they fall into step while you watch
  // k: the player; klang: sound; koerper: everybody who weighs something here
  schritt(dt, phase, k, klang, koerper = []) {
    this.phase = phase; this.o.visible = phase > 0; if (!phase) { this.leise(klang); return; } const P = PHASEN[phase]; this.t += dt; this.u.uT.value = this.t; this.u.uP.value = P.puls; this.wild += (P.wild - this.wild) * Math.min(1, dt * 0.35);
    const weit = Math.hypot(k.x - ANOMALIE.x, k.z - ANOMALIE.z), nah = weit < 190; this.dreh = (this.dreh || 0) + P.tempo * dt; this.steine.visible = this.feld.visible = this.grund.visible = nah; for (const m of this.risse) { m.visible = nah; m.rotation.y = Math.atan2(k.x - m.position.x, k.z - m.position.z); }
    if ((this.uhr -= dt) <= 0) { this.uhr = nah ? 0 : 0.05; this._teile(P); if (nah) this._steine(); }   // far away twenty steps a second are enough
    for (const g of [k, ...koerper]) { const s = schwereBei(g.x, g.z); g.schwere = s < 1 ? s : undefined; }
    this._ton(dt, weit, klang, P);
  }
  _teile(P) {
    const w = this.wild, L = this.formen; for (let i = 0; i < N; i++) { const q = this.teile[i], m = L[i % L.length], an = i < P.teile, a = i / N * T + (q.a - i / N * T) * w + this.dreh * T * 0.35; this.p.set(ANOMALIE.x + Math.cos(a) * (58 + (q.r - 58) * w), 150 + (q.y - 150) * w + Math.sin(this.t * 0.23 + q.d[0]) * 2.4 * (0.3 + w), ANOMALIE.z + Math.sin(a) * (58 + (q.r - 58) * w));
      this.e.set((q.d[0] + this.t * q.v * 0.6) * w, (q.d[1] + this.t * q.v) * w + (1 - w) * (Math.PI / 2 - a), (q.d[2] + this.t * q.v * 0.4) * w); this.q.setFromEuler(this.e); this.s.setScalar(an ? q.g + (1.15 - q.g) * (1 - w) : 0); m.setMatrixAt(i / L.length | 0, this.m4.compose(this.p, this.q, this.s)); }
    for (const m of L) m.instanceMatrix.needsUpdate = true;
  }
  _steine() {
    for (let i = 0; i < STEINE; i++) { const q = this.st[i], p = (q.p + this.t * q.v) % 1, a = q.a + p * 2.2, r = q.r * (1 - 0.35 * p); this.p.set(ANOMALIE.x + Math.cos(a) * r, 0.2 + p * p * HOCH, ANOMALIE.z + Math.sin(a) * r); this.e.set(q.d + this.t * 0.3, q.d * 2 + this.t * 0.2, 0); this.q.setFromEuler(this.e); this.s.setScalar(q.g * Math.min(1, p * 9, (1 - p) * 5)); this.steine.setMatrixAt(i, this.m4.compose(this.p, this.q, this.s)); }
    this.steine.instanceMatrix.needsUpdate = true;
  }
  // a deep breath in the ground, now and then something large that groans above
  _ton(dt, weit, klang, P) { const n = Math.max(0, 1 - weit / 120); klang._dauer('anomalieTon', 74 + 16 * Math.sin(this.t * 0.7), 3, 0.5 * n * n, n > 0, 'bandpass', 0.4); if (n <= 0) return; if ((this.ruf = (this.ruf ?? 3) - dt) <= 0 && klang.ctx) { this.ruf = 4 + Math.random() * 5; const h = 46 + Math.random() * 40; klang._ton('sine', h * 1.7, h, 2.8, 0.2 * n * P.puls); klang._ton('triangle', h * 6, h * 6.6, 2.2, 0.02 * n); } }
  leise(klang) { if (klang.anomalieTon) klang._dauer('anomalieTon', 74, 3, 0, false); }
}
