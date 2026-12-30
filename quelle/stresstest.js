// Der versteckte Entwickler-Benchmark (F4 oder ?stress=1; doku/leistung.md, Teil 2, Abschnitt 14): immer derselbe Ablauf mit festem
// Zufall, am Ende ein Bericht. tests/stress.mjs spielt ihn ohne Bildschirm ab und vergleicht mit den Budgets und dem letzten Stand.
import { PARTIKEL } from './partikel.js';
import { rissPuls } from './goldriss.js';
import { BUDGET, ueberBudget } from './stufen.js';
import { texturSpeicher } from './leistungsbild.js';

const ARTEN = ['trooper', 'trooper', 'hound', 'bulwark', 'trooper', 'engineer', 'drifter', 'trooper', 'marksman', 'crawler'];
export const PHASEN = ['Lauf durch die Straße', 'Zehn Gegner', 'Dreißig Gegner', 'Hochbahn', 'Fracture pulsiert', 'Weißglut', 'Explosionen', 'Boss', 'Blick über die Skyline', 'Großer Kampf'];

export class Stresstest {
  constructor(L, { sekunden = 6 } = {}) {
    this.L = L; this.S = L.spiel; this.je = sekunden; this.t = 0; this.nr = -1; this.phasen = []; this.r = 20261230;
    this.zufall = Math.random; Math.random = () => { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647; };
    const S = this.S;
    if (S.lauf.art === 'menue') { L.beginne('frei'); S.menue.zu(); } else if (S.lauf.pause) S.pause(false);
    S.gefecht.raeume(); S.eingabe.aktiv = true;
    this.ort = { x: S.spieler.k.x, z: S.spieler.k.z, gier: S.spieler.gier };
    this.tafel = document.createElement('div');
    this.tafel.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:61;padding:8px 16px;background:rgba(8,10,22,.82);color:#ffd27a;font:14px ui-monospace,Menlo,monospace;pointer-events:none';
    document.body.appendChild(this.tafel);
  }
  _gegner(n) {
    const G = this.S.gefecht, da = G.schlacht.gegner.filter((g) => g.leben > 0).length, p = G.plaetze(Math.max(1, n - da), [this.ort.x, this.ort.z], 9, 45);
    for (let i = da; i < n; i++) { const q = p[(i - da) % p.length]; if (q) G.setze(ARTEN[i % ARTEN.length], q.x, q.z); }
  }
  _phase(k) {
    const S = this.S;
    if (k === 1) this._gegner(10);
    if (k === 2) this._gegner(30);
    if (k === 5) { S.brenner.zellen = 6; S.eingabe.einmal.add('super'); }
    if (k === 7) { const p = S.gefecht.plaetze(1, [this.ort.x, this.ort.z], 14, 26)[0]; if (p) S.gefecht.setze('goliath', p.x, p.z); }
    if (k === 9) this._gegner(40);
  }
  // jedes Bild; false, wenn der Test vorbei ist
  schritt(ms, cpu) {
    const S = this.S, sp = S.spieler, dt = Math.min(0.1, Math.max(0, ms / 1000)); this.t += dt;
    const nr = Math.min(PHASEN.length, Math.floor(this.t / this.je));
    if (nr !== this.nr) {
      this.nr = nr;
      if (nr >= PHASEN.length) { this._ende(); return false; }
      this.phasen.push({ name: PHASEN[nr], ms: [], cpu: 0, gpu: 0, aufrufe: 0, dreiecke: 0, partikel: 0, gegner: 0 }); this._phase(nr);
      this.tafel.textContent = `Stresstest ${nr + 1} / ${PHASEN.length}: ${PHASEN[nr]}`;
    }
    if (S.lauf.art === 'menue' || S.lauf.tot) { S.gefecht.held.leben = S.gefecht.held.max; }
    S.gefecht.held.leben = S.gefecht.held.max;
    // fester Weg: langsamer Kreis um den Start, Blick wandert; in Phase 9 über die Dächer
    const w = this.t * 0.35;
    if (nr === 8) sp.nick = 0.22 + 0.1 * Math.sin(w); else sp.nick = 0.02;
    sp.gier = this.ort.gier + (nr === 0 ? 0.4 * Math.sin(w * 2) : w); S.eingabe.vor = 0;
    if (nr === 4) rissPuls.value = 0.5 + 0.5 * Math.sin(this.t * 4);
    if (nr >= 1 && nr !== 8) S.eingabe.feuer = Math.floor(this.t * 2) % 2 === 0;
    if (nr === 6 || nr === 9) { if (Math.floor(this.t * 5) !== this.b) { this.b = Math.floor(this.t * 5); const a = Math.random() * 6.28, r = 6 + Math.random() * 14; S.gefecht.bild.explosion(this.ort.x + Math.cos(a) * r, 1, this.ort.z + Math.sin(a) * r, 1.5); } }
    const P = this.phasen[nr], i = S.bild.r.info.render;
    if (ms > 0) P.ms.push(ms); P.cpu += cpu; if (this.L.m.gpu) P.gpu = Math.max(P.gpu, this.L.m.gpu);
    P.aufrufe = Math.max(P.aufrufe, i.calls); P.dreiecke = Math.max(P.dreiecke, i.triangles); P.partikel = Math.max(P.partikel, PARTIKEL.belegt);
    P.gegner = Math.max(P.gegner, S.gefecht.schlacht.gegner.length);
    return true;
  }
  _ende() {
    const S = this.S; Math.random = this.zufall; S.eingabe.feuer = false; this.tafel.remove();
    const fass = (P) => {
      const z = [...P.ms].sort((a, b) => a - b), n = z.length || 1, lang = z.slice(Math.floor(n * 0.99)), mittel = z.reduce((a, b) => a + b, 0) / n;
      return { name: P.name, bilder: z.length, fps: +(1000 / mittel).toFixed(1), fps1: +(1000 / (lang.reduce((a, b) => a + b, 0) / (lang.length || 1))).toFixed(1), laengstes: +(z[n - 1] || 0).toFixed(1), cpu: +(P.cpu / n).toFixed(2), gpu: P.gpu ? +P.gpu.toFixed(2) : null,
        aufrufe: P.aufrufe, dreiecke: P.dreiecke, partikel: P.partikel, gegner: P.gegner };
    };
    const phasen = this.phasen.map(fass), alle = this.phasen.flatMap((p) => p.ms), g = fass({ name: 'gesamt', ms: alle, cpu: this.phasen.reduce((a, p) => a + p.cpu, 0), gpu: Math.max(...this.phasen.map((p) => p.gpu)), aufrufe: Math.max(...phasen.map((p) => p.aufrufe)), dreiecke: Math.max(...phasen.map((p) => p.dreiecke)), partikel: Math.max(...phasen.map((p) => p.partikel)), gegner: Math.max(...phasen.map((p) => p.gegner)) });
    const d = this.L.daten(), speicher = texturSpeicher([S.scene, S.schuss.szene], S.bild);
    const bericht = { stufe: S.stufe, karte: d.karte, bild: [d.breite, d.hoehe], gesamt: g, phasen, texturMB: Math.round(speicher), heapMB: d.heapMB && Math.round(d.heapMB), shader: d.shader, durchlaeufe: S.bild.durchlaeufe(), zurueckgenommen: d.zurueckgenommen };
    bericht.ueberBudget = ueberBudget(S.stufe, { aufrufe: g.aufrufe, dreiecke: g.dreiecke, texturMB: bericht.texturMB, partikel: g.partikel, bildMs: 1000 / g.fps });
    S.gefecht.raeume(); window.__stress = bericht; console.log('Stresstest ' + JSON.stringify(bericht)); this._zeige(bericht);
  }
  _zeige(b) {
    const k = document.createElement('div'), B = BUDGET[b.stufe], zeile = (p) => `${p.name.padEnd(24)}${String(p.fps).padStart(7)}${String(p.fps1).padStart(8)}${String(p.laengstes).padStart(9)}${String(p.aufrufe).padStart(9)}${String(Math.round(p.dreiecke / 1000)).padStart(8)}k`;
    k.style.cssText = 'position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:rgba(6,8,18,.6)';
    k.innerHTML = '<div style="background:#0d1126;color:#e8ecff;padding:20px 26px;max-height:90vh;overflow:auto"><pre style="font:13px/1.5 ui-monospace,Menlo,monospace;margin:0 0 14px"></pre><button data-k>Bericht kopieren</button> <button data-z>Schließen</button></div>';
    k.querySelector('pre').textContent = [`Stresstest, Stufe ${b.stufe}, ${b.bild.join(' × ')}`, '', `${''.padEnd(24)}${'fps'.padStart(7)}${'1 % low'.padStart(8)}${'längstes'.padStart(9)}${'Aufrufe'.padStart(9)}${'Dreiecke'.padStart(9)}`, ...b.phasen.map(zeile), zeile(b.gesamt), '',
      `Budget: ${B.aufrufe} Aufrufe, ${B.dreiecke / 1000}k Dreiecke, ${B.texturMB} MB Texturen (jetzt etwa ${b.texturMB})`, `Über dem Budget: ${b.ueberBudget.join(', ') || 'nichts'}`, '', 'Teuerste Durchläufe (ms):', ...b.durchlaeufe.map((q) => `  ${q.name.padEnd(28)}${q.ms}`)].join('\n');
    k.querySelector('[data-z]').onclick = () => k.remove();
    k.querySelector('[data-k]').onclick = () => navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(b, null, 1));
    this.S.eingabe.freigeben(); document.body.appendChild(k);
  }
}
