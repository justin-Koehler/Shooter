import test from 'node:test';
import assert from 'node:assert/strict';
import { PATCH, Nagler, Geraete, Eigenbau, WAHL, mediZiel, buddyZiel, buddyFeuer, trifftKuppel, reparatur, gesicht, keineBoni, strahlen, imStrahl } from '../quelle/patch.js';
import { Haft, HAFT, haltbar, seite } from '../quelle/patchhaft.js';
import { Raum, schraegerKasten } from '../quelle/kollision.js';

const lauf = (n, s, e, dt = 1 / 60) => { const a = []; for (let t = 0; t < s - 1e-9; t += dt) a.push(...n.schritt(dt, e)); return a; };
const zahl = (a, w) => a.filter((x) => x === w).length;

test('Nagelpistole: 8 je Sekunde, 40 im Magazin, 1,3 s Nachladen, bei jeder Bildrate', () => {
  for (const dt of [1 / 20, 1 / 60, 1 / 144]) {
    const n = new Nagler(), a = lauf(n, 2, { feuer: true }, dt);
    assert.ok(Math.abs(zahl(a, 'schuss') - 16) <= 1, `${dt}: ${zahl(a, 'schuss')}`);
  }
  const n = new Nagler(), a = lauf(n, 5.2, { feuer: true });
  assert.equal(zahl(a, 'schuss'), 40); assert.equal(zahl(a, 'laden'), 1); assert.ok(n.laedt > 0);
  lauf(n, 1.35, {}); assert.equal(n.zahl, 40);
  assert.equal(n.lade(), false, 'volles Magazin lädt nicht nach');
});
test('Volles Leben bringt keine Reparaturpunkte', () => {
  assert.equal(reparatur(100, 100, 15), 0); assert.equal(reparatur(90, 100, 15), 10); assert.equal(reparatur(0, 100, 15), 0);
  const G = new Geraete(), g = G.baue('buddy', { x: 0, y: 0, z: 0 });
  assert.equal(G.repariere(g.id, 15), 0); G.treffe(g.id, 20); assert.equal(G.repariere(g.id, 15), 15); assert.equal(G.repariere(g.id, 15), 5);
});
test('Ein Heiler und drei Geschütze; das älteste gleicher Art zieht um', () => {
  const G = new Geraete(), o = { x: 0, y: 0, z: 0 }, m = G.baue('medi', o), b = [0, 1, 2].map((x) => G.baue('buddy', { x, y: 0, z: 0 }));
  assert.equal(G.liste.length, 4); assert.equal(G.weicht('medi'), m); assert.equal(G.weicht('buddy'), b[0]);
  G.baue('buddy', { x: 9, y: 0, z: 0 }); assert.deepEqual(G.liste.filter((g) => g.art === 'buddy').map((g) => g.x), [1, 2, 9]); assert.ok(G.da(m.id));
  const H = new Geraete({ ...keineBoni(), plaetze: 1 }); for (let i = 0; i < 6; i++) H.baue('buddy', o); assert.equal(H.liste.length, 4);
});
test('Umziehen füllt nichts auf; zerstört: der Platz kühlt für sich ab', () => {
  const G = new Geraete(), o = { x: 0, y: 0, z: 0 }, g = G.baue('buddy', o); G.baue('buddy', o); G.baue('buddy', o); G.schritt(0.7); G.schritt(10); G.treffe(g.id, 100);
  const n = G.baue('buddy', o); assert.equal(n.leben, 50); assert.ok(n.rest < 12.1);
  G.treffe(n.id, 9999); assert.equal(G.liste.length, 2); assert.equal(G.baue('buddy', o), null); assert.ok(G.wartet('buddy') > 0 && G.bereit('medi'));
  assert.equal(G.ereignisse().at(-1).grund, 'kaputt'); G.schritt(PATCH.geraete.buddy.abklingen + 0.1); G.raeume(); assert.equal(G.liste.length, 0); assert.equal(G.bereitZahl('buddy'), 3);
});
test('Kurzschluss: nur zwischen fertigen Geschützen, die sich nah sind und sich sehen', () => {
  const G = new Geraete(), p = (g) => ({ x: g.x, y: 0.5, z: g.z }); G.baue('medi', { x: 1, y: 0, z: 0 }); for (const x of [0, 10, 40]) G.baue('buddy', { x, y: 0, z: 0 });
  assert.equal(strahlen(G.liste, p, () => true).length, 0, 'im Bau noch nicht'); G.schritt(0.7); G.schritt(0.01);
  const S = strahlen(G.liste, p, () => true); assert.equal(S.length, 1); assert.equal(strahlen(G.liste, p, () => false).length, 0);
  const g = (x, z, y = 0) => ({ k: { x, y, z }, a: { r: 0.4, h: 1.8 } });
  assert.ok(imStrahl(g(5, 0), S[0])); assert.equal(imStrahl(g(5, 2), S[0]), null); assert.equal(imStrahl(g(15, 0), S[0]), null); assert.equal(imStrahl(g(5, 0, 3), S[0]), null);
  assert.ok(imStrahl(g(0, 0, 2), { a: { x: 0, y: 0, z: 0 }, b: { x: 0, y: 6, z: 0 } }), 'auch senkrecht');
});
test('Kuppel: hält Schüsse von außen, auch schnelle; von innen gehen sie durch', () => {
  const d = { x: 0, y: 0, z: 0 };
  assert.ok(trifftKuppel(d, { x: 10, y: 1, z: 0, vx: -400, vy: 0, vz: 0 }, 0.05, 5)); assert.ok(!trifftKuppel(d, { x: 1, y: 1, z: 0, vx: 60, vy: 0, vz: 0 }, 0.05, 5));
  assert.ok(!trifftKuppel(d, { x: 10, y: 1, z: 0, vx: 60, vy: 0, vz: 0 }, 0.05, 5));
});
test('MEDI nimmt den schwersten Fall, nie Gesunde; BUDDY das nächste sichtbare Ziel', () => {
  const m = { x: 0, y: 0, z: 0 }, a = { x: 1, y: 0, z: 0, leben: 90, max: 100 }, b = { x: 3, y: 0, z: 0, leben: 30, max: 100 }, c = { x: 1, y: 0, z: 0, leben: 100, max: 100 }, w = { x: 50, y: 0, z: 0, leben: 1, max: 100 };
  assert.equal(mediZiel(m, [a, b, c, w]), b); assert.equal(mediZiel(m, [c]), null);
  const g = (x) => ({ k: { x, y: 0, z: 0 }, a: { h: 1 }, leben: 5 }), n = g(3), f = g(8);
  assert.equal(buddyZiel(m, [f, n], () => true), n); assert.equal(buddyZiel(m, [f, n], (q) => q !== n), f); assert.equal(buddyZiel(m, [g(80)], () => true), null);
  const u = { salve: 0 }; let s = 0; for (let t = 0; t < 10; t += 1 / 60) s += buddyFeuer(u, 1 / 60, true); assert.ok(s > 30 && s < 40, String(s));
});
test('Mech: drei Teile, jedes Ereignis zählt einmal, Tod behält, neuer Lauf leert', () => {
  const M = new Eigenbau(); assert.equal(M.starte(), false);
  assert.ok(M.fuelle('antrieb', 0.6, 'x')); assert.equal(M.fuelle('antrieb', 0.6, 'x'), false); M.fuelle('antrieb', 0.6, 'y'); M.fuelle('waffe', 1);
  assert.equal(M.bereit, false); M.neu(false); assert.equal(M.fertig, 2); M.fuelle('modul', 1); assert.ok(M.bereit);
  assert.ok(M.starte()); assert.equal(M.fuelle('waffe', 1), false, 'lädt sich nicht selbst'); assert.equal(M.schirm(100), 0); assert.equal(M.leben, 300);
  assert.equal(M.schirm(9999), 0); assert.equal(M.phase, 'abklingen'); M.schritt(5); assert.equal(M.phase, 'sammeln'); M.fuelle('modul', 1); M.neu(true); assert.equal(M.fertig, 0);
});
test('Mech: acht Bauarten, Umbau nur wenn er nicht läuft, Schild halbiert', () => {
  const M = new Eigenbau(), S = new Set();
  for (let i = 0; i < 8; i++) { S.add(Object.values(M.wahl).join()); M.stelleUm('antrieb'); if (i % 2) M.stelleUm('waffe'); if (i % 4 === 3) M.stelleUm('modul'); }
  assert.equal(S.size, 8); assert.deepEqual(M.wahl, { antrieb: 'beine', waffe: 'minigun', modul: 'heilung' });
  M.stelleUm('modul'); for (const t of Object.keys(WAHL)) M.fuelle(t, 1); M.starte(); assert.equal(M.stelleUm('waffe'), false); M.schirm(100); assert.equal(M.leben, 350);
  M.schritt(PATCH.mech.dauer + 0.1); assert.equal(M.aktiv, false);
});
test('Gesicht', () => { assert.equal(gesicht({ leben: 1, fern: 0 }), 'normal'); assert.equal(gesicht({ leben: 0.2 }), 'angst'); assert.equal(gesicht({ mech: true, leben: 0.1 }), 'mech'); assert.equal(gesicht({ leben: 1, buddyWeg: 1 }), 'trauer'); });

