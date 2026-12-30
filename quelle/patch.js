// Patch, der Reparaturroboter: reine Regeln ohne Grafik. Verbindung zum Spiel: patchspiel.js, Magnetstiefel: patchhaft.js
import { Blaster } from './blaster.js';
export const PATCH = {
  lauf: 6, renn: 8.5, sprung: 8, antritt: 0.07, kante: 0.15, rueck: 0.9, quer: 1,
  nagel: { groesse: 40, takt: 1 / 8, schaden: 12, heilung: 15, ladezeit: 1.3, kopf: 1.5 },
  kurzschluss: { weit: 14, schaden: 14, takt: 0.25, r: 0.55, laehmt: 0.3 },   // Strom zwischen zwei Geschützen, die sich sehen (Justin, 18:41). Zahlen eigen
  bauen: { weit: 7, zeit: 0.6, halten: 0.6 },
  geraete: {
    medi: { name: 'MEDI', kurz: 'Repair drone', leben: 80, dauer: 20, abklingen: 10, heilung: 11, weit: 11, r: 0.45 },
    buddy: { name: 'BUDDY', kurz: 'Turret', anzahl: 3, leben: 150, dauer: 22, abklingen: 12, schaden: 11, salve: 3, takt: 0.11, pause: 0.65, weit: 24, r: 0.5 },
  },
  // Eigenbau: so viel füllt ein Bauteil ganz
  bauteile: { wandweg: 90, abstoss: 0.07, laufweg: 900, schaden: 900, reparatur: 420, stelle: 3 },
  mech: {
    dauer: 12, leben: 400, abklingen: 4,
    beine: { lauf: 6.5, renn: 6.5, sprung: 10.5, stampfer: 60, radius: 5 }, duesen: { lauf: 9.5, renn: 9.5, sprung: 7 },
    minigun: { takt: 0.055, schaden: 13, anlauf: 0.35 }, raketen: { takt: 0.42, schaden: 70, radius: 3.6, tempo: 34 },
    heilung: { jeSek: 26, weit: 8 }, schild: { faktor: 0.5, radius: 4.5 },
  },
};
export const ARTEN_G = ['medi', 'buddy'];   // Justin, 30. Dezember, 18:00: nur Heiler und Geschütz, je eine Taste, bis zu drei Geschütze
export const WAHL = { antrieb: ['beine', 'duesen'], waffe: ['minigun', 'raketen'], modul: ['heilung', 'schild'] };
// Verbesserungen für Infinity (Report, Kapitel 7: P1 bis P10). Alles 0 = ohne Karten
export const keineBoni = () => ({ mediDauer: 0, heilung: 0, plaetze: 0, buddyTempo: 0, bauzeit: 0, buddyKnall: 0, reparaturKuehlt: 0, mechModul: 0 });
export const BONI = keineBoni();   // die eine Tafel des eigenen Patch; FRACTURE trägt die Karten eines Laufs hier ein
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export class Nagler {
  constructor() { this.neu(); }
  neu() { this.zahl = PATCH.nagel.groesse; this.uhr = 0; this.laedt = 0; }
  get fortschritt() { return this.laedt > 0 ? 1 - this.laedt / PATCH.nagel.ladezeit : 0; }
  lade() { if (this.laedt > 0 || this.zahl >= PATCH.nagel.groesse) return false; this.laedt = PATCH.nagel.ladezeit; return true; }
  // e: { feuer, nachladen } → Liste aus 'schuss' | 'leer' | 'laden' | 'geladen'
  schritt(dt, e) {
    const aus = [], N = PATCH.nagel;
    this.uhr -= dt;
    if (this.laedt > 0 && (this.laedt -= dt) <= 0) { this.laedt = 0; this.zahl = N.groesse; aus.push('geladen'); }
    if (e.nachladen && this.lade()) aus.push('laden');
    if (!e.feuer || this.laedt > 0) { this.uhr = Math.max(this.uhr, 0); return aus; }
    let n = 0;
    while (this.uhr <= 0 && this.zahl > 0 && n++ < 4) { if (!Blaster.endlos) this.zahl--; this.uhr += N.takt; aus.push('schuss'); }
    if (this.zahl <= 0 && this.lade()) aus.push('leer', 'laden');
    return aus;
  }
}

// Ein Kontakt heilt oder schadet, nie beides. Liefert die wirklich reparierten Punkte
export const reparatur = (leben, max, w) => (leben <= 0 ? 0 : klemm(max - leben, 0, w));

