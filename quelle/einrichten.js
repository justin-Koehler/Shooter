// The decorating mode in the homes of "Living Spaces" (Justin, 31.12., Phase 2): X at home, pick from the catalog, the piece
// follows the eyes, turn, place, take up again, put away, undo. Rules: moebel.js; picture: moebelbild.js; keys: eingabe.js.
import { WOHNUNGEN, stufe } from './wohnung.js';
import { zahle } from './geld.js';
import { ARBEITEN, fertig } from './renovieren.js';
import { KATALOG, DREH, HOECHSTENS, Verlauf, kasten, etage, deckeDer, traeger, stellPlatz, lichter } from './moebel.js';
import { bauMoebel, bauGeist } from './moebelbild.js';
import { lokalGA } from './stadt_grandavenue.js';
import { LAMPEN_EIGEN, EIGENE_LAMPEN } from './raumlicht.js';

const WEIT = 3.5;   // metres: as far as one can place
const LEISTE = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:30;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:96vw;font:600 13px system-ui,sans-serif;color:#fff0d2;pointer-events:auto;user-select:none';
const FELD = 'background:#241a3acc;border:1px solid #fff0d255;border-radius:6px;padding:6px 10px';

export class Einrichten {
  // W: Wohnen (wohnungspiel.js)
  constructor(W) {
    this.W = W; this.o = W.o; this.id = null; this.hand = null; this.geist = null; this.raster = false; this.verlauf = new Verlauf(); this.netze = {}; this.gesagt = null; this.stand = '';
    this.richtung = null;
    // one bar, also after the free city was started anew
    document.getElementById('moebel-leiste')?.remove();
    this.leiste = document.createElement('div'); this.leiste.id = 'moebel-leiste'; this.leiste.style.cssText = LEISTE; this.leiste.hidden = true; document.body.append(this.leiste);
    this.zeichne();
  }
  get s() { return this.W.s; }
  get an() { return !!this.id; }
  liste(id) { return (this.s.moebel || []).filter((p) => p.o === id); }
  // the home one stands in and owns
  hier() { const d = this.o.d; return d.lauf.art === 'offen' ? this.W.heime.find((h) => h.mein && h.inDerWohnung(d.spieler.k))?.id || null : null; }

