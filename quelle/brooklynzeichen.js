// What makes Brooklyn PANTHEON: the Atlas monument, the train frozen in its fall into the rift, and small places where the
// rules no longer hold. Moving parts are few and cheap; schritt() runs them.
import * as THREE from 'three';
import { S, F, Form, lcg } from './brooklynform.js';
import { BORD, BRUNNEN, HB, bahnlinie, mitte, ZEICHEN_B } from './brooklynplan.js';
import { wagen } from './brooklyngeschichte.js';
import { flaechenrisse, rissPuls } from './goldriss.js';
import { KARTE } from './stadtplan.js';

const GOLD = '#ffb832', NAVY = '#283d54', EISEN = '#23262b';
const netz = (f, stoff, name, schatten = true) => { const m = new THREE.Mesh(f.geometrie(), stoff); m.name = name; m.castShadow = schatten; m.receiveShadow = true; return m; };

// gold ring round the origin, square in section, with engraved marks: every eleventh one is missing
function ring(R, b, t) {
  const f = new Form(), n = 48, p = (w, r, y) => [Math.cos(w) * r, y, Math.sin(w) * r]; for (let i = 0; i < n; i++) { const u = i / n * 6.2832, v = (i + 1) / n * 6.2832, m = (u + v) / 2, o = [Math.cos(m), 0, Math.sin(m)], hell = F(GOLD, 1.3); f.quad(p(u, R + t, -b), p(v, R + t, -b), p(v, R + t, b), p(u, R + t, b), F(GOLD), S.lack, o); f.quad(p(u, R - t, -b), p(v, R - t, -b), p(v, R - t, b), p(u, R - t, b), F(GOLD, 0.8), S.lack, o.map((q) => -q)); for (const s of [-1, 1]) { f.quad(p(u, R - t, s * b), p(v, R - t, s * b), p(v, R + t * 0.7, s * b), p(u, R + t * 0.7, s * b), F(GOLD), S.lack, [0, s, 0]); f.quad(p(u, R + t * 0.7, s * b), p(v, R + t * 0.7, s * b), p(v, R + t, s * b * 0.7), p(u, R + t, s * b * 0.7), hell, S.lack, [o[0], s, o[2]]); } }
  for (let i = 0; i < 44; i++) { if (i % 11 === 0) continue; const a = i / 44 * 6.2832; f.in(Math.cos(a) * (R + t), 0, Math.sin(a) * (R + t), -a, () => { const h = i % 4 ? b * 0.4 : b * 0.72; f.k(-0.004, 0.012, -h, h, -0.018, 0.018, F('#7a4a1c'), S.lack, 'l'); if (i % 4 === 2) f.k(-0.004, 0.012, -0.02, 0.02, -0.07, 0.07, F('#7a4a1c'), S.lack, 'l'); }); }
  return f;
}
export function baueAtlas(zelle, bilder) {   // the parts that stand still
  const [x, z, a] = BRUNNEN, f = zelle(x, z), MARMOR = F('#2c2a3c'), HELL = F('#464258'), st = F('#d6c7ae');
  const achteck = (y0, y1, R, c, s, fase = 0.05) => { const p = (i, q, y) => { const w = (i + 0.5) * Math.PI / 8, k = q / Math.cos(Math.PI / 16); return [x + Math.cos(w) * k, y, z + Math.sin(w) * k]; }; for (let i = 0; i < 16; i++) { const w = (i + 1) * Math.PI / 8, n = [Math.cos(w), 0, Math.sin(w)]; f.quad(p(i, R, y0), p(i + 1, R, y0), p(i + 1, R, y1 - fase), p(i, R, y1 - fase), c, s, n); f.quad(p(i, R, y1 - fase), p(i + 1, R, y1 - fase), p(i + 1, R - fase, y1), p(i, R - fase, y1), c.map((q) => q * 1.5 + 0.02), s, [n[0], 1, n[2]]); f.dreieck([x, y1, z], p(i, R - fase, y1), p(i + 1, R - fase, y1), c, s, [0, 1, 0]); } };
  // round bench: stone foot, wooden slats, gold studs
  const p = (w, r, y) => [x + Math.cos(w) * r, y, z + Math.sin(w) * r]; achteck(BORD, BORD + 0.1, a + 0.5, F('#a89a86'), S.stein, 0.03);
  for (let i = 0; i < 32; i++) { const u = i / 32 * 6.2832, v = (i + 1) / 32 * 6.2832, m = (u + v) / 2, o = [Math.cos(m), 0, Math.sin(m)]; f.quad(p(u, a - 0.05, BORD), p(v, a - 0.05, BORD), p(v, a - 0.05, BORD + 0.5), p(u, a - 0.05, BORD + 0.5), st, S.stein, o); f.quad(p(u, a - 0.6, BORD), p(v, a - 0.6, BORD), p(v, a - 0.6, BORD + 0.5), p(u, a - 0.6, BORD + 0.5), st, S.stein, o.map((q) => -q)); for (let j = 0; j < 3; j++) { const r0 = a - 0.66 + j * 0.25, r1 = r0 + 0.21; f.quad(p(u + 0.008, r0, BORD + 0.6), p(v - 0.008, r0, BORD + 0.6), p(v - 0.008, r1, BORD + 0.6), p(u + 0.008, r1, BORD + 0.6), F('#a9693f', 0.9 + (i * 7 % 4) * 0.07), S.stoff, [0, 1, 0]); f.quad(p(u, r1, BORD + 0.5), p(v, r1, BORD + 0.5), p(v, r1, BORD + 0.6), p(u, r1, BORD + 0.6), F('#c98a55'), S.stoff, o); f.quad(p(u, r0, BORD + 0.5), p(v, r0, BORD + 0.5), p(v, r0, BORD + 0.6), p(u, r0, BORD + 0.6), F('#7a4a30'), S.stoff, o.map((q) => -q)); } }
  achteck(BORD + 0.1, BORD + 0.42, 1.75, MARMOR, S.stein); achteck(BORD + 0.42, BORD + 0.74, 1.35, HELL, S.stein); achteck(BORD + 0.74, BORD + 1.62, 0.82, MARMOR, S.stein, 0.08); achteck(BORD + 1.62, BORD + 1.74, 0.94, F(GOLD, 0.8), S.metall, 0.04); f.zyl(x, z, BORD + 1.74, BORD + 2.02, 0.4, 0.12, 16, F(GOLD), S.metall);
  // plaque towards the station, gold cracks up the marble
  f.in(x, BORD, z, -2.2, () => { f.k(-0.36, 0.36, 0.95, 1.4, 0.8, 0.85, F(GOLD, 0.9), S.metall, 'h', 0.02); for (let i = 0; i < 4; i++) f.k(-0.28, 0.28 - i * 0.07, 1.28 - i * 0.09, 1.305 - i * 0.09, 0.85, 0.856, F('#5a3a1c'), S.metall, 'h'); });
  const r = lcg(9); for (let i = 0; i < 7; i++) { let w = i * 0.9 + r() * 0.4, q = [Math.cos(w) * 0.86, BORD + 1.5, Math.sin(w) * 0.86]; for (const [R, y] of [[0.86, 1.15], [0.86, 0.76], [1.38, 0.755], [1.38, 0.44], [1.78, 0.435], [1.78, 0.14]]) { w += (r() - 0.5) * 0.3; const e = [Math.cos(w) * R, BORD + y, Math.sin(w) * R]; f.stab([x + q[0], q[1], z + q[2]], [x + e[0], e[1], z + e[2]], 0.024, F('#ffae2a'), S.leucht); q = e; } }
}

