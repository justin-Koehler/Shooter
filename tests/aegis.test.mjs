import { test } from 'node:test';
import { STUFEN } from '../quelle/schwierigkeit.js';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { schildZu, SCHUETZEN, imStrahl } from '../quelle/aegis.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
const neu = (saat = 3, waende = []) => new Schlacht(new Raum(waende), zufall(saat));
const da = (s, art, x, z) => { const g = s.setze(art, x, z); g.zustand = 'jagt'; g.k.y = 0; g.gier = Math.atan2(x, z); return g; };   // looks at the origin
function lauf(s, sp, sek, je, dt = 1 / 30) {
  const alle = [];
  for (let t = 0; t < sek; t += dt) { const e = s.schritt(dt, sp, null); for (const x of e) { x.t = t; alle.push(x); } if (je && je(t, e) === false) break; }
  return alle;
}
const schaden = (e) => e.filter((x) => x.typ === 'spielerTreffer').reduce((a, x) => a + x.schaden, 0);

test('every kind lands, moves and survives 40 seconds without a broken position', () => {
  for (const art of ['trooper', 'bulwark', 'hound', 'engineer', 'drifter']) for (const saat of [1, 2, 3]) {
    const s = neu(saat); s.setze(art, 4, -22); s.setze(art, -4, -22);
    lauf(s, held(), 40, () => { for (const g of s.gegner) assert.ok(Number.isFinite(g.k.x + g.k.z + g.gier + g.leben), art); });
    assert.equal(s.gegner.filter((g) => g.art === art).length, 2);
  }
});

test('Trooper: the red line comes at least 0.7 s before the first shot, then it changes place', () => {
  const s = neu(), g = da(s, 'trooper', 0, -16); let linie = null, schuss = null, ort = null;
  lauf(s, held(), 20, (t, e) => {
    if (g.linie && linie === null) linie = t;
    if (e.some((x) => x.typ === 'schuss')) { schuss = t; ort = { x: g.k.x, z: g.k.z }; return false; }
  });
  assert.ok(schuss - linie >= 0.7, `${schuss - linie}`);
  lauf(s, held(), 3.5);
  assert.ok(Math.hypot(g.k.x - ort.x, g.k.z - ort.z) > 2, 'still in the same spot');
});

test('Trooper: takes cover behind a low wall, ducks there and rises to shoot', () => {
  const s = neu(5, [{ x0: -3, x1: 3, z0: -15, z1: -14.4, y0: 0, y1: 1.2 }]), g = da(s, 'trooper', 0, -20);
  let geduckt = false, schuss = false;
  lauf(s, held(), 30, (t, e) => { if (g.duckt) { geduckt = true; assert.ok(g.hoch < 1.3); } if (e.some((x) => x.typ === 'schuss')) { schuss = true; assert.ok(!g.duckt); } });
  assert.ok(geduckt && schuss);
});

test('Troopers: never more than three aim or fire at once; moving sideways avoids most of it', () => {
  const s = neu(8); for (let i = 0; i < 7; i++) da(s, 'trooper', i * 3 - 9, -18);
  const steht = schaden(lauf(s, held(), 25, () => assert.ok(s.gegner.filter((g) => g.az === 'zielen' || g.az === 'salve').length <= SCHUETZEN)));
  const s2 = neu(8), sp = held(); for (let i = 0; i < 7; i++) da(s2, 'trooper', i * 3 - 9, -18);
  let geht = 0; const dt = 1 / 30;
  for (let t = 0; t < 25; t += dt) { const r = Math.floor(t / 2) % 2 ? 1 : -1; sp.vx = 6 * r; sp.x += sp.vx * dt; geht += schaden(s2.schritt(dt, sp, null)); }
  assert.ok(steht > 60, 'standing still must hurt: ' + steht); assert.ok(geht < steht * 0.45, `${geht} vs ${steht}`);
});

