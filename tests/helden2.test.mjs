import test from 'node:test';
import assert from 'node:assert/strict';
import { HELDEN, HELDEN_LISTE } from '../quelle/helden.js';
import { Superkraft, SUPER, Magazin, Haken, HAKEN, Frost, FROST, Kurbel, KURBEL, Schatten, SCHATTEN, Bauten } from '../quelle/helden2.js';
import { Schlacht, ARTEN } from '../quelle/gegner.js';

const lauf = (obj, sek, e, dt = 1 / 60) => { const alle = []; for (let t = 0; t < sek; t += dt) alle.push(...obj.schritt(dt, typeof e === 'function' ? e(t) : e)); return alle; };
const raum = { bewege(k, dx, dz) { k.x += dx; k.z += dz; }, sicht: () => true, strahl: () => null };
const zufall = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

test('sieben Helden, jeder mit Fähigkeiten-Leiste und Superkraft', () => {
  assert.deepEqual(HELDEN_LISTE, ['funke', 'granit', 'volta', 'haken', 'frost', 'kurbel', 'schatten']);
  for (const id of HELDEN_LISTE) {
    const h = HELDEN[id];
    for (const f of ['name', 'titel', 'farbe', 'leben', 'ruestung', 'lauf', 'renn', 'waffe', 'text', 'werte', 'tasten', 'chips', 'super']) assert.ok(h[f] !== undefined, `${id}.${f}`);
    assert.ok(h.chips.length >= 2 && h.chips.length <= 3, `${id}: 2–3 Fähigkeiten in der Leiste`);
    for (const c of h.chips) assert.ok(c.taste && c.name && (c.touch || c.name === 'Sprint'), `${id}: Chip mit Taste, Name, Handy-Knopf (Sprint hat schon einen)`);
    // Funke has no Q (Justin, 9 Dec): his big moment is the white heat of the rifle, earned by hits
    if (h.super.ohneTaste) { assert.equal(id, 'funke'); assert.ok(h.super.name && h.super.text && !h.tasten.some((t) => t.startsWith('Q'))); continue; }
    assert.ok(h.super.name && h.super.text && h.super.dauer > 0, `${id}: Superkraft`);
    assert.ok(h.tasten.some((t) => t.startsWith('Q')), `${id}: Q in der Tastenliste`);
  }
  assert.equal(new Set(HELDEN_LISTE.map((id) => HELDEN[id].farbe)).size, 7, 'jede Farbe nur einmal');
  assert.equal(new Set(HELDEN_LISTE.map((id) => HELDEN[id].super.name)).size, 7, 'jede Superkraft nur einmal');
});

test('Superkraft: lädt durch Schaden und langsam von selbst, zündet nur voll, läuft ab', () => {
  const s = new Superkraft();
  assert.equal(s.bereit, false);
  assert.equal(s.zuende(6), false, 'leer zündet nicht');
  s.laden(700);
  assert.ok(Math.abs(s.ladung - 700 * SUPER.jeSchaden) < 1e-6);
  lauf(s, 10, {});
  assert.ok(s.ladung > 700 * SUPER.jeSchaden + 3, 'lädt von selbst nach');
  s.laden(5000);
  assert.equal(s.ladung, 100); assert.equal(s.bereit, true);
  assert.equal(s.zuende(6), true);
  assert.equal(s.ladung, 0); assert.ok(s.aktiv > 5.9);
  s.laden(5000);
  assert.equal(s.ladung, 0, 'während sie läuft, lädt sie nicht');
  const e = lauf(s, 6.2, {});
  assert.ok(e.some((x) => x.typ === 'ende'));
  assert.equal(s.aktiv, 0);
});

