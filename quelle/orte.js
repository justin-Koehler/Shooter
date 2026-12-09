// Die Orte der Kampagne (ohne Grafik): die Stadt und vier Orte außerhalb. Jeder Ort ist ein Grundriss aus Teilen –
// Kästen, Zylinder, Dächer, Felsen … – dazu Zusammenstoß-Kästen, ein Wegnetz für die Roboter, benannte Stellen für die
// Missionen und die Figuren, die dort leben. ortbild.js baut aus denselben Teilen das Bild.
// Norden ist −z. Der Boden liegt auf y = 0; Höhen gibt es nur als Stufen, Podeste und Rampen aus Kästen.
import { Wegnetz } from './wegnetz.js';
import { GRENZE, avX, stZ } from './plan.js';
import { aufStrasse, naechstesZiel, strassenPunkte } from './pfad.js';

function lcg(saat) { let s = saat >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

class Plan {
  constructor(saat) { this.teile = []; this.kaesten = []; this.kn = {}; this.ka = []; this.stellen = {}; this.figuren = []; this.r = lcg(saat); this.grund = null; }

  // --- Grundformen. o.frei: kein Zusammenstoß; o.tritt: Stufe oder Podest (Roboter steigen darüber); o.ton: heller/dunkler
  k(x0, x1, z0, z1, y0, y1, m, o = {}) {
    if (m) this.teile.push({ f: 'k', x0, x1, z0, z1, y0, y1, m, ton: o.ton, schattenlos: o.schattenlos });
    if (!o.frei) this.kaesten.push({ x0, x1, z0, z1, y0, y1, tritt: !!o.tritt });
  }
  // unsichtbare Wand (Kaimauer, Rand)
  wand(x0, x1, z0, z1, h = 4) { this.kaesten.push({ x0, x1, z0, z1, y0: -2, y1: h, unsichtbar: true }); }
  // gedrehter Kasten, nur Bild
  kd(x, y, z, bx, by, bz, gier, m, o = {}) { this.teile.push({ f: 'kd', x, y, z, bx, by, bz, gier, nick: o.nick || 0, m, ton: o.ton }); }
  // Zylinder oder Kegel (r1 = 0); o.stoss: halbe Kantenlänge des Kastens (Vorgabe 0.75 r)
  z(x, z, r, y0, y1, m, o = {}) {
    this.teile.push({ f: 'z', x, z, r0: r, r1: o.r1 === undefined ? r : o.r1, y0, y1, seg: o.seg || 14, m, ton: o.ton, anim: o.anim });
    if (!o.frei) { const s = o.stoss || r * 0.75; this.kaesten.push({ x0: x - s, x1: x + s, z0: z - s, z1: z + s, y0, y1, tritt: !!o.tritt }); }
  }
  kugel(x, y, z, r, m, o = {}) { this.teile.push({ f: 'ku', x, y, z, r, sy: o.sy || 1, halb: !!o.halb, m, ton: o.ton }); }
  // Satteldach: First entlang 'x' oder 'z'
  dach(x, z, y0, h, bx, bz, achse, m) { this.teile.push({ f: 'p', x, z, y0, h, bx, bz, achse, m }); }
  // Balken oder Seil zwischen zwei Punkten
  s(a, b, d, m, o = {}) { this.teile.push({ f: 's', a, b, d, m, ton: o.ton }); }
  // Leuchtpunkt (Lampe, Signal); gr = Größe des Scheins in Metern
  l(x, y, z, farbe, gr = 3, o = {}) { this.teile.push({ f: 'l', x, y, z, farbe, gr, blink: o.blink || 0 }); }
  flaeche(x0, x1, z0, z1, m, y = 0.03, o = {}) { this.teile.push({ f: 'fl', x0, x1, z0, z1, y, m, ton: o.ton }); }
  boden(x0, x1, z0, z1, m, tief = 60) { this.grund = { x0, x1, z0, z1, m }; this.teile.push({ f: 'k', x0, x1, z0, z1, y0: -tief, y1: 0, m, boden: true }); }
  berg(x, z, r, h, m, kappe = null, y0 = -40) { this.teile.push({ f: 'b', x, z, r, h, y0, m, kappe, saat: Math.floor(this.r() * 1e6) }); }

  // --- Zusammengesetztes
  fels(x, z, r, h, m = 'fels', o = {}) {
    this.teile.push({ f: 'fe', x, z, r, h, m, saat: Math.floor(this.r() * 1e6), kappe: o.kappe });
    if (!o.frei) { const s = r * 0.68; this.kaesten.push({ x0: x - s, x1: x + s, z0: z - s, z1: z + s, y0: 0, y1: h * 0.8 }); }
  }
  // Haus mit Satteldach; tuer: Seite der Tür ('n', 's', 'o', 'w')
  haus(x, z, bx, bz, h, o = {}) {
    const wand = o.wand || 'holz', dach = o.dach || 'dachgrau', achse = o.achse || (bx >= bz ? 'x' : 'z');
    const x0 = x - bx / 2, x1 = x + bx / 2, z0 = z - bz / 2, z1 = z + bz / 2;
    this.k(x0, x1, z0, z1, 0, h, wand, { ton: o.ton });
    this.k(x0 - 0.12, x1 + 0.12, z0 - 0.12, z1 + 0.12, 0, 0.5, o.sockel || 'stein', { frei: true });
    if (o.flach) this.k(x0 - 0.4, x1 + 0.4, z0 - 0.4, z1 + 0.4, h, h + 0.35, dach, { frei: true });
    else this.dach(x, z, h, Math.min(bx, bz) * (o.steil || 0.42), bx + 1, bz + 1, achse, dach);
    if (o.schnee) { if (o.flach) this.k(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3, h + 0.35, h + 0.6, 'schnee', { frei: true }); else this.dach(x, z, h + 0.22, Math.min(bx, bz) * (o.steil || 0.42), bx + 0.6, bz + 0.6, achse, 'schnee'); }
    const t = o.tuer || 's', d = 0.07, fm = o.fenster || 'fensterwarm';
    const seite = (s, fn) => { for (const u of fn) this._anWand(x, z, bx, bz, s, u[0], u[1], u[2], u[3], d, u[4]); };
    const lang = (s) => (s === 'n' || s === 's' ? bx : bz);
    for (const s of ['n', 's', 'o', 'w']) {
      const L = lang(s), teile = [];
      if (s === t) { teile.push([0, 0, 1.25, 2.15, o.tuerMat || 'tuer']); if (L > 6) { teile.push([-L * 0.3, 1.2, 1.2, 1.1, fm]); teile.push([L * 0.3, 1.2, 1.2, 1.1, fm]); } }
      else if (L > 5) { const n = Math.max(1, Math.floor(L / 4.5)); for (let i = 0; i < n; i++) teile.push([(i + 0.5) / n * L - L / 2, 1.2, 1.2, 1.1, i % 2 && !o.alleHell ? 'fensterdunkel' : fm]); }
      seite(s, teile);
    }
    if (o.schornstein) this.k(x + bx * 0.22, x + bx * 0.22 + 0.8, z - 0.4, z + 0.4, h, h + Math.min(bx, bz) * 0.42 + 0.9, 'stein', { frei: true });
  }
  // flaches Stück an einer Hauswand: u = Versatz längs, y = Unterkante, b × hh
  _anWand(x, z, bx, bz, s, u, y, b, hh, d, m) {
    if (s === 's') this.k(x + u - b / 2, x + u + b / 2, z + bz / 2, z + bz / 2 + d, y, y + hh, m, { frei: true });
    else if (s === 'n') this.k(x + u - b / 2, x + u + b / 2, z - bz / 2 - d, z - bz / 2, y, y + hh, m, { frei: true });
    else if (s === 'o') this.k(x + bx / 2, x + bx / 2 + d, z + u - b / 2, z + u + b / 2, y, y + hh, m, { frei: true });
    else this.k(x - bx / 2 - d, x - bx / 2, z + u - b / 2, z + u + b / 2, y, y + hh, m, { frei: true });
  }
  // Frachtcontainer, 6 × 2.5 × 2.6; laengs: 'x' oder 'z'
  container(x, z, laengs, m, y = 0) {
    const lx = laengs === 'x' ? 3 : 1.25, lz = laengs === 'x' ? 1.25 : 3;
    this.k(x - lx, x + lx, z - lz, z + lz, y, y + 2.6, m);
    if (laengs === 'x') { this.k(x + lx, x + lx + 0.05, z - 1.1, z + 1.1, y + 0.15, y + 2.45, 'metalldunkel', { frei: true }); }
    else this.k(x - 1.1, x + 1.1, z + lz, z + lz + 0.05, y + 0.15, y + 2.45, 'metalldunkel', { frei: true });
  }
  kiste(x, z, s = 1.2, m = 'holz', y = 0) { this.k(x - s / 2, x + s / 2, z - s / 2, z + s / 2, y, y + s, m, { ton: 0.85 + this.r() * 0.3 }); this.k(x - s / 2 - 0.03, x + s / 2 + 0.03, z - s / 2 - 0.03, z + s / 2 + 0.03, y + s * 0.42, y + s * 0.58, 'holzdunkel', { frei: true }); }
  tank(x, z, r, h, m = 'metall') { this.z(x, z, r, 0, h, m, { seg: 18 }); this.kugel(x, h, z, r, m, { halb: true, sy: 0.35 }); this.z(x, z, r + 0.06, h * 0.3, h * 0.36, 'metalldunkel', { frei: true, seg: 18 }); }
  tanne(x, z, h, schnee = true) {
    this.z(x, z, 0.28, 0, h * 0.25, 'holzdunkel', { seg: 6, stoss: 0.35 });
    for (let i = 0; i < 3; i++) { const y = h * (0.16 + i * 0.25), r = h * (0.3 - i * 0.075); this.z(x, z, r, y, y + h * 0.38, 'tanne', { r1: 0, seg: 7, frei: true, ton: 0.85 + this.r() * 0.3 }); if (schnee) this.z(x, z, r * 0.74, y + h * 0.1, y + h * 0.385, 'schnee', { r1: 0, seg: 7, frei: true }); }
  }
  mast(x, z, h, m = 'metalldunkel', r = 0.14) { this.z(x, z, r, 0, h, m, { seg: 6, stoss: 0.25 }); }
  lampe(x, z, h = 5, farbe = '#ffd9a0', m = 'metalldunkel') { this.mast(x, z, h, m, 0.09); this.k(x - 0.3, x + 0.3, z - 0.15, z + 0.15, h, h + 0.18, m, { frei: true }); this.k(x - 0.22, x + 0.22, z - 0.1, z + 0.1, h - 0.06, h, 'lichtwarm', { frei: true }); this.l(x, h - 0.2, z, farbe, 5); }
  // Zaun oder Geländer entlang einer Achse
  zaun(ax, az, bx, bz, h = 1.1, m = 'holzdunkel', o = {}) {
    const lang = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(lang / (o.feld || 2.4)));
    for (let i = 0; i <= n; i++) { const t = i / n; this.k(ax + (bx - ax) * t - 0.07, ax + (bx - ax) * t + 0.07, az + (bz - az) * t - 0.07, az + (bz - az) * t + 0.07, 0, h + 0.08, m, { frei: true }); }
    for (const y of o.holme || [h, h * 0.55]) this.s([ax, y, az], [bx, y, bz], 0.07, m);
    if (!o.frei) this.kaesten.push({ x0: Math.min(ax, bx) - 0.1, x1: Math.max(ax, bx) + 0.1, z0: Math.min(az, bz) - 0.1, z1: Math.max(az, bz) + 0.1, y0: 0, y1: h });
  }
  // Treppe: n Stufen zu je 0.4 m; richtung = wohin sie steigt
  treppe(x, z, richtung, breit, n, m) {
    for (let i = 0; i < n; i++) {
      const a = i * 0.7, b = n * 0.7, y1 = (i + 1) * 0.4, o = { tritt: true };
      if (richtung === 'w') this.k(x - b, x - a, z - breit / 2, z + breit / 2, 0, y1, m, o);
      else if (richtung === 'o') this.k(x + a, x + b, z - breit / 2, z + breit / 2, 0, y1, m, o);
      else if (richtung === 'n') this.k(x - breit / 2, x + breit / 2, z - b, z - a, 0, y1, m, o);
      else this.k(x - breit / 2, x + breit / 2, z + a, z + b, 0, y1, m, o);
    }
  }
  podest(x0, x1, z0, z1, h, m) { this.k(x0, x1, z0, z1, 0, h, m, { tritt: true }); }

  // --- Wege, Stellen, Figuren
  knoten(k) { Object.assign(this.kn, k); }
  wege(...ketten) { this.ka.push(...ketten); }
  stelle(k) { Object.assign(this.stellen, k); }
  figur(wer, x, z, gier = 0) { this.figuren.push({ wer, x, z, gier }); }
}