test('no shot and no hit through a wall', () => {
  for (const art of ['trooper', 'bulwark', 'hound', 'drifter']) {
    const s = neu(2, [{ x0: -200, x1: 200, z0: -9, z1: -8, y0: 0, y1: 20 }]); da(s, art, 0, -16);
    assert.equal(schaden(lauf(s, held(), 12)), 0, art);
  }
});

test('Bulwark: the shield stops bullets from the front, not from behind – the direction of the shot counts', () => {
  const s = neu(), g = da(s, 'bulwark', 0, -10); lauf(s, held(), 0.3);
  assert.ok(schildZu(g)); const l = g.leben + g.ruestung;
  s.treffe(g, 40, true, false, 1, { x: 0, z: -1.2 });                 // from the player's side
  assert.ok(l - g.leben - g.ruestung < 4);
  const m = g.leben + g.ruestung; s.treffe(g, 40, false, false, 1, { x: 0, z: 1.2 });   // a ricochet from behind
  assert.ok(m - g.leben - g.ruestung > 25);
});

test('Bulwark: heavy blows and long fire break its stance; it opens when it attacks', () => {
  const s = neu(), g = da(s, 'bulwark', 0, -10); lauf(s, held(), 0.3);
  for (let i = 0; i < 3; i++) s.treffe(g, 60, false, false, 3, { x: 0, z: -9 });
  assert.equal(g.az, 'gebrochen'); assert.ok(!schildZu(g));
  const s2 = neu(), b = da(s2, 'bulwark', 0, -10); lauf(s2, held(), 0.3);
  for (let i = 0; i < 40; i++) s2.treffe(b, 14, false, false, 1, { x: 0, z: -1.2 });
  assert.ok(b.az === 'gebrochen' || b.leben <= 0, 'a beginner can shoot it open');
  const s3 = neu(4), c = da(s3, 'bulwark', 0, -12); let offen = false;
  lauf(s3, held(), 12, () => { if (c.linie) { offen = true; assert.ok(!schildZu(c)); } });
  assert.ok(offen);
});

test('Bulwark: turns slowly enough to be flanked and on LEGEND stands between the player and its squad', () => {
  const s = neu(), g = da(s, 'bulwark', 0, -8), sp = held(); lauf(s, sp, 1); g.fest = true; g.feuerUhr = 99;
  let w = 0, frei = false; const dt = 1 / 30;
  for (let t = 0; t < 3; t += dt) { w += 6.5 / 4 * dt * 1.25; sp.x = Math.sin(w) * 4; sp.z = -8 + Math.cos(w) * 4; s.schritt(dt, sp, null); const l = 4, v = ((sp.x - g.k.x) * -Math.sin(g.gier) + (sp.z - g.k.z) * -Math.cos(g.gier)) / l; if (v < g.a.schildWinkel) frei = true; }
  assert.ok(frei, 'running around it opens a line');
  const s2 = neu(6); s2.schwer = STUFEN.legend; const b = da(s2, 'bulwark', 9, -20), a1 = da(s2, 'trooper', -2, -20), a2 = da(s2, 'trooper', 2, -20); a1.fest = a2.fest = true;
  lauf(s2, held(), 8);
  assert.ok(b.k.z > -20 && Math.abs(b.k.x) < 3, `${b.k.x} ${b.k.z}`);
});

test('Hound: crouches 0.6 s or more before the leap, shows where it lands, misses who steps aside', () => {
  const s = neu(7), g = da(s, 'hound', 0, -14); let duck = null, sprung = null, traf = 0;
  lauf(s, held(), 15, (t, e) => { if (g.az === 'ducken' && duck === null) duck = t; if (g.az === 'ducken' && g.warn) assert.equal(g.warn.art, 'kreis'); if (g.az === 'sprung' && sprung === null) sprung = t; traf += schaden(e); });
  assert.ok(sprung - duck >= 0.6); assert.ok(traf >= 14, 'hits who stands still');
  const s2 = neu(7), h = da(s2, 'hound', 0, -14), sp = held(); let ab = 0; const dt = 1 / 30;
  for (let t = 0; t < 15; t += dt) { if ((h.az === 'ducken' && h.at < 0.2) || h.az === 'sprung') { const l = Math.hypot(h.k.x - sp.x, h.k.z - sp.z) || 1; sp.x += (h.k.z - sp.z) / l * 6.5 * dt; sp.z -= (h.k.x - sp.x) / l * 6.5 * dt; } ab += schaden(s2.schritt(dt, sp, null)); }
  assert.equal(ab, 0, 'dodging on the cue must work');
});

