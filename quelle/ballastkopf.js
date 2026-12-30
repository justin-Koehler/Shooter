// Gabes Kopf: weiche Form aus verschmolzenen Körpern (Abstandsfeld), von innen abgetastet; dazu Augen, Lider, Bart, Fahrermütze.
// Ursprung Halsansatz, Blick +z.
import * as THREE from 'three';
import { F, FEIN } from './ballastbau.js';

const H = Math.PI / 2, HAUT = new THREE.Color('#7e4527'), ROT = new THREE.Color('#8c4028'), HELL = new THREE.Color('#9d6240'), BART = new THREE.Color('#171110'), GRAU = new THREE.Color('#5c5650');
const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), stufe = (a, b, x) => { const t = kl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eins = (a, b, k) => { const h = kl(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); }, minus = (a, b, k) => -eins(-a, b, k);
const ell = (x, y, z, cx, cy, cz, a, b, c) => { const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, l = Math.hypot(X, Y, Z), g = Math.hypot(X / a, Y / b, Z / c); return g < 1e-6 ? -Math.min(a, b, c) : l * (l - 1) / g; };
const quader = (x, y, z, cx, cy, cz, a, b, c, r) => { const X = Math.abs(x - cx) - a + r, Y = Math.abs(y - cy) - b + r, Z = Math.abs(z - cz) - c + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; };
const stab = (x, y, z, ax, ay, az, bx, by, bz, r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, t = kl(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)); return Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - r; };

