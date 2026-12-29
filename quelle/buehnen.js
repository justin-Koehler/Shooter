// Sets: rooms the story enters that are not part of the city (Hall 4, the hospital cellar, Brask Tower, KERN's copy of
// Station 9). They stand far out over the sea where nobody looks, closed on all sides; the director (ereignisse2.js)
// builds one when a mission needs it, brings the player there behind a fade and removes it afterwards.
// Layout is data (plan()), so tests can walk through it without a picture. Local frame: x, z around the origin, y up.
// The light is painted into the vertex colours from the set's lamps – cheap, warm and the same on every graphics level.
import * as THREE from 'three';

export const URSPRUNG = [-300, 305];   // world place of every set (sea, inside the playable bounds, no greybox collision)
export const weltOrt = (x, z, y = 0) => [URSPRUNG[0] + x, URSPRUNG[1] + z, y];

const F = { beton: '#8d8f92', boden: '#5d6066', dunkel: '#3a3d44', stahl: '#59636f', rost: '#8a4e2c', holz: '#9a6b3f', kiste: '#b07a45', rot: '#b5342b', gelb: '#e2ae2e', weiss: '#e9e6dc', fliese: '#a8c4c0', backstein: '#a5513a', blau: '#35557f', gruen: '#4f7a5a', glas: '#8fc6e8', teppich: '#3d3350', messing: '#c79a45' };

// Collects boxes. kasten(x0,x1,z0,z1,y0,y1,colour,{koll,glut,brenn})
class Plan {
  constructor(name, w, d, h) { this.name = name; this.w = w; this.d = d; this.h = h; this.teile = []; this.lampen = []; this.feuer = []; this.glut = []; this.orte = {}; this.umgebung = [0.3, 0.32, 0.38]; this.schilder = []; }
  kasten(x0, x1, z0, z1, y0, y1, farbe, o = {}) { this.teile.push({ x0, x1, z0, z1, y0, y1, farbe, koll: o.koll !== false, glut: o.glut || 0 }); return this; }
  lampe(x, y, z, c = [1, 0.8, 0.5], r = 14, koerper = true) { this.lampen.push({ x, y, z, c, r }); if (koerper) this.kasten(x - 0.5, x + 0.5, z - 0.12, z + 0.12, y, y + 0.1, '#fff0c8', { koll: false, glut: 1 }); return this; }
  // fire: burns those who stand in it (schritte2.js), lights its surroundings
  brand(x, z, r = 1.2, h = 2.2) { this.feuer.push({ x, z, r, h }); this.lampen.push({ x, y: 1.4, z, c: [1.5, 0.62, 0.18], r: 7 + r * 3 }); return this; }
  // walls all round with door gaps: { seite:'n'|'s'|'w'|'o', a, b, h }
  huelle(farbe, bodenF, deckeF, tueren = [], t = 0.5) {
    const X = this.w / 2, Z = this.d / 2, H = this.h;
    this.kasten(-X - t, X + t, -Z - t, Z + t, -0.4, 0, bodenF); this.kasten(-X - t, X + t, -Z - t, Z + t, H, H + 0.3, deckeF);
    const wand = (s, a0, a1, y0, y1) => { if (a1 - a0 < 0.01) return; if (s === 'n') this.kasten(a0, a1, -Z - t, -Z, y0, y1, farbe); if (s === 's') this.kasten(a0, a1, Z, Z + t, y0, y1, farbe); if (s === 'w') this.kasten(-X - t, -X, a0, a1, y0, y1, farbe); if (s === 'o') this.kasten(X, X + t, a0, a1, y0, y1, farbe); };
    for (const s of ['n', 's', 'w', 'o']) {
      const e = s === 'n' || s === 's' ? X : Z, T = tueren.filter((q) => q.seite === s).sort((p, q) => p.a - q.a); let a = -e;
      for (const q of T) { wand(s, a, q.a, 0, H); wand(s, q.a, q.b, q.h || 2.6, H); a = q.b; }
      wand(s, a, e, 0, H);
    }
    return this;
  }
  regal(x, z0, z1, h = 5) {   // warehouse rack along z with crates
    for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / Math.max(1, Math.round((z1 - z0) / 4))) for (const s of [-0.7, 0.7]) this.kasten(x + s - 0.07, x + s + 0.07, z - 0.07, z + 0.07, 0, h, F.blau, { koll: false });
    for (const y of [0.25, 1.9, 3.5]) if (y < h) this.kasten(x - 0.8, x + 0.8, z0, z1, y, y + 0.12, F.rost, { koll: y < 1 });
    let n = 0; for (let z = z0 + 0.9; z < z1 - 0.5; z += 1.7) for (const y of [0.37, 2.02]) { n = (n * 7 + 5) % 11; if (n < 3) continue; const g = 0.55 + (n % 4) * 0.07; this.kasten(x - g, x + g, z - g, z + g, y, y + 0.8 + (n % 3) * 0.2, n % 2 ? F.kiste : F.holz, { koll: false }); }
    this.kasten(x - 0.8, x + 0.8, z0, z1, 0, 3, F.holz, { nur: true }); this.teile.at(-1).unsichtbar = true; return this;
  }
  schild(text, x, y, z, w, h, blick, farbe = '#ffffff', grund = '#1f6b3a', glut = 1) { this.schilder.push({ text, x, y, z, w, h, blick, farbe, grund, glut }); return this; }
}

