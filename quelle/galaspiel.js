// HEIST 06 in the free city: Mint's price, the door of the gala, three guests and what one says to them, the pledge safe, the
// house security, the way out on foot and Moth's table. Rules in gala.js, the ballroom in galabild.js. It hangs in the first
// heist (raubzugspiel.js) like the other jobs.
import { sage, STIMME_VON } from './raubsprache.js';
import { Gala, HILFEN, GAESTE, GAST, TRESOR, WAHLEN, wellen } from './gala.js';
import { saal, portalNetz, BREIT, TIEF, HOCH } from './galabild.js';
import { KONTAKT } from './unterwelt.js';
import { ALARM } from './offenplan.js';
import { NACHRICHT_NACH } from './raubzug.js';

export const MITTE = [-100, -30], BODEN = -30;
const [X, Z] = MITTE, EINGANG = [X, Z + TIEF - 2];
// the portal in the street [x, z] and where its face looks
export const TUER = [-66.22, -15.92], TUERDREH = 0;
// guests who only stand about: [dx, dz, coat, dress (leute.js)]
const STEHEN = [[-7.5, -3, 0x2a4a3a, 'gala_dame'], [-6.6, -2.4, 0x24202c, 'gala_herr'], [7.2, -6, 0x5a2a7a, 'gala_lady'], [6.4, -6.8, 0x1c2030, 'gala_herr'], [3, 7, 0x1f5a66, 'gala_dame'], [-4, 9, 0x8a1e30, 'gala_lady']];
const c = (n) => `${n} ₵`;
const knopf = (w, titel, unter = '') => `<button data-o="r-tu" data-w="h6-${w}"><span><b>${titel}</b>${unter ? `<small>${unter}</small>` : ''}</span></button>`;

export class Galaspiel extends Gala {
  constructor(o, gespeichert) {
    super(gespeichert); this.o = o; this.raum = null; this.feinde = []; this.kaesten = []; this.nachricht = 0; this.tuer = null; this.gast = null;
    // for trying things out on the own machine only (?raub=gala)
    if (typeof ENTWICKLUNG !== 'undefined' && ENTWICKLUNG && new URLSearchParams(location.search).get('raub') === 'gala') { this.stufe = 'tuer'; this.hilfe = 'liste'; }
  }
  get haelt() { return this.stufe === 'drin'; }

  ziele() {
    if (this.stufe === 'tipp') return [{ id: 'raub-mint', ort: KONTAKT.mint.ort, name: 'Ask Mint about the gala' }];
    if (this.stufe === 'tuer') return [{ id: 'raub-gala', ort: TUER, name: 'HELIOS Relief Gala' }];
    if (this.stufe === 'wahl') return [{ id: 'raub-moth6', ort: KONTAKT.moth.ort, name: 'Bring the pledges to Moth' }];
    return [];
  }

  // ---------- the [F] prompt ----------
  nah(k) {
    const da = (p, r) => Math.hypot(k.x - p[0], k.z - p[1]) < r && Math.abs(k.y - this.o.boden(p[0], p[1])) < 2.5;
    if (this.stufe === 'tipp' && da(KONTAKT.mint.ort, 2.6)) return { text: 'Pay Mint for the invitation', tu: () => this.oeffne('prep') };
    if (this.stufe === 'wahl' && da(KONTAKT.moth.ort, 2.6)) return { text: 'Put the pledges on the table', tu: () => this.oeffne('wahl') };
    if (this.stufe === 'tuer' && da(TUER, 2.6)) return { text: 'Show the invitation', tu: () => this.o._blende(() => this._hinein()) };
    if (this.stufe !== 'drin') return null;
    if (this.phase === 'gaeste') {
      const g = GAESTE.find((q) => !this.antworten[q.id] && Math.hypot(k.x - X - q.ort[0], k.z - Z - q.ort[1]) < 2.2);
      if (g) return { text: `Talk to ${g.name}`, tu: () => { this.gast = g.id; this.oeffne('gast'); } };
    }
    if (this.phase === 'raus' && Math.hypot(k.x - EINGANG[0], k.z - EINGANG[1]) < 2.6) return { text: 'Leave the party', tu: () => this.o._blende(() => this._hinaus()) };
    return null;
  }

