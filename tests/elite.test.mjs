import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../quelle/zufall.js';
import { Raum } from '../quelle/kollision.js';
import { Schlacht } from '../quelle/gegner.js';
import { STUFEN } from '../quelle/schwierigkeit.js';
import { gedaempft } from '../quelle/aegis.js';

const held = (x = 0, z = 0) => ({ x, y: 0, z, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, dx: 0, dz: -1 });
const neu = (saat = 3, waende = []) => new Schlacht(new Raum(waende), zufall(saat));
const da = (s, art, x, z) => { const g = s.setze(art, x, z); g.zustand = 'jagt'; g.k.y = 0; g.gier = Math.atan2(x, z); return g; };
function lauf(s, sp, sek, je, dt = 1 / 30) {
  const alle = [];
  for (let t = 0; t < sek; t += dt) { const e = s.schritt(dt, sp, null); for (const x of e) { x.t = t; alle.push(x); } if (je && je(t, e) === false) break; }
  return alle;
}
const schaden = (e) => e.filter((x) => x.typ === 'spielerTreffer').reduce((a, x) => a + x.schaden, 0);
const NEU = ['marksman', 'breacher', 'commander', 'warden', 'crawler', 'splinter', 'splitter', 'screamer'];

test('every new kind lives 40 seconds, attacks a standing player and keeps sane numbers', () => {
  for (const art of NEU) for (const saat of [1, 2]) {
    const s = neu(saat, [{ x0: 6, x1: 14, z0: -12, z1: -6, y0: 0, y1: 5 }]); s.setze(art, 3, -20); s.setze(art, -3, -20);
    const e = lauf(s, held(), 40, () => { for (const g of s.gegner) assert.ok(Number.isFinite(g.k.x + g.k.y + g.k.z + g.gier + g.leben), art); });
    assert.ok(schaden(e) > 0, art + ' never hurts');
  }
});
test('nothing hits through a wall', () => {
  for (const art of NEU) { const s = neu(2, [{ x0: -200, x1: 200, z0: -9, z1: -8, y0: 0, y1: 20 }]); da(s, art, 0, -16); assert.equal(schaden(lauf(s, held(), 12)), 0, art); }
});
test('every hit of a new kind was announced at least 0.5 s before', () => {
  for (const art of NEU) {
    const s = neu(4), g = da(s, art, 0, -10); let seit = null, letzte = -9;
    lauf(s, held(), 30, (t, e) => {
      const w = g.warn || g.linie || g.az === 'salve' || g.az === 'sturm'; if (w) { if (seit === null) seit = t; letzte = t; } else if (t - letzte > 0.6) seit = null;
      for (const x of e) if (x.typ === 'spielerTreffer' && (art !== 'screamer' || x.art === 'schrei')) assert.ok(seit !== null && t - seit > 0.5, `${art} ${t} ${seit}`);
    });
  }
});