// ---------- Magnetstiefel
const welt = (...K) => new Raum(K);
const saeule = { x0: 2, x1: 2.72, z0: -0.36, z1: 0.36, y0: 0, y1: 6, stahl: true };
const wand = { x0: -10, x1: 10, z0: -4, z1: -3, y0: 0, y1: 5, stahl: true }, deck = { x0: -10, x1: 10, z0: -3, z1: 5, y0: 5, y1: 6, viadukt: true };
const kerl = (x, z, y = 0) => ({ x, y, z, vy: 0, r: 0.32, h: 1.2, boden: true });
const geh = (H, k, R, e, s, dt = 1 / 60) => { for (let t = 0; t < s && H.an; t += dt) H.schritt(dt, { vor: 0, seit: 0, gier: 0, nick: 0, ...e }, k, R); };

test('Was hält: alles Feste; Roboter, fahrende Autos und lose Dinge nicht', () => {
  assert.ok(haltbar(saeule)); assert.ok(haltbar({ art: 'beton' })); assert.ok(!haltbar({ robot: true })); assert.ok(!haltbar({ auto: true })); assert.ok(!haltbar({ ding: 3 })); assert.ok(!haltbar(null));
  const b = schraegerKasten(0, 0, 4, 2, 0.5, 0, 3), n = seite(b, { x: -Math.sin(0.5) * 1, y: 1, z: Math.cos(0.5) * 1 }); assert.ok(Math.abs(n.x + Math.sin(0.5)) < 1e-6 && Math.abs(n.z - Math.cos(0.5)) < 1e-6);
});
test('Wand hoch, an die Decke, über die Decke, wieder loslassen', () => {
  for (const dt of [1 / 25, 1 / 60, 1 / 144]) {
    const R = welt(wand, deck), k = kerl(0, -1.5), H = new Haft(), s = H.suche(R, k, { x: 0, y: 0, z: -1 });
    assert.ok(s && s.n.z > 0.9); H.hafte(k, s); geh(H, k, R, {}, 0.4, dt); assert.ok(Math.abs(k.z - (-3 + 0.35)) < 0.05, `Abstand ${k.z}`);
    const y = k.y; geh(H, k, R, {}, 1, dt); assert.ok(Math.abs(k.y - y) < 0.02, 'hängt still');
    geh(H, k, R, { vor: 1 }, 1.4, dt); assert.ok(H.decke, `Decke bei ${dt}: y ${k.y.toFixed(2)} an ${H.an}`); assert.ok(k.y + k.h <= 5.001);
    const z = k.z; geh(H, k, R, { vor: 1, gier: Math.PI }, 0.5, dt); assert.ok(H.decke && k.z > z + 1.5, `läuft ${k.z - z}`);
    geh(H, k, R, { vor: 1, gier: Math.PI }, 3, dt); assert.ok(!H.decke, 'Kante erreicht');
  }
});
test('Um eine schmale Säule herum und oben hinaus, nie hinein', () => {
  const R = welt(saeule), k = kerl(1.2, 0), H = new Haft(); H.hafte(k, H.suche(R, k, { x: 1, y: 0, z: 0 })); geh(H, k, R, { vor: 1, gier: -Math.PI / 2 }, 0.4);
  let seiten = new Set(); for (let i = 0; i < 240 && H.an; i++) { const w = Math.atan2(-H.n.x, -H.n.z); H.schritt(1 / 60, { vor: 0, seit: 1, gier: w, nick: 0 }, k, R); if (H.an) seiten.add(`${Math.round(H.n.x)},${Math.round(H.n.z)}`); assert.ok(!(k.x > saeule.x0 && k.x < saeule.x1 && k.z > -0.36 && k.z < 0.36)); }
  assert.equal(seiten.size, 4, [...seiten].join(' '));
  geh(H, k, R, { vor: 1, gier: Math.atan2(-H.n.x, -H.n.z) }, 2); assert.ok(!H.an); assert.ok(k.y > 5 && k.vy > 0);
});
test('Abstoß: entlang der Normalen, höchstens 16 m/s, danach bereit für die nächste Wand', () => {
  const R = welt(wand), k = kerl(0, -2.6), H = new Haft(); H.hafte(k, H.suche(R, k, { x: 0, y: 0, z: -1 })); const v = H.abstoss(k, { x: 0, z: 1 }, 1);
  assert.ok(v.z > 8 && Math.hypot(v.x, v.z) <= HAFT.max + 1e-6 && k.vy > 5); assert.ok(!H.an && H.bereit > 0);
});
test('Betonwand hält auch; verschwindet die Fläche, fällt er', () => {
  const R = welt({ ...wand, stahl: false }), k = kerl(0, -2.4), H = new Haft(); assert.ok(H.suche(R, k, { x: 0, y: 0, z: -1 }));
  const w = { ...wand }, Q = welt(w); H.hafte(k, H.suche(Q, k, { x: 0, y: 0, z: -1 })); w.aus = true; geh(H, k, Q, {}, 0.1); assert.ok(!H.an);
});
