// Abpraller und Powerslide: Kollision, Gefecht und Bewegung zusammen, ohne Browser
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Raum, prallt, spiegeln, stoffVon } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { Spieler } from '../quelle/spieler.js';
import { FUNKE } from '../quelle/funke.js';
import { TRIO } from '../quelle/heldenkonfig.js';

// Texturen malt nur der Browser: hier ein Zeichenbrett, das nichts tut
const nichts = new Proxy(function () {}, { get: (z, k) => (k === Symbol.toPrimitive ? () => 0 : nichts), apply: () => nichts, set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => nichts }) };
const { Gefecht } = await import('../quelle/gefecht.js');

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const kasten = (x0, y0, z0, x1, y1, z1, mehr) => ({ x0, y0, z0, x1, y1, z1, ...mehr });
function gefecht(kaesten) {
  const G = Object.create(Gefecht.prototype), raum = new Raum(kaesten), S = new Schlacht(raum, () => 0.5);
  Object.assign(G, { raum, schlacht: S, extra: [], landungen: { schiffe: [] }, physik: null, schuss: { funkenWurf() {} }, dinge: { treffe() {} }, _schiffWeg: [], zielhilfe() {} });
  return G;
}
const roboter = (G, x, z, gier = 0) => { const g = G.schlacht.setze('laeufer', x, z); g.k.y = 0; g.zustand = 'jagt'; g.gier = gier; return g; };
const WAND = kasten(-20, 0, -11, 20, 6, -10);

test('Material: Stein und Stahl prallen, Glas, Pflanzen, Roboter und Missionsziele nicht; Kartendaten gehen vor', () => {
  assert.ok(prallt({}) && prallt({ auto: true }) && prallt({ ding: 'container' }));
  for (const b of [null, { aus: true }, { robot: true }, { glas: true }, { ding: 7 }, { ding: 'pflanze' }, { ding: 'kisten' }, { prall: false }]) assert.ok(!prallt(b), JSON.stringify(b));
  assert.ok(prallt({ glas: true, prall: true }));
  assert.deepEqual([{ auto: true }, { art: 'ziegel', haus: true }, { art: 'stahl' }, { glas: true }, { ding: 'kisten' }, { stoff: 'aether' }].map(stoffVon), ['stahl', 'beton', 'stahl', 'glas', 'holz', 'aether']);
});

test('Stahl prallt stärker als Beton, Glas und dünnes Holz lassen durch, dickes Holz schluckt, Aether biegt zum Roboter', () => {
  const w = Math.SQRT1_2, wand = (mehr) => { const G = gefecht([kasten(-20, 0, -11, 20, 6, -10, mehr)]); G.held = 0; const g = roboter(G, 10, 0), vor = g.leben + g.ruestung; G.feuer(V(-10, 1, 0), V(w, 0, -w), 20, FUNKE.gewehr); return vor - g.leben - g.ruestung; };
  const stahl = wand({ art: 'stahl' }), beton = wand({}); assert.ok(Math.abs(stahl / beton - 1.5) < 0.05, `${stahl} ${beton}`);
  const durch = (dick, mehr) => { const G = gefecht([kasten(-3, 0, -5 - dick, 3, 4, -5, mehr)]), g = roboter(G, 0, -12); const e = G.feuer(V(0, 1, 0), V(0, 0, -1), 20, FUNKE.gewehr); return !!(e.prall && e.prall.durch && e.prall.robot && g.leben + g.ruestung < g.max + 50); };
  assert.ok(durch(0.1, { glas: true })); assert.ok(durch(0.3, { art: 'holz' })); assert.ok(!durch(1.2, { art: 'holz' })); assert.ok(!durch(0.3, { ding: 'pflanze' }));
  const A = gefecht([kasten(-3, 0, -6, 3, 4, -5, { stoff: 'aether' })]); roboter(A, 9, 3);
  assert.ok(A.feuer(V(0, 1, 0), V(0, 0, -1), 20, FUNKE.gewehr).prall.robot);
});

test('White Heat: drei Abpraller ohne Verlust', () => {
  const G = gefecht([kasten(-50, 0, -11, 50, 6, -10), kasten(-50, 0, 10, 50, 6, 11)]), w = Math.SQRT1_2;
  const e = G.feuer(V(-30, 1, 0), V(w, 0, -w), 20, { prall: { max: 3, f: 1, voll: true, weit: 60 } }); let n = 0; for (let p = e.prall; p; p = p.prall) n = p.nr; assert.equal(n, 3);
});

