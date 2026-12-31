// LIVING RESONANCE im laufenden Spiel: wählt mit resonanz.js, was gerade reagiert, und führt es vor. Reine Zierde: kein Schaden, keine Kollision,
// keine Taste, keine Meldung. Eine Funktion je Tat; o: Ort, t: Alter, d: Dauer, k: Spieler, L: eigener Speicher.
import { Resonanz } from './resonanz.js';
import { Funkenbild, FUNKE_BILD } from './resonanzfunke.js';
import { Kritzelbild, Papierbild, klemm, weich, feder, CREME, GOLD } from './resonanzbild.js';

const PI = Math.PI, zuK = (o, k) => Math.atan2(k.x - o.x, k.z - o.z), rein = (t, s = 0.5) => klemm(t / s), raus = (t, d, s = 0.6) => klemm((d - t) / s), huepf = (u) => (u > 0 && u < 1 ? Math.sin(u * PI) : 0);
// Punkt vor dem Ding, dem Spieler zugewandt
const davor = (o, L) => ({ x: o.x + Math.sin(L.a) * (o.tief || 0.2), z: o.z + Math.cos(L.a) * (o.tief || 0.2) });

const CHALK = {
  // Streifen hüpfen nacheinander wie Klaviertasten, jeder bekommt Augen, Noten steigen auf
  zebra(B, o, t, d, k, L) {
    if (!L.r) { L.r = [...o.streifen].map((s) => [Math.hypot(s.x - k.x, s.z - k.z), s]).sort((a, b) => a[0] - b[0]).slice(0, 6).map((q) => q[1]).sort((a, b) => a.x + a.z - b.x - b.z); }
    const ab = raus(t, d);
    L.r.forEach((s, i) => {
      const h = huepf((t - 0.5 - i * 0.16) / 0.45) * 0.5 + huepf((t - 2.1 - i * 0.16) / 0.45) * 0.38, w = s.a, ez = w ? 0 : Math.sign(k.z - s.z) * (s.l / 2 - 0.45), ex = w ? Math.sign(k.x - s.x) * (s.l / 2 - 0.45) : 0;
      if (h > 0.004) B.setze('streifen', s.x, o.y + 0.02 + h, s.z, w, s.b, s.l, { flach: true, deck: ab, kipp: h * 0.12 });
      B.setze('augen', s.x + ex, o.y + 0.04 + h, s.z + ez, w ? Math.sign(k.x - s.x) * PI / 2 : k.z > s.z ? 0 : PI, 0.8, 0.8, { flach: true, da: rein(t - i * 0.1), deck: ab, tempo: 2, versatz: i });
      const u = (t - 0.7 - i * 0.16) / 1.4; if (u > 0 && u < 1) B.setze('note', s.x + Math.sin(u * 5 + i) * 0.15, 0.6 + u * 1.2, s.z, zuK(s, k), 0.34, 0.34, { deck: weich(u * 6) * (1 - weich(u * 2 - 1)), versatz: i });
    });
  },
  hydrant(B, o, t, d, k, L) { L.a ??= zuK(o, k); const p = davor(o, L), h = huepf((t - 0.7) / 0.35) * 0.06; B.setze('zunge', p.x, o.y + h, p.z, L.a, 0.62, 0.62, { da: rein(t), deck: raus(t, d), roll: Math.sin(t * 6) * 0.08, tempo: 4 }); const u = klemm((t - 0.5) / 0.4); if (u < 1 && u > 0) B.setze('strahlen', p.x, o.y, p.z, L.a, 0.6 + u * 0.5, 0.6 + u * 0.5, { deck: 1 - u }); },
  muell(B, o, t, d, k, L) { L.a ??= zuK(o, k); const p = davor(o, L), ab = raus(t, d); B.setze('gaehnen', p.x, o.y, p.z, L.a, 0.54, 0.54, { da: rein(t), deck: ab, tempo: 1.1 }); const w = weich((t - 0.8) / 0.4); if (w > 0) B.setze('arm', p.x + Math.cos(L.a) * 0.3, o.y + 0.36, p.z - Math.sin(L.a) * 0.3, L.a, 0.5, 0.5 * w, { deck: ab, roll: Math.sin(t * 5) * 0.22, tempo: 4 }); },
  bart(B, o, t, d) { const n = { x: Math.sin(o.a) * 0.03, z: Math.cos(o.a) * 0.03 }, b = Math.min(o.b, o.h * 0.8), ab = raus(t, d); B.setze('bart', o.x + n.x, o.y - o.h * 0.03, o.z + n.z, o.a, b * 0.62, b * 0.62, { da: rein(t, 0.7), deck: ab, tempo: 3 }); if (t > 0.9) B.setze('krone', o.x + n.x, o.y + o.h * 0.3 + (1 - feder(klemm((t - 0.9) / 0.4))) * 0.3, o.z + n.z, o.a, b * 0.6, b * 0.5, { da: rein(t - 0.9, 0.3), deck: ab, roll: 0.12, tempo: 3 }); },
  // Vermisste: kein Scherz. Eine kleine Zeichnung ohne Farbe schaut hin und wird still
  still(B, o, t, d) { const n = 0.05; B.setze('traurig', o.x + Math.sin(o.a) * n, o.y - o.h / 2 - 0.24, o.z + Math.cos(o.a) * n, o.a, 0.44, 0.44, { da: rein(t, 1.4), deck: 0.9 * raus(t, d, 1.6), tempo: 0.8 }); },
  briefkasten(B, o, t, d, k, L) { L.a ??= zuK(o, k); const p = davor(o, L); B.setze('augen', p.x, o.y, p.z, L.a, 0.56, 0.56 * (Math.sin(t * 2.3) > 0.94 ? 0.15 : 1), { da: rein(t), deck: raus(t, d), tempo: 1.4 }); },
  deckel(B, o, t, d, k, L) { L.a ??= zuK(o, k); B.setze('grinsen', o.x, o.y + 0.03, o.z, L.a, 0.8, 0.8, { flach: true, da: rein(t), deck: raus(t, d), tempo: 1.3 }); },
  // eine kleine Figur läuft auf der Scheibe neben ihm her
  scheibe(B, o, t, d, k, L) {
    const c = Math.cos(o.a), s = Math.sin(o.a), px = k.x + k.dx * 2 - o.x, pz = k.z + k.dz * 2 - o.z, u = klemm(px * c - pz * s, -o.b / 2 + 0.4, o.b / 2 - 0.4); L.u ??= u; const v = u - L.u; L.u += v * Math.min(1, (L.dt || 0.016) * 3.5); if (Math.abs(v) > 0.08) L.nach = v < 0; const laeuft = Math.abs(v) > 0.12;
    B.setze(laeuft ? 'laeufer' : 'winker', o.x + c * L.u + s * 0.22, o.y + 1.35 + (laeuft ? Math.abs(Math.sin(t * 13)) * 0.05 : 0), o.z - s * L.u + c * 0.22, o.a, 0.72, 0.72, { da: rein(t), deck: raus(t, d), spiegel: laeuft && !!L.nach, tempo: laeuft ? 8 : 4 });
  },
  riss(B, o, t, d, k, L) { L.a ??= zuK(o, k); const auf = feder(rein(t, 0.4)) * raus(t, d, 0.3); B.setze('maul', o.x, o.y + 0.02, o.z, L.a, 1.0, 0.95 * auf, { flach: true, tempo: 6 }); },
  spiegel(B, o, t, d, k, L) { L.a ??= zuK(o, k); B.setze('grinsen', o.x, o.y + 0.02, o.z, L.a, 1.1 + Math.sin(t * 5) * 0.06, 1.1 - Math.sin(t * 5) * 0.06, { flach: true, da: rein(t, 0.8), deck: 0.72 * raus(t, d), tempo: 1.6 }); B.setze('krone', o.x - Math.sin(L.a) * 0.68, o.y + 0.02, o.z - Math.cos(L.a) * 0.68, L.a, 0.6, 0.5, { flach: true, da: rein(t - 0.4), deck: 0.72 * raus(t, d) }); },
  // eine Kinderzeichnung steht vom Boden auf und rennt einmal im Kreis
  dino(B, o, t, d, k, L) {
    L.a ??= zuK(o, k); const auf = weich((t - 0.8) / 0.4) * (1 - weich((t - d + 0.9) / 0.4)), lauf = klemm((t - 1.3) / (d - 2.4)), w = lauf * 2 * PI, x = o.x + Math.sin(w) * 1.1 * Math.cos(L.a), z = o.z - Math.sin(w) * 1.1 * Math.sin(L.a), h = 0.8, nah = (1 - Math.cos(w)) * 0.35;
    const y = o.y + 0.02 + auf * h * 0.42 + (lauf > 0 && lauf < 1 ? Math.abs(Math.sin(t * 14)) * 0.07 : 0); B.setze('dino', x + Math.sin(L.a) * nah, y, z + Math.cos(L.a) * nah, L.a, h, h, { da: rein(t, 0.7), deck: raus(t, d), kipp: -PI / 2 * (1 - auf), spiegel: Math.cos(w) < 0, tempo: lauf > 0 && lauf < 1 ? 9 : 2 });
  },
  // die endlose Graffitikatze: läuft über die Wände mit und springt über Lücken
  katze(B, o, t, d, k, L) {
    const P = L.p || (L.p = { x: o.x, y: k.y + 1.15, z: o.z, a: o.a, luft: 0 }), dt = L.dt || 0.016, W = L.sucht(t);
    const Z = W || L.ziel; if (Z) { L.ziel = Z; const dx = Z.x - P.x, dz = Z.z - P.z, l = Math.hypot(dx, dz), v = Math.min(l, Math.min(18, 1.5 + l * 5) * dt); if (l > 0.02) { P.x += dx / l * v; P.z += dz / l * v; } const da = Math.atan2(Math.sin(Z.a - P.a), Math.cos(Z.a - P.a)); P.a += da * Math.min(1, 9 * dt); L.v = l > 0.15 ? 1 : 0; const q = dx * Math.cos(Z.a) - dz * Math.sin(Z.a); if (Math.abs(q) > 0.12) L.links = q < 0; P.luft += ((l > 1.6 ? 1 : 0) - P.luft) * Math.min(1, 6 * dt); }
    P.y += (k.y + 1.15 - P.y) * Math.min(1, 4 * dt); B.setze('katze', P.x, P.y + P.luft * 0.3 + (L.v ? Math.abs(Math.sin(t * 12)) * 0.05 : 0), P.z, P.a, 0.95, 0.95, { da: rein(t, 0.7), deck: raus(t, d), spiegel: !!L.links, tempo: L.v ? 9 : 1.4, roll: P.luft * (L.links ? -0.25 : 0.25) });
  },
};

