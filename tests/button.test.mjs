import test from 'node:test'; import assert from 'node:assert/strict';
import { Button, BUTTON, plumps } from '../quelle/button.js';
const lauf = (b, s, ein = {}, dt = 1 / 60) => { const e = []; for (let t = 0; t < s - 1e-9; t += dt) { b.schritt(dt, ein); e.push(...b.ereignisse()); } return e; };
const typen = (e) => e.map((x) => x.typ);
test('Füllung nimmt einen Teil des Schadens und meldet jede Stufe einmal', () => {
  const b = new Button(); assert.equal(Math.round(b.schirm(100)), 40); assert.equal(b.fuell, 240); while (b.fuell > 0) b.schirm(20);
  assert.deepEqual(b.ereignisse().filter((x) => x.typ === 'platzt').map((x) => x.stufe), [1, 2, 3, 4]); assert.equal(b.schirm(50), 50);
});
test('kein Treffer geht verloren, wenn die Füllung mitten im Treffer leer wird', () => { const b = new Button(); b.fuell = 10; assert.ok(Math.abs(b.schirm(100) - 90) < 1e-9); });
test('Füllung kommt erst außerhalb des Kampfs zurück', () => { const b = new Button(); b.schirm(200); const f = b.fuell; lauf(b, 3.5); assert.equal(b.fuell, f); lauf(b, 5); assert.equal(b.fuell, 300); });
test('leer ist er schneller und schmal, wieder voll dick', () => { const b = new Button(), v = b.tempo; b.fuell = 30; b.schritt(0.01); assert.ok(b.tempo > v && b.duenn); b.fuell = 100; b.schritt(0.01); assert.ok(b.duenn); b.fuell = 200; b.schritt(0.01); assert.ok(!b.duenn); });
test('Tatzen wechseln sich ab', () => { const b = new Button(), h = lauf(b, 2.2, { hieb: true }).filter((x) => x.typ === 'hieb'); assert.deepEqual(h.map((x) => x.nr), [0, 1, 0, 1]); });
test('Beschützer fängt nur mit Füllung und kostet die Hälfte', () => {
  const b = new Button(); assert.ok(!b.fange(40)); b.schritt(0.02, { schutz: true }); assert.ok(b.fange(40)); assert.equal(b.fuell, 280); assert.equal(b.schirm(100), 0); assert.equal(b.fuell, 180);
  b.fuell = 0; const e = lauf(b, 0.2, { schutz: true }); assert.ok(!b.schutz); assert.equal(typen(e).filter((x) => x === 'leer').length, 1);
});
test('Kugel: beschleunigt, prallt ab, endet, kühlt ab', () => {
  const b = new Button(); b.schritt(1 / 60, { kugel: true, gier: 0 }); assert.ok(b.rolle.vz < 0);
  for (let i = 0; i < 60; i++) b.rollen(1 / 60, { gier: 0, vor: 1 }, 0, (x, z) => [x, z]); assert.ok(Math.abs(b.rolle.vz + BUTTON.kugel.tempo) < 0.1);
  b.rollen(1 / 60, { gier: 0, vor: 1 }, 0, () => [0, 0]); assert.ok(b.rolle.vz > 0); b.rollen(1 / 60, {}, 0.5, (x, z) => [x, z]); assert.ok(Math.hypot(b.rolle.vx, b.rolle.vz) > BUTTON.kugel.tempo);
  assert.ok(typen(lauf(b, 2.4)).includes('kugelEnde')); assert.ok(typen(lauf(b, 0.01, { kugel: true })).includes('leer'));
});
test('Zusammenflicken: 60 Prozent und 150 Leben, an der Matratze ganz voll', () => {
  const b = new Button(); b.fuell = 0; b.ruhe = -99; const e = lauf(b, 2.5, { flicken: true }); assert.ok(Math.abs(b.fuell - 180) < 1); assert.ok(Math.abs(e.filter((x) => x.typ === 'heilt').reduce((s, x) => s + x.w, 0) - 150) < 1);
  const c = new Button(); c.fuell = 0; c.ruhe = -99; lauf(c, 2.5, { flicken: true, polster: {} }); assert.ok(c.fuell > 299);
});
test('Knuddler: packen, drücken, werfen', () => { const b = new Button(), g = { leben: 100 }; assert.deepEqual(typen(lauf(b, 1.2, { knuddeln: true, greifbar: g })).filter((x) => x !== 'leer'), ['gepackt', 'drueckt', 'wirft']); });
test('Ulti lädt durch Schaden, hält zehn Sekunden und schützt vollständig', () => {
  const b = new Button(); assert.ok(typen(lauf(b, 0.01, { ulti: true })).includes('leer')); b.lade(5000); assert.ok(b.bereit); b.schritt(0.01, { ulti: true }); assert.ok(b.aktiv); assert.equal(b.schirm(300), 0); assert.ok(b.fange(20));
  assert.ok(typen(lauf(b, 10.1, { hieb: true })).includes('stampf')); assert.ok(!b.aktiv); assert.equal(b.extra, 0); assert.equal(b.ladung, 0);
});
test('nass hält er mehr aus; weiche Landung erst ab drei Metern', () => { const b = new Button(); b.nassMachen(); assert.equal(Math.round(b.schirm(100)), 30); assert.equal(plumps(2), 0); assert.ok(plumps(6) > 1 && plumps(99) <= 2.2); });
test('Abbruch räumt alles weg', () => { const b = new Button(); b.lade(5000); b.schritt(0.01, { ulti: true }); b.abbruch(); assert.ok(!b.aktiv && b.gross === 0 && !b.ereignisse().length); });
