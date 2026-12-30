// Chalk (Mateo Rivera) nach Justins Konzeptbild, ganz im Code gebaut: Figur, SCRIBBLER, Ego-Arm, Kreidehand.
// Kleidung und Haut sind „Lofts“: Querschnitte entlang einer Achse, flach schattiert, damit der Stoff große kantige Falten wirft wie im Bild.
// Gleiche Form wie Ballast (ballastfigur.js): { teile, kinder, pos, quat }, Eckpunktfarben, Blick nach +z. Linke Seite = +x.
import * as THREE from 'three';
import { Bau } from './ballastfigur.js';

const F = { haut: '#a8683f', hautD: '#8f5433', lippe: '#7d412c', haar: '#1b1822', fade: '#5a3a2b', tuerkis: '#1f9a94', tuerkisD: '#16706e', hell: '#2fd6c8', pink: '#f0468f', pinkD: '#c22f74', gelb: '#ffc02a', gelbD: '#d9921a', creme: '#efe4d2', shirt: '#26222e', hose: '#37324a', hoseD: '#282439', dunkel: '#1e1b27', sohle: '#e8dccb', weiss: '#ffffff', metall: '#8b909c', gold: '#f2b632', kreide: '#f3eee0', band: '#d8c8a8' };
const _c = new THREE.Color(), rausch = (a, b, s) => { const x = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ringe: [y, rx, rz, x, z, form] – form 2 = Ellipse, größer = kastiger. o: { n, falte, seed, von, bis (offener Bogen, 0 = vorn), glatt, pos, rot }
function loft(b, art, farbe, ringe, o = {}) {
  const n = o.n || 14, falte = o.falte || 0, seed = o.seed || 1, offen = o.von !== undefined, von = offen ? o.von : 0, bis = offen ? o.bis : Math.PI * 2, P = [], I = [], m = offen ? n + 1 : n;
  ringe.forEach(([y, rx, rz, x = 0, z = 0, form = 2], r) => { for (let i = 0; i < m; i++) { const w = von + (bis - von) * (i + (o.glatt || r % 2 === 0 ? 0 : 0.5) * (offen ? 0 : 1)) / n, s = Math.sin(w), c = Math.cos(w), e = 2 / form, f = 1 + falte * rausch(i, r, seed); P.push(x + Math.sign(s) * Math.abs(s) ** e * rx * f, y + falte * 0.05 * rausch(r, i, seed + 3), z + Math.sign(c) * Math.abs(c) ** e * rz * f); } });
  for (let r = 0; r < ringe.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * m + i, d = r * m + (i + 1) % m, e = a + m, g = d + m; if (ringe[r + 1][0] > ringe[r][0]) I.push(a, d, e, d, g, e); else I.push(a, e, d, d, e, g); }
  if (!offen) for (const [r, um] of [[0, 1], [ringe.length - 1, 0]]) { const k = P.length / 3, [y, , , x = 0, z = 0] = ringe[r], hoch = (ringe[ringe.length - 1][0] > ringe[0][0]) !== !!um; P.push(x, y, z); for (let i = 0; i < n; i++) { const a = r * m + i, d = r * m + (i + 1) % m; if (hoch) I.push(k, a, d); else I.push(k, d, a); } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); if (!o.glatt) g = g.toNonIndexed(); g.computeVertexNormals();
  b.dazu(art, typeof farbe === 'function' ? '#ffffff' : farbe, g, o.pos, o.rot);
  if (typeof farbe === 'function') {   // Farbe je Dreieck: Farbflecken mit kantigem Rand
    const L = b.arten[art], q = L[L.length - 1], p = q.attributes.position, c = q.attributes.color;
    for (let i = 0; i < p.count; i += 3) { _c.set(farbe((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)); for (let j = i; j < i + 3; j++) { const f = c.getX(j); c.setXYZ(j, _c.r * f, _c.g * f, _c.b * f); } }
  }
  return b;
}
// Kreidestrich auf einer Fläche: Bänder zwischen den Punkten, z aus zAuf(x, y). seite: 1 nach vorn, -1 nach hinten
function strich(b, farbe, P, breit, zAuf, seite = 1, art = 'stoff') {
  const T = [], N = []; const Q = [];
  for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l / 0.03)); for (let j = 0; j < n; j++) Q.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n, ax + (bx - ax) * (j + 1) / n, ay + (by - ay) * (j + 1) / n]); }
  for (const [ax, ay, bx, by] of Q) { const l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l, nx = -uy * breit / 2, ny = ux * breit / 2, e = breit * 0.3, E = [[ax - ux * e + nx, ay - uy * e + ny], [ax - ux * e - nx, ay - uy * e - ny], [bx + ux * e - nx, by + uy * e - ny], [bx + ux * e + nx, by + uy * e + ny]].map(([x, y]) => [x, y, zAuf(x, y)]); for (const k of seite > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { T.push(...E[k]); N.push(0, 0.2, seite); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return b.dazu(art, farbe, g);
}
const bogen = (cx, cy, rx, ry, a, e, n = 12) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a + (e - a) * i / n) * rx, cy + Math.sin(a + (e - a) * i / n) * ry]);
const krone = (cx, cy, g) => [[-0.5, -0.32], [-0.6, 0.34], [-0.27, 0], [0, 0.46], [0.27, 0], [0.6, 0.34], [0.5, -0.32], [-0.5, -0.32]].map(([x, y]) => [cx + x * g, cy + y * g]);
// Doodles Grinsen, y nach oben
function grinsen(b, farbe, kf, cx, cy, g, breit, zAuf, seite = 1) {
  strich(b, kf, krone(cx, cy + g * 0.74, g * 0.66), breit, zAuf, seite); const o = bogen(cx, cy + g * 0.04, g * 0.56, -g * 0.12, 0.1, Math.PI - 0.1), u = bogen(cx, cy + g * 0.04, g * 0.56, -g * 0.52, 0.06, Math.PI - 0.06);
  strich(b, farbe, [...o, ...[...u].reverse(), o[0]], breit, zAuf, seite); for (const i of [3, 5, 7, 9]) strich(b, farbe, [o[i], u[i]], breit * 0.8, zAuf, seite);
  strich(b, farbe, [[cx - g * 0.46, cy + g * 0.36], [cx - g * 0.16, cy + g * 0.16]], breit * 1.3, zAuf, seite); strich(b, farbe, [[cx + g * 0.46, cy + g * 0.36], [cx + g * 0.16, cy + g * 0.16]], breit * 1.3, zAuf, seite);
}
const zAus = (ringe, plus) => (x, y) => { let i = 0; while (i < ringe.length - 2 && ringe[i + 1][0] < y) i++; const a = ringe[i], e = ringe[i + 1], t = klemm((y - a[0]) / (e[0] - a[0] || 1)), m = (k, d = 0) => (a[k] ?? d) + ((e[k] ?? d) - (a[k] ?? d)) * t, f = m(5, 2); return m(4) + m(2) * Math.max(0, 1 - Math.abs((x - m(3)) / m(1)) ** f) ** (1 / f) + plus; };

