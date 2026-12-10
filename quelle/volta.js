// Volta, the Storm Wing (Justin, 9 December):
//   hold LMB    Chain lightning – a steady beam, jumps on to up to two more robots
//   hold Space  passive: flight – she lifts off and stays up
//   Shift       Lightning dash – a fast leap, briefly untouchable; a robot that falls to the dash makes it ready at once
//   E           Lightning rod – thrown; the rod draws all her lightning and passes it on to its neighbours; sticks in walls and roofs.
//               Thrown into a robot it nails him to the ground: he cannot move, lightning aimed his way goes to him by itself
//               and hits much harder
//   E again     Teleport – she leaps to the rod as lightning and lands with a thunderclap
//   Q           Thunderstorm – a cloud follows her for ten seconds, a bolt every second, first at the rod
//   RMB         free;  no sprint
export const VOLTA = {
  max: 100, strahlKosten: 15, erholung: 30, ruhe: 0.45, leer: 25,
  takt: 0.1, schaden: 9, kette: [0.6, 0.4],   // balance 10 Dec: 90 a second (was 70, the weakest single-target damage of the three) ketteWeit: 10, reichweite: 36,
  flug: { hoehe: 12, steig: 6.5 },
  sprung: { weit: 11, dauer: 0.2, schutz: 0.45, schaden: 70, breite: 1.8, abklingen: 4 },
  stab: { reichweite: 45, dauer: 16, abklingen: 7, fang: 3.5, radius: 11, weiter: 3, anteil: 0.9, pin: { fang: 8, mal: 3, takt: 0.25, starr: 0.6 }, teleport: { radius: 7.5, schaden: 120, stoss: 11 } },
  wolke: { dauer: 10, takt: 1, schaden: 240, radius: 24, hoehe: 16, lade: 0.5 },   // lade: her storm charges half as fast as other ultimates
};

export class Volta {
  constructor() { this.neu(); }
  neu() {
    this.energie = VOLTA.max; this.ruhe = 0; this.leer = false; this.takt = 0; this.feuert = false;
    this.sprungUhr = 0; this.sprungAn = 0; this.stab = null; this.stabUhr = 0; this.wolke = null;
  }
  _zehre(w) { this.energie -= w; this.ruhe = VOLTA.ruhe; if (this.energie <= 0) { this.energie = 0; this.leer = true; } }

  // e: { feuer (held), sprung (once), kraft (once) }. Returns events:
  //   { typ: 'blitz', schaden } each beam tick, { typ: 'leer' }, { typ: 'sprung' }, { typ: 'stabWurf' }, { typ: 'teleport', stab }
  schritt(dt, e) {
    const B = VOLTA, aus = [];
    this.sprungUhr = Math.max(0, this.sprungUhr - dt); this.sprungAn = Math.max(0, this.sprungAn - dt);
    this.stabUhr = Math.max(0, this.stabUhr - dt);
    if (this.stab) { this.stab.rest -= dt; if (this.stab.rest <= 0) { this.stab = null; aus.push({ typ: 'stabWeg' }); } }
    if (this.leer && this.energie >= B.leer) this.leer = false;
    // chain lightning
    this.feuert = !!e.feuer && !this.leer;
    if (this.feuert) {
      this._zehre(B.strahlKosten * dt);
      this.takt -= dt;
      while (this.takt <= 0 && this.feuert) { this.takt += B.takt; aus.push({ typ: 'blitz', schaden: B.schaden }); }
      if (this.leer) { this.feuert = false; aus.push({ typ: 'leer' }); }
    } else this.takt = Math.min(this.takt, 0);
    // lightning dash
    if (e.sprung && this.sprungUhr <= 0) { this.sprungUhr = B.sprung.abklingen; this.sprungAn = B.sprung.dauer; aus.push({ typ: 'sprung' }); }
    // rod / teleport
    if (e.kraft) {
      if (this.stab) { const s = this.stab; this.stab = null; this.stabUhr = B.stab.abklingen; aus.push({ typ: 'teleport', stab: s }); }
      else if (this.stabUhr <= 0) aus.push({ typ: 'stabWurf' });
      else aus.push({ typ: 'nochNicht' });
    }
    if (!this.feuert) { this.ruhe -= dt; if (this.ruhe <= 0) this.energie = Math.min(B.max, this.energie + B.erholung * dt); }
    return aus;
  }
  // the rod landed (the game found the spot): n = the surface normal there
  // g: the robot the rod went into (nailed to the ground while the rod stands), or nothing
  setzeStab(x, y, z, n = { x: 0, y: 1, z: 0 }, g = null) { this.stab = { x, y, z, n, rest: VOLTA.stab.dauer, g, pinUhr: 0 }; }
  // a robot fell to the dash: ready again at once
  sprungFrei() { this.sprungUhr = 0; }
  get imSprung() { return this.sprungAn > 0; }

