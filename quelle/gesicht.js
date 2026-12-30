// Gesichtsbaukasten für die Menschen in PANTHEON (Justin, 30. Dez. 05:07: ein gemeinsamer, stilisierter Stil für Ballast und Funke).
// Der Kopf ist ein weiches Abstandsfeld, von innen abgetastet; dazu gemalte Farbzonen, Lidränder, Brauen und Bart aus einzelnen Strähnen.
// Mimik sind Verschiebungen derselben Punkte (Morphs). Ursprung Halsansatz, Blick +z, Meter. Kein document nötig.
import * as THREE from 'three';

const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), stufe = (a, b, x) => { const t = kl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, glocke = (x, w) => Math.exp(-x * x / (w * w));
const eins = (a, b, k) => { const h = kl(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); }, minus = (a, b, k) => -eins(-a, b, k);
const ell = (x, y, z, cx, cy, cz, a, b, c) => { const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, l = Math.hypot(X, Y, Z), g = Math.hypot(X / a, Y / b, Z / c); return g < 1e-6 ? -Math.min(a, b, c) : l * (l - 1) / g; };
const quader = (x, y, z, cx, cy, cz, a, b, c, r) => { const X = Math.abs(x - cx) - a + r, Y = Math.abs(y - cy) - b + r, Z = Math.abs(z - cz) - c + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; };
const stab = (x, y, z, ax, ay, az, bx, by, bz, r, r2 = r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, t = kl(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)); return Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - (r + (r2 - r) * t); };
const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const C = (h) => new THREE.Color(h), M = [0, 0.125, 0.012], AUGE = { x: 0.0455, y: 0.151, z: 0.1005, r: 0.0245 };

// ---- Menschen
export const GABE = {   // 48, müde, entschlossen, väterlich
  kiefer: [0.089, 0.047, 0.068, 0.034], kinn: 0.04, wange: 1, hohl: 0.9, nase: [1.12, 1], lippen: 1, falten: 1, saat: 5,
  lid: { auf: 0.0085, zu: 0.0062, schwer: 0.0032 }, augen: { iris: '#5a3218', rand: '#1d0d07', hell: '#a5652f' },
  haut: { grund: '#7b472c', rot: '#8f3f2a', hell: '#a5694a', tief: '#4e2a20', lippe: '#7a4236', narbe: '#b98468' },
  haar: { farbe: '#1b1412', hell: '#3a2d28', grau: '#8d857c', art: 'kurz' }, braue: { dick: 1.15, innen: 0.1785, bogen: 0.1885, aussen: 0.1765 }, bart: { art: 'voll', grau: 0.42 }, grinsen: 0,
};
export const JONAS = {   // 31, Feuerwehrmann, schiefes Grinsen
  kiefer: [0.087, 0.046, 0.066, 0.03], kinn: 0.038, wange: 0.7, hohl: 0.45, nase: [0.96, 1.02], lippen: 0.7, falten: 0.25, saat: 9,
  lid: { auf: 0.0096, zu: 0.0066, schwer: 0.0016 }, augen: { iris: '#4f7a78', rand: '#1c2f33', hell: '#9cc7b8' },
  haut: { grund: '#d59a78', rot: '#cf6f55', hell: '#efc0a0', tief: '#9a5c4a', lippe: '#b8705e', narbe: '#f0cdb8' },
  haar: { farbe: '#2a1a14', hell: '#5a3a2a', grau: '#2a1a14', art: 'wild' }, braue: { dick: 1, innen: 0.1775, bogen: 0.189, aussen: 0.178 }, bart: { art: 'stoppeln', grau: 0 }, grinsen: 0.55, russ: 1,
};

// Bartfläche 0..1: Koteletten, Kiefer, Kinn; Wangen und Lippen frei
function bartfeld(x, y, z) {
  const a = Math.abs(x), rand = 0.054 + 0.075 * stufe(0.05, 0.106, a), kiefer = stufe(rand + 0.008, rand - 0.012, y) * stufe(-0.03, -0.008, z), kote = stufe(0.088, 0.096, a) * stufe(0.032, 0.02, Math.abs(z - 0.008)) * stufe(0.185, 0.165, y), mund = stufe(0.04, 0.03, a) * stufe(0.036, 0.044, y) * stufe(0.1, 0.11, z);
  return Math.max(kiefer, kote) * (1 - mund);
}
const haarfeld = (x, y, z) => Math.max(stufe(-0.02, -0.034, z) * stufe(0.045, 0.07, y), stufe(0.15, 0.166, y) * stufe(0.036, 0.022, z), stufe(0.219, 0.238, y - 0.016 * glocke(Math.abs(x) - 0.066, 0.022) * stufe(0.0, 0.05, z) + 0.006 * glocke(x, 0.03) - 0.25 * Math.max(0, 0.06 - z)));