// ---------- Kopf (Ursprung: Halsansatz)
const SCHAEDEL = [[-0.012, 0.03, 0.03, 0, 0.066], [0.004, 0.05, 0.05, 0, 0.056, 2.3], [0.034, 0.067, 0.076, 0, 0.034, 2.5], [0.07, 0.079, 0.092, 0, 0.02, 2.4], [0.115, 0.087, 0.102, 0, 0.01, 2.3], [0.16, 0.089, 0.105, 0, 0.004, 2.3], [0.2, 0.084, 0.1, 0, 0, 2.2], [0.235, 0.064, 0.078, 0, -0.004], [0.252, 0.03, 0.036, 0, -0.006]];
function kopf() {
  const b = new Bau(), z = zAus(SCHAEDEL, 0.002);
  loft(b, 'haut', F.haut, [[-0.09, 0.054, 0.056, 0, -0.012], [-0.03, 0.05, 0.054, 0, -0.008], [0.05, 0.052, 0.056, 0, -0.012]], { n: 14, glatt: true }); loft(b, 'haut', F.haut, SCHAEDEL, { n: 26, glatt: true });
  // ausrasierte Seiten: dunkler Schatten auf der Haut, oben dichter
  loft(b, 'haut', F.fade, SCHAEDEL.slice(3, 8).map(([y, x, t, a, c, f]) => [y + 0.02, x + 0.0025, t + 0.0025, a, c, f]), { n: 22, von: 1.12, bis: 2 * Math.PI - 1.12, glatt: true }); loft(b, 'haut', F.haar, SCHAEDEL.slice(4, 8).map(([y, x, t, a, c, f]) => [y + 0.035, x + 0.005, t + 0.005, a, c, f]), { n: 22, von: 0.98, bis: 2 * Math.PI - 0.98, glatt: true });
  for (const s of [-1, 1]) {
    b.kugel('haut', F.haut, 0.024, [s * 0.09, 0.108, -0.006], [0.45, 1.1, 0.8], [0, s * 0.35, 0]); b.kugel('haut', F.hautD, 0.013, [s * 0.098, 0.108, 0.0], [0.4, 1.1, 0.8]); b.ring('metall', F.gold, 0.0085, 0.0024, [s * 0.098, 0.079, 0.004], [0, Math.PI / 2, 0], 12);
    // Augen: Weiß, Iris, Lid mit dichtem Rand
    const x = s * 0.036, y = 0.124; b.kugel('haut', F.weiss, 0.0175, [x, y, z(x, y) - 0.0105], [1.12, 0.68, 0.75], [0, s * 0.3, 0]); b.kugel('haut', '#3b2114', 0.0086, [x - 0.003, y, z(x, y) + 0.0008], [1, 1, 0.4]); b.kugel('haut', '#0b0809', 0.0045, [x - 0.003, y, z(x, y) + 0.0032], [1, 1, 0.4]); b.kugel('haut', F.weiss, 0.0018, [x - 0.0055, y + 0.003, z(x, y) + 0.0048]);
    b.kasten('haut', F.hautD, 0.041, 0.009, 0.014, 0.004, [x, y + 0.0125, z(x, y + 0.012) + 0.0005], [0.35, s * 0.35, -s * 0.1]); b.kasten('haut', F.haar, 0.042, 0.003, 0.008, 0.0014, [x, y + 0.0083, z(x, y + 0.008) + 0.004], [0, s * 0.35, -s * 0.1]);
    // Brauen: kräftig, die rechte hochgezogen; links die Narbe
    const h = s < 0 ? 0.008 : 0; if (s < 0) b.kasten('haut', F.haar, 0.05, 0.0125, 0.012, 0.004, [x, y + 0.03 + h, z(x, y + 0.036) + 0.001], [0, s * 0.32, -0.3]); else { b.kasten('haut', F.haar, 0.028, 0.0125, 0.012, 0.004, [x - 0.011, y + 0.025, z(x - 0.011, y + 0.025) + 0.002], [0, 0.22, 0.26]); b.kasten('haut', F.haar, 0.014, 0.011, 0.012, 0.004, [x + 0.018, y + 0.0315, z(x + 0.018, y + 0.031) + 0.001], [0, 0.5, 0.1]); b.kasten('haut', '#d79a72', 0.0035, 0.022, 0.006, 0.001, [x + 0.0075, y + 0.029, z(x + 0.0075, y + 0.029) + 0.0035], [0, 0.4, 0.25]); }
  }
  // Nase, Mund, Kinnbart
  loft(b, 'haut', F.haut, [[0.076, 0.012, 0.006, 0, 0.114], [0.083, 0.0185, 0.017, 0, 0.115], [0.095, 0.0135, 0.0165, 0, 0.116], [0.118, 0.0095, 0.011, 0, 0.111], [0.14, 0.01, 0.007, 0, 0.106]], { n: 10, glatt: true });
  { const M = bogen(0.004, 0.0585, 0.031, -0.0125, 0.32, Math.PI - 0.12, 10); strich(b, '#4a2018', M, 0.0085, (x, y) => z(x, y) + 0.0015, 1, 'haut'); strich(b, F.weiss, M.slice(1, 9).map(([x, y]) => [x, y + 0.0012]), 0.0045, (x, y) => z(x, y) + 0.0024, 1, 'haut'); strich(b, F.lippe, M.slice(2, 9).map(([x, y]) => [x, y - 0.0075]), 0.0055, (x, y) => z(x, y) + 0.0018, 1, 'haut'); }
  strich(b, F.haar, [[-0.014, 0.024], [0, 0.0265], [0.014, 0.024], [0.011, 0.012], [-0.011, 0.012], [0, 0.018]], 0.011, (x, y) => z(x, Math.max(0.008, y)) + 0.002, 1, 'haut');
  // Farbe auf den Wangen
  strich(b, F.hell, [[-0.066, 0.095], [-0.046, 0.088]], 0.0085, (x, y) => z(x, y) + 0.0015, 1, 'haut'); strich(b, F.hell, [[-0.064, 0.08], [-0.05, 0.076]], 0.006, (x, y) => z(x, y) + 0.0015, 1, 'haut'); strich(b, F.pink, [[0.054, 0.086], [0.062, 0.089]], 0.007, (x, y) => z(x, y) + 0.0015, 1, 'haut');
  // Locken: dichte kantige Knäuel auf dem Oberkopf, vorn links türkis
  let k = 0; for (const [y, r, n, g] of [[0.214, 0.093, 15, 0.027], [0.246, 0.078, 13, 0.029], [0.274, 0.05, 8, 0.03], [0.288, 0.016, 3, 0.029]]) for (let i = 0; i < n; i++) { const w = i / n * 6.283 + y * 40, s = Math.sin(w), c = Math.cos(w); if (y < 0.22 && c < -0.86) continue; const e = 1 + 0.16 * rausch(i, k, 2), hell = s > 0.3 && c > 0.05 && y > 0.21 && y < 0.28 && i % 3 !== 2; const q = new THREE.IcosahedronGeometry(g * e, 1); b.dazu('haar', hell ? F.hell : k % 4 ? F.haar : '#2a2633', q, [s * r * 0.98, y + 0.006 * rausch(k, 3, 5), c * r * 1.12 + 0.002], [k, k * 2, k * 3]); k++; }
  return b;
}

