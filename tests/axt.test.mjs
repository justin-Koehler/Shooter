import test from 'node:test';
import assert from 'node:assert/strict';
import { Axt, AXT, richtungAus, gross, geblockt } from '../quelle/axt.js';

const lauf = (a, sek, e = {}) => { const ev = []; for (let t = 0; t < sek; t += 0.02) ev.push(...a.schritt(0.02, e)); return ev; };
test('Axt: Richtung per Mausbewegung, leichter Schlag schnell, schwerer langsam', () => {
  assert.equal(richtungAus('oben', -0.2, 0), 'links'); assert.equal(richtungAus('oben', 0.2, 0.01), 'rechts');
  assert.equal(richtungAus('links', 0.01, -0.2), 'oben'); assert.equal(richtungAus('links', 0.01, 0.01), 'links', 'small moves keep the stance');
  const a = new Axt(); a.ziehe(); lauf(a, 0.4);
  a.schritt(0.02, { bx: 0.3 }); assert.equal(a.richtung, 'rechts');
  const t0 = lauf(a, 0.3, { leicht: true }).find((e) => e.typ === 'schlag');
  assert.ok(t0 && t0.art === 'leicht' && t0.richtung === 'rechts');
  lauf(a, 1); const s = []; let t = 0;
  for (; t < 1.2 && !s.length; t += 0.02) s.push(...a.schritt(0.02, { schwer: true }));
  assert.ok(s[0].art === 'schwer' && t > AXT.leicht.treffer + 0.2, 'the heavy sweep comes later');
});

test('Duell: Block in passender Richtung, Parade bei spätem Wechsel gibt Konter; die Masse blockt nie', () => {
  const a = new Axt(); a.ziehe(); lauf(a, 0.5);
  a.richtung = 'links'; a.wechselUhr = 2;
  assert.equal(a.abwehr('links'), 'block'); assert.equal(a.abwehr('oben'), 'treffer');
  a.wechselUhr = 0.1; assert.equal(a.abwehr('links'), 'parade'); assert.ok(a.konter > 0);
  const ev = lauf(a, 0.3, { leicht: true }).find((e) => e.typ === 'schlag'); assert.ok(ev.doppelt, 'the strike after a parry hits double');
  assert.ok(gross({ art: 'brecher', leben: 1 }) && !gross({ art: 'laeufer', leben: 1, ruestung: 50 }) && gross({ art: 'laeufer', leben: 1, ruestung: 120 }));
  assert.ok(geblockt({ art: 'brecher', leben: 1, deckung: 'oben' }, 'oben') && !geblockt({ art: 'laeufer', leben: 1, deckung: 'oben' }, 'oben'));
});

test('For Honor (29 Dec): light chain, dodge beats an unblockable, turtling counts blocks', () => {
  const a = new Axt(); a.ziehe(); lauf(a, 0.4);
  const ev = []; for (let i = 0; i < 3; i++) { let t = 0; let e = []; while (!e.length && t < 1) { e = a.schritt(0.02, { leicht: true }).filter((x) => x.typ === 'schlag'); t += 0.02; } ev.push(...e); lauf(a, AXT.leicht.dauer); }
  assert.deepEqual(ev.map((e) => e.kette), [0, 1, 2]); assert.ok(ev[2].mal > ev[0].mal, 'the third strike hits hardest');
  lauf(a, 1.5); a.richtung = 'oben'; a.wechselUhr = 2;
  assert.equal(a.abwehr('oben', true), 'treffer', 'an unblockable goes through the guard');
  const w = a.schritt(0.02, { ausweichen: true }); assert.ok(w.some((e) => e.typ === 'ausweichen'));
  assert.equal(a.abwehr('oben', true), 'ausgewichen');
  lauf(a, 1); a.blocks = 0; a.abwehr('oben'); a.abwehr('oben'); assert.equal(a.blocks, 2);
});

test('on the car door the light blow is slow: it lands after 430 ms', () => {
  const a = new Axt();
  a.schritt(0.01, { leicht: true, tuer: true });
  assert.equal(a.schritt(0.4, {}).length, 0);
  assert.equal(a.schritt(0.05, {})[0].typ, 'schlag');
});
