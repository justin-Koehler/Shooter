// The residents in the real city: the network of pavements, their goals, the train, cars and danger (volk.js, volk_wege.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
setzeGross(); const P = planeBrooklyn(), { verkehrsnetz, hoeheBei } = await import('../quelle/stadtplan.js'), { baueWege, ziele, naechster, route, TREPPE_HOCH } = await import('../quelle/volk_wege.js'), { Leben, ANZAHL, FEST } = await import('../quelle/volk.js'), { STEIG } = await import('../quelle/brooklynoben.js');
const raum = new Raum(P.kaesten.map((b) => ({ ...b })));
const boden = (x, z) => { const q = { x, y: (hoeheBei(x, z) || 0) + 1, z, vy: 0, r: 0.2, h: 1.7, boden: false }; for (let i = 0; i < 20 && !q.boden; i++) raum.bewege(q, 0, 0, 0.05); return q.y; };
const frei = (a, b, c, d) => raum.sicht(a, boden(a, b) + 0.5, b, c, boden(c, d) + 0.5, d);
const W = baueWege(verkehrsnetz(), frei);
const stadt = () => new Leben(ANZAHL.hoch, () => true, undefined, W, FEST.hoch);
const lauf = (L, sek, je = null) => { for (let t = 0; t < sek; t += 1 / 20) { L.schritt(1 / 20, null); if (je) je(t); } };

test('Gehwegnetz: jedes Ziel ist zu Fuß erreichbar', () => {
  assert.ok(W.dabei.filter(Boolean).length > W.K.length * 0.95);
  const von = naechster(W, TREPPE_HOCH[0][0], TREPPE_HOCH[0][1]);
  for (const z of ziele()) { if (z.hoch) continue; const b = naechster(W, z.x, z.z); assert.ok(Math.hypot(W.K[b][0] - z.x, W.K[b][1] - z.z) < 14, `${z.ort} ${z.tut} ${z.x.toFixed(0)},${z.z.toFixed(0)}`); if (b !== von) assert.ok(route(W, von, b).length); }
});

test('viele unterwegs, an den Hotspots mehr; sie gehen, sitzen, kaufen ein und bleiben im Land', () => {
  const L = stadt(); assert.equal(L.v.length, ANZAHL.hoch);
  const heiss = () => L.v.filter((v) => [[29, 30], [-95, 11], [-90, 40]].some(([x, z]) => Math.hypot(v.x - x, v.z - z) < 25)).length;
  const taten = new Set(); lauf(L, 300, () => { for (const v of L.v) if (v.unterwegs) taten.add(v.weg ? 'drin' : v.az); });
  for (const t of ['geht', 'sitzen', 'schauen', 'drin', 'plaudert']) assert.ok(taten.has(t), t);
  assert.ok(heiss() >= 8, `hotspots ${heiss()}`);
  for (const v of L.v) assert.ok(Number.isFinite(v.x + v.z + v.w) && v.x > -190 && v.x < 124 && v.z > -140 && v.z < 135, `${v.x}, ${v.z}`);
});

test('nachts weniger', () => { const L = stadt(); L.nacht(0.25); const da = L.v.filter((v) => !v.fort).length; assert.ok(da > 8 && da < 22, String(da)); });

test('Hochbahn: hinauf, warten, einsteigen, wieder aussteigen', () => {
  const L = stadt(); let ein = 0, aus = 0, oben = false;
  L.tueren = () => (L.uhr % 30 < 12 ? [{ ...tuer, ein: () => ein++, aus: () => aus++ }] : []);
  const ziel = L.ziele.find((z) => z.hoch), tuer = { x: ziel.x - 1.5, z: ziel.z, y: STEIG };
  const v = L.v.find((v) => v.unterwegs); v.weg = false; v.y = undefined; v.x = TREPPE_HOCH[0][0]; v.z = TREPPE_HOCH[0][1]; L._los(v, ziel);
  lauf(L, 200, () => { if (v.y === STEIG) oben = true; });
  assert.ok(oben, 'on the platform'); assert.ok(ein > 0, 'got on'); assert.ok(aus > 0, 'got off');
});

test('vor einem schnellen Auto springen sie zur Seite, am Bordstein warten sie, die Autos sehen sie', () => {
  const L = stadt(), v = L.v.find((v) => v.unterwegs && !v.partner);
  v.weg = false; v.fort = false; v.y = undefined; v.x = 0; v.z = -80; v.az = 'geht'; v.route = [{ x: 0, z: -70 }]; v.angst = 0;
  L.autos = [{ x: 0.2, z: -86, v: 9, k: { a: Math.PI / 2 } }]; L.schritt(1 / 20, null); assert.ok(v.sprung > 0); assert.ok(L.aufStrasse(v.x, v.z, 0.5));
  lauf(L, 0.5); assert.ok(Math.abs(v.x) > 0.8);
  v.sprung = 0; v.x = -8; v.z = -80; v.route = [{ x: 8, z: -80, quer: true }]; v.drueber = false; v.wartet = 0; v.az = 'geht';
  L.autos = [{ x: 0, z: -88, v: 8, k: { a: Math.PI / 2 } }]; L.schritt(1 / 20, null); assert.equal(v.az, 'wartet');
});

