import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// A number once took the name of the method stand(): back to the menu and "Continue" crashed (30.12.).
// (offenspiel.js cannot be imported alone in node, so this reads the source.)
test('no field of the open world overwrites one of its own methods', () => {
  const q = readFileSync(new URL('../quelle/offenspiel.js', import.meta.url), 'utf8');
  const methoden = [...q.matchAll(/^  (\w+)\([^)]*\) \{/gm)].map((m) => m[1]);
  assert.ok(methoden.includes('stand'));
  for (const n of methoden) assert.ok(!new RegExp(`this\\.${n}\\s*=[^=]`).test(q), `this.${n} = … overwrites ${n}()`);
});
