// STATION 9 – DIE KAPSEL in the game: the open world (offenspiel.js) with a story of its own. The mission data is in station9.js, the
// pictures are in station9bild.js; the campaign machine asks szeneAn / szene what happens in a step of type 'szene'. What a step
// needs it builds itself (_hol), so a fall or a loaded game can start at any step.
import { LOHN } from './geld.js';
import { Handel } from './handel.js';
import * as THREE from 'three';
import { Offenspiel } from './offenspiel.js';
import { OffeneWelt, Handgriffe, Alarm, Einsaetze } from './offenwelt.js';
import { Kampagne } from './kampagne.js';
import { MISSIONEN, REIHE, EINSTIEG, SPEICHER9, ORT, DACH, DACH_HOEHE, WOHN_HOEHE, RED_HOEHE, BEN_DACH, DIALOG, STUHL, NACHREDE, leer9, lies9, naechste, Jagd, Wahrnehmung } from './station9.js';
import * as B9 from './station9bild.js';
import { regung, geste, halte, blick, hand, zwischen, HALTUNG } from './station9regung.js';
import { erwacht } from './stadt_erwacht.js';
import { erwache, erwachtReden } from './stadt_erwacht_bild.js';
import { UNFALL } from './unfallplan.js';
import { ave } from './stadt_grandavenue.js';

const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), weich = B9.weich;
const klemm = (x) => Math.max(0, Math.min(1, x));
const zu = (von, nach) => Math.atan2(nach[0] - von[0], nach[1] - von[1]);   // figures look along +z
const blickt = (von, nach) => Math.atan2(von[0] - nach[0], von[1] - nach[1]);   // the player looks along -z
const _hand = new THREE.Vector3();

export class Welt9 extends OffeneWelt {
  get phase() { return 'ruhe'; }
  get offen() { return false; }   // no patrols and no events: the story has its own
  naechstes() { const id = this.s.aktiv || naechste(this.s); return id ? { ...MISSIONEN[id], nr: MISSIONEN[id].nummer, art: 'haupt', wer: 'ruiz' } : null; }
  zustand(m) { return this.s.aktiv === m.id ? this.s.sicher ? 'checkpoint' : 'aktiv' : this.fertig(m.id) ? 'fertig' : 'verfuegbar'; }
  zeichen() {
    const id = !this.s.aktiv && naechste(this.s); if (!id) return [];
    const [x, z] = EINSTIEG[id], m = MISSIONEN[id];
    return [{ id, art: 'haupt', x, z, name: m.titel, zustand: 'verfuegbar', wer: 'ruiz', d: { ...m, ort: [x, z] } }];
  }
  entdecke() { return []; }
  sammle() { return null; }
  starte(id) { if (!MISSIONEN[id]) return false; if (this.s.aktiv !== id) { this.s.aktiv = id; this.s.sicher = null; } return true; }
  beende(id) { this.s.fertig[id] = (this.s.fertig[id] || 0) + 1; this.verlasse(); return { erst: true, neu: [], vertrauen: null }; }
}

export class Station9 extends Offenspiel {
  get story() { return true; }
  static info(json) { const s = lies9(json), id = s.aktiv || naechste(s); return id ? `Mission ${MISSIONEN[id].nummer}: ${MISSIONEN[id].titel}` : 'Die Geschichte ist erzählt'; }

  beginne({ neu = false } = {}) {
    const d = this.d; if (neu) d.merk.setz(SPEICHER9, ''); const s = neu ? leer9() : lies9(d.merk.hol(SPEICHER9)); this.w = new Welt9(s); this.an = true;
    this.handel = new Handel(this); this._verbinde();
    Object.assign(this, { alarm: new Alarm(), griffe: new Handgriffe(), ein: new Einsaetze(), leine: { neu() {}, schritt: () => 'gut' }, rennen: null, marke: null, tempo: 1, uhr: 0, langsam: 0, sag: 30, radio: [], patrouille: 1e9, sichtUhr: 0, sicherHier: null, fUhr: 0, spaeter: [], viertel: null, himmel: null, rad: null, warten: null, wehr: [], P: [], cache: {}, duo: null, partner: null, tempoF: 1, tabAlt: false });
    this.bild.raeume(null); for (const g of ['ruiz', 'halle', 'leute', 'dank', 'mission', 'dauer', 'dauer9', 'einsatz', 'heldszene', 'rennen', 'nach', 'drinnen']) this.bild.raeume(g); for (const q of [...this.bild.dinge]) this.bild.weg(q);
    document.body.classList.add('offen'); this.karte.zu();
    if (d.spiel.heldId !== s.held) d.waehleHeld(s.held === 'chalk' ? 'chalk' : 'funke'); d.setzeZeit(s.zeit);
    if (s.ort) d.spieler.setzeOrt(s.ort[0], s.ort[1], s.ort[3] || 0, (s.ort[2] || 0) + 0.3); else d.spieler.setzeOrt(ORT.wand[0], ORT.wand[1], Math.PI, 0.4);
    this._stadt(); d.lauf.waffen = 'alle'; d.verkehr.fuellen();
    if (!d.helden.held_ori || !(d.helden.held_chalk || {}).haut) Promise.all(['ori', 'chalk'].map((n) => d.hole(n))).catch(() => {});
    const id = s.aktiv || (naechste(s) === 's9_1' ? 's9_1' : null);
    if (id) this.starteMission(id); else this._frei(true);
    this.sichere();
  }
  sichere() { const s = this.w.s, k = this.d.spieler.k; if (this.art() && k.boden && !this.duo) s.ort = [+k.x.toFixed(1), +k.z.toFixed(1), +k.y.toFixed(1), +this.d.spieler.gier.toFixed(2)]; s.held = this.d.spiel.heldId; this.d.merk.setz(SPEICHER9, JSON.stringify(s)); }
  schluss() { this._leeren(); super.schluss(); }
  himmelsphase() { return this.himmel || 'prolog'; }

  // ---------- what stays in the city after each mission
  _stadt() {
    const B = this.bild, s = this.w.s, f = (id) => !!s.fertig[id]; B.g.visible = true; this.wehr = []; for (const g of ['ruiz', 'halle', 'leute', 'dauer9']) B.raeume(g); this.ruizDrin = false; this.ruizOrt = null; this.ruiz = null;
    const M = this.w.s.aktiv;
    if (!M) { const r = this._figur('ruiz', ORT.schreibtisch[0] - 1, ORT.schreibtisch[1] - 0.6, { gruppe: 'ruiz', gier: Math.PI }); this._tasse(r); this.bild.steht(r); this.ruizOrt = [ORT.schreibtisch[0] - 1, ORT.schreibtisch[1] - 0.6]; this.ruiz = r; this.ruizDrin = false; }
    if (M !== 's9_5') { for (const [x, z, n, g] of [[53, 62.5, 'wehr1', -1.6], [32.4, 65.4, 'wehr2', 1.2]]) B.steht(this._figur(n, x, z, { gruppe: 'ruiz', gier: g }), g); }
    if (M !== 's9_1') this._russ(f('s9_5') && s.wand ? 2 : 0, 'dauer9');
    // the wreck stays until the city takes it away after the video
    if (f('s9_1') && !f('s9_4') && M !== 's9_1') { this._wrack('dauer9', 6); this._absperrung('dauer9'); }
    if (erwacht(s).farbe && M !== 's9_2') this._tropfen(this._jagdWeg().slice(0, 4), 'dauer9');
    // Frau Aydin's flat: Chalk's little drawing stays on the balcony, and somebody is at home
    if (f('s9_3')) { this._ding(B9.zeichnung(), -169.47, WOHN_HOEHE + 1.0, -73.9, -Math.PI / 2, 'dauer9'); if (M !== 's9_3') { this._wohnung('dauer9'); this._figur('aydin', -164.8, -78.6, { gruppe: 'dauer9', gier: -1.2, y: WOHN_HOEHE }); } }
    if (f('s9_4') && M !== 's9_4') this._figur('mara', -167.6, -16.4, { gruppe: 'dauer9', gier: Math.PI, y: RED_HOEHE });
    if (f('s9_4') && !s.mara) this._blaetter('dauer9');
    erwache(this);
  }
  _frei(leise = false) {
    const d = this.d, L = d.lauf; L.art = 'offen'; L.lockdown = null; L.kampagne = null; L.marke = null; L.siegUhr = 0; L.waffen = 'alle'; this.tempoF = 1; this.duo = null; this.P = [];
    d.anzeige.modus('offen'); d.leitAus(); d.gefecht.bossPlan = null; this.himmel = null; this.leine.neu(); this.karte.leine(null); this._leeren(); if (!leise) d.verkehr.fuellen(); this.sichere();
  }
  _leeren() { this.d.spieler.gesperrt = false; this.griffe?.weg('mission'); this.bild.raeume('mission'); this.cache = {}; this.P = []; this.partner = null; this.tvUhr = null; }

  // ---------- missions
  starteMission(id) {
    const d = this.d, m = MISSIONEN[id]; if (!m) return false; const S = this.w.s; this.w.starte(id);
    this.spaeter = []; this.leben.auf(true); d.leere(); this.karte.tafel(null); this.karte.griff(null);
    const held = S.sicher?.held || 'funke'; if (d.spiel.heldId !== held) d.waehleHeld(held); d.held.neu();
    Object.assign(d.lauf, { art: 'kampagne', lockdown: { ...m, sieg: { titel: m.titel, text: '' } }, missionUhr: 0, roboter: 0, tode: 0, waffen: 'alle', marke: null });
    this.himmel = m.himmel; this.duo = null; this.tempoF = 1; this._leeren(); this._stadt(); d.schw.beginne(S.sicher ? { tode: S.sicher.tode } : null); d.anzeige.modus('kampagne');
    if (m.zeit && !S.sicher) d.setzeZeit(id === 's9_5' && S.zeit === 'nacht' ? 'nacht' : m.zeit);
    const K0 = S.sicher ? { schritt: S.sicher.schritt, ort: S.sicher.ort } : {};
    const welt = Object.create(d.welt); welt.funk = (wer, text) => { this.redner = wer; d.welt.funk(wer, text); };
    const K = d.lauf.kampagne = new Kampagne([{ ...m, zeit: null, startNah: 1e9 }], welt, K0); K.freiUhr = 0; this.leine.neu(); d.verkehr.raeumen = id !== 's9_1'; return true;
  }
  gesichert() { const K = this.d.lauf.kampagne; if (K && K.sicherOrt && this.w.s.aktiv) { this.w.sichere(K.sicherNr, K.sicherOrt); this.w.s.sicher.tode = this.d.lauf.verbraucht || 0; this.w.s.sicher.held = this.d.spiel.heldId; this.d.held.heile(60); this.sichere(); } }
  missionFertig() {
    const d = this.d, m = d.lauf.lockdown; this.w.beende(m.id); d.schw.geschafft(m.id);
    this._sage('MISSION_COMPLETED', { ziel: m.id, ort: d.spieler.k, daten: { lohn: this.w.s.fertig[m.id] === 1 ? LOHN.haupt : 0 } });
    if (m.folgt) { this.sichere(); this.starteMission(m.folgt); return; }
    this._frei(); this._stadt(); d.klang.geschafft();
    const n = naechste(this.w.s);
    d.anzeige.hinweis(!n ? 'Station 9 – Die Kapsel: Ende. Die Stadt gehört dir.' : n === 's9_2' ? 'Nora wartet im Kiosk auf dich' : n === 's9_4' ? 'Am nächsten Morgen: geh zum Daily Pulse' : n === 's9_5' ? 'Zurück zur Feuerwache 9' : `Weiter: ${MISSIONEN[n].titel}`, 5);
    if (m.id === 's9_3') { this.w.s.zeit = 'tag'; this._blende(() => { d.setzeZeit('tag'); d.spieler.setzeOrt(ORT.redaktion[0] + 12, ORT.redaktion[1] - 4, blickt([ORT.redaktion[0] + 12, ORT.redaktion[1] - 4], ORT.redaktion), 0.4); }); }
    this.sichere();
  }
  abbrechen() { this.w.verlasse(); this.d.leere(); this._frei(); this._stadt(); this.d.anzeige.hinweis('Mission verlassen. Sie wartet dort, wo sie begann.', 3.5); }
  aufgestanden() { super.aufgestanden(); }
  raeumeMission() { this._leeren(); }
  ereignis() { return false; }

