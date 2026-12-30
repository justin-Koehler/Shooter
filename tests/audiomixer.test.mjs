import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Mischer, ordne, BUDGET, RESERVE } from '../quelle/audiomixer.js';
import { Klang } from '../quelle/klang.js';

test('Budget je Stufe: Warnung und Waffe haben immer Platz, Deko zuerst nicht mehr', () => {
  const m = new Mischer(); m.stufe('kartoffel');
  assert.equal(m.grenze(100), BUDGET.kartoffel + RESERVE); assert.equal(m.grenze(80), BUDGET.kartoffel);
  assert.ok(m.grenze(45) < m.grenze(80) && m.grenze(10) < m.grenze(45));
  m.stufe('gibtsnicht'); assert.equal(m.budget, BUDGET.hoch);
});

test('Regler und Ducking: eine Warnung nimmt die Umgebung kurz zurück, die Waffe nie', () => {
  const m = new Mischer(); m.setze('umgebung', 0.5); m.setze('waffen', 7); m.ducke('warnung', 10, 0.5);
  assert.ok(Math.abs(m.faktor('umgebung', 10.2) - 0.35) < 1e-9);
  assert.equal(m.faktor('umgebung', 11), 0.5); assert.equal(m.faktor('waffen', 10.2), 1);
});

test('Klang: jedes Geräusch läuft in seiner Gruppe und danach gilt wieder die alte', () => {
  const k = new Klang(), gesehen = [];
  assert.equal(k.gruppe, 'waffen');
  const o = { bellen() { gesehen.push([k.gruppe, k.prio]); } }; ordne(k, o, 'gegner', 90, ['bellen']); o.bellen();
  k.als('umgebung', 10, () => { o.bellen(); gesehen.push([k.gruppe, k.prio]); });
  assert.deepEqual(gesehen, [['gegner', 90], ['gegner', 90], ['umgebung', 10]]);
  assert.equal(k.gruppe, 'waffen');
});
