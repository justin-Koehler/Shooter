// Spielgefühl nach der Bibel (Tab Spielgefühl): Nachsicht und versteckte Kniffe – reine Regeln, ohne Grafik.
// Die Werte stehen hier an einer Stelle, damit man sie beim Spielen schnell stellen kann.
export const GEFUEHL = {
  puffer: 0.15,          // vorgemerkte Eingabe: so lange (s) wird ein zu früh gedrückter Knopf gemerkt
  rest: 0.15,            // die letzten 15 % des Lebens …
  restFaktor: 0.5,       // … halten doppelt so viel aus
  letzterSchuss: 2,      // der letzte Schuss im Magazin macht doppelten Schaden
  schuetzen: 3,          // höchstens so viele Roboter feuern zugleich (Bosse zählen nicht)
  vorbeiPause: 2,        // wer den Spieler so lange nicht gesehen hat, schießt beim Wiedersehen erst vorbei
  nah: 6,                // Abschuss aus dieser Nähe (m) …
  nahLeben: 8,           // … gibt Leben zurück
  nahEnergie: 12,        // … und Energie (Volta) bzw. Ausdauer (Granit)
  tode: 3, todRadius: 25, milde: 0.6,   // drei Tode an derselben Stelle: nur noch 60 % der Roboter
  druckPause: 0.5,       // Welle ohne Treffer geschafft: die Pause davor halb so lang
};

// Vorgemerkte Eingabe: merk(name, t) beim Drücken, nimm(name, t) dort, wo die Aktion gerade möglich wird.
export class Puffer {
  constructor(dauer = GEFUEHL.puffer) { this.dauer = dauer; this.m = new Map(); }
  merk(name, t) { this.m.set(name, t); }
  nimm(name, t) {
    const z = this.m.get(name);
    if (z === undefined) return false;
    this.m.delete(name);
    return t - z <= this.dauer;
  }
  leer() { this.m.clear(); }
}

// Schaden nach Nachsicht: wer im letzten Rest steckt, hält mehr aus, und aus vollem Leben stirbt niemand.
export function nachsicht(leben, max, w) {
  if (w <= 0 || leben <= 0) return w;
  const grenze = max * GEFUEHL.rest;
  if (leben <= grenze) w *= GEFUEHL.restFaktor;
  else if (leben - w < grenze) {   // nur der Teil unter der Grenze zählt halb
    const ueber = leben - grenze;
    w = ueber + (w - ueber) * GEFUEHL.restFaktor;
  }
  if (leben >= max * 0.999 && w >= leben) w = leben - Math.max(1, max * 0.01);
  return w;
}

// Schadensfaktor für einen Schuss: der letzte im Magazin trifft härter.
export const schussFaktor = (magazinVorher) => (magazinVorher === 1 ? GEFUEHL.letzterSchuss : 1);

// Wie viele Roboter feuern gerade (laufende Salve)? Bosse zählen nicht mit.
export const feuernde = (gegner) => { let n = 0; for (const g of gegner) if (g.salve > 0 && !g.tot) n++; return n; };

// Merkt sich, wo der Spieler gefallen ist. milde() liefert den Faktor für die Zahl der Roboter.
export class Gnade {
  constructor() { this.tode = []; this.ohneTreffer = true; }
  tod(x, z) { this.tode.push({ x, z }); if (this.tode.length > 12) this.tode.shift(); }
  milde(x, z) {
    let n = 0;
    for (const t of this.tode) if (Math.hypot(t.x - x, t.z - z) < GEFUEHL.todRadius) n++;
    return n >= GEFUEHL.tode ? GEFUEHL.milde : 1;
  }
  getroffen() { this.ohneTreffer = false; }
  // Am Ende einer Welle: Faktor für die nächste Pause. Danach zählt die neue Welle.
  wellenende() { const f = this.ohneTreffer ? GEFUEHL.druckPause : 1; this.ohneTreffer = true; return f; }
}