// Bart 0..1: Koteletten, Kiefer, Kinn, Schnurrbart; Lippen und Wangen frei
function bart(x, y, z) {
  const a = Math.abs(x), wange = 0.062 + 0.075 * stufe(0.052, 0.108, a);   // Oberkante steigt zum Ohr
  const kiefer = stufe(wange + 0.005, wange - 0.006, y) * stufe(-0.035, -0.01, z);
  const schnurr = stufe(0.0935, 0.089, y - 0.10 * a * -1 * 0.35) * stufe(0.07, 0.074, y + a * 0.25) * stufe(0.05, 0.042, a) * stufe(0.09, 0.11, z);
  const kote = stufe(0.093, 0.1, a) * stufe(0.03, 0.0, Math.abs(z - 0.012) - 0.012) * stufe(0.2, 0.18, y);
  const lippe = stufe(0.037, 0.026, a) * stufe(0.041, 0.05, y) * stufe(0.076, 0.069, y) * stufe(0.1, 0.11, z);
  return Math.max(kiefer, schnurr, kote) * (1 - lippe);
}
const haar = (x, y, z) => Math.max(stufe(-0.022, -0.036, z) * stufe(0.05, 0.075, y), stufe(0.155, 0.17, y) * stufe(0.032, 0.018, z)) * stufe(0.03, 0.06, Math.hypot(x, z));
function feld(x, y, z) {
  const a = Math.abs(x);
  let d = ell(x, y, z, 0, 0.2, -0.015, 0.113, 0.125, 0.128);
  d = eins(d, quader(x, y, z, 0, 0.115, 0.03, 0.09, 0.1, 0.082, 0.05), 0.04);
  d = eins(d, quader(x, y, z, 0, 0.038, 0.04, 0.09, 0.044, 0.066, 0.04), 0.035);          // breiter Kiefer
  d = eins(d, ell(x, y, z, 0, 0.018, 0.103, 0.04, 0.032, 0.028), 0.025);                   // Kinn
  d = eins(d, ell(a, y, z, 0.066, 0.121, 0.088, 0.031, 0.021, 0.026), 0.02);                // Wangenknochen
  d = eins(d, stab(a, y, z, 0.0, 0.18, 0.121, 0.068, 0.186, 0.096, 0.015), 0.022);          // Brauenwulst
  d = minus(d, Math.hypot(a - 0.046, y - 0.153, z - 0.139) - 0.021, 0.022);                 // Augenhöhle
  d = eins(d, stab(x, y, z, 0, 0.17, 0.121, 0, 0.122, 0.146, 0.0125), 0.016);               // Nase
  d = eins(d, ell(x, y, z, 0, 0.113, 0.149, 0.022, 0.018, 0.02), 0.012);
  d = eins(d, ell(a, y, z, 0.021, 0.109, 0.134, 0.017, 0.0145, 0.019), 0.016);
  d = eins(d, stab(a, y, z, 0, 0.069, 0.128, 0.024, 0.0665, 0.119, 0.0085), 0.008);         // Lippen
  d = eins(d, stab(a, y, z, 0, 0.0535, 0.1255, 0.021, 0.0565, 0.119, 0.009), 0.008);
  d = minus(d, stab(a, y, z, 0, 0.0598, 0.142, 0.036, 0.0735, 0.125, 0.003), 0.005);
  d = minus(d, stab(a, y, z, 0.042, 0.106, 0.133, 0.05, 0.082, 0.123, 0.001), 0.016);       // Nasolabialfalte
  d -= 0.0024 * Math.max(0, Math.sin((y - 0.2 + a * 0.08) * 420)) * stufe(0.2, 0.21, y) * stufe(0.245, 0.235, y) * stufe(0.06, 0.04, a) * stufe(0.05, 0.09, z);   // Stirnfalten
  for (const [ay, by] of [[0.158, 0.17], [0.151, 0.152], [0.144, 0.134]]) d = minus(d, stab(a, y, z, 0.078, ay, 0.1, 0.092, by, 0.078, 0.0008), 0.004);   // Lachfalten am Auge
  d = minus(d, stab(a, y, z, 0.03, 0.131, 0.128, 0.062, 0.133, 0.118, 0.001), 0.006);          // Tränensack
  const b = bart(x, y, z); if (b > 0) d -= b * (0.012 + 0.0021 * Math.sin(Math.atan2(x, z + 0.03) * 46 + Math.sin(y * 70 + x * 40) * 1.6) + 0.01 * stufe(0.04, 0.0, y));
  const h = haar(x, y, z); if (h > 0) d -= h * (0.007 + 0.0012 * Math.sin(y * 300 + x * 90));
  return d;
}
function kopfform() {
  const B = Math.round(FEIN.f < 1 ? 46 : 116), R = Math.round(FEIN.f < 1 ? 34 : 84), P = [], C = [], idx = [], N = [], c = new THREE.Color(), M = [0, 0.125, 0.015];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= B; i++) {
    // dichter zum Gesicht hin
    const u = i / B * 2 - 1, th = Math.PI * (u * 0.55 + u * Math.abs(u) * 0.45), v = j / R, ph = Math.PI * (v - 0.055 * Math.sin(v * 6.2832) * -1), s = Math.sin(ph), dx = Math.sin(th) * s, dy = -Math.cos(ph), dz = Math.cos(th) * s;
    let t = 0.24; for (let k = 0; k < 34; k++) { const d = feld(M[0] + dx * t, M[1] + dy * t, M[2] + dz * t); t -= d * 0.7; if (Math.abs(d) < 1e-4) break; }
    const x = M[0] + dx * t, y = M[1] + dy * t, z = M[2] + dz * t, h = 0.0012; P.push(x, y, z);
    const nx = feld(x + h, y, z) - feld(x - h, y, z), ny = feld(x, y + h, z) - feld(x, y - h, z), nz = feld(x, y, z + h) - feld(x, y, z - h), l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l);
    const a = Math.abs(x), f = Math.max(bart(x, y, z), haar(x, y, z)), k = Math.sin(x * 913 + y * 371) * Math.sin(y * 733 - z * 517);
    c.copy(HAUT).lerp(ROT, 0.6 * stufe(0.03, 0.0, Math.hypot(a - 0.07, y - 0.11) - 0.012) + 0.55 * stufe(0.03, 0.01, Math.hypot(a, y - 0.112))).lerp(HELL, 0.35 * stufe(0.16, 0.19, y) * stufe(0.06, 0.1, z) + 0.25 * stufe(0.012, 0, a) * stufe(0.12, 0.14, z));
    c.multiplyScalar(1 - 0.38 * stufe(0.03, 0.012, Math.hypot(a - 0.046, (y - 0.152) * 1.25)));   // Schatten in der Augenhöhle
    if (z > 0.1 && a < 0.034 && y > 0.044 && y < 0.076) c.lerp(new THREE.Color('#74402f'), 0.4);
    if (f > 0.02) { const g = Math.max(stufe(0.085, 0.1, a) * stufe(0.1, 0.15, y) * 0.75, stufe(0.022, 0.03, a) * stufe(0.044, 0.036, a) * stufe(0.05, 0.03, y) * 0.55) + 0.28 * stufe(0.55, 0.95, Math.sin(Math.atan2(x, z + 0.03) * 46 + Math.sin(y * 70 + x * 40) * 1.6)); c.lerp(BART.clone().lerp(GRAU, kl(g)), stufe(0.05, 0.5, f)); }
    C.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < B; i++) { const q = j * (B + 1) + i; idx.push(q, q + 1, q + B + 2, q, q + B + 2, q + B + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('farbe', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx); return g;
}

export function ballastKopf(k) {
  k.rohr('haut', '#74401f', 0.1, 0.135, 0.17, [0, -0.03, -0.008]);
  k.dazu('haut', '#ffffff', kopfform());
  for (const s of [-1, 1]) {
    k.kugel('haut', '#7e4527', 0.034, [s * 0.121, 0.135, -0.004], [0.42, 1, 0.72], [0, s * -0.3, 0]); k.kugel('haut', '#6f3a20', 0.019, [s * 0.131, 0.136, 0.003], [0.35, 1, 0.7], [0, s * -0.3, 0]);
    const x = s * 0.046, y = 0.153, z = 0.1035;
    k.kugel('auge', '#f4efe6', 0.0215, [x, y, z]); k.kugel('auge', '#3b1f12', 0.0122, [x - s * 0.001, y - 0.001, z + 0.0125], [1, 1, 0.78]); k.kugel('auge', '#0b0706', 0.0066, [x - s * 0.001, y - 0.001, z + 0.0183], [1, 1, 0.65]);
    k.kugel('auge', '#ffffff', 0.0031, [x + 0.0042, y + 0.0045, z + 0.0212], undefined, undefined, { glut: 7 }); k.kugel('auge', '#ffffff', 0.0014, [x - 0.0045, y - 0.0045, z + 0.0208], undefined, undefined, { glut: 7 });
    const lid = k.kind(s > 0 ? 'lid_l' : 'lid_r', [x, y, z]);   // Oberlid, blinzelt
    lid.dazu('haut', '#6f3c22', new THREE.SphereGeometry(0.0236, 20, 8, 0, 6.2832, 0, 1.1), [0, 0, 0], [0.36, 0, s * -0.12]);
    k.dazu('haut', '#6a3a21', new THREE.SphereGeometry(0.0232, 20, 6, 0, 6.2832, 0, 0.78), [x, y, z], [Math.PI - 0.62, 0, 0]);
    lid.schlauch('haar', '#1a1210', 0.0022, [[-0.021, 0.003, 0.0125], [-0.011, 0.0098, 0.0205], [0.004, 0.0112, 0.0222], [0.021, 0.003, 0.0125]], { k: 5 });
    // kräftige Brauen aus drei Strähnen
    for (let i = 0; i < 3; i++) k.schlauch('haar', i === 1 ? '#241916' : '#171110', 0.0062 - i * 0.0006, [[s * 0.017, 0.1822 + i * 0.004, 0.1365 - i * 0.001], [s * 0.034, 0.1868 + i * 0.0045, 0.1355 - i * 0.002], [s * 0.056, 0.1872 + i * 0.0035, 0.122 - i * 0.002], [s * 0.078, 0.1775 + i * 0.001, 0.098]], { n: 10, k: 6 });
  }
  k.schlauch('haut', '#d39a78', 0.0022, [[0.093, 0.172, 0.058], [0.0965, 0.158, 0.056], [0.099, 0.147, 0.05]], { k: 5 });   // Narbe an der Schläfe
  muetze(k.kind('muetze', [0, 0.208, -0.004], [-0.1, 0.12, -0.1]));
}
// Fahrermütze der Hochbahn, schief getragen
function muetze(k) {
  const st = (y, r, n, pos = [0, 0, 0]) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.kasten('stoff', F.blauH, 0.011, 0.0028, 0.0028, 0.001, [Math.sin(a) * r * 1.0 + pos[0], y, Math.cos(a) * r * 1.12 + pos[2]], [0, a, 0]); } };
  k.dreh('stoff', '#1b2642', [[0.122, -0.004], [0.131, 0], [0.1325, 0.022], [0.131, 0.044], [0.124, 0.048]], [0, 0, 0], undefined, { mass: [1, 1, 1.12], n: 34 });
  k.dreh('stoff', '#26345a', [[0.126, 0.042], [0.143, 0.056], [0.161, 0.074], [0.166, 0.086], [0.157, 0.097], [0.12, 0.106], [0.06, 0.111], [0.001, 0.112]], [0, 0, 0], [-0.06, 0, 0.02], { mass: [1, 1, 1.08], n: 34 });
  k.ring('stoff', '#1b2642', 0.164, 0.0045, [0, 0.0835, 0], [H - 0.06, 0.02, 0], { mass: [1, 1.08, 1], n: 34, k: 5 }); st(0.008, 0.1335, 36); st(0.04, 0.1335, 36);
  k.kugel('stoff', '#1b2642', 0.009, [0, 0.113, 0], [1, 0.5, 1]);
  // Schirm: gewölbt, Kante abgewetzt
  k.platte('stoff', '#141b30', { p: [[0.004, 0.124, 0.136], [-0.006, 0.142, 0.176], [-0.024, 0.152, 0.212]], a: [-64, 64], d: 0.006, nu: 18, innen: true }); k.schlauch('stoff', '#5d6b86', 0.0034, Array.from({ length: 9 }, (_, i) => { const a = (-60 + i * 15) * Math.PI / 180; return [Math.sin(a) * 0.153, -0.0245, Math.cos(a) * 0.214]; }), { n: 24, k: 5 });
  k.schlauch('gold', '#d9a037', 0.0045, Array.from({ length: 9 }, (_, i) => { const a = (-62 + i * 15.5) * Math.PI / 180; return [Math.sin(a) * 0.134, 0.011, Math.cos(a) * 0.151]; }), { n: 24, k: 6 });
  for (const s of [-1, 1]) { k.rohr('gold', '#e7b548', 0.0085, 0.0085, 0.006, [s * 0.121, 0.011, 0.07], [H, s * 1.0, 0], { n: 12 }); }
  k.kasten('gold', '#d9a037', 0.05, 0.05, 0.006, 0.003, [0, 0.063, 0.166], [-0.62, 0, 0]); k.bild('stadt', 0.056, 0.056, [0, 0.0655, 0.171], [-0.62, 0, 0]); k.bild('linie', 0.034, 0.034, [0.078, 0.027, 0.126], [0, 0.55, 0]);
}