test('Spiegeln: gerade zurück, schräg weg, an der Ecke stabil', () => {
  assert.deepEqual(spiegeln({ x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 1 }), { x: 0, y: 0, z: 1 });
  const w = Math.SQRT1_2, s = spiegeln({ x: w, y: 0, z: -w }, { x: 0, y: 0, z: 1 });
  assert.ok(Math.abs(s.x - w) < 1e-9 && Math.abs(s.z - w) < 1e-9);
  assert.equal(spiegeln({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), null, 'streift nur: kein Abprallen');
});

test('Schuss über die Wand trifft den Roboter um die Ecke mit halbem Schaden und prallt nur einmal', () => {
  const G = gefecht([WAND, kasten(-20, 0, 10, 20, 6, 11)]), g = roboter(G, 10, 0), w = Math.SQRT1_2, vor = g.leben + g.ruestung;
  const e = G.feuer(V(-10, 1, 0), V(w, 0, -w), 20, FUNKE.gewehr);
  assert.ok(!e.robot && e.prall && e.prall.robot, 'erst Wand, dann Roboter');
  assert.ok(Math.abs(e.weit - Math.hypot(10, 10)) < 0.01);
  assert.ok(vor - (g.leben + g.ruestung) <= 10.01 * (g.a.kopf || 1) && vor > g.leben + g.ruestung);
  assert.equal(e.prall.prall, undefined);
  const G2 = gefecht([WAND]); const d = G2.feuer(V(-10, 1, 0), V(w, 0, -w), 20); assert.equal(d.prall, undefined, 'andere Waffen prallen nicht');
});

test('Vorschau verletzt niemanden', () => {
  const G = gefecht([WAND]), g = roboter(G, 10, 0), w = Math.SQRT1_2, vor = g.leben, d = V(w, 0, -w);
  const p = G.weiter(G.abfrage(V(-10, 1, 0), d), d);
  assert.equal(G.abfrage(p.o, p.d).art, 'robot'); assert.equal(g.leben, vor); assert.equal(G.schlacht.schadenSumme, 0);
});

test('Schildträger: von vorn hält der Schild, der Abpraller von hinten trifft voll', () => {
  const schaden = (d) => { const S = new Schlacht(new Raum([]), () => 0.5), g = S.setze('schildtraeger', 0, 0); g.k.y = 0; g.gier = 0; g.zustand = 'jagt'; S._held = { x: 0, z: -20 };
    S.treffe(g, 10, false, false, 1, null, null, d); return S.schadenSumme; };
  const vorn = schaden({ x: 0, z: 1 }), hinten = schaden({ x: 0, z: -1 });   // gier 0 blickt nach −z
  assert.ok(hinten > vorn * 4, `${vorn} / ${hinten}`);
});

// --- Powerslide
function spieler(kaesten = [], e = {}) {
  const eing = { vor: 0, seit: 0, rennen: false, einmal: new Set(), lesen: () => ({ bx: 0, by: 0 }), war(n) { return this.einmal.delete(n); }, hoch: () => false, runter: () => false, ...e };
  const s = new Spieler(new THREE.PerspectiveCamera(), new Raum(kaesten), eing);
  s.k.x = 0; s.k.z = 0; s.k.y = 0; s.gier = 0; s.autoRennen = true; s.laufTempo = 6;
  return s;
}
const lauf = (s, t, dt = 1 / 60) => { for (let i = 0; i < Math.round(t / dt); i++) s.schritt(dt); };

const SLIDE = { tempo: 14, max: 15, dauer: 0.45 };   // der geduckte Slide von spieler.js; Funke selbst rammt (Breach, funke.test.mjs)
test('Rennen geht von selbst: nach einem Moment geradeaus, nicht beim Schießen', () => {
  const s = spieler([], { vor: 1 }); lauf(s, 1.2); assert.ok(s.rennt && s.tempo > 8, String(s.tempo));
  s.ruhig = true; lauf(s, 0.5); assert.ok(!s.rennt && s.tempo < 6.3);
});

test('Slide: rund 6 m, der Körper ist niedrig, danach steht er wieder; bei 30 und 120 Bildern gleich weit', () => {
  const weit = [30, 60, 120].map((b) => { const s = spieler(); lauf(s, 0.1, 1 / b); s.rutsche(SLIDE); assert.ok(s.k.h <= 1.01); let n = 0; while (s.slide && n++ < 500) s.schritt(1 / b); assert.equal(s.k.h, 1.8); return -s.k.z; });
  assert.ok(weit[1] > 4.5 && weit[1] < 7, String(weit)); assert.ok(Math.abs(weit[0] - weit[2]) < 0.7, String(weit));
});

test('Slide gegen die Wand endet früh und steckt nicht fest', () => {
  const s = spieler([kasten(-5, 0, -3, 5, 4, -2)]); lauf(s, 0.1); s.rutsche(SLIDE); lauf(s, 0.35);
  assert.equal(s.slide, null); assert.ok(s.k.z > -2, String(s.k.z)); assert.equal(s.k.h, 1.8);
});

test('Unter einem niedrigen Träger bleibt er geduckt und steht erst draußen auf', () => {
  const s = spieler([kasten(-5, 1.2, -9, 5, 3, -1)]); lauf(s, 0.1); s.rutsche(SLIDE); lauf(s, 0.6);
  assert.equal(s.slide, null); assert.ok(s.geduckt && s.k.h < 1.2 && s.k.z < -1, `${s.k.z} ${s.k.h}`);
  s.e.vor = 1; lauf(s, 4); assert.ok(!s.geduckt && s.k.h === 1.8 && s.k.z < -9, String(s.k.z));
});

test('Sprung aus dem Slide nimmt den Schwung mit', () => {
  const s = spieler(); lauf(s, 0.1); s.rutsche(SLIDE); lauf(s, 0.15); s.e.einmal.add('sprung'); lauf(s, 0.2);
  assert.ok(!s.slide && !s.k.boden && Math.hypot(s.vx, s.vz) > 9, String(Math.hypot(s.vx, s.vz)));
});

test('Rückstoßfeder: schwingt über, kommt zur Ruhe und ist bei 30 und 144 Bildern gleich', async () => {
  const { Feder } = await import('../quelle/schuss.js');
  const spitze = (b) => { const f = new Feder(300, 17); f.v = 1; let hoch = 0, tief = 0; for (let i = 0; i < b; i++) { f.schritt(1 / b); hoch = Math.max(hoch, f.x); tief = Math.min(tief, f.x); } assert.ok(Math.abs(f.x) < 1e-3); return [hoch, tief]; };
  const a = spitze(30), c = spitze(144);
  assert.ok(c[1] < 0, 'elastisch: schwingt übers Ziel'); assert.ok(Math.abs(a[0] - c[0]) < c[0] * 0.25, `${a[0]} ${c[0]}`);
});

// --- Bewegung nach Justins Testwerten
test('Funke springt rund 1,4 m hoch und der Slide geht höchstens 15 m/s', () => {
  const s = spieler(); s.sprungKraft = TRIO.funke.sprungKraft; lauf(s, 0.1); s.e.einmal.add('sprung'); let h = 0; for (let i = 0; i < 90; i++) { s.schritt(1 / 60); h = Math.max(h, s.k.y); }
  assert.ok(Math.abs(h - 1.4) < 0.08, String(h)); s.tempo = 14; s.rutsche(SLIDE); assert.ok(s.slide.v <= 15);
});
test('Rennt über Niedriges hinweg, nicht über Hohes und nicht über ein Geländer mit Abgrund', () => {
  const s = spieler([kasten(-5, 0, -13, 5, 1.05, -12)], { vor: 1 }); s.rennTempo = 9; lauf(s, 2.4); assert.ok(s.k.z < -14, String(s.k.z)); assert.ok(s.tempo > 6);
  const h = spieler([kasten(-5, 0, -13, 5, 1.6, -12)], { vor: 1 }); lauf(h, 2.4); assert.ok(h.k.z > -12);
  const d = spieler([kasten(-5, 0, -12, 5, 6, 5), kasten(-5, 6, -12, 5, 7, -11.8)], { vor: 1 }); d.k.y = 6; lauf(d, 2.4); assert.ok(d.k.z > -11.9 && d.k.y > 5.9, `${d.k.z} ${d.k.y}`);
});
test('Der Powerslide geht durch kleine Roboter, große halten ihn auf', () => {
  const s = spieler(), r = (klein) => { const q = spieler(), b = { ...kasten(-0.4, 0, -2.4, 0.4, 1.8, -1.6), robot: true, klein }; for (let i = 0; i < 6; i++) q.schritt(1 / 60, [b]); q.rutsche(SLIDE); for (let i = 0; i < 24; i++) q.schritt(1 / 60, [b]); return q.k.z; };
  assert.ok(r(true) < -3.5); assert.ok(r(false) > -2);
});
test('Schwung läuft weich aus: nach der Landung nicht abgeschnitten, nach einer halben Sekunde wieder Renntempo', () => {
  const s = spieler([], { vor: 1 }); s.antritt = TRIO.funke.antritt; s.rennTempo = 9; s.laufTempo = 6.5; lauf(s, 1); s.k.y = 0.8; s.k.boden = false; s.vz = -14;
  let n = 0; do s.schritt(1 / 60); while (!s.k.boden && n++ < 99); const v = -s.vz; assert.ok(v > 11.5, String(v)); lauf(s, 0.1); assert.ok(-s.vz > v - 2, String(s.vz)); lauf(s, 0.5); assert.ok(-s.vz < 9.2, String(s.vz));
});
test('Weiterrutschen nach dem Slide-Sprung gibt kein Tempo dazu', () => {
  const s = spieler(); lauf(s, 0.1); s.vx = 0; s.vz = -10; s.tempo = 10; s.rutsche({ ...SLIDE, weiter: true }); assert.equal(s.slide.v, 10);
});
