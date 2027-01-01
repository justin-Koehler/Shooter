// Kampagne (ohne Grafik): Missionen sind Listen von Schritten; diese Maschine arbeitet sie ab.
// Sie spricht nur über die schmale "Welt"-Schnittstelle mit dem Spiel und lässt sich so ohne Bild testen.
//
// Welt: { ort() -> {x,z}, lebend() -> Zahl, setze(art, x, z), plaetze(n, [x,z], min, max) -> [{x,z}], raeume(),
//         objekt(typ, x, z, leben) -> id, objektLebt(id), sammler(typ, x, z) -> id, gesammelt(id),
//         funk(wer, text), ziel(text), marke([x,z] | null), zeit(name), wetter(was), versetze(x, z), weiter() -> bool,
//         boss(aktiv) }
import { aufStrasse, netzAn } from './pfad.js';
import { ARTEN } from './gegner.js';
import { DAUER } from './offenwelt.js';

export const SCHRITTE = ['funk', 'geh', 'kampf', 'halte', 'zerstoere', 'sammle', 'boss', 'setze', 'warte', 'sicher', 'begleite', 'lerne', 'schleiche', 'bruch', 'hitze', 'tue', 'zug', 'szene'];
// sneaking (The Depot): guards sweep their gaze; inside a cone (reach, half angle) with a free line of sight you are seen
export const SICHT = { weit: 15, winkel: 0.42, schwenk: 0.55 };
export function wacheBlick(w, t) { return w[2] + Math.sin(t * SICHT.schwenk + (w[4] || 0)) * (w[3] === undefined ? 0.8 : w[3]); }
export function gesehen(wachen, t, p, frei = () => true) {
  for (const w of wachen) {
    const dx = p.x - w[0], dz = p.z - w[1], d = Math.hypot(dx, dz);
    if (d > SICHT.weit || d < 0.01) continue;
    const g = wacheBlick(w, t), fx = Math.sin(g), fz = Math.cos(g);
    if ((dx * fx + dz * fz) / d < Math.cos(SICHT.winkel)) continue;
    if (frei(w[0], w[1], p.x, p.z)) return w;
  }
  return null;
}
// tutorial (step 'lerne', Justin 10 Dec): what the player has to do once, and how much of it counts
//   laufen/rennen/feuer: seconds held, umsehen: radians turned, springen/zweit/kraft: one press
export const UEBUNGEN = { laufen: 1.2, umsehen: 1.2, springen: 1, rennen: 1, feuer: 0.4, zweit: 1, kraft: 1 };

// varied lines instead of the same one every time (Justin, 10 Dec: not always "Ten seconds, Jonas")
// the first line of each list is the recorded one
export const SPRUECHE = {
  leuteFort: ["They're taking someone from the monument! Ten seconds, Jonas!", 'A pair has someone by the arm – get them back!', "West side of the monument – they're walking someone off!",
    "They've got one! Stop that pair before they reach the drone!", "Someone's being led away. Move, Jonas!", 'Two of them, one civilian. You know what to do.'],
  leuteFrei: ['Got them back. Keep that circle tight.', "They're back at the monument. Good.", 'That one is safe. Eyes on the others.', 'Nice. Nobody leaves that plaza with them.'],
  leuteWeg: ["They're gone. Into a drone. I couldn't see where.", "We lost one. Don't lose another.", "Too late for that one. Stay close to the rest."],
  laeuferLeute: ["Ma'am, please come with us. You will not be harmed.", 'Sir, please follow us. This is for your safety.', 'Please remain calm. You are being relocated.'],
  laeuferOskar: ['Sir, this district is being secured.', 'Sir, you are out after curfew. Come with us.', 'Please step away from the equipment, sir.'],
  oskarWeg: ['They took him, Jonas.', "Oskar's gone. They had him too long."],
};
const spruch = (art, n) => { const l = SPRUECHE[art]; return l[n % l.length]; };
const ZEITEN = ['tag', 'abend', 'nacht', 'dunkel', 'stromlos', 'fest', 'gold'];   // fest: the lit festival night before the invasion   // stromlos: the power cut of mission 1   // dunkel: die dunkle Minute des Lichterfests (Auftrag 1)

const anzahl = (g) => Object.values(g || {}).reduce((a, b) => a + b, 0);
// f < 1: Gnade nach drei Toden – weniger Roboter, aber immer mindestens einer je Art
const liste = (g, f = 1) => { const q = []; for (const art in g) { const n = g[art] > 0 ? Math.max(1, Math.round(g[art] * f)) : 0; for (let k = 0; k < n; k++) q.push(art); } return q; };
// the same list, the kinds taking turns: every group is mixed
const gemischt = (l) => { const t = {}; for (const a of l) (t[a] || (t[a] = [])).push(a); const T = Object.values(t), q = []; while (q.length < l.length) for (const x of T) if (x.length) q.push(x.shift()); return q; };
const RAST = new Set(['kampf', 'halte', 'zerstoere', 'begleite', 'bruch', 'tue']);   // STORY: a checkpoint after each of these
export const lesezeit = (text) => Math.max(2.4, 1.2 + text.length * 0.06);

