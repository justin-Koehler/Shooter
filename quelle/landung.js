// Landeschiffe der Stahllegion (ohne Grafik): fliegen die Straßenschlucht entlang ein, schweben über dem Ziel, lassen
// Roboter herausfallen und fliegen weiter. Man kann sie abschießen – dann ist auch die Fracht verloren.
import { P, avX } from './plan.js';

export const LANDUNG = {
  anflug: 4.2,      // s vom Auftauchen bis zum Schweben
  hoehe: 58,        // Anflughöhe (m)
  weit: 120,        // so weit vor dem Ziel taucht das Schiff auf (m)
  schwebe: 12,      // Schwebehöhe über dem Ziel (m)
  takt: 0.38,       // s zwischen zwei großen Robotern
  taktSchwarm: 0.09,
  abflug: 5,        // s bis es wieder fort ist
  leben: 520,
  r: 4.2,           // Trefferkugel
};

const aufAvenue = (x) => { for (let k = 0; k < 5; k++) if (Math.abs(x - avX(k)) <= P.AV_W / 2 + P.GW_AV) return true; return false; };
const weich = (t) => t * t * (3 - 2 * t);

export class Landungen {
  constructor() { this.schiffe = []; this.nr = 0; }

  // Ruft ein Schiff zum Punkt (x, z) mit der Fracht [Arten]. Liefert das Schiff.
  ruf(x, z, fracht) {
    const laengsZ = aufAvenue(x), seite = (laengsZ ? z : x) > 0 ? 1 : -1;
    const ax = laengsZ ? 0 : seite, az = laengsZ ? seite : 0;
    const s = {
      nr: ++this.nr, zustand: 'anflug', t: 0, fracht: [...fracht], takt: 0, leben: LANDUNG.leben, max: LANDUNG.leben,
      ziel: { x, y: LANDUNG.schwebe, z }, von: { x: x + ax * LANDUNG.weit, y: LANDUNG.hoehe, z: z + az * LANDUNG.weit },
      ax, az, x: 0, y: 0, z: 0, gier: Math.atan2(ax, az), neig: 0, getroffen: 0,
    };
    s.x = s.von.x; s.y = s.von.y; s.z = s.von.z;
    this.schiffe.push(s);
    return s;
  }

  wartet() {
    let gross = 0, schwarm = 0;
    for (const s of this.schiffe) for (const a of s.fracht) if (a === 'krabbler') schwarm++; else gross++;
    return { gross, schwarm };
  }

  treffe(s, schaden) {
    if (!this.schiffe.includes(s)) return null;
    s.leben -= schaden; s.getroffen = 0.12;
    if (s.leben > 0) return null;
    this.schiffe.splice(this.schiffe.indexOf(s), 1);
    return { typ: 'schiffWeg', s, x: s.x, y: s.y, z: s.z };
  }

  // Trifft der Strahl ein Schiff? Liefert { s, t } des nächsten oder null.
  strahl(ox, oy, oz, dx, dy, dz, max) {
    let best = null, bt = max;
    for (const s of this.schiffe) {
      const px = s.x - ox, py = s.y - oy, pz = s.z - oz, t = px * dx + py * dy + pz * dz;
      if (t < 0 || t > bt) continue;
      const qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t;
      if (qx * qx + qy * qy * 2.5 + qz * qz < LANDUNG.r * LANDUNG.r) { bt = t; best = { s, t }; }
    }
    return best;
  }

  schritt(dt) {
    const e = [];
    for (let i = this.schiffe.length - 1; i >= 0; i--) {
      const s = this.schiffe[i];
      s.t += dt; s.getroffen = Math.max(0, s.getroffen - dt);
      if (s.zustand === 'anflug') {
        const f = Math.min(1, s.t / LANDUNG.anflug), w = weich(f), h = 1 - (1 - f) * (1 - f) * (1 - f);
        s.x = s.von.x + (s.ziel.x - s.von.x) * w; s.z = s.von.z + (s.ziel.z - s.von.z) * w;
        s.y = s.von.y + (s.ziel.y - s.von.y) * h;
        s.neig = -0.25 * (1 - f) + 0.3 * Math.max(0, f - 0.75);   // Nase unten beim Anflug, Bremsen am Ende
        if (f >= 1) { s.zustand = 'absetzen'; s.t = 0; s.takt = 0.15; e.push({ typ: 'ankunft', s, x: s.x, y: s.y, z: s.z }); }
      } else if (s.zustand === 'absetzen') {
        s.neig *= Math.max(0, 1 - 4 * dt);
        s.y = s.ziel.y + Math.sin(s.t * 2.2) * 0.25;
        s.takt -= dt;
        while (s.takt <= 0 && s.fracht.length) {
          const art = s.fracht.shift(), n = s.fracht.length;
          const w = (s.nr * 2.399 + n * 2.399) % 6.283, r = art === 'krabbler' ? 1.6 : 1.1;
          e.push({ typ: 'absetzen', s, art, x: s.x + Math.cos(w) * r, y: s.y - 1.6, z: s.z + Math.sin(w) * r });
          s.takt += art === 'krabbler' ? LANDUNG.taktSchwarm : LANDUNG.takt;
        }
        if (!s.fracht.length && s.takt <= -0.4) { s.zustand = 'abflug'; s.t = 0; s.ab = { x: s.x, y: s.y, z: s.z }; }
      } else {
        const f = Math.min(1, s.t / LANDUNG.abflug), w = f * f;
        s.x = s.ab.x - s.ax * LANDUNG.weit * 1.3 * w; s.z = s.ab.z - s.az * LANDUNG.weit * 1.3 * w;
        s.y = s.ab.y + (LANDUNG.hoehe + 20 - s.ab.y) * weich(f);
        s.neig = -0.3 * Math.sin(f * Math.PI);
        if (f >= 1) { this.schiffe.splice(i, 1); e.push({ typ: 'fort', s }); }
      }
    }
    return e;
  }

  leeren() { this.schiffe.length = 0; }
}
