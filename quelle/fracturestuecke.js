// What the fracture has torn out of Brooklyn: pieces of the city that float (platforms of the parkour, things in the sky),
// the rift that holds them up, and the golden broken rings. Built with the city's own Form and material (brooklynform.js).
// A platform's walkable top is flat at y = 0 and fills the size given in MASSE; everything else hangs below or stands at the edge.
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';
import { limousine } from './brooklynplatz.js';
import { zugdach } from './zugdach.js';
import { MASSE } from './infinity_raeume.js';

const { sin, cos, PI, min, max } = Math, ROST = '#8a4a35', STAHL = '#4a5a78', ASPHALT = '#565866', BETON = '#b9b0ad', ZIEGEL = '#b4523c', GOLD = '#ffd36a', VIOL = '#a24dff';

// broken edge: lumps of the same stuff all round, a little below the top
function bruchrand(f, w, d, h, r, farben, st) {
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + r() * 0.2, x = max(-w / 2, min(w / 2, cos(a) * w * 0.68)), z = max(-d / 2, min(d / 2, sin(a) * d * 0.68)), g = 0.25 + r() * 0.35; f.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r() * 0.8, r() * 3, r() * 0.8)).setPosition(x, -h * (0.35 + r() * 0.8), z), () => f.k(-g, g, -g * 0.7, g * 0.7, -g, g, F(farben[i % farben.length]), st, '', 0.05)); }
}
// golden cracks and violet light on the underside: the fracture holds it
function adern(f, w, d, y, r) { for (let i = 0; i < 5; i++) { let x = (r() - 0.5) * w * 0.3, z = (r() - 0.5) * d * 0.3; const a = i * 1.26 + r(); for (let j = 0; j < 3; j++) { const b = a + (r() - 0.5), l = 0.5 + r() * 0.5, u = max(-w / 2, min(w / 2, x + cos(b) * l)), v = max(-d / 2, min(d / 2, z + sin(b) * l)); f.stab([x, y, z], [u, y + 0.03, v], 0.06, F(j ? GOLD : VIOL), S.leucht); x = u; z = v; } } }
const stahlenden = (f, w, d, y, r, n = 6) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = (r() - 0.5) * d * 0.8, x = s * w / 2, l = 0.5 + r() * 0.9, q = [x + s * l * 0.6, y - 0.05 - r() * 0.1, z + (r() - 0.5) * 0.3]; f.stab([x - s * 0.4, y, z], q, 0.055, F(ROST), S.metall); f.stab(q, [q[0] + s * l * 0.35, q[1] - 0.3 - r() * 0.3, q[2]], 0.05, F(ROST), S.metall); } };
const traeger = (f, a, b, hoehe = 0.26) => { const m = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), l = m.length(), M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), m.normalize())).setPosition(...a); f.mit(M, () => { f.k(0, l, hoehe - 0.05, hoehe, -0.13, 0.13, F(STAHL), S.metall); f.k(0, l, 0, 0.05, -0.13, 0.13, F(STAHL), S.metall); f.k(0, l, 0.05, hoehe - 0.05, -0.03, 0.03, F(STAHL), S.metall); }); };

