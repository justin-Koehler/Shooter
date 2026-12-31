// Spielgefühl nach der Bibel (Tab Spielgefühl): Nachsicht und versteckte Kniffe – reine Regeln, ohne Grafik.
// Die Werte stehen hier an einer Stelle, damit man sie beim Spielen schnell stellen kann.
export const GEFUEHL = {
  puffer: 0.12,          // vorgemerkte Eingabe: so lange (s) wird ein zu früh gedrückter Knopf gemerkt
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

// --- Wucht: Rückmeldung auf jede Aktion (reine Regeln; Bild und Ton in gefuehlbild.js, gefuehlklang.js)
export const WUCHT = {
  voll: 1.2,      // so viel spieler.beben ist volles Trauma (1)
  deckel: 1.5,    // mehr wird nicht gespeichert: auch ein Riesenknall wackelt keine Sekunde
  abbau: 1.6,     // beben pro Sekunde, linear (Trauma-Modell)
  winkel: 0.04,   // rad Nicken/Gieren bei vollem Trauma (≈ 2,3°) – Wackeln = Trauma²
  roll: 0.016,    // rad Rollen bei vollem Trauma: wenig, Rollen macht am ehesten übel
  takt: 15,       // Hz des glatten Rauschens: zügig, aber kein Flimmern
  kickAbbau: 14,  // FOV-Kick klingt so schnell ab (1/s)
  kickMax: 5,     // Grad
  serie: 1.6,     // Abschüsse mit höchstens so viel Abstand (s) bilden eine Serie
};

// glattes Wertrauschen −1..1 (Kosinus-Übergang); saat trennt die Achsen
const _hash = (i, s) => { let h = Math.imul(i, 374761393) + Math.imul(s, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) & 0xffff) / 32767.5 - 1; };
export function rauschen(x, saat = 0) {
  const i = Math.floor(x), u = (1 - Math.cos((x - i) * Math.PI)) * 0.5;
  return _hash(i, saat) * (1 - u) + _hash(i + 1, saat) * u;
}

// Trauma: Treffer füllen es (zu), es fällt linear; das Bild wackelt mit Trauma² – kleine Stöße fast nicht, große deutlich.
// wert in den Einheiten von spieler.beben (alle bisherigen Aufrufer bleiben gültig); x, y, z = Winkel für Nicken, Gieren, Rollen.
export class Trauma {
  constructor(w = WUCHT) { this.w = w; this.wert = 0; this.zeit = 0; this.x = 0; this.y = 0; this.z = 0; }
  setze(v) { this.wert = Math.min(this.w.deckel, Math.max(0, v || 0)); }
  zu(s) { this.setze(this.wert + s); }
  get trauma() { return Math.min(1, this.wert / this.w.voll); }
  get staerke() { const t = this.trauma; return t * t; }
  schritt(dt, an = true) {
    this.setze(an ? this.wert - this.w.abbau * dt : 0);
    this.zeit += dt;
    const s = this.staerke, p = this.zeit * this.w.takt;
    this.x = s * this.w.winkel * rauschen(p, 1); this.y = s * this.w.winkel * rauschen(p, 2); this.z = s * this.w.roll * rauschen(p, 3);
    return s;
  }
}

// Fester Vorrat an Plätzen (Teilchen, Ringe): nimm() gibt einen freien, sonst reihum einen belegten. Keine Speicheranlage im Spiel.
export class Vorrat {
  constructor(n) { this.n = n; this.frei = new Int32Array(n); this.lebt = new Uint8Array(n); this.nFrei = n; this.zeiger = 0; for (let i = 0; i < n; i++) this.frei[i] = n - 1 - i; }
  nimm() {
    if (this.nFrei > 0) { const i = this.frei[--this.nFrei]; this.lebt[i] = 1; return i; }
    const i = this.zeiger; this.zeiger = (i + 1) % this.n; return i;
  }
  gib(i) { if (!this.lebt[i]) return; this.lebt[i] = 0; this.frei[this.nFrei++] = i; }
  get aktiv() { return this.n - this.nFrei; }
}

