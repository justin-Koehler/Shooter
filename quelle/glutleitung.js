// Die eigenen Regeln von Granit und Volta nach der Bibel (ohne Grafik).
//   Granit – Glut: geblockter Schaden heizt die Fäuste. Glühen sie weiß, packt der dritte Schlag den Roboter
//            und wirft ihn dorthin, wohin sie zielt; er reißt alles mit, was er trifft.
//            Überkraft Kontrollierte Sprengung: drei Ladungen, 3-2-1, dann hebt es alles aus dem Feld.
//   Volta  – Freileitung: ein Lichtbogen zwischen zwei Laternen; wer hindurchläuft, bekommt einen Schlag.
//            Sie gleitet als Blitz an der Leitung entlang ans andere Ende. Es steht immer nur eine Leitung.
//            Passiv Leitung: neben Laternen lädt ihre Energie doppelt so schnell.
export const GLUT = { voll: 100, jeSchaden: 2.2, wurf: 24, wurfHoch: 6, mitreissen: 45, sprengung: { zaehlen: 3, radius: 10, schaden: 260, stoss: 16 } };
export const LEITUNG = { reichweite: 32, laenge: 34, hoehe: 1.3, dicke: 1.0, schaden: 28, betaeube: 0.9, takt: 1.0, nah: 6, lade: 7 };

export class Glut {
  constructor() { this.neu(); }
  neu() { this.wert = 0; }
  get weiss() { return this.wert >= GLUT.voll; }
  geblockt(schaden) { this.wert = Math.min(GLUT.voll, this.wert + schaden * GLUT.jeSchaden); }
  // der dritte Schlag: liefert true, wenn er packt und wirft (die Glut ist dann verbraucht)
  packt() { if (!this.weiss) return false; this.wert = 0; return true; }
}

// Abstand eines Punktes zur Strecke a-b (in der Ebene)
export function abstandStrecke(px, pz, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / l2));
  return Math.hypot(px - a.x - dx * t, pz - a.z - dz * t);
}

export class Freileitung {
  constructor(anker) { this.anker = anker || []; this.neu(); }
  neu() { this.a = null; this.b = null; this.wahl = null; this.schon = new Map(); }
  get steht() { return !!(this.a && this.b); }
  // nächster Anker in Blickrichtung (Winkel unter ~15°) innerhalb der Reichweite
  zielAnker(x, z, dx, dz) {
    let best = null, bw = 0.965;
    const l = Math.hypot(dx, dz) || 1;
    for (const p of this.anker) {
      const ex = p.x - x, ez = p.z - z, d = Math.hypot(ex, ez);
      if (d > LEITUNG.reichweite || d < 0.5) continue;
      const c = (ex * dx + ez * dz) / (d * l);
      if (c > bw) { bw = c; best = p; }
    }
    return best;
  }
  // Taste: am Ende einer stehenden Leitung → gleiten; sonst Anker wählen, beim zweiten Anker spannen.
  // Liefert { typ: 'gleiten', nach } | { typ: 'gewaehlt', p } | { typ: 'gespannt', a, b } | { typ: 'nichts' }
  taste(x, z, dx, dz) {
    if (this.steht) for (const [von, nach] of [[this.a, this.b], [this.b, this.a]]) if (Math.hypot(von.x - x, von.z - z) < LEITUNG.nah) return { typ: 'gleiten', nach };
    const p = this.zielAnker(x, z, dx, dz);
    if (!p) return { typ: 'nichts' };
    if (!this.wahl || this.wahl === p || Math.hypot(this.wahl.x - p.x, this.wahl.z - p.z) > LEITUNG.laenge) { this.wahl = p; return { typ: 'gewaehlt', p }; }
    this.a = this.wahl; this.b = p; this.wahl = null; this.schon.clear();
    return { typ: 'gespannt', a: this.a, b: this.b };
  }
  // Roboter, die durch die Leitung laufen: liefert die, die jetzt einen Schlag bekommen
  schritt(dt, gegner) {
    for (const [g, t] of this.schon) { if (t - dt <= 0) this.schon.delete(g); else this.schon.set(g, t - dt); }
    if (!this.steht) return [];
    const aus = [];
    for (const g of gegner) {
      if (g.leben <= 0 || this.schon.has(g)) continue;
      if (g.k.y > LEITUNG.hoehe + 1.5 || g.k.y + g.a.h < LEITUNG.hoehe - 0.5) continue;
      if (abstandStrecke(g.k.x, g.k.z, this.a, this.b) < LEITUNG.dicke + g.a.r) { this.schon.set(g, LEITUNG.takt); aus.push(g); }
    }
    return aus;
  }
  // Passiv: Ladefaktor an diesem Ort
  ladung(x, z) { return this.anker.some((p) => Math.hypot(p.x - x, p.z - z) < LEITUNG.lade) ? 2 : 1; }
}
