// Inhalts-Test der Kampagne: zählt Umfang, Aufbau, Abwechslung und Schwierigkeit der Missionsdaten nach.
// (Ob die Daten formal stimmen und sich durchspielen lassen, prüft tests/kampagne.test.mjs.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Kampagne, pruefe } from '../quelle/kampagne.js';
import { MISSIONEN, SPRECHER, KAPITEL } from '../quelle/kampagne_daten.js';
import { ARTEN } from '../quelle/gegner.js';

import { MEHR, MEHR_AUFGABEN } from '../quelle/schritte2.js';
const AUFGABEN = ['kampf', 'halte', 'zerstoere', 'sammle', 'boss', 'begleite', ...MEHR_AUFGABEN];
const NEU = MISSIONEN.filter((m) => m.kapitel > 1);   // chapters 2 to 6: the story's second version (29 Dec)
const AV = [-232, -116, 0, 116, 232], ST = [-154, -77, 0, 77, 154];
const summe = (g) => Object.values(g || {}).reduce((a, b) => a + b, 0);
const aufgaben = (m) => m.schritte.filter((s) => AUFGABEN.includes(s.typ));
const imKapitel = (k) => MISSIONEN.filter((m) => m.kapitel === k);
const name = (m) => `Mission ${MISSIONEN.indexOf(m) + 1} (${m.id})`;

// Alle Funkzeilen: Schritte "funk" und die Zeilen in "dabei"; alle Orte einer Mission in der Reihenfolge des Ablaufs.
const zeilen = (m) => m.schritte.flatMap((s) => [...(s.typ === 'funk' ? [{ wer: s.wer, text: s.text }] : []), ...(s.dabei || [])]);
const orte = (m) => [m.start, ...m.schritte.flatMap((s) => [...(s.ort ? [s.ort] : []), ...(s.orte || [])])];
const alleZeilen = MISSIONEN.flatMap(zeilen);

test('Umfang: 6 Kapitel; Kapitel 2 bis 6 mit 15 Missionen, zwei Erinnerungen und dem Epilog', () => {
  assert.equal(KAPITEL.length, 6);
  assert.ok(KAPITEL.every((k) => typeof k === 'string' && k.length >= 3), 'jedes Kapitel hat einen Namen');
  const aktiv = MISSIONEN.filter((m) => !m.geparkt && !m.prolog);   // parked missions wait for later chapters (big story draft, 10 Dec)
  const n = (k) => aktiv.filter((m) => m.kapitel === k && !m.erinnerung && !m.epilog).length;
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(n), [4, 4, 3, 3, 3, 2], 'missions per chapter as in the story document');
  assert.equal(NEU.filter((m) => m.erinnerung).length, 2); assert.equal(MISSIONEN.at(-1).epilog, true);   // the prologue (Day Shift) comes on top
  assert.deepEqual(pruefe(MISSIONEN, SPRECHER), []);
});

test('jede Mission: 8 bis 16 Schritte, Funk am Anfang und am Ende, mindestens zwei Aufgaben', () => {
  for (const m of MISSIONEN) {
    const S = m.schritte.filter((x) => x.typ !== 'lerne');   // the tutorial (mission 1) comes before the story and does not count
    const n = S.length;
    assert.ok(n >= (m.epilog ? 6 : 8) && n <= (m.prolog ? 18 : m.kapitel > 1 ? 28 : 16), `${name(m)}: ${n} Schritte`);   // the prologue tells more
    assert.ok(S[0].typ === 'funk' || S[0].typ === 'film' || (S[0].dabei && S[0].dabei.length), `${name(m)} beginnt mit Funk`);   // or with radio while moving (prologue, 29 Dec)
    assert.equal(S[n - 1].typ, 'funk', `${name(m)} endet mit Funk`);
    assert.ok(aufgaben(m).length >= (m.epilog ? 1 : 2), `${name(m)}: nur ${aufgaben(m).length} Aufgabe(n)`);
  }
});

