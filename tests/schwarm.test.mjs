import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { avX, stZ } from '../quelle/plan.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { welle, Wellen } from '../quelle/wellen.js';

const held = (x, z) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true });

test('Krabbler: ein Bolzen genügt, flink, Teil des Schwarms', () => {
  const a = ARTEN.krabbler;
  assert.ok(a.schwarm);
  assert.ok(a.leben <= 14, 'ein Impulsbolzen (14) soll reichen');
  assert.ok(a.tempo > ARTEN.laeufer.tempo);
});

test('Schwarm bleibt schwach: Krabbler fallen auf einen Treffer (die anderen haben Hero-Shooter-Werte, siehe gegnerwerte)', () => {
  assert.ok(ARTEN.krabbler.leben <= 14);
  assert.ok(!ARTEN.krabbler.ruestung && !ARTEN.krabbler.schild);
});

test('hundert Krabbler laufen über die Straßen zum Helden und klumpen nicht', () => {
  const s = new Schlacht(new Raum([]), zufall(3));
  const sp = held(avX(2), stZ(2));
  for (let i = 0; i < 100; i++) s.setze('krabbler', avX(2) + (i % 10) * 0.9 - 4, stZ(2) + 60 + Math.floor(i / 10) * 0.9);
  for (let t = 0; t < 14; t += 1 / 30) s.schritt(1 / 30, sp, null);
  const nah = s.gegner.filter((g) => Math.hypot(g.k.x - sp.x, g.k.z - sp.z) < 8).length;
  assert.ok(nah > 70, 'nur ' + nah + ' angekommen');
  let eng = 0;
  for (let i = 0; i < s.gegner.length; i++) for (let j = i + 1; j < s.gegner.length; j++) {
    const a = s.gegner[i].k, b = s.gegner[j].k;
    if (Math.hypot(a.x - b.x, a.z - b.z) < 0.2) eng++;
  }
  assert.ok(eng < 10, eng + ' Paare liegen aufeinander');
});

test('ein Krabbler beißt am Helden, aber nicht öfter als sein Takt erlaubt', () => {
  const s = new Schlacht(new Raum([]), zufall(4));
  const sp = held(avX(2), stZ(2));
  s.setze('krabbler', sp.x + 0.6, sp.z);
  let bisse = 0;
  for (let t = 0; t < 4; t += 1 / 30) for (const e of s.schritt(1 / 30, sp, null)) if (e.typ === 'spielerTreffer') bisse++;
  assert.ok(bisse >= 2, 'beißt nicht: ' + bisse);
  assert.ok(bisse <= Math.ceil(4 / ARTEN.krabbler.takt) + 1, 'beißt zu oft: ' + bisse);
});

test('hundert Krabbler kosten wenig Rechenzeit', () => {
  const s = new Schlacht(new Raum([]), zufall(5));
  const sp = held(avX(2), stZ(2));
  for (let i = 0; i < 110; i++) s.setze('krabbler', avX(2) + (i % 11) - 5, stZ(2) + 30 + Math.floor(i / 11));
  for (let t = 0; t < 1; t += 1 / 30) s.schritt(1 / 30, sp, null);
  const t0 = performance.now();
  for (let k = 0; k < 120; k++) s.schritt(1 / 60, sp, null);
  const ms = (performance.now() - t0) / 120;
  assert.ok(ms < 3, ms.toFixed(2) + ' ms je Schritt');
});

test('Wellen bringen Schwärme: viele schwache, mit jeder Welle mehr', () => {
  assert.ok(welle(1).krabbler >= 15);
  assert.ok(welle(4).krabbler >= 80);
  for (let n = 1; n < 12; n++) assert.ok(welle(n).krabbler <= 110);
  assert.ok(welle(1).laeufer >= 5);
});

test('der Schwarm kommt in Rudeln; große Roboter haben ihre eigene Obergrenze', () => {
  const w = new Wellen(zufall(6), { gleichzeitig: 8, schwarm: 60 });
  let gross = 0, schwarm = 0, maxG = 0, maxS = 0, rudel = 0;
  for (let t = 0; t < 60; t += 0.1) {
    const a = w.schritt(0.1, gross + schwarm, schwarm);
    const k = a.setze.filter((x) => x === 'krabbler').length;
    if (k >= 8) rudel++;
    schwarm += k; gross += a.setze.length - k;
    maxG = Math.max(maxG, gross); maxS = Math.max(maxS, schwarm);
  }
  assert.ok(rudel >= 1, 'kein Rudel');
  assert.ok(maxG <= 8, 'große: ' + maxG);
  assert.ok(maxS <= 60, 'Schwarm: ' + maxS);
});