// Macht aus einem Plan den fertigen Ort.
function ort(id, name, o, bau) {
  const p = new Plan(o.saat || 1);
  bau(p);
  const netz = new Wegnetz(p.kn, p.ka, o.breit || 6);
  const kaesten = p.kaesten;
  const inKasten = (x, z) => kaesten.some((b) => !b.tritt && b.y1 > 0.5 && b.y0 < 2.2 && x > b.x0 - 0.4 && x < b.x1 + 0.4 && z > b.z0 - 0.4 && z < b.z1 + 0.4);
  const g = o.grenze;
  const punkte = netz.punkte(5).filter((q) => q.x > g.x0 + 2 && q.x < g.x1 - 2 && q.z > g.z0 + 2 && q.z < g.z1 - 2 && !inKasten(q.x, q.z));
  // Wege sichtbar machen: ein getretener Pfad je Kante
  if (o.pfad) for (const e of netz.kanten) { const a = netz.k[e.a], b = netz.k[e.b]; p.teile.push({ f: 'weg', ax: a.x, az: a.z, bx: b.x, bz: b.z, breit: o.pfadBreit || 4.5, m: o.pfad }); }
  return {
    id, name, unter: o.unter || '', grenze: g, kaesten, teile: p.teile, netz, punkte, stellen: p.stellen, figuren: p.figuren, grund: p.grund,
    ankunft: o.ankunft, lage: o.lage || null, wetter: o.wetter || 'klar', karte: o.karte || {},
    begehbar: (x, z) => x >= g.x0 && x <= g.x1 && z >= g.z0 && z <= g.z1 && netz.begehbar(x, z) && !inKasten(x, z),
    naechstesZiel: (von, nach) => netz.naechstesZiel(von, nach),
  };
}

