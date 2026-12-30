// The Brooklyn block as a picture: puts brooklynplan.js, the houses, the railway and the ground together.
// Returns an object shaped like baueLichtbild()'s, so main.js can use any of the cities. Opens with ?stadt=brooklyn.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { baueFuelle, limousine } from './brooklynplatz.js';
import { SEDAN, planeBrooklyn, lage, mitte, biege, QUERGASSE, LAEDEN_H, HAEUSER, BAEUME, DINGE_B, AUTOS_B, STRASSE_B, STATION, DEPOT, BORD, LAMPEN, KUGELN } from './brooklynplan.js';
import { baueHaus } from './brooklynhaus.js';
import { baueHochbahn, baueRest } from './brooklynbau.js';
import { bauStoff, grundStoff, laubBild, laubStoff, schilderNetz } from './brooklynstoff.js';
import { artMaterial } from './material.js';

const ZELLE = 40;
const TON = { hydrant: '#c9382a', zeitungsstand: '#2f6b55', papierkorb: '#2f5a4a', briefkasten: '#2a4f8f', obststand: '#3f7f45', bank: '#6b4a34' };   // paint of the kit pieces that take one

function grund() {
  const f = new Form(), B = STRASSE_B, ASPHALT = F('#4a4c55'), GEH = F('#c9b79c'), KANTE = F('#b8b2a6'), WEISS = F('#e8e0cc'), GELB = F('#e6ae2c');
  const eben = (x0, x1, z0, z1, y, c, st) => { if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return; for (const [a, b] of stuecke(z0, z1)) f.quad([biege(x0, b), y, b], [biege(x1, b), y, b], [biege(x1, a), y, a], [biege(x0, a), y, a], c, st, [0, 1, 0]); };
  // cut along z on a common grid where the road bends
  const stuecke = (z0, z1) => { const e = [z0]; for (let i = 0; i <= 48; i++) { const z = -29 + i * 73 / 48; if (z > z0 + 1e-6 && z < z1 - 1e-6) e.push(z); } e.push(z1); return e.slice(1).map((q, i) => [e[i], q]); };
  const kante = (x, z0, z1, n) => { for (const [a, b] of stuecke(z0, z1)) f.quad([biege(x, a), 0, a], [biege(x, b), 0, b], [biege(x, b), BORD, b], [biege(x, a), BORD, a], KANTE, 5, [n, 0, 0]); };
  eben(-6.4, 6.4, -260, 260, 0, ASPHALT, 0); eben(-260, -6.4, B.querNord - 0.4, B.querSued + 0.4, 0, ASPHALT, 0); eben(6.4, 70, B.querNord - 0.4, B.querSued + 0.4, 0, ASPHALT, 0);
  // pavements with kerbs: [x0, x1, z0, z1, kerb sides]
  for (const [x0, x1, z0, z1, k] of [[-11.5, -6, B.gehSued, 260, 'o'], [-11.5, -6, B.querSued, B.gehSued, 'on'], [-260, -11.5, B.querSued, B.gehSued + 0.5, 'n'], [-260, -11.5, B.gehNord - 0.5, B.querNord, 's'], [-11.5, -6, B.gehNord, B.querNord, 'os'], [-11.5, -6, -260, B.gehNord, 'o'], [6, 11.5, -260, B.gehNord, 'w'], [6, 57.2, B.gehNord - 0.5, B.querNord, 'ws']]) {
    eben(x0 + (k.includes('w') ? 0.3 : 0), x1 - (k.includes('o') ? 0.3 : 0), z0 + (k.includes('n') ? 0.3 : 0), z1 - (k.includes('s') ? 0.3 : 0), BORD, GEH, 1);
    if (k.includes('o')) { eben(x1 - 0.3, x1, z0, z1, BORD, KANTE, 5); kante(x1, z0, z1, 1); }
    if (k.includes('w')) { eben(x0, x0 + 0.3, z0, z1, BORD, KANTE, 5); kante(x0, z0, z1, -1); }
    if (k.includes('n')) { eben(x0, x1, z0, z0 + 0.3, BORD, KANTE, 5); f.quad([x0, 0, z0], [x1, 0, z0], [x1, BORD, z0], [x0, BORD, z0], KANTE, 5, [0, 0, -1]); }
    if (k.includes('s')) { eben(x0, x1, z1 - 0.3, z1, BORD, KANTE, 5); f.quad([x0, 0, z1], [x1, 0, z1], [x1, BORD, z1], [x0, BORD, z1], KANTE, 5, [0, 0, 1]); }
  }
  // east side: pavement, plaza slabs (with the station opening left out), yard, hall floor
  const T = STATION, D = DEPOT, PLATTE = F('#bda98c');
  eben(6.3, 57.2, B.querSued + 0.3, B.gehSued, BORD, GEH, 1); eben(6, 57.2, B.querSued, B.querSued + 0.3, BORD, KANTE, 5); f.quad([6, 0, B.querSued], [57.2, 0, B.querSued], [57.2, BORD, B.querSued], [6, BORD, B.querSued], KANTE, 5, [0, 0, -1]);
  eben(6, 6.3, B.querSued + 0.3, 260, BORD, KANTE, 5); kante(6, B.querSued, 260, -1);
  eben(6.3, 18, B.gehSued, 260, BORD, GEH, 1); for (const [a, b, c, d] of [[18, T.x0, B.gehSued, 75], [T.x1, 57.2, B.gehSued, 44], [T.x0, T.x1, B.gehSued, T.z0], [T.x0, T.x1, T.z1, 75], [T.x1, D.x0, 44, 75]]) eben(a, b, c, d, BORD, PLATTE, 2);
  eben(D.x0, D.x1, D.z0, D.z1, BORD, F('#9a958a'), 6); eben(18, 57.2, 72, 260, BORD, F('#8f8a7c'), 6);
  eben(-46, -11, B.gehSued + 0.5, 75, BORD - 0.01, F('#9c9284'), 2); eben(-60, -11, 75, 200, 0.05, F('#7f7a6c'), 7); eben(-300, -46, -29, 200, 0.02, F('#7f7a6c'), 7); eben(-300, -11, -260, B.gehNord - 0.4, 0.02, F('#7f7a6c'), 7); eben(11, 57.2, -260, B.gehNord - 0.4, 0.02, F('#7f7a6c'), 7);
  // paint
  const Y = 0.012, zebra = (x0, x1, z0, z1, quer) => { if (quer) for (let x = x0 + 0.35; x < x1 - 0.5; x += 1.15) eben(x, x + 0.62, z0, z1, Y, WEISS, 3); else for (let z = z0 + 0.35; z < z1 - 0.5; z += 1.15) eben(x0, x1, z, z + 0.62, Y, WEISS, 3); };
  zebra(-6, 6, 54.5, 58, true); zebra(-6, 6, -33.4, -30, true); zebra(-6, 6, -50, -46.6, true); zebra(-10.4, -7, -46, -34, false); zebra(7, 10.4, -46, -34, false);
  for (const s of [-0.16, 0.08]) { eben(s, s + 0.09, -28, 52.5, Y, GELB, 4); eben(s, s + 0.09, 60, 200, Y, GELB, 4); eben(s, s + 0.09, -200, -52, Y, GELB, 4); }
  for (const s of [-40.16, -39.92]) { eben(-200, -12.5, s, s + 0.09, Y, GELB, 4); eben(12.5, 57, s, s + 0.09, Y, GELB, 4); }
  for (const [a, b, c, d] of [[-6, -0.3, -28.9, -28.4], [0.3, 6, -51.6, -51.1], [-6, -0.3, 58.8, 59.3], [0.3, 6, 53.2, 53.7], [-11.9, -11.4, -46, -40.3], [11.4, 11.9, -39.7, -34]]) eben(a, b, c, d, Y, WEISS, 3);
  for (const x of [-3.6, 3.6]) for (let z = -26; z < 52; z += 6.5) eben(x + (x > 0 ? 0.1 : -0.1) + (x > 0 ? 0.25 : -0.35), x + (x > 0 ? 0.2 : 0) + (x > 0 ? 0.25 : -0.35), z, z + 2.6, Y - 0.004, WEISS, 3);
  // Water Street: raised crossing and flush asphalt with kerb bands
  { const G = QUERGASSE, dx = G.b[0] - G.a[0], dz = G.b[1] - G.a[1], l = Math.hypot(dx, dz); f.in(G.a[0], 0, G.a[1], Math.atan2(-dz, dx), () => { const band = (u0, u1, q0, q1, y, c, st) => f.quad([u0, y, q0], [u1, y, q0], [u1, y, q1], [u0, y, q1], c, st, [0, 1, 0]); band(-0.4, l + 0.2, -G.halb, G.halb, BORD + 0.006, ASPHALT, 0); for (const s of [-1, 1]) band(-0.4, l + 0.2, s > 0 ? G.halb : -G.halb - 0.3, s > 0 ? G.halb + 0.3 : -G.halb, BORD + 0.008, KANTE, 5); for (let q = -G.halb + 0.4; q < G.halb - 0.5; q += 1.1) band(15.2, 18.2, q, q + 0.6, BORD + 0.012, WEISS, 3); for (let u = 20; u < l - 2; u += 4.5) band(u, u + 1.8, -0.06, 0.06, BORD + 0.012, WEISS, 3); band(0.6, 1, -G.halb, 0, BORD + 0.012, WEISS, 3); }); }
  const me = new THREE.Mesh(f.geometrie(), grundStoff()); me.name = 'b_grund'; me.receiveShadow = true; return me;
}