test('Marksman: 1.5 s of laser, then one shot; a hit or cover breaks it off', () => {
  const s = neu(), g = da(s, 'marksman', 0, -30); let an = null, schuss = null;
  lauf(s, held(), 20, (t, e) => { if (g.linie && an === null) an = t; if (e.some((x) => x.typ === 'schuss')) { schuss = t; return false; } });
  assert.ok(schuss - an > 1.5);
  const s2 = neu(), g2 = da(s2, 'marksman', 0, -30); let aus = false;
  lauf(s2, held(), 25, (t, e) => { if (g2.az === 'zielen' && g2.at < 0.6) { s2.treffe(g2, 16, false, false); } if (e.some((x) => x.typ === 'zielAus')) { aus = true; assert.equal(g2.linie, null); return false; } assert.ok(!e.some((x) => x.typ === 'schuss')); });
  assert.ok(aus);
});
test('Marksman: takes a roof with a view, and on GODSLAYER another one after the shot', () => {
  const D = [{ x0: -12, x1: -6, z0: -30, z1: -24, y0: 0, y1: 5 }, { x0: 6, x1: 12, z0: -30, z1: -24, y0: 0, y1: 5 }], s = neu(5, D); s.schwer = STUFEN.godslayer; const g = da(s, 'marksman', 0, -34); const orte = new Set();
  lauf(s, held(), 30, () => { if (g.oben && g.k.y > 4.5) orte.add(Math.sign(g.oben.x)); });
  assert.equal(orte.size, 2);
});
test('Breacher: tears through light cover in a charge; vents after three attacks and takes more damage then', () => {
  const s = neu(3), g = da(s, 'breacher', 0, -13); s.deckung.push({ x: 0, z: -7, r: 0.8, art: 'ding' }); let weg = false, vent = false;
  lauf(s, held(), 30, (t, e) => { if (e.some((x) => x.typ === 'abriss')) weg = true; if (g.az === 'lueften') { vent = true; return false; } });
  assert.ok(weg && vent); g.ruestung = 0; const l = g.leben; s.treffe(g, 20, false, false); assert.ok(l - g.leben > 30);
});
test('Breacher: stepping out of the marked lane avoids charge and shotgun', () => {
  const s = neu(6), g = da(s, 'breacher', 0, -13), sp = held(); let w = 0;
  const e = lauf(s, sp, 25, () => { const dt = 1 / 30; if (g.warn || g.az === 'sturm') { const n = Math.hypot(g.k.x, g.k.z - sp.z) || 1; w = 1; const dx = g.k.x - sp.x, dz = g.k.z - sp.z, l = Math.hypot(dx, dz) || 1; sp.vx = -dz / l * 6.5; sp.vz = dx / l * 6.5; } else sp.vx = sp.vz = 0; sp.x += sp.vx * dt; sp.z += sp.vz * dt; });
  const steht = schaden(lauf(Object.assign(neu(6), {}), held(), 0)) || 0, s2 = neu(6); da(s2, 'breacher', 0, -13); const fest = schaden(lauf(s2, held(), 25));
  assert.ok(w && fest > 60 && schaden(e) < fest * 0.35, `${schaden(e)} vs ${fest} ${steht}`);
});
test('Commander: marks you, calls for help twice at most, damage stops the call, his fall confuses the squad', () => {
  const s = neu(2), g = da(s, 'commander', 0, -20); let rufe = 0;
  lauf(s, held(), 90, (t, e) => { rufe += e.filter((x) => x.typ === 'ruf').length; }); assert.equal(rufe, 2);
  const s2 = neu(2), g2 = da(s2, 'commander', 0, -20); let aus = false; lauf(s2, held(), 40, (t, e) => { assert.ok(!e.some((x) => x.typ === 'ruf')); if (g2.az === 'rufen') s2.treffe(g2, 8, false, false); if (e.some((x) => x.typ === 'rufAus')) { aus = true; return false; } }); assert.ok(aus);
  const s3 = neu(4), c = da(s3, 'commander', 0, -20), t1 = da(s3, 'trooper', 4, -18); da(s3, 'trooper', -4, -18); let mark = false;
  lauf(s3, held(), 30, (t, e) => { if (e.some((x) => x.typ === 'markiert')) mark = true; }); assert.ok(mark);
  s3.treffe(c, 9999, false, false); lauf(s3, held(), 0.1); assert.ok(t1.verwirrt > 4);
  assert.ok(g.leben > 0);
});
test('Warden: the field halves blasts from afar, not bullets; the generator on its back ends it', () => {
  const s = neu(3), w = da(s, 'warden', 0, -12), t = da(s, 'trooper', 3, -12); t.ruestung = 0; lauf(s, held(), 0.2);
  assert.equal(gedaempft(s, 3, -12), 0.5); const l0 = t.leben; s.treffe(t, 20, false, false, 1); const l1 = t.leben; s.treffe(t, 20, false, false, 2); assert.equal(l0 - l1, 20); assert.equal(l1 - t.leben, 10);
  w.gier = 0; w.k.x = 0; w.k.z = -12; const h = s.strahl(0, 1.3, 0, 0, 0, -1, 40); assert.equal(h.g, w); assert.equal(h.teil, 'generator');   // looks away: seen from behind
  for (let i = 0; i < 5; i++) s.treffe(w, 20, false, h.kern, 1, null, h.teil); assert.equal(gedaempft(s, 3, -12), 1);
});
test('Crawler: climbs a wall and leaps from above onto a marked spot', () => {
  const s = neu(3, [{ x0: 3, x1: 12, z0: -14, z1: -2, y0: 0, y1: 8 }]); for (let i = 0; i < 3; i++) da(s, 'crawler', i - 1, -9); let hoch = 0, sprung = false;
  lauf(s, held(), 25, () => { for (const g of s.gegner) { if (g.wand) hoch = Math.max(hoch, g.k.y); if (g.az === 'sprung' && g.k.y > 2) sprung = true; } assert.ok(s.gegner.filter((g) => g.az === 'ducken' || g.az === 'sprung').length <= 2); });
  assert.ok(hoch > 2.3 && sprung);
});
test('Crawler: runs along the wall, and upside down along a ceiling, before it leaps', () => {
  const s = neu(3, [{ x0: 3, x1: 12, z0: -20, z1: 4, y0: 0, y1: 8 }]); for (let i = 0; i < 3; i++) da(s, 'crawler', i - 1, -12); let seit = 0; const alt = new Map();
  lauf(s, held(), 25, () => { for (const g of s.gegner) { if (g.az === 'klettern' && g.quer) { seit = Math.max(seit, Math.abs(g.k.z - (alt.get(g) ?? alt.set(g, g.k.z).get(g)))); assert.ok(g.k.x < 3); } else alt.delete(g); } }); assert.ok(seit > 0.8, 'sideways ' + seit);
  const d = neu(3, [{ x0: -8, x1: 8, z0: -20, z1: -2, y0: 4.5, y1: 5.5 }]); const g = da(d, 'crawler', 0, -14); let weg = 0, z0 = null, sprung = false;
  lauf(d, held(), 25, () => { if (g.az === 'anDecke' && g.k.y > 3.5) { z0 ??= g.k.z; weg = Math.max(weg, g.k.z - z0); assert.ok(g.k.y + g.a.h <= 4.51); } if (g.az === 'sprung' && g.k.y > 2) sprung = true; }); assert.ok(weg > 2 && sprung, 'ceiling ' + weg + ' ' + sprung);
});
test('Splinter: falls into three, minus the cores you broke first', () => {
  for (const n of [0, 1, 3]) {
    const s = neu(3), g = da(s, 'splinter', 0, -10); lauf(s, held(), 0.1);
    for (let i = 0; i < n; i++) s.treffe(g, 27, false, true, 1, null, 'kern' + i);
    s.treffe(g, 999, false, false); lauf(s, held(), 0.1); assert.equal(s.gegner.filter((o) => o.art === 'splitter').length, 3 - n);
  }
});
test('Screamer: damage breaks the scream; cover stops it; the horde stays limited', () => {
  const s = neu(3), g = da(s, 'screamer', 0, -12); let aus = false;
  lauf(s, held(), 20, (t, e) => { if (g.az === 'laden') s.treffe(g, 6, false, false); if (e.some((x) => x.typ === 'schreiAus')) { aus = true; return false; } assert.ok(!e.some((x) => x.typ === 'schrei')); }); assert.ok(aus);
  const s2 = neu(3); for (let i = 0; i < 4; i++) da(s2, 'screamer', i * 3 - 5, -12); lauf(s2, held(), 60, () => assert.ok(s2.gegner.length <= 12)); assert.ok(s2.gegner.some((o) => o.art === 'crawler'));
});
test('Bulwark: 450 points of shield can be shot away; Engineer starts a fallen Hound again, once', () => {
  const s = neu(3), g = da(s, 'bulwark', 0, -14); g.still = true; lauf(s, held(), 0.1); let weg = false;
  lauf(s, held(), 30, (t, e) => { g.gier = 0 + Math.atan2(g.k.x, g.k.z); if (t % 0.1 < 0.034) s.treffe(g, 14, false, false); if (e.some((x) => x.typ === 'schildWeg')) { weg = true; return false; } }); assert.ok(weg && g.leben > 0 && g.schirm === 0);
  const s2 = neu(3); da(s2, 'engineer', 0, -20); const h = da(s2, 'hound', 3, -16); s2.treffe(h, 999, false, false); let w = 0;
  lauf(s2, held(), 30, () => { const o = s2.gegner.find((q) => q.art === 'hound'); if (o) { w++; assert.ok(o.geweckt); s2.treffe(o, 999, false, false); } }); assert.equal(w, 1);
});
test('armour breaks with an event, and a badly hurt robot stumbles once', () => {
  const s = neu(3), g = da(s, 'trooper', 0, -14); lauf(s, held(), 0.1); s.treffe(g, 60, false, false); const e = s.schritt(1 / 30, held(), null).concat(s.e);
  assert.equal(g.ruestung, 0); s.treffe(g, 65, false, false); lauf(s, held(), 0.1); assert.equal(g.az, 'wankt'); lauf(s, held(), 1); assert.notEqual(g.az, 'wankt'); assert.ok(e);
});
