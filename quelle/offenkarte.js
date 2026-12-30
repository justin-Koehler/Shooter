// Everything flat of the open world: city map, minimap, compass, the card of a mission, the pages of the safe places, the hero wheel.
// Colours after doku/artbible.md: navy ground, ivory writing, gold only for what is chosen. No rules in here (offenwelt.js).
import { LAND, STREIFEN, viertelBei, verkehrsnetz, land } from './stadtplan.js';
import { Wegplan } from './offenweg.js';
import { SYMBOLE, PERSONEN, VIERTELNAME, VIERTEL_OFFEN, ALARM, VERTRAUEN, WAND, SEITEN, HAUPT, NEBEN, KARTENFARBE as KF, KARTENSTUFE, ORTSNAMEN, LEBEN } from './offenplan.js';
import { fahrt } from './fahrt.js';
import { peilung, radFeld, vertrauenStufe } from './offenwelt.js';
import { zeichne, alsUrl, alarmSvg } from './offenzeichen.js';
import { HELDEN } from './helden.js';

const $ = (id) => document.getElementById(id), M = 2;
const ZUSTAND = { verfuegbar: 'Available', entdeckt: 'Discovered', aktiv: 'Active', checkpoint: 'Checkpoint', spaeter: 'Not open yet', fertig: 'Done' };
const tag = (n, id, html = '') => { const e = document.createElement(n); e.id = id; e.innerHTML = html; return e; };
export const fuss = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class Offenkarte {
  constructor({ GB, handy, taste, klang }) {
    this.handy = handy;
    Object.assign(this, { GB, handy, taste, klang }); this.G = GB.grenze; this.alt = {}; this.grund = null;
    const hud = $('hud');
    hud.append(tag('canvas', 'of-karte'), tag('canvas', 'of-kompass'), tag('div', 'of-alarm', `${alarmSvg()}<span></span>`), tag('div', 'of-tafel'), tag('div', 'of-griff', '<svg viewBox="0 0 64 64"><path class="g" d="M8 12L54 7l3 45L11 57z"/><path class="r" pathLength="100" d="M32 9.500L54 7l3 45L11 57 8 12z"/></svg><kbd></kbd><span></span>'), tag('div', 'of-leine'), tag('div', 'of-hinweis'), tag('div', 'of-weiss'));
    document.body.append(tag('div', 'of-rad'), tag('div', 'of-blatt'));
    if (handy) { const b = tag('button', 'of-hand', '<b>USE</b>'), k = tag('button', 'of-plan', '<b>MAP</b>'), h = tag('button', 'of-wer', '<b>HERO</b>'); hud.append(b, k, h); for (const e of [b, k, h]) for (const n of ['touchstart', 'touchend', 'touchcancel']) e.addEventListener(n, (q) => { q.preventDefault(); q.stopPropagation(); this.hand && this.hand(e.id, n === 'touchstart'); }, { passive: false }); }
    this.k = $('of-karte'); this.k.width = this.k.height = 400; this.kc = this.k.getContext('2d'); this.p = $('of-kompass'); this.p.width = 1240; this.p.height = 132; this.pc = this.p.getContext('2d');
    if (handy) $('of-rad').addEventListener('touchstart', (q) => { q.preventDefault(); q.stopPropagation(); const f = q.target.closest('.feld'); this.hand && this.hand('of-rad', f ? [...f.parentNode.querySelectorAll('.feld')].indexOf(f) : null); }, { passive: false });
    $('of-blatt').addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (b && !b.disabled) { this.klang.tick(); this.wahl && this.wahl(b.dataset.o, b.dataset.w); } });
  }
  get netz() { return this._netz || (this._netz = verkehrsnetz()); }
  get plan() { return this._plan || (this._plan = new Wegplan(this.netz)); }
  // the way to a marker, worked out again only after some metres
  weg(k, m) { if (!m) return null; const s = `${Math.round(k.x / 12)}|${Math.round(k.z / 12)}|${Math.round(m[0])}|${Math.round(m[1])}`; if (this._wegS !== s) { this._wegS = s; this._weg = this.plan.route([k.x, k.z], m); } return this._weg; }
  // the city from above as a cut-paper plan, painted once: water, ground, green, streets by rank, houses by height, the elevated line
  boden() {
    if (this.grund) return this.grund; const G = this.G, c = document.createElement('canvas'); c.width = (G.x1 - G.x0) * M; c.height = (G.z1 - G.z0) * M; const x = c.getContext('2d'), X = (v) => (v - G.x0) * M, Z = (v) => (v - G.z0) * M, zug = (L) => { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(X(a), Z(b)) : x.moveTo(X(a), Z(b)))); };
    x.fillStyle = KF.wasser; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(67, 214, 208, 0.16)'; x.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = (i * 733) % c.width, b = (i * 397) % c.height; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 14, b - 6, a + 30, b); x.stroke(); }
    x.fillStyle = KF.grund; x.strokeStyle = '#2b6b80'; x.lineWidth = 5; for (const [a, b, d, e] of LAND) x.strokeRect(X(a), Z(d), (b - a) * M, (e - d) * M); for (const [a, b, d, e] of LAND) x.fillRect(X(a), Z(d), (b - a) * M, (e - d) * M);
    { const T = 1; x.fillStyle = KF.gruen; for (let a = 57; a < 130; a += T) for (let b = -80; b < 128; b += T) if (land(a + T / 2, b + T / 2)) x.fillRect(X(a), Z(b), T * M + 1, T * M + 1); }   // the shore park follows the water's edge
    if (STREIFEN.park) { const [a, b, d, e] = STREIFEN.park; x.fillStyle = KF.gruen; x.fillRect(X(a), Z(d), (b - a) * M, (e - d) * M); }
    x.lineCap = 'round'; x.lineJoin = 'round'; for (const gross of [false, true]) for (const s of this.netz.strassen) { if ((s.halb > 5) !== gross) continue; x.strokeStyle = gross ? KF.haupt : KF.neben; x.lineWidth = s.halb * (gross ? 1.5 : 1.35) * M; zug(s.punkte.map((p) => [p[0], p[2]])); x.stroke(); }
    const L = this.GB.kaesten.filter((k) => !k.aus && k.x1 - k.x0 > 4 && k.z1 - k.z0 > 4 && k.x1 - k.x0 < 140 && k.z1 - k.z0 < 140 && k.y1 > 3.2 && (k.y0 || 0) < 6).concat({ x0: 30, x1: 56, z0: 44, z1: 72, y1: 12, wache: 1 }).sort((a, b) => a.y1 - b.y1);   // the station's walls are thin: drawn as one house
    x.fillStyle = 'rgba(4, 8, 18, 0.6)'; for (const k of L) x.fillRect(X(k.x0) + 3, Z(k.z0) + 4, (k.x1 - k.x0) * M, (k.z1 - k.z0) * M);
    for (const k of L) { x.fillStyle = k.wache ? '#a3553f' : k.y1 > 32 ? KF.hoch : KF.haus; x.fillRect(X(k.x0), Z(k.z0), (k.x1 - k.x0) * M, (k.z1 - k.z0) * M); x.fillStyle = k.y1 > 32 ? 'rgba(220, 235, 250, 0.3)' : 'rgba(200, 220, 240, 0.16)'; x.fillRect(X(k.x0), Z(k.z0), (k.x1 - k.x0) * M, 2.5); x.fillRect(X(k.x0), Z(k.z0), 2.5, (k.z1 - k.z0) * M); }
    x.strokeStyle = 'rgba(17, 26, 41, 0.9)'; x.lineWidth = 11; zug(fahrt()); x.stroke(); x.strokeStyle = KF.bahn; x.lineWidth = 5; x.stroke(); x.setLineDash([3, 9]); x.lineCap = 'butt'; x.lineWidth = 13; x.stroke(); x.setLineDash([]);
    { const r = x.createRadialGradient(X(281), Z(-295), 10, X(281), Z(-295), 74 * M); r.addColorStop(0, 'rgba(187, 120, 255, 0.55)'); r.addColorStop(1, 'rgba(187, 120, 255, 0)'); x.fillStyle = r; x.fillRect(X(200), Z(-376), 162 * M, 162 * M); }
    return (this.grund = c);
  }
  _mensch(c, x, y, gier, r) { c.save(); c.translate(x, y); c.rotate(-gier); c.beginPath(); c.moveTo(0, -r * 1.25); c.lineTo(r * 0.8, r); c.lineTo(0, r * 0.5); c.lineTo(-r * 0.8, r); c.closePath(); c.lineWidth = r * 0.5; c.strokeStyle = '#111525'; c.stroke(); c.fillStyle = '#f5e9d3'; c.fill(); c.restore(); }
  // small map, turns with the view. Z: signs [{ art, wer, x, z, zustand }]
  klein(k, gier, Z, feinde, marke = null) {
    const c = this.kc, W = 400, f = 2.3, g = this.boden(), G = this.G; c.clearRect(0, 0, W, W); c.save();
    c.beginPath(); c.moveTo(22, 40); c.lineTo(372, 14); c.lineTo(388, 356); c.lineTo(40, 388); c.closePath(); c.fillStyle = 'rgba(17, 21, 37, 0.9)'; c.fill(); c.save(); c.clip();
    c.translate(W / 2, W / 2); c.rotate(gier); c.scale(f / M, f / M); c.globalAlpha = 0.86; c.drawImage(g, -(k.x - G.x0) * M, -(k.z - G.z0) * M); const R = this.weg(k, marke); if (R) { c.globalAlpha = 0.95; c.beginPath(); R.punkte.forEach(([a, b], i) => (i ? c.lineTo((a - k.x) * M, (b - k.z) * M) : c.moveTo((a - k.x) * M, (b - k.z) * M))); c.strokeStyle = '#ffc857'; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke(); } c.restore();
    c.strokeStyle = '#111525'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(245, 233, 211, 0.55)'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = '#ffbc48'; c.lineWidth = 6; c.beginPath(); c.moveTo(22, 84); c.lineTo(22, 40); c.lineTo(66, 36.7); c.moveTo(387, 312); c.lineTo(388, 356); c.lineTo(344, 360); c.stroke();   // two gold corners
    const an = (x, z) => { const dx = (x - k.x) * f, dz = (z - k.z) * f; return [Math.cos(gier) * dx - Math.sin(gier) * dz, Math.sin(gier) * dx + Math.cos(gier) * dz]; };
    c.fillStyle = '#f1434f'; for (const e of feinde) { const [a, b] = an(e.x, e.z); if (Math.max(Math.abs(a), Math.abs(b)) < 160) { c.beginPath(); c.moveTo(W / 2 + a, W / 2 + b - 8); c.lineTo(W / 2 + a + 7, W / 2 + b + 5); c.lineTo(W / 2 + a - 7, W / 2 + b + 5); c.fill(); } }
    for (const q of Z) { let [a, b] = an(q.x, q.z); const m = Math.max(Math.abs(a), Math.abs(b)); if (m > 150) { if (!q.ziel) continue; a *= 150 / m; b *= 150 / m; } zeichne(c, q.art, W / 2 + a, W / 2 + b, q.ziel ? 21 : 16, { wer: q.wer, leise: q.zustand === 'spaeter' }); }
    this._mensch(c, W / 2, W / 2, 0, 14); c.restore();
  }
  // the strip at the top: goals with their distance above, the directions large below, a soft dark ground so it reads against the sky
  kompass(gier, k, Z) {
    const c = this.pc, W = 1240, H = 132, breit = 1.25, dreh = (w) => Math.atan2(Math.sin(w), Math.cos(w)), x = (w) => W / 2 + w / breit * (W / 2 - 40), rand = (w) => Math.max(0, 1 - (Math.abs(w) / breit) ** 4);
    const schrift = (t, px, py, f, farbe, dick) => { c.font = f; c.lineJoin = 'round'; c.lineWidth = dick; c.strokeStyle = '#111525'; c.strokeText(t, px, py); c.fillStyle = farbe; c.fillText(t, px, py); };
    c.clearRect(0, 0, W, H); c.lineCap = 'butt'; c.textAlign = 'center'; c.globalAlpha = 1;
    const v = c.createLinearGradient(0, 0, W, 0); for (const [p, a] of [[0, 0], [0.16, 0.62], [0.84, 0.62], [1, 0]]) v.addColorStop(p, `rgba(17, 21, 37, ${a})`); c.fillStyle = v; c.fillRect(0, 66, W, 62); c.fillStyle = 'rgba(255, 188, 72, 0.8)'; c.beginPath(); c.moveTo(W / 2 - 9, 64); c.lineTo(W / 2 + 9, 64); c.lineTo(W / 2, 76); c.fill();
    for (let i = 0; i < 24; i++) {
      const w = dreh(i * Math.PI / 12 + gier); if (Math.abs(w) > breit) continue; c.globalAlpha = rand(w);
      const N = { 0: 'N', 3: 'NE', 6: 'E', 9: 'SE', 12: 'S', 15: 'SW', 18: 'W', 21: 'NW' }[i];
      if (N) schrift(N, x(w), N[1] ? 111 : 118, `italic 900 ${N[1] ? 34 : 54}px "Barlow Condensed", sans-serif`, N === 'N' ? '#ffbc48' : '#fff9ef', 8);
      else { c.fillStyle = '#fff9ef'; c.fillRect(x(w) - 2, 92, 4, 16); }
    }
    // goals first; what would sit under a goal is left out
    const orte = [];
    for (const q of [...Z].sort((a, b) => (b.ziel ? 1 : 0) - (a.ziel ? 1 : 0) || (a.d || 0) - (b.d || 0))) {
      let w = peilung(gier, q.x - k.x, q.z - k.z); if (Math.abs(w) > breit * 0.94) { if (!q.ziel) continue; w = Math.sign(w) * breit * 0.94; }
      const px = x(w), links = px > W - 150, von = px - (links ? 130 : 32), bis = px + (q.ziel && !links ? 130 : 32); if (orte.some(([a, b]) => von < b && bis > a)) continue; orte.push([von, bis]);
      c.globalAlpha = q.ziel ? 1 : rand(w) * 0.95; zeichne(c, q.art, px, 32, q.ziel ? 27 : 21, { wer: q.wer });
      if (q.ziel) { c.textAlign = links ? 'right' : 'left'; schrift(Math.round(Math.hypot(q.x - k.x, q.z - k.z)) + ' m', px + (links ? -34 : 34), 45, '700 38px "Rajdhani", sans-serif', '#fff9ef', 8); c.textAlign = 'center'; }
    }
    c.globalAlpha = 1;
  }
  _html(id, h) { if (this.alt[id] !== h) { this.alt[id] = h; $(id).innerHTML = h; } }
  _an(id, an) { const k = id + '.an'; if (this.alt[k] !== an) { this.alt[k] = an; $(id).classList.toggle('an', an); } }
  // the card of a mission near its starting point (section 2)
  tafel(q) {
    this._an('of-tafel', !!q); if (!q) return; const d = q.d, nr = d.nr ? String(d.nr).padStart(2, '0') : null, t = this.taste('schau');
    const weiter = q.zustand === 'checkpoint' || q.zustand === 'aktiv', knopf = q.art === 'sicher' ? 'Rest, travel, change hero' : q.art === 'sport' ? 'Start the race' : weiter ? 'Continue mission' : 'Start mission';
    this._html('of-tafel', `<img src="${alsUrl(q.art, d.wer)}" alt=""><div><h3>${nr ? `<i>${nr}</i>` : ''}${fuss(q.name)}</h3><p>${q.art === 'sicher' || q.art === 'sport' ? fuss(d.text) : `${fuss(d.geber || PERSONEN[d.wer] || '')} · ${fuss(d.stelle)}`}</p>${d.minuten ? `<small>About ${d.minuten} minutes</small>` : q.art === 'sport' ? `<small>${d.zeit} seconds${q.rekord ? ` · your best ${q.rekord} s` : ''}</small>` : ''}<b><kbd>${t}</kbd>${knopf}</b></div>`);
  }
  // something to do with the key held; stand 0..1, null = a press is enough
  griff(text, stand = null) { this._an('of-griff', !!text); if (this.handy) $('of-hand').classList.toggle('jetzt', !!text || $('of-tafel').classList.contains('an')); if (!text) return; this._html('of-griff', $('of-griff').innerHTML); const e = $('of-griff'); if (this.alt.gt !== text) { this.alt.gt = text; e.lastChild.textContent = text; e.children[1].textContent = this.taste('schau'); } e.classList.toggle('halten', stand !== null); e.querySelector('.r').style.strokeDashoffset = 100 - Math.round((stand || 0) * 100); }
  alarm(stufe) { this._an('of-alarm', stufe > 0); if (this.alt.al === stufe) return; const hoch = stufe > (this.alt.al || 0); this.alt.al = stufe; const e = $('of-alarm'); [...e.querySelectorAll('svg')].forEach((s, i) => s.classList.toggle('voll', i < stufe)); e.lastChild.textContent = ALARM[stufe].name; e.dataset.s = stufe; if (hoch) { e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); } }
  leine(text) { this._an('of-leine', !!text); if (text) this._html('of-leine', text); }
  weiss() { const e = $('of-weiss'); e.classList.remove('an'); void e.offsetWidth; e.classList.add('an'); }
  still(an) { document.body.classList.toggle('of-still', an); }

  // ---------- the hero wheel ----------
  rad(L, jetzt, i) {
    const e = $('of-rad'); if (!L) { e.classList.remove('an'); this.alt.rad = null; return; }
    if (this.alt.rad !== L) { this.alt.rad = L; const n = L.length; e.innerHTML = `<div class="ring">${L.map((h, k) => { const a = k / n * 6.2832; return `<div class="feld" style="left:${50 + Math.sin(a) * 38}%;top:${50 - Math.cos(a) * 38}%"><i style="background-image:url(zeichen/karten/tafel-${h}.webp)"></i><b>${HELDEN[h].name}</b></div>`; }).join('')}<div class="mitte"><b></b><small></small></div></div>`; }
    e.classList.add('an'); [...e.querySelectorAll('.feld')].forEach((f, k) => { f.classList.toggle('wahl', k === i); f.classList.toggle('jetzt', L[k] === jetzt); });
    const h = i === null ? null : L[i], m = e.querySelector('.mitte'); m.firstChild.textContent = h ? HELDEN[h].name : 'Who?'; m.lastChild.textContent = h ? (h === jetzt ? 'You are playing' : HELDEN[h].rolle || '') : this.handy ? 'Tap a hero' : 'Move the mouse, let go';
  }
  radWahl(x, y, n) { return radFeld(x, y, n); }

  // ---------- full pages ----------
  get offen() { return $('of-blatt').classList.contains('an'); }
  zu() { $('of-blatt').classList.remove('an'); this.seite = null; }
  _seite(name, titel, unter, innen) { this.seite = name; const e = $('of-blatt'); e.className = 'an s-' + name; e.innerHTML = `<header><h2>${titel}</h2><p>${unter}</p><button data-o="zu">${this.handy ? '' : '<kbd>Esc</kbd>'}Close</button></header>${innen}`; }
  // the city map. S: { welt, k, gier, Z, marke, reise } – reise: travel may start from here
  karte(S) {
    this.S = S; const w = S.welt, n = w.naechstes(), z = n && w.zustand(n);
    const V = VIERTEL_OFFEN.map((v) => { const t = Math.round(w.s.vertrauen[v]); return `<li><b>${VIERTELNAME[v]}</b><span class="v"><i style="width:${t}%"></i></span><em>${t}</em><small>${w.offen ? VERTRAUEN[vertrauenStufe(t)].text : ''}</small></li>`; }).join('');
    if (!S.behalte) this.blick = { z: 1, x: 0, y: 0 }; const aus = this.aus || (this.aus = new Set());
    this._seite('karte', 'Brooklyn', S.reise ? `Choose a safe place to travel there, or ${this.handy ? 'tap' : 'click'} anywhere to set a waypoint.` : `${this.handy ? 'Tap' : 'Click'} to set a waypoint · ${this.handy ? 'two fingers' : 'wheel'} to zoom · drag to move`, `<div class="blatt"><canvas></canvas><div class="wo"></div><div class="zoom"><button data-z="1" aria-label="Closer">+</button><button data-z="-1" aria-label="Further away">−</button></div></div><aside>${n ? `<section><h3>Next</h3><p class="naechste"><img src="${alsUrl(n.art, n.wer)}" alt=""><span><b>${String(n.nr).padStart(2, '0')} ${fuss(n.titel)}</b><small>${fuss(n.stelle)} · ${ZUSTAND[z]}</small></span></p></section>` : ''}<section><h3>Trust</h3><ul class="vertrauen">${V}</ul></section><section><h3>Show</h3><ul class="legende">${Object.entries(SYMBOLE).map(([a, s]) => `<li><button data-f="${a}" aria-pressed="${!aus.has(a)}"><img src="${alsUrl(a)}" alt="">${s.name}</button></li>`).join('')}</ul></section></aside>`);
    const blatt = $('of-blatt'), e = blatt.querySelector('canvas'), wo = blatt.querySelector('.wo'); this._male(e);
    const punkt = (ev) => { const b = e.getBoundingClientRect(), f = e.width / b.width; return [(ev.clientX - b.left) * f, (ev.clientY - b.top) * f]; }, welt = (ev) => { const q = this.ab, [a, b] = punkt(ev); return [(a - q.x) / q.f + this.G.x0, (b - q.y) / q.f + this.G.z0]; };
    const nah = (o) => { let b = null, d = 24 * (e.width / e.getBoundingClientRect().width) / this.ab.f; for (const q of this._sicht()) { const l = Math.hypot(q.x - o[0], q.z - o[1]); if (l < d) { d = l; b = q; } } return b; };
    const zoom = (f, p = [e.width / 2, e.height / 2]) => { const B = this.blick, alt = B.z; B.z = Math.max(1, Math.min(7, B.z * f)); const k = B.z / alt; B.x = p[0] - e.width / 2 - (p[0] - e.width / 2 - B.x) * k; B.y = p[1] - e.height / 2 - (p[1] - e.height / 2 - B.y) * k; this._male(e); };
    blatt.querySelector('.zoom').onclick = (ev) => { const b = ev.target.closest('[data-z]'); if (b) zoom(b.dataset.z > 0 ? 1.6 : 1 / 1.6); };
    blatt.querySelector('.legende').onclick = (ev) => { const b = ev.target.closest('[data-f]'); if (!b) return; const a = b.dataset.f; if (aus.has(a)) aus.delete(a); else aus.add(a); b.setAttribute('aria-pressed', !aus.has(a)); this.klang.tick(); this._male(e); };
    e.onwheel = (ev) => { ev.preventDefault(); zoom(Math.exp(-Math.max(-120, Math.min(120, ev.deltaY)) * 0.0028), punkt(ev)); };
    const F = new Map(); let gezogen = 0, weit = 0; e.style.touchAction = 'none';
    e.onpointerdown = (ev) => { if (!F.size) gezogen = 0; F.set(ev.pointerId, punkt(ev)); try { e.setPointerCapture(ev.pointerId); } catch { /* a finger that is gone already */ } weit = 0; };
    e.onpointermove = (ev) => {
      const p = punkt(ev), v = F.get(ev.pointerId);
      if (v) { F.set(ev.pointerId, p); const L = [...F.values()]; if (L.length > 1) { const w = Math.hypot(L[0][0] - L[1][0], L[0][1] - L[1][1]); if (weit) zoom(w / weit, [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2]); weit = w; gezogen = 99; } else { gezogen += Math.hypot(p[0] - v[0], p[1] - v[1]); if (gezogen > 8) { this.blick.x += p[0] - v[0]; this.blick.y += p[1] - v[1]; this._male(e); } } if (gezogen > 8) { e.style.cursor = 'grabbing'; return; } }
      const o = welt(ev), q = nah(o); wo.innerHTML = q ? `<b>${fuss(q.name)}</b><small>${SYMBOLE[q.art].name} · ${ZUSTAND[q.zustand] || ''} · ${Math.round(Math.hypot(q.x - S.k.x, q.z - S.k.z))} m</small>` : VIERTELNAME[viertelBei(o[0], o[1])] && (land(o[0], o[1])) ? `<b>${VIERTELNAME[viertelBei(o[0], o[1])]}</b>` : ''; e.style.cursor = q ? 'pointer' : 'crosshair'; };
    e.onpointerup = e.onpointercancel = (ev) => { F.delete(ev.pointerId); weit = 0; if (F.size || gezogen > 8 || ev.type === 'pointercancel') return; const o = welt(ev), q = nah(o); this.klang.tick(); this.wahl('marke', q ? q.id : o); };
  }
  // semantic zoom: 0 the whole city, 1 a quarter, 2 a street
  get stufe() { const z = this.blick ? this.blick.z : 1; return z < 1.7 ? 0 : z < 3.4 ? 1 : 2; }
  _sicht() { const s = this.stufe; return this.S.Z.filter((q) => q.ziel || (!this.aus.has(q.art) && (KARTENSTUFE[q.art] ?? 1) <= s)); }
  _male(e) {
    const S = this.S, G = this.G, g = this.boden(), b = e.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), B = this.blick, st = this.stufe; e.width = b.width * dpr; e.height = b.height * dpr; const c = e.getContext('2d'), breit = G.x1 - G.x0, tief = G.z1 - G.z0;
    const f = Math.min(e.width / breit, e.height / tief) * B.z, rx = Math.max(0, (breit * f - e.width) / 2), ry = Math.max(0, (tief * f - e.height) / 2); B.x = Math.max(-rx, Math.min(rx, B.x)); B.y = Math.max(-ry, Math.min(ry, B.y));
    const x = (e.width - breit * f) / 2 + B.x, y = (e.height - tief * f) / 2 + B.y; this.ab = { f, x, y }; const X = (v) => x + (v - G.x0) * f, Z = (v) => y + (v - G.z0) * f, schrift = (t, a, d, gr, farbe, dreh = 0, k = 'italic 900') => { c.save(); c.translate(X(a), Z(d)); c.rotate(dreh); c.font = `${k} ${gr * dpr}px "Barlow Condensed", sans-serif`; c.lineWidth = gr * 0.26 * dpr; c.lineJoin = 'round'; c.strokeStyle = 'rgba(10, 15, 27, 0.86)'; c.strokeText(t, 0, 0); c.fillStyle = farbe; c.fillText(t, 0, 0); c.restore(); };
    c.fillStyle = KF.wasser; c.fillRect(0, 0, e.width, e.height); c.imageSmoothingQuality = 'high'; c.drawImage(g, x, y, breit * f, tief * f); c.textAlign = 'center';
    if (st) for (const s of this.netz.strassen) { const P = s.punkte.filter((p) => X(p[0]) > 60 * dpr && X(p[0]) < e.width - 60 * dpr && Z(p[2]) > 40 * dpr && Z(p[2]) < e.height - 30 * dpr); if (P.length < 6) continue; const m = Math.floor(P.length * 0.36), p = P[m], q = P[Math.min(P.length - 1, m + 2)]; let a = Math.atan2(q[2] - p[2], q[0] - p[0]); if (a > 1.5 || a <= -1.6) a -= Math.sign(a) * Math.PI; c.textBaseline = 'middle'; schrift(s.name, p[0], p[2], st > 1 ? 17 : 13, s.halb > 5 ? '#ffffff' : '#c9d6e2', a, '700'); c.textBaseline = 'alphabetic'; }
    if (st) for (const h of LEBEN.halte) { c.beginPath(); c.arc(X(h.ort[0]), Z(h.ort[1]), 7 * dpr, 0, 7); c.fillStyle = KF.grund; c.fill(); c.lineWidth = 3.5 * dpr; c.strokeStyle = KF.bahn; c.stroke(); }
    if (st < 2) for (const [v, a, d] of [['station', 4, 96], ['heights', -205, -92], ['riverside', 158, -186], ['downtown', 40, -340], ['iron', -190, -250], ['zero', 250, -350], ['kraft', -330, 170], ['depot', -140, 300], ['hafen', 104, 210]]) { c.globalAlpha = (VIERTEL_OFFEN.includes(v) ? 1 : 0.78) * (st ? 0.5 : 1); schrift(VIERTELNAME[v].toUpperCase(), a, d, st ? 34 : 20, '#f5e9d3'); } c.globalAlpha = 1;
    const m = S.marke, R = m && this.weg(S.k, m); if (R) { c.lineJoin = c.lineCap = 'round'; for (const [q, w] of [['rgba(10, 15, 27, 0.85)', 9], ['#ffc857', 4.5]]) { c.strokeStyle = q; c.lineWidth = w * dpr; c.beginPath(); R.punkte.forEach(([a, d], i) => (i ? c.lineTo(X(a), Z(d)) : c.moveTo(X(a), Z(d)))); c.stroke(); } c.beginPath(); c.arc(X(m[0]), Z(m[1]), 9 * dpr, 0, 7); c.stroke(); schrift(`${Math.round(R.laenge / 10) * 10} m`, m[0], m[1] + 26 * dpr / f, 17, '#ffc857'); }
    const L = this._sicht(); for (const [t, a, d, ab] of ORTSNAMEN) if (st >= ab) { const eng = L.some((q) => Math.hypot(q.x - a, q.z - d) * f < 30 * dpr); schrift(t, a, d + (eng ? 30 * dpr / f : 0), 14, '#ffe9bd', 0, '700'); }
    for (const q of L) { zeichne(c, q.art, X(q.x), Z(q.z), (q.ziel ? 18 : 14) * dpr, { wer: q.wer, leise: q.zustand === 'spaeter' }); if (st > 1 && q.zustand !== 'spaeter') schrift(q.name, q.x, q.z - 20 * dpr / f, 15, '#ffffff'); } this._mensch(c, X(S.k.x), Z(S.k.z), S.gier, 11 * dpr);
  }
  sicher(p, S) {
    const D = S.dorthin.map((q) => `<button data-o="reise" data-w="${q.id}"${q.id === p.id ? ' disabled' : ''}><img src="${alsUrl('sicher')}" alt=""><span><b>${fuss(q.name)}</b><small>${q.id === p.id ? 'You are here' : VIERTELNAME[q.v]}</small></span></button>`).join('');
    this._seite('sicher', fuss(p.name), `${fuss(p.text)} Progress saved.`, `<div class="spalten"><section><h3>Rest until</h3>${S.zeiten.map(([k, n]) => `<button data-o="zeit" data-w="${k}"${k === S.zeit ? ' class="an"' : ''}><b>${fuss(n)}</b></button>`).join('')}</section><section><h3>Radio a hero</h3>${S.helden.length > 1 ? S.helden.map((h) => `<button data-o="held" data-w="${h}"${h === S.held ? ' class="an"' : ''}><i style="background-image:url(zeichen/karten/tafel-${h}.webp)"></i><span><b>${HELDEN[h].name}</b><small>${h === S.held ? 'You' : 'Come over'}</small></span></button>`).join('') : '<p>The others are not here yet.</p>'}</section><section><h3>Travel</h3>${D}<button data-o="karte"><b>City map</b></button></section></div>`);
  }
  // Captain Ruiz: missions, wanted, questions
  ruiz(S) {
    const w = S.welt, clues = WAND.filter(([id]) => w.fertig(id) || w.s.gesagt[id]).length;
    const M = S.haupt.map((q) => `<button data-o="zeige" data-w="${q.id}"${q.zustand === 'spaeter' ? ' disabled' : ''}><img src="${alsUrl(q.art, q.wer)}" alt=""><span><b>${q.d.nr ? String(q.d.nr).padStart(2, '0') + ' ' : ''}${fuss(q.name)}</b><small>${fuss(q.d.stelle)} · ${ZUSTAND[q.zustand]}</small></span></button>`).join('');
    const G = S.gesucht.map((e) => `<button data-o="gesucht" data-w="${e.id}"${e.jetzt ? ' class="an"' : ''}><img src="${alsUrl('elite')}" alt=""><span><b>${fuss(e.titel)}</b><small>${VIERTELNAME[e.v]} · ${e.jetzt ? 'You are on it' : e.erledigt ? 'Done, but back on duty' : fuss(e.text)}</small></span></button>`).join('');
    this._seite('ruiz', 'Captain Ruiz', fuss(S.wissen === null ? S.spruch : S.fragen[S.wissen].antwort), `<div class="spalten"><section><h3>Missions</h3>${M || '<p>Nothing on the board. Enjoy it.</p>'}</section><section><h3>Wanted</h3>${G || '<p>Nobody yet.</p>'}</section><section><h3>Ask him</h3>${S.fragen.map((q, i) => `<button data-o="frage" data-w="${i}"${i === S.wissen ? ' class="an"' : ''}><b>${fuss(q.frage)}</b></button>`).join('')}<p>Investigation: ${clues} of ${WAND.length} clues on the wall.</p></section></div>`);
  }
  wand(S) {
    const w = S.welt, Z = WAND.filter(([id]) => w.fertig(id) || w.s.gesagt[id]), F = [...HAUPT, ...NEBEN].filter((m) => w.fertig(m.id));
    this._seite('wand', 'Investigation wall', `${Z.length} of ${WAND.length} clues · ${w.s.seiten.length} of ${SEITEN.length} comic pages`, `<div class="brett">${Z.map(([, t], i) => `<p style="--w:${[-2, 1.5, -1, 2.2, 0.8, -1.6][i % 6]}deg">${fuss(t)}</p>`).join('') || '<p>Nothing yet. A photo of last summer, four people on a fire truck.</p>'}</div><section class="nochmal"><h3>Play again</h3>${F.map((m) => `<button data-o="nochmal" data-w="${m.id}"><b>${m.nr ? String(m.nr).padStart(2, '0') + ' ' : ''}${fuss(m.titel)}</b></button>`).join('') || '<small>Finished missions can be started again from here.</small>'}</section>`);
  }
}
