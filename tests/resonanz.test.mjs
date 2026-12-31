import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Resonanz, RESONANZ, TATEN } from '../quelle/resonanz.js';
import { resonanzPlan } from '../quelle/resonanzplan.js';
const P = { x: 0, z: 0, dx: 0, dz: -1 }, vorn = (art, z = -5, o = {}) => ({ art, x: 0, z, ...o });
const laufe = (R, sek, held = 'chalk', kampf = false, ue) => { const L = []; for (let t = 0; t < sek; t += 0.1) { const e = R.schritt(0.1, held, P, kampf, ue); if (e) L.push([t, e.tat]); } return L; };

test('Funke, Chalk und Ori haben mindestens zehn Reaktionen, andere keine', () => { assert.ok(Object.keys(TATEN.chalk).length >= 10); assert.ok(Object.keys(TATEN.ori).length >= 10); assert.ok(Object.keys(TATEN.funke).length >= 10); assert.equal(laufe(new Resonanz([vorn('hydrant')]), 60, 'patch').length, 0); });
test('zwischen zwei Reaktionen liegen bei Chalk 30 bis 50 Sekunden, und keine kommt zweimal nacheinander', () => {
  const L = laufe(new Resonanz(['hydrant', 'muell', 'briefkasten', 'deckel', 'riss', 'zebra'].map((a) => vorn(a)), () => 0.5), 200); assert.ok(L.length >= 5); assert.ok(L[0][0] <= RESONANZ.zuerst + 0.2);
  for (let i = 1; i < L.length; i++) { const d = L[i][0] - L[i - 1][0]; assert.ok(d >= RESONANZ.chalk[0] - 0.2 && d <= RESONANZ.chalk[1] + 0.6, String(d)); assert.notEqual(L[i][1], L[i - 1][1]); }
});
test('derselbe Ort ruht, bis er wieder reagiert', () => { const L = laufe(new Resonanz([vorn('hydrant')]), 200); for (let i = 1; i < L.length; i++) assert.ok(L[i][0] - L[i - 1][0] >= RESONANZ.ruht - 0.2); assert.ok(L.length >= 2); });
test('im Kampf bleibt es still, danach noch einen Moment', () => { const R = new Resonanz([vorn('hydrant')]); assert.equal(laufe(R, 30, 'chalk', true).length, 0); const L = laufe(R, 20); assert.ok(L[0][0] >= RESONANZ.kampf - 0.3); });
test('nichts hinter dem Rücken, nichts zu weit weg, kein Plakat von hinten', () => { for (const o of [vorn('hydrant', 5), vorn('hydrant', -40), vorn('plakat', -5, { wand: true, a: Math.PI })]) assert.equal(laufe(new Resonanz([o]), 20).length, 0); assert.equal(laufe(new Resonanz([vorn('plakat', -5, { wand: true, a: 0 })]), 20).length, 1); });
test('ohne feste Orte antworten Wände und Böden der ganzen Stadt', () => { const L = laufe(new Resonanz([]), 120, 'chalk', false, () => ({ x: 0, y: 0, z: -4 })).map((q) => q[1]); assert.ok(L.includes('katze') && L.includes('dino')); });
test('der Plan hat für jede Tat Orte in Brooklyn', () => {
  const bild = (name, x) => ({ name, m: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 2, 1, 1] }, x: 0, y: 0, z: 0, b: 1, h: 2 }), L = resonanzPlan([bild('mann', 3), bild('rush', 4), bild('rush', 30), bild('gw_deckel', 3), bild('v_gedenk', 8)]), da = new Set(L.map((o) => o.art));
  for (const T of Object.values(TATEN)) for (const [n, t] of Object.entries(T)) if (t.braucht) assert.ok(da.has(t.braucht), n);
  for (const o of L) assert.ok(Number.isFinite(o.x + o.y + o.z), o.art); assert.equal(L.filter((o) => o.art === 'vermisst').length, 1); assert.equal(L.filter((o) => o.art === 'plakat').length, 1, 'an der Wand der Vermissten bleibt es still');
});
test('jede Tat hat eine Vorführung', () => { const s = ['resonanzspiel', 'resonanzfunke'].map((n) => fs.readFileSync(new URL(`../quelle/${n}.js`, import.meta.url), 'utf8')).join(''); for (const T of Object.values(TATEN)) for (const n of Object.keys(T)) assert.match(s, new RegExp(`\\n  ${n}\\(B,`)); });
test('Oris Blätter am Weg kommen selten und folgen ihm nicht', () => { const L = laufe(new Resonanz([]), 200, 'ori', false, (a) => (a === 'weg' ? { x: 0, y: 0, z: -8 } : null)); assert.ok(L.length >= 3); for (let i = 1; i < L.length; i++) assert.ok(L[i][0] - L[i - 1][0] >= TATEN.ori.schwarm.ruht - 0.2); });