// ─────────────────────────────────────────── Hochgrat: Bergstation im Schnee ───────────────────────────────────────────
//   Seilbahn (S) – Stationsplatz – Gratstube von Oskar Venn (W) – Wetterstation (NW) – Radarkuppel (N) – Generator (O) – Baustelle (NO)
const hochgrat = () => ort('hochgrat', 'Hochgrat', {
  saat: 11, unter: 'Bergstation · 2140 m', grenze: { x0: -122, x1: 122, z0: -132, z1: 128 }, ankunft: [0, 96, 0], pfad: 'schneeweg', wetter: 'schnee',
  lage: { dunst: ['#b9c9de', 0.0052], zenit: '#5d7fb8', horizont: '#cfdcec', hemi: ['#c8d8f4', '#8fa0b8', 1.15], sonneF: 0.8, wolken: 0.72, staub: 0 },
  karte: { grund: 'rgba(214, 226, 240, 0.5)', weg: 'rgba(150, 168, 196, 0.8)', bau: 'rgba(60, 74, 100, 0.9)' },
}, (p) => {
  p.boden(-150, 150, -158, 146, 'schnee', 160);
  // Seilbahn-Bergstation
  p.k(-14, 14, 108, 124, 0, 9, 'beton');
  p.k(-15, 15, 107, 125, 9, 9.5, 'metalldunkel', { frei: true }); p.k(-14.6, 14.6, 107.4, 124.6, 9.5, 9.85, 'schnee', { frei: true });
  p.k(-5, 5, 107.9, 108, 0, 5.2, 'dunkel', { frei: true }); p.k(-5.3, 5.3, 107.86, 107.96, 5.2, 5.6, 'gelb', { frei: true });
  p.k(-13, -7, 107.9, 108, 5.9, 7.3, 'fensterwarm', { frei: true }); p.k(7, 13, 107.9, 108, 5.9, 7.3, 'fensterwarm', { frei: true });
  p.podest(-10, 10, 101, 108, 0.3, 'betonhell');
  for (const x of [-3.2, 3.2]) { p.s([x, 10.4, 124], [x, -34, 330], 0.09, 'metalldunkel'); p.s([x, 10.4, 124], [x, 10.4, 108], 0.09, 'metalldunkel'); }
  p.k(-5.2, -1.2, 150, 154.4, 4.2, 7, 'rot', { frei: true }); p.k(-5.25, -1.15, 150.5, 153.9, 5.4, 6.4, 'glas', { frei: true }); p.k(-3.4, -3, 152, 152.4, 7, 9.1, 'metalldunkel', { frei: true });
  p.k(-1.5, 1.5, 208, 211, -90, 2, 'metalldunkel', { frei: true }); p.k(-4.5, 4.5, 208.6, 210.4, 1.2, 2, 'metalldunkel', { frei: true });
  p.lampe(-11, 104, 5); p.lampe(11, 104, 5);
  p.zaun(-122, 127, -16, 127, 1.2, 'metalldunkel', { feld: 4 }); p.zaun(16, 127, 122, 127, 1.2, 'metalldunkel', { feld: 4 });
  // Stationsplatz
  p.mast(7, 46, 9, 'metall', 0.09); p.kd(8.1, 8.2, 46, 2.2, 1.3, 0.04, 0, 'rot');
  p.k(-22, -9, 58, 60.2, 0, 1.2, 'schnee', { ton: 0.95 }); p.k(11, 23, 27, 29.2, 0, 1.3, 'schnee', { ton: 0.95 }); p.k(-26, -24, 20, 32, 0, 1.1, 'schnee', { ton: 0.95 });
  p.kiste(14, 52, 1.3); p.kiste(15.5, 52.4, 1.1); p.kiste(14.6, 52.2, 0.9, 'holz', 1.3); p.container(-18, 70, 'x', 'blau');
  p.mast(-6, 30, 3.2, 'holzdunkel', 0.07); p.kd(-6, 2.9, 30, 1.6, 0.34, 0.06, 0.5, 'holz'); p.kd(-6, 2.45, 30, 1.6, 0.34, 0.06, -0.9, 'holz'); p.kd(-6, 2.0, 30, 1.4, 0.34, 0.06, 2.4, 'holz');
  // Gratstube (Venn)
  p.haus(-70, 52, 14, 10, 3.6, { wand: 'holz', dach: 'holzdunkel', tuer: 'o', schnee: true, schornstein: true, alleHell: true });
  p.k(-62.6, -58.4, 59.4, 60.6, 0, 1.4, 'holzdunkel'); p.k(-62.5, -58.5, 59.3, 60.7, 1.4, 1.55, 'schnee', { frei: true });
  p.k(-62, -59.6, 46, 46.5, 0.42, 0.52, 'holz', { frei: true }); p.k(-61.9, -61.7, 46.05, 46.45, 0, 0.42, 'holzdunkel', { frei: true }); p.k(-59.9, -59.7, 46.05, 46.45, 0, 0.42, 'holzdunkel', { frei: true });
  p.lampe(-61.5, 57.4, 3.2, '#ffc880', 'holzdunkel');
  // Wetterstation auf einem Podest
  p.podest(-92, -70, -50, -30, 1.2, 'beton'); p.treppe(-70, -39, 'w', 5, 3, 'betonhell');
  p.mast(-80, -39, 15, 'metall', 0.16); p.s([-80, 14.2, -39], [-77.6, 14.2, -39], 0.06, 'metall'); p.s([-80, 14.2, -39], [-82.4, 14.2, -39], 0.06, 'metall'); p.kugel(-77.5, 14.2, -39, 0.22, 'rot'); p.kugel(-82.5, 14.2, -39, 0.22, 'rot');
  p.l(-80, 15.2, -39, '#ff5040', 2.6, { blink: 1.1 });
  p.haus(-86, -45.5, 6, 5, 2.8, { wand: 'metall', dach: 'metalldunkel', tuer: 'o', flach: true, schnee: true, sockel: 'beton' });
  p.k(-76, -75, -47.6, -46.6, 1.2, 2.6, 'weiss'); p.k(-73.4, -72.6, -47.4, -46.6, 1.2, 2.2, 'weiss'); p.z(-74.5, -33.5, 0.5, 1.2, 1.9, 'metall', { seg: 10 });
  p.zaun(-92, -30, -72.6, -30, 1.1, 'metalldunkel'); p.zaun(-92, -50, -70, -50, 1.1, 'metalldunkel'); p.zaun(-92, -50, -92, -30, 1.1, 'metalldunkel'); p.zaun(-70, -50, -70, -42.6, 1.1, 'metalldunkel');
  // Radarkuppel
  p.z(0, -102, 13, 0, 5, 'beton', { seg: 24, stoss: 10.5 }); p.kugel(0, 5, -102, 12, 'weiss', { halb: true });
  p.z(0, -102, 13.3, 4.4, 5, 'metalldunkel', { seg: 24, frei: true }); p.k(-2, 2, -89.1, -88.9, 0, 3.2, 'tuer', { frei: true });
  p.k(17, 30, -110, -98, 0, 4, 'beton'); p.k(16.6, 30.4, -110.4, -97.6, 4, 4.35, 'metalldunkel', { frei: true }); p.k(16.9, 30.1, -110.1, -97.9, 4.35, 4.6, 'schnee', { frei: true });
  p.k(20, 27, -97.95, -97.88, 1.4, 2.6, 'fensterkalt', { frei: true });
  p.mast(26, -104, 11, 'metall', 0.12); p.l(26, 11.2, -104, '#ff5040', 2.4, { blink: 0.8 });
  p.k(-34, -22, -62, -60, 0, 1.2, 'schnee', { ton: 0.95 }); p.k(22, 34, -46, -44, 0, 1.2, 'schnee', { ton: 0.95 });
  // Generatorhaus und Tanks
  p.haus(74, 24, 16, 12, 5, { wand: 'beton', dach: 'metalldunkel', tuer: 'w', flach: true, schnee: true, fenster: 'fensterkalt', sockel: 'beton' });
  p.tank(88, 5, 3, 6.2, 'metall'); p.tank(96, 5, 3, 6.2, 'metall');
  p.s([88, 5.4, 5], [80, 5.4, 18], 0.18, 'gelb'); p.s([91, 2.2, 5], [93, 2.2, 5], 0.2, 'gelb');
  p.z(79, 21, 0.45, 5.35, 8.4, 'metalldunkel', { seg: 8, frei: true }); p.lampe(64, 31, 4.5);
  // Baustelle (Brask Bau)
  p.container(86, -76, 'x', 'gelb'); p.container(86, -72.8, 'x', 'rost'); p.container(86, -74.4, 'x', 'gelb', 2.6); p.container(98, -58, 'z', 'rost');
  for (const [x, z] of [[102, -84], [104, -84], [102, -82], [104, -82]]) p.k(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, 24, 'gelb', { frei: true });
  p.k(101.8, 104.2, -84.2, -81.8, 0, 2, 'beton'); p.k(101.6, 104.4, -84.4, -81.6, 24, 25.4, 'gelb', { frei: true });
  p.s([103, 24.8, -83], [78, 24.8, -70], 0.5, 'gelb'); p.s([103, 24.8, -83], [112, 24.8, -88], 0.5, 'gelb'); p.s([84, 24.6, -73], [84, 15, -73], 0.05, 'metalldunkel'); p.k(83.6, 84.4, -73.4, -72.6, 14.4, 15, 'metalldunkel', { frei: true });
  p.podest(70, 82, -62, -50, 0.35, 'beton'); p.k(66, 66.2, -64, -48, 0, 1.8, 'gelb', { ton: 0.8 }); p.k(66.25, 66.3, -62, -50, 0.5, 1.6, 'dunkel', { frei: true });
  p.kiste(90, -50, 1.4); p.kiste(91.6, -50.3, 1.2); p.lampe(68, -68, 5.5, '#dfeaff'); p.lampe(94, -66, 5.5, '#dfeaff');
  // Felsen und Tannen
  for (const [x, z, r, h] of [[-32, 82, 3.2, 3], [31, 84, 2.6, 2.4], [-42, -72, 4.2, 3.6], [-104, 2, 5.5, 5], [112, -22, 6, 6], [46, 62, 3, 2.6], [-20, -28, 2.4, 2], [104, 48, 4.5, 4], [-110, -84, 6, 7], [-52, 100, 3.4, 3], [60, -112, 5, 5], [-58, -116, 6, 6], [108, 112, 6, 5]]) p.fels(x, z, r, h, 'fels', { kappe: 'schnee' });
  for (const [x, z, h] of [[-100, 80, 9], [-94, 96, 7.5], [-108, 62, 10], [-86, 106, 8], [-112, 100, 9], [100, 92, 8.5], [108, 72, 10], [94, 108, 7.5], [112, 90, 9], [-110, -104, 8], [-98, -116, 9.5], [-86, 76, 6.5], [-36, 114, 7], [40, 112, 8], [52, 100, 6.5], [-108, 30, 8], [110, 14, 7.5]]) p.tanne(x, z, h);
  // Gipfel ringsum
  p.berg(-420, -260, 300, 330, 'fels', 0.5); p.berg(60, -620, 380, 420, 'fels', 0.55); p.berg(470, -180, 280, 300, 'fels', 0.5); p.berg(-520, 180, 300, 260, 'fels', 0.45);
  p.berg(520, 320, 320, 280, 'fels', 0.45); p.berg(-160, 640, 360, 240, 'fels', 0.4); p.berg(260, 600, 300, 250, 'fels', 0.4); p.berg(-250, -330, 150, 190, 'felsdunkel', 0.4);
  p.berg(210, -300, 140, 170, 'felsdunkel', 0.4); p.berg(-290, 20, 120, 110, 'felsdunkel', 0.35, -70); p.berg(300, 60, 130, 120, 'felsdunkel', 0.35, -70);
  p.knoten({ seilbahn: [0, 98], platz: [0, 40], huette: [-54, 50], west: [-40, 6], wetter: [-62, -39], mitte: [0, -8], kuppel: [0, -66], kuppelW: [-28, -84], kuppelO: [28, -84], ost: [42, -22], generator: [56, 26], bau: [70, -44] });
  p.wege('seilbahn-platz-huette-west-mitte-kuppel-kuppelW-wetter-west', 'platz-mitte-ost-generator-platz', 'ost-bau-kuppelO-kuppel');
  p.stelle({ seilbahn: [0, 98], platz: [0, 40], huette: [-55, 50], wetter: [-62, -39], mitte: [0, -8], kuppel: [0, -68], arena: [0, -52], kuppelW: [-28, -84], kuppelO: [28, -84], generator: [58, 26], bau: [70, -46], saat: [70, -40], ost: [42, -22], west: [-40, 6] });
  p.figur('venn', -57, 53.5, 1.5); p.figur('barometer', -56.2, 55.4, 1.2); p.figur('wart', 8, 100, 3.3); p.figur('monteurin', 62, 28, -1.2);
});

