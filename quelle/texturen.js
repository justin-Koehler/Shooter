// Alle Texturen werden beim Start gemalt (Canvas), es gibt keine Bilddateien.
import * as THREE from 'three';
import { zufall } from './basis.js';

function leinwand(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Kachelbares Rauschen (Werte 0..1), mehrere Oktaven.
function rauschFeld(n, zellen, okt, r) {
  const out = new Float32Array(n * n);
  let amp = 1, sum = 0;
  for (let o = 0; o < okt; o++) {
    const z = zellen << o;
    const g = new Float32Array(z * z);
    for (let k = 0; k < g.length; k++) g[k] = r();
    for (let y = 0; y < n; y++) {
      const fy = y / n * z, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
      const y0 = (iy % z) * z, y1 = ((iy + 1) % z) * z;
      for (let x = 0; x < n; x++) {
        const fx = x / n * z, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
        const x0 = ix % z, x1 = (ix + 1) % z;
        const a = g[y0 + x0] + (g[y0 + x1] - g[y0 + x0]) * sx;
        const b = g[y1 + x0] + (g[y1 + x1] - g[y1 + x0]) * sx;
        out[y * n + x] += (a + (b - a) * sy) * amp;
      }
    }
    sum += amp; amp *= 0.5;
  }
  for (let k = 0; k < out.length; k++) out[k] /= sum;
  return out;
}

// Helligkeit eines Bildes mit Rauschen und Körnung verändern.
function altern(ctx, feld, staerke, korn, r) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const im = ctx.getImageData(0, 0, w, h), d = im.data;
  const n = Math.round(Math.sqrt(feld.length));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4;
      const f = 1 + (feld[(y % n) * n + (x % n)] - 0.5) * staerke + (r() - 0.5) * korn;
      d[k] *= f; d[k + 1] *= f; d[k + 2] *= f;
    }
  }
  ctx.putImageData(im, 0, 0);
}