let naechsteId = 1;
// Der Heiler hat einen Platz, die Geschütze drei. Jeder Platz kühlt für sich ab
export class Geraete {
  constructor(boni = keineBoni()) { this.boni = boni; this.neu(); }
  neu() { this.liste = []; this.platz = { medi: [], buddy: [] }; this.e = []; }
  anzahl(art) { return art === 'buddy' ? PATCH.geraete.buddy.anzahl + this.boni.plaetze : 1; }
  // Plätze eines Geräts: { g: steht es? , kuehl: Sekunden, alt: Rest von Leben und Laufzeit eines zurückgeholten }
  plaetze(art) { const L = this.platz[art]; while (L.length < this.anzahl(art)) L.push({ g: null, kuehl: 0, alt: null }); return L; }
  dauer(art) { return PATCH.geraete[art].dauer * (art === 'medi' ? 1 + this.boni.mediDauer : 1); }
  da(id) { return this.liste.find((g) => g.id === id) || null; }
  _frei(art) { const L = this.plaetze(art); return L.find((p) => !p.g && p.kuehl <= 0) || L.find((p) => !p.g && p.alt) || null; }
  bereit(art) { return !!this._frei(art); }
  bereitZahl(art) { return this.plaetze(art).filter((p) => !p.g && (p.kuehl <= 0 || p.alt)).length; }
  // Sekunden bis zum nächsten freien Platz (0: etwas ist bereit oder alle stehen)
  wartet(art) { const L = this.plaetze(art).filter((p) => !p.g); return !L.length || this._frei(art) ? 0 : Math.min(...L.map((p) => p.kuehl)); }
  // Welches Gerät umzieht, wenn jetzt art gebaut wird: das älteste, sobald alle stehen. null: keins
  weicht(art) { return this.plaetze(art).every((p) => p.g) ? this.liste.find((g) => g.art === art) : null; }
  baue(art, ort, besitzer = 'ich') {
    const alt = this.weicht(art); if (alt) this.zurueck(alt.id, true); const P = this._frei(art); if (!P) return null;
    const l = P.kuehl > 0 ? P.alt : null, W = PATCH.geraete[art];
    const g = {
      id: naechsteId++, art, besitzer, x: ort.x, y: ort.y, z: ort.z, n: ort.n || { x: 0, y: 1, z: 0 }, gier: ort.gier || 0, traeger: ort.traeger || null,
      max: W.leben, leben: l ? l.leben : W.leben, rest: l ? l.rest : this.dauer(art), bau: PATCH.bauen.zeit * (1 - 0.5 * this.boni.bauzeit), salve: 0,
    };
    P.g = g; P.alt = null; P.kuehl = 0; this.liste.push(g); this.e.push({ typ: 'gebaut', g, alt: alt || null });
    return g;
  }
  _leer(g, alt = null) { this.liste.splice(this.liste.indexOf(g), 1); const P = this.plaetze(g.art).find((p) => p.g === g); if (P) { P.g = null; P.alt = alt; P.kuehl = PATCH.geraete[g.art].abklingen; } }
  // Zurückgeholt: kommt mit Restleben und Restzeit in den Rucksack; aufgefüllt ist es erst nach der Abklingzeit
  zurueck(id, still = false) {
    const g = this.da(id); if (!g) return null;
    this._leer(g, g.rest > 1 ? { leben: g.leben, rest: g.rest } : null); g.weg = 'zurueck'; this.e.push({ typ: 'zurueck', g, still });
    return g;
  }
  _ende(g, grund) { if (!this.liste.includes(g)) return; this._leer(g); g.weg = grund; this.e.push({ typ: 'weg', g, grund }); }
  treffe(id, schaden) { const g = this.da(id); if (!g || schaden <= 0) return 0; const w = Math.min(g.leben, schaden); g.leben -= w; if (g.leben <= 0) this._ende(g, 'kaputt'); return w; }
  // Reparieren. Liefert die wirklich reparierten Punkte
  repariere(id, w) {
    const g = this.da(id); if (!g) return 0;
    const r = reparatur(g.leben, g.max, w * (1 + this.boni.heilung)); g.leben += r;
    if (r > 0 && this.boni.reparaturKuehlt) for (const a of ARTEN_G) { const P = this.plaetze(a).find((p) => !p.g && p.kuehl > 0); if (P) { P.kuehl = Math.max(0, P.kuehl - Math.min(0.2, r / 400) * PATCH.geraete[a].abklingen * 0.2); break; } }
    return r;
  }
  raeume() { for (const g of [...this.liste]) { this._leer(g); g.weg = 'raeumen'; this.e.push({ typ: 'weg', g, grund: 'raeumen' }); } for (const a of ARTEN_G) for (const p of this.plaetze(a)) { p.kuehl = 0; p.alt = null; } }
  schritt(dt) {
    for (const a of ARTEN_G) for (const p of this.plaetze(a)) if (!p.g && p.kuehl > 0) { p.kuehl = Math.max(0, p.kuehl - dt); if (p.kuehl === 0) p.alt = null; }
    for (const g of [...this.liste]) {
      if (g.bau > 0) { g.bau -= dt; if (g.bau <= 0) this.e.push({ typ: 'fertig', g }); continue; }
      g.rest -= dt;
      if (g.rest <= 0) this._ende(g, 'zeit');
    }
  }
  ereignisse() { const e = this.e; this.e = []; return e; }
}