// Prüft die Missionsdaten; liefert eine Liste von Fehlern (leer = alles in Ordnung).
export function pruefe(missionen, sprecher) {
  const f = [], ids = new Set();
  let nurForm = false;   // Aufträge in Lichthafen-Metern lassen sich ohne dessen Straßennetz nur auf die Form prüfen
  // [x, z] on a street, or [x, z, y, name] inside a building (checked against the building in tests/innen.test.mjs)
  const ort = (o, wo) => { if (Array.isArray(o) && o.length >= 3 && o.slice(0, 3).every(Number.isFinite)) return; if (!Array.isArray(o) || o.length !== 2 || (!nurForm && !aufStrasse(o[0], o[1]))) f.push(`${wo}: Ort ${JSON.stringify(o)} liegt nicht auf einer Straße im Spielfeld`); };
  const funk = (l, wo) => {
    if (!sprecher[l.wer]) f.push(`${wo}: unbekannter Sprecher "${l.wer}"`);
    if (typeof l.text !== 'string' || l.text.length < 3 || l.text.length > 170) f.push(`${wo}: Funkspruch fehlt oder ist länger als 170 Zeichen`);
  };
  const gegner = (g, wo, max, boss) => {
    for (const art in g || {}) {
      if (!ARTEN[art]) f.push(`${wo}: unbekannter Roboter "${art}"`);
      if (art === 'koloss' && !boss) f.push(`${wo}: ein Koloss gehört in einen boss-Schritt`);
      if (!Number.isInteger(g[art]) || g[art] < 1) f.push(`${wo}: Anzahl von ${art} muss eine ganze Zahl ab 1 sein`);
    }
    if (anzahl(g) > max) f.push(`${wo}: mehr als ${max} Roboter`);
  };
  let kapitel = 1;
  missionen.forEach((m, mi) => {
    const wo = `Mission ${mi + 1} (${m.id})`;
    if (!m.id || ids.has(m.id)) f.push(`${wo}: Kennung fehlt oder ist doppelt`);
    ids.add(m.id);
    if (!m.titel || m.titel.length > 40) f.push(`${wo}: Titel fehlt oder ist länger als 40 Zeichen`);
    if (!Number.isInteger(m.kapitel) || m.kapitel < kapitel || m.kapitel > kapitel + 1) f.push(`${wo}: Kapitel müssen aufsteigen (ohne Lücke)`);
    kapitel = m.kapitel || kapitel;
    nurForm = (!!m.lichthafen && !netzAn()) || !!m.stadt;   // stadt: another map with its own check (tests/lockdown.test.mjs)
    if (!m.innen) ort(m.start, wo + ' Start');   // a mission that starts inside a building (innen) starts off the street
    if (!Array.isArray(m.schritte) || m.schritte.length < 4) { f.push(`${wo}: mindestens vier Schritte`); return; }
    let kampf = 0;
    m.schritte.forEach((s, si) => {
      const w = `${wo} Schritt ${si + 1} (${s.typ})`;
      if (!SCHRITTE.includes(s.typ)) { f.push(`${w}: unbekannte Art`); return; }
      for (const l of s.dabei || []) funk(l, w + ' dabei');
      if (s.typ === 'funk') funk(s, w);
      if (['geh', 'kampf', 'halte', 'boss'].includes(s.typ)) ort(s.ort, w);
      if (s.typ === 'begleite') {
        ort(s.von, w + ' von'); ort(s.ort, w);
        if (!sprecher[s.wer]) f.push(`${w}: unbekannter Begleiter "${s.wer}"`);
        const u = s.unterwegs;
        if (u) { if (!(u.alle >= 20) || !(u.start >= 1) || !(u.mehr >= 0) || !Array.isArray(u.gegner) || !u.gegner.length) f.push(`${w}: unterwegs braucht alle (ab 20 m), start, mehr und gegner`); else for (const a of u.gegner) if (!ARTEN[a] || a === 'koloss') f.push(`${w}: unbekannter Roboter "${a}"`); }
        kampf++;
      }
      if (s.typ === 'schleiche') { ort(s.ort, w); if (!Array.isArray(s.wachen) || !s.wachen.length) f.push(`${w}: schleiche braucht wachen`); kampf++; }
      if (['geh', 'kampf', 'halte', 'zerstoere', 'sammle', 'boss', 'begleite', 'lerne', 'schleiche', 'bruch', 'hitze', 'tue'].includes(s.typ) && (!s.text || s.text.length > 70)) f.push(`${w}: Auftragstext fehlt oder ist länger als 70 Zeichen`);
      if (s.typ === 'lerne' && !UEBUNGEN[s.was]) f.push(`${w}: was muss eines von ${Object.keys(UEBUNGEN).join(', ')} sein`);
      if (s.ziel !== undefined && (typeof s.ziel !== 'string' || s.ziel.length > 70)) f.push(`${w}: ziel ist ein Text bis 70 Zeichen`);
      if (s.typ === 'kampf' && s.dunkel) { const k = s.dunkel; if (!(k.sekunden > 0 && k.sekunden <= 90)) f.push(`${w}: dunkel.sekunden zwischen 0 und 90`); if (k.zeigt) gegner(k.zeigt, w, 16, true); if (k.danach && !ZEITEN.includes(k.danach)) f.push(`${w}: dunkel.danach unbekannt`); for (const l of k.funk || []) funk(l, w); }
      if (s.typ === 'kampf') { gegner(s.gegner, w, 16, false); if (!anzahl(s.gegner)) f.push(`${w}: keine Roboter`); kampf++; }
      if (s.typ === 'halte') for (const p of s.phasen || []) { if (!(p.bei > 0 && p.bei < s.sekunden)) f.push(`${w}: phasen.bei liegt nicht in der Haltezeit`); for (const e of p.ereignis || []) if (!e.was) f.push(`${w}: phasen.ereignis ohne was`); }
      if (s.typ === 'halte') { gegner(s.gegner, w, 40, false); if (!(s.sekunden >= 20 && s.sekunden <= 150)) f.push(`${w}: sekunden zwischen 20 und 150`); kampf++; }
      if (s.typ === 'boss') { gegner(s.begleit, w, 10, false); if (!['koloss', 'goliath'].includes(s.art)) f.push(`${w}: art muss "koloss" oder "goliath" sein`); kampf++; }
      if (s.typ === 'bruch') { ort(s.ort, w); if (typeof s.art !== 'string') f.push(`${w}: bruch braucht art`); }
      if (s.typ === 'tue') { if (!Array.isArray(s.orte) || !s.orte.length || s.orte.length > 8) f.push(`${w}: tue braucht ein bis acht orte`); else for (const o of s.orte) { ort([o[1], o[2]], w); if (!(o[0] in DAUER)) f.push(`${w}: unbekannter Handgriff "${o[0]}"`); } kampf++; }   // [what, x, z, prompt?] (offenwelt.js)
      if (s.typ === 'szene') kampf++;
      if (s.typ === 'hitze') { ort(s.ort, w); if (!(s.ab > 0 && s.ab < 10)) f.push(`${w}: hitze braucht ab zwischen 0 und 10`); }
      if (s.typ === 'zerstoere' || s.typ === 'sammle') {
        if (!Array.isArray(s.orte) || s.orte.length < 1 || s.orte.length > 6) f.push(`${w}: ein bis sechs Orte`);
        else s.orte.forEach((o) => ort(o, w));
        if (s.typ === 'zerstoere') { gegner(s.wachen, w, 4, false); if (!['stoersender', 'sendemast', 'kapsel', 'puppe', 'stahltuer'].includes(s.was)) f.push(`${w}: was muss stoersender, sendemast, kapsel oder puppe sein`); }
        else if (!['zelle', 'bewohner', 'kater', 'kern', 'axt', 'akte', 'kaffee'].includes(s.was)) f.push(`${w}: was muss "zelle", "bewohner", "kater", "kern", "axt", "akte" oder "kaffee" sein`);
        kampf++;
      }
      if (s.typ === 'funk' && s.zeit && !ZEITEN.includes(s.zeit)) f.push(`${w}: unbekannte Tageszeit`);
      if (s.typ === 'setze') { if (s.zeit && !ZEITEN.includes(s.zeit)) f.push(`${w}: unbekannte Tageszeit`); if (s.wetter && !['regen', 'trocken'].includes(s.wetter)) f.push(`${w}: wetter ist regen oder trocken`); }
      if (s.typ === 'warte' && !(s.sekunden > 0 && s.sekunden <= (s.bis ? 60 : 20))) f.push(`${w}: sekunden zwischen 0 und 20 (mit bis: 60)`);
      if (s.typ === 'warte' && s.bis && s.bis !== 'nah') f.push(`${w}: bis ist 'nah'`);
    });
    if (!kampf) f.push(`${wo}: keine Aufgabe (Kampf, Verteidigen, Zerstören, Sammeln oder Endgegner)`);
    const letzter = m.schritte[m.schritte.length - 1];
    if (letzter.typ !== 'funk') f.push(`${wo}: der letzte Schritt soll ein Funkspruch sein (Abschluss)`);
  });
  return f;
}