// Normalen-Textur aus einem Höhenbild (Rotkanal), kachelnd.
function normalAus(hc, staerke, feld = null, feldStaerke = 0) {
  const w = hc.width, h = hc.height;
  const src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const H = new Float32Array(w * h);
  const n = feld ? Math.round(Math.sqrt(feld.length)) : 0;
  for (let k = 0; k < w * h; k++) H[k] = src[k * 4] / 255;
  if (feld) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] += feld[(y % n) * n + (x % n)] * feldStaerke;
  const out = leinwand(w, h), ctx = out.getContext('2d');
  const im = ctx.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) {
    const yo = ((y - 1 + h) % h) * w, yu = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const xl = (x - 1 + w) % w, xr = (x + 1) % w;
      const dx = (H[y * w + xr] - H[y * w + xl]) * staerke;
      const dy = (H[yu + x] - H[yo + x]) * staerke;
      const l = Math.hypot(dx, dy, 1), k = (y * w + x) * 4;
      d[k] = (-dx / l * 0.5 + 0.5) * 255;
      d[k + 1] = (dy / l * 0.5 + 0.5) * 255;
      d[k + 2] = (1 / l * 0.5 + 0.5) * 255;
      d[k + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
  return out;
}

let ANISO = 8;
function tex(c, farbig = true, wdh = true) {
  const t = new THREE.CanvasTexture(c);
  if (farbig) t.colorSpace = THREE.SRGBColorSpace;
  if (wdh) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = ANISO;
  return t;
}

// Malt gleichzeitig Farbe, Höhe, Rauheit/Metall und Leuchten einer Kachel. Koordinaten 0..1, y von oben.
class Kachel {
  constructor(s) {
    this.s = s;
    this.a = leinwand(s).getContext('2d');
    this.h = leinwand(s).getContext('2d');
    this.o = leinwand(s).getContext('2d');
    this.e = leinwand(s).getContext('2d');
    this.h.fillStyle = '#808080'; this.h.fillRect(0, 0, s, s);
    this.o.fillStyle = 'rgb(0,230,0)'; this.o.fillRect(0, 0, s, s);
    this.e.fillStyle = '#000'; this.e.fillRect(0, 0, s, s);
  }
  r(x, y, w, h, o) {
    const s = this.s, X = Math.round(x * s), Y = Math.round(y * s), W = Math.max(1, Math.round((x + w) * s) - X), H = Math.max(1, Math.round((y + h) * s) - Y);
    if (o.c !== undefined) { this.a.fillStyle = o.c; this.a.fillRect(X, Y, W, H); }
    if (o.h !== undefined) { const v = Math.round(o.h * 255); this.h.fillStyle = `rgb(${v},${v},${v})`; this.h.fillRect(X, Y, W, H); }
    if (o.r !== undefined) { this.o.fillStyle = `rgb(0,${Math.round(o.r * 255)},${Math.round((o.m || 0) * 255)})`; this.o.fillRect(X, Y, W, H); }
    if (o.e !== undefined) { this.e.fillStyle = o.e; this.e.fillRect(X, Y, W, H); }
  }
  // Fensterglas mit Innenleben fürs Leuchten bei Nacht.
  glas(x, y, w, h, o = {}) {
    this.r(x, y, w, h, { c: o.c || '#8296a8', h: o.h ?? 0.2, r: o.r ?? 0.06, m: 1, e: o.e || '#e8b070' });
    const s = this.s, e = this.e, X = x * s, Y = y * s, W = w * s, H = h * s;
    const g = e.createLinearGradient(0, Y, 0, Y + H);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)');
    e.fillStyle = g; e.fillRect(X, Y, W, H);
    if (o.vorhang) { e.fillStyle = 'rgba(40,20,10,0.5)'; e.fillRect(X, Y, W * 0.16, H); e.fillRect(X + W * 0.84, Y, W * 0.16, H); }
    // Spiegelungs-Schliere im Glas
    const a = this.a, gg = a.createLinearGradient(X, Y, X + W, Y + H);
    gg.addColorStop(0, 'rgba(255,255,255,0.10)'); gg.addColorStop(0.5, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(0,0,0,0.12)');
    a.fillStyle = gg; a.fillRect(X, Y, W, H);
  }
  fertig(r, feld, o = {}) {
    altern(this.a, feld, o.fleck ?? 0.18, o.korn ?? 0.06, r);
    return {
      map: tex(this.a.canvas),
      normal: tex(normalAus(this.h.canvas, o.relief ?? 3.5, feld, o.rau ?? 0.03), false),
      orm: tex(this.o.canvas, false),
      emis: tex(this.e.canvas),
    };
  }
}

function ziegelMuster(k, r, reihen, spalten) {
  k.r(0, 0, 1, 1, { c: '#a59c90', h: 0.36, r: 0.95 });
  const bh = 1 / reihen, bw = 1 / spalten, fx = 0.012, fy = 0.004;
  for (let y = 0; y < reihen; y++) {
    const off = (y % 2) * 0.5;
    for (let x = -1; x < spalten; x++) {
      const v = 200 + Math.floor(r() * 44), w = r() < 0.08 ? -30 : 0;
      const c = `rgb(${v + w},${v - 6 + w},${v - 12 + w})`;
      k.r((x + off) * bw + fx / 2, y * bh + fy / 2, bw - fx, bh - fy, { c, h: 0.5 + r() * 0.06, r: 0.86 + r() * 0.1 });
    }
  }
}

const STILE = {
  // Backstein-Mietshaus: ein Schiebefenster mit Sturz und Fensterbank.
  ziegel: { bw: 2.6, fh: 3.2, glasTon: false, male(k, r) {
    ziegelMuster(k, r, 40, 10);
    k.r(0.22, 0.14, 0.56, 0.055, { c: '#d6cdbd', h: 0.72, r: 0.8 });
    k.r(0.22, 0.765, 0.56, 0.045, { c: '#d9d1c2', h: 0.8, r: 0.8 });
    k.r(0.25, 0.195, 0.5, 0.57, { c: '#2a2c2f', h: 0.12, r: 0.7 });
    k.r(0.265, 0.205, 0.47, 0.55, { c: '#e9e5da', h: 0.3, r: 0.5 });
    k.glas(0.285, 0.222, 0.43, 0.245, { vorhang: true });
    k.glas(0.285, 0.492, 0.43, 0.245, { vorhang: true });
  } },
  // Vorkriegsbau aus hellem Stein: Quader, Fensterpaar mit Rahmung.
  sandstein: { bw: 3.0, fh: 3.5, glasTon: false, male(k, r) {
    k.r(0, 0, 1, 1, { c: '#8f887b', h: 0.3, r: 0.9 });
    for (let y = 0; y < 5; y++) for (let x = -1; x < 2; x++) {
      const v = 214 + Math.floor(r() * 26);
      k.r((x + (y % 2) * 0.5) * 0.5 + 0.004, y * 0.2 + 0.004, 0.492, 0.192, { c: `rgb(${v},${v - 3},${v - 9})`, h: 0.55, r: 0.85 });
    }
    k.r(0.14, 0.15, 0.72, 0.67, { c: '#efe9db', h: 0.75, r: 0.75 });
    k.r(0.12, 0.82, 0.76, 0.04, { c: '#f2ecdf', h: 0.85, r: 0.75 });
    k.r(0.12, 0.12, 0.76, 0.035, { c: '#f2ecdf', h: 0.85, r: 0.75 });
    for (const x of [0.18, 0.53]) {
      k.r(x, 0.19, 0.29, 0.6, { c: '#25282c', h: 0.1, r: 0.6 });
      k.r(x + 0.012, 0.2, 0.266, 0.58, { c: '#3a3f44', h: 0.25, r: 0.5 });
      k.glas(x + 0.028, 0.215, 0.234, 0.26, { vorhang: true });
      k.glas(x + 0.028, 0.5, 0.234, 0.265, { vorhang: true });
    }
  } },
  // Glasfassade: Pfosten, Riegel, Brüstungsband.
  glas: { bw: 1.6, fh: 3.8, glasTon: true, male(k) {
    k.r(0, 0, 1, 1, { c: '#c9d3dc', h: 0.3, r: 0.05, m: 1 });
    k.glas(0, 0, 1, 0.72, { c: '#cdd8e2', h: 0.3, r: 0.045, e: '#dfe8f5' });
    k.r(0, 0.72, 1, 0.28, { c: '#8f9aa6', h: 0.34, r: 0.12, m: 1, e: '#000' });
    k.r(0, 0.715, 1, 0.014, { c: '#d9dde2', h: 0.6, r: 0.3, m: 0.9, e: '#000' });
    k.r(0, 0, 1, 0.012, { c: '#d9dde2', h: 0.6, r: 0.3, m: 0.9, e: '#000' });
    k.r(0, 0, 0.022, 1, { c: '#e3e6ea', h: 0.8, r: 0.3, m: 0.9, e: '#000' });
    k.r(0.978, 0, 0.022, 1, { c: '#e3e6ea', h: 0.8, r: 0.3, m: 0.9, e: '#000' });
  } },
  // Dunkles Stahlraster mit getöntem Glas.
  raster: { bw: 1.5, fh: 3.6, glasTon: true, male(k) {
    k.r(0, 0, 1, 1, { c: '#cfd3d6', h: 0.2, r: 0.05, m: 1 });
    k.glas(0, 0, 1, 0.68, { c: '#d2d5d8', h: 0.2, r: 0.05, e: '#f0e2c8' });
    k.r(0, 0.68, 1, 0.32, { c: '#34363a', h: 0.45, r: 0.35, m: 0.7, e: '#000' });
    k.r(0, 0, 0.075, 1, { c: '#202225', h: 0.95, r: 0.4, m: 0.7, e: '#000' });
    k.r(0.925, 0, 0.075, 1, { c: '#202225', h: 0.95, r: 0.4, m: 0.7, e: '#000' });
    k.r(0, 0.67, 1, 0.02, { c: '#202225', h: 0.7, r: 0.4, m: 0.7, e: '#000' });
  } },
  // Betonbau mit Fensterband.
  beton: { bw: 3.0, fh: 3.4, glasTon: false, male(k, r) {
    k.r(0, 0, 1, 1, { c: '#d9d5cc', h: 0.6, r: 0.9 });
    for (let y = 0; y < 12; y++) k.r(0, y / 12, 1, 0.004, { c: '#bdb8ae', h: 0.5 });
    k.r(0, 0.27, 1, 0.43, { c: '#26292d', h: 0.15, r: 0.6 });
    for (const x of [0.012, 0.512]) k.glas(x, 0.285, 0.476, 0.4, { e: '#e6ecf5' });
    k.r(0, 0.7, 1, 0.02, { c: '#c4bfb5', h: 0.75, r: 0.85 });
    k.r(0.2 + r() * 0.5, 0.72, 0.03, 0.28, { c: '#c9c4ba' });
  } },
  // Art-déco-Turm: helle Pfeiler, zurückgesetzte Fenster, dunkle verzierte Brüstungen.
  deko: { bw: 2.2, fh: 3.5, glasTon: false, male(k) {
    k.r(0, 0, 1, 1, { c: '#e6dfcd', h: 0.9, r: 0.82 });
    k.r(0.2, 0, 0.6, 1, { c: '#5b5348', h: 0.42, r: 0.6, m: 0.3 });
    for (let n = 0; n < 5; n++) {
      k.r(0.24 + n * 0.11, 0.72, 0.07, 0.2, { c: '#7d735f', h: 0.55, r: 0.5, m: 0.4 });
      k.r(0.24 + n * 0.11, 0.0, 0.07, 0.07, { c: '#7d735f', h: 0.55, r: 0.5, m: 0.4 });
    }
    k.r(0.22, 0.1, 0.56, 0.58, { c: '#22252a', h: 0.15, r: 0.6 });
    k.glas(0.24, 0.115, 0.25, 0.55, { vorhang: true });
    k.glas(0.51, 0.115, 0.25, 0.55, { vorhang: true });
    k.r(0.19, 0, 0.012, 1, { c: '#bdb49f', h: 0.6 });
    k.r(0.798, 0, 0.012, 1, { c: '#bdb49f', h: 0.6 });
  } },
};

function asphalt(n, r) {
  const a = leinwand(n).getContext('2d'), h = leinwand(n).getContext('2d'), o = leinwand(n).getContext('2d');
  const f1 = rauschFeld(n, 4, 5, r), f2 = rauschFeld(n, 32, 3, r);
  const im = a.createImageData(n, n), d = im.data, ih = h.createImageData(n, n), dh = ih.data, io = o.createImageData(n, n), dO = io.data;
  for (let k = 0; k < n * n; k++) {
    const stein = r() < 0.03 ? 26 + r() * 30 : 0;
    const v = 44 + (f1[k] - 0.5) * 22 + (f2[k] - 0.5) * 16 + (r() - 0.5) * 14 + stein;
    d[k * 4] = v; d[k * 4 + 1] = v; d[k * 4 + 2] = v + 2; d[k * 4 + 3] = 255;
    const hh = 128 + (f2[k] - 0.5) * 120 + (r() - 0.5) * 70;
    dh[k * 4] = dh[k * 4 + 1] = dh[k * 4 + 2] = hh; dh[k * 4 + 3] = 255;
    dO[k * 4] = 0; dO[k * 4 + 1] = 255 * (0.92 - f1[k] * 0.28); dO[k * 4 + 2] = 0; dO[k * 4 + 3] = 255;
  }
  a.putImageData(im, 0, 0); h.putImageData(ih, 0, 0); o.putImageData(io, 0, 0);
  // Risse und geflickte Stellen
  for (const ctx of [a, h]) {
    ctx.lineCap = 'round';
  }
  for (let k = 0; k < 9; k++) {
    let x = n * (0.1 + r() * 0.8), y = n * (0.1 + r() * 0.8), w = r() * 6.28;
    a.strokeStyle = 'rgba(8,8,9,0.75)'; h.strokeStyle = 'rgb(30,30,30)';
    a.lineWidth = h.lineWidth = Math.max(1, n / 600);
    a.beginPath(); h.beginPath(); a.moveTo(x, y); h.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      w += (r() - 0.5) * 1.3; x += Math.cos(w) * n * 0.022; y += Math.sin(w) * n * 0.022;
      if (x < n * 0.04 || y < n * 0.04 || x > n * 0.96 || y > n * 0.96) break;
      a.lineTo(x, y); h.lineTo(x, y);
    }
    a.stroke(); h.stroke();
  }
  return { map: tex(a.canvas), normal: tex(normalAus(h.canvas, 2.2), false), orm: tex(o.canvas, false) };
}

