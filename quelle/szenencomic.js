// The comic page of a cutscene: paper with ink-lined panels over the game's own picture. One panel is alive (a hole through
// which the 3D city shows), the finished ones stay on the page as still drawings, some are drawn by code (mal). The view can
// move over the page and through a panel into full screen: from there the game goes on without a cut. And the page can break.
import { klemm, weich, zwischen } from './szene.js';
import { zufall as rng } from './zufall.js';

export const SEITE = [16, 9];
const TINTE = '#120c26', PAPIER = '#faf3e3', GOLD = '#ffc857', KASTEN = '#ffd02e';
const BLATT = [[0, -1], [0.3, -0.62], [0.46, -0.2], [0.5, 0.15], [0.38, 0.5], [0.16, 0.78], [0.05, 0.9], [0.09, 1.25], [-0.03, 1.25], [-0.05, 0.9], [-0.18, 0.78], [-0.4, 0.5], [-0.5, 0.15], [-0.44, -0.2], [-0.28, -0.62]];
export const kasten = (x, y, w, h, s = 0, u = 0, o = 0, n = 0) => [[x + s, y + o], [x + w + u, y - o], [x + w - s, y + h + n], [x - u, y + h - n]];   // a panel with slanted sides; o, n: tilt of its upper and lower edge
const huelle = (P) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]), a = Math.min(...x), b = Math.min(...y); return [a, b, Math.max(...x) - a, Math.max(...y) - b]; };

// what the view shows at time t: { x, y } = middle in page units, s = pixels per unit. auf: 'seite' or the number of a panel
export function blickBei(seite, t, W, H) {
  const ganz = { x: SEITE[0] / 2, y: SEITE[1] / 2, s: Math.min(W / SEITE[0], H / SEITE[1]) };
  const ziel = (auf) => { if (auf === undefined || auf === 'seite') return ganz; const [x, y, w, h] = innen(seite.felder[auf].form); return { x: x + w / 2, y: y + h / 2, s: Math.max(W / w, H / h) }; };
  let v = ziel((seite.blick || [])[0] && seite.blick[0].t <= seite.t ? seite.blick[0].auf : 'seite');
  for (const b of seite.blick || []) { if (t < b.t) break; const z = ziel(b.auf), k = b.d ? weich((t - b.t) / b.d) : 1, l = Math.log(v.s) + (Math.log(z.s) - Math.log(v.s)) * k, s = Math.exp(l), m = Math.abs(z.s - v.s) < 1e-3 ? k : (1 / s - 1 / v.s) / (1 / z.s - 1 / v.s); v = { x: v.x + (z.x - v.x) * m, y: v.y + (z.y - v.y) * m, s }; }
  return v;
}
// the largest upright rectangle that is surely inside a slanted panel: zoomed to it, no edge is left in the picture
export function innen(P) { const x = P.map((p) => p[0]).sort((a, b) => a - b), y = P.map((p) => p[1]).sort((a, b) => a - b); return [x[1] + 0.05, y[1] + 0.05, x[2] - x[1] - 0.1, y[2] - y[1] - 0.1]; }