test('Gefahr: sie fliehen, ducken sich, manche rufen die Polizei, dann geht das Leben weiter', () => {
  const L = stadt(); let rufe = 0; L.notruf = () => rufe++;
  for (const v of L.v) L.melde('explosion', { x: v.x + 3, z: v.z });
  lauf(L, 20); assert.ok(rufe > 0); lauf(L, 30); assert.ok(L.v.every((v) => v.angst <= 0 && v.az !== 'duckt'));
});

test('Menschen kann man treffen: zucken, stürzen, humpeln, die anderen fliehen; Kinder nie', () => {
  const L = stadt(), v = L.v.find((v) => v.unterwegs); let opfer = 0, rufe = 0; L.opfer = () => opfer++; L.notruf = () => rufe++;
  Object.assign(v, { x: 0, z: -80, y: undefined, weg: false, fort: false, az: 'geht' });
  Object.assign(L.v.find((q) => q.unterwegs && q !== v), { x: 4, z: -76, y: undefined, weg: false, fort: false, az: 'geht' });
  const o = { x: -6, y: 1.3, z: -80 }, d = { x: 1, y: 0, z: 0 };
  const t = L.strahl(o, d, 50); assert.equal(t.v, v); assert.ok(Math.abs(t.t - 5.68) < 0.05); assert.equal(L.strahl(o, d, 3), null, 'behind a wall');
  assert.ok(L.verletze(v, o, true)); assert.equal(v.az, 'liegt'); assert.ok(!L.verletze(v, o), 'one burst counts once'); assert.equal(opfer, 1);
  assert.equal(L.strahl(o, d, 50), null, 'the shot passes over somebody lying');
  lauf(L, 3); assert.equal(v.az, 'liegt'); assert.ok(Math.abs(v.x) < 0.01);
  lauf(L, 8); assert.ok(v.sturz <= 0 && v.hinkt > 0 && v.x > 0.5, `limps away ${v.x}`);
  lauf(L, 30); assert.ok(rufe > 0);
  const kind = L.v.find((q) => q.rolle.tut === 'spielen'); assert.ok(!L.umkreis(kind.x, 1, kind.z, 2).includes(kind));
});

test('Paare und Kinder bleiben zusammen, das Kind ist nie treffbar', () => {
  const L = stadt(), mit = L.v.filter((v) => v.mit), kinder = mit.filter((v) => v.kind);
  assert.ok(mit.length >= 5 && kinder.length >= 2);
  let nah = 0, alle = 0; lauf(L, 240, (t) => { if (t > 20) for (const v of mit) if (!v.weg && !v.mit.weg) { alle++; if (Math.hypot(v.x - v.mit.x, v.z - v.mit.z) < 3) nah++; } });
  assert.ok(nah / alle > 0.9, `${nah}/${alle}`);
  for (const k of kinder) { assert.ok(!L.umkreis(k.x, L.boden(k.x, k.z) + 1, k.z, 3).includes(k)); }
  L.nacht(0.25); for (const v of mit) assert.equal(v.fort, v.mit.fort); for (const k of kinder) assert.ok(k.fort);
});

test('kurze Schlange am Kiosk: der Nächste rückt auf', () => {
  const L = stadt(), [a, b] = L.ziele.filter((z) => z.tut === 'anstehen'), [v, w] = L.v.filter((v) => v.unterwegs && !v.partner);
  for (const z of L.ziele) if (z.wer) z.wer = null;
  for (const [q, z] of [[v, a], [w, b]]) { q.x = z.x; q.z = z.z; q.y = undefined; q.weg = false; q.angst = 0; L._belege(q, z); L._da(q); }
  v.t = 0.1; w.t = 60; lauf(L, 3); assert.equal(w.ziel, a);
});

test('Blicke, Stolpern und Schaulustige', () => {
  const L = stadt(), v = L.v.find((v) => v.unterwegs && !v.partner);
  v.weg = false; v.y = undefined; v.az = 'sitzen'; v.t = 9; v.w = 0;
  L.schritt(0.2, { x: v.x + 3, z: v.z }); assert.ok(v.kopf > 0.5, String(v.kopf));
  let gestolpert = false; L.melde('explosion', { x: v.x + 4, z: v.z }); lauf(L, 8, () => { if (L.v.some((q) => q.stolper > 0 || q.vorn)) gestolpert = true; });
  assert.ok(gestolpert);
  let gaffer = 0; lauf(L, 40, () => { gaffer = Math.max(gaffer, L.v.filter((q) => q.gafft === L.vorfall).length); });
  assert.ok(gaffer >= 1 && gaffer <= 5, String(gaffer));
});
