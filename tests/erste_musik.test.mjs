import test from 'node:test';
import assert from 'node:assert';
import { szene, STELLEN } from '../quelle/erste_musik.js';
import { SZENEN } from '../quelle/musikdirektor.js';
import { existsSync } from 'node:fs';

const q = (o) => szene({ intro: false, film: null, riss: false, mission: null, schritt: 0, ...o });

test('die Szenen der ersten 20 Minuten', () => {
  const { LOS, FREI, KAMPF, KIND } = STELLEN;
  assert.ok(LOS > 0 && FREI > LOS && KAMPF > 0 && KIND > KAMPF);
  assert.equal(q({ intro: true }), 'ruhe');
  assert.equal(q({ mission: 'first', schritt: 1 }), 'ruhe');
  assert.equal(q({ mission: 'first', schritt: LOS }), 'einsatz');
  assert.equal(q({ mission: 'first', schritt: FREI }), 'ruhe');
  assert.equal(q({ mission: 'first', riss: true }), 'stille');
  assert.equal(q({ mission: 'sekunden', schritt: 1 }), 'fragil');
  assert.equal(q({ mission: 'sekunden', schritt: KAMPF }), null);
  assert.equal(q({ mission: 'sekunden', schritt: KIND }), 'trost');
  assert.equal(q({ mission: 'sekunden', film: 20 }), 'fragil');
  assert.equal(q({}), null);
});

test('jede Szene mit eigener Schleife hat ihre Datei', () => {
  for (const s of Object.values(SZENEN)) if (s.bett) assert.ok(existsSync(`musik/${s.bett.datei}.mp3`));
  assert.ok(existsSync('musik/titel.mp3'));
});