// The step a saved checkpoint resumes from. A save from before steps were added may point at a step that is none:
// then the last 'sicher' before it counts.
export function sicherSchritt(schritte, nr) {
  let n = Math.min(nr, schritte.length - 1);
  if (RAST.has(schritte[n]?.typ)) return n;
  while (n > 0 && schritte[n].typ !== 'sicher') n--;
  return n;
}

export class Kampagne {
  // stand = { mission: Index der nächsten Mission } (aus dem Speicher)
  constructor(missionen, welt, stand) {
    this.M = missionen; this.w = welt;
    this.mission = Math.min(stand && stand.mission || 0, missionen.length);
    this.zustand = this.mission >= missionen.length ? 'ende' : 'frei';
    this.schrittNr = 0; this.s = null; this.sicherNr = 0; this.sicherOrt = null; this.schnittUhr = null;
    this.funkListe = []; this.funkUhr = 0;
    this.ereignis = []; this.dinge = {};   // named things of the mission (bauen): name -> id
    this.stand = stand || {};
    if (this.zustand === 'frei') this._lade();
  }

  get aktuell() { return this.M[this.mission] || null; }
  get anteil() { return this.zustand === 'laeuft' && this.aktuell ? this.schrittNr / this.aktuell.schritte.length : null; }   // share done, for the HUD

  _lade() {
    const m = this.aktuell;
    this.w.marke(m.start); this.freiUhr = 4;
    this.w.ziel(`Next mission: ${m.titel}`);
  }

  _beginne(nr) {
    const m = this.aktuell, w = this.w;
    this.schrittNr = nr;
    if (nr >= m.schritte.length) {
      this.ereignis.push({ typ: 'geschafft', mission: m, nr: this.mission });
      this.mission++; w.boss(false); w.marke(null);
      if (this.mission >= this.M.length) { this.zustand = 'ende'; this.ereignis.push({ typ: 'ende' }); w.ziel(m.schluss || (this.M.every((x) => x.kapitel === 1) ? 'End of Chapter 1 – to be continued.' : 'The city is free.')); }
      else { this.zustand = 'frei'; this._lade(); if (this.aktuell.schnitt) this.schnittUhr = 6; }   // schnitt: cut to the next start once banner and stars are read
      this.ereignis.push({ typ: 'speichern', stand: { mission: this.mission } });
      return;
    }
    const d = m.schritte[nr], vorher = this.s && this.s.d;
    // key prompt (tutorial): shown while its step runs, ticked off when the step is done
    if (w.taste) { if (d.taste) w.taste(d.taste.k ? [d.taste] : d.taste); else if (vorher && vorher.taste) w.taste(null, true); }
    const s = this.s = { d, uhr: 0, offen: [], ids: [], gesetzt: 0, spawnUhr: 0 };
    this._stelle(d);
    if (w.brand) for (const b of d.brand || []) w.brand(...b);   // [x, z, radius]: burns, but hurts nobody
    if (w.lehre) w.lehre(d.lehre || null);
    if (w.schuetzlinge) w.schuetzlinge([]);   // the robots' second target (taktik.js) is set again by the step that has one
    // Funk läuft als eine Schlange: erst die Zeile des Schritts, dann das Gespräch nebenher – nichts überholt etwas.
    if (d.typ === 'funk') this.funkListe.push({ wer: d.wer, text: d.text, schritt: s });
    // a line with "bei" waits on a hold until only that many seconds are left (the talk is spread over the hold)
    for (const l of d.dabei || []) if (l.bei !== undefined && d.typ === 'halte') (s.spaeter || (s.spaeter = [])).push(l); else this.funkListe.push(l);
    if (s.spaeter) s.spaeter.sort((a, b) => b.bei - a.bei);
    if (d.text && d.typ !== 'funk') w.ziel(d.typ === 'lerne' && !d.taste ? ((w.lerneText && w.lerneText(d.was)) || d.text) : d.text);
    else if (d.ziel) w.ziel(d.ziel);   // a radio line or a wait may say what to do meanwhile (clear goals, Justin 10 Dec)
    if (w.ereignis) for (const e of d.ereignis || []) w.ereignis(e);   // story events (ereignisse.js)
    if (d.waffen && w.waffen) w.waffen(d.waffen);   // the weapons the story allows from this step on (prologue)
    if (d.typ === 'funk') { s.gesagt = false; if (d.ort) w.marke(d.ort); if (d.zeit) { w.zeit(d.zeit); this.licht = d.zeit; } }   // a radio line may change the light too
    else if (d.typ === 'geh' || d.typ === 'bruch' || d.typ === 'hitze') w.marke(d.ort);
    else if (d.typ === 'kampf') {
      w.marke(d.ort); s.offen = this._liste(d.gegner);
      for (const a of d.aufstellung || []) { w.setze(a[0], a[1], a[2], { wache: true }); s.gesetzt++; }   // hand-placed ones, they wait for you
      if (d.vorhanden) { if (!d.gegner) s.offen = []; s.gesetzt = Math.max(1, w.lebend()); }   // the robots are already there (an event turned them)
      if (d.dunkel) { s.dunkel = d.dunkel.sekunden; s.vorher = this.licht; w.zeit('dunkel'); this.licht = 'dunkel'; }   // Bibel, Auftrag 1: der erste Kampf ohne Licht
    }
    else if (d.typ === 'tue') { w.griffe(d.orte, d.nach); w.marke([d.orte[0][1], d.orte[0][2]]); }   // things to do with a held key: fires, people, rubble
    else if (d.typ === 'halte') {
      w.marke(d.ort); s.offen = this._liste(d.gegner); if (d.gruppe) s.offen = gemischt(s.offen); s.uhr = d.sekunden; s.takt = d.takt || d.sekunden * 0.8 / Math.max(1, Math.ceil(s.offen.length / 3));
      // schutz: civilians at the marker – the Legion never shoots them, a Walker pair leads one away; the player has
      // frist seconds to stop the pair, or that person is gone. If all are gone, back to the last safe point
      if (d.schutz) {
        // the crowd at the marker is a target of its own: some robots go for it
        s.schutz = { wer: 'leute', x: d.ort[0], y: 0, z: d.ort[1], r: (d.schutz.r || 5.5) * 0.6, h: 1.7, schutz: true, vx: 0, vz: 0 };
        if (w.schuetzlinge) w.schuetzlinge([s.schutz]);
      }
      if (d.schutz) { s.leute = d.schutz.n; s.leuteUhr = 0; s.fort = null; s.weg = new Set(); if (w.ereignis) w.ereignis({ was: 'leute', ort: d.ort, n: d.schutz.n, r: d.schutz.r || 5.5 }); }
    }
    else if (d.typ === 'boss' && d.art === 'goliath') { w.marke(d.ort); s.offen = liste(d.begleit); w.boss(true, d); w.setze('goliath', d.post[0], d.post[1]); s.gesetzt = 1; }
    else if (d.typ === 'boss') { w.marke(d.ort); s.offen = ['koloss', ...liste(d.begleit)]; w.boss(true, d); }
    else if (d.typ === 'begleite') {
      // someone walks with you: { wer, von, ort, tempo, frist, unterwegs: { alle (m), start, mehr, gegner: [arten] }, kaesten }
      s.tech = { x: d.von[0], z: d.von[1], gier: 0 }; s.weg = 0; s.welle = 0; s.markeUhr = 0;
      s.gefangen = null; s.ruhe = 0; s.kaesten = []; s.kastenNr = 0; s.kasten = null; s.rufUhr = 3; s.gerufen = new Set(); s.befreit = 0; s.abgefuehrt = 0;
      s.naechste = d.unterwegs ? d.unterwegs.alle : Infinity;
      w.marke([s.tech.x, s.tech.z]);
      if (w.begleiter) w.begleiter({ wer: d.wer, x: s.tech.x, z: s.tech.z, gier: 0, laeuft: false, duckt: false, frist: null });
    }
    else if (d.typ === 'zerstoere') {
      w.marke(d.orte[0]);
      if (d.name) s.ids.push(this.dinge[d.name]);   // it has been standing there since an earlier step
      else for (const o of d.orte) { s.ids.push(w.objekt(d.was, o[0], o[1], d.leben || 160)); const p = w.plaetze(anzahl(d.wachen), o, 4, 12), q = liste(d.wachen); q.forEach((art, k) => { if (p[k]) w.setze(art, p[k].x, p[k].z, { wache: true }); }); }
    } else if (d.typ === 'sammle') { w.marke(d.orte[0]); for (const o of d.orte) s.ids.push(w.sammler(d.was, o[0], o[1], o[2] || 0, o[3], o[4])); }   // o: [x, z, y, name, line]
    else if (d.typ === 'setze') { if (d.frei && w.frei) for (const f of [].concat(d.frei)) w.frei(f); if (d.zeit) { w.zeit(d.zeit); this.licht = d.zeit; } if (d.wetter) w.wetter(d.wetter); if (d.schirme && w.schirme) w.schirme(d.schirme); }
    else if (d.typ === 'warte') s.uhr = d.sekunden;
    else if (d.typ === 'schleiche') { w.marke(d.ort); s.t = 0; if (w.ereignis) w.ereignis({ was: 'wachen', liste: d.wachen }); }
    else if (d.typ === 'lerne') { s.uhr = d.sekunden || 20; s.ab = w.uebung ? w.uebung(d.was) : null; if (d.ort) w.marke(d.ort); }
    else if (d.typ === 'sicher') this._sichere(nr);
    else if (d.typ === 'szene') { if (d.ort) w.marke(d.ort); if (w.szeneAn) w.szeneAn(d, s); }   // the game plays it (station9spiel.js)
    else if (d.typ === 'zug') { w.marke(null); if (w.ereignis) w.ereignis({ was: 'zugkampf' }); }
  }