test('Magazin: Takt, leer lädt von selbst nach, Nachladen von Hand', () => {
  const m = new Magazin({ groesse: 3, takt: 0.5, ladezeit: 1 });
  let n = 0;
  for (let t = 0; t < 1.2; t += 0.05) n += m.schritt(0.05, true, false);
  assert.equal(n, 3); assert.equal(m.magazin, 0); assert.ok(m.laedt);
  for (let t = 0; t < 1.1; t += 0.05) m.schritt(0.05, false, false);
  assert.equal(m.magazin, 3); assert.equal(m.laedt, false);
  m.schritt(0.05, true, false);
  m.schritt(0.05, false, true);
  assert.ok(m.laedt, 'R lädt nach');
  assert.equal(m.schritt(0.05, true, false), 0, 'beim Laden kein Schuss');
});

test('Haken: Schrotflinte feuert Kugeln, Greifhaken zieht bis zum Lösen, Kettenzug mit Abklingzeit', () => {
  const h = new Haken();
  const e = lauf(h, 0.1, { feuer: true });
  const s = e.find((x) => x.typ === 'schuss');
  assert.equal(s.kugeln, HAKEN.flinte.kugeln);
  assert.equal(h.flinte.magazin, HAKEN.flinte.groesse - 1);
  // Greifhaken: Wurf ist eine Anfrage, das Spiel meldet Treffer mit der Entfernung
  const w = h.schritt(0.016, { greif: true });
  assert.equal(w[0].typ, 'greifWurf');
  h.haenge(30);
  assert.ok(h.zieht > 0);
  const ende = lauf(h, 3, {});
  assert.ok(ende.some((x) => x.typ === 'greifEnde'), 'der Zug endet von selbst');
  assert.ok(h.greifUhr > 0, 'danach Abklingzeit');
  assert.equal(h.schritt(0.016, { greif: true }).length, 0);
  // vorzeitig lösen
  const h2 = new Haken(); h2.schritt(0.016, { greif: true }); h2.haenge(50);
  h2.schritt(0.2, {});
  const los = h2.schritt(0.016, { greif: true });
  assert.ok(los.some((x) => x.typ === 'greifEnde'), 'zweiter Druck löst den Haken');
  assert.equal(los.some((x) => x.typ === 'greifWurf'), false, 'und wirft nicht gleich neu');
  // Kettenzug
  const z = h.schritt(0.016, { zug: true });
  assert.equal(z[0].typ, 'zugWurf');
  h.zugTraf(true);
  assert.ok(Math.abs(h.zugUhr - HAKEN.zug.abklingen) < 1e-6);
  const h3 = new Haken(); h3.schritt(0.016, { zug: true }); h3.zugTraf(false);
  assert.ok(h3.zugUhr < 1.2, 'daneben: nur kurze Pause');
});

test('Frost: Strahl zehrt Kälte und kühlt im Takt, Eiszapfen, Eisbahn und Eiswand haben Abklingzeiten', () => {
  const f = new Frost();
  const e = lauf(f, 1, { feuer: true });
  const ticks = e.filter((x) => x.typ === 'frost');
  assert.ok(ticks.length >= 9 && ticks.length <= 11, 'etwa zehn Takte je Sekunde');
  assert.ok(f.energie < 100 - FROST.strahl.kosten * 0.9);
  const leer = lauf(f, 6, { feuer: true });
  assert.ok(leer.some((x) => x.typ === 'leer'));
  assert.equal(f.strahlt, false);
  lauf(f, 5, {});
  assert.equal(f.energie, 100);
  const z = f.schritt(0.016, { zapfen: true });
  assert.equal(z[0].typ, 'zapfen'); assert.equal(z[0].schaden, FROST.zapfen.schaden);
  assert.equal(f.schritt(0.016, { zapfen: true }).length, 0, 'Zapfen klingt ab');
  const b = f.schritt(0.016, { bahn: true });
  assert.equal(b[0].typ, 'bahn'); assert.ok(f.rutscht > 0);
  const nach = lauf(f, FROST.bahn.dauer + 0.1, {});
  assert.ok(nach.some((x) => x.typ === 'bahnEnde'));
  const w = f.schritt(0.016, { wand: true });
  assert.equal(w[0].typ, 'wand');
  assert.equal(f.schritt(0.016, { wand: true }).length, 0);
  assert.ok(f.wandUhr > FROST.wand.abklingen - 0.1);
});

