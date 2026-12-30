// Driving a HELIOS Hound yourself: get in and out with [F], W/S drive, A/D steer. Hound is the rules (speed, steering,
// two solid circles front and back), Fahren puts it into the city: picture, solid parts while it stands, camera behind.
import * as THREE from 'three';
import { Traeger } from './mitfahrt.js';
import { FESTES } from './fahrzeugkasten.js';
import { neige } from './fahrzeuge.js';
import { HOUNDS } from './blacksite.js';

export const HOUND = { vor: 24, zurueck: 7, gas: 11, bremse: 24, rollt: 4, lenk: 1.7, r: 1.3, achse: 2.2, ein: 4.5 };

export class Hound {
  constructor(o) { this.x = o.x; this.z = o.z; this.y = o.y || 0; this.a = o.a || 0; this.v = 0; this.lenk = 0; this.farbe = o.farbe; this.vy = 0; }
  // front is +x of the vehicle: (cos a, -sin a)
  get vx() { return Math.cos(this.a); }
  get vz() { return -Math.sin(this.a); }
  // ein: { gas: -1…1, lenk: -1…1 (right is +) }
  schritt(dt, ein, raum) {
    const g = ein.gas;
    if (g > 0) this.v += (this.v < 0 ? HOUND.bremse : HOUND.gas) * g * dt;
    else if (g < 0) this.v += (this.v > 0 ? HOUND.bremse : HOUND.gas) * g * dt;
    else this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), HOUND.rollt * dt);
    this.v = Math.max(-HOUND.zurueck, Math.min(HOUND.vor, this.v));
    this.lenk += (ein.lenk - this.lenk) * Math.min(1, 6 * dt);
    const da = -this.lenk * HOUND.lenk * Math.max(-1, Math.min(1, this.v / 8)) * dt;
    const weg = this.v * dt, soll = [];
    // both ends move; what stops either of them stops the whole car
    let kx = 0, kz = 0, y = -Infinity;
    for (const s of [1, -1]) {
      const c0 = Math.cos(this.a), s0 = -Math.sin(this.a), c1 = Math.cos(this.a + da), s1 = -Math.sin(this.a + da), ax = this.x + c0 * HOUND.achse * s, az = this.z + s0 * HOUND.achse * s;
      const dx = this.x + c0 * weg + c1 * HOUND.achse * s - ax, dz = this.z + s0 * weg + s1 * HOUND.achse * s - az, k = { x: ax, y: this.y, z: az, r: HOUND.r, h: 1.9, vy: this.vy, boden: true };
      raum.bewege(k, dx, dz, dt); kx += k.x - ax - dx; kz += k.z - az - dz; y = Math.max(y, k.y); if (s > 0) soll.push(k.vy);
    }
    const c0 = Math.cos(this.a), s0 = -Math.sin(this.a);
    this.x += c0 * weg + kx; this.z += s0 * weg + kz; this.a += da; this.y = y; this.vy = soll[0];
    // what a wall took away is gone from the speed
    const frei = weg + kx * c0 + kz * s0; if (Math.abs(weg) > 1e-4 && frei / weg < 0.6) this.v *= Math.max(0, frei / weg);
  }
}

