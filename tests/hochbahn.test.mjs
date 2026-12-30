// Line A on the big map: timetable, doors, no train in another, and a player who rides along, walks through the train and stands on its roof.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
setzeGross();
const P = planeBrooklyn(), { Raum } = await import('../quelle/kollision.js'), { Hochbahn } = await import('../quelle/hochbahn.js'), { Mitfahrt } = await import('../quelle/mitfahrt.js'), { Spieler } = await import('../quelle/spieler.js'), { GRENZE } = await import('../quelle/plan.js');
Object.assign(GRENZE, P.grenze);
const BODEN = 7.87 + 0.45, DT = 1 / 60;

function welt() {
  const raum = new Raum(P.kaesten), H = new Hochbahn({ raum }), e = { vor: 0, seit: 0, rennen: false, sprung: false, lesen: () => ({ bx: 0, by: 0 }), war(n) { if (n === 'sprung' && this.sprung) { this.sprung = false; return true; } return false; }, hoch: () => false, runter: () => false };
  const s = new Spieler(new THREE.PerspectiveCamera(), raum, e), M = new Mitfahrt(raum, s), W = { raum, H, e, s, M, k: s.k, uhr: 0, schritt(dt = DT) { H.hoere(s.k, s.k, M.auf); H.schritt(dt, s.k); M.vor(); s.schritt(dt); M.nach(); W.uhr += dt; } }; return W;
}
const warte = (W, bis, max = 400) => { for (let t = 0; t < max; t += DT) { if (bis()) return true; W.schritt(); } return false; };
const zugAn = (W, name, seite) => W.H.zuege.find((z) => z.g.seite === seite && z.halt && z.halt.name === name && z.zustand === 'offen');
const kasten = (w) => ({ x: w.x, z: w.z, c: Math.cos(w.a), s: Math.sin(w.a), l: 7.45, b: 1.42 });
const ueber = (p, q) => { let best = Infinity; for (const [x, z] of [[p.c, p.s], [-p.s, p.c], [q.c, q.s], [-q.s, q.c]]) { const e = (o) => o.l * Math.abs(o.c * x + o.s * z) + o.b * Math.abs(-o.s * x + o.c * z); best = Math.min(best, e(p) + e(q) - Math.abs((q.x - p.x) * x + (q.z - p.z) * z)); } return best; };
// walk to a place given in the space of a car; false when stuck
function geh(W, w, u, v, max = 12) { for (let t = 0; t < max; t += DT) { const c = Math.cos(w.a), s = Math.sin(w.a), x = w.x + u * c - v * s, z = w.z + u * s + v * c, d = Math.hypot(x - W.k.x, z - W.k.z); if (d < 0.12) { W.e.vor = 0; return true; } W.s.gier = Math.atan2(-(x - W.k.x), -(z - W.k.z)); W.e.vor = Math.min(1, d * 1.5); W.schritt(); } W.e.vor = 0; return false; }
// onto the platform beside the middle door of the middle car
function einsteigen(W, name, seite) {
  const g = W.H.gleise[seite > 0 ? 0 : 1], h = g.halte.find((q) => q.name === name), a = { x: 0, z: 0 }, b = { x: 0, z: 0 }; g.punkt(h.s, a); g.punkt(h.s + 1, b); const dx = b.x - a.x, dz = b.z - a.z;
  W.s.setzeOrt(a.x - dz * 3.4, a.z + dx * 3.4, 0, 9.4); assert.ok(W.k.y > 7.8, `${name}: stands on the platform, not at ${W.k.y}`); W.H.vorspulen(name, seite, 8); assert.ok(warte(W, () => zugAn(W, name, seite), 60), 'a train comes'); const z = zugAn(W, name, seite); assert.ok(geh(W, z.wagen[1], 0, 0.75), 'in at the door'); assert.ok(Math.abs(W.k.y - BODEN) < 0.05, 'on the floor of the car: ' + W.k.y); assert.equal(W.M.auf, z.wagen[1].k); return z;
}