// The frozen accident: one car still holds the track, the others follow one line up into the rift.
function bahnkurve() {
  const L = bahnlinie(), i = L.findIndex((q) => q.z < -21), a = L[i], y = HB.deck + 1.45, V = (...q) => new THREE.Vector3(...q);
  return { a, y, k: new THREE.CatmullRomCurve3([V(a.x, y, a.z), V(a.x + a.dx * 10, y + 1.8, a.z + a.dz * 10), V(a.x + a.dx * 21, y + 9, a.z + a.dz * 20), V(6, 30, -56), V(15, 48, -74), V(24, 65, -93), V(30, 79, -112)], false, 'centripetal') };
}
export function baueUnfall(zelle, stoff) {
  const g = new THREE.Group(), { a, k } = bahnkurve(), r = lcg(8), w = new Form(), t = new THREE.Vector3(), p = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), l = k.getLength(); g.name = 'b_zug';
  const an = (s, roll = 0, hoch = 0) => { k.getPointAt(s / l, p); k.getTangentAt(s / l, t); const o = new THREE.Vector3(0, 1, 0), z = t.clone(), x = new THREE.Vector3().crossVectors(o, z).normalize(), y = new THREE.Vector3().crossVectors(z, x); m.makeBasis(x, y, z); m.multiply(new THREE.Matrix4().makeRotationZ(roll)); m.setPosition(p.x + y.x * hoch, p.y + y.y * hoch, p.z + y.z * hoch); return m; };
  // first car: rear wheels on the rails, nose already lifting
  // (on the big map the line runs again: only what already hangs high over it stays)
  const frei = KARTE.gross ? 24 : 0; if (!frei) { const f = zelle(a.x, a.z), o = new THREE.Matrix4().makeRotationY(Math.atan2(a.dx, a.dz)).multiply(new THREE.Matrix4().makeRotationX(-0.07)).setPosition(a.x - a.dx * 5, HB.deck + 1.95, a.z - a.dz * 5); f.mit(o, () => wagen(f, 0, 0)); }
  for (const [s, roll, kopf, bruch] of [[26, 0.22, 0, 0], [50, -0.35, 0, 0], [77, 0.5, 0, 1], [106, -0.7, 1, 0]]) w.mit(an(s, roll).clone(), () => wagen(w, kopf, bruch));
  // the track goes with it: two rails wound round the line, ties coming loose
  for (const e of [0, Math.PI]) { let v = null; for (let i = 0; i <= 70; i++) { const s = 6 + i / 70 * (l - 14); if (s < frei) continue; const dreh = e + Math.max(0, i - 6) * 0.13, R = 0.75 + 1.9 * Math.min(1, i / 18), M = an(s), c = new THREE.Vector3(Math.cos(dreh) * R, Math.sin(dreh) * R * 0.9 - 1.2, 0).applyMatrix4(M), d = [c.x, c.y, c.z]; if (v) w.stab(v, d, 0.17, F('#7d6a62'), S.metall, 0.22); v = d; if (!e && i % 2 === 0 && i > 2) { const M2 = M.clone().multiply(new THREE.Matrix4().makeRotationZ(dreh + (r() - 0.5) * 0.7)); M2.setPosition(p.x + (r() - 0.5) * 2, p.y - 1 + (r() - 0.5) * 2, p.z + (r() - 0.5) * 2); w.mit(M2, () => w.k(-2.3, 2.3, -0.1, 0.1, -0.14, 0.14, F('#8a5446', 0.8 + r() * 0.4), S.holz)); } } }
  // cables from car to car, things falling out of the doors
  for (const [s0, s1] of [...(frei ? [] : [[14, 18]]), [35, 41], [59, 68], [86, 97]]) for (const o of [-0.8, 0.1, 0.9]) { const A = new THREE.Vector3(o, 0.4, 0).applyMatrix4(an(s0)), B = new THREE.Vector3(o * 0.6, 1.2, 0).applyMatrix4(an(s1)); let v = null; for (let i = 0; i <= 8; i++) { const u = i / 8, d = [A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u - Math.sin(u * Math.PI) * (1.4 + o), A.z + (B.z - A.z) * u]; if (v) w.stab(v, d, 0.09, F(o > 0.5 ? '#e0702a' : EISEN), S.stoff); v = d; } }
  for (let i = 0; i < 46; i++) { const M = an(20 + r() * 92, r() * 6).clone().multiply(new THREE.Matrix4().makeRotationX(r() * 3).setPosition((r() < 0.5 ? -1 : 1) * (2 + r() * 2.4), (r() - 0.5) * 4, (r() - 0.5) * 6)), c = ['#d98a2a', '#a8452f', '#2f6f7a', '#c99a3a', '#e9e2d2'][i % 5]; w.mit(M, () => (i % 3 ? w.k(-0.32, 0.32, -0.24, 0.24, -0.12, 0.12, F(c), S.stoff, '', 0.05) : (w.k(-0.3, 0.3, -0.06, 0.06, -0.3, 0.3, F('#d98a2a'), S.stoff, '', 0.04), w.k(-0.3, 0.3, 0.06, 0.6, 0.22, 0.3, F('#d98a2a'), S.stoff, '', 0.04)))); }
  g.add(netz(w, stoff, 'b_wagen'));
  // windows that still have light: a mesh of their own, so they can flicker
  const f = new Form(); for (const [s, roll] of [[26, 0.22], [50, -0.35], [106, -0.7]]) f.mit(an(s, roll).clone(), () => { for (const e of [-1, 1]) for (let i = 0; i < 14; i++) { if (i % 4 === 2 || r() < 0.35) continue; const u = -9.2 + 0.7 + i * 1.29; f.quad([e * 1.545, 1.35, u + 0.06], [e * 1.545, 1.35, u + 0.89], [e * 1.545, 2.35, u + 0.89], [e * 1.545, 2.35, u + 0.06], F('#ffd27a'), S.leucht, [e, 0, 0]); } });
  const licht = netz(f, stoff, 'b_zuglicht', false); g.add(licht); g.userData.licht = licht; return g;
}

