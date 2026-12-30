// The open world without a picture: the plan fits together, the rules hold, and the missions of the first stage play to their end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAUPT, NEBEN, EINSAETZE, LAEUFE, SICHER, WACHE, SEITEN, HELDENORTE, LEBEN, ALLTAG, BANK, KAFFEE, KARUSSELL, METRO, SYMBOLE, PERSONEN, VIERTELNAME, WAND, KARTENSTUFE, FAHNDUNG, RUIZTISCH } from '../quelle/offenplan.js';
import { Wegplan } from '../quelle/offenweg.js';
import { verkehrsnetz } from '../quelle/stadtplan.js';
import { OffeneWelt, Alarm, Handgriffe, Einsaetze, Rennen, Leine, MISSION, DAUER, liesStand, leererStand, peilung, radFeld, vertrauenStufe } from '../quelle/offenwelt.js';
import { OFFEN_MISSIONEN, OFFEN_SPRECHER } from '../quelle/offenmissionen.js';
import { pruefe, Kampagne } from '../quelle/kampagne.js';
import { setzeGross, planeBrooklyn } from '../quelle/brooklynplan.js';
import { Raum } from '../quelle/kollision.js';
import { UFERBAENKE } from '../quelle/stadt_ufer.js';
import { fahrt } from '../quelle/fahrt.js';
import { ANOMALIE, PHASEN, phaseVon, schwereBei } from '../quelle/anomalie.js';
import { ARTEN } from '../quelle/gegner.js';
setzeGross();
const P = planeBrooklyn(), raum = new Raum(P.kaesten.map((b) => ({ ...b })));
const steht = (o, wo, r = 0.35) => {   // someone set down here stays here, on the ground
  const k = { x: o[0], y: (raum.grund ? raum.grund(o[0], o[1]) : 0) + 3, z: o[1], vy: 0, r, h: 1.8, boden: false }; for (let i = 0; i < 8; i++) raum.bewege(k, 0, 0, 0.3, null, P.grenze);
  assert.ok(Math.hypot(k.x - o[0], k.z - o[1]) < 1, `${wo}: ${o} is inside something (moved to ${k.x.toFixed(1)}, ${k.z.toFixed(1)})`);
};
const fertig = (...ids) => { const w = new OffeneWelt(); for (const id of ids) w.s.fertig[id] = 1; return w; };

