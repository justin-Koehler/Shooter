// The Brooklyn block as a picture: puts brooklynplan.js, the houses, the railway and the ground together.
// Returns an object shaped like baueLichtbild()'s, so main.js can use any of the cities. Opens with ?stadt=brooklyn.
import * as THREE from 'three';
import { Form, S, F, lcg } from './brooklynform.js';
import { baueGeschichten, baueAnomalien, baueSchwebendes } from './brooklyngeschichte.js';
import { baueFuelle, limousine } from './brooklynplatz.js';
import { SEDAN, planeBrooklyn, lage, mitte, biege, QUERGASSE, LAEDEN_H, HAEUSER, BAEUME, DINGE_B, AUTOS_B, STRASSE_B, STATION, DEPOT, BORD, LAMPEN, KUGELN } from './brooklynplan.js';
import { baueHaus } from './brooklynhaus.js';
import { EIGENE } from './bruchplan.js';
import { baueHochbahn, baueRest } from './brooklynbau.js';
import { bauStoff, grundStoff, laubStoff, schilderNetz } from './brooklynstoff.js';
import { Laub, baum, laubBild, bodenBlaetter } from './brooklyngruen.js';
import { baueAtlas, baueUnfall, baueZeichen } from './brooklynzeichen.js';
import { bauePlakate } from './brooklynplakate.js';
import { bilderNetz } from './brooklynbilder.js';
import { sonnenbaender } from './brooklynlicht.js';
import { artMaterial } from './material.js';

const ZELLE = 40;
const TON = { hydrant: '#c9382a', zeitungsstand: '#2f6b55', papierkorb: '#2f5a4a', briefkasten: '#2a4f8f', obststand: '#3f7f45', bank: '#6b4a34' };   // paint of the kit pieces that take one

