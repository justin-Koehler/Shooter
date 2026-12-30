// Basketball court with its alley, record shop with the hidden studio, and what replaced the concrete barriers.
import test from 'node:test'; import assert from 'node:assert/strict';
import { HAEUSER, lage, SPERREN, BORD } from '../quelle/brooklynplan.js';
import { LOT, LADEN_P, TRIBUENE, hindernisse } from '../quelle/brooklynhof.js';
import { P, erreichbar, hoehe, raumB } from './brooklynlauf.mjs';
const E = erreichbar(), kasten = ([x, z, b = 1.2]) => ({ x0: x - b, x1: x + b, z0: z - b, z1: z + b, y0: -1, y1: 9 });
const N = (n) => P.netz.k.find((k) => k.name === n), Z = P.ziele, musik = lage(HAEUSER.find((h) => h.id === 'musik')), innen = (x, z) => { const q = musik.welt(x, z); return [q.x, q.z]; }, at = ([x, z]) => ({ x, z });
test('the basketball court has two ways out, and the alley makes a loop round the house', () => {
  const feld = { x0: -76, x1: -8, z0: -76, z1: -36 }, laufe = (zu) => erreichbar({ zu: zu.map(kasten), feld, ab: at([-50, -40]) }), vorn = [LOT.x0 + 7, LOT.z1 - 0.6, 7], gasse = [LOT.gasse - 2.5, LOT.hinten + 6, 2.6];
  for (const zu of [[vorn], [gasse]]) { const e = laufe(zu); assert.ok(e.hat(Z.basketball.x, Z.basketball.z), 'closed at ' + zu); assert.ok(e.hat(N('ga2').x, N('ga2').z)); }
  assert.ok(!laufe([vorn, gasse]).hat(Z.basketball.x, Z.basketball.z), 'there are exactly these two');
  assert.ok(hoehe(E, TRIBUENE.x1 - 0.5, -60) > BORD + 1.1, 'top of the bleachers');
});
test('the record shop has a street door and a yard door, the studio a STAFF door and a gap behind the shelf', () => {
  const laufe = (zu) => erreichbar({ zu: zu.map(kasten), feld: { x0: -34, x1: 2, z0: -4, z1: 46 }, ab: at(innen(8, 5)) }), U = LADEN_P.studio, strasse = [...innen(7.9, 0), 1.1], hof = [...innen(6.15, -14), 1.1], tuer = [...innen(U.x, (U.tuer[0] + U.tuer[1]) / 2), 0.9], spalt = [...innen((U.spalt[0] + U.spalt[1]) / 2, U.z), 0.9];
  for (const zu of [[strasse], [hof]]) { const e = laufe(zu); assert.ok(e.hat(Z.plattenladen.x, Z.plattenladen.z), 'shop, closed at ' + zu); assert.ok(e.hat(Z.studio.x, Z.studio.z)); }
  for (const zu of [[tuer], [spalt]]) assert.ok(laufe(zu).hat(Z.studio.x, Z.studio.z), 'studio, closed at ' + zu);
  assert.ok(!laufe([strasse, hof]).hat(Z.plattenladen.x, Z.plattenladen.z)); assert.ok(!laufe([tuer, spalt]).hat(Z.studio.x, Z.studio.z));
  assert.ok(hoehe(E, ...innen(2, -3)) > BORD + 0.3, 'the stage');
});
test('concrete barriers are the exception; what replaced them is solid cover', () => {
  assert.ok(SPERREN.length <= 5); for (const a of SPERREN) for (const b of SPERREN) assert.ok(a === b || Math.hypot(a[0] - b[0], a[1] - b[1]) > 30, 'never two together');
  const raum = raumB(); for (const [art, x, z, a, y] of hindernisse()) { const b = { x: x - Math.sin(a) * 2.2, y: y + 0.02, z: z - Math.cos(a) * 2.2, vy: 0, r: 0.35, h: 1.8, boden: true }; for (let i = 0; i < 40; i++) raum.bewege(b, Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0.02, null, P.grenze); assert.ok((b.x - x) * Math.sin(a) + (b.z - z) * Math.cos(a) < 0, art + ' lets a body walk through'); }
});