  // The stage a step sets: things (bauen: [name, kind, x, z, life]) and own people who stand there in peace (stehen: [kind, x, z, look])
  _stelle(d) {
    for (const b of d.bauen || []) this.dinge[b[0]] = this.w.objekt(b[1], b[2], b[3], b[4]);
    for (const a of d.stehen || []) this.w.setze(a[0], a[1], a[2], { friedlich: true, gier: a[3] });
  }
  // everything that has to stand there when step nr begins anew (after a fall or from a saved game)
  _szene(nr) {
    const vor = this.aktuell.schritte.slice(0, nr), weg = new Set(), nach = vor.map((d) => d.danach).filter(Boolean);
    for (const d of vor) if (d.typ === 'zerstoere' && d.name) weg.add(d.name);
    for (const n of nach) for (const x of n.oeffnet || []) weg.add(x);
    const krieg = nach.some((n) => n.feindlich);
    this.dinge = {};
    const bewaffnet = vor.findLast((d) => d.waffen);   // what the story allowed at that point
    if (bewaffnet && this.w.waffen) this.w.waffen(bewaffnet.waffen);
    for (const d of vor) this._stelle({ bauen: (d.bauen || []).filter((b) => !weg.has(b[0])), stehen: krieg ? [] : d.stehen });
  }
  // what opening a named thing sets off: doors that open with it, own people who turn, the power that awakens
  _danach(n) {
    const w = this.w;
    for (const x of n.oeffnet || []) if (w.entferne) w.entferne(this.dinge[x]);
    if (n.feindlich && w.feindlich) w.feindlich();
    if (n.erwacht && w.erwache) w.erwache();
  }

  _sichere(nr) { this.sicherNr = nr; this.sicherLicht = this.licht; this.tode = 0; const p = this.w.ort(); this.sicherOrt = p.y < -1 ? [p.x, p.z, p.y] : [p.x, p.z]; this.ereignis.push({ typ: 'gesichert' }); }
  // no revivals left (GODSLAYER): the whole mission again
  vonVorn() { this.sicherNr = 0; this.sicherOrt = null; this.gescheitert(); }
  // Der Held ist gefallen: zurück zum letzten sicheren Punkt der Mission.
  gescheitert() {
    if (this.zustand !== 'laeuft') return;
    const m = this.aktuell, w = this.w;
    w.raeume(); w.boss(false);
    this.funkListe.length = 0;
    const o = this.sicherOrt || m.start;
    w.versetze(o[0], o[1], undefined, o[2]);   // o[2]: a safe point below ground
    // das Licht, das am sicheren Punkt galt – wer nach der dunklen Minute fällt, steht nicht wieder im Dunkeln
    this.licht = this.sicherOrt ? this.sicherLicht : (m.licht || m.zeit);
    if (this.licht) w.zeit(this.licht);
    // Bibel: wer dreimal an derselben Stelle fällt, bekommt einen Tipp vom Partner
    this.tode = (this.tode || 0) + 1;
    if (this.tode === 3) { const n = this.sicherOrt ? this.sicherNr + 1 : 0; this.funkListe.push({ wer: m.tipper || 'mara', text: (m.schritte.slice(n).find((x) => x.tipp) || {}).tipp || "Third time here, Jonas. Don't stand in their line – roll, use the cover, let them come to you." }); }
    const neu = this.sicherOrt ? this.sicherNr + 1 : 0;
    this._szene(neu);
    this._beginne(neu);   // nach dem sicheren Punkt weiter, sonst von vorn
  }

