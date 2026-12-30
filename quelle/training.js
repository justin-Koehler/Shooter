// Trainingsbereich (Justin, 30. Dezember, Spielgefühl Abschnitt 26): Straße, Wand, Hochbahnträger, Fahrzeug, fünf Trainingsroboter.
// Keine Story, keine Punkte, keine Freischaltungen. Er liegt auf der Fulton Avenue der Brooklyn-Karte, damit er immer so gut
// aussieht und sich so anfühlt wie das Spiel selbst. Die Roboter sind echte Gegner (Treffer, Rüstung, Schild, Rückstoß), denken
// aber nicht: sie halten ihren Platz, schießen nie und stehen kurz nach ihrem Fall wieder da.
// Reiner Ablauf ohne Grafik. d (main.js): { gefecht, raum, anzeige, spieler, grenze }
import { anLinie, biege, STEG } from './brooklynplan.js';

export const START = { x: 1.2, z: 56, gier: 0 };   // auf der Fahrbahn, Blick nach Norden
export const TRAINING = { wieder: 2, zurueck: 2.5, pause: 3 };   // s bis zum neuen Roboter, m/s zurück zum Platz, s ohne Treffer bis die Messung endet
const s = (x, z, y = 0.3) => ({ x: biege(x, z), y, z });
const steg = (z) => { const o = anLinie(z), q = (STEG.q0 + STEG.q1) / 2; return { x: o.x + o.nx * q, y: STEG.h + 0.3, z }; };
export const ROBOTER = [
  { was: 'frei auf der Straße', art: 'trooper', weg: [s(0.6, 45)] },
  { was: 'vor der Backsteinwand, der Schild zeigt immer zu dir: über die Wand treffen', art: 'bulwark', weg: [s(-9.2, 37)] },
  { was: 'in Deckung hinter dem Transporter', art: 'trooper', weg: [s(3.2, 24.2)] },
  { was: 'läuft quer über die Straße', art: 'trooper', tempo: 3, weg: [s(-6.9, 26.5), s(1.1, 26.5)] },
  { was: 'oben auf dem Steg an den Hochbahnträgern', art: 'trooper', weg: [steg(34)] },
];

export class Training {
  constructor(d) { this.d = d; this.an = false; }

  beginne() {
    this.an = true; this.plaetze = ROBOTER.map((p) => ({ p, g: null, uhr: 0, ziel: 0 }));
    this.neueMessung(); this.best = 0;
    this.d.spieler.setzeOrt(biege(START.x, START.z), START.z, START.gier);
    this.d.anzeige.ziel('Five robots that never shoot back. Bounce rounds off the wall and the steel columns, slide past the van, climb the catwalk.');
    return this;
  }
  weg() { this.an = false; }
  neueMessung() { this.summe = 0; this.dauer = 0; this.ruhe = 0; this.vorher = this.d.gefecht.schlacht.schadenSumme; }

  schritt(dt) {
    const S = this.d.gefecht.schlacht;
    for (const q of this.plaetze) {
      if (q.g && S.gegner.includes(q.g)) { if (q.g.leben > 0) this._halte(q, dt); continue; }
      if (q.g) { q.g = null; q.uhr = TRAINING.wieder; }
      if ((q.uhr -= dt) <= 0) this._stelle(q);
    }
    // Schaden je Sekunde, vom ersten Treffer bis zur Pause
    const neu = S.schadenSumme - this.vorher; this.vorher = S.schadenSumme;
    if (neu > 0) { this.summe += neu; this.ruhe = 0; } else this.ruhe += dt;
    if (this.summe > 0) {
      this.dauer += dt;
      if (this.ruhe > TRAINING.pause) { this.best = Math.max(this.best, this.jeSekunde); this.neueMessung(); }
    }
    this.d.anzeige.welle(this.summe > 0 ? `${Math.round(this.jeSekunde)} damage / s` : 'Training', this.best ? `Best ${Math.round(this.best)}` : 'Hit something');
  }
  // mindestens eine Sekunde, sonst zählt ein einzelner Schuss als Rekord
  get jeSekunde() { return this.summe / Math.max(1, this.dauer - this.ruhe); }

  _stelle(q) {
    const o = q.p.weg[q.ziel = 0], k = this.d.spieler.k;
    if (Math.hypot(k.x - o.x, k.z - o.z) < 1.2) return;   // nicht in den Spieler hinein
    const g = q.g = this.d.gefecht.setze(q.p.art, o.x, o.z);
    g.k.y = o.y; g.zustand = 'jagt'; g.uebung = true; g.gesteuert = true; g.sieht = false; g.az = 'wacht'; g.at = 0;
    g.gier = Math.atan2(g.k.x - k.x, g.k.z - k.z);
  }

  // Was sonst das Denken des Roboters täte: Platz halten, Schubser spüren, zum Spieler schauen, eine gebrochene Haltung wieder aufnehmen
  _halte(q, dt) {
    const g = q.g, k = g.k, sp = this.d.spieler.k, P = q.p;
    g.gesteuert = !g.stoss;   // einen harten Stoß rechnet das Gefecht selbst
    g.stehtUhr = 0;   // er steht mit Absicht: das Gefecht soll ihn nicht als verirrt neu absetzen
    if (g.stoss) return;
    if (g.zuck && (g.zuck.t -= dt) <= 0) g.zuck = null;
    if (g.starr > 0) g.starr -= dt;
    if (g.az !== 'gebrochen' || (g.at -= dt) <= 0) g.az = 'wacht';
    if (g.haltungUhr > 0) g.haltungUhr -= dt; else if (g.haltung < g.a.haltung) g.haltung = Math.min(g.a.haltung, g.haltung + g.a.haltungVoll * dt);
    if (g.schildBlitz > 0) g.schildBlitz -= dt;
    const o = P.weg[q.ziel], steif = g.starr > 0 || g.az === 'gebrochen';
    const dx = o.x - k.x, dz = o.z - k.z, l = Math.hypot(dx, dz);
    if (Math.abs(k.y - o.y) > 1.5 || l > 14) { this._zurueck(g, o); return; }   // vom Steg gefallen oder weit weggeworfen
    if (l < 0.25 && P.weg.length > 1) q.ziel = (q.ziel + 1) % P.weg.length;
    const v = steif || l < 0.1 ? 0 : Math.min(l / dt, P.tempo || TRAINING.zurueck);
    let vx = l ? dx / l * v : 0, vz = l ? dz / l * v : 0;
    if (g.schub) { vx += g.schub.x; vz += g.schub.z; if ((g.schub.t -= dt) <= 0) g.schub = null; }
    const x0 = k.x, z0 = k.z;
    this.d.raum.bewege(k, vx * dt, vz * dt, dt, this.d.gefecht.extra, this.d.grenze);
    g.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4); g.gang += g.tempo * dt;
    if (steif) return;
    const w = Math.atan2(k.x - sp.x, k.z - sp.z) - g.gier, zu = Math.atan2(Math.sin(w), Math.cos(w)), max = (g.a.drehen || 9) * dt;
    g.gier += Math.max(-max, Math.min(max, zu));
  }
  _zurueck(g, o) { Object.assign(g.k, { x: o.x, y: o.y, z: o.z, vy: 0 }); }
}