function gehweg(n, r) {
  const a = leinwand(n).getContext('2d'), h = leinwand(n).getContext('2d');
  const f = rauschFeld(n, 6, 5, r);
  h.fillStyle = '#909090'; h.fillRect(0, 0, n, n);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    const v = 150 + Math.floor(r() * 26);
    a.fillStyle = `rgb(${v},${v - 2},${v - 7})`;
    a.fillRect(x * n / 2, y * n / 2, n / 2, n / 2);
  }
  altern(a, f, 0.3, 0.12, r);
  for (let k = 0; k < 34; k++) {   // Kaugummis und Flecken
    const x = r() * n, y = r() * n, rad = n * (0.004 + r() * 0.006);
    a.fillStyle = `rgba(${30 + r() * 30},${30 + r() * 30},${30 + r() * 30},${0.35 + r() * 0.4})`;
    a.beginPath(); a.ellipse(x, y, rad, rad * (0.7 + r() * 0.5), r() * 3, 0, 6.3); a.fill();
  }
  for (const ctx of [a, h]) {
    ctx.fillStyle = ctx === a ? 'rgba(40,38,36,0.8)' : '#404040';
    const lw = Math.max(2, n / 170);
    for (let k = 0; k < 2; k++) { ctx.fillRect(k * n / 2 - lw / 2, 0, lw, n); ctx.fillRect(0, k * n / 2 - lw / 2, n, lw); }
    ctx.fillRect(n - lw / 2, 0, lw, n); ctx.fillRect(0, n - lw / 2, n, lw);
  }
  return { map: tex(a.canvas), normal: tex(normalAus(h.canvas, 3, f, 0.5), false) };
}

function flaeche(n, r, grund, zellen, fleck, korn, relief, extra) {
  const a = leinwand(n).getContext('2d'), h = leinwand(n).getContext('2d');
  a.fillStyle = grund; a.fillRect(0, 0, n, n);
  h.fillStyle = '#808080'; h.fillRect(0, 0, n, n);
  const f = rauschFeld(n, zellen, 5, r);
  if (extra) extra(a, h, n, r);
  altern(a, f, fleck, korn, r);
  return { map: tex(a.canvas), normal: tex(normalAus(h.canvas, relief, f, 0.6), false) };
}