  // Mission abbrechen (zurück ins freie Spiel).
  abbrechen() {
    if (this.zustand !== 'laeuft') return;
    this.w.raeume(); this.w.boss(false); this.funkListe.length = 0;
    if (this.licht === 'dunkel' || this.licht === 'stromlos') { this.licht = this.aktuell.zeit || 'abend'; this.w.zeit(this.licht); }   // nie im Dunkeln zurücklassen
    this.zustand = 'frei'; this.schnittUhr = null; this._lade();
  }

  // Die dunkle Minute endet: das Licht kehrt zurück, und man sieht, wie viele es sind.
  _lichtAn(s, d) {
    const w = this.w, k = d.dunkel;
    s.dunkel = undefined;
    this.licht = k.danach || s.vorher || 'nacht';
    w.zeit(this.licht);
    this.ereignis.push({ typ: 'lichtAn' });
    for (const l of k.funk || []) this.funkListe.push(l);
    if (k.zeigt) {
      const q = this._liste(k.zeigt);
      if (w.landen) { const p = w.plaetze(Math.ceil(q.length / 4), d.ort, 16, 40); for (let i = 0; i < q.length; i += 4) { const o = p[i / 4] || p[0]; if (o) { const fr = q.slice(i, i + 4); w.landen(o.x, o.z, fr); s.gesetzt += fr.length; } } }
      else { const p = w.plaetze(q.length, d.ort, 16, 40); q.forEach((art, i) => { if (p[i]) { w.setze(art, p[i].x, p[i].z); s.gesetzt++; } }); }
    }
  }

  _milde() { return this.w.milde ? this.w.milde() : 1; }
  _liste(g) { const L = liste(g, this._milde()); return this.w.besetze ? this.w.besetze(L) : L; }   // difficulty: other squads

  // how often a kind of line was said in this campaign run (the next one is a different line)
  zaehle(art) { const z = this._spruchZahl || (this._spruchZahl = {}); return (z[art] = (z[art] === undefined ? -1 : z[art]) + 1); }

  // One frame of an escort. He walks along the streets while you are with him and no robot is close; robots right next
  // to him hurt him; every few dozen metres a drone drops a group near him, each group bigger than the last.
  // Returns true when he fell (the mission went back to the safe point).
  // Escort after the bible (chapter 1, mission 2): the companion is no burden. He has no life bar and cannot die,
  // the Legion never shoots at him. Instead: a pair of Walkers that reaches him takes him politely in their middle,
  // and the player has 'frist' seconds to get him back (kill or drive off the escort). He helps: at switch boxes along
  // the way (a pair appears with every drop) the player chooses one by standing at it, and Oskar switches it –
  // a row of street lamps that blinds Scouts, or a traffic light that turns red and halts the Walkers.
  // And he calls out robots: "Up high, left!"
  _begleite(s, d, hier, dt) {
    const w = this.w, t = s.tech, ziel = { x: d.ort[0], z: d.ort[1] };
    const rest = Math.hypot(t.x - ziel.x, t.z - ziel.z);
    const mit = Math.hypot(hier.x - t.x, hier.z - t.z) < (d.nah || 16);
    const gefahr = w.nahe ? w.nahe(t.x, t.z, 9) : 0;
    let laeuft = false, arbeitet = false;
    const geh = (n, tempo) => {
      const dx = n.x - t.x, dz = n.z - t.z, l = Math.hypot(dx, dz);
      if (l < 0.05) return true;
      const v = Math.min(l, tempo * dt); t.x += dx / l * v; t.z += dz / l * v; t.gier = Math.atan2(dx, dz); laeuft = true;
      return v;
    };
    s.ruhe = Math.max(0, (s.ruhe || 0) - dt);
    // the Legion's second target (taktik.js): a Walker pair comes to take him – never to shoot him
    if (!s.schutz) { s.schutz = { wer: d.wer, x: t.x, y: 0, z: t.z, r: 0.45, h: 1.8, schutz: true, abfuehren: true, vx: 0, vz: 0 }; if (w.schuetzlinge) w.schuetzlinge([s.schutz]); }
    const G = s.gefangen;
    if (G) {
      // taken: the escort walks him to a pickup point; the player has G.frist seconds
      G.frist -= dt;
      geh((w.weg && w.weg(t, G.ziel)) || G.ziel, 1.4);
      if ((w.nahe ? w.nahe(t.x, t.z, 3.2) : 0) === 0) {
        s.gefangen = null; s.ruhe = 4; s.schutz.gefangen = false;
        w.funk('oskar', (d.frei || ['Thank you. My knees thank you too.'])[s.befreit++ % (d.frei || [1]).length], 'jetzt');
        this.ereignis.push({ typ: 'befreit' });
      } else if (G.frist <= 0) {
        w.funk('mara', d.weg || spruch('oskarWeg', this.zaehle('oskarWeg')), 'jetzt');
        if (w.begleiter) w.begleiter(null);
        this.gescheitert(); return true;
      }
    } else {
      const dran = w.nahe ? w.nahe(t.x, t.z, 2.2) : 0;
      if (dran >= 2 && !(s.ruhe > 0)) {
        // a pair of Walkers has him: politely, in their middle
        const p = (w.plaetze && w.plaetze(1, [t.x, t.z], 22, 34)[0]) || { x: t.x + 25, z: t.z };
        s.gefangen = { frist: d.frist || 10, ziel: { x: p.x, z: p.z } }; s.schutz.gefangen = true; s.kasten = null;
        w.funk('laeufer', spruch('laeuferOskar', this.zaehle('laeuferOskar')), 'jetzt');
        if (s.abgefuehrt++ === 0) s.spaeter = { wer: 'oskar', text: d.abgefuehrt || "I'm sixty-one. I've been escorted out of better places.", t: 2.5 };
        this.ereignis.push({ typ: 'abgefuehrt' });
      } else if (s.kasten) {
        // sent to a switch box
        const k = s.kasten;
        if (geh(k, (d.tempo || 3.2) * 1.2) === true || Math.hypot(k.x - t.x, k.z - t.z) < 1.1) {
          laeuft = false; arbeitet = true; k.uhr -= dt;
          if (k.uhr <= 0) {
            k.an = true; s.kasten = null;
            for (const o of s.kaesten) if (o.paar === k.paar && o !== k && !o.an) { o.weg = true; if (w.ereignis) w.ereignis({ was: 'kasten', id: o.id, zustand: 'weg' }); }
            if (w.ereignis) w.ereignis({ was: 'kasten', id: k.id, zustand: 'an', art: k.art, x: k.x, z: k.z, gier: t.gier });
            if (w.wirke) w.wirke(k.art, k.x, k.z);
            w.funk('oskar', k.art === 'licht' ? "Lights on. Let's see them measure anything now." : 'Red light. They actually stop for those.', 'jetzt');
          }
        }
      } else {
        // a box the player stands at: Oskar goes there
        const k = (s.kaesten || []).find((o) => !o.an && !o.weg && Math.hypot(hier.x - o.x, hier.z - o.z) < (d.kastenNah || 2.5));
        if (k) { s.kasten = k; k.uhr = 1.6; }
        else if (mit && !gefahr && rest > 0.05) { const v = geh((w.weg && w.weg(t, ziel)) || ziel, d.tempo || 3.2); if (v !== true) s.weg += v; }
      }
    }
    if (s.spaeter && (s.spaeter.t -= dt) <= 0) { w.funk(s.spaeter.wer, s.spaeter.text); s.spaeter = null; }
    // he knows every street: calls out robots relative to where the player looks
    s.rufUhr -= dt;
    if (s.rufUhr <= 0 && w.naechsterGegner && w.richtung) {
      s.rufUhr = 0.5;
      const g = w.naechsterGegner(t.x, t.z, 38, s.gerufen);
      if (g) {
        s.gerufen.add(g.nr); s.rufUhr = 6;
        const r = w.richtung(), vx = g.x - hier.x, vz = g.z - hier.z;
        const a = Math.atan2(r.x * vz - r.z * vx, r.x * vx + r.z * vz);   // > 0: to the right of the look direction
        const seite = Math.abs(a) < 0.6 ? 'ahead' : Math.abs(a) > 2.3 ? 'behind you' : a > 0 ? 'right' : 'left';
        const text = g.flug ? `Up high, ${seite === 'behind you' ? 'behind you' : seite}!` : seite === 'behind you' ? 'Behind you!' : seite === 'ahead' ? 'Straight ahead!' : `${seite[0].toUpperCase()}${seite.slice(1)}, on the street!`;
        w.funk('oskar', text, 'jetzt');   // a callout is now or never
      }
    }
    const u = d.unterwegs;
    if (u && s.weg >= s.naechste) {
      s.naechste += u.alle;
      const n = Math.round(u.start + s.welle * u.mehr), fr = [];
      for (let i = 0; i < n; i++) fr.push(u.gegner[(s.welle + i) % u.gegner.length]);
      s.welle++;
      const p = w.plaetze(1, [t.x, t.z], 16, 32)[0];
      if (p && w.landen) w.landen(p.x, p.z, fr);
      // and a pair of switch boxes right where he is: the player picks one
      if (d.kaesten !== false && w.plaetze) {
        const q = w.plaetze(2, [t.x, t.z], 3, 8);
        ['licht', 'ampel'].forEach((art, i) => {
          if (!q[i]) return;
          const k = { id: ++s.kastenNr, paar: s.welle, art, x: q[i].x, z: q[i].z, an: false, weg: false };
          s.kaesten.push(k);
          if (w.ereignis) w.ereignis({ was: 'kasten', id: k.id, zustand: 'aus', art, x: k.x, z: k.z });
        });
      }
    }
    s.markeUhr -= dt;
    if (s.markeUhr <= 0) {
      s.markeUhr = 0.5; w.marke([Math.round(t.x * 10) / 10, Math.round(t.z * 10) / 10]);
      const frei = (s.kaesten || []).some((o) => !o.an && !o.weg);
      const zustand = s.gefangen ? ` – they're taking him! ${Math.max(0, Math.ceil(s.gefangen.frist))} s` : s.kasten ? ' – Oskar is at the box' : gefahr ? ' – robots at him!' : !mit ? ' – he waits for you' : frei ? ' – stand at a box to send him' : '';
      w.ziel(`${d.text} – ${Math.round(rest)} m${zustand}`);
    }
    if (w.begleiter) w.begleiter({ wer: d.wer, x: t.x, z: t.z, gier: t.gier, laeuft, duckt: !!gefahr && !s.gefangen, arbeitet, frist: s.gefangen ? Math.max(0, s.gefangen.frist / (d.frist || 10)) : null });
    s.schutz.x = t.x; s.schutz.z = t.z; s.schutz.hx = Math.sin(t.gier || 0); s.schutz.hz = Math.cos(t.gier || 0);
    s.schutz.ruhe = s.ruhe > 0;
    return false;
  }

