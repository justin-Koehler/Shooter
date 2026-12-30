// Zerstörbare Umgebung: Schaden, Zustände, Wechselwirkungen, Aufstellung in Brooklyn, Bruchstücke.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Bruch, BRUCH, ARTEN } from '../quelle/bruch.js';
import { bruchPlan, vorbereite, LOSE_B } from '../quelle/bruchplan.js';
import { bauBruch } from '../quelle/bruchformen.js';
import { planeBrooklyn, HAEUSER } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';

const ding = (art, x = 0, z = 0, mehr = {}) => ({ art, x, y: 0, z, a: 0, w: 1, d: 0.5, h: 1.5, ...mehr });
const robo = (x, z) => ({ leben: 100, a: { r: 0.4, h: 1.8 }, k: { x, y: 0, z } });
const welt = (mehr = {}) => { const log = []; return { log, u: { held: null, gegner: [], felder: [], betaeube: (g, t) => { g.starr = t; log.push(['starr', t]); }, schade: (g, w) => { g.leben -= w; log.push(['schaden', w]); }, ...mehr } }; };

test('drei Zustände: heil, beschädigt, zerbrochen; danach ist der Weg frei', () => {
  const b = new Bruch([ding('schaufenster')]), o = b.liste[0], W = welt(); b.schritt(0, W.u);
  b.treffe(0, 14); assert.equal(o.stufe, 1); assert.equal(o.kaesten[0].aus, false);
  b.treffe(0, 14); b.treffe(0, 14); assert.equal(o.stufe, 2); assert.equal(o.kaesten[0].aus, true);
  assert.deepEqual(b.schritt(0.01, W.u).filter((e) => e.typ === 'bruch').map((e) => [e.typ, e.neu]), [['bruch', 1], ['bruch', 2]]);
  assert.equal(b.treffe(0, 50), false, 'Zerbrochenes bricht nicht noch einmal');
  b.neu(); assert.equal(o.stufe, 0); assert.equal(o.kaesten[0].aus, false);
});
test('die Axt bricht die Holztür mit drei Hieben und zeigt dabei die Stufen, das Gewehr braucht ein halbes Magazin', () => {
  const b = new Bruch([ding('holztuer', 0, -1.2)]); let n = 0; while (b.liste[0].stufe < 2) { b.treffe(0, 14); n++; } assert.ok(n >= 12 && n <= 20, String(n));
  b.neu(); const stufen = [1, 2, 3].map(() => { assert.equal(b.hieb(0, 0, 0, 0, 2.2, 70).length, 1); return b.liste[0].stufe; }); assert.deepEqual(stufen, [1, 1, 2]);
  b.neu(); assert.equal(b.hieb(0, 0, 0, Math.PI, 2.2, 60).length, 0, 'hinter dem Rücken trifft nichts');
});
test('die Metalltür gibt nur der Hitze nach und kühlt wieder aus', () => {
  const b = new Bruch([ding('metalltuer', 0, -1.5)]), o = b.liste[0], W = welt(); b.schritt(0, W.u);
  b.knall(0, 1, 0, 6, 900); b.hieb(0, 0, 0, 0, 2.2, 300, 0); b.gewehrHitze = () => 2; b.schuss(0, 30, null);
  assert.equal(o.stufe, 0); assert.ok(b.schritt(0.01, W.u).some((e) => e.typ === 'zuKalt'));
  b.hieb(0, 0, 0, 0, 2.2, 60, 1); assert.equal(o.stufe, 1); for (let i = 0; i < 700; i++) b.schritt(1 / 60, W.u); assert.equal(o.stufe, 0, 'ausgekühlt');
  b.hieb(0, 0, 0, 0, 2.2, 60, 1); b.hieb(0, 0, 0, 0, 2.2, 60, 1); assert.equal(o.stufe, 2);
  b.neu(); b.gewehrHitze = () => 10; let n = 0; while (o.stufe < 2 && n < 99) { b.schuss(0, 20, null); n++; } assert.ok(n > 10 && n <= 36, 'heißes Gewehr: ' + n);
});
test('Hydrant: Fontäne trägt nach oben, Hitze wird zu Dampf, der die Sicht nimmt; nach der Zeit trocken', () => {
  const b = new Bruch([ding('hydrant')]); let hoch = 0, hitze = 8; const held = { x: 0.2, y: 0, z: 0 };
  const W = welt({ held, nimm: (m) => { const w = Math.min(hitze, m); hitze -= w; return w; }, heb: () => hoch++ });
  b.treffe(0, 500); const e = []; for (let i = 0; i < 90; i++) e.push(...b.schritt(1 / 60, W.u));
  assert.ok(hoch > 0); assert.ok(hitze < 1); assert.ok(e.some((x) => x.typ === 'wolke' && x.w.art === 'dampf'));
  assert.equal(b.verdeckt(-9, 1.5, 0, 9, 1.5, 0), true); assert.equal(b.verdeckt(-9, 1.5, 20, 9, 1.5, 20), false);
  W.u.held = null; for (let i = 0; i < 60 * 45; i++) b.schritt(1 / 60, W.u); assert.equal(b.wasser.length, 0); assert.equal(b.wolken.length, 0);
});
test('Stromkasten: Laternen gehen aus und wieder an; wer im Wasser steht, ist gelähmt', () => {
  const b = new Bruch([ding('hydrant', 0, 0), ding('stromkasten', 4, 0), ding('laterne', 10, 0, { licht: 0 }), ding('laterne', 60, 0, { licht: 1 })]), nass = robo(-1, 1), trocken = robo(-12, 0), W = welt({ gegner: [nass, trocken] });
  b.treffe(0, 500); for (let i = 0; i < 240; i++) b.schritt(1 / 60, W.u); b.treffe(1, 500); let e = b.schritt(0.01, W.u);
  assert.equal(nass.starr, BRUCH.strom.nass); assert.equal(trocken.starr, undefined); assert.deepEqual(e.filter((x) => x.typ === 'licht').map((x) => [x.o.id, x.an]), [[2, false]]);
  e = []; for (let i = 0; i < 60 * 21; i++) e.push(...b.schritt(1 / 60, W.u)); assert.ok(e.some((x) => x.typ === 'licht' && x.an));
});
test('die Laterne fällt in Schlagrichtung und trifft, was darunter steht', () => {
  const b = new Bruch([ding('laterne')]), drunter = robo(3, 0), daneben = robo(-3, 0), W = welt({ gegner: [drunter, daneben] });
  b.treffe(0, 999, 'knall', { x: 1, y: 0, z: 0 }); for (let i = 0; i < 60; i++) b.schritt(1 / 60, W.u);
  assert.ok(drunter.leben < 100); assert.equal(daneben.leben, 100);
});
test('Druckwelle: lose Dinge werden zu Geschossen, langsame nicht; jeder Flug trifft einen Roboter einmal', () => {
  const b = new Bruch([]), g = robo(2, 0), treffer = [], k = { x: 0, y: 0.8, z: 0, masse: 9, ding: true };
  for (let i = 0; i < 20; i++) { k.x = i * 0.2; b.geschosse(1 / 60, [k], [g], (_, w) => treffer.push(w)); }
  assert.equal(treffer.length, 1); assert.ok(treffer[0] > 15 && treffer[0] <= BRUCH.geschoss.max);
  k.x = 0; b.geschosse(1 / 60, [k], [g], () => {}); for (let i = 0; i < 200; i++) { k.x = i * 0.02; b.geschosse(1 / 60, [k], [g], () => treffer.push(1)); } assert.equal(treffer.length, 1);
});
test('Roboter bleiben nicht an der Holztür hängen, Feuerlöscher löscht Feuer', () => {
  const b = new Bruch([ding('holztuer'), ding('loescher', 20, 0)]), W = welt({ gegner: [robo(0, 0.8)], felder: [{ x: 20, z: 1, t: 5 }] });
  b.treffe(1, 99); for (let i = 0; i < 100; i++) b.schritt(1 / 60, W.u); assert.equal(b.liste[0].stufe, 2); assert.equal(W.u.felder[0].t, 0);
});
test('Obergrenzen: nie mehr als die erlaubten Fontänen und Wolken', () => {
  const b = new Bruch(Array.from({ length: 9 }, (_, i) => ding('hydrant', i * 10, 0))); for (let i = 0; i < 9; i++) b.treffe(i, 999); assert.equal(b.wasser.length, BRUCH.wasser.max);
  for (let i = 0; i < 20; i++) b.wolke('pulver', i, 1, 0); assert.equal(b.wolken.length, BRUCH.wolkenMax);
});

