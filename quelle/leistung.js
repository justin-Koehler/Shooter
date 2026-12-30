// Performance Director (Justins Leistungskonzept, doku/leistung.md, Abschnitt 11 und 12): misst die Framezeiten, sucht den
// Engpass und nimmt der Reihe nach Dinge zurück, die der Spieler am wenigsten merkt. Ohne three.js und ohne DOM, damit
// die Regeln testbar sind. Niemals angetastet: Eingabe, Zielen, Trefferfeedback, Gegner, Farbpalette.
import { STUFEN, stufeDarunter } from './stufen.js';

// Framezeiten in Ringen fester Größe; im laufenden Spiel entsteht kein neues Objekt.
export class Messung {
  constructor(n = 240) { this.n = n; this.bild = new Float32Array(n); this._s = new Float32Array(n); this.neu(); }
  neu() { this.i = 0; this.zahl = 0; this.leere(); this.cpu = 0; this.gpu = 0; }
  leere() { this.fZahl = 0; this.fCpu = 0; this.fGpu = 0; this.fGpuZahl = 0; this.fMs = 0; }
  // eine Runde: ms seit dem letzten Bild, davon ms im JavaScript
  runde(ms, cpu) {
    this.bild[this.i] = ms; this.i = (this.i + 1) % this.n; if (this.zahl < this.n) this.zahl++;
    this.fZahl++; this.fMs += ms; this.fCpu += cpu;
  }
  gpuZeit(ms) { this.fGpu += ms; this.fGpuZahl++; }
  // Mittel der letzten k Bilder ohne die langsamsten 5 % (einzelne Hänger sagen nichts über die Last)
  mittel(k) {
    const m = this._sortiert(k); if (!m) return 0;
    const bis = Math.max(1, Math.floor(m * 0.95)); let s = 0; for (let j = 0; j < bis; j++) s += this._s[j];
    return s / bis;
  }
  anteil(p, k = this.n) { const m = this._sortiert(k); return m ? this._s[Math.min(m - 1, Math.floor(m * p))] : 0; }
  _sortiert(k) {
    const m = Math.min(k, this.zahl);
    for (let j = 0; j < m; j++) this._s[j] = this.bild[(this.i - 1 - j + this.n) % this.n];
    this._s.subarray(0, m).sort(); return m;
  }
  // schließt ein Messfenster ab (etwa eine Sekunde)
  fenster() {
    const w = { ms: this.mittel(this.fZahl), cpu: this.fZahl ? this.fCpu / this.fZahl : 0, gpu: this.fGpuZahl ? this.fGpu / this.fGpuZahl : null, bilder: this.fZahl };
    this.cpu = w.cpu; this.gpu = w.gpu; this.leere(); return w;
  }
}

export const engpass = ({ ms, cpu, gpu }) => (gpu != null ? (gpu >= cpu ? 'gpu' : 'cpu') : cpu > 0.6 * ms ? 'cpu' : 'gpu');

// Reihenfolge aus Abschnitt 11. nur: hilft nur bei diesem Engpass. max: so oft anwendbar (skala: bis zur kleinsten Auflösung).
export const SCHRITTE = [
  { art: 'hintergrund', max: 1 },
  { art: 'partikel', max: 2 },
  { art: 'schatten', max: 2 },
  { art: 'nach', max: 2, nur: 'gpu' },
  { art: 'skala', max: 20, nur: 'gpu' },
  { art: 'fern', max: 1 },
  { art: 'sicht', max: 1 },
];
const SKALA = 0.05;
export const LANGSAM = 1.08, SCHNELL = 1.03, LUFT = 0.65;   // Schwellen als Anteil der Ziel-Framezeit: hinunter über 1,08; hinauf nur unter 1,03 und mit 35 % Luft