  // ---------- helpers for the scenes
  _hol(key, fn) { return this.cache[key] || (this.cache[key] = fn()); }
  _figur(name, x, z, { gier = 0, gruppe = 'mission', y = null } = {}) {
    let f = null; const h = name === 'chalk' || name === 'funke' ? this.bild.held(name) : null;
    if (h) f = h;
    else f = B9.person(name === 'chalk' ? 'dieb' : name === 'funke' ? 'kind' : name, this.d.leute);
    this.bild.ort(f, x, z, gier); if (y !== null) f.position.y = y; return Object.assign(this.bild._dazu(f, null, gruppe), { fig: f, wer: name, nach: (q, dt) => regung(q, dt, this._um) });
  }
  // what the figures look at: the player, and whoever is speaking right now
  get _um() { const k = this.d.spieler.k, K = this.d.lauf.kampagne, wer = K && K.funkUhr > 0.3 ? this.redner : null; return { spieler: k, spricht: wer ? this.bild.dinge.find((q) => q.wer && q.wer.startsWith(wer) && q.o.visible) || null : null }; }
  _ding(o, x, y, z, gier = 0, gruppe = 'mission') { o.position.set(x, y, z); o.rotation.y = gier; return this.bild._dazu(o, null, gruppe); }
  _tasse(d) { if (d.hatTasse) return; d.hatTasse = true; const a = B9.rechterArm(d.fig), t = B9.tasse(); if (a) { t.position.set(0, -0.62, 0.12); a.add(t); halte(d, 'tasse', HALTUNG.tasse); } else { t.position.set(0.25, 1.05, 0.22); d.fig.add(t); } }
  // walk a figure along [x, z, y?] points; a change of height is a jump
  _pfad(d, punkte, tempo = 2.6, dann = null, gesicht = null, zurueck = false) {
    const f = d.fig; let i = 0, von = null, u = 0; f.userData.hocke && f.userData.hocke(false);
    d.lauf = (q, dt) => {
      q.t += dt; const p = punkte[i]; if (!p) { f.userData.gehe && f.userData.gehe(0); d.lauf = null; if (gesicht !== null) f.rotation.y = gesicht; dann && dann(d); return; }
      von || (von = [f.position.x, f.position.z, f.position.y]); const ziel = p[2] ?? this.bild.boden(p[0], p[1]), l = Math.max(0.01, weg(von, p)), hoch = Math.abs(ziel - von[2]) > 0.7;
      u = Math.min(1, u + dt * tempo / Math.max(l, hoch ? 2 : 0.01)); f.position.x = von[0] + (p[0] - von[0]) * u; f.position.z = von[1] + (p[1] - von[1]) * u; f.position.y = von[2] + (ziel - von[2]) * u + (hoch ? Math.sin(u * Math.PI) * 1.6 : 0);
      if (l > 0.3) { const a = zu(von, p) + (zurueck ? Math.PI : 0); f.rotation.y += Math.atan2(Math.sin(a - f.rotation.y), Math.cos(a - f.rotation.y)) * Math.min(1, dt * 10); }
      f.userData.gehe && f.userData.gehe(hoch ? 0.6 : Math.sin(q.t * tempo * 2.6) * Math.min(0.7, tempo * 0.16));
      if (u >= 1) { i++; von = null; u = 0; }
    };
  }
  _schau(d, x, z) { const f = d.fig; f.rotation.y = zu([f.position.x, f.position.z], [x, z]); }
  _sag(...L) { const K = this.d.lauf.kampagne; for (const l of L) K.funkListe.push({ wer: l[0], text: l[1] }); }
  _gesagt() { const K = this.d.lauf.kampagne; return !K.funkListe.length && K.funkUhr <= 0.2; }
  // a timeline [seconds, what], run by the scene; → done once everything has happened
  _ablauf(L) { let t = 0, i = 0; L.sort((a, b) => a[0] - b[0]); return (dt) => { t += dt; while (i < L.length && L[i][0] <= t) L[i++][1](); return i >= L.length; }; }
  // something to do with [F] here: halten = seconds to hold (or press twice)
  _punkt(x, z, knopf, tu, mehr = {}) { const p = { x, z, knopf, tu, halten: 0, stand: 0, mal: 0, weit: 1.9, ...mehr }; this.P.push(p); return p; }
  _fort(p) { const i = this.P.indexOf(p); if (i >= 0) this.P.splice(i, 1); }
  _ziel(t) { this.d.anzeige.ziel(t); }
  _marke(x, z) { this.d.welt.marke([x, z]); }
  _da(p, r = 2.5, y = null) { const k = this.d.spieler.k; return weg([k.x, k.z], p) < r && (y === null || Math.abs(k.y - y) < 2); }
  _ton(was, l) { B9.ton(this.d.klang, was, l); }
  _russ(streifen, gruppe) { const m = B9.russ(streifen); this.bild._dazu(m, null, gruppe); m.position.set(ORT.wand[0], 1.45, 71.4); m.rotation.y = Math.PI; return m; }
  _absperrung(gruppe) { const [x, z] = ORT.unfall; return this._ding(B9.absperrung(), x, this.boden(x, z), z, 0.45, gruppe); }
  _wrack(gruppe, zustand) { const [x, z] = ORT.unfall, q = this.bild.unfall(x, z, 0.45, gruppe, zustand); return q; }
  _tropfen(P, gruppe) { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, e] = P[i + 1], n = Math.floor(weg(P[i], P[i + 1]) / 1.4); for (let j = 0; j < n; j++) { const x = a + (c - a) * j / n + Math.sin(j * 7) * 0.3, z = b + (e - b) * j / n + Math.cos(j * 5) * 0.3; this._ding(B9.tropfen(), x, this.boden(x, z) + 0.03, z, 0, gruppe).o.rotation.x = -Math.PI / 2; } } }
  _blaetter(gruppe) { const [x, z] = ORT.redaktion; for (let i = 0; i < 6; i++) { const q = B9.zeitung(), a = x - 1.6 + i * 0.66, b = z + 0.9 + (i % 2) * 0.35; this._ding(q, a, this.boden(a, b) + 0.02 + i * 0.004, b, 0, gruppe); q.rotation.set(-Math.PI / 2, 0, i * 0.9 - 2.2); } }
  // the television in Frau Aydin's living room (the room itself is part of the city)
  _wohnung(gruppe) { const tv = B9.monitor(); this._ding(tv, -163.75, WOHN_HOEHE + 0.6, -76.8, -Math.PI / 2, gruppe); return tv; }
  _partner(name, x, z, y = null) { if (!this.partner || this.partner.name !== name) { if (this.partner) this.bild.weg(this.partner.d); const d = this._figur(name, x, z, { y }); this.partner = { name, d, ziel: null }; } return this.partner.d; }

  // Funke's right hand on the rag (null: put away)
  _wischhand(lp) {
    if (!lp) { if (this.cache.wisch) { this.bild.weg(this.cache.wisch); delete this.cache.wisch; } return; }
    const k = this.d.spieler.k, p = lp.position; this._hol('wisch', () => this._ding(hand(), 0, 0, 0)).o.userData.setze([k.x - 0.3, k.y + 1.12, k.z + 0.22], [p.x, p.y, p.z - 0.04], 0.5);
  }

  // a point beside the player's own body (seite: +1 right hand) and ahead of them
  _bei(seite, vor, h) { const k = this.d.spieler.k, g = this.d.spieler.gier, s = Math.sin(g), c = Math.cos(g); return [k.x + c * seite - s * vor, k.y + h, k.z - s * seite - c * vor]; }
  _hand(nach, zu = 0.6, key = 'hand') { if (!nach) { if (this.cache[key]) { this.bild.weg(this.cache[key]); delete this.cache[key]; } return; } this._hol(key, () => this._ding(hand(), 0, 0, 0)).o.userData.setze(this._bei(0.34, 0.1, 1.15), nach, zu); }

  // ---------- the scenes
  szeneAn(d, s) { s.lauf = this['_s_' + d.name](d, s) || (() => true); }
  szene(d, s, dt) { return s.lauf(dt); }

  // 1.1 and 1.2: the black wall, Ruiz, the station
  _s_wand() {
    const d = this.d, [x, z] = ORT.wand; d.spieler.setzeOrt(x, z + 0.3, Math.PI, 0.1); d.spieler.gesperrt = true; d.lauf.waffen = 'keine'; d.welt.marke(null);   // the beam would stand in front of the soot
    const russ = this._hol('russ', () => this._russ(0, 'mission')), lp = this._hol('lappen', () => this._ding(B9.lappen(), x - 0.2, 1.25, 71.25)), r = this._hol('ruiz', () => this._figur('ruiz', 38.6, 70.6, { gier: -1.6 }));
    this._tasse(r);
    // she carries a box through the side gate; the two at the lockers talk and check their gear
    const kollegin = this._hol('k1', () => { const q = this._figur('wehr1', 33, 58.5, { gier: -1.6 }), kiste = B9.karton(); kiste.position.set(0, 0.95, 0.42); kiste.scale.setScalar(0.8); q.fig.add(kiste); halte(q, 'kiste', HALTUNG.tragen); return q; });
    const pruefer = this._hol('k2', () => this._figur('wehr3', 33.5, 66, { gier: 2.2 })), dazu = this._hol('k3', () => this._figur('wehr2', 34.7, 65, { gier: -0.9 }));
    let t = 0, quietsch = 0, frei = false; void russ;
    const A = this._ablauf([
      [0.45, () => this._pfad(r, [[x + 0.95, 71.1]], 1.5, () => this._schau(r, x, z))],
      [0.8, () => geste(pruefer, 'buecken')],
      [1.1, () => blick(r, [x, 71.4])],   // he looks at the damage …
      [1.7, () => { blick(r, [x, z - 1]); this._sag(...DIALOG.wand.map((l) => [l.wer, l.text])); }],   // … and then at you
      [2.4, () => this._pfad(kollegin, [[31.4, 57]], 1.4, () => { geste(kollegin, 'huefte'); this._spaeter(0.35, () => { this._ton('knarren'); d.anzeige.hinweis('Eine Kollegin stößt das Seitentor mit der Hüfte auf. Es knarrt.', 3.2); }); this._spaeter(1.4, () => this._pfad(kollegin, [[33.5, 61]], 1.2)); })],
      [3.6, () => geste(dazu, 'nicken')],
      [5.5, () => geste(r, 'atmen')],
    ]);
    return (dt) => {
      t += dt; const zuende = A(dt);
      if (!frei) { lp.o.position.set(x - 0.15 + Math.sin(t * 5.5) * 0.42, 1.3 + Math.cos(t * 11) * 0.14, 71.28); this._wischhand(lp.o); if ((quietsch -= dt) <= 0) { quietsch = 0.55; this._ton('wischen'); } }
      if (zuende && t > 3 && this._gesagt() && !frei) { frei = true; }
      if (frei) { this._wischhand(null); d.spieler.gesperrt = false; lp.o.position.set(x + 0.9, 0.05, 71); lp.o.rotation.x = -1.5; return true; }
      return false;
    };
  }
  _s_rekorder() {
    const d = this.d, [x, z] = ORT.rekorder, L = this._hol('lade', () => this._ding(B9.ladestation(), 30.55, 1.3, z, Math.PI / 2)); let fertig = false;
    const r = this._hol('ruiz', () => this._figur('ruiz', ...ORT.schreibtisch, { gier: Math.PI })); this._tasse(r);
    this._punkt(x, z, 'Einsatzrekorder nehmen', () => { this._ton('doppelton'); L.o.userData.rek.visible = false; d.anzeige.hinweis('Zwei Lichtimpulse, ein Doppelton. Der Rekorder ist an.', 3); this.w.s.rekorder = 'funke'; fertig = true; });
    const schau = (px, pz, knopf, satz) => this._punkt(px, pz, knopf, () => d.anzeige.rede('Funke', satz, 3.4));
    schau(31.6, 69, 'Spind ansehen', 'Meiner klemmt seit März. Ich habe Ruiz nichts davon gesagt.');
    schau(33, 63, 'Gewehr ansehen', 'Sieht harmlos aus. Fast.');
    schau(33, 68.5, 'Axt ansehen', 'Die bleibt. Die kann nichts anbrennen.');
    schau(48, 70, 'Schwarzes Brett lesen', '„Wer die Garage anzündet, streicht sie auch.“ Sehr witzig.');
    schau(36.7, 45.5, 'Garagentor ansehen', 'Offen. Ganz ohne Feuer.');
    schau(33.5, 51.5, 'Löschfahrzeug ansehen', 'Sie läuft. Meistens.');
    schau(31.5, 57, 'Seitentor ansehen', 'Knarrt, wenn man die Klinke nicht unten hält.');
    this._marke(x, z);
    return () => fertig;
  }
  // 1.3: the crash. Starts when you are near; the fire burns before anybody touches the car
  _s_unfall() {
    const d = this.d, [ux, uz] = ORT.unfall, k = d.spieler.k;
    const von = k.x > ux ? [ux - 26, uz + 0.3] : [ux + 26, uz + 0.3];   // comes from the side the player is not on
    const wagen = this._hol('wagen', () => this._wrack('mission', 1)), u = this.bild.wagen; wagen.o.position.set(von[0], this.boden(...von), von[1]); wagen.o.rotation.y = von[0] < ux ? Math.PI / 2 : -Math.PI / 2;
    const nora = this._hol('nora', () => this._figur('nora', -92, 33.5, { gier: 1.2 })), kasten = B9.getraenkekasten(); kasten.position.set(0, 1.0, 0.36); if (!nora.kasten) { nora.kasten = true; nora.fig.add(kasten); halte(nora, 'kiste', HALTUNG.tragen); }
    const dritter = this._hol('dritter', () => this._figur('nachbar', ux - 10, uz + 8, { gier: 2 })), ruft = this._hol('ruft', () => this._figur('nachbarin', ux - 7.5, uz - 1.5, { gier: 1.4 }));
    const gaffer = this._hol('gaffer', () => this._figur('alt', ux - 3.2, uz - 4.2, { gier: 0 })), kind = this._hol('kind', () => this._figur('kind', -88, 47, { gier: 2.5 })), ball = this._hol('ball', () => this._ding(B9.ball(), -88, this.boden(-88, 46) + 0.13, 46));
    let t = 0, da = false, rollt = 0; this.levin = null;
    const A = this._ablauf([
      [0, () => this._ton('hupe')], [0.35, () => this._ton('hupe', 0.8)], [0.55, () => this._ton('reifen')],
      [1.1, () => { d.klang.blech(1, true); d.klang.explosion(10, 0.5); d.spieler.beben = 0.5; u.zustand(3); da = true; wagen.o.position.set(ux, this.boden(ux, uz), uz); wagen.o.rotation.y = 0.45; const s = this._ding(B9.scherben(), ux + 1.6, this.boden(ux, uz) + 0.02, uz); void s; d.funken(ux + 1.8, this.boden(ux, uz) + 0.9, uz); }],
      [1.15, () => { geste(gaffer, 'schreck'); this._schau(gaffer, ux, uz); }],
      [1.35, () => { this._schau(nora, ux, uz); geste(nora, 'schreck', 0.8); }],
      [1.65, () => this._pfad(gaffer, [[ux - 4.8, uz - 5.6]], 1.6, () => this._schau(gaffer, ux, uz), null, true)],
      [1.9, () => this._pfad(dritter, [[ux - 5.5, uz + 3.2]], 2.6, () => { this._schau(dritter, ux, uz); blick(dritter, [ux, uz]); })],
      [2.8, () => { this._schau(ruft, ux, uz); halte(ruft, 'telefon', HALTUNG.telefon); this._sag(['nachbarin', 'Ja, hallo? Unfall an der Orange Street, da sitzt noch einer drin!']); }],
      [2.1, () => { const [mx, my, mz] = UNFALL.ansatz.motorraum, g = 0.45, c = Math.cos(g), sn = Math.sin(g); const f = this.bild.feuer(ux + c * mx + sn * mz, uz - sn * mx + c * mz, 0.55, 'mission'); void my; this.cache.feuer = f; d.klang.zuendflamme(); }],
      [2.5, () => this._sag(['levin', 'Hey! Hier drinnen! Die Tür klemmt!'])],
      [2.6, () => { rollt = 1; this._schau(kind, ux, uz); }],
    ]);
    d.anzeige.hinweis('Hupen an der Kreuzung', 2);
    return (dt) => {
      t += dt; const zuende = A(dt); if (!da && t > 0.3) { const f = weich((t - 0.3) / 0.8); wagen.o.position.x = von[0] + (ux - von[0]) * f; wagen.o.position.z = von[1] + (uz - von[1]) * f; }
      if (rollt > 0 && rollt < 5) { rollt += dt; ball.o.position.z -= dt * 1.1 * Math.max(0, 1 - rollt / 5); ball.o.rotation.x -= dt * 9 * Math.max(0, 1 - rollt / 5); }
      return zuende && t > 3.2;
    };
  }
  // 1.4: the door
  _wagenHer() { const [ux, uz] = ORT.unfall; this._hol('wagen', () => this._wrack('mission', 3)); if (!this.cache.feuer) { const [mx, , mz] = UNFALL.ansatz.motorraum, c = Math.cos(0.45), s = Math.sin(0.45); this.cache.feuer = this.bild.feuer(ux + c * mx + s * mz, uz - s * mx + c * mz, 0.55, 'mission'); } }
  // a place on the wreck in car space (front +x, right +z, unfallplan.js); the driver's door is on the left
  _amAuto(x, z) { const [ux, uz] = ORT.unfall, c = Math.cos(0.45), s = Math.sin(0.45); return [ux + c * x + s * z, uz - s * x + c * z]; }
  _fahrerseite(ab = 1.55) { return this._amAuto(0.35, -ab); }
  _s_rettung() {
    const d = this.d; this._wagenHer(); const u = this.bild.wagen, [dx, dz] = this._fahrerseite(), [ux, uz] = ORT.unfall;
    this._marke(dx, dz); let A = null, fertig = false, t = 0, H = null;
    this._punkt(dx, dz, 'Fahrertür aufbrechen', () => {
      d.spieler.gesperrt = true; d.lauf.waffen = 'keine'; d.welt.waffen('keine');
      const s = this._fahrerseite(1.95); d.welt.marke(null); d.spieler.setzeOrt(s[0], s[1], blickt(s, this._fahrerseite(0.5)), this.boden(...s) + 0.1); d.spieler.nick = -0.25;   // to the door, eyes on Levin
      const vorn = Math.atan2(Math.cos(0.45), -Math.sin(0.45));   // the way the car looks
      const L = this.levin = this._figur('levin', ...this._fahrerseite(0.45), { gier: vorn }); this.cache.levin = L; L.fig.userData.hocke && L.fig.userData.hocke(true); L.fig.visible = false; halte(L, 'rad', HALTUNG.lenkrad);
      H = [this._ding(hand(), 0, 0, 0), this._ding(hand(), 0, 0, 0)]; t = 0;
      A = this._ablauf([
        [0.35, () => { u.tuer(0.25); d.klang.blech(0.6, false); }],
        [0.7, () => { u.tuer(0.12); this._ton('knarren'); d.anzeige.rede('', 'Die Tür federt zurück. Funke setzt die Axt an.', 1.4); }],
        [0.95, () => { d.lauf.waffen = 'axt'; d.welt.waffen('axt'); }],
        [1.65, () => { u.tuer(1.2); d.klang.blech(1, true); d.spieler.beben = 0.35; this._ding(B9.scherben(22), dx, this.boden(dx, dz) + 0.02, dz); L.fig.visible = true; d.welt.waffen('keine'); d.lauf.waffen = 'keine'; geste(L, 'husten'); }],
        [1.8, () => this._sag(['funke', 'Levin? Schau mich an.'])],
        [2.3, () => { blick(L, [d.spieler.k.x, d.spieler.k.z]); halte(L, 'rad', null); L.fig.rotation.y = zu(this._fahrerseite(0.45), this._fahrerseite(1.95)); }],   // belt off, legs to the door
        [2.9, () => { L.fig.userData.hocke && L.fig.userData.hocke(false); geste(L, 'landen', 0.9); }],
        [3.2, () => { halte(L, 'schwach', { rumpf: [-0.18, 0, 0.06], kopf: [-0.15, 0] }); this._pfad(L, [this._fahrerseite(1.35)], 0.8); }],
        [4.3, () => { fertig = true; }],
      ]);
      this.P = [];
    }, { halten: 0.6, weit: 2.4 });
    return (dt) => {
      if (A) {
        t += dt; A(dt);
        // Funke's hands: left on the frame, right on the handle; they pull with the door, then take him by the shoulder
        const k = d.spieler.k, g = d.spieler.gier, fx = -Math.sin(g), fz = -Math.cos(g), schulter = (seite) => [k.x - fz * 0.3 * seite + fx * 0.1, k.y + 1.15, k.z + fx * 0.3 * seite + fz * 0.1];
        const ab = (vor, seite, hoch) => [k.x + fx * vor - fz * seite, k.y + hoch, k.z + fz * vor + fx * seite];
        const amTuer = (x, z, y) => { const p = this._amAuto(x, z); return [p[0], this.boden(...p) + y, p[1]]; };
        const auf = 0.25 * Math.sin(klemm((t - 0.35) / 0.6) * Math.PI), rahmen = amTuer(1.05, -0.98, 1.2), klinke = amTuer(1 - 0.85 * Math.cos(auf), -0.98 - 0.85 * Math.sin(auf), 0.98);
        for (const [i, seite] of [[0, -1], [1, 1]]) {
          const q = H[i].o, ruhe = ab(0.25, 0.3 * seite, 0.7);
          let z = i ? klinke : rahmen, u9 = t / 0.3;
          if (t >= 0.95) { z = ruhe; u9 = 1; }                                  // the axe has the picture
          if (t >= 1.85 && i) z = zwischen(ruhe, amTuer(0.35, -0.75, 1.2), (t - 1.85) / 0.4);
          q.visible = t < 0.95 || (i === 1 && t >= 1.85 && t < 3.3);
          q.userData.setze(schulter(seite), zwischen(ruhe, z, u9), t > 0.25 ? 0.9 : 0.15);
        }
      }
      if (fertig && this._gesagt()) { for (const h of H) this.bild.weg(h); d.spieler.gesperrt = false; return true; }
      return false;
    };
  }
  // Levin leans on you: slower, no jumping, no shooting
  _s_tragen() {
    const d = this.d; this._wagenHer(); this.bild.wagen.tuer(1.2);
    if (this.cache.ruiz) { this.bild.weg(this.cache.ruiz); delete this.cache.ruiz; }   // the one from the station: he waits at the kiosk now
    const L = this._hol('levin', () => this._figur('levin', ...this._fahrerseite(1.25))), r = this._hol('ruiz', () => this._figur('ruiz', ORT.uebergabe[0] - 0.4, ORT.uebergabe[1] + 0.6, { gier: 1.5 })); this._tasse(r);
    this.tempoF = 0.6; d.lauf.waffen = 'keine'; d.welt.waffen('keine'); this._marke(...ORT.uebergabe); halte(L, 'arm', HALTUNG.verletzt);
    this._sag(['funke', 'Ich hab dich. Ein Fuß, dann der andere.'], ['ruiz', 'Funke, ich bin am Kiosk. Bring ihn her.']);
    return (dt) => {
      const sp = d.spieler, k = sp.k, g = sp.gier, fx = -Math.sin(g), fz = -Math.cos(g), x = k.x + fz * 0.68 + fx * 0.4, z = k.z - fx * 0.68 + fz * 0.4, f = L.fig; L.lauf = null;
      f.position.set(x, k.y, z); f.rotation.y = g + Math.PI + 0.25; blick(L, [x + fx * 4, z + fz * 4]);   // he looks where you both go
      if (this._da(ORT.uebergabe, 2.6)) { this.tempoF = 1; return true; }
      return false;
    };
  }
  // 1.4 end: the hand-over, the capsule, the fire brigade
  _s_uebergabe() {
    const d = this.d, [x, z] = ORT.uebergabe; this._wagenHer(); d.lauf.waffen = 'keine'; d.spieler.gesperrt = true; d.welt.marke(null);
    const r = this._hol('ruiz', () => this._figur('ruiz', x - 0.4, z + 0.6, { gier: 1.5 })), L = this._hol('levin', () => this._figur('levin', x + 0.4, z, { gier: -1.5 }));
    const cop = this._hol('cop', () => this._figur('gegner', x + 1.1, z + 5, { gier: -2.9, y: this.boden(x, z) })   /* at the curb, never on a car */), k = d.spieler.k;
    d.spieler.setzeOrt(x, z - 1.9, blickt([x, z - 1.9], [x, z + 0.4]), this.boden(x, z - 1.9) + 0.1); d.spieler.nick = -0.12;   // two steps back: all of the hand-over in the picture
    let kap = null, H = null, t = 0;
    const A = this._ablauf([
      [0, () => { this._pfad(r, [[x - 0.95, z - 0.45]], 1.4, () => { this._schau(r, x - 0.2, z - 0.7); halte(r, 'stuetzen', HALTUNG.stuetzen); }); this._pfad(L, [[x - 0.27, z - 0.78]], 1.4, () => this._schau(L, k.x, k.z)); geste(L, 'husten'); }],
      [0.45, () => { halte(L, 'arm', null); halte(L, 'schwach', { rumpf: [-0.12, 0, 0.08] }); blick(L, [x + 3, z + 3]); }],   // past you, to the officer
      [0.95, () => {
        blick(L, [k.x, k.z]); halte(L, 'reichen', HALTUNG.reichen); H = this._ding(hand(), 0, 0, 0); kap = this._ding(B9.kapsel(), 0, 0, 0, d.spieler.gier); t = 0;
        d.anzeige.hinweis('Levin drückt dir eine Metallkapsel in die Hand und schließt deine Finger darüber.', 4); this.w.s.kapsel = 'funke';
      }],
      [1.6, () => this._sag(['levin', 'Wenn die fragen, ich hatte nichts dabei.'])],
      [2.6, () => { halte(L, 'reichen', null); this._pfad(cop, [[x + 0.55, z + 2.9, this.boden(x, z)]], 1.2, () => this._schau(cop, k.x, k.z)); }],
      [3.4, () => { const f = this.cache.feuer; if (f) { const alt = f.lauf; f.lauf = (q, dt) => { q.t += dt; q.stand = Math.min(1, q.t / 2.5); alt(q, dt); if (q.t > 3.2) this.bild.weg(f); }; f.t = 0; } this.bild.wagen.zustand(5); this._hol('sperre', () => this._absperrung('mission')); d.klang.zischen(1); const [ux, uz] = ORT.unfall; for (const [n, a, b] of [['wehr1', ux - 3, uz - 2.5], ['wehr2', ux + 3.5, uz - 1.5]]) { const q = this._figur(n, a - 7, b - 3); this._pfad(q, [[a, b]], 3, () => { this._schau(q, ux, uz); q.fig.userData.beuge?.(0.8); geste(q, 'buecken', 60); }); } if (!this.w.s.gerettet.includes('levin')) this.w.s.gerettet.push('levin'); }],
    ]);
    this.P = [];
    return (dt) => {
      const zuende = A(dt);
      if (H) {   // your open hand comes up, takes the capsule, closes, goes down to the pocket
        t += dt; const g = d.spieler.gier, fx = -Math.sin(g), fz = -Math.cos(g), ab = (vor, seite, hoch) => [k.x + fx * vor - fz * seite, k.y + hoch, k.z + fz * vor + fx * seite];
        const unten = ab(0.3, 0.3, 0.75), oben = ab(0.52, 0.07, 1.36), in9 = zwischen(unten, oben, t / 0.4), pos = t < 1.5 ? in9 : zwischen(oben, unten, (t - 1.5) / 0.7);
        H.o.userData.setze(ab(0.05, 0.3, 1.12), pos, klemm((t - 0.55) / 0.35)); kap.o.position.set(pos[0], pos[1] + 0.045, pos[2]); kap.o.rotation.z = 1.2; kap.o.visible = t > 0.25 && t < 2;
        if (t > 2.3) { this.bild.weg(H); this.bild.weg(kap); H = null; }
      }
      if (zuende && !H && this._gesagt()) { d.spieler.gesperrt = false; d.lauf.waffen = 'alle'; d.welt.waffen('alle'); d.anzeige.hinweis('Die Kapsel trägt eine offene, mit Kreide gezeichnete Neun.', 4); return true; } return false; };
  }

  // 2.1: the kiosk
  _s_oskar() {
    this._sag(['oskar', 'Der Regler liegt bei Nora. Ich sitz im Depot fest.']);
    this._hol('nora', () => this._figur('nora', -108.6, 12.2, { gier: 1.4 }));
    this._marke(...ORT.kioskDrin);
    return () => this._da(ORT.kioskDrin, 3.6);
  }
  // out of the back door, across the yard through the roller gate (stadt_hof.js), by the passage to the avenue and up to the line
  _jagdWeg() { return [ORT.kioskDrin, [-106.5, 7.2], [-110, 7.2], [-113, 7.4], [-116, 11.8], [-122, 11.8], [-126, 9.5], [-130.6, 1.7], [-137, -1.9], [-143.4, -5.6], ave(14.8, -1.8), ave(5, -1.8), ave(-2, -2.2), ORT.hochbahn]; }
  _s_diebstahl() {
    const d = this.d, [kx, kz] = ORT.kioskDrin, nora = this._hol('nora', () => this._figur('nora', -108.6, 12.2, { gier: 1.4 })), k = d.spieler.k;
    const y = () => this.boden(kx, kz), tassen = this._hol('kaffee', () => [0, 1].map((i) => this._ding(B9.tasse(), -107.6, y() + 1.12, 11.1 + i * 0.3, i)));
    const chalk = this._hol('dieb', () => this._figur('chalk', -101, 7.5, { gier: -0.6, y: k.y }));   // on the shop floor, not on whatever stands there
    let fertig = false, A = null, gesehen = false, H = null, t = 0; d.welt.marke(null);   // the beam would stand in the thief's way
    this._schau(nora, k.x, k.z); geste(nora, 'greifen'); this._sag(['nora', 'Deiner ist der linke. Der rechte ist meiner.']);
    // the theft itself, on Justin's clock: side step, a look at the pocket, the bump, the coffee, out of the door
    const diebstahl = () => {
      const g = d.spieler.gier, rx = Math.cos(g), rz = -Math.sin(g), boden = k.y, bei = (seite, vor = 0) => [k.x + rx * seite - Math.sin(g) * vor, k.z + rz * seite - Math.cos(g) * vor, boden];
      A = this._ablauf([
        [0, () => this._pfad(chalk, [bei(0.55, 0.95)], 1.9, () => this._schau(chalk, k.x, k.z))],
        [0.5, () => { blick(chalk, [k.x, k.z]); geste(chalk, 'nicken', 0.4); }],   // the chalk nine on your pocket
        [0.8, () => { geste(chalk, 'rempeln'); this._pfad(chalk, [bei(0.3, 0.8)], 1.6); }],
        [0.95, () => { d.spieler.beben = 0.35; d.klang.schwung(true); this.w.s.kapsel = 'chalk'; d.anzeige.hinweis('Jemand rempelt dich an. Deine Tasche ist leer.', 3); H = this._ding(hand(), 0, 0, 0); t = 0; }],
        [1.05, () => { geste(chalk, 'greifen'); this._schau(chalk, -107.6, 11.4); }],
        [1.3, () => { const c = tassen[1].o, arm = chalk.fig.teil && (chalk.fig.teil.hand_l || chalk.fig.teil.arm_l); if (arm) { arm.add(c); c.position.set(0, chalk.fig.teil.hand_l ? -0.05 : -0.62, 0.06); c.rotation.set(0, 0, 0); } halte(chalk, 'kaffee', { arm_l: [0.7, 0] }); }],
        [1.6, () => { blick(chalk, null); this._pfad(chalk, this._jagdWeg().slice(1, 3), 3.4); geste(nora, 'schreck', 0.8); }],
        [2.1, () => this._sag(['nora', 'Das war meiner!'])],
        [3.2, () => { fertig = true; }],
      ]);
    };
    let warte = 0;
    return (dt) => {
      warte += dt; if (!A && warte > 2.4 && (this._gesagt() || warte > 9)) { this._ton('dose'); diebstahl(); }
      if (A) A(dt);
      const c = chalk.fig.position, dx = c.x - k.x, dz = c.z - k.z, l = Math.hypot(dx, dz) || 1;
      if (A && !gesehen && l < 6 && l > 0.5 && (-Math.sin(d.spieler.gier) * dx - Math.cos(d.spieler.gier) * dz) / l > 0.85 && this.w.s.kapsel === 'chalk') { gesehen = true; blick(chalk, [k.x, k.z]); this._sag(['chalk', 'Den hab ich gesucht.']); }
      if (H) {   // Funke pats the empty pocket
        t += dt; const g = d.spieler.gier, fx = -Math.sin(g), fz = -Math.cos(g), ab = (vor, seite, hoch) => [k.x + fx * vor - fz * seite, k.y + hoch, k.z + fz * vor + fx * seite];
        const klopf = Math.max(0, Math.sin((t - 0.35) * 14)) * 0.05, rein = Math.min(1, t / 0.3, (1.5 - t) / 0.3);
        H.o.userData.setze(ab(0.05, -0.34, 1.2), zwischen(ab(0.3, -0.4, 0.8), ab(0.62 - klopf, -0.14, 1.36), rein), 0.3); if (t > 1.5) { this.bild.weg(H); H = null; }
      }
      return fertig && !H;
    };
  }
  // 2.2: she never gets faster; you can catch her
  _s_jagd() {
    const d = this.d, P = this._jagdWeg().slice(1), chalk = this._hol('dieb', () => this._figur('chalk', ...P[1])), J = new Jagd(P.slice(1), { tempo: 7.0 });
    let tropf = [J.x, J.z], t = 0, lost = false, abschnitt = J.i, umschau = 0; chalk.lauf = null; halte(chalk, 'kaffee', null); this._sag(['funke', 'Hey! Bleib stehen!']); this.w.s.variante = null;
    return (dt) => {
      t += dt; const k = d.spieler.k, f = chalk.fig, r = t < 0.8 ? 'laeuft' : J.schritt(dt, k), vx = J.x - f.position.x, vz = J.z - f.position.z;
      if (r === 'entwischt' && !lost) { lost = true; this._tropfen(P, 'mission'); d.anzeige.hinweis('Sie ist weg. Folge der frischen Farbe zur Hochbahn.', 4); }
      const y = this.boden(J.x, J.z), v = Math.hypot(vx, vz) / Math.max(dt, 1e-3); if (v > 0.3) f.rotation.y = Math.atan2(vx, vz); else this._schau(chalk, k.x, k.z);
      const huepf = [-116.8, -126.2].some((x) => Math.abs(J.x - x) < 1.3 && J.z > 8) ? Math.cos((J.x - (J.x > -120 ? -116.8 : -126.2)) / 1.3 * Math.PI / 2) : 0;   // over the crates in the yard
      if (J.i !== abschnitt) { if (abschnitt === 4 || abschnitt === 7) { geste(chalk, 'landen'); umschau = 1.1; } abschnitt = J.i; }
      umschau -= dt; blick(chalk, umschau > 0 || r === 'wartet' ? [k.x, k.z] : null); chalk.ernst = true; f.position.set(J.x, y + (r === 'wartet' && lost ? 0 : huepf), J.z); f.userData.gehe && f.userData.gehe(v > 0.5 ? Math.sin(t * 17) * 0.75 : 0);
      if (!lost && weg([J.x, J.z], tropf) > 2.2) { tropf = [J.x, J.z]; this._ding(B9.tropfen(), J.x, y + 0.03, J.z).o.rotation.x = -Math.PI / 2; }
      this._marke(Math.round(J.x), Math.round(J.z));
      if (r === 'gefangen') { this.w.s.variante = lost ? 'entwischt' : 'gefangen'; return true; }
      return false;
    };
  }
  _s_abfangen() {
    const d = this.d, chalk = this._hol('dieb', () => this._figur('chalk', ...ORT.hochbahn)), k = d.spieler.k; chalk.lauf = null; chalk.fig.userData.gehe && chalk.fig.userData.gehe(0);
    // caught at arm's length: step back so there is a face to look at, and turn to it
    const c = chalk.fig.position; if (weg([k.x, k.z], [c.x, c.z]) < 2.2) { const x = k.x - Math.sin(d.spieler.gier) * 2.2, z = k.z - Math.cos(d.spieler.gier) * 2.2; c.set(x, this.boden(x, z), z); }
    d.spieler.gier = blickt([k.x, k.z], [c.x, c.z]); d.spieler.nick = -0.1; this._schau(chalk, k.x, k.z); chalk.ernst = false;
    if (this.w.s.variante !== 'entwischt') { geste(chalk, 'bremsen'); d.klang.schwung(true); }
    if (this.w.s.variante === 'entwischt') this._sag(['chalk', 'Du suchst die?'], ['funke', 'Die gehört nicht dir.'], ['chalk', 'Dir auch nicht. Levin hat sie mir versprochen.']);
    else { this.w.s.kapsel = 'funke'; this._sag(['chalk', 'Du kennst die Abkürzung?'], ['funke', 'Ich kenn jede. Her damit.'], ['chalk', 'Die wurde mir gestohlen, nicht dir.']); }
    let t = 0; const weg9 = this.w.s.variante === 'entwischt' ? 0 : 0.45, a = chalk.fig.rotation.y, von = [c.x, c.z];
    return (dt) => { if (t < 0.6) { t += dt; const u = 1 - (1 - Math.min(1, t / 0.6)) ** 2; c.x = von[0] - Math.sin(a) * weg9 * u; c.z = von[1] - Math.cos(a) * weg9 * u; } return this._gesagt(); };
  }
  _s_wagen() {
    const d = this.d, [hx, hz] = ORT.hochbahn, chalk = this._hol('dieb', () => this._figur('chalk', ...ORT.hochbahn));
    const wagen = (x, ziel) => { const q = this.bild.auto(x, hz - 3, Math.PI / 2, 'mission', '#15151c'); return (t, von, dauer) => { const u = weich((t - von) / dauer); q.o.position.x = x + (ziel - x) * u; q.o.position.y = this.boden(q.o.position.x, q.o.position.z); }; };
    const a = wagen(hx - 45, hx - 9), b = wagen(hx + 45, hx + 10); let t = 0;
    const A = this._ablauf([
      [0, () => this._ton('reifen')], [0.55, () => this._ton('reifen', 0.7)], [0.9, () => d.klang.blech(0.6, false)],
      [1.2, () => [[hx - 8, hz - 1.6], [hx + 9, hz - 1.6]].forEach(([x, z], i) => { const q = this._hol('mann' + i, () => this._figur('gegner', x, z - 0.6)); geste(q, 'landen'); this._pfad(q, [[x + (i ? -2.5 : 2.5), hz + 0.4]], 1.6, () => { this._schau(q, hx, hz + 2.6); geste(q, 'zeig', 2); }); })],
      [1.4, () => this._sag(['gegner', 'Die Kapsel! Beide mitnehmen!'])],
      [1.75, () => { chalk.ernst = true; geste(chalk, 'zeig'); this._sag(['chalk', 'Hinter den Pfeiler! Jetzt!']); this._spaeter(0.7, () => this._pfad(chalk, [[hx + 1.5, hz + 2.6]], 5, () => geste(chalk, 'landen'))); }],
    ]);
    return (dt) => { t += dt; const z = A(dt); a(t, 0, 0.85); b(t, 0.55, 0.8); return z && t > 2.4; };
  }
  // 2.4: two shooters; you do not have to beat them, the way to the shop row is enough
  _s_deckung() {
    const d = this.d, [hx, hz] = ORT.hochbahn, chalk = this._hol('dieb', () => this._figur('chalk', hx + 1.5, hz + 2.6));
    d.lauf.waffen = 'alle'; d.welt.waffen('alle'); if (d.spiel.heldId !== 'funke') d.waehleHeld('funke');
    for (const i of [0, 1]) if (this.cache['mann' + i]) { this.bild.weg(this.cache['mann' + i]); delete this.cache['mann' + i]; }   // the fight is the two troopers' job
    const G = [[hx - 11, hz - 2], [hx + 12, hz - 3]].map(([x, z]) => d.gefecht.setze('trooper', x, z)).filter(Boolean);
    let t = 0, fertig = null; this._marke(...ORT.treppe); this._ziel('Kämpf oder flieh: zur abgebrochenen Treppe');
    return (dt) => {
      t += dt; const rest = G.filter((g) => g.leben > 0).length;
      if (fertig === null) {
        if (!rest || this._da(ORT.treppe, 6)) { fertig = 0; this._sag(rest ? ['chalk', 'Weg hier! Die kommen uns nicht hinterher.'] : ['chalk', 'Okay. Du bist nützlich.']); this._pfad(chalk, [[-112, -36], [-97, -33], [-95.4, -12], [ORT.treppe[0] + 0.6, ORT.treppe[1] - 1.4]], 6, () => this._schau(chalk, d.spieler.k.x, d.spieler.k.z)); }
      } else if ((fertig += dt) > 2 && this._da(ORT.treppe, 7)) { for (const g of G) d.entferneGegner(g); return true; }
      return false;
    };
  }

  // 3.1: the broken stair
  _treppeHer() { this._hol('treppe', () => { const [x, z] = ORT.treppe; return this._ding(B9.treppe(), x - 2.5, this.boden(x, z), z, Math.PI / 2); }); }
  _s_treppe() {
    this._treppeHer(); const c = this._partner('chalk', ORT.treppe[0] + 0.6, ORT.treppe[1] - 1.4); this._schau(c, ORT.treppe[0] + 1, ORT.treppe[1] + 1);
    this._sag(['funke', 'Kriegst du uns da hoch?'], ['chalk', 'Wie viel wiegst du mit dem ganzen Zeug?'], ['funke', 'Zeichne einfach zwei.']);
    this._marke(...ORT.treppe);
    let sah = false;   // she sizes up him and all his gear before she answers
    return () => {
      const K = this.d.lauf.kampagne;
      if (!sah && K.funkUhr > 0.3 && this.redner === 'chalk') { sah = true; halte(c, 'mustern', HALTUNG.skeptisch); geste(c, 'nicken', 1.4); }
      if (!this._gesagt()) return false;
      halte(c, 'mustern', null); return true;
    };
  }
  _s_wechseln() {
    this._treppeHer(); this._partner('chalk', ORT.treppe[0] + 0.6, ORT.treppe[1] - 1.4); this.duo = { gewechselt: false };
    if (this.d.spiel.heldId === 'chalk') return () => true;
    return () => this.d.spiel.heldId === 'chalk';
  }
  _wechsle() {
    const d = this.d, P = this.partner; if (!P || d.gefecht.bosse.length || d.spieler.gesperrt) return;
    const k = d.spieler.k, ich = d.spiel.heldId, er = P.name, f = P.d.fig, ort = [f.position.x, f.position.z, f.position.y], war = [k.x, k.z, k.y], gier = d.spieler.gier;
    d.blende(1, 0.12); this.bild.weg(P.d); this.partner = null;
    d.waehleHeld(er); d.spieler.setzeOrt(ort[0], ort[1], blickt(ort, war), ort[2] + 0.1);
    this._partner(ich, war[0], war[1], war[2]).fig.rotation.y = gier + Math.PI; d.blende(0, 0.35); d.klang.schwung(true); d.lauf.waffen = 'alle';
  }
  // 3.2: she draws, you jump; a second try or the outside stair if it goes wrong
  _s_zeichnen() {
    const d = this.d; this._treppeHer(); const P = this._partner(this.d.spiel.heldId === 'chalk' ? 'funke' : 'chalk', ORT.treppe[0] + 0.6, ORT.treppe[1] + 1.6); void P;
    this.duo = this.duo || {}; const [tx, tz] = ORT.treppe; let t = 0, da = false, schlecht = false, oben = 0;
    this._sag(['chalk', 'Ein Dreieck. Maustaste halten, malen, loslassen. Dann drauf.']);
    let leiter = null;
    return (dt) => {
      t += dt; const k = d.spieler.k, Z = d.zeichnungen();
      const q = Z.find((b) => b.art === 'dreieck');
      if (q && !da) { if (Math.hypot(q.x - tx, q.z - tz) < 7) { da = true; const p = this.partner; if (p?.name === 'funke') { blick(p.d, [q.x, q.z]); halte(p.d, 'zweifel', HALTUNG.skeptisch); } this._sag(['funke', 'Das ist ein Dreieck.'], ['chalk', 'Das ist ein Sprungfeld. Los.']); } else if (!schlecht) { schlecht = true; this._sag(['funke', 'Ich hab dir doch gesagt, mit dem ganzen Zeug.'], ['chalk', 'Näher an die Treppe. Noch mal.']); } }
      if (!q) schlecht = false;
      if (t > 25 && !leiter) { leiter = this._punkt(tx - 1.4, tz + 1, 'Außentreppe hochklettern', () => d.blende(1, 0.2) || this._spaeter(0.3, () => { d.spieler.setzeOrt(-101.5, tz, Math.PI / 2, DACH_HOEHE + 0.2); d.blende(0, 0.4); })); }
      if (k.boden && k.y > DACH_HOEHE - 0.6 && k.x < DACH.x1 + 0.2) { if (!oben) { oben = t; const p = this.partner; if (p) this._hoch(p, tz + 1.4); this._sag(['chalk', 'Siehst du? Kunst.']); } }
      if (oben && t - oben > 2 && this._gesagt()) { if (this.d.spiel.heldId !== 'chalk' && this.partner?.name === 'chalk') return true; if (this.partner) return true; }
      return false;
    };
  }
  // up onto the roof: she just hops; he takes a run, bends his knees and comes down with all his gear
  _hoch(p, z) {
    const q = p.d, schwer = p.name === 'funke'; blick(q, null); halte(q, 'zweifel', null);
    this._pfad(q, [[DACH.x1 + (schwer ? 3.2 : 1.6), z]], 3.5, () => this._pfad(q, [[DACH.x1 + 1.2, z]], schwer ? 4.5 : 3, () => {
      geste(q, 'ducken', schwer ? 0.6 : 0.35);
      this._spaeter(schwer ? 0.45 : 0.22, () => this._pfad(q, [[DACH.x1 - 2.4, z, DACH_HOEHE]], schwer ? 3 : 4, () => { geste(q, schwer ? 'wucht' : 'landen'); if (schwer) this.d.klang.blech(0.45, false); }));
    }));
  }
  _dachPartner() { return this._partner(this.d.spiel.heldId === 'chalk' ? 'funke' : 'chalk', -104, 2.5, DACH_HOEHE); }
  // 3.3: a painted door on the wall fools the two who follow
  _s_dach() {
    const d = this.d, [x, z] = ORT.dachTuer, y = DACH_HOEHE; this.duo = this.duo || {}; this._dachPartner(); let A = null, fertig = false;
    const wand = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.2), new THREE.MeshStandardMaterial({ color: '#93402f', roughness: 0.95 })); this._hol('brandwand', () => this._ding(wand, -105.5, y + 1.3, -2.7));
    this._sag(['funke', 'Die sind direkt unter uns.'], ['chalk', 'Dann geben wir ihnen einen Ausgang.']);
    this._marke(-105.5, -2.3);
    this._punkt(-105.5, -1.9, 'Eine Tür an die Wand malen', () => {
      this.P = []; this._ton('dose'); const sch = this._ding(B9.schild('KEIN DURCHGANG'), -105.5, y + 1.4, -2.57), tuer = this._ding(B9.malTuer(), -105.5, y + 1.2, -2.55); tuer.o.scale.set(0.02, 0.02, 1); void sch;
      const V = [-101.5, -100.5].map((vx, i) => { const q = this._figur('gegner', vx, 3.8 - i, { y }); return q; });
      let t = 0; tuer.lauf = (q, dt) => { t += dt; const s = weich(t / 0.6); tuer.o.scale.set(Math.max(0.02, s), Math.max(0.02, s), 1); if (t > 4) { tuer.o.material.opacity = Math.max(0, 1 - (t - 4) / 1.5); } };
      A = this._ablauf([
        [0.8, () => { this._sag(['gegner', 'Da! Die Tür!']); if (this.partner?.name === 'chalk') geste(this.partner.d, 'zeig'); V.forEach((q, i) => this._pfad(q, [[-105.2 - i * 0.6, -1.6 + i * 0.2, y]], 3.4, () => geste(q, 'bremsen'))); }],
        [4.2, () => this._ton('dose')],
        [5.8, () => { d.klang.blech(0.7, false); geste(V[0], 'schreck'); blick(V[1], [V[0].fig.position.x, V[0].fig.position.z]); this._sag(['gegner', '… Kein Durchgang.'], ['chalk', 'Lesen hätte geholfen.']); }],
        [7, () => { for (const q of V) this._pfad(q, [[-101, 4, y], [-92, 4]], 4, () => this.bild.weg(q)); fertig = true; }],
      ]);
    }, { weit: 2.6 });
    return (dt) => { if (A) A(dt); return fertig && this._gesagt(); };
  }
  _wohnungHer() { return this._hol('wohnung', () => this._wohnung('mission')); }
  _aydinHer() { return this._hol('aydin', () => this._figur('aydin', -168.4, -76.8, { gier: -1.6, y: WOHN_HOEHE })); }
  // fall the last metres onto the floor y and take the landing
  _fall(q, y, h, dauer, name) {
    let u = 0; q.o.visible = true; q.fig.position.y = y + h;
    q.lauf = (e, dt) => { u = Math.min(1, u + dt / dauer); q.fig.position.y = y + h * (1 - u * u); if (u >= 1) { q.lauf = null; geste(q, name); if (name === 'wucht') this.d.klang.blech(0.45, false); } };
  }
  // 3.4: shoes off. Over the roofs to Willow Street in one cut, then both come down on her balcony: she pushes a pot
  // out of the way, Chalk lands lightly, Funke heavily, the watering can goes over and she catches it by the handle.
  _s_schuhe() {
    const d = this.d, y = WOHN_HOEHE; this._wohnungHer(); const a = this._aydinHer(), p = this._dachPartner(); this.duo = null;
    const ich = p.wer === 'funke' ? 'chalk' : 'funke', orte = { chalk: [-170.5, -77.9], funke: [-170.2, -74.9] };
    const [sx, sz] = ich === 'funke' ? orte.funke : [-170.2, -74.9], [px, pz] = ich === 'funke' ? orte.chalk : [-170.5, -77.9];
    const [kx, kz] = ich === 'funke' ? [-170.4, -75.9] : [-170.45, -77];
    const kn = this._hol('kanne', () => this._ding(B9.kanne(), kx, y, kz)), topf = this._hol('topf', () => this._ding(B9.topf(), -170.35, y, -76.6));
    let A = null, fertig = false, t = 0, kippt = 0, haelt = 0, schiebt = 0;
    const ab = ich === 'chalk' ? 0.45 : 0.85, hoehe = ich === 'chalk' ? 1.8 : 2.4; let gelandet = false;
    d.spieler.gesperrt = true; d.anzeige.hinweis('Über die Dächer zur Willow Street', 2.4); d.blende(1, 0.25); this._marke(...ORT.wohnung);
    const sieh = (wer) => { if (wer === 'ich') blick(a, [d.spieler.k.x, d.spieler.k.z]); else blick(a, [p.fig.position.x, p.fig.position.z]); this._schau(a, ...a.blickZu); };
    return (dt) => {
      t += dt;
      if (!A && t > 0.45) {
        d.blende(0, 0.3); d.spieler.nick = -0.4; d.welt.marke(null);
        p.lauf = null; p.fig.position.set(px, y, pz); p.o.visible = false; a.lauf = null; a.fig.position.set(-169.75, y, -76.6); this._schau(a, -170.6, -76.6);
        this._schau(p, a.fig.position.x, a.fig.position.z);
        A = this._ablauf([
          [0.05, () => geste(a, 'tritt')],
          [0.2, () => { schiebt = 1; d.klang.schritt?.(); }],
          [0.45, () => { if (p.wer === 'chalk') this._fall(p, y, 1.8, 0.4, 'landen'); }],
          [0.85, () => { if (p.wer === 'funke') this._fall(p, y, 2.4, 0.5, 'wucht'); }],
          [1.35, () => { kippt = 1; d.klang.blech(0.5, false); this._pfad(a, [[-169.95, kz + (kz > a.fig.position.z ? -0.35 : 0.35), y]], 4, () => this._schau(a, kx - 0.3, kz)); }],
          [1.55, () => { geste(a, 'greifen', 0.45); halte(a, 'kanne', { arm_r: [0.75, -0.1] }); haelt = 0.001; }],
          [1.95, () => { sieh('ich'); this._sag(['aydin', 'Schuhe aus.']); }],
          [2.4, () => { sieh('er'); halte(p, 'scham', HALTUNG.beschaemt); }],
          [2.9, () => sieh('ich')],
          [3.6, () => { fertig = true; }],
        ]);
      }
      // the player is still in the air until it is their turn, then gravity does the rest
      if (A && !gelandet) { if (t < 0.45 + ab) d.spieler.setzeOrt(sx, sz, blickt([sx, sz], [sx + 0.2, sz - 3]), y + hoehe); else if (d.spieler.k.boden) { gelandet = true; if (ich === 'funke') d.klang.blech(0.4, false); d.spieler.nick = -0.45; } }
      if (A) A(dt);
      if (schiebt) topf.o.position.x = Math.max(-170.85, topf.o.position.x - dt * 1.9);
      if (kippt && !haelt) kn.o.rotation.z = Math.min(1.4, kn.o.rotation.z + dt * 7);
      if (haelt) { haelt = Math.min(1, haelt + dt * 6); const f = a.fig, w = f.rotation.y; kn.o.position.lerp(_hand.set(f.position.x + Math.sin(w) * 0.42 - Math.cos(w) * 0.2, y + 0.62, f.position.z + Math.cos(w) * 0.42 + Math.sin(w) * 0.2), haelt); kn.o.rotation.z *= 1 - haelt; }
      if (fertig && this._gesagt()) {
        halte(a, 'kanne', null); halte(p, 'scham', null); blick(a, null); kn.o.position.set(a.fig.position.x - 0.4, y, a.fig.position.z + 0.3); kn.o.rotation.z = 0;
        d.spieler.gesperrt = false; return true;
      }
      return false;
    };
  }
  _s_tee() {
    const d = this.d, y = WOHN_HOEHE, tv = this._wohnungHer(), a = this._aydinHer(), p = this._dachPartner(); let A = null, fertig = false, an = 0;
    const [tx, tz] = ORT.tisch; this._marke(tx, tz); this._pfad(a, [[-169.25, -76.8, y], [-167, -78.4, y]], 1.4);
    // your partner walks round the table and sits down on the sofa
    this._pfad(p, [[-169.25, -76.8, y], [-168, -77.2, y], [-166, -76.9, y], [-165.5, -74.9, y], [-166.5, -74.1, y]], 1.8, () => { p.sitzt = true; halte(p, 'tisch', HALTUNG.tisch); }, Math.PI);
    this._punkt(tx, tz, 'An den Tisch setzen', () => {
      this.P = []; d.spieler.gesperrt = true; d.lauf.waffen = 'keine'; d.spieler.auge = 1.12; d.spieler.gier = blickt([d.spieler.k.x, d.spieler.k.z], [-166.4, -74.3]); d.spieler.nick = -0.12; this.d.held.heile(999);
      this._sag(['chalk', 'Ich hab nur gesehen, wie du mit dem Bullen geredet hast.'], ['funke', 'Und der Kaffee?'], ['chalk', 'Der war einfach da.'], ['chalk', 'Levin sollte die Kapsel zum Daily Pulse bringen. Darauf sind die Aufzeichnungen der manipulierten Ampelanlage.']);
      A = () => {
        if (!an && this._gesagt()) { an = 1; this._pfad(a, [[-164.7, -77.9, y]], 1.2, () => geste(a, 'greifen')); d.spieler.gier = blickt([d.spieler.k.x, d.spieler.k.z], [-163.75, -76.8]); d.spieler.nick = -0.1; blick(p, [-163.75, -76.8]); tv.userData.zeig(true, true, 'EILMELDUNG'); this._sag(['tv', 'Ein Angehöriger der Feuerwache 9 steht unter Verdacht, den Fahrzeugbrand selbst verursacht zu haben.']); }
        else if (an === 1 && this._gesagt()) { an = 2; blick(p, [d.spieler.k.x, d.spieler.k.z]); d.spieler.gier = blickt([d.spieler.k.x, d.spieler.k.z], [-166.4, -74.3]); this._spaeter(2.5, () => { fertig = true; }); }
      };
    }, { weit: 1.6, y });
    return (dt) => { if (A) A(dt); if (fertig) { d.spieler.gesperrt = false; d.spieler.auge = d.spieler.augeGrund; d.lauf.waffen = 'alle'; p.sitzt = false; halte(p, 'tisch', null); blick(p, null); return true; } return false; };
  }

  // 4.1: the newspaper
  _redaktionHer() {
    const y = RED_HOEHE;
    this._hol('blaetter', () => { this._blaetter('mission'); return true; });
    const tv = this._hol('tv', () => this._ding(B9.monitor(), -166.3, y + 0.82, -16.1, Math.PI + 1.9));   // turned to Mara until she shows it
    const mara = this._hol('mara', () => this._figur('mara', -167.6, -16.4, { gier: 2.3, y }));
    return { tv: tv.o, mara };
  }
  _s_zeitung() {
    const d = this.d, [x, z] = ORT.redaktion; d.setzeZeit('tag'); this.w.s.zeit = 'tag'; this._redaktionHer();
    const kind = this._hol('kind', () => this._figur('kind', x + 2.6, z - 1.6)), erw = this._hol('erw', () => this._figur('alt', x + 3.4, z - 1.3)), nora = this._hol('nora', () => this._figur('nora', x + 1.4, z - 3));
    const blatt = B9.zeitung(0.9); blatt.position.set(0, 1.15, 0.35); erw.fig.add(blatt); halte(erw, 'blatt', HALTUNG.tragen); let A = null, klappt = 0;
    this._marke(x, z); this.partner = null; this._partner('chalk', x + 3, z + 1);
    return (dt) => {
      const k = d.spieler.k;
      if (!A && this._da(ORT.redaktion, 6)) A = this._ablauf([
        [0, () => { this._schau(kind, k.x, k.z); geste(kind, 'zeig', 1.1); this._sag(['kind', 'Guck mal. Das ist der!']); }],
        [0.5, () => { klappt = 0.001; this._schau(erw, k.x, k.z); }],   // the grown-up shuts the paper in a hurry
        [1.1, () => { halte(erw, 'blatt', null); halte(erw, 'scham', HALTUNG.beschaemt); this._pfad(erw, [[x + 7, z - 3]], 2.2); this._pfad(kind, [[x + 7.6, z - 3.4]], 2.4); }],
        [1.8, () => { this._pfad(nora, [[x + 1.2, z - 2.1]], 2, () => { this._schau(nora, k.x, k.z); geste(nora, 'zeig', 1.6); this._spaeter(1.7, () => geste(nora, 'huefte', 2)); }); this._sag(['nora', 'Der hat den Jungen aus dem Feuer gezogen! Lest doch mal richtig!'], ['mara', 'Funke? Ich bin Mara. Komm her, das musst du sehen.']); }],
      ]);
      if (klappt && klappt < 1) { klappt = Math.min(1, klappt + dt * 2.5); blatt.scale.x = 1 - klappt * 0.85; if (klappt === 1) blatt.visible = false; }
      return !!A && A(dt) && this._gesagt();
    };
  }
  // the cut video; [F] shows it again. Understandable without sound: captions and picture
  _video(tv, original, dann) {
    const L = original ? [['Aufnahme 08:42:07 · Die Hochbahn: ein Doppelschlag', false, false], ['Feuer unter der Haube, niemand am Wagen', false, true], ['Erst jetzt: Funke mit der Axt', true, true]]
      : [['SCHNITT 1 · Funke setzt die Axt an · Doppelschlag der Hochbahn', true, false], ['SCHNITT 2 · Flammen · derselbe Doppelschlag noch einmal', false, true], ['Die Sekunden davor fehlen', false, true]];
    let t = 0, i = -1; return (dt) => { t += dt; const n = Math.floor(t / 2.4); if (n !== i && n < L.length) { i = n; const [s, axt, feuer] = L[n]; tv.userData.zeig(axt, feuer, original ? 'ORIGINAL' : 'DAILY PULSE · VIDEO'); this.d.anzeige.rede('Video', s, 2.4); if (n < (original ? 1 : 2)) this._ton('bahn'); } if (t > L.length * 2.4) { dann && dann(); return true; } return false; };
  }
  _s_video() {
    const d = this.d, { tv, mara } = this._redaktionHer(), [x, z] = ORT.redaktionTisch, y = RED_HOEHE;
    const c = this._partner('chalk', -168, -18.4, y); c.fig.position.set(-168, y, -18.4); this._schau(c, -166.3, -16.1);
    let V = null, gesehen = 0, fertig = false; this._marke(x, z);
    const spiel = () => { geste(mara, 'greifen', 0.9); d.lauf.waffen = 'keine'; d.spieler.setzeOrt(x, z, blickt([x, z], [x, z + 1]), y + 0.05); d.spieler.nick = -0.27; V = this._video(tv, false, () => { V = null; if (!gesehen++) { this._sag(['funke', 'Die Bahn. Zweimal derselbe Schlag. Das ist geschnitten.'], ['mara', 'Der Mann, der das gebracht hat, wollte warten, bis es gedruckt ist.']); } this._punkt(x, z, 'Noch mal ansehen', () => { this.P = []; spiel(); }, { weit: 2.4, y }); }); };
    this._punkt(x, z, 'Kapsel übergeben und Video ansehen', () => { this.P = []; this.w.s.kapsel = 'mara'; this.w.s.variante || (this.w.s.variante = 'gefangen'); this._schau(mara, d.spieler.k.x, d.spieler.k.z); spiel(); }, { weit: 2.4, y });
    return (dt) => { if (V) { tv.rotation.y += (Math.PI - tv.rotation.y) * Math.min(1, dt * 4); V(dt); } if (gesehen && !V && this._gesagt()) fertig = true; if (fertig) this.P = []; return fertig; };
  }
  // 4.2: somebody on the barber's roof across the avenue
  _s_kamera() {
    const d = this.d; this._redaktionHer(); const p = this._partner('chalk', -168, -18.4, RED_HOEHE);
    const [bx, bz, by] = BEN_DACH, ben = this._hol('ben', () => this._figur('ben', bx - 0.45, bz - 0.25, { gier: -1.9, y: by + 0.75 })); this._hol('tritt', () => this._ding(B9.tisch(0.8, 0.8), bx - 0.45, by, bz - 0.25)); let blitz = null, luke = null, t = 0, klappt = 0;
    const kam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.16), new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.4, metalness: 0.5 })); kam.position.set(0, 1.42, 0.42); ben.fig.add(kam); halte(ben, 'kamera', HALTUNG.kamera);
    const A = this._ablauf([
      [0, () => { blitz = this._ding(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 4) })), bx - 0.5, by + 1.5, bz); const x = -165.45, z = -16.75; d.lauf.waffen = 'keine'; d.spieler.setzeOrt(x, z, blickt([x, z], [bx, bz]), RED_HOEHE + 0.05); d.spieler.nick = Math.atan2(by + 1.2 - (RED_HOEHE + 1.7), Math.hypot(bx - x, bz - z)); d.klang.tick();
        luke = this._ding(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.1).translate(0, 0, 0.55), new THREE.MeshStandardMaterial({ color: '#4a4a50', roughness: 0.6, metalness: 0.4 })), bx + 1.4, by + 0.06, bz + 0.4).o; luke.rotation.x = -1.9; }],
      [0.3, () => { if (blitz) this.bild.weg(blitz); this._schau(p, bx, bz); }],
      [0.65, () => { klappt = 0.001; geste(p, 'zeig', 1.2); this._sag(['chalk', 'Da! Der mit der Kamera!']); }],
      [1.15, () => { kam.visible = false; halte(ben, 'kamera', null); this._pfad(ben, [[bx + 1.4, bz + 0.9, by]], 2.4); }],
      [1.9, () => { this.bild.weg(ben); delete this.cache.ben; d.klang.blech(0.8, false); this._sag(['funke', 'Alte Jacke, altes Abzeichen. Feuerwache 9.']); }],
    ]);
    return (dt) => { t += dt; if (klappt && klappt < 1) { klappt = Math.min(1, klappt + dt * 2.2); kam.scale.x = 1 - klappt * 0.6; kam.position.y = 1.42 - klappt * 0.35; } if (luke && t > 1.9) luke.rotation.x = Math.min(0, luke.rotation.x + dt * 8); const z = A(dt); return z && t > 3; };
  }
  // 4.3: two ways; the other one takes a sensible one on her own
  _s_verfolgung() {
    const d = this.d, ben = this._hol('ben', () => this._figur('ben', ...ORT.tor)), p = this._partner(this.d.spiel.heldId === 'chalk' ? 'funke' : 'chalk', ORT.redaktion[0] + 3, ORT.redaktion[1] + 1);
    this.duo = {}; const P = [ORT.tor, [-116, -36.5], [-104, -37], [-96, -33], [-95.4, -20], [-95.4, -34], ORT.benEnde]; ben.lauf = null;
    d.lauf.waffen = 'alle'; p.fig.position.set(ORT.redaktion[0] + 2, this.boden(ORT.redaktion[0] + 2, ORT.redaktion[1] - 1), ORT.redaktion[1] - 1);   // out of the newsroom
    const J = new Jagd(P, { tempo: 6.6, verloren: 1e9, fang: 2.4 }); const alt = this._figur('alt', ORT.benEnde[0] - 1.4, ORT.benEnde[1] + 1.2);
    let t = 0, tor = false, pu = 0; this._pfad(p, [[-130, -30], [-105, -33], [-97, -36]], 4.8);
    this._punkt(-97, -31, 'Das Hoftor zuschlagen', () => { this.P = []; tor = true; d.klang.blech(1, true); this._ding(new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 3.4), new THREE.MeshStandardMaterial({ color: '#23262b', metalness: 0.6, roughness: 0.5 })), -96.6, this.boden(-96.6, -29) + 1.1, -29); this._sag(['funke', 'Hier geht\'s nicht weiter.']); }, { weit: 2.4 });
    this._sag(['chalk', 'Ich nehm die Dächer. Schneid ihm unten den Weg ab!']);
    return (dt) => {
      t += dt; const k = d.spieler.k, f = ben.fig, pf = p.fig.position, r = J.schritt(dt, k), nahP = this.partner && weg([pf.x, pf.z], [J.x, J.z]) < 1.8;
      const vx = J.x - f.position.x, vz = J.z - f.position.z, v = Math.hypot(vx, vz) / Math.max(dt, 1e-3); if (v > 0.3) f.rotation.y = Math.atan2(vx, vz); f.position.set(J.x, this.boden(J.x, J.z), J.z); f.userData.gehe && f.userData.gehe(v > 0.5 ? Math.sin(t * 15) * 0.7 : 0);
      this._marke(Math.round(J.x), Math.round(J.z));
      if (this.partner && !this.partner.d.lauf && (pu -= dt) <= 0) { pu = 1.5; this._pfad(this.partner.d, [P[Math.min(P.length - 1, J.i + 1)]], 4.8); }
      const spaet = r === 'wartet' || t > 45;
      if (r === 'gefangen' || tor && J.i >= 4 || nahP && t > 12 || spaet) {
        if (spaet && r !== 'gefangen') {
          this._spaeter(0.1, () => { this._schau(alt, ...ORT.benEnde); this._schau(ben, alt.fig.position.x, alt.fig.position.z); halte(ben, 'tuer', HALTUNG.reichen); geste(alt, 'nicken', 1.4); this._spaeter(2.5, () => geste(alt, 'zeig', 1.6)); this._spaeter(5, () => { halte(ben, 'tuer', null); geste(ben, 'schreck'); halte(ben, 'scham', HALTUNG.beschaemt); }); });
          this._sag(['ben', 'Nach Ihnen.'], ['alt', 'Sehr aufmerksam, junger Mann. Wissen Sie, früher hat man das noch gelernt, mein Vater hat immer gesagt …'], ['ben', '… Verdammt.']); f.position.set(ORT.benEnde[0], this.boden(...ORT.benEnde), ORT.benEnde[1]);
        }
        else this._sag(['ben', 'Schon gut! Schon gut. Ich setz mich.']);
        this.duo = null; this.P = []; f.userData.gehe && f.userData.gehe(0); return true;
      }
      return false;
    };
  }
  _s_ben() {
    const d = this.d, [bx, bz] = ORT.benEnde, ben = this._hol('ben', () => this._figur('ben', bx, bz)); ben.lauf = null; ben.fig.position.set(bx, this.boden(bx, bz), bz); ben.sitzt = true; halte(ben, 'tuer', null); halte(ben, 'scham', null); halte(ben, 'abzeichen', HALTUNG.abzeichen);
    this._hol('stufe', () => this._ding(B9.stufe(), bx, this.boden(bx, bz), bz));
    this._partner(this.d.spiel.heldId === 'chalk' ? 'funke' : 'chalk', bx + 1.6, bz + 1); let fertig = false, sprich = false;
    this._schau(ben, bx + 1.6, bz + 1);
    const jetzt = [ben.fig.position.x, ben.fig.position.z]; this._marke(...jetzt);
    this._punkt(jetzt[0], jetzt[1], 'Mit Ben reden', () => { this.P = []; sprich = true; d.welt.marke(null); this._schau(ben, d.spieler.k.x, d.spieler.k.z); this._sag(['ben', 'HELIX hat mich für Aufnahmen einer Übung bezahlt.'], ['ben', 'Als ich gesehen hab, wen ihr da aus dem Wagen zieht, lief die Kamera schon.'], ['funke', 'Und dann hast du\'s trotzdem abgegeben.'], ['ben', 'Ich brauchte das Geld. Dein Rekorder sichert sich selbst, in der Wache.'], ['ben', 'Ruiz hat uns immer die Rekorder doppelt sichern lassen.']); }, { weit: 2.6 });
    return () => { if (weg([d.spieler.k.x, d.spieler.k.z], jetzt) < 6) d.welt.marke(null); if (sprich && this._gesagt()) fertig = true; return fertig; };   // the beam would hide him
  }

  // 5.1: suspended
  _s_suspendierung() {
    const d = this.d, [sx, sz] = ORT.schreibtisch, y = this.boden(sx, sz);
    this._hol('pult', () => this._ding(B9.tisch(1.5, 0.75), sx, y, sz - 0.9));
    const r = this._hol('ruiz', () => this._figur('ruiz', sx, sz + 0.1, { gier: Math.PI })); r.sitzt = true; halte(r, 'tisch', HALTUNG.tisch);
    this._hol('sitz', () => this._ding(B9.stuhl(), sx, y, sz + 0.1, Math.PI));
    const box = this._hol('karton', () => this._ding(B9.karton(), sx + 0.35, y + 0.8, sz - 0.55));
    const lade = this._hol('lade', () => this._ding(B9.ladestation(), 30.55, 1.3, ORT.rekorder[1], Math.PI / 2)); lade.o.userData.rek.visible = false;
    let A = null, fertig = false, t = -1; this._marke(sx, sz - 1.4); this._sag(['ruiz', 'Setz dich nicht. Das geht schnell.']);
    const helm = this._hol('helm', () => this._ding(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, 7, 0, 1.6), new THREE.MeshStandardMaterial({ color: '#e0a92e', roughness: 0.45 })), 0, -9, 0));
    const schl = this._hol('schluessel', () => this._ding(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), new THREE.MeshStandardMaterial({ color: '#c9d0da', metalness: 0.8, roughness: 0.3 })), 0, -9, 0));
    const rek = this._hol('rek', () => this._ding(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.07), new THREE.MeshStandardMaterial({ color: '#ff8a32' })), 0, -9, 0));
    this._punkt(sx, sz - 1.7, 'Ausrüstung abgeben', () => {
      this.P = []; d.spieler.gesperrt = true; d.lauf.waffen = 'keine'; d.welt.waffen('keine'); d.welt.marke(null); d.spieler.gier = blickt([d.spieler.k.x, d.spieler.k.z], [sx, sz]); d.spieler.nick = -0.4; t = 0;
      this._sag(['ruiz', 'Bis das geklärt ist, bleiben Helm, Schlüssel und Rekorder hier.']);
      A = this._ablauf([
        [0, () => geste(r, 'greifen', 0.6)],   // he pushes the box across
        [0.95, () => { d.klang.blech(0.3, false); d.klang.tick(); }],
        [2.15, () => halte(r, 'nimm', HALTUNG.reichen)],
        [2.7, () => { halte(r, 'nimm', null); halte(r, 'tisch', null); r.sitzt = false; halte(r, 'traegt', HALTUNG.tasse); this._hand(null);
          this._pfad(r, [[44, 66], [31.6, ORT.rekorder[1]]], 3.4, () => { halte(r, 'traegt', null); geste(r, 'greifen'); rek.o.visible = false; lade.o.userData.rek.visible = true; this._ton('doppelton'); this.w.s.rekorder = 'station'; this._sag(['ruiz', 'Morgen früh holt ihn die interne Ermittlung ab.']); this._pfad(r, [[44, 66], [sx, sz + 0.1]], 3, () => { this._schau(r, sx, sz - 4); r.sitzt = true; halte(r, 'tisch', HALTUNG.tisch); fertig = true; }); }); }],
      ]);
    }, { halten: 0.6, weit: 2.4 });
    // box pushed (0–0.45), helmet down (0.45–0.95), keys slide (0.95–1.35), you hold on to the recorder (1.35–2.15), Ruiz takes it (2.15–2.7)
    return (dt) => {
      if (A) A(dt);
      if (t >= 0) {
        t += dt; const u = (a, b) => weich((t - a) / (b - a)); box.o.position.z = sz - 0.55 - 0.5 * u(0, 0.45);
        if (t >= 0.45 && t < 2.7) {
          const hin = [sx - 0.3, y + 0.82, sz - 1.1], vor = this._bei(0.18, 0.55, 1.12);
          if (t < 0.95) { const p = zwischen(vor, hin, u(0.45, 0.9)); helm.o.position.set(...p); this._hand([p[0], p[1] + 0.14, p[2]], 0.5); }
          else if (t < 1.35) { const p = zwischen([sx - 0.05, y + 0.81, sz - 1.3], [sx + 0.08, y + 0.81, sz - 0.8], u(0.95, 1.35)); schl.o.position.set(...p); schl.o.rotation.x = -1.57; this._hand(zwischen(this._bei(0.15, 0.55, 1.05), [p[0], p[1] + 0.12, p[2] - 0.25], u(0.95, 1.1)), 0.2); }
          else {
            const halt = this._bei(0.12, 0.6, 1.2), ruizHand = [sx + 0.12, y + 1.05, sz - 0.45], p = t < 2.15 ? [halt[0], halt[1] + Math.sin(t * 9) * 0.008 - 0.06 * u(1.6, 1.9) + 0.06 * u(1.9, 2.15), halt[2]] : zwischen(halt, ruizHand, u(2.15, 2.6));
            rek.o.position.set(...p); if (t < 2.45) this._hand([p[0], p[1] - 0.1, p[2]], 0.9); else this._hand(null);
          }
        }
        if (t >= 2.7 && !fertig && r.lauf) { const f = r.fig, w = f.rotation.y; rek.o.position.set(f.position.x + Math.sin(w) * 0.35, f.position.y + 1.05, f.position.z + Math.cos(w) * 0.35); }
      }
      if (fertig && this._gesagt()) { d.spieler.gesperrt = false; return true; }
      return false;
    };
  }
  _s_schluessel() {
    const d = this.d, c = this._partner('chalk', ORT.haupttor[0], 39.2); this._schau(c, ORT.haupttor[0], 50); this._marke(ORT.haupttor[0], 40.8); let sprich = false;   // an arm's length, not in her face
    this._punkt(ORT.haupttor[0], 40.8, 'Zu Chalk', () => { this.P = []; sprich = true; d.welt.marke(null); d.lauf.waffen = 'keine'; d.welt.waffen('keine'); d.spieler.nick = -0.2; this._schau(c, d.spieler.k.x, d.spieler.k.z); this._sag(['chalk', 'Schlüssel?']); this._spaeter(2.2, () => { d.anzeige.hinweis('Du zeigst deine leere Hand. Sie reicht dir wortlos ihre Spraydose.', 3.6); this._ton('dose'); }); }, { weit: 2.6 });
    let t = 0;
    return (dt) => {
      if (sprich) {
        t += dt;
        if (t > 1.2 && t < 5) {   // your empty, open hand; then she lays the can in it
          const offen = this._bei(0.12, 0.62, 1.15); this._hand(zwischen(this._bei(0.3, 0.3, 0.8), offen, (t - 1.2) / 0.6), t > 3.7 ? 0.85 : 0);
          if (t > 2.4) { halte(c, 'dose', HALTUNG.reichen); const f = c.fig, w = f.rotation.y, von = [f.position.x + Math.sin(w) * 0.5, f.position.y + 1.2, f.position.z + Math.cos(w) * 0.5]; const dose = this._hol('dose', () => this._ding(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 12), new THREE.MeshStandardMaterial({ color: '#42dccb', metalness: 0.5, roughness: 0.35 })), 0, -9, 0)); dose.o.position.set(...zwischen(von, [offen[0], offen[1] + 0.1, offen[2]], (t - 2.9) / 0.8)); if (t > 3.9) halte(c, 'dose', null); }
        }
        if (t >= 5) { halte(c, 'dose', null); this._hand(null); if (this.cache.dose) { this.bild.weg(this.cache.dose); delete this.cache.dose; } }
      }
      return sprich && t > 5 && this._gesagt();
    };
  }
  _s_nacht() {
    const d = this.d, c = this._partner('chalk', ORT.rueckseite[0] + 1.6, ORT.rueckseite[1] + 1); this._schau(c, ORT.rueckseite[0], ORT.rueckseite[1]);
    this._marke(...ORT.rueckseite); let los = false;
    this._sag(['chalk', 'Sag Bescheid, wenn du reinwillst. Hinten, wo keiner guckt.']);
    this._punkt(ORT.rueckseite[0], ORT.rueckseite[1], 'Bis heute Nacht warten', () => { this.P = []; this._blende(() => { d.setzeZeit('nacht'); this.w.s.zeit = 'nacht'; this.himmel = 'eskalation'; los = true; }); }, { weit: 2.8 });
    let t = 0; return (dt) => { if (los) t += dt; return t > 0.8; };
  }
  // 5.2 and 5.3: your own station, people who know you
  _s_einbruch() {
    const d = this.d; if (d.spiel.zeit !== 'nacht') d.setzeZeit('nacht'); d.lauf.waffen = 'keine'; d.welt.waffen('keine');
    this.bild.raeume('ruiz');
    const lade = this._hol('lade', () => this._ding(B9.ladestation(), 30.55, 1.3, ORT.rekorder[1], Math.PI / 2)); void lade;
    const c = this._partner('chalk', ORT.seitentorAussen[0] - 0.5, 60.5);
    const W = [['wehr1', [50, 58], -1.4, 'wasser'], ['wehr2', [35.4, 68], 3.0, 'spind'], ['wehr3', [50.5, 64.5], -2.2, 'sitzt']].map(([n, [x, z], g, was]) => { const q = this._hol(n, () => this._figur(n, x, z, { gier: g })); if (was === 'sitzt') { q.sitzt = true; halte(q, 'tisch', HALTUNG.tisch); this._hol('bank', () => this._ding(B9.stuhl(), x, this.boden(x, z), z, g)); } if (was === 'wasser') halte(q, 'flasche', HALTUNG.tasse); return { q, x, z, g, was, w: new Wahrnehmung(), t: Math.random() * 6, hit: 0 }; });
    const jacke = this._hol('jacke', () => this._ding(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.16), new THREE.MeshStandardMaterial({ color: '#2b3350', roughness: 0.9 })), 35.4, 1.25, 69.1));
    const flasche = this._hol('flasche', () => this._ding(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 10), new THREE.MeshStandardMaterial({ color: '#8fd3e8', roughness: 0.2, metalness: 0.2 })), 0, -9, 0));
    const inHand = (f) => flasche.o.position.set(f.position.x + Math.sin(f.rotation.y) * 0.38 - Math.cos(f.rotation.y) * 0.22, f.position.y + 1.08, f.position.z + Math.cos(f.rotation.y) * 0.38 + Math.sin(f.rotation.y) * 0.22);
    let laut = 0, entdeckt = 0, gefuehrt = false, drin = false, eingang = null, t = 0, warn = 0; this.w.s.eingang = null;
    const rein = (x, z, gier, wie) => { eingang = wie; this.w.s.eingang = wie; this.P = []; d.blende(1, 0.2); this._spaeter(0.3, () => { d.spieler.setzeOrt(x, z, gier, 0.2); d.blende(0, 0.5); }); };
    this._punkt(ORT.seitentorAussen[0] + 0.8, ORT.seitentorAussen[1], 'Seitentor: Klinke unten halten', () => { this._ton('knarren', 0.25); rein(31.8, 57, -Math.PI / 2, 'leise'); }, { halten: 1.2, weit: 2.2, kurz: () => { this._ton('knarren', 1.6); laut = 1.5; rein(31.8, 57, -Math.PI / 2, 'seitentor'); } });
    this._punkt(ORT.rueckseite[0], ORT.rueckseite[1], 'Chalk: ein Sprungfeld aufs Vordach', () => { this._ton('dose'); rein(48, 69, 1.3, 'dach'); }, { weit: 2.4 });
    this._punkt(ORT.haupttor[0], 42.6, 'Einfach vorne reingehen', () => { eingang = 'haupttor'; this.w.s.eingang = eingang; this.P = []; gefuehrt = true; }, { weit: 2.4 });
    this._sag(['chalk', 'Drei Wege. Seitentor, Vordach, oder du klingelst.']);
    this._marke(...ORT.rekorder);
    const begleiten = () => { this.P = []; gefuehrt = true; const r = this._figur('ruiz', 44, 66); this._sag(['ruiz', 'Komm. Ich bring dich zum Spind, bevor du was umwirfst.']); this._pfad(r, [[34, 62], [32.5, 63]], 2.4, () => this._schau(r, d.spieler.k.x, d.spieler.k.z)); };
    let fuehrt = false;
    return (dt) => {
      t += dt; const k = d.spieler.k, innen = k.x > 30 && k.x < 56 && k.z > 44 && k.z < 72; if (innen) drin = true;
      if (innen && !eingang) { eingang = k.z < 46 ? 'haupttor' : 'seitentor'; this.w.s.eingang = eingang; if (eingang === 'haupttor') gefuehrt = true; }
      if (gefuehrt && !fuehrt) { fuehrt = true; begleiten(); }
      laut = Math.max(0, laut - dt); const rennt = d.spieler.tempo > 4.2;
      for (const M of W) {
        const f = M.q.fig; if (M.was === 'wasser' && !M.ab) inHand(f);
        if (M.w.zustand === 'erkannt') continue; if (!M.hit) { M.t += dt; f.rotation.y = M.g + Math.sin(M.t * 0.45) * (M.was === 'sitzt' ? 0.25 : 0.6); }   // a noise: first of all they stop
        if (M.was === 'spind') jacke.o.position.z = 69.1 + Math.max(0, Math.sin(M.t * 0.7)) * 0.25;
        if (gefuehrt || !innen) continue;
        const z = M.w.schritt(dt, { x: f.position.x, z: f.position.z, gier: f.rotation.y }, k, rennt || laut > 0, d.raum.sicht(f.position.x, 1.5, f.position.z, k.x, 1.4, k.z));
        if (z === 'verdacht') { M.hit += dt;
          if (M.hit > 0.35 && M.was === 'wasser' && !M.ab) { M.ab = true; geste(M.q, 'buecken', 0.45); halte(M.q, 'flasche', null); flasche.o.position.y = this.boden(M.x, M.z) + 0.13; }   // puts the bottle down
          if (M.hit > 0.8) blick(M.q, [k.x, k.z]);   // head first, then the shoulders
          if (M.hit > 1.2) f.rotation.y += Math.atan2(Math.sin(zu([f.position.x, f.position.z], [k.x, k.z]) - f.rotation.y), Math.cos(zu([f.position.x, f.position.z], [k.x, k.z]) - f.rotation.y)) * Math.min(1, dt * 3); if (warn <= 0) { warn = 3; d.anzeige.hinweis('Jemand hat etwas gehört', 1.4); } }
        else if (z === 'unbemerkt') { M.hit = 0; blick(M.q, null); }
        else if (z === 'erkannt') {
          entdeckt++; blick(M.q, null); M.q.sitzt = false; halte(M.q, 'tisch', null); this._schau(M.q, k.x, k.z); this._sag(['wehr', 'Funke?']);
          if (entdeckt === 1) { this._spaeter(3, () => { this._sag(['wehr', 'Ich gehe jetzt noch mal Wasser holen.']); this._pfad(M.q, [[55, 52]], 1.5); }); } else gefuehrt = true;
        }
      }
      warn -= dt; void c;
      return drin && this._da(ORT.rekorder, 2.6) && this._gesagt();
    };
  }
  _s_aufnahme() {
    const d = this.d, [x, z] = ORT.rekorder; d.lauf.waffen = 'keine';
    const L = this._hol('lade', () => this._ding(B9.ladestation(), 30.55, 1.3, z, Math.PI / 2)), tv = this._hol('tv', () => this._ding(B9.monitor(), 30.7, 1.45, z + 0.95, Math.PI / 2)); let V = null, fertig = false; this._marke(x, z);
    this._punkt(x, z, 'Originalaufnahme abspielen', () => { this.P = []; this._ton('doppelton'); d.spieler.gier = blickt([d.spieler.k.x, d.spieler.k.z], [30.6, z + 0.9]); d.spieler.nick = 0; V = this._video(tv.o, true, () => { fertig = true; this._sag(['funke', 'Ein Schlag. Das Feuer war vor mir da.']); }); }, { weit: 2.4 });
    void L;
    return (dt) => { if (V && V(dt)) V = null; return fertig && this._gesagt(); };
  }
  _wandSzene() {
    const [x, z] = ORT.wand, r = this._hol('ruiz2', () => this._figur('ruiz', x + 1.4, 69.6, { gier: Math.PI }));
    this._hol('stuhl', () => { this._ding(B9.stuhl(), x + 1.4, 0, 69.5, Math.PI); this._ding(B9.tasse(), x + 2, 0.48, 69.5); return true; });
    return { r, x, z };
  }
  // 5.4: the chair in front of the black wall
  _s_stuhl() {
    const d = this.d, { r, x, z } = this._wandSzene(); this.bild.raeume('ruiz'); r.sitzt = true; halte(r, 'tasse', HALTUNG.tasse);
    let zieht = 0, lappen = false;
    let t = 0, A = null; this._marke(x + 1.4, 68.2); const licht = new THREE.PointLight(0xffd9a0, 0, 16, 1.6); licht.position.set(x, 3.4, 67); this._hol('licht', () => this.bild._dazu(licht, null, 'mission'));
    return (dt) => {
      if (!A && this._da([x + 0.6, z - 1.5], 5)) {
        d.klang.marker(true); d.welt.marke(null); d.spieler.gier = blickt([d.spieler.k.x, d.spieler.k.z], [x + 1.4, 69.5]);
        this._sag(['ruiz', STUHL[this.w.s.eingang] || STUHL.haupttor], ['ruiz', 'Hier. Eine versiegelte Kopie. Das Original bleibt für die Untersuchung.'], ['ruiz', 'Sie will übrigens ihren Kasten zurück.'], ['funke', 'Und wenn sie fragen, von wem ich das hab?'], ['ruiz', 'Dann sagst du ihnen die Wahrheit.'], ['ruiz', 'Aber die Wand hier warst du.']);
        this.w.s.kopie = true; A = this._ablauf([[0, () => { licht.intensity = 9; }]]);
        const bank = this._ding(B9.tisch(1.2, 0.5, '#7a4228'), x - 2.2, 0, 70.6); void bank; this._ding(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.12), new THREE.MeshStandardMaterial({ color: '#201c22' })), x - 2.4, 0.85, 70.6); this._ding(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.12), new THREE.MeshStandardMaterial({ color: '#d6a34c', metalness: 0.5 })), x - 2, 0.85, 70.6);
      }
      if (A) { A(dt); t += dt; }
      const rest = this.d.lauf.kampagne.funkListe.length;
      if (A && t > 1 && rest === 1 && !zieht) {   // "Then you tell them the truth": up, a second chair
        zieht = 0.001; r.sitzt = false; halte(r, 'tasse', null); const st = this._ding(B9.stuhl(), x + 2.8, 0, 70.4, Math.PI);
        this._pfad(r, [[x + 2.8, 69.9]], 1.4, () => { halte(r, 'zieht', HALTUNG.stuetzen); this._pfad(r, [[x + 1.2, 69.6]], 0.9, () => halte(r, 'zieht', null), Math.PI, true); st.lauf = (q, dt) => { st.o.position.x = Math.max(x + 0.4, st.o.position.x - dt * 0.9); st.o.position.z = Math.max(69.5, st.o.position.z - dt * 0.4); if (st.o.position.x <= x + 0.4) st.lauf = null; }; });
      }
      if (zieht && rest === 0 && !r.lauf && !lappen) { lappen = true; geste(r, 'buecken', 1.4); d.klang.blech(0.2, false); }
      return !!A && t > 1 && this._gesagt();
    };
  }
  _s_wandputzen() {
    const d = this.d, { r, x } = this._wandSzene(), lp = this._hol('lappen', () => this._ding(B9.lappen(), x - 0.2, 0.9, 71.25));
    this.bild.raeume('ruiz'); this.cache.russ || (this.cache.russ = this._russ(0, 'mission'));
    let putzt = -1, gegangen = false, t = 0;
    this._punkt(x - 0.2, 70, 'Wand weiter sauber machen', () => { this.P = []; putzt = 0; d.spieler.setzeOrt(x - 0.2, 70.2, Math.PI, 0.1); d.spieler.gesperrt = true; r.sitzt = false; halte(r, 'tasse', null); halte(r, 'zieht', null); this._pfad(r, [[x - 1.5, 70.4]], 1.2, () => { r.fig.rotation.y = 0; }); }, { weit: 2.4 });
    this._ziel('Mach die Wand sauber (F) oder geh');
    return (dt) => {
      t += dt;
      if (putzt >= 0) {
        putzt += dt; lp.o.position.set(x - 0.15 + Math.sin(putzt * 5.5) * 0.42, 1.3 + Math.cos(putzt * 11) * 0.14, 71.28); this._wischhand(lp.o); if (Math.floor(putzt / 0.55) !== Math.floor((putzt - dt) / 0.55)) this._ton('wischen');
        halte(r, 'putzt', { arm_r: [1.6 + Math.sin(putzt * 5.5) * 0.4, -0.1] });
        if (putzt > 2.5 && !this.cache.streif) { this.cache.streif = this._russ(2, 'mission'); this.cache.russ.visible = false; this.w.s.wand = true; this._ton('knarren'); this._sag(['chalk', 'Ich hab die Klinke unten gehalten!']); }
        if (putzt > 5 && this._gesagt()) { this._wischhand(null); d.spieler.gesperrt = false; return true; }
      } else if (d.spieler.k.z < 62 && t > 2) { if (!gegangen) { gegangen = true; this._ton('knarren'); this._sag(['chalk', 'Ich hab die Klinke unten gehalten!']); } return this._gesagt(); }
      return false;
    };
  }

  // ---------- every picture
  _radSchritt() {
    const e = this.d.eingabe, tab = e.tasten.has('Tab') || this.radTipp; this.radTipp = false;
    if (tab && !this.tabAlt && this.duo && this.partner) this._wechsle(); this.tabAlt = tab && e.tasten.has('Tab');
  }
  vor(dt) {
    const d = this.d, e = d.eingabe, k = d.spieler.k;
    if (this.tempoF < 1) { e.einmal.delete('sprung'); e.einmal.delete('umschalt'); e.feuer = false; }
    let p = null, bw = 9; for (const q of this.P) { const w = weg([k.x, k.z], [q.x, q.z]); if (w < q.weit && w < bw && Math.abs(k.y - (q.y ?? k.y)) < 2) { p = q; bw = w; } }
    const druck = e.einmal.has('schau') || this.fDruck, haelt = !!this.finger.f || e.haelt('schau');
    if (p) { e.einmal.delete('schau'); this.fDruck = false; }
    super.vor(dt); if (!this.an || d.lauf.pause) return;
    if (!p) return;
    if (!p.halten) { this.karte.griff(p.knopf); if (druck) { d.klang.tick(); this._fort(p); p.tu(); this.karte.griff(null); } return; }
    if (haelt) p.stand += dt / p.halten; else { if (p.stand > 0 && p.stand < 0.5 && p.kurz) { this._fort(p); p.kurz(); this.karte.griff(null); return; } p.stand = 0; }
    if (druck && !p.kurz && ++p.mal >= 2) p.stand = 1;   // the way without holding: press twice
    this.karte.griff(p.kurz ? p.knopf : `${p.knopf} (halten)`, Math.min(1, p.stand));
    if (p.stand >= 1) { d.klang.marker(true); this._fort(p); p.tu(); this.karte.griff(null); }
  }
  // residents after the video
  _rufen() { if (this.w.s.fertig.s9_4 && !this.w.s.mara) { const [wer, satz] = NACHREDE[(this.nachNr = (this.nachNr || 0) + 1) % NACHREDE.length]; this.d.anzeige.rede(wer, satz, 3.4); return; } super._rufen(); }
  _reden(ort) {
    const s = this.w.s;
    if (this.d.lauf.art === 'offen' && s.fertig.s9_5 && !s.mara && weg(ort, ORT.redaktionTisch) < 3.5) return { text: 'Mara die Sicherung geben', tu: () => { s.mara = true; this.d.anzeige.rede('Mara', 'Morgen steht die Gegendarstellung auf Seite eins.', 4); this._stadt(); this.sichere(); } };
    const e = this.d.lauf.art === 'offen' && erwachtReden(this, ort); if (e) return e;
    if (this.d.lauf.art === 'offen' && s.fertig.s9_3 && weg(ort, ORT.wohnung) < 3.5 && this.d.spieler.k.y > 2.5) return { text: 'Frau Aydin besuchen', tu: () => this.d.anzeige.rede('Frau Aydin', 'Schuhe aus. Dann gibt es Tee.', 3.4) };
    if (this.ruiz && weg(ort, this.ruizOrt) < 2.6) return { text: 'Mit Ruiz reden', tu: () => this.d.anzeige.rede('Ruiz', s.fertig.s9_5 ? 'Ich habe dich seit Tagen nicht gesehen. Offiziell.' : 'Fass nichts an.', 3.4) };
    return super._reden(ort);
  }
}