const P = planeBrooklyn(), schnitte = vorbereite(P.kaesten), plan = bruchPlan();
test('Brooklyn: sechs Schaufenster führen als Durchgang ins Haus', () => {
  assert.equal(schnitte, 6); const b = new Bruch(plan), raum = new Raum(P.kaesten); for (const k of b.kaesten) raum.dazu(k);
  for (const o of b.liste.filter((q) => q.art === 'schaufenster')) {
    const n = { x: Math.sin(o.a), z: Math.cos(o.a) }, geh = () => { const k = { x: o.x + n.x * 1.2, y: 0.14, z: o.z + n.z * 1.2, vy: 0, r: 0.36, h: 1.8, boden: true }; for (let i = 0; i < 60; i++) raum.bewege(k, -n.x * 0.05, -n.z * 0.05, 1 / 60); return (k.x - o.x) * n.x + (k.z - o.z) * n.z; };
    assert.ok(geh() > 0.2, 'heil: die Scheibe hält auf'); b.treffe(o.id, 999); assert.ok(geh() < -0.8, 'zerbrochen: hindurch, ohne zu springen');
  }
});
test('Brooklyn: nichts steht in einer Wand oder auf dem Startplatz; lose Dinge stehen frei', () => {
  const eigene = new Bruch(plan);
  for (const o of eigene.liste) if (!['schaufenster', 'holztuer', 'metalltuer', 'lager'].includes(o.art)) assert.ok(!P.inKasten(o, 0.2), `${o.art} ${o.x.toFixed(1)} ${o.z.toFixed(1)}`);
  for (const o of eigene.liste) assert.ok(Math.hypot(o.x - P.start.x, o.z - P.start.z) > 3);
  for (const [a, x, z] of LOSE_B) assert.ok(!P.inKasten({ x, z }, 0.25), `${a} ${x} ${z}`);
});
test('Modelle: jeder Zustand passt, jedes Bruchstück ist sparsam und bleibt gleich', () => {
  assert.ok(HAEUSER.length); for (const art of Object.keys(ARTEN)) {
    const T = bauBruch(art), n = T.reduce((a, t) => a + t.f.i.length / 3, 0); assert.ok(n < 3800, `${art}: ${n}`);
    for (const t of T) assert.ok(t.f.p.every(Number.isFinite) && t.da.split('').every((c) => (ARTEN[art].bilder ? 'haskt' : 'hst').includes(c)), art + ' ' + t.n);
    if (!ARTEN[art].fest) assert.ok(T.some((t) => t.da && !t.da.includes('t') && !t.still), art + ' hat Bruchstücke');
    assert.deepEqual(bauBruch(art).map((t) => t.f.p.length), T.map((t) => t.f.p.length));
  }
});

