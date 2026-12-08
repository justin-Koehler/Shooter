// Verkehr ohne Grafik: Autos fahren auf geraden Spuren, halten bei Rot, halten Abstand und bremsen für Hindernisse.
// Jede Spur: { achse: 'x'|'z', fix, dir: ±1, a, b, halte: [Orte der Haltelinien], gruppe: 'ns'|'ow', vmax }.
// Gerechnet wird in u = dir · Ort, damit jedes Auto immer in Richtung wachsender u fährt.

const GRUEN_NS = 14, GELB = 3, ALLE_ROT = 1.6, GRUEN_OW = 11;
export const UMLAUF = GRUEN_NS + GELB + ALLE_ROT + GRUEN_OW + GELB + ALLE_ROT;

export function ampelPhase(t) {
  let s = ((t % UMLAUF) + UMLAUF) % UMLAUF;
  if (s < GRUEN_NS) return { ns: 'gruen', ow: 'rot' };
  s -= GRUEN_NS; if (s < GELB) return { ns: 'gelb', ow: 'rot' };
  s -= GELB; if (s < ALLE_ROT) return { ns: 'rot', ow: 'rot' };
  s -= ALLE_ROT; if (s < GRUEN_OW) return { ns: 'rot', ow: 'gruen' };
  s -= GRUEN_OW; if (s < GELB) return { ns: 'rot', ow: 'gelb' };
  return { ns: 'rot', ow: 'rot' };
}

export const TYPEN = [
  { name: 'limo', len: 4.6, w: 34 }, { name: 'taxi', len: 4.6, w: 26 }, { name: 'gelaende', len: 4.85, w: 20 },
  { name: 'transporter', len: 5.8, w: 10 }, { name: 'polizei', len: 4.6, w: 3 }, { name: 'bus', len: 12, w: 4, nurAvenue: true },
];

const ABSTAND = 1.6, BREMS = 4.5;

export class Verkehr {
  constructor(spuren, r, o = {}) {
    this.autos = [];
    this.raeumen = false;
    this.spuren = spuren.map((s) => ({
      ...s, ua: Math.min(s.dir * s.a, s.dir * s.b), ub: Math.max(s.dir * s.a, s.dir * s.b),
      hu: s.halte.map((h) => s.dir * h).sort((p, q) => p - q), liste: [],
    }));
    const dichte = o.dichte ?? 1;
    if (dichte > 0) {
      const summe = TYPEN.reduce((a, t) => a + t.w, 0);
      this.spuren.forEach((s, si) => {
        let u = s.ua + r.b(5, 40);
        while (u < s.ub - 20) {
          let z = r() * summe, typ = TYPEN[0];
          for (const t of TYPEN) { z -= t.w; if (z <= 0) { typ = t; break; } }
          if (typ.nurAvenue && s.achse !== 'z') typ = TYPEN[0];
          u += typ.len / 2;
          const c = this.setze(si, u, typ.name, typ.len);
          c.vmax = s.vmax * r.b(0.82, 1.08);
          c.v = c.vmax * 0.7;
          u += typ.len / 2 + r.b(18, 85) / dichte;
        }
      });
    }
  }

  setze(si, u, typ, len) {
    const s = this.spuren[si];
    const c = { spur: si, u, v: 0, len, typ, vmax: s.vmax, weg: false, nr: this.autos.length };
    this.autos.push(c);
    s.liste.push(c);
    return c;
  }

  // Ort und Fahrtrichtung eines Autos in der Welt.
  ort(c) {
    const s = this.spuren[c.spur], k = s.dir * c.u;
    return s.achse === 'z' ? { x: s.fix, z: k, dx: 0, dz: s.dir } : { x: k, z: s.fix, dx: s.dir, dz: 0 };
  }

  schritt(dt, ampel, hindernisse = null) {
    let n = Math.max(1, Math.ceil(dt / 0.05));
    if (n > 20) n = 20;
    const h = Math.min(dt / n, 0.05);
    for (let k = 0; k < n; k++) for (const s of this.spuren) this._spur(s, h, ampel, hindernisse);
  }

  _spur(s, h, ampel, hind) {
    const L = s.liste;
    // nach u sortieren (fast immer schon sortiert)
    for (let i = 1; i < L.length; i++) { const c = L[i]; let j = i - 1; while (j >= 0 && L[j].u > c.u) { L[j + 1] = L[j]; j--; } L[j + 1] = c; }
    const ring = s.ub - s.ua, licht = ampel[s.gruppe];
    for (let i = L.length - 1; i >= 0; i--) {
      const c = L[i];
      if (c.weg) continue;
      const vorn = c.u + c.len / 2;
      let frei = Infinity;
      // Vordermann (das letzte Auto schaut auf das erste der nächsten Runde)
      let v = null, vu = 0;
      for (let j = i + 1; j < L.length; j++) if (!L[j].weg) { v = L[j]; vu = v.u; break; }
      if (!v && !this.raeumen) for (let j = 0; j < i; j++) if (!L[j].weg) { v = L[j]; vu = v.u + ring; break; }
      if (v) frei = vu - v.len / 2 - vorn - ABSTAND;
      // Ampel
      if (licht !== 'gruen') {
        for (let j = 0; j < s.hu.length; j++) {
          const d = s.hu[j] - vorn;
          if (d < -0.5) continue;
          if (licht === 'gelb' && d < c.v * c.v / (2 * BREMS) - 1) break;   // kommt nicht mehr zum Stehen: durchfahren
          if (d < frei) frei = Math.max(0, d);
          break;
        }
      }
      // Hindernisse (Spieler, Roboter)
      if (hind) for (let j = 0; j < hind.length; j++) {
        const p = hind[j], quer = (s.achse === 'z' ? p.x : p.z) - s.fix;
        if (quer > 1.8 || quer < -1.8) continue;
        const d = s.dir * (s.achse === 'z' ? p.z : p.x) - vorn;
        if (d > -c.len && d < 40 && d - 2.2 < frei) frei = Math.max(0, d - 2.2);
      }
      const ziel = Math.min(c.vmax, Math.sqrt(2 * BREMS * Math.max(0, frei)));
      if (ziel > c.v) c.v = Math.min(ziel, c.v + 2.6 * h); else c.v = Math.max(ziel, c.v - 10 * h);
      let weg = c.v * h;
      if (weg > frei) { weg = Math.max(0, frei); c.v = Math.min(c.v, weg / h); }
      c.u += weg;
      if (c.u > s.ub) {
        if (this.raeumen) c.weg = true; else c.u -= ring;
      }
    }
  }

  // Straße wieder füllen (nach einer Mission): alle abgefahrenen Autos kommen zurück.
  fuellen() {
    this.raeumen = false;
    for (const s of this.spuren) {
      const L = s.liste.filter((c) => c.weg);
      L.forEach((c, k) => { c.weg = false; c.v = c.vmax * 0.7; c.u = s.ua + (k + 0.5) * (s.ub - s.ua) / L.length; });
    }
  }
}
