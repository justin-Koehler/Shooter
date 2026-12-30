// Everything flat of the open world: city map, minimap, compass, the card of a mission, the pages of the safe places, the hero wheel.
// Colours after doku/artbible.md: navy ground, ivory writing, gold only for what is chosen. No rules in here (offenwelt.js).
import { LAND, STREIFEN, viertelBei } from './stadtplan.js';
import { SYMBOLE, PERSONEN, VIERTELNAME, VIERTEL_OFFEN, ALARM, VERTRAUEN, WAND, SEITEN, HAUPT, NEBEN } from './offenplan.js';
import { peilung, radFeld, vertrauenStufe } from './offenwelt.js';
import { zeichne, alsUrl, alarmSvg } from './offenzeichen.js';
import { HELDEN } from './helden.js';

const $ = (id) => document.getElementById(id), M = 2, HAUSFARBE = { station: '#a3553f', heights: '#a8763f', riverside: '#6f8f6a', iron: '#5f5a66', downtown: '#6b7f9c', zero: '#6b3fa0', kraft: '#7c7440', depot: '#7a6250', hafen: '#4f7f86' };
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
  // the city from above, painted once: water, land, houses with a lit edge
  boden() {
    if (this.grund) return this.grund; const G = this.G, c = document.createElement('canvas'); c.width = (G.x1 - G.x0) * M; c.height = (G.z1 - G.z0) * M; const x = c.getContext('2d'), X = (v) => (v - G.x0) * M, Z = (v) => (v - G.z0) * M;
    x.fillStyle = '#173349'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(66, 220, 203, 0.16)'; x.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = (i * 733) % c.width, b = (i * 397) % c.height; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 14, b - 6, a + 30, b); x.stroke(); }
    x.fillStyle = '#d9c39a'; for (const [a, b, d, e] of LAND) x.fillRect(X(a), Z(d), (b - a) * M, (e - d) * M);
    if (STREIFEN.park) { const [a, b, d, e] = STREIFEN.park; x.fillStyle = '#8fa86a'; x.fillRect(X(a), Z(d), (b - a) * M, (e - d) * M); }
    const L = this.GB.kaesten.filter((k) => !k.aus && k.x1 - k.x0 > 4 && k.z1 - k.z0 > 4 && k.x1 - k.x0 < 140 && k.z1 - k.z0 < 140 && k.y1 > 3.2 && (k.y0 || 0) < 2).concat({ x0: 30, x1: 56, z0: 44, z1: 72 });   // the station's walls are thin: drawn as one house
    x.fillStyle = 'rgba(73, 52, 95, 0.55)'; for (const k of L) x.fillRect(X(k.x0) + 3, Z(k.z0) + 4, (k.x1 - k.x0) * M, (k.z1 - k.z0) * M);
    for (const k of L) { const f = HAUSFARBE[viertelBei((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2)] || '#8a6a58'; x.fillStyle = f; x.fillRect(X(k.x0), Z(k.z0), (k.x1 - k.x0) * M, (k.z1 - k.z0) * M); x.fillStyle = 'rgba(255, 236, 200, 0.2)'; x.fillRect(X(k.x0), Z(k.z0), (k.x1 - k.x0) * M, 3); x.fillRect(X(k.x0), Z(k.z0), 3, (k.z1 - k.z0) * M); }
    for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? 'rgba(255, 240, 210, 0.05)' : 'rgba(30, 16, 50, 0.06)'; x.fillRect((i * 911) % c.width, (i * 577) % c.height, 14 + i % 30, 2 + i % 3); }   // brush
    return (this.grund = c);
  }
  _mensch(c, x, y, gier, r) { c.save(); c.translate(x, y); c.rotate(-gier); c.beginPath(); c.moveTo(0, -r * 1.25); c.lineTo(r * 0.8, r); c.lineTo(0, r * 0.5); c.lineTo(-r * 0.8, r); c.closePath(); c.lineWidth = r * 0.5; c.strokeStyle = '#111525'; c.stroke(); c.fillStyle = '#f5e9d3'; c.fill(); c.restore(); }
  // small map, turns with the view. Z: signs [{ art, wer, x, z, zustand }]
  klein(k, gier, Z, feinde) {
    const c = this.kc, W = 400, f = 2.3, g = this.boden(), G = this.G; c.clearRect(0, 0, W, W); c.save();
    c.beginPath(); c.moveTo(22, 40); c.lineTo(372, 14); c.lineTo(388, 356); c.lineTo(40, 388); c.closePath(); c.fillStyle = 'rgba(17, 21, 37, 0.9)'; c.fill(); c.save(); c.clip();
    c.translate(W / 2, W / 2); c.rotate(gier); c.scale(f / M, f / M); c.globalAlpha = 0.86; c.drawImage(g, -(k.x - G.x0) * M, -(k.z - G.z0) * M); c.restore();
    c.strokeStyle = '#111525'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(245, 233, 211, 0.55)'; c.lineWidth = 2.5; c.stroke();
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
    this._seite('karte', 'Brooklyn', S.reise ? `Choose a safe place to travel there, or ${this.handy ? 'tap' : 'click'} anywhere to set a waypoint.` : `${this.handy ? 'Tap' : 'Click'} anywhere to set a waypoint.`, `<div class="blatt"><canvas></canvas><div class="wo"></div></div><aside>${n ? `<section><h3>Next</h3><p class="naechste"><img src="${alsUrl(n.art, n.wer)}" alt=""><span><b>${String(n.nr).padStart(2, '0')} ${fuss(n.titel)}</b><small>${fuss(n.stelle)} · ${ZUSTAND[z]}</small></span></p></section>` : ''}<section><h3>Trust</h3><ul class="vertrauen">${V}</ul></section><section><h3>Signs</h3><ul class="legende">${Object.entries(SYMBOLE).map(([a, s]) => `<li><img src="${alsUrl(a)}" alt="">${s.name}</li>`).join('')}</ul></section></aside>`);
    const e = $('of-blatt').querySelector('canvas'), wo = $('of-blatt').querySelector('.wo'); this._male(e);
    const welt = (ev) => { const b = e.getBoundingClientRect(), q = this.ab, f = e.width / b.width; return [((ev.clientX - b.left) * f - q.x) / q.f + this.G.x0, ((ev.clientY - b.top) * f - q.y) / q.f + this.G.z0]; };
    const nah = (o) => { let b = null, d = 13; for (const q of S.Z) { const l = Math.hypot(q.x - o[0], q.z - o[1]); if (l < d) { d = l; b = q; } } return b; };
    e.onpointermove = (ev) => { const o = welt(ev), q = nah(o); wo.innerHTML = q ? `<b>${fuss(q.name)}</b><small>${SYMBOLE[q.art].name} · ${ZUSTAND[q.zustand] || ''} · ${Math.round(Math.hypot(q.x - S.k.x, q.z - S.k.z))} m</small>` : VIERTELNAME[viertelBei(o[0], o[1])] ? `<b>${VIERTELNAME[viertelBei(o[0], o[1])]}</b>` : ''; e.style.cursor = q ? 'pointer' : 'crosshair'; };
    e.onclick = (ev) => { const o = welt(ev), q = nah(o); this.klang.tick(); this.wahl('marke', q ? q.id : o); };
  }
  _male(e) {
    const S = this.S, G = this.G, g = this.boden(), b = e.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); e.width = b.width * dpr; e.height = b.height * dpr; const c = e.getContext('2d');
    const f = Math.min(e.width / (G.x1 - G.x0), e.height / (G.z1 - G.z0)), x = (e.width - (G.x1 - G.x0) * f) / 2, y = (e.height - (G.z1 - G.z0) * f) / 2; this.ab = { f, x, y }; const X = (v) => x + (v - G.x0) * f, Z = (v) => y + (v - G.z0) * f;
    c.fillStyle = '#173349'; c.fillRect(0, 0, e.width, e.height); c.drawImage(g, x, y, (G.x1 - G.x0) * f, (G.z1 - G.z0) * f);
    c.textAlign = 'center'; for (const [v, a, d] of [['station', 4, 96], ['heights', -205, -92], ['riverside', 158, -176], ['downtown', 40, -330], ['iron', -190, -250], ['zero', 250, -330], ['kraft', -330, 170], ['depot', -140, 300], ['hafen', 104, 210]]) { const offen = VIERTEL_OFFEN.includes(v); c.globalAlpha = offen ? 1 : 0.72; c.font = `italic 900 ${19 * dpr}px "Barlow Condensed", sans-serif`; c.lineWidth = 5 * dpr; c.lineJoin = 'round'; c.strokeStyle = 'rgba(17, 21, 37, 0.8)'; const t = VIERTELNAME[v].toUpperCase(); c.strokeText(t, X(a), Z(d)); c.fillStyle = '#f5e9d3'; c.fillText(t, X(a), Z(d)); } c.globalAlpha = 1;
    const m = S.marke; if (m) { c.strokeStyle = '#ffbc48'; c.setLineDash([10 * dpr, 8 * dpr]); c.lineWidth = 3 * dpr; c.beginPath(); c.moveTo(X(S.k.x), Z(S.k.z)); c.lineTo(X(m[0]), Z(m[1])); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(X(m[0]), Z(m[1]), 8 * dpr, 0, 7); c.stroke(); }
    for (const q of S.Z) zeichne(c, q.art, X(q.x), Z(q.z), (q.ziel ? 17 : 13) * dpr, { wer: q.wer, leise: q.zustand === 'spaeter' }); this._mensch(c, X(S.k.x), Z(S.k.z), S.gier, 11 * dpr);
  }
  sicher(p, S) {
    const D = S.dorthin.map((q) => `<button data-o="reise" data-w="${q.id}"${q.id === p.id ? ' disabled' : ''}><img src="${alsUrl('sicher')}" alt=""><span><b>${fuss(q.name)}</b><small>${q.id === p.id ? 'You are here' : VIERTELNAME[q.v]}</small></span></button>`).join('');
    this._seite('sicher', fuss(p.name), `${fuss(p.text)} Progress saved.`, `<div class="spalten"><section><h3>Rest until</h3>${S.zeiten.map(([k, n]) => `<button data-o="zeit" data-w="${k}"${k === S.zeit ? ' class="an"' : ''}><b>${fuss(n)}</b></button>`).join('')}</section><section><h3>Radio a hero</h3>${S.helden.length > 1 ? S.helden.map((h) => `<button data-o="held" data-w="${h}"${h === S.held ? ' class="an"' : ''}><i style="background-image:url(zeichen/karten/tafel-${h}.webp)"></i><span><b>${HELDEN[h].name}</b><small>${h === S.held ? 'You' : 'Come over'}</small></span></button>`).join('') : '<p>The others are not here yet.</p>'}</section><section><h3>Travel</h3>${D}<button data-o="karte"><b>City map</b></button></section></div>`);
  }
  wand(S) {
    const w = S.welt, Z = WAND.filter(([id]) => w.fertig(id) || w.s.gesagt[id]), F = [...HAUPT, ...NEBEN].filter((m) => w.fertig(m.id));
    this._seite('wand', 'Investigation wall', `${Z.length} of ${WAND.length} clues · ${w.s.seiten.length} of ${SEITEN.length} comic pages`, `<div class="brett">${Z.map(([, t], i) => `<p style="--w:${[-2, 1.5, -1, 2.2, 0.8, -1.6][i % 6]}deg">${fuss(t)}</p>`).join('') || '<p>Nothing yet. A photo of last summer, four people on a fire truck.</p>'}</div><section class="nochmal"><h3>Play again</h3>${F.map((m) => `<button data-o="nochmal" data-w="${m.id}"><b>${m.nr ? String(m.nr).padStart(2, '0') + ' ' : ''}${fuss(m.titel)}</b></button>`).join('') || '<small>Finished missions can be started again from here.</small>'}</section>`);
  }
}
