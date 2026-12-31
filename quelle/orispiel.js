// Ori im Spiel: verbindet die Regeln (ori.js) mit Eingabe, Gefecht, Ton und Bild (oribild.js). Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { oriKlang } from './oriklang.js';
import { ORI, Magazin, Falten, Klingen, Flieger, Drache, faltZiele, kranichZiel, streift, Jungdrache, Sen } from './ori.js';
import { Oribild } from './oribild.js';
import { TRIO } from './heldenkonfig.js';
import { GRENZE } from './plan.js';
import { KARTE, land } from './stadtplan.js';
import { WIND } from './material.js';
import { ABLAUF } from './oriulti.js';

const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _q = V(), _n = V();
const GOLD = [1, 0.74, 0.28], PAPIER = [1, 0.96, 0.86];
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function baueOri(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, k = spieler.k, T = TRIO.ori;
  const mag = new Magazin(), falten = new Falten(), klingen = new Klingen(), flug = new Flieger(), drache = new Drache();
  const bild = new Oribild({ schuss, scene, modelle: c.modelle.ori ? c.modelle.ori() : {}, handy, viele: c.viele || (() => 0.55) });
  if (c.modelle.oriHand) c.modelle.oriHand().then((m) => bild.haende(m && (m.ori_hand || Object.values(m)[0]))).catch((e) => console.warn('ori_hand', e));
  gefecht.bild.falte = (g, o) => bild.an && bild.falz.besiegt(g, o);   // wen Ori besiegt, der faltet sich zusammen
  const S = () => gefecht.schlacht;
  let faltKuehl = 0, planUhr = 0, zeit = 0, gleitet = false, klein = false, kraniche = [], ruftUhr = 0, bissUhr = 0, summe = 0, warBereit = false, rufVoll = 0, flogVoll = false, falzNr = 0;
  let sprache = -99, wirft = false; const imFalten = new Map();   // Gegner → Sekunden, seit er gefaltet wird
  const beben = (v, max = 1.2) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const ton = (...a) => { if (klang.ctx) klang._ton(...a); }, stoss = (...a) => { if (klang.ctx) klang._stoss(...a); }, folge = (...a) => { if (klang.ctx) klang._folge(...a); };
  const papier = oriKlang(klang);
  const blick = () => { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); };
  const sprich = (t, pause = 14) => { if (zeit - sprache < pause) return; sprache = zeit; anzeige.funk({ name: 'ORI', farbe: '#e8483a' }, t); };
  const hand = (ziel) => ziel.set(k.x - Math.sin(spieler.gier) * 0.3, spieler.augeY - 0.28, k.z - Math.cos(spieler.gier) * 0.3);
  const lebt = () => S().gegner.filter((g) => g.leben > 0 && !g.friedlich);
  const melde = (tot, kopf = false) => { anzeige.treffer(kopf, tot); klang.marker(tot, kopf); };

  // Schaden an einem Roboter samt Faltlinie. d: Flugrichtung (Schildträger decken nur, was von vorn kommt)
  function schneide(g, w, d, { falte = true, kraft = 1.2 } = {}) {
    bild.trifft(g);
    S().treffe(g, w, false, false, 1, { x: d.x * kraft, z: d.z * kraft }, null, { x: d.x, z: d.z }); if (falte) linie(g); return g.leben <= 0;
  }
  function linie(g) { bild.trifft(g); if (g.leben <= 0) return; const v = falten.stand(g); falten.treffer(g); const n = falten.stand(g); if (n > v) { papier.knick(n); if (n === 3) bild.blitz(g); } }

  // ---------- PAPER CUT
  function wirf() {
    blick(); gefecht.zielhilfe(_o, _d); const q = klingen.wirf(_o, _d); bild.wirf(q); spieler.fovKick = 0.6;
    if (klang.ctx) klang.letzterSchuss = klang.ctx.currentTime; papier.wurf(); ton('sine', 1500, 620, 0.07, 0.07);
  }
  function flugKlingen(dt) {
    const K = ORI.klinge;
    for (const q of [...klingen.liste]) {
      if (q.zustand !== 'fliegt') continue;
      const weg = K.tempo * dt; _p.set(q.x, q.y, q.z); _n.set(q.dx, q.dy, q.dz); const a = gefecht.abfrage(_p, _n, weg + 0.02);
      if (a.art === 'welt' && !a.normale && a.t >= weg) { q.x += q.dx * weg; q.y += q.dy * weg; q.z += q.dz * weg; if ((q.weg += weg) > K.weit) klingen.weg(q); continue; }
      const g = a.robot && a.robot.g;
      const t = gefecht.wirke(_p, _n, a, (w, r) => K.schaden * (r && (r.kopf || r.kern) ? K.kopf : 1), { stoss: 0.9, farbe: PAPIER, wucht: 1 });
      if (g) { melde(t.tot, a.robot.kopf || a.robot.kern); linie(g); stoss(0.05, 1500, 0.24, 'bandpass', 2.5); bild.fetzen(t.punkt, 3); if (t.tot) { c.halt(0.02); bild.fetzen(t.punkt, 9); klingen.steckt(q, t.punkt); } else klingen.steckt(q, _q.copy(t.punkt).addScaledVector(_n, 0.04), g); }
      else if (a.art === 'schiff' || a.art === 'lose') klingen.weg(q);
      else { klingen.steckt(q, _q.copy(t.punkt).addScaledVector(_n, -0.06)); schuss.funkenWurf(t.punkt, t.normale || _n.clone().negate(), 2, PAPIER, 3); stoss(0.03, 2100, 0.1, 'bandpass', 4); }
    }
  }
  // ---------- UNFOLD
  function rufe() {
    const n = klingen.rufe(); if (!n) { klang.leer(); anzeige.hinweis(klingen.kuehl > 0 ? `Unfold ready in ${Math.ceil(klingen.kuehl)} s` : 'No blades out there', 1); return; }
    ruftUhr = 0.7; rufVoll = 0; ton('sine', 300, 1100, 0.35, 0.09); papier.ruf();
  }
  function heim(dt) {
    hand(_q); const R = ORI.rueck;
    for (const q of [...klingen.liste]) {
      if (q.zustand !== 'zurueck' || (q.wart -= dt) > 0) continue;
      const x = _q.x - q.x, y = _q.y - q.y, z = _q.z - q.z, l = Math.hypot(x, y, z) || 1, s = Math.min(l, R.tempo * dt), a = { x: q.x, y: q.y, z: q.z }, d = { x: x / l, y: y / l, z: z / l }; q.dx = d.x; q.dy = d.y; q.dz = d.z; q.x += d.x * s; q.y += d.y * s; q.z += d.z * s; q.uhr += dt;
      for (const g of S().gegner) {
        if (g.leben <= 0 || g.friedlich || !(q.zog === g && !q.schon.has(g)) && streift(a, q, g.k, g.a.r + R.r, g.a.h) < 0 || !klingen.darf(q, g)) continue;
        const tot = schneide(g, R.schaden, d, { kraft: 1.6 }); _p.set(g.k.x, g.k.y + g.a.h * 0.55, g.k.z); bild.fetzen(_p, 3); schuss.funkenWurf(_p, _n.set(d.x, 0.3, d.z), 5, PAPIER, 6); melde(tot); stoss(0.05, 1900, 0.22, 'bandpass', 2);
      }
      if (l - s < 0.35 || q.uhr > 4) { if (ORI.karte.sturm) { q.zustand = 'kreist'; q.kreis = ORI.karte.sturm; q.bogen = q.id * 2.4; q.zuletzt = new Map(); } else klingen.weg(q); mag.dazu(1); rufVoll++; ton('triangle', 700 + rufVoll * 45, 720 + rufVoll * 45, 0.04, 0.05); }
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
  // Sen greift an, wer nahe kommt
  const sen = new Sen(), schulter = { x: 0, y: 0, z: 0 };
  function senSchritt(dt) {
    const w = spieler.gier, r = -0.34, v = 0.25; schulter.x = k.x + Math.cos(w) * r - Math.sin(w) * v; schulter.z = k.z - Math.sin(w) * r - Math.cos(w) * v; schulter.y = spieler.augeY - 0.12;
    const war = sen.da, g = sen.schritt(dt, schulter, lebt(), (q) => raum.sicht(k.x, spieler.augeY, k.z, q.k.x, q.k.y + q.a.h * 0.7, q.k.z, gefecht.extra), !flug.an && !gleitet && !drache.an);
    if (war && !sen.da) papier.wahl(); if (!g) return; const dx = g.k.x - k.x, dz = g.k.z - k.z, l = Math.hypot(dx, dz) || 1; const vor = S().schadenSumme || 0; melde(schneide(g, ORI.sen.schaden, { x: dx / l, y: 0, z: dz / l }, { kraft: 1.4 })); summe += (S().schadenSumme || 0) - vor;   // lädt den Drachen nicht: sonst bleibt an Ori alles gleich
    bild.fetzen(_p.set(sen.p.x, sen.p.y, sen.p.z), 7); papier.falte();
  }
  let junge = [], gefallen = 0;
  function jungSchritt(dt) {
    const J = ORI.jung;
    for (const D of [...junge]) {
      let z = null, w = 40; for (const g of lebt()) { const l = Math.hypot(g.k.x - D.p.x, g.k.y + g.a.h * 0.5 - D.p.y, g.k.z - D.p.z) + (junge.some((x) => x !== D && x.ziel === g) ? 12 : 0); if (l < w) { w = l; z = g; } } D.ziel = z;
      const aus = D.schritt(dt, z && { x: z.k.x, y: z.k.y + z.a.h * 0.55, z: z.k.z }, raum.grund(D.p.x, D.p.z) + 0.7);
      if (z && Math.hypot(z.k.x - D.p.x, z.k.z - D.p.z) < J.nah + z.a.r && Math.abs(z.k.y + z.a.h * 0.5 - D.p.y) < z.a.h && (D.biss = (D.biss || 0) - dt) <= 0) { D.biss = 0.2; melde(schneide(z, J.dps * 0.2, D.d, { kraft: 1 })); bild.fetzen(_p.set(D.p.x, D.p.y, D.p.z), 2); }
      if (aus) { junge.splice(junge.indexOf(D), 1); bild.fetzen(_p.set(D.p.x, D.p.y, D.p.z), 14); papier.zerfaellt(); }
    }
  }
  // ---------- PAPER PLANE
  const passt = (h, r) => raum.kopffrei({ ...k, r }, h, gefecht.extra);
  // erst die Handbewegung, dann der Flug
  function falteFlieger() { if (flug.an || planUhr > 0) return; if (flug.kuehl > 0) { klang.leer(); return; } planUhr = ORI.flug.falten; bild.falteHaende('flieger', ORI.flug.falten + 0.06); papier.wahl(); }
  function starte() {
    if (!flug.starte()) return;
    spieler.koerper(ORI.flug.koerper); klein = true; k.y += passt(1.9, 0.3) ? 0.95 : 0.35; spieler.augeY = k.y + ORI.flug.koerper.auge; k.boden = false; gleitet = false; bild.falte(true); papier.falte(); stoss(0.6, 500, 0.24, 'bandpass', 0.7, { bis: 1800 }); ton('sine', 260, 720, 0.3, 0.08); spieler.fovKick = 5;
  }
  function lande() {
    if (!flug.an && !gleitet) return; const w = spieler.gier, h = Math.hypot(spieler.vx, spieler.vz); if (flug.an) flug.lande(); gleitet = false; spieler.vx = -Math.sin(w) * Math.min(h, 10); spieler.vz = -Math.cos(w) * Math.min(h, 10); spieler.schwungUhr = 0.4; k.vy = Math.min(k.vy, 2.5); spieler._hoch = k.y;
    bild.falte(false); papier.entfalte(); ton('sine', 620, 260, 0.2, 0.07); wachse();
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
    for (const g of lebt()) if (!flug.schon.has(g) && streift({ ...alt, y: alt.y + 0.25 }, { x: k.x, y: k.y + 0.25, z: k.z }, g.k, g.a.r + 0.65, g.a.h) >= 0) { flug.schon.add(g); const tot = schneide(g, F.schaden, { x: -Math.sin(w), y: 0, z: -Math.cos(w) }, { kraft: 3 }); melde(tot); _p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z); bild.fetzen(_p, 12); schuss.funkenWurf(_p, _n.set(0, 1, 0), 16, GOLD, 8); stoss(0.14, 2400, 0.36, 'bandpass', 1.2, { bis: 700 }); c.halt(0.03); }
  }
  const schirm = (w) => (flug.an || gleitet ? w * ORI.flug.schutz : w);

  // ---------- FOLD: E faltet Gegner zu Kranichen, die auf andere Gegner fliegen
  function falteGegner() {
    if (faltKuehl > 0) { klang.leer(); anzeige.hinweis(`Fold ready in ${Math.ceil(faltKuehl)} s`, 1); return; }
    blick(); const { ziele, spaeter } = faltZiele(_o, _d, lebt().filter((g) => !imFalten.has(g)), (g) => raum.sicht(_o.x, _o.y, _o.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z, gefecht.extra));
    if (!ziele.length) { klang.leer(); anzeige.hinweis(spaeter ? 'Too big – almost beat it first' : 'Aim at an enemy to fold it', 1.2); return; }
    faltKuehl = ORI.falten.abklingen; bild.falteHaende('kranich', ORI.falten.dauer + 0.2); papier.kranichAusGegner(); ton('sine', 520, 180, 0.4, 0.1); for (const g of ziele) { imFalten.set(g, 0); S().betaeube(g, ORI.falten.dauer + 0.2); }
  }
  function faltSchritt(dt) {
    for (const [g, t] of imFalten) {
      if (g.leben <= 0) { imFalten.delete(g); continue; } S().betaeube(g, 0.2); g.k.vy = Math.max(g.k.vy, 0); if (t + dt < ORI.falten.dauer) { imFalten.set(g, t + dt); continue; }
      imFalten.delete(g); const y = g.k.y + g.a.h * 0.55, gross = klemm(g.a.h / 1.8, 0.7, 2); _p.set(g.k.x, y, g.k.z); g.leise = true; g.ruestung = g.schild = 0; for (let i = 0; i < 9 && g.leben > 0; i++) S().treffe(g, g.leben * 6 + 50, false, false, 3); if (g.leben > 0) { g.leise = false; continue; }
      bild.fetzen(_p, 16, 5); schuss.funkenWurf(_p, _n.set(0, 1, 0), 18, GOLD, 6); melde(true); folge([[784, 0, 0.08], [1175, 60, 0.1], [1568, 130, 0.22]], 'triangle', 0.13); papier.kraniche();
      for (let i = 0; i < ORI.kranich.je; i++) { const w = zeit * 3 + i * 2.6; kraniche.push({ x: _p.x, y, z: _p.z, vx: Math.cos(w) * 2.5, vy: 6.5, vz: Math.sin(w) * 2.5, ziel: null, uhr: 0, such: 0.3 + i * 0.08, nr: kraniche.length, gross: 1.1 * gross }); }
      if (flug.bereit()) { ton('sine', 620, 1240, 0.22, 0.08, { bei: 0.16 }); anzeige.hinweis('TAILWIND – Paper Plane is ready', 1.4); }
    }
  }
  function kranichSchritt(dt) {
    const K = ORI.kranich, L = lebt();
    for (const q of [...kraniche]) {
      q.uhr += dt; q.such -= dt; if (q.ziel && (q.ziel.leben <= 0 || imFalten.has(q.ziel))) q.ziel = null;
      if (q.such <= 0 && !q.ziel) { q.such = 0.25; const andere = new Set(kraniche.filter((x) => x !== q && x.ziel).map((x) => x.ziel)); q.ziel = kranichZiel(q, L.filter((g) => !imFalten.has(g) && !(q.war && q.war.has(g))), (g) => raum.sicht(q.x, q.y, q.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z, gefecht.extra), andere); }
      const g = q.ziel; if (g) _q.set(g.k.x, g.k.y + g.a.h * 0.62, g.k.z); else _q.set(k.x + Math.cos(zeit * 1.1 + q.nr * 2.1) * 3.4, spieler.augeY + 0.9 + Math.sin(zeit * 2 + q.nr) * 0.2, k.z + Math.sin(zeit * 1.1 + q.nr * 2.1) * 3.4);   // kein Gegner da: er wartet über Ori
      const x = _q.x - q.x, y = _q.y - q.y, z = _q.z - q.z, l = Math.hypot(x, y, z) || 1;
      if (g && l < g.a.r + 0.55) {
        const d = { x: x / l, y: 0, z: z / l }; let tot = schneide(g, K.schaden, d, { kraft: 3 }); if (K.radius) for (const h of L) if (h !== g && Math.hypot(h.k.x - g.k.x, h.k.y - g.k.y, h.k.z - g.k.z) < K.radius + h.a.r) tot = schneide(h, K.schaden * 0.6, d, { kraft: 2 }) || tot; melde(tot); bild.fetzen(_p.set(q.x, q.y, q.z), 18, 7); schuss.funkenWurf(_p, _n.set(-d.x, 0.5, -d.z), 14, PAPIER, 7); papier.klappt(); stoss(0.1, 1900, 0.4, 'bandpass', 1.2, { bis: 500 });
        if (((q.war = q.war || new Set()).add(g)).size <= ORI.karte.brieftaube) { q.ziel = null; q.such = 0; q.uhr = 0.5; q.vy = 6; continue; } kraniche.splice(kraniche.indexOf(q), 1); continue;
      }
      if (q.uhr > K.dauer) { bild.fetzen(_p.set(q.x, q.y, q.z), 9); kraniche.splice(kraniche.indexOf(q), 1); continue; }
      const steigt = q.uhr < 0.4, v = g && !steigt ? K.tempo : Math.min(8, 1.5 + l * 3), f = 1 - Math.exp(-(g ? (steigt ? 1.5 : 6 + q.uhr * 2) : 4) * dt), hoch = g && l > 5 ? 2.5 : 0; q.vx += (x / l * v - q.vx) * f; q.vy += (y / l * v + hoch - q.vy) * f; q.vz += (z / l * v - q.vz) * f; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    }
  }

  // ---------- SENBAZURU
  function ulti() {
    if (!drache.bereit) { klang.leer(); return; } if (flug.an || gleitet) lande(); blick(); hand(_q); _q.addScaledVector(_d, 1.2); _q.y += 1.4; drache.starte(_q, _d); bissUhr = 0; bild.falteHaende('drache', ABLAUF.tusche); bild.beginneDrache(k, spieler.gier); ultiUhr = 0; gerueckt.clear(); klang.ducke('ulti', ABLAUF.kopf); sprache = -99; sprich('A thousand wishes. One hope.');
    klang.superkraft(); folge([[220, 0, 0.5], [330, 160, 0.5], [440, 320, 0.6], [659, 520, 1.1]], 'sine', 0.16); papier.drache(); stoss(1.4, 300, 0.35, 'bandpass', 0.6, { bis: 1700 }); beben(0.35); spieler.fovKick = 7; if (c.zeitlupe) c.zeitlupe(0.35);
  }
  // nur Bild und Ton: Brüllen und Standbild nach dem Zeitplan, Dinge am Weg. Kein Schaden, keine Regel hängt daran
  let ultiUhr = 0; const gerueckt = new Set(), wasser = (x, z) => (KARTE.gross ? !land(x, z) : x > 57); let baeume = null;
  const alleBaeume = () => { if (!baeume) { baeume = new Set(); for (const L of raum.gitter.values()) for (const b of L) if (b.baum) baeume.add(b); baeume = [...baeume].map((b) => ({ x: (b.x0 + b.x1) / 2, y: b.y0, z: (b.z0 + b.z1) / 2 })); } return baeume; };
  function bruell(weit) { const l = klemm(1.15 - weit / 70); if (!klang.ctx || l <= 0) return; ton('sawtooth', 92, 38, 1.1, 0.24 * l); ton('sawtooth', 97, 41, 1.0, 0.18 * l); stoss(1.05, 260, 0.6 * l, 'bandpass', 0.7, { bis: 900 }); stoss(0.8, 2600, 0.22 * l, 'highpass', 0.4, { bei: 0.06 }); papier.blaetter(12, 0.9, 0.2 * l); }
  function drachenSpuren(dt) {
    const alt = ultiUhr, p = drache.p; ultiUhr += dt; if (alt < ABLAUF.tusche && ultiUhr >= ABLAUF.tusche) { bruell(Math.hypot(p.x - k.x, p.z - k.z)); if (c.schlagbild) c.schlagbild(); } if (ultiUhr < ABLAUF.kopf) return;
    if (gefecht.physik) for (const q of gefecht.physik.dinge) { if (gerueckt.has(q) || q.weg || q.masse > 30 || q.art === 'fass' || Math.hypot(q.x - p.x, q.z - p.z) > 4.2 || Math.abs(q.y - p.y) > 5) continue; gerueckt.add(q); gefecht.physik.stupse(q, drache.d.x * 2.6, 1.3, drache.d.z * 2.6, drache.d.z * 5, 0, -drache.d.x * 5); }
    if (gefecht.bruch) for (const o of gefecht.bruch.liste) if (o.art === 'schaufenster' && o.stufe === 0 && !gerueckt.has(o) && Math.hypot(o.x - p.x, o.z - p.z) < 6) { gerueckt.add(o); gefecht.bruch.treffe(o.id, o.A.leben * 0.11, 'schuss', { x: drache.d.x, y: 0, z: drache.d.z }); }
    if (wasser(p.x, p.z) && p.y < 7 && Math.random() < dt * 40) { _p.set(p.x + (Math.random() - 0.5) * 3, Math.max(0.1, p.y - 2.2), p.z + (Math.random() - 0.5) * 3); schuss.funkenWurf(_p, { x: 0, y: 1, z: 0 }, 8, [0.62, 0.86, 0.95], 8); }
  }
  function drachenSchritt(dt) {
    if (!drache.an) return; const D = ORI.drache; blick(); const a = gefecht.abfrage(_o, _d, 60), l = Math.max(5, Math.min(a.t, 55)); _q.copy(_o).addScaledVector(_d, l);
    const aus = drache.schritt(dt, _q, raum.grund(drache.p.x, drache.p.z) + 1.7);
    if ((bissUhr -= dt) <= 0) { bissUhr += 0.1; let n = 0, tot = false; for (const g of lebt()) { const w = drache.biss(g, 0.1); if (w <= 0) continue; n++; if (schneide(g, w, drache.d, { falte: false, kraft: 1.4 })) tot = true; else linie(g); if (Math.random() < 0.4) bild.fetzen(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), 2); } if (n) melde(tot); }
    if (Math.random() < dt * 8) papier.blaetter(6, 0.2); if (Math.hypot(drache.p.x - k.x, drache.p.z - k.z) < 6) beben(dt * 1.2, 0.35);
    if (aus) endeDrache(true); else drachenSpuren(dt);
  }
  function endeDrache(knall) {
    if (!drache.an) return; const p = drache.p; drache.an = false; bild.endeDrache(drache); if (!knall) return; const t = gefecht.wucht(p.x, p.y, p.z, ORI.drache.knallR, ORI.drache.knall, 10, 3); heldenbild.ring(p.x, p.z, ORI.drache.knallR, PAPIER, 0.6, 0.14, p.y - 1); klang.explosion(Math.hypot(p.x - k.x, p.z - k.z), 1); beben(0.6); papier.klappt(); papier.blaetter(40, 1.2, 0.18); folge([[880, 0, 0.3], [659, 200, 0.4], [440, 420, 0.9]], 'sine', 0.12); if (t.length) melde(t.some((g) => g.leben <= 0));
  }

  function raeume() {
    if (klein) { flug.an = gleitet = false; spieler.koerper(T.koerper); klein = false; } flug.neu(false); klingen.neu(false); kraniche = []; junge = []; sen.neu(); imFalten.clear(); planUhr = 0; if (drache.an) endeDrache(false); drache.neu(false); falten.neu(); bild.raeume();
  }
  return {
    nahkampf: false, mag, falten, klingen, flug, drache, sen, ansicht: bild, get kraniche() { return kraniche; }, get junge() { return junge; }, get gleitet() { return gleitet; }, imFalten, get faltKuehl() { return faltKuehl; }, set faltKuehl(v) { faltKuehl = v; },
    neu(ganz) { raeume(); mag.neu(); klingen.neu(true); flug.neu(true); drache.neu(ganz); faltKuehl = ruftUhr = 0; summe = S().schadenSumme || 0; warBereit = drache.bereit; held.schirm = schirm; bild.zeige(true); if (ganz) { sprache = -99; sprich('A single sheet is enough.'); } },
    aufraeumen(grund) { if (grund === 'pause') return; raeume(); if (grund === 'wechsel') { held.schirm = null; bild.zeige(false); } },
    bewege(dt, vor, seit, extra) { if (!flug.an && !gleitet) { if (wirft && !k.boden && k.vy < -ORI.feder) { k.vy = -ORI.feder; spieler._hoch = k.y; } return false; } if (eingabe.war('sprung')) { lande(); k.vy = 6; k.boden = false; return false; } fliege(dt, extra); return true; },
    ereignis(e) {
      if (e.typ === 'treffer') bild.sen.schreck(); if (e.typ !== 'tot') return; const g = e.g; if (ORI.karte.endlos && ++gefallen % ORI.jung.je === 0 && junge.length < ORI.jung.hoechstens) { junge.push(new Jungdrache({ x: g.k.x, y: g.k.y + g.a.h * 0.6, z: g.k.z })); bild.fetzen(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), 16); folge([[880, 0, 0.1], [1320, 80, 0.16]], 'triangle', 0.12); } if (drache.summe.get(g) && (drache.an || bild.drachenEnde > 0)) bild.kranichwolke(_p.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), g.boss ? 14 : 5); else if (g.a.aegis || g.boss) bild.fetzen(_p.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), 5);
      if (g.typ === 'goliath' || g.art === 'goliath') { sprache = -99; sprich('Even steel has its weak points.'); }
    },
    schritt(dt, darf) {
      zeit += dt; if (flogVoll && flug.kuehl <= 0) papier.wahl(); flogVoll = flug.kuehl > 0;   // the plane on the back of the hand is folded: one soft crease
      ruftUhr -= dt; faltKuehl = Math.max(0, faltKuehl - dt);
      const um = eingabe.war('umschalt') | eingabe.war('ausweichen'), rechts = eingabe.war('rechts'), kraft = eingabe.war('kraft'), sup = eingabe.war('super'), lade = eingabe.war('nachladen'), luft = flug.an || gleitet;
      const s = S().schadenSumme || 0; if (s > summe) drache.lade(s - summe); summe = s; if (drache.bereit && !warBereit) { klang.superBereit(); papier.blaetter(10, 0.5, 0.2); anzeige.hinweis(handy ? 'SENBAZURU – ready' : 'Q: SENBAZURU', 2.4); } warBereit = drache.bereit;
      eingabe.war('nahkampf'); eingabe.war('waffe1'); eingabe.war('waffe2'); eingabe.war('waffeRad');
      if (darf) {
        if (sup && !drache.an) ulti();
        if (um) { if (luft) lande(); else falteFlieger(); }
        if (!flug.an && !gleitet) { if (rechts) rufe(); if (kraft && !drache.an) falteGegner(); }
      } else if (luft) lande();
      if (planUhr > 0 && (planUhr -= dt) <= 0 && darf) starte();
      if (flug.schritt(dt) && flug.an) { const u = raum.strahl(k.x, k.y + 0.2, k.z, 0, -1, 0, 1.6, gefecht.extra); if (!u && !k.boden && (eingabe.tasten.has('ShiftLeft') || eingabe.tasten.has('ShiftRight'))) { flug.lande(); gleitet = true; anzeige.hinweis('Gliding – let go of Shift to land', 1.2); } else lande(); }
      if (gleitet && !(eingabe.tasten.has('ShiftLeft') || eingabe.tasten.has('ShiftRight'))) lande(); if (klein) wachse();
      spieler.ruhig = !!(darf && (eingabe.feuer || mag.laedt > 0)) && !luft;
      wirft = !!(darf && eingabe.feuer && !luft && !drache.an && mag.zahl > 0 && mag.laedt <= 0);
      for (const e of mag.schritt(dt, { feuer: darf && eingabe.feuer && !luft && !drache.an && planUhr <= 0 && !imFalten.size, nachladen: darf && lade })) {
        if (e === 'schuss') wirf(); else if (e === 'laden') { papier.nachladen(); if (Math.random() < 0.35) sprich('Patience.', 25); } else { ton('triangle', 990, 1320, 0.09, 0.08); stoss(0.05, 3600, 0.24, 'bandpass', 2); }
      }
      flugKlingen(dt); klingen.schritt(dt); heim(dt); sturm(dt); falten.schritt(dt); faltSchritt(dt); kranichSchritt(dt); jungSchritt(dt); senSchritt(dt); drachenSchritt(dt);
    },
    bild(dt) {
      blick(); const a = gefecht.anvisiert(_o, _d, 90, 0.03);
      bild.schritt(dt, { kamera, spieler, raum, extra: gefecht.extra, mag, falten, klingen, flug, faltE: 1 - faltKuehl / ORI.falten.abklingen, gleitet, drache, junge, sen, kraniche, imFalten, bilder: gefecht.bild.bilder, gegner: S().gegner, rueckruf: ruftUhr, feuer: wirft, blickG: a && a.g, ego: c.wahl && c.wahl('flugsicht') === 'ego', wasser, baeume: drache.an ? alleBaeume() : null });
      if (bild.H.falzNr !== falzNr) { falzNr = bild.H.falzNr; if (falzNr > 0 && falzNr < 8) papier.knick(1 + falzNr % 3); }   // Q: every fold of the dragon snaps
      if (bild.ulti.sturm > 0) WIND.value += dt * 3.5 * bild.ulti.sturm;   // Markisen und Laub flattern im Fahrtwind
    },
    anzeige() {
      const luft = flug.an || gleitet;
      return {
        munition: { zahl: mag.zahl, max: ORI.klinge.groesse, knapp: mag.zahl <= 5, balken: mag.fortschritt },
        chips: [{ a: klingen.kuehl > 0 ? 1 - klingen.kuehl / ORI.rueck.abklingen : 1, an: ruftUhr > 0, n: klingen.draussen || undefined }, { a: flug.an ? flug.rest / ORI.flug.dauer : 1 - flug.kuehl / ORI.flug.abklingen, an: luft }, { a: 1 - faltKuehl / ORI.falten.abklingen, an: imFalten.size > 0 || !!kraniche.length }],
        ulti: { voll: drache.voll, bereit: drache.bereit, aktiv: drache.an ? drache.rest / ORI.drache.dauer : 0 }, spalt: 11 + Math.min(6, spieler.tempo * 0.45), laedt: mag.fortschritt,
      };
    },
  };
}
