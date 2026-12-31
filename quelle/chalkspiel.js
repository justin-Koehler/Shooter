// Chalk im Spiel: verbindet die Regeln (chalk.js, chalkzeichen.js) mit Eingabe, Gefecht, Ton und Bild. Schnittstelle: heldenspiel.js
import * as THREE from 'three';
import { clone as klone } from 'three/addons/utils/SkeletonUtils.js';
import { CHALK, ARTEN_C, Spray, Nass, Felder, Leinwand, Probe, strichGroesse, absprung, wandDrehung, inWand, aufbau } from './chalk.js';
import { erkenne, weglaenge, ERKENNUNG } from './chalkzeichen.js';
import { bohre, sauber, schacht, drin, hinaus } from './chalkloch.js';
import { GRENZE } from './plan.js';
import { schraegerKasten } from './kollision.js';
import { SMILEY, Smileys } from './chalksmiley.js';
import { Chalkbild } from './chalkbild.js';
import { Doodle, DOODLE } from './doodle.js';
import { setzeHand } from './chalkhand.js';

const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _q = V(), _n = V(), OBEN = new THREE.Vector3(0, 1, 0), B = CHALK.bau;
export const FARBEN = [[0.18, 0.84, 0.78], [1, 0.37, 0.66], [1, 0.79, 0.19]];   // Türkis, Pink, Sonnengelb
const WEISS = [0.95, 0.93, 0.86], klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function baueChalk(c) {
  const { eingabe, spieler, kamera, gefecht, held, anzeige, klang, heldenbild, schuss, raum, scene, handy } = c, k = spieler.k;
  const blatt = new Leinwand(), waffe = new Spray(blatt), nass = new Nass(), smileys = new Smileys(), felder = new Felder(), probe = new Probe();
  const bild = new Chalkbild({ schuss, scene, handy });
  let geholt = false; const hole = () => { if (geholt) return; geholt = true; for (const [n, tu] of [['chalk_ego', (t) => bild.ego.setze(t)], ['chalk_hand', setzeHand], ['chalk_doodle', (t) => { const w = Object.values(t)[0], rein = klone(w); rein.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); }); bild.kleinTeile = () => ({ w: rein }); bild.doodleBild.setze(t); }]]) c.modelle.bemalt(n).then(tu).catch((e) => { geholt = false; console.warn(n, e); }); };   // die gemalten Modelle laden erst, wenn jemand Chalk spielt
  const S = () => gefecht.schlacht;
  let schuesse = [], farbNr = 0, malt = null, radUhr = 0, wischt = 0, erklaert = {}, spruch = 0, klebt = new Set(), zaeh = new Set(), rutschen = new Map(), loecher = [], kampf = { tote: 0, ruhe: 0, ort: null }, zischt = false;
  const beben = (v, max = 1.2) => { spieler.beben = Math.min(max, spieler.beben + v); };
  const ton = (...a) => { if (klang.ctx) klang._ton(...a); }, stoss = (...a) => { if (klang.ctx) klang._stoss(...a); };
  const kratzen = (an, laut = 0) => { if (klang.ctx) klang._dauer('chalkKreide', 3100, 1.6, 0.16 * laut, an && laut > 0.02, 'bandpass', 0.03); };
  const blick = () => { kamera.getWorldPosition(_o); kamera.getWorldDirection(_d); };
  const sprich = (t) => { if (spruch > 0) return; spruch = 9; anzeige.funk({ name: 'CHALK', farbe: '#2fd6c8' }, t); };
  const weitWeg = (p) => Math.hypot(p.x - k.x, p.z - k.z);

  // ---------- Spraydose: ein kurzer Kegel Farbe. Trifft sie Gegner, werden sie nass; trifft sie den Boden, wird er bunt
  const gross = (g) => g.boss || g.a.schwer || g.art === 'koloss' || g.art === 'goliath' || g.a.r > 1;
  const unten = () => spieler.nick < -0.42;
  function spruehe() {
    if (unten() && k.boden && spieler.tempo > 2) { const v = CHALK.spray.voraus, x = k.x + spieler.vx * v, z = k.z + spieler.vz * v; if (!raum.strahl(k.x, k.y + 0.5, k.z, spieler.vx / spieler.tempo, 0, spieler.vz / spieler.tempo, spieler.tempo * v, gefecht.extra)) male(x, boden(x, k.y + 0.5, z), z); }   // die Bahn entsteht vor seinen Füßen
    const N = CHALK.spray; blick(); gefecht.zielhilfe(_o, _d); farbNr = (farbNr + (Math.random() < 0.3 ? 1 : 0)) % 3; const L = gefecht.kegel(_o, _d, N.weit, N.winkel); let tot = false;
    for (const g of L) { S().treffe(g, N.schaden, false, false, 0.2); bild.klecksAn(g, farbNr); if (g.leben <= 0) { tot = true; continue; } if (nass.treffer(g)) markiert(g); if (!(g.a.flug > 1)) male(g.k.x, g.k.y, g.k.z); }
    if (L.length) { anzeige.treffer(false, tot); if (tot) klang.marker(true); }
    const a = gefecht.abfrage(_o, _d, N.weit), weit = a.art === 'welt' || a.art === 'robot' ? a.t : N.weit; bild.muendung(kamera, _p); bild.sprueh(_p, _d, farbNr, weit);
    if (a.art === 'welt' && a.t < N.weit - 1e-3 && a.normale && !(a.kasten && (a.kasten.fangt || a.kasten.robot || a.kasten.rand))) { const n = a.normale, w = Math.random() * 6.283, l = 0.35 * Math.random(); if (n.y > 0.7) male(a.punkt.x, a.punkt.y, a.punkt.z); else bild.klecks(_q.copy(a.punkt).add(_n.set(Math.cos(w) * l * (1 - Math.abs(n.x)), Math.sin(w) * l, Math.cos(w) * l * (1 - Math.abs(n.z)))), n, farbNr, 0.4 + Math.random() * 0.25, CHALK.feld.dauer); }
  }
  // bunter Boden: wirkt eine Weile, danach bleibt ein mattes Graffiti
  function male(x, y, z, r = CHALK.feld.radius) { if (!felder.dazu(x, y, z, r) && Math.random() > 0.12) return; farbNr = (farbNr + 1) % 3; bild.klecks(_q.set(x, y + 0.02, z), OBEN, farbNr, r * 1.05, CHALK.feld.bleibt, CHALK.feld.dauer); bild.klecks(_q.set(x + (Math.random() - 0.5) * r * 1.6, y + 0.02, z + (Math.random() - 0.5) * r * 1.6), OBEN, (farbNr + 1) % 3, r * 0.45, CHALK.feld.dauer); }
  const zischen = (an) => { if (an === zischt && !an) return; zischt = an; if (klang.ctx) { klang._dauer('chalkDose', 5200, 0.7, an ? 0.13 : 0, an, 'highpass', 0.03); klang._dauer('chalkDruck', 900, 0.8, an ? 0.05 : 0, an, 'bandpass', 0.03); } };
  // Farbkugeln der lebendigen Mauer (Infinity)
  const schaden = () => CHALK.auge.schaden;
  function fliege(dt) {
    for (let i = schuesse.length - 1; i >= 0; i--) {
      const s = schuesse[i], weg = CHALK.auge.tempo * dt; s.t += dt; const a = gefecht.abfrage(s.p, s.d, weg);
      if (a.t < weg - 1e-6 || a.art !== 'welt') {
        const t = gefecht.wirke(s.p, s.d, a, schaden, { stoss: 0.7, farbe: FARBEN[s.farbe], wucht: 0.6 }); schuesse.splice(i, 1);
        if (t.robot) { const g = t.robot.g, kopf = t.robot.kopf || t.robot.kern; anzeige.treffer(kopf, t.tot); klang.marker(t.tot, kopf); bild.klecksAn(g, s.farbe); if (nass.treffer(g)) markiert(g); if (t.tot) c.halt(0.02); }
        else { schuss.funkenWurf(t.punkt, t.normale || _n.copy(s.d).negate(), 6, FARBEN[s.farbe], 3.5); if (t.normale && !(t.kasten && (t.kasten.fangt || t.kasten.auto))) bild.klecks(t.punkt, t.normale, s.farbe, 0.32 + Math.random() * 0.2); stoss(0.04, 700, 0.1 * klemm(1 - t.weit / 40), 'lowpass', 0.7); }
        continue;
      }
      s.p.addScaledVector(s.d, weg); if (s.t * CHALK.auge.tempo > CHALK.auge.reicht) schuesse.splice(i, 1);
    }
  }
  function markiert(g) { ton('triangle', 660, 990, 0.12, 0.12); ton('triangle', 990, 1320, 0.14, 0.08, { bei: 0.07 }); schuss.funkenWurf(_p.set(g.k.x, g.k.y + g.a.h * 0.6, g.k.z), OBEN, 22, FARBEN[1], 5); }

  // ---------- Wohin kommt die Zeichnung? Nie „geht nicht“: ist die Stelle ungeeignet, nimmt sie den nächsten sinnvollen Boden
  function boden(x, y, z) { const u = raum.strahl(x, y, z, 0, -1, 0, 30, gefecht.fuhrpark.kaesten); return u ? y - u.t : raum.gruben.length ? raum.grund(x, z) : 0; }
  function platz(art) {
    const W = B[art]; blick(); const boden_ = art === 'stern' || art === 'hand', a = gefecht.abfrage(_o, _d, W.weit), v = { x: k.x, y: k.y, z: k.z, n: { x: 0, y: 1, z: 0 }, gier: spieler.gier };
    const g = a.art === 'robot' ? a.robot.g : null; const n = a.normale;
    if (g && boden_) { v.x = g.k.x; v.z = g.k.z; v.y = boden(g.k.x, g.k.y + 0.8, g.k.z); return v; }
    if (a.art === 'welt' && a.t < W.weit - 1e-3 && n) {
      if (n.y > 0.7 || art === 'stern') { v.x = a.punkt.x; v.y = a.punkt.y; v.z = a.punkt.z; v.n = { x: n.x, y: n.y, z: n.z }; return v; }
      if (n.y > -0.5 && a.t > 1.2) { const r = art === 'linie' ? 0.5 : 0.9; v.x = a.punkt.x + n.x * r; v.z = a.punkt.z + n.z * r; v.y = boden(v.x, a.punkt.y + 0.1, v.z); return v; }   // gegen eine Wand gezeigt: davor auf den Boden
    }
    const l = Math.hypot(_d.x, _d.z) || 1, x = _d.x / l, z = _d.z / l, h = k.y + 0.9, s = W.notweit ? raum.strahl(k.x, h, k.z, x, 0, z, W.notweit, gefecht.extra) : null, weit = s ? Math.max(0.6, s.t - 0.5) : W.notweit;
    if (W.notweit) { v.x += x * weit; v.z += z * weit; v.y = boden(v.x, h, v.z); }
    return v;
  }
  function baue(art, winkel = 0, s = 1) {
    if (blatt.wechsel > 0) { spaeter = { art, winkel, s }; return true; }   // er holt gerade eine Dose: es entsteht gleich danach
    const g = blatt.passt(art, s);
    const h = art === 'stern' || art === 'dreieck' ? handImBlick(art) : null; if (h) return blatt.zahle(art, g) ? inDieHand(h, art, g) : false;
    const v = platz(art); v.dreh = wandDrehung(spieler.gier, winkel); return !!blatt.zeichne(art, v, g);
  }
  // Justins zwei Kombinationen (18:59): die Bombe in die Hand gemalt wirft sie, das Dreieck auf die Hand lässt sie schnippen
  function handImBlick(art) {
    const b = blatt.liste.find((q) => q.art === 'hand' && !q.wurf && !q.schnipp); if (!b) return null; blick(); const x = b.x - _o.x, y = b.y + B.hand.hoch * b.w * 0.8 - _o.y, z = b.z - _o.z, t = x * _d.x + y * _d.y + z * _d.z, nah = 1.5 * b.w;
    if (t > 0 && t < 40 && Math.hypot(x - _d.x * t, y - _d.y * t, z - _d.z * t) < nah) return b; const p = platz(art); return Math.hypot(p.x - b.x, p.z - b.z) < 1.6 * b.w && Math.abs(p.y - b.y) < 2 ? b : null;
  }
  function inDieHand(b, art, s) {
    b.rest = Math.max(b.rest, 6); ton('triangle', 523, 1046, 0.16, 0.16); ton('triangle', 784, 1568, 0.2, 0.12, { bei: 0.08 }); schuss.funkenWurf(_p.set(b.x, b.y + 1.6 * b.w, b.z), OBEN, 40, FARBEN[art === 'stern' ? 1 : 2], 6);
    if (art === 'stern') { b.wurf = { s, t: 0 }; anzeige.hinweis('HAND + POP: aim, it throws the bomb there', 1.6); } else { b.schnipp = { s, t: -1, gier: spieler.gier }; anzeige.hinweis('HAND + BOUNCE: it flicks them away', 1.6); } return true;
  }

  // ---------- Zeichnen
  function beginne() { malt = { t: 0, uhr: 0, name: null, n: 1 }; eingabe.strich = [{ x: 0, y: 0 }]; }
  function beende(fertig) {
    const p = eingabe.strich, m = malt; eingabe.strich = null; malt = null; kratzen(false); if (!fertig || !p) { bild.strichWeg(null); return; }
    if (weglaenge(p) < ERKENNUNG.mindestWeg) { bild.strichWeg(null); return; }   // nur kurz geklickt
    const e = erkenne(p); probe.strich(e.name, m.t);
    if (!e.name) { bild.strichWeg(null, p); klang.leer(); anzeige.hinweis('That was abstract art', 1.1); return; }
    const vorher = blatt.liste.length ? blatt.liste.at(-1) : null, gut = baue(e.name, e.winkel, strichGroesse(p)), neu = blatt.liste.at(-1) !== vorher ? blatt.liste.at(-1) : blatt.liste.find((q) => q.art === 'hand'); if (gut && (erklaert[e.name] = (erklaert[e.name] || 0) + 1) <= 2) anzeige.hinweis(`${B[e.name].name}: ${B[e.name].tut}`, 2.4);   // die ersten beiden Male steht da, was sie bewirkt
    bild.strichWeg(gut ? e.name : null, p, gut ? neu : null);
  }
  function zeichnen(dt, darf) {
    const start = eingabe.war('rechts'); if (!darf) { if (malt) beende(false); return; }
    if (start && !malt) beginne(); if (!malt) return;
    const echt = dt / (c.zuZweit && c.zuZweit() ? 1 : CHALK.malen.zeit); malt.t += echt; const p = eingabe.strich, neu = p.length - malt.n; malt.laut = Math.max(neu > 0 ? 1 : 0, (malt.laut || 0) - dt * 9); kratzen(true, malt.laut);
    if ((malt.uhr -= echt) <= 0 && neu > 0) { malt.uhr = 0.06; malt.n = p.length; malt.name = p.length > 3 ? erkenne(p).name : null; }
    if (!eingabe.zweit) beende(true);
  }

  let spaeter = null;   // Zeichnung, die auf die neue Dose wartet

  // ---------- Was gerade steht
  const TU = {
    dose: () => { bild.wirfDose(kamera, _d.set(-Math.sin(spieler.gier), 0, -Math.cos(spieler.gier))); klang.schwung(false); ton('triangle', 1900, 1300, 0.09, 0.12, { bei: 0.42 }); ton('triangle', 1500, 1100, 0.07, 0.08, { bei: 0.6 }); },
    neueDose: () => { for (let i = 0; i < 5; i++) { ton('square', 2300 + (i % 2) * 500, 1900, 0.025, 0.07, { bei: 0.12 + i * 0.1 }); } ton('sine', 500, 900, 0.1, 0.08, { bei: 0.62 }); },   // die Kugel klackert beim Schütteln
    gebaut: ({ b }) => {
      bild.neu(b); stoss(0.16, 1900, 0.3, 'bandpass', 0.8); ton('triangle', 392, 784, 0.16, 0.14); ton('sine', 784, 1175, 0.18, 0.08, { bei: 0.07 }); beben(0.12);
      if (b.art === 'linie') {
        b.kasten = schraegerKasten(b.x, b.z, b.breit, B.linie.dick, b.dreh, b.y, b.y + 0.05, { chalk: true, stoff: 'weich', fangt: (s) => { bild.getroffen(b, s); blatt.treffe(b, s.schaden * held.mass * (s.art === 'rakete' ? 2 : 1)); } }); gefecht.heldKaesten.push(b.kasten);
        for (const g of S().gegner) if (g.leben > 0 && Math.abs(g.k.y - b.y) < 2 && inWand(b, g.k, g.a.r)) { const s = Math.sign(-Math.sin(b.dreh) * (g.k.x - b.x) + Math.cos(b.dreh) * (g.k.z - b.z)) || 1; S().treffe(g, 8, false, false, 2, { x: -Math.sin(b.dreh) * s * 7, z: Math.cos(b.dreh) * s * 7, y: 2 }); }
      } else if (b.art === 'kreis') { los(b); heldenbild.ring(b.x, b.z, b.radius * 1.4, FARBEN[0], 0.4, 0.12, b.y); ton('sine', 160, 420, 0.4, 0.24); } else if (b.art === 'hand') { b.greift = []; b.frei = new Set(); }
    },
    weg: ({ b, grund }) => {
      if (b.greift) { for (const h of b.greift) lass(h.g); handLos(); } bild.weg(b, grund); const i = gefecht.heldKaesten.indexOf(b.kasten); if (i >= 0) { b.kasten.aus = true; gefecht.heldKaesten.splice(i, 1); } if (grund === 'raeumen' || grund === 'knall') return;
      if (CHALK.karte.meister && b.art === 'linie' && (grund === 'zeit' || grund === 'kaputt')) platze(b.x, b.y + 1, b.z);
      _p.set(b.x, b.y + (b.art === 'linie' ? 1.2 : 0.3), b.z); schuss.funkenWurf(_p, OBEN, grund === 'kaputt' ? 40 : 16, WEISS, grund === 'kaputt' ? 7 : 3); if (b.art === 'linie') gefecht.bild.rauch.puff(b.x, b.y + 0.8, b.z, 0.9, 1.1);
      if (grund === 'kaputt') { stoss(0.3, 900, 0.35, 'lowpass', 0.6); ton('triangle', 330, 120, 0.25, 0.14); beben(0.15); } else { stoss(0.2, 2600, 0.1, 'highpass', 0.6); ton('sine', 520, 260, 0.2, 0.05); }
    },
  };
  function knall(b) { blatt.zuende(b, 'knall'); platze(b.x + b.n.x * 0.4, b.y + b.n.y * 0.4, b.z + b.n.z * 0.4, b.schaden, b.radius); if (CHALK.karte.meister) blatt.stelle('kreis', { x: b.x, y: b.n.y > 0.7 ? b.y : boden(b.x + b.n.x * 0.5, b.y + 0.1, b.z + b.n.z * 0.5), z: b.z, gier: b.gier }, 2.5, 0.5); }
  function platze(x, y, z, schaden = B.stern.schaden, radius = B.stern.radius, stoss = 0) {
    const L = gefecht.wucht(x, y, z, radius, schaden, 9, 2); if (stoss) for (const g of L) schubs(g, g.k.x - x, g.k.z - z, stoss); for (const g of L) if (nass.an(g) && g.leben > 0) S().treffe(g, schaden * (CHALK.nass.bonus - 1) * 0.7, false, false, 1);
    farbknall(x, y, z, radius, true); klang.explosion(Math.hypot(x - k.x, z - k.z), 0.8); ton('square', 520, 90, 0.22, 0.16); beben(klemm(0.7 - weitWeg({ x, z }) / 30)); if (L.length) { const tot = L.some((g) => g.leben <= 0); anzeige.treffer(false, tot); klang.marker(tot); c.halt(0.04); }
    for (const g of L) if (g.leben > 0) bild.klecksAn(g, 2);
  }
  function farbknall(x, y, z, r, pop = false) { _p.set(x, y, z); for (let i = 0; i < 3; i++) schuss.funkenWurf(_p, OBEN, 26, FARBEN[i], 6 + r); bild.knall(x, y, z, r, pop); { const h = boden(x, y + 0.3, z); if (y - h < 2.5) male(x, h, z, r * 0.8); } for (let i = 0; i < 5; i++) { const w = i * 1.257 + Math.random(), l = r * (0.5 + 0.5 * Math.random()), a = x + Math.cos(w) * l, e = z + Math.sin(w) * l; bild.klecks(_q.set(a, boden(a, y + 0.3, e) + 0.022, e), OBEN, i % 3, 0.5 + Math.random() * 0.5); } }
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
      if (b.art === 'linie') {
        b.kasten.y1 = b.y + Math.max(0.05, b.hoch * f);
        if (b.alter < CHALK.aufbau + dt && k.y < b.kasten.y1 && k.y > b.y - 0.5 && inWand(b, k) && raum.kopffrei(k, k.h + 0.4)) { k.y = b.kasten.y1 + 0.02; k.vy = 0; k.boden = true; }   // unter die Füße gemalt: sie hebt ihn hoch
        for (const g of S().gegner) if (g.leben > 0 && !(g.a.flug > 1) && !g.friedlich && inWand(b, g.k, g.a.r + 0.35) && Math.abs(g.k.y - b.y) < 2.3) { blatt.treffe(b, 26 * S().staerke * (g.a.schwer ? 4 : 1) * dt); if (Math.random() < dt * 4) bild.getroffen(b); if (b.weg) break; }
      } else if (b.art === 'kreis') {
        rolle(b, dt);
      } else if (b.art === 'dreieck') {
        const h = k.y - b.y; if (b.uhr > 0 || f < 1 || spieler.gesperrt || k.vy > 1 || h < -0.2 || h > 0.5 || Math.hypot(k.x - b.x, k.z - b.z) > b.radius + 0.15) continue;
        k.vy = absprung(b.hoehe); k.boden = false; spieler.kante = 0; spieler.schwungUhr = 0.5; spieler.fovKick = 6; beben(0.15); bild.feder(b); ton('sine', 150, 700, 0.3, 0.3); ton('triangle', 300, 1200, 0.22, 0.12, { bei: 0.03 }); schuss.funkenWurf(_p.set(b.x, b.y + 0.2, b.z), OBEN, 20, FARBEN[2], 8); if (CHALK.karte.meister) platze(b.x, b.y + 0.4, b.z); blatt.benutzt(b);
      } else if (b.art === 'stern') {   // grinst, dann knallt es
        b.naehe = klemm(b.alter / B.stern.zuender * 1.6); if (!b.gemeldet && b.alter > B.stern.zuender * 0.3) { b.gemeldet = true; ton('square', 300, 1500, B.stern.zuender * 0.6, 0.08); for (const t of [0, 0.09, 0.18]) ton('square', 700 + t * 2000, 520, 0.06, 0.06, { bei: t }); }
        if (b.alter > B.stern.zuender * 0.65) b.lunte = b.alter - B.stern.zuender * 0.65; if (b.alter >= B.stern.zuender) knall(b);
      } else if (b.art === 'hand') handSchritt(b, dt);
    }
  }

  // BALL schiebt sichtbar weg: Kleine fliegen weit, große Gegner und Bosse nur ein Stück. Den Koloss bewegt nichts
  function schubs(g, x, z, v) { if (!g.stoss || g.leben <= 0) return; const l = Math.hypot(x, z) || 1, st = v * (gross(g) || g.art === 'bulwark' || g.art === 'brecher' ? B.kreis.grossStoss : 1); g.stoss = { x: x / l * st, z: z / l * st, t: 0.6 }; if (st === v && !g.a.flug) g.k.vy = B.kreis.hoch; }

  // ---------- BALL: rollt in Blickrichtung, lenkt etwas auf Gegner zu, prallt an Wänden ab. Kleine liegen danach platt, große und Bosse stoßen ihn zurück
  function los(b) { const v = B.kreis.tempo; Object.assign(b, { ball: { x: b.x, y: b.y + 0.05, z: b.z, vy: 0, r: b.radius * 0.8, h: b.radius * 2, boden: false }, vx: -Math.sin(b.gier) * v, vz: -Math.cos(b.gier) * v, f: 1, wand: 0, getroffen: new Map(), brumm: 0 }); }
  function rolle(b, dt) {
    const K = B.kreis, q = b.ball, v = Math.hypot(b.vx, b.vz) || 1, x0 = q.x, z0 = q.z; let ziel = null, weit = 13;
    for (const g of S().gegner) { if (g.leben <= 0 || g.friedlich || g.inHand || b.getroffen.has(g)) continue; const x = g.k.x - q.x, z = g.k.z - q.z, l = Math.hypot(x, z); if (l < weit && (x * b.vx + z * b.vz) / (l * v || 1) > 0.5) { weit = l; ziel = g; } }
    if (ziel) { const a = Math.atan2(b.vx, b.vz), d = Math.atan2(ziel.k.x - q.x, ziel.k.z - q.z) - a, w = a + klemm(Math.atan2(Math.sin(d), Math.cos(d)), -K.lenkt * dt, K.lenkt * dt); b.vx = Math.sin(w) * v; b.vz = Math.cos(w) * v; }
    raum.bewege(q, b.vx * dt, b.vz * dt, dt, gefecht.fuhrpark.kaesten); const dx = q.x - x0, dz = q.z - z0; b.x = q.x; b.y = q.y; b.z = q.z;
    const px = Math.abs(b.vx) > 1 && Math.abs(dx) < Math.abs(b.vx) * dt * 0.3, pz = Math.abs(b.vz) > 1 && Math.abs(dz) < Math.abs(b.vz) * dt * 0.3;
    if (px || pz) { if (++b.wand > K.wand) { b.rest = 0; } else { if (px) b.vx *= -1; if (pz) b.vz *= -1; b.getroffen.clear(); klang.faust(false); ton('sine', 220, 110, 0.18, 0.2); schuss.funkenWurf(_p.set(q.x, q.y + b.radius, q.z), OBEN, 18, FARBEN[farbNr], 6); } }
    if ((b.brumm -= dt) <= 0) { b.brumm = 0.13; male(q.x, boden(q.x, q.y + 0.4, q.z), q.z, b.radius * 1.15); stoss(0.14, 170, 0.3 * klemm(1 - weitWeg(q) / 30), 'lowpass', 0.8); }
    for (const g of S().gegner) {
      if (g.leben <= 0 || g.friedlich || g.inHand || (b.getroffen.get(g) || 0) > b.alter) continue; const x = g.k.x - q.x, z = g.k.z - q.z, l = Math.hypot(x, z) || 1; if (l > b.radius + g.a.r || g.k.y > q.y + b.radius * 2 || g.k.y + g.a.h < q.y) continue;
      const dick = gross(g), n = b.vx / v, m = b.vz / v, sx = n + x / l, sz = m + z / l; b.getroffen.set(g, b.alter + 1.2); S().treffe(g, b.schaden * b.f * (dick ? K.gross : 1), false, false, 3, { x: n * K.stoss, z: m * K.stoss, y: dick ? 0 : 2 }); schubs(g, sx, sz, K.stoss * b.w); anzeige.treffer(false, g.leben <= 0); klang.marker(g.leben <= 0); klang.faust(true); beben(klemm(0.35 - weitWeg(q) / 60));   // weg in Rollrichtung und zur Seite
      if (g.leben > 0) { bild.klecksAn(g, farbNr); if (nass.treffer(g, true)) markiert(g); if (!dick) { S().betaeube(g, K.platt); g.geworfen = K.platt; } } bild.comic.los('SPLAT', g.k.x, g.k.y + g.a.h + 0.4, g.k.z, 1.7);
      if (dick) { const u = (b.vx * x + b.vz * z) / (l * l); if (u > 0) { b.vx -= 2 * u * x; b.vz -= 2 * u * z; } }
    }
    const Q = S().geschosse; for (let i = Q.length - 1; i >= 0; i--) { const e = Q[i]; if (!e.freund && Math.hypot(e.x - q.x, e.y - q.y - b.radius, e.z - q.z) < b.radius + 0.25) { Q.splice(i, 1); schuss.funkenWurf(_p.set(e.x, e.y, e.z), OBEN, 6, FARBEN[farbNr], 4); } }   // Schüsse bleiben in der Farbe stecken
    if (b.rest <= dt * 1.5) { blatt.zuende(b, 'knall'); const N = K.knall, gr = CHALK.karte.meister ? B.stern : N; platze(q.x, q.y + b.radius, q.z, gr.schaden * b.s * b.f, gr.radius * b.w, N.stoss * b.w); }
  }

  // ---------- Die Hand: knackt mit den Knöcheln, packt zu, quetscht. Stirbt jemand in ihr, zerdrückt sie ihn. Große hält sie nur kurz und zerdrückt sie nie
  const lass = (g) => { if (g.inHand) { g.inHand = null; g.k.vy = 0; } };
  const greifbar = (b, r) => S().gegner.filter((g) => g.leben > 0 && !g.friedlich && !g.inHand && !(b.frei && b.frei.has(g)) && Math.abs(g.k.y - b.y) < 3.2 && Math.hypot(g.k.x - b.x, g.k.z - b.z) < r + g.a.r).sort((p, q) => Math.hypot(p.k.x - b.x, p.k.z - b.z) - Math.hypot(q.k.x - b.x, q.k.z - b.z));
  // Die Roboter gehen auch auf die Hand los (Justin, 22:37): wer näher an ihr steht als an Chalk, greift sie an; Schüsse und Schläge beschädigen sie
  const handOrt = { h: 2.6, r: 0.7, vx: 0, vz: 0, boden: true, falsch: true };
  function handGefahr(b, dt) {
    const Q = S().geschosse, r = 0.6 * b.w, h = 2.9 * b.w; let wehe = 0;
    for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; if (q.freund || q.y < b.y || q.y > b.y + h) continue; const n = 1.5 * dt, x0 = q.x - q.vx * n - b.x, z0 = q.z - q.vz * n - b.z, dx = q.vx * n, dz = q.vz * n, l = dx * dx + dz * dz, t = l > 0 ? klemm(-(x0 * dx + z0 * dz) / l) : 0; if (Math.hypot(x0 + dx * t, z0 + dz * t) > r) continue; Q.splice(i, 1); wehe += q.schaden * (q.art === 'rakete' ? 2 : 1); schuss.funkenWurf(_p.set(q.x, q.y, q.z), _n.set(-q.vx, -q.vy, -q.vz).normalize(), 6, FARBEN[1], 4); }
    Object.assign(handOrt, { x: b.x, y: b.y, z: b.z, h: 2.6 * b.w });
    for (const g of S().gegner) {
      if (g.lockt === handOrt) g.lockt = null; if (g.lockt || g.leben <= 0 || g.friedlich || g.boss || g.inHand) continue; const l = Math.hypot(g.k.x - b.x, g.k.z - b.z);
      if (l < B.hand.lockt && l < Math.hypot(g.k.x - k.x, g.k.z - k.z) + 2) { g.lockt = handOrt; if (!(g.a.flug > 1) && l < r + g.a.r + 1.1) wehe += 26 * S().staerke * (g.a.schwer ? 4 : 1) * dt; }
    }
    if (wehe > 0) { b.weh = 0.16; blatt.treffe(b, wehe); }
  }
  const handLos = () => { for (const g of S().gegner) if (g.lockt === handOrt) g.lockt = null; };
  // Wohin die Hand wirft: wohin Chalk zielt. Schaut er noch die Hand an, zum nächsten Gegner, sonst geradeaus
  function wurfZiel(b) {
    const N = B.hand.wurf, punkt = (px, py, pz) => ({ k: { x: px, y: py, z: pz }, a: { h: 0 }, leben: 1 }); blick(); const a = gefecht.abfrage(_o, _d, N.ziel); if (a.art === 'robot') return a.robot.g;
    const x = b.x - _o.x, y = b.y + 1.5 * b.w - _o.y, z = b.z - _o.z, t = x * _d.x + y * _d.y + z * _d.z, aufHand = t > 0 && Math.hypot(x - _d.x * t, y - _d.y * t, z - _d.z * t) < 1.4 * b.w;
    const l = a.art === 'welt' ? a.t : N.ziel, px = _o.x + _d.x * l, py = _o.y + _d.y * l, pz = _o.z + _d.z * l; if (!aufHand) return punkt(px, Math.max(py, boden(px, py + 0.5, pz)), pz);
    let w = N.weit, ziel = null; for (const g of S().gegner) { if (g.leben <= 0 || g.friedlich || g.inHand) continue; const e = Math.hypot(g.k.x - b.x, g.k.z - b.z); if (e < w && raum.sicht(b.x, b.y + 2 * b.w, b.z, g.k.x, g.k.y + g.a.h * 0.6, g.k.z)) { w = e; ziel = g; } }
    if (ziel) return ziel; const gx = b.x - Math.sin(spieler.gier) * N.weit, gz = b.z - Math.cos(spieler.gier) * N.weit; return punkt(gx, boden(gx, b.y + 2, gz), gz);
  }
  function handSchritt(b, dt) {
    handGefahr(b, dt); b.weh = Math.max(0, (b.weh || 0) - dt); if (b.weg) return;
    const H = B.hand; b.phase = 'offen'; b.schau = b.schau || k;
    if (b.alter < H.knack) { b.phase = 'knack'; const n = Math.floor(b.alter / H.knack * 4); if (n > (b.knackt || 0)) { b.knackt = n; stoss(0.05, 1500 + n * 300, 0.4, 'bandpass', 3); ton('square', 240 + n * 40, 90, 0.04, 0.1); } return; }
    if (b.wurf) {   // Stern in der Hand
      const W = b.wurf, N = H.wurf; W.t += dt; b.phase = W.t < N.greifen ? 'greifen' : W.t < N.ausholen - N.schwung ? 'halten' : 'wurf';
      const z = b.phase === 'wurf' ? wurfZiel(b) : null; b.schau = z ? z.k : k;   // beim Halten zeigt sie Chalk den Stern
      if (W.t >= N.ausholen) {
        sterne.push({ x: b.x, y: b.y + 2.5 * b.w, z: b.z, t: 0, g: z, frei: true, tempo: N.tempo, schaden: B.stern.schaden * W.s, radius: B.stern.radius * Math.sqrt(W.s) }); b.wurf = null; b.warf = 0.3; klang.schwung(true); ton('triangle', 300, 1400, 0.25, 0.2); beben(0.15);
      }
    } else if (b.schnipp) {   // Dreieck auf der Hand
      const F = b.schnipp, N = H.schnipp, r = N.radius * b.w; b.phase = 'schnipp'; if (F.t < 0 && (b.greift.length || greifbar(b, r).length)) F.t = 0;
      if (F.t >= 0 && (F.t += dt) >= N.zeit) {
        const L = [...b.greift.map((h) => h.g), ...greifbar(b, r)], fx = -Math.sin(F.gier), fz = -Math.cos(F.gier); for (const h of b.greift) lass(h.g); b.greift = []; let tot = false;
        for (const g of new Set(L)) { const st = N.stoss * (gross(g) ? 0.25 : 1); S().treffe(g, N.schaden * F.s, false, false, 4, { x: fx * st, z: fz * st, y: N.hoch }); if (g.stoss && g.leben > 0 && !gross(g)) { g.stoss = { x: fx * st, z: fz * st, t: 0.7 }; g.k.vy = N.hoch; g.geworfen = 0.9; g.mit = null; } bild.klecksAn(g, 2); tot = tot || g.leben <= 0; }
        anzeige.treffer(false, tot); klang.marker(tot); klang.faust(true); ton('sine', 150, 900, 0.3, 0.3); beben(0.35); c.halt(0.05); bild.comic.los('FLICK', b.x + fx, b.y + 2.6, b.z + fz, 2.2); blatt.zuende(b, 'verbraucht'); return;
      }
    }
    if (b.warf > 0) { b.warf -= dt; b.phase = 'geworfen'; }
    if (!b.schnipp && b.greift.length < b.zahl && !(b.warf > 0) && !(b.wurf && b.wurf.ziel)) for (const g of greifbar(b, b.radius).slice(0, b.zahl - b.greift.length)) {
      if (!b.greift.length) { b.halt0 = b.halt; b.rest = Math.max(b.rest, b.halt + 0.2); } b.greift.push({ g, t: 0, takt: 0, x: g.k.x, y: g.k.y, z: g.k.z }); g.inHand = b; g.stoss = null; g.zug = null; stoss(0.14, 420, 0.5, 'lowpass', 0.8); ton('sine', 320, 110, 0.18, 0.25); beben(0.15); bild.klecksAn(g, 0); if (nass.treffer(g, true)) markiert(g);
    }
    if (b.greift.length && b.phase === 'offen') b.phase = 'griff';
    for (let i = b.greift.length - 1; i >= 0; i--) {
      const h = b.greift[i], g = h.g, G = gross(g); h.t += dt;
      if (g.leben <= 0) { b.greift.splice(i, 1); g.inHand = null; if (!G) zerdruecke(b, g); continue; }
      if (h.t > (G ? H.haltGross : b.halt)) { b.greift.splice(i, 1); b.frei.add(g); lass(g); continue; }
      if (!G) { const f = klemm(h.t / 0.18), w = i * 2.4 + 0.6, l = b.greift.length > 1 ? 0.42 * b.w : 0; g.k.x = h.x + (b.x + Math.cos(w) * l - h.x) * f; g.k.z = h.z + (b.z + Math.sin(w) * l - h.z) * f; g.k.y = h.y + (b.y + Math.max(0.1, H.hoch * b.w - g.a.h * 0.55) - h.y) * f + 0.03 * Math.sin(h.t * 40); g.k.vy = 0; S().betaeube(g, 0.2); }
      if ((h.takt += dt) >= 0.25) { h.takt -= 0.25; S().treffe(g, b.schaden * 0.25 * (G ? 0.5 : 1), false, false, 1); stoss(0.05, 700, 0.12, 'bandpass', 2); }
    }
  }
  function zerdruecke(b, g) { const x = b.x, y = b.y + B.hand.hoch * b.w, z = b.z; b.druck = 0.4; farbknall(x, y, z, 1.8); bild.comic.los('CRUNCH', x, y + 1.6, z, 2.2); klang.faust(true); stoss(0.3, 260, 0.6, 'lowpass', 0.6); for (let i = 0; i < 4; i++) stoss(0.04, 1800 - i * 250, 0.3, 'bandpass', 3, { bei: i * 0.03 }); beben(0.4); c.halt(0.06); gefecht.bild.rauch.puff(x, y, z, 0.9, 1.2); if (g.starr !== undefined) g.starr = 0; }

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
      const q = sterne[i], l0 = { x: q.g.k.x, y: q.g.k.y + q.g.a.h * 0.5, z: q.g.k.z }, l = Math.hypot(l0.x - q.x, l0.y - q.y, l0.z - q.z) || 1, w = (q.tempo || DOODLE.stern.tempo) * dt; q.t += dt; const wand = q.frei && l > w + 0.6 ? raum.strahl(q.x, q.y, q.z, (l0.x - q.x) / l, (l0.y - q.y) / l, (l0.z - q.z) / l, w, gefecht.fuhrpark.kaesten) : null; if (wand) { sterne.splice(i, 1); const v = Math.max(0, wand.t - 0.2) / l; platze(q.x + (l0.x - q.x) * v, q.y + (l0.y - q.y) * v, q.z + (l0.z - q.z) * v, q.schaden, q.radius); continue; } if (l < w + 0.6 || q.t > 2) { sterne.splice(i, 1); platze(q.x, q.y, q.z, q.schaden || DOODLE.stern.schaden, q.radius); continue; } q.x += (l0.x - q.x) / l * w; q.y += (l0.y - q.y) / l * w; q.z += (l0.z - q.z) / l * w;
    }
    if (!doodle) return; const D = doodle, Q = S().geschosse;
    for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; if (q.freund || !D.trifft(q)) continue; Q.splice(i, 1); D.nimmSchaden(q.schaden * (q.art === 'rakete' ? 2 : 1)); schuss.funkenWurf(_p.set(q.x, q.y, q.z), _n.set(-q.vx, -q.vy, -q.vz).normalize(), 6, FARBEN[D.panzer > 0 ? 2 : 1], 4); }
    for (const g of S().gegner) { const lock = D.da && g.leben > 0 && !g.friedlich && !g.boss && Math.hypot(g.k.x - D.x, g.k.z - D.z) < Math.hypot(g.k.x - k.x, g.k.z - k.z) + 4; g.lockt = lock ? lockziel(D) : null; if (lock && !(g.a.flug > 1) && Math.hypot(g.k.x - D.x, g.k.z - D.z) < D.k.r + g.a.r + 1) D.nimmSchaden(18 * S().staerke * (g.a.schwer ? 3 : 1) * dt); }
    if (D.da && (brummt -= dt) <= 0) { brummt = 2.2 + Math.random() * 2; brumm(0.9 + Math.random() * 0.5, 0.35, 0.14); }
    for (const e of D.schritt(dt, { gegner: S().gegner, held: k, bauten: blatt.liste, fertig: (b) => aufbau(b) >= 1, boden, bewege: (q, x, z, t) => raum.bewege(q, x, z, t, gefecht.fuhrpark.kaesten) })) DO[e.typ](e, D);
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
    tritt: (e, D) => { const b = e.b, z = D.ziel, v = B.kreis.tempo * DOODLE.tritt.tempo; if (b.weg || !b.ball) return; const x = z ? z.k.x - b.x : -Math.sin(D.gier), y = z ? z.k.z - b.z : -Math.cos(D.gier), l = Math.hypot(x, y) || 1; b.vx = x / l * v; b.vz = y / l * v; b.f = DOODLE.tritt.kraft; b.getreten = true; b.rest = Math.max(b.rest, 3); b.getroffen.clear(); klang.faust(true); ton('sine', 120, 520, 0.3, 0.3); beben(0.3); bild.comic.los('KICK', b.x, b.y + 2.4, b.z, 2.2); },
    greift: (e) => { blatt.zuende(e.b, 'knall'); ton('square', 420, 640, 0.08, 0.1); },
    sog: (e, D) => { if (e.erst) { brumm(0.6, 1, 0.4); ton('sine', 90, 420, 1.1, 0.3); bild.comic.los('SLURP', D.x, D.y + 4.6, D.z, 1.9); } const F = DOODLE.sog; for (const g of e.liste) { if (!g.boss) S().ziehe(g, D.x, D.z, F.tempo * (g.a.schwer ? 0.5 : 1), F.nah + g.a.r); if (Math.random() < 0.35) schuss.funkenWurf(_p.set(g.k.x, g.k.y + g.a.h * 0.5, g.k.z), _n.set(D.x - g.k.x, 0.4, D.z - g.k.z).normalize(), 3, FARBEN[Math.floor(Math.random() * 3)], 9); } },
    schild: (e) => { blatt.zuende(e.b, 'kaputt'); brumm(1.4, 0.3, 0.3); for (const t of [0.15, 0.35, 0.55]) ton('square', 180, 90, 0.08, 0.12, { bei: t }); anzeige.hinweis('Doodle grabs the wall: +450 shield', 1.4); },
    schwung: (e, D) => { sterne.push({ x: e.x, y: e.y, z: e.z, t: 0, g: e.g }); klang.schwung(true); ton('triangle', 300, 1400, 0.25, 0.2); beben(0.15); },
    ende: (e, D) => { lockeAus(); klang.superEnde(); for (const [i, h] of [0.6, 2, 3.4].entries()) { bild.knall(D.x, D.y + h, D.z, 3.2); schuss.funkenWurf(_p.set(D.x, D.y + h, D.z), OBEN, 40, FARBEN[i], 9); } farbspritzer(D.x, D.y, D.z, 4.5); hinterlasse(D); ton('triangle', 880, 440, 0.6, 0.14); if (e.grund === 'zeit') sprich('See you in my next nightmare, buddy.'); },
  };
  // Doodles Abschied: auf der nächsten freien Wand bleibt ein Graffiti von ihm, ohne Wand ein Lächeln auf dem Boden
  function hinterlasse(D) {
    let best = null; const o = V().set(D.x, D.y + 2.1, D.z), d = V(); for (let i = 0; i < 24; i++) { const w = i * 0.2618; d.set(Math.cos(w), 0, Math.sin(w)); const a = gefecht.abfrage(o, d, 22); if (a.art !== 'welt' || !a.normale || a.t > 21.9 || Math.abs(a.normale.y) > 0.2 || (best && a.t >= best.t)) continue; if (a.kasten && (a.kasten.fangt || a.kasten.rand || a.kasten.auto || a.kasten.y1 - a.kasten.y0 < 3.6)) continue;
      const n = a.normale, p = a.punkt; let eben = true; for (const [s, h] of [[1.3, 1.2], [-1.3, 1.2], [1.3, -1.4], [-1.3, -1.4]]) { const q = V().set(p.x + n.x * 0.6 - n.z * s, p.y + h, p.z + n.z * 0.6 + n.x * s), z = gefecht.abfrage(q, V().set(-n.x, 0, -n.z), 1); if (z.art !== 'welt' || !z.normale || Math.abs(z.t - 0.6) > 0.12) { eben = false; break; } } if (eben) best = { t: a.t, p: p.clone(), n: V().set(n.x, 0, n.z).normalize() }; }
    if (best) bild.wandbild(best.p, best.n, !!D.wand); else if (!D.wand) bild.laecheln(D.x, boden(D.x, D.y + 0.5, D.z) + 0.03, D.z, D.gier); return best;
  }
  function farbspritzer(x, y, z, r) { for (let i = 0; i < 12; i++) { const w = i * 0.524 + Math.random() * 0.4, l = r * (0.35 + 0.65 * Math.random()), a = x + Math.cos(w) * l, e = z + Math.sin(w) * l; bild.klecks(_q.set(a, boden(a, y + 0.6, e) + 0.022, e), OBEN, i % 3, 0.35 + Math.random() * 0.6); } }

  // ---------- Bunter Boden: er schneller, Gegner langsamer; Markierte rutschen aus. Wer darauf fällt, füllt die Dose
  function farbSchritt(dt) {
    felder.schritt(dt); const zuZweit = malt && c.zuZweit && c.zuZweit(), N = CHALK.feld;
    spieler.tempoF = k.boden && felder.an(k) ? N.lauf : 1;
    for (const g of S().gegner) {
      const auf = g.leben > 0 && !(g.a.flug > 1) && felder.an(g.k, g.a.r * 0.5);
      if (auf && !klebt.has(g)) { klebt.add(g); g.tempoF = (g.tempoF || 1) * N.gegner; } else if (!auf && klebt.has(g) && g.leben > 0) loese(g);
      if (auf && nass.an(g) && !gross(g) && !g.inHand) { const u = (rutschen.get(g) || 0) - dt; if (u <= 0) { rutschen.set(g, N.rutsch.alle); S().betaeube(g, N.rutsch.liegt); g.geworfen = N.rutsch.liegt; ton('sine', 900, 240, 0.25, 0.12); schuss.funkenWurf(_p.set(g.k.x, g.k.y + 0.2, g.k.z), OBEN, 12, FARBEN[farbNr], 4); } else rutschen.set(g, u); }
      if (nass.an(g) && !(g.a.flug > 1) && g.leben > 0) male(g.k.x, g.k.y, g.k.z, 0.6);   // Markierte ziehen eine Spur
      const f = g.leben <= 0 ? 0 : zuZweit && Math.hypot(g.k.x - k.x, g.k.z - k.z) < CHALK.malen.nah ? CHALK.malen.gegner : 0;
      if (f) { g.zeitF = f; zaeh.add(g); } else if (zaeh.delete(g)) g.zeitF = 0;
    }
    for (const g of klebt) if (g.leben <= 0) { klebt.delete(g); rutschen.delete(g); blatt.dazu(N.zurueck); farbknall(g.k.x, g.k.y + g.a.h * 0.4, g.k.z, 1.5); ton('triangle', 440, 1320, 0.2, 0.12); if (Math.random() < 0.12) sprich('Refill! Thanks, pal.'); schluepfe(g); }
    smileySchritt(dt);
  }
  // ---------- Kleine Smileys: aus dem Klecks eines Gefallenen, höchstens drei. Mit Doodle laufen sie ihm nach und gehen auf sein Ziel
  function schluepfe(g) { const y = boden(g.k.x, g.k.y + 0.5, g.k.z); if (y < g.k.y - 3 || g.k.faellt || !smileys.dazu(g.k.x, y, g.k.z, Math.atan2(k.x - g.k.x, k.z - g.k.z))) return; ton('sine', 420, 980, 0.12, 0.14); ton('sine', 700, 1500, 0.1, 0.1, { bei: 0.1 }); }
  function smileySchritt(dt) {
    const D = doodle && doodle.da ? doodle : null;
    for (const e of smileys.schritt(dt, { gegner: S().gegner, chef: D && { x: D.x, z: D.z, ziel: D.ziel }, bewege: (q, x, z, t) => raum.bewege(q, x, z, t, gefecht.fuhrpark.kaesten) })) {
      const q = e.s.k; if (e.typ === 'hopp') { ton('sine', 300 + (e.s.nr % 3) * 60, 520, 0.05, 0.05 * klemm(1 - weitWeg(q) / 20)); continue; } if (e.typ === 'sprung') { ton('triangle', 500, 1100, 0.14, 0.12 * klemm(1 - weitWeg(q) / 30)); continue; }
      male(q.x, q.y, q.z, 1.3); farbknall(q.x, q.y + 0.3, q.z, SMILEY.radius); stoss(0.12, 1500, 0.3 * klemm(1 - weitWeg(q) / 30), 'lowpass', 0.8); if (!e.g) continue;
      const L = S().gegner.filter((g) => g.leben > 0 && !g.friedlich && Math.hypot(g.k.x - q.x, g.k.z - q.z) < SMILEY.radius + g.a.r && Math.abs(g.k.y - q.y) < 2.5);
      for (const g of L) { S().treffe(g, SMILEY.schaden, false, false, 1); if (g.leben > 0) { bild.klecksAn(g, e.s.nr % 3); if (nass.treffer(g)) markiert(g); } else if (!klebt.has(g)) schluepfe(g); }   // stirbt der auch, kommt der nächste
    }
  }
  function loese(g) { klebt.delete(g); rutschen.delete(g); g.tempoF = (g.tempoF || 1) / CHALK.feld.gegner; }
  const gezaehlt = new WeakSet();
  // Nach einem Kampf bleibt ein Graffiti an der Wand (19:02)
  function graffiti(dt) {
    let lebt = false; for (const g of S().gegner) { if (g.leben > 0) lebt = lebt || !g.friedlich; else if (!gezaehlt.has(g)) { gezaehlt.add(g); kampf.tote++; kampf.ruhe = 0; } }
    if (lebt) { kampf.ruhe = 0; return; } if (kampf.tote >= 4 && (kampf.ruhe += dt) > 1.6) { kampf.tote = 0; kampf.ruhe = 0; hinterlasse({ x: k.x, y: k.y, z: k.z, gier: spieler.gier, wand: true }); }
  }

  // ---------- Radierer: ein Loch in die Welt (18:46). Geschosse vor ihm verschwinden dabei
  function radiere() {
    const R = CHALK.radierer; if (radUhr > 0) { klang.leer(); return; } wischt = R.zeit; bild.radiere(); klang.schwung(true); stoss(0.28, 1100, 0.3, 'bandpass', 0.5); for (let i = 0; i < 4; i++) stoss(0.06, 2600, 0.14, 'highpass', 0.7, { bei: i * 0.07 }); blick();
    const a = gefecht.abfrage(_o, _d, R.weit), g = a.art === 'robot' ? a.robot.g : null, n = a.normale; let L = null;
    if (g && !(g.a.flug > 1)) L = schacht({ x: g.k.x, y: boden(g.k.x, g.k.y + 0.5, g.k.z), z: g.k.z }); else if (a.art === 'welt' && a.t < R.weit - 1e-3 && n && !(a.kasten && a.kasten.chalk)) L = n.y > 0.7 ? schacht(a.punkt) : Math.abs(n.y) < 0.5 ? bohre(raum, a.punkt, n, gefecht.extra, GRENZE) : null;
    const zuDick = L && !L.boden && !sauber(raum, L, gefecht.extra);   // kein sauberes Loch: nichts passiert und es kostet keine Abklingzeit
    if (!L || zuDick) { wischt = 0; klang.leer(); anzeige.hinweis(zuDick ? 'No way through here' : 'Aim at a wall, a car or the ground', 1.2); return; }
    radUhr = R.abklingen; L.davor = { x: k.x, y: k.y, z: k.z }; for (const alt of [...loecher]) if (!!alt.boden === !!L.boden) alt.rest = Math.min(alt.rest, 0); loecher.push(L); if (!L.boden) raum.loecher.push(L); else L.drin = new Map(); bild.loch(L); ton('sine', 700, 160, 0.4, 0.2); schuss.funkenWurf(_p.set(L.x, L.boden ? L.y + 0.1 : L.y0 + 1.2, L.z), L.boden ? OBEN : _n.set(L.nx, 0.2, L.nz), 40, WEISS, 5);
    if (!L.boden) anzeige.hinweis('Through the wall!', 1.2);
  }
  // aus dem Loch hinaus, bevor es zugeht. Landet er dabei in einer Wand oder unter der Erde, steht er wieder dort, wo er radiert hat
  function raus(L) {
    hinaus(L, k); k.y = Math.max(k.y, raum.grund(k.x, k.z));
    if (raum.innen(k.x, k.y + 0.6, k.z) || raum.innen(k.x, k.y + 1.6, k.z)) { Object.assign(k, L.davor); k.vy = 0; }
  }
  function lochSchritt(dt) {
    for (let i = loecher.length - 1; i >= 0; i--) {
      const L = loecher[i], R = CHALK.radierer; L.t += dt; L.rest -= dt;
      if (L.boden) {
        if (L.rest > 0) for (const g of S().gegner) { if (g.leben <= 0 || g.a.flug > 1 || g.friedlich || g.inHand || L.drin.has(g) || Math.abs(g.k.y - L.y) > 0.8 || Math.hypot(g.k.x - L.x, g.k.z - L.z) > L.r) continue; L.drin.set(g, { t: 0, dick: gross(g) || g.leben > 250 }); klang.schwung(true); ton('sine', 900, 120, 0.6, 0.18); }
        for (const [g, h] of L.drin) { h.t += dt; if (h.dick) { if (h.t < R.boden.steckt && g.leben > 0) S().betaeube(g, 0.2); if (!h.aua) { h.aua = true; S().treffe(g, R.boden.schaden, false, false, 3); } continue; } if (g.leben <= 0) continue; g.k.faellt = true; g.k.x += (L.x - g.k.x) * Math.min(1, dt * 8); g.k.z += (L.z - g.k.z) * Math.min(1, dt * 8); S().betaeube(g, 0.3); if (h.t > R.boden.fall) { g.k.faellt = false; g.k.y = L.y; g.k.vy = 0; g.ruestung = 0; g.schild = 0; g.leise = true; S().treffe(g, g.leben + 1, false, false, 3); anzeige.treffer(false, true); klang.marker(true); bild.comic.los('BLOP', L.x, L.y + 1.6, L.z, 1.8); } }
        if (L.rest <= 0) { for (const g of L.drin.keys()) g.k.faellt = false; loecher.splice(i, 1); bild.lochZu(L); }
      } else if (L.rest <= 0) {   // wer noch darin steckt: Helden hält es offen, Gegner quetscht es hinaus
        if (drin(L, k) && L.rest > -6) continue; if (drin(L, k)) raus(L); raum.loecher.splice(raum.loecher.indexOf(L), 1); loecher.splice(i, 1); bild.lochZu(L); ton('sine', 160, 640, 0.3, 0.14);
        for (const g of S().gegner) if (g.leben > 0 && drin(L, g.k)) { hinaus(L, g.k); S().treffe(g, 120, false, false, 3); bild.klecksAn(g, 1); }
      }
    }
  }
  function wische(dt) {
    if (wischt <= 0) return; wischt -= dt; const Q = S().geschosse, R = CHALK.radierer, c0 = Math.cos(R.winkel); blick();
    for (let i = Q.length - 1; i >= 0; i--) { const s = Q[i]; if (s.freund || s.art === 'rakete') continue; const x = s.x - _o.x, y = s.y - _o.y, z = s.z - _o.z, l = Math.hypot(x, y, z) || 1; if (l > R.weit || ((x * _d.x + y * _d.y + z * _d.z) / l < c0 && l > 1.5)) continue; Q.splice(i, 1); schuss.funkenWurf(_p.set(s.x, s.y, s.z), OBEN, 6, WEISS, 2); ton('sine', 900, 500, 0.05, 0.04); }
  }

  function raeume() { zischen(false); spieler.tempoF = 1; if (malt) beende(false); eingabe.strich = null; blatt.raeume(); melde(); gefecht.heldKaesten.length = 0; schuesse = []; felder.L.length = 0; smileys.neu(); spaeter = null; for (const g of [...klebt]) loese(g); for (const g of zaeh) g.zeitF = 0; zaeh.clear(); for (const L of loecher) { if (L.boden) for (const g of L.drin.keys()) g.k.faellt = false; else { raum.loecher.splice(raum.loecher.indexOf(L), 1); if (drin(L, k)) raus(L); } bild.lochZu(L, true); } loecher = []; kampf = { tote: 0, ruhe: 0 }; nass.neu(); lockeAus(); doodle = klein = null; sterne = []; bild.leeren(); kratzen(false); wischt = 0; }
  const melde = () => { for (const e of blatt.ereignisse()) TU[e.typ](e); };

  return {
    waffe, blatt, nass, felder, smileys, probe, get loecher() { return loecher; }, get weltzeit() { return malt && !(c.zuZweit && c.zuZweit()) ? CHALK.malen.zeit : 1; }, ansicht: bild, nahkampf: false, baue, platz, get malt() { return malt; }, get schuesse() { return schuesse; }, get doodle() { return doodle; }, get klein() { return klein; }, laden(x = 1) { voll = x; },
    neu(ganz) { raeume(); waffe.neu(); blatt.neu(); if (ganz) { probe.neu(); voll = 0; } summe = S().schadenSumme; radUhr = 0; held.schirm = null; schuss.tritt = 0; hole(); bild.zeige(true); },
    aufraeumen(grund) { if (grund === 'pause') { kratzen(false); zischen(false); if (malt) beende(false); return; } raeume(); if (grund === 'wechsel') bild.zeige(false); },
    schritt(dt, darf) {
      radUhr = Math.max(0, radUhr - dt); spruch -= dt;
      if (eingabe.war('schau') && darf) bild.ansehen(); if (eingabe.war('nachladen') && darf) blatt.wechsle(); if (spaeter && blatt.wechsel <= 0) { const q = spaeter; spaeter = null; if (darf) baue(q.art, q.winkel, q.s); }
      for (const t of ['umschalt', 'ausweichen', 'nahkampf']) eingabe.war(t); const kraft = eingabe.war('kraft'), ulti = eingabe.war('super');
      zeichnen(dt, darf); for (const t of ['waffe1', 'waffe2', 'waffeRad']) eingabe.war(t);
      if (darf && kraft) radiere();
      spieler.ruhig = !!(darf && !malt && eingabe.feuer) && !unten();   // nach unten gesprüht rennt er weiter (20:05)
      for (const e of waffe.schritt(dt, { feuer: darf && eingabe.feuer && !malt })) spruehe();
      zischen(waffe.an); meisterwerk(dt, darf && ulti); fliege(dt); blatt.schritt(dt); melde(); arbeite(dt); wische(dt); farbSchritt(dt); lochSchritt(dt); graffiti(dt); melde();
      for (const g of nass.schritt(dt)) { const y = g.k.y + g.a.h * 0.5, N = CHALK.nass.knall; farbknall(g.k.x, y, g.k.z, N.radius); gefecht.wucht(g.k.x, y, g.k.z, N.radius, N.schaden, 5, 1); stoss(0.25, 1200, 0.3, 'lowpass', 0.6); if (CHALK.karte.ansteckung) for (const h of S().gegner) if (h.leben > 0 && !h.friedlich && Math.hypot(h.k.x - g.k.x, h.k.z - g.k.z) < CHALK.karte.ansteckung && nass.treffer(h, true)) { bild.klecksAn(h, 1); markiert(h); } if (Math.random() < 0.15) sprich('Now that is a splash of colour.'); }
    },
    bild(dt) { bild.schritt(dt, { kamera, spieler, waffe, blatt, nass, schuesse, malt, strich: eingabe.strich, gegner: S().gegner, probe, boden, doodle, klein, smileys: smileys.L, sterne, ulti: ultiStand(), radierer: radUhr / CHALK.radierer.abklingen }); },
    anzeige() {
      return {
        munition: { zahl: '', max: 0, knapp: blatt.farbe < 15, balken: 0 },
        chips: [{ a: klemm(blatt.farbe / B.dreieck.kosten), an: !!malt }, { a: 1 - radUhr / CHALK.radierer.abklingen, an: wischt > 0 }],
        ulti: ultiStand(), spalt: malt ? 30 : 10 + Math.min(6, spieler.tempo * 0.5), laedt: 0,
      };
    },
  };
}
