// Ori, der Buchbinder: reine Regeln ohne Grafik. Verbindung zum Spiel: orispiel.js. Zahlen: Justin, 30.12. 05:12
import { Blaster } from './blaster.js';
export const ORI = {
  klinge: { groesse: 18, takt: 1 / 4, schaden: 38, kopf: 1.75, tempo: 110, ladezeit: 1.25, haelt: 14, hoechstens: 36, weit: 120 },
  linien: { dauer: 6 },   // die goldenen Falten zeigen nur noch, wie viel Leben ein Gegner verloren hat (Knick weg: Justin, 19:13)
  rueck: { schaden: 20, jeZiel: 5, tempo: 62, abklingen: 5, r: 0.5 },
  flug: { dauer: 2.5, tempo: 16, abklingen: 9, schutz: 0.75, schaden: 45, falten: 0.18, koerper: { h: 0.5, r: 0.24, auge: 0.3 } },
  // E faltet Gegner zu Kranichen, die auf andere fliegen (Justin, 18:32). gross: Große erst ab diesem Rest an Leben (Vorschlag); alle Zahlen eigen
  falten: { abklingen: 10, weit: 24, winkel: 0.14, zahl: 2, nah: 5, dauer: 0.45, gross: 0.25, abLeben: 250 },
  kranich: { je: 1, schaden: 90, radius: 0, tempo: 17, weit: 45, dauer: 9 },
  // Sen, der rote Kranich, greift an, wer Ori zu nahe kommt (Justin, 21:25, ausdrückliche Ausnahme). hin: Sekunden bis zum Treffer; Zahlen eigen
  sen: { nah: 8, schaden: 70, pause: 3.5, hin: 0.42, her: 0.6 },
  feder: 2,   // Federleicht (19:13): so schnell fällt er höchstens, solange er wirft
  drache: { dauer: 6, dps: 320, breit: 4, jeZiel: 1700, knall: 320, knallR: 5, lang: 18, tempo: 17, wende: 2.6, vorlauf: 0.8 },   // vorlauf: so lange faltet Ori ihn, ehe seine sechs Sekunden beginnen (Justin: „mehr die schritte dazu sehen“)
  karte: { brieftaube: 0, sturm: 0, endlos: 0 },   // Schalter für Infinity (Heldenblatt, Abschnitt 12). Alles 0 = ohne Karten
  jung: { dauer: 5, tempo: 13, dps: 90, nah: 1.3, je: 5, hoechstens: 3, laenge: 3 },   // Unendliche Faltung: der kleine Papierdrache (eigen)
  ladung: 1900,   // so viel Schaden füllt SENBAZURU
};
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Magazin: 18 Klingen, alle Viertelsekunde eine
export class Magazin {
  constructor() { this.neu(); }
  neu() { this.zahl = ORI.klinge.groesse; this.uhr = 0; this.laedt = 0; }
  get fortschritt() { return this.laedt > 0 ? 1 - this.laedt / ORI.klinge.ladezeit : 0; }
  lade() { if (this.laedt > 0 || this.zahl >= ORI.klinge.groesse) return false; this.laedt = ORI.klinge.ladezeit; return true; }
  dazu(n) { this.zahl = Math.min(ORI.klinge.groesse, this.zahl + n); if (this.zahl >= ORI.klinge.groesse) this.laedt = 0; }
  // e: { feuer, nachladen } → Liste aus 'schuss' | 'laden' | 'geladen'
  schritt(dt, e) {
    const aus = [], K = ORI.klinge;
    this.uhr = Math.max(e.feuer ? -0.05 : 0, this.uhr - dt);
    if (this.laedt > 0 && (this.laedt -= dt) <= 0) { this.laedt = 0; this.zahl = K.groesse; aus.push('geladen'); }
    if (e.nachladen && this.lade()) aus.push('laden');
    if (e.feuer && this.laedt <= 0 && this.uhr <= 0 && this.zahl > 0) { if (!Blaster.endlos) this.zahl--; this.uhr += K.takt; aus.push('schuss'); }
    if (this.zahl <= 0 && this.lade()) aus.push('laden');
    return aus;
  }
}