// ---------- Rumpf (Ursprung: Hüfte)
const BRUST = [[-0.06, 0.15, 0.105, 0, 0, 2.5], [0.04, 0.143, 0.1, 0, 0.002, 2.5], [0.14, 0.142, 0.1, 0, 0.006, 2.5], [0.26, 0.158, 0.11, 0, 0.01, 2.5], [0.36, 0.17, 0.112, 0, 0.008, 2.5], [0.43, 0.15, 0.095, 0, 0, 2.4], [0.475, 0.075, 0.068, 0, -0.008]];
function rumpf() {
  const b = new Bau(), z = zAus(BRUST, 0.004);
  loft(b, 'stoff', F.hose, [[-0.14, 0.13, 0.115, 0, 0, 2.4], [-0.07, 0.168, 0.13, 0, 0, 2.5], [0.0, 0.158, 0.116, 0, 0, 2.5], [0.025, 0.156, 0.113, 0, 0, 2.5]], { n: 18, falte: 0.025 }); loft(b, 'stoff', F.dunkel, [[0.0, 0.16, 0.118, 0, 0, 2.5], [0.034, 0.158, 0.115, 0, 0, 2.5]], { n: 18, glatt: true });
  loft(b, 'stoff', F.shirt, BRUST, { n: 22, glatt: true }); loft(b, 'stoff', '#33303d', [[0.028, 0.158, 0.114, 0, 0, 2.5], [0.05, 0.153, 0.11, 0, 0, 2.5]], { n: 20, falte: 0.02 }); grinsen(b, F.kreide, F.kreide, 0.004, 0.255, 0.115, 0.0075, z);
  // Jacke: vorn offen, bauschig, kurzer Bund, hoher Kragen
  const J = [[0.105, 0.172, 0.138, 0, -0.004, 2.3], [0.135, 0.178, 0.143, 0, -0.004, 2.3], [0.15, 0.194, 0.156, 0, -0.006, 2.3], [0.22, 0.203, 0.162, 0, -0.008, 2.3], [0.31, 0.206, 0.16, 0, -0.008, 2.3], [0.38, 0.198, 0.146, 0, -0.01, 2.3], [0.435, 0.158, 0.116, 0, -0.012, 2.2], [0.475, 0.104, 0.09, 0, -0.014]], O = { von: 0.56, bis: 2 * Math.PI - 0.56 };
  loft(b, 'stoff', F.tuerkisD, J.slice(0, 3), { n: 30, ...O, glatt: true }); loft(b, 'stoff', (x, y) => (y > 0.36 && x < -0.13 && rausch(Math.round(x * 30), Math.round(y * 30), 2) > 0.2 ? F.pink : F.tuerkis), J.slice(2), { n: 22, falte: 0.03, seed: 4, ...O });
  loft(b, 'stoff', '#cfe9e2', J.map(([y, x, t, a, c, f]) => [y, x - 0.007, t - 0.007, a, c, f]), { n: 22, ...O, glatt: true });
  loft(b, 'stoff', F.tuerkis, [[0.44, 0.112, 0.094, 0, -0.012], [0.49, 0.108, 0.1, 0, -0.012], [0.545, 0.122, 0.116, 0, -0.018]], { n: 16, von: 0.75, bis: 2 * Math.PI - 0.75, falte: 0.02 }); loft(b, 'stoff', F.tuerkisD, [[0.545, 0.122, 0.116, 0, -0.018], [0.5, 0.1, 0.092, 0, -0.012], [0.45, 0.092, 0.08, 0, -0.012]], { n: 16, von: 0.75, bis: 2 * Math.PI - 0.75, glatt: true });
  for (const s of [-1, 1]) { const x = Math.sin(0.56) ** (2 / 2.4); const P = J.map(([y, a, t, , c]) => [s * x * a, y, Math.cos(0.56) ** (2 / 2.4) * t + c + 0.002]); b.schlauch('metall', F.gold, 0.0042, P); b.kasten('metall', F.gold, 0.012, 0.03, 0.006, 0.002, [P[0][0], P[0][1] - 0.012, P[0][2] + 0.004]); b.kasten('stoff', F.tuerkisD, 0.075, 0.012, 0.012, 0.004, [s * 0.145, 0.205, 0.121], [0, s * 0.62, s * 0.35]); }
  // Kopfhörer um den Hals
  b.dazu('lack', F.dunkel, new THREE.TorusGeometry(0.096, 0.0125, 8, 22, Math.PI * 1.25).rotateX(Math.PI / 2).rotateY(-Math.PI * 0.125), [0, 0.51, 0.0], [0.28, 0, 0], [1.02, 1, 1.05]);
  for (const s of [-1, 1]) { const O2 = [s * 0.083, 0.452, 0.118], R = [0.12, s * 0.45, s * 0.12], G = new THREE.Euler(...R), n = new THREE.Vector3(0, 0, 1).applyEuler(G), an = (d) => O2.map((q, i) => q + n.getComponent(i) * d), rz = [Math.PI / 2 + 0.12, 0, -s * 0.45]; void rz; const cup = (art, f, r, h, d) => b.dazu(art, f, new THREE.CylinderGeometry(r, r * 1.06, h, 20).rotateX(Math.PI / 2), an(d), R); cup('gummi', F.dunkel, 0.043, 0.03, -0.018); cup('lack', F.gelb, 0.044, 0.022, 0.006); cup('lack', F.gelbD, 0.033, 0.006, 0.019); const kr = new Bau(); strich(kr, F.dunkel, krone(0, 0, 0.036), 0.005, () => 0); b.dazu('stoff', F.dunkel, kr.arten.stoff[0], an(0.0235), R); }
  // Gurt quer über die Brust, Tasche mit Kreiden an der linken Hüfte
  { const P = [[-0.17, 0.44], [-0.12, 0.36], [-0.04, 0.24], [0.05, 0.12], [0.13, 0.02], [0.165, -0.04]], zg = (x, y) => Math.max(z(x, y) + 0.012, y > 0.3 ? 0.125 : 0.1) + (x < -0.13 ? 0.02 : 0); strich(b, F.pink, P, 0.036, zg); strich(b, F.pinkD, P.map(([x, y]) => [x + 0.0135, y + 0.0115]), 0.006, (x, y) => zg(x, y) + 0.002); b.kasten('gummi', F.dunkel, 0.05, 0.034, 0.014, 0.004, [-0.092, 0.325, zg(-0.09, 0.32) + 0.004], [0, 0, 0.95]); b.kasten('gummi', F.dunkel, 0.05, 0.034, 0.014, 0.004, [0.118, 0.035, zg(0.118, 0.035) + 0.006], [0, 0, 0.88]); }
  const T = [0.186, -0.075, 0.075]; b.kasten('gummi', F.dunkel, 0.1, 0.105, 0.06, 0.012, T, [0, 0.55, 0]); b.kasten('stoff', F.hoseD, 0.07, 0.05, 0.02, 0.008, [T[0] + 0.018, T[1] - 0.012, T[2] + 0.028], [0, 0.55, 0]); [F.hell, F.pink, F.gelb].forEach((f, i) => { const p = [T[0] - 0.024 + i * 0.024, T[1] + 0.062, T[2] + 0.012 - i * 0.012]; b.rohr('lack', f, 0.0105, 0.0105, 0.06, p, [0.06, 0, (1 - i) * 0.08], 10); b.kugel('lack', F.weiss, 0.0098, [p[0], p[1] + 0.03, p[2]], [1, 0.6, 1]); });
  // Rucksack mit Doodle, Spraydosen in den Netztaschen
  const RZ = -0.235, R = [[0.0, 0.1, 0.05, 0, RZ, 3.4], [0.025, 0.142, 0.075, 0, RZ, 3.6], [0.14, 0.15, 0.084, 0, RZ, 3.6], [0.29, 0.146, 0.08, 0, RZ + 0.004, 3.6], [0.385, 0.124, 0.064, 0, RZ + 0.012, 3.2], [0.42, 0.07, 0.036, 0, RZ + 0.02, 3]], hz = zAus(R, 0.004), zr = (x, y) => 2 * RZ - hz(x, y);
  loft(b, 'stoff', (x, y, q) => (q < RZ && y < 0.12 && x > 0.05 + y * 0.4 ? F.pink : q < RZ && y < 0.08 && x < -0.07 ? F.gelb : q < RZ && y > 0.31 && x < -0.06 ? F.hell : F.hose), R, { n: 24, falte: 0.012 }); grinsen(b, F.kreide, F.gelb, 0, 0.195, 0.165, 0.011, zr, -1); strich(b, F.dunkel, bogen(0, 0.1, 0.128, 0.285, 0.25, Math.PI - 0.25, 18), 0.007, zr, -1);
  b.dazu('gummi', F.dunkel, new THREE.TorusGeometry(0.04, 0.0095, 8, 14, Math.PI), [0, 0.405, RZ + 0.02], [0, 0, 0], [1, 1, 1]);
  for (const s of [-1, 1]) { b.schlauch('stoff', F.pink, 0.0175, [[s * 0.085, 0.38, RZ + 0.05], [s * 0.115, 0.468, -0.11], [s * 0.14, 0.452, 0.0], [s * 0.165, 0.38, 0.118]]); b.kasten('gummi', F.dunkel, 0.058, 0.13, 0.085, 0.014, [s * 0.175, 0.075, RZ + 0.006]); b.kasten('stoff', F.metall, 0.062, 0.012, 0.088, 0.004, [s * 0.175, 0.135, RZ + 0.006]); const f = s > 0 ? F.pink : F.gelb, p = [s * 0.176, 0.14, RZ + 0.006]; b.rohr('metall', F.creme, 0.029, 0.029, 0.15, p, [0, 0, 0], 16); b.rohr('lack', f, 0.0298, 0.0298, 0.06, [p[0], p[1] + 0.028, p[2]], [0, 0, 0], 16); b.rohr('metall', F.metall, 0.013, 0.028, 0.02, [p[0], p[1] + 0.085, p[2]], [0, 0, 0], 16); b.rohr('lack', F.weiss, 0.01, 0.01, 0.024, [p[0], p[1] + 0.106, p[2]], [0, 0, 0], 10); }
  return b;
}