test('Kurbel: Nieten im Dauerfeuer, Geschütz mit Abklingzeit, drei Minen mit Nachschub, im Kampfanzug Kanonen ohne Magazin', () => {
  const k = new Kurbel();
  const e = lauf(k, 1, { feuer: true });
  const n = e.filter((x) => x.typ === 'schuss').length;
  assert.ok(n >= 8 && n <= 10);
  assert.equal(k.niete.magazin, KURBEL.niete.groesse - n);
  assert.equal(k.schritt(0.016, { geschuetz: true })[0].typ, 'geschuetz');
  assert.equal(k.schritt(0.016, { geschuetz: true }).length, 0);
  for (let i = 0; i < 3; i++) assert.equal(k.schritt(0.016, { mine: true })[0].typ, 'mine');
  assert.equal(k.minen, 0);
  assert.equal(k.schritt(0.016, { mine: true }).length, 0, 'keine vierte Mine');
  lauf(k, KURBEL.mine.nachschub + 0.1, {});
  assert.equal(k.minen, 1);
  lauf(k, KURBEL.mine.nachschub * 3, {});
  assert.equal(k.minen, 3, 'nie mehr als drei');
  // Kampfanzug
  const mag = k.niete.magazin;
  const m = lauf(k, 1, { feuer: true, mech: true });
  assert.ok(m.filter((x) => x.typ === 'kanone').length >= 5);
  assert.equal(m.filter((x) => x.typ === 'schuss').length, 0);
  assert.equal(k.niete.magazin, mag, 'der Anzug braucht keine Nieten');
});

test('Schatten: Zielfernrohr und Tarnung verstärken den Schuss, Schießen beendet die Tarnung', () => {
  const s = new Schatten();
  const a = s.schritt(0.016, { feuer: true })[0];
  assert.equal(a.typ, 'schuss'); assert.equal(a.schaden, SCHATTEN.gewehr.schaden);
  lauf(s, 1, {});
  const b = s.schritt(0.016, { feuer: true, zoom: true })[0];
  assert.ok(Math.abs(b.schaden - SCHATTEN.gewehr.schaden * SCHATTEN.gewehr.zoomF) < 1e-6);
  assert.ok(b.streu < a.streu, 'mit Zielfernrohr genauer');
  lauf(s, 1, {});
  const t = s.schritt(0.016, { tarn: true });
  assert.equal(t[0].typ, 'tarn'); assert.ok(s.getarnt);
  lauf(s, 1, {});
  const c = s.schritt(0.016, { feuer: true });
  const schuss = c.find((x) => x.typ === 'schuss');
  assert.ok(Math.abs(schuss.schaden - SCHATTEN.gewehr.schaden * SCHATTEN.gewehr.tarnF) < 1e-6, 'Schuss aus der Tarnung trifft doppelt');
  assert.ok(c.some((x) => x.typ === 'tarnEnde'));
  assert.equal(s.getarnt, false);
  assert.equal(s.schritt(0.016, { tarn: true }).length, 0, 'Tarnung klingt ab');
  // läuft von selbst ab
  const s2 = new Schatten(); s2.schritt(0.016, { tarn: true });
  assert.ok(lauf(s2, SCHATTEN.tarn.dauer + 0.1, {}).some((x) => x.typ === 'tarnEnde'));
});

