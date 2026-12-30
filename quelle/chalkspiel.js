// Chalk im Spiel: verbindet die Regeln (chalk.js, chalkzeichen.js) mit Eingabe, Gefecht, Ton und Bild. Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { clone as klone } from 'three/addons/utils/SkeletonUtils.js';
import { CHALK, ARTEN_C, Scribbler, Nass, Leinwand, Probe, absprung, wandDrehung, inWand, aufbau } from './chalk.js';
import { erkenne, weglaenge, ERKENNUNG } from './chalkzeichen.js';
import { Surf } from './chalksurf.js';
import { seite } from './patchhaft.js';
import { trifftKuppel } from './patch.js';
import { GRENZE } from './plan.js';
import { schraegerKasten } from './kollision.js';
import { Chalkbild } from './chalkbild.js';
import { Doodle, DOODLE } from './doodle.js';

const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _q = V(), _n = V(), OBEN = new THREE.Vector3(0, 1, 0), B = CHALK.bau;
export const FARBEN = [[0.18, 0.84, 0.78], [1, 0.37, 0.66], [1, 0.79, 0.19]];   // Türkis, Pink, Sonnengelb
const WEISS = [0.95, 0.93, 0.86], klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function baueChalk(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, k = spieler.k;
  const blatt = new Leinwand(), waffe = new Scribbler(blatt), nass = new Nass(), surf = new Surf(), probe = new Probe();
  const bild = new Chalkbild({ schuss, scene, handy });
  let geholt = false; const hole = () => { if (geholt) return; geholt = true; for (const [n, tu] of [['chalk_ego', (t) => bild.ego.setze(t)], ['chalk_doodle', (t) => { const w = Object.values(t)[0], rein = klone(w); rein.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); }); bild.kleinTeile = () => ({ w: rein }); bild.doodleBild.setze(t); }]]) c.modelle.bemalt(n).then(tu).catch((e) => { geholt = false; console.warn(n, e); }); };   // die gemalten Modelle laden erst, wenn jemand Chalk spielt
  const S = () => gefecht.schlacht;
  let schuesse = [], farbNr = 0, malt = null, nahUhr = 0, radUhr = 0, wischt = 0, spur = [], spurOrt = null, erklaert = {}, spruch = 0, klebt = new Set();
  const beben = (v, max = 1.2) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const ton = (...a) => { if (klang.ctx) klang._ton(...a); }, stoss = (...a) => { if (klang.ctx) klang._stoss(...a); };
  const kratzen = (an, laut = 0) => { if (klang.ctx) klang._dauer('chalkKreide', 3100, 1.6, 0.16 * laut, an && laut > 0.02, 'bandpass', 0.03); };
  const blick = () => { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); };
  const sprich = (t) => { if (spruch > 0) return; spruch = 9; anzeige.funk({ name: 'CHALK', farbe: '#2fd6c8' }, t); };
  const weitWeg = (p) => Math.hypot(p.x - k.x, p.z - k.z);

  // ---------- Scribbler: echte Farbkugeln mit 85 m/s
  function schiesse() {
    blick(); gefecht.zielhilfe(_o, _d); const s = 0.003 + Math.min(0.01, spieler.tempo * 0.001); _d.x += (Math.random() - 0.5) * s; _d.y += (Math.random() - 0.5) * s; _d.z += (Math.random() - 0.5) * s; _d.normalize();
    farbNr = (farbNr + 1) % 3; const F = { p: _o.clone(), d: _d.clone(), t: 0, farbe: farbNr, ab: V() }; bild.muendung(kamera, F.ab).sub(_o); schuesse.push(F); if (schuesse.length > 24) schuesse.shift();
    bild.kick = 1; schuss.stoss(0.5); if (klang.ctx) klang.wumms(0.6, 1.15); stoss(0.07, 2300 + farbNr * 350, 0.28, 'bandpass', 1.1); ton('sine', 420 + farbNr * 60, 170, 0.07, 0.14);
  }
  const schaden = (w, r) => CHALK.scribbler.schaden * (r && (r.kopf || r.kern) ? CHALK.scribbler.kopf / (r.kopf && r.g.a.kopf > 0 ? r.g.a.kopf : 1) : 1);
  function fliege(dt) {
    for (let i = schuesse.length - 1; i >= 0; i--) {
      const s = schuesse[i], weg = CHALK.scribbler.tempo * dt; s.t += dt; const a = gefecht.abfrage(s.p, s.d, weg);
      if (a.t < weg - 1e-6 || a.art !== 'welt') {
        const t = gefecht.wirke(s.p, s.d, a, schaden, { stoss: 0.7, farbe: FARBEN[s.farbe], wucht: 0.6 }); schuesse.splice(i, 1);
        if (t.robot) { const g = t.robot.g, kopf = t.robot.kopf || t.robot.kern; anzeige.treffer(kopf, t.tot); klang.marker(t.tot, kopf); bild.klecksAn(g, s.farbe); if (nass.treffer(g)) markiert(g); if (t.tot) c.halt(0.02); }
        else { schuss.funkenWurf(t.punkt, t.normale || _n.copy(s.d).negate(), 6, FARBEN[s.farbe], 3.5); if (t.normale && !(t.kasten && (t.kasten.fangt || t.kasten.auto))) bild.klecks(t.punkt, t.normale, s.farbe, 0.32 + Math.random() * 0.2); stoss(0.04, 700, 0.1 * klemm(1 - t.weit / 40), 'lowpass', 0.7); }
        continue;
      }
      s.p.addScaledVector(s.d, weg); if (s.t * CHALK.scribbler.tempo > CHALK.scribbler.weit) schuesse.splice(i, 1);
    }
  }
  function markiert(g) { ton('triangle', 660, 990, 0.12, 0.12); ton('triangle', 990, 1320, 0.14, 0.08, { bei: 0.07 }); schuss.funkenWurf(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), OBEN, 22, FARBEN[1], 5); }

  // ---------- Wohin kommt die Zeichnung? Nie „geht nicht“: ist die Stelle ungeeignet, nimmt sie den nächsten sinnvollen Boden
  function boden(x, y, z) { const u = raum.strahl(x, y, z, 0, -1, 0, 30, gefecht.fuhrpark.kaesten); return u ? y - u.t : raum.gruben.length ? raum.grund(x, z) : 0; }
  function platz(art) {
    const W = B[art]; blick(); const a = gefecht.abfrage(_o, _d, W.weit), v = { x: k.x, y: k.y, z: k.z, n: { x: 0, y: 1, z: 0 }, gier: spieler.gier };
    const g = a.art === 'robot' ? a.robot.g : null; const n = a.normale;
    if (g && art === 'stern') { v.x = g.k.x; v.z = g.k.z; v.y = boden(g.k.x, g.k.y + 0.8, g.k.z); return v; }
    if (a.art === 'welt' && a.t < W.weit - 1e-3 && n) {
      if (n.y > 0.7 || art === 'stern') { v.x = a.punkt.x; v.y = a.punkt.y; v.z = a.punkt.z; v.n = { x: n.x, y: n.y, z: n.z }; return v; }
      if (n.y > -0.5 && a.t > 1.2) { const r = art === 'linie' ? 0.5 : 0.9; v.x = a.punkt.x + n.x * r; v.z = a.punkt.z + n.z * r; v.y = boden(v.x, a.punkt.y + 0.1, v.z); return v; }   // gegen eine Wand gezeigt: davor auf den Boden
    }
    const l = Math.hypot(_d.x, _d.z) || 1, x = _d.x / l, z = _d.z / l, h = k.y + 0.9, s = W.notweit ? raum.strahl(k.x, h, k.z, x, 0, z, W.notweit, gefecht.extra) : null, weit = s ? Math.max(0.6, s.t - 0.5) : W.notweit;
    if (W.notweit) { v.x += x * weit; v.z += z * weit; v.y = boden(v.x, h, v.z); }
    return v;
  }
  function baue(art, winkel = 0) {
    if (!blatt.reicht(art)) { klang.leer(); bild.zuWenig(art); anzeige.hinweis(`Not enough paint for ${B[art].name}`, 1); return false; }
    const v = platz(art); v.dreh = wandDrehung(spieler.gier, winkel); return !!blatt.zeichne(art, v);
  }

  // ---------- Zeichnen
  function beginne() { malt = { t: 0, uhr: 0, name: null, n: 1 }; eingabe.strich = [{ x: 0, y: 0 }]; }
  function beende(fertig) {
    const p = eingabe.strich, m = malt; eingabe.strich = null; malt = null; kratzen(false); if (!fertig || !p) { bild.strichWeg(null); return; }
    if (weglaenge(p) < ERKENNUNG.mindestWeg) { bild.strichWeg(null); return; }   // nur kurz geklickt
    const e = erkenne(p); probe.strich(e.name, m.t);
    if (!e.name) { bild.strichWeg(null, p); klang.leer(); anzeige.hinweis('That was abstract art', 1.1); return; }
    const gut = baue(e.name, e.winkel); if (gut && (erklaert[e.name] = (erklaert[e.name] || 0) + 1) <= 2) anzeige.hinweis(`${B[e.name].name}: ${B[e.name].tut}`, 2.4);   // die ersten beiden Male steht da, was sie bewirkt
    bild.strichWeg(gut ? e.name : null, p, gut ? blatt.liste.at(-1) : null);
  }
  function zeichnen(dt, darf) {
    const start = eingabe.war('rechts'); if (!darf) { if (malt) beende(false); return; }
    if (start && !malt) beginne(); if (!malt) return;
    malt.t += dt; const p = eingabe.strich, neu = p.length - malt.n; malt.laut = Math.max(neu > 0 ? 1 : 0, (malt.laut || 0) - dt * 9); kratzen(true, malt.laut);
    if ((malt.uhr -= dt) <= 0 && neu > 0) { malt.uhr = 0.06; malt.n = p.length; malt.name = p.length > 3 ? erkenne(p).name : null; }
    if (!eingabe.zweit) beende(true);
  }

  // ---------- Was gerade steht
  const TU = {
    gebaut: ({ b }) => {
      bild.neu(b); stoss(0.16, 1900, 0.3, 'bandpass', 0.8); ton('triangle', 392, 784, 0.16, 0.14); ton('sine', 784, 1175, 0.18, 0.08, { bei: 0.07 }); beben(0.12);
      if (b.art === 'linie') {
        b.kasten = schraegerKasten(b.x, b.z, B.linie.breit, B.linie.dick, b.dreh, b.y, b.y + 0.05, { chalk: true, stoff: 'weich', fangt: (s) => { bild.getroffen(b, s); blatt.treffe(b, s.schaden * held.mass * (s.art === 'rakete' ? 2 : 1)); } }); gefecht.heldKaesten.push(b.kasten);
        for (const g of S().gegner) if (g.leben > 0 && Math.abs(g.k.y - b.y) < 2 && inWand(b, g.k, g.a.r)) { const s = Math.sign(-Math.sin(b.dreh) * (g.k.x - b.x) + Math.cos(b.dreh) * (g.k.z - b.z)) || 1; S().treffe(g, 8, false, false, 2, { x: -Math.sin(b.dreh) * s * 7, z: Math.cos(b.dreh) * s * 7, y: 2 }); }
      } else if (b.art === 'kreis') heldenbild.ring(b.x, b.z, B.kreis.radius, FARBEN[0], 0.4, 0.12, b.y);
    },
    weg: ({ b, grund }) => {
      bild.weg(b, grund); const i = gefecht.heldKaesten.indexOf(b.kasten); if (i >= 0) { b.kasten.aus = true; gefecht.heldKaesten.splice(i, 1); } if (grund === 'raeumen' || grund === 'knall') return;
      if (CHALK.karte.meister && b.art === 'linie' && (grund === 'zeit' || grund === 'kaputt')) platze(b.x, b.y + 1, b.z);
      _p.set(b.x, b.y + (b.art === 'linie' ? 1.2 : 0.3), b.z); schuss.funkenWurf(_p, OBEN, grund === 'kaputt' ? 40 : 16, WEISS, grund === 'kaputt' ? 7 : 3); if (b.art === 'linie') gefecht.bild.rauch.puff(b.x, b.y + 0.8, b.z, 0.9, 1.1);
      if (grund === 'kaputt') { stoss(0.3, 900, 0.35, 'lowpass', 0.6); ton('triangle', 330, 120, 0.25, 0.14); beben(0.15); } else { stoss(0.2, 2600, 0.1, 'highpass', 0.6); ton('sine', 520, 260, 0.2, 0.05); }
    },
  };
  function knall(b) { blatt.zuende(b, 'knall'); platze(b.x + b.n.x * 0.4, b.y + b.n.y * 0.4, b.z + b.n.z * 0.4); if (CHALK.karte.meister) blatt.stelle('kreis', { x: b.x, y: b.n.y > 0.7 ? b.y : boden(b.x + b.n.x * 0.5, b.y + 0.1, b.z + b.n.z * 0.5), z: b.z }, 2.5); }
  function platze(x, y, z, schaden = B.stern.schaden) {
    const D = B.stern, L = gefecht.wucht(x, y, z, D.radius, schaden, 9, 2); for (const g of L) if (nass.an(g) && g.leben > 0) S().treffe(g, schaden * (CHALK.nass.bonus - 1) * 0.7, false, false, 1);
    farbknall(x, y, z, D.radius, true); klang.explosion(Math.hypot(x - k.x, z - k.z), 0.8); ton('square', 520, 90, 0.22, 0.16); beben(klemm(0.7 - weitWeg({ x, z }) / 30)); if (L.length) { const tot = L.some((g) => g.leben <= 0); anzeige.treffer(false, tot); klang.marker(tot); c.halt(0.04); }
    for (const g of L) if (g.leben > 0) bild.klecksAn(g, 2);
  }
  function farbknall(x, y, z, r, pop = false) { _p.set(x, y, z); for (let i = 0; i < 3; i++) schuss.funkenWurf(_p, OBEN, 26, FARBEN[i], 6 + r); bild.knall(x, y, z, r, pop); bild.klecks(_q.set(x, boden(x, y + 0.3, z) + 0.02, z), OBEN, 2, r * 0.9); for (let i = 0; i < 5; i++) { const w = i * 1.257 + Math.random(), l = r * (0.5 + 0.5 * Math.random()), a = x + Math.cos(w) * l, e = z + Math.sin(w) * l; bild.klecks(_q.set(a, boden(a, y + 0.3, e) + 0.022, e), OBEN, i % 3, 0.5 + Math.random() * 0.5); } }
  // Lebendige Kunst (Infinity): die Mauer zielt mit ihren Augen auf den nächsten Gegner und spuckt Farbe
  function mauerSchuss(b) {
    let z = null, w = CHALK.auge.weit; for (const g of S().gegner) { if (g.leben <= 0 || g.friedlich) continue; const l = Math.hypot(g.k.x - b.x, g.k.z - b.z); if (l < w && raum.sicht(b.x, b.y + 1.9, b.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z)) { w = l; z = g; } } if (!z) return;
    const p = V().set(b.x, b.y + 1.85, b.z), d = V().set(z.k.x - b.x, z.k.y + z.a.h * 0.6 - p.y, z.k.z - b.z).normalize(), quer = Math.abs(-Math.sin(b.dreh) * d.x + Math.cos(b.dreh) * d.z); p.addScaledVector(d, Math.min(2.2, 0.45 / Math.max(0.15, quer)) + 0.2); farbNr = (farbNr + 1) % 3; schuesse.push({ p, d, t: 0, farbe: farbNr, ab: V() }); if (schuesse.length > 24) schuesse.shift(); ton('square', 340, 150, 0.08, 0.05); bild.getroffen(b);
  }
  function arbeite(dt) {
    const Q = S().geschosse;
    for (const b of [...blatt.liste]) {
      const f = aufbau(b);
      if (b.art === 'linie' && CHALK.karte.lebendig && f >= 1 && (b.schau2 = (b.schau2 || 0) - dt) <= 0) { b.schau2 = CHALK.auge.takt; mauerSchuss(b); }
      if (b.art === 'kreis' && CHALK.karte.meister && f >= 1 && (b.wirft = (b.wirft || 0) - dt) <= 0 && S().gegner.some((g) => g.leben > 0 && !g.friedlich && Math.hypot(g.k.x - b.x, g.k.z - b.z) < B.kreis.radius + g.a.r && Math.abs(g.k.y - b.y) < 3)) { b.wirft = 1; gefecht.wucht(b.x, b.y + 0.6, b.z, B.kreis.radius + 0.6, 35, 13, 3); heldenbild.ring(b.x, b.z, B.kreis.radius, FARBEN[2], 0.35, 0.16, b.y); ton('sine', 150, 700, 0.25, 0.2); }
      if (b.art === 'linie') {
        b.kasten.y1 = b.y + Math.max(0.05, B.linie.hoch * f);
        if (b.alter < CHALK.aufbau + dt && k.y < b.kasten.y1 && k.y > b.y - 0.5 && inWand(b, k) && raum.kopffrei(k, k.h + 0.4)) { k.y = b.kasten.y1 + 0.02; k.vy = 0; k.boden = true; }   // unter die Füße gemalt: sie hebt ihn hoch
        for (const g of S().gegner) if (g.leben > 0 && !g.a.flug && !g.friedlich && inWand(b, g.k, g.a.r + 0.35) && Math.abs(g.k.y - b.y) < 2.3) { blatt.treffe(b, 26 * S().staerke * (g.a.schwer ? 4 : 1) * dt); if (Math.random() < dt * 4) bild.getroffen(b); if (b.weg) break; }
      } else if (b.art === 'kreis') {
        for (let i = Q.length - 1; i >= 0 && !b.weg; i--) { const s = Q[i]; if (s.freund || !trifftKuppel(b, s, dt, B.kreis.radius)) continue; Q.splice(i, 1); bild.getroffen(b, s); schuss.funkenWurf(_p.set(s.x, s.y, s.z), _n.set(-s.vx, -s.vy, -s.vz).normalize(), 7, FARBEN[0], 4); ton('sine', 560, 300, 0.12, 0.06); blatt.treffe(b, s.schaden * held.mass * (s.art === 'rakete' ? 2 : 1)); }
      } else if (b.art === 'dreieck') {
        const h = k.y - b.y; if (b.uhr > 0 || f < 1 || spieler.gesperrt || k.vy > 1 || h < -0.2 || h > 0.5 || Math.hypot(k.x - b.x, k.z - b.z) > B.dreieck.radius + 0.15) continue;
        k.vy = absprung(B.dreieck.hoehe); k.boden = false; spieler.kante = 0; spieler.schwungUhr = 0.5; spieler.fovKick = 6; beben(0.15); bild.feder(b); ton('sine', 150, 700, 0.3, 0.3); ton('triangle', 300, 1200, 0.22, 0.12, { bei: 0.03 }); schuss.funkenWurf(_p.set(b.x, b.y + 0.2, b.z), OBEN, 20, FARBEN[2], 8); if (CHALK.karte.meister) platze(b.x, b.y + 0.4, b.z); blatt.benutzt(b);
      } else if (b.alter > B.stern.scharf) {
        if (!b.gemeldet) { b.gemeldet = true; ton('square', 880, 900, 0.05, 0.05); }
        b.naehe = 0; b.schau = null; let nah = 9;
        for (const g of S().gegner) { if (g.leben <= 0 || g.friedlich || g.k.y - 1.5 >= b.y || g.k.y + g.a.h + 1 <= b.y) continue; const l = Math.hypot(g.k.x - b.x, g.k.z - b.z) - g.a.r; if (l < nah) { nah = l; b.schau = g.k; b.naehe = klemm((6.5 - l) / 4); } if (l < B.stern.ausloeser && b.lunte === undefined) { b.lunte = 0; ton('square', 300, 1500, B.stern.zuender, 0.1); } }
        if (b.lunte !== undefined && (b.lunte += dt) >= B.stern.zuender) knall(b);
      }
    }
  }

  // ---------- MASTERPIECE: Doodle
  let doodle = null, klein = null, voll = 0, summe = 0, sterne = [], brummt = 0;
  const brumm = (tief = 1, lang = 0.5, laut = 0.3) => { ton('sawtooth', 95 * tief, 48 * tief, lang, laut * 0.5); ton('square', 142 * tief, 70 * tief, lang * 0.8, laut * 0.2, { bei: 0.03 }); stoss(lang, 260 * tief, laut, 'lowpass', 0.8); };
  function rufe() {
    blick(); const w = spieler.gier; let weit = 8.5; for (const l of [8.5, 7, 5.5, 4]) { weit = l; if (raum.sicht(k.x, k.y + 1.4, k.z, k.x - Math.sin(w) * (l + 1.5), k.y + 1.4, k.z - Math.cos(w) * (l + 1.5), gefecht.fuhrpark.kaesten)) break; }
    const x = k.x - Math.sin(w) * weit, z = k.z - Math.cos(w) * weit; doodle = new Doodle({ x, y: boden(x, k.y + 1.2, z), z, gier: w + Math.PI }); voll = 0; if (CHALK.karte.geschwister) { const a = x + Math.cos(w) * 3, e = z - Math.sin(w) * 3; klein = new Doodle({ x: a, y: boden(a, k.y + 1.2, e), z: e, gier: w + Math.PI }); klein.klein = true; }   // er schaut Chalk an, wenn er sich aufrichtet
    doodle.von = { x: k.x, y: k.y + 1.3, z: k.z }; klang.superkraft(); spruch = 0; sprich('Hey, big guy. Remember me?'); ton('triangle', 523, 1046, 0.5, 0.16); ton('triangle', 659, 1318, 0.5, 0.12, { bei: 0.12 }); ton('triangle', 1900, 1500, 0.06, 0.12, { bei: 0.3 }); for (let i = 0; i < 9; i++) stoss(0.05, 3200 - i * 120, 0.16, 'highpass', 0.8, { bei: 0.32 + i * 0.045 }); beben(0.1);
  }
  const ultiStand = () => ({ voll: doodle ? 0 : voll, bereit: !doodle && voll >= 1, aktiv: doodle ? klemm(doodle.rest / DOODLE.dauer) : 0, sek: doodle ? Math.max(0, doodle.rest) : 0, laune: bild.doodleBild.gesicht || 'frech' });
  const lockeAus = () => { for (const g of S().gegner) if (g.lockt) g.lockt = null; };
  function meisterwerk(dt, taste) {
    const s = S().schadenSumme; if (!doodle) voll = Math.min(1, voll + Math.max(0, s - summe) / DOODLE.ladung + DOODLE.stetig * dt); summe = s;
    if (taste) {
      if (!doodle) { if (voll >= 1) rufe(); else { klang.leer(); anzeige.hinweis(`Masterpiece ${Math.floor(voll * 100)} %`, 1); } }
      else if (doodle.da) { blick(); const t = gefecht.anvisiert(_o, _d, 90, 0.16); if (t) { doodle.auftrag(t.g); bild.klecksAn(t.g, 1); klang.marker(false); anzeige.hinweis('Doodle: target set', 1); } else klang.leer(); }
    }
    for (let i = sterne.length - 1; i >= 0; i--) {   // von Doodle geschlagene Sterne fliegen ihrem Ziel nach
      const q = sterne[i], l0 = { x: q.g.k.x, y: q.g.k.y + q.g.a.h * 0.5, z: q.g.k.z }, l = Math.hypot(l0.x - q.x, l0.y - q.y, l0.z - q.z) || 1, w = DOODLE.stern.tempo * dt; q.t += dt; if (l < w + 0.6 || q.t > 2) { sterne.splice(i, 1); platze(q.x, q.y, q.z, DOODLE.stern.schaden); continue; } q.x += (l0.x - q.x) / l * w; q.y += (l0.y - q.y) / l * w; q.z += (l0.z - q.z) / l * w;
    }
    if (!doodle) return; const D = doodle, Q = S().geschosse;
    for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; if (q.freund || !D.trifft(q)) continue; Q.splice(i, 1); D.nimmSchaden(q.schaden * (q.art === 'rakete' ? 2 : 1)); schuss.funkenWurf(_p.set(q.x, q.y, q.z), _n.set(-q.vx, -q.vy, -q.vz).normalize(), 6, FARBEN[D.panzer > 0 ? 2 : 1], 4); }
    for (const g of S().gegner) { const lock = D.da && g.leben > 0 && !g.friedlich && !g.boss && Math.hypot(g.k.x - D.x, g.k.z - D.z) < Math.hypot(g.k.x - k.x, g.k.z - k.z) + 4; g.lockt = lock ? lockziel(D) : null; if (lock && !g.a.flug && Math.hypot(g.k.x - D.x, g.k.z - D.z) < D.k.r + g.a.r + 1) D.nimmSchaden(18 * S().staerke * (g.a.schwer ? 3 : 1) * dt); }
    if (D.da && (brummt -= dt) <= 0) { brummt = 2.2 + Math.random() * 2; brumm(0.9 + Math.random() * 0.5, 0.35, 0.14); }
    for (const e of D.schritt(dt, { gegner: S().gegner, held: k, bauten: blatt.liste, fertig: (b) => (b.art === 'stern' ? b.alter > B.stern.scharf : aufbau(b) >= 1), boden, bewege: (q, x, z, t) => raum.bewege(q, x, z, t, gefecht.fuhrpark.kaesten) })) DO[e.typ](e, D);
    if (klein) {   // Geschwisterliebe (Infinity): halb so groß, halb so stark, kämpft für sich
      const L = S().gegner; if (D.phase === 'ende' && klein.phase !== 'ende') klein.ende('zeit'); for (const e of klein.schritt(dt, { gegner: L.filter((g) => g !== D.ziel).length ? L.filter((g) => g !== D.ziel) : L, held: k, bauten: [], fertig: () => false, boden, bewege: (q, x, z, t) => raum.bewege(q, x, z, t, gefecht.fuhrpark.kaesten) })) if (KLEIN.has(e.typ)) DO[e.typ](e, klein); else if (e.typ === 'ende') { bild.knall(klein.x, klein.y + 1, klein.z, 2); farbspritzer(klein.x, klein.y, klein.z, 2); } if (klein.weg) klein = null;
    }
    if (D.weg) doodle = klein = null;
  }
  const ziel_ = { h: 3.2, r: 1.1, vx: 0, vz: 0, boden: true, falsch: true }, lockziel = (D) => Object.assign(ziel_, { x: D.x, y: D.y, z: D.z });
  const getroffen = (L, x, y, z) => { if (!L.length) return; const tot = L.some((g) => g.leben <= 0); anzeige.treffer(false, tot); klang.marker(tot); for (const g of L) if (g.leben > 0) { bild.klecksAn(g, 1); if (nass.treffer(g, true)) markiert(g); } };
  const KLEIN = new Set(['schlag', 'stampf', 'schritt', 'sog']);
  const DO = {
    bruell: (e, D) => { brumm(1.1, 1.2, 0.6); ton('sawtooth', 210, 120, 0.9, 0.2); ton('sawtooth', 316, 170, 0.8, 0.12, { bei: 0.05 }); stoss(0.8, 900, 0.3, 'bandpass', 0.7); anzeige.funk({ name: 'DOODLE', farbe: '#ff5fa8' }, 'CHAAAAALK!'); beben(klemm(0.7 - weitWeg(D) / 30)); },
    da: (e, D) => { beben(klemm(0.9 - weitWeg(D) / 30)); bild.knall(D.x, D.y + 1.5, D.z, 5); for (const [i, f] of FARBEN.entries()) schuss.funkenWurf(_p.set(D.x, D.y + 1 + i, D.z), OBEN, 40, f, 11); FARBEN.forEach((f, i) => heldenbild.ring(D.x, D.z, 4 - i * 0.7, f, 0.5 + i * 0.08, 0.3, D.y)); farbspritzer(D.x, D.y, D.z, 3); },
    schlag: (e, D) => { klang.schwung(true); const F = DOODLE.schlag; for (const g of e.getroffen) S().treffe(g, F.schaden * (D.klein ? 0.5 : 1), false, false, 3, { x: e.fx * F.stoss, z: e.fz * F.stoss, y: 5 }); if (e.getroffen.length) { c.halt(0.05); klang.faust(false); stoss(0.25, 300, 0.5, 'lowpass', 0.6); beben(klemm(0.6 - weitWeg(D) / 40)); schuss.funkenWurf(_p.set(e.x, e.y, e.z), OBEN, 30, FARBEN[0], 9); bild.comic.los('BAM', e.x + e.fx * 0.9, e.y + 1.9, e.z + e.fz * 0.9, 2.3); } getroffen(e.getroffen); if (gefecht.physik) gefecht.physik.stoss(e.x, e.y, e.z, 2.2, 11, 60); },
    stampf: (e, D) => { const F = DOODLE.stampf, L = gefecht.wucht(e.x, e.y + 0.4, e.z, F.radius, F.schaden * (e.sprung ? 1.4 : 1) * (D.klein ? 0.5 : 1), F.stoss, 3); getroffen(L); klang.erdstoss(true); brumm(0.8, 0.5, 0.4); beben(klemm(1.1 - weitWeg(D) / 30)); FARBEN.forEach((f, i) => heldenbild.ring(e.x, e.z, F.radius * (1 - i * 0.2), f, 0.45 + i * 0.08, 0.3, e.y)); farbspritzer(e.x, e.y, e.z, F.radius); bild.knall(e.x, e.y + 0.5, e.z, 3); for (let i = 0; i < 14; i++) { const w = i * 0.449; bild.klecks(_q.set(e.x + Math.cos(w) * F.radius * 0.8, boden(e.x + Math.cos(w) * F.radius * 0.8, e.y + 0.6, e.z + Math.sin(w) * F.radius * 0.8) + 0.024, e.z + Math.sin(w) * F.radius * 0.8), OBEN, i % 3, 0.45); } if (L.length) { c.halt(0.05); bild.comic.los('SMASH', e.x, e.y + 2.4, e.z, 2.2); } },
    brett: (e) => { blatt.benutzt(e.b); bild.feder(e.b); ton('sine', 110, 560, 0.4, 0.35); },
    schritt: (e, D) => { bild.klecks(_q.set(e.x, boden(e.x, e.y + 0.5, e.z) + 0.021, e.z), OBEN, e.fuss > 0 ? 0 : 1, 0.42 + Math.random() * 0.2, 6); stoss(0.09, 190, 0.22 * klemm(1 - weitWeg(D) / 30), 'lowpass', 0.8); },
    helm: (e) => { blatt.zuende(e.b, 'knall'); ton('sine', 300, 900, 0.3, 0.2); ton('triangle', 600, 1500, 0.25, 0.1, { bei: 0.08 }); anzeige.hinweis('Doodle wears the bubble: half damage', 1.4); },
    greift: (e) => { blatt.zuende(e.b, 'knall'); ton('square', 420, 640, 0.08, 0.1); },
    sog: (e, D) => { if (e.erst) { brumm(0.6, 1, 0.4); ton('sine', 90, 420, 1.1, 0.3); bild.comic.los('SLURP', D.x, D.y + 4.6, D.z, 1.9); } const F = DOODLE.sog; for (const g of e.liste) { if (!g.boss) S().ziehe(g, D.x, D.z, F.tempo * (g.a.schwer ? 0.5 : 1), F.nah + g.a.r); if (Math.random() < 0.35) schuss.funkenWurf(_p.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), _n.set(D.x - g.k.x, 0.4, D.z - g.k.z).normalize(), 3, FARBEN[Math.floor(Math.random() * 3)], 9); } },
    schild: (e) => { blatt.zuende(e.b, 'kaputt'); brumm(1.4, 0.3, 0.3); for (const t of [0.15, 0.35, 0.55]) ton('square', 180, 90, 0.08, 0.12, { bei: t }); anzeige.hinweis('Doodle grabs the wall: +450 shield', 1.4); },
    schwung: (e, D) => { sterne.push({ x: e.x, y: e.y, z: e.z, t: 0, g: e.g }); klang.schwung(true); ton('triangle', 300, 1400, 0.25, 0.2); beben(0.15); },
    ende: (e, D) => { lockeAus(); klang.superEnde(); for (const [i, h] of [0.6, 2, 3.4].entries()) { bild.knall(D.x, D.y + h, D.z, 3.2); schuss.funkenWurf(_p.set(D.x, D.y + h, D.z), OBEN, 40, FARBEN[i], 9); } farbspritzer(D.x, D.y, D.z, 4.5); hinterlasse(D); ton('triangle', 880, 440, 0.6, 0.14); if (e.grund === 'zeit') sprich('See you in my next nightmare, buddy.'); },
  };
  // Doodles Abschied: auf der nächsten freien Wand bleibt ein Graffiti von ihm, ohne Wand ein Lächeln auf dem Boden
  function hinterlasse(D) {
    let best = null; const o = V().set(D.x, D.y + 2.1, D.z), d = V(); for (let i = 0; i < 24; i++) { const w = i * 0.2618; d.set(Math.cos(w), 0, Math.sin(w)); const a = gefecht.abfrage(o, d, 22); if (a.art !== 'welt' || !a.normale || a.t > 21.9 || Math.abs(a.normale.y) > 0.2 || (best && a.t >= best.t)) continue; if (a.kasten && (a.kasten.fangt || a.kasten.auto || a.kasten.y1 - a.kasten.y0 < 3.6)) continue;
      const n = a.normale, p = a.punkt; let eben = true; for (const [s, h] of [[1.3, 1.2], [-1.3, 1.2], [1.3, -1.4], [-1.3, -1.4]]) { const q = V().set(p.x + n.x * 0.6 - n.z * s, p.y + h, p.z + n.z * 0.6 + n.x * s), z = gefecht.abfrage(q, V().set(-n.x, 0, -n.z), 1); if (z.art !== 'welt' || !z.normale || Math.abs(z.t - 0.6) > 0.12) { eben = false; break; } } if (eben) best = { t: a.t, p: p.clone(), n: V().set(n.x, 0, n.z).normalize() }; }
    if (best) bild.wandbild(best.p, best.n); else bild.laecheln(D.x, boden(D.x, D.y + 0.5, D.z) + 0.03, D.z, D.gier); return best;
  }
  function farbspritzer(x, y, z, r) { for (let i = 0; i < 12; i++) { const w = i * 0.524 + Math.random() * 0.4, l = r * (0.35 + 0.65 * Math.random()), a = x + Math.cos(w) * l, e = z + Math.sin(w) * l; bild.klecks(_q.set(a, boden(a, y + 0.6, e) + 0.022, e), OBEN, i % 3, 0.35 + Math.random() * 0.6); } }

  // ---------- Paint Surf, Radierer, Schlag
  const wohin = (vor, seit) => (Math.hypot(vor, seit) < 0.2 ? spieler.gier : spieler.gier + Math.atan2(-seit, vor));
  function surfen() {
    if (surf.an) return; if (!surf.start(blatt, wohin(eingabe.vor, eingabe.seit), Math.hypot(spieler.vx, spieler.vz))) { klang.leer(); bild.zuWenig(null); anzeige.hinweis('Out of paint', 0.9); return; }
    spurOrt = null; bild.spurNeu(); spieler.fovKick = 6; stoss(0.3, 1500, 0.3, 'bandpass', 0.7); ton('sine', 300, 620, 0.2, 0.1); bild.gleite();
  }
  function surfWeg() { spieler.kipp = 0; bild.brett(null); if (!surf.an && !surfTon) return; surf.ende(); surfKlang(false); }
  let surfTon = false; const surfKlang = (an, v = 0) => { surfTon = an; if (klang.ctx) { klang._dauer('chalkBrett', 420, 0.9, an ? 0.05 + 0.012 * v : 0, an && v > 1, 'bandpass', 0.05); klang._dauer('chalkSpray', 5200, 0.7, an ? 0.035 : 0, an, 'highpass', 0.05); } };
  // eigene Bewegung, solange er fährt (heldenspiel.js: bewege)
  function fahre(dt, vor, seit, extra) {
    if (!surf.an) return false; if (spieler.gesperrt || spieler.zug || spieler.flug) { surfWeg(); return false; }
    const m = { y: k.y + 0.9 }, wand = (x, z) => { const a = raum.strahl(k.x, m.y, k.z, x, 0, z, k.r + 0.75, extra); if (!a || a.kasten.robot) return null; const n = seite(a.kasten, { x: k.x + x * a.t, y: m.y, z: k.z + z * a.t }); return Math.abs(n.y) < 0.3 ? { t: a.t, n } : null; };
    const bemalt = spur.some((s) => s.rest < CHALK.surf.spur - 0.8 && Math.hypot(s.x - k.x, s.z - k.z) < CHALK.surf.breit && Math.abs(s.y - k.y) < 1.2);
    const r = surf.schritt(dt, { haelt: eingabe.haelt('umschalt'), sprung: eingabe.war('sprung'), ziel: wohin(vor, seit), nick: spieler.nick }, k, blatt, { wand, bemalt });
    for (const w of r.was) SURFT[w](); if (!surf.an) { spieler.kipp = 0; bild.brett(null); return false; }
    const an = surf.wand && surf.wand.n; spieler.kipp = an ? 0.24 * Math.sign(an.x * Math.cos(spieler.gier) - an.z * Math.sin(spieler.gier) || 1) * -1 : surf.lehnt * 0.13; bild.brett({ x: k.x, y: k.y, z: k.z, gier: surf.richtung, lehnt: surf.lehnt, n: an });
    if (r.vy !== undefined) { k.vy = r.vy + 20 * dt; if (r.vy > 0) k.boden = false; }
    const x0 = k.x, z0 = k.z; spieler.vx = r.vx; spieler.vz = r.vz; raum.bewege(k, r.vx * dt, r.vz * dt, dt, extra, GRENZE);
    const v = Math.hypot(k.x - x0, k.z - z0) / Math.max(dt, 1e-4); if (!surf.wand && surf.t > 0.1 && v < surf.v * 0.4) surf.v = Math.max(3, surf.v * 0.8);   // gegen eine Wand: das Brett verliert Fahrt
    spieler.fovKick = Math.max(spieler.fovKick, 4); surfKlang(k.boden || !!surf.wand, v);
    if (surf.wand) { const n = surf.wand.n; if (!spurOrt || Math.hypot(k.x - spurOrt.x, k.y - spurOrt.y, k.z - spurOrt.z) > 0.45) { spurOrt = { x: k.x, y: k.y, z: k.z }; farbNr = (farbNr + 1) % 3; bild.klecks(_q.set(k.x - n.x * k.r, k.y + 0.35, k.z - n.z * k.r), _n.set(n.x, 0, n.z), farbNr, 0.45 + Math.random() * 0.25, CHALK.surf.spur); } }
    return true;
  }
  const SURFT = {
    ende: () => { surfKlang(false); spieler.schwungUhr = 0.35; }, leer: () => { surfKlang(false); klang.leer(); bild.zuWenig(null); anzeige.hinweis('Out of paint', 0.9); },
    sprung: () => { ton('triangle', 260, 620, 0.14, 0.14); stoss(0.08, 900, 0.25, 'lowpass', 0.8); }, wand: () => { spurOrt = null; stoss(0.16, 700, 0.3, 'bandpass', 0.8); beben(0.12); }, wandende: () => { bild.spurNeu(); spurOrt = null; },
    abstoss: () => { spurOrt = null; bild.spurNeu(); beben(0.15); spieler.fovKick = 6; ton('triangle', 300, 900, 0.18, 0.16); schuss.funkenWurf(_p.set(k.x, k.y + 0.4, k.z), OBEN, 18, FARBEN[farbNr], 6); },
  };
  function spurSchritt(dt) {
    if (surf.an && k.boden) { bild.spur(k.x, k.y, k.z, CHALK.surf.spur); if (!spurOrt || Math.hypot(k.x - spurOrt.x, k.z - spurOrt.z) > 0.7) { spurOrt = { x: k.x, z: k.z }; spur.push({ x: k.x, y: k.y, z: k.z, rest: CHALK.surf.spur }); for (const s of [-1, 1]) if (Math.random() < 0.7) { const w = spieler.gier + s * 1.57 + (Math.random() - 0.5), l = 0.95 + Math.random() * 0.8, a = k.x - Math.sin(w) * l, e = k.z - Math.cos(w) * l; bild.klecks(_q.set(a, boden(a, k.y + 0.4, e) + 0.02, e), OBEN, s > 0 ? 0 : 1, 0.07 + Math.random() * 0.13, CHALK.surf.spur * 0.8); } } }
    for (let i = spur.length - 1; i >= 0; i--) if ((spur[i].rest -= dt) <= 0) spur.splice(i, 1);
    if (!spur.length && !klebt.size) return;
    for (const g of S().gegner) { const da = g.leben > 0 && !g.a.flug && spur.some((s) => Math.hypot(s.x - g.k.x, s.z - g.k.z) < CHALK.surf.breit + g.a.r * 0.5 && Math.abs(s.y - g.k.y) < 1); if (da && !klebt.has(g)) { klebt.add(g); g.tempoF = (g.tempoF || 1) * CHALK.surf.bremse; } else if (!da && klebt.has(g)) loese(g); }
    for (const g of klebt) if (g.leben <= 0) klebt.delete(g);
  }
  function loese(g) { klebt.delete(g); g.tempoF = (g.tempoF || 1) / CHALK.surf.bremse; }
  function radiere() {
    if (radUhr > 0) { klang.leer(); return; } const R = CHALK.radierer; radUhr = R.abklingen; wischt = R.zeit; bild.radiere(); klang.schwung(true); stoss(0.28, 1100, 0.3, 'bandpass', 0.5); blick();
    let best = null, wert = 0.965; for (const b of blatt.liste) { const y = b.y + (b.art === 'linie' ? 1.2 : b.art === 'kreis' ? 1.5 : 0.2), x = b.x - _o.x, h = y - _o.y, z = b.z - _o.z, l = Math.hypot(x, h, z) || 1, a = b.kasten ? raum.strahl(_o.x, _o.y, _o.z, _d.x, _d.y, _d.z, R.eigenWeit, [b.kasten]) : null, w = a && a.kasten === b.kasten ? 2 : l > R.eigenWeit ? 0 : (x * _d.x + h * _d.y + z * _d.z) / l; if (w > wert) { wert = w; best = b; } }
    if (best) { const f = blatt.radiere(best); anzeige.hinweis(`${B[best.art].name} erased · +${Math.round(f)} paint`, 1); }
    for (const g of gefecht.kegel(_o, _d, R.weit, R.winkel)) if (g.schild > 0 || g.a.schirm) { const l = Math.hypot(g.k.x - _o.x, g.k.z - _o.z) || 1; S().treffe(g, R.schildSchaden, false, false, 1, { x: (g.k.x - _o.x) / l * 3, z: (g.k.z - _o.z) / l * 3 }); }
  }
  function wische(dt) {
    if (wischt <= 0) return; wischt -= dt; const Q = S().geschosse, R = CHALK.radierer, c0 = Math.cos(R.winkel); blick();
    for (let i = Q.length - 1; i >= 0; i--) { const s = Q[i]; if (s.freund || s.art === 'rakete') continue; const x = s.x - _o.x, y = s.y - _o.y, z = s.z - _o.z, l = Math.hypot(x, y, z) || 1; if (l > R.weit || ((x * _d.x + y * _d.y + z * _d.z) / l < c0 && l > 1.5)) continue; Q.splice(i, 1); schuss.funkenWurf(_p.set(s.x, s.y, s.z), OBEN, 6, WEISS, 2); ton('sine', 900, 500, 0.05, 0.04); }
  }
  function schlag() {
    const T = CHALK.tag; nahUhr = T.pause; klang.schwung(true); schuss.schlag = 1; bild.schlag(); const L = gefecht.nahkampf(spieler.gier, T.weit, T.schaden, T.stoss, false, 2).filter((x) => x.g); if (!L.length) return;
    klang.faust(false); c.halt(0.045); beben(0.25); anzeige.treffer(false, L.some((x) => x.tot)); for (const x of L) { schuss.funkenWurf(x.punkt, OBEN, 16, FARBEN[1], 7); bild.klecksAn(x.g, 1); if (x.g.leben > 0 && nass.treffer(x.g, true)) markiert(x.g); }
  }

  function raeume() { surfWeg(); if (malt) beende(false); eingabe.strich = null; blatt.raeume(); melde(); gefecht.heldKaesten.length = 0; schuesse = []; spur = []; for (const g of [...klebt]) loese(g); nass.neu(); lockeAus(); doodle = klein = null; sterne = []; bild.leeren(); kratzen(false); wischt = 0; }
  const melde = () => { for (const e of blatt.ereignisse()) TU[e.typ](e); };

  return {
    waffe, blatt, nass, surf, probe, ansicht: bild, nahkampf: false, baue, platz, get malt() { return malt; }, get schuesse() { return schuesse; }, get doodle() { return doodle; }, get klein() { return klein; }, laden(x = 1) { voll = x; },
    neu(ganz) { raeume(); waffe.neu(); blatt.neu(); if (ganz) { probe.neu(); voll = 0; } summe = S().schadenSumme; nahUhr = radUhr = 0; held.schirm = null; schuss.tritt = 0; hole(); bild.zeige(true); },
    aufraeumen(grund) { if (grund === 'pause') { kratzen(false); surfWeg(); if (malt) beende(false); return; } raeume(); if (grund === 'wechsel') bild.zeige(false); },
    bewege: fahre,
    schritt(dt, darf) {
      if (!darf) surfWeg();
      nahUhr -= dt; radUhr = Math.max(0, radUhr - dt); spruch -= dt;
      eingabe.war('nachladen'); const um = eingabe.war('umschalt') | eingabe.war('ausweichen'), kraft = eingabe.war('kraft'), nah = eingabe.war('nahkampf'), ulti = eingabe.war('super');
      zeichnen(dt, darf); for (const t of ['waffe1', 'waffe2', 'waffeRad']) eingabe.war(t);
      if (darf) { if (um) surfen(); if (kraft) radiere(); if (nah && nahUhr <= 0) schlag(); }
      spieler.ruhig = !!(darf && !malt && eingabe.feuer);
      for (const e of waffe.schritt(dt, { feuer: darf && eingabe.feuer && !malt && nahUhr < CHALK.tag.pause - 0.35 })) { if (e === 'schuss') schiesse(); else { klang.leer(); bild.zuWenig(null); anzeige.hinweis('Out of paint', 0.9); } }
      meisterwerk(dt, darf && ulti); fliege(dt); blatt.schritt(dt); melde(); arbeite(dt); wische(dt); spurSchritt(dt); melde();
      for (const g of nass.schritt(dt)) { const y = g.k.y + g.a.h * 0.5, N = CHALK.nass.knall; farbknall(g.k.x, y, g.k.z, N.radius); gefecht.wucht(g.k.x, y, g.k.z, N.radius, N.schaden, 5, 1); stoss(0.25, 1200, 0.3, 'lowpass', 0.6); if (CHALK.karte.ansteckung) for (const h of S().gegner) if (h.leben > 0 && !h.friedlich && Math.hypot(h.k.x - g.k.x, h.k.z - g.k.z) < CHALK.karte.ansteckung && nass.treffer(h, true)) { bild.klecksAn(h, 1); markiert(h); } if (Math.random() < 0.15) sprich('Now that is a splash of colour.'); }
    },
    bild(dt) { bild.schritt(dt, { kamera, spieler, waffe, blatt, nass, schuesse, malt, strich: eingabe.strich, gegner: S().gegner, probe, boden, doodle, klein, sterne, ulti: ultiStand() }); },
    anzeige() {
      return {
        munition: { zahl: '', max: 0, knapp: blatt.farbe < 15, balken: 0 },
        chips: [{ a: klemm(blatt.farbe / B.dreieck.kosten), an: !!malt }, { a: klemm(blatt.farbe / 15), an: surf.an }, { a: 1 - radUhr / CHALK.radierer.abklingen, an: wischt > 0 }],
        ulti: ultiStand(), spalt: malt ? 30 : 10 + Math.min(6, spieler.tempo * 0.5), laedt: 0,
      };
    },
  };
}