function feld(P, x, y, z) {
  const a = Math.abs(x), [kb, kh, kt, kr] = P.kiefer, [nb, nl] = P.nase;
  const eng = 1 + 2.6 * Math.max(0, 0.085 - y) * (1 + 3 * Math.max(0, z));   // Kiefer läuft zum Kinn zusammen
  let d = ell(x, y, z, 0, 0.196, -0.012, 0.108, 0.128, 0.125);
  d = eins(d, quader(x, y, z, 0, 0.13, 0.03, 0.086, 0.085, 0.076, 0.045), 0.04);
  d = eins(d, quader(x * eng, y - 0.25 * Math.max(0, 0.05 - z), z, 0, 0.044, 0.036, kb, kh, kt, kr) / eng, 0.034);
  d = eins(d, ell(x, y, z, 0, 0.014, 0.1, P.kinn, 0.027, 0.025), 0.022);
  d = eins(d, ell(a, y, z, 0.062, 0.117, 0.08, 0.027 + 0.004 * P.wange, 0.02, 0.027), 0.03);       // Jochbein
  d = minus(d, ell(a, y, z, 0.094, 0.08, 0.112, 0.016, 0.026, 0.02 * P.hohl), 0.034);                // Wange darunter leicht hohl
  d = eins(d, stab(a, y, z, 0.008, 0.18, 0.12, 0.07, 0.183, 0.095, 0.014, 0.012), 0.024);         // Brauenbein
  d = minus(d, ell(a, y, z, 0.048, 0.152, 0.146, 0.024, 0.018, 0.022), 0.022);                      // Augenhöhle
  d = eins(d, stab(x, y, z, 0, 0.176, 0.112, 0, 0.122, 0.1265 * nl, 0.0115 * nb, 0.0165 * nb), 0.026);   // Nasenrücken
  d = eins(d, ell(x, y, z, 0, 0.1135, 0.1355 * nl, 0.0165 * nb, 0.014, 0.0165), 0.014);                    // Spitze
  d = eins(d, ell(a, y, z, 0.019 * nb, 0.1085, 0.1245, 0.0115 * nb, 0.0105, 0.015), 0.013);             // Flügel
  d = eins(d, ell(x, y, z, 0, 0.066, 0.108 + 0.004 * P.lippen, 0.038, 0.03, 0.02), 0.024);                          // Mundpartie
  d = eins(d, stab(a, y, z, 0.004, 0.0665, 0.1315, 0.026, 0.0615, 0.1205, 0.0062 * P.lippen, 0.0035 * P.lippen), 0.006);     // Oberlippe
  d = eins(d, stab(a, y, z, 0, 0.0515, 0.1305, 0.021, 0.0565, 0.1215, 0.0082 * P.lippen, 0.0045 * P.lippen), 0.007);        // Unterlippe
  d = minus(d, stab(a, y, z, 0, 0.0592, 0.1425, 0.031, 0.0605, 0.125, 0.0022, 0.001), 0.0045);
  d = minus(d, ell(x, y, z, 0, 0.036, 0.133, 0.022, 0.006, 0.008), 0.012);
  const f = P.falten;
  if (z > 0.03) {
    d = minus(d, stab(a, y, z, 0.031, 0.106, 0.136, 0.045, 0.074, 0.121, 0.0006 + 0.001 * f), 0.016);      // Lachfalte
    if (f > 0.4) { for (const [ay, by] of [[0.157, 0.167], [0.15, 0.1505], [0.143, 0.134]]) d = minus(d, stab(a, y, z, 0.079, ay, 0.099, 0.092, by, 0.08, 0.0006), 0.004 * f);
      d -= 0.0017 * f * Math.sin((y - 0.2 - a * a * 2.2) * 400) * stufe(0.196, 0.203, y) * stufe(0.238, 0.23, y) * stufe(0.066, 0.045, a); d = minus(d, stab(a, y, z, 0.0085, 0.178, 0.139, 0.0065, 0.191, 0.136, 0.0004), 0.005); }   // Krähenfüße, Stirn, Zornesfalte
  }
  // Lider: Schale um den Augapfel; Tränensack darunter
  d = eins(d, Math.hypot(a - AUGE.x, y - AUGE.y, z - AUGE.z) - AUGE.r - 0.0032, 0.0055);
  d = eins(d, stab(a, y, z, 0.034, 0.1345, 0.1185, 0.059, 0.1355, 0.1105, 0.002 + 0.0022 * f), 0.008); d = minus(d, stab(a, y, z, 0.03, 0.127, 0.128, 0.062, 0.128, 0.115, 0.0006), 0.006 * (0.1 + f * 0.8));
  if (P.bart.art === 'voll') { const b = bartfeld(x, y, z); if (b > 0) d -= b * (0.007 + 0.009 * stufe(0.045, 0, y)); }
  const h = haarfeld(x, y, z); if (h > 0) d -= h * (P.haar.art === 'wild' ? 0.012 : 0.005);
  return d;
}
// Lidspalte in Augenkoordinaten (n −1 innen … 1 außen)
const spalt = (P, n) => { const q = Math.max(0, 1 - n * n), t = 0.0016 * n; return [P.lid.auf * q ** 0.55 + t - P.lid.schwer * stufe(-0.2, 1, n) * q ** 0.5, -P.lid.zu * q ** 0.7 + t]; }, WEIT = 0.0212;
function offen(P, x, y, z) { if (z < AUGE.z + 0.006) return 0; const n = (Math.abs(x) - AUGE.x) / WEIT; if (Math.abs(n) >= 1) return 0; const [o, u] = spalt(P, n), v = y - AUGE.y; return stufe(0, 0.0014, Math.min(o - v, v - u)); }

