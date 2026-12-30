// Verbindet Messung und Performance Director (leistung.js) mit dem Spiel; dazu die Anzeige (F3) und der Stresstest (F4).
import { Messung, Director, engpass } from './leistung.js';
import { STUFEN, BUDGET, ueberBudget } from './stufen.js';
import { PARTIKEL, zaehlePartikel } from './partikel.js';
import * as FIGUR from './aegisfigur.js';
import { Stresstest } from './stresstest.js';

const mb = (b) => b / 1048576;
// Speicher aller Texturen der Szene und der Zielbilder; geschätzt aus Größe und Format, denn WebGL verrät ihn nicht
export function texturSpeicher(scenes, bild) {
  const gesehen = new Set(); let b = 0;
  const nimm = (t) => {
    if (!t || !t.isTexture || gesehen.has(t.source)) return; gesehen.add(t.source);
    const i = t.image; if (!i) return;
    const w = i.width || 0, h = i.height || 0, je = t.type === 1016 ? 8 : t.type === 1015 ? 16 : 4;
    b += w * h * je * (i.depth || 1) * (t.generateMipmaps ? 4 / 3 : 1);
  };
  const stoff = (m) => { for (const k in m) nimm(m[k]); if (m.uniforms) for (const k in m.uniforms) nimm(m.uniforms[k] && m.uniforms[k].value); };
  for (const s of scenes) { nimm(s.environment); nimm(s.background); s.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(stoff); if (o.shadow && o.shadow.map) b += o.shadow.mapSize.x * o.shadow.mapSize.y * 4; }); }
  if (bild.composer) for (const z of [bild.composer.renderTarget1, bild.composer.renderTarget2]) b += z.width * z.height * (8 + 4) * (1 + z.samples);
  return mb(b);
}

export class Leistung {
  constructor({ spiel, probe, darfStufe, fest, setzeStufe, beginne }) {
    Object.assign(this, { spiel, probe, fest, wechsle: setzeStufe, beginne, auto: darfStufe });
    this.m = new Messung(); this.d = new Director(spiel.stufe, { darfStufe }); this.w = this.d.werte();
    this.fenster = 0; this.start = 0; this.letzte = 0; this.hUhr = 0; this.hNr = 0; this.menueZeit = 0; this.ruhe = 0; this.box = null; this.stress = null; this.aufrufe = 0; this.dreiecke = 0;
    spiel.bild.gpuMs = (ms) => this.m.gpuZeit(ms);
    this._wende();
    addEventListener('keydown', (e) => {
      if (e.code === 'F3') { e.preventDefault(); this.zeige(!this.box); }
      if (e.code === 'F4' && !e.altKey) { e.preventDefault(); this.stresstest(); }
    });
    const u = new URLSearchParams(location.search); if (u.get('leistung') === '1') this.zeige(true);
    if (u.get('stress') === '1') this.stressWunsch = true;
  }
  _wende() {
    const w = this.w = this.d.werte(), S = this.spiel, s = STUFEN[w.stufe];
    if (!this.fest) S.bild.setzeSkala(w.skala);
    S.bild.schattenTakt = w.schattenTakt; S.bild.setzeNach(w.nach);
    PARTIKEL.max = s.partikel; PARTIKEL.faktor = w.partikel;
    S.himmel.sichtweite = s.sichtweite * w.sicht;
    const f = FIGUR['FIGUR_' + 'STUFEN']; if (f) f.faktor = s.figur;   // detail levels of the enemies (PR 14); without them nothing to set
  }
  // die Stufe hat gewechselt (Menü, Taste oder Director)
  neueStufe(n) { this.d.darfStufe = this.auto; this.d.setzeStufe(n); if (this.fest) this.spiel.bild.skala = 1; this._wende(); this.ruhe = 2; }

  an() { this.start = performance.now(); }
  // Pause und Menüs über dem Spiel: nichts messen, danach neu ansetzen
  pause() { this.letzte = 0; this.fenster = 0; this.m.leere(); }
  // Ende einer gezeichneten Runde
  aus(imMenue) {
    const jetzt = performance.now(), cpu = jetzt - this.start, ms = this.letzte ? this.start - this.letzte : 0, S = this.spiel, i = S.bild.r.info.render;
    this.letzte = this.start; this.aufrufe = i.calls; this.dreiecke = i.triangles;
    zaehlePartikel();
    if (this.stressWunsch && window.__bereit) { this.stressWunsch = false; this.stresstest(); }
    if (this.stress && !this.stress.schritt(ms, cpu)) this.stress = null;
    if (ms <= 0 || ms > 2000) return;   // Tab war weg
    this.m.runde(ms, cpu); this.fenster += ms;
    if (this.fenster < 1000) return;
    this.fenster = 0;
    const w = this.m.fenster(); S.fps = 1000 / Math.max(0.1, w.ms);
    if (this.box) this._male(w);
    // geregelt wird im Spiel und in den ersten Sekunden des Menüs (dort läuft die Stadt schon: Fortsetzung des Starttests)
    if (this.fest || this.stress || this.ruhe-- > 0) return;
    if (imMenue && (this.menueZeit += 1) > 10) return;
    const vorher = this.d.stufe;
    if (!this.d.schritt(w)) return;
    if (this.d.stufe !== vorher) this.wechsle(this.d.stufe); else this._wende();
  }
  // Schmuck (Passanten, Tauben) unter Last nur jedes dritte Bild, dann mit der aufgelaufenen Zeit
  hinter(dt) {
    this.hUhr += dt; if (++this.hNr % this.w.hintergrundTakt) return 0;
    const t = Math.min(0.1, this.hUhr); this.hUhr = 0; return t;
  }

