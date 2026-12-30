// Die Stadt als gemeinsames Physiksystem (Regeln, ohne Grafik; Justins Konzept: doku/synergy.md, Abschnitte 1 und 7).
// Jede Sorte Ding hat Eigenschaften, und jeder Held hat Taten, die eine Eigenschaft brauchen. Wer beides zusammenbringt, muss nichts über
// die einzelnen Dinge wissen: Ori faltet, was faltbar ist, Chalk bemalt, was bemalbar ist.
//
// NEUER HELD: eine Zeile in TATEN (mindestens fünf, Justins Regel) und je Tat eine Funktion in umweltspiel.js (TU).
// NEUES DING: Eigenschaften in EIGEN eintragen, Aufstellung in umweltplan.js (oder bruchplan.js, wenn es zerbricht).
export const EIGENSCHAFTEN = ['brennbar', 'leitfaehig', 'magnetisch', 'zerbrechlich', 'beweglich', 'reparierbar', 'bemalbar', 'faltbar', 'digital', 'weich'];
const E = (s) => new Set(s.split(' ').filter(Boolean));
export const EIGEN = {
  // zerbrechliche Umgebung (bruch.js)
  hydrant: E('leitfaehig magnetisch zerbrechlich reparierbar'), marktstand: E('brennbar zerbrechlich reparierbar faltbar'), automat: E('leitfaehig magnetisch zerbrechlich reparierbar digital'),
  loescher: E('leitfaehig magnetisch zerbrechlich'), stromkasten: E('leitfaehig magnetisch zerbrechlich reparierbar digital'), laterne: E('leitfaehig magnetisch zerbrechlich reparierbar'),
  holztuer: E('brennbar zerbrechlich reparierbar bemalbar'), schaufenster: E('zerbrechlich reparierbar bemalbar'), metalltuer: E('leitfaehig magnetisch bemalbar'), lager: E('leitfaehig magnetisch bemalbar'),
  // Umwelt (umweltplan.js)
  auto: E('leitfaehig magnetisch beweglich bemalbar faltbar'), strassenschild: E('leitfaehig magnetisch bemalbar faltbar'), zeitung: E('brennbar faltbar'), plakat: E('brennbar bemalbar faltbar'),
  zebra: E('bemalbar'), wand: E('bemalbar'), graffito: E('bemalbar'), unterschrift: E('bemalbar'),
  // lose Dinge (physik.js)
  tonne: E('leitfaehig magnetisch beweglich'), kiste: E('brennbar beweglich zerbrechlich'), karton: E('brennbar beweglich faltbar weich'), sofa: E('brennbar beweglich weich'), matratze: E('brennbar beweglich weich faltbar'),
  // für kommende Orte und Helden (Patch, GL!TCH, Button, Wick)
  monitor: E('leitfaehig zerbrechlich digital reparierbar'), ampel: E('leitfaehig magnetisch digital reparierbar'), spielautomat: E('leitfaehig zerbrechlich digital reparierbar'), traeger: E('leitfaehig magnetisch'), wasser: E('leitfaehig'),
};
export const hat = (art, was) => !!(EIGEN[art] && EIGEN[art].has(was));

export const UMWELT = {
  auto: { lang: 5.2, breit: 1.9, falten: 0.55, flug: 27, fall: 13, radius: 3.8, schaden: 220, direkt: 90, stoss: 15, entfalten: 0.38, weit: 90 },
  schild: { leben: 180, dauer: 14, winkel: 0.35 }, klingen: { n: 6, max: 30, pause: 40 }, flicken: { dauer: 12, zeit: 0.7 }, plakat: { pause: 45 },
  fahrt: { dauer: 7, tempo: 13, dreh: 2.6, schaden: 120, stoss: 14, sehen: 45, mal: 0.5 },
  zebra: { dauer: 9, hoehe: 7.5, hoch: 0.35, pause: 0.25, wurf: 9, abkling: 12 }, tuer: { dauer: 25, mal: 0.55, breit: 0.6, pause: 0.9 },
  werbung: { dauer: 7, pause: 30 }, papierbrand: { dauer: 5, sprung: 1.4, weit: 2.6, asche: 40 },
  leitung: { nah: 0.9, schaden: 18, takt: 1.2, starr: 1.4 },   // so nah an einem Auto unter Strom trifft es einen
};

