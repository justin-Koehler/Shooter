// Senbazuru: Justins feste Regel (30.12., 16:03): Oris Fähigkeiten bleiben unverändert. Der neue Drache ist nur Bild, Ton und Bewegung.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ORI, Drache } from '../quelle/ori.js';
import { baueKopf, baueLeib } from '../quelle/oridrache.js';
import { ABLAUF, menge } from '../quelle/oriulti.js';

test('Drachenwerte: nur der Schaden ist höher (Justin, 23:04), alles andere unverändert', () => {
  assert.deepEqual(ORI.drache, { dauer: 6, dps: 320, breit: 4, jeZiel: 1700, knall: 320, knallR: 5, lang: 18, tempo: 17, wende: 2.6, vorlauf: 0.8 }); assert.equal(ORI.ladung, 2850);
});
test('Flugbahn ist unverändert, Schaden nach Tabelle', () => {
  const D = new Drache(); D.lade(ORI.ladung); D.starte({ x: 0, y: 3, z: 0 }, { x: 0, y: 0, z: -1 }); D.schritt(ORI.drache.vorlauf, { x: 0, y: 0, z: 0 }, 0); for (let i = 0; i < 180; i++) D.schritt(1 / 60, { x: 12, y: 1, z: -30 }, 1.7);
  assert.deepEqual([D.p.x, D.p.y, D.p.z].map((x) => +x.toFixed(3)), [14.381, 1.7, -35.598]); assert.ok(Math.abs(D.rest - 3) < 1e-6);
  const g = { a: { r: 0.4, h: 1.8 }, k: { x: D.p.x + 2.3, y: D.p.y - 1, z: D.p.z } }; assert.ok(Math.abs(D.biss(g, 0.1) - ORI.drache.dps * 0.1) < 1e-9); g.k.x = D.p.x + 60; assert.equal(D.biss(g, 0.1), 0);
});
test('Die Darstellung ändert den Spielzustand nicht: Regeln kennen die Grafikstufe nicht, das Bild schreibt nichts zurück', () => {
  const regeln = fs.readFileSync(new URL('../quelle/ori.js', import.meta.url), 'utf8'), bild = fs.readFileSync(new URL('../quelle/oriulti.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../quelle/oridrache.js', import.meta.url), 'utf8');
  assert.ok(!/viele\(|STUFEN|stufen\.js/.test(regeln)); assert.ok(!/ORI\.[\w.]+\s*[-+*/]?=[^=]/.test(bild)); assert.ok(!/drache\.\w+\s*[-+*/]?=[^=]/.test(bild)); assert.ok(!/\bD\.(p|d|rest|spur|an|voll|summe)\s*[-+*/]?=[^=]/.test(bild));
});
test('Budget und Zeitplan der Beschwörung nach Justins Vorgabe', () => {
  const n = (fein, seg) => (baueKopf(fein).attributes.position.count + baueLeib(fein, ORI.drache.lang, seg).attributes.position.count) / 3;
  assert.ok(n(false, 20) + menge('kraniche', 0.2) * 26 < 12000, n(false, 20)); assert.ok(n(true, 40) + menge('kraniche', 1) * 26 < 45000, n(true, 40));
  assert.deepEqual([menge('kraniche', 0.2), menge('kraniche', 1), menge('partikel', 0.2), menge('partikel', 1)], [24, 120, 40, 200]);
  assert.deepEqual([ABLAUF.linien, ABLAUF.kopf, ABLAUF.tusche, ABLAUF.frei].map((x) => +x.toFixed(3)), [0.3, 1.5, 1.9, 2.2]);
  for (const g of [baueKopf(true), baueLeib(true)]) assert.ok(g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite));
});