const LADEN = [
  ['PIZZA', '#b81f1f', '#fff6d8', 'i'], ['DELI & GROCERY', '#f2c230', '#b01818', 'a'], ['BOOKS', '#20382c', '#e8d9a8', 'g'],
  ['LAUNDROMAT', '#eaf4ff', '#1f5fb8', 'a'], ['CAFÉ LUNA', '#2a1c14', '#f0d8b0', 'g'], ['BARBER SHOP', '#f4f4f0', '#b01818', 'i'],
  ['PAWN · LOANS', '#f2d020', '#111111', 'i'], ['FLOWERS', '#f7e6ee', '#b02868', 'g'], ['HARDWARE', '#b82a1a', '#ffffff', 'i'],
  ['RECORDS', '#111111', '#ff5ac8', 'c'], ['24H BODEGA', '#f2c230', '#1a4fb0', 'a'], ['BAGELS', '#e8d2a0', '#5a2c10', 'g'],
  ['NAILS & SPA', '#f8d8e8', '#7a1f5a', 'a'], ['DINER', '#0c2a4a', '#ffe060', 'i'], ['PHARMACY', '#ffffff', '#1a8a3a', 'a'],
  ['LIQUOR', '#10301a', '#ffd040', 'i'], ['NOODLE BAR', '#a01818', '#ffe8b0', 'a'], ['COMICS', '#ffe020', '#d01818', 'i'],
  ['SHOE REPAIR', '#e8e0c8', '#202020', 'c'], ['TATTOO', '#101010', '#e02020', 'g'], ['BAKERY', '#fff2dc', '#8a4a18', 'g'],
  ['CHECKS CASHED', '#f2e020', '#c01818', 'i'], ['JAZZ CLUB', '#180c24', '#ffb040', 'g'], ['FRUIT MARKET', '#1f7a2a', '#fff0a0', 'a'],
  ['ELECTRONICS', '#0a1a3a', '#40d8ff', 'a'], ['TAILOR', '#3a2a1a', '#e8d8b8', 'g'], ['HOT DOGS', '#ffd020', '#c01818', 'i'],
  ['HOTEL', '#101820', '#ff4a3a', 'i'], ['GYM', '#151515', '#f2f230', 'i'], ['CINEMA', '#600c18', '#ffe8a0', 'g'],
  ['BANK', '#0c2440', '#e8e8e8', 'g'], ['TOYS', '#2a8ae0', '#ffe020', 'i'],
];
const SCHRIFT = { i: '900 {s}px Impact, "Arial Black", sans-serif', a: '800 {s}px "Arial Black", Arial, sans-serif', g: '700 {s}px Georgia, "Times New Roman", serif', c: '700 {s}px "Courier New", monospace' };
const HOCH = ['HOTEL', 'BAR', 'DINER', 'JAZZ', 'PIZZA', 'CAFÉ', 'LOANS', 'PARK', 'FILM', 'GRILL', 'CLUB', 'SUSHI', 'TACOS', 'OPEN', 'RAMEN', 'BOWL'];
const NEON = ['#ff3a4a', '#40e0ff', '#ffd040', '#ff58d0', '#60ff8a', '#ff8a30'];

function passend(ctx, text, schrift, maxW, s0) {
  let s = s0;
  for (;;) {
    ctx.font = schrift.replace('{s}', s);
    if (ctx.measureText(text).width <= maxW || s < 10) return s;
    s -= 2;
  }
}

// Schilder-Atlas: oben 4×8 Ladenschilder (4:1), unten 16×2 senkrechte Leuchtschilder (1:4).
function schilder(n, r, strassen) {
  const c = leinwand(n), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, n, n);
  const zw = n / 4, zh = n / 16;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  LADEN.forEach((l, k) => {
    const cx = (k % 4) * zw, cy = Math.floor(k / 4) * zh;
    x.fillStyle = l[1]; x.fillRect(cx, cy, zw, zh);
    x.strokeStyle = l[2]; x.lineWidth = zh * 0.035; x.strokeRect(cx + zh * 0.07, cy + zh * 0.07, zw - zh * 0.14, zh - zh * 0.14);
    x.fillStyle = l[2];
    passend(x, l[0], SCHRIFT[l[3]], zw * 0.86, zh * 0.62);
    x.fillText(l[0], cx + zw / 2, cy + zh * 0.54);
  });
  const hw = n / 16, hh = n / 4;
  HOCH.forEach((t, k) => {
    for (let z = 0; z < 2; z++) {
      const cx = k * hw, cy = n / 2 + z * hh, f = NEON[(k + z * 3) % NEON.length];
      x.fillStyle = z ? '#0b0b10' : '#141018'; x.fillRect(cx, cy, hw, hh);
      x.strokeStyle = f; x.lineWidth = hw * 0.06; x.strokeRect(cx + hw * 0.1, cy + hw * 0.1, hw * 0.8, hh - hw * 0.2);
      x.fillStyle = f; x.shadowColor = f; x.shadowBlur = hw * 0.25;
      const s = Math.min(hw * 0.66, (hh - hw * 0.5) / t.length * 0.95);
      x.font = `900 ${s}px Impact, "Arial Black", sans-serif`;
      for (let b = 0; b < t.length; b++) x.fillText(t[b], cx + hw / 2, cy + hh / 2 + (b - (t.length - 1) / 2) * s * 1.02);
      x.shadowBlur = 0;
    }
  });
  // Straßenschilder (grün) ganz unten in der oberen Hälfte ist kein Platz mehr -> eigene Reihe: die letzten 2 Zeilen der Ladenhälfte gibt es nicht,
  // deshalb kommen sie in einen zweiten kleinen Atlas.
  const c2 = leinwand(1024, 512), y = c2.getContext('2d');
  y.textAlign = 'center'; y.textBaseline = 'middle';
  strassen.forEach((t, k) => {
    const cx = (k % 2) * 512, cy = Math.floor(k / 2) * 512 / 8 * 1.6;
    const hgt = 512 / 8 * 1.6;
    y.fillStyle = '#0b6b3a'; y.fillRect(cx, cy, 512, hgt);
    y.strokeStyle = '#fff'; y.lineWidth = 5; y.strokeRect(cx + 7, cy + 7, 512 - 14, hgt - 14);
    y.fillStyle = '#fff'; y.font = `700 ${hgt * 0.58}px Arial, Helvetica, sans-serif`;
    y.fillText(t, cx + 256, cy + hgt * 0.54);
  });
  return { schilder: tex(c, true, false), strassen: tex(c2, true, false) };
}