// ---------- Arme. Der rechte Ärmel (s = -1) ist bemalt
const bemalt = (x, y, z) => { const v = y * 9 + x * 5 + z * 4 + rausch(Math.round(x * 24), Math.round(z * 24), 7) * 0.45; return v > -0.62 ? F.tuerkis : v > -1.25 ? F.pink : v > -1.85 ? F.gelb : v > -2.3 ? F.pink : F.creme; };
function oberarm(s) { const b = new Bau(); loft(b, 'stoff', s < 0 ? (x, y, z) => (y > -0.09 ? F.tuerkis : bemalt(x, y + 0.03, z)) : F.tuerkis, [[0.06, 0.028, 0.034, -s * 0.05], [0.042, 0.056, 0.064, -s * 0.032], [0.004, 0.074, 0.083, -s * 0.012], [-0.06, 0.08, 0.087], [-0.13, 0.079, 0.084, s * 0.003], [-0.2, 0.084, 0.087, s * 0.006], [-0.25, 0.076, 0.078, s * 0.004], [-0.285, 0.052, 0.052]], { n: 11, falte: 0.06, seed: 3 + s }); return b; }
// Hand mit Handschuh: Handgelenk im Ursprung, Finger nach -y, Handrücken nach s·x. faust 0..1
function hand(b, s, faust, o = [0, 0, 0]) {
  const [X, Y, Z] = o; loft(b, 'gummi', F.dunkel, [[Y + 0.05, 0.036, 0.034, X, Z], [Y + 0.0, 0.034, 0.032, X, Z], [Y - 0.03, 0.026, 0.04, X, Z, 2.6], [Y - 0.07, 0.024, 0.047, X, Z + 0.002, 2.8], [Y - 0.095, 0.019, 0.044, X, Z + 0.002, 2.8]], { n: 14, glatt: true }); b.kasten('gummi', '#34303f', 0.05, 0.022, 0.078, 0.008, [X, Y + 0.022, Z]); b.kasten('lack', F.gelb, 0.012, 0.034, 0.046, 0.005, [X + s * 0.023, Y - 0.058, Z]);
  for (let i = 0; i < 4; i++) { const z = Z + 0.034 - i * 0.0225, l = [0.9, 1.05, 1, 0.82][i], w1 = 0.12 + faust * 1.15, w2 = w1 + 0.15 + faust * 1.35; let x = X, y = Y - 0.09; const teil = (f, r, lg, w, art) => { const dx = -s * Math.sin(w), dy = -Math.cos(w); b.dazu(art, f, new THREE.CapsuleGeometry(r, lg, 3, 8), [x + dx * lg / 2, y + dy * lg / 2, z], [0, 0, -s * w]); x += dx * lg; y += dy * lg; }; teil(F.dunkel, 0.0118, 0.032 * l, w1, 'gummi'); teil(F.haut, 0.0104, 0.026 * l, w2, 'haut'); teil(F.haut, 0.0096, 0.018 * l, w2 + faust * 0.7, 'haut'); }
  b.dazu('gummi', F.dunkel, new THREE.CapsuleGeometry(0.0135, 0.03, 3, 8), [X - s * 0.012, Y - 0.045, Z + 0.05], [-0.75, 0, s * 0.35]); b.dazu('haut', F.haut, new THREE.CapsuleGeometry(0.0112, 0.03, 3, 8), [X - s * 0.02, Y - 0.082, Z + 0.066], [-0.25 + faust * 0.2, 0, s * 0.45]);
}
function unterarm(s) {
  const b = new Bau(), f = s < 0 ? bemalt : F.tuerkis; loft(b, 'stoff', typeof f === 'function' ? (x, y, z) => f(x, y - 0.17, z) : f, [[0.05, 0.05, 0.05], [0.02, 0.077, 0.078], [-0.045, 0.086, 0.088], [-0.095, 0.08, 0.081], [-0.132, 0.053, 0.053]], { n: 11, falte: 0.07, seed: 9 + s }); loft(b, 'stoff', F.dunkel, [[-0.122, 0.052, 0.053], [-0.135, 0.056, 0.057], [-0.168, 0.053, 0.054], [-0.172, 0.04, 0.04]], { n: 16, glatt: true });
  loft(b, 'haut', F.haut, [[-0.16, 0.041, 0.042], [-0.2, 0.04, 0.042], [-0.25, 0.031, 0.033]], { n: 14, glatt: true }); hand(b, s, s < 0 ? 0.92 : 0.38, [0, -0.29, 0]); return b;
}
function bein(s) {
  const b = new Bau(), x = s * 0.02;   // Hüftgelenk im Ursprung, Sohle bei -0.93
  const spritz = (a, y, z) => (s < 0 && z > 0.03 && y < -0.5 && y > -0.64 && Math.abs(a * 1.2 - 0.02 - (y + 0.57)) < 0.045 ? F.hell : s < 0 && z > 0.03 && y > -0.4 && y < -0.26 && Math.abs(a - (y + 0.33)) < 0.05 ? F.pink : F.hose);
  loft(b, 'stoff', spritz, [[0.03, 0.066, 0.086, 0, 0], [-0.03, 0.09, 0.11, x * 0.4, 0, 2.2], [-0.14, 0.095, 0.112, x, 0.004, 2.1], [-0.25, 0.09, 0.102, x, 0.006], [-0.34, 0.083, 0.094, x, 0.012], [-0.42, 0.096, 0.108, x, 0.022], [-0.5, 0.086, 0.092, x, 0.004], [-0.58, 0.104, 0.11, x, 0.0], [-0.65, 0.099, 0.104, x, 0.006], [-0.7, 0.068, 0.07, x, 0]], { n: 13, falte: 0.055, seed: 12 + s });
  loft(b, 'stoff', F.hoseD, [[-0.69, 0.062, 0.064, x], [-0.7, 0.067, 0.069, x], [-0.74, 0.064, 0.066, x], [-0.745, 0.05, 0.05, x]], { n: 16, glatt: true }); loft(b, 'haut', F.haut, [[-0.73, 0.041, 0.043, x], [-0.79, 0.037, 0.04, x, -0.004], [-0.82, 0.04, 0.045, x]], { n: 12, glatt: true });
  // Cargotasche
  b.kasten('stoff', F.hoseD, 0.05, 0.15, 0.14, 0.016, [x + s * 0.092, -0.27, 0.005], [0, 0, s * 0.03]); b.kasten('stoff', F.hose, 0.056, 0.045, 0.148, 0.012, [x + s * 0.095, -0.212, 0.005], [0, 0, s * 0.03]); b.kasten('gummi', F.dunkel, 0.008, 0.02, 0.03, 0.003, [x + s * 0.125, -0.225, 0.005]);
  // Sneaker: rechts gelb, links pink; dicke kantige Sohle, Zuglasche, Klettbänder
  const f = s < 0 ? F.gelb : F.pink, fd = s < 0 ? F.gelbD : F.pinkD, dreh = (g) => g.rotateX(Math.PI / 2); void dreh;
  const S = (y0, y1, br, art, farbe, von, bis, h = 0) => { const P = [[von, br * 0.72], [von + 0.03, br * 0.92], [0, br], [bis - 0.1, br * 1.14], [bis - 0.04, br * 1.04], [bis, br * 0.66]], sh = new THREE.Shape(); P.forEach(([z, q], i) => sh[i ? 'lineTo' : 'moveTo'](q, -z)); [...P].reverse().forEach(([z, q]) => sh.lineTo(-q, -z)); const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0 - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }).rotateX(-Math.PI / 2); const p = g.attributes.position; if (h) for (let i = 0; i < p.count; i++) if (p.getY(i) > (y1 - y0) / 2) p.setY(i, p.getY(i) - Math.max(0, p.getZ(i) - 0.0) * h); g.computeVertexNormals(); b.dazu(art, farbe, g, [x, y0 + 0.006, 0.02]); };
  S(-0.93, -0.878, 0.05, 'gummi', F.sohle, -0.115, 0.205); S(-0.884, -0.862, 0.052, 'gummi', '#cfc0ab', -0.118, 0.19); S(-0.868, -0.79, 0.045, 'lack', F.dunkel, -0.105, 0.17, 0.38); S(-0.868, -0.822, 0.047, 'lack', f, 0.07, 0.186, 0.1);
  loft(b, 'lack', F.dunkel, [[-0.83, 0.052, 0.07, x, 0], [-0.78, 0.05, 0.062, x, -0.008], [-0.752, 0.054, 0.064, x, -0.01]], { n: 12 }); b.kasten('lack', F.creme, 0.106, 0.032, 0.05, 0.008, [x, -0.838, 0.0]); b.kasten('lack', f, 0.05, 0.075, 0.018, 0.006, [x, -0.768, 0.062], [-0.28, 0, 0]); b.kasten('lack', f, 0.03, 0.09, 0.014, 0.005, [x, -0.772, -0.08], [0.12, 0, 0]); for (const [y, z, w] of [[-0.797, 0.088, 0.55], [-0.818, 0.123, 0.42]]) b.kasten('gummi', fd, 0.096, 0.016, 0.03, 0.005, [x, y, z], [w, 0, 0]); { const kr = new Bau(); strich(kr, F.dunkel, krone(0, 0, 0.03), 0.0045, () => 0); b.dazu('stoff', F.dunkel, kr.arten.stoff[0], [x, -0.764, 0.0735], [-0.28, 0, 0]); }
  return b;
}

