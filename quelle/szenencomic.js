// The comic page of a cutscene: paper with ink-lined panels over the game's own picture. One panel is alive (a hole through
// which the 3D city shows), the finished ones stay on the page as still drawings, some are drawn by code (mal). The view can
// move over the page and through a panel into full screen: from there the game goes on without a cut. And the page can break.
import { klemm, weich, zwischen } from './szene.js';
import { zufall as rng } from './zufall.js';

export const SEITE = [16, 9];
const TINTE = '#171130', PAPIER = '#f3e8d0', GOLD = '#ffc857';
export const kasten = (x, y, w, h, s = 0, u = 0) => [[x + s, y], [x + w + u, y], [x + w - s, y + h], [x - u, y + h]];   // a panel with slanted sides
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
    this.bild = bildCanvas; this.c = document.createElement('canvas'); this.c.className = 'szene-seite'; box.append(this.c); this.x = this.c.getContext('2d'); this.fertig = new Map(); this.scherben = null; this.groesse();
  }
  groesse() { this.pr = Math.min(1.5, window.devicePixelRatio || 1); this.W = window.innerWidth; this.H = window.innerHeight; this.c.width = Math.round(this.W * this.pr); this.c.height = Math.round(this.H * this.pr); this.muster = null; }
  _papier() {
    if (this.muster) return this.muster; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), r = rng(3); x.fillStyle = PAPIER; x.fillRect(0, 0, 96, 96);
    for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,84,40,0.05)' : 'rgba(255,255,255,0.16)'; x.fillRect(r() * 96, r() * 96, 1 + r() * 2, 1); }
    return (this.muster = this.x.createPattern(c, 'repeat'));
  }
  _pfad(x, P, wackel = 0, takt = 0) {   // hand-drawn outline: each side bows a little, redrawn a few times a second
    const r = rng(Math.floor(takt * 6) * 13 + 7); x.beginPath(); x.moveTo(...P[0]);
    for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; x.quadraticCurveTo((a[0] + b[0]) / 2 + (r() - 0.5) * wackel, (a[1] + b[1]) / 2 + (r() - 0.5) * wackel, b[0], b[1]); } x.closePath();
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
    const lage = () => x.setTransform(v.s * pr, 0, 0, v.s * pr, (this.W / 2 - v.x * v.s) * pr, (this.H / 2 - v.y * v.s) * pr);
    x.fillStyle = '#0d1420'; x.fillRect(0, 0, this.c.width, this.c.height); lage();
    x.save(); x.beginPath(); x.rect(0, 0, ...SEITE); x.clip(); x.setTransform(pr, 0, 0, pr, 0, 0); x.fillStyle = this._papier(); x.fillRect(0, 0, this.W, this.H); x.restore(); lage();
    for (const f of seite.felder) {
      if (t < f.t) continue;
      const alter = t - f.t, auftritt = weich(klemm(alter / 0.28)), [fx, fy, fw, fh] = huelle(f.form), mx = fx + fw / 2, my = fy + fh / 2, g = f.sofort ? 1 : 0.86 + 0.14 * auftritt, P = f.form.map(([a, b]) => [mx + (a - mx) * g, my + (b - my) * g]);
      x.save(); x.globalAlpha = f.sofort ? 1 : auftritt;
      // the printer's shadow under the panel
      x.fillStyle = 'rgba(91,42,140,0.28)'; this._pfad(x, P.map(([a, b]) => [a + 0.07, b + 0.08])); x.fill();
      this._pfad(x, P, 0.05, t);
      if (f === auf) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fill(); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.clip(); const c = this.fertig.get(f); if (f.mal) { x.translate(fx, fy); f.mal(x, fw, fh, Math.min(t, f.bis) - f.t, t); } else if (c) { x.drawImage(c, fx, fy, fw, fh); x.fillStyle = 'rgba(243,232,208,0.07)'; x.fillRect(fx, fy, fw, fh); } else { x.fillStyle = '#d9ccb2'; x.fillRect(fx, fy, fw, fh); } x.restore(); }
      if (!f.sofort && alter < 0.22) { x.save(); this._pfad(x, P); x.clip(); x.fillStyle = `rgba(255,250,235,${0.85 * (1 - alter / 0.22)})`; x.fillRect(fx - 1, fy - 1, fw + 2, fh + 2); x.restore(); }
      x.globalAlpha = f.sofort ? 1 : auftritt; x.lineJoin = 'round'; x.strokeStyle = TINTE; x.lineWidth = 0.075; this._pfad(x, P, 0.05, t); x.stroke(); x.restore();
    }
    if (seite.risse && t >= seite.risse[0]) this._sprung(x, zwischen(seite.risse[0], seite.risse[1], t));
    if (seite.ein) { const k = zwischen(seite.t, seite.t + seite.ein, t); if (k < 1) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(5,6,12,${1 - weich(k)})`; x.fillRect(0, 0, this.c.width, this.c.height); } }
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

  // the page bursts: what is on the screen now flies apart in splinters, behind them the living picture fills the screen
  brich() {
    const W = this.c.width, H = this.c.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const m = new DOMMatrix(this.bild.style.transform || 'none'), pr = this.pr; x.drawImage(this.bild, m.e * pr, m.f * pr, this.W * m.a * pr, this.H * m.a * pr); x.drawImage(this.c, 0, 0);
    const r = rng(29), n = 9, z = 6, E = Array.from({ length: (n + 1) * (z + 1) }, (_, i) => { const a = i % (n + 1), b = Math.floor(i / (n + 1)); return [(a + (a % n ? (r() - 0.5) * 0.8 : 0)) / n * W, (b + (b % z ? (r() - 0.5) * 0.8 : 0)) / z * H]; }), T = [];
    for (let b = 0; b < z; b++) for (let a = 0; a < n; a++) { const i = b * (n + 1) + a; for (const e of [[i, i + 1, i + n + 1], [i + 1, i + n + 2, i + n + 1]]) { const p = e.map((q) => E[q]), mx = (p[0][0] + p[1][0] + p[2][0]) / 3, my = (p[0][1] + p[1][1] + p[2][1]) / 3, dx = mx - W * 0.54, dy = my - H * 0.43, l = Math.hypot(dx, dy) / H; T.push({ p, mx, my, vx: dx * (0.5 + r()), vy: dy * (0.5 + r()) - H * 0.25 * r(), w: (r() - 0.5) * 5, ab: l * 0.28, tief: r() }); } }
    this.scherben = { c, T: T.sort((a, b) => a.tief - b.tief) }; this._lege(null);
  }
  // k: seconds since the burst; returns false when all splinters are gone
  splitter(k) {
    const S = this.scherben, x = this.x, W = this.c.width, H = this.c.height; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); this._lege(null);
    if (!S || k > 2.4) { this.scherben = null; return false; }
    for (const q of S.T) {
      const t = Math.max(0, k - q.ab), z = 1 + t * (0.25 + q.tief * 0.9), px = q.mx + q.vx * t, py = q.my + q.vy * t + H * 0.55 * t * t, d = klemm(1.6 - t * 0.85);
      if (d <= 0) continue; x.save(); x.globalAlpha = d; x.translate(px, py); x.rotate(q.w * t); const kipp = Math.cos(q.w * t * 1.3); x.scale(z * (0.25 + 0.75 * Math.abs(kipp)), z); x.translate(-q.mx, -q.my);
      x.beginPath(); q.p.forEach((e, i) => (i ? x.lineTo(...e) : x.moveTo(...e))); x.closePath(); x.save(); x.clip(); if (kipp > 0) x.drawImage(S.c, 0, 0); else { x.fillStyle = PAPIER; x.fill(); } x.restore(); x.strokeStyle = t > 0 ? GOLD : 'rgba(255,200,87,0.8)'; x.lineWidth = 2 * this.pr; x.stroke(); x.restore();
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
  weg() { this.bild.style.transform = ''; this.bild.style.transformOrigin = ''; this.c.remove(); this.fertig.clear(); this.scherben = null; }
}