test('an hour of service: every stop is served in both directions, doors only open while standing, nobody touches, no jerk', () => {
  const H = new Hochbahn({ raum: new Raum(P.kaesten) }), an = {}, vor = H.zuege.map((z) => [z.v, z.s]); let nah = -9; H.hoere({ x: 13, y: 9, z: 38 });
  for (let t = 0; t < 3600; t += 1 / 30) {
    H.schritt(1 / 30, null);
    H.zuege.forEach((z, i) => { const [v, s] = vor[i], a = (z.v - v) * 30; if (v > 0.35) assert.ok(a > -1.95 && a < 1.25, `acceleration ${a} at ${z.s}`); if (z.tuer > 0) assert.ok(z.v === 0 && z.s === s || z.zustand === 'oeffnet', 'doors open while moving'); if (z.zustand === 'offen' && z.uhr < 1 / 25) (an[z.g.seite + z.halt.name] ||= []).push(t); vor[i][0] = z.v; vor[i][1] = z.s; });
    for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) for (const p of H.zuege[i].wagen) for (const q of H.zuege[j].wagen) if (Math.hypot(p.x - q.x, p.z - q.z) < 15.5) nah = Math.max(nah, ueber(kasten(p), kasten(q)));
  }
  assert.ok(nah < -0.02, 'closest two trains come: ' + -nah); assert.equal(Object.keys(an).length, 10, Object.keys(an).join()); for (const [n, L] of Object.entries(an)) { assert.ok(L.length > 20, `${n} ${L.length}`); for (let i = 1; i < L.length; i++) assert.ok(L[i] - L[i - 1] < 240, `${n}: ${L[i] - L[i - 1]} s without a train`); }
});
test('a train stands inside the platform, only doors at the platform open, wartet() tells the time', () => {
  const H = new Hochbahn({ raum: new Raum(P.kaesten) }); let n = 0; for (let t = 0; t < 400; t += 1 / 20) {
    H.schritt(1 / 20, null); for (const z of H.zuege) if (z.zustand === 'offen') { const o = H.ort(z.halt.name); let offen = 0; for (const w of z.wagen) w.auf.forEach((a, i) => { if (!a) return; offen++; const u = [-5.2, 0, 5.2][i], x = w.x + Math.cos(w.a) * u, y = w.z + Math.sin(w.a) * u; assert.ok(Math.hypot(x - o.x, y - o.z) < Math.hypot(o.l, 2.2), `${o.name}: door ${Math.hypot(x - o.x, y - o.z)} beside the platform`); }); assert.ok(offen >= 3, o.name); assert.equal(H.wartet(o.name, z.g.seite), 0); n++; }
  } assert.ok(n > 1000); for (const [name, seite] of [['STATION 9', 1], ['RIVERSIDE', -1], ['DEPOT', -1]]) { let vor = H.wartet(name, seite), t = 0; assert.ok(vor < 200); while (H.wartet(name, seite) > 0 && t < 300) { H.schritt(1 / 20, null); t += 1 / 20; } assert.ok(Math.abs(t - vor) < 25, `${name}: told ${vor}, came after ${t}`); }
  assert.equal(H.wartet('STATION 9', -1), Infinity);
});
test('a round trip inside: standing still in the train one is carried through every curve and never falls or is pushed', () => {
  const W = welt(), z = einsteigen(W, 'STATION 9', 1); assert.ok(geh(W, z.wagen[1], 3.3, 0)); for (let i = 0; i < 60; i++) W.schritt(); const u = W.M.auf.u(W.k), v = W.M.auf.v(W.k), t0 = W.uhr; let ende = false, hoch = 0, weit = 0, halte = 0, zu = z.zustand;
  while (!ende && W.uhr - t0 < 440) { W.schritt(); hoch = Math.max(hoch, Math.abs(W.k.y - BODEN)); weit = Math.max(weit, Math.hypot(z.wagen[1].k.u(W.k) - u, z.wagen[1].k.v(W.k) - v)); if (zu !== 'offen' && z.zustand === 'offen') { halte++; ende = z.halt.name === 'STATION 9'; } zu = z.zustand; }
  assert.ok(ende, 'back at Station 9'); assert.equal(halte, 5); assert.ok(hoch < 0.02, 'height ' + hoch); assert.ok(weit < 0.05, 'moved in the car by ' + weit); assert.ok(geh(W, z.wagen[1], 0, 0.6) && geh(W, z.wagen[1], 0, 2.5), 'out at the door'); W.schritt(); assert.equal(W.M.auf, null); assert.ok(W.k.y > 7.8 && W.k.y < 8.3);
});
test('through the whole train while it drives, from cab wall to cab wall, and the look turns with the car', () => {
  const W = welt(), z = einsteigen(W, 'DOWNTOWN', 1); assert.ok(geh(W, z.wagen[1], 0, 0.6)); assert.ok(warte(W, () => z.v > 9, 60));
  assert.ok(geh(W, z.wagen[1], 5.9, 0.3) && geh(W, z.wagen[1], 7, 0) && geh(W, z.wagen[0], -6.6, 0), 'through the passage to the front'); assert.equal(W.M.auf, z.wagen[0].k); assert.ok(geh(W, z.wagen[0], -4.8, 0.35) && geh(W, z.wagen[0], 0.6, 0.35) && geh(W, z.wagen[0], 4.6, 0.35), 'to the cab');
  assert.ok(geh(W, z.wagen[0], -4.8, 0.35, 15) && geh(W, z.wagen[0], -7, 0) && geh(W, z.wagen[1], 6.6, 0) && geh(W, z.wagen[1], 0.6, 0.35) && geh(W, z.wagen[1], -4.7, 0.35) && geh(W, z.wagen[1], -7, 0) && geh(W, z.wagen[2], -6.6, 0), 'and back to the last car'); assert.ok(Math.abs(W.k.y - BODEN) < 0.05);
  const d = W.s.gier + W.M.auf.a; for (let t = 0; t < 40; t += DT) W.schritt(); const e = W.s.gier + W.M.auf.a; assert.ok(Math.abs(Math.atan2(Math.sin(e - d), Math.cos(e - d))) < 0.01, 'look relative to the car');
});
test('wherever one stands, a whole round with tight curves keeps one inside', () => {
  // u = 7.5: in the bellows, there the walls of two cars nudge
  for (const [i, u, v] of [[1, -6.6, 0.3], [1, 6.6, -0.35], [0, -6.7, 0.35], [2, -6.8, -0.3], [1, 7.5, 0]]) {
    const W = welt(), z = einsteigen(W, 'RIVERSIDE', 1), w = z.wagen[i]; if (i === 0) { geh(W, z.wagen[1], 7, 0); geh(W, w, -7, 0); } if (i === 2) { geh(W, z.wagen[1], -7, 0); geh(W, w, -7, 0); } geh(W, w, u, v, 8); let tief = 99, weit = 0; for (let t = 0; t < 290; t += DT) { W.schritt(); tief = Math.min(tief, W.k.y); weit = Math.max(weit, Math.abs(w.k.u(W.k) - u)); }
    assert.ok(tief > BODEN - 0.05, `car ${i} at ${u}/${v}: fell to ${tief}`); assert.ok(W.M.auf && W.M.auf.art === 'bahn'); assert.ok(weit < (u === 7.5 ? 2.2 : 1.6), `car ${i} at ${u}/${v}: pushed ${weit} m along the car`);
  }
});
test('on the roof: carried along, a jump keeps the speed, and one can jump off', () => {
  const W = welt(), z = einsteigen(W, 'HARBOR', 1), w = z.wagen[1]; W.s.setzeOrt(w.x + Math.cos(w.a) * 2, w.z + Math.sin(w.a) * 2, 0, 11.6); W.schritt(); assert.equal(W.M.auf, w.k); assert.ok(Math.abs(W.k.y - 11.17) < 0.05); assert.ok(warte(W, () => z.v > 8, 60)); assert.ok(Math.abs(w.k.u(W.k) - 2) < 0.05); const u = w.k.u(W.k); W.e.sprung = true; W.schritt(); assert.ok(!W.k.boden); assert.ok(warte(W, () => W.k.boden, 3)); assert.ok(Math.abs(w.k.u(W.k) - u) < 0.8, 'lands where he jumped: ' + (w.k.u(W.k) - u)); assert.equal(W.M.auf, w.k);
  const c = Math.cos(w.a), s = Math.sin(w.a); W.s.gier = Math.atan2(s, -c); W.e.vor = 1; assert.ok(warte(W, () => !W.M.auf, 4), 'off the side'); W.e.vor = 0; assert.ok(warte(W, () => W.k.boden, 5)); assert.ok(W.k.y < 8.5);
});
test('a person on the track: the train brakes, waits, sounds its horn and goes on', () => {
  const W = welt(), g = W.H.gleise[0], a = { x: 0, z: 0 }; let horn = 0; W.H.klang = { zugHorn: () => { horn++; } }; W.H.vorspulen('DOWNTOWN', 1, 45); g.punkt(g.halte.find((h) => h.name === 'DOWNTOWN').s - 90, a); W.s.setzeOrt(a.x, a.z, 0, 8.4); const x = W.k.x, y = W.k.z; let nah = 99; for (let t = 0; t < 70; t += DT) { W.schritt(); for (const z of g.zuege) { const d = g._mod(g.nah(W.k.x, W.k.z, { s: 0, d: 0 }).s - z.s); if (d < 60) nah = Math.min(nah, d); } }
  assert.ok(nah < 3 && nah > 0.9, 'stops before him: ' + nah); assert.ok(horn >= 1); assert.ok(Math.hypot(W.k.x - x, W.k.z - y) < 0.05, 'not pushed'); const z = g.zuege.find((q) => q.v < 0.1 && q.zustand === 'fahrt'); W.s.setzeOrt(a.x + 40, a.z + 40, 0, 3); assert.ok(warte(W, () => z.v > 5, 20), 'goes on');
});
test('people in the train: seats and poles, they change only at open doors, and one may stand before a closing door', () => {
  const W = welt(), z = einsteigen(W, 'HELIOS', 1); assert.ok(W.H.fahrgaeste.length > 8 && W.H.fahrgaeste.length < 140, String(W.H.fahrgaeste.length)); const art = new Set(W.H.fahrgaeste.map((q) => q.tut)); assert.ok(art.has('sitzt') && art.size >= 2); const w = z.wagen[1], inv = w.m.clone().invert(), p = new THREE.Vector3();
  for (const q of W.H.fahrgaeste) if (q.wagen === w) { p.setFromMatrixPosition(q.m).applyMatrix4(inv); assert.ok(Math.abs(p.x) < 7.2 && Math.abs(p.z) < 1.2 && p.y > 0.4 && p.y < 0.6, q.tut + ' ' + p.toArray()); }
  assert.ok(geh(W, w, 0, 1.35)); for (let t = 0; t < 25; t += DT) W.schritt(); assert.equal(z.zustand, 'offen', 'the door waits for him'); assert.ok(geh(W, w, 0, 0.6)); assert.ok(warte(W, () => z.v > 3, 20)); const vor = z.wagen.map((q) => q.plaetze.join()); assert.ok(warte(W, () => z.zustand === 'oeffnet', 60)); assert.deepEqual(z.wagen.map((q) => q.plaetze.join()), vor); assert.ok(warte(W, () => z.zustand === 'bereit', 30)); assert.notDeepEqual(z.wagen.map((q) => q.plaetze.join()), vor);
});
test('closed line: no train, nobody waits for one; it opens again', () => { const W = welt(); W.H.setzeDienst(false); W.schritt(); assert.equal(W.H.wartet('STATION 9'), Infinity); assert.equal(W.raum.mobil.length, 0); W.H.setzeDienst(true); assert.ok(W.H.wartet('STATION 9') < 300); });