// ---------- SCRIBBLER: Lauf nach +z, Griff im Ursprung. Kreidestift, Druckluftpistole und Spraydose, mit Klebeband geflickt
function scribbler() {
  const b = new Bau(), oct = (art, f, r0, r1, h, z, y = 0.062, n = 8) => b.dazu(art, f, new THREE.CylinderGeometry(r1, r0, h, n).rotateX(Math.PI / 2), [0, y, z]);
  b.kasten('gummi', F.dunkel, 0.036, 0.112, 0.05, 0.012, [0, -0.025, -0.012], [0.28, 0, 0]); for (const y of [-0.045, -0.022, 0.0]) b.kasten('gummi', '#34303f', 0.04, 0.007, 0.05, 0.003, [0, y, -0.012 + y * 0.28], [0.28, 0, 0]); b.dazu('metall', F.metall, new THREE.TorusGeometry(0.024, 0.0045, 6, 14, Math.PI).rotateY(Math.PI / 2).rotateX(Math.PI), [0, 0.022, 0.04]); b.kasten('metall', F.gelb, 0.008, 0.026, 0.008, 0.003, [0, 0.012, 0.034], [-0.3, 0, 0]);
  b.kasten('lack', '#3b3747', 0.056, 0.064, 0.2, 0.014, [0, 0.062, 0.04]); b.kasten('lack', '#4b465a', 0.04, 0.022, 0.15, 0.008, [0, 0.099, 0.03]); b.kasten('lack', F.pinkD, 0.0585, 0.02, 0.085, 0.005, [0, 0.07, -0.005]); b.kasten('gummi', F.dunkel, 0.03, 0.05, 0.034, 0.01, [0, 0.066, -0.068]); oct('metall', F.metall, 0.018, 0.018, 0.03, -0.092);
  oct('metall', F.metall, 0.031, 0.031, 0.07, 0.17, 0.062, 12); oct('stoff', F.band, 0.0345, 0.0345, 0.03, 0.152, 0.062, 10); b.kasten('stoff', F.band, 0.061, 0.068, 0.024, 0.006, [0, 0.062, 0.098], [0, 0, 0.05]); b.kasten('stoff', '#c4b28e', 0.062, 0.069, 0.01, 0.004, [0, 0.062, 0.113], [0, 0.06, 0.02]); oct('gummi', F.dunkel, 0.036, 0.036, 0.02, 0.21, 0.062, 12);
  // Kompressor oben, Schlauch, Aufkleber
  b.rohr('metall', F.metall, 0.0125, 0.0125, 0.09, [0.022, 0.112, 0.06], [Math.PI / 2, 0, 0], 12); b.rohr('lack', F.gelb, 0.0135, 0.0135, 0.02, [0.022, 0.112, 0.08], [Math.PI / 2, 0, 0], 12); b.schlauch('gummi', F.hell, 0.0055, [[0.022, 0.112, 0.105], [0.036, 0.112, 0.14], [0.034, 0.088, 0.165], [0.028, 0.07, 0.17]]);
  for (const s of [-1, 1]) { const kr = new Bau(); strich(kr, s > 0 ? F.gelb : F.kreide, krone(0, 0, 0.03), 0.0045, () => 0); b.dazu('stoff', s > 0 ? F.gelb : F.kreide, kr.arten.stoff[0], [s * 0.0288, 0.07, 0.055], [0, s * Math.PI / 2, 0]); b.dazu('stoff', F.hell, new THREE.CircleGeometry(0.0115, 7), [s * 0.0288, 0.047, 0.012], [0, s * Math.PI / 2, 0]); b.dazu('stoff', F.gelb, new THREE.CircleGeometry(0.0085, 6), [s * 0.0288, 0.081, 0.08], [0, s * Math.PI / 2, 0.4]); b.dazu('stoff', F.pink, new THREE.CircleGeometry(0.01, 5), [s * 0.0293, 0.082, -0.04], [0, s * Math.PI / 2, 0.8]); }
  // Farbkammer: hängt vorn schräg darunter
  const K = [0, -0.005, 0.105]; b.rohr('metall', F.metall, 0.027, 0.031, 0.018, [K[0], K[1] + 0.04, K[2]], [0, 0, 0], 16); b.rohr('gummi', F.dunkel, 0.032, 0.029, 0.014, [K[0], K[1] - 0.052, K[2]], [0, 0, 0], 16); b.rohr('glas', '#ffd9ea', 0.0295, 0.0295, 0.082, K, [0, 0, 0], 18); b.kasten('stoff', F.creme, 0.004, 0.03, 0.03, 0.001, [0.0295, K[1] + 0.012, K[2]]); b.kasten('stoff', F.creme, 0.004, 0.03, 0.03, 0.001, [-0.0295, K[1] + 0.012, K[2]]);
  const farbe = new Bau(); farbe.rohr('lack', F.pink, 0.026, 0.026, 0.076, [0, 0.038, 0], [0, 0, 0], 16);
  const d = new Bau(), D = (f, r0, r1, h, z, n = 12) => d.dazu('lack', f, new THREE.CylinderGeometry(r1, r0, h, n).rotateX(Math.PI / 2), [0, 0, z]); D(F.gelb, 0.034, 0.034, 0.022, 0); D(F.gelbD, 0.034, 0.024, 0.02, 0.02); D(F.gelb, 0.024, 0.02, 0.024, 0.041); D(F.kreide, 0.0155, 0.01, 0.02, 0.06); d.kugel('lack', F.pink, 0.007, [0.02, -0.026, 0.004]); d.kugel('lack', F.hell, 0.006, [-0.026, 0.018, 0.006]);
  return { b, kinder: { farbe: farbe.fertig('farbe', [K[0], K[1] - 0.045, K[2]]), duese: d.fertig('duese', [0, 0.062, 0.226]), muendung: new Bau().fertig('muendung', [0, 0.062, 0.3]) } };
}
let _waffe = null; export function chalkWaffe() { if (!_waffe) { const { b, kinder } = scribbler(); _waffe = b.fertig('chalk_waffe', [0, 0, 0], kinder); } return _waffe; }
// Ego-Sicht: rechter Unterarm im bemalten Ärmel, Hand um den Griff der Waffe (Waffe: Lauf nach +z, Griff im Ursprung)
export function chalkArm() {
  const b = new Bau(), h = new Bau(); hand(h, -1, 0.96, [0, 0, 0]); loft(h, 'haut', F.haut, [[0.12, 0.04, 0.043], [0.05, 0.03, 0.033]], { n: 14, glatt: true });
  loft(h, 'stoff', F.dunkel, [[0.155, 0.058, 0.058], [0.12, 0.056, 0.056], [0.11, 0.043, 0.043]], { n: 16, glatt: true }); loft(h, 'stoff', (x, y, z) => bemalt(x, -y - 0.02, z), [[0.42, 0.105, 0.105], [0.3, 0.105, 0.105], [0.22, 0.1, 0.1], [0.165, 0.085, 0.085], [0.145, 0.054, 0.054]], { n: 12, falte: 0.06, seed: 21 });
  // Hand liegt am Griff: Finger zeigen nach vorn um ihn herum, der Unterarm geht nach hinten unten
  const m = new THREE.Matrix4().compose(new THREE.Vector3(-0.026, -0.002, -0.066), new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.05, 0, 0.0)), new THREE.Vector3(1, 1, 1));
  for (const art in h.arten) for (const g of h.arten[art]) { g.applyMatrix4(m); (b.arten[art] || (b.arten[art] = [])).push(g); } return b.fertig('chalk_arm');
}
// linke Hand mit Kreide, beim Zeichnen vor der Kamera. Kreidespitze im Ursprung, Blickrichtung -z
export function chalkHandLinks() {
  const h = new Bau(), b = new Bau(); hand(h, 1, 0.72); loft(h, 'haut', F.haut, [[0.12, 0.04, 0.043], [0.05, 0.03, 0.033]], { n: 14, glatt: true }); loft(h, 'stoff', F.dunkel, [[0.155, 0.058, 0.058], [0.12, 0.056, 0.056], [0.11, 0.043, 0.043]], { n: 16, glatt: true }); loft(h, 'stoff', F.tuerkis, [[0.42, 0.088, 0.088], [0.3, 0.09, 0.09], [0.22, 0.086, 0.086], [0.165, 0.074, 0.074], [0.145, 0.054, 0.054]], { n: 12, falte: 0.06, seed: 31 });
  // Kreide steckt in der Faust, oben am Daumen heraus; danach dreht die Matrix sie nach oben vorn und legt ihre Spitze in den Ursprung
  h.rohr('lack', F.hell, 0.0105, 0.0115, 0.12, [-0.034, -0.108, 0.055], [Math.PI / 2, 0, 0], 12); h.rohr('stoff', F.weiss, 0.006, 0.0105, 0.018, [-0.034, -0.108, 0.124], [Math.PI / 2, 0, 0], 10);
  const vz = new THREE.Vector3(0.55, 0.75, 0.35).normalize(), vx = new THREE.Vector3(-0.3, -0.3, 0.9).cross(vz).normalize(), vy = vz.clone().cross(vx), m = new THREE.Matrix4().makeBasis(vx, vy, vz), t = new THREE.Vector3(-0.034, -0.108, 0.133).applyMatrix4(m); m.setPosition(-t.x, -t.y, -t.z);
  for (const art in h.arten) for (const g of h.arten[art]) { g.applyMatrix4(m); (b.arten[art] || (b.arten[art] = [])).push(g); } return b.fertig('chalk_links');
}

