import { kanteFinden } from './kante.js';
// Der Spieler: Laufen, Rennen, Springen, Kamera. Freiflug zum Umsehen.
import * as THREE from 'three';
import { GRENZE } from './plan.js';

export class Spieler {
  constructor(kamera, raum, eingabe) {
    this.kamera = kamera; this.raum = raum; this.e = eingabe;
    this.k = { x: -12, y: 0.16, z: 13.5, vy: 0, r: 0.36, h: 1.8, boden: true };
    this.gier = -0.5; this.nick = 0.06;
    this.vx = 0; this.vz = 0;
    this.auge = 1.66; this.augeY = this.k.y + this.auge;
    this.flug = false;
    this.schritt_ = 0; this.wippe = 0; this.tempo = 0;
    this.rueckstoss = 0;
    this.ort = new THREE.Vector3();
    this.richtung = new THREE.Vector3();
    this.gesperrt = false;   // z. B. wenn der Held gefallen ist
    this.flugErlaubt = true; this.beben = 0; this.wackeln = true;
    this.darfRennen = true; this.dash = 0; this.dashX = 0; this.dashZ = 0; this.dashSeit = 0; this.roll = 0;
    // je Held verschieden (siehe helden.js); schwebt/gleitet setzt das Spiel je Runde
    this.laufTempo = 5.0; this.rennTempo = 8.6; this.luftZug = 3.5; this.sprungKraft = 6.6;
    this.schwebt = false; this.gleitet = false; this.dashSchwebend = false; this.fovPlus = 0;
    // zug: { x, y, z, tempo } – der Greifhaken zieht dorthin; tempoF: schneller/langsamer; rutscht: wenig Halt (Eisbahn)
    this.zug = null; this.zugSteht = 0; this.tempoF = 1; this.rutscht = false;
  }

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
      if (k.y < 0.2) k.y = 0.2;
      this.augeY = k.y + this.auge;
      this.tempo = 0;
    } else {
      const ziel = (e.rennen && vor > 0.3 && this.darfRennen ? this.rennTempo : this.laufTempo) * this.tempoF;
      const zx = (-sg * vor + cg * seit) * ziel, zz = (-cg * vor - sg * seit) * ziel;
      const zug = k.boden ? (this.rutscht ? 3.2 : 14) : this.luftZug, f = Math.min(1, zug * dt);
      this.vx += (zx - this.vx) * f; this.vz += (zz - this.vz) * f;
      // Bibel: Springen geht noch kurz nach der Kante, ein zu früh gedrückter Sprung wird gemerkt
      this.kante = k.boden ? 0.12 : Math.max(0, (this.kante || 0) - dt);
      this.merkSprung = e.war('sprung') ? 0.15 : Math.max(0, (this.merkSprung || 0) - dt);
      if (!this.gesperrt && this.merkSprung > 0 && this.kante > 0 && k.vy <= 0.5) { k.vy = this.sprungKraft; k.boden = false; this.gesprungen = true; this.kante = 0; this.merkSprung = 0; }
      // pull up on a ledge: in the air, pushing forward against a wall whose top the hands can reach
      this.hochzieh = Math.max(0, (this.hochzieh || 0) - dt);
      if (!k.boden && !this.gesperrt && vor > 0.3 && k.vy < 4 && this.dash <= 0 && !this.zug && this.hochzieh <= 0) {
        const y = kanteFinden(this.raum, k, -sg, -cg);
        if (y !== null) { k.vy = Math.sqrt(2 * 20 * (y - k.y + 0.25)); this.hochzieh = 0.45; this.zogHoch = true; }
      }
      if (this.hochzieh > 0) { this.vx = -sg * 2.6; this.vz = -cg * 2.6; }
      // Schweben (Volta): Auftrieb gegen die Schwerkraft; Gleiten: langsam fallen
      if (this.schwebt) k.vy = Math.min(5.5, k.vy + 34 * dt);
      else if (this.gleitet && k.vy < -2.4) k.vy += (-2.4 - k.vy) * Math.min(1, 8 * dt);
      if (this.dash > 0) {
        this.dash -= dt; this.vx = this.dashX; this.vz = this.dashZ; if (this.dashSchwebend) k.vy = Math.max(k.vy, 0);
        if (this.dash <= 0) { this.vx *= 0.3; this.vz *= 0.3; }
      }
      if (this.zug) {
        // Greifhaken: geradewegs zum Ankerpunkt; wer ankommt oder hängen bleibt, lässt los (Schwung bleibt)
        const z = this.zug, dx = z.x - k.x, dy = z.y - (k.y + 1), dz = z.z - k.z, l = Math.hypot(dx, dy, dz);
        if (l < 2.4 || this.zugSteht > 0.3) { this.zug = null; this.zugSteht = 0; if (k.vy < 7) k.vy = 7; }
        else { this.vx = dx / l * z.tempo; this.vz = dz / l * z.tempo; k.vy = dy / l * z.tempo + 20 * dt; k.boden = false; }
      }
      const x0 = k.x, y0 = k.y, z0 = k.z;
      this.raum.bewege(k, this.vx * dt, this.vz * dt, dt, extra, GRENZE);
      this.tempo = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4);
      if (this.zug) this.zugSteht = Math.hypot(k.x - x0, k.y - y0, k.z - z0) / Math.max(dt, 1e-4) < this.zug.tempo * 0.25 ? this.zugSteht + dt : 0;
      if (this.tempo < Math.hypot(this.vx, this.vz) * 0.5) { this.vx *= 0.6; this.vz *= 0.6; }   // an der Wand: Schwung abbauen
      // Auge folgt weich (Bordsteinkanten nicht ruckeln lassen), Schritte wippen leicht
      const zielY = k.y + this.auge - (this.dash > 0 ? (this.rutschen ? 0.75 : 0.32) : 0);   // rutschen: Funke's slide stays low
      this.augeY += (zielY - this.augeY) * Math.min(1, 16 * dt);
      if (k.boden && this.tempo > 0.5) { this.schritt_ += this.tempo * dt * 1.9; this.wippe = Math.sin(this.schritt_ * 2) * 0.028 * Math.min(1, this.tempo / 5); } else this.wippe *= 0.85;
    }
    this.rueckstoss *= Math.max(0, 1 - 12 * dt);
    const c = this.kamera;
    c.position.set(k.x, this.augeY + this.wippe, k.z);
    c.rotation.set(0, 0, 0);
    c.rotation.order = 'YXZ';
    c.rotation.y = this.gier; c.rotation.x = this.nick + this.rueckstoss;
    const sollRoll = this.dash > 0 ? -this.dashSeit * 0.11 : 0;
    this.roll += (sollRoll - this.roll) * Math.min(1, 18 * dt);
    c.rotation.z = this.roll;
    if (!this.wackeln) this.beben = 0;
    if (this.beben > 0.002) { const b = this.beben * 0.035; c.rotation.x += (Math.random() - 0.5) * b; c.rotation.y += (Math.random() - 0.5) * b; c.rotation.z += (Math.random() - 0.5) * b; this.beben *= Math.max(0, 1 - 6 * dt); }
    const sollFov = 72 + (e.rennen && this.tempo > 6 && this.fovPlus >= 0 ? 6 : 0) + this.fovPlus;
    if (Math.abs(c.fov - sollFov) > 0.05) { c.fov += (sollFov - c.fov) * Math.min(1, (this.fovPlus < -10 || c.fov < 60 ? 16 : 8) * dt); c.updateProjectionMatrix(); }
    this.ort.set(k.x, k.y, k.z);
    c.getWorldDirection(this.richtung);
  }
}
