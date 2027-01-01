// Street art in the game: the walls that wait for a painter, the sheet one paints on (colours, brush, stencils, fill,
// signature) and the finished pieces on the walls. Only Chalk paints, only in the free city. Rules in wandkunst.js.
import * as THREE from 'three';
import { Wandkunst, AUFTRAEGE, WERBUNG, MINDEST, RUF, lohn } from './wandkunst.js';
import { wand } from './stadt_propaganda.js';
import { HAEUSER } from './brooklynplan.js';
import { ueberPutz } from './chalkmotive.js';

export const SPEICHER = 'wandkunst';
const NAH = 2.6, BREIT = 640, KLEIN = 384;   // metres for [F]; pixels of the sheet and of what is kept
const FARBEN = ['#ff4f8b', '#ffbe1a', '#2fc4b2', '#3a6df0', '#7a3fd1', '#f5efe2', '#1d1830'];
const FORMEN = { brush: 'Brush', fill: 'Fill', star: '★', heart: '♥', ring: '●', crown: '♛' };
const c = (n) => `${n} ₵`;

// the wall in the world: middle of the picture, where one stands in front of it
const ort = (a) => {
  const h = HAEUSER.find((q) => q.id === a.haus);
  const m = a.seite === 2 ? wand(h).multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(h.w, 0, -h.d)) : wand(h, a.seite);
  return { m, p: new THREE.Vector3(a.u, a.y, a.illegal ? 0.1 : 0.06).applyMatrix4(m), vor: new THREE.Vector3(a.u, 0, 1.3).applyMatrix4(m) };
};
export const ORTE = Object.fromEntries([...AUFTRAEGE, ...WERBUNG].map((a) => [a.id, ort(a)]));

function stempel(x, art, px, py, r) {
  x.beginPath();
  if (art === 'ring') x.arc(px, py, r, 0, 7);
  else if (art === 'heart') { x.moveTo(px, py + r); x.bezierCurveTo(px - r * 1.8, py - r * 0.2, px - r * 0.7, py - r * 1.4, px, py - r * 0.4); x.bezierCurveTo(px + r * 0.7, py - r * 1.4, px + r * 1.8, py - r * 0.2, px, py + r); }
  else if (art === 'star') for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; x.lineTo(px + Math.sin(w) * q, py - Math.cos(w) * q); }
  else for (const [a, b] of [[-1, 0.7], [-1.1, -0.6], [-0.45, 0], [0, -0.9], [0.45, 0], [1.1, -0.6], [1, 0.7]]) x.lineTo(px + a * r, py + b * r);
  x.closePath(); x.fill(); x.lineWidth = Math.max(2, r * 0.09); x.strokeStyle = '#1d1830'; x.stroke();
}
// fills the patch of like colour around (px, py)
function fuelle(x, px, py, farbe) {
  const { width: W, height: H } = x.canvas, d = x.getImageData(0, 0, W, H), D = d.data, i0 = (py * W + px) * 4, alt = D.slice(i0, i0 + 4);
  const neu = [1, 3, 5].map((i) => parseInt(farbe.slice(i, i + 2), 16)).concat(255);
  const gleich = (i) => Math.abs(D[i] - alt[0]) + Math.abs(D[i + 1] - alt[1]) + Math.abs(D[i + 2] - alt[2]) + Math.abs(D[i + 3] - alt[3]) < 90;
  if (neu.every((v, i) => v === alt[i])) return;
  const da = new Uint8Array(W * H), L = [py * W + px];
  while (L.length) {
    const p = L.pop(); if (da[p] || !gleich(p * 4)) continue; da[p] = 1; D.set(neu, p * 4);
    if (p % W) L.push(p - 1); if (p % W < W - 1) L.push(p + 1); if (p >= W) L.push(p - W); if (p < W * (H - 1)) L.push(p + W);
  }
  x.putImageData(d, 0, 0);
}
// → share of the sheet that carries paint
function deckung(x) { const D = x.getImageData(0, 0, x.canvas.width, x.canvas.height).data; let n = 0; for (let i = 3; i < D.length; i += 16) if (D[i] > 100) n++; return n / (D.length / 16); }