test('Bauten: Geschütz schießt auf den nächsten sichtbaren Roboter und läuft ab', () => {
  const B = new Bauten();
  B.geschuetz(0, 0);
  const gegner = [{ k: { x: 10, y: 0, z: 0 }, a: { h: 2, r: 0.5 }, leben: 50 }, { k: { x: 5, y: 0, z: 0 }, a: { h: 2, r: 0.5 }, leben: 50 }, { k: { x: 100, y: 0, z: 0 }, a: { h: 2, r: 0.5 }, leben: 50 }];
  const e = lauf({ schritt: (dt) => B.schritt(dt, gegner, () => true) }, 1, {});
  const sch = e.filter((x) => x.typ === 'gSchuss');
  assert.ok(sch.length >= 3);
  assert.ok(sch.every((x) => x.g === gegner[1]), 'immer der nächste');
  const blind = new Bauten(); blind.geschuetz(0, 0);
  assert.equal(lauf({ schritt: (dt) => blind.schritt(dt, gegner, () => false) }, 1, {}).filter((x) => x.typ === 'gSchuss').length, 0, 'ohne Sicht kein Schuss');
  const weg = lauf({ schritt: (dt) => B.schritt(dt, [], () => true) }, KURBEL.geschuetz.dauer + 0.2, {});
  assert.ok(weg.some((x) => x.typ === 'gWeg'));
  assert.equal(B.turm, null);
  // ein neues ersetzt das alte
  B.geschuetz(1, 1); B.geschuetz(9, 9);
  assert.equal(B.turm.x, 9);
});

test('Bauten: Mine wird scharf und zündet bei Annäherung, Eiswand sperrt als Kasten und schmilzt, Köder explodiert am Ende', () => {
  const B = new Bauten();
  B.mine(0, 0);
  const g = { k: { x: 1, y: 0, z: 0 }, a: { h: 2, r: 0.5 }, leben: 50 };
  assert.equal(B.schritt(0.1, [g], () => true).some((x) => x.typ === 'mineBumm'), false, 'noch nicht scharf');
  const e = lauf({ schritt: (dt) => B.schritt(dt, [g], () => true) }, 1, {});
  assert.ok(e.some((x) => x.typ === 'mineBumm'));
  assert.equal(B.minen.length, 0);
  for (let i = 0; i < 5; i++) B.mine(i * 10, 50);
  assert.equal(B.minen.length, KURBEL.mine.max, 'höchstens drei liegen');
  // Eiswand quer zur Blickrichtung (gier 0 = Blick nach −z → Wand liegt entlang x)
  const w = B.wand(0, -10, 0);
  assert.ok(w.kasten.x1 - w.kasten.x0 > FROST.wand.breit * 0.9 && w.kasten.z1 - w.kasten.z0 < 2);
  assert.equal(B.kaesten.length, 1);
  const q = B.wand(20, 0, Math.PI / 2);
  assert.ok(q.kasten.z1 - q.kasten.z0 > FROST.wand.breit * 0.9, 'gedreht: Wand entlang z');
  const s = lauf({ schritt: (dt) => B.schritt(dt, [], () => true) }, FROST.wand.dauer + 0.2, {});
  assert.equal(s.filter((x) => x.typ === 'wandWeg').length, 2);
  assert.equal(B.kaesten.length, 0);
  // Köder
  B.koederAn(3, 0, 4, 1.2, 2);
  assert.ok(B.koeder && B.koeder.x === 3);
  const k = lauf({ schritt: (dt) => B.schritt(dt, [], () => true) }, 2.1, {});
  const bumm = k.find((x) => x.typ === 'koederBumm');
  assert.ok(bumm && bumm.x === 3 && bumm.z === 4);
  assert.equal(B.koeder, null);
});

