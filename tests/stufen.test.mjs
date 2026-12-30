import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { startStufe, stufeDarunter, pixelVerhaeltnis, ueberBudget, STUFEN, BUDGET, MAX_PIXEL } from '../quelle/stufen.js';
import { Director, Messung, engpass, SCHRITTE } from '../quelle/leistung.js';
import { PARTIKEL, PRIO, erlaubt } from '../quelle/partikel.js';

test('Justins Tabelle: Auflösung, Schatten, Lichter und Partikel je Stufe', () => {
  assert.deepEqual(Object.keys(STUFEN), ['kartoffel', 'niedrig', 'mittel', 'hoch']);
  assert.deepEqual(Object.values(STUFEN).map((s) => s.schatten), [0, 1024, 1024, 2048]);
  assert.deepEqual(Object.values(STUFEN).map((s) => s.partikel), [100, 300, 750, 1500]);
  for (const n in STUFEN) { const s = STUFEN[n]; assert.equal(s.partikel, BUDGET[n].partikel); assert.equal(s.lichter, BUDGET[n].lichter); assert.ok(s.skala[0] <= s.skala[1] && s.skala[1] <= s.skala[2]); }
  const zeilen = (n, h = 1080) => Math.round(h * pixelVerhaeltnis(1, STUFEN[n], STUFEN[n].skala[1], h * 16 / 9, h));
  assert.ok(Math.abs(zeilen('kartoffel') - 594) < 10 && Math.abs(zeilen('niedrig') - 720) < 10 && Math.abs(zeilen('mittel') - 918) < 10 && zeilen('hoch') === 1080);
  assert.ok(Math.round(768 * pixelVerhaeltnis(1, STUFEN.kartoffel, 0.5, 1366, 768)) >= 540, 'on a small laptop screen enemies stay readable');
});

test('Startprofil: Grafikkarte, sonst der Leistungstest, sonst das Gerät', () => {
  const k = (karte, mehr) => startStufe({ karte, ...mehr });
  assert.equal(k('ANGLE (Intel, Intel(R) HD Graphics 4000 Direct3D11 vs_5_0 ps_5_0)'), 'kartoffel');
  assert.equal(k('ANGLE (Intel, Intel(R) HD Graphics 5500 Direct3D11)'), 'kartoffel');
  assert.equal(k('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)'), 'niedrig');
  assert.equal(k('ANGLE (Intel, Intel(R) HD Graphics 620 Direct3D11)'), 'niedrig');
  assert.equal(k('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)'), 'mittel');
  for (const m of ['M1', 'M3 Pro', 'M4 Max']) assert.equal(k(`ANGLE (Apple, ANGLE Metal Renderer: Apple ${m}, Unspecified Version)`), 'mittel');
  assert.equal(k('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)'), 'hoch');
  assert.equal(k('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)'), 'mittel');
  assert.equal(k('', { probeMs: 100 }), 'kartoffel'); assert.equal(k('', { probeMs: 3 }), 'hoch');
  assert.equal(startStufe({ handy: true, kerne: 4, speicher: 2 }), 'kartoffel'); assert.equal(startStufe({ kerne: 8, speicher: 8 }), 'mittel');
});