  // ---------- pages ----------
  angebot() {
    if (!this.stufe) return `<p>“HELIOS is throwing a gala for the people it ruined. None of them are invited. The money goes into a safe upstairs. Interested?”</p>${knopf('start', 'Heist: High Society', 'A luxury gala, what you say decides how it goes. 9,000 ₵')}`;
    if (this.stufe === 'fertig') return `<p>High Society is done.</p>${this.o.raubzug.god.angebot()}`;
    return `<p>High Society is running: ${this.ziele()[0]?.name || 'get out of the gala'}.</p>`;
  }
  oeffne(seite) { if (this.o.d.lauf.tot || this.o.wechsel?.an) return; this.o._halt(true); this.o.raubzug.seite = `h6-${seite}`; this.o.d.klang.tick(); this.o.raubzug.zeige(); }
  zeige(seite) {
    const blatt = (titel, unter, innen) => this.o.karte._seite('unterwelt', titel, unter, `<div class="spalten"><section style="grid-column:1/-1;max-width:460px">${innen}</section></div>`);
    if (seite === 'h6-prep') blatt('Silas “Mint” Ward', 'An invitation, and one favour on top', `<p>“I sold half the jewellery in that room. Smile, talk to the right three people, then go for the safe. What you tell them is what follows you.”</p>${Object.entries(HILFEN).map(([id, h]) => knopf(`hilfe:${id}`, h.titel, h.unter)).join('')}`);
    else if (seite === 'h6-gast') { const g = GAST[this.gast]; if (g.id !== 'teo') this.o.d.sprich(STIMME_VON[g.name], g.frage); blatt(g.name, 'What do you do?', `<p>${g.id === 'teo' ? g.frage : `“${g.frage}”`}</p>${this.hilfe === 'liste' ? `<p><small>Guest list: ${g.tipp}</small></p>` : ''}${g.antworten.map((a) => knopf(`sag:${a.id}`, a.satz)).join('')}`); }
    else blatt('Mara “Moth” Velez', 'Pledges for the poor, in a velvet bag', `<p>“They clapped for themselves when they filled that. Where does it go?”</p>${WAHLEN.map((w) => knopf(`wahl:${w.id}`, `${w.titel} · ${c(w.lohn)}`, w.unter)).join('')}`);
  }
  tu(w) {
    const [was, x] = w.split(':'), o = this.o, d = o.d;
    if (was === 'start') { if (!this.starte()) return; o.schliesse(); this._weiter('Mint has an invitation to sell. Find Mint'); d.klang.marker(true); return; }
    if (was === 'hilfe') { if (!this.vorbereite(x)) return; o.schliesse(); sage(d, 'Mint', HILFEN[x].satz, 4); this._weiter('Go to the HELIOS Relief Gala'); return; }
    if (was === 'sag') {
      const g = GAST[this.gast], a = this.antworte(this.gast, x); if (!a) return;
      o.schliesse(); sage(d, g.name, a.dann, 5); d.klang.tick();
      d.anzeige.hinweis(this.argwohn ? 'The security is watching you' : a.verdacht > 0 ? 'Somebody looks twice' : 'Nobody looks twice', 3);
      if (this.phase === 'tresor') this._amTresor();
      return;
    }
    if (was !== 'wahl') return;
    const q = this.entscheide(x); if (!q) return;
    o.schliesse(); o.raubzug._frei(); o.raubzug.sichere();
    for (const [k, n] of Object.entries(q.trauen)) o.unterwelt.vertraue(k, n); o.unterwelt.sichere();
    d.spiel.bus.sende('MISSION_COMPLETED', { ziel: `raubzug_gala_${x}`, ort: d.spieler.k, daten: { lohn: q.lohn, lohnNach: 4, ruf: q.ruf } });
    sage(d, 'Moth', q.moth, 4.5); d.klang.geschafft(); this.nachricht = NACHRICHT_NACH; o.sichere();
  }
  _weiter(text) { this.o.raubzug._weiter(text); }

