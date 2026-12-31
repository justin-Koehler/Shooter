// DASH in the game: the post in the street, its page of orders, the marker to restaurant and customer, the person waiting, the
// hand-over. Only in the free city; a mission only puts it aside. Rules in dash.js.
import * as THREE from 'three';
import { Dash, POSTEN, LOKALE, KUNDEN } from './dash.js';
import { maltafel } from './offenbild.js';
import { HAUS_GA } from './stadt_grandavenue.js';

const SPEICHER = 'dash', NAH = 2.4;
const c = (n) => `${n} ₵`;
const liesJson = (t) => { try { return JSON.parse(t) || {}; } catch { return {}; } };

export class Dashspiel extends Dash {
  // o: the open world (offenspiel.js)
  constructor(o) { super(liesJson(o.d.merk.hol(SPEICHER))); this.o = o; this.post = null; this.figur = null; this.gemeldet = false; }
  _y(ort, dach) { return dach ? HAUS_GA[dach].dach : this.o.boden(ort[0], ort[1]); }
  // where the job points now: the post while idle, then restaurant, then customer
  _ziel() {
    const q = this.lauf; if (!q) return { id: 'dash', ort: POSTEN, name: 'DASH deliveries' };
    if (!q.geholt) return { id: 'dash-lauf', ort: LOKALE[q.von].ort, name: `DASH: pick up at ${LOKALE[q.von].name}` };
    return { id: 'dash-lauf', ort: q.ziel, dach: q.kunde.dach, name: q.falsch ? 'DASH: drop off' : `DASH: ${q.kunde.wer}` };
  }
  zeichen() {
    const z = this._ziel();
    return [{ id: z.id, art: 'neben', x: z.ort[0], z: z.ort[1], name: z.name, zustand: this.lauf ? 'aktiv' : 'verfuegbar', ziel: this.o.zielZeichen === z.id }];
  }
  schilder(ort) {
    const z = this._ziel(), l = Math.hypot(ort[0] - z.ort[0], ort[1] - z.ort[1]);
    if (l > 4 && l < (this.lauf ? 160 : 40)) this.o.bild.schild(z.id, 'neben', null, Math.round(z.ort[0] * 10) / 10, Math.round(z.ort[1] * 10) / 10, 3.2 + this._y(z.ort, z.dach) - this.o.boden(z.ort[0], z.ort[1]));
  }
  // the [F] prompt where the player stands, or null
  nah(k) {
    const z = this._ziel(), da = Math.hypot(k.x - z.ort[0], k.z - z.ort[1]) < NAH && Math.abs(k.y - this._y(z.ort, z.dach)) < 2.5;
    if (!da) return null;
    const q = this.lauf;
    if (!q) return { text: 'DASH orders', tu: () => this.oeffne() };
    if (!q.geholt) return { text: `Pick up: ${LOKALE[q.von].ware}`, tu: () => this._geholt() };
    return { text: q.falsch ? 'Ring the bell' : 'Hand over the order', tu: () => this._gib() };
  }
  oeffne() { this.o._halt(true); this._seite(); }
  _seite() {
    const b = this.bewertung(), knopf = (o, w, titel, unter) => `<button data-o="${o}" data-w="${w}"><span><b>${titel}</b><small>${unter}</small></span></button>`;
    const L = this.angebote().map((q) => knopf('d-nimm', q.n, `${LOKALE[q.von].ware} · ${c(q.lohn)} + tip`, `${LOKALE[q.von].name} → ${q.kunde.wer}${q.kunde.dach ? ' (on a roof)' : ''} · ${q.soll} s for the full tip`)).join('');
    const innen = this.lauf ? knopf('d-lass', 0, 'Cancel the order', `${LOKALE[this.lauf.von].ware} · nothing is paid`) : L || '<p>The next orders are coming in.</p>';
    this.o.karte._seite('dash', 'DASH', b ? `Your rating ★ ${b.toFixed(1)} · ${this.n} delivered` : 'New rider. Your first order waits.', `<div class="spalten"><section style="grid-column:1/-1;max-width:460px"><h3>Orders</h3>${innen}</section></div>`);
  }
  wahl(a, w) {
    if (a === 'd-lass') { this.lass(); this._frei(); this._seite(); return; }
    const q = this.nimm(+w); if (!q) return;
    this.o.schliesse(); this._frei(); this.o.zielZeichen = 'dash-lauf'; this.gemeldet = false; this.o.d.klang.marker(true);
    this.o.d.anzeige.hinweis(`Order taken. Pick it up at ${LOKALE[q.von].name}`, 3.5);
  }
  _frei() { if (/^dash/.test(this.o.zielZeichen || '')) { this.o.zielZeichen = null; this.o.marke = null; } this.o.bild.raeume('dash-kunde'); this.figur = null; }
  _geholt() {
    if (!this.hole()) return;
    this.o.d.klang.sammeln(); this.o.marke = null; this.o.zielZeichen = 'dash-lauf';
    this.o.d.anzeige.hinweis(`${LOKALE[this.lauf.von].ware} for the ${this.lauf.kunde.wer}. ${this.lauf.soll} s for the full tip`, 4);
  }
  _gib() {
    const r = this.gib(), d = this.o.d; if (!r) return;
    if (r === 'falsch') { this._frei(); this.o.zielZeichen = 'dash-lauf'; d.klang.marker(false); d.anzeige.rede('Wrong door', `Not us! You want the ${this.lauf.kunde.wer}.`, 3.6); return; }
    const k = this.figur?.kunde; this._frei(); this.o.d.merk.setz(SPEICHER, JSON.stringify(this.stand()));
    d.anzeige.rede(k?.wer || 'Customer', r.stamm ? 'You again! Come in, have a glass of water.' : k?.satz || 'Thanks!', 3.6);
    if (r.stamm) d.held.heile(30, true);
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `dash_${this.n}`, ort: d.spieler.k, daten: { lohn: r.summe, lohnNach: 2.5 } });
    this.o._spaeter(4.2, () => d.anzeige.hinweis(`★ ${r.sterne}.0 · tip ${c(r.tip)}`, 2.6));
    d.klang.geschafft(); this.o.sichere();
  }
  // the post: a painted board on a pole with the courier box under it
  _baue() {
    const g = new THREE.Group(), stoff = (f, r = 0.6) => new THREE.MeshStandardMaterial({ color: f, roughness: r }), kiste = (b, h, t, f, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), stoff(f)); m.position.y = y; m.castShadow = true; g.add(m); return m; };
    kiste(0.09, 2.2, 0.09, '#22314f', 1.1); kiste(0.62, 0.55, 0.46, '#ff6a1f', 0.95); kiste(0.66, 0.08, 0.5, '#fff0d2', 1.26); kiste(1.04, 0.56, 0.07, '#22314f', 2.3);
    const t = maltafel(384, 200, (x, w, h) => { x.fillStyle = '#ff6a1f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff0d2'; x.textAlign = 'center'; x.font = 'italic 900 112px sans-serif'; x.fillText('DASH', w / 2, 122); x.font = '900 34px sans-serif'; x.fillText('RIDERS WANTED', w / 2, 172); });
    for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.5), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 2.3, s * 0.04); if (s < 0) m.rotation.y = Math.PI; g.add(m); }
    const B = this.o.bild; B.ort(g, POSTEN[0], POSTEN[1], -0.5); return B._dazu(g, null, 'dash');
  }
  // only while the city is free
  schritt(dt) {
    super.schritt(dt); const B = this.o.bild;
    if (!this.post || !B.dinge.includes(this.post)) this.post = this._baue();   // a mission or a new run clears the figures
    const q = this.lauf;
    if (q?.geholt && !this.gemeldet && q.zeit > q.soll) { this.gemeldet = true; this.o.d.anzeige.hinweis('Running late: half the tip', 2.4); }
    if (!q?.geholt) return;
    if (!this.figur || !B.dinge.includes(this.figur.d)) {
      // at a wrong address somebody else opens the door
      const k = q.kunde, i = KUNDEN.indexOf(k) + (q.falsch ? 3 : 1), d = B.steht(B.mensch(q.ziel[0], q.ziel[1], i, { gruppe: 'dash-kunde' }));
      d.fig.position.y = this._y(q.ziel, k.dach); this.figur = { d, kunde: k };
    }
  }
}