// Ads of the story's own firms and places, recurring all over the city (player, 10 Dec): Brask Bau, Wave 44, KERN, Station 9, …
const WERBUNG = [
  ['BRASK BAU', 'WE BUILD LIGHTHAVEN', ['#2a0c12', '#8a1a2a'], '#ff5468'], ['WAVE 44', "BENNO · EVERY MORNING", ['#0a2a3a', '#10a0b0'], '#f0fff8'],
  ['LIGHTS FESTIVAL', 'PLAZA OF LIGHTS · TONIGHT', ['#2a0a4a', '#ff7a1a'], '#ffe8a0'], ['KERN', 'THE CITY WATCHES OVER YOU', ['#05101a', '#1a4a6a'], '#7fe0ff'],
  ['MARKET HALL', 'FRESH FISH EVERY DAY', ['#f2b010', '#e05a10'], '#3a1004'], ['STAR THEATER', 'MIDNIGHT ON NINTH', ['#1a0a2a', '#a0105a'], '#ffd870'],
  ['HARBOUR FERRY', 'TO THE ISLAND · EVERY 20 MIN', ['#58b8f0', '#e8f6ff'], '#0a3a6a'], ['STATION 9', 'TEST YOUR SMOKE ALARM', ['#8a1010', '#d83020'], '#fff3d0'],
  ['HARGREAVE & SONS', 'HARDWARE SINCE 1921', ['#0c3a20', '#1a6a3a'], '#f0e0a0'], ['BRASK BAU', 'NEW HOMES · NEW HARBOUR', ['#e8e0d0', '#c8b8a0'], '#8a1a2a'],
  ['OLD SHIPYARD', 'CONCERTS · MARKETS', ['#ff9a1a', '#ffd84a'], '#7a2a00'], ['WAVE 44', "THE HARBOUR'S VOICE", ['#ff2a8a', '#6a2aff'], '#fff'],
  ['HARBOUR BANK', 'HERE SINCE BEFORE THE FIRE', ['#103a2a', '#1a7a4a'], '#fff'], ['GLOCKENHOF', 'BELL CONCERT SUNDAY', ['#0c0c0c', '#3a2c10'], '#e8c860'],
  ['LIGHTHAVEN TRAM', 'ALL LINES · ALL NIGHT', ['#e8e8e8', '#9aa8b8'], '#101820'], ['KERN', 'NEVER AGAIN A HARBOUR FIRE', ['#0a0a1a', '#2a2a6a'], '#7fe0ff'],
];

