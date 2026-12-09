// Wegnetz (ohne Grafik): Knoten und Kanten für Orte ohne Straßenraster. Roboter laufen entlang der Kanten zum Helden;
// sehen sie ihn, gehen sie geradewegs auf ihn zu (das entscheidet gegner.js).
export class Wegnetz {
  // knoten: { name: [x, z] }, kanten: ['a-b', 'b-c-d'] (Ketten), breit: so weit neben einer Kante gilt der Boden als Weg
  constructor(knoten, kanten, breit = 4) {
    this.namen = Object.keys(knoten);
    this.k = this.namen.map((n) => ({ x: knoten[n][0], z: knoten[n][1], name: n }));
    this.breit = breit;
    const nr = new Map(this.namen.map((n, i) => [n, i]));
    this.kanten = [];
    for (const kette of kanten) {
      const t = kette.split('-');
      for (let i = 0; i + 1 < t.length; i++) {
        if (!nr.has(t[i]) || !nr.has(t[i + 1])) throw new Error(`Wegnetz: unbekannter Knoten in "${kette}"`);
        const a = nr.get(t[i]), b = nr.get(t[i + 1]);
        if (a !== b && !this.kanten.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) this.kanten.push({ a, b, l: Math.hypot(this.k[a].x - this.k[b].x, this.k[a].z - this.k[b].z) });
      }
    }
    // kürzeste Wege zwischen allen Knoten (Floyd–Warshall); nach[i][j] = nächster Knoten auf dem Weg von i nach j
    const n = this.k.length, D = this.D = [], N = this.nach = [];
    for (let i = 0; i < n; i++) { D.push(new Array(n).fill(Infinity)); N.push(new Array(n).fill(-1)); D[i][i] = 0; N[i][i] = i; }
    for (const e of this.kanten) { D[e.a][e.b] = D[e.b][e.a] = e.l; N[e.a][e.b] = e.b; N[e.b][e.a] = e.a; }
    for (let m = 0; m < n; m++) for (let i = 0; i < n; i++) { if (D[i][m] === Infinity) continue; for (let j = 0; j < n; j++) if (D[i][m] + D[m][j] < D[i][j] - 1e-9) { D[i][j] = D[i][m] + D[m][j]; N[i][j] = N[i][m]; } }
  }

  // Sind alle Knoten miteinander verbunden?
  get verbunden() { return this.D.every((z) => z.every((d) => d < Infinity)); }

  // Die Kante, die (x, z) am nächsten liegt: { e, d (Abstand), x, z (Fußpunkt) }
  naechste(x, z) {
    let best = null;
    for (const e of this.kanten) {
      const a = this.k[e.a], b = this.k[e.b], dx = b.x - a.x, dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (e.l * e.l || 1)));
      const fx = a.x + dx * t, fz = a.z + dz * t, d = Math.hypot(x - fx, z - fz);
      if (!best || d < best.d) best = { e, d, x: fx, z: fz };
    }
    return best;
  }
  begehbar(x, z) { const n = this.naechste(x, z); return !!n && n.d <= this.breit; }

  // Der Punkt, auf den man von 'von' aus zulaufen muss, um über das Netz nach 'nach' zu kommen.
  naechstesZiel(von, nach) {
    const s = this.naechste(von.x, von.z), z = this.naechste(nach.x, nach.z);
    if (!s || !z || s.e === z.e) return { x: nach.x, z: nach.z };
    // abseits des Netzes: erst zurück auf den Weg
    if (s.d > this.breit + 2) return { x: s.x, z: s.z };
    let best = -1, bd = Infinity, ende = -1;
    for (const i of [s.e.a, s.e.b]) for (const j of [z.e.a, z.e.b]) {
      const d = Math.hypot(von.x - this.k[i].x, von.z - this.k[i].z) + this.D[i][j] + Math.hypot(nach.x - this.k[j].x, nach.z - this.k[j].z);
      if (d < bd) { bd = d; best = i; ende = j; }
    }
    if (best < 0 || bd === Infinity) return { x: nach.x, z: nach.z };
    // schon am Knoten: weiter zum nächsten auf dem Weg (oder geradewegs zum Ziel)
    let i = best;
    if (Math.hypot(von.x - this.k[i].x, von.z - this.k[i].z) < 1.5) { if (i === ende) return { x: nach.x, z: nach.z }; i = this.nach[i][ende]; }
    return { x: this.k[i].x, z: this.k[i].z };
  }

  // Punkte entlang der Kanten, etwa alle 'abstand' Meter (Startplätze der Roboter), leicht seitlich versetzt.
  punkte(abstand = 5, seit = 1.2) {
    const out = [];
    for (const e of this.kanten) {
      const a = this.k[e.a], b = this.k[e.b], n = Math.max(1, Math.floor(e.l / abstand));
      const qx = -(b.z - a.z) / (e.l || 1), qz = (b.x - a.x) / (e.l || 1);
      for (let i = 0; i <= n; i++) { const t = i / n, o = (i % 2 ? 1 : -1) * seit; out.push({ x: a.x + (b.x - a.x) * t + qx * o, z: a.z + (b.z - a.z) * t + qz * o }); }
    }
    return out;
  }
}
