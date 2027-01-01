// HEIST 04 in the free city: Echo's price, the door of the Ashby Collection, the three cursed exhibits, the heart and its keeper,
// the way out on foot and Moth's table. Rules in sammler.js, the hall in sammlerbild.js. It hangs in the first heist
// (raubzugspiel.js) like Heavy Metal and Dead Freight.
import * as THREE from 'three';
import { Sammler, HILFEN, STELLEN, HEILIGE, RING, WAHLEN, gesehen, ringWeite, ringTrifft } from './sammler.js';
import { halle, tuerNetz, markenOrt, BREIT, TIEF, HOCH } from './sammlerbild.js';
import { KONTAKT } from './unterwelt.js';
import { ALARM } from './offenplan.js';
import { NACHRICHT_NACH } from './raubzug.js';

export const MITTE = [-60, -40], BODEN = -30;
const [X, Z] = MITTE, EINGANG = [X, Z + TIEF - 2];
// the door in the street [x, z] and where its face looks
export const TUER = [-78, -50.83], TUERDREH = 0;
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '') => `<button data-o="r-tu" data-w="h4-${w}"><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;
const MELODIE = [659, 784, 988, 784, 880, 698, 587, 698];

export class Sammlerspiel extends Sammler {
  constructor(o, gespeichert) {
    super(gespeichert); this.o = o; this.raum = null; this.feinde = []; this.kaesten = []; this.nachricht = 0; this.t = 0; this.tuer = null;
    // for trying things out on the own machine only (?raub=museum)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG && new URLSearchParams(location.search).get('raub') === 'museum') { this.stufe = 'tuer'; this.hilfe = 'kerze'; }
  }
  get haelt() { return this.stufe === 'drin'; }

  ziele() {
    if (this.stufe === 'spur') return [{ id: 'raub-echo', ort: KONTAKT.echo.ort, name: 'Ask Echo about the Ashby Collection' }];
    if (this.stufe === 'tuer') return [{ id: 'raub-museum', ort: TUER, name: 'The Ashby Collection' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth4', ort: KONTAKT.moth.ort, name: 'Bring the heart to Moth' }];
    return [];
  }

  // ---------- the [F] prompt ----------
  nah(k) {
    const da = (p, r) => Math.hypot(k.x - p[0], k.z - p[1]) < r && Math.abs(k.y - this.o.boden(p[0], p[1])) < 2.5;
    if (this.stufe === 'spur' && da(KONTAKT.echo.ort, 2.6)) return { text: 'Pay Echo for the way in', tu: () => this.oeffne('prep') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort, 2.6)) return { text: 'Put the Quiet Heart on the table', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'tuer' && da(TUER, 2.6)) return { text: 'Let yourself in', tu: () => this.o._blende(() => this._hinein()) };
    if (this.stufe === 'drin' && this.phase === 'raus' && Math.hypot(k.x - EINGANG[0], k.z - EINGANG[1]) < 2.6) return { text: 'Slip out', tu: () => this.o._blende(() => this._hinaus()) };
    return null;
  }

  // ---------- pages ----------
  angebot() {
    if (!this.stufe) return `<p>“Old Ashby lends money and keeps what people leave with him. Lately the things on his shelves move.”</p>${knopf('start', 'Heist: The Collector', 'A private museum, cursed exhibits. 5,000 ₵')}`;
    if (this.stufe === 'fertig') return `<p>The Collector is done.</p>${this.o.raubzug.strom.angebot()}`;
    return `<p>The Collector is running: ${this.ziele()[0]?.name || 'get out of the museum'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.o.raubzug.seite = `h4-${seite}`; this.o.d.klang.tick(); this.o.raubzug.zeige(); }
  zeige(seite) {
    const blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (seite === 'h4-prep') blatt('Echo', 'The door, and one favour on top', `<p>“Back door is never locked. Nobody who knows what is inside goes in. Three things are cursed, the fourth is what keeps them so.”</p>${Object.entries(HILFEN).map(([id, h]) => knopf(`hilfe:${id}`, h.titel, h.unter)).join('')}`);
    else blatt('Mara “Moth” Velez', 'A stone that swallows sound', `<p>“Listen. No, you can’t, can you? What happens to it?”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
  }
  tu(w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Echo knows a way in. Find Echo'); d.klang.marker(true); return; }
    if (was === 'hilfe') { if (!this.vorbereite(x)) return; o.schliesse(); d.anzeige.rede('Echo', HILFEN[x].satz, 4); this._weiter('Go to the Ashby Collection'); return; }
    if (was !== 'wahl') return;
    const q = this.entscheide(x); if (!q) return;
    o.schliesse(); o.raubzug._frei(); o.raubzug.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_museum_${x}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    d.anzeige.rede('Moth', q.moth, 4.5); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }
  _weiter(text) { this.o.raubzug._weiter(text); }

  // ---------- in and out ----------
  _hinein() {
    const o = this.o, d = o.d; if (d.lauf.tot || d.lauf.art !== 'offen' || !this.hinein()) return;
    o.raubzug._frei(); o.raubzug.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    this._raumAuf();
    d.spieler.setzeOrt(...EINGANG, 0, BODEN + 0.1); d.klang.donner(false);
    d.anzeige.rede('Echo', STELLEN.heilige.satz, 5);
  }
  _raumAuf() {
    const d = this.o.d, raum = d.raum, kasten = (x0, x1, z0, z1, y0 = BODEN, y1 = BODEN + HOCH) => { const b = { x0, x1, z0, z1, y0, y1, art: 'beton' }; raum.dazu(b); this.kaesten.push(b); };
    this.grube = { x0: X - BREIT - 1, x1: X + BREIT + 1, z0: Z - TIEF - 1, z1: Z + TIEF + 1, tief: -BODEN }; raum.gruben.push(this.grube);
    for (const s of [-1, 1]) { kasten(X + s * BREIT - (s < 0 ? 1 : 0), X + s * BREIT + (s > 0 ? 1 : 0), Z - TIEF, Z + TIEF); kasten(X - BREIT, X + BREIT, Z + s * TIEF - (s < 0 ? 1 : 0), Z + s * TIEF + (s > 0 ? 1 : 0)); }
    kasten(X - BREIT - 1, X + BREIT + 1, Z - TIEF - 1, Z + TIEF + 1, BODEN + HOCH, -0.05);   // the ceiling reaches up to the ground above
    // the plinths and the clock
    for (const [x, z, h] of [[-5.4, -7, 1], [0, -12.4, 1.15], [5.6, -1, 3]]) kasten(X + x - 0.55, X + x + 0.55, Z + z - 0.55, Z + z + 0.55, BODEN, BODEN + h);
    this.raum = halle(X, BODEN, Z, !['niedrig', 'kartoffel'].includes(d.spiel.stufe));
    this.deko = this.o.bild._dazu(this.raum.g, null, 'museum'); this.deko.eigen = true;
    const p = this.o.bild.mensch(X + 5.4, Z + 6, 1, { gruppe: 'museum', gier: -Math.PI / 2 });
    const stein = new THREE.MeshStandardMaterial({ color: '#9a93a6', roughness: 0.8, emissive: '#2a2533' });
    p.fig.traverse((m) => { if (m.isMesh) m.material = stein; }); p.fig.scale.setScalar(1.12); this.heilige = p.fig; this._heiligeHeim();
    this.uhrZeit = 0; this.ton = 0; this.note = 0;
  }
  _heiligeHeim() { this.heilige.position.set(X + 5.4, BODEN + 0.35, Z + 6); this.heilige.rotation.y = -Math.PI / 2; }
  _raumZu() {
    const d = this.o.d, raum = d.raum;
    this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = [];
    for (const b of this.kaesten) raum.raus(b); this.kaesten = [];
    const i = raum.gruben.indexOf(this.grube); if (i >= 0) raum.gruben.splice(i, 1);
    this.o.bild.raeume('museum'); this.raum = null; this.heilige = null;
  }
  // back up into the street in front of the door
  _vorDieTuer() { const x = TUER[0] + Math.sin(TUERDREH) * 1.6, z = TUER[1] + Math.cos(TUERDREH) * 1.6; this.o.d.spieler.setzeOrt(x, z, TUERDREH + Math.PI, this.o.boden(x, z) + 0.3); }
  _hinaus() {
    if (!this.hinaus()) return;
    const o = this.o, d = o.d; this._raumZu(); this._vorDieTuer(); o.alarm.tat(ALARM[3].ab + 6);
    d.anzeige.rede('Echo', 'Ashby pays AEGIS for nights like this. Lose them on foot!', 4.5);
  }
  halt() {
    const drin = this.stufe === 'drin'; if (!this.abbruch()) return false;
    if (drin) { this._raumZu(); this._vorDieTuer(); }
    this.o.raubzug.sichere(); return true;
  }

  // ---------- the hall, step by step ----------
  _setze(art, x, z) { const d = this.o.d, g = d.gefecht.setze(art, x, z, { y: BODEN + 0.1 }); g.gereizt = true; g.boden0 = BODEN; this.feinde.push(g); return g; }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length; }
  _weh(schaden, x, z) { const d = this.o.d; d.gefecht.eigenAua.push({ typ: 'spielerTreffer', schaden: this.schutz(schaden), x, z, art: 'schlag' }); d.spieler.beben = 0.6; }
  // what begins with the next phase
  _naechste() {
    const d = this.o.d, q = STELLEN[this.phase];
    d.klang.geschafft(); this.uhrZeit = 0;
    if (q) d.anzeige.rede('Echo', q.satz, 5);
    if (this.phase === 'dose' && this.hilfe !== 'schluessel') { this._setze('hound', X + 3, Z - 10); this._setze('trooper', X - 2, Z - 12); this._setze('trooper', X + 4, Z - 6); d.klang.warnung(3); }
    if (this.phase === 'kurator') {
      this._setze('warden', X, Z - 9); d.klang.donner(true); d.spieler.beben = 1.2;
      d.anzeige.rede('Echo', 'The Curator is awake, and so is the Saint. Put the keeper down!', 4.5);
    }
  }
  // the saint walks while nobody looks
  _heiligeSchritt(dt) {
    const d = this.o.d, k = d.spieler.k, p = this.heilige.position, dx = p.x - k.x, dz = p.z - k.z, l = Math.hypot(dx, dz);
    if (gesehen(d.spieler.gier, dx, dz)) return;
    this.heilige.rotation.y = Math.atan2(-dx, -dz);
    const s = Math.min(HEILIGE.tempo * dt, Math.max(0, l - 0.8)); p.x -= dx / (l || 1) * s; p.z -= dz / (l || 1) * s; p.y = BODEN;
    if ((this.schleifen = (this.schleifen || 0) - dt) <= 0 && s > 0) { this.schleifen = 0.55; d.klang._stoss?.(0.3, 190, 0.09, 'lowpass', 0.8); }
    if (l < HEILIGE.griff) { this._weh(HEILIGE.schaden, p.x, p.z); this.halten = 0; this._heiligeHeim(); d.klang.donner(false); d.anzeige.hinweis('It touched you. It is back on its plinth', 2.5); }
  }
  _uhrSchritt(dt) {
    const d = this.o.d, k = d.spieler.k, vorher = this.uhrZeit; this.uhrZeit += dt;
    const R = this.raum.ringe, r = ringWeite(this.uhrZeit); R.visible = true; R.scale.set(r, r, 1);
    if (Math.floor(vorher / RING.takt) !== Math.floor(this.uhrZeit / RING.takt)) { this.getroffen = false; d.klang._metall?.([196, 294, 523], 1.6, 0.14); }
    if (!this.getroffen && ringTrifft(this.uhrZeit, Math.hypot(k.x - R.position.x, k.z - R.position.z), k.y - BODEN)) { this.getroffen = true; this.halten = 0; this._weh(RING.schaden, R.position.x, R.position.z); }
  }

  schritt(dt) {
    const o = this.o, d = o.d, k = d.spieler.k;
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) d.anzeige.rede('Metro 9', WAHLEN.find((w) => w.id === this.wahl).news, 7);
    // the door stands in the street once Echo has named it
    if (this.stufe && this.stufe !== 'spur' && !o.bild.dinge.includes(this.tuer)) {
      const t = tuerNetz(); t.position.set(TUER[0], o.boden(...TUER), TUER[1]); t.rotation.y = TUERDREH; this.tuer = o.bild._dazu(t, null, 'museum-tuer'); this.tuer.eigen = true;
    }
    if (this.stufe === 'flucht') { if (this.entkommen(Math.hypot(k.x - TUER[0], k.z - TUER[1]), o.alarm.stufe)) this._weiter('You lost them. Take the heart to Moth'); return; }
    if (this.stufe !== 'drin') return;
    // carried off from outside (map, phone)
    if (k.y > BODEN + HOCH + 1 || Math.abs(k.x - X) > BREIT + 1 || Math.abs(k.z - Z) > TIEF + 1) { this.abbruch(); this._raumZu(); return; }
    o.ein.pause = Math.max(o.ein.pause, 40); this.t += dt;
    const lebend = this._lebend(); for (const g of this.feinde) g.gereizt = true;
    const R = this.raum, q = this.stelle, ort = markenOrt(this.phase, X, Z);
    R.herz.rotation.y += dt * 0.8; R.herz.position.y = BODEN + 1.65 + Math.sin(this.t * 2) * 0.06; R.herz.visible = !['kurator', 'raus'].includes(this.phase);
    R.pendel.rotation.z = Math.sin(this.t * (this.phase === 'uhr' ? 5 : 1.2)) * 0.25;
    if (this.phase === 'heilige' || this.phase === 'kurator') this._heiligeSchritt(dt);
    if (this.phase === 'uhr') this._uhrSchritt(dt); else R.ringe.visible = false;
    // the box plays until it is shut
    R.deckel.rotation.z = ['heilige', 'uhr', 'dose'].includes(this.phase) ? 1.9 : 0;
    if (this.phase === 'dose' && (this.ton -= dt) <= 0) { this.ton = 0.34; d.klang._ton?.('triangle', MELODIE[this.note], MELODIE[this.note] * 0.995, 0.3, 0.05); this.note = (this.note + 1) % MELODIE.length; }
    R.marke.visible = !!ort; if (ort) { R.marke.position.set(ort[0], BODEN + 0.05, ort[1]); R.marke.rotation.z += dt; }
    if (this.phase === 'kurator' && this.besiegt(lebend)) { d.klang.geschafft(); this._heiligeHeim(); d.anzeige.rede('Echo', 'It is over. Back to the door, before Ashby wakes.', 4.5); return; }
    if (!q) return;
    if (this.phase === 'dose' && lebend > 0) { this.halten = 0; return; }
    if (this.halte(dt, k.x - X, k.z - Z, d.spiel.heldId)) { d.funken(k.x, k.y + 1, k.z); this._naechste(); }
    else if (this.halten > 0) { d.anzeige.hinweis(`${q.was} · ${Math.ceil(this.dauer(d.spiel.heldId) - this.halten)}`, 0.3); if (Math.random() < dt * 10) d.funken(k.x, k.y + 0.4, k.z); }
    else if ((this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 8; d.anzeige.hinweis(`${q.was}: stand in the glowing circle`, 2.5); }
  }
}