  // the crowd at the monument (bible: the Legion takes people, it never shoots them). Returns true if all are gone.
  _leute(s, d, dt) {
    const w = this.w, n = d.schutz.n, r = d.schutz.r || 5.5, f = s.fort;
    if (s.spaeter && (s.spaeter.t -= dt) <= 0) { w.funk(s.spaeter.wer, s.spaeter.text); s.spaeter = null; }
    if (f) {
      // one of them is being led away: walking with the pair, the player has frist seconds
      f.t += dt; f.frist -= dt;
      const l = Math.hypot(f.ziel.x - f.von.x, f.ziel.z - f.von.z) || 1, a = Math.min(1, f.t * 1.4 / l);
      f.p.x = f.von.x + (f.ziel.x - f.von.x) * a; f.p.z = f.von.z + (f.ziel.z - f.von.z) * a; f.p.gefangen = f.t > 1.5;
      if (f.t > 2 && w.nahe(f.p.x, f.p.z, 3.2) === 0) {
        s.fort = null; if (w.schuetzlinge) w.schuetzlinge([s.schutz]);
        if (w.ereignis) w.ereignis({ was: 'leuteFrei', i: f.i });
        w.funk('mara', spruch('leuteFrei', this.zaehle('leuteFrei')), 'jetzt');
      } else if (f.frist <= 0) {
        s.fort = null; s.weg.add(f.i); s.leute--; if (w.schuetzlinge) w.schuetzlinge([s.schutz]);
        if (w.ereignis) w.ereignis({ was: 'leuteWeg', i: f.i });
        this.ereignis.push({ typ: 'leuteWeg', rest: s.leute });
        w.funk('mara', spruch('leuteWeg', this.zaehle('leuteWeg')), 'jetzt');
        if (s.leute <= 0) { this.gescheitert(); return true; }
      }
      return false;
    }
    // a pair at the crowd for a few seconds: they pick one and lead them away
    const dran = w.nahe(d.ort[0], d.ort[1], r + 3.5);
    s.leuteUhr = dran >= 2 ? s.leuteUhr + dt : Math.max(0, s.leuteUhr - dt);
    if (s.leuteUhr < (d.schutz.takt || 4)) return false;
    s.leuteUhr = 0;
    let i = 0; while (s.weg.has(i) && i < n) i++;
    const a = i / n * Math.PI * 2 + 0.3, von = { x: d.ort[0] + Math.cos(a) * r, z: d.ort[1] + Math.sin(a) * r };
    const ziel = { x: d.ort[0] + Math.cos(a) * (r + 26), z: d.ort[1] + Math.sin(a) * (r + 26) };
    const p = { wer: 'mensch', x: von.x, y: 0, z: von.z, r: 0.45, h: 1.8, schutz: true, abfuehren: true, gefangen: false, vx: 0, vz: 0, hx: Math.cos(a), hz: Math.sin(a) };
    s.fort = { i, von, ziel, p, t: 0, frist: d.schutz.frist || 10 };
    if (w.schuetzlinge) w.schuetzlinge([s.schutz, p]);
    if (w.ereignis) w.ereignis({ was: 'leuteFort', i, ziel: [ziel.x, ziel.z], tempo: 1.4 });
    w.funk('laeufer', spruch('laeuferLeute', this.zaehle('laeuferLeute')), 'jetzt');
    s.spaeter = { wer: 'mara', text: spruch('leuteFort', this.zaehle('leuteFort')), t: 2 };
    this.ereignis.push({ typ: 'leuteFort' });
    return false;
  }