const ORI = {
  // die Zeitung faltet sich zu Kranichen, die eine Runde drehen und davonfliegen
  kraniche(B, o, t, d, k, L) { L.a ??= zuK(o, k); for (let i = 0; i < 4; i++) { const u = t - i * 0.3; if (u < 0) continue; const f = Math.max(0, u - 0.7), w = L.a + i * 1.6 + f * 1.15, r = 0.2 + Math.min(1.6, f * 0.8) + Math.max(0, f - 3) * 1.6; B.falte('kranich', o.x + Math.sin(w) * r, o.y + 0.12 + f * f * 0.09 + f * 0.25, o.z + Math.cos(w) * r, w - PI / 2, 0.62, u, d - i * 0.3, { farbe: i === 1 ? 0xf08a78 : CREME, roll: Math.min(0.4, f * 0.3) }); } },
  // ein Stück Packpapier wird eine Schildkröte und kriecht davon
  kroete(B, o, t, d, k, L) { L.a ??= zuK(o, k) + 1.2; const r = 0.8 + Math.max(0, t - 1) * 0.18; B.falte('kroete', o.x + Math.sin(L.a) * r, L.y, o.z + Math.cos(L.a) * r, L.a + PI + Math.sin(t * 4) * 0.12, 1.25, t, d, { farbe: 0xd8b184, blatt: 0xc49a68, roll: Math.sin(t * 8) * 0.07, boden: L.y }); },
  schwaene(B, o, t, d) { for (let i = 0; i < 3; i++) { const w = i * 2.1 + t * 0.5; B.falte('schwan', o.x + Math.sin(w) * 0.27, o.y + 0.01, o.z + Math.cos(w) * 0.27, w - PI / 2, 0.95, t - i * 0.25, d - i * 0.25, { farbe: [0xffffff, 0xf08a78, 0xf2c96a][i], roll: Math.sin(t * 3 + i) * 0.05 }); } },
  froesche(B, o, t, d, k, L) { L.a ??= zuK(o, k); for (let i = 0; i < 3; i++) { const u = t - i * 0.35, n = Math.max(0, (u - 0.8) / 0.55), g = Math.floor(n), f = n - g, s = Math.min(5, g + weich(f)), r = 0.15 + s * 0.42, w = L.a + 0.5 + (i - 1) * 0.55, fall = s < 1 ? 1 - s : 0, y = L.y + (o.y - L.y) * weich(fall) + (n > 0 && n < 5 ? huepf(f) * 0.24 : 0); B.falte('frosch', o.x + Math.sin(w) * r, y, o.z + Math.cos(w) * r, w + PI, 1.05, u, d - i * 0.35, { nick: n > 0 && n < 5 ? Math.cos(f * PI) * 0.5 : 0, boden: L.y, farbe: i === 1 ? 0xffd9d0 : 0xffffff }); } },
  falter(B, o, t, d) { for (let i = 0; i < 6; i++) { const u = t - i * 0.22, f = Math.max(0, u - 0.5), w = i * 1.05 + f * 0.9, r = 0.15 + Math.min(1.3, f * 0.4); B.falte('falter', o.x + Math.sin(w) * r, o.y + 0.2 + f * 0.24 + Math.sin(f * 5 + i) * 0.09, o.z + Math.cos(w) * r, w - PI / 2, 1.25, u, d - i * 0.22, { farbe: [0xffffff, 0xffe2a0, 0xb8e0ea][i % 3], nick: 0.35 }); } },
  wurm(B, o, t, d, k, L) { L.a ??= zuK(o, k) - 1.25; const v = Math.max(0, t - 0.9) * 0.24; for (let i = 0; i < 5; i++) { const r = 0.95 + v - i * 0.17, q = Math.sin(t * 3 - i * 0.9) * 0.06; B.falte('wurm', o.x + Math.sin(L.a) * r + Math.cos(L.a) * q, L.y + Math.max(0, Math.sin(t * 5 - i * 1.1)) * 0.05, o.z + Math.cos(L.a) * r - Math.sin(L.a) * q, L.a + PI, 1.45, t - i * 0.08, d - i * 0.05, { boden: L.y, farbe: i % 2 ? CREME : 0xf08a78 }); } },
  blumen(B, o, t, d, k, L) { L.a ??= zuK(o, k); for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.4; B.falte('blume', o.x + Math.cos(L.a) * q + Math.sin(L.a) * 0.35, o.y + 0.24, o.z - Math.sin(L.a) * q + Math.cos(L.a) * 0.35, L.a, 1.5, t - i * 0.3, d - i * 0.2, { nick: 0.85, roll: Math.sin(t * 2 + i) * 0.1, farbe: [0xffffff, 0xffd98a, 0xffffff, 0xf7b8c8][i] }); } },
  // eine Ecke des Plakats löst sich und springt als Fuchs auf den Gehweg
  fuchs(B, o, t, d, k, L) { const s = L.s ??= Math.sign((k.x - o.x) * Math.cos(o.a) - (k.z - o.z) * Math.sin(o.a)) || 1, u = t - 0.75, f = weich(u / 0.5), lauf = Math.max(0, u - 0.5) * 1.5, n = 0.12 + f * 0.75, q = s * lauf, y = u < 0 ? o.y : L.y + (o.y - L.y) * (1 - f * f) + (lauf > 0 ? Math.abs(Math.sin(t * 9)) * 0.09 : 0); B.falte('fuchs', o.x + Math.sin(o.a) * n + Math.cos(o.a) * q, y, o.z + Math.cos(o.a) * n - Math.sin(o.a) * q, o.a + (lauf > 0 ? -s * PI / 2 : PI), 1.35, t, d, { nick: lauf > 0 ? Math.sin(t * 9) * 0.14 : 0, boden: L.y }); },
  boot(B, o, t, d) { const w = t * 0.45; B.falte('boot', o.x + Math.sin(w) * 0.35, o.y + 0.01 + Math.sin(t * 2.6) * 0.012, o.z + Math.cos(w) * 0.6, w + 0.5, 1.1, t, d, { roll: Math.sin(t * 2.1) * 0.1, nick: Math.sin(t * 1.7) * 0.06, boden: o.y }); },
  kueken(B, o, t, d, k, L) { L.a ??= zuK(o, k) + 1.25; for (let i = 0; i < 5; i++) { const u = t - i * 0.3, r = 0.35 + Math.max(0, u - 0.9) * 0.45 + (i ? 0 : 0.12), w = L.a + Math.sin(r * 1.6) * 0.18; B.falte('kueken', o.x + Math.sin(w) * r, L.y + Math.abs(Math.sin(t * 10 + i)) * 0.03, o.z + Math.cos(w) * r, w + PI, i ? 0.95 : 1.45, u, d - i * 0.1, { roll: Math.sin(t * 10 + i) * 0.12, boden: L.y, blatt: 0xf4d982 }); } },
  // ein paar lose Blätter liegen am Weg und bleiben liegen. Geht er daran vorbei, falten sich drei zu Kranichen und fliegen davon (Justin, 31.12., 16:30)
  schwarm(B, o, t, d, k, L) {
    const S = L.s || (L.s = Array.from({ length: 6 }, (_, i) => { const w = i * 2.4 + 0.5, r = 0.4 + i * 0.26, s = Math.sin(o.x * 7 + o.z * 3) > 0 ? 1.5 : -1.5, x = o.x - k.dz * s + Math.sin(w) * r, z = o.z + k.dx * s + Math.cos(w) * r; return { x, z, y: L.grund(x, z), los: -1, s: Math.sign(s) }; }).filter((p) => Math.abs(p.y - L.y) < 0.4));   // nicht auf Kisten oder in Wänden
    const v = L.dt && L.kx !== undefined ? Math.min(9, Math.hypot(k.x - L.kx, k.z - L.kz) / L.dt) : 0; L.kx = k.x; L.kz = k.z;   // rennt er, falten sie sich früher, sonst sähe er sie nie
    S.forEach((p, i) => {
      const x = p.x - k.x, z = p.z - k.z, l = Math.hypot(x, z), kranich = i % 2 === 0; if (kranich && p.los < 0 && v > 0.5 && l < 2.4 + v * 0.65 && t > 0.6 && t < d - 4) { p.los = t + i * 0.09; p.v = 2 + v * 0.55; p.w = Math.atan2(k.dx, k.dz) - p.s * (0.25 + i * 0.17); if (!L.laut) { L.laut = true; L.ton(); } }
      const u = p.los < 0 ? -1 : t - p.los, hell = i % 4 === 2 ? 0xf0a090 : CREME;
      if (u < 0) { const h = klemm(1 - l / 3) * (0.5 + 0.5 * Math.sin(t * 6 + i)); B.setze('blatt', p.x, p.y + 0.03 + h * 0.04, p.z, i * 1.9, 0.26 * rein(t, 0.8) * raus(t, d, 1.2), { nick: h * 0.25, roll: h * 0.2, farbe: hell }); return; }
      // schräg voraus und nach oben, zur Seite weg; er bleibt nicht bei ihm, am Ende wird er mit der Entfernung klein
      const f = Math.max(0, u - 0.5), w = p.w - p.s * f * 0.16, r = f * p.v + f * f * 1.1, g = 0.46 * raus(u, 4, 1.5);
      if (u < 4) B.falte('kranich', p.x + Math.sin(w) * r, p.y + 0.05 + weich(u / 0.5) * 0.5 + f * 1.3 + f * f * 0.25, p.z + Math.cos(w) * r, w + PI, g, u, 9, { farbe: hell, blatt: hell, nick: 0.2, roll: Math.sin(u * 1.7 + i) * 0.15 });
    });
  },
};
export const VORFUEHRUNG = { chalk: CHALK, ori: ORI, funke: FUNKE_BILD };
const BILD = { chalk: Kritzelbild, ori: Papierbild, funke: Funkenbild };