// MEDI: der am schwersten Verletzte in Reichweite. L: [{ x, y, z, leben, max, … }]; wer voll ist, zählt nicht
export function mediZiel(m, L, weit = PATCH.geraete.medi.weit) {
  let best = null, wert = 0;
  for (const z of L) {
    if (z.leben <= 0 || z.leben >= z.max - 0.5 || Math.hypot(z.x - m.x, z.y - m.y, z.z - m.z) > weit) continue;
    const w = (1 - z.leben / z.max) * (z.ding ? 0.6 : 1); if (w > wert) { wert = w; best = z; }
  }
  return best;
}
// BUDDY: das nächste Ziel in Reichweite mit freier Sicht. Bleibt beim alten, solange es nicht viel weiter weg ist als ein neues
export function buddyZiel(b, gegner, sicht, alt = null) {
  let best = null, weit = PATCH.geraete.buddy.weit;
  for (const g of gegner) {
    if (g.leben <= 0 || g.friedlich) continue;
    const d = Math.hypot(g.k.x - b.x, g.k.y + g.a.h * 0.5 - b.y, g.k.z - b.z) * (g === alt ? 0.6 : 1);
    if (d < weit && sicht(g)) { weit = d; best = g; }
  }
  return best;
}
// Buddys Salven: liefert die Schüsse dieser Runde
export function buddyFeuer(g, dt, zielt, tempo = 0) {
  const B = PATCH.geraete.buddy; let n = 0;
  if (!zielt) { g.salve = 0; g.takt = Math.max(0.15, (g.takt || 0) - dt); return 0; }
  g.takt = (g.takt || 0) - dt * (1 + tempo);
  while (g.takt <= 0 && n < 6) { n++; g.salve++; if (g.salve >= B.salve) { g.salve = 0; g.takt += B.pause; } else g.takt += B.takt; }
  return n;
}
// Kurzschluss: alle Paare fertiger Geschütze, die nah genug stehen und sich sehen. p(g): Ort des Kopfs, sicht(a, b): freie Linie
export function strahlen(liste, p, sicht, weit = PATCH.kurzschluss.weit) {
  const L = liste.filter((g) => g.art === 'buddy' && g.bau <= 0), aus = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = p(L[i]), b = p(L[j]); if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) <= weit && sicht(a, b)) aus.push({ a, b, von: L[i], bis: L[j] }); }
  return aus;
}
// Steht der Gegner g (Säule mit Radius und Höhe) im Strahl? Liefert den Punkt auf dem Strahl oder null
export function imStrahl(g, { a, b }, r = PATCH.kurzschluss.r) {
  const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = x * x + z * z; let t = l > 1e-6 ? klemm(((g.k.x - a.x) * x + (g.k.z - a.z) * z) / l) : klemm((g.k.y + g.a.h / 2 - a.y) / (y || 1));
  const p = { x: a.x + x * t, y: a.y + y * t, z: a.z + z * t };
  return Math.hypot(g.k.x - p.x, g.k.z - p.z) < g.a.r + r && p.y > g.k.y - r && p.y < g.k.y + g.a.h + r ? p : null;
}
// Fliegt der Schuss s in dieser Runde (dt) in die Kugel um d hinein (Mechschild, Chalks Blase)? Schüsse, die drinnen entstehen, gehen durch
export function trifftKuppel(d, s, dt, radius) {
  const ax = s.x - d.x, ay = s.y - d.y, az = s.z - d.z, R = radius * radius;
  if (ax * ax + ay * ay + az * az < R * 0.8) return false;
  const vx = s.vx * dt, vy = s.vy * dt, vz = s.vz * dt, l = vx * vx + vy * vy + vz * vz, t = l > 0 ? klemm(-(ax * vx + ay * vy + az * vz) / l) : 0;
  return (ax + vx * t) ** 2 + (ay + vy * t) ** 2 + (az + vz * t) ** 2 < R;
}
export const trifftKugel = (g, r, s, dt) => trifftKuppel(g, s, dt, r) || (s.x - g.x) ** 2 + (s.y - g.y) ** 2 + (s.z - g.z) ** 2 < r * r;