const SAETZE = {
  // Hall 4 on the night of the fire. Exit in the south (+z), the steel door with the knocking in the north.
  halle4() {
    const P = new Plan('halle4', 40, 64, 10);
    P.umgebung = [0.3, 0.17, 0.12];
    P.huelle('#7a5a4a', '#4a4440', '#2c2725', [{ seite: 's', a: -2.2, b: 2.2, h: 4 }]);
    for (let z = -28; z <= 28; z += 8) { P.kasten(-20, 20, z - 0.2, z + 0.2, 8.6, 9.1, F.stahl, { koll: false }); for (const x of [-19.6, 19.6]) P.kasten(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0, 10, F.stahl); }
    for (const [x, a, b] of [[-13, -14, 6], [-13, 12, 26], [-6, -18, -2], [-6, 8, 24], [6, -14, 2], [6, 10, 24], [13, -22, -6], [13, 0, 22]]) P.regal(x, a, b);
    // the way is bent by fallen girders
    P.kasten(-6, 6, 5.0, 5.6, 0, 1.3, F.rost); P.kasten(-12.2, -6.8, 7.8, 8.3, 0, 1.4, F.rost); P.kasten(6.8, 12.2, -7.2, -6.7, 0, 1.4, F.rost); P.kasten(-5.2, 5.2, -15.6, -15, 0, 1.5, F.rost);
    // the small office behind the steel door: here he lies
    P.kasten(-6, -1.1, -23.3, -23, 0, 4, F.beton); P.kasten(1.1, 6, -23.3, -23, 0, 4, F.beton); P.kasten(-1.1, 1.1, -23.3, -23, 2.5, 4, F.beton);
    P.kasten(-6.3, -6, -32, -23, 0, 4, F.beton); P.kasten(6, 6.3, -32, -23, 0, 4, F.beton); P.kasten(1.2, 2.9, -22.95, -22.8, 0, 2.5, F.stahl);
    P.kasten(3, 5.4, -31, -29.8, 0, 0.9, F.holz); P.kasten(-5.6, -4.8, -31, -26, 0, 2.2, F.gruen);
    for (const [x, z, r] of [[-9.5, 2, 1.2], [0, 4.0, 1.0], [9.6, -9, 1.3], [-16.6, 18, 1.4], [16.8, 8, 1.3], [-2.6, -17.4, 1.1], [3.4, -20, 1], [-9.6, -10, 1], [9.4, 16, 1], [-16.8, -22, 1.5], [16.4, -27, 1.5], [2.4, 13, 0.9], [-10, 22, 1.1]]) P.brand(x, z, r, 2 + r);
    P.lampen.push({ x: 0, y: 3, z: 34, c: [1.5, 1.7, 2.1], r: 14 }); P.kasten(-2.4, 2.4, 32.9, 33.0, 0, 4, '#e8f4ff', { glut: 1 });
    P.schild('EXIT', 0, 4.8, 31.9, 3, 0.9, Math.PI, '#eafff0', '#1c8a46');
    P.schild('HALL 4', -14, 6.5, 31.9, 7, 1.6, Math.PI, '#f0e8d8', '#6a2a20', 0.5);
    P.schild('NO SPRINKLERS INSTALLED – BRASK BAU, PHASE 2', 0, 3.2, -22.97, 1.9, 0.4, 0, '#2a2a2a', '#d8c46a', 0.6);
    Object.assign(P.orte, { start: [0, 27], ausgang: [0, 31], tuer: [0, -21.4], wendt: [-2.4, -28.5] });
    P.rauch = 26; P.glutregen = true;
    return P;
  },
  // the same warehouse six years earlier in spirit: Orders and Doubt play in a burning storehouse on the quay
  lager() {
    const P = new Plan('lager', 26, 46, 7);
    P.umgebung = [0.34, 0.2, 0.14];
    P.huelle('#8a6248', '#5a4c40', '#3a2f28', [{ seite: 's', a: -2, b: 2, h: 3.4 }]);
    P.kasten(-13, -3, 7.8, 8.2, 0, 7, F.backstein); P.kasten(0, 13, 7.8, 8.2, 0, 7, F.backstein); P.kasten(-3, 0, 7.8, 8.2, 2.6, 7, F.backstein);
    P.kasten(-13, 4, -8.2, -7.8, 0, 7, F.backstein); P.kasten(7, 13, -8.2, -7.8, 0, 7, F.backstein); P.kasten(4, 7, -8.2, -7.8, 2.6, 7, F.backstein);
    for (const [x, a, b] of [[-9, -4, 5], [-3, -5, 3], [9, -3, 6], [-9, -20, -11], [0, -21, -12], [9, 11, 20], [-9, 11, 20]]) P.regal(x, a, b, 4);
    for (const [x, z, r] of [[-11, 0, 1.2], [4, 1.5, 1], [11.4, -5.6, 1.1], [-5.6, -16, 1.1], [4.4, -19, 1.2], [11, -16, 1.4], [5, 14, 0.8], [-5, 18, 0.9]]) P.brand(x, z, r, 1.8 + r);
    P.lampen.push({ x: 0, y: 3, z: 24, c: [1.3, 1.5, 1.9], r: 12 }); P.kasten(-2.2, 2.2, 23.9, 24, 0, 3.4, '#e8f4ff', { glut: 1 });
    P.schild('QUAY 7 · STORE', 6, 5.6, 22.9, 6, 1, Math.PI, '#f0e8d8', '#5a3a24', 0.5);
    Object.assign(P.orte, { start: [0, 20], ausgang: [0, 22], links: [-6, 2], rechts: [6.4, -2.6], hinten: [5.6, -14], ziel: [-11, -20] });
    P.rauch = 18; P.glutregen = true;
    return P;
  },
  // the cellar of St. Florian: a dark corridor, four side rooms, water pipes, emergency light
  keller() {
    const P = new Plan('keller', 34, 30, 3.4);
    P.umgebung = [0.2, 0.24, 0.27];
    P.huelle('#8fa8a4', '#5f6b6a', '#4a5452', [{ seite: 's', a: -1.4, b: 1.4 }]);
    // corridor x −2..2 with doors into the rooms, a cross passage at the back
    for (const s of [-1, 1]) for (const [a, b] of [[-15, -12.4], [-10.6, -3.4], [-1.6, 5.4], [7.2, 15]]) { const x0 = s < 0 ? -2.3 : 2, x1 = s < 0 ? -2 : 2.3; P.kasten(x0, x1, a, b, 0, 3.4, F.fliese); }
    for (const s of [-1, 1]) for (const a of [-10.6, -1.6, 5.4]) { const x0 = s < 0 ? -2.3 : 2, x1 = s < 0 ? -2 : 2.3; P.kasten(x0, x1, a - 1.8 + (a === 5.4 ? 1.8 : 0), a + (a === 5.4 ? 1.8 : 0), 2.3, 3.4, F.fliese); }
    for (const s of [-1, 1]) for (const z of [-6.8, 1.9]) P.kasten(s < 0 ? -17 : 2.3, s < 0 ? -2.3 : 17, z - 0.15, z + 0.15, 0, 3.4, F.fliese);
    for (const [x, z] of [[-12, 8], [-8, 11], [9, 9], [13, 5], [-13, -2], [8, -4], [13, -11], [-9, -10]]) { P.kasten(x - 1, x + 1, z - 0.45, z + 0.45, 0.35, 0.65, F.weiss); P.kasten(x - 1, x - 0.94, z - 0.45, z + 0.45, 0, 1.1, F.stahl, { koll: false }); }
    for (const x of [-1.7, 1.75]) P.kasten(x - 0.09, x + 0.09, -15, 15, 2.9, 3.08, F.rost, { koll: false });
    P.kasten(5, 7, -14.6, -13.4, 0, 2.1, F.stahl); P.kasten(-6, -4.6, 13.2, 14.6, 0, 1.6, F.rot);
    for (const [x, z] of [[0, 11], [0, 1], [0, -10], [-10, 8], [10, 8], [-10, -2], [10, -2], [10, -11], [-10, -11]]) P.lampe(x, 3.2, z, x ? [0.75, 0.95, 1] : [1.1, 0.35, 0.25], x ? 8 : 9);
    P.lampen.push({ x: 0, y: 2, z: 17, c: [1.2, 1.3, 1.5], r: 7 }); P.kasten(-1.6, 1.6, 16, 16.1, 0, 2.6, '#dff0ff', { glut: 1 });
    P.schild('EXIT ↑', 0, 2.85, 14.9, 1.6, 0.4, Math.PI, '#eafff0', '#1c8a46');
    P.schild('CELLAR WARD', 0, 2.7, -14.9, 3, 0.5, 0, '#20343a', '#bcd8d4', 0.7);
    Object.assign(P.orte, { start: [0, 13], ausgang: [0, 14.2], betten: [[-11, 9.2], [10, 7.6], [-12, -3.2], [12, -9.6]] });
    P.rauch = 8;
    return P;
  },
  // Brask Tower: the lobby (south), a service corridor, and the locked office at the top (north part) – one floor plan
  turm() {
    const P = new Plan('turm', 36, 66, 7);
    P.umgebung = [0.33, 0.33, 0.42];
    P.huelle('#4a4a5e', '#30303c', '#23232c', [{ seite: 's', a: -1.6, b: 1.6 }]);
    // lobby z 8..33
    P.kasten(-18, -2, 7.7, 8.3, 0, 7, '#5a5570'); P.kasten(2, 18, 7.7, 8.3, 0, 7, '#5a5570'); P.kasten(-2, 2, 7.7, 8.3, 2.8, 7, '#5a5570');
    for (const x of [-11, 11]) for (const z of [13, 20, 27]) { P.kasten(x - 0.8, x + 0.8, z - 0.8, z + 0.8, 0, 7, '#7d7893'); P.kasten(x - 0.95, x + 0.95, z - 0.95, z + 0.95, 0, 0.3, F.messing); }
    P.kasten(-4.5, 4.5, 14.6, 15.6, 0, 1.15, '#8a6a4a'); P.kasten(-4.7, 4.7, 14.5, 15.7, 1.15, 1.25, F.messing, { koll: false });
    P.kasten(-1.8, 1.8, 9, 33, 0, 0.02, F.teppich, { koll: false });
    for (const [x, z] of [[-15.5, 24], [15.5, 17], [-15.5, 12], [15.5, 29]]) P.kasten(x - 1.6, x + 1.6, z - 0.6, z + 0.6, 0, 0.75, '#6a5a86');
    P.schild('BRASK BAU', 0, 5, 8.36, 7, 1.3, 0, '#f2b82a', '#2a2836'); P.schild('BUILT SO NOBODY HAS TO DECIDE', 0, 3.6, 8.36, 6, 0.5, 0, '#d8d4e8', '#2a2836', 0.7);
    // corridor z −9..8 with niches
    P.kasten(-18, -4, -9, 7.7, 0, 7, '#3c3b4c'); P.kasten(4, 18, -9, 7.7, 0, 7, '#3c3b4c'); P.kasten(-4, -2.6, -2, -1.4, 0, 3, '#5a5570'); P.kasten(2.6, 4, 2, 2.6, 0, 3, '#5a5570');
    // the office z −33..−9: he is locked in behind a glass partition
    P.kasten(-18, -1.2, -9.4, -9, 0, 7, '#5a5570'); P.kasten(1.2, 18, -9.4, -9, 0, 7, '#5a5570'); P.kasten(-1.2, 1.2, -9.4, -9, 2.6, 7, '#5a5570');
    P.kasten(-7, 7, -29.6, -28, 0, 1, F.holz); P.kasten(-7.2, 7.2, -29.8, -27.9, 1, 1.12, '#2c2430', { koll: false });
    for (const x of [-14, 14]) P.kasten(x - 2, x + 2, -31.8, -31, 0, 3.6, '#5b4636');
    P.kasten(-10, -7, -20, -17, 0, 0.8, '#d8d4c8'); for (let i = 0; i < 9; i++) P.kasten(-9.8 + (i % 3), -9.2 + (i % 3), -19.7 + Math.floor(i / 3), -19.1 + Math.floor(i / 3), 0.8, 1.1 + ((i * 7) % 5) * 0.28, i === 4 ? F.rot : F.weiss, { koll: false });   // the model of the city
    P.fenster = { x0: -16, x1: 16, y0: 1, y1: 5.6, z: -32.9 };
    for (const [x, z] of [[-8, 27], [8, 27], [-8, 18], [8, 18], [0, 11], [0, 4], [0, -4]]) P.lampe(x, 6.6, z, [1.1, 0.95, 0.75], 12);
    P.lampe(0, 5.5, -28, [1.3, 0.95, 0.55], 12); P.lampe(-9, 5.5, -18, [0.8, 0.9, 1.2], 10); P.lampe(10, 5.5, -16, [0.8, 0.9, 1.2], 10);
    Object.assign(P.orte, { start: [0, 31], empfang: [0, 17.4], gang: [0, 6], buero: [0, -11.5], brask: [2.2, -26.6], lift: [0, -11] });
    return P;
  },
  // two roofs over the harbour with a gap between them (The Defector: "Jump. I will catch you."; A Quiet Evening: the cinema roof)
  dach() {
    const P = new Plan('dach', 26, 46, 30), T = 14; P.offen = true; P.umgebung = [0.62, 0.6, 0.66];
    const block = (z0, z1, farbe) => { P.kasten(-9, 9, z0, z1, 0, T, farbe); for (const [a, b, c, d] of [[-9, -8.6, z0, z1], [8.6, 9, z0, z1]]) P.kasten(a, b, c, d, T, T + 0.9, F.beton); for (let x = -7.5; x < 8; x += 3) for (let y = 2; y < T - 2; y += 3) for (const z of [z0 - 0.03, z1 + 0.03]) P.kasten(x, x + 1.4, z - 0.03, z + 0.03, y, y + 1.7, (x * 7 + y) % 4 < 2 ? '#ffd890' : '#2c3140', { koll: false, glut: (x * 7 + y) % 4 < 2 ? 0.8 : 0.4 }); };
    block(4, 22, F.backstein); block(-22, -1.5, '#8d6a5a');
    P.kasten(-9, 9, 21.6, 22, T, T + 0.9, F.beton); P.kasten(-9, 9, -22, -21.6, T, T + 0.9, F.beton);
    P.kasten(-6.5, -3.5, 13, 17, T, T + 2.6, '#7a4a3c'); P.kasten(5, 7.4, 8, 10, T, T + 1.2, F.stahl); P.kasten(4.6, 7, -12, -8, T, T + 1.1, F.stahl); P.kasten(-7.6, -4.4, -19, -16.4, T, T + 2.5, '#7a4a3c');
    P.kasten(-1.5, 1.5, 3.4, 4, T - 0.2, T, F.gelb, { koll: false }); P.kasten(-1.5, 1.5, -1.5, -0.9, T, T + 0.02, F.gelb, { koll: false });
    for (const x of [5.2, 6.4]) P.kasten(x - 0.4, x + 0.4, -17.4, -16.6, T, T + 0.9, '#e8c060');   // beehives
    for (const [x, z] of [[-5, 12], [6, 18], [-5, -6], [6, -19]]) P.lampe(x, T + 2.8, z, [1.2, 0.85, 0.5], 11);
    Object.assign(P.orte, { start: [0, 19], kante: [0, 5], drueben: [0, -5], ausgang: [-6, -14], aussicht: [0, -19.5] }); return P;
  },
  // KERN's memory of Station 9: too clean, too even, the clock stands at 23:47
  wache() {
    const P = new Plan('wache', 30, 26, 6);
    P.umgebung = [0.42, 0.4, 0.42];
    P.huelle('#b7644a', '#6e6a68', '#4c4644', [{ seite: 's', a: -2.4, b: 2.4, h: 4 }]);
    P.kasten(-15, 15, 12.7, 13, 0, 1.1, '#d9d2c4', { koll: false }); P.kasten(-15, 15, -13, -12.7, 0, 1.1, '#d9d2c4', { koll: false });
    // the engine, lockers, helmets, the board with the names, the pole
    P.kasten(-13, -9, -8, 2, 0.5, 3.1, F.rot); P.kasten(-12.8, -9.2, 2, 4.4, 0.5, 2.6, F.rot); P.kasten(-12.9, -9.1, 3, 4.45, 1.7, 2.5, F.glas, { koll: false }); P.kasten(-13.05, -8.95, -7.8, 4.2, 1.1, 1.3, F.weiss, { koll: false });
    for (const z of [-6, 2.6]) P.kasten(-13.1, -8.9, z - 0.6, z + 0.6, 0, 1.1, '#1a1b1e', { koll: false });
    P.kasten(-12.4, -9.6, 0.4, 1.4, 3.1, 3.3, '#4a7aff', { koll: false, glut: 0.9 });
    for (let i = 0; i < 9; i++) { P.kasten(4 + i * 1.15, 5.05 + i * 1.15, -12.6, -11.7, 0, 2.1, i === 4 ? F.gelb : F.stahl); P.kasten(4.3 + i * 1.15, 4.75 + i * 1.15, -12.4, -11.95, 2.1, 2.4, i === 4 ? F.weiss : F.rot, { koll: false }); }
    P.kasten(-0.08, 0.08, -9.08, -8.92, 0, 6, F.messing); P.kasten(8, 13, 7, 8.4, 0, 0.95, F.holz);
    P.schild('212', 14.9, 3, 0, 4.5, 2.6, -Math.PI / 2, '#e9e2cc', '#23211f', 0.5); P.schild('23:47', 0, 4.6, -12.65, 1.8, 0.8, 0, '#ff5a3a', '#17181b'); P.schild('STATION 9', 0, 5.2, 12.95, 5, 0.7, Math.PI, '#f2c21a', '#33201c', 0.7);
    for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) P.lampe(x, 5.6, z, [1.1, 0.92, 0.7], 13);
    P.kasten(-2.4, 2.4, 13.9, 14, 0, 4, '#0c0c10', { glut: 1 });
    Object.assign(P.orte, { start: [0, 9], mitte: [1, 0], tor: [0, 12] });
    return P;
  },
};
export const BUEHNEN = Object.keys(SAETZE);
export const plan = (name) => (SAETZE[name] ? SAETZE[name]() : null);
export const buehnenOrt = (name, ort) => { const o = plan(name).orte[ort]; return weltOrt(o[0], o[1]); };