export class Wandkunstspiel extends Wandkunst {
  // o: the open world (offenspiel.js)
  constructor(o) { super(o.d.merk.hol(SPEICHER)); this.o = o; this.bilder = {}; }
  get maler() { return this.o.d.spiel.heldId === 'chalk'; }
  _offen() { return this.offene(this.o.w.offen && !!this.o.d.stadtBesetzt?.()); }
  _boden(a) { const v = ORTE[a.id].vor; return this.o.boden(v.x, v.z); }
  _da(a, k) { const v = ORTE[a.id].vor; return Math.hypot(k.x - v.x, k.z - v.z) < NAH && Math.abs(k.y - this._boden(a)) < 2; }
  // the [F] prompt where the player stands, or null
  nah(k) {
    const a = this._offen().find((q) => this._da(q, k)); if (!a) return null;
    if (!this.maler) return { text: a.illegal ? 'A wall for Chalk' : `${a.wer}: wall wanted`, tu: () => this.o.d.anzeige.hinweis('This one is Chalk’s job. Hold Tab to switch', 2.6) };
    return { text: a.illegal ? 'Paint over the AEGIS ad' : `${a.titel} · ${c(a.lohn[0])}–${c(a.lohn[1])}`, tu: () => this.oeffne(a) };
  }
  // on the map and as signs: only for Chalk, and only commissions (nobody advertises the illegal ones)
  zeichen() {
    if (!this.maler) return [];
    return this._offen().filter((a) => !a.illegal).map((a) => { const v = ORTE[a.id].vor, id = `kunst-${a.id}`; return { id, art: 'neben', x: v.x, z: v.z, name: `Mural: ${a.titel}`, zustand: 'verfuegbar', ziel: this.o.zielZeichen === id }; });
  }
  schilder(k) { for (const z of this.zeichen()) { const l = Math.hypot(k[0] - z.x, k[1] - z.z); if (l > 4 && l < 45) this.o.bild.schild(z.id, z.art, null, Math.round(z.x * 10) / 10, Math.round(z.z * 10) / 10, 3.2); } }

