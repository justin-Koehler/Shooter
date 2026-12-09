import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { Raum } from '../quelle/kollision.js';
import { LICHTHAFEN as L, ort, parzellen, imKern, aufStrasse, abstandZuLinie } from '../quelle/lichthafen.js';

const G = baueGraubox();

test('jeder Bauplatz wird ein grauer, gedrehter Hauskasten; wichtige Orte sind farbig markiert', () => {
  const haeuser = G.teile.filter((t) => t.art === 'haus');
  assert.equal(haeuser.length + G.innen.length, parzellen().length);   // buildings you can enter take their lot
  for (const h of haeuser) assert.ok(h.dreh !== undefined && h.y1 >= 6 && h.w > 0 && h.d > 0);
  const markiert = haeuser.filter((h) => h.ort);
  for (const k of ['wache9', 'klinikum', 'zentralstation', 'funkhaus', 'praesidium', 'sternentheater', 'rathaus']) {
    assert.ok(markiert.some((h) => h.ort === k), k + ' nicht markiert');
  }
  assert.ok(G.kaesten.filter((b) => b.haus).length === haeuser.length);
});

test('Wahrzeichen stehen und sind hoch: Brask-Turm, Sendemast, Leuchtturm, Bildschirme am Platz', () => {
  const w = (k) => G.teile.find((t) => t.wahrzeichen === k);
  assert.ok(w('brask').y1 >= 110);
  assert.ok(w('sendemast').y1 >= 60);
  assert.ok(w('leuchtfeuer').y1 >= 30);
  assert.ok(G.teile.filter((t) => t.art === 'bildschirm').length >= 4);
});

test('Hochbahn: Fahrbahn in der Höhe auf Stützen, unten kann man durchlaufen', () => {
  const deck = G.teile.filter((t) => t.art === 'viadukt');
  const stuetzen = G.teile.filter((t) => t.art === 'stuetze');
  assert.ok(deck.length >= 5 && stuetzen.length >= 10);
  for (const d of deck) assert.ok(d.y0 >= 7);
});

test('die Ränder sind dicht: wer nach außen läuft, bleibt in der Stadt', () => {
  const R = new Raum(G.kaesten);
  const k = L.kern;
  let geprueft = 0;
  for (let i = 0; i < k.length; i++) {
    const a = k[i], b = k[(i + 1) % k.length];
    const m = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
    // von 8 m innen nach außen laufen
    const nx = -(b.z - a.z), nz = b.x - a.x, l = Math.hypot(nx, nz);
    let ix = nx / l, iz = nz / l;
    if (!imKern({ x: m.x + ix * 8, z: m.z + iz * 8 })) { ix = -ix; iz = -iz; }
    const koerper = { x: m.x + ix * 8, y: 0, z: m.z + iz * 8, vy: 0, r: 0.35, h: 1.8, boden: true };
    if (G.kaesten.some((q) => q.haus && koerper.x > q.x0 && koerper.x < q.x1 && koerper.z > q.z0 && koerper.z < q.z1)) continue;
    for (let n = 0; n < 60; n++) R.bewege(koerper, -ix * 0.5, -iz * 0.5, 0.05);
    assert.ok(imKern(koerper), `Rand ${i} offen bei ${m.x.toFixed(0)}, ${m.z.toFixed(0)}`);
    geprueft++;
  }
  assert.ok(geprueft >= k.length - 3);
});

test('Straßen sind frei: kein fester Kasten steht mitten auf einer Fahrbahn (außer Bahnstützen und Container)', () => {
  for (const b of G.kaesten) {
    if (b.stuetze || b.container || b.rand || b.denkmal || b.y0 > 3) continue;   // das Denkmal steht mitten auf dem Platz
    if (b.deckung) { // Deckung und Rampen stehen am Bordstein: die Mitte jeder Straße (6 m) bleibt frei
      for (const s of L.strassennetz) assert.ok(abstandZuLinie({ x: b.cx, z: b.cz }, s.punkte) > 3 + Math.min(b.hw, b.hd), `Deckung bei ${b.cx.toFixed(1)}, ${b.cz.toFixed(1)} sperrt ${s.name}`);
      continue;
    }
    const c = b.cx !== undefined ? { x: b.cx, z: b.cz } : { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 };
    assert.ok(!aufStrasse(c), `Kasten bei ${c.x.toFixed(1)}, ${c.z.toFixed(1)} steht auf der Straße`);
  }
});

test('Startpunkte für Roboter und Spieler liegen frei auf der Straße', () => {
  assert.ok(G.punkte.length > 200);
  const R = new Raum(G.kaesten);
  for (const p of G.punkte.slice(0, 400)) {
    const k = { x: p.x, y: 0, z: p.z, vy: 0, r: 0.5, h: 1.8, boden: true };
    R.bewege(k, 0, 0, 0.02);
    assert.ok(Math.hypot(k.x - p.x, k.z - p.z) < 0.01, `Punkt ${p.x.toFixed(1)}, ${p.z.toFixed(1)} steckt in einem Kasten`);
  }
  const s = G.start;
  assert.ok(imKern(s) && Math.hypot(s.x - ort('platz').x, s.z - ort('platz').z) < 80);
  assert.ok(G.grenze.x0 < G.grenze.x1 && G.grenze.z0 < G.grenze.z1);
});
