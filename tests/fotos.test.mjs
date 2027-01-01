import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Fotos, MOTIVE, FRISCH, ALBUM, aufbau, abstand } from '../quelle/fotos.js';

const s = (motiv, x = 0, y = 0, d = MOTIVE[motiv].nah) => ({ motiv, x, y, d });

test('composition and distance raise the price', () => {
  assert.equal(aufbau(0, 0), 1); assert.equal(aufbau(1, 1), 0);
  assert.equal(abstand(MOTIVE.aegis, 10), 1); assert.equal(abstand(MOTIVE.aegis, 60), 0);
  const F = new Fotos();
  assert.ok(F.werte([s('aegis')]).lohn > F.werte([s('aegis', 0.75, 0.75, 50)]).lohn);
  assert.equal(F.werte([s('aegis')]).sterne, 3);
  assert.equal(F.werte([]), null);
});

test('the best motif of the frame counts', () => {
  assert.equal(new Fotos().werte([s('manhattan'), s('hollow')]).motiv, 'hollow');
});

test('a landmark is bought once, a happening less each time and later again', () => {
  const F = new Fotos();
  assert.ok(F.verkaufe(F.werte([s('bank')]), 'x'));
  assert.equal(F.werte([s('bank')]).lohn, 0); assert.equal(F.verkaufe(F.werte([s('bank')]), 'x'), false);
  const L = [0, 1, 2, 3].map(() => { const w = F.werte([s('carrier')]); F.verkaufe(w, 'x'); return w.lohn; });
  assert.ok(L[0] > L[1] && L[1] > L[2]); assert.equal(L[3], 0);
  F.uhr += FRISCH + 1; assert.equal(F.werte([s('carrier')]).lohn, L[0]);
});

test('what is sold stays, and a broken save does not throw', () => {
  const F = new Fotos(); for (let i = 0; i < ALBUM + 2; i++) { F.uhr += FRISCH + 1; F.verkaufe(F.werte([s('aegis')]), `b${i}`); }
  F.verkaufe(F.werte([s('bank')]), 'y');
  const G = new Fotos(JSON.stringify(F.stand()));
  assert.equal(G.album.length, ALBUM); assert.equal(G.album[0].bild, 'y'); assert.equal(G.werte([s('bank')]).lohn, 0);
  assert.equal(new Fotos('{nonsense').album.length, 0);
});