  // ---------- the sheet
  oeffne(a) {
    const o = this.o; o._halt(true);
    const knopf = (k, w, t, stil = '') => `<button type="button" data-k="${k}" data-v="${w}"${stil}>${t}</button>`;
    o.karte._seite('kunst', a.illegal ? 'Make your mark' : a.titel, a.illegal ? 'No pay. The underworld will like it, AEGIS will not.' : `${a.wer}: “${a.wunsch}”`,
      `<div class="atelier"><canvas width="${BREIT}" height="${Math.round(BREIT * a.h / a.w)}" style="--v:${a.w / a.h}"></canvas><div class="werkzeug">
      <div>${FARBEN.map((f) => knopf('farbe', f, '', ` style="background:${f}" aria-label="colour ${f}"`)).join('')}</div>
      <div>${Object.entries(FORMEN).map(([k, t]) => knopf('form', k, t)).join('')}</div>
      <div>${knopf('dick', 14, 'Thin')}${knopf('dick', 34, 'Wide')}${knopf('dick', 70, 'Huge')}</div>
      <div>${knopf('sig', '', 'Sign it')}${knopf('zurueck', '', 'Undo')}${knopf('neu', '', 'Clear')}</div>
      <p></p>${knopf('fertig', '', 'Done')}</div></div>`);
    const blatt = document.getElementById('of-blatt'), e = blatt.querySelector('canvas'), x = e.getContext('2d', { willReadFrequently: true }), info = blatt.querySelector('.werkzeug p');
    const S = { farbe: FARBEN[0], form: 'brush', dick: 34, sig: false, benutzt: new Set() }, vorher = []; let alt = null;
    const signatur = () => { x.save(); x.font = `italic 900 ${Math.round(e.height * 0.09)}px sans-serif`; x.textAlign = 'right'; x.lineWidth = 5; x.strokeStyle = '#1d1830'; x.fillStyle = '#f5efe2'; for (const f of ['strokeText', 'fillText']) x[f]('CHALK ✦', e.width - 12, e.height - 14); x.restore(); };
    const zeige = () => {
      blatt.querySelectorAll('.werkzeug button[data-k]').forEach((b) => { const { k, v } = b.dataset; b.classList.toggle('an', k === 'sig' ? S.sig : S[k] !== undefined && String(S[k]) === v); });
      const d = deckung(x), fertig = blatt.querySelector('[data-k="fertig"]'); fertig.disabled = d < MINDEST;
      info.textContent = d < MINDEST ? `Paint more of the wall (${Math.round(d * 100)} of ${MINDEST * 100} %)` : a.illegal ? 'Covered enough.' : `Worth ${c(lohn(a, d, S.benutzt.size, S.sig))}`;
    };
    const punkt = (ev) => { const b = e.getBoundingClientRect(); return [(ev.clientX - b.left) * e.width / b.width, (ev.clientY - b.top) * e.height / b.height]; };
    const strich = (p) => { x.strokeStyle = S.farbe; x.lineWidth = S.dick; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...alt); x.lineTo(...p); x.stroke(); alt = p; };
    e.addEventListener('pointerdown', (ev) => {
      ev.preventDefault(); e.setPointerCapture?.(ev.pointerId); const p = punkt(ev);
      vorher.push([x.getImageData(0, 0, e.width, e.height), new Set(S.benutzt)]); if (vorher.length > 12) vorher.shift(); S.benutzt.add(S.farbe);
      if (S.form === 'brush') { alt = p; strich([p[0] + 0.1, p[1]]); }
      else if (S.form === 'fill') fuelle(x, Math.max(0, Math.min(e.width - 1, Math.floor(p[0]))), Math.max(0, Math.min(e.height - 1, Math.floor(p[1]))), S.farbe);
      else { x.fillStyle = S.farbe; stempel(x, S.form, p[0], p[1], S.dick * 1.6); }
      o.d.klang.tick();
    });
    e.addEventListener('pointermove', (ev) => { if (alt) strich(punkt(ev)); });
    for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, () => { alt = null; zeige(); });
    blatt.querySelector('.werkzeug').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-k]'); if (!b || b.disabled) return; const { k, v } = b.dataset; o.d.klang.tick();
      if (k === 'zurueck') { const q = vorher.pop(); if (q) { x.putImageData(q[0], 0, 0); S.benutzt = q[1]; } }
      else if (k === 'neu') { x.clearRect(0, 0, e.width, e.height); S.benutzt.clear(); vorher.length = 0; }
      else if (k === 'sig') S.sig = !S.sig;
      else if (k === 'fertig') { this._fertig(a, e, S, signatur); return; }
      else S[k] = k === 'dick' ? +v : v;
      zeige();
    });
    zeige();
  }
  _fertig(a, blatt, S, signatur) {
    const x = blatt.getContext('2d'), d = deckung(x); if (d < MINDEST) return;
    const n = lohn(a, d, S.benutzt.size, S.sig); if (S.sig) signatur();
    const klein = document.createElement('canvas'); klein.width = KLEIN; klein.height = Math.round(KLEIN * a.h / a.w); klein.getContext('2d').drawImage(blatt, 0, 0, klein.width, klein.height);
    const o = this.o, dd = o.d, vorherBekannt = this.bekannt; if (!this.fertig(a.id, klein.toDataURL('image/webp', 0.85))) return;
    dd.merk.setz(SPEICHER, JSON.stringify(this.stand()));
    o.schliesse(); if (o.zielZeichen === `kunst-${a.id}`) { o.zielZeichen = null; o.marke = null; }
    dd.spiel.bus.sende('MISSION_COMPLETED', { ziel: `kunst_${a.id}`, ort: dd.spieler.k, daten: a.illegal ? { lohn: 0, ruf: RUF } : { lohn: n, lohnNach: 2 } });
    dd.klang.geschafft();
    if (a.illegal) { dd.anzeige.hinweis('Word travels under the tracks', 2.6); this._erwischt(); }
    else { dd.anzeige.rede(a.wer, n >= a.lohn[1] - 10 ? 'That is the best thing on this street!' : 'Look at that. Money well spent.', 3.4); if (AUFTRAEGE.some((q) => q.ab > vorherBekannt && q.ab <= this.bekannt)) o._spaeter(5, () => dd.anzeige.hinweis('Word gets around: bigger walls are asking for you', 3)); }
    o.sichere();
  }
  // an AEGIS unit nearby: somebody saw it
  _erwischt() {
    const o = this.o, k = o.d.spieler.k;
    if (o.d.gefecht.schlacht.gegner.some((g) => g.leben > 0 && !g.a.hollow && !g.friedlich && Math.hypot(g.k.x - k.x, g.k.z - k.z) < 30)) { o.alarm.tat(35); o.d.anzeige.hinweis('AEGIS saw that', 2.4); }
  }

  // hang what is painted; a new run or a mission clears the figures. The ads' cover only shows while the ads hang.
  schritt() {
    const B = this.o.bild, haengt = !!this.o.d.stadtBesetzt?.();
    for (const a of [...AUFTRAEGE, ...WERBUNG]) {
      const url = this.werke[a.id]; if (!url) continue;
      let q = this.bilder[a.id];
      if (!q || !B.dinge.includes(q)) {
        const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        const s = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: a.illegal ? 1 : 0.94, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); ueberPutz(s);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(a.w, a.h), s), O = ORTE[a.id];
        m.position.copy(O.p); m.quaternion.setFromRotationMatrix(O.m); m.receiveShadow = true; m.renderOrder = 3;
        q = this.bilder[a.id] = B._dazu(m, null, 'wandkunst'); q.eigen = true; q.ende = () => t.dispose();
      }
      q.o.visible = !a.illegal || haengt;
    }
  }
}