// ─────────────────────────────────────────── Möwenfels: Fischerinsel im Nebel ───────────────────────────────────────────
//   Mole mit Fähre (S) – Kai – Lottes Netzschuppen (SW) – Fischhalle (SO) – Dorf am Kirchweg – Heide – Leuchtturm (NO) – Funkbunker (NW)
const moewenfels = () => ort('moewenfels', 'Möwenfels', {
  saat: 23, unter: 'Fischerinsel · 14 Seemeilen vor der Küste', grenze: { x0: -118, x1: 118, z0: -126, z1: 126 }, ankunft: [-40, 116, 0], pfad: 'pfad', wetter: 'nebel',
  lage: { dunst: ['#aab4b8', 0.0095], zenit: '#7f8c94', horizont: '#b8c0c2', hemi: ['#c4ccd0', '#6c7468', 1.05], sonneF: 0.5, wolken: 0.98, staub: 0 },
  karte: { grund: 'rgba(104, 124, 96, 0.6)', weg: 'rgba(168, 160, 132, 0.8)', bau: 'rgba(48, 56, 60, 0.92)', wasser: 'rgba(40, 70, 92, 0.75)' },
}, (p) => {
  p.boden(-138, 138, -146, 75, 'heide', 30);
  p.teile.push({ f: 'meer', y: -1.3 });
  p.k(-44.5, -35.5, 75, 128, -30, 0, 'stein');                 // Mole
  p.wand(-138, -44.6, 75.3, 76); p.wand(-35.4, 138, 75.3, 76); p.wand(-45.2, -44.6, 76, 128.6); p.wand(-35.4, -34.8, 76, 128.6); p.wand(-45, -35, 127.4, 128);
  p.flaeche(-138, 138, 61, 75, 'stein', 0.04);
  for (let x = -130; x <= 130; x += 13) if (x < -48 || x > -32) p.z(x, 74.2, 0.28, 0, 0.7, 'metalldunkel', { seg: 8, frei: true });
  for (let z = 84; z <= 124; z += 10) for (const x of [-44, -36]) p.z(x, z, 0.2, 0, 0.9, 'metalldunkel', { seg: 6, frei: true });
  p.s([-44, 0.8, 84], [-44, 0.8, 124], 0.05, 'metalldunkel'); p.s([-36, 0.8, 84], [-36, 0.8, 124], 0.05, 'metalldunkel');
  p.lampe(-43.4, 80, 4.6, '#ffe0b0'); p.lampe(-36.6, 122, 4.6, '#ffe0b0');
  // Fähre an der Mole, Boote am Kai
  p.k(-33.6, -27, 104, 126, -1.6, 1.4, 'weiss', { frei: true }); p.k(-33.7, -26.9, 103.9, 126.1, 0.5, 0.9, 'blau', { frei: true }); p.k(-32.6, -28, 108, 118, 1.4, 4.2, 'weiss', { frei: true });
  p.k(-32.7, -27.9, 109, 117, 2.6, 3.6, 'glas', { frei: true }); p.z(-30.3, 120.5, 0.7, 4.2, 6.4, 'rot', { seg: 10, frei: true }); p.s([-33.6, 1.2, 112], [-35.6, 0.3, 112], 0.5, 'metalldunkel');
  for (const [x, f, g] of [[2, 'rot', 0.1], [28, 'blau', -0.08], [58, 'gelb', 0.05], [-70, 'blau', 0.12], [-98, 'rot', -0.06]]) {
    p.kd(x, -0.5, 80.4, 6.4, 1.5, 2.3, g, f); p.kd(x, 0.32, 80.4, 6.7, 0.18, 2.5, g, 'weiss'); p.kd(x - 1.2, 1.1, 80.4, 1.6, 1.5, 1.5, g, 'weiss'); p.s([x + 1, 0.3, 80.4], [x + 1, 4.6, 80.4], 0.07, 'holzdunkel');
  }
  for (const [x, z] of [[-22, 68], [-20.6, 68.3], [16, 70], [17.4, 69.6], [16.6, 69.8], [64, 68]]) p.kiste(x, z, 1.1, 'holz');
  p.k(-8, -5.6, 69, 71.4, 0, 0.5, 'blau'); p.k(-5.2, -2.8, 69.2, 71.6, 0, 0.5, 'blau'); p.k(-7.4, -5, 69.4, 71, 0.5, 1, 'gelb', { frei: true });
  // Lottes Netzschuppen
  p.haus(-78, 54, 12, 9, 3.4, { wand: 'holzdunkel', dach: 'dachgrau', tuer: 'o', alleHell: true });
  for (const z of [38, 42]) { p.mast(-88, z, 2.6, 'holzdunkel', 0.07); p.mast(-72, z, 2.6, 'holzdunkel', 0.07); p.s([-88, 2.5, z], [-72, 2.5, z], 0.05, 'holzdunkel'); p.kd(-80, 1.5, z, 15, 1.9, 0.04, 0, 'netz'); }
  p.kiste(-70.6, 60.4, 1); p.z(-69, 49.2, 0.5, 0, 1, 'holz', { seg: 10 }); p.lampe(-71, 59, 3.2, '#ffc880', 'holzdunkel');
  // Fischhalle
  p.haus(46, 50, 22, 12, 5.4, { wand: 'ziegel', dach: 'dachgrau', tuer: 's', schornstein: true });
  p.k(34.9, 57.1, 56.06, 56.14, 4, 4.9, 'weiss', { frei: true });
  // Dorf am Kirchweg
  p.haus(-12, 40, 10, 9, 3.6, { wand: 'weiss', dach: 'dachrot', tuer: 'o', schornstein: true });
  p.haus(32, 40, 10, 9, 3.6, { wand: 'blau', dach: 'dachgrau', tuer: 'w', ton: 1.1 });
  p.haus(-14, 6, 11, 9, 3.8, { wand: 'weiss', dach: 'dachgrau', tuer: 'o' });
  p.haus(34, 6, 10, 10, 3.6, { wand: 'ziegel', dach: 'dachrot', tuer: 'w', schornstein: true });
  p.haus(-12, -16, 10, 8, 3.4, { wand: 'holz', dach: 'dachrot', tuer: 'o' });
  p.haus(30, -18, 10, 9, 3.6, { wand: 'weiss', dach: 'dachrot', tuer: 'w' });
  p.haus(-15, -40, 9, 12, 4.6, { wand: 'weiss', dach: 'dachgrau', tuer: 'o', steil: 0.6, fenster: 'fensterkalt' });   // Kapelle
  p.k(-17, -13, -48, -46, 0, 9, 'weiss'); p.z(-15, -47, 1.9, 9, 12.5, 'dachgrau', { r1: 0, seg: 4, frei: true }); p.l(-15, 7.4, -45.9, '#ffe4b0', 2.2);
  p.z(18, 29, 1.3, 0, 0.9, 'stein', { seg: 12 }); p.mast(16.9, 29, 2.5, 'holzdunkel', 0.06); p.mast(19.1, 29, 2.5, 'holzdunkel', 0.06); p.dach(18, 29, 2.4, 0.7, 3.2, 2, 'x', 'holzdunkel');
  p.lampe(4, 31, 4.2, '#ffd9a0'); p.lampe(15.5, 48, 4.2, '#ffd9a0'); p.lampe(4.5, -22, 4.2, '#ffd9a0');
  p.k(-40, -20, -28.5, -27.6, 0, 1, 'stein', { ton: 0.9 }); p.k(40, 72, -30.5, -29.6, 0, 1, 'stein', { ton: 0.9 }); p.k(-64, -63.1, 0, 14, 0, 1, 'stein', { ton: 0.9 }); p.k(60, 60.9, 4, 28, 0, 1, 'stein', { ton: 0.9 });
  p.zaun(-7, 28, -7, 34.4, 0.9, 'holzdunkel', { frei: true }); p.zaun(25, 12, 25, 34, 0.9, 'holzdunkel', { frei: true });
  // Leuchtturm auf dem Felssockel
  p.podest(74, 102, -110, -82, 1.6, 'fels'); p.treppe(74, -94, 'o', 5, 4, 'stein');
  p.z(90, -97, 4.2, 1.6, 9, 'weiss', { r1: 3.7, seg: 18, stoss: 3.4 }); p.z(90, -97, 3.7, 9, 16, 'rot', { r1: 3.25, seg: 18, frei: true }); p.z(90, -97, 3.25, 16, 23, 'weiss', { r1: 2.8, seg: 18, frei: true });
  p.z(90, -97, 3.9, 23, 23.5, 'metalldunkel', { seg: 18, frei: true }); p.z(90, -97, 2.1, 23.5, 26.2, 'lichtwarm', { seg: 12, frei: true }); p.z(90, -97, 2.6, 26.2, 28.4, 'rot', { r1: 0, seg: 12, frei: true });
  p.teile.push({ f: 'strahl', x: 90, y: 24.9, z: -97, lang: 130, tempo: 0.5 });
  p.k(89.2, 90.8, -92.86, -92.7, 1.6, 3.8, 'tuer', { frei: true });
  p.haus(97, -86.5, 7, 6, 3, { wand: 'weiss', dach: 'dachrot', tuer: 'w', sockel: 'fels' });
  // Funkbunker (Brask Bau)
  p.k(-94, -76, -86, -70, 0, 4, 'beton'); p.k(-94.5, -75.5, -86.5, -69.5, 4, 4.5, 'beton', { frei: true, ton: 0.85 });
  p.k(-76, -75.9, -79.2, -76.8, 0, 2.5, 'tuer', { frei: true }); p.k(-76, -75.92, -84, -81, 2.2, 2.9, 'fensterkalt', { frei: true });
  p.mast(-86, -78, 17, 'metall', 0.2); p.s([-86, 16, -78], [-94, 4.5, -86], 0.04, 'metalldunkel'); p.s([-86, 16, -78], [-76, 4.5, -70], 0.04, 'metalldunkel'); p.l(-86, 17.2, -78, '#ff5040', 2.8, { blink: 0.9 });
  p.kd(-82, 6.6, -74, 2.6, 2.6, 0.3, 0.8, 'weiss', { nick: -0.5 }); p.k(-82.3, -81.7, -74.3, -73.7, 4.5, 5.6, 'metalldunkel', { frei: true });
  p.k(-70, -64, -70.6, -69.6, 0, 1.1, 'sack'); p.k(-70, -64, -84.4, -83.4, 0, 1.1, 'sack');
  // Heide: Felsen, Gestelle, Ginster
  for (const [x, z, r, h] of [[-40, -56, 3.6, 2.6], [44, -62, 4.4, 3.4], [-100, -30, 6, 5], [-108, 22, 5, 4.4], [104, -40, 5.5, 5], [70, -8, 3, 2.2], [-34, -104, 5, 4], [30, -112, 6, 5.4], [108, 30, 5, 4], [-104, -112, 7, 7], [112, -118, 7, 6], [-110, 58, 4.4, 3.4], [100, 56, 4, 3]]) p.fels(x, z, r, h, 'fels');
  for (let i = 0; i < 46; i++) { const x = -112 + p.r() * 224, z = -120 + p.r() * 170; if (Math.abs(x - 10) < 9 || (Math.abs(x) < 42 && z > -52) || z > 56) continue; p.z(x, z, 0.7 + p.r() * 0.7, 0, 0.6 + p.r() * 0.7, p.r() < 0.3 ? 'ginster' : 'busch', { r1: 0.15, seg: 6, frei: true, ton: 0.8 + p.r() * 0.4 }); }
  // Klippen im Meer
  for (const [x, z, r, h] of [[-190, -60, 16, 18], [176, -150, 22, 26], [60, 190, 12, 9], [-150, 150, 10, 8], [200, 40, 14, 12]]) p.fels(x, z, r, h, 'felsdunkel', { frei: true });
  p.knoten({ mole: [-40, 114], kai: [-40, 67], kaiW: [-62, 63], kaiM: [10, 66], kaiO: [46, 64], gasse: [10, 50], platz: [10, 24], west: [-46, 24], kirchweg: [10, -26], heide: [10, -56], turm: [62, -94], bunker: [-62, -77] });
  p.wege('mole-kai-kaiW-west-platz-gasse-kaiM-kai', 'kaiM-kaiO', 'platz-kirchweg-heide-turm', 'heide-bunker-west');
  p.stelle({ mole: [-40, 112], kai: [-40, 68], lotte: [-64, 60], kaiM: [10, 66], halle: [46, 63], gasse: [10, 50], platz: [10, 24], west: [-46, 24], kirchweg: [10, -26], kapelle: [6, -40], heide: [10, -56], arena: [26, -68], turm: [62, -94], bunker: [-62, -77] });
  p.figur('lotte', -66, 60, 1.6); p.figur('faehrmann', -37.4, 106, -1.6); p.figur('fischer', 20, 69, 3.1); p.figur('pastorin', -6.5, -38, 1.5);
});