// SOME ASSEMBLY REQUIRED: drei Bauteile sammeln, dann der Mech. Fortschritt bleibt beim Sterben, ein neuer Lauf beginnt leer
export class Eigenbau {
  constructor() { this.wahl = { antrieb: 'beine', waffe: 'minigun', modul: 'heilung' }; this.neu(true); }
  neu(ganz) {
    this.aktiv = false; this.rest = 0; this.kuehl = 0; this.leben = 0; this.max = PATCH.mech.leben; this.e = [];
    if (ganz) { this.teil = { antrieb: 0, waffe: 0, modul: 0 }; this.gesehen = new Map(); }
  }
  get fertig() { return Object.values(this.teil).filter((x) => x >= 1).length; }
  get bereit() { return !this.aktiv && this.kuehl <= 0 && this.fertig === 3; }
  get phase() { return this.aktiv ? 'aktiv' : this.kuehl > 0 ? 'abklingen' : this.bereit ? 'bereit' : 'sammeln'; }
  get anteil() { return (this.teil.antrieb + this.teil.waffe + this.teil.modul) / 3; }
  // f: Anteil eines Teils. id: dasselbe Ereignis zählt nur einmal
  fuelle(teil, f, id = null) {
    if (this.aktiv || this.kuehl > 0 || !(f > 0) || this.teil[teil] >= 1) return false;
    if (id !== null) { if (this.gesehen.has(id)) return false; this.gesehen.set(id, 1); if (this.gesehen.size > 400) this.gesehen.delete(this.gesehen.keys().next().value); }
    this.teil[teil] = Math.min(1, this.teil[teil] + f);
    if (this.teil[teil] >= 1) { this.e.push({ typ: 'teil', teil, nr: this.fertig }); if (this.fertig === 3) this.e.push({ typ: 'bereit' }); }
    return true;
  }
  stelleUm(teil) { if (this.aktiv) return false; const W = WAHL[teil]; this.wahl[teil] = W[(W.indexOf(this.wahl[teil]) + 1) % W.length]; return true; }
  starte() {
    if (!this.bereit) return false;
    this.aktiv = true; this.rest = PATCH.mech.dauer; this.leben = this.max; this.teil = { antrieb: 0, waffe: 0, modul: 0 }; this.e.push({ typ: 'start' });
    return true;
  }
  // Schaden geht zuerst in den Mech; liefert, was durchkommt (nichts: der Schleudersitz fängt den letzten Treffer ab)
  schirm(w) {
    if (!this.aktiv) return w;
    this.leben -= this.wahl.modul === 'schild' ? w * PATCH.mech.schild.faktor : w;
    if (this.leben <= 0) { this.leben = 0; this.ende('zerstoert'); }
    return 0;
  }
  ende(grund) { if (!this.aktiv) return; this.aktiv = false; this.rest = 0; this.kuehl = PATCH.mech.abklingen; this.e.push({ typ: 'ende', grund }); }
  schritt(dt) { this.kuehl = Math.max(0, this.kuehl - dt); if (this.aktiv && (this.rest -= dt) <= 0) this.ende('zeit'); }
  ereignisse() { const e = this.e; this.e = []; return e; }
}

// Welches Gesicht das Display zeigt. z: { mech, tot, leben 0..1, getroffen, buddyWeg, ulti, freude, zielt, sprung, verwirrt, fern (s ohne Eingabe) }
export function gesicht(z) {
  if (z.tot) return 'schaden';
  if (z.mech) return 'mech';
  if (z.leben < 0.12) return 'fehler';
  if (z.getroffen > 0 || z.leben < 0.3) return 'angst';
  if (z.buddyWeg > 0) return 'trauer';
  if (z.verwirrt > 0) return 'verwirrt';
  if (z.sterne > 0) return z.bereit ? 'stolz' : 'sterne';
  if (z.freude > 0) return 'freude';
  if (z.viele >= 5) return 'ueberfordert';
  if (z.zielt) return z.leben < 0.5 ? 'wut' : 'fokus';
  if (z.baut) return 'neugier';
  return z.fern > 12 ? 'schlaf' : z.fern > 5 ? 'neugier' : z.bereit ? 'frech' : 'normal';
}
