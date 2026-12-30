// Ori im Spiel: verbindet die Regeln (ori.js) mit Eingabe, Gefecht, Ton und Bild (oribild.js). Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { ORI, FORMEN, Radbremse, Magazin, Falten, Klingen, Flieger, Drache, kranichZiel, trifftPanzer, streift, Jungdrache } from './ori.js';
import { Oribild } from './oribild.js';
import { TRIO } from './heldenkonfig.js';
import { GRENZE } from './plan.js';
import { KARTE, land } from './stadtplan.js';
import { WIND } from './material.js';
import { ABLAUF } from './oriulti.js';

const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _q = V(), _n = V();
const GOLD = [1, 0.74, 0.28], PAPIER = [1, 0.96, 0.86], ROT = [1, 0.3, 0.2];
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const NAMEN = { kranich: ['CRANE', 'Three cranes hunt what you creased and show it through walls'], fuchs: ['FOX', 'Runs ahead, draws fire and bursts into cutting paper'], kroete: ['TURTLE', 'A slow shield for everyone behind it, bursts forward when it breaks'] };

export function baueOri(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, k = spieler.k, T = TRIO.ori;
  const mag = new Magazin(), falten = new Falten(), klingen = new Klingen(), flug = new Flieger(), drache = new Drache();
  const bild = new Oribild({ schuss, scene, modelle: c.modelle.ori ? c.modelle.ori() : {}, handy, viele: c.viele || (() => 0.55) });
  if (c.modelle.oriHand) c.modelle.oriHand().then((m) => bild.haende(m && (m.ori_hand || Object.values(m)[0]))).catch((e) => console.warn('ori_hand', e));
  const S = () => gefecht.schlacht;
  let form = 'kranich', formKuehl = 0, nahUhr = 0, kraftUhr = -1, offen = false, tasten = '', klick = null, zeit = 0, gleitet = false, klein = false, kraniche = [], fuchs = null, kroete = null, ruftUhr = 0, bissUhr = 0, summe = 0, warBereit = false, rufVoll = 0;
  let sprache = -99; const flach = new Map(), zeigt = new Map();
  const beben = (v, max = 1.2) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const ton = (...a) => { if (klang.ctx) klang._ton(...a); }, stoss = (...a) => { if (klang.ctx) klang._stoss(...a); }, folge = (...a) => { if (klang.ctx) klang._folge(...a); };
  const knister = (n = 3, laut = 0.2, bei = 0) => { for (let i = 0; i < n; i++) stoss(0.03 + Math.random() * 0.05, 2600 + Math.random() * 3800, laut * (0.6 + Math.random() * 0.6), 'bandpass', 1.4, { bei: bei + i * 0.05 + Math.random() * 0.02 }); };
  const flattern = (laut = 0.12) => { for (let i = 0; i < 4; i++) stoss(0.06, 1100 + i * 180, laut * (1 - i * 0.18), 'bandpass', 0.9, { bei: i * 0.075 }); };
  const blick = () => { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); };
  const sprich = (t, pause = 14) => { if (zeit - sprache < pause) return; sprache = zeit; anzeige.funk({ name: 'ORI', farbe: '#e8483a' }, t); };
  const hand = (ziel) => ziel.set(k.x - Math.sin(spieler.gier) * 0.3, spieler.augeY - 0.28, k.z - Math.cos(spieler.gier) * 0.3);
  const lebt = () => S().gegner.filter((g) => g.leben > 0 && !g.friedlich);
  const melde = (tot, kopf = false) => { anzeige.treffer(kopf, tot); klang.marker(tot, kopf); };

  // Schaden an einem Roboter samt Faltlinie. d: Flugrichtung (Schildträger decken nur, was von vorn kommt)
  function schneide(g, w, d, { falte = true, kraft = 1.2 } = {}) {
    S().treffe(g, w, false, false, 1, { x: d.x * kraft, z: d.z * kraft }, null, { x: d.x, z: d.z }); if (falte) linie(g); return g.leben <= 0;
  }
  function linie(g) {
    if (g.leben <= 0) return; if (falten.gefaltet(g)) { drache.lade(12); falten.treffer(g); return; }
    if (falten.treffer(g)) { folge([[784, 0, 0.09], [1047, 60, 0.1], [1568, 120, 0.2]], 'triangle', 0.1); knister(2, 0.18); bild.blitz(g); } else ton('triangle', 1200 + falten.stand(g) * 260, 1100, 0.06, 0.05);
  }

  // ---------- PAPER CUT
  function wirf() {
    blick(); gefecht.zielhilfe(_o, _d); const q = klingen.wirf(_o, _d); bild.wirf(q); spieler.fovKick = 0.6;
    if (klang.ctx) klang.letzterSchuss = klang.ctx.currentTime; stoss(0.07, 3400, 0.3, 'bandpass', 1.6, { bis: 1500 }); ton('sine', 1500, 620, 0.07, 0.07); stoss(0.03, 6500, 0.12, 'highpass', 0.7);
  }
  function flugKlingen(dt) {
    const K = ORI.klinge;
    for (const q of [...klingen.liste]) {
      if (q.zustand !== 'fliegt') continue;
      const weg = K.tempo * dt; _p.set(q.x, q.y, q.z); _n.set(q.dx, q.dy, q.dz); const a = gefecht.abfrage(_p, _n, weg + 0.02);
      if (a.art === 'welt' && !a.normale && a.t >= weg) { q.x += q.dx * weg; q.y += q.dy * weg; q.z += q.dz * weg; if ((q.weg += weg) > K.weit) klingen.weg(q); continue; }
      const g = a.robot && a.robot.g, mal = g && falten.gefaltet(g) ? ORI.falte.mehr : 1;
      const t = gefecht.wirke(_p, _n, a, (w, r) => K.schaden * mal * (r && (r.kopf || r.kern) ? K.kopf : 1), { stoss: 0.9, farbe: PAPIER, wucht: 1 });
      if (g) { melde(t.tot, a.robot.kopf || a.robot.kern); linie(g); stoss(0.05, 1500, 0.24, 'bandpass', 2.5); bild.fetzen(t.punkt, 3); if (t.tot) { c.halt(0.02); bild.fetzen(t.punkt, 9); klingen.steckt(q, t.punkt); } else klingen.steckt(q, _q.copy(t.punkt).addScaledVector(_n, 0.04), g); }
      else if (a.art === 'schiff' || a.art === 'lose') klingen.weg(q);
      else { klingen.steckt(q, _q.copy(t.punkt).addScaledVector(_n, -0.06)); schuss.funkenWurf(t.punkt, t.normale || _n.clone().negate(), 2, PAPIER, 3); stoss(0.03, 2100, 0.1, 'bandpass', 4); }
    }
  }
  // ---------- UNFOLD
  function rufe() {
    const n = klingen.rufe(); if (!n) { klang.leer(); anzeige.hinweis(klingen.kuehl > 0 ? `Unfold ready in ${Math.ceil(klingen.kuehl)} s` : 'No blades out there', 1); return; }
    ruftUhr = 0.7; rufVoll = 0; stoss(0.5, 700, 0.3, 'bandpass', 0.8, { bis: 3600 }); ton('sine', 300, 1100, 0.35, 0.09); knister(5, 0.16); bild.pose('griff', 0.5);
  }
  function heim(dt) {
    hand(_q); const R = ORI.rueck;
    for (const q of [...klingen.liste]) {
      if (q.zustand !== 'zurueck' || (q.wart -= dt) > 0) continue;
      const x = _q.x - q.x, y = _q.y - q.y, z = _q.z - q.z, l = Math.hypot(x, y, z) || 1, s = Math.min(l, R.tempo * dt), a = { x: q.x, y: q.y, z: q.z }, d = { x: x / l, y: y / l, z: z / l }; q.dx = d.x; q.dy = d.y; q.dz = d.z; q.x += d.x * s; q.y += d.y * s; q.z += d.z * s; q.uhr += dt;
      for (const g of S().gegner) {
        if (g.leben <= 0 || g.friedlich || !(q.zog === g && !q.schon.has(g)) && streift(a, q, g.k, g.a.r + R.r, g.a.h) < 0 || !klingen.darf(q, g)) continue;
        const voll = falten.gefaltet(g), tot = schneide(g, R.schaden + (voll ? R.extra : 0), d, { kraft: 1.6 }); if (voll && !tot) S().betaeube(g, R.halt); _p.set(g.k.x, g.k.y + g.a.h * 0.55, g.k.z); bild.fetzen(_p, 3); schuss.funkenWurf(_p, _n.set(d.x, 0.3, d.z), 5, voll ? GOLD : PAPIER, 6); melde(tot); stoss(0.05, 1900, 0.22, 'bandpass', 2);
      }
      if (l - s < 0.35 || q.uhr > 4) { if (ORI.karte.sturm) { q.zustand = 'kreist'; q.kreis = ORI.karte.sturm; q.bogen = q.id * 2.4; q.zuletzt = new Map(); } else klingen.weg(q); mag.dazu(1); rufVoll++; bild.fang(); ton('triangle', 700 + rufVoll * 45, 720 + rufVoll * 45, 0.04, 0.05); }
    }
  }
  // Papiersturm (Infinity): zurückgerufene Klingen kreisen kurz um Ori
  function sturm(dt) {
    const L = klingen.liste.filter((q) => q.zustand === 'kreist'); if (!L.length) return; const nah = lebt().filter((g) => Math.hypot(g.k.x - k.x, g.k.z - k.z) < 3.4 + g.a.r);
    for (const q of L) {
      if ((q.kreis -= dt) <= 0) { klingen.weg(q); continue; } q.bogen += 7.5 * dt; const r = 2.2 + (q.id % 3) * 0.4, c0 = Math.cos(q.bogen), s0 = Math.sin(q.bogen); q.x = k.x + c0 * r; q.z = k.z + s0 * r; q.y = k.y + 0.7 + (q.id % 4) * 0.28; q.dx = -s0; q.dy = 0; q.dz = c0;
      for (const g of nah) { if (g.leben <= 0 || zeit - (q.zuletzt.get(g) || -9) < 0.45 || Math.hypot(g.k.x - q.x, g.k.z - q.z) > g.a.r + 0.5 || q.y > g.k.y + g.a.h + 0.4 || q.y < g.k.y - 0.4) continue; q.zuletzt.set(g, zeit); melde(schneide(g, ORI.rueck.schaden * 0.6, { x: c0, z: s0 }, { kraft: 1.5 })); bild.fetzen(_p.set(q.x, q.y, q.z), 2); stoss(0.04, 2300, 0.12, 'bandpass', 2); }
    }
  }
  // Unendliche Faltung (Infinity): jeder fünfte besiegte Gegner wird zu einem kleinen Papierdrachen
  let junge = [], gefallen = 0;
  function jungSchritt(dt) {
    const J = ORI.jung;
    for (const D of [...junge]) {
      let z = null, w = 40; for (const g of lebt()) { const l = Math.hypot(g.k.x - D.p.x, g.k.y + g.a.h * 0.5 - D.p.y, g.k.z - D.p.z) + (junge.some((x) => x !== D && x.ziel === g) ? 12 : 0); if (l < w) { w = l; z = g; } } D.ziel = z;
      const aus = D.schritt(dt, z && { x: z.k.x, y: z.k.y + z.a.h * 0.55, z: z.k.z }, raum.grund(D.p.x, D.p.z) + 0.7);
      if (z && Math.hypot(z.k.x - D.p.x, z.k.z - D.p.z) < J.nah + z.a.r && Math.abs(z.k.y + z.a.h * 0.5 - D.p.y) < z.a.h && (D.biss = (D.biss || 0) - dt) <= 0) { D.biss = 0.2; melde(schneide(z, J.dps * 0.2, D.d, { kraft: 1 })); bild.fetzen(_p.set(D.p.x, D.p.y, D.p.z), 2); }
      if (aus) { junge.splice(junge.indexOf(D), 1); bild.fetzen(_p.set(D.p.x, D.p.y, D.p.z), 14); knister(3, 0.16); }
    }
  }
  // ---------- FOLD: der geschlossene Fächer
  function schlag() {
    const F = ORI.faecher; nahUhr = F.pause; bild.pose('faust', 0.35); bild.schlag = 1; stoss(0.12, 1800, 0.3, 'bandpass', 0.9, { bis: 500 }); const voll = new Set(lebt().filter((g) => falten.gefaltet(g)));
    const t = gefecht.nahkampf(spieler.gier, F.weit, F.schaden, F.stoss, false, 2).filter((x) => x.g); if (!t.length) return;
    klang.faust(false); c.halt(0.04); beben(0.2); let tot = false;
    for (const { g, punkt } of t) {
      if (voll.has(g) && falten.verbrauche(g)) { S().treffe(g, F.gefaltet - F.schaden, false, false, 2, null); knister(5, 0.3); folge([[1568, 0, 0.06], [1047, 50, 0.08], [523, 110, 0.16]], 'triangle', 0.12); bild.fetzen(punkt, 14); }
      if (g.leben <= 0) { tot = true; continue; } if (S().betaeube(g, F.flach)) flach.set(g, F.flach); else if (g.boss || g.art === 'koloss') { S().treffe(g, F.boss, false, false, 2, null); bild.fetzen(punkt, 22); heldenbild.ring(g.k.x, g.k.z, 2.5, GOLD, 0.35, 0.1, g.k.y); }
    }
    melde(tot);
  }

  // ---------- PAPER PLANE
  const passt = (h, r) => raum.kopffrei({ ...k, r }, h, gefecht.extra);
  function starte() {
    if (!flug.starte()) { klang.leer(); return; }
    spieler.koerper(ORI.flug.koerper); klein = true; k.y += passt(1.9, 0.3) ? 0.95 : 0.35; spieler.augeY = k.y + ORI.flug.koerper.auge; k.boden = false; gleitet = false; kraftUhr = -1; offen = false; eingabe.zoomF = 1; bild.falte(true); knister(7, 0.26); stoss(0.6, 500, 0.24, 'bandpass', 0.7, { bis: 1800 }); ton('sine', 260, 720, 0.3, 0.08); spieler.fovKick = 5;
  }
  function lande() {
    if (!flug.an && !gleitet) return; const w = spieler.gier, h = Math.hypot(spieler.vx, spieler.vz); if (flug.an) flug.lande(); gleitet = false; spieler.vx = -Math.sin(w) * Math.min(h, 10); spieler.vz = -Math.cos(w) * Math.min(h, 10); spieler.schwungUhr = 0.4; k.vy = Math.min(k.vy, 2.5); spieler._hoch = k.y;
    bild.falte(false); knister(6, 0.24); ton('sine', 620, 260, 0.2, 0.07); wachse();
  }
  // zurück auf volle Größe, sobald Platz ist; sonst erst geduckt
  function wachse() {
    if (!klein || flug.an || gleitet) return; const K = T.koerper, a = spieler.augeY;
    if (passt(K.h + 0.05, K.r)) { spieler.koerper(K); klein = false; } else if (spieler.k.h < 1 && passt(1.05, 0.3)) spieler.koerper({ h: 1, r: 0.28, auge: 0.86 }); else return;
    spieler.augeY = a;
  }
  function fliege(dt, extra) {
    const F = ORI.flug, w = spieler.gier, n = spieler.nick, tempo = gleitet ? 11 : F.tempo, y = gleitet ? klemm(Math.sin(n) * tempo, -9, -2.2) : Math.sin(n) * tempo, h = gleitet ? tempo : Math.cos(n) * tempo, alt = { x: k.x, y: k.y, z: k.z };
    spieler.vx = -Math.sin(w) * h; spieler.vz = -Math.cos(w) * h; k.vy = y + 20 * dt; spieler.dash = 0; spieler.rennt = false; spieler._hoch = k.y;
    raum.bewege(k, spieler.vx * dt, spieler.vz * dt, dt, extra ? extra.filter((b) => !b.robot) : null, GRENZE); k.y = Math.max(k.y, 0.02); if (gleitet && k.boden) lande();
    for (const g of lebt()) if (!flug.schon.has(g) && streift({ ...alt, y: alt.y + 0.25 }, { x: k.x, y: k.y + 0.25, z: k.z }, g.k, g.a.r + 0.65, g.a.h) >= 0) { flug.schon.add(g); if (!falten.gefaltet(g)) continue; const tot = schneide(g, F.schaden, { x: -Math.sin(w), y: 0, z: -Math.cos(w) }, { kraft: 3 }); melde(tot); _p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z); bild.fetzen(_p, 12); schuss.funkenWurf(_p, _n.set(0, 1, 0), 16, GOLD, 8); stoss(0.14, 2400, 0.36, 'bandpass', 1.2, { bis: 700 }); c.halt(0.03); }
  }
  const schirm = (w) => (flug.an || gleitet ? w * ORI.flug.schutz : w);

  // ---------- A THOUSAND SHAPES
  function falteForm() {
    if (formKuehl > 0) { klang.leer(); anzeige.hinweis(`Shapes ready in ${Math.ceil(formKuehl)} s`, 1); return; }
    formKuehl = ORI.formen.abklingen; bild.zeigeForm(form); bild.pose('offen', 0.6); knister(6, 0.24); for (const f of ORI.karte.menagerie ? FORMEN : [form]) falteEine(f);
  }
  function falteEine(form) {
    const vx = -Math.sin(spieler.gier), vz = -Math.cos(spieler.gier);
    if (form === 'kranich') { hand(_q); for (let i = 0; i < ORI.kranich.anzahl; i++) { const s = i - 1; kraniche.push({ x: _q.x - vz * s * 0.4, y: _q.y + 0.2, z: _q.z + vx * s * 0.4, vx: vx * 7 - vz * s * 4, vy: 5, vz: vz * 7 + vx * s * 4, ziel: null, sitz: null, sitzt: false, uhr: 0, such: 0.35 + i * 0.08, nr: i }); } flattern(0.2); sucheSitze(); }
    else if (form === 'fuchs') { fuchs = { x: k.x + vx * 0.9, y: k.y + 0.1, z: k.z + vz * 0.9, vy: 1, r: 0.28, h: 0.6, boden: false, gier: spieler.gier, rest: ORI.fuchs.dauer, war: new Set(), ziel: null, vx: 0, vz: 0, falsch: true }; if (!raum.sicht(k.x, k.y + 0.5, k.z, fuchs.x, fuchs.y + 0.4, fuchs.z)) { fuchs.x = k.x; fuchs.z = k.z; } ton('sawtooth', 520, 880, 0.09, 0.04); ton('sawtooth', 700, 420, 0.12, 0.04, { bei: 0.12 }); }
    else { const u = raum.strahl(k.x, k.y + 0.6, k.z, vx, 0, vz, 1.9, gefecht.extra), w = u ? Math.max(0.2, u.t - 0.7) : 1.5; if (kroete) brich(false); kroete = { x: k.x + vx * w, y: k.y, z: k.z + vz * w, vy: 0, r: 0.6, h: 1, boden: k.boden, gier: spieler.gier, rest: ORI.kroete.dauer, leben: ORI.kroete.leben, max: ORI.kroete.leben, treffer: 0 }; ton('sine', 140, 70, 0.4, 0.26); ton('triangle', 196, 196, 0.5, 0.08); }
  }
  // Laternen, Geländer, Autodächer in der Nähe: erhöhte Flächen von oben gesucht
  function sucheSitze() {
    const L = [], schon = new Set(), Z = raum.z;
    for (let ix = Math.floor((k.x - 16) / Z); ix <= Math.floor((k.x + 16) / Z); ix++) for (let iz = Math.floor((k.z - 16) / Z); iz <= Math.floor((k.z + 16) / Z); iz++) for (const b of raum.gitter.get(ix * 4096 + iz) || []) {
      if (schon.has(b) || b.y1 < k.y + 0.7 || b.y1 > k.y + 9) continue; schon.add(b); const x = klemm(k.x, b.x0 + Math.min(0.2, (b.x1 - b.x0) / 2), b.x1 - Math.min(0.2, (b.x1 - b.x0) / 2)), z = klemm(k.z, b.z0 + Math.min(0.2, (b.z1 - b.z0) / 2), b.z1 - Math.min(0.2, (b.z1 - b.z0) / 2)), d = Math.hypot(x - k.x, z - k.z); if (d > 16 || d < 1.5) continue;
      const u = raum.strahl(x, b.y1 + 0.8, z, 0, -1, 0, 1.2); if (!u || Math.abs(u.t - 0.8) > 0.15 || !raum.sicht(k.x, spieler.augeY, k.z, x, b.y1 + 0.3, z)) continue; L.push({ x, y: b.y1, z, d: d + ((x - k.x) * Math.sin(spieler.gier) + (z - k.z) * Math.cos(spieler.gier)) * 0.6 });
    }
    L.sort((a, b) => a.d - b.d); L.length = Math.min(L.length, 9);
    for (let i = 0; i < 70 && L.length < 3; i++) { const w = i * 2.4 + spieler.gier, r = 2.5 + (i % 14) * 0.7, x = k.x + Math.cos(w) * r, z = k.z + Math.sin(w) * r, u = raum.strahl(x, k.y + 7, z, 0, -1, 0, 7.5); if (!u) continue; const y = k.y + 7 - u.t; if (y > k.y + 0.7 && y < k.y + 6.6 && u.t > 0.3) L.push({ x, y, z }); }
    kraniche.forEach((q, i) => { const s = L[i % Math.max(1, L.length)], n = L.length ? Math.floor(i / L.length) : 0; q.sitz = s ? { x: s.x + n * 0.5 * Math.cos(spieler.gier), y: s.y, z: s.z - n * 0.5 * Math.sin(spieler.gier) } : null; });
  }
  function kranichSchritt(dt) {
    const K = ORI.kranich, L = lebt();
    for (const q of [...kraniche]) {
      q.uhr += dt; q.such -= dt; if (q.ziel && q.ziel.leben <= 0) q.ziel = null;
      if (q.such <= 0) { q.such = 0.25; const andere = new Set(kraniche.filter((x) => x !== q && x.ziel).map((x) => x.ziel)); const n = kranichZiel(q, q.war ? L.filter((g) => !q.war.has(g)) : L, falten, (g) => raum.sicht(q.x, q.y, q.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z, gefecht.extra), andere); if (n && (!q.ziel || falten.gefaltet(n) && !falten.gefaltet(q.ziel))) { q.ziel = n; q.sitzt = false; } }
      const g = q.ziel; if (g) _q.set(g.k.x, g.k.y + g.a.h * 0.62, g.k.z); else if (q.sitz) _q.set(q.sitz.x, q.sitz.y + 0.12, q.sitz.z); else _q.set(k.x + Math.cos(zeit * 1.1 + q.nr * 2.1) * 3.4, spieler.augeY + 0.6 + Math.sin(zeit * 2 + q.nr) * 0.2, k.z + Math.sin(zeit * 1.1 + q.nr * 2.1) * 3.4);
      const x = _q.x - q.x, y = _q.y - q.y, z = _q.z - q.z, l = Math.hypot(x, y, z) || 1;
      if (g && l < g.a.r + 0.45) { const tot = schneide(g, K.schaden, { x: x / l, y: 0, z: z / l }); zeigt.set(g, K.zeigt); melde(tot); bild.fetzen(_p.set(q.x, q.y, q.z), 8); knister(2, 0.2); if (((q.war = q.war || new Set()).add(g)).size <= ORI.karte.brieftaube) { q.ziel = null; q.such = 0; q.uhr = 0.5; q.vy = 5; continue; } kraniche.splice(kraniche.indexOf(q), 1); continue; }
      if (q.uhr > K.dauer) { bild.fetzen(_p.set(q.x, q.y, q.z), 7); kraniche.splice(kraniche.indexOf(q), 1); continue; }
      if (!g && q.sitz && l < 0.12) { q.sitzt = true; q.vx = q.vy = q.vz = 0; q.x = _q.x; q.y = _q.y; q.z = _q.z; continue; }
      const v = g ? K.tempo : Math.min(8, 1.5 + l * 3), f = 1 - Math.exp(-(g ? 6 + q.uhr * 2 : 5) * dt), hoch = g && l > 5 ? 2.5 : 0; q.vx += (x / l * v - q.vx) * f; q.vy += (y / l * v + hoch - q.vy) * f; q.vz += (z / l * v - q.vz) * f; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    }
  }
  function fuchsSchritt(dt) {
    const F = ORI.fuchs, f = fuchs; if (!f) { gefecht.lockt = null; return; } f.rest -= dt; const schluss = f.rest < 1.3;   // zum Schluss läuft er zum nächsten Gegner und bleibt bei ihm
    if (schluss && !f.schluss) { f.schluss = true; f.war.clear(); f.ziel = null; }
    if (!f.ziel || f.ziel.leben <= 0 || Math.hypot(f.ziel.k.x - f.x, f.ziel.k.z - f.z) < f.ziel.a.r + 1 && !schluss) { if (f.ziel) f.war.add(f.ziel); let b = null, w = F.weit; for (const g of lebt()) { const d = Math.hypot(g.k.x - f.x, g.k.z - f.z); if (d < w && !f.war.has(g) && Math.abs(g.k.y - f.y) < 4) { w = d; b = g; } } if (!b && f.war.size > 1) f.war.clear(); f.ziel = b; }
    const z = f.ziel, soll = z ? Math.atan2(f.x - z.k.x, f.z - z.k.z) + Math.sin(zeit * 6) * 0.35 : f.gier + Math.sin(zeit * 3) * dt, dg = Math.atan2(Math.sin(soll - f.gier), Math.cos(soll - f.gier)); f.gier += dg * Math.min(1, 9 * dt);
    const da = schluss && z && Math.hypot(z.k.x - f.x, z.k.z - f.z) < z.a.r + 0.7, v = da ? 0 : F.tempo, x = f.x, zz = f.z; f.vx = -Math.sin(f.gier) * v; f.vz = -Math.cos(f.gier) * v; raum.bewege(f, f.vx * dt, f.vz * dt, dt, gefecht.extra.filter((b) => !b.robot), GRENZE);
    if (!da && Math.hypot(f.x - x, f.z - zz) < F.tempo * dt * 0.3) { if ((f.fest = (f.fest || 0) + dt) > 0.12) { f.fest = 0; f.gier += 1.9; f.ziel = null; if (f.boden) f.vy = 6; } } else f.fest = 0;
    if ((f.spur = (f.spur || 0) - dt) <= 0) { f.spur = 0.07; bild.blatt(_p.set(f.x, f.y + 0.35, f.z), _n.set(-f.vx * 0.06, 0.7, -f.vz * 0.06), 1.1, Math.random() < 0.4); }
    gefecht.lockt = f;
    if (f.rest <= 0) { fuchs = null; gefecht.lockt = null; const t = gefecht.wucht(f.x, f.y + 0.5, f.z, F.radius, F.schaden, 6, 2); for (const g of t) linie(g); bild.fetzen(_p.set(f.x, f.y + 0.5, f.z), 46, 9); heldenbild.ring(f.x, f.z, F.radius, ROT, 0.45, 0.12, f.y); knister(9, 0.36); stoss(0.3, 900, 0.5, 'lowpass', 0.8, { bis: 160 }); if (t.length) melde(t.some((g) => g.leben <= 0)); if (Math.hypot(f.x - k.x, f.z - k.z) < 8) beben(0.3); }
  }
  function brich(voll = true) {
    const t = kroete, K = ORI.kroete; if (!t) return; kroete = null; const d = _n.set(-Math.sin(t.gier), 0, -Math.cos(t.gier)).clone(); _p.set(t.x, t.y + 1, t.z); if (!voll) { bild.fetzen(_p, 20); return; }
    const L = gefecht.kegelTreffer(_p.clone(), d, K.weit, K.winkel, K.schaden, 7); for (const g of L) linie(g); bild.splitter(_p, d); klang.explosion(_p.distanceTo(spieler.ort), 0.45); knister(10, 0.36); beben(0.25); if (L.length) melde(L.some((g) => g.leben <= 0));
  }
  function kroeteSchritt(dt) {
    const t = kroete, K = ORI.kroete; if (!t) return; t.rest -= dt; t.treffer = Math.max(0, t.treffer - dt * 4); raum.bewege(t, -Math.sin(t.gier) * K.tempo * dt, -Math.cos(t.gier) * K.tempo * dt, dt, null, GRENZE);
    const Q = S().geschosse; for (let i = Q.length - 1; i >= 0; i--) { const s = Q[i]; if (s.freund || !trifftPanzer(t, s, dt)) continue; t.leben -= s.schaden * held.mass; t.treffer = 1; _p.set(s.x, s.y, s.z); schuss.funkenWurf(_p, _n.set(-s.vx, -s.vy, -s.vz).normalize(), 6, GOLD, 4); bild.fetzen(_p, 2); stoss(0.06, 900, 0.2, 'bandpass', 2); Q.splice(i, 1); }
    const vx = -Math.sin(t.gier), vz = -Math.cos(t.gier);   // wer dagegenläuft, schlägt drauf und kommt nicht durch
    for (const g of lebt()) { const x = g.k.x - t.x, z = g.k.z - t.z, a = x * vx + z * vz, b = Math.abs(x * vz - z * vx); if (g.a.flug || a < -0.2 || a > 1.1 + g.a.r || b > K.breit || Math.abs(g.k.y - t.y) > 2) continue; t.leben -= 14 * S().staerke * held.mass * dt; if (!g.boss) raum.bewege(g.k, vx * 2.6 * dt, vz * 2.6 * dt, 1e-4, null, GRENZE); }
    if (t.leben <= 0 || t.rest <= 0) brich();
  }

  // ---------- SENBAZURU
  function ulti() {
    if (!drache.bereit) { klang.leer(); return; } if (flug.an || gleitet) lande(); blick(); hand(_q); _q.addScaledVector(_d, 1.2); _q.y += 1.4; drache.starte(_q, _d); bissUhr = 0; bild.beginneDrache(k, spieler.gier); ultiUhr = 0; gerueckt.clear(); klang.ducke('ulti', ABLAUF.kopf); sprache = -99; sprich('A thousand wishes. One hope.');
    klang.superkraft(); folge([[220, 0, 0.5], [330, 160, 0.5], [440, 320, 0.6], [659, 520, 1.1]], 'sine', 0.16); for (let i = 0; i < 12; i++) flatternSpaet(i * 0.09); stoss(1.4, 300, 0.35, 'bandpass', 0.6, { bis: 1700 }); beben(0.35); spieler.fovKick = 7; if (c.zeitlupe) c.zeitlupe(0.35);
  }
  // nur Bild und Ton: Brüllen und Standbild nach dem Zeitplan, Dinge am Weg. Kein Schaden, keine Regel hängt daran
  let ultiUhr = 0; const gerueckt = new Set(), wasser = (x, z) => (KARTE.gross ? !land(x, z) : x > 57); let baeume = null;
  const alleBaeume = () => { if (!baeume) { baeume = new Set(); for (const L of raum.gitter.values()) for (const b of L) if (b.baum) baeume.add(b); baeume = [...baeume].map((b) => ({ x: (b.x0 + b.x1) / 2, y: b.y0, z: (b.z0 + b.z1) / 2 })); } return baeume; };
  function bruell(weit) { const l = klemm(1.15 - weit / 70); if (!klang.ctx || l <= 0) return; ton('sawtooth', 92, 38, 1.1, 0.24 * l); ton('sawtooth', 97, 41, 1.0, 0.18 * l); stoss(1.05, 260, 0.6 * l, 'bandpass', 0.7, { bis: 900 }); stoss(0.8, 2600, 0.22 * l, 'highpass', 0.4, { bei: 0.06 }); knister(16, 0.3 * l, 0.05); }
  function drachenSpuren(dt) {
    const alt = ultiUhr, p = drache.p; ultiUhr += dt; if (alt < ABLAUF.tusche && ultiUhr >= ABLAUF.tusche) { bruell(Math.hypot(p.x - k.x, p.z - k.z)); if (c.schlagbild) c.schlagbild(); } if (ultiUhr < ABLAUF.kopf) return;
    if (gefecht.physik) for (const q of gefecht.physik.dinge) { if (gerueckt.has(q) || q.weg || q.masse > 30 || q.art === 'fass' || Math.hypot(q.x - p.x, q.z - p.z) > 4.2 || Math.abs(q.y - p.y) > 5) continue; gerueckt.add(q); gefecht.physik.stupse(q, drache.d.x * 2.6, 1.3, drache.d.z * 2.6, drache.d.z * 5, 0, -drache.d.x * 5); }
    if (gefecht.bruch) for (const o of gefecht.bruch.liste) if (o.art === 'schaufenster' && o.stufe === 0 && !gerueckt.has(o) && Math.hypot(o.x - p.x, o.z - p.z) < 6) { gerueckt.add(o); gefecht.bruch.treffe(o.id, o.A.leben * 0.11, 'schuss', { x: drache.d.x, y: 0, z: drache.d.z }); }
    if (wasser(p.x, p.z) && p.y < 7 && Math.random() < dt * 40) { _p.set(p.x + (Math.random() - 0.5) * 3, Math.max(0.1, p.y - 2.2), p.z + (Math.random() - 0.5) * 3); schuss.funkenWurf(_p, { x: 0, y: 1, z: 0 }, 8, [0.62, 0.86, 0.95], 8); }
  }
  const flatternSpaet = (bei) => stoss(0.07, 900 + Math.random() * 900, 0.13, 'bandpass', 0.9, { bei });
  function drachenSchritt(dt) {
    if (!drache.an) return; const D = ORI.drache; blick(); const a = gefecht.abfrage(_o, _d, 60), l = Math.max(5, Math.min(a.t, 55)); _q.copy(_o).addScaledVector(_d, l);
    const aus = drache.schritt(dt, _q, raum.grund(drache.p.x, drache.p.z) + 1.7);
    if ((bissUhr -= dt) <= 0) { bissUhr += 0.1; let n = 0, tot = false; for (const g of lebt()) { const w = drache.biss(g, 0.1); if (w <= 0) continue; n++; if (schneide(g, w, drache.d, { falte: false, kraft: 1.4 })) tot = true; else if (Math.random() < 0.3) linie(g); if (Math.random() < 0.4) bild.fetzen(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), 2); } if (n) melde(tot); }
    if (Math.random() < dt * 9) flatternSpaet(0); if (Math.hypot(drache.p.x - k.x, drache.p.z - k.z) < 6) beben(dt * 1.2, 0.35);
    if (aus) endeDrache(true); else drachenSpuren(dt);
  }
  function endeDrache(knall) {
    if (!drache.an) return; const p = drache.p; drache.an = false; bild.endeDrache(drache); if (!knall) return; const t = gefecht.wucht(p.x, p.y, p.z, ORI.drache.knallR, ORI.drache.knall, 10, 3); heldenbild.ring(p.x, p.z, ORI.drache.knallR, PAPIER, 0.6, 0.14, p.y - 1); klang.explosion(Math.hypot(p.x - k.x, p.z - k.z), 1); beben(0.6); knister(12, 0.4); folge([[880, 0, 0.3], [659, 200, 0.4], [440, 420, 0.9]], 'sine', 0.12); if (t.length) melde(t.some((g) => g.leben <= 0));
  }

  // ---------- Auswahl: E tippen faltet, E halten wählt, 1 bis 3 wählen direkt
  function waehle(f) { if (f && f !== form) { form = f; knister(2, 0.12); ton('triangle', 660, 700, 0.05, 0.07); } }
  bild.klick = (f) => { klick = f; };
  const radbremse = new Radbremse();
  function auswahl(dt, darf) {
    const kraft = eingabe.war('kraft'), haelt = eingabe.haeltKraft(), jetzt = ['Digit1', 'Digit2', 'Digit3'].filter((t) => eingabe.tasten.has(t)).join(); eingabe.war('waffe1'); eingabe.war('waffe2'); const rad = radbremse.schritt(dt, eingabe.war('waffeRad'));
    if (!darf) { kraftUhr = -1; offen = false; tasten = jetzt; eingabe.zoomF = 1; return; }
    if (klick) { waehle(klick); klick = null; if (handy) { offen = false; kraftUhr = -1; falteForm(); return; } }
    if (jetzt && jetzt !== tasten) { waehle(FORMEN[+jetzt.split(',').pop().slice(5) - 1]); if (!offen) anzeige.hinweis(NAMEN[form][0], 0.8); } tasten = jetzt;
    if (rad) waehle(FORMEN[(FORMEN.indexOf(form) + 1) % 3]);
    if (kraft && kraftUhr < 0) { kraftUhr = 0; eingabe.mx = 0; }
    if (offen && handy && !haelt) { if (kraft) { offen = false; kraftUhr = -1; } return; }
    if (kraftUhr >= 0) {
      kraftUhr += dt; if (!offen && haelt && kraftUhr > ORI.formen.halten) { offen = true; eingabe.mx = 0; }
      if (offen) { eingabe.zoomF = 0.06; if (Math.abs(eingabe.mx) > 70) { const i = klemm(FORMEN.indexOf(form) + Math.sign(eingabe.mx), 0, 2); eingabe.mx = 0; waehle(FORMEN[i]); } }
      if (!haelt && !(offen && handy)) { if (!offen) falteForm(); offen = false; kraftUhr = -1; eingabe.zoomF = 1; }
    }
  }

  function raeume() {
    if (klein) { flug.an = gleitet = false; spieler.koerper(T.koerper); klein = false; } flug.neu(false); klingen.neu(false); kraniche = []; junge = []; fuchs = kroete = null; gefecht.lockt = null; if (drache.an) endeDrache(false); drache.neu(false); falten.neu(); flach.clear(); zeigt.clear(); eingabe.zoomF = 1; offen = false; kraftUhr = -1; bild.raeume();
  }
  return {
    nahkampf: false, mag, falten, klingen, flug, drache, ansicht: bild, get kraniche() { return kraniche; }, get junge() { return junge; }, get fuchs() { return fuchs; }, get kroete() { return kroete; }, get form() { return form; }, set form(f) { form = f; }, get gleitet() { return gleitet; }, flach, zeigt,
    neu(ganz) { raeume(); mag.neu(); klingen.neu(true); flug.neu(true); drache.neu(ganz); formKuehl = nahUhr = ruftUhr = 0; summe = S().schadenSumme || 0; warBereit = drache.bereit; held.schirm = schirm; bild.zeige(true); if (ganz) { sprache = -99; sprich('A single sheet is enough.'); } },
    aufraeumen(grund) { eingabe.zoomF = 1; if (grund === 'pause') return; raeume(); if (grund === 'wechsel') { held.schirm = null; bild.zeige(false); } },
    bewege(dt, vor, seit, extra) { if (!flug.an && !gleitet) return false; if (eingabe.war('sprung')) { lande(); k.vy = 6; k.boden = false; return false; } fliege(dt, extra); return true; },
    ereignis(e) {
      if (e.typ !== 'tot') return; const g = e.g; if (ORI.karte.endlos && ++gefallen % ORI.jung.je === 0 && junge.length < ORI.jung.hoechstens) { junge.push(new Jungdrache({ x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z })); bild.fetzen(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), 16); folge([[880, 0, 0.1], [1320, 80, 0.16]], 'triangle', 0.12); } if (drache.summe.get(g) && (drache.an || bild.drachenEnde > 0)) bild.kranichwolke(_p.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), g.boss ? 14 : 5); else if (g.a.aegis || g.boss) bild.fetzen(_p.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), 5);
      if (g.typ === 'goliath' || g.art === 'goliath') { sprache = -99; sprich('Even steel has its weak points.'); }
    },
    schritt(dt, darf) {
      zeit += dt; nahUhr -= dt; ruftUhr -= dt; formKuehl = Math.max(0, formKuehl - dt);
      const um = eingabe.war('umschalt') | eingabe.war('ausweichen'), rechts = eingabe.war('rechts'), nah = eingabe.war('nahkampf'), sup = eingabe.war('super'), lade = eingabe.war('nachladen'), luft = flug.an || gleitet;
      const s = S().schadenSumme || 0; if (s > summe) drache.lade(s - summe); summe = s; if (drache.bereit && !warBereit) { klang.superBereit(); anzeige.hinweis(handy ? 'SENBAZURU – ready' : 'Q: SENBAZURU', 2.4); } warBereit = drache.bereit;
      auswahl(dt, darf && !luft && !drache.an);
      if (darf) {
        if (sup && !drache.an) ulti();
        if (um) { if (luft) lande(); else starte(); }
        if (!flug.an && !gleitet) { if (rechts) rufe(); if (nah && nahUhr <= 0 && !drache.an) schlag(); }
      } else if (luft) lande();
      if (flug.schritt(dt) && flug.an) { const u = raum.strahl(k.x, k.y + 0.2, k.z, 0, -1, 0, 1.6, gefecht.extra); if (!u && !k.boden && (eingabe.tasten.has('ShiftLeft') || eingabe.tasten.has('ShiftRight'))) { flug.lande(); gleitet = true; anzeige.hinweis('Gliding – let go of Shift to land', 1.2); } else lande(); }
      if (gleitet && !(eingabe.tasten.has('ShiftLeft') || eingabe.tasten.has('ShiftRight'))) lande(); if (klein) wachse();
      spieler.ruhig = !!(darf && (eingabe.feuer || mag.laedt > 0)) && !luft;
      for (const e of mag.schritt(dt, { feuer: darf && eingabe.feuer && !offen && !luft && !drache.an && nahUhr < ORI.faecher.pause - 0.35, nachladen: darf && lade })) {
        if (e === 'schuss') wirf(); else if (e === 'laden') { bild.pose('offen', 1.1); stoss(0.16, 1400, 0.3, 'bandpass', 1, { bis: 4200 }); knister(8, 0.2, 0.35); if (Math.random() < 0.35) sprich('Patience.', 25); } else { ton('triangle', 990, 1320, 0.09, 0.08); stoss(0.05, 3600, 0.24, 'bandpass', 2); }
      }
      flugKlingen(dt); klingen.schritt(dt); heim(dt); sturm(dt); falten.schritt(dt); kranichSchritt(dt); jungSchritt(dt); fuchsSchritt(dt); kroeteSchritt(dt); drachenSchritt(dt);
      for (const L of [flach, zeigt]) for (const [g, t] of L) if (t - dt <= 0 || g.leben <= 0) L.delete(g); else L.set(g, t - dt);
    },
    bild(dt) {
      blick(); const a = gefecht.anvisiert(_o, _d, 90, 0.03);
      bild.schritt(dt, { kamera, spieler, raum, extra: gefecht.extra, mag, falten, klingen, flug, gleitet, drache, junge, kraniche, fuchs, kroete, flach, zeigt, bilder: gefecht.bild.bilder, gegner: S().gegner, rueckruf: ruftUhr, offen, form, formKuehl, blickG: a && a.g, faltet: kraftUhr >= 0, ego: c.wahl && c.wahl('flugsicht') === 'ego', wasser, baeume: drache.an ? alleBaeume() : null });
      if (bild.ulti.sturm > 0) WIND.value += dt * 3.5 * bild.ulti.sturm;   // Markisen und Laub flattern im Fahrtwind
    },
    anzeige() {
      const luft = flug.an || gleitet;
      return {
        munition: { zahl: mag.zahl, max: ORI.klinge.groesse, knapp: mag.zahl <= 5, balken: mag.fortschritt },
        chips: [{ a: klingen.kuehl > 0 ? 1 - klingen.kuehl / ORI.rueck.abklingen : 1, an: ruftUhr > 0, n: klingen.draussen || undefined }, { a: flug.an ? flug.rest / ORI.flug.dauer : 1 - flug.kuehl / ORI.flug.abklingen, an: luft }, { a: 1 - formKuehl / ORI.formen.abklingen, an: kraftUhr >= 0 || !!fuchs || !!kroete || !!kraniche.length }],
        ulti: { voll: drache.voll, bereit: drache.bereit, aktiv: drache.an ? drache.rest / ORI.drache.dauer : 0 }, spalt: 11 + Math.min(6, spieler.tempo * 0.45), laedt: mag.fortschritt,
      };
    },
  };
}