test('Türen brechen in fünf Bildern, die Metalltür verliert ihr Schloss und kühlt dann nicht mehr aus', () => {
  const b = new Bruch([ding('holztuer'), ding('metalltuer', 9, 0)]), W = welt(), bilder = []; b.schritt(0, W.u);
  while (b.liste[0].stufe < 2) { b.treffe(0, 14); bilder.push(...b.schritt(0.001, W.u).filter((e) => e.typ === 'bild').map((e) => e.neu)); }
  assert.deepEqual(bilder, [1, 2, 3, 4]);
  b.treffe(1, 1, 'hitze', null, 80); assert.equal(b.liste[1].bild, 3); for (let i = 0; i < 1200; i++) b.schritt(1 / 60, W.u); assert.equal(b.liste[1].bild, 3);
  for (const art of ['holztuer', 'metalltuer']) for (const c of 'haskt') assert.ok(bauBruch(art).some((t) => t.da.includes(c)), art + ' ' + c);
});
test('Elektro-Falle: Wasser und abgerissenes Kabel, egal was zuerst bricht; die Pfütze wächst bis zum Kabel', () => {
  for (const folge of [[0, 1], [1, 0]]) {
    const b = new Bruch([ding('hydrant'), ding('stromkasten', 4, 0)]), g = robo(1.6, 1.6), W = welt({ gegner: [g], betaeube: (q, t) => { q.starr = t; } }), e = [];
    b.treffe(folge[0], 999); for (let i = 0; i < 60; i++) b.schritt(1 / 60, W.u); b.treffe(folge[1], 999); for (let i = 0; i < 600; i++) e.push(...b.schritt(1 / 60, W.u));
    assert.ok(e.some((x) => x.typ === 'unterStrom'), folge.join()); assert.ok(e.some((x) => x.typ === 'stil' && x.art === 'strom')); assert.ok(g.leben < 100);
  }
});
test('Feuer: springt auf Brennbares daneben, verschont Metall, Pulver löscht', () => {
  const b = new Bruch([ding('holztuer'), ding('marktstand', 2.4, 0), ding('automat', 0, 2), ding('holztuer', 40, 0)]), W = welt();
  b.treffe(0, 5, 'hitze', null, 1); assert.ok(b.liste[0].brand > 0); for (let i = 0; i < 200; i++) b.schritt(1 / 60, W.u);
  assert.ok(b.liste[1].brand > 0 || b.liste[1].stufe === 2, 'Feuer springt über'); assert.equal(b.liste[2].stufe, 0);
  b.zuende(b.liste[3]); b.wolke('pulver', 40, 1, 0); b.schritt(0.01, W.u); assert.equal(b.liste[3].brand, 0);
});
test('Domino: die Laterne zerschlägt den Marktstand; drei verbundene Dinge geben CHAIN REACTION, zwei nicht', () => {
  const b = new Bruch([ding('laterne'), ding('marktstand', 3, 0), ding('automat', 40, 0)]), W = welt(), e = []; b.treffe(0, 999, 'schuss', { x: 1, y: 0, z: 0 });
  for (let i = 0; i < 90; i++) e.push(...b.schritt(1 / 60, W.u)); assert.equal(b.liste[1].stufe, 2); assert.ok(!e.some((x) => x.typ === 'stil'));
  const k = { nr: 1, x: 30, y: 0.8, z: 0, masse: 9, ding: true }; for (let i = 0; i < 50; i++) { k.x = 30 + i * 0.22; b.geschosse(1 / 60, [k], [], () => {}); }
  assert.ok(b.liste[2].leben < ARTEN.automat.leben); assert.ok(b.schritt(0.01, W.u).some((x) => x.typ === 'stil' && x.art === 'kette'));
});
test('geworfene Roboter fliegen durch die Scheibe, laufende nicht; Fontäne wirft nur Kleine', () => {
  const b = new Bruch([ding('schaufenster'), ding('hydrant', 20, 0)]), g = robo(0, 0.7), klein = robo(20.3, 0), dick = { ...robo(19.8, 0), a: { r: 1, h: 3 } }, flug = [], W = welt({ gegner: [g, klein, dick], wirf: (q) => flug.push(q) });
  g.stoss = { x: 0, z: -2 }; b.schritt(0.01, W.u); assert.equal(b.liste[0].stufe, 0); g.stoss = { x: 0, z: -9 }; const e = b.schritt(0.01, W.u); assert.equal(b.liste[0].stufe, 2); assert.ok(e.some((x) => x.art === 'fenster'));
  b.treffe(1, 999); b.schritt(0.01, W.u); assert.ok(flug.includes(klein) && !flug.includes(dick));
});
test('Automat: nur der leichte Schlag auf die rechte Seite gibt eine Dose, danach Pause; Obst lässt Roboter rutschen und heilt', () => {
  const b = new Bruch([ding('automat')]), W = welt(); b.schritt(0, W.u);
  b.hieb(1.3, 0, 0, Math.PI / 2, 2, 60); let e = b.schritt(0.01, W.u); assert.ok(e.some((x) => x.typ === 'gratis')); assert.equal(b.liste[0].leben, ARTEN.automat.leben);
  b.hieb(1.3, 0, 0, Math.PI / 2, 2, 60); assert.ok(!b.schritt(0.01, W.u).some((x) => x.typ === 'gratis')); assert.ok(b.liste[0].leben < ARTEN.automat.leben);
  const g = robo(3, 0), o = [{ x: 3, y: 0.1, z: 0, frucht: '#f00', rest: 9 }, { x: 8, y: 0.1, z: 0, frucht: '#f00', rest: 9 }]; let t = 0, ge = 0;
  b.obst(o, [g], { x: 8, y: 0, z: 0 }, () => t++, () => { ge++; return true; }); assert.equal(t, 1); assert.equal(ge, 1); assert.ok(o.every((k) => k.rest < 0.1));
});

