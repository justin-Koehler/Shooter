import { hoppFinden, kanteFinden } from './kante.js';
// Der Spieler: Laufen, Rennen, Springen, Kamera. Freiflug zum Umsehen.
import * as THREE from 'three';
import { GRENZE } from './plan.js';
import { Trauma, WUCHT } from './gefuehl.js';

// Justins Blickwinkel (waagerecht bei 16:9): Stehen 95, Laufen 97, Rennen 103, Powerslide 106 Grad; Zielen macht der Held über fovPlus
export const SICHT = { grund: 95, laufen: 2, rennen: 8, slide: 11, ruhe: 14 };
const senkrecht = (w) => Math.atan(Math.tan(w * Math.PI / 360) * 9 / 16) * 360 / Math.PI;
const SLIDE_H = 1.0;   // so niedrig ist der Körper im Slide
export class Spieler {
  constructor(kamera, raum, eingabe) {
    this.kamera = kamera; this.raum = raum; this.e = eingabe;
    this.trauma = new Trauma();   // beben (unten) schreibt hinein
    this.fovKick = 0; this._kickAlt = 0; this.senke = 0; this.senkeZiel = 0; this._warBoden = true; this._fallV = 0;
    this.k = { x: -12, y: 0.16, z: 13.5, vy: 0, r: 0.36, h: 1.8, boden: true };
    this.gier = -0.5; this.nick = 0.06;
    this.vx = 0; this.vz = 0;
    this.augeGrund = 1.66; this.auge = 1.66; this.regel = null;   // regel(dt, vor, seit, extra): eigene Bewegung des Helden (heldenspiel.js)
    this.augeY = this.k.y + this.auge;
    this.flug = false;
    this.schritt_ = 0; this.wippe = 0; this.tempo = 0;
    this.rueckstoss = 0;
    this.ort = new THREE.Vector3();
    this.richtung = new THREE.Vector3();
    this.antritt = 0;        // Sekunden bis zum Lauftempo (0 = weich über luftZug-Art); bremsen dauert etwas länger
    this.sicht = SICHT.grund; this.sichtDynamisch = true;
    this.rolle = 0; this.kannRollen = false; this.gelandet = 0; this._hoch = 0; this.stuetz = 0; this.lehne = 0;   // gelandet: Fallhöhe, bis main.js sie abholt
    this.neigung = 0; this.beugung = 0;   // Körpereinsatz beim Axtschlag (main.js)
    this.gesperrt = false;   // z. B. wenn der Held gefallen ist
    this.flugErlaubt = true; this.beben = 0; this.wackeln = true;
    this.darfRennen = true; this.dash = 0; this.dashX = 0; this.dashZ = 0; this.dashSeit = 0; this.roll = 0;
    // je Held verschieden (siehe helden.js); schwebt/gleitet setzt das Spiel je Runde
    this.kanteZeit = 0.12; this.rueck = 0.85; this.quer = 0.95;
    this.laufTempo = 5.0; this.rennTempo = 8.6; this.luftZug = 3.5; this.sprungKraft = 6.6;
    this.schwebt = false; this.gleitet = false; this.dashSchwebend = false; this.fovPlus = 0;
    // zug: { x, y, z, tempo } – der Greifhaken zieht dorthin; tempoF: schneller/langsamer; rutscht: wenig Halt (Eisbahn)
    // Powerslide: { t, dauer, v, dx, dz, y } solange er läuft; geduckt: unter etwas Niedrigem liegen geblieben
    this.slide = null; this.geduckt = false; this.schwungUhr = 0; this.stehH = 1.8;
    // Rennen von selbst: autoRennen je Held; ruhig setzt das Spiel (schießen, zielen, laden)
    this.autoRennen = false; this.ruhig = false; this.rennUhr = 0; this.rennt = false;
    this.zug = null; this.zugSteht = 0; this.tempoF = 1; this.rutscht = false;
  }

