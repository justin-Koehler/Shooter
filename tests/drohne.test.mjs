import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb } from '../quelle/modelle.js';
import { setzeDrohne, baueDrohne, drohnenSchwarm, jagdFigur, FUSS } from '../quelle/drohne.js';

test('Fahndungsdrohne: Modell lädt, Rotoren drehen, Angriff färbt nur diese Drohne rot', async () => {
  setzeDrohne((await ladeGlb(new Uint8Array(fs.readFileSync(new URL('../modelle/drohne.glb', import.meta.url))))).drohne);
  const a = baueDrohne(), b = baueDrohne(), box = new THREE.Box3().setFromObject(a);
  assert.ok(box.max.x - box.min.x > 0.8 && box.max.x - box.min.x < 1.2, 'Breite'); assert.ok(Math.abs(box.min.y + FUSS) < 0.03, 'Krallen ' + box.min.y);
  a.drehe(0.1); a.angriff(true);
  const farbe = (o) => o.children.find((m) => m.material.isMeshBasicMaterial).material.color.g;
  assert.ok(farbe(a) < 0.5 && farbe(b) === 1);
  const s = drohnenSchwarm(5); s.setze(0, new THREE.Matrix4(), true); s.fertig(1, 2); assert.equal(s.count, 1);
  const f = jagdFigur(), g = { angelegt: true }; f.userData.tick(0.1, g); assert.ok(farbe(f.children[0]) < 0.5, 'red while it aims');
});
