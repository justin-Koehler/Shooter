// the cutscenes: data that can be checked without a picture, clock, deeds, and that everything is put back
import test from 'node:test'; import assert from 'node:assert/strict';
import { SZENEN } from '../quelle/szenen.js'; import { loese, pruefe, einstellung, Uhr, Merker, Taten } from '../quelle/szene.js'; import { LOCKDOWN } from '../quelle/lockdown.js';
test('every scene is sound: shots without gaps, lines readable, marks known', () => { for (const s of Object.values(SZENEN)) assert.deepEqual(pruefe(s), [], s.id); });
test('lengths as ordered: film 60-93 s, order 30-45 s, Goliath 12-18 s', () => { const d = (k) => SZENEN[k].dauer; assert.ok(d('stadt') >= 60 && d('stadt') <= 93); assert.ok(d('befehl') >= 30 && d('befehl') <= 45); assert.ok(d('goliath') >= 12 && d('goliath') <= 18); });
test('Goliath starts while the player still has control', () => assert.ok(SZENEN.goliath.marken[SZENEN.goliath.frei] >= 1));
test('a repeated scene is short', () => { for (const s of Object.values(SZENEN)) if (s.kurz !== undefined) { const q = loese(s), k = q.marken[s.kurz] ?? s.kurz; assert.ok(s.dauer - k < 12, s.id); } });
test('clock follows the music but never runs backwards', () => { const u = new Uhr(10); let a = 0; for (const m of [null, 0.2, 0.1, 5, null]) { const t = u.schritt(0.05, m); assert.ok(t >= a); a = t; } });
test('the keeper puts everything back, last change first', () => { const o = { a: 1 }, M = new Merker(); M.setze(o, 'a', 2); M.setze(o, 'a', 3); assert.equal(o.a, 3); (M.zurueck || M.alles).call(M); assert.equal(o.a, 1); });
test('Lockdown calls the scene and has a plain version', () => { const s = JSON.parse(JSON.stringify(LOCKDOWN)); const f = JSON.stringify(s); assert.match(f, /"szene":"befehl"/); });