// collision boxes of a set in world metres
export const kaestenVon = (P) => P.teile.filter((t) => t.koll).map((t) => ({ x0: URSPRUNG[0] + t.x0, x1: URSPRUNG[0] + t.x1, z0: URSPRUNG[1] + t.z0, z1: URSPRUNG[1] + t.z1, y0: t.y0, y1: t.y1, buehne: true }));

// ---- the picture -------------------------------------------------------------------------------
const _c = new THREE.Color();
const RICHT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
function licht(P, x, y, z, n) {
  const e = [P.umgebung[0] * (0.75 + 0.25 * n[1]), P.umgebung[1] * (0.75 + 0.25 * n[1]), P.umgebung[2] * (0.75 + 0.25 * n[1])];
  for (const l of P.lampen) {
    const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz) || 0.1; if (d > l.r) continue;
    const w = 0.3 + 0.7 * Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / d), a = (1 - d / l.r) ** 2 * w;
    e[0] += l.c[0] * a; e[1] += l.c[1] * a; e[2] += l.c[2] * a;
  }
  const ecke = n[1] === 0 ? 0.72 + 0.28 * Math.min(1, y / 0.9) : 1;   // darker where a wall meets the floor
  return e.map((v) => Math.min(1.7, v * ecke));
}
function netz(P) {
  const pos = [], col = [], idx = [];
  for (const t of P.teile) {
    if (t.unsichtbar) continue;
    const lo = [t.x0, t.y0, t.z0], hi = [t.x1, t.y1, t.z1]; _c.set(t.farbe);
    for (const n of RICHT) {
      const a = n.findIndex((v) => v !== 0), u = (a + 1) % 3, v = (a + 2) % 3, lu = hi[u] - lo[u], lv = hi[v] - lo[v];
      const nu = Math.max(1, Math.min(40, Math.ceil(lu / 1.8))), nv = Math.max(1, Math.min(40, Math.ceil(lv / 1.8))), s = pos.length / 3;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const q = [0, 0, 0]; q[a] = n[a] > 0 ? hi[a] : lo[a]; q[u] = lo[u] + lu * i / nu; q[v] = lo[v] + lv * j / nv;
        const L = t.glut ? [1.3 * t.glut, 1.3 * t.glut, 1.3 * t.glut] : licht(P, q[0], q[1], q[2], n), k = t.glut ? 1 : 0.94 + 0.12 * (((i * 13 + j * 7 + s) % 5) / 5);
        pos.push(...q); col.push(_c.r * L[0] * k, _c.g * L[1] * k, _c.b * L[2] * k);
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = s + i * (nv + 1) + j, r = p + nv + 1; if (n[a] > 0) idx.push(p, r, p + 1, r, r + 1, p + 1); else idx.push(p, p + 1, r, r, p + 1, r + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
}
function tafel(s) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(32, Math.round(512 * s.h / s.w)); const x = c.getContext('2d');
  x.fillStyle = s.grund; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = s.farbe; x.lineWidth = 6; x.strokeRect(5, 5, c.width - 10, c.height - 10);
  let g = c.height * 0.62; x.font = `bold ${g}px sans-serif`; while (x.measureText(s.text).width > c.width * 0.9) { g -= 2; x.font = `bold ${g}px sans-serif`; }
  x.fillStyle = s.farbe; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.text, c.width / 2, c.height * 0.53);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.material.color.setScalar(s.glut); m.position.set(s.x, s.y, s.z); m.rotation.y = s.blick; return m;
}
// the city at night behind Brask's window
function ausblick(f) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#141b3a'); g.addColorStop(0.55, '#5b3a63'); g.addColorStop(0.8, '#d8734a'); g.addColorStop(1, '#3a2a3c'); x.fillStyle = g; x.fillRect(0, 0, 1024, 256);
  let z = 5; const r = () => (z = (z * 73 + 41) % 997) / 997;
  for (let lage = 0; lage < 2; lage++) for (let a = 0; a < 1024;) { const w = 18 + r() * 50, h = 40 + r() * (lage ? 90 : 140); x.fillStyle = lage ? '#171527' : '#2c2542'; x.fillRect(a, 256 - h, w, h); for (let i = a + 4; i < a + w - 4; i += 7) for (let j = 256 - h + 6; j < 252; j += 9) if (r() < 0.32) { x.fillStyle = r() < 0.8 ? '#ffd27a' : '#8fd4ff'; x.fillRect(i, j, 3, 4); } a += w; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const o = new THREE.Group(), w = f.x1 - f.x0, h = f.y1 - f.y0, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, f.z); o.add(m);
  for (let i = 0; i <= 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.2), new THREE.MeshBasicMaterial({ color: 0x1d1c28, fog: false })); b.position.set(f.x0 + w * i / 6, (f.y0 + f.y1) / 2, f.z + 0.06); o.add(b); }
  return o;
}