// --- zweite Runde: Goliath in der Strompfütze, Dampfwand, Autoalarm, Leuchten am Netz
test('ein Boss in der Strompfütze überlädt sich, aber nicht dauernd', async () => {
  const { Goliath } = await import('../quelle/goliath.js');
  const b = new Bruch([{ art: 'hydrant', x: 0, y: 0, z: 0, a: 0, w: 0.4, d: 0.4, h: 0.8 }, { art: 'stromkasten', x: 3, y: 0, z: 0, a: 0, w: 1, d: 0.5, h: 1.5 }]);
  const g = { art: 'goliath', leben: 5000, max: 5000, gier: 0, k: { x: 1, y: 0, z: 0, boden: true }, a: { r: 1.6, h: 5, tempo: 3 } };
  const boss = new Goliath(g, { gegner: [g], raum: { strahl: () => null, sicht: () => true, bewege() {} }, staerke: 1 }); boss.zustand = 'kampf'; boss.zeit = 1;
  const u = { held: null, gegner: [g], betaeube() {}, schade() {} }; let e = [];
  b.treffe(0, 999); for (let i = 0; i < 200; i++) e.push(...b.schritt(0.05, u)); assert.ok(!e.some((q) => q.typ === 'ueberladen'), 'Wasser allein reicht nicht');
  b.treffe(1, 999); e = []; for (let i = 0; i < 100; i++) e.push(...b.schritt(0.05, u));
  assert.equal(e.filter((q) => q.typ === 'ueberladen').length, 1); assert.equal(boss.haltung, 100);
  boss.schritt(0.02, { x: 9, y: 0, z: 0 }); assert.ok(boss.offen, 'er kniet und die Kühlung ist offen');
  assert.equal(boss.ueberlade(), false, 'während er kniet, passiert nichts');
});
test('Feuer im Wasser gibt eine Dampfwand, die Blicke aufhält', () => {
  const b = new Bruch([{ art: 'hydrant', x: 0, y: 0, z: 0, a: 0, w: 0.4, d: 0.4, h: 0.8 }, { art: 'marktstand', x: 2.4, y: 0, z: 0, a: 0, w: 2, d: 1, h: 2 }]), u = { held: null, gegner: [] };
  b.zuende(b.liste[1]); b.treffe(0, 999); for (let i = 0; i < 160 && !b.wolken.length; i++) b.schritt(0.05, u);
  assert.equal(b.wolken[0].art, 'dampf'); assert.equal(b.liste[1].brand, 0); const w = b.wolken[0]; assert.ok(b.verdeckt(w.x, 1.4, -9, w.x, 1.4, 9));
});
test('Autoalarm und Leuchten hängen am Geschehen', () => {
  const b = new Bruch([{ art: 'stromkasten', x: 0, y: 0, z: 0, a: 0, w: 1, d: 0.5, h: 1.5 }], { autos: [{ x: 20, z: 0, a: 0 }], kugeln: [{ x: 3, y: 2.8, z: 0 }, { x: 15, y: 2.8, z: 0 }] }), u = { held: null, gegner: [] };
  assert.equal(b.beruehrt(22, 0.8, 0.5), 1); assert.equal(b.beruehrt(22, 0.8, 0.5), 0, 'läuft schon'); assert.equal(b.beruehrt(40, 0.8, 0), 0);
  b.treffe(0, 999); let e = b.schritt(0.05, u); assert.equal(e.filter((q) => q.typ === 'kugel' && !q.an).length, 2);
  e = []; for (let i = 0; i < 500; i++) e.push(...b.schritt(0.05, u)); const an = e.filter((q) => q.typ === 'kugel' && q.an); assert.equal(an.length, 1); assert.equal(an[0].q.x, 15, 'die nahe ist zersprungen'); assert.ok(b.autos[0].alarm <= 0);
});