  // Bildwackeln nach Trauma (gefuehl.js): alle Aufrufer schreiben weiter spieler.beben = …, der Wert wird gedeckelt
  get beben() { return this.trauma.wert; }
  set beben(v) { this.trauma.setze(v); }

  setzeOrt(x, z, gier, y = 3) { const k = this.k; k.x = x; k.z = z; k.y = y; k.vy = 0; this.raum.bewege(k, 0, 0, 0.5); this.augeY = k.y + this.auge; if (gier !== undefined) this.gier = gier; this.vx = this.vz = 0; }

  // Ausweichrolle in Laufrichtung (ohne Richtung: nach hinten)
  // v: Tempo, dauer: Sekunden, vorwaerts: ohne Richtung nach vorn statt nach hinten (Ansturm, Blitzsprung)
  ausweichen(v = 15.5, dauer = 0.25, vorwaerts = false, nurVor = false) {
    const e = this.e;
    let vor = nurVor ? 1 : e.vor, seit = nurVor ? 0 : e.seit;
    if (Math.hypot(vor, seit) < 0.2) { vor = vorwaerts ? 1 : -1; seit = 0; }
    const l = Math.hypot(vor, seit); vor /= l; seit /= l;
    const sg = Math.sin(this.gier), cg = Math.cos(this.gier);
    this.dashX = (-sg * vor + cg * seit) * v; this.dashZ = (-cg * vor - sg * seit) * v;
    this.dash = dauer; this.dashSeit = seit || (vor < 0 ? 0.4 : -0.4);
    this.dashSchwebend = !this.k.boden;
  }

  // Körper je Held (heldenkonfig.js): { h, r, auge }
  koerper(K) { this.k.h = this.stehH = K.h; this.slide = null; this.geduckt = false; this.k.r = K.r; this.augeGrund = this.auge = K.auge; }

  // Powerslide in Laufrichtung, ohne Richtung nach vorn. R: { tempo, dauer }. breach: Funkes Rammstoß, aufrecht, gerade, auch in der Luft
  rutsche(R) {
    let vor = this.e.vor, seit = this.e.seit;
    if (Math.hypot(vor, seit) < 0.2) { vor = 1; seit = 0; }
    const l = Math.hypot(vor, seit), sg = Math.sin(this.gier), cg = Math.cos(this.gier);
    vor /= l; seit /= l;
    this.slide = { t: R.dauer, dauer: R.dauer, max: R.max || 19, v: Math.min(R.max || 19, R.weiter ? Math.hypot(this.vx, this.vz) : Math.max(R.tempo, this.tempo + 3)), dx: -sg * vor + cg * seit, dz: -cg * vor - sg * seit, y: this.k.y, seit, breach: !!R.breach, danach: R.danach || 0 };
    if (!R.breach) this.k.h = SLIDE_H;
  }
  // Slide zu Ende: aufstehen, sobald über dem Kopf Platz ist
  slideEnde(extra = null) {
    this.slide = null;
    this.geduckt = !this.raum.kopffrei(this.k, this.stehH, extra);
    if (!this.geduckt) this.k.h = this.stehH;
  }

  _regel(dt, vor, seit, extra) {
    const k = this.k, x = k.x, z = k.z;
    if (!this.regel(dt, vor, seit, extra)) return false;
    this.tempo = Math.hypot(k.x - x, k.z - z) / Math.max(dt, 1e-4);
    this.augeY += (k.y + this.auge - this.augeY) * Math.min(1, 16 * dt); this._tritt(dt);
    return true;
  }

