// Das gemalte Feuer (quelle/feuer.js): die Stärke regelt stufenlos hoch und wieder bis null.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Feuer } from '../quelle/feuer.js';
import { PARTIKEL, zaehlePartikel } from '../quelle/partikel.js';

test('Stärke: mehr Flammen und Rauch je stärker, niedrige Stufe weniger, bei 0 alles aus', () => {
  const lauf = (stufe, werte) => {
    const f = new Feuer(new THREE.Scene(), { stufe, staerke: 0, orte: [{ x: 0, y: 1, z: 0, r: 0.5 }] });
    return werte.map((s) => { f.setStaerke(s); // zählt je Bild wie das Spiel (leistungsbild.js): sonst füllt sich das Partikelbudget nur, und der Rauch bleibt zufällig aus
      for (let i = 0; i < 600; i++) { zaehlePartikel(); f.schritt(1 / 30); } return { flammen: f.flamme.g.instanceCount, rauch: f.rauch.g.instanceCount, licht: f.licht.intensity, schein: f.schein.visible }; });
  };
  const [klein, gross, aus] = lauf('hoch', [0.2, 1, 0]);
  assert.ok(klein.flammen > 0 && gross.flammen > klein.flammen && gross.rauch > klein.rauch && gross.licht > klein.licht);
  assert.deepEqual([aus.flammen, aus.rauch, aus.schein], [0, 0, false]);
  assert.ok(lauf('kartoffel', [1])[0].flammen < gross.flammen);
  assert.equal(PARTIKEL.abgelehnt, 0);
});