test('plan: twenty main missions, each reachable, signs and names known', () => {
  assert.equal(HAUPT.length, 20); HAUPT.forEach((m, i) => assert.equal(m.nr, i + 1));
  const w = new OffeneWelt(); for (let i = 0; i < 20; i++) for (const m of HAUPT) if (m.nach.every((id) => w.fertig(id))) w.s.fertig[m.id] = 1;
  assert.ok(HAUPT.every((m) => w.fertig(m.id)));
  for (const d of [...HAUPT, ...NEBEN, ...EINSAETZE, ...LAEUFE]) { assert.ok(SYMBOLE[d.art], d.id); if (d.v) assert.ok(VIERTELNAME[d.v], d.id); }
  for (const m of HAUPT) assert.ok(PERSONEN[m.wer], m.id);
  const ids = [...HAUPT, ...NEBEN, ...EINSAETZE, ...LAEUFE, ...SICHER, ...SEITEN].map((d) => d.id); assert.equal(new Set(ids).size, ids.length);
  for (const [id] of WAND) assert.ok(ids.includes(id));
});
test('plan: after Goliath three ways are open at once', () => {
  const w = fertig('first', 'sekunden', 'ausnahme', 'job'), r = w.beende('metall'); assert.deepEqual(r.neu.map((m) => m.id).sort(), ['linie', 'strom', 'zug']);
  assert.equal(w.zustand(MISSION.arche), 'gesperrt'); for (const id of ['zug', 'mia', 'spielzeug', 'linie']) w.beende(id); assert.equal(w.zustand(MISSION.arche), 'gesperrt'); w.beende('strom'); assert.notEqual(w.zustand(MISSION.arche), 'gesperrt');
});
test('plan: everything that can be started or touched stands in the open', () => {
  for (const d of [...HAUPT, ...NEBEN].filter((m) => m.gebaut)) steht(d.ort, d.id);
  for (const d of [...SICHER, ...WACHE, ...LAEUFE, ...SEITEN, ...EINSAETZE, ...FAHNDUNG]) steht(d.ort, d.id); steht(RUIZTISCH.ort, 'Ruiz');
  for (const e of [...EINSAETZE, ...FAHNDUNG]) { assert.ok(METRO[e.id], e.id); for (const a of e.aufgaben || []) { steht([a[1], a[2]], e.id + ' ' + a[0]); assert.ok(a[0] in DAUER); } for (const a of e.wacht || []) { steht([a[1], a[2]], e.id + ' ' + a[0], 0.6); assert.ok(ARTEN[a[0]], a[0]); } }
  for (const l of LAEUFE) for (const p of l.punkte) steht(p, l.id); for (const h of HELDENORTE) steht(h.ort, 'hero ' + h.held);
  for (const [id, m] of Object.entries(OFFEN_MISSIONEN)) { steht(m.start, id); for (const s of m.schritte) { if (s.typ === 'tue') for (const o of s.orte) steht([o[1], o[2]], `${id} ${o[0]}`); if (['geh', 'kampf'].includes(s.typ)) steht(s.ort, id + ' ' + s.text); } }
});
test('Brooklyn Alive: the places of everyday life stand in the open, every hero has something to say, the train runs along the line', () => {
  for (const q of ALLTAG) { steht(q.ort, 'outside ' + q.held); assert.ok(q.satz.length > 1); } for (const h of LEBEN.halte) steht([h.ort[0] + 1, h.ort[1] + 1], 'stop ' + h.id); for (const o of [LEBEN.kaffee.ort, LEBEN.karussell.kasten, LEBEN.karussell.karte, ...LEBEN.saeulen]) steht(o, 'thing');
  for (const h of ['funke', 'ballast', 'patch', 'chalk', 'ori']) assert.ok(BANK[h][0].length === 3 && KAFFEE[h] && KARUSSELL[h], h); for (const e of EINSAETZE) assert.ok(METRO[e.id], e.id);
  for (const [x, z, g] of UFERBAENKE) steht([x + Math.sin(g) * 0.95, z + Math.cos(g) * 0.95], 'in front of a bench');
  const W = fahrt(); for (let i = 1; i < W.length; i++) assert.ok(Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]) < 4, 'gap at ' + W[i]); assert.ok(Math.hypot(W.at(-1)[0] - 200, W.at(-1)[1] + 145) < 5);
});
test('anomaly: light in the middle, normal outside, eased at the border; it changes with the story; one can stand where the climb ends', () => {
  assert.equal(schwereBei(0, 0), 1); assert.equal(schwereBei(ANOMALIE.x, ANOMALIE.z), ANOMALIE.schwere); const a = schwereBei(ANOMALIE.x + ANOMALIE.r - 3, ANOMALIE.z); assert.ok(a > ANOMALIE.schwere && a < 1);
  assert.deepEqual([fertig(), fertig('sekunden'), fertig('sekunden', 'ausnahme'), fertig('sekunden', 'ausnahme', 'schwerelos')].map(phaseVon), [0, 1, 2, 3]); assert.equal(PHASEN.length, 4);
  const fall = (schwere) => { const k = { x: 0, y: 30, z: 60, vy: 0, r: 0.3, h: 1.8, boden: false, schwere }; let n = 0; while (!k.boden && n < 400) { raum.bewege(k, 0, 0, 0.02); n++; } return n; }; assert.ok(fall(ANOMALIE.schwere) > fall(undefined) * 1.4);
  const s = OFFEN_MISSIONEN.schwerelos.schritte.find((q) => q.hoch), k = { x: s.ort[0], y: s.hoch + 4, z: s.ort[1], vy: 0, r: 0.35, h: 1.8, boden: false }; for (let i = 0; i < 100; i++) raum.bewege(k, 0, 0, 0.03); assert.ok(k.boden && k.y >= s.hoch && k.y < s.hoch + 4, 'hanging street at ' + k.y);
});
test('state: phases, discovery, checkpoint, save and load', () => {
  const w = new OffeneWelt(); assert.equal(w.phase, 'ruhe'); assert.equal(w.zustand(MISSION.first), 'verfuegbar'); assert.equal(w.zustand(MISSION.sekunden), 'gesperrt');
  assert.deepEqual(w.entdecke([40, 40]).map((q) => q.id).sort(), ['first', 'wache']); assert.equal(w.entdecke([40, 40]).length, 0); assert.equal(w.zustand(MISSION.first), 'entdeckt');
  assert.equal(w.greifbar([40.5, 38]).id, 'first'); assert.equal(w.greifbar([0, 0]), null);
  assert.ok(!w.starte('sekunden')); assert.ok(w.starte('first')); assert.equal(w.zustand(MISSION.first), 'aktiv'); w.sichere(5, [23.123, 30]); assert.equal(w.zustand(MISSION.first), 'checkpoint');
  const n = new OffeneWelt(liesStand(JSON.stringify(w.s))); assert.equal(n.s.aktiv, 'first'); assert.deepEqual(n.s.sicher, { schritt: 5, ort: [23.1, 30] });
  const r = n.beende('first'); assert.ok(r.erst); assert.deepEqual(r.neu.map((m) => m.id), ['sekunden']); assert.equal(n.phase, 'katastrophe'); n.beende('sekunden'); assert.equal(n.phase, 'besatzung');
  assert.ok(n.zeichen().some((q) => q.art === 'sport')); assert.ok(n.zeichen().some((q) => q.id === 'schule'));
  for (const kaputt of ['', '{', '[]', '{"v":7}', '{"v":1,"vertrauen":{"station":"x"},"aktiv":"nope","ort":["a"],"seiten":[1]}']) assert.deepEqual(liesStand(kaputt), leererStand());
});
test('state: what is not built yet is shown and cannot be started', () => {
  const w = fertig('first', 'sekunden', 'ausnahme'); assert.equal(w.zustand(MISSION.job), 'spaeter'); assert.ok(!w.starte('job')); assert.equal(w.greifbar(MISSION.job.ort), null); assert.equal(w.naechstes().id, 'job');
});
test('trust: steps are reported once, never above 100; pages show up when people trust you', () => {
  const w = fertig('first', 'sekunden'); assert.equal(w.zeichen().filter((q) => q.art === 'fund').length, 0); assert.equal(w.vertraue('heights', 19).stufe, null); assert.equal(w.vertraue('heights', 3).stufe.ab, 20); assert.equal(w.vertraue('heights', 3).stufe, null);
  assert.equal(w.zeichen().filter((q) => q.art === 'fund').length, 3); assert.equal(w.vertraue('heights', 500).bis, 100); assert.equal(w.vertraue('mars', 5), null); assert.equal(vertrauenStufe(59), 2);
  assert.equal(w.sammle(SEITEN[3].ort).id, 'h1'); assert.equal(w.sammle(SEITEN[3].ort), null);
});
test('alert: grows with what you do, sends squads, dies down when hidden, at once in a safe place', () => {
  const a = new Alarm(), zeit = (s, o) => { const L = []; for (let t = 0; t < s; t += 0.1) L.push(...a.schritt(0.1, o)); return L; };
  assert.deepEqual(zeit(5, { gesehen: true }), []); a.tat(14); let L = zeit(6, { gesehen: true }); assert.equal(L[0].stufe, 1); assert.ok(L.some((e) => e.typ === 'trupp'));
  a.tat(90); zeit(1, { gesehen: true }); assert.equal(a.stufe, 5); zeit(20, { gesehen: false }); assert.ok(a.stufe < 5 && a.stufe > 0); L = zeit(60, { gesehen: false }); assert.equal(a.stufe, 0); assert.ok(!L.some((e) => e.typ === 'trupp'));
  a.tat(100); zeit(0.2, {}); zeit(4, { sicher: true }); assert.equal(a.stufe, 0);
});
test('hand work: holding finishes, letting go loses, one at a time', () => {
  const h = new Handgriffe(), a = h.dazu('feuer', 0, 0, { gruppe: 'm' }), b = h.dazu('mensch', 2, 0, { gruppe: 'm' }); let r;
  for (let i = 0; i < 5; i++) r = h.schritt(0.1, [0, 0], true); assert.ok(a.stand > 0.25 && !b.stand); for (let i = 0; i < 20; i++) h.schritt(0.1, [9, 9], false); assert.equal(a.stand, 0);
  for (let i = 0; i < 40 && !a.fertig; i++) r = h.schritt(0.1, [0, 0], true); assert.equal(r.fertig, a); assert.equal(h.offen('m'), 1); assert.equal(h.naechster([0, 0]), b); h.weg('m'); assert.equal(h.liste.length, 0);
});
test('events: come on their own, the hurried ones run out only once you are there, never the same three in a row', () => {
  const w = fertig('first', 'sekunden'), E = new Einsaetze(() => 0.3), p = [0, 0]; assert.deepEqual(new Einsaetze().schritt(99, p, new OffeneWelt(), { an: true }), []);
  E.schritt(30, p, w, { an: false }); assert.equal(E.jetzt, null); const e = E.schritt(30, p, w, { an: true })[0].e; for (let i = 0; i < 100; i++) E.schritt(1, p, w, { an: true }); assert.ok(E.jetzt);
  E.nimm(EINSAETZE.find((q) => q.id === 'wohnung')); assert.equal(E.schritt(0.1, [-262, -30], w, {})[0].typ, 'da'); let L = []; for (let i = 0; i < 95; i++) L.push(...E.schritt(1, [-262, -30], w, {})); assert.equal(L[0].typ, 'zeit'); assert.equal(E.jetzt, null); assert.ok(e);
  const seen = []; for (let i = 0; i < 8; i++) { E.pause = 0; const n = E.schritt(1, p, w, { an: true })[0].e.id; assert.ok(!seen.slice(-3).includes(n)); seen.push(n); E.ende(); }
});
test('race, leash, bearing, wheel', () => {
  const r = new Rennen(LAEUFE[0]); let x; for (const p of LAEUFE[0].punkte) x = r.schritt(1, p); assert.equal(x, 'geschafft'); const z = new Rennen(LAEUFE[0]); for (let i = 0; i < 60; i++) z.schritt(1, [900, 0]); assert.equal(z.ende, 'zeit');
  const w = fertig(); assert.ok(w.renne('lauf_f', 40)); assert.ok(!w.renne('lauf_f', 41)); assert.ok(w.renne('lauf_f', 39));
  const l = new Leine(); assert.equal(l.schritt(1, 160), 'gut'); l.schritt(1, 40); assert.equal(l.schritt(1, 131), 'fern'); for (let i = 0; i < 50; i++) l.schritt(1, 200); assert.equal(l.schritt(1, 200), 'verlassen'); assert.equal(l.schritt(1, 50), 'gut');
  assert.ok(Math.abs(peilung(0, 0, -5)) < 1e-9); assert.ok(Math.abs(peilung(0, 5, 0) - Math.PI / 2) < 1e-9); assert.ok(Math.abs(peilung(Math.PI / 2, -5, 0)) < 1e-9);
  assert.equal(radFeld(5, 5, 5), null); assert.equal(radFeld(0, -90, 5), 0); assert.equal(radFeld(90, 0, 4), 1);
});