  // ---------- in and out ----------
  _hinein() {
    const o = this.o, d = o.d; if (d.lauf.tot || d.lauf.art !== 'offen' || !this.hinein()) return;
    o.raubzug._frei(); o.raubzug.sichere(); o.ein.ende(); o._raeumEinsatz(); o.second?.weg(); d.leere(); o.alarm.neu();
    this._raumAuf();
    d.spieler.setzeOrt(...EINGANG, 0, BODEN + 0.1);
    sage(d, 'Mint', 'You are in. Holm, the waiter, then the director. Smile.', 5);
  }
  _raumAuf() {
    const d = this.o.d, raum = d.raum, kasten = (x0, x1, z0, z1, y0 = BODEN, y1 = BODEN + HOCH) => { const b = { x0, x1, z0, z1, y0, y1, art: 'beton' }; raum.dazu(b); this.kaesten.push(b); };
    this.grube = { x0: X - BREIT - 1, x1: X + BREIT + 1, z0: Z - TIEF - 1, z1: Z + TIEF + 1, tief: -BODEN }; raum.gruben.push(this.grube);
    for (const s of [-1, 1]) { kasten(X + s * BREIT - (s < 0 ? 1 : 0), X + s * BREIT + (s > 0 ? 1 : 0), Z - TIEF, Z + TIEF); kasten(X - BREIT, X + BREIT, Z + s * TIEF - (s < 0 ? 1 : 0), Z + s * TIEF + (s > 0 ? 1 : 0)); }
    kasten(X - BREIT - 1, X + BREIT + 1, Z - TIEF - 1, Z + TIEF + 1, BODEN + HOCH, -0.05);   // the ceiling reaches up to the ground above
    for (const s of [-1, 1]) for (const z of [-7, 1, 9]) kasten(X + s * 8 - 0.4, X + s * 8 + 0.4, Z + z - 0.4, Z + z + 0.4);   // the columns
    kasten(X - 1.1, X + 1.1, Z - TIEF, Z - 12.6, BODEN, BODEN + 2.2);                                                           // the safe
    this.raum = saal(X, BODEN, Z, !['niedrig', 'kartoffel'].includes(d.spiel.stufe));
    this.deko = this.o.bild._dazu(this.raum.g, null, 'gala'); this.deko.eigen = true;
    const fein = !['niedrig', 'kartoffel'].includes(d.spiel.stufe), mensch = (dx, dz, wer, farbe) => { const p = this.o.bild.mensch(X + dx, Z + dz, 0, { gruppe: 'gala', farbe, wer, fein, gier: Math.atan2(-dx, -dz) }); p.fig.position.y = BODEN; return p.fig; };
    this.figuren = GAESTE.map((g) => mensch(g.ort[0], g.ort[1], `gala_${g.id}`, g.farbe)).concat(STEHEN.map(([dx, dz, f, wer]) => mensch(dx, dz, wer, f)));
    this.welle = 0; this.argwohnGemeldet = false;
  }
  _raumZu() {
    const d = this.o.d, raum = d.raum;
    this.feinde.forEach((g) => d.entferneGegner(g)); this.feinde = [];
    for (const b of this.kaesten) raum.raus(b); this.kaesten = [];
    const i = raum.gruben.indexOf(this.grube); if (i >= 0) raum.gruben.splice(i, 1);
    this.o.bild.raeume('gala'); this.raum = null; this.figuren = null;
  }
  // back up into the street in front of the portal
  _vorDieTuer() { const x = TUER[0] + Math.sin(TUERDREH) * 1.6, z = TUER[1] + Math.cos(TUERDREH) * 1.6; this.o.d.spieler.setzeOrt(x, z, TUERDREH + Math.PI, this.o.boden(x, z) + 0.3); }
  _hinaus() {
    if (!this.hinaus()) return;
    const o = this.o, d = o.d; this._raumZu(); this._vorDieTuer(); o.alarm.tat(ALARM[3].ab + 6);
    sage(d, 'Mint', 'Half the room is on the phone to AEGIS. Walk fast, then run!', 4.5);
  }
  halt() {
    const drin = this.stufe === 'drin'; if (!this.abbruch()) return false;
    if (drin) { this._raumZu(); this._vorDieTuer(); }
    this.o.raubzug.sichere(); return true;
  }