  // alle Zahlen auf einmal, auch für das Entwicklermenü
  daten() {
    const S = this.spiel, r = S.bild.r, m = this.m, g = S.gefecht.schlacht.gegner, sp = performance.memory;
    let da = 0; for (const x of g) if (x.leben > 0) da++;
    return { stufe: S.stufe, auto: this.auto, fps: S.fps || 0, ms: m.mittel(120), p99: m.anteil(0.99), max: m.anteil(1), cpu: m.cpu, gpu: m.gpu, engpass: engpass({ ms: m.mittel(120), cpu: m.cpu, gpu: m.gpu }),
      breite: r.domElement.width, hoehe: r.domElement.height, skala: r.domElement.width / (innerWidth * (devicePixelRatio || 1)), aufrufe: this.aufrufe, dreiecke: this.dreiecke, gegner: da, partikel: PARTIKEL.belegt, partikelMax: Math.round(PARTIKEL.max * PARTIKEL.faktor),
      lichter: STUFEN[S.stufe].lichter, shader: r.info.programs.length, geometrien: r.info.memory.geometries, texturen: r.info.memory.textures, texturMB: this.texturMB || 0,
      heapMB: sp ? mb(sp.usedJSHeapSize) : null, zurueckgenommen: this.d.stapel.slice(), warmMs: S.bild.warmMs || 0, karte: this.probe ? this.probe.karte : '', probeMs: this.probe ? this.probe.probeMs : null };
  }
  zeige(an) {
    if (!an) { if (this.box) this.box.remove(); this.box = null; return; }
    this.box = document.createElement('pre'); this.box.id = 'leistung';
    this.box.style.cssText = 'position:fixed;left:12px;top:12px;z-index:60;margin:0;padding:10px 14px;background:rgba(8,10,22,.82);color:#e8ecff;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;pointer-events:none;white-space:pre';
    document.body.appendChild(this.box); this.texturMB = texturSpeicher([this.spiel.scene, this.spiel.schuss.szene], this.spiel.bild); this._male();
  }
  _male() {
    const d = this.daten(), b = BUDGET[d.stufe], f = (x, n = 1) => (x == null ? '–' : x.toFixed(n)), z = (x) => Math.round(x).toLocaleString('de-DE');
    const zu = ueberBudget(d.stufe, { aufrufe: d.aufrufe, dreiecke: d.dreiecke, texturMB: d.texturMB, partikel: d.partikel, bildMs: d.ms }), w = (k) => (zu.includes(k) ? ' !' : '');
    this.box.textContent = [
      `${z(d.fps)} fps   ${f(d.ms)} ms${w('bildMs')}   99 %: ${f(d.p99)}   längstes: ${f(d.max)}`,
      `JavaScript ${f(d.cpu)} ms   Grafikkarte ${f(d.gpu)} ms   Engpass: ${d.engpass === 'gpu' ? 'Grafik' : 'JavaScript'}`,
      `Stufe ${d.stufe}${d.auto ? ' (automatisch)' : ''}   ${d.breite} × ${d.hoehe} (${z(d.skala * 100)} %)`,
      `Zeichenaufrufe ${z(d.aufrufe)} / ${b.aufrufe}${w('aufrufe')}   Dreiecke ${z(d.dreiecke)} / ${z(b.dreiecke)}${w('dreiecke')}`,
      `Gegner ${d.gegner}   Partikel ${d.partikel} / ${d.partikelMax}${w('partikel')}   Lichter ${d.lichter}   Shader ${d.shader}`,
      `Texturen etwa ${z(d.texturMB)} / ${b.texturMB} MB${w('texturMB')}   JS-Speicher ${d.heapMB ? z(d.heapMB) + ' MB' : '–'}`,
      `Zurückgenommen: ${d.zurueckgenommen.length ? [...new Set(d.zurueckgenommen)].join(', ') : 'nichts'}`,
      'F3 schließen   F4 Stresstest   ! = über dem Budget'].join('\n');
  }
  stresstest(opt) { if (this.stress) return this.stress; this.stress = new Stresstest(this, opt); return this.stress; }
}