test('Hounds: at most two leap at once, campers are attacked sooner', () => {
  const s = neu(9); for (let i = 0; i < 5; i++) da(s, 'hound', i * 2 - 4, -15);
  lauf(s, held(), 20, () => assert.ok(s.gegner.filter((g) => g.az === 'ducken' || g.az === 'sprung').length <= 2));
  assert.ok(s.lager > 15);
});

test('Engineer: repairs a damaged unit; a player in the beam or damage stops it', () => {
  const s = neu(3), t = da(s, 'trooper', 2, -24), g = da(s, 'engineer', -4, -26); t.fest = g.fest = true; t.leben = 30; t.ruestung = 0; g.geraetUhr = 99;
  lauf(s, held(), 3); assert.ok(t.leben > 80 , String(t.leben));
  assert.ok(imStrahl({ x: -4, z: 0 }, { x: 4, z: 0 }, held(0, 0.2)) && !imStrahl({ x: -4, z: 0 }, { x: 4, z: 0 }, held(0, 2)));
  t.leben = 30; lauf(s, held(), 1.5); assert.equal(g.az, 'reparieren'); s.treffe(g, 40, false, false); lauf(s, held(), 0.1); assert.equal(g.az, 'gestoert');
});

test('Engineer: one turret at a time, announced, limited in time, gone soon after its owner', () => {
  const s = neu(3), g = da(s, 'engineer', 0, -18); let warn = false, max = 0;
  const e = lauf(s, held(), 40, () => { if (g.az === 'aufstellen' && g.warn) warn = true; max = Math.max(max, s.gegner.filter((x) => x.art === 'turm').length); });
  assert.ok(warn); assert.equal(max, 1); assert.ok(e.some((x) => x.typ === 'abgelaufen'), 'must run out');
  assert.ok(!e.some((x) => x.typ === 'tot'));
  lauf(s, held(), 30, () => !s.gegner.some((x) => x.art === 'turm')); const t = s.gegner.find((x) => x.art === 'turm'); assert.ok(t);
  g.leben = 0; g.zustand = 'tot'; lauf(s, held(), ARTEN.turm.waise + 0.3); assert.equal(s.gegner.length, 0);
});

test('Drifter: the rift shows for 0.9 s, the exit is in view and not on top of you, then it waits before it strikes', () => {
  const s = neu(4), g = da(s, 'drifter', 0, -16), sp = held(); let ab = null, aus = null, hieb = null, R = null;
  lauf(s, sp, 25, (t) => {
    if (g.az === 'riss') { if (ab === null) ab = t; R = { ...g.riss }; }
    else if (ab !== null && aus === null) { aus = t; assert.ok(Math.hypot(g.k.x - R.x, g.k.z - R.z) < 0.6); const d = Math.hypot(R.x, R.z); assert.ok(d > 3.5 && d < 5.5); assert.ok(R.z < 0.5, 'in front of the player (looks to −z)'); }
    if (aus !== null && g.az === 'hieb') { hieb = t; return false; }
  });
  assert.ok(aus - ab >= 0.85); assert.ok(hieb - aus >= 0.45);
});

test('a stun calls off the announced attack: no warning is left behind', () => {
  for (const art of ['trooper', 'hound', 'drifter', 'bulwark']) {
    const s = neu(5), g = da(s, art, 0, -9), sp = held(); lauf(s, sp, 20, () => !(g.warn || g.linie));
    assert.ok(g.warn || g.linie, art); s.betaeube(g, 1); const e = lauf(s, sp, 1.2);
    assert.equal(schaden(e), 0, art); assert.ok(!g.riss && g.salve === 0, art);
  }
});
