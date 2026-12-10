import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avX, stZ } from '../quelle/plan.js';
import { Landungen, LANDUNG } from '../quelle/landung.js';

const lauf = (L, sek, dt = 1 / 30) => { const alle = []; for (let t = 0; t < sek; t += dt) for (const e of L.schritt(dt)) alle.push({ ...e, t }); return alle; };

test('ein Landeschiff fliegt ein, setzt seine Fracht ab und fliegt wieder fort', () => {
  const L = new Landungen();
  L.ruf(avX(2), stZ(2) + 20, ['laeufer', 'laeufer', 'brecher']);
  assert.deepEqual(L.wartet(), { gross: 3, schwarm: 0 });
  const e = lauf(L, 30);
  const ab = e.filter((x) => x.typ === 'absetzen');
  assert.equal(ab.length, 3);
  assert.ok(ab[0].t > 2, 'setzt erst nach dem Anflug ab: ' + ab[0].t);
  assert.ok(ab.at(-1).t < LANDUNG.anflug + 4, 'zu langsam: ' + ab.at(-1).t);
  for (const a of ab) {
    assert.ok(Math.hypot(a.x - avX(2), a.z - (stZ(2) + 20)) < 3, 'zu weit vom Ziel');
    assert.ok(a.y > 4, 'fällt aus dem Schiff');
  }
  assert.deepEqual(L.wartet(), { gross: 0, schwarm: 0 });
  assert.equal(L.schiffe.length, 0, 'Schiff ist wieder weg');
  assert.ok(e.some((x) => x.typ === 'ankunft'));
});

test('ein Rudel Krabbler fällt schnell aus dem Schiff', () => {
  const L = new Landungen();
  L.ruf(avX(1), stZ(3), Array(16).fill('krabbler'));
  assert.equal(L.wartet().schwarm, 16);
  const ab = lauf(L, 30).filter((x) => x.typ === 'absetzen');
  assert.equal(ab.length, 16);
  assert.ok(ab.at(-1).t - ab[0].t < 2.5, 'Rudel tröpfelt: ' + (ab.at(-1).t - ab[0].t));
});

test('der Anflug folgt der Straßenschlucht (kein Flug durch Häuser)', () => {
  const L = new Landungen();
  const s1 = L.ruf(avX(3), stZ(1) + 25, ['laeufer']);   // auf einer Avenue: Anflug längs z
  assert.ok(Math.abs(s1.von.x - avX(3)) < 0.01);
  const s2 = L.ruf(avX(1) + 30, stZ(2), ['laeufer']);   // auf einer Straße: Anflug längs x
  assert.ok(Math.abs(s2.von.z - stZ(2)) < 0.01);
  assert.ok(s1.von.y > 20 && s2.von.y > 20);
});

test('abgeschossen: ein Schiff kann zerstört werden und verliert seine Fracht', () => {
  const L = new Landungen();
  const s = L.ruf(avX(2), stZ(2), ['laeufer', 'laeufer']);
  lauf(L, 1);
  const e = L.treffe(s, 99999);
  assert.ok(e && e.typ === 'schiffWeg');
  assert.equal(L.schiffe.length, 0);
  assert.deepEqual(L.wartet(), { gross: 0, schwarm: 0 });
});

test('Skyhook aus der Flotte: startet am Flottenschiff, ist in höchstens 7 s da und fliegt zurück', () => {
  const L = new Landungen(), von = { x: 0, y: 80, z: 300 };
  const s = L.ruf(10, 0, ['laeufer'], { von });
  assert.equal(s.x, 0); assert.equal(s.z, 300); assert.equal(s.y, 80);
  let da = null, t = 0;
  for (; t < 9 && !da; t += 0.05) for (const e of L.schritt(0.05)) if (e.typ === 'ankunft') da = t;
  assert.ok(da !== null && da <= 7.05, 'Ankunft nach ' + da);
  for (let i = 0; i < 80; i++) L.schritt(0.05);
  assert.equal(s.zustand, 'abflug');
  for (let i = 0; i < 40; i++) L.schritt(0.05);
  assert.ok(s.z > 30, 'fliegt zur Flotte zurück: z = ' + s.z);
});

test('Skyhook am Dach: schwebt tief über der Dachmitte, die Läufer landen auf dem Dach', () => {
  const L = new Landungen(), dach = { cx: 40, cz: -20, c: 1, s: 0, hw: 6, hd: 5, y: 14 };
  L.ruf(30, -10, ['laeufer', 'laeufer'], { von: { x: 40, y: 80, z: 250 }, dach });
  const ab = [];
  for (let t = 0; t < 12; t += 0.05) for (const e of L.schritt(0.05)) if (e.typ === 'absetzen') ab.push(e);
  assert.equal(ab.length, 2);
  for (const e of ab) {
    assert.equal(e.dach, dach);
    assert.ok(Math.abs(e.x - dach.cx) < dach.hw - 1 && Math.abs(e.z - dach.cz) < dach.hd - 1, 'auf dem Dach');
    assert.ok(e.y > dach.y && e.y < dach.y + 7, 'knapp über dem Dach: ' + e.y);
  }
});