const BAU = {
  // concrete slab with steel beams sticking out
  beton(f, w, d, r) {
    f.k(-w / 2, w / 2, -0.38, 0, -d / 2, d / 2, F(BETON), S.beton, '', 0.05); bruchrand(f, w * 0.9, d * 0.9, 0.5, r, [BETON, '#9a918f', '#cfc6c0'], S.beton); stahlenden(f, w, d, -0.18, r, 9);
    traeger(f, [-w / 2 - 1.3, -0.72, -0.9], [w / 2 + 0.5, -0.68, -1.1]); traeger(f, [-w / 2 - 0.3, -0.7, 1.1], [w / 2 + 1.6, -0.82, 0.8]); for (const s of [-1, 1]) f.k(s * w * 0.32 - 0.06, s * w * 0.32 + 0.06, 0.002, 0.012, -d / 2 + 0.2, d / 2 - 0.2, F('#ffc63e'), S.lack, 'u');
  },
  // a brick front torn off and lying on its back: windows, sills and a cornice look at the sky
  fassade(f, w, d, r) {
    const L = [[-1.75, -0.65], [0.65, 1.75]].flatMap(([a, b]) => [[a, b, -1.6, -0.2], [a, b, 0.45, 1.75]]);
    f.mit(new THREE.Matrix4().makeRotationX(-PI / 2), () => { f.wand(w / 2, -d / 2, d / 2, L, F(ZIEGEL), S.ziegel, 0, -w / 2); for (const l of L) { f.laibung(l, 0.16, F('#8f3f30'), S.ziegel); f.quad([l[0], l[2], -0.1], [l[1], l[2], -0.1], [l[1], l[3], -0.1], [l[0], l[3], -0.1], F(r() < 0.5 ? '#ffd890' : '#7fb8d8'), r() < 0.5 ? S.leucht : S.lack); const m = (l[0] + l[1]) / 2, n = (l[2] + l[3]) / 2; f.k(m - 0.03, m + 0.03, l[2], l[3], -0.1, -0.03, F('#f1e4cc'), S.lack); f.k(l[0], l[1], n - 0.03, n + 0.03, -0.1, -0.03, F('#f1e4cc'), S.lack); f.k(l[0] - 0.08, l[1] + 0.08, l[2] - 0.1, l[2], 0, 0.05, F('#e4d3b8'), S.stein, 'h'); } });
    f.k(-w / 2, w / 2, -0.34, -0.17, -d / 2, d / 2, F('#8f3f30'), S.ziegel, 'o'); for (const s of [-1, 1]) f.k(s > 0 ? w / 2 - 0.02 : -w / 2, s > 0 ? w / 2 : -w / 2 + 0.02, -0.2, 0, -d / 2, d / 2, F(ZIEGEL), S.ziegel); f.k(-w / 2 - 0.1, w / 2 + 0.1, -0.3, 0.1, -d / 2 - 0.28, -d / 2, F('#e4d3b8'), S.stein, '', 0.04); bruchrand(f, w * 0.95, d * 0.9, 0.5, r, [ZIEGEL, '#9a4433', '#c66a4c'], S.ziegel);
    f.stab([w / 2 - 0.3, -0.2, d / 2], [w / 2 + 0.2, -1.6, d / 2 + 0.4], 0.09, F(STAHL), S.metall);
  },
  // two taxis on their backs, wedged into each other: one stands on the floor of the cars
  taxis(f, w, d, r) {
    for (const s of [-1, 1]) f.in(0, 0, s * 1.02, s > 0 ? 0 : PI, () => f.mit(new THREE.Matrix4().makeRotationX(PI).setPosition(0, 0.36, 0), () => limousine(f, '#f2b70a', true)));
    f.k(-w / 2 + 0.1, w / 2 - 0.1, -0.16, 0, -d / 2 + 0.1, d / 2 - 0.1, F('#3a4258'), S.metall, 'u', 0.03); for (const s of [-1, 1]) { f.stab([-w / 2 + 0.3, 0.03, s * 0.8], [w / 2 - 0.3, 0.03, s * 1.05], 0.09, F(ROST), S.metall); f.k(-0.5, 0.5, 0.0, 0.05, s * 1.2 - 0.25, s * 1.2 + 0.25, F('#8d99a6'), S.metall, 'u'); }
  },
  taxi(f) { f.in(0, -0.8, 0, 0, () => limousine(f, '#f2b70a', true)); },
  // a piece of the elevated railway, its ends bent and hanging
  gleis(f, w, d, r) {
    for (let i = 0; i < 9; i++) { const x = -w / 2 + 0.25 + i * (w - 0.5) / 8; f.k(x - 0.17, x + 0.17, -0.2, 0, -d / 2 + r() * 0.3, d / 2 - r() * 0.3, F(i % 3 ? '#7a5540' : '#8c6449'), S.holz, '', 0.02); }
    f.k(-w / 2, w / 2, -0.26, -0.18, -d / 2 + 0.3, d / 2 - 0.3, F('#2c3a52'), S.metall); for (const z of [-0.78, 0.78]) { f.k(-w / 2 - 0.1, w / 2 + 0.1, 0, 0.1, z - 0.05, z + 0.05, F('#aab5c4'), S.metall, 'u'); for (const s of [-1, 1]) { const a = [s * (w / 2 + 0.1), 0.05, z], b = [s * (w / 2 + 1.0), 0.18 + s * 0.12, z + 0.2 * s], c = [s * (w / 2 + 1.7), 0.7 + r() * 0.5, z + 0.7 * s]; f.stab(a, b, 0.1, F('#aab5c4'), S.metall); f.stab(b, c, 0.1, F('#aab5c4'), S.metall); } }
    for (const z of [-d / 2 + 0.35, d / 2 - 0.35]) { traeger(f, [-w / 2 - 0.5, -0.8, z], [w / 2 + 0.7, -0.7, z], 0.5); for (let i = 0; i < 5; i++) f.stab([-w / 2 + i, -0.75, z], [-w / 2 + i + 0.6, -1.5, z * 0.4], 0.09, F(STAHL), S.metall); }
  },
  // the landing of a fire escape with a bit of wall, a broken rail and the ladder dangling
  treppe(f, w, d, r) {
    const E = F('#2f3d55'); f.k(-w / 2, w / 2, -0.14, -0.03, -d / 2, d / 2, F('#3f4f6a'), S.metall); for (let i = 0; i < 17; i++) { const z = -d / 2 + 0.12 + i * (d - 0.24) / 16; f.k(-w / 2, w / 2, -0.03, 0, z - 0.045, z + 0.045, F('#6b7c98'), S.metall, 'u'); } for (const s of [-1, 1]) f.k(s * w / 2 - 0.06, s * w / 2 + 0.06, -0.2, 0.02, -d / 2, d / 2, E, S.metall);
    for (let i = 0; i < 7; i++) { const x = -w / 2 + i * w / 6; if (i !== 3) f.stab([x, 0, d / 2], [x + (i > 3 ? 0.18 : 0), 0.42 - (i > 3 ? 0.1 : 0), d / 2 + (i > 3 ? 0.3 : 0)], 0.045, E, S.metall); } f.stab([-w / 2, 0.42, d / 2], [-0.3, 0.42, d / 2], 0.055, E, S.metall); f.stab([0.7, 0.36, d / 2 + 0.2], [w / 2 + 0.5, 0.2, d / 2 + 0.6], 0.055, E, S.metall);
    f.k(-w / 2 - 0.2, w / 2 + 0.2, -2.3, -0.16, -d / 2 - 0.1, -d / 2 + 0.45, F(ZIEGEL), S.ziegel, '', 0.03); bruchrand(f, w, 0.5, 2.2, r, [ZIEGEL, '#9a4433'], S.ziegel); for (const s of [-1, 1]) f.stab([s * 1.4, -0.15, d / 2 - 0.3], [s * 1.4, -1.7, -d / 2 + 0.4], 0.07, E, S.metall);
    for (const s of [-0.22, 0.22]) f.stab([1.1 + s, -0.1, d / 2 - 0.4], [1.5 + s, -3.2, d / 2 + 0.3], 0.05, F('#ffb03a'), S.metall); for (let i = 0; i < 8; i++) { const t = i / 8; f.stab([0.88 + t * 0.4, -0.3 - t * 2.8, d / 2 - 0.35 + t * 0.6], [1.32 + t * 0.4, -0.3 - t * 2.8, d / 2 - 0.35 + t * 0.6], 0.035, F('#ffb03a'), S.metall); }
  },
  // a broken billboard, picture up
  tafel(f, w, d, r) {
    f.k(-w / 2, w / 2, -0.12, 0, -d / 2, d / 2, F('#26345a'), S.metall); const q = (x0, x1, z0, z1, c, y = 0.006, st = S.lack) => f.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], F(c), st, [0, 1, 0]); q(-w / 2 + 0.12, w / 2 - 0.12, -d / 2 + 0.12, d / 2 - 0.12, '#1fa7a0');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, b = a + 0.26, R = 1.7; f.dreieck([0.6, 0.012, 0.1], [0.6 + cos(b) * R, 0.012, 0.1 + sin(b) * R], [0.6 + cos(a) * R, 0.012, 0.1 + sin(a) * R], F('#ffc63e'), S.lack, [0, 1, 0]); } for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, b = (i + 1) / 20 * 2 * PI; f.dreieck([0.6, 0.02, 0.1], [0.6 + cos(b) * 0.95, 0.02, 0.1 + sin(b) * 0.95], [0.6 + cos(a) * 0.95, 0.02, 0.1 + sin(a) * 0.95], F('#ff5a4a'), S.lack, [0, 1, 0]); }
    q(-2.15, -0.95, -1.2, -0.8, '#fff3dc', 0.014); q(-2.15, -1.2, -0.6, -0.35, '#fff3dc', 0.014); q(-2.15, -1.05, 0.9, 1.35, '#ff5a4a', 0.014); for (const s of [-1, 1]) f.k(-w / 2 - 0.05, w / 2 + 0.05, -0.12, 0.05, s * d / 2 - 0.06, s * d / 2 + 0.06, F('#e8edf4'), S.metall); for (let i = 0; i < 4; i++) { const x = -1.8 + i * 1.2; f.stab([x, -0.05, d / 2], [x, 0.25, d / 2 + 0.7], 0.05, F('#26345a'), S.metall); f.kugel(x, 0.25, d / 2 + 0.75, 0.13, 8, F(i === 2 ? '#26345a' : '#fff1b8'), i === 2 ? S.lack : S.leucht); }
    for (const x of [-1.7, 0, 1.7]) { traeger(f, [x, -0.45, -d / 2 - 0.3], [x, -0.45, d / 2 + (x ? 0.2 : 1.1)], 0.3); f.stab([x, -0.3, -1], [x + 0.5, -2.1, -1.4], 0.12, F(STAHL), S.metall); }
  },
  // the top of a house upside down: one stands on the floor of its last storey, the roof with its water tank hangs below
  haus(f, w, d, r) {
    f.k(-w / 2, w / 2, -0.3, 0, -d / 2, d / 2, F('#a5744e'), S.holz); for (let i = 0; i < 9; i++) f.k(-w / 2, w / 2, 0, 0.012, -d / 2 + i * d / 9 + 0.02, -d / 2 + (i + 1) * d / 9 - 0.03, F(i % 2 ? '#b98359' : '#9c6b47'), S.holz, 'u'); const h = -3.3;
    for (const [a, l] of [[0, w], [PI / 2, d], [PI, w], [-PI / 2, d]]) f.in(0, 0, 0, a, () => f.in(0, 0, (l === w ? d : w) / 2, 0, () => { const B = l / 2, L = [[-B + 0.7, -B + 1.6, -2.3, -0.8], [B - 1.6, B - 0.7, -2.3, -0.8]]; f.wand(B, h, 0, L, F(ZIEGEL), S.ziegel, 0, -B); for (const q of L) { f.laibung(q, 0.2, F('#8f3f30'), S.ziegel); f.quad([q[0], q[2], -0.15], [q[1], q[2], -0.15], [q[1], q[3], -0.15], [q[0], q[3], -0.15], F(r() < 0.6 ? '#ffd890' : '#33456b'), r() < 0.6 ? S.leucht : S.lack); f.k(q[0] - 0.08, q[1] + 0.08, q[3], q[3] + 0.1, 0, 0.07, F('#e4d3b8'), S.stein, 'h'); } f.k(-B - 0.12, B + 0.12, h - 0.1, h + 0.28, 0, 0.16, F('#e4d3b8'), S.stein, 'h'); }));
    f.k(-w / 2, w / 2, h - 0.12, h, -d / 2, d / 2, F('#5b5f78'), S.dach); for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) f.stab([x, h - 0.1, z], [x * 1.1, h - 1.1, z * 1.1], 0.1, F(STAHL), S.metall); f.zyl(0, 0, h - 2.7, h - 1.1, 0.85, 0.85, 14, F('#9a6a48'), S.holz, 'ou'); f.zyl(0, 0, h - 3.4, h - 2.7, 0.05, 0.95, 14, F('#4a5a78'), S.metall);
  },
  // the end of a subway car, one stands on its roof
  waggon(f, w, d, r) {
    const l = w / 2, b = d / 2, H = F('#c9d3dc'); f.k(-l, l, -2.7, 0, -b, b, H, S.lack, 'u', 0.08); zugdach(f, l, b, 0, { nr: '2704', art: 2 }); for (const s of [-1, 1]) { f.k(-l, l, -2.25, -1.95, s * b - 0.02, s * b + 0.02, F('#d8432f'), S.lack); for (let i = 0; i < 5; i++) { const x = -l + 0.9 + i * 1.65, t = i % 2; f.k(x - 0.55, x + 0.55, t ? -2.5 : -1.7, -0.6, s * b - 0.03, s * b + 0.03, F(t ? '#9fb0be' : '#22304a'), t ? S.metall : S.lack); if (!t && r() < 0.7) f.k(x - 0.45, x + 0.45, -1.6, -0.7, s * b - 0.04, s * b + 0.04, F('#ffdf9a'), S.leucht); } }
    f.k(-l + 0.3, l - 0.3, -3.05, -2.7, -b + 0.3, b - 0.3, F('#22304a'), S.metall); for (const x of [-l + 1.6, l - 1.8]) for (const s of [-1, 1]) for (const u of [-0.55, 0.55]) f.mit(new THREE.Matrix4().makeRotationX(PI / 2).setPosition(x + u, -3.05, s * 0.95), () => f.zyl(0, 0, -0.08, 0.08, 0.4, 0.4, 12, F('#3a4258'), S.metall, 'ou'));
    f.k(l, l + 0.02, -2.5, -0.3, -1, 1, F('#151b2b'), S.lack); for (let i = 0; i < 6; i++) f.stab([l, -0.4 - i * 0.4, (r() - 0.5) * 2.4], [l + 0.4 + r() * 0.8, -0.5 - i * 0.42, (r() - 0.5) * 2.8], 0.07, H, S.metall);
  },
};
// geometry of a piece, once per kind
const fertig = {};
export function stueck(art) {
  if (fertig[art]) return fertig[art]; const f = new Form(), [w, d] = MASSE[art], r = lcg(art.length * 97 + art.charCodeAt(0)); BAU[art](f, w, d, r); if (art !== 'taxi') adern(f, w, d, art === 'haus' ? 0.02 : art === 'waggon' ? 0.03 : -0.46, r); return (fertig[art] = f.geometrie());
}