let _flamme = null, _dunst = null;
const punktBild = (malen) => { const c = document.createElement('canvas'); c.width = c.height = 128; malen(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const flammenBild = () => _flamme || (_flamme = punktBild((x) => {
  for (const [r, h, f] of [[50, 118, 'rgba(255,70,10,.85)'], [36, 92, 'rgba(255,140,20,.95)'], [20, 60, 'rgba(255,226,120,1)']]) {
    x.filter = 'blur(5px)'; x.fillStyle = f; x.beginPath(); x.moveTo(64, 124 - h); x.bezierCurveTo(64 + r * 0.5, 124 - h * 0.55, 64 + r * 1.1, 118 - h * 0.2, 64, 122); x.bezierCurveTo(64 - r * 1.1, 118 - h * 0.2, 64 - r * 0.7, 124 - h * 0.5, 64, 124 - h); x.fill();
  }
}));
const dunstBild = () => _dunst || (_dunst = punktBild((x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));

// Flames, smoke and embers of a set; also used outside (Buried, Topping Out) with a list of fires
export class Brandbild {
  constructor(o, feuer, { rauch = 0, glut = null, h = 8 } = {}) {
    this.o = o; this.z = 0; this.L = []; this.R = []; this.G = null; this.h = h;
    for (const f of feuer) for (let i = 0; i < 4; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flammenBild(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })), a = i / 4 * 6.28 + f.x;
      m.position.set(f.x + Math.cos(a) * f.r * 0.45, (f.y || 0), f.z + Math.sin(a) * f.r * 0.45); m.center.set(0.5, 0.05); o.add(m); this.L.push({ m, f, p: a * 7, g: 0.75 + (i % 3) * 0.2 });
    }
    for (let i = 0; i < rauch; i++) { const f = feuer.length ? feuer[i % feuer.length] : { x: 0, z: 0 }, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dunstBild(), color: 0x1c1614, opacity: 0.4, transparent: true, depthWrite: false, fog: false })); o.add(m); this.R.push({ m, f, t: i / rauch }); }
    if (glut) {
      const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * glut[0]; p[i * 3 + 1] = Math.random() * h; p[i * 3 + 2] = (Math.random() - 0.5) * glut[1]; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.G = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffa040, size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); this.G.frustumCulled = false; o.add(this.G);
    }
  }
  schritt(dt) {
    this.z += dt; const z = this.z;
    for (const l of this.L) { const w = 0.8 + 0.2 * Math.sin(z * 9 + l.p) + 0.14 * Math.sin(z * 17 + l.p * 2); l.m.scale.set(l.f.r * 1.7 * l.g * (1.15 - w * 0.2), l.f.h * l.g * w, 1); l.m.material.rotation = 0.07 * Math.sin(z * 5 + l.p); }
    for (const r of this.R) { r.t = (r.t + dt * 0.13) % 1; r.m.position.set(r.f.x + Math.sin(r.t * 5 + r.f.z) * 0.8, 1.6 + r.t * (this.h - 2), r.f.z + r.t * 1.4); r.m.scale.setScalar(1.5 + r.t * 4.2); r.m.material.opacity = 0.42 * Math.sin(Math.PI * r.t); }
    if (this.G) { const p = this.G.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (0.5 + (i % 7) * 0.16); if (y < 0) y = this.h; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(z + i) * dt * 0.3); } p.needsUpdate = true; }
  }
}

export function baueBuehne(name) {
  const P = plan(name); if (!P) return null;
  const o = new THREE.Group(); o.position.set(URSPRUNG[0], 0, URSPRUNG[1]); o.add(netz(P));
  for (const s of P.schilder) o.add(tafel(s));
  if (P.fenster) o.add(ausblick(P.fenster));
  const brand = P.feuer.length || P.rauch ? new Brandbild(o, P.feuer, { rauch: P.rauch || 0, glut: P.glutregen ? [P.w, P.d] : null, h: P.h }) : null;
  const m4 = { x: URSPRUNG[0], z: URSPRUNG[1], w: P.w + 1, d: P.d + 1, dreh: 0 };
  // for the robots' way finding (gegner.js _innenZiel): one open room
  const bau = { name: 'buehne_' + name, lot: m4, unten: 0, oben: P.h, knoten: { aussen: { id: 'aussen', x: URSPRUNG[0], z: URSPRUNG[1], y: 0, nach: [] } } };
  return { name, P, o, offen: !!P.offen, brand, bau, kaesten: kaestenVon(P), feuer: P.feuer.map((f) => ({ ...f, x: f.x + URSPRUNG[0], z: f.z + URSPRUNG[1] })) };
}