// Mimik: wohin sich ein Punkt bewegt
export const MIMIK = ['laecheln', 'ernst', 'schmerz'];
function regung(P, art, x, y, z, ziel) {
  const a = Math.abs(x), s = Math.sign(x) || 1, vorn = stufe(0.05, 0.09, z), mund = glocke(a - 0.034, 0.02) * glocke(y - 0.06, 0.022) * vorn, mitte = glocke(a, 0.022) * glocke(y - 0.057, 0.014) * vorn, backe = glocke(a - 0.06, 0.024) * glocke(y - 0.105, 0.024) * vorn, unten = glocke(a - AUGE.x, 0.026) * glocke(y - 0.138, 0.009) * vorn, bi = glocke(a - 0.018, 0.018) * glocke(y - 0.184, 0.013) * vorn, ba = glocke(a - 0.062, 0.022) * glocke(y - 0.184, 0.013) * vorn;
  const q = x > 0 ? 1 : 1 - 0.35 * (P.grinsen || 0);
  if (art === 'laecheln') ziel.set(s * (0.008 * mund + 0.002 * backe) * q, 0.0115 * mund * q - 0.0012 * mitte + 0.005 * backe + 0.0026 * unten + 0.0015 * ba, -0.0022 * mund + 0.0042 * backe);
  else if (art === 'ernst') ziel.set(-s * 0.003 * bi, -0.0052 * bi + 0.0012 * ba - 0.0022 * mund, 0.0012 * bi);
  else ziel.set(-s * 0.0035 * bi + s * 0.004 * mund, 0.0062 * bi - 0.0035 * ba - 0.002 * mund - 0.004 * mitte + 0.003 * unten, 0.001 * bi);
  return ziel;
}