export class Comicseite {
  constructor(box, bildCanvas) {
    this.bild = bildCanvas; this.c = document.createElement('canvas'); this.c.className = 'szene-seite'; box.append(this.c); this.x = this.c.getContext('2d'); this.fertig = new Map(); this.scherben = null; this.boegen = new Map(); this.schnitt = new Map(); this.groesse();
  }
  groesse() { this.pr = Math.min(1.5, window.devicePixelRatio || 1); this.W = window.innerWidth; this.H = window.innerHeight; this.c.width = Math.round(this.W * this.pr); this.c.height = Math.round(this.H * this.pr); }
  // the printed sheet, drawn once per page: cream paper with fibres, folds and wear, dots and hatching where no panel lies
  _bogen(seite) {
    if (this.boegen.has(seite)) return this.boegen.get(seite); const K = 110, c = document.createElement('canvas'), W = c.width = SEITE[0] * K, H = c.height = SEITE[1] * K, x = c.getContext('2d'), r = rng(3 + (seite.nr || 0) * 7);
    x.fillStyle = PAPIER; x.fillRect(0, 0, W, H);
    // grain and fibres
    const n = document.createElement('canvas'); n.width = n.height = 256; const y = n.getContext('2d'), B = y.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = r(), g = v < 0.5 ? 92 : 255; B.data.set([g, g * 0.86, g * 0.66, v < 0.5 ? r() * 15 : r() * 26], i * 4); } y.putImageData(B, 0, 0); x.fillStyle = x.createPattern(n, 'repeat'); x.fillRect(0, 0, W, H);
    x.lineCap = 'round'; for (let i = 0; i < 520; i++) { const a = r() * W, b = r() * H, w = r() * 6.3, l = 5 + r() * 20; x.strokeStyle = r() < 0.6 ? 'rgba(126,92,50,0.1)' : 'rgba(255,255,255,0.4)'; x.lineWidth = 0.7 + r() * 0.8; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(w) * l, b + Math.sin(w) * l, a + Math.cos(w + 0.6) * l * 1.6, b + Math.sin(w + 0.6) * l * 1.6); x.stroke(); }
    // worn rim, fold down the middle
    const rand = x.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62); rand.addColorStop(0, 'rgba(190,140,70,0)'); rand.addColorStop(1, 'rgba(190,130,64,0.24)'); x.fillStyle = rand; x.fillRect(0, 0, W, H);
    for (const [fx, w, a] of [[0.5, 0.012, 0.13], [0.25, 0.006, 0.05], [0.75, 0.006, 0.05]]) { const g = x.createLinearGradient(W * (fx - w), 0, W * (fx + w), 0); g.addColorStop(0, 'rgba(120,80,40,0)'); g.addColorStop(0.48, `rgba(120,80,40,${a})`); g.addColorStop(0.52, `rgba(255,255,255,${a * 2.4})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(W * (fx - w), 0, W * w * 2, H); }
    // print: dots that fade out of the corners, a big soft shape in one spot colour, hatching
    const punkte = (mx, my, R, farbe, a0) => { x.save(); x.fillStyle = farbe; x.globalAlpha = a0; const q = 15; for (let j = -R; j < R; j += q) for (let i = -R; i < R; i += q) { const X = mx + i + (Math.round(j / q) & 1) * q / 2, Y = my + j, d = 1 - Math.hypot(X - mx, Y - my) / R; if (d <= 0) continue; x.beginPath(); x.arc(X, Y, Math.min(7.5, d * 11), 0, 6.3); x.fill(); } x.restore(); };
    const T = seite.ton || ['#ff7a4a', '#2aa7a0']; punkte(W * 0.99, H * 0.02, W * 0.3, T[0], 0.34); punkte(W * 0.0, H * 0.99, W * 0.34, T[1], 0.3); punkte(W * 0.56, H * 0.52, W * 0.2, T[0], 0.13); punkte(W * 0.99, H * 0.99, W * 0.17, '#6b4aa8', 0.24);
    const schraff = (mx, my, w, h, a, m) => { x.save(); x.translate(mx, my); x.rotate(a); x.strokeStyle = TINTE; x.globalAlpha = 0.5; for (let i = 0; i < m; i++) { const u = i / m, l = h * (1 - u * 0.75) * (0.75 + r() * 0.35); x.lineWidth = 2.6 * (1 - u * 0.7); x.beginPath(); x.moveTo(i * w / m, r() * 6); x.quadraticCurveTo(i * w / m + 5, l / 2, i * w / m + 12, l); x.stroke(); } x.restore(); };
    schraff(W * 0.004, H * 0.004, W * 0.09, H * 0.12, 0, 22); schraff(W * 0.996, H * 0.996, W * 0.1, H * 0.13, Math.PI, 24); for (const [u, v, a] of seite.schraffur || []) schraff(u * K, v * K, 1.5 * K, 0.42 * K, a, 26);
    // printer's marks
    x.strokeStyle = 'rgba(18,12,38,0.35)'; x.lineWidth = 1.5; for (const [u, v] of [[0.5, 0.012], [0.5, 0.988]]) { x.beginPath(); x.arc(W * u, H * v, 6, 0, 6.3); x.moveTo(W * u - 11, H * v); x.lineTo(W * u + 11, H * v); x.moveTo(W * u, H * v - 11); x.lineTo(W * u, H * v + 11); x.stroke(); }
    this.boegen.set(seite, c); return c;
  }
  _pfad(x, P, wackel = 0, takt = 0) {   // hand-drawn outline: each side bows a little, redrawn a few times a second
    const r = rng(Math.floor(takt * 6) * 13 + 7); x.beginPath(); x.moveTo(...P[0]);
    for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; x.quadraticCurveTo((a[0] + b[0]) / 2 + (r() - 0.5) * wackel, (a[1] + b[1]) / 2 + (r() - 0.5) * wackel, b[0], b[1]); } x.closePath();
  }
  // the frame as it is inked: a band that swells and thins, corners where the lines shoot past each other
  _rahmen(x, P, takt = 0, nr = 0, b = 0.085) {
    const r = rng(nr * 31 + 5 + Math.floor(takt * 5) * 17), n = P.length; x.fillStyle = TINTE;
    for (let i = 0; i < n; i++) { const a = P[i], c = P[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ue = 0.05 + r() * 0.09, m = Math.max(4, Math.round(l * 1.6)), O = [], I = []; let w = b * (0.6 + r() * 0.5);
      for (let k = 0; k <= m; k++) { const u = k / m * (l + 2 * ue) - ue, spitz = Math.min(1, 0.35 + Math.min(k, m - k) * 0.65), bg = Math.sin(k / m * 3.14) * 0.025 * (i % 2 ? 1 : -1); w += (b * (0.7 + r() * 0.6) - w) * 0.6; const q = w * spitz; O.push([a[0] + ux * u + uy * (q * 0.62 + bg), a[1] + uy * u - ux * (q * 0.62 + bg)]); I.push([a[0] + ux * u - uy * (q * 0.38 - bg), a[1] + uy * u + ux * (q * 0.38 - bg)]); }
      x.beginPath(); O.forEach((q, k) => (k ? x.lineTo(...q) : x.moveTo(...q))); for (const q of I.reverse()) x.lineTo(...q); x.closePath(); x.fill(); }
  }
  // a panel that is still to come: the artist's blue pencil, corners overshot, a rough horizon and two figures
  _bleistift(x, P, nr) {
    const r = rng(nr * 53 + 9), [a, b, w, h] = huelle(P), w0 = () => (r() - 0.5) * 0.07; x.save(); x.strokeStyle = 'rgba(70,120,190,0.36)'; x.lineCap = 'round';
    for (let k = 0; k < 2; k++) { x.lineWidth = 0.022; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = 0.03 + r() * 0.03; x.beginPath(); x.moveTo(p[0] - (q[0] - p[0]) * u + w0(), p[1] - (q[1] - p[1]) * u + w0()); x.lineTo(q[0] + (q[0] - p[0]) * u + w0(), q[1] + (q[1] - p[1]) * u + w0()); x.stroke(); } }
    x.beginPath(); this._pfad(x, P); x.clip(); x.lineWidth = 0.018; const hz = b + h * (0.55 + r() * 0.15), fx = a + w * (0.35 + r() * 0.3); for (let k = 0; k < 7; k++) { const e = k / 7 * 6.283 + 0.2; x.beginPath(); x.moveTo(fx, hz); x.lineTo(fx + Math.cos(e) * w, hz + Math.sin(e) * w); x.stroke(); }
    x.lineWidth = 0.028; for (let k = 0; k < 2; k++) { const m = a + w * (0.34 + k * 0.32 + r() * 0.06), g = h * (0.62 - k * 0.12), o = b + h * 0.24 + k * h * 0.08; for (let j = 0; j < 2; j++) { x.beginPath(); x.ellipse(m + w0() * 0.6, o + g * 0.1, g * 0.085, g * 0.11, 0, 0, 6.3); x.stroke(); x.beginPath(); x.ellipse(m + w0() * 0.6, o + g * 0.42, g * 0.15, g * 0.21, 0.05, 0, 6.3); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(m + s * g * 0.08, o + g * 0.6); x.quadraticCurveTo(m + s * g * 0.15 + w0(), o + g * 0.8, m + s * g * 0.13, o + g * 1.02); x.stroke(); } } }
    x.restore();
  }
  // a line of movement, three dry strokes of the brush. P: points, k 0..1: how far it is drawn, weg 0..1: how far its tail has gone
  static zug(x, P, k, weg = 0, b = 0.06, farbe = TINTE) {
    const n = 26, an = (u) => { const f = klemm(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), v = f - i, h = (q) => P[Math.max(0, Math.min(P.length - 1, q))], c = (d) => 0.5 * (2 * h(i)[d] + (h(i + 1)[d] - h(i - 1)[d]) * v + (2 * h(i - 1)[d] - 5 * h(i)[d] + 4 * h(i + 1)[d] - h(i + 2)[d]) * v * v + (3 * h(i)[d] - h(i - 1)[d] - 3 * h(i + 1)[d] + h(i + 2)[d]) * v * v * v); return [c(0), c(1)]; };
    if (k <= weg) return; x.fillStyle = farbe; for (const [o, d, a, e] of [[0, 1, 0, 1], [-1.5, 0.5, 0.12, 0.9], [1.7, 0.42, 0.22, 0.97]]) { const L = [], Q = [], u0 = Math.max(weg, a), u1 = Math.min(k, e); if (u1 <= u0) continue; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, p = an(u), q = an(u + 0.01), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, w = b * d * Math.sin(Math.pow(i / n, 0.7) * 3.1416) * 0.5; L.push([p[0] + nx * (o * b + w), p[1] + ny * (o * b + w)]); Q.push([p[0] + nx * (o * b - w), p[1] + ny * (o * b - w)]); } x.beginPath(); L.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); for (const q of Q.reverse()) x.lineTo(...q); x.closePath(); x.fill(); }
  }
  // the narrator: a yellow box, heavy letters, a hard shadow, never quite straight. q: { x, y, zeilen, gross, dreh }
  erzaehler(q, alter) {
    const x = this.x, g = q.gross || 0.34, a = klemm(alter / 0.16), k = 1.18 - 0.18 * weich(a); x.save(); x.globalAlpha = a; x.translate(q.x, q.y); x.rotate(q.dreh === undefined ? -0.018 : q.dreh); x.scale(k, k); x.font = `italic 900 ${g}px "Barlow Condensed", sans-serif`; x.textBaseline = 'middle'; x.textAlign = 'left';
    const Z = q.zeilen.map((z) => z.toUpperCase()), b = Math.max(...Z.map((z) => x.measureText(z).width)) + g * 1.1, h = Z.length * g * 1.06 + g * 0.6, r = rng(Math.round(q.x * 40 + q.y * 7)), e = () => (r() - 0.5) * 0.07, P = [[e(), e()], [b + e(), e()], [b + e(), h + e()], [e(), h + e()]];
    x.fillStyle = TINTE; this._pfad(x, P.map(([u, v]) => [u + 0.09, v + 0.1])); x.fill(); x.fillStyle = KASTEN; this._pfad(x, P); x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(255,132,30,0.5)'; for (let j = 0; j < 5; j++) for (let i = 0; i < b / 0.11; i++) { x.beginPath(); x.arc(i * 0.11 + (j & 1) * 0.055, h - j * 0.1, 0.045 * (1 - j / 5), 0, 6.3); x.fill(); } x.restore(); this._rahmen(x, P, 0, Math.round(q.x * 9), 0.062);
    x.fillStyle = TINTE; Z.forEach((z, i) => x.fillText(z, g * 0.52, h / 2 + (i - (Z.length - 1) / 2) * g * 1.06 + g * 0.04)); x.restore();
  }
  // leaves in front of the page: nearer to the eye than the paper, so they pass it when the view moves. still: they hang
  _laub(x, seite, v, t) {
    const L = seite.laub, n = L.n || 12, r = rng(77), f = ['#f0a92c', '#e07a2a', '#cf4a2b', '#f7c84e'], tt = L.still !== undefined ? Math.min(t, L.still) : t; for (let i = 0; i < n; i++) { const a = r(), b = r(), c = r(), d = r(), z = 1.12 + c * 0.5, u = (a + tt * (0.035 + d * 0.03)) % 1, X = (1.06 - u * 1.12) * 16, Y = (b * 1.2 - 0.1 + u * 0.32 + Math.sin(tt * (0.8 + d) + i) * 0.03) * 9, px = v.x + (X - v.x) * z, py = v.y + (Y - v.y) * z, s = 0.15 + c * 0.2; x.save(); x.translate(px, py); x.rotate(tt * (0.6 + d) + i * 2); x.scale(s, s * (0.35 + 0.65 * Math.abs(Math.sin(tt * (0.9 + d) + i * 1.3)))); x.beginPath(); BLATT.forEach((q, j) => (j ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); x.fillStyle = f[i % 4]; x.fill(); x.lineWidth = 0.17; x.lineJoin = 'round'; x.strokeStyle = TINTE; x.stroke(); x.beginPath(); x.moveTo(0, -0.6); x.lineTo(0, 0.9); x.lineWidth = 0.09; x.stroke(); x.restore(); }
  }
  // figures that step over the frame: cut out of the last picture along the mask (szenenregie.js), with an inked edge
  schneide(feld, maske) {
    const B = this.bild, W = 1280, H = Math.round(W * B.height / B.width), neu = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, m = neu(), f = neu(), mx = m.getContext('2d'), fx = f.getContext('2d'); mx.imageSmoothingEnabled = true; mx.drawImage(maske, 0, 0, W, H); fx.drawImage(B, 0, 0, W, H); fx.globalCompositeOperation = 'destination-in'; fx.drawImage(m, 0, 0);
    const D = mx.getImageData(0, 0, W, H).data; let l = W, re = 0, un = 0; for (let j = 0; j < H; j += 4) for (let i = 0; i < W; i += 4) if (D[(j * W + i) * 4 + 3] > 128) { l = Math.min(l, i); re = Math.max(re, i); un = Math.max(un, j); }
    mx.globalCompositeOperation = 'source-in'; mx.fillStyle = TINTE; mx.fillRect(0, 0, W, H); const c = neu(), x = c.getContext('2d'); for (let i = 0; i < 12; i++) x.drawImage(m, Math.cos(i * 0.524) * 4.5, Math.sin(i * 0.524) * 4.5); x.drawImage(f, 0, 0); c.fuss = [(l + re) / 2, un]; this.schnitt.set(feld, c);
  }
  _figur(x, feld, alter, px, py) {
    const c = this.schnitt.get(feld); if (!c) return; const [fx, fy, w, h] = huelle(feld.form), s = Math.max(w / c.width, h / c.height), R = feld.raus, g = 1 + (R.gross || 0.13) * (alter < 0.5 ? 1 - Math.pow(1 - alter / 0.5, 3) * Math.cos(alter * 14) : 1), ax = fx + w / 2 + (c.fuss[0] - c.width / 2) * s, ay = fy + h / 2 + (c.fuss[1] - c.height / 2) * s, [l, o, r, u] = R.weit || [0.5, 0.8, 0.5, 0];
    x.save(); x.beginPath(); x.rect(fx - l, fy - o, w + l + r, h + o + u); x.clip(); x.translate(ax + px, ay + py * 0.4); x.scale(g, g); x.translate(-ax, -ay); x.drawImage(c, fx + w / 2 - c.width * s / 2, fy + h / 2 - c.height * s / 2, c.width * s, c.height * s); x.restore();
  }
  // keep the picture a panel shows now (call right after the 3D picture was drawn)
  halte(feld) {
    const [, , w, h] = huelle(feld.form), k = Math.min(110, Math.max(60, this.c.width / SEITE[0])), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    const B = this.bild, s = Math.max(c.width / B.width, c.height / B.height); c.getContext('2d').drawImage(B, (c.width - B.width * s) / 2, (c.height - B.height * s) / 2, B.width * s, B.height * s); this.fertig.set(feld, c); return c;
  }
  // the 3D canvas is laid under the open panel; without a panel it fills the screen again
  _lege(feld, v) {
    const st = this.bild.style; if (!feld) { st.transform = ''; return; }
    const [x, y, w, h] = huelle(feld.form), W = this.W, H = this.H, l = Math.max(0, W / 2 + (x - v.x) * v.s), r = Math.min(W, W / 2 + (x + w - v.x) * v.s), o = Math.max(0, H / 2 + (y - v.y) * v.s), u = Math.min(H, H / 2 + (y + h - v.y) * v.s), s = Math.max((r - l) / W, (u - o) / H, 0.02);   // only what is seen of the panel has to be covered: zoomed in it is the full picture, not a blown-up part
    st.transformOrigin = '0 0'; st.transform = `translate(${(l + r - W * s) / 2}px, ${(o + u - H * s) / 2}px) scale(${s})`;
  }
  // which panel shows the living picture at time t
  static offen(seite, t) { return seite ? seite.felder.find((f) => !f.mal && t >= f.t && t < f.bis) || null : null; }

  zeichne(seite, t) {
    const x = this.x, pr = this.pr; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    if (this.c.width !== Math.round(window.innerWidth * pr)) this.groesse();
    x.clearRect(0, 0, this.c.width, this.c.height);
    if (!seite) { this._lege(null); return; }
    const v = blickBei(seite, t, this.W, this.H), auf = Comicseite.offen(seite, t); this._lege(auf, v);
    if (seite.platzt && t >= seite.platzt) { if (!this.scherben) this._reisse(seite, auf, v, t); this.splitter(t - seite.platzt, false, auf && v, auf); return; }
    this._seite(seite, t, v, auf);
    if (seite.ein) { const k = zwischen(seite.t, seite.t + seite.ein, t); if (k < 1) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(5,6,12,${1 - weich(k)})`; x.fillRect(0, 0, this.c.width, this.c.height); } }
  }
  _seite(seite, t, v, auf) {
    const x = this.x, pr = this.pr, lage = () => x.setTransform(v.s * pr, 0, 0, v.s * pr, (this.W / 2 - v.x * v.s) * pr, (this.H / 2 - v.y * v.s) * pr);
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0d1420'; x.fillRect(0, 0, this.c.width, this.c.height); lage(); x.drawImage(this._bogen(seite), 0, 0, ...SEITE); if (seite.linien) seite.linien(x, t, Comicseite.zug);
    const tiefe = (fx, fw, i) => (fx + fw / 2 - v.x) * 0.014 + Math.sin(t * 0.45 + i * 1.7) * 0.03;   // frozen pictures lie behind their frame, figures in front of it
    for (const [i, f] of seite.felder.entries()) {
      if (t < f.t) { if (!f.mal) this._bleistift(x, f.form, i); continue; }
      const alter = t - f.t, auftritt = weich(klemm(alter / 0.28)), [fx, fy, fw, fh] = huelle(f.form), mx = fx + fw / 2, my = fy + fh / 2, g = f.sofort ? 1 : 0.86 + 0.14 * auftritt, P = f.form.map(([a, b]) => [mx + (a - mx) * g, my + (b - my) * g]), lebt = f === auf;
      x.save(); x.globalAlpha = f.sofort ? 1 : auftritt;
      x.fillStyle = 'rgba(70,34,110,0.34)'; this._pfad(x, P.map(([a, b]) => [a + 0.09, b + 0.11])); x.fill();   // the printer's shadow under the panel
      this._pfad(x, P);
      if (lebt) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.clip(); const c = this.fertig.get(f); if (f.mal) { x.translate(fx, fy); f.mal(x, fw, fh, Math.min(t, f.bis) - f.t, t); } else if (c) { const d = tiefe(fx, fw, i); x.drawImage(c, fx - fw * 0.03 - d, fy - fh * 0.03, fw * 1.06, fh * 1.06); x.fillStyle = 'rgba(250,243,227,0.06)'; x.fillRect(fx, fy, fw, fh); } else { x.fillStyle = '#d9ccb2'; x.fillRect(fx, fy, fw, fh); } x.restore(); }
      if (!f.sofort && alter < 0.22) { x.save(); this._pfad(x, P); x.clip(); x.fillStyle = `rgba(255,250,235,${0.85 * (1 - alter / 0.22)})`; x.fillRect(fx - 1, fy - 1, fw + 2, fh + 2); x.restore(); }
      x.globalAlpha = f.sofort ? 1 : auftritt; this._rahmen(x, P, lebt ? t : 0, i + 1); x.restore();
    }
    for (const [i, f] of seite.felder.entries()) if (f.raus && t >= f.bis) { const [fx, , fw] = huelle(f.form), d = tiefe(fx, fw, i); this._figur(x, f, t - f.bis, d * 2.2, Math.sin(t * 0.6 + i) * 0.02); }
    if (seite.vorn) seite.vorn(x, t, Comicseite.zug); for (const q of seite.kaesten || []) if (t >= q.t && t < (q.bis || 1e9)) this.erzaehler(q, t - q.t);
    if (seite.laub) this._laub(x, seite, v, t);
    if (seite.risse && t >= seite.risse[0]) this._sprung(x, zwischen(seite.risse[0], seite.risse[1], t));
  }
  // the paper tears away round the open panel; the living picture stays where it is and grows
  _reisse(seite, auf, v, t) {
    this._seite(seite, t, v, auf); const c = document.createElement('canvas'), W = c.width = this.c.width, H = c.height = this.c.height; c.getContext('2d').drawImage(this.c, 0, 0);
    const [a, b, w, h] = innen(auf.form), px = (q) => (this.W / 2 + (q - v.x) * v.s) * this.pr, py = (q) => (this.H / 2 + (q - v.y) * v.s) * this.pr; this._splitter(c, W, H, px(a + w / 2), py(b + h / 2), [px(a), py(b), px(a + w), py(b + h)]);
  }

  // golden cracks run over the paper from its middle
  _spruenge() {
    if (this._sp) return this._sp; const r = rng(17), L = [];
    for (let i = 0; i < 11; i++) { let w = i / 11 * 6.283 + r() * 0.4, p = [8.6, 3.9]; const l = [p]; while (p[0] > -1 && p[0] < 17 && p[1] > -1 && p[1] < 10) { w += (r() - 0.5) * 1.0; const d = 0.5 + r() * 0.8; p = [p[0] + Math.cos(w) * d, p[1] + Math.sin(w) * d]; l.push(p); if (r() < 0.25 && l.length > 2) { const w2 = w + (r() < 0.5 ? 0.9 : -0.9), e = [p]; let q = p; for (let j = 0; j < 4; j++) { q = [q[0] + Math.cos(w2 + (r() - 0.5)) * 0.45, q[1] + Math.sin(w2 + (r() - 0.5)) * 0.45]; e.push(q); } L.push({ p: e, ab: l.length / 14, w: 0.035 }); } } L.push({ p: l, ab: 0, w: 0.07 }); }
    return (this._sp = L);
  }
  _sprung(x, k) {
    x.save(); x.lineJoin = 'miter'; x.lineCap = 'round';
    for (const pass of [0, 1, 2]) for (const s of this._spruenge()) {
      const n = klemm((k - s.ab * 0.5) * 1.6) * (s.p.length - 1); if (n <= 0) continue; x.strokeStyle = [`rgba(156,82,232,0.55)`, GOLD, '#fff6da'][pass]; x.lineWidth = s.w * [3.2, 1.3, 0.5][pass];
      x.beginPath(); x.moveTo(...s.p[0]); for (let i = 1; i <= Math.ceil(n); i++) { const u = Math.min(1, n - i + 1), a = s.p[i - 1], b = s.p[i]; x.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); } x.stroke();
    }
    x.restore();
  }

  // c in splinters that fly away from (cx, cy); loch: a rectangle where there is no paper
  _splitter(c, W, H, cx, cy, loch = null) {
    const r = rng(29), n = 13, z = 8, E = Array.from({ length: (n + 1) * (z + 1) }, (_, i) => { const a = i % (n + 1), b = Math.floor(i / (n + 1)); return [(a + (a % n ? (r() - 0.5) * 0.8 : 0)) / n * W, (b + (b % z ? (r() - 0.5) * 0.8 : 0)) / z * H]; }), T = [];
    for (let b = 0; b < z; b++) for (let a = 0; a < n; a++) { const i = b * (n + 1) + a; for (const e of [[i, i + 1, i + n + 1], [i + 1, i + n + 2, i + n + 1]]) { const p = e.map((q) => E[q]), mx = (p[0][0] + p[1][0] + p[2][0]) / 3, my = (p[0][1] + p[1][1] + p[2][1]) / 3; if (loch && p.every((q) => q[0] > loch[0] && q[0] < loch[2] && q[1] > loch[1] && q[1] < loch[3])) continue; const dx = mx - cx, dy = my - cy, l = Math.hypot(dx, dy) / H; T.push({ p, mx, my, vx: dx * (0.9 + r()) + Math.sign(dx) * W * 0.12, vy: dy * (0.9 + r()) - H * 0.2 * r(), w: (r() - 0.5) * 4, ab: l * 0.3, tief: r() }); } }
    this.scherben = { c, T: T.sort((a, b) => a.tief - b.tief) };
  }
  // k: seconds since the burst; returns false when all splinters are gone
  splitter(k, lege = true, v = null, auf = null) {
    const S = this.scherben, x = this.x, W = this.c.width, H = this.c.height; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); if (lege) this._lege(null);
    if (v) {   // behind the torn paper: night with a golden glow round the window that opens
      const [a, b, w, h] = huelle(auf.form), X = (q) => (this.W / 2 + (q - v.x) * v.s) * this.pr, Y = (q) => (this.H / 2 + (q - v.y) * v.s) * this.pr, L = [X(a), Y(b), w * v.s * this.pr, h * v.s * this.pr], mx = L[0] + L[2] / 2, my = L[1] + L[3] / 2; if (L[0] > 0 || L[1] > 0 || L[0] + L[2] < W || L[1] + L[3] < H) { const g = x.createRadialGradient(mx, my, L[3] * 0.3, mx, my, W * 0.75); g.addColorStop(0, '#ffe6a0'); g.addColorStop(0.35, '#e08a2e'); g.addColorStop(0.7, '#5b2a8c'); g.addColorStop(1, '#160d2c'); x.fillStyle = g; x.beginPath(); x.rect(0, 0, W, H); x.rect(...L); x.fill('evenodd'); }
    }
    if (!S || k > 2.4) { if (lege) this.scherben = null; return false; }
    for (const q of S.T) {
      const t = Math.max(0, k - q.ab), z = 1 + t * (0.25 + q.tief * 0.9), px = q.mx + q.vx * t, py = q.my + q.vy * t + H * 0.55 * t * t, d = klemm(1.6 - t * 0.85);
      if (d <= 0) continue; x.save(); x.globalAlpha = d; x.translate(px, py); x.rotate(q.w * t); const kipp = Math.cos(q.w * t * 1.3); x.scale(z * (0.25 + 0.75 * Math.abs(kipp)), z); x.translate(-q.mx, -q.my);
      x.beginPath(); q.p.forEach((e, i) => (i ? x.lineTo(...e) : x.moveTo(...e))); x.closePath(); x.save(); x.clip(); if (kipp > 0) x.drawImage(S.c, 0, 0); else { x.fillStyle = PAPIER; x.fill(); } x.restore(); if (kipp <= 0 || t > 0) { x.globalAlpha = d * 0.8; x.strokeStyle = GOLD; x.lineWidth = 1.6 * this.pr; x.stroke(); } x.restore();
    }
    return true;
  }

  // speech balloon in the corner of the eye: x, y middle and spitze (the mouth) as shares of the screen
  blase(q, alter) {
    const x = this.x, k = this.H * this.pr / 900, a = weich(klemm(alter / 0.16)), g = (q.blase.gross || 46) * k; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a;
    x.font = `italic 800 ${g}px "Barlow Condensed", sans-serif`; const zeilen = q.text.toUpperCase().split('|'), b = Math.max(...zeilen.map((z) => x.measureText(z).width)) / 2 + g * 0.9, h = zeilen.length * g * 0.52 + g * 0.62, mx = q.blase.x * this.c.width, my = q.blase.y * this.c.height, [sx, sy] = [q.blase.spitze[0] * this.c.width, q.blase.spitze[1] * this.c.height], schrei = q.blase.schrei;
    x.save(); x.translate(mx, my); x.scale(0.7 + 0.3 * a, 0.7 + 0.3 * a); x.translate(-mx, -my);
    const form = (o) => { x.beginPath(); const n = schrei ? 26 : 40; for (let i = 0; i <= n; i++) { const w = i / n * 6.2832, z = schrei ? (i % 2 ? 0.92 : 1.22) : 1, e = schrei ? 1 : 0.82, c = Math.cos(w), s = Math.sin(w), px = mx + o + Math.sign(c) * Math.pow(Math.abs(c), e) * b * z, py = my + o + Math.sign(s) * Math.pow(Math.abs(s), e) * h * z; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); };
    const zipfel = (o) => { const w = Math.atan2(sy - my, sx - mx), c = Math.cos(w + 1.57) * g * 0.34, s = Math.sin(w + 1.57) * g * 0.34, ex = mx + Math.cos(w) * b * 0.6, ey = my + Math.sin(w) * h * 0.6; x.beginPath(); x.moveTo(ex + c + o, ey + s + o); x.lineTo(sx + o, sy + o); x.lineTo(ex - c + o, ey - s + o); x.closePath(); };
    x.lineJoin = 'round'; x.fillStyle = 'rgba(91,42,140,0.4)'; form(7 * k); x.fill(); x.strokeStyle = TINTE; x.lineWidth = 9 * k; zipfel(0); x.stroke(); form(0); x.stroke(); x.fillStyle = '#fffaf0'; zipfel(0); x.fill(); form(0); x.fill();
    x.fillStyle = TINTE; x.textAlign = 'center'; x.textBaseline = 'middle'; zeilen.forEach((z, i) => x.fillText(z, mx, my + (i - (zeilen.length - 1) / 2) * g * 1.02 + g * 0.04)); x.restore(); x.globalAlpha = 1;
  }
  weg() { this.bild.style.transform = ''; this.bild.style.transformOrigin = ''; this.c.remove(); this.leer(); this.boegen.clear(); }
  leer() { this.fertig.clear(); this.schnitt.clear(); this.scherben = null; }
}
