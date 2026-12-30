// Was Funkes Teile am Gewehr zeigen (funkeStand in funkeanzeige.js), ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Brenner, FUNKE } from '../quelle/funke.js';
import { funkeStand } from '../quelle/funkeanzeige.js';
const W = { magazin: 36, groesse: 36, laedt: false, fortschritt: 0 };

test('Ruhe: alles voll, Klappen zu', () => { const s = funkeStand(new Brenner(), W); assert.deepEqual([s.text, s.knapp, s.klappen, s.flaschen, s.druck, s.rutscher, s.zellen], ['36', false, 0, 1, 1, 2, 0]); });
test('Klappen öffnen erst, wenn R ablassen kann, und dann mit der Hitze', () => { const b = new Brenner(); b.stufen = FUNKE.ablassen.ab - 0.1; assert.equal(funkeStand(b, W).klappen, 0); b.stufen = FUNKE.ablassen.ab; const a = funkeStand(b, W).klappen; assert.ok(a > 0.2); b.stufen = 10; assert.equal(funkeStand(b, W).klappen, 1); });
test('Flasche und Rutscher folgen der Abklingzeit', () => { const b = new Brenner(); b.flasche(); b.rutsche(); const L = FUNKE.rutschen.laden; let s = funkeStand(b, W); assert.deepEqual([s.flaschen, s.druck, s.rutscher, s.rutscherLaedt], [0, 0, 1, 0]); b.schritt(2); s = funkeStand(b, W); assert.equal(s.druck, 2 / FUNKE.flasche.abklingen); assert.ok(Math.abs(s.rutscherLaedt - 2 / L) < 1e-9); });
test('Laden, wenig Munition und Flammenwerfer im Display', () => { const b = new Brenner(); assert.equal(funkeStand(b, { ...W, laedt: true, fortschritt: 0.4 }).text, '--'); const s = funkeStand(b, { ...W, magazin: 5 }); assert.ok(s.text === '05' && s.knapp); b.heize(99); b.schritt(FUNKE.weissglut.dauer / 2); const f = funkeStand(b, W); assert.deepEqual([f.text, f.zellenArt, f.zellen, f.hitze, f.balken], ['∞', 'aktiv', 6, 1, 0.5]); });
test('Die Zellen folgen der Hitze, R kostet eine Stufe', () => { const b = new Brenner(); b.stufen = 5; assert.equal(funkeStand(b, W).zellen, 3); b.ablassen(); assert.ok(Math.abs(funkeStand(b, W).zellen - 2.4) < 1e-9); b.stufen = 8; assert.equal(funkeStand(b, W).klappen, 0); b.schritt(FUNKE.ablassen.abklingen); assert.ok(funkeStand(b, W).klappen > 0.5); });
