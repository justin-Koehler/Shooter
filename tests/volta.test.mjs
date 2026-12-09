import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Volta, VOLTA, stabFaengt, stabZiele, stabSchaden, imSprung, wolkenZiel } from '../quelle/volta.js';
import { Superkraft } from '../quelle/helden2.js';

const rob = (x, z, leben = 100) => ({ k: { x, y: 0.3, z }, a: { h: 2, r: 0.5 }, leben });

test('Kettenblitz: Strahl tickt, zehrt Energie, leer → aus', () => {
  const v = new Volta();
  const ev = v.schritt(0.35, { feuer: true });
  assert.equal(ev.filter((e) => e.typ === 'blitz').length, 4);
  let leer = false;
  for (let i = 0; i < 100 && !leer; i++) leer = v.schritt(0.1, { feuer: true }).some((e) => e.typ === 'leer');
  assert.ok(leer && !v.feuert);
});

test('Blitzsprung: Abklingzeit, aber ein Abschuss im Sprung macht ihn sofort bereit', () => {
  const v = new Volta();
  assert.ok(v.schritt(0.01, { sprung: true }).some((e) => e.typ === 'sprung'));
  assert.ok(v.imSprung);
  assert.ok(!v.schritt(0.5, { sprung: true }).some((e) => e.typ === 'sprung'), 'noch nicht');
  v.sprungFrei();
  assert.ok(v.schritt(0.01, { sprung: true }).some((e) => e.typ === 'sprung'), 'nach Abschuss sofort');
  const g = [rob(0, -5), rob(3, -5), rob(0, -20)];
  assert.equal(imSprung(g, { x: 0, z: 0 }, { x: 0, z: -11 }).length, 1);
});

test('Blitzableiter: E wirft, E nochmal teleportiert, dann Abklingzeit', () => {
  const v = new Volta();
  assert.ok(v.schritt(0.01, { kraft: true }).some((e) => e.typ === 'stabWurf'));
  v.setzeStab(10, 4, 0, { x: -1, y: 0, z: 0 });
  const t = v.schritt(0.01, { kraft: true }).find((e) => e.typ === 'teleport');
  assert.ok(t && t.stab.x === 10 && !v.stab);
  assert.ok(v.schritt(0.01, { kraft: true }).some((e) => e.typ === 'nochNicht'));
  v.schritt(VOLTA.stab.abklingen, {});
  assert.ok(v.schritt(0.01, { kraft: true }).some((e) => e.typ === 'stabWurf'));
  v.setzeStab(0, 0, 0); v.schritt(VOLTA.stab.dauer + 0.1, {});
  assert.equal(v.stab, null, 'der Stab vergeht');
});

test('Stab fängt den Strahl und gibt ihn an die nächsten Nachbarn weiter', () => {
  const s = { x: 0, y: 1, z: -20 };
  assert.ok(stabFaengt(s, { x: 0, y: 1.6, z: 0 }, { x: 0, y: 0, z: -1 }, 36) > 19);
  assert.equal(stabFaengt(s, { x: 0, y: 1.6, z: 0 }, { x: 1, y: 0, z: 0 }, 36), null);
  const g = [rob(1, -20), rob(-3, -22), rob(5, -24), rob(0, -21), rob(30, 0)];
  const z = stabZiele(s, g);
  assert.equal(z.length, 3); assert.ok(!z.includes(g[4]));
});

test('Gewitterwolke: zehn Sekunden, ein Blitz je Sekunde, zuerst am Stab', () => {
  const v = new Volta(); v.wolkeAn();
  let n = 0; for (let i = 0; i < 120; i++) n += v.wolkeSchritt(0.1);
  assert.equal(n, 10); assert.equal(v.wolke, null);
  const g = [rob(5, 0), rob(2, 0)];
  assert.ok(wolkenZiel({ x: 50, y: 0, z: 0 }, g, { x: 0, z: 0 }).stab);
  assert.equal(wolkenZiel(null, g, { x: 0, z: 0 }).g, g[1]);
  assert.equal(wolkenZiel(null, [], { x: 0, z: 0 }), null);
});

test('Stab trifft einen Roboter: nagelt ihn fest, zieht Blitze von weiter her an, und sie treffen ihn viel härter', () => {
  const v = new Volta(), g = { k: { x: 0, y: 0, z: -20 }, a: { h: 2, r: 0.5 }, leben: 100 };
  v.setzeStab(0, 0, -20, { x: 0, y: 1, z: 0 }, g);
  assert.equal(v.stab.g, g);
  const o = { x: 6, y: 1.6, z: 0 }, d = { x: 0, y: 0, z: -1 };   // aims 6 m past it
  assert.equal(stabFaengt(v.stab, o, d, 40), null, 'a bare rod would not catch this');
  assert.ok(stabFaengt(v.stab, o, d, 40, VOLTA.stab.pin.fang) !== null, 'a rod in a robot does');
  const nachbar = { k: { x: 3, y: 0, z: -20 }, a: { h: 2 }, leben: 100 };
  const t = stabSchaden(v.stab, [g, nachbar], 10);
  assert.equal(t.find((x) => x.g === g).schaden, 10 * VOLTA.stab.pin.mal);
  assert.ok(VOLTA.stab.pin.mal >= 3, 'much stronger');
  assert.equal(t.find((x) => x.g === nachbar).schaden, 10 * VOLTA.stab.anteil);
  // a rod in the ground: neighbours only, as before
  v.setzeStab(0, 0, -20);
  assert.ok(stabSchaden(v.stab, [g, nachbar], 10).every((x) => x.schaden === 10 * VOLTA.stab.anteil));
  // E again still teleports
  assert.equal(v.schritt(0.1, { kraft: true })[0].typ, 'teleport');
});

test('Ulti schwerer zu bekommen, dafür stärker: Volta lädt halb so schnell, die Wolke schlägt härter', () => {
  assert.ok(VOLTA.wolke.lade <= 0.5);
  assert.ok(VOLTA.wolke.schaden >= 220);
  const s = new Superkraft();
  for (let i = 0; i < 100; i++) s.schritt(1, 0);
  assert.equal(s.ladung, 0, 'no free charge over time when the hero says so');
});