  _nachschub(s, um, max, min, weit, landen = false) {
    const w = this.w, frei = max - w.lebend();
    if (!s.offen.length || frei <= 0) return;
    // robots never just appear: a transport drone brings each group and drops it (the Colossus comes down by itself)
    if (w.landen) {
      const i = s.offen.indexOf('koloss');
      if (i >= 0) { const q = w.plaetze(1, um, min, weit)[0]; if (q) { s.offen.splice(i, 1); w.setze('koloss', q.x, q.z); s.gesetzt++; } return; }
      if (!landen && s.d.zuFuss) { for (const p of w.plaetze(Math.min(s.d.gruppe || 1, frei, s.offen.length), um, s.d.zuFuss[0], s.d.zuFuss[1])) { w.setze(s.offen.shift(), p.x, p.z, s.d.ruestung && !s.gesetzt ? { ruestung: s.d.ruestung } : undefined); s.gesetzt++; } return; }   // on foot from close by (the prologue's site robots); ruestung armours the first one only (the big one)
      const n = Math.min(frei, landen ? 5 : 4, s.offen.length), p = w.plaetze(1, um, min, weit);
      if (p.length) { const fr = s.offen.splice(0, n); w.landen(p[0].x, p[0].z, fr); s.gesetzt += fr.length; }
      return;
    }
    const n = Math.min(frei, 3, s.offen.length), p = w.plaetze(n, um, min, weit);
    for (let k = 0; k < n && k < p.length; k++) { w.setze(s.offen.shift(), p[k].x, p[k].z); s.gesetzt++; }
  }