  // Schritte nach Weg: je Schritt einmal auf und ab, das Gewicht wechselt die Seite; schritte zählt für Klang und Waffe mit
  _tritt(dt) {
    if (this.k.boden && this.tempo > 0.5 && !this.slide) {
      this.schritt_ += this.tempo * dt * Math.PI / (this.tempo > 7.5 ? 2.5 : 1.9);
      this.schritte = Math.floor(this.schritt_ / Math.PI);
      const s = Math.min(1, this.tempo / 6);
      this.wippe = -Math.cos(this.schritt_ * 2) * 0.016 * s; this.pendel = Math.sin(this.schritt_) * 0.012 * s;
    } else { const f = Math.exp(-9 * dt); this.wippe *= f; this.pendel = (this.pendel || 0) * f; }
  }
  // Eckenhilfe: nur knapp an einer Kante hängen geblieben? Dann schiebt es ihn die paar Zentimeter zur Seite
  _ecke(dt, extra) {
    const k = this.k, v = Math.hypot(this.vx, this.vz);
    if (v < 3 || this.slide || this.dash > 0 || this.zug || this.tempo > v * 0.45) return;
    const dx = this.vx / v, dz = this.vz / v;
    for (const s of [0.16, -0.16, 0.3, -0.3]) {
      const p = { ...k }; this.raum.bewege(p, -dz * s, dx * s, 0, extra, GRENZE);
      const x = p.x, z = p.z; if (Math.hypot(x - k.x, z - k.z) < Math.abs(s) * 0.8) continue;
      this.raum.bewege(p, dx * 0.3, dz * 0.3, 0, extra, GRENZE);
      if ((p.x - x) * dx + (p.z - z) * dz > 0.27) { const w = Math.sign(s) * Math.min(Math.abs(s), 3.2 * dt); this.raum.bewege(k, -dz * w, dx * w, 0, extra, GRENZE); return; }
    }
  }