export class Director {
  constructor(stufe, { darfStufe = true } = {}) { this.darfStufe = darfStufe; this.setzeStufe(stufe); this.geduld = 5; }
  setzeStufe(stufe) {
    this.stufe = stufe; this.s = STUFEN[stufe]; this.skala = this.s.skala[1];
    this.stapel = []; this.gut = 0; this.schlecht = 0; this.probe = null; this.vorher = 0; this.gedeckelt = 0;
  }
  zahl(art) { let n = 0; for (const a of this.stapel) if (a === art) n++; return n; }
  // was gerade gilt
  werte() {
    const n = (a) => this.zahl(a), S = this.s;
    return { stufe: this.stufe, skala: this.skala, hintergrundTakt: n('hintergrund') ? 3 : 1, partikel: [1, 0.6, 0.35][n('partikel')],
      schattenTakt: S.schattenTakt + n('schatten'), nach: n('nach'), fern: n('fern') ? 0.6 : 1, sicht: n('sicht') ? 0.75 : 1 };
  }
  _hinunter(eng) {
    for (const s of SCHRITTE) {
      if (s.nur && s.nur !== eng) continue;
      if (s.art === 'nach' && !this.s.nachbearbeitung) continue;
      if (s.art === 'schatten' && !this.s.schatten) continue;
      if (this.zahl(s.art) >= s.max) continue;
      if (s.art === 'skala') { if (this.skala <= this.s.skala[0] + 1e-6) continue; this.skala = Math.max(this.s.skala[0], +(this.skala - SKALA).toFixed(2)); }
      this.stapel.push(s.art); return s.art;
    }
    return null;
  }
  _hinauf() {
    const art = this.stapel.pop();
    if (art === 'skala' || !art) {
      const oben = art ? this.s.skala[1] : this.s.skala[2];
      if (this.skala >= oben - 1e-6) return art || null;
      this.skala = Math.min(oben, +(this.skala + SKALA).toFixed(2)); return 'skala';
    }
    return art;
  }
  // ein Messfenster; gibt true zurück, wenn sich etwas geändert hat
  schritt(w) {
    if (!w.bilder || !(w.ms > 0)) return false;
    const ziel = 1000 / this.s.zielFps, eng = engpass(w);
    if (this.gedeckelt > 0) { this.gedeckelt--; return false; }
    if (w.ms > ziel * LANGSAM) {
      this.gut = 0;
      // Grafikkarte und JavaScript haben beide Luft: der Browser oder der Bildschirm bremst (Stromsparen, 30 Hz). Nichts opfern.
      if (w.gpu != null && Math.max(w.gpu, w.cpu) < ziel * 0.5) return false;
      if (this.probe) { this.geduld = Math.min(80, this.geduld * 2); this.probe = null; }   // gerade erst hinauf: beim nächsten Mal länger warten
      if (!this.stapel.length) this.vorher = w.ms;
      let n = w.ms > ziel * 1.7 ? 3 : w.ms > ziel * 1.3 ? 2 : 1, neu = false;
      while (n-- > 0 && this._hinunter(eng)) neu = true;
      if (neu) { this.schlecht = 0; return true; }
      if (++this.schlecht < 3) return false;
      this.schlecht = 0;
      // alles zurückgenommen und kaum schneller: dann liegt es nicht am Bild. Qualität zurückgeben und eine Minute Ruhe.
      if (w.gpu == null && eng === 'gpu' && this.vorher && w.ms > this.vorher * 0.93) { const g = this.geduld; this.setzeStufe(this.stufe); this.geduld = g; this.gedeckelt = 60; return true; }
      const tiefer = stufeDarunter(this.stufe);
      if (!this.darfStufe || tiefer === this.stufe) return false;
      this.setzeStufe(tiefer); return true;
    }
    this.schlecht = 0;
    if (this.probe && ++this.probe.s > 10) this.probe = null;   // hat gehalten
    const luft = w.gpu != null ? Math.max(w.gpu, w.cpu) < ziel * LUFT : w.cpu < ziel * LUFT;
    if (w.ms > ziel * SCHNELL || !luft) { this.gut = 0; return false; }
    if (++this.gut < this.geduld) return false;
    this.gut = 0;
    if (!this._hinauf()) return false;
    this.probe = { s: 0 }; return true;
  }
}