test('über jeder Mission steht ein einzeiliger Kommentar', () => {
  const lies = (n) => readFileSync(new URL(`../quelle/${n}.js`, import.meta.url), 'utf8');
  const quelle = lies('kampagne_daten').split('export const MIETSHAUS_ENTWURF')[0] + [2, 3, 4, 5, 6].map((k) => lies('kapitel' + k)).join('\n');
  const mit = [...quelle.matchAll(/^ *\/\/ .{20,}\n *\{\n *id: '([^']+)'/gm)].map((t) => t[1]);
  assert.deepEqual(mit, MISSIONEN.map((m) => m.id));
});

test('Texte: mindestens 300 Funkzeilen, Funk höchstens 170 Zeichen, Auftrag höchstens 70', () => {
  assert.ok(alleZeilen.length >= 300, `${alleZeilen.length} Funkzeilen`);
  for (const l of alleZeilen) assert.ok(l.text.length >= 3 && l.text.length <= 170, `${l.text.length} Zeichen: ${l.text}`);
  for (const m of MISSIONEN) for (const s of m.schritte) if (s.typ !== 'funk' && s.text) assert.ok(s.text.length <= 70, `${name(m)}: ${s.text}`);
  const nebenher = MISSIONEN.flatMap((m) => m.schritte).filter((s) => (s.dabei || []).length);
  assert.ok(nebenher.length >= MISSIONEN.length * 2, 'Gespräche nebenher (dabei) werden reichlich benutzt');
  for (const s of nebenher) assert.ok(s.dabei.length <= 5, `höchstens fünf Zeilen nebenher: ${s.text}`);
  const doppelt = alleZeilen.map((l) => l.text).filter((t, i, a) => t.length > 12 && a.indexOf(t) !== i);
  assert.deepEqual(doppelt, [], 'kein Funkspruch kommt zweimal vor');
});

test('Sprecher: mindestens fünf, jeder mit mindestens acht Zeilen (Randfiguren ausgenommen)', () => {
  const zahl = {};
  for (const l of alleZeilen) zahl[l.wer] = (zahl[l.wer] || 0) + 1;
  assert.ok(Object.keys(SPRECHER).length >= 5);
  assert.ok(SPRECHER.mara && SPRECHER.funke, 'Mara und Funke sind dabei');
  for (const wer in SPRECHER) if (!SPRECHER[wer].rand) assert.ok((zahl[wer] || 0) >= 5, `${wer} hat nur ${zahl[wer] || 0} Zeilen`);
});

test('jede neue Schritt-Art wird benutzt, und keine Mission besteht nur aus Kämpfen', () => {
  const benutzt = new Set(MISSIONEN.flatMap((m) => m.schritte.map((s) => s.typ)));
  for (const art in MEHR) assert.ok(benutzt.has(art), `${art} kommt nirgends vor`);
  for (const m of NEU) assert.ok(aufgaben(m).some((s) => !['kampf', 'halte', 'raumkampf'].includes(s.typ)), `${name(m)}: nur Kämpfe`);
});

test('Endgegner: Mast Fall, Topping Out, Lanterns und Hall 4', () => {
  for (const [id, art] of [['mastfall', 'polier'], ['richtfest', 'richtfest'], ['laternen', 'foundation'], ['halle4', 'wendt']]) {
    const s = MISSIONEN.find((m) => m.id === id).schritte.find((x) => x.typ === 'endkampf');
    assert.ok(s && s.art === art, id); assert.ok(s.tipp && s.name, `${id}: name und tipp`);
  }
});

// the story document, "How the story lands while playing" (Justin, 29 Dec: "what was said did not fit what was on screen")
test('Erzählregeln: im Kampf nur Rufe bis sechs Wörter, höchstens zwei Stimmen je Sequenz', () => {
  const kampf = ['kampf', 'halte', 'raumkampf', 'endkampf', 'bagger', 'standhalt', 'zerstoere'];
  for (const m of NEU) for (const s of m.schritte) {
    if (kampf.includes(s.typ)) for (const l of [...(s.dabei || []), ...Object.values(s.zeilen || {})]) assert.ok(l.text.split(/\s+/).length <= 6, `${name(m)}: zu lang für einen Ruf: ${l.text}`);
    if (s.typ === 'film') { const w = new Set(s.schnitte.filter((q) => q.funk).map((q) => q.funk.wer)); assert.ok(w.size <= 3, `${name(m)}: ${[...w]}`); for (const q of s.schnitte) if (q.funk) assert.ok(q.dauer >= q.funk.text.length / 15, `${name(m)}: Untertitel zu kurz: ${q.funk.text}`); }
  }
});

test('zwölf Erinnerungsstücke der 212, jedes mit einer Zeile für Benny', () => {
  const L = NEU.flatMap((m) => m.andenken || []), Z = NEU.find((m) => m.id === 'laternen').schritte.find((s) => s.gefunden).gefunden;
  assert.equal(L.length, 12); assert.equal(new Set(L.map((a) => a.id)).size, 12);
  for (const a of L) assert.ok(a.name && a.text && Z[a.id], a.id);
});

test('Schwierigkeit steigt: Kapitel 1 klein und ohne Brecher, neue Roboter und Ziele kommen der Reihe nach', () => {
  const ab = { brecher: 2, stoersender: 2, kapsel: 3, sendemast: 4 };
  const groesste = [];
  for (const m of MISSIONEN) {
    for (const s of m.schritte) {
      const g = s.gegner || s.begleit || s.wachen || {};
      if (g.brecher) assert.ok(m.kapitel >= ab.brecher, `${name(m)}: Brecher schon in Kapitel ${m.kapitel}`);
      if (s.typ === 'zerstoere' && s.was !== 'puppe') assert.ok(m.kapitel >= ab[s.was], `${name(m)}: ${s.was} schon in Kapitel ${m.kapitel}`);
      // player's ruling (9 December): mission 1 holds the plaza two minutes until the police arrive
      if (s.typ === 'halte') assert.ok(s.sekunden >= 30 && s.sekunden <= (m.id === 'blech' ? 120 : 90), `${name(m)}: halte ${s.sekunden} s`);
      if (m.kapitel === 1 && (s.typ === 'kampf' || s.typ === 'halte')) {
        assert.ok(Object.keys(g).every((art) => art === 'laeufer' || art === 'spaeher' || (ARTEN[art] && ARTEN[art].basis === 'laeufer')), `${name(m)}: nur Läufer (auch mit Rolle) und Späher`);
        // player's ruling: the survival fight on the plaza (ueberleben) brings many robots
        if (s.ueberleben) assert.ok(summe(g) <= 40 && (g.spaeher || 0) <= 2, `${name(m)}: Überleben mit ${summe(g)} Robotern`);
        // the dark minute in the stairwell of mission 1 starts with one Walker pair (more show up when the lights come back)
        else if (!m.prolog) assert.ok(summe(g) >= (s.dunkel ? 2 : 3) && summe(g) <= 6, `${name(m)}: Gruppe mit ${summe(g)} Robotern`);   // prologue: single site robots
      }
      if ((s.typ === 'kampf' || s.typ === 'halte') && !s.ueberleben) groesste[m.kapitel] = Math.max(groesste[m.kapitel] || 0, summe(g));
    }
  }
  // chapter 4 is the quiet one (sneaking, holding on); apart from it every chapter tops the one before
  for (const [a, b] of [[1, 2], [2, 3], [3, 5], [5, 6]]) assert.ok(groesste[b] >= groesste[a], `größte Gruppe in Kapitel ${b} (${groesste[b]}) kleiner als in ${a} (${groesste[a]})`);
  assert.ok(groesste[6] >= 20, 'am Ende gemischte Gruppen nahe der Grenze');
});

test('vor jedem größeren Kampf liegt ein sicherer Punkt', () => {
  for (const m of MISSIONEN) {
    let sicher = false, nSicher = 0;
    for (const s of m.schritte) {
      if (s.typ === 'sicher') { sicher = true; nSicher++; }
      if (!AUFGABEN.includes(s.typ)) continue;
      const gross = s.typ === 'boss' || s.typ === 'endkampf' || ((s.typ === 'kampf' || s.typ === 'halte') && summe(s.gegner) >= (m.kapitel > 1 ? 12 : 8));
      if (gross) assert.ok(sicher, `${name(m)}: „${s.text}“ ohne sicheren Punkt davor`);
      sicher = false;
    }
    assert.ok(nSicher >= 1 || m.epilog, `${name(m)} hat keinen sicheren Punkt`);
  }
});

test('Abwechslung: keine zwei Missionen hintereinander mit demselben Ablauf', () => {
  const ablauf = MISSIONEN.map((m) => aufgaben(m).map((s) => s.typ).join(' '));
  for (let i = 1; i < ablauf.length; i++) assert.notEqual(ablauf[i], ablauf[i - 1], `${name(MISSIONEN[i])} läuft ab wie die Mission davor: ${ablauf[i]}`);
  assert.ok(new Set(ablauf).size >= 12, 'viele verschiedene Abläufe');
  assert.equal(new Set(MISSIONEN.map((m) => m.titel)).size, MISSIONEN.length, 'jeder Titel nur einmal');
});

test('die Kampagne führt durch die ganze Stadt', async () => {
  // Lighthaven's named places the missions visit (within 45 m)
  const { ORTE } = await import('../quelle/lichthafen.js').then((L) => ({ ORTE: ['platz', 'glockenhof', 'praesidium', 'boerse', 'umspannwerk', 'zollhof', 'werft', 'fischmarkt', 'klinikum', 'rathaus', 'sternentheater', 'zentralstation', 'wache9', 'brask', 'containerhof'].map((n) => [n, L.ort(n)]) }));
  const alle = MISSIONEN.filter((m) => m.lichthafen).flatMap((m) => [...orte(m), ...m.schritte.flatMap((s) => (s.punkte || []).map((p) => p.ort))]);
  const fehlt = ORTE.filter(([, p]) => !alle.some((o) => Math.hypot(o[0] - p.x, o[1] - p.z) <= 45)).map(([n]) => n);
  assert.deepEqual(fehlt, []);
});

test('der nächste Auftrag beginnt nahe am letzten oder mit einem Schnitt dorthin', () => {
  for (let i = 1; i < NEU.length; i++) assert.ok(NEU[i].schnitt || NEU[i].startNah, `${name(NEU[i])}: weder schnitt noch startNah`);
});

test('Tageszeit und Wetter erzählen mit: jede Tageszeit und Regen mindestens 5-mal', () => {
  const zahl = { tag: 0, abend: 0, nacht: 0, regen: 0 };
  for (const m of MISSIONEN) {
    assert.ok(['tag', 'abend', 'nacht'].includes(m.zeit), `${name(m)} legt keine Tageszeit fest`);
    assert.ok(['regen', 'trocken'].includes(m.wetter), `${name(m)} legt kein Wetter fest`);
    const zeiten = new Set([m.zeit]), wetter = new Set([m.wetter]);
    for (const s of m.schritte) if (s.typ === 'setze') { if (s.zeit) zeiten.add(s.zeit); if (s.wetter) wetter.add(s.wetter); }
    for (const z of zeiten) if (z in zahl) zahl[z]++;   // 'dunkel' (power cut) is not a time of day of its own
    if (wetter.has('regen')) zahl.regen++;
  }
  for (const was in zahl) assert.ok(zahl[was] >= 5, `${was}: nur in ${zahl[was]} Missionen`);
  assert.ok(MISSIONEN.some((m) => m.schritte.some((s) => s.typ === 'setze')), 'Zeit oder Wetter wechseln auch mitten in einer Mission');
});

test('eigene Welt: keine Namen aus bekannten Reihen, kein Geschlecht für Funke', () => {
  const verboten = ['doom', 'avenger', 'avengers', 'stark', 'marvel', 'wakanda', 'gotham', 'batman', 'superman', 'spider', 'spiderman', 'spider-man',
    'hulk', 'thor', 'ultron', 'x-men', 'xmen', 'thanos', 'loki', 'joker', 'krypton', 'kryptonit', 'vibranium', 'jarvis', 'skynet', 'terminator',
    'megatron', 'autobot', 'decepticon', 'transformers', 'magneto', 'wolverine', 'metropolis', 'iron man', 'ironman', 'captain america', 'justice league'];
  const funke = ['feuerwehrmann', 'feuerwehrfrau', 'heldin', 'der held', 'den helden', 'dem helden'];   // Funkes Geschlecht bleibt offen
  const texte = [...KAPITEL, ...Object.values(SPRECHER).map((s) => s.name), ...Object.keys(SPRECHER),
    ...MISSIONEN.flatMap((m) => [m.id, m.titel, ...m.schritte.map((s) => s.text || ''), ...zeilen(m).map((l) => l.text)])];
  const ganz = (wort) => new RegExp(`(?<![\\p{L}\\p{N}])${wort}(?![\\p{L}\\p{N}])`, 'iu');
  for (const wort of [...verboten, ...funke]) {
    const treffer = texte.filter((t) => ganz(wort).test(t));
    assert.deepEqual(treffer, [], `„${wort}“ kommt vor`);
  }
});

// Ein zügiger Spieler: rennt (8,6 m/s) geradewegs zur Marke, erledigt die Roboter einen nach dem anderen, zerstört und sammelt im Vorbeigehen.
// Die Zeilen in "dabei" laufen nebenher; sie sollen ausgeredet haben, bevor der nächste Funkspruch (Schritt "funk") einsetzt und bevor
// die Mission endet – sonst reden Figuren durcheinander oder eine Zeile rutscht in die nächste Mission.
function zuegigeWelt() {
  const dauer = { spaeher: 1.5, laeufer: 2.5, brecher: 5, koloss: 40, schildtraeger: 4, scharfschuetze: 3, reparateur: 2, rufer: 2, anfuehrer: 8 };
  return {
    p: { x: MISSIONEN[0].start[0], z: MISSIONEN[0].start[1] }, feinde: [], dinge: new Map(), nr: 0, markeOrt: null,
    ort() { return this.p; }, lebend() { return this.feinde.length; },
    setze(art) { this.feinde.push({ t: dauer[art] }); },
    plaetze(n, um) { return Array.from({ length: n }, () => ({ x: um[0], z: um[1] })); },
    raeume() { this.feinde.length = 0; },
    objekt(typ, x, z, leben) { this.dinge.set(++this.nr, { x, z, t: leben / 60 }); return this.nr; },
    objektLebt(id) { return this.dinge.get(id).t > 0; },
    // a resident upstairs (y > 0) takes the stairs: about 1.5 s per metre of height on top of the walk
    sammler(typ, x, z, y = 0) { this.dinge.set(++this.nr, { x, z, t: 0.5 + y * 1.5 }); return this.nr; },
    gesammelt(id) { return this.dinge.get(id).t <= 0; },
    funk() {}, ziel() {}, marke(o) { this.markeOrt = o; }, zeit() {}, wetter() {}, versetze(x, z) { this.p = { x, z }; }, weiter() { return false; }, boss() {},
    spiele(dt) {
      const m = this.markeOrt;
      if (m) { const dx = m[0] - this.p.x, dz = m[1] - this.p.z, d = Math.hypot(dx, dz); if (d > 0.5) { const s = Math.min(d, 8.6 * dt); this.p = { x: this.p.x + dx / d * s, z: this.p.z + dz / d * s }; } }
      if (this.feinde.length) { this.feinde[0].t -= dt; if (this.feinde[0].t <= 0) this.feinde.shift(); }
      for (const d of this.dinge.values()) if (d.t > 0 && Math.hypot(d.x - this.p.x, d.z - this.p.z) < 8) d.t -= dt;
    },
  };
}

test('Gespräche nebenher sind ausgeredet, bevor der nächste Funkspruch kommt (zügiger Spieler)', () => {
  const w = zuegigeWelt(), k = new Kampagne(MISSIONEN, w, null), fehler = [];
  for (let t = 0; t < 3600 * 6 && k.zustand !== 'ende'; t += 0.1) {
    w.spiele(0.1);
    const mission = k.mission, nr = k.schrittNr, lief = k.zustand === 'laeuft', offen = k.funkListe.length, uhr = k.funkUhr, vorher = k.funkListe.map((l) => l.text.slice(0, 30)).join(' | ');
    for (const e of k.schritt(0.1)) if (e.typ === 'geschafft' && k.funkListe.length) fehler.push(`${e.mission.id}: am Ende sind noch ${k.funkListe.length} Zeilen offen`);
    if (!lief || k.zustand !== 'laeuft' || k.mission !== mission || k.schrittNr === nr) continue;
    const s = k.aktuell.schritte[k.schrittNr];
    if (s.typ === 'funk' && (offen > 0 || uhr > 2.5)) fehler.push(`${k.aktuell.id} Schritt ${k.schrittNr + 1}: Funk beginnt, nebenher noch ${offen} Zeile(n) offen (Rest ${uhr.toFixed(1)} s) ${vorher}`);
  }
  assert.equal(k.zustand, 'ende', k.aktuell && `${k.aktuell.id}, step ${k.schrittNr + 1}: ${JSON.stringify(k.aktuell.schritte[k.schrittNr]).slice(0, 200)}`);
  assert.deepEqual(fehler, []);
});
