// HEIST 07 in the free city: Echo's price, the door of the research centre, three experiments (they split, blink and heal), the
// data core, Subject Zero, the way out on foot and Moth's table. Rules in godcomplex.js, the hall in godbild.js. It hangs in the
// first heist (raubzugspiel.js) like the other jobs.
import { GodComplex, HILFEN, WELLEN, SAETZE, TEILE, ZERO_REST, PANZER, KERN, ZERO, VERSUCHE, WAHLEN, sprungZiel } from './godcomplex.js';
import { labor, laborNetz, BREIT, TIEF, HOCH, ROEHREN } from './godbild.js';
import { KONTAKT } from './unterwelt.js';
import { ALARM } from './offenplan.js';
import { NACHRICHT_NACH } from './raubzug.js';

export const MITTE = [-60, -90], BODEN = -30;
const [X, Z] = MITTE, EINGANG = [X, Z + TIEF - 2];
// the door in the street [x, z] and where its face looks
export const TUER = [43.8, -50.96], TUERDREH = 0;
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '') => `<button data-o="r-tu" data-w="h7-${w}"><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;

export class Godspiel extends GodComplex {
  constructor(o, gespeichert) {
    super(gespeichert); this.o = o; this.raum = null; this.feinde = []; this.kaesten = []; this.nachricht = 0; this.tuer = null;
    // for trying things out on the own machine only (?raub=god)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG && new URLSearchParams(location.search).get('raub') === 'god') { this.stufe = 'tuer'; this.hilfe = 'akte'; }
  }
  get haelt() { return this.stufe === 'drin'; }

  ziele() {
    if (this.stufe === 'tipp') return [{ id: 'raub-echo', ort: KONTAKT.echo.ort, name: 'Ask Echo about the research centre' }];
    if (this.stufe === 'tuer') return [{ id: 'raub-labor', ort: TUER, name: 'HELIOS Research Centre' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth7', ort: KONTAKT.moth.ort, name: 'Bring the data core to Moth' }];
    return [];
  }

  // ---------- the [F] prompt ----------
  nah(k) {
    const da = (p, r) => Math.hypot(k.x - p[0], k.z - p[1]) < r && Math.abs(k.y - this.o.boden(p[0], p[1])) < 2.5;
    if (this.stufe === 'tipp' && da(KONTAKT.echo.ort, 2.6)) return { text: 'Pay Echo for the way in', tu: () => this.oeffne('prep') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort, 2.6)) return { text: 'Put the data core on the table', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'tuer' && da(TUER, 2.6)) return { text: 'Open the service door', tu: () => this.o._blende(() => this._hinein()) };
    if (this.stufe === 'drin' && this.phase === 'raus' && Math.hypot(k.x - EINGANG[0], k.z - EINGANG[1]) < 2.6) return { text: 'Get out', tu: () => this.o._blende(() => this._hinaus()) };
    return null;
  }

  // ---------- pages ----------
  angebot() {
    if (!this.stufe) return `<p>“HELIOS has a floor that is on no plan. They build things there that should not get up again, and do. Echo found the door.”</p>${knopf('start', 'Heist: God Complex', 'A HELIOS research centre, experimental machines. 15,000 ₵')}`;
    if (this.stufe === 'fertig') return '<p>God Complex is done.</p>';
    return `<p>God Complex is running: ${this.ziele()[0]?.name || 'get out of the research centre'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.o.raubzug.seite = `h7-${seite}`; this.o.d.klang.tick(); this.o.raubzug.zeige(); }
  zeige(seite) {
    const blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (seite === 'h7-prep') blatt('Echo', 'A door code, and one favour on top', `<p>“Three test chambers, then the core. What they built splits, jumps and mends itself. And there is a fourth thing they do not write down by name.”</p>${Object.entries(HILFEN).map(([id, h]) => knopf(`hilfe:${id}`, h.titel, h.unter)).join('')}`);
    else blatt('Mara “Moth” Velez', 'Everything they learned, on one drive', `<p>“They played god in there. Now you hold the notes. What happens to them?”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
  }
  tu(w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Echo knows a door. Find Echo'); d.klang.marker(true); return; }
    if (was === 'hilfe') { if (!this.vorbereite(x)) return; o.schliesse(); d.anzeige.rede('Echo', HILFEN[x].satz, 4); this._weiter('Go to the HELIOS Research Centre'); return; }
    if (was !== 'wahl') return;
    const q = this.entscheide(x); if (!q) return;
    o.schliesse(); o.raubzug._frei(); o.raubzug.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_god_${x}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    d.anzeige.rede('Moth', q.moth, 4.5); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }
  _weiter(text) { this.o.raubzug._weiter(text); }

  // ---------- in and out ----------
  _hinein() {
    const o = this.o, d = o.d; if (d.lauf.tot || d.lauf.art !== 'offen' || !this.hinein()) return;
    o.raubzug._frei(); o.raubzug.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    this._raumAuf();
    d.spieler.setzeOrt(...EINGANG, 0, BODEN + 0.1);
    d.anzeige.rede('Echo', SAETZE.teilt, 5);
  }
  _raumAuf() {
    const d = this.o.d, raum = d.raum, kasten = (x0, x1, z0, z1, y0 = BODEN, y1 = BODEN + HOCH) => { const b = { x0, x1, z0, z1, y0, y1, art: 'beton' }; raum.dazu(b); this.kaesten.push(b); };
    this.grube = { x0: X - BREIT - 1, x1: X + BREIT + 1, z0: Z - TIEF - 1, z1: Z + TIEF + 1, tief: -BODEN }; raum.gruben.push(this.grube);
    for (const s of [-1, 1]) { kasten(X + s * BREIT - (s < 0 ? 1 : 0), X + s * BREIT + (s > 0 ? 1 : 0), Z - TIEF, Z + TIEF); kasten(X - BREIT, X + BREIT, Z + s * TIEF - (s < 0 ? 1 : 0), Z + s * TIEF + (s > 0 ? 1 : 0)); }
    kasten(X - BREIT - 1, X + BREIT + 1, Z - TIEF - 1, Z + TIEF + 1, BODEN + HOCH, -0.05);   // the ceiling reaches up to the ground above
    for (const [x, z] of ROEHREN) kasten(X + x - 0.55, X + x + 0.55, Z + z - 0.55, Z + z + 0.55);
    kasten(X - 10.9, X - 9.1, Z - 1.9, Z - 0.1);                           // the feed tank
    kasten(X - 1.8, X + 1.8, Z - 14.6, Z - 13, BODEN, BODEN + 3.4);        // the core behind its glass
    this.raum = labor(X, BODEN, Z, !['niedrig', 'kartoffel'].includes(d.spiel.stufe));
    this.deko = this.o.bild._dazu(this.raum.g, null, 'labor'); this.deko.eigen = true;
    this.gestellt = null;
  }
  _raumZu() {
    const d = this.o.d, raum = d.raum;
    this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = [];
    for (const b of this.kaesten) raum.raus(b); this.kaesten = [];
    const i = raum.gruben.indexOf(this.grube); if (i >= 0) raum.gruben.splice(i, 1);
    this.o.bild.raeume('labor'); this.raum = null;
  }
  // back up into the street in front of the door
  _vorDieTuer() { const x = TUER[0] + Math.sin(TUERDREH) * 1.6, z = TUER[1] + Math.cos(TUERDREH) * 1.6; this.o.d.spieler.setzeOrt(x, z, TUERDREH + Math.PI, this.o.boden(x, z) + 0.3); }
  _hinaus() {
    if (!this.hinaus()) return;
    const o = this.o, d = o.d; this._raumZu(); this._vorDieTuer(); o.alarm.tat(ALARM[3].ab + 6);
    d.anzeige.rede('Echo', 'HELIOS just sent everything it has. Lose them on foot!', 4.5);
  }
  halt() {
    const drin = this.stufe === 'drin'; if (!this.abbruch()) return false;
    if (drin) { this._raumZu(); this._vorDieTuer(); }
    this.o.raubzug.sichere(); return true;
  }

  // ---------- the experiments ----------
  _setze(art, x, z, versuch = null) {
    const d = this.o.d, g = d.gefecht.setze(art, x, z, { y: BODEN + 0.1 }); g.gereizt = true; g.boden0 = BODEN; g.versuch = versuch;
    if (versuch === 'springt' || versuch === 'subjekt') g.sprungUhr = this.sprungTakt + Math.random();
    if (versuch === 'subjekt') {
      const { gross, leben, ruestung } = ZERO;
      g.a = { ...g.a, h: g.a.h * gross, r: g.a.r * gross }; g.k.h = g.a.h; g.k.r = g.a.r;
      g.leben = g.max = leben; g.ruestung = ruestung; g.schild = this.schild;
      d.gefecht.bild.bilder.get(g.nr)?.o.scale.multiplyScalar(gross);
    }
    this.feinde.push(g); return g;
  }
  // a REPLICA body (and at last Subject Zero) leaves small ones behind; dead and removed machines drop out of the list
  _lebend() {
    for (const g of [...this.feinde]) {
      if (g.leben > 0 || (g.versuch !== 'teilt' && g.versuch !== 'subjekt')) continue;
      const n = g.versuch === 'teilt' ? TEILE : ZERO_REST; g.versuch = null;
      for (let i = 0; i < n; i++) { const w = i * Math.PI * 2 / n; this._setze('splitter', Math.max(X - 9, Math.min(X + 9, g.k.x + Math.cos(w))), Math.max(Z - 12, Math.min(Z + 13, g.k.z + Math.sin(w)))); }
      this.o.d.funken(g.k.x, g.k.y + 1, g.k.z);
    }
    const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length;
  }
  _versuch() {
    const d = this.o.d, p = this.phase; this.gestellt = p;
    for (const [art, x, z] of WELLEN[p]) this._setze(art, X + x, Z + z, p);
    d.klang.warnung(3); if (p === 'subjekt') { d.klang.donner(true); d.spieler.beben = 1.2; }
    d.anzeige.rede('Echo', SAETZE[p], 5);
  }
  _tricks(dt) {
    const d = this.o.d, k = d.spieler.k;
    for (const g of this.feinde) {
      g.gereizt = true;
      if (g.versuch === 'heilt') g.leben = Math.min(g.max, g.leben + this.heilung * dt);
      if (g.sprungUhr === undefined || g.zustand === 'landet' || (g.sprungUhr -= dt) > 0) continue;
      g.sprungUhr = this.sprungTakt;
      const p = sprungZiel(Math.random(), [k.x - X, k.z - Z], [g.k.x - X, g.k.z - Z]); if (!p) continue;
      d.funken(g.k.x, g.k.y + 1, g.k.z);
      g.k.x = g.altX = X + p[0]; g.k.z = g.altZ = Z + p[1]; g.ziel = { x: g.k.x, z: g.k.z }; g.wegUhr = 0;
      d.funken(g.k.x, g.k.y + 1, g.k.z); d.klang.tick();
    }
  }

  schritt(dt) {
    const o = this.o, d = o.d, k = d.spieler.k;
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) d.anzeige.rede('Metro 9', WAHLEN.find((w) => w.id === this.wahl).news, 7);
    // the door stands in the street once Echo has named it
    if (this.stufe && this.stufe !== 'tipp' && !o.bild.dinge.includes(this.tuer)) {
      const t = laborNetz(); t.position.set(TUER[0], o.boden(...TUER), TUER[1]); t.rotation.y = TUERDREH; this.tuer = o.bild._dazu(t, null, 'labor-tuer'); this.tuer.eigen = true;
    }
    if (this.stufe === 'flucht') { if (this.entkommen(Math.hypot(k.x - TUER[0], k.z - TUER[1]), o.alarm.stufe)) this._weiter('You lost them. Take the data core to Moth'); return; }
    if (this.stufe !== 'drin') return;
    // carried off from outside (map, phone)
    if (k.y > BODEN + HOCH + 1 || Math.abs(k.x - X) > BREIT + 1 || Math.abs(k.z - Z) > TIEF + 1) { this.abbruch(); this._raumZu(); return; }
    o.ein.pause = Math.max(o.ein.pause, 40);
    if (VERSUCHE.includes(this.phase) && this.gestellt !== this.phase) this._versuch();
    const lebend = this._lebend(); this._tricks(dt);
    const R = this.raum, q = this.stelle;
    R.marke.visible = !!q; if (q) { R.marke.position.set(X + q.ort[0], BODEN + 0.05, Z + q.ort[1]); R.marke.rotation.z += dt; }
    R.tank.visible = !this.tankAus; R.kern.visible = this.phase !== 'subjekt' && this.phase !== 'raus'; R.kern.rotation.y += dt;
    const besondere = this.feinde.filter((g) => g.versuch);
    R.ringe.forEach((m, i) => { const g = besondere[i]; m.visible = !!g; if (!g) return; m.material = R.farben[g.versuch]; m.position.set(g.k.x, BODEN + 0.04, g.k.z); m.scale.setScalar(Math.max(1, g.a.r * 1.8)); });
    // all machines of a chamber down: the next one starts by itself, the core and the way out are announced
    if (lebend === 0 && this.besiegt(0)) { d.klang.geschafft(); if (!WELLEN[this.phase]) d.anzeige.rede('Echo', SAETZE[this.phase], 5); }
    if (!q) return;
    const fertig = this.halte(dt, k.x - X, k.z - Z, d.spiel.heldId);
    if (fertig) { d.funken(k.x, k.y + 1, k.z); d.klang.geschafft(); d.anzeige.hinweis(fertig === 'tank' ? 'The tank is dry. They stop healing' : 'Core copied', 3); }
    else if (this.halten > 0) { d.anzeige.hinweis(`${q.was} · ${Math.ceil(this.dauer(d.spiel.heldId) - this.halten)}`, 0.3); if (Math.random() < dt * 10) d.funken(k.x, k.y + 0.4, k.z); }
    else if (this.phase === 'daten' && (this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 8; d.anzeige.hinweis(`${q.was}: stand in the glowing circle`, 2.5); }
  }
}