// a world without graphics: enemies fall by themselves, the player stands at every mark and holds the key
function welt() {
  const w = { log: [], gegner: [], p: { x: 0, z: 0 }, m: null, H: new Handgriffe(), dinge: new Map(), nr: 0 };
  return Object.assign(w, { ort: () => w.p, lebend: () => w.gegner.filter((g) => !g.friedlich).length, setze: (art, x, z, o = {}) => { assert.ok(ARTEN[art], art); w.gegner.push({ art, x, z, ...o }); }, plaetze: (n, um) => Array.from({ length: n }, () => ({ x: um[0] + 15, z: um[1] })), landen: () => {},
    raeume: () => { w.gegner = []; w.H.weg('m'); }, objekt: (a) => { w.dinge.set(++w.nr, a); return w.nr; }, objektLebt: (id) => w.dinge.has(id), entferne: (id) => w.dinge.delete(id), sammler: () => 0, gesammelt: () => true, funk: (wer, text) => { assert.ok(OFFEN_SPRECHER[wer], wer); w.log.push(text); },
    ziel: () => {}, marke: (m) => { w.m = m; }, zeit: () => {}, wetter: () => {}, versetze: (x, z) => { w.p = { x, z }; }, weiter: () => true, boss: () => {}, feindlich: () => { for (const g of w.gegner) g.friedlich = false; }, erwache: () => {}, brand: () => {}, ereignis: (e) => w.log.push(e.was), waffen: (a) => { w.waffe = a; },
    griffe: (orte) => { w.H.weg('m'); for (const o of orte) w.H.dazu(o[0], o[1], o[2], { gruppe: 'm', knopf: o[3] }); }, griffeOffen: () => w.H.liste.filter((h) => !h.fertig) });
}
const K = (id, w, stand = {}) => { const k = new Kampagne([{ ...OFFEN_MISSIONEN[id], startNah: 1e9 }], w, stand); k.freiUhr = 0; return k; };
const spiele = (k, w, bis) => { const e = []; for (let i = 0; i < 9000 && k.zustand !== 'ende'; i++) { if (bis && bis(k)) return e; if (w.m) w.p = { x: w.m[0], z: w.m[1], y: (k.s && k.s.d.hoch) || 0 }; w.H.schritt(0.1, [w.p.x, w.p.z], true); const d = k.s && k.s.d; if (d && d.typ === 'zerstoere') w.dinge.delete(k.dinge[d.name]); e.push(...k.schritt(0.1)); if (i % 5 === 0) w.gegner = w.gegner.filter((g) => g.friedlich); } return e; };
for (const id of Object.keys(OFFEN_MISSIONEN)) {
  test(`mission ${id}: data are fine, plays to the end, and again from every checkpoint`, () => {
    assert.ok(MISSION[id].gebaut); assert.deepEqual(pruefe([{ ...OFFEN_MISSIONEN[id], kapitel: 1 }], OFFEN_SPRECHER), []);
    const w = welt(), k = K(id, w), e = spiele(k, w); assert.equal(k.zustand, 'ende', `stuck at step ${k.schrittNr}`); assert.ok(e.some((x) => x.typ === 'geschafft'));
    OFFEN_MISSIONEN[id].schritte.forEach((s, i) => { if (s.typ !== 'sicher') return; const v = welt(), q = K(id, v, { schritt: i, ort: [30, 30] }); spiele(q, v); assert.equal(q.zustand, 'ende', `from checkpoint ${i}`); });
  });
}
test('city map: the route follows the streets, reaches every start of a mission and is never shorter than the straight line', () => {
  const w = new Wegplan(verkehrsnetz()), a = [43, 41]; for (const m of [...HAUPT, ...NEBEN, ...SICHER].filter((q) => q.ort)) { const r = w.route(a, m.ort), d = Math.hypot(a[0] - m.ort[0], a[1] - m.ort[1]); assert.deepEqual(r.punkte[0], a); assert.deepEqual(r.punkte.at(-1), m.ort); assert.ok(r.laenge > d - 0.01 && r.laenge < Math.max(60, d * 2.2), `${m.id}: ${r.laenge | 0} m for ${d | 0} m`); if (d > 150) assert.ok(r.punkte.length > 2, m.id); }
  for (const e of Object.keys(SYMBOLE)) assert.ok(e in KARTENSTUFE, e);
});
test('event director: time of day and story decide, big events are rare, the carousel only after its repair and not while it is closed', () => {
  const w = fertig('first', 'sekunden', 'ausnahme'), E = new Einsaetze(), id = (n) => EINSAETZE.find((q) => q.id === n); assert.ok(!E.passt(id('sturm'), w, 'tag')); assert.ok(E.passt(id('sturm'), w, 'nacht')); assert.ok(!E.passt(id('sturm'), fertig('first', 'sekunden'), 'nacht'));
  assert.ok(!E.passt(id('karussell_aus'), w, 'tag')); w.s.gesagt.karussell = 1; assert.ok(E.passt(id('karussell_aus'), w, 'tag')); w.s.gesagt.karussell_zu = 1; assert.ok(!E.passt(id('karussell_aus'), w, 'tag'));
  let s = 7; const D = new Einsaetze(() => (s = (s * 16807) % 2147483647) / 2147483647), L = []; for (let i = 0; i < 300; i++) { const e = D.wahl([-20, 20], w, 'nacht'); D.nimm(e); L.push(e); D.ende(); } for (let i = 1; i < L.length; i++) assert.ok(!(L[i].groesse === 3 && L[i - 1].groesse === 3)); assert.ok(new Set(L.map((e) => e.id)).size > 12); assert.ok(!L.some((e) => e.gesucht));
});