  schritt(dt) {
    const w = this.w;
    this.ereignis = [];
    if (this.zustand === 'ende') return this.ereignis;
    const hier = w.ort();
    // Funksprüche, einer nach dem anderen (auch der Nachklang eines Auftrags im freien Spiel); "weiter" überspringt die laufende Zeile
    const weiter = w.weiter();
    if (weiter) this.funkUhr = 0;
    this.funkUhr -= dt;
    let frisch = null;   // die Zeile, die in dieser Runde beginnt, wird nicht gleich mit übersprungen
    if (this.funkUhr <= 0 && this.funkListe.length) {
      const l = frisch = this.funkListe.shift();
      w.funk(l.wer, l.text); this.funkUhr = Math.max(lesezeit(l.text), w.sprechzeit ? w.sprechzeit(l.wer, l.text) + 0.5 : 0);
      if (l.schritt) { l.schritt.gesagt = true; l.schritt.uhr = this.funkUhr; }
    }
    if (this.zustand === 'frei') {
      const m = this.aktuell;
      if (this.schnittUhr !== null && (this.schnittUhr -= dt) <= 0) {
        this.schnittUhr = null; const b = m.blick;
        w.versetze(m.start[0], m.start[1], b ? Math.atan2(m.start[0] - b[0], m.start[1] - b[1]) : undefined);
        return this.ereignis;
      }
      if (m.startNah && (this.freiUhr = (this.freiUhr || 0) - dt) > 0) return this.ereignis;   // let "Mission complete" be read first
      if (Math.hypot(hier.x - m.start[0], hier.z - m.start[1]) < (m.startNah || 5)) {   // startNah: begins right where the last one ended
        this.zustand = 'laeuft'; this.sicherNr = 0; this.sicherOrt = null; this.tode = 0;
        if (m.zeit) { const z = m.licht || m.zeit; w.zeit(z); this.licht = z; }   // licht: a lighting variant to start in (mission 1: 'fest')
        if (m.wetter) w.wetter(m.wetter);
        this.ereignis.push({ typ: 'start', mission: m, nr: this.mission });
        w.ziel(m.titel);   // never "Next mission" while it already runs (the first task replaces it)
        // a saved game: { schritt, ort } of the last safe point
        const g = this.stand; this.stand = {};
        if (g.ort && m.schritte[g.schritt] && (m.schritte[g.schritt].typ === 'sicher' || RAST.has(m.schritte[g.schritt].typ))) {
          this.sicherNr = g.schritt; this.sicherOrt = g.ort; this.sicherLicht = this.licht;
          w.versetze(g.ort[0], g.ort[1], undefined, g.ort[2]); this._szene(g.schritt + 1); this._beginne(g.schritt + 1);
        } else this._beginne(0);
      }
      return this.ereignis;
    }
    const s = this.s, d = s.d;
    let fertig = false;
    if (d.typ === 'funk') { if (s.gesagt) { s.uhr -= dt; fertig = s.uhr <= 0 || (weiter && !(frisch && frisch.schritt === s)); } }
    else if (d.typ === 'zug') fertig = !w.zugLaeuft || !w.zugLaeuft();   // the fight on the train (offenzug.js)
    else if (d.typ === 'szene') fertig = !w.szene || w.szene(d, s, dt);
    else if (d.typ === 'bruch') fertig = !w.zerbrochen || w.zerbrochen(d.art, d.ort);   // one breakable thing of the street (bruch.js) is broken
    else if (d.typ === 'hitze') fertig = !w.hitze || w.hitze() >= d.ab;   // the rifle and the axe have taken in that much heat
    else if (d.typ === 'tue') { const L = w.griffeOffen(); fertig = !L.length; if (!fertig) { const o = L.reduce((a, b) => (Math.hypot(b.x - hier.x, b.z - hier.z) < Math.hypot(a.x - hier.x, a.z - hier.z) ? b : a)); if (s.markeId !== o.id) { s.markeId = o.id; w.marke([o.x, o.z]); } if (L.length !== s.rest) { s.rest = L.length; if (d.orte.length > 1) w.ziel(`${d.text} – ${L.length} left`); } } }
    else if (d.typ === 'geh') fertig = Math.hypot(hier.x - d.ort[0], hier.z - d.ort[1]) < (d.radius || 6) && (d.hoch === undefined || hier.y >= d.hoch) && (!d.tief || hier.y < -2);   // hoch: up there, not underneath; tief: below ground
    else if (d.typ === 'kampf' || d.typ === 'boss') {
      s.spawnUhr -= dt;
      if (s.spawnUhr <= 0) { s.spawnUhr = 2.5; this._nachschub(s, d.ort, d.zugleich || 8, d.typ === 'boss' ? 14 : 18, d.typ === 'boss' ? 30 : 42, d.landen); }
      fertig = !s.offen.length && s.gesetzt > 0 && w.lebend() === 0;
      // clear goal: how many are left (Justin, 10 Dec)
      const rest = s.offen.length + w.lebend();
      if (d.typ === 'kampf' && s.gesetzt > 0 && rest !== s.rest) { s.rest = rest; w.ziel(rest > 0 ? `${d.text} – ${rest} left` : ''); }   // none left: the box goes until the next task (no stale "0 left")
      if (s.dunkel !== undefined) {
        s.dunkel -= dt;
        const weg = s.gesetzt - w.lebend();
        if (s.dunkel <= 0 || weg >= (d.dunkel.nach || 99) || fertig) this._lichtAn(s, d);   // nie zu lange im Dunkeln
        if (s.dunkel !== undefined) fertig = false;
      }
    } else if (d.typ === 'halte') {
      const drin = Math.hypot(hier.x - d.ort[0], hier.z - d.ort[1]) < (d.radius || 14);
      if (drin) s.uhr -= dt;
      while (s.spaeter && s.spaeter.length && s.uhr <= s.spaeter[0].bei) this.funkListe.push(s.spaeter.shift());
      // phasen: the hold changes on the way (the plaza finale: the police come in, fewer robots at once)
      for (const p of d.phasen || []) if (!(s.phase || (s.phase = new Set())).has(p) && s.uhr <= p.bei) {
        s.phase.add(p);
        if (p.zugleich) s.zugleich = p.zugleich;
        if (p.takt) s.takt = p.takt;
        if (p.text) s.text = p.text;
        if (w.ereignis) for (const e of p.ereignis || []) w.ereignis(e);
      }
      if (d.endlos && !s.offen.length) s.offen = this._liste(d.gegner);   // the drones keep coming until the time is up
      w.ziel(`${s.text || d.text} – ${Math.max(0, Math.ceil(s.uhr))} s${s.leute !== undefined ? ` · ${s.leute} civilians` : ''}${s.fort ? ` – they're taking someone! ${Math.max(0, Math.ceil(s.fort.frist))} s` : ''}${drin ? '' : ' (back into the zone!)'}`);
      s.spawnUhr -= dt;
      if (s.spawnUhr <= 0) { s.spawnUhr = s.takt; this._nachschub(s, d.ort, s.zugleich || d.zugleich || 9, 22, 46, d.landen); }
      if (s.leute !== undefined && w.nahe && this._leute(s, d, dt)) return this.ereignis;
      fertig = s.uhr <= 0;
    } else if (d.typ === 'zerstoere') {
      const offen = s.ids.filter((id) => w.objektLebt(id));
      fertig = offen.length === 0;
      if (!fertig) { const k = s.ids.indexOf(offen[0]); w.marke(d.orte[k]); if (s.rest !== offen.length) { s.rest = offen.length; w.ziel(d.orte.length > 1 ? `${d.text} (${d.orte.length - offen.length}/${d.orte.length})` : d.text); } }
    } else if (d.typ === 'sammle') {
      const offen = s.ids.filter((id) => !w.gesammelt(id));
      fertig = offen.length === 0;
      if (!fertig) { const k = s.ids.indexOf(offen[0]); w.marke(d.orte[k]); if (s.rest !== offen.length) { s.rest = offen.length; w.ziel(d.orte.length > 1 ? `${d.text} (${d.orte.length - offen.length}/${d.orte.length})` : d.text); } }
    } else if (d.typ === 'begleite') {
      if (this._begleite(s, d, hier, dt)) return this.ereignis;
      fertig = Math.hypot(s.tech.x - d.ort[0], s.tech.z - d.ort[1]) <= (d.radius || 3);
      if (fertig && w.begleiter) w.begleiter({ wer: d.wer, x: s.tech.x, z: s.tech.z, gier: s.tech.gier, laeuft: false, duckt: false, arbeitet: true, frist: null });
    } else if (d.typ === 'schleiche') {
      s.t += dt;
      if (w.ereignis) w.ereignis({ was: 'wachenBlick', t: s.t });
      const wer = gesehen(d.wachen, s.t, hier, w.sichtFrei || (() => true));
      if (wer) { w.funk('mara', d.gesehen || "They saw you! Back – out of their light!", 'jetzt'); this.ereignis.push({ typ: 'gesehen' }); this.gescheitert(); return this.ereignis; }
      fertig = Math.hypot(hier.x - d.ort[0], hier.z - d.ort[1]) < (d.radius || 4);
    } else if (d.typ === 'lerne') {
      // done once the player did it (or after a while, or with "next": the tutorial never blocks)
      s.uhr -= dt;
      const jetzt = w.uebung ? w.uebung(d.was) : null;
      // nah: the press only counts near the step's place (the mixer's button); wirkung: what happens at once on the press
      if (d.nah && d.ort && jetzt !== null && s.ab !== null) {
        const o = w.ort(), weit = Math.hypot(o.x - d.ort[0], o.z - d.ort[1]) > d.nah;
        if (weit && jetzt > s.ab) { s.ab = jetzt; if (w.hinweis) w.hinweis('Get closer to the button', 1.2); }
      }
      if (d.wirkung && !s.gewirkt && jetzt !== null && s.ab !== null && jetzt > s.ab) { s.gewirkt = true; if (w.ereignis) for (const e of d.wirkung) w.ereignis(e); }
      fertig = s.ab === null || jetzt === null || jetzt - s.ab >= (d.menge || UEBUNGEN[d.was]) || s.uhr <= 0 || weiter;
      if (fertig && d.wirkung && !s.gewirkt) { s.gewirkt = true; if (w.ereignis) for (const e of d.wirkung) w.ereignis(e); }
      if (fertig && (this.funkListe.length || this.funkUhr > 0.3) && s.uhr > -8) fertig = false;   // the radio that explains it is said first
      if (fertig && w.gelernt) w.gelernt(d.was);
    } else if (d.typ === 'warte') {
      s.uhr -= dt;
      if (s.zurPause !== undefined) fertig = (s.zurPause -= dt) <= 0;
      else if (s.uhr <= 0 || (d.bis === 'nah' && !!w.invasionNah && w.invasionNah())) {   // bis 'nah': ends early once the drones are close
        // aufPause: the next step lands in the pause of the city's song (bible: the first impact in the pause)
        if (d.aufPause && w.bisPause) s.zurPause = Math.min(7, w.bisPause()); else fertig = true;
      }
    }
    else fertig = true;   // setze, sicher
    if (fertig) { if (d.danach) this._danach(d.danach); if (d.typ === 'boss') w.boss(false); if (w.rast && w.rast() && RAST.has(d.typ)) this._sichere(this.schrittNr); this._beginne(this.schrittNr + 1); }
    return this.ereignis;
  }
}
