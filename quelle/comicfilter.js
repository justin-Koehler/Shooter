// Pictures into drawings, and the judgement whether a picture is any good. Pure sums on pixels, testable without a browser (note, spur, gleich).
export function ausschnitt(c, b, h) { const k = document.createElement('canvas'); k.width = b; k.height = h; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, b, h); return x.getImageData(0, 0, b, h); }
const hell = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

// 0 … 100: how good a small picture ({ data, width, height }) is. Burnt out, black, empty and blurred ones fall below 40
export function note({ data: d, width: b, height: h }) {
  const n = b * h; let s = 0, q = 0, weiss = 0, schwarz = 0, kanten = 0; const L = new Float32Array(n), flach = new Map();
  for (let i = 0; i < n; i++) { const l = L[i] = hell(d, i * 4); s += l; q += l * l; if (l > 238) weiss++; if (l < 16) schwarz++; const f = (d[i * 4] >> 4) * 256 + (d[i * 4 + 1] >> 4) * 16 + (d[i * 4 + 2] >> 4); flach.set(f, (flach.get(f) || 0) + 1); }
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < b - 1; x++) { const i = y * b + x; if (Math.abs(L[i] - L[i + 1]) + Math.abs(L[i] - L[i + b]) > 26) kanten++; }
  const m = s / n, sd = Math.sqrt(Math.max(0, q / n - m * m)), groesste = Math.max(...flach.values()) / n; let p = 100;
  p -= Math.max(0, weiss / n - 0.06) * 260; p -= Math.max(0, schwarz / n - 0.2) * 160; p -= Math.max(0, 62 - m) * 0.9 + Math.max(0, m - 178) * 0.9; p -= Math.max(0, 40 - sd) * 1.6; p -= Math.max(0, 0.13 - kanten / n) * 420; p -= Math.max(0, groesste - 0.3) * 140;
  return Math.max(0, p);
}
// fingerprint of 64 bits (as an array): brighter than the right neighbour or not, on a 9 × 8 grid
export function spur({ data: d, width: b, height: h }) {
  const z = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { let s = 0, n = 0; for (let v = Math.floor(y * h / 8); v < Math.floor((y + 1) * h / 8); v++) for (let u = Math.floor(x * b / 9); u < Math.floor((x + 1) * b / 9); u++) { s += hell(d, (v * b + u) * 4); n++; } z.push(s / (n || 1)); }
  const a = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) a.push(z[y * 9 + x] > z[y * 9 + x + 1] ? 1 : 0); return a;
}
export const gleich = (a, b, grenze = 12) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n <= grenze; };

// colours in steps, ink along the edges, dots in the shadows. maske: white figures on black; gives { bild, figur }
export function zeichnung(c, maske = null) {
  const b = c.width, h = c.height, x = c.getContext('2d', { willReadFrequently: true }), roh = x.getImageData(0, 0, b, h), d = roh.data, n = b * h, L = new Float32Array(n), W = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = hell(d, i * 4);
  for (let y = 1; y < h - 1; y++) for (let i = y * b + 1, e = y * b + b - 1; i < e; i++) W[i] = (L[i] * 4 + (L[i - 1] + L[i + 1] + L[i - b] + L[i + b]) * 2 + L[i - b - 1] + L[i - b + 1] + L[i + b - 1] + L[i + b + 1]) / 16;
  // figures stay readable: their shadows are lifted before anything is drawn
  const M = maske && maske.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, b, h).data;
  if (M) for (let i = 0; i < n; i++) if (M[i * 4] > 128) { const l = W[i], z = l + 46 * (1 - l / 255) ** 2, j = i * 4, q = z / Math.max(20, l), a = Math.max(0, z - l * q) * 0.9; d[j] = Math.min(255, d[j] * q + a); d[j + 1] = Math.min(255, d[j + 1] * q + a); d[j + 2] = Math.min(255, d[j + 2] * q + a * 1.25); W[i] = z; }
  const aus = new ImageData(b, h), o = aus.data, STUFEN = 5;
  for (let y = 0; y < h; y++) for (let u = 0; u < b; u++) {
    const i = y * b + u, j = i * 4, l = W[i] || L[i]; let f = 1;
    // brightness in steps with a short soft edge between them
    const s = Math.min(1, l / 255) ** 0.86 * STUFEN, g = Math.floor(s), r = s - g, st = (g + (r < 0.42 ? 0 : r > 0.58 ? 1 : (r - 0.42) / 0.16)) / STUFEN, soll = (0.07 + 0.93 * st) * 255; f = soll / Math.max(12, l);
    f = Math.min(2.2, 0.35 + 0.65 * f); let R = d[j] * f, Gr = d[j + 1] * f, Bl = d[j + 2] * f; const m = (R + Gr + Bl) / 3, sat = 1.28; R = m + (R - m) * sat; Gr = m + (Gr - m) * sat; Bl = m + (Bl - m) * sat;
    // halftone: ink-blue dots at 45 degrees, bigger the darker it is
    if (l < 84) { const p = (u + y) * 0.7071 / 7.5, q = (u - y) * 0.7071 / 7.5, dp = p - Math.round(p), dq = q - Math.round(q), rad = 0.46 * Math.sqrt(1 - l / 84); if (dp * dp + dq * dq < rad * rad) { R = R * 0.5 + 10; Gr = Gr * 0.48 + 8; Bl = Bl * 0.6 + 26; } }
    if (y > 1 && y < h - 2 && u > 1 && u < b - 2) {
      const gx = W[i - b + 1] + 2 * W[i + 1] + W[i + b + 1] - W[i - b - 1] - 2 * W[i - 1] - W[i + b - 1], gy = W[i + b - 1] + 2 * W[i + b] + W[i + b + 1] - W[i - b - 1] - 2 * W[i - b] - W[i - b + 1], k = Math.abs(gx) + Math.abs(gy);
      if (k > 120) { const t = Math.min(1, (k - 120) / 110) * 0.86; R = R * (1 - t) + 23 * t; Gr = Gr * (1 - t) + 17 * t; Bl = Bl * (1 - t) + 40 * t; }
    }
    o[j] = R; o[j + 1] = Gr; o[j + 2] = Bl; o[j + 3] = 255;
  }
  const mach = (I) => { const k = document.createElement('canvas'); k.width = b; k.height = h; k.getContext('2d').putImageData(I, 0, 0); return k; }, bild = mach(aus); if (!maske) return { bild, figur: null };
  let da = 0; for (let i = 0; i < n; i++) { const a = M[i * 4]; aus.data[i * 4 + 3] = a; if (a > 128) da++; }
  return { bild, figur: da > n * 0.01 ? mach(aus) : null };
}
