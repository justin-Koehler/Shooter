// Was Funkes Teile am Gewehr zeigen (funkeStand in funkeanzeige.js), ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE } from '../quelle/funke.js';
import { funkeStand } from '../quelle/funkeanzeige.js';
const W = { magazin: 36, groesse: 36, laedt: false, fortschritt: 0 };

test('Ruhe: alles voll, Klappen zu', () => { const s = funkeStand(new Brenner(), W); assert.deepEqual([s.text, s.knapp, s.klappen, s.flaschen, s.druck, s.rutscher, s.zellen], ['36', false, 0, 1, 1, 2, 0]); });
test('Klappen öffnen erst, wenn R ablassen kann, und dann mit der Hitze', () => { const b = new Brenner(); b.stufen = FUNKE.ablassen.ab - 0.1; assert.equal(funkeStand(b, W).klappen, 0); b.stufen = FUNKE.ablassen.ab; const a = funkeStand(b, W).klappen; assert.ok(a > 0.2); b.stufen = 10; assert.equal(funkeStand(b, W).klappen, 1); });
test('Flasche und Rutscher folgen der Abklingzeit', () => { const b = new Brenner(); b.flasche(); b.rutsche(); let s = funkeStand(b, W); assert.deepEqual([s.flaschen, s.druck, s.rutscher, s.rutscherLaedt], [0, 0, 1, 0]); b.schritt(2); s = funkeStand(b, W); assert.equal(s.druck, 2 / FUNKE.flasche.abklingen); assert.equal(s.rutscherLaedt, 0.5); });
test('Laden, wenig Munition und White Heat im Display', () => { const b = new Brenner(); assert.equal(funkeStand(b, { ...W, laedt: true, fortschritt: 0.4 }).text, '--'); const s = funkeStand(b, { ...W, magazin: 5 }); assert.ok(s.text === '05' && s.knapp); b.zellen = 6; b.zuende(); assert.equal(funkeStand(b, W).text, '∞'); assert.equal(funkeStand(b, W).zellenArt, 'aktiv'); });