export class Resonanzspiel {
  // d: { scene, orte, raum, spieler, ton(held, tat), kampf(), aus(), heiss() }
  constructor(d) { this.d = d; this.regeln = new Resonanz(d.orte); this.aktiv = []; this.bild = {}; }
  neu() { this.regeln.neu(); this.aktiv.length = 0; this._male(0); }
  _grund(x, y, z) { const u = this._strahl(x, y, z, 0, -1, 0, 3); return Math.max(this.d.raum.grund(x, z), u ? y - u.t : -99); }
  _strahl(x, y, z, dx, dy, dz, weit) { return this.d.raum.strahl(x, y, z, dx, dy, dz, weit); }
  // Wand neben oder schräg vor dem Spieler: Punkt und Richtung ihrer Vorderseite
  _wand(p, weit = 7) {
    const y = p.y + 2.05;   // über Rädern, Kisten und Tischen; nur hohe, breite Kästen zählen als Wand
    for (const w of [0.5, 0.7, 0.9]) for (const s of this.seite ? [this.seite] : [1, -1]) {
      const g = p.gier + s * w, dx = -Math.sin(g), dz = -Math.cos(g), u = this._strahl(p.x, y, p.z, dx, 0, dz, weit), k = u && u.kasten; if (!k || u.t < 0.9 || k.y1 < p.y + 2.8) continue;
      const x = p.x + dx * u.t, z = p.z + dz * u.t, schraeg = k.dreh !== undefined, c = schraeg ? k.c : 1, n = schraeg ? k.s : 0, hw = schraeg ? k.hw : (k.x1 - k.x0) / 2, hd = schraeg ? k.hd : (k.z1 - k.z0) / 2;
      const rx = x - (k.x0 + k.x1) / 2, rz = z - (k.z0 + k.z1) / 2, lx = rx * c + rz * n, lz = rz * c - rx * n, quer = hw - Math.abs(lx) < hd - Math.abs(lz), v = Math.sign(quer ? lx : lz) || 1; if ((quer ? hd : hw) < 0.8) continue;
      const nx = quer ? c * v : -n * v, nz = quer ? n * v : c * v; return { s, y: p.y, x: x + nx * 0.14, z: z + nz * 0.14, a: Math.atan2(nx, nz) };
    }
    return null;
  }
  _ueberall(art) {
    const p = this._p; if (art === 'wand') { this.seite = 0; const w = this._wand(p); if (w) this.seite = w.s; return w; }
    if (!p.boden) return null; const l = art === 'luft' ? 2.5 : art === 'weg' ? 10 : 4.2, x = p.x + p.dx * l, z = p.z + p.dz * l; if (this._strahl(p.x, p.y + 0.6, p.z, p.dx, 0, p.dz, l + 1.3)) return null;
    const y = this._grund(x, p.y + 1, z); return Math.abs(y - p.y) < 0.5 ? { x, y, z } : null;
  }
  schritt(dt, held) {
    const k = this.d.spieler.k, g = this.d.spieler.gier; if (dt <= 0) return; this._p = { x: k.x, y: k.y, z: k.z, gier: g, dx: -Math.sin(g), dz: -Math.cos(g), boden: k.boden };
    if (held !== this.held) { this.held = held; this.aktiv.length = 0; }
    const e = this.d.aus() ? null : this.regeln.schritt(dt, held, this._p, this.d.kampf(), (a) => this._ueberall(a)); if (e) this.zeige(held, e);
    for (const A of this.aktiv) A.t += dt; this.aktiv = this.aktiv.filter((A) => A.t < A.d); this._male(dt);
  }
  zeige(held, { tat, ort, dauer }) {
    // Boden, auf dem gelaufen wird: bei Dingen und Plakaten die Höhe, auf der er steht, sonst die unter dem Ort
    const L = { y: ort.art ? this._p.y : ort.y, sucht: () => this._wand(this._p, 7), heiss: !!(this.d.heiss && this.d.heiss()), grund: (x, z) => this._grund(x, ort.y + 1, z), ton: () => this.d.ton && this.d.ton(held, tat) };
    this.aktiv.push({ held, tat, ort, t: 0, d: dauer, L }); if (this.d.ton && tat !== 'schwarm') this.d.ton(held, tat);   // die Blätter am Weg sind erst zu hören, wenn sie auffliegen
  }
  _male(dt) {
    const h = this.held, A = this.aktiv; if (!A.length && !this.war) return; this.war = A.length > 0; if (!VORFUEHRUNG[h] && A.length) return;
    for (const n in BILD) if (this.bild[n] || (n === h && A.length)) { const B = this.bild[n] || (this.bild[n] = new BILD[n](this.d.scene)); B.anfang(dt); if (n === h) for (const q of A) { q.L.dt = dt; VORFUEHRUNG[n][q.tat](B, q.ort, q.t, q.d, this._p, q.L); } B.ende(); }
  }
}