// three kinds of trees; returns [trunk form, leaf geometry]
function baum(saat) {
  const r = lcg(saat * 77 + 5), f = new Form(), RINDE = F('#5f4637'), krone = [], H = 2.7 + r() * 0.7;
  let p = [0, 0, 0]; for (let i = 0; i < 4; i++) { const q = [p[0] + (r() - 0.5) * 0.22, (i + 1) * H / 4, p[2] + (r() - 0.5) * 0.22]; f.stab(p, q, 0.36 - i * 0.045, RINDE, S.holz); f.kugel(q[0], q[1], q[2], 0.2 - i * 0.025, 6, RINDE, S.holz); p = q; }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r() * 0.7, l = 1.3 + r() * 0.9, m = [p[0] + Math.cos(a) * l * 0.5, p[1] + 0.6 + r() * 0.5, p[2] + Math.sin(a) * l * 0.5], e = [p[0] + Math.cos(a) * l, p[1] + 1.4 + r() * 1.3, p[2] + Math.sin(a) * l]; f.stab(p, m, 0.17, RINDE, S.holz); f.stab(m, e, 0.1, RINDE, S.holz); krone.push([...e, 1.05 + r() * 0.4]); }
  krone.push([p[0], p[1] + 2.5, p[2], 1.6]); f.k(-0.75, 0.75, 0, 0.17, -0.75, 0.75, F('#4a3a2c'), S.gras, 'u'); for (const [a, b, c, d] of [[-0.82, 0.82, -0.82, -0.72], [-0.82, 0.82, 0.72, 0.82], [-0.82, -0.72, -0.72, 0.72], [0.72, 0.82, -0.72, 0.72]]) f.k(a, b, 0, 0.24, c, d, F('#3a3f42'), S.metall, 'u');
  const P = [], N = [], C = [], U = [], I = [], mitte = [p[0], p[1] + 1.5, p[2]], n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), hell = new THREE.Color('#f7cf3c'), tief = new THREE.Color('#b8751a'), c = new THREE.Color();
  for (const [x, y, z, R] of krone) for (let i = 0; i < 58; i++) {
    const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u), d = R * (0.62 + 0.42 * r()), o = [x + Math.cos(a) * s * d, y + u * d * 0.85, z + Math.sin(a) * s * d];
    n.set(Math.cos(a) * s + (r() - 0.5) * 1.3, u + (r() - 0.5) * 1.3, Math.sin(a) * s + (r() - 0.5) * 1.3).normalize(); t.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize(); b.crossVectors(n, t); const g = 0.4 + r() * 0.24, i0 = P.length / 3;
    const nx = o[0] - mitte[0], ny = (o[1] - mitte[1]) * 1.1 + 0.35, nz = o[2] - mitte[2], nl = Math.hypot(nx, ny, nz); c.copy(tief).lerp(hell, Math.min(1, Math.max(0, 0.5 + 0.28 * u + 0.17 * (o[1] - mitte[1]) + (r() - 0.5) * 0.5)));
    for (const [q, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(o[0] + (t.x * q + b.x * w) * g, o[1] + (t.y * q + b.y * w) * g, o[2] + (t.z * q + b.z * w) * g); N.push(nx / nl, ny / nl, nz / nl); C.push(c.r, c.g, c.b); U.push((q + 1) / 2, (w + 1) / 2); }
    I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  return [f.geometrie(), g];
}

