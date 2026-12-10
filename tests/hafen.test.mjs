import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { planeHafen, frei, FLAK, KLEIN, SEITE, WASSER, HOCH, STEG } from '../quelle/hafenplan.js';
import { baueGraubox } from '../quelle/lichtgrau.js';
import { LICHTHAFEN as L, imKern } from '../quelle/lichthafen.js';
import { MISSIONEN } from '../quelle/kampagne_daten.js';

const G = baueGraubox(), P = planeHafen(G), PIERS = L.wasser.piers;
const auf = (s, rand = 0) => PIERS.find((p) => Math.abs(s.x - p.x) <= STEG.halb + rand && s.z >= p.z - 0.01 && s.z <= p.z + p.laenge + 0.01);

test('die Stegfelder decken jeden Steg genau, das Deck bleibt bei y 0.4 begehbar', () => {
  for (const p of PIERS) {
    const f = P.stuecke.filter((s) => s.m === 'steg_feld' && s.x === p.x);
    assert.equal(f.length * STEG.feld, p.laenge, `Steg bei x ${p.x}`);
    assert.ok(f.every((s) => s.z - 2.5 >= p.z - 0.01 && s.z + 2.5 <= p.z + p.laenge + 0.01));
  }
  assert.equal(STEG.deck, 0.4);
});

test('alles auf den Stegen bleibt im 8-m-Fußabdruck, Seitenteile ragen höchstens 10 cm darüber', () => {
  for (const s of P.stuecke.filter((q) => KLEIN.includes(q.m) || SEITE.includes(q.m))) {
    if (s.y === 0.5 || (s.m === 'rettungsring' && s.y === 0)) continue;   // ladders and life rings at the quay wall
    const p = auf(s, SEITE.includes(s.m) ? 0.1 : 0);
    assert.ok(p, `${s.m} bei ${s.x.toFixed(1)}, ${s.z.toFixed(1)} steht auf keinem Steg`);
    if (KLEIN.includes(s.m)) assert.ok(Math.abs(s.x - p.x) <= 3.5, `${s.m} zu nah an der Kante`);
  }
});

test('Boote, Bojen und Dalben schwimmen: im Wasser und nicht auf einem Steg', () => {
  for (const s of P.stuecke.filter((q) => WASSER.includes(q.m))) {
    const halb = s.m === 'fischerboot' ? 3.8 : s.m === 'ruderboot' ? 2.1 : 0.7, quer = s.m === 'fischerboot' ? 1.3 : s.m === 'ruderboot' ? 0.75 : 0.7;
    const laengs = Math.abs(Math.cos(s.gier)) < 0.5;   // boats lie along z (gier ±π/2)
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const q = { x: s.x + dx * (laengs ? quer : halb), z: s.z + dz * (laengs ? halb : quer) };
      assert.ok(!imKern(q), `${s.m} bei ${s.x.toFixed(1)}, ${s.z.toFixed(1)} liegt an Land`);
      assert.ok(!auf(q, 0.2), `${s.m} bei ${s.x.toFixed(1)}, ${s.z.toFixed(1)} liegt auf einem Steg`);
    }
  }
});

test('nichts Hohes in Funkes Blick aufs Meer (Auftrag 1), nichts an den Flakstellungen', () => {
  const blech = MISSIONEN.find((m) => m.id === 'blech');
  assert.ok(FLAK.length >= 5 && blech);
  assert.ok(!frei(blech.start[0], blech.start[1] + 20), 'der Blick vom Start aufs Meer ist gesperrt');
  for (const s of P.stuecke.filter((q) => HOCH.includes(q.m) && q.m !== 'steg_tor')) assert.ok(frei(s.x, s.z), `${s.m} bei ${s.x.toFixed(1)}, ${s.z.toFixed(1)}`);
  for (const l of P.lampen) assert.ok(frei(l.x, l.z));
});

test('der Riese hat freie Bahn: nichts weiter draußen als 120 m vor dem Kai', () => {
  const inv = MISSIONEN.flatMap((m) => m.schritte || []).flatMap((s) => [].concat(s.ereignis || [])).find((e) => e.was === 'invasion');
  assert.ok(inv && inv.riese[1] > 1000);
  for (const s of P.stuecke) assert.ok(s.z < 360, `${s.m} bei z ${s.z}`);
});

test('die Kaimauer läuft an jedem Tor vorbei, und hafen.glb hat jedes geplante Modell', () => {
  const tore = P.stuecke.filter((s) => s.m === 'steg_tor');
  for (const p of PIERS) {   // every pier mouth is closed: by a gate, or by the warehouse standing on its root
    const tor = tore.some((t) => Math.abs(t.x - p.x) < 0.01);
    const haus = G.teile.some((t) => t.art === 'haus' && Math.abs(t.cx - p.x) < t.w / 2 && Math.abs(t.cz - p.z) < t.d / 2 + 3);
    assert.ok(tor !== haus, `Steg bei x ${p.x}: Tor ${tor}, Lagerhaus ${haus}`);
  }
  for (const s of P.stuecke.filter((q) => q.m === 'kai_kante')) assert.ok(s.sx > 0.7 && s.sx < 1.3, 'Mauersteine kaum gestreckt');
  const b = fs.readFileSync(new URL('../modelle/hafen.glb', import.meta.url));
  const js = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
  const namen = new Set(js.scenes[0].nodes.map((i) => js.nodes[i].name));
  for (const m of new Set(P.stuecke.map((s) => s.m))) assert.ok(namen.has(m), m);
  assert.ok(b.length < 1024 * 1024, 'GLB unter 1 MB');
});