let _modell = null;
export function chalkModell() {
  if (_modell) return _modell; const w = chalkWaffe(), kinder = { kopf: kopf().fertig('kopf', [0, 0.55, 0.004], {}, [0.02, 0, 0]) }, H = 0.93;
  for (const [n, s] of [['l', 1], ['r', -1]]) { const k = {}; if (s < 0) k.chalk_waffe = { ...w, pos: new THREE.Vector3(0.024, -0.385, 0.012), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2, 0, 0)) }; kinder['arm_' + n] = oberarm(s).fertig('arm_' + n, [s * 0.208, 0.385, -0.01], { ['unterarm_' + n]: unterarm(s).fertig('unterarm_' + n, [s * 0.005, -0.255, 0], k, [-0.24, 0, s * -0.06]) }, [0.08, 0, s * 0.13]); }
  return (_modell = { name: 'held_chalk', teile: [], pos: new THREE.Vector3(), quat: new THREE.Quaternion(), kinder: { rumpf: rumpf().fertig('rumpf', [0, H, 0], kinder), bein_l: bein(1).fertig('bein_l', [0.092, H, 0], {}, [0, 0.16, 0.025]), bein_r: bein(-1).fertig('bein_r', [-0.092, H, 0], {}, [0, -0.16, -0.025]) } });
}