// Manhattan across the river: towers with setbacks and window rows, pale with distance; a suspension bridge to the north-east
function kulisse() {
  const f = new Form(), r = lcg(31), T = ['#7f8fae', '#8d9ab4', '#a0a5b2', '#96899a', '#b0a094'];
  const turm = (x, z, b, h, spitze) => { const c = F(T[r() * T.length | 0], 0.8 + r() * 0.35); let y = 0, w = b; for (const [t, k] of [[0.62, 1], [0.85, 0.78], [1, 0.52]]) { f.k(x - w / 2, x + w / 2, y, h * t, z - w / 2, z + w / 2, c, 0, 'u'); y = h * t; w = b * k * 0.95; } if (spitze) { f.k(x - 1.4, x + 1.4, h, h * 1.25, z - 1.4, z + 1.4, c, 1); } };
  for (let i = 0; i < 96; i++) { const u = i / 96, a = -0.75 + u * 2.3, d = 620 + r() * 260, x = Math.sin(a) * d, z = -Math.cos(a) * d, m = Math.exp(-Math.pow((a - 0.1) / 0.2, 2)) + 0.75 * Math.exp(-Math.pow((a - 0.72) / 0.16, 2)); turm(x, z, 15 + r() * 17, 16 + r() * r() * 48 + m * r() * 150, r() < 0.16); }
  { const x = 95, z = -640, c = F('#8fa6c4'); f.k(x - 27, x + 27, 0, 70, z - 27, z + 27, c, 0); for (const s of [0]) { const a = [[x - 27, 70, z + 27], [x + 27, 70, z + 27], [x + 27, 70, z - 27], [x - 27, 70, z - 27]], o = [[x, 268, z + 20], [x + 20, 268, z], [x, 268, z - 20], [x - 20, 268, z]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.dreieck(a[i], a[j], o[i], F('#a9c0dc'), 0, [(a[i][0] + a[j][0]) / 2 - x, 0, (a[i][2] + a[j][2]) / 2 - z]); f.dreieck(a[j], o[j], o[i], F('#7f98ba'), 0, [a[j][0] - x, 0, a[j][2] - z]); } f.k(x - 1.6, x + 1.6, 268, 345, z - 1.6, z + 1.6, c, 1); } }
  // bridge
  const br = F('#8d8580'), A = [150, -330], B2 = [560, -430], L = Math.hypot(B2[0] - A[0], B2[1] - A[1]); f.in(A[0], 0, A[1], Math.atan2(-(B2[1] - A[1]), B2[0] - A[0]), () => {
    f.k(-160, L + 160, 26, 30, -6, 6, br, 1); for (const x of [90, L - 90]) { for (const z of [-7, 7]) f.k(x - 4, x + 4, -6, 84, z - 2.5, z + 2.5, br, 1); f.k(x - 4.6, x + 4.6, 76, 86, -10, 10, br, 1); f.k(x - 4, x + 4, 44, 50, -7, 7, br, 1); }
    const seil = (x0, y0, x1, y1, tief) => { let v = null; for (let i = 0; i <= 20; i++) { const u = i / 20, p = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * tief]; for (const z of [-7, 7]) { if (v) f.stab([v[0], v[1], z], [p[0], p[1], z], 0.9, br, 1); f.k(p[0] - 0.22, p[0] + 0.22, 28, p[1], z - 0.2, z + 0.2, br, 1, 'uo'); } v = p; } };
    seil(90, 84, L - 90, 84, 50); seil(-130, 32, 90, 84, 14); seil(L - 90, 84, L + 130, 32, 14);
  });
  // painted backdrop: sunlit and shaded sides, windows, everything sinks into warm haze towards the water
  const m = new THREE.ShaderMaterial({ vertexColors: true, uniforms: { uLicht: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'attribute float aStoff; flat varying float vS; varying vec3 vP, vN, vC; void main() { vS = aStoff; vP = position; vN = normal; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform vec3 uLicht; flat varying float vS; varying vec3 vP, vN, vC; float hz( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * .1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
      void main() { vec3 n = normalize( vN ); float l = clamp( dot( n, normalize( vec3( 0.75, 0.55, 0.4 ) ) ), 0.0, 1.0 ); vec3 c = vC * mix( vec3( 0.62, 0.72, 1.0 ), vec3( 1.7, 1.32, 1.0 ), l );
        if ( vS < 0.5 && abs( n.y ) < 0.5 ) { float u = abs( n.x ) > abs( n.z ) ? vP.z : vP.x; vec2 q = vec2( u / 3.4, vP.y / 4.4 ), f = fract( q ); c *= mix( 1.08, 0.7 + 0.34 * hz( floor( q ) ), step( 0.3, f.x ) * step( 0.32, f.y ) ); }
        c = mix( c, vec3( 0.95, 0.74, 0.6 ), 0.22 + 0.55 * exp( -max( vP.y, 0.0 ) / 42.0 ) ); gl_FragColor = vec4( c * uLicht, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.customProgramCacheKey = () => 'brooklyn_kulisse';
  const me = new THREE.Mesh(f.geometrie(), m); me.name = 'b_kulisse'; return me;
}

export function baueBrooklyn(scene, M, { schatten = false, strasse = null, dinge = null } = {}) {
  const P = planeBrooklyn(), welt = new THREE.Group(), zellen = new Map(), schilder = [], glas = new Form(); welt.name = 'brooklyn'; scene.add(welt);
  const zelle = (x, z) => { const k = Math.floor(x / ZELLE) + ',' + Math.floor(z / ZELLE); let f = zellen.get(k); if (!f) zellen.set(k, f = new Form()); return f; };
  for (const h of HAEUSER) {
    const a = lage(h).a, f = zelle(h.x, h.z);
    f.in(h.x, 0, h.z, a, () => { glas.stapel.push(glas.m); glas.m = f.m; baueHaus(f, h, glas, schilder); glas.m = glas.stapel.pop(); });
  }
  baueHochbahn(zelle); baueRest(zelle, schilder, glas); baueFuelle(zelle, schilder);
  for (const [typ, x, z, a] of AUTOS_B) if (SEDAN[typ]) zelle(x, z).in(x, 0, z, a, (f) => limousine(f, x > 0 && typ === 'limo' ? '#a8352b' : SEDAN[typ], typ === 'taxi'));
  const stoff = bauStoff();
  for (const [k, f] of zellen) { if (!f.i.length) continue; const me = new THREE.Mesh(f.geometrie(), stoff); me.name = 'b_bau_' + k; me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; welt.add(me); }
  welt.add(grund(), schilderNetz(schilder), kulisse());
  { const g = new THREE.Mesh(glas.geometrie(), new THREE.MeshStandardMaterial({ color: '#bcd6dc', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.2, depthWrite: false })); g.name = 'b_glas'; welt.add(g); }
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2).translate(1257.4, -2.6, -300), new THREE.MeshStandardMaterial({ color: '#3f7f9a', roughness: 0.16, metalness: 0.1 })), n = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900).rotateX(-Math.PI / 2).translate(-300, -2.65, -720), w.material); w.name = 'b_wasser'; n.name = 'b_wasser2'; welt.add(w, n); const q = new THREE.Mesh(new THREE.PlaneGeometry(520, 3).translate(0, -1.4, 0).rotateY(Math.PI / 2).translate(57.4, 0, 0), new THREE.MeshStandardMaterial({ color: '#8f887a', roughness: 0.9 })); q.name = 'b_kai'; welt.add(q); }
  // trees
  { const r = lcg(3), sorten = [baum(1), baum(2), baum(3)], ls = laubStoff(laubBild()), orte = [...BAEUME, [18.6, 84], [-8.6, 82], [52, 80], [-20, -80], [30, -74], [48, -78]];
    sorten.forEach(([st, la], i) => { const L = orte.filter((_, n) => n % 3 === i); for (const [g, mm, n] of [[st, stoff, 'stamm'], [la, ls, 'laub']]) { const im = new THREE.InstancedMesh(g, mm, L.length); im.name = 'b_baum_' + n + i; L.forEach(([x, z], j) => { const s = 0.98 + ((x * 7 + z * 13) % 5 + 5) % 5 * 0.05; im.setMatrixAt(j, new THREE.Matrix4().compose(new THREE.Vector3(x, BORD, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.round(x * 3 + z) * Math.PI / 2), new THREE.Vector3(s, s, s))); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; welt.add(im); } });
    // fallen leaves: thin at the trees, thicker along the kerb
    const n = 900, fo = new THREE.BufferGeometry(), pk = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, R = i % 2 ? 0.05 : 0.13; pk.push(Math.cos(a) * R, 0, Math.sin(a) * R); } fo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.012, 0, ...pk], 3)); fo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(11).fill([0, 1, 0]).flat(), 3)); fo.setIndex(Array.from({ length: 10 }, (_, i) => [0, 1 + (i + 1) % 10, 1 + i]).flat());
    const im = new THREE.InstancedMesh(fo, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), n), c = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(); im.name = 'b_blaetter';
    for (let i = 0; i < n; i++) { const [bx, bz] = BAEUME[r() * BAEUME.length | 0]; let x = bx + (r() + r() - 1) * 4.6, z = bz + (r() + r() - 1) * 5; if (bx === -8.6 && r() < 0.45) x = -5.95 + r() * r() * 1.1; if (x < -10.8 && bx === -8.6) x = -10.6 + r(); const y = Math.abs(x) < 6 || (z < STRASSE_B.querSued && z > STRASSE_B.querNord) ? 0.02 : BORD + 0.015, s = 0.8 + r() * 0.8; im.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5)), new THREE.Vector3(s, s, s))); im.setColorAt(i, c.set(['#e9b52c', '#d98f1f', '#f3cf4a', '#b8661c'][r() * 4 | 0])); }
    im.receiveShadow = true; im.computeBoundingSphere(); welt.add(im); }
  // things from the kits: a few meshes per kind, merged by material across all kinds
  { const kit = { ...(strasse || {}), ...(dinge || {}) }, nach = {}, v = new THREE.Vector3(), nm = new THREE.Matrix3(), m = new THREE.Matrix4();
    for (const [n, x, z, a] of DINGE_B) for (const { art, geo } of kit[n] || []) {
      const ton = art === 'putz' ? new THREE.Color(TON[n] || '#b9ab92') : null; const D = nach[art] || (nach[art] = { p: [], n: [], c: [], i: [] }), i0 = D.p.length / 3; m.makeRotationY(a).setPosition(x, Math.abs(x) < 6 ? 0 : BORD, z); nm.getNormalMatrix(m); const A = geo.attributes;
      for (let i = 0; i < A.position.count; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(m); D.p.push(v.x, v.y, v.z); v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); D.n.push(v.x, v.y, v.z); D.c.push(Math.min(0.75, A.color.getX(i) * (ton ? ton.r : 1)), Math.min(0.75, A.color.getY(i) * (ton ? ton.g : 1)), Math.min(0.75, A.color.getZ(i) * (ton ? ton.b : 1))); }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) D.i.push(i0 + geo.index.getX(i)); else for (let i = 0; i < A.position.count; i++) D.i.push(i0 + i);
    }
    for (const [art, D] of Object.entries(nach)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3)); g.setIndex(D.i); const me = new THREE.Mesh(g, art === 'ziegel' || art === 'stein' || art === 'dach' || art === 'laub' ? M.matt : artMaterial(M, art)); me.name = 'b_dinge_' + art; me.castShadow = !/leucht|licht|glas/.test(art); me.receiveShadow = true; welt.add(me); } }
  // the train torn off its line, floating in the sky behind the street
  let zug = null;
  {
    zug = new THREE.Group(); zug.name = 'b_zug'; const r = lcg(8);
    const w = new Form(), SILBER = F('#c9cdd0'), DUNKEL = F('#1c2a36'), ROT = F('#c9382a');
    for (const [kopf, x, y, z, a, k, q] of [[1, 54, 84, -128, 1.95, -0.02, 0.1], [0, 34, 82, -137, 1.78, 0.16, 0.05], [0, 14.5, 75, -142, 1.62, 0.4, -0.08], [0, -16, 57, -176, 1.35, -0.3, 0.3]]) w.mit(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(k, a, q, 'YXZ')).setPosition(x, y, z), () => {
      const L = 9.2; w.k(-1.5, 1.5, 0, 2.9, -L, L, SILBER, S.putz, '', 0.12); w.k(-1.3, 1.3, 2.9, 3.25, -L + 0.1, L - 0.1, F('#b2b7bb'), S.putz, 'u', 0.2); w.k(-1.2, 1.2, -0.7, 0, -L + 1, L - 1, F('#3a3d42'), S.putz);
      for (const s of [-1, 1]) { const x0 = s > 0 ? 1.5 : -1.53, x1 = s > 0 ? 1.53 : -1.5; w.k(x0, x1, 0.55, 0.72, -L + 0.1, L - 0.1, ROT, S.putz); for (let i = 0; i < 14; i++) { const u = -L + 0.7 + i * 1.29, tuer = i % 4 === 2; w.k(x0 + s * 0.01, x1 + s * 0.01, tuer ? 0.1 : 1.3, 2.4, u, u + 0.95, tuer ? F('#9aa0a5') : DUNKEL, tuer ? S.putz : S.glas); if (tuer) w.k(x0 + s * 0.02, x1 + s * 0.02, 1.3, 2.3, u + 0.15, u + 0.8, DUNKEL, S.glas); } for (const g of [-L + 2.6, L - 2.6]) for (const o of [-0.9, 0.9]) w.in(s * 1.0, -0.8, g + o, 0, () => w.mit(new THREE.Matrix4().makeRotationZ(Math.PI / 2), () => w.zyl(0, 0, -0.1, 0.1, 0.45, 0.45, 10, F('#4a4038'), S.metall, 'ou'))); }
      if (kopf) { w.k(-1.2, -0.45, 1.3, 2.4, L, L + 0.03, DUNKEL, S.glas); w.k(0.45, 1.2, 1.3, 2.4, L, L + 0.03, DUNKEL, S.glas); w.k(-0.38, 0.38, 0.1, 2.4, L, L + 0.03, F('#9aa0a5'), S.putz); for (const u of [-1, 1]) w.k(u - 0.16, u + 0.16, 0.75, 1.0, L, L + 0.05, F('#fff0c8'), S.leucht); w.k(-1.45, 1.45, 0.5, 0.72, L, L + 0.02, ROT, S.putz); }
    });
    { const me = new THREE.Mesh(w.geometrie(), stoff); me.name = 'b_wagen'; zug.add(me); }
    const f = new Form(); for (let i = 0; i < 46; i++) { const u = r(), s = 0.25 + r() * r() * 1.6; f.in(-22 + u * 60 + (r() - 0.5) * 12, 54 + u * 26 + (r() - 0.5) * 16, -180 + u * 40 + (r() - 0.5) * 16, r() * 6, () => f.k(-s, s, -s * 0.6, s * 0.6, -s * 0.8, s * 0.8, F('#8a8078', 0.7 + r() * 0.5), S.putz)); } const t = new THREE.Mesh(f.geometrie(), stoff); t.name = 'b_truemmer'; zug.add(t); welt.add(zug);
    for (const me of zug.children) me.geometry.translate(-18, -75, 145).scale(1.55, 1.55, 1.55).translate(14, 78, -145);
  }
  const lichter = [...LAMPEN.map(([x, z]) => ({ x, y: 4.68, z, farbe: [1, 0.72, 0.4], breite: 1 })), ...KUGELN.map(([x, z]) => ({ x, y: 2.86, z, farbe: [1, 0.72, 0.4], breite: 1 }))];
  const linear = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, lack = { taxi: '#f5b31c', polizei: '#ffffff', transporter: '#e9e2d0', gelaende: '#3f6a5a', limo: '#8f2f2a' };
  const parken = AUTOS_B.filter(([typ]) => !SEDAN[typ]).map(([typ, x, z, ry]) => ({ typ, x, z, ry, farbe: linear(lack[typ]), laengs: Math.abs(Math.cos(ry)) > 0.5 }));
  return { welt, koll: P.kaesten, spuren: [], parken, dampf: [], karte: null, lichter, detail: { bloecke: [], anzahl: 0 }, detailSchritt: () => {}, AUTOFARBEN: ['#8f2f2a'], LIEFERFARBEN: ['#e9e2d0'], graubox: P, innen: [], zug,
    schritt(dt, t) { if (zug) zug.position.y = Math.sin(t * 0.25) * 1.2; } };
}
