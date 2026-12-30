// Krakel für die Tests: Formen, wie sie eine hastige Hand malt. Unabhängig von den Vorlagen in chalkzeichen.js.
export function zufall(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// stress 0..1: 0 sauber, 1 sehr hastig (schief, gestaucht, offen, runde Ecken, wenige Messpunkte)
export function krakel(name, r, stress = 0.5) {
  const z = (a) => (r() * 2 - 1) * a * stress, P = [], ecke = (n, reihe, d = 0) => reihe.map((i) => { const w = -Math.PI / 2 + d + i * 2 * Math.PI / n; return [Math.cos(w) * (1 + z(0.22)), Math.sin(w) * (1 + z(0.22))]; });
  let K;
  if (name === 'linie') { const w = r() * Math.PI, b = z(0.22); K = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; K.push([Math.cos(w) * t - Math.sin(w) * b * (1 - t * t), Math.sin(w) * t + Math.cos(w) * b * (1 - t * t)]); } }
  else if (name === 'kreis') { const a = r() * 6.28, um = 6.28 * (1 + z(0.18)), s = r() < 0.5 ? 1 : -1, dr = z(0.25); K = []; for (let i = 0; i <= 24; i++) { const w = a + s * um * i / 24, q = 1 + dr * (i / 24 - 0.5) + z(0.05); K.push([Math.cos(w) * q, Math.sin(w) * q]); } }
  else if (name === 'dreieck') { const i = Math.floor(r() * 3), s = r() < 0.5 ? 1 : 2; K = ecke(3, [i, i + s, i + 2 * s, i + 3 * s], r() < 0.3 ? Math.PI : 0); const f = 1 + z(0.22), a = K[2]; K[3] = [a[0] + (K[3][0] - a[0]) * f, a[1] + (K[3][1] - a[1]) * f]; }
  else if (name === 'hand') { const n = 4 + Math.floor(r() * 4), a = r() < 0.5 ? 0 : 1, s = r() < 0.5 ? 1 : -1; K = Array.from({ length: n + 1 }, (_, i) => [s * (i / n * 2 - 1) * 1.1 + z(0.1), ((i + a) % 2 ? -0.9 : 0.9) + z(0.25)]); }
  else { const i = Math.floor(r() * 5), s = r() < 0.5 ? 2 : 3; K = ecke(5, [0, 1, 2, 3, 4, 5].map((k) => i + k * s)); const f = 1 + z(0.2), a = K[4]; K[5] = [a[0] + (K[5][0] - a[0]) * f, a[1] + (K[5][1] - a[1]) * f]; }
  // dichter Weg, Ecken gerundet, gedreht, gestaucht, zittrig, dann auf wenige Mausmeldungen ausgedünnt
  let D = []; for (let i = 1; i < K.length; i++) for (let j = 0; j < 20; j++) { const t = j / 20; D.push([K[i - 1][0] + (K[i][0] - K[i - 1][0]) * t, K[i - 1][1] + (K[i][1] - K[i - 1][1]) * t]); } D.push(K[K.length - 1]);
  const rund = Math.round(stress * r() * 7); D = D.map((_, i) => { let x = 0, y = 0, n = 0; for (let j = Math.max(0, i - rund); j <= Math.min(D.length - 1, i + rund); j++) { x += D[j][0]; y += D[j][1]; n++; } return [x / n, y / n]; });
  const w = z(0.4), c = Math.cos(w), s = Math.sin(w), sx = 1 + z(0.35), sy = 1 + z(0.35), g = 40 + r() * 120, m = Math.max(9, Math.round(60 - 48 * stress * r()));
  for (let i = 0; i < m; i++) { const [x, y] = D[Math.round(i * (D.length - 1) / (m - 1))]; P.push({ x: (x * c - y * s) * sx * g + z(4), y: (x * s + y * c) * sy * g + z(4) }); }
  return P;
}