// ─────────────────────────────────────────── Glutsenke: Gießerei in der Schlucht ───────────────────────────────────────────
//   Karawane von Rafi (S) – Vorhof – Gießhalle (Mitte) – Halden (W) – Tanks und Förderturm (O) – Kistenlager (NW) – Schmelzgrube (N)
const glutsenke = () => ort('glutsenke', 'Glutsenke', {
  saat: 37, unter: 'Alte Gießerei · Südschlucht', grenze: { x0: -104, x1: 104, z0: -128, z1: 128 }, ankunft: [0, 122, 0], pfad: 'lehm', wetter: 'sand',
  lage: { dunst: ['#d6a56a', 0.0042], zenit: '#b98a52', horizont: '#e8c088', hemi: ['#f0d2a0', '#8a5a34', 1.0], sonneF: 0.95, wolken: 0.25, staub: 1.6 },
  karte: { grund: 'rgba(196, 150, 96, 0.55)', weg: 'rgba(120, 86, 56, 0.8)', bau: 'rgba(62, 40, 30, 0.92)' },
}, (p) => {
  p.boden(-240, 240, -300, 420, 'sand', 20);
  // Schluchtwände in Schichten
  for (const s of [-1, 1]) for (let z = -300; z < 420; z += 30) {
    const t = 106 + p.r() * 8, h = 34 + p.r() * 26;
    p.k(s > 0 ? t : -t - 60, s > 0 ? t + 60 : -t, z, z + 30, 0, h * 0.4, 'sandstein', { frei: true, ton: 0.86 + p.r() * 0.2 });
    p.k(s > 0 ? t + 3 : -t - 63, s > 0 ? t + 63 : -t - 3, z, z + 30, h * 0.4, h * 0.75, 'sandsteindunkel', { frei: true, ton: 0.9 + p.r() * 0.2 });
    p.k(s > 0 ? t + 7 : -t - 67, s > 0 ? t + 67 : -t - 7, z, z + 30, h * 0.75, h, 'sandstein', { frei: true, ton: 0.95 + p.r() * 0.2 });
  }
  p.wand(105, 108, -300, 420, 30); p.wand(-108, -105, -300, 420, 30);
  // Nordwand mit dem Tor zum Grundstollen
  p.k(-120, 120, -150, -136, 0, 46, 'sandsteindunkel', { ton: 0.9 }); p.k(-120, 120, -160, -150, 46, 60, 'sandstein', { frei: true });
  p.k(-11, 11, -136.4, -136, 0, 16, 'metalldunkel', { frei: true }); p.k(-0.15, 0.15, -136.5, -136.3, 0, 16, 'dunkel', { frei: true }); p.k(-12, 12, -136.6, -136.2, 16, 17.4, 'beton', { frei: true });
  p.k(-9, -2, -136.5, -136.35, 9, 10.6, 'gelb', { frei: true }); p.l(-12.5, 14, -135.6, '#ff7a30', 3.2, { blink: 0.5 }); p.l(12.5, 14, -135.6, '#ff7a30', 3.2, { blink: 0.5 });
  // Karawane
  for (const [x, z, f] of [[-14, 99, 'stoffrot'], [14, 99, 'stoffblau']]) {
    p.k(x - 1.3, x + 1.3, z - 3.6, z + 3.6, 0.7, 3.1, 'rost'); p.dach(x, z, 3.1, 0.9, 2.9, 7.6, 'z', f);
    for (const dz of [-2.4, 2.4]) for (const dx of [-1.4, 1.4]) p.kd(x + dx, 0.55, z + dz, 0.3, 1.1, 1.1, 0, 'dunkel');
    p.k(x - 1.36, x - 1.3, z - 1.2, z + 0.2, 1.5, 2.5, 'fensterwarm', { frei: true }); p.k(x + 1.3, x + 1.36, z - 1.2, z + 0.2, 1.5, 2.5, 'fensterwarm', { frei: true });
  }
  p.k(-30, -22.6, 84.7, 87.3, 0.7, 3.1, 'rost'); p.dach(-26.3, 86, 3.1, 0.9, 7.8, 2.9, 'x', 'stoffgelb'); for (const dx of [-2.6, 2.6]) for (const dz of [-1.4, 1.4]) p.kd(-26.3 + dx, 0.55, 86 + dz, 1.1, 1.1, 0.3, 0, 'dunkel');
  for (const [x, z] of [[-12.6, 92], [-6, 106], [12.6, 92], [6, 106]]) p.mast(x, z, 3.2, 'holzdunkel', 0.06);
  p.kd(-9.3, 3.2, 99, 6.8, 0.06, 14, 0, 'stoffgelb', { nick: 0 }); p.kd(9.3, 3.2, 99, 6.8, 0.06, 14, 0, 'stoffrot');
  p.z(0, 92, 0.9, 0, 0.35, 'stein', { seg: 10, frei: true }); p.z(0, 92, 0.5, 0.3, 0.7, 'glut', { r1: 0.1, seg: 6, frei: true }); p.l(0, 0.9, 92, '#ff8a30', 4.5);
  for (const [x, z, s] of [[-7, 104.6, 1.2], [-8.3, 104.9, 1], [7.4, 105, 1.3], [20, 92, 1.1], [-20, 106, 1.2], [21.2, 92.4, 0.9]]) p.kiste(x, z, s, 'holz');
  p.kd(22, 0.5, 108, 4, 1, 2.4, 0.4, 'rost'); p.kd(24, 1.3, 107, 2.4, 0.8, 1.6, -0.5, 'metalldunkel'); p.kd(-34, 0.6, 100, 3.6, 1.2, 2.2, -0.3, 'rost'); p.mast(-22, 92, 7, 'metall', 0.07); p.l(-22, 7.1, 92, '#7fe0ff', 1.8, { blink: 1.4 });
  // Gießhalle: Dach auf Stützen
  p.k(-33, 33, -31, 15, 10, 10.6, 'rost', { ton: 0.85 }); p.dach(0, -8, 10.6, 4, 68, 22, 'x', 'rost');
  for (const x of [-32, -11, 11, 32]) for (const z of [-30, -8, 14]) p.k(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 0, 10, 'metalldunkel');
  for (const z of [-30, 14]) p.s([-32, 9.4, z], [32, 9.4, z], 0.5, 'metalldunkel'); for (const x of [-32, 32]) p.s([x, 9.4, -30], [x, 9.4, 14], 0.5, 'metalldunkel');
  for (const s of [-1, 1]) {
    p.k(Math.min(s * 16, s * 28), Math.max(s * 16, s * 28), -24, -12, 0, 6.4, 'ziegel', { ton: 0.7 }); p.k(Math.min(s * 15.9, s * 16), Math.max(s * 15.9, s * 16), -21, -15, 0.6, 3.2, 'glut', { frei: true }); p.l(s * 15, 2, -18, '#ff7a20', 6);
    p.z(s * 22, -18, 1.6, 6.4, 13, 'metalldunkel', { seg: 10, frei: true });
    p.flaeche(Math.min(s * 2, s * 15.9), Math.max(s * 2, s * 15.9), -18.6, -17.4, 'glut', 0.05); p.k(Math.min(s * 18, s * 26), Math.max(s * 18, s * 26), 2, 8, 0, 1.2, 'metalldunkel'); p.k(Math.min(s * 18.4, s * 25.6), Math.max(s * 18.4, s * 25.6), 2.4, 7.6, 1.2, 1.3, 'glut', { frei: true });
  }
  p.flaeche(-2, 2, -20, -4, 'glut', 0.05); p.z(0, -2, 2.4, 0, 0.3, 'metalldunkel', { seg: 14, frei: true }); p.z(0, -2, 1.9, 0.3, 0.36, 'glut', { seg: 14, frei: true }); p.l(0, 1, -2, '#ff8a30', 6);
  p.s([-32, 8.6, -8], [32, 8.6, -8], 0.4, 'gelb'); p.s([4, 8.4, -8], [4, 5.2, -8], 0.06, 'metalldunkel'); p.kugel(4, 4.6, -8, 1.1, 'metalldunkel', { sy: 0.9 }); p.kugel(4, 4.95, -8, 0.8, 'glut', { sy: 0.3 });
  for (const s of [-1, 1]) { p.z(s * 26, -36, 2, 0, 28, 'ziegel', { r1: 1.5, seg: 12, stoss: 1.6, ton: 0.8 }); p.z(s * 26, -36, 1.62, 26.5, 28.2, 'dunkel', { seg: 12, frei: true }); p.l(s * 26, 24, -36, '#ff5040', 2.4, { blink: 0.7 }); }
  // Halden und Förderband
  for (const [x, z, r, h] of [[-72, 30, 10, 7], [-86, 8, 9, 6], [-68, -8, 8, 5.4], [-90, 46, 8, 5]]) p.z(x, z, r, 0, h, 'schlacke', { r1: r * 0.16, seg: 9, stoss: r * 0.52, ton: 0.85 + p.r() * 0.3 });
  p.s([-66, 5.6, 26], [-36, 9.6, -6], 1.3, 'metalldunkel'); p.s([-66, 5.75, 26], [-36, 9.75, -6], 1.05, 'dunkel'); p.mast(-66, 26, 5.2, 'metalldunkel', 0.14); p.mast(-36, -6, 9.2, 'metalldunkel', 0.14);
  // Tanks und Förderturm
  p.tank(86, 30, 4, 7, 'rost'); p.tank(86, 44, 4, 7, 'rost'); p.tank(73, 46, 3.4, 6, 'metall'); p.s([86, 6.2, 30], [86, 6.2, 44], 0.25, 'gelb'); p.s([82, 1, 30], [72, 1, 30], 0.3, 'gelb');
  for (const [x, z] of [[68, -50], [76, -50], [68, -42], [76, -42]]) p.k(x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 22, 'metalldunkel');
  for (const y of [6, 12, 18]) { p.s([68, y, -50], [76, y, -50], 0.25, 'metalldunkel'); p.s([68, y, -42], [76, y, -42], 0.25, 'metalldunkel'); p.s([68, y, -50], [68, y, -42], 0.25, 'metalldunkel'); p.s([76, y, -50], [76, y, -42], 0.25, 'metalldunkel'); }
  p.s([68, 0, -50], [76, 12, -50], 0.2, 'metalldunkel'); p.s([76, 12, -42], [68, 22, -42], 0.2, 'metalldunkel'); p.k(67, 77, -51, -41, 22, 22.6, 'rost', { frei: true }); p.k(69, 75, -49, -43, 22.6, 25.4, 'rost', { frei: true });
  p.teile.push({ f: 'rad', x: 72, y: 27.6, z: -46, r: 2.6, tempo: 0.7 });
  p.k(80, 88, -52, -44, 0, 3.4, 'ziegel', { ton: 0.85 }); p.k(79.6, 88.4, -52.4, -43.6, 3.4, 3.8, 'rost', { frei: true }); p.k(79.9, 80, -49.4, -46.6, 0, 2.3, 'tuer', { frei: true });
  // Kistenlager
  for (const [x, z, n] of [[-64, -84, 2], [-61, -84, 1], [-67, -84, 2], [-64, -90, 2], [-61, -90, 2], [-67, -90, 1], [-72, -76, 1], [-58, -92.4, 1]]) for (let i = 0; i < n; i++) p.teile.push({ f: 'siegelkiste', x, z, y: i * 2 }) && p.kaesten.push({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1, y0: i * 2, y1: i * 2 + 2 });
  p.container(-82, -70, 'x', 'blau'); p.container(-82, -66.8, 'x', 'rost'); p.k(-70, -56, -96, -95.6, 0, 3, 'metalldunkel', { ton: 0.8 }); p.lampe(-56, -72, 5.5, '#ffd9a0');
  // Schmelzgrube (Arena): flacher Ring mit glühenden Rinnen
  p.z(0, -88, 31, 0, 0.12, 'schlacke', { seg: 28, frei: true }); p.z(0, -88, 5, 0.1, 0.2, 'metalldunkel', { seg: 16, frei: true }); p.z(0, -88, 3.6, 0.18, 0.24, 'glut', { seg: 16, frei: true });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.26; p.kd(Math.sin(a) * 17, 0.15, -88 + Math.cos(a) * 17, 0.7, 0.06, 24, a, 'glut'); }
  // Randblöcke; Zugänge von Süden, Westen und Osten bleiben offen
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; if ((Math.abs(Math.sin(a)) < 0.35 && Math.cos(a) > 0) || Math.abs(Math.cos(a)) < 0.35) continue; p.k(Math.sin(a) * 33 - 1.4, Math.sin(a) * 33 + 1.4, -88 + Math.cos(a) * 33 - 1.4, -88 + Math.cos(a) * 33 + 1.4, 0, 1.3 + (i % 3) * 0.5, 'schlacke', { ton: 0.8 }); }
  // Felsen, Schrott, Lampen
  for (const [x, z, r, h] of [[42, 62, 4, 5], [-44, 64, 3.6, 4.4], [-92, 76, 6, 8], [92, 86, 6, 7], [-94, -30, 5, 6], [94, 4, 5, 7], [-40, 118, 5, 5], [44, 120, 5, 6], [96, -100, 7, 9], [-96, -112, 7, 9]]) p.fels(x, z, r, h, 'sandsteindunkel');
  p.kd(52, 0.9, 8, 5, 1.8, 2.4, 0.5, 'rost'); p.s([52, 1.8, 8], [57, 5.4, 4], 0.5, 'gelb'); p.s([57, 5.4, 4], [61, 2.6, 2], 0.4, 'gelb'); p.kd(61.6, 2, 1.7, 1.6, 1.2, 1.2, 0.5, 'metalldunkel');
  for (const [x, z] of [[-8, 54], [8, 54], [-8, 26], [8, 26], [-8, -44], [8, -44], [44, 34], [-42, 28]]) p.lampe(x, z, 5.5, '#ffbe70', 'rost');
  for (let i = 0; i < 30; i++) { const x = -100 + p.r() * 200, z = -125 + p.r() * 250; if (Math.abs(x) < 36 && z < 20 && z > -36) continue; p.z(x, z, 0.3 + p.r() * 0.5, 0, 0.25 + p.r() * 0.3, 'sandsteindunkel', { r1: 0.1, seg: 5, frei: true }); }
  p.knoten({ sued: [0, 122], karawane: [0, 98], vorhof: [0, 50], tor: [0, 22], halle: [0, -8], hinterhof: [0, -46], grube: [0, -80], westhof: [-50, 26], westN: [-50, -46], lager: [-50, -78], ost: [56, 34], turm: [56, -46] });
  p.wege('sued-karawane-vorhof-tor-halle-hinterhof-grube', 'vorhof-westhof-westN-lager-grube', 'westN-hinterhof-turm-ost-vorhof');
  p.stelle({ sued: [0, 120], karawane: [0, 98], rafi: [4, 96], vorhof: [0, 50], tor: [0, 22], halle: [0, -8], hinterhof: [0, -46], grube: [0, -84], arena: [0, -84], westhof: [-50, 26], westN: [-50, -46], lager: [-50, -78], ost: [56, 34], tanks: [58, 38], turm: [56, -46] });
  p.figur('rafi', 5, 97, -0.6); p.figur('haendlerin', -8, 96, 0.9); p.figur('schrauber', 17.5, 104.6, -2.2);
});