  schritt(dt, extra) {
    const e = this.e, k = this.k;
    const { bx, by } = e.lesen();
    this.gier -= bx; this.nick -= by;
    this.nick = Math.max(-1.5, Math.min(1.5, this.nick));
    if (e.war('flug') && this.flugErlaubt) { this.flug = !this.flug; k.vy = 0; }
    const sg = Math.sin(this.gier), cg = Math.cos(this.gier);
    let vor = this.gesperrt ? 0 : e.vor, seit = this.gesperrt ? 0 : e.seit;
    const l = Math.hypot(vor, seit);
    if (l > 1) { vor /= l; seit /= l; }
    if (this.flug) {
      const v = (e.rennen ? 90 : 26) * dt, cp = Math.cos(this.nick), sp = Math.sin(this.nick);
      k.x += (-sg * cp * vor + cg * seit) * v; k.z += (-cg * cp * vor - sg * seit) * v;
      k.y += (sp * vor + (e.hoch() ? 1 : 0) - (e.runter() ? 1 : 0)) * v;
      k.y = Math.max(k.y, this.raum.grund(k.x, k.z) + 0.2);
      this.augeY = k.y + this.auge;
      this.tempo = 0;
    } else if (this.regel && this._regel(dt, vor, seit, extra)) {
      // der Held hat sich selbst bewegt
    } else {
      this.rennUhr = vor > 0.3 && !this.ruhig ? this.rennUhr + dt : 0;
      this.rennt = this.darfRennen && !this.geduckt && vor > 0.3 && (this.autoRennen ? this.rennUhr > 0.45 : e.rennen);
      const richt = l > 0.01 ? Math.hypot(vor * (vor < 0 ? this.rueck : 1), seit * this.quer) / Math.hypot(vor, seit) : 1;   // rückwärts und seitwärts langsamer, je Held
      const ziel = richt * (this.geduckt ? 2.6 : this.rennt ? this.rennTempo : this.laufTempo) * this.tempoF;
      const zx = (-sg * vor + cg * seit) * ziel, zz = (-cg * vor - sg * seit) * ziel;
      const eilt = l > 0.05 && Math.hypot(this.vx, this.vz) > ziel + 0.4;   // schneller als Rennen (Slide-Sprung, Druckflasche): der Schwung läuft weich aus
      this.landUhr = k.boden ? Math.max(0, (this.landUhr || 0) - dt) : 0.2;
      const zug = k.boden ? (this.rutscht ? 3.2 : 14) : this.schwungUhr > 0 ? 0.6 : eilt ? 1 : this.luftZug, f = Math.min(1, zug * dt);
      if (this.antritt && k.boden && !this.rutscht) {   // gerader Antritt: in 90 ms am Lauftempo, Bremsen setzt sich weich
        const dx = zx - this.vx, dz = zz - this.vz, d = Math.hypot(dx, dz), s = (eilt && this.landUhr > 0 ? 14 : this.laufTempo / (l > 0.05 ? this.antritt : this.antritt * 1.4)) * dt;
        if (d <= s) { this.vx = zx; this.vz = zz; } else { this.vx += dx / d * s; this.vz += dz / d * s; }
      } else { this.vx += (zx - this.vx) * f; this.vz += (zz - this.vz) * f; }
      // Bibel: Springen geht noch kurz nach der Kante, ein zu früh gedrückter Sprung wird gemerkt
      this.kante = k.boden ? this.kanteZeit : Math.max(0, (this.kante || 0) - dt);
      this.merkSprung = e.war('sprung') ? 0.12 : Math.max(0, (this.merkSprung || 0) - dt);
      this.schwungUhr = Math.max(0, this.schwungUhr - dt);
      if (!this.gesperrt && !this.geduckt && this.merkSprung > 0 && (this.kante > 0 && k.vy <= 0.5 || this.slide && this.slide.breach)) {   // ein Sprung bricht den Breach auch in der Luft ab
        if (this.slide) { const v = this.slide.breach ? this.slide.danach * 1.25 : this.slide.v * 0.95; this.vx = this.slide.dx * v; this.vz = this.slide.dz * v; this.schwungUhr = 0.7; this.slideEnde(extra); this.slideSprung = true; }   // der Sprung nimmt den Schwung mit
        k.vy = this.sprungKraft; k.boden = false; this.gesprungen = true; this.kante = 0; this.merkSprung = 0; }
      // pull up on a ledge: in the air, pushing forward against a wall whose top the hands can reach
      this.hochzieh = Math.max(0, (this.hochzieh || 0) - dt);
      if (!k.boden && !this.gesperrt && vor > 0.3 && k.vy < 4 && this.dash <= 0 && !this.zug && this.hochzieh <= 0) {
        const y = kanteFinden(this.raum, k, -sg, -cg, extra);
        if (y !== null) { k.vy = Math.sqrt(2 * 20 * (y - k.y + 0.25)); this.hochzieh = 0.45; this.ziehV = Math.max(2.6, Math.min(5, this.tempo * 0.6)); this.zogHoch = true; }
      }
      if (this.hochzieh > 0) { this.vx = -sg * (this.ziehV || 2.6); this.vz = -cg * (this.ziehV || 2.6); }
      // über Niedriges hinweg, ohne zu springen: nur im Rennen, der Schwung bleibt
      this.hopp = Math.max(0, (this.hopp || 0) - dt);
      if (k.boden && this.rennt && !this.gesperrt && !this.slide && this.dash <= 0 && this.hopp <= 0 && this.tempo > 4) {
        const y = hoppFinden(this.raum, k, zx, zz, extra);
        if (y !== null) { k.vy = Math.sqrt(2 * 20 * (y - k.y + 0.12)); k.boden = false; this.kante = 0; this.hopp = 0.4; this.hoppX = zx * 0.8; this.hoppZ = zz * 0.8; this.gehoppt = true; }
      }
      if (this.hopp > 0 && !k.boden) { this.vx = this.hoppX; this.vz = this.hoppZ; }
      // Schweben (Volta): Auftrieb gegen die Schwerkraft; Gleiten: langsam fallen
      if (this.schwebt) k.vy = Math.min(5.5, k.vy + 34 * dt);
      else if (this.gleitet && k.vy < -2.4) k.vy += (-2.4 - k.vy) * Math.min(1, 8 * dt);
      if (this.dash > 0) {
        this.dash -= dt; this.vx = this.dashX; this.vz = this.dashZ; if (this.dashSchwebend) k.vy = Math.max(k.vy, 0);
        if (this.dash <= 0) { this.vx *= 0.3; this.vz *= 0.3; }
      }
      if (this.slide) {
        const s = this.slide;
        s.t -= dt;
        const ab = k.boden ? s.y - k.y : 0; s.y = k.y;
        if (ab > 0.02 && !s.breach) { s.v = Math.min(s.max, s.v + ab * 4); s.t = Math.min(s.dauer, s.t + ab * 0.25); }   // bergab schiebt
        const v = s.breach ? (s.t <= 0 ? s.danach : s.v) : s.v * (0.7 + 0.3 * Math.max(0, s.t / s.dauer)); if (s.breach) k.vy = Math.max(k.vy, 0) + (k.boden ? 0 : 20 * dt);
        this.vx = s.dx * v; this.vz = s.dz * v;
        if (s.t <= 0) this.slideEnde(extra);
      } else if (this.geduckt) this.slideEnde(extra);
      if (this.zug) {
        // Greifhaken: geradewegs zum Ankerpunkt; wer ankommt oder hängen bleibt, lässt los (Schwung bleibt)
        const z = this.zug, dx = z.x - k.x, dy = z.y - (k.y + 1), dz = z.z - k.z, l = Math.hypot(dx, dy, dz);
        if (l < 2.4 || this.zugSteht > 0.3) { this.zug = null; this.zugSteht = 0; if (k.vy < 7) k.vy = 7; }
        else { this.vx = dx / l * z.tempo; this.vz = dz / l * z.tempo; k.vy = dy / l * z.tempo + 20 * dt; k.boden = false; }
      }
      const x0 = k.x, y0 = k.y, z0 = k.z;
      // der Powerslide geht durch kleine Roboter hindurch (main.js stößt sie um)
      this.raum.bewege(k, this.vx * dt, this.vz * dt, dt, this.slide && extra ? extra.filter((b) => !b.klein) : extra, GRENZE);
      this.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4);
      this._ecke(dt, extra);
      if (this.slide && this.slide.t < this.slide.dauer - 0.05 && this.tempo < this.slide.v * 0.35) this.slideEnde(extra);   // Wand
      if (this.zug) this.zugSteht = Math.hypot(k.x - x0, k.y - y0, k.z - z0) / Math.max(dt, 1e-4) < this.zug.tempo * 0.25 ? this.zugSteht + dt : 0;
      if (this.tempo < Math.hypot(this.vx, this.vz) * 0.5) { this.vx *= 0.6; this.vz *= 0.6; }   // an der Wand: Schwung abbauen
      // Auge folgt weich (Bordsteinkanten nicht ruckeln lassen), Schritte wippen leicht
      const zielY = k.y + this.auge - (this.dash > 0 ? 0.32 : 0) - (this.slide && !this.slide.breach || this.geduckt ? this.auge - 0.9 : 0);
      this.augeY += (zielY - this.augeY) * Math.min(1, 16 * dt);
      this._tritt(dt);
    }
    this.rueckstoss *= Math.max(0, 1 - 12 * dt);
    // Landung: das Auge sackt kurz ein (je tiefer der Fall, desto mehr), ein harter Aufprall rüttelt
    // Fallhöhe entscheidet: bis 1 m kaum, bis 3 m ein kurzes Federn, bis 6 m deutlich, darüber die Heldenlandung. Wer weiterläuft, rollt sich ab
    if (k.boden && !this._warBoden && this._fallV < -2 && !this.flug) {
      const h = Math.max(0, this._hoch - k.y); this.gelandet = Math.max(0.01, h);
      this.senkeZiel = h < 1 ? 0.02 : h < 3 ? 0.03 + 0.03 * h : h < 6 ? 0.17 : 0.3;
      if (h >= 6) this.beben += 0.55; else if (h >= 3) this.beben += 0.2;
      if (h >= 3 && this.kannRollen && vor > 0.3 && !this.slide && !this.gesperrt) { this.rolle = 1; this.senkeZiel = 0; }
    }
    this._hoch = k.boden ? k.y : Math.max(this._hoch, k.y);
    this.rolle = Math.max(0, this.rolle - dt / 0.44);
    this._warBoden = k.boden; this._fallV = k.boden ? 0 : Math.min(this._fallV, k.vy);
    this.senke += (this.senkeZiel - this.senke) * Math.min(1, 30 * dt); this.senkeZiel *= Math.max(0, 1 - 9 * dt);
    const c = this.kamera, rl = Math.sin(this.rolle * Math.PI), W = this.wackeln ? 1 : 0;
    this.stuetz += ((this.hopp > 0 || this.hochzieh > 0 ? 1 : 0) - this.stuetz) * Math.min(1, 16 * dt);
    this.lehne += ((this.rennt && this.tempo > 7 ? 1 : 0) - this.lehne) * Math.min(1, 7 * dt);
    c.position.set(k.x, this.augeY + this.wippe - this.senke - rl * 0.8, k.z);
    if (this.pendel) { c.position.x += cg * this.pendel; c.position.z -= sg * this.pendel; }
    c.rotation.set(0, 0, 0);
    c.rotation.order = 'YXZ';
    c.rotation.y = this.gier; c.rotation.x = this.nick + this.rueckstoss - W * (this.lehne * 0.012 + rl * 0.42 + this.stuetz * 0.05 + this.beugung);
    const sollRoll = this.dash > 0 ? -this.dashSeit * 0.11 : this.slide ? 0.045 - this.slide.seit * 0.06 : W * (-seit * 0.011 * Math.min(1, this.tempo / 5) + this.stuetz * 0.03) + (this.kipp || 0);   // kipp: Kurvenlage auf dem Brett (chalkspiel.js)
    this.roll += (sollRoll - this.roll) * Math.min(1, 18 * dt);
    c.rotation.z = this.roll + W * (rl * 0.16 + this.neigung);
    // Trauma²: glattes Rauschen statt Zufall je Bild (kein Flimmern); aus, wenn Bildwackeln abgeschaltet ist
    if (this.trauma.schritt(dt, this.wackeln) > 0) { c.rotation.x += this.trauma.x; c.rotation.y += this.trauma.y; c.rotation.z += this.trauma.z; }
    const S = SICHT, dyn = this.sichtDynamisch && this.fovPlus >= 0 && !this.flug;
    const sollFov = senkrecht(this.sicht + (!dyn ? 0 : this.slide ? S.slide : this.rennt && this.tempo > 7 ? S.rennen : this.tempo > 3 ? S.laufen : 0)) + (this.sichtDynamisch || this.fovPlus < 0 ? this.fovPlus : 0);
    // FOV: Grundwert gleitet zum Soll, der Kick (Schuss, Serie) liegt obendrauf und klingt schnell ab
    let fov = c.fov - this._kickAlt;
    if (Math.abs(fov - sollFov) > 0.05) fov += (sollFov - fov) * Math.min(1, S.ruhe * dt);
    this.fovKick = this.wackeln && Math.abs(this.fovKick) > 0.02 ? this.fovKick * Math.max(0, 1 - WUCHT.kickAbbau * dt) : 0;
    fov += this.fovKick; this._kickAlt = this.fovKick;
    if (fov !== c.fov) { c.fov = fov; c.updateProjectionMatrix(); }
    this.ort.set(k.x, k.y, k.z);
    c.getWorldDirection(this.richtung);
  }
}
