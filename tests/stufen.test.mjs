import test from 'node:test';
import assert from 'node:assert/strict';
import { naechsteStufe, startStufe, STUFEN } from '../quelle/stufen.js';

test('Qualität stuft sich bei Ruckeln herunter und nie von selbst hinauf', () => {
  assert.equal(naechsteStufe('hoch', 20), 'mittel');
  assert.equal(naechsteStufe('mittel', 20), 'niedrig');
  assert.equal(naechsteStufe('niedrig', 5), 'niedrig');
  assert.equal(naechsteStufe('hoch', 50), 'hoch');
  assert.equal(naechsteStufe('niedrig', 120), 'niedrig');
});

test('Startstufe: Handy mittel, schwaches Handy niedrig, Rechner hoch', () => {
  assert.equal(startStufe({ handy: true, kerne: 8, speicher: 8 }), 'mittel');
  assert.equal(startStufe({ handy: true, kerne: 4, speicher: 2 }), 'niedrig');
  assert.equal(startStufe({ handy: false, kerne: 8 }), 'hoch');
  for (const n in STUFEN) assert.ok(STUFEN[n].pixel >= 1 && STUFEN[n].fern >= 3);
});

test('60 fps: zu langsam -> weniger Pixel, dann eine Stufe hinunter; lange bei 60 -> wieder etwas mehr', async () => {
  const { regle, neuerRegler } = await import('../quelle/stufen.js');
  let r = neuerRegler();
  r = regle(r, 45, { stufe: 'hoch' });
  assert.ok(r.skala < 1 && r.stufe === 'hoch', 'first fewer pixels');
  for (let i = 0; i < 10; i++) r = regle(r, 30, { stufe: r.stufe });
  assert.equal(r.stufe, 'mittel', 'at the smallest size and still slow: one level down');
  const fest = (() => { let q = neuerRegler(); for (let i = 0; i < 20; i++) q = regle(q, 20, { stufe: 'hoch', darfStufe: false }); return q; })();
  assert.equal(fest.stufe, 'hoch', 'a level chosen in the address stays');
  assert.equal(fest.schattenTakt, 2, 'shadows every second frame under load');
  let u = { ...neuerRegler(0.8) };
  for (let i = 0; i < 5; i++) u = regle(u, 60, { stufe: 'hoch' });
  assert.ok(u.skala > 0.8, 'long enough at 60: a little more again');
  const g = u.geduld; u = regle(u, 50, { stufe: 'hoch' });
  assert.ok(u.geduld > g, 'went up and had to come down: waits longer next time');
});

test('Vollbild: die Zeichenfläche wird nie größer als MAX_PIXEL (sonst ging der WebGL-Kontext verloren)', async () => {
  const { pixelVerhaeltnis, MAX_PIXEL } = await import('../quelle/stufen.js');
  const pr = pixelVerhaeltnis(2, 1.5, 1, 3456, 2234);
  assert.ok(3456 * 2234 * pr * pr <= MAX_PIXEL * 1.001, 'Retina full screen is capped');
  assert.equal(pixelVerhaeltnis(2, 1.5, 1, 1280, 720), 1.5, 'a normal window keeps its level');
  assert.ok(pixelVerhaeltnis(1, 1, 0.6, 1280, 720) >= 0.5);
});