const tasse = (f) => { f.zyl(0, 0, 0, 0.13, 0.055, 0.075, 12, F('#f6efe0'), S.lack, 'u'); f.zyl(0, 0, 0.1, 0.112, 0.066, 0.066, 12, F('#5a321c'), S.stoff, 'o'); f.stab([0.07, 0.1, 0], [0.12, 0.08, 0], 0.018, F('#f6efe0'), S.lack); f.stab([0.12, 0.08, 0], [0.065, 0.03, 0], 0.018, F('#f6efe0'), S.lack); };
export function baueZeichen(zelle, stoff) {
  const g = new THREE.Group(), T = {}; g.name = 'b_zeichen'; const r = lcg(61);
  // Atlas: three rings and a ball of aether
  { const [x, z] = BRUNNEN, A = new THREE.Group(); A.position.set(x, BORD + 3.72, z); T.ringe = [[1.62, 0.13, 0.055], [1.3, 0.11, 0.05], [1.0, 0.09, 0.045]].map((q, i) => { const m = netz(ring(...q), stoff, 'b_atlas' + i); A.add(m); return m; }); T.ruhe = [[0.35, 0, 0.2], [1.2, 0.5, 0], [0.2, 0, 1.15]]; const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 3), new THREE.ShaderMaterial({ uniforms: { uZeit: T.zeit = { value: 0 }, uPuls: rissPuls }, vertexShader: 'varying vec3 vN, vP, vO; void main() { vO = position; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4( position, 1.0 ); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: `uniform float uZeit, uPuls; varying vec3 vN, vP, vO; void main() { float e = 1.0 - abs( dot( normalize( vN ), normalize( vP ) ) ), w = sin( vO.x * 9.0 + 3.0 * sin( vO.y * 7.0 + uZeit * 0.7 ) + uZeit ) * sin( vO.z * 8.0 - uZeit * 0.8 + vO.y * 5.0 ); vec3 c = mix( vec3( 0.42, 0.13, 0.78 ), vec3( 1.0, 0.72, 0.2 ), smoothstep( -0.1, 0.35, w ) ); c = mix( c, vec3( 1.0, 0.93, 0.7 ), smoothstep( 0.55, 0.75, w ) ); c += vec3( 1.0, 0.7, 0.25 ) * smoothstep( 0.55, 0.8, e ) * 0.9; gl_FragColor = vec4( c * ( 1.15 + uPuls ), 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); k.name = 'b_aether'; A.add(k); T.kugel = k; g.add(A); }
  const Z = ZEICHEN_B;
  { const f = new Form(); for (const [dx, y, dz, a, b] of [[0, 0.98, 0, 0.3, 0.2], [0.34, 1.36, 0.16, 1.2, 1.1], [-0.22, 1.62, 0.3, 2.4, -0.7], [0.16, 1.95, -0.2, 0.4, 2.6], [-0.4, 1.2, -0.25, 1, 0.4]]) f.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b, a, b * 0.6)).setPosition(dx, y, dz), tasse); for (let i = 0; i < 14; i++) f.kugel((r() - 0.5) * 0.9, 1.1 + r() * 1.0, (r() - 0.5) * 0.8, 0.012 + r() * 0.022, 6, F('#5a321c'), S.glas); const m = netz(f, stoff, 'b_tassen'); m.position.set(Z.tassen[0], BORD, Z.tassen[1]); T.tassen = m; g.add(m); }
  // bicycle against the railing, its rear wheel never stops
  { const [x, z, a] = Z.rad, f = zelle(x, z), c = F('#d9442c'), R = 0.34, felge = (h) => { for (let i = 0; i < 18; i++) { const u = i / 18 * 6.2832, v = (i + 1) / 18 * 6.2832; h.stab([Math.cos(u) * R, Math.sin(u) * R, 0], [Math.cos(v) * R, Math.sin(v) * R, 0], 0.045, F('#1d2126'), S.stoff); } for (let i = 0; i < 9; i++) { const u = i / 9 * 6.2832; h.stab([0, 0, 0], [Math.cos(u) * R, Math.sin(u) * R, 0], i ? 0.012 : 0.04, F(i ? '#c9d0d4' : '#ffc63e'), S.metall); } };
    f.in(x, BORD, z, a, () => { f.mit(new THREE.Matrix4().makeRotationX(-0.13), () => { f.mit(new THREE.Matrix4().makeTranslation(0.55, R, 0), () => felge(f)); for (const [p, q, d] of [[[-0.52, R, 0], [-0.05, 0.36, 0], 0.035], [[-0.52, R, 0], [-0.18, 0.86, 0], 0.03], [[-0.05, 0.36, 0], [-0.2, 0.95, 0], 0.045], [[-0.05, 0.36, 0], [0.4, 0.84, 0], 0.045], [[-0.18, 0.84, 0], [0.38, 0.9, 0], 0.045], [[0.36, 1.0, 0], [0.55, R, 0], 0.04]]) f.stab(p, q, d, c, S.lack); f.k(-0.34, -0.06, 0.95, 1.0, -0.06, 0.06, F('#3a2a26'), S.stoff, '', 0.02); f.stab([0.34, 1.04, -0.26], [0.34, 1.04, 0.26], 0.035, F(NAVY), S.metall); }); });
    const h = new Form(); felge(h); const m = netz(h, stoff, 'b_radlauf'), o = new THREE.Group(); o.position.set(x, BORD, z); o.rotation.y = a; const i = new THREE.Group(); i.rotation.x = -0.13; m.position.set(-0.52, R, 0); i.add(m); o.add(i); T.rad = m; g.add(o); }
  // one small rain cloud; its rain falls upwards
  { const [x, z] = Z.wolke, o = new THREE.Group(); o.position.set(x, 4.5, z); const c = new Form(); for (const [dx, dy, dz, R] of [[0, 0, 0, 0.62], [0.6, -0.08, 0.1, 0.46], [-0.6, -0.06, -0.05, 0.5], [0.25, 0.3, -0.1, 0.44], [-0.25, 0.26, 0.12, 0.42], [1.0, -0.16, 0, 0.27], [-1.02, -0.14, 0.08, 0.28]]) c.kugel(dx, dy, dz, R, 14, F('#8d94c4'), S.stoff, 0.8); const w = new Form(); for (let i = 0; i < 60; i++) { const px = (r() - 0.5) * 1.9, pz = (r() - 0.5) * 0.9, y = -0.4 - r() * 3.9; w.k(px - 0.008, px + 0.008, y - 0.13, y + 0.13, pz - 0.008, pz + 0.008, F('#7fd0f0', 0.8), S.leucht, 'ou'); } o.add(netz(c, stoff, 'b_wolke'), T.regen = netz(w, stoff, 'b_regen', false)); T.wolke = o; g.add(o); }
  // street clock running backwards
  { const [x, z, a] = Z.uhr, f = zelle(x, z); f.in(x, BORD, z, a, () => { f.k(-0.3, 0.3, 0, 0.5, -0.3, 0.3, F('#cfc0a8'), S.stein, 'u', 0.07); f.zyl(0, 0, 0.5, 3.3, 0.1, 0.07, 10, F('#1b7f80'), S.lack, ''); for (const y of [0.5, 1.7, 3.2]) f.zyl(0, 0, y, y + 0.1, 0.16, 0.13, 12, F(GOLD), S.metall, 'ou'); f.mit(new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 3.85, 0), () => { f.zyl(0, 0, -0.16, 0.16, 0.62, 0.62, 28, F('#1b7f80'), S.lack, 'ou'); f.zyl(0, 0, -0.18, 0.18, 0.52, 0.52, 28, F('#f6ecd2'), S.putz, 'ou'); }); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const w = i / 12 * 6.2832; f.stab([Math.cos(w) * 0.42, 3.85 + Math.sin(w) * 0.42, s * 0.185], [Math.cos(w) * 0.49, 3.85 + Math.sin(w) * 0.49, s * 0.185], i % 3 ? 0.02 : 0.045, F(NAVY), S.metall); } f.kugel(0, 4.6, 0, 0.1, 8, F(GOLD), S.metall); });
    const o = new THREE.Group(); o.position.set(x, BORD + 3.85, z); o.rotation.y = a; T.zeiger = [[0.4, 0.035], [0.27, 0.055]].map(([l, b], i) => { const h = new Form(); for (const s of [-1, 1]) h.k(-b / 2, b / 2, -0.07, l, s > 0 ? 0.19 : -0.2, s > 0 ? 0.2 : -0.19, F(i ? NAVY : '#d9442c'), S.lack); const m = netz(h, stoff, 'b_zeiger' + i, false); o.add(m); return m; }); g.add(o); }
  g.add(flaechenrisse([{ x: Z.tassen[0], y: BORD + 0.02, z: Z.tassen[1], normal: [0, 1, 0], r: 1.1, seed: 21 }, { x: Z.rad[0], y: BORD + 0.02, z: Z.rad[1], normal: [0, 1, 0], r: 1.3, seed: 22 }, { x: Z.uhr[0], y: BORD + 0.02, z: Z.uhr[1], normal: [0, 1, 0], r: 1.6, seed: 24 }]));
  let uhr = 0, schwung = 0;
  // Atlas turns by itself: long rests, now and then a slow swing, and always while the rift surges
  g.userData.schritt = (dt, t) => {
    T.zeit.value = t; uhr += dt; const soll = rissPuls.value > 0 ? 2.4 : uhr % 38 < 9 ? 0.7 : 0.06; schwung += (soll - schwung) * Math.min(1, dt * 0.8); T.w = (T.w || 0) + schwung * dt;
    T.ringe.forEach((m, i) => { const [a, b, c] = T.ruhe[i], w = T.w * [0.7, -1, 1.35][i]; m.rotation.set(a + (i === 1 ? w : 0), b + (i === 0 ? w : 0), c + (i === 2 ? w : 0)); }); T.kugel.position.y = Math.sin(t * 0.9) * 0.05; T.kugel.rotation.y = t * 0.3;
    T.tassen.position.y = BORD + Math.sin(t * 0.8) * 0.05 + rissPuls.value * 0.25; T.tassen.rotation.y = Math.sin(t * 0.23) * 0.2; T.rad.rotation.z = -t * 5.5; T.regen.position.y = (t * 1.6) % 0.52; T.wolke.position.x = Z.wolke[0] + Math.sin(t * 0.3) * 0.15; T.zeiger[0].rotation.z = t * 0.9; T.zeiger[1].rotation.z = t * 0.075;
  };
  return g;
}