// Goldene Falten auf getroffenen Gegnern: eine reine Anzeige, wie nah sie am Ende sind. Kein Bonus
export class Falten {
  constructor() { this.m = new Map(); }
  neu() { this.m.clear(); }
  treffer(g) { this.m.set(g, ORI.linien.dauer); }
  stand(g) { return this.m.has(g) ? Math.min(3, Math.floor((1 - g.leben / (g.max || g.leben || 1)) * 4)) : 0; }
  schritt(dt) { for (const [g, t] of this.m) if (g.leben <= 0 || t <= dt) this.m.delete(g); else this.m.set(g, t - dt); }
}
// Lässt sich g falten? Kleine sofort, Große erst fast besiegt, Bosse nie. Liefert 'ja' | 'spaeter' | 'nie'
export function faltbar(g) {
  if (g.leben <= 0 || g.friedlich || g.boss || g.art === 'koloss' || g.art === 'goliath') return 'nie';
  const gross = g.a.schwer || g.a.r > 1 || (g.a.leben || 0) > ORI.falten.abLeben; return !gross || g.leben <= (g.max || g.leben) * ORI.falten.gross ? 'ja' : 'spaeter';
}
// Wen E faltet: den anvisierten Gegner (oder den nächsten am Fadenkreuz) und die nächsten neben ihm
export function faltZiele(o, d, gegner, frei) {
  const F = ORI.falten, mitte = (g) => ({ x: g.k.x - o.x, y: g.k.y + g.a.h * 0.5 - o.y, z: g.k.z - o.z }); let best = null, wert = Infinity, spaeter = null;
  for (const g of gegner) {
    const m = mitte(g), l = Math.hypot(m.x, m.y, m.z) || 1; if (g.leben <= 0 || l > F.weit) continue; const w = Math.acos(klemm((m.x * d.x + m.y * d.y + m.z * d.z) / l, -1, 1)); if (w > F.winkel + Math.atan2(g.a.r + 0.3, l) || !frei(g)) continue;
    const f = faltbar(g); if (f === 'spaeter') spaeter = g; if (f === 'ja' && w * l < wert) { wert = w * l; best = g; }
  }
  if (!best) return { ziele: [], spaeter }; const rest = gegner.filter((g) => g !== best && faltbar(g) === 'ja').map((g) => [Math.hypot(g.k.x - best.k.x, g.k.y - best.k.y, g.k.z - best.k.z), g]).filter(([l, g]) => l < F.nah && frei(g)).sort((a, b) => a[0] - b[0]);
  return { ziele: [best, ...rest.slice(0, F.zahl - 1).map((x) => x[1])], spaeter };
}

// Schnitt der Strecke a→b mit dem stehenden Zylinder eines Roboters (Fuß k, Radius r, Höhe h). Liefert 0..1 oder -1
export function streift(a, b, k, r, h) {
  const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l > 1e-9 ? klemm(((k.x - a.x) * dx + (k.z - a.z) * dz) / l) : 0;
  const x = a.x + dx * t - k.x, z = a.z + dz * t - k.z, y = a.y + (b.y - a.y) * t;
  return x * x + z * z <= r * r && y > k.y - 0.2 && y < k.y + h + 0.2 ? t : -1;
}

