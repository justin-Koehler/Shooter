// Kampagne (ohne Grafik): Missionen sind Listen von Schritten; diese Maschine arbeitet sie ab.
// Sie spricht nur über die schmale "Welt"-Schnittstelle mit dem Spiel und lässt sich so ohne Bild testen.
//
// Welt: { ort() -> {x,z}, lebend() -> Zahl, setze(art, x, z), plaetze(n, [x,z], min, max) -> [{x,z}], raeume(),
//         objekt(typ, x, z, leben) -> id, objektLebt(id), sammler(typ, x, z) -> id, gesammelt(id),
//         funk(wer, text), ziel(text), marke([x,z] | null), zeit(name), wetter(was), versetze(x, z), weiter() -> bool,
//         boss(aktiv) }
import { aufStrasse } from './pfad.js';
import { ARTEN } from './gegner.js';

export const SCHRITTE = ['funk', 'geh', 'kampf', 'halte', 'zerstoere', 'sammle', 'boss', 'setze', 'warte', 'sicher'];
const ZEITEN = ['tag', 'abend', 'nacht'];

const anzahl = (g) => Object.values(g || {}).reduce((a, b) => a + b, 0);
const liste = (g) => { const q = []; for (const art in g) for (let k = 0; k < g[art]; k++) q.push(art); return q; };
export const lesezeit = (text) => Math.max(2.4, 1.2 + text.length * 0.06);

// Prüft die Missionsdaten; liefert eine Liste von Fehlern (leer = alles in Ordnung).
export function pruefe(missionen, sprecher) {
  const f = [], ids = new Set();
  const ort = (o, wo) => { if (!Array.isArray(o) || o.length !== 2 || !aufStrasse(o[0], o[1])) f.push(`${wo}: Ort ${JSON.stringify(o)} liegt nicht auf einer Straße im Spielfeld`); };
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
    ort(m.start, wo + ' Start');
    if (!Array.isArray(m.schritte) || m.schritte.length < 4) { f.push(`${wo}: mindestens vier Schritte`); return; }
    let kampf = 0;
    m.schritte.forEach((s, si) => {
      const w = `${wo} Schritt ${si + 1} (${s.typ})`;
      if (!SCHRITTE.includes(s.typ)) { f.push(`${w}: unbekannte Art`); return; }
      for (const l of s.dabei || []) funk(l, w + ' dabei');
      if (s.typ === 'funk') funk(s, w);
      if (['geh', 'kampf', 'halte', 'boss'].includes(s.typ)) ort(s.ort, w);
      if (['geh', 'kampf', 'halte', 'zerstoere', 'sammle', 'boss'].includes(s.typ) && (!s.text || s.text.length > 70)) f.push(`${w}: Auftragstext fehlt oder ist länger als 70 Zeichen`);
      if (s.typ === 'kampf') { gegner(s.gegner, w, 16, false); if (!anzahl(s.gegner)) f.push(`${w}: keine Roboter`); kampf++; }
      if (s.typ === 'halte') { gegner(s.gegner, w, 24, false); if (!(s.sekunden >= 20 && s.sekunden <= 150)) f.push(`${w}: sekunden zwischen 20 und 150`); kampf++; }
      if (s.typ === 'boss') { gegner(s.begleit, w, 10, false); if (s.art !== 'koloss') f.push(`${w}: art muss "koloss" sein`); kampf++; }
      if (s.typ === 'zerstoere' || s.typ === 'sammle') {
        if (!Array.isArray(s.orte) || s.orte.length < 1 || s.orte.length > 6) f.push(`${w}: ein bis sechs Orte`);
        else s.orte.forEach((o) => ort(o, w));
        if (s.typ === 'zerstoere') { gegner(s.wachen, w, 4, false); if (!['stoersender', 'sendemast', 'kapsel'].includes(s.was)) f.push(`${w}: was muss stoersender, sendemast oder kapsel sein`); }
        else if (s.was !== 'zelle') f.push(`${w}: was muss "zelle" sein`);
        kampf++;
      }
      if (s.typ === 'setze') { if (s.zeit && !ZEITEN.includes(s.zeit)) f.push(`${w}: unbekannte Tageszeit`); if (s.wetter && !['regen', 'trocken'].includes(s.wetter)) f.push(`${w}: wetter ist regen oder trocken`); }
      if (s.typ === 'warte' && !(s.sekunden > 0 && s.sekunden <= 20)) f.push(`${w}: sekunden zwischen 0 und 20`);
    });
    if (!kampf) f.push(`${wo}: keine Aufgabe (Kampf, Verteidigen, Zerstören, Sammeln oder Endgegner)`);
    const letzter = m.schritte[m.schritte.length - 1];
    if (letzter.typ !== 'funk') f.push(`${wo}: der letzte Schritt soll ein Funkspruch sein (Abschluss)`);
  });
  return f;
}

