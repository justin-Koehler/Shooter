import test from 'node:test';
import assert from 'node:assert/strict';
import { platzAufbau, platzKaesten, STUFE_HOCH, HOCHPUNKT } from '../quelle/platzaufbau.js';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { Raum } from '../quelle/kollision.js';

const GB = baueGraubox();
const teile = platzAufbau(GB.start);

test('Deckung, Hochpunkt und Stufen da', () => {
  assert.ok(teile.filter((t) => t.art === 'deckung').length >= 3);
  assert.equal(teile.filter((t) => t.art === 'hoch').length, 1);
  const st = teile.filter((t) => t.art === 'stufe').map((t) => t.y1).sort((a, b) => a - b);
  let h = 0;
  for (const y of [...st, HOCHPUNKT]) { assert.ok(y - h <= STUFE_HOCH + 1e-9, 'Stufe zu hoch'); h = y; }
});

test('nichts am Start, alles 6–30 m entfernt, kein Haus im Weg', () => {
  const ks = platzKaesten(teile);
  for (const t of teile) {
    const d = Math.hypot(t.cx - GB.start.x, t.cz - GB.start.z);
    assert.ok(d > 6 && d < 30, `Abstand ${d}`);
  }
  const ueber = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  for (const k of ks) for (const b of GB.kaesten) if (!b.rand) assert.ok(!ueber(k, b), `Überlappt ${b.cx},${b.cz}`);
});

test('über die Stufen auf den Hochpunkt laufen', () => {
  const ks = platzKaesten(teile);
  for (const k of ks) k.aus = false;
  const raum = new Raum([...GB.kaesten, ...ks]);
  const st = teile.filter((t) => t.art === 'stufe').sort((a, b) => a.y1 - b.y1);
  const hoch = teile.find((t) => t.art === 'hoch');
  const a = st[0];
  const dx = hoch.cx - a.cx, dz = hoch.cz - a.cz, l = Math.hypot(dx, dz);
  const k = { x: a.cx - dx / l * 1.5, z: a.cz - dz / l * 1.5, y: 0, vy: 0, r: 0.4, h: 1.8, boden: true };
  for (let i = 0; i < 80; i++) raum.bewege(k, dx / l * 6 / 60, dz / l * 6 / 60, 1 / 60);
  assert.ok(k.y > HOCHPUNKT - 0.01, `Höhe ${k.y}`);
});

test('aus = keine Kollision', () => {
  const ks = platzKaesten(teile);
  const raum = new Raum(ks);
  const d = ks[0];
  assert.equal(raum.strahl(d.cx - 5, 0.5, d.cz, 1, 0, 0, 10), null);
  d.aus = false;
  assert.notEqual(raum.strahl(d.cx - 5, 0.5, d.cz, 1, 0, 0, 10), null);
});