// Paper posters, 4×2 portrait cells (1:1.41): bold flat shapes, big type – pasted on the bare side walls at street level.
const PLAKATE = [
  ['LIGHTS', 'FESTIVAL', 'PLAZA OF LIGHTS · 10 DEC', '#161a4a', '#ff8a2a', '#ffe8a0', 'kreise'],
  ['WAVE 44', 'LIVE', "BENNO'S HARBOUR NIGHT", '#0d5a66', '#2ad0d0', '#f0fff8', 'wellen'],
  ['MIDNIGHT', 'ON NINTH', 'STAR THEATER · NOW PLAYING', '#1a0a2a', '#ffcc40', '#ffd870', 'stern'],
  ['LIGHTHAVEN', '2030', 'BRASK BAU · WE BUILD TOMORROW', '#efe6d2', '#b0203a', '#5a0c18', 'stadt'],
  ['STATION 9', 'NEEDS YOU', 'VOLUNTEER FIREFIGHTERS WANTED', '#b41818', '#ffd040', '#fff3d0', 'helm'],
  ['FISH', 'FRIDAY', 'MARKET HALL · FROM 6 AM', '#f2c030', '#e05a10', '#3a1004', 'fisch'],
  ['ISLAND', 'LINE', 'HARBOUR FERRY · EVERY 20 MIN', '#2a88c8', '#e8f6ff', '#ffffff', 'wellen'],
  ['KERN', 'IS AWAKE', 'YOUR CITY IS SAFE', '#05101a', '#7fe0ff', '#c8f4ff', 'auge'],
];
function plakate(n) {
  const zw = n / 4, zh = Math.round(zw * 1.41), c = leinwand(n, zh * 2), x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  PLAKATE.forEach(([a, b, klein, grund, akzent, schrift, form], k) => {
    const cx = (k % 4) * zw, cy = Math.floor(k / 4) * zh;
    x.save(); x.translate(cx, cy); x.beginPath(); x.rect(0, 0, zw, zh); x.clip();
    x.fillStyle = grund; x.fillRect(0, 0, zw, zh);
    x.fillStyle = akzent; x.strokeStyle = akzent; x.lineWidth = zw * 0.035;
    const mx = zw / 2, my = zh * 0.38;
    if (form === 'kreise') for (let i = 0; i < 7; i++) { x.globalAlpha = 0.35 + 0.1 * (i % 3); x.beginPath(); x.arc(zw * (0.15 + 0.12 * i), zh * (0.22 + 0.14 * Math.sin(i * 1.7)), zw * (0.06 + 0.03 * (i % 3)), 0, 6.3); x.fill(); }
    if (form === 'wellen') for (let i = 1; i < 5; i++) { x.globalAlpha = 1 - i * 0.18; x.beginPath(); x.arc(mx, my + zh * 0.08, zw * 0.09 * i, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
    if (form === 'stern') { x.beginPath(); for (let i = 0; i < 10; i++) { const r = zw * (i % 2 ? 0.12 : 0.3), w = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(mx + Math.cos(w) * r, my + Math.sin(w) * r); } x.fill(); }
    if (form === 'stadt') for (let i = 0; i < 9; i++) { const h = zh * (0.1 + 0.25 * ((i * 7) % 5) / 4); x.fillRect(zw * (0.04 + i * 0.104), zh * 0.56 - h, zw * 0.09, h); }
    if (form === 'helm') { x.beginPath(); x.arc(mx, my + zh * 0.06, zw * 0.26, Math.PI, 0); x.fill(); x.fillRect(mx - zw * 0.36, my + zh * 0.05, zw * 0.72, zw * 0.06); }
    if (form === 'fisch') { x.beginPath(); x.ellipse(mx - zw * 0.05, my, zw * 0.28, zw * 0.13, 0, 0, 6.3); x.fill(); x.beginPath(); x.moveTo(mx + zw * 0.2, my); x.lineTo(mx + zw * 0.38, my - zw * 0.12); x.lineTo(mx + zw * 0.38, my + zw * 0.12); x.fill(); }
    if (form === 'auge') { x.beginPath(); x.ellipse(mx, my, zw * 0.34, zw * 0.15, 0, 0, 6.3); x.stroke(); x.beginPath(); x.arc(mx, my, zw * 0.08, 0, 6.3); x.fill(); }
    x.globalAlpha = 1; x.fillStyle = schrift;
    passend(x, a, '900 {s}px Impact, "Arial Black", sans-serif', zw * 0.86, zh * 0.13); x.fillText(a, mx, zh * 0.66);
    passend(x, b, '900 {s}px Impact, "Arial Black", sans-serif', zw * 0.86, zh * 0.11); x.fillText(b, mx, zh * 0.78);
    passend(x, klein, '700 {s}px "Arial Black", Arial, sans-serif', zw * 0.86, zh * 0.038); x.fillText(klein, mx, zh * 0.9);
    x.globalAlpha = 0.18; x.fillStyle = '#000'; x.fillRect(0, zh - zh * 0.012, zw, zh * 0.012); x.fillRect(zw - zw * 0.012, 0, zw * 0.012, zh);   // paper edge
    x.restore();
  });
  return tex(c, true, false);
}


// Werbe-Atlas 4×4, jede Zelle 2:1.
function werbung(n) {
  const c = leinwand(n, n / 2), x = c.getContext('2d');
  const zw = n / 4, zh = n / 8;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  WERBUNG.forEach((w, k) => {
    const cx = (k % 4) * zw, cy = Math.floor(k / 4) * zh;
    const g = x.createLinearGradient(cx, cy, cx + zw, cy + zh);
    g.addColorStop(0, w[2][0]); g.addColorStop(1, w[2][1]);
    x.fillStyle = g; x.fillRect(cx, cy, zw, zh);
    x.save(); x.beginPath(); x.rect(cx, cy, zw, zh); x.clip();
    x.globalAlpha = 0.16; x.fillStyle = w[3];
    x.beginPath(); x.arc(cx + zw * 0.86, cy + zh * 0.2, zh * 0.7, 0, 6.3); x.fill();
    x.beginPath(); x.arc(cx + zw * 0.1, cy + zh * 1.05, zh * 0.5, 0, 6.3); x.fill();
    x.restore();
    x.fillStyle = w[3];
    passend(x, w[0], '900 {s}px Impact, "Arial Black", sans-serif', zw * 0.88, zh * 0.5);
    x.fillText(w[0], cx + zw / 2, cy + zh * 0.42);
    passend(x, w[1], '700 {s}px "Arial Black", Arial, sans-serif', zw * 0.8, zh * 0.17);
    x.fillText(w[1], cx + zw / 2, cy + zh * 0.78);
  });
  return tex(c, true, true);
}

// Blick ins Ladeninnere, 3×2 Zellen (2:1): Laden, Café, Waschsalon, Mode, Lobby, geschlossen.
function innen(n, r) {
  const c = leinwand(n * 3 / 2, n / 2), x = c.getContext('2d');
  const zw = n / 2, zh = n / 4;
  const zelle = (k, fn) => { x.save(); x.translate((k % 3) * zw, Math.floor(k / 3) * zh); x.beginPath(); x.rect(0, 0, zw, zh); x.clip(); fn(); x.restore(); };
  const verlauf = (a, b) => { const g = x.createLinearGradient(0, 0, 0, zh); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, zw, zh); };
  const lampen = (anz, f) => { for (let k = 0; k < anz; k++) { const lx = zw * (k + 0.5) / anz, g = x.createRadialGradient(lx, zh * 0.1, 0, lx, zh * 0.1, zh * 0.5); g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, zw, zh); } };
  zelle(0, () => {
    verlauf('#f4e6c0', '#b89a68');
    for (let y = 0; y < 4; y++) {
      x.fillStyle = '#6a5030'; x.fillRect(0, zh * (0.2 + y * 0.18), zw, zh * 0.02);
      for (let k = 0; k < 40; k++) { x.fillStyle = `hsl(${Math.floor(r() * 360)},${50 + r() * 40}%,${40 + r() * 30}%)`; x.fillRect(k * zw / 40 + 1, zh * (0.2 + y * 0.18) - zh * (0.06 + r() * 0.07), zw / 40 - 2, zh * 0.14); }
    }
    x.fillStyle = '#4a3420'; x.fillRect(zw * 0.55, zh * 0.72, zw * 0.4, zh * 0.28);
    lampen(4, 'rgba(255,240,200,0.5)');
  });
  zelle(1, () => {
    verlauf('#3a2014', '#1a0e08');
    for (let k = 0; k < 6; k++) { x.fillStyle = '#5a3a20'; x.fillRect(zw * (0.05 + k * 0.16), zh * 0.68, zw * 0.1, zh * 0.05); x.fillRect(zw * (0.09 + k * 0.16), zh * 0.72, zw * 0.02, zh * 0.28); }
    x.fillStyle = '#2a1810'; x.fillRect(0, zh * 0.3, zw, zh * 0.05);
    for (let k = 0; k < 30; k++) { x.fillStyle = `hsl(${20 + r() * 40},70%,${35 + r() * 30}%)`; x.fillRect(zw * r(), zh * (0.18 + r() * 0.08), zw * 0.012, zh * 0.1); }
    lampen(5, 'rgba(255,170,80,0.75)');
  });
  zelle(2, () => {
    verlauf('#eef4f8', '#aabccc');
    for (let k = 0; k < 8; k++) {
      x.fillStyle = '#f8f8f8'; x.fillRect(zw * (0.02 + k * 0.122), zh * 0.42, zw * 0.11, zh * 0.5);
      x.fillStyle = '#5a6a7a'; x.beginPath(); x.arc(zw * (0.075 + k * 0.122), zh * 0.68, zh * 0.13, 0, 6.3); x.fill();
      x.fillStyle = '#a8d0e8'; x.beginPath(); x.arc(zw * (0.075 + k * 0.122), zh * 0.68, zh * 0.09, 0, 6.3); x.fill();
    }
    lampen(3, 'rgba(255,255,255,0.5)');
  });
  zelle(3, () => {
    verlauf('#f6eee6', '#c8b8a8');
    for (let k = 0; k < 5; k++) {
      const px = zw * (0.1 + k * 0.2);
      x.fillStyle = `hsl(${Math.floor(r() * 360)},45%,40%)`;
      x.beginPath(); x.ellipse(px, zh * 0.3, zh * 0.05, zh * 0.06, 0, 0, 6.3); x.fill();
      x.fillRect(px - zh * 0.1, zh * 0.38, zh * 0.2, zh * 0.4);
      x.fillStyle = '#3a3a3a'; x.fillRect(px - zh * 0.07, zh * 0.78, zh * 0.14, zh * 0.22);
    }
    lampen(5, 'rgba(255,245,225,0.55)');
  });
  zelle(4, () => {
    verlauf('#e8dcc4', '#8a7a62');
    x.fillStyle = '#5a4a38'; x.fillRect(zw * 0.3, zh * 0.62, zw * 0.4, zh * 0.2);
    x.fillStyle = '#c8b898'; for (let k = 0; k < 6; k++) x.fillRect(zw * (0.04 + k * 0.17), 0, zw * 0.03, zh);
    x.fillStyle = '#b89858'; x.fillRect(zw * 0.42, zh * 0.2, zw * 0.16, zh * 0.3);
    lampen(6, 'rgba(255,235,190,0.6)');
  });
  zelle(5, () => {
    x.fillStyle = '#3c3f44'; x.fillRect(0, 0, zw, zh);
    for (let y = 0; y < 22; y++) { x.fillStyle = y % 2 ? '#474b51' : '#2f3237'; x.fillRect(0, y * zh / 22, zw, zh / 22); }
  });
  return tex(c, true, false);
}

