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

test('Träger und Begleitdrohnen sind HELIOS-weiß: kein Gelb mehr, dunkle Mechanik bleibt', async () => {
  const fs = await import('node:fs'), { ladeGlb } = await import('../quelle/modelle.js'), { weisseFlotte, ausModell, drohneGeo } = await import('../quelle/flotte.js');
  const M = weisseFlotte(await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/legion.glb', import.meta.url)))));
  for (const [n, [k]] of [...['skyhook', 'skyhook_last', 'skyhook_fern', 'spaeher'].map((n) => [n, ausModell(M[n])]), ['drohne', drohneGeo()], ['form', skyhookGeo()]]) {
    const c = k.attributes.color; let weiss = 0, dunkel = 0, gelb = 0; for (let i = 0; i < c.count; i++) { const [r, g, b] = [c.getX(i), c.getY(i), c.getZ(i)]; if (b > 0.45) weiss++; else if (r < 0.15) dunkel++; else if (r > 0.4 && g > 0.25 && b < 0.1) gelb++; }
    assert.equal(gelb, 0, n + ' ohne Gelb'); assert.ok(weiss > c.count * 0.25 && dunkel > c.count * 0.1, `${n}: weiß ${weiss}, dunkel ${dunkel} von ${c.count}`);
  }
});