  // ---------- the evening, step by step ----------
  _setze(art, x, z) { const d = this.o.d, g = d.gefecht.setze(art, x, z, { y: BODEN + 0.1 }); g.gereizt = true; g.boden0 = BODEN; this.feinde.push(g); return g; }
  _lebend() { const L = this.o.d.gefecht.schlacht.gegner; return (this.feinde = this.feinde.filter((g) => g.leben > 0 && L.includes(g))).length; }
  _amTresor() { this.o.d.klang.geschafft(); this.o.d.anzeige.hinweis('That is all three. The safe is behind the stage', 4); }
  _welle() {
    const d = this.o.d;
    for (const [art, x, z] of wellen(this.argwohn, this.hilfeVomKellner)[this.welle++]) this._setze(art, X + x, Z + z);
    d.klang.warnung(3);
    sage(d, 'Mint', this.welle > 1 ? 'Head of security. Put that thing down and go.' : this.argwohn ? 'They were waiting for you. All of them!' : this.hilfeVomKellner ? 'House security. One of their doors is stuck, thank your waiter.' : 'The safe rang. House security!', 4.5);
    if (this.welle === 1) for (const f of this.figuren) f.userData.hocke?.(true);
  }

  schritt(dt) {
    const o = this.o, d = o.d, k = d.spieler.k;
    if (this.nachricht > 0 && (this.nachricht -= dt) <= 0) sage(d, 'Metro 9', WAHLEN.find((w) => w.id === this.wahl).news, 7);
    // the portal stands in the street once Mint has named it
    if (this.stufe && this.stufe !== 'tipp' && !o.bild.dinge.includes(this.tuer)) {
      const t = portalNetz(); t.position.set(TUER[0], o.boden(...TUER), TUER[1]); t.rotation.y = TUERDREH; this.tuer = o.bild._dazu(t, null, 'gala-portal'); this.tuer.eigen = true;
    }
    if (this.stufe === 'flucht') { if (this.entkommen(Math.hypot(k.x - TUER[0], k.z - TUER[1]), o.alarm.stufe)) this._weiter('You lost them. Take the pledges to Moth'); return; }
    if (this.stufe !== 'drin') return;
    // carried off from outside (map, phone)
    if (k.y > BODEN + HOCH + 1 || Math.abs(k.x - X) > BREIT + 1 || Math.abs(k.z - Z) > TIEF + 1) { this.abbruch(); this._raumZu(); return; }
    o.ein.pause = Math.max(o.ein.pause, 40);
    const lebend = this._lebend(); for (const g of this.feinde) g.gereizt = true;
    const R = this.raum;
    // the floor signs: under each guest still to be talked to, later in front of the safe
    R.marken.forEach((m, i) => { const g = GAESTE[i], an = this.phase === 'gaeste' ? !this.antworten[g.id] : i === 0 && this.phase === 'tresor'; m.visible = an; if (!an) return; const ort = this.phase === 'gaeste' ? g.ort : TRESOR.ort; m.position.set(X + ort[0], BODEN + 0.05, Z + ort[1]); m.rotation.z += dt; });
    R.tuerBlatt.rotation.y = this.phase === 'wache' || this.phase === 'raus' ? -1.9 : 0;
    if (this.phase === 'wache' && lebend === 0) {
      if (this.welle < 2) { this._welle(); return; }
      if (this.besiegt(0)) { d.klang.geschafft(); sage(d, 'Mint', 'Enough dancing. Back to the front door.', 4); }
      return;
    }
    if (this.phase !== 'tresor') return;
    if (this.halte(dt, k.x - X, k.z - Z, d.spiel.heldId)) { d.funken(k.x, k.y + 1, k.z); this._welle(); }
    else if (this.halten > 0) d.anzeige.hinweis(`${TRESOR.was} · ${Math.ceil(this.dauer(d.spiel.heldId) - this.halten)}`, 0.3);
    else if ((this.sagUhr = (this.sagUhr || 0) - dt) <= 0) { this.sagUhr = 8; d.anzeige.hinweis(`${TRESOR.was}: stand in the glowing circle`, 2.5); }
  }
}