export class Kampagne {
  // stand = { mission: Index der nächsten Mission } (aus dem Speicher)
  constructor(missionen, welt, stand) {
    this.M = missionen; this.w = welt;
    this.mission = Math.min(stand && stand.mission || 0, missionen.length);
    this.zustand = this.mission >= missionen.length ? 'ende' : 'frei';
    this.schrittNr = 0; this.s = null; this.sicherNr = 0; this.sicherOrt = null;
    this.funkListe = []; this.funkUhr = 0;
    this.ereignis = [];
    if (this.zustand === 'frei') this._lade();
  }

  get aktuell() { return this.M[this.mission] || null; }

  _lade() {
    const m = this.aktuell;
    this.w.marke(m.start);
    this.w.ziel(`Nächster Auftrag: ${m.titel}`);
  }

  _beginne(nr) {
    const m = this.aktuell, w = this.w;
    this.schrittNr = nr;
    if (nr >= m.schritte.length) {
      this.ereignis.push({ typ: 'geschafft', mission: m, nr: this.mission });
      this.mission++; w.boss(false); w.marke(null);
      if (this.mission >= this.M.length) { this.zustand = 'ende'; this.ereignis.push({ typ: 'ende' }); w.ziel('Die Stadt ist frei.'); }
      else { this.zustand = 'frei'; this._lade(); }
      this.ereignis.push({ typ: 'speichern', stand: { mission: this.mission } });
      return;
    }
    const d = m.schritte[nr], s = this.s = { d, uhr: 0, offen: [], ids: [], gesetzt: 0, spawnUhr: 0 };
    // Funk läuft als eine Schlange: erst die Zeile des Schritts, dann das Gespräch nebenher – nichts überholt etwas.
    if (d.typ === 'funk') this.funkListe.push({ wer: d.wer, text: d.text, schritt: s });
    for (const l of d.dabei || []) this.funkListe.push(l);
    if (d.text && d.typ !== 'funk') w.ziel(d.text);
    if (d.typ === 'funk') s.gesagt = false;
    else if (d.typ === 'geh') w.marke(d.ort);
    else if (d.typ === 'kampf') { w.marke(d.ort); s.offen = liste(d.gegner); }
    else if (d.typ === 'halte') { w.marke(d.ort); s.offen = liste(d.gegner); s.uhr = d.sekunden; s.takt = d.sekunden * 0.8 / Math.max(1, Math.ceil(s.offen.length / 3)); }
    else if (d.typ === 'boss') { w.marke(d.ort); s.offen = ['koloss', ...liste(d.begleit)]; w.boss(true, d); }
    else if (d.typ === 'zerstoere') {
      w.marke(d.orte[0]);
      for (const o of d.orte) { s.ids.push(w.objekt(d.was, o[0], o[1], d.leben || 160)); const p = w.plaetze(anzahl(d.wachen), o, 4, 12), q = liste(d.wachen); q.forEach((art, k) => { if (p[k]) w.setze(art, p[k].x, p[k].z, { wache: true }); }); }
    } else if (d.typ === 'sammle') { w.marke(d.orte[0]); for (const o of d.orte) s.ids.push(w.sammler(d.was, o[0], o[1])); }
    else if (d.typ === 'setze') { if (d.zeit) w.zeit(d.zeit); if (d.wetter) w.wetter(d.wetter); }
    else if (d.typ === 'warte') s.uhr = d.sekunden;
    else if (d.typ === 'sicher') { this.sicherNr = nr; this.sicherOrt = [this.w.ort().x, this.w.ort().z]; this.ereignis.push({ typ: 'gesichert' }); }
  }