let nr = 1;
// Alle Klingen in der Welt: fliegen, stecken, kommen zurück. Welt und Schaden macht der Aufrufer
export class Klingen {
  constructor() { this.liste = []; this.kuehl = 0; this.ruf = null; }
  neu(ganz = true) { this.liste = []; this.ruf = null; if (ganz) this.kuehl = 0; }
  wirf(p, d) {
    const k = { id: nr++, zustand: 'fliegt', x: p.x, y: p.y, z: p.z, dx: d.x, dy: d.y, dz: d.z, weg: 0, rest: ORI.klinge.haelt, g: null };
    this.liste.push(k); if (this.liste.length > ORI.klinge.hoechstens) this.liste.shift(); return k;
  }
  // steckt in einer Fläche oder in einem Roboter (dann wandert sie mit ihm)
  steckt(k, p, g = null) { k.zustand = 'steckt'; k.x = p.x; k.y = p.y; k.z = p.z; k.g = g; if (g) k.ab = { x: p.x - g.k.x, y: p.y - g.k.y, z: p.z - g.k.z, gier: g.gier }; }
  weg(k) { const i = this.liste.indexOf(k); if (i >= 0) this.liste.splice(i, 1); }
  get draussen() { return this.liste.reduce((n, k) => n + (k.zustand === 'zurueck' || k.zustand === 'kreist' ? 0 : 1), 0); }
  // UNFOLD: alle Klingen kommen zurück. Liefert, wie viele (0: nichts da oder noch nicht bereit)
  rufe() {
    if (this.kuehl > 0 || !this.draussen) return 0;
    this.kuehl = ORI.rueck.abklingen; this.ruf = new Map(); let n = 0;
    for (const k of this.liste) if (k.zustand !== 'zurueck' && k.zustand !== 'kreist') { k.zustand = 'zurueck'; k.wart = n++ * 0.018; k.schon = new Set(); k.zog = k.g; k.g = null; k.uhr = 0; }
    return n;
  }
  // Darf diese Klinge den Roboter auf dem Rückweg treffen? Je Klinge einmal, je Aktivierung höchstens fünfmal
  darf(k, g) { if (k.schon.has(g)) return false; const n = (this.ruf && this.ruf.get(g)) || 0; if (n >= ORI.rueck.jeZiel) return false; k.schon.add(g); this.ruf.set(g, n + 1); return true; }
  schritt(dt) {
    this.kuehl = Math.max(0, this.kuehl - dt);
    for (const k of [...this.liste]) {
      if (k.zustand !== 'steckt') continue;
      if (k.g) {
        if (k.g.leben <= 0) { k.g = null; k.y = Math.max(k.g0y || 0, k.y - 0.4); } else { const w = k.g.gier - k.ab.gier, c = Math.cos(w), s = Math.sin(w); k.x = k.g.k.x + k.ab.x * c + k.ab.z * s; k.z = k.g.k.z - k.ab.x * s + k.ab.z * c; k.y = k.g.k.y + k.ab.y; }
      }
      if ((k.rest -= dt) <= 0) this.weg(k);
    }
  }
}

// PAPER PLANE
export class Flieger {
  constructor() { this.neu(true); }
  neu(ganz) { this.an = false; this.rest = this.vor = 0; if (ganz) this.kuehl = 0; this.schon = new Set(); }
  starte() { if (this.an || this.kuehl > 0) return false; this.an = true; this.rest = ORI.flug.dauer; this.schon.clear(); return true; }
  lande() { if (!this.an) return false; this.an = false; this.rest = 0; this.kuehl = ORI.flug.abklingen; return true; }
  bereit() { const war = this.kuehl > 0; this.kuehl = 0; return war; }   // Rückenwind: ein gefalteter Gegner macht ihn sofort wieder bereit (19:13)
  schritt(dt) { if (this.an) { this.rest -= dt; return this.rest <= 0; } this.kuehl = Math.max(0, this.kuehl - dt); return false; }
}

// Welchen Roboter ein Kranich nimmt: den nächsten freien. frei: Sicht; genommen: Set der Ziele anderer Kraniche
export function kranichZiel(p, gegner, frei, genommen = new Set(), weit = ORI.kranich.weit) {
  let best = null, wert = Infinity;
  for (const g of gegner) {
    if (g.leben <= 0 || g.friedlich || g.leise) continue; const d = Math.hypot(g.k.x - p.x, g.k.y + g.a.h * 0.5 - p.y, g.k.z - p.z); if (d > weit) continue;
    const w = d + (genommen.has(g) ? 40 : 0); if (w < wert && frei(g)) { wert = w; best = g; }
  }
  return best;
}

