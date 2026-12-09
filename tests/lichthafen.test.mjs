import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LICHTHAFEN as L, ort, imViertel, viertelAn, imKern, imPolygon, abstandZuLinie, aufStrasse, imSee, parzellen, flaeche,
} from '../quelle/lichthafen.js';

test('sieben Viertel mit Umriss, Farbe und Höhe; Münzviertel hoch, Hafen niedrig', () => {
  assert.equal(Object.keys(L.viertel).length, 7);
  for (const v of Object.values(L.viertel)) {
    assert.ok(v.name && v.farbe && v.hoehe[0] < v.hoehe[1]);
    assert.ok(v.umriss.length >= 4 && flaeche(v.umriss) > 10000, v.name);
  }
  assert.ok(L.viertel.muenz.hoehe[1] > L.viertel.lichter.hoehe[1]);
  assert.ok(L.viertel.hafen.hoehe[1] <= 16 && L.viertel.florian.hoehe[1] < L.viertel.nordstadt.hoehe[1]);
});

test('jeder Ort der Bibel steht genau einmal da, im richtigen Viertel, an Land, mit englischem Namen', () => {
  const soll = {
    lichter: ['platz', 'rathaus', 'glockenhof'],
    nordstadt: ['zentralstation', 'markthalle', 'funkhaus'],
    florian: ['klinikum', 'umspannwerk', 'wache9'],
    theater: ['sternentheater'],
    linden: ['lindenpark', 'praesidium'],
    muenz: ['boerse', 'muenzplatz', 'brask'],
    hafen: ['fischmarkt', 'fischhalle', 'werft', 'zollhof', 'containerhof', 'leuchtfeuer'],
  };
  const alle = L.orte.map((o) => o.key);
  assert.equal(new Set(alle).size, alle.length);
  for (const [v, keys] of Object.entries(soll)) for (const k of keys) {
    const o = ort(k);
    assert.ok(o, `Ort ${k} fehlt`);
    assert.ok(imViertel(o, v), `${k} liegt in ${viertelAn(o)}, nicht in ${v}`);
    assert.ok(imKern(o), `${k} liegt nicht in der Spielfläche`);
    assert.match(o.name, /^[A-Za-z0-9 .'’-]+$/);
  }
  assert.equal(ort('platz').name, 'Plaza of Lights');
  assert.equal(ort('wache9').name, 'Station 9');
});

test('Lage wie auf der gezeichneten Karte', () => {
  const p = ort('platz');
  assert.deepEqual([p.x, p.z], [0, 0], 'der Platz ist die Mitte');
  assert.ok(p.radius >= 25, 'runder Platz');
  // Münzviertel und Nordstadt liegen nördlich, der Hafen südlich, der Park östlich
  assert.ok(ort('brask').z < -100 && ort('brask').x > 150);
  assert.ok(ort('zentralstation').z < -100 && ort('zentralstation').x < -100);
  assert.ok(ort('lindenpark').x > 150 && Math.abs(ort('lindenpark').z) < 60);
  for (const k of ['fischmarkt', 'werft', 'zollhof', 'containerhof']) assert.ok(ort(k).z > 100, k);
  assert.ok(ort('klinikum').x < -300 && ort('umspannwerk').x < -300, 'Florianviertel im Westen');
  // Leuchtturm im Südosten an der Spitze
  const lt = ort('leuchtfeuer');
  assert.ok(lt.x > 400 && lt.z > 300);
  // die Stadt ist etwa 850–1100 m breit
  const xs = L.kern.map((q) => q.x);
  const breite = Math.max(...xs) - Math.min(...xs);
  assert.ok(breite > 850 && breite < 1100, 'Breite ' + breite);
});

test('Straßen: alle Namen der Bibel, die 6 AV läuft fast gerade zum Hafen, viele sind schräg', () => {
  const namen = L.strassennetz.map((s) => s.name);
  for (const n of [...L.avenues, ...L.strassen]) assert.ok(namen.includes(n), n);
  for (const s of L.strassennetz) assert.ok(s.punkte.length >= 2 && s.breite >= 10 && s.breite <= 20);
  const av6 = L.strassennetz.find((s) => s.name === '6 AV').punkte;
  assert.ok(av6[av6.length - 1].z > 150, '6 AV reicht bis zum Hafen');
  const schief = L.strassennetz.filter((s) => {
    const a = s.punkte[0], b = s.punkte[s.punkte.length - 1];
    const w = Math.abs(Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI) % 90;
    return w > 5 && w < 85;
  });
  assert.ok(schief.length >= L.strassennetz.length / 2, 'Raster zu gerade');
});

test('Bahn schräg durch den Norden mit Halt an der Zentralstation; Leuchtfeuerweg über den Platz zum Leuchtturm', () => {
  const b = L.linien.hochbahn;
  assert.ok(abstandZuLinie(ort(b.halt), b.punkte) < 30);
  const a = b.punkte[0], e = b.punkte[b.punkte.length - 1];
  assert.ok(e.z - a.z > 60 || a.z - e.z > 60 || Math.abs(Math.atan2(e.z - a.z, e.x - a.x)) > 0.1, 'Bahn schräg');
  assert.ok(ort('brask').z < b.punkte.reduce((m, q) => (Math.abs(q.x - ort('brask').x) < Math.abs(m.x - ort('brask').x) ? q : m)).z, 'Münzviertel nördlich der Bahn');
  const w = L.linien.leuchtfeuerweg;
  assert.ok(abstandZuLinie(ort('platz'), w) < 1);
  const lt = ort('leuchtfeuer'), ende = w[w.length - 1];
  assert.ok(Math.hypot(ende.x - lt.x, ende.z - lt.z) < 1);
  assert.equal(L.linien.baulos7.avenue, '4 AV');
});

test('Park mit See, Kreisverkehr, Fluss mit zwei Brücken, Küste mit vielen Stegen', () => {
  const see = L.linien.see;
  assert.ok(imPolygon(see, L.linien.park), 'See liegt im Park');
  assert.ok(imPolygon(ort('lindenpark'), L.linien.park));
  assert.ok(L.linien.kreisel.r >= 12);
  const fl = L.wasser.fluss.linie;
  assert.ok(fl.length >= 5 && L.wasser.fluss.breite > 40);
  const xs = fl.map((p) => p.x);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 100, 'Fluss mit Biegung');
  assert.equal(L.wasser.bruecken.length, 2);
  assert.ok(L.wasser.kueste.length >= 8);
  assert.ok(L.wasser.piers.length >= 8);
  // der Fluss liegt außerhalb der Spielfläche
  for (const p of fl) assert.ok(!imKern(p));
});

test('Bauplätze: Hunderte Häuser entlang der Straßen, nie auf Straße, Wasser, Park oder Platz', () => {
  const ps = parzellen();
  assert.ok(ps.length > 300, 'nur ' + ps.length + ' Bauplätze');
  assert.deepEqual(parzellen().length, ps.length, 'gleicher Plan bei gleicher Saat');
  const platz = ort('platz');
  for (const p of ps) {
    assert.ok(imKern(p));
    assert.ok(!aufStrasse(p));
    assert.ok(!imPolygon(p, L.linien.park) && !imSee(p));
    assert.ok(Math.hypot(p.x - platz.x, p.z - platz.z) > platz.radius);
    assert.ok(p.hoehe >= L.viertel[p.viertel].hoehe[0] && p.hoehe <= L.viertel[p.viertel].hoehe[1]);
  }
  // alle Viertel bekommen Häuser
  for (const v of Object.keys(L.viertel)) assert.ok(ps.some((p) => p.viertel === v), v);
});