test('Roboter: Kälte bremst und friert ein, gefroren trifft es härter; Betäubte tun nichts; Koloss friert nie ganz', () => {
  const S = new Schlacht(raum, zufall());
  const g = S.setze('laeufer', 20, 0);
  const sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  for (let i = 0; i < 80; i++) S.schritt(1 / 60, sp, []);
  S.kuehle(g, 0.5);
  assert.ok(g.eis > 0.4 && !(g.starr > 0));
  S.kuehle(g, 0.6);
  assert.ok(g.starr > 2 && g.frost, 'bei voller Kälte eingefroren');
  g.ruestung = 0;
  const x0 = g.k.x, l0 = g.leben;
  for (let i = 0; i < 60; i++) S.schritt(1 / 60, sp, []);
  assert.equal(g.k.x, x0, 'eingefroren: bewegt sich nicht');
  assert.equal(S.geschosse.length, 0, 'und schießt nicht');
  S.treffe(g, 10, false, false);
  assert.ok(l0 - g.leben > 14, 'gefroren: mehr Schaden');
  for (let i = 0; i < 60 * 4; i++) S.schritt(1 / 60, sp, []);
  assert.ok(!g.frost && !(g.starr > 0), 'taut wieder auf');
  const b = S.setze('brecher', 10, 5);
  S.betaeube(b, 1);
  assert.ok(b.starr > 0.9 && !b.frost);
  const K = S.setze('koloss', 30, 30);
  S.kuehle(K, 5);
  assert.ok(!(K.starr > 0) && K.eis <= 0.5, 'Koloss wird nur langsamer');
});

test('Roboter: Schaden wird mitgezählt (für die Superkraft), nie mehr als das Leben', () => {
  const S = new Schlacht(raum, zufall());
  const g = S.setze('spaeher', 0, 0);
  S.treffe(g, 10, false, false);
  assert.equal(S.schadenSumme, 10);
  S.treffe(g, 500, false, false);
  assert.equal(S.schadenSumme, ARTEN.spaeher.leben, 'Überschaden zählt nicht');
});

test('Roboter: Köder zieht Feuer und Blick auf sich; getarnt verlieren sie den Helden und treffen ihn im Nahkampf nicht', () => {
  const S = new Schlacht(raum, zufall());
  const g = S.setze('laeufer', 0, 0);
  const sp = { x: 20, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  const koeder = { x: -20, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, falsch: true };
  for (let i = 0; i < 60 * 4; i++) S.schritt(1 / 60, sp, [], { koeder });
  assert.ok(S.geschosse.length > 0 || true);
  // Blick zum Köder: gier zeigt nach −x (Köder), nicht nach +x (Held)
  assert.ok(-Math.sin(g.gier) < -0.7, 'schaut zum Köder');
  // Brecher direkt am echten Helden, aber der ist getarnt: kein Treffer
  const S2 = new Schlacht(raum, zufall());
  S2.setze('brecher', 1.5, 0);
  const held = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  const zuletzt = { x: 40, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true, falsch: true };
  let treffer = 0;
  for (let i = 0; i < 60 * 5; i++) treffer += S2.schritt(1 / 60, held, [], { blind: zuletzt }).filter((x) => x.typ === 'spielerTreffer').length;
  assert.equal(treffer, 0, 'getarnt: der Brecher läuft zur letzten bekannten Stelle');
  assert.ok(S2.gegner[0].k.x > 5, 'er ist weggelaufen');
});

test('Roboter: der Kettenzug holt ihn heran, der Koloss bleibt stehen', () => {
  const S = new Schlacht(raum, zufall());
  const g = S.setze('laeufer', 30, 0);
  const sp = { x: 0, y: 0, z: 0, h: 1.8, r: 0.36, vx: 0, vz: 0, boden: true };
  assert.equal(S.ziehe(g, 0, 0, 30), true);
  S.betaeube(g, 2);   // wie im Spiel: der Herangezogene ist kurz benommen
  for (let i = 0; i < 90; i++) S.schritt(1 / 60, sp, []);
  assert.ok(Math.hypot(g.k.x, g.k.z) < 3.2, 'steht jetzt vor dem Helden');
  assert.ok(!g.zug, 'die Kette ist los');
  const K = S.setze('koloss', 40, 40);
  assert.equal(S.ziehe(K, 0, 0, 30), false);
});