  // Der Held ist gefallen: zurück zum letzten sicheren Punkt der Mission.
  gescheitert() {
    if (this.zustand !== 'laeuft') return;
    const m = this.aktuell, w = this.w;
    w.raeume(); w.boss(false);
    this.funkListe.length = 0;
    const o = this.sicherOrt || m.start;
    w.versetze(o[0], o[1]);
    this._beginne(this.sicherOrt ? this.sicherNr + 1 : 0);   // nach dem sicheren Punkt weiter, sonst von vorn
  }

  // Mission abbrechen (zurück ins freie Spiel).
  abbrechen() {
    if (this.zustand !== 'laeuft') return;
    this.w.raeume(); this.w.boss(false); this.funkListe.length = 0;
    this.zustand = 'frei'; this._lade();
  }

  _nachschub(s, um, max, min, weit) {
    const w = this.w, frei = max - w.lebend();
    if (!s.offen.length || frei <= 0) return;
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
      w.funk(l.wer, l.text); this.funkUhr = lesezeit(l.text);
      if (l.schritt) { l.schritt.gesagt = true; l.schritt.uhr = this.funkUhr; }
    }
    if (this.zustand === 'frei') {
      const m = this.aktuell;
      if (Math.hypot(hier.x - m.start[0], hier.z - m.start[1]) < 5) {
        this.zustand = 'laeuft'; this.sicherNr = 0; this.sicherOrt = null;
        if (m.zeit) w.zeit(m.zeit);
        if (m.wetter) w.wetter(m.wetter);
        this.ereignis.push({ typ: 'start', mission: m, nr: this.mission });
        this._beginne(0);
      }
      return this.ereignis;
    }
    const s = this.s, d = s.d;
    let fertig = false;
    if (d.typ === 'funk') { if (s.gesagt) { s.uhr -= dt; fertig = s.uhr <= 0 || (weiter && !(frisch && frisch.schritt === s)); } }
    else if (d.typ === 'geh') fertig = Math.hypot(hier.x - d.ort[0], hier.z - d.ort[1]) < (d.radius || 6);
    else if (d.typ === 'kampf' || d.typ === 'boss') {
      s.spawnUhr -= dt;
      if (s.spawnUhr <= 0) { s.spawnUhr = 2.5; this._nachschub(s, d.ort, d.zugleich || 8, d.typ === 'boss' ? 14 : 18, d.typ === 'boss' ? 30 : 42); }
      fertig = !s.offen.length && s.gesetzt > 0 && w.lebend() === 0;
    } else if (d.typ === 'halte') {
      const drin = Math.hypot(hier.x - d.ort[0], hier.z - d.ort[1]) < (d.radius || 14);
      if (drin) s.uhr -= dt;
      w.ziel(`${d.text} – ${Math.max(0, Math.ceil(s.uhr))} s${drin ? '' : ' (zurück in die Zone!)'}`);
      s.spawnUhr -= dt;
      if (s.spawnUhr <= 0) { s.spawnUhr = s.takt; this._nachschub(s, d.ort, d.zugleich || 9, 22, 46); }
      fertig = s.uhr <= 0;
    } else if (d.typ === 'zerstoere') {
      const offen = s.ids.filter((id) => w.objektLebt(id));
      fertig = offen.length === 0;
      if (!fertig) { const k = s.ids.indexOf(offen[0]); w.marke(d.orte[k]); if (s.rest !== offen.length) { s.rest = offen.length; w.ziel(`${d.text} (${d.orte.length - offen.length}/${d.orte.length})`); } }
    } else if (d.typ === 'sammle') {
      const offen = s.ids.filter((id) => !w.gesammelt(id));
      fertig = offen.length === 0;
      if (!fertig) { const k = s.ids.indexOf(offen[0]); w.marke(d.orte[k]); if (s.rest !== offen.length) { s.rest = offen.length; w.ziel(`${d.text} (${d.orte.length - offen.length}/${d.orte.length})`); } }
    } else if (d.typ === 'warte') { s.uhr -= dt; fertig = s.uhr <= 0; }
    else fertig = true;   // setze, sicher
    if (fertig) { if (d.typ === 'boss') w.boss(false); this._beginne(this.schrittNr + 1); }
    return this.ereignis;
  }
}