// ─────────────────────────────────────────── Grundwerk: Hallen unter dem Stausee ───────────────────────────────────────────
//   Aufzug (S) – Vorhalle – Tor 1 – Pumpenhalle (W) · Mittelgang · Archiv (O) – Tor 2 – Kernhalle mit Leitstand (N)
const grundwerk = () => ort('grundwerk', 'Grundwerk', {
  saat: 53, unter: 'Unter dem Stausee · Sohle 4', grenze: { x0: -108, x1: 108, z0: -128, z1: 122 }, ankunft: [0, 108, 0], wetter: 'klar',
  lage: { dunst: ['#06191b', 0.011], zenit: '#020607', horizont: '#03100f', hemi: ['#5fb8b4', '#1c2a30', 0.85], sonneF: 0.3, sonne: '#bfeff0', wolken: 0, sterne: 0, staub: 0.5, hoehle: true },
  karte: { grund: 'rgba(30, 60, 64, 0.6)', weg: 'rgba(70, 150, 150, 0.55)', bau: 'rgba(8, 16, 18, 0.95)' },
}, (p) => {
  p.boden(-140, 140, -160, 150, 'felsboden', 10);
  p.k(-140, 140, -160, 150, 17, 22, 'hoehle', { frei: true, schattenlos: true });
  // Außenwände
  p.k(-140, -110, -160, 150, 0, 17, 'hoehle', { schattenlos: true }); p.k(110, 140, -160, 150, 0, 17, 'hoehle', { schattenlos: true }); p.k(-110, 110, -160, -130, 0, 17, 'hoehle', { schattenlos: true }); p.k(-110, 110, 124, 150, 0, 17, 'hoehle', { schattenlos: true });
  // Aufzug
  for (const [x, z] of [[-4, 113], [4, 113], [-4, 121], [4, 121]]) p.k(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 0, 17, 'gelb', { frei: true });
  p.podest(-4, 4, 113, 121, 0.25, 'metalldunkel'); p.k(-4, 4, 121, 121.3, 0, 3, 'metalldunkel', { frei: true }); p.k(-4.2, 4.2, 112.8, 121.2, 3, 3.2, 'gelb', { frei: true }); p.l(0, 2.8, 113, '#ffd070', 4); p.l(-4, 6, 112.6, '#ff7a30', 2, { blink: 1 });
  // Vorhalle: Kisten, Fahrzeuge
  p.container(-30, 96, 'z', 'gelb'); p.container(-26.6, 96, 'z', 'blau'); p.container(30, 90, 'x', 'rost'); for (const [x, z] of [[18, 104], [19.4, 104.4], [-16, 84], [34, 70], [35.3, 70.2]]) p.kiste(x, z, 1.3, 'holz');
  p.k(-60, -52, 76, 80, 0, 2.4, 'gelb', { ton: 0.9 }); p.k(-58, -54, 80, 82.4, 0, 1.4, 'gelb', { ton: 0.8 }); p.k(-59.6, -52.4, 76.2, 79.8, 2.4, 2.5, 'dunkel', { frei: true });
  // Wand A mit Tor 1
  p.k(-110, -13, 46, 54, 0, 17, 'hoehle', { schattenlos: true }); p.k(13, 110, 46, 54, 0, 17, 'hoehle', { schattenlos: true }); p.k(-13, 13, 46, 54, 9, 17, 'hoehle', { frei: true, schattenlos: true });
  for (const s of [-1, 1]) { p.k(s * 13 - 0.6, s * 13 + 0.6, 45.6, 54.4, 0, 9, 'beton', { frei: true }); p.k(s * 12.3 - 0.06, s * 12.3 + 0.06, 45.5, 45.6, 0.4, 8.6, 'tuerkis', { frei: true }); }
  p.k(-13.6, 13.6, 45.6, 54.4, 9, 9.8, 'beton', { frei: true }); p.k(-6, 6, 54.4, 54.5, 9.1, 9.7, 'gelb', { frei: true });
  // Pumpenhalle (West)
  for (const [x, z] of [[-80, 34], [-80, 4], [-48, 36]]) { p.k(x - 5, x + 5, z - 4, z + 4, 0, 1, 'beton', { tritt: true }); p.z(x, z, 3, 1, 5.4, 'metall', { seg: 14, stoss: 2.6 }); p.kugel(x, 5.4, z, 3, 'metall', { halb: true, sy: 0.4 }); p.z(x, z, 3.1, 2.2, 2.8, 'tuerkis', { seg: 14, frei: true }); p.s([x, 6.4, z], [x, 16.8, z], 0.7, 'metalldunkel'); }
  p.s([-80, 3.4, 30], [-80, 3.4, 8], 0.9, 'metalldunkel'); p.s([-76.5, 3.4, 34], [-51.5, 3.4, 36], 0.9, 'metalldunkel');
  p.flaeche(-108, -30, 20, 24, 'wasserglimm', 0.04); p.k(-108, -30, 19.4, 20, 0, 0.3, 'beton', { frei: true }); p.k(-108, -30, 24, 24.6, 0, 0.3, 'beton', { frei: true });
  // Archiv (Ost): Reihen von Speicherschränken
  for (const z of [30, 38]) for (let x = 42; x <= 98; x += 8) { p.k(x - 3, x + 3, z - 0.7, z + 0.7, 0, 3.6, 'schrank'); p.k(x - 2.7, x + 2.7, z + 0.7, z + 0.74, 0.5, 3.2, 'tuerkis', { frei: true, ton: 0.5 + ((x / 8 + z) % 3) * 0.25 }); p.k(x - 2.7, x + 2.7, z - 0.74, z - 0.7, 0.5, 3.2, 'tuerkis', { frei: true, ton: 0.4 + ((x / 8 + z) % 2) * 0.4 }); }
  for (const z of [4, -4]) for (let x = 42; x <= 58; x += 8) { p.k(x - 3, x + 3, z - 0.7, z + 0.7, 0, 3.6, 'schrank'); p.k(x - 2.7, x + 2.7, z + 0.7, z + 0.74, 0.5, 3.2, 'tuerkis', { frei: true, ton: 0.6 }); p.k(x - 2.7, x + 2.7, z - 0.74, z - 0.7, 0.5, 3.2, 'tuerkis', { frei: true, ton: 0.8 }); }
  p.k(90, 100, 8, 14, 0, 1.1, 'metalldunkel'); p.k(90.4, 99.6, 8.4, 9, 1.1, 2.3, 'fensterkalt', { frei: true });
  // Stützpfeiler im Mittelgang
  for (const [x, z] of [[-22, 32], [22, 32], [-22, 4], [22, 4], [-22, 80], [22, 80], [-70, 60], [70, 60]]) { p.z(x, z, 2.2, 0, 17, 'hoehle', { r1: 1.5, seg: 8, stoss: 1.7 }); p.l(x, 5, z + 2.3, '#7ff4ee', 3.2); }
  // Wand B mit Tor 2 und zwei Seitentoren
  p.k(-110, -80, -16, -10, 0, 17, 'hoehle', { schattenlos: true }); p.k(-68, -14, -16, -10, 0, 17, 'hoehle', { schattenlos: true }); p.k(14, 68, -16, -10, 0, 17, 'hoehle', { schattenlos: true }); p.k(80, 110, -16, -10, 0, 17, 'hoehle', { schattenlos: true });
  p.k(-80, -68, -16, -10, 7, 17, 'hoehle', { frei: true, schattenlos: true }); p.k(68, 80, -16, -10, 7, 17, 'hoehle', { frei: true, schattenlos: true }); p.k(-14, 14, -16, -10, 10, 17, 'hoehle', { frei: true, schattenlos: true });
  for (const s of [-1, 1]) { p.k(s * 14 - 0.7, s * 14 + 0.7, -16.4, -9.6, 0, 10, 'beton', { frei: true }); p.k(s * 13.2 - 0.06, s * 13.2 + 0.06, -9.6, -9.5, 0.4, 9.6, 'weissglut', { frei: true }); }
  p.k(-14.7, 14.7, -16.4, -9.6, 10, 10.9, 'beton', { frei: true });
  // Kernhalle: ECHOs Kern an der Nordwand
  p.z(0, -110, 4, 0, 17, 'metalldunkel', { seg: 16, stoss: 3.4 });
  for (const y of [2, 5, 8, 11, 14]) p.z(0, -110, 4.25, y, y + 0.7, 'weissglut', { seg: 16, frei: true });
  p.teile.push({ f: 'kernlicht', x: 0, y: 8, z: -110 });
  p.z(0, -110, 11, 0, 0.4, 'metalldunkel', { seg: 20, tritt: true, stoss: 8 }); p.z(0, -110, 11.2, 0.36, 0.44, 'tuerkis', { seg: 20, frei: true });
  for (const [x, z] of [[-26, -104], [26, -104], [-18, -122], [18, -122]]) { p.z(x, z, 1, 0, 9, 'metalldunkel', { r1: 0.6, seg: 8, stoss: 0.9 }); p.kugel(x, 9.4, z, 0.9, 'weissglut'); p.s([x, 9.4, z], [0, 14.5, -110], 0.12, 'tuerkis'); p.l(x, 9.4, z, '#aefcff', 4); }
  for (const [x, z] of [[-40, -40], [40, -84], [-44, -100], [-90, -30], [-92, -110], [92, -112]]) { p.z(x, z, 2.4, 0, 17, 'hoehle', { r1: 1.6, seg: 8, stoss: 1.9 }); p.l(x, 5, z + 2.5, '#7ff4ee', 3.2); }
  for (const s of [-1, 1]) for (let z = -100; z <= -40; z += 12) p.flaeche(s * 2.4 - 0.25, s * 2.4 + 0.25, z, z + 8, 'tuerkis', 0.04);
  // Leitstand auf einem Podest (Ostseite)
  p.podest(62, 92, -72, -40, 1.2, 'metalldunkel'); p.treppe(62, -56, 'o', 6, 3, 'metall');
  p.k(86, 91, -70, -42, 1.2, 2.3, 'schrank'); p.k(85.9, 86, -69, -43, 1.5, 2.2, 'fensterkalt', { frei: true });
  for (const z of [-66, -56, -46]) { p.k(74, 78, z - 1.6, z + 1.6, 1.2, 2.2, 'schrank'); p.kd(76, 2.9, z, 0.08, 1.2, 2.6, 0, 'fensterkalt'); }
  p.k(62, 62.1, -72, -59.4, 1.2, 2.3, 'glas', { frei: true }); p.k(62, 62.1, -52.6, -40, 1.2, 2.3, 'glas', { frei: true }); p.k(62, 92, -72.1, -72, 1.2, 2.3, 'glas', { frei: true }); p.k(62, 92, -40, -39.9, 1.2, 2.3, 'glas', { frei: true });
  p.kaesten.push({ x0: 61.9, x1: 62.1, z0: -72, z1: -59.4, y0: 1.2, y1: 2.3 }, { x0: 61.9, x1: 62.1, z0: -52.6, z1: -40, y0: 1.2, y1: 2.3 });
  // Westseite der Kernhalle: Kabelschächte
  p.k(-96, -84, -72, -52, 0, 4, 'schrank'); p.k(-84, -83.94, -70, -54, 0.6, 3.4, 'tuerkis', { frei: true, ton: 0.6 }); p.s([-90, 4, -62], [-90, 17, -62], 0.8, 'metalldunkel'); p.s([-84, 3, -62], [-4, 12, -110], 0.14, 'tuerkis');
  p.knoten({ aufzug: [0, 108], vorhalle: [0, 78], tor1: [0, 50], mitte: [0, 18], pumpen: [-60, 14], archiv: [64, 18], tor2: [0, -13], kernS: [0, -46], kern: [0, -84], kernW: [-30, -84], kernO: [30, -84], ostgang: [50, -30], leit: [52, -56], torW: [-74, -13], torO: [74, -13], westgang: [-70, -46] });
  p.wege('aufzug-vorhalle-tor1-mitte-tor2-kernS-kern', 'kernW-kern-kernO', 'mitte-pumpen-torW-westgang-kernW', 'westgang-kernS-ostgang-leit-kernO', 'mitte-archiv-torO-ostgang');
  p.stelle({ aufzug: [0, 108], vorhalle: [0, 78], tor1: [0, 50], mitte: [0, 18], pumpen: [-60, 14], archiv: [64, 18], tor2: [0, -13], kernS: [0, -46], arena: [0, -62], kern: [0, -88], kernW: [-30, -84], kernO: [30, -84], leit: [52, -56], torW: [-74, -13], torO: [74, -13], westgang: [-70, -46], ostgang: [50, -30] });
});