// SENBAZURU: der Kopf fliegt dem Blick nach, der Körper folgt seiner Spur
export class Drache {
  constructor() { this.neu(true); }
  neu(ganz) { this.an = false; this.rest = 0; this.spur = []; this.summe = new Map(); if (ganz) this.voll = 0; }
  get bereit() { return !this.an && this.voll >= 1; }
  lade(schaden) { if (!this.an) this.voll = Math.min(1, this.voll + schaden / ORI.ladung); }
  starte(p, d) {
    if (!this.bereit) return false;
    this.an = true; this.voll = 0; this.rest = ORI.drache.dauer; this.vor = ORI.drache.vorlauf; this.summe.clear(); this.p = { x: p.x, y: p.y, z: p.z }; const l = Math.hypot(d.x, d.y, d.z) || 1; this.d = { x: d.x / l, y: d.y / l, z: d.z / l };
    this.spur = []; for (let i = 0; i < 40; i++) this.spur.push({ x: p.x - this.d.x * 0.02 * i, y: p.y + i * 0.28, z: p.z - this.d.z * 0.02 * i });   // er steigt aus der Luft über Ori herab
    return true;
  }
  // ziel: Punkt, auf den der Spieler blickt; boden: tiefste Höhe des Kopfs. true: gerade zu Ende
  schritt(dt, ziel, boden) {
    if (!this.an) return false; if (this.vor > 1e-6) { this.vor -= dt; return false; }   // noch Papier in der Hand: kein Flug, kein Biss, die Uhr steht
    const D = ORI.drache, p = this.p, d = this.d; let x = ziel.x - p.x, y = ziel.y - p.y, z = ziel.z - p.z; const l = Math.hypot(x, y, z) || 1, f = 1 - Math.exp(-D.wende * dt), t = 6 - this.rest;
    if (l > 2.5) { d.x += (x / l - d.x) * f; d.y += (y / l - d.y) * f; d.z += (z / l - d.z) * f; }
    const n = Math.hypot(d.x, d.y, d.z) || 1; d.x /= n; d.y /= n; d.z /= n;
    const s = D.tempo * dt, w = Math.sin(t * 5.2) * 7 * dt; p.x += d.x * s - d.z * w; p.z += d.z * s + d.x * w; p.y = Math.max(boden, p.y + d.y * s + Math.cos(t * 7) * 7.5 * dt);
    const v = this.spur[0]; if (Math.hypot(p.x - v.x, p.y - v.y, p.z - v.z) > 0.28) { this.spur.unshift({ ...p }); if (this.spur.length > 120) this.spur.pop(); }
    this.rest -= dt; return this.rest <= 0;
  }
  // Punkt auf dem Körper, s Meter hinter dem Kopf
  punkt(s, aus = {}) {
    let v = this.p; for (const q of this.spur) { const l = Math.hypot(q.x - v.x, q.y - v.y, q.z - v.z); if (l >= s && l > 0) { const f = s / l; aus.x = v.x + (q.x - v.x) * f; aus.y = v.y + (q.y - v.y) * f; aus.z = v.z + (q.z - v.z) * f; return aus; } s -= l; v = q; }
    aus.x = v.x; aus.y = v.y; aus.z = v.z; return aus;
  }
  // Schaden dieser Runde an g (0: nicht berührt oder Grenze erreicht)
  biss(g, dt) {
    if (this.vor > 1e-6) return 0; const D = ORI.drache, r = D.breit / 2 + g.a.r, q = {}; let nah = false;
    for (let s = 0; s <= D.lang && !nah; s += 1) { this.punkt(s, q); nah = Math.hypot(q.x - g.k.x, q.z - g.k.z) < r && q.y > g.k.y - 2 && q.y < g.k.y + g.a.h + 2; }
    if (!nah) return 0; const v = this.summe.get(g) || 0, w = Math.min(D.dps * dt, D.jeZiel - v); if (w <= 0) return 0; this.summe.set(g, v + w); return w;
  }
}