function grund() {
  const f = new Form(), B = STRASSE_B, ASPHALT = F('#4a4c55'), GEH = F('#d2c0ab'), KANTE = F('#bdb8c4'), WEISS = F('#e8e0cc'), GELB = F('#e6ae2c');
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
  const T = STATION, D = DEPOT, PLATTE = F('#d4bb9f');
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

// Manhattan across the river: towers with setbacks and window rows, pale with distance; a suspension bridge to the north-east
function kulisse() {
  const f = new Form(), r = lcg(31), T = ['#5f7fb8', '#6f8fc8', '#8a8fc0', '#a07fa8', '#c08f88'];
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
      void main() { vec3 n = normalize( vN ); float l = clamp( dot( n, normalize( vec3( 0.75, 0.55, 0.4 ) ) ), 0.0, 1.0 ); vec3 c = vC * mix( vec3( 0.55, 0.62, 1.05 ), vec3( 1.75, 1.35, 1.0 ), smoothstep( 0.25, 0.45, l ) );
        if ( vS < 0.5 && abs( n.y ) < 0.5 ) { float u = abs( n.x ) > abs( n.z ) ? vP.z : vP.x; vec2 q = vec2( u / 3.4, vP.y / 4.4 ), f = fract( q ); c *= mix( 1.08, 0.7 + 0.34 * hz( floor( q ) ), step( 0.3, f.x ) * step( 0.32, f.y ) ); }
        c = mix( c, vec3( 0.5, 0.74, 0.92 ), 0.12 + 0.42 * exp( -max( vP.y, 0.0 ) / 38.0 ) ); gl_FragColor = vec4( c * uLicht, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.customProgramCacheKey = () => 'brooklyn_kulisse';
  const me = new THREE.Mesh(f.geometrie(), m); me.name = 'b_kulisse'; return me;
}

// painted contact shadows: a soft dark-violet skirt round everything that stands on the ground, taken from the collision boxes
function kontakt(kaesten) {
  const p = [], c = [], ix = [], hoch = (x, z) => (Math.abs(x - mitte(z)) < 6 || (z < STRASSE_B.querSued && z > STRASSE_B.querNord) ? 0.014 : BORD + 0.016);
  for (const b of kaesten) {
    if (b.tritt || b.rand || b.gitter || b.viadukt || b.y0 > 0.3 || b.y1 < 0.3) continue; const frei = b.dreh !== undefined, mx = frei ? b.cx : (b.x0 + b.x1) / 2, mz = frei ? b.cz : (b.z0 + b.z1) / 2, hw = frei ? b.hw : (b.x1 - b.x0) / 2, hd = frei ? b.hd : (b.z1 - b.z0) / 2, C = frei ? b.c : 1, Si = frei ? b.s : 0;
    if (Math.abs(mx) > 90 || Math.abs(mz) > 90) continue; const w = b.haus ? 1.5 : Math.min(0.85, 0.3 + b.y1 * 0.22), a = b.haus ? 0.5 : b.baum || b.laterne ? 0.5 : 0.62, i0 = p.length / 3;
    const R = [[-hw + Math.min(hw, 0.1), -hd + Math.min(hd, 0.1), a], [-hw - w * 0.3, -hd - w * 0.3, a * 0.42], [-hw - w, -hd - w, 0]];
    for (const [u, v, al] of R) for (const [su, sv] of [[1, 0.55], [0.55, 1], [-0.55, 1], [-1, 0.55], [-1, -0.55], [-0.55, -1], [0.55, -1], [1, -0.55]]) { const e = al === a ? 1 : 0, k = w * 0.45 * (1 - e), U = Math.abs(u), V = Math.abs(v), x = Math.sign(su) * (Math.abs(su) < 1 ? Math.max(0, U - k) : U), z = Math.sign(sv) * (Math.abs(sv) < 1 ? Math.max(0, V - k) : V), X = mx + x * C - z * Si, Z = mz + x * Si + z * C; p.push(X, hoch(X, Z), Z); c.push(1, 1, 1, al); }
    for (let i = 1; i < 7; i++) ix.push(i0, i0 + i + 1, i0 + i); for (const o of [0, 8]) for (let i = 0; i < 8; i++) { const q = (i + 1) % 8; ix.push(i0 + o + i, i0 + o + q, i0 + o + 8 + i, i0 + o + q, i0 + o + 8 + q, i0 + o + 8 + i); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#241c48', vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.name = 'b_kontakt'; m.renderOrder = 1; return m;
}

export function baueBrooklyn(scene, M, { schatten = false, strasse = null, dinge = null } = {}) {
  const P = planeBrooklyn(), welt = new THREE.Group(), zellen = new Map(), schilder = [], bilder = [], glas = new Form(), gruen = new Laub(), ls = laubStoff(laubBild()); welt.name = 'brooklyn'; scene.add(welt);
  const zelle = (x, z) => { const k = Math.floor(x / ZELLE) + ',' + Math.floor(z / ZELLE); let f = zellen.get(k); if (!f) zellen.set(k, f = new Form()); return f; };
  for (const h of HAEUSER) {
    const a = lage(h).a, f = zelle(h.x, h.z);
    f.in(h.x, 0, h.z, a, () => { glas.stapel.push(glas.m); glas.m = f.m; baueHaus(f, h, glas, schilder); glas.m = glas.stapel.pop(); });
  }
  baueHochbahn(zelle); baueRest(zelle, schilder, glas, bilder); baueFuelle(zelle, schilder, gruen, bilder); baueGeschichten(zelle);
  for (const [typ, x, z, a] of AUTOS_B) if (SEDAN[typ]) zelle(x, z).in(x, 0, z, a, (f) => limousine(f, x > 0 && typ === 'limo' ? '#a8352b' : SEDAN[typ], typ === 'taxi'));
  const stoff = bauStoff(), zug = baueUnfall(zelle, stoff), zeichen = baueZeichen(zelle, stoff); baueAtlas(zelle, bilder); bauePlakate(zelle, bilder);
  for (const [k, f] of zellen) { if (!f.i.length) continue; const me = new THREE.Mesh(f.geometrie(), stoff); me.name = 'b_bau_' + k; me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; welt.add(me); }
  welt.add(grund(), kontakt(P.kaesten), schilderNetz(schilder), bilderNetz(bilder), kulisse());
  { const g = new THREE.Mesh(glas.geometrie(), new THREE.MeshStandardMaterial({ color: '#bcd6dc', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.2, depthWrite: false })); g.name = 'b_glas'; welt.add(g); }
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2).translate(1257.4, -2.6, -300), new THREE.MeshStandardMaterial({ color: '#1f8fb0', roughness: 0.16, metalness: 0.1 })), n = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900).rotateX(-Math.PI / 2).translate(-300, -2.65, -720), w.material); w.name = 'b_wasser'; n.name = 'b_wasser2'; welt.add(w, n); const q = new THREE.Mesh(new THREE.PlaneGeometry(520, 3).translate(0, -1.4, 0).rotateY(Math.PI / 2).translate(57.4, 0, 0), new THREE.MeshStandardMaterial({ color: '#8f887a', roughness: 0.9 })); q.name = 'b_kai'; welt.add(q); }
  const baender = sonnenbaender(); welt.add(baender);
  // trees
  { const g = new THREE.Mesh(gruen.geometrie(), ls); g.name = 'b_buesche'; g.castShadow = g.receiveShadow = true; welt.add(g); }
  { const r = lcg(3), sorten = [baum(1), baum(2), baum(3)], orte = [...BAEUME, [18.6, 84], [-8.6, 82], [52, 80], [-20, -80], [30, -74], [48, -78]];
    sorten.forEach(([st, la], i) => { const L = orte.filter((_, n) => n % 3 === i); for (const [g, mm, n] of [[st, stoff, 'stamm'], [la, ls, 'laub']]) { const im = new THREE.InstancedMesh(g, mm, L.length); im.name = 'b_baum_' + n + i; L.forEach(([x, z], j) => { const s = 0.98 + ((x * 7 + z * 13) % 5 + 5) % 5 * 0.05; im.setMatrixAt(j, new THREE.Matrix4().compose(new THREE.Vector3(x, BORD, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.round(x * 3 + z) * Math.PI / 2), new THREE.Vector3(s, s, s))); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; welt.add(im); } });
    // fallen leaves: thin at the trees, thicker along the kerb
    const arten = bodenBlaetter(), LM = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), c = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(), haufen = Array.from({ length: 46 }, () => { const [bx, bz] = BAEUME[r() * BAEUME.length | 0], w = r() < 0.5; return bx < 0 && bx > -14 ? [w ? 1 : 2, bx, bz + (r() - 0.5) * 16] : [0, bx + (r() - 0.5) * 6, bz + (r() - 0.5) * 6]; });
    for (const g of arten) {   // half of them lie in small drifts along kerbs and house fronts
      const n = 110, im = new THREE.InstancedMesh(g, LM, n); im.name = 'b_blaetter';
      for (let i = 0; i < n; i++) {
        let x, z; if (r() < 0.55) { const [k, hx, hz] = haufen[r() * haufen.length | 0], d = (r() + r() - 1); z = hz + d * 1.1; x = k === 1 ? biege(-5.95 + r() * r() * 0.5, z) : k === 2 ? biege(-10.9 + r() * r() * 0.6, z) : hx + (r() + r() - 1) * 0.9; } else { const [bx, bz] = BAEUME[r() * BAEUME.length | 0]; x = bx + (r() + r() - 1) * 4.6; z = bz + (r() + r() - 1) * 5; }
        const strasse = Math.abs(x - mitte(z)) < 6 || (z < STRASSE_B.querSued && z > STRASSE_B.querNord), s = 0.55 + r() * 0.65; im.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, (strasse ? 0.012 : BORD + 0.01) + r() * 0.02, z), q.setFromEuler(e.set((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5)), new THREE.Vector3(s, s, s))); im.setColorAt(i, c.set(['#e9a52c', '#cf7a22', '#f0c04a', '#a8501e', '#8f9a3a', '#c4602a'][r() * 6 | 0]));
      }
      im.receiveShadow = true; im.computeBoundingSphere(); welt.add(im);
    } }
  // things from the kits: a few meshes per kind, merged by material across all kinds
  { const kit = { ...(strasse || {}), ...(dinge || {}) }, nach = {}, v = new THREE.Vector3(), nm = new THREE.Matrix3(), m = new THREE.Matrix4();
    for (const [n, x, z, a] of DINGE_B) if (n !== 'blumenkuebel' && !EIGENE.has(n)) for (const { art, geo } of kit[n] || []) {
      const ton = art === 'putz' ? new THREE.Color(TON[n] || '#b9ab92') : null; const D = nach[art] || (nach[art] = { p: [], n: [], c: [], i: [] }), i0 = D.p.length / 3; m.makeRotationY(a).setPosition(x, Math.abs(x) < 6 ? 0 : BORD, z); nm.getNormalMatrix(m); const A = geo.attributes;
      for (let i = 0; i < A.position.count; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(m); D.p.push(v.x, v.y, v.z); v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); D.n.push(v.x, v.y, v.z); D.c.push(Math.min(0.75, A.color.getX(i) * (ton ? ton.r : 1)), Math.min(0.75, A.color.getY(i) * (ton ? ton.g : 1)), Math.min(0.75, A.color.getZ(i) * (ton ? ton.b : 1))); }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) D.i.push(i0 + geo.index.getX(i)); else for (let i = 0; i < A.position.count; i++) D.i.push(i0 + i);
    }
    for (const [art, D] of Object.entries(nach)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3)); g.setIndex(D.i); const me = new THREE.Mesh(g, art === 'ziegel' || art === 'stein' || art === 'dach' || art === 'laub' ? M.matt : artMaterial(M, art)); me.name = 'b_dinge_' + art; me.castShadow = !/leucht|licht|glas/.test(art); me.receiveShadow = true; welt.add(me); } }
  // the train torn off its line, floating in the sky behind the street
  const schwebt = baueSchwebendes(stoff), anomalien = baueAnomalien(stoff); welt.add(zug, schwebt, anomalien, zeichen);
  const lichter = [...LAMPEN.map(([x, z]) => ({ x, y: 4.68, z, farbe: [1, 0.72, 0.4], breite: 1 })), ...KUGELN.map(([x, z]) => ({ x, y: 2.86, z, farbe: [1, 0.72, 0.4], breite: 1 }))];
  const linear = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, lack = { taxi: '#f5b31c', polizei: '#ffffff', transporter: '#8f9a8c', gelaende: '#3f6a5a', limo: '#8f2f2a' };
  const parken = AUTOS_B.filter(([typ]) => !SEDAN[typ]).map(([typ, x, z, ry]) => ({ typ, x, z, ry, farbe: linear(lack[typ]), laengs: Math.abs(Math.cos(ry)) > 0.5 }));
  return { welt, koll: P.kaesten, spuren: [], parken, dampf: [], karte: null, lichter, detail: { bloecke: [], anzahl: 0 }, detailSchritt: () => {}, AUTOFARBEN: ['#8f2f2a'], LIEFERFARBEN: ['#e9e2d0'], graubox: P, innen: [], zug,
    schritt(dt, t) { baender.userData.schritt(t); schwebt.position.y = Math.sin(t * 0.25) * 1.2; zug.position.y = Math.sin(t * 0.21) * 0.25; zug.userData.licht.visible = Math.sin(t * 1.3) + Math.sin(t * 7.1) * 0.6 > -0.5; zeichen.userData.schritt(dt, t); anomalien.children.forEach((m, i) => { if (m.name === 'b_anomalie') { m.position.y = m.userData.y ??= m.position.y; m.position.y += 0.12 + Math.sin(t * 0.7 + i * 2) * 0.12; m.rotation.y = Math.sin(t * 0.31 + i) * 0.05; } }); } };
}
