// Zentrale Audioverwaltung (doku/sound-und-musik.md, Abschnitte 19–21): Gruppen mit eigener Lautstärke, Prioritäten,
// Budget je Grafikstufe, Ducking. Die Geräusche bleiben Schichten aus klang.js: Jede Schicht fragt hier, wie laut ihre
// Gruppe gerade ist und ob noch Platz ist. Nur Musik und Stimmen haben eigene Knoten (klang.musikBus, klang.stimmenBus).

export const REGLER = ['musik', 'waffen', 'treffer', 'gegner', 'bewegung', 'umgebung', 'stimmen', 'interface'];
// Schichten gleichzeitig (ein Geräusch sind mehrere). Über dem Budget haben nur Warnungen, Waffe und Treffer noch Platz.
export const BUDGET = { kartoffel: 40, niedrig: 56, mittel: 72, hoch: 96 };
export const RESERVE = 12;
// Ereignis → wie viel leiser die Gruppen solange werden (Faktor; 0,7 ≈ −3 dB, 0,6 ≈ −4,5 dB)
export const DUCKS = {
  warnung: { umgebung: 0.7, bewegung: 0.7 },
  ulti: { umgebung: 0.6, musik: 0.63 },
  knapp: { umgebung: 0.6 },
  boss: { waffen: 0.75, bewegung: 0.7, umgebung: 0.5 },
};
// Methode von klang.js → [Gruppe, Priorität 0..100]; was fehlt, läuft als [waffen, 70]
export const KLANG_KLASSEN = {
  waffen: [100, 'wumms', 'schuss', 'nachladen', 'leer', 'gewehr'], treffer: [95, 'marker', 'blech'],
  gegner: [100, 'anlegen', 'warnung'], bewegung: [80, 'schritt', 'landung', 'ausweichen'],
  interface: [95, 'funk', 'fanfare', 'geschafft', 'sammeln', 'superBereit', 'gefallen', 'herz', 'sieg'],
  umgebung: [30, 'bahn', 'sirene', 'polizei', 'flak', 'strom', 'stromAn', 'regen'],
};
const AUCH = [['umgebung', 70, 'einschlag'], ['gegner', 90, 'bruellen'], ['gegner', 85, 'roboSchuss', 'turmSchuss'], ['gegner', 45, 'roboter', 'roboSchritt', 'triebwerk', 'luke', 'aegis']];

export class Mischer {
  constructor() { this.pegel = Object.fromEntries(REGLER.map((n) => [n, 1])); this.bis = {}; this.budget = BUDGET.hoch; }
  setze(name, v) { if (name in this.pegel && Number.isFinite(v)) this.pegel[name] = Math.min(1, Math.max(0, v)); }
  stufe(s) { this.budget = BUDGET[s] || BUDGET.hoch; }
  ducke(was, jetzt, dauer) { if (DUCKS[was]) this.bis[was] = Math.max(this.bis[was] || 0, jetzt + dauer); }
  // Lautstärke der Gruppe jetzt (Regler × laufende Ducks)
  faktor(gruppe, jetzt) {
    let f = this.pegel[gruppe] ?? 1;
    for (const was in this.bis) if (this.bis[was] > jetzt && DUCKS[was][gruppe]) f *= DUCKS[was][gruppe];
    return f;
  }
  // so viele Schichten dürfen laufen, wenn eine mit dieser Priorität dazukommen will
  grenze(prio) { const b = this.budget; return prio >= 95 ? b + RESERVE : prio >= 70 ? b : Math.round(b * (prio >= 40 ? 0.7 : 0.5)); }
}

// Die Methoden von ziel so einpacken, dass ihre Schichten in Gruppe und Priorität laufen (klang.als)
export function ordne(klang, ziel, gruppe, prio, namen) {
  for (const n of namen) {
    const f = ziel[n];
    if (typeof f === 'function') ziel[n] = (...a) => klang.als(gruppe, prio, () => f.apply(ziel, a));
  }
}
export function ordneKlang(klang) {
  for (const [gruppe, [prio, ...namen]] of Object.entries(KLANG_KLASSEN)) ordne(klang, klang, gruppe, prio, namen);
  for (const [gruppe, prio, ...namen] of AUCH) ordne(klang, klang, gruppe, prio, namen);
  ordne(klang, klang, 'waffen', 70, ['explosion']);
}