// --- the rift: a jagged tear in the air, violet depth with stars, golden broken rim
const TIEFE = `varying vec2 v; uniform float t; uniform float a; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float r=length(v),w=atan(v.y,v.x);float s=n(vec2(w*2.+r*5.-t*.9,r*6.-t*1.6))*.6+n(vec2(w*5.-t*.5,r*13.-t*2.4))*.4;
 vec3 c=mix(vec3(.10,.03,.26),vec3(.55,.18,1.),smoothstep(.3,.75,s));c=mix(c,vec3(1.,.55,.95),smoothstep(.72,.9,s)*.8);c+=vec3(1.,.85,.5)*smoothstep(.75,1.,r)*.55;
 vec2 q=v*18.;float st=step(.965,h(floor(q)))*smoothstep(.45,.1,length(fract(q)-.5));c+=st*(.6+.4*sin(t*5.+h(floor(q))*40.));gl_FragColor=vec4(c,a);}`;
export const tiefe = (a = 1) => new THREE.ShaderMaterial({ transparent: a < 1, depthWrite: a >= 1, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: a } }, vertexShader: 'varying vec2 v; void main(){v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: TIEFE });
const gold = new THREE.MeshBasicMaterial({ color: 0xffcf5a, toneMapped: false, side: THREE.DoubleSide }), hell = new THREE.MeshBasicMaterial({ color: 0xfff0b8, toneMapped: false }), lila = new THREE.MeshBasicMaterial({ color: 0xb05cff, toneMapped: false });
export class Riss {   // unit size: radius 1; scale it. schritt(t) keeps it alive
  constructor(saat = 1, a = 1) {
    const r = lcg(saat * 7919), n = 22, P = Array.from({ length: n }, (_, i) => { const w = i / n * 2 * PI, q = (i % 2 ? 0.78 : 1) * (0.86 + r() * 0.2); return [cos(w) * q, sin(w) * q]; }), o = this.o = new THREE.Group(); this.m = tiefe(a);
    o.add(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(P.map((p) => new THREE.Vector2(...p)))), this.m)); const V = []; P.forEach((p, i) => { const q = P[(i + 1) % n], k = 1.05 + (i % 3) * 0.03; V.push(p[0], p[1], 0.01, q[0], q[1], 0.01, q[0] * k, q[1] * k, 0.01, p[0], p[1], 0.01, q[0] * k, q[1] * k, 0.01, p[0] * k, p[1] * k, 0.01); if (i % 2 === 0) { const l = 1.2 + r() * 0.4, d = 0.02, w = i / n * 2 * PI; V.push(p[0], p[1], 0.01, cos(w + d) * 1.06, sin(w + d) * 1.06, 0.01, cos(w + 0.08) * l, sin(w + 0.08) * l, 0.01); } });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); o.add(new THREE.Mesh(G, gold));
    this.s = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.05, 0), gold, 26); this.w = Array.from({ length: 26 }, () => [r() * 2 * PI, 1.08 + r() * 0.45, r() * 6, 0.5 + r() * 1.2]); this.s.frustumCulled = false; o.add(this.s); this.schritt(0);
  }
  schritt(t) { this.m.uniforms.t.value = t; this.w.forEach(([w, q, p, g], i) => { const a = w + t * 0.12; _m.compose(_p.set(cos(a) * q, sin(a) * q, sin(t + p) * 0.12), _q.setFromEuler(_e.set(t * 0.6 + p, p, t * 0.4)), _s.setScalar(g)); this.s.setMatrixAt(i, _m); }); this.s.instanceMatrix.needsUpdate = true; }
}
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();

