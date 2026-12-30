// The robots' squad brain (taktik.js) and its use in the battle (gegner.js) and the campaign (kampagne.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Trupp, TAKTIK } from '../quelle/taktik.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';
import { Kampagne } from '../quelle/kampagne.js';

const fest = () => 0.3;   // fixed random numbers
const roboter = (art, x, z, mehr = {}) => ({ art, a: ARTEN[art], leben: ARTEN[art].leben, ruestung: ARTEN[art].ruestung || 0, zustand: 'jagt', k: { x, y: 0, z }, sieht: true, ...mehr });
const offen = { sicht: () => true };      // the player sees everything
const zu = { sicht: () => false };        // walls everywhere

test('flanking: Walkers spread around the player instead of standing in one line', () => {
  const T = new Trupp(fest), held = { x: 0, z: 0 };
  const G = [roboter('laeufer', -2, 30), roboter('laeufer', 0, 31), roboter('laeufer', 2, 30), roboter('laeufer', 1, 33)];
  T.plane(0.5, { gegner: G, raum: offen }, held, []);
  const winkel = G.map((g) => Math.atan2(g.platz.x, g.platz.z) * 180 / Math.PI).sort((a, b) => a - b);
  assert.ok(winkel[winkel.length - 1] - winkel[0] > 100, `slots cover more than 100° (${winkel.map(Math.round)})`);
  for (const g of G) assert.ok(Math.abs(Math.hypot(g.platz.x, g.platz.z) - ARTEN.laeufer.halte) < 0.01, 'at their usual distance');
});

test('protected people: some robots go for them, more when the player is far away', () => {
  const schutz = { wer: 'oskar', x: 0, z: 0, r: 0.45, h: 1.8, schutz: true };
  const G = Array.from({ length: 10 }, (_, i) => roboter('laeufer', 20 + i, 20));
  const T = new Trupp(fest), e = [];
  T.plane(0.5, { gegner: G, raum: offen, schuetzlinge: [schutz] }, { x: 2, z: 2 }, e);
  const nah = G.filter((g) => g.auftrag === schutz).length;
  assert.equal(nah, Math.round(10 * TAKTIK.auftrag));
  assert.ok(e.some((x) => x.typ === 'ruft' && x.art === 'begleiter'), 'they say it');
  const T2 = new Trupp(fest), G2 = G.map((g) => ({ ...g, auftrag: null }));
  T2.plane(0.5, { gegner: G2, raum: offen, schuetzlinge: [schutz] }, { x: 80, z: 80 }, []);
  assert.ok(G2.filter((g) => g.auftrag === schutz).length > nah, 'player far away: more go for him');
});

test('falling back: a badly hurt Walker withdraws out of sight once, and says so', () => {
  const T = new Trupp(fest), g = roboter('laeufer', 0, 15, { leben: 30, ruestung: 0 }), e = [];
  T.plane(0.5, { gegner: [g], raum: zu }, { x: 0, z: 0 }, e);
  assert.ok(g.rueck > 0 && g.rueckOrt, 'withdraws');
  assert.ok(g.rueckOrt.z > g.k.z, 'away from the player');
  assert.ok(e.some((x) => x.art === 'rueckzug'));
  g.rueck = 0; T.uhr = 0; T.plane(0.5, { gegner: [g], raum: zu }, { x: 0, z: 0 }, []);
  assert.ok(!(g.rueck > 0), 'only once');
});

test('they only know what they saw: last known spot, then search around it; after a while they learn again', () => {
  const T = new Trupp(fest), g = roboter('laeufer', 40, 0, { sieht: true });
  T.plane(0.1, { gegner: [g], raum: offen }, { x: 0, z: 0 }, []);
  g.sieht = false;
  T.plane(0.1, { gegner: [g], raum: offen }, { x: 30, z: 30 }, []);   // the player moved unseen
  assert.deepEqual(T.suchOrt(g), { x: 0, z: 0 }, 'goes where it last saw him');
  g.k.x = 1; const p = T.suchOrt(g);
  assert.ok(Math.hypot(p.x, p.z) <= 2 + TAKTIK.suchen + 1e-9, 'searches around that spot');
  T.plane(TAKTIK.wissenAlt + 0.1, { gegner: [g], raum: offen }, { x: 30, z: 30 }, []);
  assert.deepEqual([T.wissen.x, T.wissen.z], [30, 30], 'after a while the squad knows again');
});