// Höchstzahl gleichzeitiger Klangschichten: frei(jetzt, ende) belegt einen Platz bis ende, sonst false.
export class Stimmen {
  constructor(n) { this.ende = new Float64Array(n); }
  frei(jetzt, ende) { const e = this.ende; for (let i = 0; i < e.length; i++) if (e[i] <= jetzt) { e[i] = ende; return true; } return false; }
  laufend(jetzt) { let n = 0; for (const t of this.ende) if (t > jetzt) n++; return n; }
}

// Tonhöhe/Lautstärke leicht streuen, damit Wiederholungen nicht nerven
export const schwank = (basis, anteil = 0.06, r = Math.random) => basis * (1 + (r() * 2 - 1) * anteil);

// Mehrfachabschuss: abschuss(t) liefert die Länge der laufenden Serie
export class Serie {
  constructor(fenster = WUCHT.serie) { this.fenster = fenster; this.n = 0; this.t = -1e9; }
  abschuss(t) { this.n = t - this.t <= this.fenster ? this.n + 1 : 1; this.t = t; return this.n; }
}
const SERIE = ['', '', 'DOUBLE KILL', 'TRIPLE KILL', 'QUAD KILL', 'RAMPAGE'];
export const serieName = (n) => (n < 2 ? '' : SERIE[Math.min(n, 5)]);

// --- Trefferfeedback für alle Helden (Justin, 30. Dezember, 21:02: sieben Stufen). t: ein Eintrag aus schlacht.zahlen (gegner.js)
// tot > bruch > schild > immun > panzer > kritisch > normal: die wichtigste Nachricht gewinnt
export const trefferArt = (t) => (t.tot ? 'tot' : t.bruch ? 'bruch' : t.schild ? 'schild' : t.w < 1 ? 'immun' : t.art === 'panzer' ? 'panzer' : t.art === 'kopf' || t.art === 'kern' ? 'kritisch' : 'normal');
const RANG = ['normal', 'kritisch', 'panzer', 'immun', 'schild', 'bruch', 'tot'];
export const wichtigster = (L) => L.reduce((a, t) => (!a || RANG.indexOf(trefferArt(t)) > RANG.indexOf(trefferArt(a)) ? t : a), null);

// Gewicht (Justin, 31.12.: Treffer wirken dumpf): eine Stärke 0..1 wird zu Kameraruck, Sichtfeld-Stoß, Haltebild und Körperton.
// Nur Gefühl, kein Schaden. trefferWucht: wie schwer die Treffer einer Runde wiegen.
const WIEGT = { normal: 0.15, panzer: 0.18, immun: 0.08, kritisch: 0.25, schild: 0.22, bruch: 0.62, tot: 0.72 };
export const trefferWucht = (L) => (L.length ? Math.min(1, WIEGT[trefferArt(wichtigster(L))] + Math.min(0.14, L.reduce((s, t) => s + t.w, 0) / 300)) : 0);
export const wuchtWerte = (s) => ({ beben: 0.25 + 0.95 * s, kick: 0.5 + 2.6 * s, halt: s >= 0.4 ? 0.01 + 0.08 * s * s : 0 });

// Kombo: wer dranbleibt, sammelt Punkte. takt: Dauerfeuer zählt höchstens so oft (s), pause: so lange ohne Treffer, und sie ist vorbei (Zahlen eigen)
export const KOMBO = { takt: 0.14, pause: 2.2, punkte: { normal: 1, panzer: 1, schild: 1, immun: 0, kritisch: 2, bruch: 4, tot: 6 }, stufen: [12, 28, 50, 80] };
export class Kombo {
  constructor() { this.neu(); }
  neu() { this.punkte = 0; this.stufe = 0; this.rest = 0; this.uhr = 0; }
  // → true, wenn eine Stufe dazukommt
  treffer(art) {
    const p = KOMBO.punkte[art] || 0; if (!p) return false; this.rest = KOMBO.pause; if (this.uhr > 0 && p < 4) return false; this.uhr = KOMBO.takt; this.punkte += p;
    const n = KOMBO.stufen.filter((s) => this.punkte >= s).length, hoch = n > this.stufe; this.stufe = n; return hoch;
  }
  schritt(dt) { this.uhr -= dt; if (this.rest > 0 && (this.rest -= dt) <= 0) this.neu(); }
}