// --- golden broken ring of the parkour: an open circle in pieces, cracks, violet energy; jumping through shatters it
export class Bruchring {
  constructor(scene) {
    const o = this.o = new THREE.Group(), R = 1.75; this.t = 0; this.teile = []; for (const [a, l, d] of [[0.25, 1.15, 0.13], [1.55, 0.75, 0.1], [2.5, 1.0, 0.13], [3.75, 0.55, 0.09], [4.55, 1.05, 0.12]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, d, 4, 14, l), gold); m.rotation.z = a; o.add(m); this.teile.push([m, a]); const i = new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, d * 0.45, 4, 14, l * 1.12), hell); i.rotation.z = a - 0.05; i.position.z = 0.09; o.add(i); }
    this.m = tiefe(0.55); const F0 = new THREE.Mesh(new THREE.CircleGeometry(1, 40), this.m); F0.scale.setScalar(1.66); o.add(F0); const V = []; for (let i = 0; i < 9; i++) { let w = i * 0.7 + 0.2, r = R; for (let j = 0; j < 3; j++) { const x = cos(w) * r, y = sin(w) * r; w += (j % 2 ? -1 : 1) * 0.16; r -= 0.2 + (i % 3) * 0.08; const u = cos(w) * r, v = sin(w) * r, b = 0.035 - j * 0.01; V.push(x - y * b, y + x * b, 0.03, x + y * b, y - x * b, 0.03, u, v, 0.03); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); o.add(new THREE.Mesh(G, gold));
    this.s = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.11, 0), gold, 18); this.s.frustumCulled = false; o.add(this.s); o.visible = false; scene.add(o);
    this.licht = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.14, 0), hell, 70); this.licht.frustumCulled = false; this.licht.count = 0; scene.add(this.licht); this.fl = [];
  }
  zeige(q, richtung = 0) { this.o.visible = !!q; if (q) { this.o.position.set(q.x, (q.y || 0) + 1.75, q.z); this.o.rotation.y = richtung; this.t = 0; } }
  bricht(r = Math.random) { if (!this.o.visible) return; const c = cos(this.o.rotation.y), s = sin(this.o.rotation.y), p = this.o.position; this.fl = Array.from({ length: 70 }, (_, i) => { const w = i / 70 * 2 * PI, q = 1.2 + r() * 0.6, u = cos(w) * q, v = sin(w) * q, n = 3 + r() * 6, f = (r() - 0.5) * 9; return { x: p.x + u * c, y: p.y + v, z: p.z - u * s, vx: cos(w) * n * c + s * f, vy: sin(w) * n + 2, vz: -cos(w) * n * s + c * f, l: 0.6 + r() * 0.5, a: r() * 9 }; }); this.o.visible = false; }
  schritt(dt) {
    this.t += dt; if (this.o.visible) { const a = min(1, this.t * 3), t = this.t; this.o.scale.setScalar(a * (1 + sin(t * 2.4) * 0.02)); this.m.uniforms.t.value = t; this.teile.forEach(([m, w], i) => { m.position.set(cos(w + 0.5) * sin(t * 1.3 + i * 2) * 0.06, sin(w + 0.5) * sin(t * 1.3 + i * 2) * 0.06, sin(t + i) * 0.05); });
      for (let i = 0; i < 18; i++) { const w = i / 18 * 2 * PI + t * (i % 2 ? 0.35 : -0.25), q = 1.95 + (i * 7 % 5) * 0.09; this.s.setMatrixAt(i, _m.compose(_p.set(cos(w) * q, sin(w) * q, sin(t * 1.6 + i) * 0.2), _q.setFromEuler(_e.set(t + i, i, t * 0.7)), _s.setScalar(0.5 + i % 4 * 0.3))); } this.s.instanceMatrix.needsUpdate = true; }
    if (!this.fl.length) { this.licht.count = 0; return; } this.fl = this.fl.filter((q) => (q.l -= dt) > 0); this.fl.forEach((q, i) => { q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; this.licht.setMatrixAt(i, _m.compose(_p.set(q.x, q.y, q.z), _q.setFromEuler(_e.set(q.a + q.l * 9, q.a, q.l * 7)), _s.setScalar(min(1, q.l * 2.2)))); }); this.licht.count = this.fl.length; this.licht.instanceMatrix.needsUpdate = true;
  }
}