// → { haut (mit Morphs), augapfel, lid, augen: [x, y, z, r] }; fein: 1 Menü und Szenen, darunter gröber
export function baueGesicht(P, fein = 1) {
  const B = Math.round(56 + 92 * fein), R = Math.round(42 + 74 * fein), pos = [], col = [], art = [], idx = [], c = new THREE.Color(), v = new THREE.Vector3(), z0 = zufall(P.saat * 7919), H = P.haut, HA = P.haar;
  const F = Object.fromEntries(Object.entries(H).map(([n, f]) => [n, C(f)])), haarF = C(HA.farbe), haarH = C(HA.hell), grau = C(HA.grau);
  const strahl = (dx, dy, dz, t) => { for (let k = 0; k < 40; k++) { const d = feld(P, M[0] + dx * t, M[1] + dy * t, M[2] + dz * t); t -= d * 0.75; if (Math.abs(d) < 8e-5) break; } return t; };
  const rauschen = (x, y, z) => Math.sin(x * 71 + y * 53) * Math.sin(y * 83 - z * 61) * 0.6 + Math.sin(x * 190 - z * 130) * Math.sin(y * 210 + x * 90) * 0.4;
  let oben = [];
  for (let j = 0; j <= R; j++) { const neu = []; let links = 0;
    for (let i = 0; i <= B; i++) {
      const u = i / B * 2 - 1, th = Math.PI * (0.42 * u + 0.58 * u * Math.abs(u) ** 1.6), w = j / R, ph = Math.PI * (w + 0.07 * Math.sin(w * 6.2832)), s = Math.sin(ph), dx = Math.sin(th) * s, dy = -Math.cos(ph), dz = Math.cos(th) * s;
      let t = strahl(dx, dy, dz, (j && oben[i]) || 0.2); neu.push(t); links = t;
      let x = M[0] + dx * t, y = M[1] + dy * t, z = M[2] + dz * t; const a = Math.abs(x), auf = offen(P, x, y, z); if (auf) { t -= 0.0085 * auf; x = M[0] + dx * t; y = M[1] + dy * t; z = M[2] + dz * t; }
      pos.push(x, y, z);
      // ---- Malerei: Stirn hell, Wangen, Nase und Ohren rot, Kiefer kühl, Falten und Höhlen dunkel
      const n = rauschen(x, y, z), vorn = stufe(0.03, 0.08, z); c.copy(F.grund);
      c.lerp(F.rot, vorn * (0.5 * glocke(a - 0.066, 0.026) * glocke(y - 0.107, 0.024) + 0.5 * glocke(a, 0.022) * glocke(y - 0.113, 0.016) + 0.12 * n * n)).lerp(F.hell, vorn * (0.42 * stufe(0.185, 0.21, y) * stufe(0.07, 0.02, a) + 0.4 * glocke(a, 0.0065) * stufe(0.112, 0.125, y) * stufe(0.175, 0.165, y) + 0.35 * glocke(a - 0.072, 0.017) * glocke(y - 0.128, 0.009) + 0.25 * glocke(a, 0.02) * glocke(y - 0.02, 0.014)));
      c.lerp(F.tief, kl(vorn * (0.5 * glocke(a - 0.045, 0.026) * glocke(y - 0.17, 0.008) + 0.42 * glocke(a - 0.045, 0.024) * glocke(y - 0.13, 0.006) * (0.1 + P.falten) + 0.75 * glocke(y - 0.0598 - a * 0.02, 0.0026) * stufe(0.036, 0.03, a) * stufe(0.1, 0.11, z) + 0.7 * glocke(a - 0.0115 * P.nase[0], 0.0052) * glocke(y - 0.1005, 0.0042) * stufe(0.115, 0.125, z) + 0.38 * glocke(a - 0.034 - (0.106 - y) * 0.42, 0.0042) * stufe(0.07, 0.08, y) * stufe(0.11, 0.1, y) + 0.3 * glocke(y - 0.038, 0.006) * stufe(0.03, 0.015, a)) + 0.25 * stufe(0.05, 0.0, y) + 0.1 * kl(n)));
      { const nn = (a - AUGE.x) / WEIT; if (Math.abs(nn) < 1.15 && vorn > 0.5) { const [o, uu] = spalt(P, kl(nn, -0.98, 0.98)), h = y - AUGE.y; c.lerp(F.tief, 0.7 * glocke(h - o - 0.0052, 0.0012) * stufe(1.15, 0.8, Math.abs(nn)) + 0.35 * glocke(h - uu + 0.0032, 0.0014)); } }
      const lippe = stufe(0.0335, 0.028, a) * stufe(0.0435, 0.047, y + a * a * 6 * -1) * stufe(0.0735 - a * 0.22, 0.0705 - a * 0.22, y) * stufe(0.1, 0.108, z); c.lerp(F.lippe, 0.55 * (0.45 + P.lippen * 0.9) * lippe); if (y < 0.0585) c.lerp(F.hell, 0.18 * lippe * glocke(a, 0.013) * glocke(y - 0.0525, 0.004));
      if (P.russ) c.lerp(C('#3b2c2c'), 0.5 * stufe(0.1, 0.5, n) * Math.max(glocke(x - 0.066, 0.016) * glocke(y - 0.1, 0.012), glocke(x + 0.04, 0.02) * glocke(y - 0.205, 0.009)));
      const b = bartfeld(x, y, z), h = Math.max(haarfeld(x, y, z), 0); let rau = 0.74;
      if (P.bart.art === 'voll' && b > 0) { c.lerp(haarF.clone().lerp(grau, 0.22), stufe(0.15, 0.6, b)); rau = 0.92; } else if (b > 0 || (y > 0.074 && y < 0.096 && a < 0.036 && z > 0.1)) { const sb = Math.max(b, y > 0.073 && a < 0.038 && z > 0.1 ? stufe(0.073, 0.077, y) * stufe(0.097, 0.092, y) * stufe(0.038, 0.03, a) : 0); c.lerp(haarF, 0.62 * sb); }
      if (h > 0) { const g = HA.art === 'kurz' ? stufe(0.02, 0.05, Math.abs(z + 0.0) * -1 + 0.06) * stufe(0.075, 0.1, a) * 0.5 : 0; c.lerp(v.set(0, 0, 0) && haarF.clone().lerp(grau, g).lerp(haarH, 0.25 * kl(Math.sin(Math.atan2(x, z) * 60 + y * 90))), stufe(0.2, 0.7, h)); rau = 0.9; }
      col.push(c.r, c.g, c.b); art.push(rau, 0, 0, 0);
    } oben = neu; }
  for (let j = 0; j < R; j++) for (let i = 0; i < B; i++) { const q = j * (B + 1) + i; idx.push(q, q + 1, q + B + 2, q, q + B + 2, q + B + 1); }

  // ---- Strähnen: flache, spitz zulaufende Locken entlang eines Wegs
  const teil = (P0, f0, f1, breit, dick, seiten = 6, rau = 0.86, form = [0.5, 1, 0.95, 0.6, 0.04]) => {
    const n = P0.length, o = pos.length / 3, T = new THREE.Vector3(), N = new THREE.Vector3(), S = new THREE.Vector3(), p = P0.map((q) => new THREE.Vector3(...q)), m = new THREE.Vector3(...M);
    for (let i = 0; i < n; i++) { T.copy(p[Math.min(n - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize(); N.copy(p[i]).sub(m); N.addScaledVector(T, -N.dot(T)).normalize(); S.crossVectors(T, N); const g = i / (n - 1), fi = g * (form.length - 1), k = Math.min(form.length - 2, Math.floor(fi)), br = form[k] + (form[k + 1] - form[k]) * (fi - k); c.copy(f0).lerp(f1, g);
      for (let j = 0; j < seiten; j++) { const w = j / seiten * 6.2832, cs = Math.cos(w), sn = Math.sin(w); pos.push(p[i].x + S.x * cs * breit * br + N.x * sn * dick * br, p[i].y + S.y * cs * breit * br + N.y * sn * dick * br, p[i].z + S.z * cs * breit * br + N.z * sn * dick * br); const l = 0.72 + 0.34 * kl(sn); col.push(c.r * l, c.g * l, c.b * l); art.push(rau, 0, 0, 0); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seiten; j++) { const q = o + i * seiten + j, r = o + i * seiten + (j + 1) % seiten; idx.push(q, r + seiten, r, q, q + seiten, r + seiten); }
  };
  const flaeche = (x, y, z, hoch) => { const l = Math.hypot(x - M[0], y - M[1], z - M[2]), dx = (x - M[0]) / l, dy = (y - M[1]) / l, dz = (z - M[2]) / l, t = strahl(dx, dy, dz, l) + hoch; return [M[0] + dx * t, M[1] + dy * t, M[2] + dz * t]; };
  // Weg über die Haut: Start, Richtung, Länge, Abheben an der Spitze, Fall (0 anliegend … 1 frei hängend)
  const weg = (x, y, z, dx, dy, dz, lang, spitze, fall = 0, n = 5) => { const l = Math.hypot(dx, dy, dz), out = []; for (let i = 0; i < n; i++) { const g = i / (n - 1), X = x + dx / l * lang * g, Y = y + dy / l * lang * g, Z = z + dz / l * lang * g, q = flaeche(X, Y, Z, 0.0015 + spitze * g * g); out.push(q.map((w, j) => w + ([X, Y, Z][j] - w) * fall * g)); } return out; };
  const farbe = (anteil) => { const g = z0() < anteil ? 0.55 + 0.45 * z0() : 0.12 * z0(); return [haarF.clone().lerp(grau, g * 0.8), haarH.clone().lerp(grau, kl(g * 1.1))]; };
  if (P.bart.art === 'voll') {
    const mehr = fein > 0.6 ? 1 : 0.6;
    // Reihen vom Ohr zum Kinn, untere Lagen zuerst
    // [Höhe, von, bis, Zahl, Länge, Breite, Fall]
    for (const [y, von, bis, zahl, lang, br, fall] of [[0.008, -0.95, 0.95, 17, 0.04, 0.0088, 0.7], [0.024, -1.3, 1.3, 25, 0.046, 0.0082, 0.45], [0.04, -1.5, 1.5, 27, 0.046, 0.0078, 0.2], [0.058, -1.55, -0.42, 11, 0.046, 0.0074, 0.06], [0.058, 0.42, 1.55, 11, 0.046, 0.0074, 0.06], [0.084, -1.55, -0.6, 9, 0.044, 0.007, 0], [0.084, 0.6, 1.55, 9, 0.044, 0.007, 0], [0.108, -1.58, -0.86, 7, 0.042, 0.0064, 0], [0.108, 0.86, 1.58, 7, 0.042, 0.0064, 0], [0.126, -1.56, -1.22, 4, 0.04, 0.0054, 0], [0.126, 1.22, 1.56, 4, 0.04, 0.0054, 0], [0.152, -1.52, -1.3, 3, 0.036, 0.0046, 0], [0.152, 1.3, 1.52, 3, 0.036, 0.0046, 0]]) {
      const n = Math.max(2, Math.round(zahl * mehr)); for (let i = 0; i < n; i++) {
        const th = von + (bis - von) * (i + 0.5) / n + (z0() - 0.5) * 0.05, yy = y + (z0() - 0.5) * 0.01, x = Math.sin(th) * 0.12, z = M[2] + Math.cos(th) * 0.12, a = Math.abs(th); if (y > 0.034 && y < 0.065 && a < 0.36) continue;
        // Grau in Zonen: zwei Streifen am Kinn, Schläfen; dazwischen nur einzelne Haare
        const zone = Math.max(glocke(a - 0.24, 0.17) * stufe(0.075, 0.03, y), stufe(0.085, 0.13, y)), gr = P.bart.grau * kl(0.22 + 1.5 * zone + (z0() - 0.5) * 0.45, 0, 1.75), l = 0.85 + 0.25 * z0(), f0 = haarF.clone().lerp(grau, kl(gr * 0.75)).multiplyScalar(l), f1 = haarH.clone().lerp(grau, kl(gr * 1.1)).multiplyScalar(l);
        teil(weg(x, yy, z, -Math.sign(th) * 0.3 * stufe(0.1, 0.6, a) + (z0() - 0.5) * 0.3, -1, 0.4 * stufe(0.7, 1.4, a), lang * (0.85 + 0.35 * z0()), 0.0035, fall), f0, f1, br * (mehr < 1 ? 1.5 : 1) * (0.8 + 0.4 * z0()), br * 0.42, 6, 0.9, [0.25, 0.9, 1, 0.75, 0.05]);
      } }
    for (let i = -1; i <= 1; i++) { const [f0, f1] = farbe(0.8); teil(weg(i * 0.0085, 0.041, 0.13, i * 0.1, -1, 0, 0.024, 0.002), f0, f1, 0.0062, 0.0042); }   // Fliege
    // Schnurrbart: zwei Schwünge, klar über der Lippe
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const g = i / 7, gr = P.bart.grau * (0.35 + (i % 3 === 1 ? 0.9 : 0.25)), f0 = haarF.clone().lerp(grau, gr * 0.6), f1 = haarH.clone().lerp(grau, gr), x = s * (0.0005 + 0.024 * g), y = 0.0925 - 0.001 * g, e = s * (0.017 + 0.031 * g), ey = 0.0765 - 0.016 * g * g; teil([0, 1, 2, 3, 4].map((j) => { const h = j / 4; return flaeche(x + (e - x) * h, y + (ey - y) * h ** 1.4 + 0.0018 * Math.sin(h * 3.14), 0.13 - 0.016 * h, 0.0042 * Math.sin(0.5 + h * 2.4)); }), f0, f1, 0.0058, 0.005); }
  }
  // Brauen: einzelne Büschel, innen aufrecht, außen gestreckt; links eine kleine Lücke
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
    const g = i / 10, x = 0.0155 + 0.058 * g, Bm = P.braue, y = g < 0.55 ? Bm.innen + (Bm.bogen - Bm.innen) * stufe(-0.1, 0.55, g) : Bm.bogen + (Bm.aussen - Bm.bogen) * stufe(0.5, 1.1, g); if (s > 0 && i === 8) continue;
    const steil = 1.3 - 1.75 * stufe(0, 0.7, g), l = 0.017 * (1 - 0.25 * g) * (0.9 + 0.25 * z0()), f1 = haarH.clone().lerp(grau, z0() < P.bart.grau * 0.5 ? 0.6 : 0); teil(weg(s * x, y - 0.0025 + (z0() - 0.5) * 0.002, 0.135 - 0.03 * g * g, s, steil, -0.2, l, 0.0015, 0, 4), haarF, f1, 0.0042 * Bm.dick * (1.05 - 0.45 * g), 0.0028 * Bm.dick, 5, 0.86, [0.7, 1, 0.75, 0.05]);
  }
  // Haare: wild = Büschel nach hinten oben (Funke), kurz = Schläfen unter der Mütze
  if (HA.art === 'wild') for (let r = 0; r < 6; r++) for (let i = 0; i < 13 - r; i++) { const th = -1.75 + 3.5 * (i + 0.5) / (13 - r) + (z0() - 0.5) * 0.12, y = [0.224, 0.243, 0.264, 0.28, 0.292, 0.3][r] - 0.05 * stufe(0.9, 1.7, Math.abs(th)), w = [0.1, 0.092, 0.08, 0.062, 0.042, 0.02][r], x = Math.sin(th) * w, z = -0.012 + Math.cos(th) * w * 1.1; const [f0, f1] = farbe(0); teil(weg(x, y, z, x * 5 + 0.35 + (z0() - 0.5) * 0.7, 0.85 - r * 0.12, -0.5 - r * 0.12 + (r ? 0 : 0.35), 0.066 + 0.03 * z0(), 0.012 + 0.016 * z0(), 0.25), f0, f1, 0.0125, 0.006, 6, 0.8, [0.3, 0.95, 1, 0.7, 0.04]); }
  // Lidränder: oben dunkle Wimpernkante, unten feuchter Hautrand
  for (const s of [-1, 1]) for (const ob of [1, 0]) { const p = []; for (let i = 0; i <= 12; i++) { const n = -1 + i / 6, [o, u] = spalt(P, n), x = n * WEIT, y = ob ? o : u, r = AUGE.r + (ob ? 0.0026 : 0.0018); p.push([s * (AUGE.x + x), AUGE.y + y, AUGE.z + Math.sqrt(Math.max(0, r * r - x * x - y * y))]); }
    teil(p, ob ? C('#1a0f0d') : F.lippe.clone().lerp(F.hell, 0.35), ob ? C('#120a09') : F.lippe.clone().lerp(F.hell, 0.35), ob ? 0.0019 : 0.0012, ob ? 0.0022 : 0.0013, 5, 0.6, ob ? [0.45, 0.8, 1, 1.1, 0.9] : [0.7, 1, 1, 1, 0.7]); }
  teil([[0.0945, 0.176, 0.056], [0.0955, 0.167, 0.058], [0.0965, 0.157, 0.056], [0.0985, 0.147, 0.05]].map(([x, y, z]) => flaeche(x, y, z, 0.0003)), F.narbe, F.narbe, 0.0021, 0.0011, 5, 0.7, [0.3, 1, 1, 0.3]);
  // ---- Ohren
  for (const s of [-1, 1]) { const ox = 0.106, bogen = [[0.004, 0.118, 0.012], [0.012, 0.112, 0.0], [0.016, 0.126, -0.012], [0.02, 0.148, -0.018], [0.018, 0.166, -0.01], [0.01, 0.17, 0.006], [0.003, 0.158, 0.014]]; const kurv = new THREE.CatmullRomCurve3(bogen.map(([x, y, z]) => new THREE.Vector3(s * (ox + x), y, z))); teil(kurv.getPoints(12).map((p) => p.toArray()), F.grund.clone().lerp(F.rot, 0.35), F.grund.clone().lerp(F.rot, 0.25), 0.0058, 0.0058, 7, 0.74, [0.8, 1.35, 1, 1, 1, 0.9, 0.6]);
    teil([[s * (ox + 0.006), 0.12, 0.004], [s * (ox + 0.009), 0.132, -0.004], [s * (ox + 0.011), 0.148, -0.008], [s * (ox + 0.008), 0.16, -0.002]], F.tief, F.tief.clone().lerp(F.grund, 0.4), 0.013, 0.007, 7, 0.8, [0.6, 1, 1, 0.6]); }

  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('bArt', new THREE.Float32BufferAttribute(art, 4)); g.setIndex(idx); g.computeVertexNormals();
  { const N = g.attributes.normal; for (let j = 0; j <= R; j++) { const a = j * (B + 1), b = a + B; v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }   // Naht am Hinterkopf
  g.morphTargetsRelative = true; g.morphAttributes.position = MIMIK.map((art) => { const m = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { regung(P, art, pos[i], pos[i + 1], pos[i + 2], v); m[i] = v.x; m[i + 1] = v.y; m[i + 2] = v.z; } const A = new THREE.BufferAttribute(m, 3); A.name = art; return A; });
  // ---- Augapfel, Blick +z: Pupille, Iris mit dunklem Rand und hellem Fuß, warmes Weiß mit Lidschatten
  const ringe = [0, 0.17, 0.2, 0.3, 0.43, 0.5, 0.54, 0.75, 1, 1.35], S = 26, ap = [], ac = [], ai = [], iris = C(P.augen.iris), ih = C(P.augen.hell), ir = C(P.augen.rand), weiss = C('#e9dfd2');
  ringe.forEach((w, k) => { for (let i = 0; i <= S; i++) { const f = i / S * 6.2832, y = Math.sin(w) * Math.sin(f), x = Math.sin(w) * Math.cos(f); ap.push(x * AUGE.r, y * AUGE.r, Math.cos(w) * AUGE.r); if (k < 2) c.set('#070405'); else if (k < 5) c.copy(iris).lerp(ih, kl(0.35 - Math.sin(f) * 0.65) * (k === 3 ? 1 : 0.55)).multiplyScalar(0.8 + 0.3 * Math.abs(Math.sin(f * 9))); else if (k === 5) c.copy(ir); else c.copy(weiss).lerp(F.rot, 0.12 * (k - 6)); c.multiplyScalar(1 - 0.5 * stufe(0.1, 0.42, y)); ac.push(c.r, c.g, c.b); } });
  for (let k = 0; k < ringe.length - 1; k++) for (let i = 0; i < S; i++) { const q = k * (S + 1) + i; ai.push(q, q + S + 1, q + S + 2, q, q + S + 2, q + 1); }
  const auge = new THREE.BufferGeometry(); auge.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3)); auge.setAttribute('farbe', new THREE.Float32BufferAttribute(ac, 3)); auge.setAttribute('normal', new THREE.Float32BufferAttribute(ap.map((q) => q / AUGE.r), 3)); auge.setIndex(ai);
  return { haut: g, auge, lid: () => new THREE.SphereGeometry(AUGE.r + 0.0014, 20, 8, 0, 6.2832, 0, 1.05), augen: [AUGE.x, AUGE.y, AUGE.z, AUGE.r] };
}