  // Q: the storm cloud. wolkeSchritt returns how many bolts fall this frame (usually 0 or 1).
  wolkeAn() { this.wolke = { rest: VOLTA.wolke.dauer, takt: 0.25 }; }
  wolkeSchritt(dt) {
    const w = this.wolke; if (!w) return 0;
    w.rest -= dt; w.takt -= dt;
    let n = 0;
    while (w.takt <= 0 && w.rest > -1e-6) { w.takt += VOLTA.wolke.takt; n++; }
    if (w.rest <= 0) this.wolke = null;
    return n;
  }
}

// Does the beam (from o along unit d, up to max metres) pass the rod closely enough to be drawn to it?
// Returns the distance along the beam, or null.
export function stabFaengt(stab, o, d, max, fang = VOLTA.stab.fang) {
  if (!stab) return null;
  const px = stab.x - o.x, py = stab.y - o.y, pz = stab.z - o.z;
  const t = px * d.x + py * d.y + pz * d.z;
  if (t < 0 || t > max) return null;
  const qx = px - d.x * t, qy = py - d.y * t, qz = pz - d.z * t;
  return Math.hypot(qx, qy, qz) <= fang ? t : null;
}

// The rod passes the lightning on: the n nearest living robots within radius
export function stabZiele(stab, gegner, radius = VOLTA.stab.radius, n = VOLTA.stab.weiter) {
  const L = [];
  for (const g of gegner) {
    if (g.leben <= 0) continue;
    const d = Math.hypot(g.k.x - stab.x, g.k.y + (g.a.h || 1) / 2 - stab.y, g.k.z - stab.z);
    if (d < radius) L.push({ g, d });
  }
  return L.sort((a, b) => a.d - b.d).slice(0, n).map((x) => x.g);
}

// What a beam tick does at the rod: the nailed robot takes it much harder, the neighbours get their share. → [{ g, schaden }]
export function stabSchaden(stab, gegner, schaden) {
  const S = VOLTA.stab, pin = stab.g && stab.g.leben > 0 ? stab.g : null, aus = [];
  if (pin) aus.push({ g: pin, schaden: schaden * S.pin.mal });
  for (const g of stabZiele(stab, gegner, S.radius, S.weiter + (pin ? 1 : 0))) if (g !== pin && aus.length < S.weiter + (pin ? 1 : 0)) aus.push({ g, schaden: schaden * S.anteil });
  return aus;
}

// The dash hits robots along its path (from a to b, flat)
export function imSprung(gegner, a, b, breite = VOLTA.sprung.breite) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
  return gegner.filter((g) => {
    if (g.leben <= 0) return false;
    const t = Math.max(0, Math.min(1, ((g.k.x - a.x) * dx + (g.k.z - a.z) * dz) / l2));
    return Math.hypot(a.x + dx * t - g.k.x, a.z + dz * t - g.k.z) < breite + (g.a.r || 0.5);
  });
}

// Where the storm strikes: the rod first (it passes the bolt on); without one, the nearest robot near her
export function wolkenZiel(stab, gegner, ort, radius = VOLTA.wolke.radius) {
  if (stab) return { stab };
  let best = null, bd = radius;
  for (const g of gegner) {
    if (g.leben <= 0) continue;
    const d = Math.hypot(g.k.x - ort.x, g.k.z - ort.z);
    if (d < bd) { bd = d; best = g; }
  }
  return best ? { g: best } : null;
}