test('reactions: leave burning ground, sidestep when the player aims right at it', () => {
  const T = new Trupp(() => 0.1), g = roboter('laeufer', 0, 10);
  T.plane(0.1, { gegner: [g], raum: offen, felder: [{ x: 0.5, z: 10, r: 3 }] }, { x: 0, z: 0, dx: 0, dz: 1 }, []);
  assert.ok(g.flieht && g.flieht.x < 0, 'steps out of the fire');
  assert.ok(g.weich > 0 && Math.abs(g.weichDir.x) > 0.9, 'sidesteps across the line of fire');
});

test('in battle (bible): the Legion never shoots at citizens – the pair walks up and takes Oskar in its middle', () => {
  const raum = { sicht: () => true, strahl: () => null, bodenStrahl: () => Infinity, bewege: (k, dx, dz) => { k.x += dx; k.z += dz; } };
  const S = new Schlacht(raum, () => 0.5);
  const oskar = { wer: 'oskar', x: 0, y: 0, z: 0, r: 0.45, h: 1.8, schutz: true, abfuehren: true, hx: 0, hz: 1, vx: 0, vz: 0 };
  S.schuetzlinge = [oskar];
  for (let i = 0; i < 4; i++) { const g = S.setze('laeufer', 14 + i, 4); g.zustand = 'jagt'; g.uhr = 0; }
  const held = { x: 60, y: 0, z: 60, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  for (let t = 0; t < 15; t += 0.05) S.schritt(0.05, held, []);
  const paar = S.gegner.filter((g) => g.auftrag === oskar);
  assert.equal(paar.length, 2, 'a pair');
  for (const g of paar) assert.ok(Math.hypot(g.k.x, g.k.z) < 1.6, 'right beside him');
  assert.ok(Math.sign(paar[0].k.x) !== Math.sign(paar[1].k.x), 'one on each side');
});

test('switch boxes: lamps blind Scouts, a red light halts Walkers once', () => {
  const raum = { sicht: () => false, strahl: () => null, bodenStrahl: () => Infinity, bewege: (k, dx, dz) => { k.x += dx; k.z += dz; } };
  const S = new Schlacht(raum, () => 0.5);
  const sp = S.setze('spaeher', 5, 0), la = S.setze('laeufer', -5, 0); sp.zustand = la.zustand = 'jagt';
  S.zone('licht', 0, 0); S.zone('ampel', 0, 0);
  S.schritt(0.05, { x: 100, y: 0, z: 100, h: 1.8, r: 0.36, vx: 0, vz: 0 }, []);
  assert.ok(sp.starr > 0, 'the Scout is blinded');
  assert.ok(la.starr > 3, 'the Walker stops at red');
  la.starr = 0; S.schritt(0.05, { x: 100, y: 0, z: 100, h: 1.8, r: 0.36, vx: 0, vz: 0 }, []);
  assert.ok(!(la.starr > 0), 'only once');
});

test('the crowd: two of the robots at the monument switch over to the person they lead away', () => {
  const menge = { wer: 'leute', x: 0, z: 0, r: 2.8, h: 1.7, schutz: true };
  const G = Array.from({ length: 6 }, (_, i) => roboter('laeufer', 3 + i, 3));
  const T = new Trupp(fest), held = { x: 80, z: 80 };
  T.plane(0.5, { gegner: G, raum: offen, schuetzlinge: [menge] }, held, []);
  assert.ok(G.filter((g) => g.auftrag === menge).length >= 2, 'robots at the crowd');
  const mensch = { wer: 'mensch', x: 4, z: 2, r: 0.45, h: 1.8, schutz: true, abfuehren: true, gefangen: false };
  T.uhr = 0; T.plane(0.5, { gegner: G, raum: offen, schuetzlinge: [menge, mensch] }, held, []);
  assert.equal(G.filter((g) => g.auftrag === mensch).length, 2, 'a pair takes them');
});
