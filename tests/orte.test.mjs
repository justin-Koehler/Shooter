// Die Orte außerhalb der Stadt: Wegnetz, Stellen und Figuren passen zum Grundriss.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orte, ORTE_LISTE } from '../quelle/orte.js';
import { Raum } from '../quelle/kollision.js';

const O = orte();
const DRAUSSEN = ORTE_LISTE.filter((n) => n !== 'stadt');

test('fünf Orte, jeder mit Namen, Grenze, Ankunft und Stellen', () => {
  assert.deepEqual(Object.keys(O), ORTE_LISTE);
  for (const n of ORTE_LISTE) {
    const o = O[n];
    assert.equal(o.id, n);
    assert.ok(o.name.length >= 5 && o.grenze.x1 - o.grenze.x0 >= 200 && o.grenze.z1 - o.grenze.z0 >= 200, n);
    assert.ok(o.begehbar(o.ankunft[0], o.ankunft[1]), `${n}: Ankunft ist begehbar`);
    assert.ok(Object.keys(o.stellen).length >= 12, `${n}: Stellen`);
    for (const s in o.stellen) assert.ok(o.begehbar(o.stellen[s][0], o.stellen[s][1]), `${n}: Stelle ${s} ist begehbar`);
    assert.ok(o.punkte.length >= 60, `${n}: ${o.punkte.length} Startplätze`);
  }
});

test('draußen: Grundriss mit Teilen, Kästen, Lage und Figuren', () => {
  for (const n of DRAUSSEN) {
    const o = O[n];
    assert.ok(o.teile.length >= 150, `${n}: ${o.teile.length} Teile`);
    assert.ok(o.kaesten.length >= 30, `${n}: ${o.kaesten.length} Kästen`);
    assert.ok(o.lage && o.lage.dunst && o.unter.length > 5, n);
    for (const b of o.kaesten) assert.ok(b.x1 > b.x0 && b.z1 > b.z0 && b.y1 > b.y0, `${n}: Kasten ${JSON.stringify(b)}`);
    for (const f of o.figuren) {
      assert.ok(f.x > o.grenze.x0 && f.x < o.grenze.x1 && f.z > o.grenze.z0 && f.z < o.grenze.z1, `${n}: Figur ${f.wer} im Feld`);
      assert.ok(!o.kaesten.some((b) => b.y1 > 0.5 && b.y0 < 2.2 && f.x > b.x0 - 0.3 && f.x < b.x1 + 0.3 && f.z > b.z0 - 0.3 && f.z < b.z1 + 0.3), `${n}: Figur ${f.wer} steht frei`);
    }
  }
  assert.ok(O.hochgrat.figuren.some((f) => f.wer === 'venn') && O.moewenfels.figuren.some((f) => f.wer === 'lotte') && O.glutsenke.figuren.some((f) => f.wer === 'rafi'));
});

test('draußen: das Wegnetz hängt zusammen und jede Kante lässt sich wirklich ablaufen', () => {
  for (const n of DRAUSSEN) {
    const o = O[n], raum = new Raum(o.kaesten);
    assert.ok(o.netz.verbunden, `${n}: Netz hängt zusammen`);
    assert.ok(o.netz.kanten.length >= 12, `${n}: ${o.netz.kanten.length} Kanten`);
    for (const e of o.netz.kanten) {
      for (const [von, nach] of [[e.a, e.b], [e.b, e.a]]) {
        const a = o.netz.k[von], b = o.netz.k[nach];
        // ein Brecher (breitester gewöhnlicher Roboter) läuft die Kante ab
        const k = { x: a.x, y: 0, z: a.z, vy: 0, r: 0.75, h: 2.6, boden: true };
        raum.bewege(k, 0, 0, 0.3, null, o.grenze);
        assert.ok(Math.hypot(k.x - a.x, k.z - a.z) < 0.05 && k.y < 0.45, `${n}: Knoten ${a.name} liegt frei auf dem Boden`);
        for (let i = 0; i < 4000 && Math.hypot(k.x - b.x, k.z - b.z) > 0.4; i++) {
          const l = Math.hypot(b.x - k.x, b.z - k.z), s = Math.min(l, 0.15);
          raum.bewege(k, (b.x - k.x) / l * s, (b.z - k.z) / l * s, 0.03, null, o.grenze);
        }
        assert.ok(Math.hypot(k.x - b.x, k.z - b.z) <= 0.4, `${n}: Weg ${a.name} → ${b.name} ist frei (hängt bei ${k.x.toFixed(1)}, ${k.z.toFixed(1)})`);
      }
    }
  }
});

test('draußen: von jeder Stelle führt naechstesZiel zu jeder anderen', () => {
  for (const n of DRAUSSEN) {
    const o = O[n], raum = new Raum(o.kaesten), namen = Object.keys(o.stellen);
    for (let i = 0; i < namen.length; i += 3) for (let j = 1; j < namen.length; j += 4) {
      if (i === j) continue;
      const a = o.stellen[namen[i]], b = o.stellen[namen[j]];
      const k = { x: a[0], y: 0, z: a[1], vy: 0, r: 0.45, h: 2, boden: true };
      for (let t = 0; t < 9000 && Math.hypot(k.x - b[0], k.z - b[1]) > 1.2; t++) {
        const z = o.naechstesZiel(k, { x: b[0], z: b[1] }), l = Math.hypot(z.x - k.x, z.z - k.z) || 1, s = Math.min(l, 0.15);
        raum.bewege(k, (z.x - k.x) / l * s, (z.z - k.z) / l * s, 0.03, null, o.grenze);
      }
      assert.ok(Math.hypot(k.x - b[0], k.z - b[1]) <= 1.2, `${n}: ${namen[i]} → ${namen[j]} (hängt bei ${k.x.toFixed(1)}, ${k.z.toFixed(1)})`);
    }
  }
});

test('die Stadt behält ihr Straßennetz und kennt die Kreuzungen beim Namen', () => {
  const s = O.stadt;
  assert.deepEqual(s.stellen.platz, [0, 0]);
  assert.deepEqual(s.stellen.rathaus, [0, -77]);
  assert.deepEqual(s.stellen.k7_44, [232, 154]);
  assert.ok(s.begehbar(0, 44) && !s.begehbar(50, 30));
  assert.deepEqual(s.naechstesZiel({ x: 0, z: 0 }, { x: 0, z: 60 }), { x: 0, z: 60 });
});