const lauf = (d, ms, n, mehr = {}) => { let geaendert = 0; for (let i = 0; i < n; i++) if (d.schritt({ bilder: 60, ms, cpu: 3, gpu: null, ...mehr })) geaendert++; return geaendert; };
test('Director: nimmt in Justins Reihenfolge zurück, erst Unsichtbares, dann die Auflösung', () => {
  assert.deepEqual(SCHRITTE.map((s) => s.art), ['hintergrund', 'partikel', 'schatten', 'nach', 'skala', 'fern', 'sicht']);
  const d = new Director('hoch');
  lauf(d, 19, 1); assert.deepEqual(d.stapel, ['hintergrund']); assert.equal(d.werte().skala, 1);
  lauf(d, 19, 6); assert.deepEqual([...new Set(d.stapel)], ['hintergrund', 'partikel', 'schatten', 'nach']); assert.equal(d.skala, 1);
  lauf(d, 19, 1); assert.equal(d.skala, 0.95);
});
test('Director: bei einem JavaScript-Engpass bleiben Auflösung und Nachbearbeitung', () => {
  const d = new Director('hoch', { darfStufe: false }); lauf(d, 25, 12, { cpu: 22 });
  assert.equal(d.skala, 1); assert.equal(d.werte().nach, 0); assert.equal(d.werte().hintergrundTakt, 3);
  assert.equal(engpass({ ms: 25, cpu: 22, gpu: null }), 'cpu'); assert.equal(engpass({ ms: 25, cpu: 5, gpu: 20 }), 'gpu');
});
test('Director: getrennte Schwellen, dazwischen ändert sich nichts; hinauf nur langsam und mit wachsender Geduld', () => {
  const d = new Director('hoch'); lauf(d, 19, 10); const tief = d.skala; assert.ok(tief < 1);
  assert.equal(lauf(d, 17.6, 200), 0, 'between the two thresholds: quality stays');
  assert.equal(lauf(d, 16.7, 4), 0); assert.equal(lauf(d, 16.7, 1), 1); assert.ok(d.skala > tief, 'five good seconds: one step up');
  lauf(d, 19, 1); assert.equal(d.geduld, 10, 'the step up did not hold: twice as patient next time');
  assert.equal(lauf(new Director('hoch'), 16.7, 60, { gpu: 15 }), 0, 'no headroom, nothing to win');
});
test('Director: reicht alles nicht, geht es eine Stufe hinunter, außer der Spieler hat selbst gewählt', () => {
  const d = new Director('mittel'); lauf(d, 40, 30, { gpu: 38 }); assert.notEqual(d.stufe, 'mittel');
  const fest = new Director('mittel', { darfStufe: false }); lauf(fest, 40, 60, { gpu: 38 }); assert.equal(fest.stufe, 'mittel'); assert.equal(fest.skala, STUFEN.mittel.skala[0]);
  assert.equal(stufeDarunter('kartoffel'), 'kartoffel');
});
test('Director: bremst der Browser selbst, wird keine Qualität geopfert', () => {
  const a = new Director('hoch'); lauf(a, 33.3, 30, { cpu: 3, gpu: 4 }); assert.equal(a.stapel.length, 0);
  const b = new Director('hoch'); lauf(b, 33.3, 20); assert.equal(b.stufe, 'hoch'); assert.equal(b.stapel.length, 0, 'nothing helped: quality comes back');
  const k = new Director('kartoffel'); lauf(k, 33.3, 30); assert.equal(k.stapel.length, 0, 'potato aims at 30 fps');
});
test('Messung: einzelne Hänger verfälschen das Mittel nicht, Prozentwerte stimmen', () => {
  const m = new Messung(100); for (let i = 0; i < 100; i++) m.runde(i === 50 ? 300 : 16, 4);
  assert.ok(Math.abs(m.mittel(100) - 16) < 0.01); assert.equal(m.anteil(1), 300); m.gpuZeit(8); const w = m.fenster(); assert.equal(w.gpu, 8); assert.equal(w.cpu, 4); assert.equal(m.fenster().gpu, null);
});
test('Partikel: Schmuck weicht zuerst, Treffer fallen nie aus', () => {
  Object.assign(PARTIKEL, { max: 300, faktor: 1, belegt: 0 }); assert.ok(erlaubt(20, PRIO.treffer) > 0);
  PARTIKEL.belegt = 150; assert.equal(erlaubt(10, PRIO.deko), 0); assert.equal(erlaubt(10, PRIO.staub), 0); assert.ok(erlaubt(10, PRIO.explosion) > 0);
  PARTIKEL.belegt = 900; assert.equal(erlaubt(10, PRIO.explosion), 0); assert.ok(erlaubt(10, PRIO.treffer) >= 1); assert.ok(erlaubt(10, PRIO.warnung) >= 1);
  Object.assign(PARTIKEL, { max: 1500, faktor: 1, belegt: 0 });
});
test('Budget: Überschreitungen werden benannt; der erste Download bleibt unter 15 MB', () => {
  assert.deepEqual(ueberBudget('niedrig', { aufrufe: 151, dreiecke: 250e3 }), ['aufrufe']);
  // to play you need these three; physics and voices follow in the background
  const mb = ['index.html', 'heldenstadt.js', 'modelle.paket'].reduce((a, f) => a + fs.statSync(new URL('../' + f, import.meta.url)).size, 0) / 1048576;
  assert.ok(mb < BUDGET.kartoffel.ladenMB, mb.toFixed(1) + ' MB');
});

test('Vollbild: die Zeichenfläche wird nie größer als MAX_PIXEL (sonst ging der WebGL-Kontext verloren)', () => {
  const pr = pixelVerhaeltnis(2, STUFEN.hoch, 1, 3456, 2234);
  assert.ok(3456 * 2234 * pr * pr <= MAX_PIXEL * 1.001, 'Retina full screen is capped');
  assert.equal(pixelVerhaeltnis(2, STUFEN.hoch, 1, 1280, 720), 1.5, 'a normal window keeps its level');
});
