// SECOND ALARM in the game: the radio post in front of Fire Station 9, its page, the marker, what burns and lies at the scene,
// the handles of each stage, the axe, the pay, the thanks of a rescued shop owner. Only in the free city; a mission drops the call. Rules in secondalarm.js.
import * as THREE from 'three';
import { SecondAlarm, POSTEN, HIEBE } from './secondalarm.js';
import { Feuer } from './feuer.js';
import { Lastuebergabe } from './rettung.js';
import { maltafel } from './offenbild.js';
import { einTier } from './stadt_vierbeiner.js';
import { tierLaut } from './tierklang.js';
import { einsatzLaut } from './secondalarmklang.js';

const SPEICHER = 'secondalarm', NAH = 2.4, G = 'wehrruf';
const c = (n) => `${n} ₵`;
const liesJson = (t) => { try { return JSON.parse(t) || {}; } catch { return {}; } };

export class SecondAlarmspiel extends SecondAlarm {
  // o: the open world (offenspiel.js)
  constructor(o) { super(liesJson(o.d.merk.hol(SPEICHER))); this.o = o; this.post = null; this.szene = null; this.griffeJetzt = []; this.brand = []; this.kabel = this.hund = null; this.uhr = {}; this.zielAn = false; }
  zeichen() {
    const q = this.lauf, ort = q ? q.e.ort : POSTEN;
    return [{ id: q ? 'wehrruf' : 'wehrfunk', art: q ? 'rettung' : 'neben', x: ort[0], z: ort[1], name: q ? `Second Alarm: ${q.e.titel}` : 'Volunteer fire radio', zustand: q ? 'aktiv' : 'verfuegbar', ziel: this.o.zielZeichen === (q ? 'wehrruf' : 'wehrfunk') }];
  }
  schilder(ort) {
    const z = this.zeichen()[0], l = Math.hypot(ort[0] - z.x, ort[1] - z.z);
    if (l > (this.lauf ? 8 : 4) && l < (this.lauf ? 400 : 30)) this.o.bild.schild(z.id, z.art, null, z.x, z.z, 3.2);
  }
  // the [F] prompt at the post, or null
  nah(k) {
    if (Math.hypot(k.x - POSTEN[0], k.z - POSTEN[1]) >= NAH || Math.abs(k.y - this.o.boden(...POSTEN)) >= 2.5) return null;
    return { text: 'Volunteer fire radio', tu: () => { this.o._halt(true); this._seite(); } };
  }
  _seite() {
    const b = this.bewertung(), knopf = (o, titel, unter) => `<button data-o="${o}"><span><b>${titel}</b><small>${unter}</small></span></button>`;
    const e = this.angebot(), nein = this._nein();
    const innen = this.lauf ? knopf('f-lass', 'Stand down', `${this.lauf.e.titel} · nothing is paid`)
      : !e ? '<p>Static. Nothing on the air right now.</p>' : nein ? `<p>${nein}</p>`
      : `<p>${e.funk}</p>${knopf('f-nimm', `Respond: ${e.titel}`, `${c(e.grund)} – ${c(Math.min(350, e.grund + 90))} · ${e.soll} s for five stars`)}`;
    this.o.karte._seite('secondalarm', 'Second Alarm', b ? `Your rating ★ ${b.toFixed(1)} · ${this.n} calls` : 'Volunteers wanted. Your first call waits.', `<div class="spalten"><section style="grid-column:1/-1;max-width:460px"><h3>Radio</h3>${innen}</section></div>`);
  }
  _nein() {
    const o = this.o;
    return o.alarm.stufe ? 'Not with AEGIS on your heels.' : o.rennen ? 'Finish the race first.' : o.dash.lauf ? 'Finish your delivery first.' : o.unterwelt?.lauf ? 'Finish the other job first.' : o.ein.jetzt?.da ? 'Finish what you started first.' : o.raubzug?.stufe === 'drin' ? 'Not in the middle of a heist.' : null;
  }
  wahl(a) {
    if (a === 'f-lass') { this.lass(); this._raeume(); this._seite(); return; }
    if (this._nein()) return this._seite();
    const q = this.nimm(); if (!q) return;
    const o = this.o; o.schliesse(); if (!o.ein.jetzt?.da) o.ein.ende(); o.zielZeichen = 'wehrruf'; o.marke = null; o.d.klang.marker(true);
    o.d.anzeige.rede('Dispatch', q.e.funk, 4.5);
  }
  // what stands at the scene from the start: cars, rubble, fire, a neighbour
  _baue() {
    const q = this.lauf, e = q.e, B = this.o.bild, d = this.o.d;
    this._raeume();
    for (const [x, z, g] of e.autos || []) B.auto(x, z, g, G, '#8a3f4a');
    for (const [x, z, gross] of e.truemmer || []) B.truemmer(x, z, G, gross);
    this.brand = (e.feuer || []).map(([x, z, gross, hoch]) => {
      const y = this.o.boden(x, z), f = new Feuer(B.g, { stufe: d.spiel.stufe, boden: y, staerke: gross, orte: [{ x, y: y + (hoch ?? (e.autos ? 0.9 : 0.1)), z, r: 0.55, ab: 0 }] });
      const ding = B._dazu(new THREE.Group(), (_, dt) => { f.stufe = d.spiel.stufe; f.schritt(dt, B.kamera, B.wirkung); }, G); ding.ende = () => f.weg();
      return { x, z, gross, f };
    });
    if (e.nachbar) B.steht(B.mensch(...e.nachbar, 3, { gruppe: G }));
    if (e.kabel) this._kabel(...e.kabel);
    if (e.hund) this._hund(...e.hund);
    this.uhr = {};
    this.szene = B._dazu(new THREE.Group(), null, G);   // gone when a mission or a new run clears the figures
    this._stelle();
  }
  // the handles of the current stage
  _stelle() {
    const o = this.o; o.griffe.weg(G);
    // a change of hero sets the same stage again: take the old figures along, or they stand there twice
    for (const h of this.griffeJetzt) { const d = !h.fertig && o.bild.zu.get(h.id); if (d) { o.bild.weg(d); o.bild.zu.delete(h.id); } }
    this.griffeJetzt = this.aufgaben().filter((a) => !this.lauf.fertig.has(a.i)).map((a) => {
      const funke = o.d.spiel.heldId === 'funke', hitze = funke && a.was === 'feuer';
      const h = o.griffe.dazu(a.was, a.x, a.z, { gruppe: G, knopf: hitze ? 'Take the heat' : funke && a.art === 'axt' ? `${a.knopf} (or use the axe)` : a.knopf, dauer: hitze ? 0.9 : a.art === 'eins' ? 1.2 : undefined });
      Object.assign(h, { nr: a.i, art: a.art, hiebe: 0 });
      if (a.was === 'truemmer' || a.was === 'mensch' || a.was === 'kasten') o.bild.handgriff(h);
      if (a.art === 'balken') h.last = new Lastuebergabe();
      return h;
    });
    // Chalk can paint the way out before the people walk it: better pay
    if (o.d.spiel.heldId === 'chalk' && !this.lauf.markiert && this.griffeJetzt.some((h) => h.was === 'mensch')) {
      const [x, z] = this.lauf.e.ort, m = o.griffe.dazu('nimm', x + 2.5, z + 2.5, { gruppe: G, knopf: 'Chalk the way out', dauer: 1.2 }); m.marke = true; this.griffeJetzt.push(m);
    }
    this.held = o.d.spiel.heldId;
  }
  // a handle of group 'wehrruf' was held to the end (or chopped)
  getan(h) {
    const o = this.o, q = this.lauf; if (!q) return;
    if (h.marke) { this.markiere(); o.d.anzeige.hinweis('Way out marked', 2); return this._pfeil(h); }
    if (h.last && !this._balken(h)) return;
    if (h.was === 'mensch') o.bild.fertig(h, o._zuflucht([h.x, h.z])); else if (h.was === 'truemmer') { o.bild.fertig(h); o.d.klang.blech(0.5, true); }
    else if (h.was === 'kasten') { o.bild.fertig(h); o.d.klang.marker(false); if (this.kabel) this.kabel.strom = false; }
    if (h.art === 'kabel' && this.kabel) { o.bild.weg(this.kabel.d); this.kabel = null; }
    if (h.art === 'hund' && this.hund) { this.hund.frei = true; tierLaut(o.d.klang, { art: 'bellen', x: this.hund.m.position.x, z: this.hund.m.position.z, hoch: 1.6 }, o.d.spieler.k); }
    const brand = h.was === 'feuer' && this.brand.reduce((a, b) => (!a || Math.hypot(b.x - h.x, b.z - h.z) < Math.hypot(a.x - h.x, a.z - h.z) ? b : a), null);
    if (brand) { brand.aus = true; brand.f.setStaerke(0); }
    const was = super.getan(h.nr);
    if (was === 'leer') o.d.anzeige.hinweis('Not here', 1.6);
    else if (was === 'stufe') { if (q.fund && q.e.stufen[q.stufe][0][0] === 'mensch') o.d.anzeige.rede('Dispatch', 'That is him. Easy, he is frozen through.', 3); this._stelle(); }
    else if (was === 'ende') this._ende();
  }
  // the beam: take it, then knock twice (rettung.js) → true once handed over
  _balken(h) {
    const was = h.last.druecke();
    if (was !== 'uebergeben') {
      h.fertig = false; h.stand = 0; h.knopf = `Knock on the beam (${h.last.klopfer + 1}/2)`; h.dauer = 0.35;
      this.o.d.klang.blech(0.3, false); this.o.d.spieler.beben = Math.max(this.o.d.spieler.beben, 0.3);
      if (was === 'greifen') this.o.d.anzeige.rede('Firefighter', 'I have the other end. Knock twice when you have it.', 3.2);
      return false;
    }
    this.o.d.klang.blech(0.5, false); return true;
  }
  // the torn power line: from under the track deck down onto the pavement, spitting until the power is cut
  _kabel(x, z) {
    const B = this.o.bild, y = this.o.boden(x, z), punkte = [[x + 1.4, 6.3, z - 0.6], [x + 0.5, 2.6, z], [x, 0.08, z + 0.2], [x - 1.1, 0.08, z - 0.3], [x - 1.6, 0.08, z + 0.6]].map(([a, h, b]) => new THREE.Vector3(a, y + h, b));
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte), 48, 0.05, 6), new THREE.MeshStandardMaterial({ color: '#1b1b22', roughness: 0.5 })));
    const blitz = new THREE.Mesh(new THREE.TetrahedronGeometry(0.22), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 2.4, 4) })); blitz.position.copy(punkte[4]); g.add(blitz);
    const k = this.kabel = { strom: true, x, z };
    k.d = B._dazu(g, (q, dt) => {
      q.t += dt; blitz.visible = k.strom && Math.sin(q.t * 31) + Math.sin(q.t * 13) > 0.4; blitz.rotation.set(q.t * 9, q.t * 7, 0);
      if (k.strom && (k.funke = (k.funke || 0) - dt) <= 0) { k.funke = 0.5 + Math.random() * 0.7; this.o.d.funken(punkte[4].x, y + 0.15, punkte[4].z); }
    }, G); k.d.eigen = true;
  }
  // the dog sits between the rubble; once coaxed out it trots to its owner and sits down there
  _hund(x, z) {
    const m = einTier('terrier'), h = this.hund = { m, frei: false }, [zx, zz] = this.lauf.e.nachbar; let t = 0;
    this.o.bild.ort(m, x, z, 0);
    this.o.bild._dazu(m, (_, dt) => {
      t += dt; const dx = zx + 0.7 - m.position.x, dz = zz - 0.4 - m.position.z, l = Math.hypot(dx, dz);
      if (!h.frei || l < 0.15) { m.userData.gang(t * 6, 0, h.frei ? 1 : 0.15, 1); return; }
      const s = Math.min(l, 2.4 * dt); m.position.x += dx / l * s; m.position.z += dz / l * s; m.position.y = this.o.boden(m.position.x, m.position.z); m.rotation.y = Math.atan2(dx, dz); m.userData.gang(t * 12, 0.55, 1);
    }, G);
  }
  // what one hears at the scene, from where one stands: fire, knocking, the live wire, the dog
  _ton(dt) {
    const q = this.lauf, o = this.o, K = o.d.klang, k = o.d.spieler.k, ort = (x, z) => Math.hypot(x - k.x, z - k.z);
    const alle = (name, sek, fn) => { if ((this.uhr[name] = (this.uhr[name] ?? 0) - dt) <= 0) { this.uhr[name] = sek; fn(); } };
    if (q.e.knall && !this.uhr.knall && ort(...q.e.ort) < 60) { this.uhr.knall = 1; K.explosion(ort(...q.e.ort), 0.8); }
    for (const b of this.brand) if (!b.aus) alle(`f${b.x}`, 0.4 + Math.random() * 0.3, () => einsatzLaut(K, 'feuer', ort(b.x, b.z)));
    if (this.griffeJetzt.some((h) => h.last || (q.e.id === 'einsturz' && h.was !== 'mensch'))) alle('klopfen', 4, () => einsatzLaut(K, 'klopfen', ort(...q.e.ort)));
    if (this.kabel?.strom) alle('strom', 0.9, () => einsatzLaut(K, 'strom', ort(this.kabel.x, this.kabel.z)));
    if (this.hund && !this.hund.frei) alle('hund', 5, () => tierLaut(K, { art: 'bellen', x: this.hund.m.position.x, z: this.hund.m.position.z, hoch: 1.6 }, k));
  }
  // an axe blow (main.js → offenspiel.hieb)
  hieb(k, gier, schwer) {
    for (const h of this.griffeJetzt) {
      if (h.art !== 'axt' || h.fertig) continue;
      const dx = h.x - k.x, dz = h.z - k.z, l = Math.hypot(dx, dz) || 1;
      if (l > 3 || (dx * -Math.sin(gier) + dz * -Math.cos(gier)) / l < 0.5) continue;
      h.hiebe += schwer ? 2 : 1; h.stand = Math.min(1, h.hiebe / HIEBE); this.o.bild.stand(h);
      this.o.d.funken(h.x, this.o.boden(h.x, h.z) + 0.8, h.z); this.o.d.klang.blech(0.15, false); this.o.d.spieler.beben = Math.max(this.o.d.spieler.beben, 0.35);
      if (h.hiebe >= HIEBE) { h.fertig = true; this.getan(h); }
      return;
    }
  }
  // Chalk's arrow on the pavement
  _pfeil(h) {
    const t = maltafel(128, 256, (x) => { x.strokeStyle = '#ffd23a'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 236); x.lineTo(64, 40); x.moveTo(24, 90); x.lineTo(64, 30); x.lineTo(104, 90); x.stroke(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2;
    const g = new THREE.Group(); g.add(m); this.o.bild.ort(g, h.x, h.z, 0.8, 0.04); this.o.bild._dazu(g, null, G).eigen = true;
    this.griffeJetzt = this.griffeJetzt.filter((q) => q !== h);
  }
  _ende() {
    const r = this.zahle(), o = this.o, d = o.d; if (!r) return;
    d.merk.setz(SPEICHER, JSON.stringify(this.stand()));
    o.griffe.weg(G); this.griffeJetzt = []; this.brand = []; this.szene = null; if (/^wehr/.test(o.zielZeichen || '')) o.zielZeichen = null;
    d.anzeige.rede('Dispatch', r.sterne === 5 ? 'Fast and clean. Station 9 owes you one.' : 'Everybody is out. Good work.', 3.6);
    if (r.dank) o._spaeter(13, () => d.anzeige.rede(r.dank.wer, r.dank.jetzt, 4.5));
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `wehr_${this.n}`, ort: d.spieler.k, daten: { lohn: r.lohn, lohnNach: 2.5, vertrauen: { v: r.e.viertel, n: 5, nach: 6 } } });
    o._spaeter(4.2, () => d.anzeige.hinweis(`Second Alarm ★ ${r.sterne}.0`, 2.6));
    // a personal present from the street, every third call
    if (this.n % 3 === 0) { o.handel.s.tasche.kaffee = (o.handel.s.tasche.kaffee || 0) + 1; o.handel.sichere(); o._spaeter(9, () => d.anzeige.hinweis('A neighbor pressed a coffee into your hand', 3)); }
    o._spaeter(30, () => { if (!this.lauf) this._raeume(); });
    d.klang.geschafft(); o.sichere();
  }
  _raeume() { this.o.griffe.weg(G); this.o.bild.raeume(G); this.szene = null; this.griffeJetzt = []; this.brand = []; this.kabel = this.hund = null; if (this.o.zielZeichen === 'wehrruf') this.o.zielZeichen = null; }
  // a mission starts or the player fell: the call is gone
  weg() { if (!this.lauf && !this.griffeJetzt.length) return; this.lass(); this._raeume(); if (this.zielAn) { this.zielAn = false; this.o.d.anzeige.ziel(''); } }
  // the post: a painted board on a pole with the radio under it
  _post() {
    const g = new THREE.Group(), stoff = (f) => new THREE.MeshStandardMaterial({ color: f, roughness: 0.6 }), kiste = (b, h, t, f, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), stoff(f)); m.position.y = y; m.castShadow = true; g.add(m); return m; };
    kiste(0.09, 1.9, 0.09, '#22314f', 0.95); kiste(0.5, 0.34, 0.24, '#b7332b', 1.15); kiste(0.3, 0.1, 0.02, '#1b1b22', 1.18).position.z = 0.13; kiste(0.02, 0.4, 0.02, '#c9ced6', 1.52).position.x = 0.18; kiste(0.94, 0.5, 0.07, '#b7332b', 2.05);
    const t = maltafel(384, 200, (x, w, h) => { x.fillStyle = '#b7332b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff0d2'; x.textAlign = 'center'; x.font = 'italic 900 68px sans-serif'; x.fillText('SECOND', w / 2, 78); x.fillText('ALARM', w / 2, 140); x.font = '900 28px sans-serif'; x.fillText('VOLUNTEERS', w / 2, 180); });
    for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.46), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 2.05, s * 0.04); if (s < 0) m.rotation.y = Math.PI; g.add(m); }
    const B = this.o.bild; B.ort(g, POSTEN[0], POSTEN[1], 0); return B._dazu(g, null, 'wehrfunk');
  }
  // only while the city is free
  schritt(dt, ort) {
    const B = this.o.bild, was = super.schritt(dt, ort);
    if (!this.post || !B.dinge.includes(this.post)) this.post = this._post();   // a mission or a new run clears the figures
    if (was === 'weg') { this._raeume(); this.o.d.anzeige.hinweis('The engine company took over that call', 3); }
    const q = this.lauf;
    if (!q) { if (this.zielAn) { this.zielAn = false; this.o.d.anzeige.ziel(''); } return; }
    if (!this.szene || !B.dinge.includes(this.szene)) this._baue(); else if (this.held !== this.o.d.spiel.heldId) this._stelle();
    this._ton(dt);
    // the flames shrink while the handle is held
    for (const h of this.griffeJetzt) if (h.was === 'feuer') for (const b of this.brand) if (!b.aus && Math.hypot(b.x - h.x, b.z - h.z) < 3) b.f.setStaerke(b.gross * (1 - 0.85 * h.stand));
    this.o.d.anzeige.ziel(`${q.e.titel} – ${q.da ? this.griffeJetzt.find((h) => !h.fertig && !h.marke)?.knopf.replace(/ \(.*/, '') || '' : 'get there'} · ${Math.floor(q.zeit)} s`); this.zielAn = true;
  }
}
