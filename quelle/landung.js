// Landeschiffe der Stahllegion (ohne Grafik): fliegen die Straßenschlucht entlang ein, schweben über dem Ziel, lassen
// Roboter herausfallen und fliegen weiter. Man kann sie abschießen – dann ist auch die Fracht verloren.
import { P, avX } from './plan.js';

export const LANDUNG = {
  anflug: 4.2,      // s vom Auftauchen bis zum Schweben
  hoehe: 58,        // Anflughöhe (m)
  weit: 120,        // so weit vor dem Ziel taucht das Schiff auf (m)
  schwebe: 12,      // Schwebehöhe über dem Ziel (m)
  dachSchwebe: 6.5, // über einem Dach: tief, die Greifer halten sich an der Dachkante fest
  fernTempo: 55,    // m/s im Mittel, wenn es aus der Flotte oder von See her kommt (Anflug 4.2–7 s)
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
  // opt.von {x,y,z}: kommt von dort (ein Schiff der Flotte, sonst weit draußen über See); opt.dach: setzt auf diesem Dach ab
  ruf(x, z, fracht, opt = null) {
    const laengsZ = aufAvenue(x), seite = (laengsZ ? z : x) > 0 ? 1 : -1;
    const ax = laengsZ ? 0 : seite, az = laengsZ ? seite : 0;
    const s = {
      nr: ++this.nr, zustand: 'anflug', t: 0, fracht: [...fracht], takt: 0, leben: LANDUNG.leben, max: LANDUNG.leben,
      ziel: { x, y: LANDUNG.schwebe, z }, von: { x: x + ax * LANDUNG.weit, y: LANDUNG.hoehe, z: z + az * LANDUNG.weit },
      ax, az, x: 0, y: 0, z: 0, gier: Math.atan2(ax, az), neig: 0, getroffen: 0,
    };
    if (opt && opt.dach) { const d = opt.dach; s.dach = d; s.ziel = { x: d.cx, y: d.y + LANDUNG.dachSchwebe, z: d.cz }; }
    if (opt && opt.von) {
      const v = opt.von, dx = v.x - s.ziel.x, dz = v.z - s.ziel.z, l = Math.hypot(dx, dz) || 1;
      s.von = { x: v.x, y: v.y, z: v.z }; s.ax = dx / l; s.az = dz / l; s.gier = Math.atan2(s.ax, s.az); s.fern = true;
      s.dauer = Math.min(7, Math.max(LANDUNG.anflug, l / LANDUNG.fernTempo));
    }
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
        // from far out it stays high over the roofs and only sinks on the last stretch
        const f = Math.min(1, s.t / (s.dauer || LANDUNG.anflug)), w = weich(f), h = s.fern ? weich(Math.max(0, (f - 0.35) / 0.65)) : 1 - (1 - f) * (1 - f) * (1 - f);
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
          e.push({ typ: 'absetzen', s, art, x: s.x + Math.cos(w) * r, y: s.y - 1.6, z: s.z + Math.sin(w) * r, dach: s.dach || null });
          s.takt += art === 'krabbler' ? LANDUNG.taktSchwarm : LANDUNG.takt;
        }
        if (!s.fracht.length && s.takt <= -0.4) {
          s.zustand = 'abflug'; s.t = 0; s.ab = { x: s.x, y: s.y, z: s.z };
          if (s.fern) { s.ax = -s.ax; s.az = -s.az; s.gier = Math.atan2(s.ax, s.az); }   // back the way it came, to the fleet
        }
      } else {
        const D = s.fern ? 2.4 : 1, f = Math.min(1, s.t / (LANDUNG.abflug * (s.fern ? 1.6 : 1))), w = f * f;
        s.x = s.ab.x - s.ax * LANDUNG.weit * 1.3 * D * w; s.z = s.ab.z - s.az * LANDUNG.weit * 1.3 * D * w;
        s.y = s.ab.y + (LANDUNG.hoehe + 20 - s.ab.y) * weich(f);
        s.neig = -0.3 * Math.sin(f * Math.PI);
        if (f >= 1) { this.schiffe.splice(i, 1); e.push({ typ: 'fort', s }); }
      }
    }
    return e;
  }

  leeren() { this.schiffe.length = 0; }
}