// Taten. braucht: Eigenschaft; arten: worauf sie sich bezieht; reich: Meter; text: Aufforderung; kaputt: nur an Zerbrochenem
export const TATEN = {
  ori: [
    { id: 'falteAuto', braucht: 'faltbar', arten: ['auto'], reich: 4.6, text: 'Fold the car' },
    { id: 'schild', braucht: 'faltbar', arten: ['strassenschild'], reich: 3.4, text: 'Fold the sign into a shield' },
    { id: 'klingen', braucht: 'faltbar', arten: ['zeitung'], reich: 3, text: 'Fold the news into blades' },
    { id: 'plakatTier', braucht: 'faltbar', arten: ['plakat'], reich: 4.5, text: 'Fold the poster into a fox' },
    { id: 'flicken', braucht: 'reparierbar', arten: ['hydrant', 'marktstand', 'automat', 'stromkasten', 'laterne', 'holztuer', 'schaufenster'], kaputt: true, reich: 4.5, text: 'Fold it back together' },
  ],
  chalk: [
    { id: 'gesicht', braucht: 'bemalbar', arten: ['auto'], reich: 6, text: 'Draw a face on it' },
    { id: 'sprungstreifen', braucht: 'bemalbar', arten: ['zebra'], reich: 9, text: 'Wake the crosswalk' },
    { id: 'tuer', braucht: 'bemalbar', arten: ['wand'], reich: 5, text: 'Draw a door' },
    { id: 'graffito', braucht: 'bemalbar', arten: ['graffito'], reich: 6, text: 'Finish the hidden drawing' },
    { id: 'werbung', braucht: 'bemalbar', arten: ['plakat'], reich: 6, text: 'Improve the poster' },
    { id: 'unterschrift', braucht: 'bemalbar', arten: ['unterschrift'], reich: 5, text: 'Sign the wall' },
  ],
};
// Was ohne Taste von selbst geschieht (zählt mit): Oris Kraniche sammeln Dinge ein
export const VON_SELBST = { ori: ['kraniche'], chalk: [] };

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export class Umwelt {
  // plan: [{ art, x, y, z, a, h? … }] aus umweltplan.js; bruch: Regeln der zerbrechlichen Umgebung oder null
  constructor(plan, bruch = null) { this.bruch = bruch; this.liste = plan.map((p, id) => ({ ...p, id, x0: p.x, y0: p.y, z0: p.z, a0: p.a })); this.neu(); }
  neu() { this.uhr = 0; this.e = []; for (const o of this.liste) { o.x = o.x0; o.y = o.y0; o.z = o.z0; o.a = o.a0; o.weg = false; o.ruht = 0; o.brand = 0; o.sprung = 0; o.fertig = false; } }
  // darf der Held mit diesem Ding gerade etwas tun?
  geht(t, o) { return hat(o.art, t.braucht) && t.arten.includes(o.art) && (t.kaputt ? o.stufe === 2 && !(o.geflickt > 0) : !o.weg && !(o.ruht > 0) && !(o.brand > 0) && !o.fertig); }
  // Was der Held gerade tun könnte: das Ding, auf das er am genauesten schaut. auge { x, y, z }, d Blickrichtung. → { t, o, wert } oder null
  naechstes(held, auge, d, passt = null) {
    const T = TATEN[held]; if (!T) return null; let best = null;
    for (const t of T) for (const o of t.kaputt ? (this.bruch ? this.bruch.liste : []) : this.liste) {
      if (!this.geht(t, o)) continue; const m = mittelpunkt(o), x = m.x - auge.x, y = m.y - auge.y, z = m.z - auge.z, l = Math.hypot(x, y, z) || 1, rand = o.art === 'auto' ? 1.4 : o.art === 'zebra' ? 3 : 0.5; if (Math.hypot(x, z) - rand > t.reich) continue;
      const c = (x * d.x + y * d.y + z * d.z) / l, breit = Math.atan2(rand + 0.5, Math.max(0.5, l)), w = Math.acos(klemm(c, -1, 1)) - breit; if (w > 0.28) continue;
      const wert = w + l * 0.03 + (t.kaputt ? 0.15 : 0); if ((!best || wert < best.wert) && (!passt || passt(t, o))) best = { t, o, wert };
    }
    return best;
  }
  // Feuer an Papier: es brennt ab, springt auf Brennbares daneben und ist danach eine Weile weg
  zuende(o) { if (!hat(o.art, 'brennbar') || o.weg || o.brand > 0 || (this.bruch && this.bruch.imWasser(o.x, o.z))) return false; o.brand = UMWELT.papierbrand.dauer; o.sprung = UMWELT.papierbrand.sprung; this.e.push({ typ: 'brennt', o }); return true; }
  hitze(x, y, z, r) { let n = 0; for (const o of this.liste) if (Math.hypot(o.x - x, o.y + 1 - y, o.z - z) < r && this.zuende(o)) n++; return n; }
  schritt(dt, felder = null) {
    this.uhr += dt; const P = UMWELT.papierbrand, B = this.bruch;
    for (const o of this.liste) {
      if (o.ruht > 0 && (o.ruht -= dt) <= 0) { o.ruht = 0; if (o.weg) { o.weg = false; this.e.push({ typ: 'wieder', o }); } }
      if (!hat(o.art, 'brennbar') || o.weg) continue;
      if (o.brand > 0) {
        o.brand -= dt; if (B && B.imWasser(o.x, o.z)) { o.brand = 0; continue; }
        if (o.brand <= 0) { o.brand = 0; o.weg = true; o.ruht = P.asche; this.e.push({ typ: 'asche', o }); continue; }
        if ((o.sprung -= dt) <= 0) { o.sprung = P.sprung; for (const q of this.liste) if (q !== o && Math.hypot(q.x - o.x, q.z - o.z) < P.weit) this.zuende(q); if (B) for (const q of B.liste) if (q.A.brennbar && q.stufe < 2 && !(q.brand > 0) && Math.hypot(q.x - o.x, q.z - o.z) < P.weit + q.w * 0.5) B.zuende(q); }
      } else if ((B && B.liste.some((q) => q.brand > 0 && Math.hypot(q.x - o.x, q.z - o.z) < P.weit + q.w * 0.4)) || (felder && felder.some((f) => f.t > 0 && Math.hypot(f.x - o.x, f.z - o.z) < f.r + 0.4))) this.zuende(o);
    }
    if (B) for (const o of B.liste) if (o.geflickt > 0 && (o.geflickt -= dt) <= 0) { o.geflickt = 0; if (o.stufe < 2) B.treffe(o.id, 9999, 'stoss', null, 0); this.e.push({ typ: 'zerfaellt', o }); }
    const e = this.e; this.e = []; return e;
  }
}
export function mittelpunkt(o) { return { x: o.x, y: o.y + (o.hm ?? (o.h ? o.h / 2 : 0.8)), z: o.z }; }

// Papier-Zickzack: ein Punkt der Länge s (0 = Mitte) auf einem Streifen aus n Feldern. f 0 = flach, 1 = ganz zusammengelegt → [entlang, quer]
export function zickzack(s, lang, n, f) {
  const L = lang / n, u = klemm((s + lang / 2) / L, 0, n), i = Math.min(n - 1, Math.floor(u)), r = u - i, w = f * 1.52, c = Math.cos(w), q = Math.sin(w), auf = i % 2 ? 1 - r : r;
  return [(u - n / 2) * L * c, (auf - 0.5) * L * q, i];
}
// Wurf: Ort nach einem Schritt
export function flug(p, dt, fall = UMWELT.auto.fall) { p.vy -= fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; return p; }
// Steht (x, z) höchstens nah am Umriss des Autos o?
export function amAuto(o, x, z, nah = 0) { const c = Math.cos(o.a), s = Math.sin(o.a), dx = x - o.x, dz = z - o.z, u = dx * c - dz * s, v = dx * s + dz * c; return Math.abs(u) < UMWELT.auto.lang / 2 + nah && Math.abs(v) < UMWELT.auto.breit / 2 + nah; }
