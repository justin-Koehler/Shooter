// Prüft modelle/leute.glb (werkzeuge/blender/leute.py) und quelle/leute.js: alle Figuren da, sparsame Fassung,
// gleiche userData wie die alten Zylinder-Figuren, echte Hocke statt Stauchen, Pistole vorn beim Zielen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { ladeGlb, flach } from '../quelle/modelle.js';
import { figurNetz, polizistNetz, technikerNetz, bewohnerFigur, BUERGER, HOCKE_NEIG, RAUH } from '../quelle/leute.js';
import { FIGUREN, BREITE, ZEILE, male, feld } from '../quelle/kleidmalerei.js';

const BYTES = new Uint8Array(fs.readFileSync(new URL('../modelle/leute.glb', import.meta.url)));
const M = await ladeGlb(BYTES);
const NAMEN = [...BUERGER, 'kommissar', 'polizist', 'techniker'];
const dreiecke = (teile) => teile.reduce((n, t) => n + (t.geo.index ? t.geo.index.count : t.geo.attributes.position.count) / 3, 0);
const KNOTEN = {
  buerger: ['rumpf', 'bein_l', 'bein_r', 'arm_l', 'arm_r', 'hockbeine', 'hockarme'],
  polizist: ['rumpf', 'bein_l', 'bein_r', 'arm_l', 'arm_r', 'waffe', 'licht'],
  techniker: ['rumpf', 'bein_l', 'bein_r', 'arm_l', 'arm_r', 'hockbeine', 'kiste', 'lampe'],
  kommissar: ['rumpf'],
};
// sichtbare Ausdehnung in Weltlage
const kasten = (g) => {
  g.updateMatrixWorld(true); const b = new THREE.Box3(), k = new THREE.Box3();
  g.traverseVisible((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); b.union(k.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
  return b;
};
const netze = (g) => { let n = 0; g.traverseVisible((o) => { if (o.isMesh) n++; }); return n; };

test('leute.glb: alle Figuren, je 7000–10000 Dreiecke, Datei höchstens 1 MB', () => {
  for (const n of NAMEN) {
    assert.ok(M[n], n);
    const d = dreiecke(flach(M[n]));
    assert.ok(d >= 7000 && d <= 10000, `${n}: ${d} Dreiecke`);
    const soll = KNOTEN[n.startsWith('buerger') ? 'buerger' : n], hat = new Set();
    const geh = (m) => { for (const k in m.kinder) { hat.add(k); geh(m.kinder[k]); } };
    geh(M[n]);
    for (const k of soll) assert.ok(hat.has(k), `${n}: Knoten ${k} fehlt`);
  }
  assert.ok(BYTES.length <= 1024 * 1024, `${(BYTES.length / 1024).toFixed(0)} KiB`);
});

test('leute.js: Hocke-Neigung wie in leute_teile.py (die Hockarme sind dafür modelliert)', () => {
  const py = fs.readFileSync(new URL('../werkzeuge/blender/leute_teile.py', import.meta.url), 'utf8');
  assert.equal(Number(/^NEIG = ([\d.]+)/m.exec(py)[1]), HOCKE_NEIG);
});

test('leute.js: Modell und Ersatzfigur haben dieselben userData', () => {
  const schluessel = (o) => Object.keys(o.userData).sort().join(',');
  assert.equal(schluessel(figurNetz(0x336699, M)), schluessel(figurNetz(0x336699)));
  assert.equal(schluessel(polizistNetz(M)), schluessel(polizistNetz()));
  assert.equal(schluessel(technikerNetz(M)), schluessel(technikerNetz()));
  const p = polizistNetz(M).userData;
  assert.ok(p.licht.material.color && p.waffe.visible === true && p.arme.isObject3D && p.bl.isObject3D);
});

test('Bürger: stehen auf dem Boden, hocken echt (niedriger, Knie vorn), wenige Zeichenaufrufe', () => {
  assert.equal(BUERGER.length, 6);
  for (let i = 0; i < BUERGER.length; i++) {
    const f = figurNetz(0x336699, M, null, i), s = kasten(f);
    assert.ok(Math.abs(s.min.y) < 0.05 && s.max.y > 1.6 && s.max.y < 1.9, `${BUERGER[i]} steht ${s.min.y.toFixed(2)}–${s.max.y.toFixed(2)}`);
    assert.ok(netze(f) <= 5, `${BUERGER[i]}: ${netze(f)} Netze`);
    f.userData.hocke(true);
    const h = kasten(f);
    assert.ok(Math.abs(h.min.y) < 0.08 && h.max.y < s.max.y * 0.78, `${BUERGER[i]} hockt ${h.min.y.toFixed(2)}–${h.max.y.toFixed(2)}`);
    const kn = kasten(f.getObjectByName('hockbeine'));
    assert.ok(kn.max.z > 0.3 && kn.max.z > -kn.min.z, `${BUERGER[i]}: Knie zeigen nach +z (${kn.min.z.toFixed(2)}..${kn.max.z.toFixed(2)})`);
    assert.ok(netze(f) <= 3, `${BUERGER[i]} hockend: ${netze(f)} Netze`);
    f.userData.hocke(false); assert.ok(Math.abs(kasten(f).max.y - s.max.y) < 1e-6);
  }
  const k = figurNetz(0x2a2e3a, M, 'kommissar');
  assert.equal(netze(k), 1); k.userData.hocke(true); k.userData.gehe(0.5);
});

test('Mantelfarbe: farbe färbt die Jacke, andere Teile bleiben', () => {
  const farben = (g) => { const s = new Set(); g.traverse((o) => { if (o.isMesh) { const c = o.geometry.attributes.color; for (let i = 0; i < c.count; i += 7) s.add(c.getX(i).toFixed(3) + c.getY(i).toFixed(3) + c.getZ(i).toFixed(3)); } }); return s; };
  const rot = new THREE.Color(0xff0000), r = rot.r.toFixed(3) + rot.g.toFixed(3) + rot.b.toFixed(3);
  const a = farben(figurNetz(0xff0000, M, null, 1)), b = farben(figurNetz(0x0000ff, M, null, 1));
  assert.ok(a.has(r) && !b.has(r));
  assert.ok([...a].filter((x) => b.has(x)).length > 3, 'Haut, Hose, Schuhe gleich');
});

test('Polizist: zielt mit der Pistole nach vorn (−z), rennt mit gezogener Waffe', () => {
  const p = polizistNetz(M), u = p.userData, w = new THREE.Vector3();
  u.renne(0.6); assert.equal(u.waffe.visible, true);
  u.ziele(); p.updateMatrixWorld(true); u.waffe.getWorldPosition(w);
  assert.ok(u.waffe.visible && w.z < -0.3 && w.y > 1.1 && w.y < 1.6 && Math.abs(w.x) < 0.25, `Waffe bei ${w.toArray().map((v) => v.toFixed(2))}`);
});

test('Oskar: duckt sich mit Kiste, kniet ohne Kiste zum Arbeiten, Lampe leuchtet nach vorn', () => {
  const t = technikerNetz(M), u = t.userData, s = kasten(t).max.y;
  u.stelle({ duckt: true }, 0, 0); const d = kasten(t);
  assert.ok(d.max.y < s * 0.8 && Math.abs(d.min.y) < 0.08 && u.box.visible, `duckt ${d.min.y.toFixed(2)}–${d.max.y.toFixed(2)}`);
  u.stelle({ arbeitet: true }, 0, 1); assert.equal(u.box.visible, false);
  u.stelle({ laeuft: true }, 0.5, 2); assert.ok(u.bl.visible && Math.abs(kasten(t).max.y - s) < 0.05);
  t.updateMatrixWorld(true);
  const a = u.kegel.getWorldPosition(new THREE.Vector3()), z = u.kegel.target.getWorldPosition(new THREE.Vector3());
  assert.ok(a.y > 1.5 && z.z < a.z - 4 && z.y < a.y, 'Lichtkegel nach vorn unten');
});

test('Ersatzfiguren ohne leute.glb: die Methoden wirken wie der alte Code', () => {
  const f = figurNetz(0x336699), innen = f.children[0];
  f.userData.hocke(true); assert.ok(innen.scale.y === 0.72 && innen.position.y === -0.45);
  f.userData.gehe(0.5); f.userData.hocke(false); assert.ok(innen.scale.y === 1 && innen.position.y === 0);
  const p = polizistNetz().userData;
  p.renne(0.4); assert.ok(p.waffe.visible && p.bl.rotation.x === 0.4);
  p.ziele(); assert.ok(p.waffe.visible && p.arme.children.some((a) => a.rotation.x === Math.PI / 2));
  const t = technikerNetz().userData;
  t.stelle({ duckt: true }, 0, 0); assert.ok(t.rumpf.position.y === -0.45 && t.armL.rotation.z === 2.4 && t.box.visible);
  t.stelle({ arbeitet: true }, 0, 0); assert.ok(!t.box.visible && t.rumpf.position.y === -0.5);
  t.stelle({ laeuft: true }, 0.3, 0); assert.ok(Math.abs(t.rumpf.position.y) < 1e-9 && t.bl.rotation.x === 0.3);
});

test('Bewohner (Mission 1): Figur aus leute.glb, eine Hand über dem Kopf; ohne Modell die Zylinderfigur', () => {
  const b = bewohnerFigur(3, M), s = kasten(b), hand = kasten(b.getObjectByName('arm_r'));
  assert.ok(b.getObjectByName('rumpf') && hand.max.y > s.max.y - 0.1, `Hand ${hand.max.y.toFixed(2)} Kopf ${s.max.y.toFixed(2)}`);
  assert.ok(Math.abs(s.min.y) < 0.05);
  assert.ok(bewohnerFigur(1).children.length >= 1);
});

test('Mantelschoß: in der Hocke unsichtbar an den Beinen, drapiert in den Hockbeinen; schwingt beim Gehen mit', () => {
  const f = figurNetz(0x336699, M, null, 1), u = f.userData;
  const steh = kasten(f.getObjectByName('bein_l'));
  u.gehe(0.6); const geh = kasten(f.getObjectByName('bein_l'));
  assert.ok(Math.max(Math.abs(geh.max.z - steh.max.z), Math.abs(geh.min.z - steh.min.z)) > 0.15, `Schoß folgt dem Bein ${steh.min.z.toFixed(2)}..${steh.max.z.toFixed(2)} -> ${geh.min.z.toFixed(2)}..${geh.max.z.toFixed(2)}`);
  u.gehe(0); u.hocke(true); const h = kasten(f);
  assert.ok(!f.getObjectByName('bein_l').visible && h.min.y > -0.08 && h.max.y < 1.4);
});

test('Kleidung: jede Figur hat ihre gemalte Zeile, Stoff zeigt hinein, Haut und Haar nicht', () => {
  const daten = new Uint8Array(BREITE * ZEILE * FIGUREN.length * 4);
  for (const n of FIGUREN) male(daten, n);
  for (let z = 0; z < FIGUREN.length; z++) { let hell = 0, dunkel = 0; for (let i = z * ZEILE * BREITE * 4; i < (z + 1) * ZEILE * BREITE * 4; i += 4) { if (daten[i] > 150) hell++; if (daten[i] < 100) dunkel++; } assert.ok(hell > 500 && dunkel > 500, `${FIGUREN[z]}: ${hell} hell, ${dunkel} dunkel`); }
  const rumpf = figurNetz(0x336699, M, null, 0, null, { menge: true }).getObjectByName('rumpf').children.find((o) => o.isMesh).geometry, wo = rumpf.attributes.malfeld, toene = rumpf.attributes.toene, st = rumpf.attributes.stoff;
  const [u, v, b, h] = feld('buerger_a', 'rumpf'); let stoff = 0;
  for (let i = 0; i < wo.count; i++) {
    if (toene.getX(i) > 0) { stoff++; assert.ok(Math.abs(wo.getX(i) - u) < 1e-6 && Math.abs(wo.getY(i) - v) < 1e-6 && Math.abs(wo.getZ(i) - b) < 1e-6 && Math.abs(wo.getW(i) - h) < 1e-6); }
    if (Math.abs(st.getX(i) - RAUH.haut) < 1e-6) assert.equal(wo.getZ(i), 0, 'Haut bleibt unbemalt');
  }
  assert.ok(stoff > 100);
});
