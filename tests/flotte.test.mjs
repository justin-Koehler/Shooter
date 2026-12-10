// The invasion fleet is instanced: many ships, few draw calls, robots baked in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Flotte, skyhookGeo } from '../quelle/flotte.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';

test('a fleet of 40 ships and 20 drones is five draw calls', () => {
  const kinder = [], f = new Flotte({ add: (m) => kinder.push(m) });
  const schiff = (art, nr) => { const o = new THREE.Object3D(); o.position.set(nr * 10, 70, 900); return { art, nr, netz: { o } }; };
  const liste = [...Array.from({ length: 40 }, (_, i) => schiff('skyhook', i)), ...Array.from({ length: 20 }, (_, i) => schiff('drohne', 40 + i))];
  assert.deepEqual(f.zeichne(liste, 0, { x: 0, z: 0 }), { skyhook: 40, drohne: 20 });
  assert.equal(kinder.length, 5);
  assert.ok(kinder.every((m) => m.isInstancedMesh));
  assert.equal(f.licht.count, 60);
  assert.deepEqual(f.zeichne([]), { skyhook: 0, drohne: 0 }, 'cleared fleet draws nothing');
});

test('a Skyhook with its robots stays light (low poly, far away)', () => {
  const [k, g] = skyhookGeo();
  assert.ok(k.attributes.position.count / 3 < 6000, 'triangles: ' + k.attributes.position.count / 3);
  assert.ok(g.attributes.color && k.attributes.color);
});

test('mission 1: many Skyhooks with escort drones, the flak brings down two ships before "Two down", more after, and many drones', () => {
  const M = MISSIONEN.find((m) => m.id === 'blech'), alle = M.schritte.flatMap((s) => s.ereignis || []);
  const inv = alle.find((e) => e.was === 'invasion'), flak = alle.find((e) => e.was === 'flak');
  assert.ok(inv.n >= 30 && inv.begleit >= 12);
  // Funke's "Two down" comes about 8 s in (after Benno's and Mara's lines): exactly two have fallen by then, two more later
  assert.equal(flak.zeiten.filter((t) => t < 7.5).length, 2, 'the radio says "Two down"');
  assert.ok(flak.zeiten.length >= 4 && flak.zeiten.every((t, i) => !i || t > flak.zeiten[i - 1]));
  assert.ok(flak.drohnen >= 4 && flak.drohnen < inv.begleit);
});