// ─────────────────────────────────────────── Die Stadt (aus Teil 1) ───────────────────────────────────────────
const AV = ['3', '4', '5', '6', '7'], ST = ['40', '41', '42', '43', '44'];
const stadt = () => {
  const stellen = {};
  // Kreuzungen: stellen.k5_42 = Platz der Lichter usw.; dazu die Namen aus Teil 1
  AV.forEach((a, i) => ST.forEach((s, j) => { stellen[`k${a}_${s}`] = [avX(i), stZ(j)]; }));
  const NAMEN = { museum: [0, 0], markthalle: [1, 0], station: [2, 0], funkhaus: [3, 0], turm: [4, 0], umspannwerk: [0, 1], wache9: [1, 1], rathaus: [2, 1], parkNW: [3, 1], parkNO: [4, 1],
    klinikum: [0, 2], theater: [1, 2], platz: [2, 2], parkS: [3, 2], muenzplatz: [4, 2], schleuse: [0, 3], theaterviertel: [1, 3], glockenhof: [2, 3], praesidium: [3, 3], boerse: [4, 3],
    werft: [0, 4], kai3: [1, 4], fischmarkt: [2, 4], zollhof: [3, 4], containerhof: [4, 4] };
  for (const n in NAMEN) stellen[n] = [avX(NAMEN[n][0]), stZ(NAMEN[n][1])];
  let punkte = null;
  return {
    id: 'stadt', name: 'Die Stadt', unter: '', grenze: GRENZE, kaesten: null, teile: null, netz: null, stellen, figuren: [], ankunft: [0, 10, 0], lage: null, wetter: 'klar', karte: null,
    get punkte() { return punkte || (punkte = strassenPunkte(5)); },
    begehbar: aufStrasse, naechstesZiel,
  };
};

let _orte = null;
export const ORTE_LISTE = ['stadt', 'hochgrat', 'moewenfels', 'glutsenke', 'grundwerk'];
// Alle Orte (einmal gebaut): { stadt, hochgrat, moewenfels, glutsenke, grundwerk }
export function orte() {
  if (!_orte) _orte = { stadt: stadt(), hochgrat: hochgrat(), moewenfels: moewenfels(), glutsenke: glutsenke(), grundwerk: grundwerk() };
  return _orte;
}