// Abziehbilder für die Fahrbahn, 4×2 Zellen, mit Durchsicht.
function abziehbilder(n, r) {
  const c = leinwand(n, n / 2), x = c.getContext('2d'), z = n / 4;
  const zelle = (k, fn) => { x.save(); x.translate((k % 4) * z + z / 2, Math.floor(k / 4) * z + z / 2); fn(); x.restore(); };
  zelle(0, () => {   // Kanaldeckel
    x.fillStyle = '#2c2a28'; x.beginPath(); x.arc(0, 0, z * 0.46, 0, 6.3); x.fill();
    x.fillStyle = '#4a4744'; x.beginPath(); x.arc(0, 0, z * 0.4, 0, 6.3); x.fill();
    x.strokeStyle = '#2a2826'; x.lineWidth = z * 0.03;
    for (let k = 1; k < 4; k++) { x.beginPath(); x.arc(0, 0, z * 0.1 * k, 0, 6.3); x.stroke(); }
    for (let k = 0; k < 12; k++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(z * 0.12, 0); x.lineTo(z * 0.38, 0); x.stroke(); }
  });
  zelle(1, () => {   // Gully
    x.fillStyle = '#242322'; x.fillRect(-z * 0.45, -z * 0.3, z * 0.9, z * 0.6);
    x.fillStyle = '#080808'; for (let k = 0; k < 9; k++) x.fillRect(-z * 0.4 + k * z * 0.092, -z * 0.25, z * 0.05, z * 0.5);
  });
  const fleck = (f, anz) => () => {
    for (let k = 0; k < anz; k++) {
      const px = (r() - 0.5) * z * 0.5, py = (r() - 0.5) * z * 0.5, rad = z * (0.08 + r() * 0.2);
      const g = x.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(-z / 2, -z / 2, z, z);
    }
  };
  zelle(2, fleck('rgba(6,6,8,0.6)', 7));                     // Ölfleck
  zelle(3, () => { x.fillStyle = 'rgba(18,18,20,0.82)'; x.fillRect(-z * 0.44, -z * 0.36, z * 0.88, z * 0.72); x.strokeStyle = 'rgba(5,5,5,0.9)'; x.lineWidth = z * 0.02; x.strokeRect(-z * 0.44, -z * 0.36, z * 0.88, z * 0.72); });   // Flicken
  zelle(4, () => {   // Riss
    x.strokeStyle = 'rgba(5,5,6,0.85)'; x.lineWidth = z * 0.012; x.lineCap = 'round';
    for (let s = 0; s < 3; s++) { let px = -z * 0.4, py = (r() - 0.5) * z * 0.3; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 12; k++) { px += z * 0.07; py += (r() - 0.5) * z * 0.12; x.lineTo(px, py); } x.stroke(); }
  });
  zelle(5, () => {   // Pfeil geradeaus
    x.fillStyle = 'rgba(225,225,215,0.9)'; x.fillRect(-z * 0.06, -z * 0.1, z * 0.12, z * 0.55);
    x.beginPath(); x.moveTo(0, -z * 0.45); x.lineTo(z * 0.2, -z * 0.08); x.lineTo(-z * 0.2, -z * 0.08); x.fill();
  });
  zelle(6, fleck('rgba(90,84,76,0.35)', 9));                 // heller Fleck
  zelle(7, fleck('rgba(10,10,12,0.4)', 12));                 // Reifenspuren/Schmutz
  return tex(c, true, false);
}

function fleckTextur(n, innenF, aussenF) {
  const c = leinwand(n), x = c.getContext('2d');
  const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, innenF); g.addColorStop(0.35, innenF.replace(/[\d.]+\)$/, '0.45)')); g.addColorStop(1, aussenF);
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  return tex(c, true, false);
}