const teile = () => { const [b, ...T] = FESTES.aegis; return T.map(([p, q, h]) => [p, q, 0, h, -b, b]); };
export class Fahren {
  // liste: the vehicles the city draws as moving ones (Parkplatz.mobil)
  constructor({ raum, spieler, eingabe, liste, klang, hinweis = () => {}, gestohlen = () => {}, orte = HOUNDS }) {
    Object.assign(this, { raum, spieler, eingabe, liste, klang, hinweis, gestohlen }); this.drin = null; this.cam = null;
    this.autos = orte.map((o) => {
      const auto = new Hound(o); auto.y = raum.grund ? raum.grund(o.x, o.z) : 0;
      auto.bild = { typ: 'aegis', farbe: new THREE.Color(o.farbe), m: new THREE.Matrix4(), weg: 0, lenk: 0 };
      auto.fest = new Traeger(teile()); raum.mobil.push(auto.fest); liste.push(auto.bild); this._lege(auto, 0); return auto;
    });
  }
  _lege(c, dt) {
    neige(c.x, c.z, c.a, 2.2, c.bild.m); c.bild.weg += c.v * dt; c.bild.lenk = -c.lenk * 0.45; c.bild.bremse = this.drin === c && this.eingabe.vor < 0 ? 1 : 0; c.bild.licht = this.drin === c ? 1 : 0;
    if (this.drin !== c) c.fest.stelle(c.x, c.y, c.z, -c.a, 0);
  }
  // is there a Hound within r of this point (the traffic brakes for it)
  belegt(x, z, r) { return this.autos.some((c) => { const u = Math.max(-HOUND.achse, Math.min(HOUND.achse, (x - c.x) * c.vx + (z - c.z) * c.vz)); return Math.hypot(x - c.x - c.vx * u, z - c.z - c.vz * u) < r + HOUND.r; }); }
  nah(k) { return this.autos.find((c) => Math.hypot(k.x - c.x, k.z - c.z) < HOUND.ein && Math.abs(k.y - c.y) < 2) || null; }
  einsteigen(c) {
    const s = this.spieler; this.drin = c; s.gesperrt = true; this.cam = null; const i = this.raum.mobil.indexOf(c.fest); if (i >= 0) this.raum.mobil.splice(i, 1);
    this.hinweis(`HELIOS Hound · ${'WASD'} drive · F get out`, 3.5); if (!c.genommen) { c.genommen = true; this.gestohlen(c); }
  }
  aussteigen() {
    const c = this.drin, s = this.spieler; this.drin = null; s.gesperrt = false; c.v = 0; this.raum.mobil.push(c.fest); this._lege(c, 0);
    // get out on the free side: left, right, behind
    const orte = [[-c.vz, c.vx, 2.4], [c.vz, -c.vx, 2.4], [-c.vx, -c.vz, 5]].map(([x, z, d]) => [c.x - x * d, c.z - z * d]);
    const [x, z] = orte.find(([x, z]) => this.raum.sicht(c.x, c.y + 1.2, c.z, x, c.y + 1.2, z)) || orte[2];
    s.setzeOrt(x, z, s.gier, c.y + 0.1);
  }
  // before the player's own step
  vor(dt, k) {
    const e = this.eingabe;
    if (this.drin) {
      const c = this.drin, p = this.spieler.k;
      // somebody else moved or freed the body (respawn, mission start, film): the car stays where it is
      if (!this.spieler.gesperrt || Math.hypot(p.x - c.x, p.z - c.z) > 8) { this.drin = null; c.v = 0; this.raum.mobil.push(c.fest); this._lege(c, 0); return; }
      if (e.war('schau')) { this.aussteigen(); return; }
      this.drin.schritt(dt, { gas: e.vor, lenk: e.seit }, this.raum); this._lege(this.drin, dt);
      return;
    }
    const c = k && !this.spieler.gesperrt && this.nah(k);
    if (c !== this.vorne) { this.vorne = c; if (c) this.hinweis('F · drive the HELIOS Hound', 3); }
    if (c && e.war('schau')) this.einsteigen(c);
  }
  // after the player's step: the body rides along (so AEGIS aims at the car)
  nach() { const c = this.drin; if (!c) return; const k = this.spieler.k; k.x = c.x; k.z = c.z; k.y = c.y; k.vy = 0; this.spieler.vx = this.spieler.vz = 0; }
  // last, over every other camera
  kamera(kamera, dt) {
    const c = this.drin; if (!c) return false;
    const ziel = _z.set(c.x, c.y + 2.2, c.z), will = _w.set(c.x - c.vx * 12, c.y + 5.5, c.z - c.vz * 12);
    for (let f = 1; f > 0.2; f -= 0.2) { _k.lerpVectors(ziel, will, f); if (this.raum.sicht(ziel.x, ziel.y, ziel.z, _k.x, _k.y, _k.z)) break; }
    if (!this.cam) this.cam = _k.clone(); else this.cam.lerp(_k, Math.min(1, dt * 7));
    kamera.position.copy(this.cam); kamera.lookAt(c.x + c.vx * 4, c.y + 1.8, c.z + c.vz * 4); return true;
  }
}
const _z = new THREE.Vector3(), _w = new THREE.Vector3(), _k = new THREE.Vector3();