// Sen: sitzt auf der Schulter, stürzt sich auf den nächsten Gegner in der Nähe, pickt einmal zu und kommt zurück
export class Sen {
  constructor() { this.neu(); }
  neu() { this.ziel = null; this.t = 0; this.pause = 1; this.da = true; this.getroffen = false; this.p = { x: 0, y: 0, z: 0 }; this.von = { x: 0, y: 0, z: 0 }; }
  // schulter: { x, y, z }; ziele: lebende Gegner; sieht(g): freie Bahn; frei: false, solange sie nicht darf (Papierflug, Drache). Liefert den Getroffenen oder null
  schritt(dt, schulter, ziele, sieht = () => true, frei = true) {
    const S = ORI.sen, p = this.p;
    if (this.da) {
      Object.assign(p, schulter); if ((this.pause -= dt) > 0 || !frei) return null;
      let z = null, w = S.nah; for (const g of ziele) { const l = Math.hypot(g.k.x - schulter.x, g.k.z - schulter.z) - g.a.r; if (l < w && Math.abs(g.k.y + g.a.h / 2 - schulter.y) < 6 && sieht(g)) { w = l; z = g; } }
      if (!z) { this.pause = 0.15; return null; } this.ziel = z; this.t = 0; this.da = false; this.getroffen = false; Object.assign(this.von, schulter); return null;
    }
    this.t += dt; const g = this.ziel;
    if (!this.getroffen) {
      const u = Math.min(1, this.t / S.hin), e = u * u, b = Math.sin(u * Math.PI) * 0.15, m = { x: g.k.x, y: g.k.y + g.a.h * 0.75, z: g.k.z }; for (const a of ['x', 'y', 'z']) p[a] = this.von[a] + (m[a] - this.von[a]) * e; p.y += b;
      if (u < 1) return null; this.getroffen = true; this.t = 0; Object.assign(this.von, p); return g.leben > 0 ? g : null;
    }
    const u = Math.min(1, this.t / S.her), e = u * u * (3 - 2 * u); for (const a of ['x', 'y', 'z']) p[a] = this.von[a] + (schulter[a] - this.von[a]) * e; p.y += Math.sin(u * Math.PI) * 0.35;
    if (u >= 1) { this.da = true; this.ziel = null; this.pause = S.pause; } return null;
  }
}

// Unendliche Faltung (Infinity): ein kleiner Papierdrache jagt von selbst. Der Körper folgt seiner Spur
export class Jungdrache {
  constructor(p) { this.p = { x: p.x, y: p.y, z: p.z }; this.d = { x: 0, y: 1, z: 0 }; this.rest = ORI.jung.dauer; this.alter = 0; this.spur = [{ ...this.p }]; }
  // ziel: Punkt oder null. true: gerade zu Ende
  schritt(dt, ziel, boden) {
    const J = ORI.jung, p = this.p, d = this.d, z = ziel || { x: p.x + Math.cos(this.alter * 2), y: boden + 2, z: p.z + Math.sin(this.alter * 2) }, x = z.x - p.x, y = z.y - p.y, w = z.z - p.z, l = Math.hypot(x, y, w) || 1, f = 1 - Math.exp(-5 * dt);
    d.x += (x / l - d.x) * f; d.y += (y / l - d.y) * f; d.z += (w / l - d.z) * f; const n = Math.hypot(d.x, d.y, d.z) || 1, v = (ziel ? J.tempo : 5) * dt; d.x /= n; d.y /= n; d.z /= n; this.alter += dt;
    p.x += d.x * v; p.z += d.z * v; p.y = Math.max(boden, p.y + d.y * v + Math.cos(this.alter * 9) * 2.2 * dt); const q = this.spur[0]; if (Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) > 0.2) { this.spur.unshift({ ...p }); if (this.spur.length > 18) this.spur.pop(); }
    return (this.rest -= dt) <= 0;
  }
}