  // the meshes and the boxes of all placed pieces, without the one in hand
  zeichne() {
    const d = this.o.d, K = (this.o.moebelKaesten ||= []), N = (this.o.moebelNetze ||= {});
    for (const b of K.splice(0)) d.raum.raus(b);
    this.lampen = [];
    for (const h of this.W.heime) {
      const w = h.w, L = stufe(this.s, h.id) ? this.liste(h.id).filter((p) => p !== this.hand?.alt) : [];
      if (N[h.id]) { N[h.id].removeFromParent(); N[h.id].geometry.dispose(); delete N[h.id]; }
      if (!L.length) continue;
      this.o.bild.g.add(N[h.id] = bauMoebel(w, L));
      for (const l of lichter(L)) { const [x, z] = lokalGA(w.s, l.x, l.z); this.lampen.push({ x, y: w.boden + l.y, z, farbe: l.farbe }); }
      for (const p of L) {
        const q = KATALOG[p.id]; if (q.flach || q.klein || q.wand) continue;
        const [a, b, c, e] = kasten(p), [x0, z0] = lokalGA(w.s, a, c), [x1, z1] = lokalGA(w.s, b, e);
        const box = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0: w.boden + p.y, y1: w.boden + p.y + q.h, art: 'holz', deckung: true, ...(w.keller && { unter: true }) };
        K.push(box); d.raum.dazu(box);
      }
    }
  }
  // the nearest placed lamps light their room (raumlicht.js); the weak levels take half as many
  _leuchte() {
    const k = this.o.d.spieler.k, weit = (l) => (l.x - k.x) ** 2 + (l.y - k.y) ** 2 + (l.z - k.z) ** 2, st = this.o.d.spiel.stufe;
    const L = this.lampen.slice().sort((a, b) => weit(a) - weit(b)).slice(0, st === 'niedrig' || st === 'kartoffel' ? EIGENE_LAMPEN / 2 : EIGENE_LAMPEN);
    L.forEach((l, i) => { LAMPEN_EIGEN.ort.value.set([l.x, l.y, l.z], i * 3); LAMPEN_EIGEN.farbe.value.set(l.farbe, i * 3); });
    LAMPEN_EIGEN.n.value = L.length;
  }
  _neu() { this.o.handel.sichere(); this.zeichne(); this.stand = ''; }

  ein() { const id = this.hier(); if (!id) return; this.id = id; this.o.d.eingabe.bau = true; this.o.d.eingabe.feuer = false; this.stand = ''; this.katalog(); }
  aus() {
    if (!this.id) return;
    const alt = this.hand?.alt; this._leer(); this.id = null; this.verlauf = new Verlauf(); this.o.d.eingabe.bau = false;
    if (alt) this.zeichne();   // what was being moved stays where it was
    this.stand = '';
  }
  _leer() { this.hand = null; if (this.geist) { this.geist.removeFromParent(); this.geist.geometry.dispose(); this.geist.material.dispose(); this.geist = null; } }
  _nimm(p, alt = null) {
    this._leer(); this.hand = { ...p, alt };
    this.geist = bauGeist(p.id, p.f); this.o.bild.g.add(this.geist); this.zeichne(); this.stand = '';
  }

  katalog() { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.W.seite = 'moebel'; this.zeigeKatalog(); }
  zeigeKatalog() {
    const s = this.s, K = (o, w, titel, unter, aus) => `<button data-o="${o}" data-w="${w}"${aus ? ' disabled' : ''}><span><b>${titel}</b><small>${unter}</small></span></button>`;
    const liste = (klein) => Object.entries(KATALOG).filter(([, q]) => !q.laden && !!(q.klein || q.wand || q.flach) === klein).map(([i, q]) => K('w-m-neu', i, `${q.name} · ${q.preis} ₵`, q.klein ? 'Goes on tables and shelves' : q.wand ? 'Hangs on the wall' : q.flach ? 'Lies on the floor' : 'Stands on the floor', s.bar + s.konto < q.preis)).join('');
    const lager = (s.moebel || []).map((p, i) => (p.o === null ? K('w-m-lager', i, KATALOG[p.id].name, 'Yours: place it here') : '')).join('');
    const R = Object.entries(ARBEITEN[this.id] || {});
    const arbeit = R.map(([i, q]) => (fertig(s, this.id, i) ? '' : K('w-m-reno', i, `${q.name} · ${q.preis} ₵`, q.text, s.bar + s.konto < q.preis))).join('');
    const funde = R.map(([i, q]) => (q.fund && fertig(s, this.id, i) ? `<p><b>${q.fund[0]}</b><br><small>${q.fund[1]}</small></p>` : '')).join('');
    const renovieren = R.length ? `<section><h3>Renovate</h3>${arbeit || '<p>Everything is done. It looks like a home.</p>'}${funde ? `<h3>Found here</h3>${funde}` : ''}</section>` : '';
    this.o.karte._seite('handel', 'Decorate', `Cash ${s.bar} ₵ · Account ${s.konto} ₵ · ${this.liste(this.id).length} of ${HOECHSTENS} placed`,
      `<div class="spalten">${lager ? `<section><h3>In storage</h3>${lager}</section>` : ''}${renovieren}<section><h3>Furniture</h3><p>Basics from NEST Home, set straight into the room. Bedroom and kitchen: the NEST HOME app on your phone (J). Used pieces: RESTWERT. Designer pieces: FORMA. Both on Station Street. Plants and garden: GREENHOUSE on Orange Street. Electronics and light: VOLT on Grand Avenue. Workbenches and shelving: IRONWORKS on Orange Street. Comics and collectibles: Pixel & Pappe on Water Street.</p>${liste(false)}</section><section><h3>Small things</h3>${liste(true)}</section>${lager ? '' : '<section><h3>In storage</h3><p>Nothing. What you put away waits here, for any of your homes.</p></section>'}</div>`);
  }
  wahl(a, v) {
    if (!this.id) return;
    if (a === 'w-m-reno') { this.W.renoviere(this.id, v); this.zeigeKatalog(); }
    else if (a === 'w-m-neu' && KATALOG[v]) { this.o.schliesse(); this._nimm({ id: v, f: 0, o: this.id, x: 0, y: 0, z: 0, g: this._zuMir() }); }
    else if (a === 'w-m-lager') { const p = this.s.moebel?.[+v]; if (p && p.o === null) { this.o.schliesse(); this._nimm({ ...p, g: this._zuMir() }, p); } }
  }

  // eye and view of the player in the frame of the flat
  _blick() {
    const w = WOHNUNGEN[this.id], { a, dx, dz, nx, nz } = w.s, K = this.o.bild.kamera || this.o.d.kamera || this.o.d.spiel.kamera;
    const R = (this.richtung ||= K.position.clone()); K.getWorldDirection(R);
    const u = K.position.x - a[0], v = K.position.z - a[1];
    return { x: u * dx + v * dz, z: u * nx + v * nz, y: K.position.y - w.boden, rx: R.x * dx + R.z * dz, rz: R.x * nx + R.z * nz, ry: R.y };
  }
  _zuMir() { const b = this._blick(); return Math.round(Math.atan2(-b.rx, -b.rz) / DREH) * DREH; }
  // where the eyes rest: the wall for what hangs, a table top for small things, else the floor
  _ziel(p) {
    const w = WOHNUNGEN[this.id], q = KATALOG[p.id], b = this._blick(), y0 = etage(w, this.o.d.spieler.k.y - w.boden), flach = Math.hypot(b.rx, b.rz) || 1;
    const bei = (t) => ({ x: b.x + b.rx * t, z: b.z + b.rz * t, y: b.y + b.ry * t });
    if (q.wand) {
      const [x0, x1, z0, z1] = w.raum, t = Math.min(...[[b.rx, b.x, x0, x1], [b.rz, b.z, z0, z1]].map(([r, o, lo, hi]) => (Math.abs(r) < 1e-4 ? Infinity : ((r > 0 ? hi : lo) - o) / r)));
      const z = bei(Math.max(0.3, Math.min(t, 8))); return { x: z.x, z: z.z, y: Math.max(y0, Math.min(y0 + deckeDer(w, y0), z.y - q.h / 2)), y0 };
    }
    const hoehen = q.klein ? [...new Set(traeger(w, this.liste(this.id), y0).map((k) => k[4]))].sort((a, c) => c - a) : [];
    for (const h of [...hoehen, 0]) {
      if (b.ry > -0.05) break;
      const t = (y0 + h - b.y) / b.ry; if (t <= 0 || t * flach > WEIT) continue;
      const z = bei(t); if (!h || traeger(w, this.liste(this.id), y0).some((k) => k[4] === h && z.x > k[0] && z.x < k[1] && z.z > k[2] && z.z < k[3])) return { x: z.x, z: z.z, y: y0, y0 };
    }
    const z = bei(2.2 / flach); return { x: z.x, z: z.z, y: y0, y0 };
  }

  // F or left click: put down what is in hand, or take up what one looks at
  _setze(platz) {
    const s = this.s, H = this.hand, klang = this.o.d.klang, hin = (t) => this.o.d.anzeige.hinweis(t, 2);
    if (!H) return this._greife();
    if (!platz.ok) return hin(this.liste(this.id).length >= HOECHSTENS ? 'This home is full' : 'No room for it here');
    const { alt } = H, neu = { id: H.id, f: H.f, o: this.id, x: platz.x, y: platz.y, z: platz.z, g: platz.g };
    if (!alt && s.bar + s.konto < KATALOG[H.id].preis) return hin('Not enough money');
    this.verlauf.merke(s, () => {
      s.moebel ||= [];
      if (alt) s.moebel[s.moebel.indexOf(alt)] = neu; else { zahle(s, KATALOG[neu.id].preis, KATALOG[neu.id].name); s.moebel.push(neu); }
    });
    this._leer(); this.o.toene.holz(); this._neu();
  }
  _greife() {
    const w = WOHNUNGEN[this.id], L = this.liste(this.id), y0 = etage(w, this.o.d.spieler.k.y - w.boden), b = this._blick();
    // the first placed piece along the view
    let best = null, nah = WEIT + 1;
    for (const p of L.filter((q) => etage(w, q.y) === y0)) {
      const q = KATALOG[p.id], [x0, x1, z0, z1] = kasten(p);
      let a = 0, e = nah;
      for (const [o, r, lo, hi] of [[b.x, b.rx, x0 - 0.05, x1 + 0.05], [b.y, b.ry, p.y - 0.05, p.y + q.h + 0.05], [b.z, b.rz, z0 - 0.05, z1 + 0.05]]) {
        const s = (lo - o) / (r || 1e-9), t = (hi - o) / (r || 1e-9); a = Math.max(a, Math.min(s, t)); e = Math.min(e, Math.max(s, t));
      }
      if (a <= e && a < nah) { nah = a; best = p; }
    }
    if (best) { this._nimm(best, best); this.o.toene.holz(); }
  }
  _weg() {
    const alt = this.hand?.alt; if (!this.hand) return;
    if (alt) { this.verlauf.merke(this.s, () => { this.s.moebel[this.s.moebel.indexOf(alt)] = { ...alt, o: null }; }); this.o.d.anzeige.hinweis('Put away. It waits in storage', 2); }
    this._leer(); this._neu();
  }

  schritt() {
    this._leuchte();
    const d = this.o.d, e = d.eingabe, hier = this.hier();
    if (!this.id) {
      if (hier && this.gesagt !== hier) d.anzeige.hinweis(e.touch ? 'Tap DECORATE to set up and renovate your place' : 'Press X to decorate and renovate', 3);
      this.gesagt = hier;
      if (e.war('einrichten') && hier) this.ein();
      this._leisteZeigen(hier); return;
    }
    if (hier !== this.id || d.lauf.tot || e.war('einrichten')) { this.aus(); this._leisteZeigen(hier); return; }
    if (e.war('katalog')) { this.katalog(); return; }
    if (e.war('raster')) { this.raster = !this.raster; this.stand = ''; }
    for (const [taste, tu] of [['undo', 'undo'], ['redo', 'redo']]) if (e.war(taste)) { this._leer(); if (this.verlauf[tu](this.s)) this.o.toene.holz(); this._neu(); }
    let platz = null;
    const H = this.hand;
    if (H) {
      if (e.war('farbe')) { H.f = (H.f + 1) % KATALOG[H.id].farben.length; const f = H.f, alt = H.alt; this._leer(); this.hand = { ...H, f, alt }; this.geist = bauGeist(H.id, f); this.o.bild.g.add(this.geist); }
      if (e.war('dreh+')) this.hand.g += DREH;
      if (e.war('dreh-')) this.hand.g -= DREH;
      const w = WOHNUNGEN[this.id], z = this._ziel(this.hand);
      platz = stellPlatz(w, this.liste(this.id).filter((p) => p !== this.hand.alt), { ...this.hand, x: z.x, y: z.y, z: z.z }, z.y0, this.raster);
      // not into one's own legs
      const k = d.spieler.k, { a, dx, dz, nx, nz } = w.s, u = k.x - a[0], v = k.z - a[1], px = u * dx + v * dz, pz = u * nx + v * nz, [x0, x1, z0, z1] = kasten(platz), q = KATALOG[platz.id];
      if (!q.flach && !q.klein && !q.wand && px > x0 - k.r && px < x1 + k.r && pz > z0 - k.r && pz < z1 + k.r) platz.ok = false;
      const [gx, gz] = lokalGA(w.s, platz.x, platz.z); this.geist.position.set(gx, w.boden + platz.y, gz); this.geist.rotation.y = w.s.w + platz.g; this.geist.material.color.set(platz.ok ? 0x6dffa0 : 0xff5a5a);
    }
    if (e.war('weg')) this._weg();
    else if (e.war('setze')) this._setze(platz);
    this._leisteZeigen(hier);
  }

  _leisteZeigen(hier) {
    const t = this.o.d.eingabe.touch, H = this.hand;
    const stand = this.id ? `an|${H ? H.id + !!H.alt : ''}|${this.raster}` : hier && t ? 'knopf' : '';
    if (stand === this.stand && this.leiste.hidden === !stand) return;
    this.stand = stand; this.leiste.hidden = !stand;
    const K = (k, taste, text) => `<span data-knopf="${k}" style="${FELD}">${t ? '' : `<b>${taste}</b> `}${text}</span>`;
    this.leiste.innerHTML = !this.id ? (stand ? K('einrichten', 'X', 'DECORATE') : '')
      : (H ? `<span style="${FELD};background:#c4522ccc">${KATALOG[H.id].name}${H.alt ? '' : ` · ${KATALOG[H.id].preis} ₵`}</span>${K('setze', 'F / click', 'Place')}${K('dreh+', 'R / wheel', 'Turn')}${K('farbe', 'C', 'Colour')}${K('weg', 'Right click', H.alt ? 'Put away' : 'Cancel')}`
        : K('setze', 'F / click', 'Take up a piece')) + K('katalog', 'E', 'Catalog') + K('raster', 'G', `Grid ${this.raster ? 'on' : 'off'}`) + K('undo', 'Z', 'Undo') + K('redo', 'Y', 'Redo') + K('einrichten', 'X', 'Done');
  }
}
