// Verkehr ohne Grafik: Autos fahren auf geraden Spuren, halten bei Rot, halten Abstand und bremsen für Hindernisse.
// Gerade Spur: { achse: 'x'|'z', fix, dir: ±1, a, b, halte: [Orte der Haltelinien], gruppe: 'ns'|'ow', vmax }.
//   Gerechnet wird in u = dir · Ort, damit jedes Auto immer in Richtung wachsender u fährt.
// Pfad-Spur (Lighthaven, autoplan.js): { pfad: [[x, z] …] geschlossen, halte: [u], hg: [Gruppe je Halt], kurven: [[u0, u1, v]],
//   vmax, breit }. u ist die Bogenlänge; am Ende geht es am Anfang weiter (Ring).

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

// Bogenlängen eines Pfads [[x, z] …]
export function laengen(pfad) {
  const L = [0];
  for (let i = 1; i < pfad.length; i++) L.push(L[i - 1] + Math.hypot(pfad[i][0] - pfad[i - 1][0], pfad[i][1] - pfad[i - 1][1]));
  return L;
}
// Nächster Punkt auf dem Pfad: { u, quer } (quer > 0: rechts der Fahrtrichtung)
export function projiziere(pfad, L, x, z) {
  let best = Infinity, bu = 0, bq = 0;
  for (let i = 0; i + 1 < pfad.length; i++) {
    const ax = pfad[i][0], az = pfad[i][1], l = L[i + 1] - L[i];
    if (l < 1e-6) continue;
    const tx = (pfad[i + 1][0] - ax) / l, tz = (pfad[i + 1][1] - az) / l, rx = x - ax, rz = z - az;
    const t = Math.max(0, Math.min(l, rx * tx + rz * tz)), q = -rx * tz + rz * tx, d = Math.hypot(rx - tx * t, rz - tz * t);
    if (d < best) { best = d; bu = L[i] + t; bq = q; }
  }
  return { u: bu, quer: bq };
}
function punktAuf(s, u) {
  const P = s.pfad, L = s.L;
  u = ((u % s.ub) + s.ub) % s.ub;
  let lo = 0, hi = L.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= u) lo = m; else hi = m; }
  const l = L[hi] - L[lo] || 1, t = (u - L[lo]) / l;
  return [P[lo][0] + (P[hi][0] - P[lo][0]) * t, P[lo][1] + (P[hi][1] - P[lo][1]) * t];
}
function spurVon(s) {
  if (s.pfad) {
    const L = laengen(s.pfad), ub = L[L.length - 1], k = s.halte.map((h, i) => [h, s.hg ? s.hg[i] : s.gruppe]).sort((p, q) => p[0] - q[0]);
    return { ...s, L, ua: 0, ub, ring: true, hu: k.map((h) => h[0]), hg: k.map((h) => h[1]), kurven: s.kurven || [], liste: [] };
  }
  const hu = s.halte.map((h) => s.dir * h).sort((p, q) => p - q);
  return { ...s, ua: Math.min(s.dir * s.a, s.dir * s.b), ub: Math.max(s.dir * s.a, s.dir * s.b), hu, hg: hu.map(() => s.gruppe), breit: s.breit ?? s.achse === 'z', kurven: [], liste: [] };
}

export class Verkehr {
  constructor(spuren, r, o = {}) {
    this.autos = [];
    this.raeumen = false;
    this._h = [];
    this.spuren = spuren.map(spurVon);
    const dichte = o.dichte ?? 1;
    if (dichte > 0) {
      const summe = TYPEN.reduce((a, t) => a + t.w, 0);
      this.spuren.forEach((s, si) => {
        let u = s.ua + r.b(5, 40);
        while (u < s.ub - 20) {
          let z = r() * summe, typ = TYPEN[0];
          for (const t of TYPEN) { z -= t.w; if (z <= 0) { typ = t; break; } }
          if (typ.nurAvenue && !s.breit) typ = TYPEN[0];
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
    const s = this.spuren[c.spur];
    if (s.pfad) {   // Richtung aus der Sehne über die Wagenlänge: in der Wende dreht das Auto weich
      const p = punktAuf(s, c.u), a = punktAuf(s, c.u - c.len * 0.35), b = punktAuf(s, c.u + c.len * 0.35), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { x: p[0], z: p[1], dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l };
    }
    const k = s.dir * c.u;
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
    const ring = s.ub - s.ua;
    // Hindernisse einmal je Spur auf die Spur legen: Ort entlang der Spur und quer dazu
    const H = this._h;
    let nh = 0;
    if (hind) for (let j = 0; j < hind.length; j++) {
      const p = hind[j];
      if (s.pfad) { const q = projiziere(s.pfad, s.L, p.x, p.z); if (q.quer > 1.8 || q.quer < -1.8) continue; H[nh++] = q.u; }
      else { const quer = (s.achse === 'z' ? p.x : p.z) - s.fix; if (quer > 1.8 || quer < -1.8) continue; H[nh++] = s.dir * (s.achse === 'z' ? p.z : p.x); }
    }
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
      // Ampel: die nächste Haltelinie vorn (im Ring auch die erste der nächsten Runde); jede hat ihre Gruppe
      let j = 0;
      while (j < s.hu.length && s.hu[j] - vorn < -0.5) j++;
      const hd = j < s.hu.length ? s.hu[j] - vorn : s.ring && s.hu.length ? s.hu[0] + ring - vorn : Infinity, licht = j < s.hu.length ? ampel[s.hg[j]] : ampel[s.hg[0]];
      if (hd < Infinity && licht !== 'gruen' && !(licht === 'gelb' && hd < c.v * c.v / (2 * BREMS) - 1) && hd < frei) frei = Math.max(0, hd);   // Gelb zu spät: durchfahren
      // Hindernisse (Spieler, Roboter)
      for (let k = 0; k < nh; k++) {
        let d = H[k] - vorn;
        if (s.ring && d < -c.len) d += ring;
        if (d > -c.len && d < 40 && d - 2.2 < frei) frei = Math.max(0, d - 2.2);
      }
      let ziel = Math.min(c.vmax, Math.sqrt(2 * BREMS * Math.max(0, frei)));
      // Kurven (Wenden): langsam hinein
      for (const [u0, u1, vk] of s.kurven) {
        let d = u0 - vorn;
        if (d < -(u1 - u0) - c.len) d += ring;
        ziel = Math.min(ziel, d <= 0 ? vk : Math.sqrt(vk * vk + 2 * BREMS * d));
      }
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