function laub(n, r) {
  const c = leinwand(n), x = c.getContext('2d');
  x.fillStyle = '#2c4a1c'; x.fillRect(0, 0, n, n);
  for (let k = 0; k < 2600; k++) {
    x.fillStyle = `hsl(${78 + r() * 40},${35 + r() * 30}%,${16 + r() * 30}%)`;
    const px = r() * n, py = r() * n, s = n * (0.012 + r() * 0.02);
    x.beginPath(); x.ellipse(px, py, s, s * 0.5, r() * 6.3, 0, 6.3); x.fill();
  }
  return tex(c);
}

// Vier Blattbüschel (2x2-Atlas) auf durchsichtigem Grund: dicht in der Mitte, zum Rand zerzaust.
function blatt(n, r) {
  const c = leinwand(n), x = c.getContext('2d'), h = n / 2;
  for (let q = 0; q < 4; q++) {
    const ox = (q % 2) * h, oy = Math.floor(q / 2) * h, m = h / 2;
    const ton = 82 + r() * 26;
    for (let k = 0; k < 520; k++) {
      // Abstand zur Mitte: meist innen, einzelne Blätter ragen heraus
      const w = r() * 6.283, d = Math.pow(r(), 0.75) * m * 0.92;
      const px = ox + m + Math.cos(w) * d, py = oy + m + Math.sin(w) * d * 0.9;
      const s = h * (0.035 + r() * 0.03), innen = 1 - d / m;
      const licht = 11 + r() * 19 + (1 - (py - oy) / h) * 12;   // oben heller
      x.fillStyle = `hsl(${ton + (r() - 0.5) * 22},${28 + r() * 24}%,${licht + innen * 4}%)`;
      x.beginPath(); x.ellipse(px, py, s, s * 0.45, r() * 6.3, 0, 6.3); x.fill();
      if (r() < 0.25) { x.fillStyle = 'rgba(20,32,12,0.5)'; x.beginPath(); x.ellipse(px + s * 0.3, py + s * 0.3, s * 0.5, s * 0.22, r() * 6.3, 0, 6.3); x.fill(); }
    }
  }
  const t = tex(c, true, false);
  t.generateMipmaps = true;
  return t;
}

export function baueTexturen(hoch, aniso) {
  ANISO = aniso;
  const r = zufall(4711);
  const q = hoch ? 512 : 256;
  const feld = rauschFeld(q, 4, 5, r);
  const T = { stil: {} };
  for (const name in STILE) {
    const s = STILE[name], k = new Kachel(q);
    s.male(k, r);
    T.stil[name] = { ...k.fertig(r, feld, name === 'glas' || name === 'raster' ? { fleck: 0.06, korn: 0.02, relief: 2, rau: 0 } : {}), bw: s.bw, fh: s.fh, glasTon: s.glasTon };
  }
  const zb = new Kachel(q);
  ziegelMuster(zb, r, 40, 10);
  T.ziegel = zb.fertig(r, feld);
  T.asphalt = asphalt(hoch ? 1024 : 512, r);
  T.gehweg = gehweg(q, r);
  T.stein = flaeche(q, r, '#d8d6d0', 8, 0.22, 0.1, 2.5);
  T.dach = flaeche(q, r, '#4a4844', 16, 0.35, 0.25, 4);
  T.gras = flaeche(q, r, '#3f6a26', 12, 0.5, 0.3, 4, (a, h, n, rr) => {
    for (let k = 0; k < 5000; k++) { a.strokeStyle = `hsl(${85 + rr() * 30},${40 + rr() * 30}%,${20 + rr() * 22}%)`; const px = rr() * n, py = rr() * n; a.beginPath(); a.moveTo(px, py); a.lineTo(px + (rr() - 0.5) * 5, py - 3 - rr() * 5); a.stroke(); }
  });
  T.laub = laub(q, r);
  T.blatt = blatt(hoch ? 512 : 256, r);
  const strassen = [];
  for (let k = 0; k < 5; k++) strassen.push(`${k + 3} AV`);
  for (let k = 0; k < 5; k++) strassen.push(`W ${40 + k} ST`);
  Object.assign(T, schilder(hoch ? 2048 : 1024, r, strassen));
  T.werbung = werbung(hoch ? 2048 : 1024);
  T.plakate = plakate(hoch ? 1024 : 512);
  T.innen = innen(hoch ? 2048 : 1024, r);
  T.abzieh = abziehbilder(hoch ? 1024 : 512, r);
  T.licht = fleckTextur(128, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  T.schatten = fleckTextur(64, 'rgba(0,0,0,0.85)', 'rgba(0,0,0,0)');
  // Rauschtextur für Pfützen
  const rc = leinwand(256), rx = rc.getContext('2d'), rf = rauschFeld(256, 4, 5, r), im = rx.createImageData(256, 256);
  for (let k = 0; k < 65536; k++) { im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = rf[k] * 255; im.data[k * 4 + 3] = 255; }
  rx.putImageData(im, 0, 0);
  T.rausch = tex(rc, false);
  T.rausch.anisotropy = 1;
  return T;
}

export const SCHILD_ANZ = LADEN.length;
// UV-Rechteck [u0, v0, u1, v1] eines Ladenschilds / Hochschilds / Straßenschilds / einer Werbung / eines Innenraums.
export const uvLaden = (k) => { const c = k % 4, z = Math.floor(k / 4); return [c / 4, 1 - (z + 1) / 16, (c + 1) / 4, 1 - z / 16]; };
export const uvHoch = (k) => { const c = k % 16, z = Math.floor(k / 16) % 2; return [c / 16, 0.5 - (z + 1) / 4, (c + 1) / 16, 0.5 - z / 4]; };
export const uvStrasse = (k) => { const c = k % 2, z = Math.floor(k / 2); return [c / 2, 1 - (z + 1) * 0.2, (c + 1) / 2, 1 - z * 0.2]; };
export const uvWerbung = (k) => { const c = k % 4, z = Math.floor(k / 4) % 4; return [c / 4, 1 - (z + 1) / 4, (c + 1) / 4, 1 - z / 4]; };
export const uvInnen = (k) => { const c = k % 3, z = Math.floor(k / 3); return [c / 3, 1 - (z + 1) / 2, (c + 1) / 3, 1 - z / 2]; };
export const uvAbzieh = (k) => { const c = k % 4, z = Math.floor(k / 4); return [c / 4, 1 - (z + 1) / 2, (c + 1) / 4, 1 - z / 2]; };
