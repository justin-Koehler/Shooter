import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pruefe, Kampagne } from '../quelle/kampagne.js';
import { MISSIONEN, REIHE, S9_SPRECHER, ORT, leer9, lies9, naechste, Jagd, Wahrnehmung } from '../quelle/station9.js';

test('die fünf Missionen sind gültige Missionsdaten und haben jede Szene', () => {
  assert.deepEqual(pruefe(REIHE.map((id) => MISSIONEN[id]), S9_SPRECHER), []);
  const spiel = readFileSync(new URL('../quelle/station9spiel.js', import.meta.url), 'utf8');
  for (const id of REIHE) for (const s of MISSIONEN[id].schritte) if (s.typ === 'szene') assert.ok(spiel.includes(`_s_${s.name}(`), `Szene ${s.name} fehlt`);
});
test('alle Schauplätze liegen in der kleinen Stadt', () => {
  for (const [n, [x, z]] of Object.entries(ORT)) assert.ok(x >= -186 && x <= 100 && z >= -131 && z <= 122, n);
});
test('jede Mission läuft in der Maschine vom ersten bis zum letzten Schritt durch', () => {
  for (const id of REIHE) {
    const m = MISSIONEN[id]; let p = { x: m.start[0], y: 0, z: m.start[1] };
    const welt = new Proxy({ ort: () => p, weiter: () => false, lebend: () => 0, szene: () => true, sprechzeit: () => 0, rast: () => false, marke: (o) => { if (o) p = { x: o[0], y: 0, z: o[1] }; } }, { get: (t, k) => t[k] || (() => {}) });
    const K = new Kampagne([{ ...m, startNah: 1e9 }], welt, {}); K.freiUhr = 0;
    let fertig = false; for (let i = 0; i < 4000 && !fertig; i++) fertig = K.schritt(0.25).some((e) => e.typ === 'geschafft');
    assert.ok(fertig, id);
  }
});
test('Spielstand: kaputtes fällt auf den Anfang, gültiges bleibt', () => {
  assert.deepEqual(lies9('kaputt'), leer9());
  const s = leer9(); s.aktiv = 's9_3'; s.sicher = { schritt: 4, ort: [1, 2], held: 'chalk' }; s.kapsel = 'chalk'; s.fertig = { s9_1: 1, s9_2: 1 };
  assert.deepEqual(lies9(JSON.stringify(s)), s); assert.equal(naechste(s), 's9_3');
});
test('die Verfolgte kann eingeholt werden, und wer sie verliert, findet sie am Ziel', () => {
  const nah = new Jagd([[0, 0], [100, 0]]); let r; const p = { x: -5, z: 0 };
  for (let i = 0; i < 400 && r !== 'gefangen'; i++) { p.x = Math.min(nah.x, p.x + 8.6 * 0.05); r = nah.schritt(0.05, p); }
  assert.equal(r, 'gefangen'); assert.ok(nah.x < 100);
  const weit = new Jagd([[0, 0], [200, 0]]); const L = []; for (let i = 0; i < 600; i++) L.push(weit.schritt(0.05, { x: -60, z: 0 }));
  assert.ok(L.includes('entwischt')); assert.equal(weit.schritt(0.05, { x: 200, z: 1 }), 'gefangen');
});
test('Wachen: unbemerkt, Verdacht, erkannt', () => {
  const w = new Wahrnehmung(), k = { x: 0, z: 0, gier: 0 };
  assert.equal(w.schritt(1, k, { x: 0, z: -5 }), 'unbemerkt');
  assert.equal(w.schritt(0.3, k, { x: 0, z: 5 }), 'verdacht');
  assert.equal(w.schritt(1, k, { x: 0, z: 5 }), 'erkannt');
  assert.equal(new Wahrnehmung().schritt(2, k, { x: 0, z: -5 }, true), 'verdacht');   // heard, not seen
});

test('every mission card has a giver and a place', () => {
  for (const id of REIHE) assert.ok(MISSIONEN[id].geber && MISSIONEN[id].stelle, id);
});

test('Figuren: die Schritte folgen dem Weg, im Stand hängen die Beine gerade, die Gesten enden', async () => {
  const THREE = await import('three'), { regung, geste } = await import('../quelle/station9regung.js');
  const f = new THREE.Group(), innen = new THREE.Group(); f.add(innen); innen.teil = {};
  for (const n of ['rumpf', 'arm_l', 'arm_r', 'bein_l', 'bein_r']) innen.add(innen.teil[n] = new THREE.Group());
  const d = { fig: f }, w = { spieler: null, spricht: null }; let weit = 0;
  for (let i = 0; i < 90; i++) { f.position.z += 1.4 / 30; regung(d, 1 / 30, w); weit = Math.max(weit, Math.abs(innen.teil.bein_l.rotation.x)); }
  assert.ok(weit > 0.25 && weit < 0.7, String(weit));
  geste(d, 'schreck');
  for (let i = 0; i < 90; i++) regung(d, 1 / 30, w);
  assert.ok(Math.abs(innen.teil.bein_l.rotation.x) < 0.02); assert.equal(d.gesten.length, 0);
});
