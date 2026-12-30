// The director: plays one cutscene (data: szene.js) on the running game. He moves the camera, speaks the lines, draws the
// comic page, keeps time with the music, can always be skipped, and leaves the game exactly as he found it.
//   regie.lade(szene)            build and compile ahead of time (while the menu or the step before is still running)
//   regie.spiele(szene, opt)     start; opt.kurz: from the scene's short entry on; opt.ende({ uebersprungen }) when it is over
//   regie.haelt                  true: the game's rules stand still, main.js draws only the picture (regie.bild)
//   regie.ende(true)             skip
// While a scene is 'frei' (szene.frei = until when), the player walks on and the camera is only drawn towards the event.
import * as THREE from 'three';
import { Merker, Taten, Uhr, einstellung, klemm, loese, weich, wort, zeit } from './szene.js';
import { Comicseite } from './szenencomic.js';

const _p = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), OBEN = new THREE.Vector3(0, 1, 0);
const HALTEN = 0.55;   // seconds the key has to be held to skip: nobody skips by accident

export class Regie {
  // d: { scene, kamera, bild, himmel, riss, W, klang, musik, stimme, spieler, eingabe, schuss, welt(dt), sprecher, ... }: handed to the scenes as c
  constructor(d) {
    this.d = d; this.an = false; this.vorrat = new Map(); this.halt = 0; this._frei();
    const box = this.box = document.createElement('div'); box.id = 'szene'; box.hidden = true;
    box.innerHTML = '<i class="szene-balken oben"></i><i class="szene-balken unten"></i><div class="szene-ebene"></div><p class="szene-wort"><b></b><span></span></p><div class="szene-schwarz"></div><button class="szene-weiter" type="button"><i></i><span><kbd>Space</kbd> hold to skip</span></button>';
    document.body.append(box); const q = (s) => box.querySelector(s);
    this.el = { ebene: q('.szene-ebene'), wort: q('.szene-wort'), schwarz: q('.szene-schwarz'), weiter: q('.szene-weiter') };
    const druck = (e, an) => { if (!this.an) return; if (e.type.startsWith('key')) { if (!['Space', 'Enter', 'Escape'].includes(e.code)) return; if (this.haelt) { e.preventDefault(); e.stopPropagation(); } } this.taste = an; this.hinweis = 3; };
    addEventListener('keydown', (e) => druck(e, true), true); addEventListener('keyup', (e) => druck(e, false), true);
    this.el.weiter.addEventListener('pointerdown', (e) => druck(e, true)); addEventListener('pointerup', (e) => druck(e, false)); addEventListener('blur', () => { this.taste = false; });
  }
  // what a scene may say about the world while it holds the game: null = as the sky has it
  _frei() { this.riss = this.truemmer = this.adern = this.boden = null; this.stadtton = false; this.fuell = 1; }
  get haelt() { return this.an && this.uhr.t >= this.frei; }

  // figures and props of a scene, built once and compiled before they are needed
  async lade(szene) {
    if (this.vorrat.has(szene.id)) return this.vorrat.get(szene.id).fertig;
    const s = loese(szene), v = { s, c: { ...this.d, THREE, s }, da: false }; this.vorrat.set(szene.id, v);
    const g = v.gruppe = new THREE.Group(); g.name = 'szene_' + s.id; v.c.gruppe = g; v.c.regie = this;
    v.fertig = (async () => { v.bau = await s.baue(v.c); g.visible = true; try { await this.d.bild.r.compileAsync(g, this.d.kamera, this.d.scene); } catch (e) { /* compiled on first sight instead */ } v.da = true; return v; })();
    v.fertig.catch((e) => { console.warn('scene ' + s.id, e); this.vorrat.delete(szene.id); });
    return v.fertig;
  }
  bereit(szene) { const v = this.vorrat.get(szene.id); return !!(v && v.da); }

  // things a scene leaves in the world (the broken house): they stand before and after it, until raeume()
  requisite(name, bau) { this.dinge = this.dinge || new Map(); let o = this.dinge.get(name); if (!o) { o = bau(this.d); this.dinge.set(name, o); } if (!o.parent) this.d.scene.add(o); return o; }
  raeume() { for (const o of (this.dinge || new Map()).values()) this.d.scene.remove(o); }
  umgebung(t) { for (const o of (this.dinge || new Map()).values()) if (o.parent && o.userData.schritt) o.userData.schritt(t); }

  // needs lade() to be finished (bereit). Returns false if it cannot play: then the caller goes on without it.
  spiele(szene, { ende = null, kurz = false } = {}) {
    if (this.an || !this.bereit(szene)) return false;
    const v = this.v = this.vorrat.get(szene.id), s = this.s = v.s, d = this.d, M = this.M = new Merker(), K = d.kamera, w = d.bild.wirkung;
    this.uhr = new Uhr(s.dauer); this.frei = s.frei === undefined ? -1 : zeit(s.frei, s.marken); if (kurz && s.kurz !== undefined) this.uhr.t = zeit(s.kurz, s.marken);
    this.taten = new Taten(s.taten); while (this.taten.i < s.taten.length && s.taten[this.taten.i].t < this.uhr.t && !s.taten[this.taten.i].immer) this.taten.i++;
    this.nachher = ende; this.gesagt = -1; this.feld = null; this.seite = null; this.halt = 0; this.taste = false; this.hinweis = 2.5; this.warHalt = false; this.an = true;
    this._frei(); M.bei(() => this._frei()); this.warDunkel = new Set((s.schwarz || []).filter((e) => e.t < this.uhr.t)); this.nacht = null; M.bei(() => this._hell());
    // what is changed is remembered here and nowhere else
    const lage = [K.position.clone(), K.quaternion.clone(), K.fov]; M.bei(() => { if (!this.uebergabe) { K.position.copy(lage[0]); K.quaternion.copy(lage[1]); } K.fov = lage[2]; K.updateProjectionMatrix(); }); this.uebergabe = false;
    for (const k of ['zeichnung', 'weich', 'schaerfe', 'tempo', 'not', 'treffer', 'kampf']) if (k in w) M.setze(w, k, w[k]);
    M.setze(d.spieler, 'gesperrt', this.frei < 0); M.setze(d.schuss.halter, 'visible', d.schuss.halter.visible);
    d.scene.add(v.gruppe); M.bei(() => d.scene.remove(v.gruppe));
    document.body.classList.add('szene'); M.bei(() => document.body.classList.remove('szene', 'szene-frei', 'szene-comic'));
    this.box.hidden = false; M.bei(() => { this.box.hidden = true; this.el.wort.classList.remove('an'); this.el.schwarz.style.opacity = 0; this.el.ebene.replaceChildren(); });
    if (s.seiten.length || s.worte.some((q) => q.blase) || s.comic) { this.comic = new Comicseite(this.el.ebene, d.bild.r.domElement); M.bei(() => { this.comic.weg(); this.comic = null; }); } else this.comic = null;
    try { v.c.M = M; if (v.bau.anfang) v.bau.anfang(this.uhr.t); if (s.musik === 'thema' && d.musik.menue) d.musik.menue(); } catch (e) { this._fehler(e); return false; }
    return true;
  }
  _fehler(e) { console.error('scene ' + this.s.id, e); this.ende(true); }

  // the music's own time, or null while it does not run
  _musik() { const a = this.s.musik && this.d.musik.thema; return a && !a.paused && a.readyState > 2 && a.currentTime > 0 ? a.currentTime : null; }

  // one picture of a scene that holds the game (instead of the game's own frame)
  bildlauf(dt) { try { this._schritt(dt, true); } catch (e) { this._fehler(e); } }
  // inside the game's frame, after its own camera, while the player still walks
  begleite(dt) { try { this._schritt(dt, false); } catch (e) { this._fehler(e); } }

  _schritt(dt, haelt) {
    if (haelt && this._dunkel(dt)) return;
    const { d, s, v } = this, K = d.kamera; let t = this.uhr.schritt(dt, this._musik());
    // a panel is never left without keeping its last picture, however slow the machine is
    const alt = this.feld; if (alt && !this.comic.fertig.has(alt) && t >= alt.bis) t = this.uhr.t = Math.max(alt.t, alt.bis - 0.02);
    this.taten.bis(t, v.c); if (!this.an) return;
    const seite = this.comic ? s.seiten.find((q) => t >= q.t && t < q.bis) || null : null;
    if (v.bau.schritt) v.bau.schritt(t, dt);   // first the actors, then the camera that looks at them
    const E = einstellung(s.kamera, t);
    if (haelt) {
      if (!this.warHalt) { this.warHalt = true; d.spieler.gesperrt = true; d.eingabe.feuer = false; d.schuss.halter.visible = false; }
      const z = t * 1.0, h = E.hand; _p.set(...E.p); _b.set(...E.b); _p.x += h * 0.03 * Math.sin(z * 1.7); _p.y += h * 0.022 * Math.sin(z * 2.3 + 1); _b.x += h * 0.05 * Math.sin(z * 1.3 + 2); _b.y += h * 0.04 * Math.sin(z * 1.9);
      const B = v.bau.beben ? v.bau.beben(t) : 0; if (B > 0 && d.spieler.wackeln !== false) { _p.x += B * 0.06 * Math.sin(z * 61); _p.y += B * 0.05 * Math.sin(z * 73 + 1); _b.x += B * 0.08 * Math.sin(z * 53 + 2); }
      K.position.copy(_p); K.quaternion.setFromRotationMatrix(_m.lookAt(_p, _b, OBEN)); if (E.roll) K.rotateZ(E.roll); if (Math.abs(K.fov - E.f) > 0.01) { K.fov = E.f; K.updateProjectionMatrix(); }
      if (v.bau.kamera) v.bau.kamera(t, K, E);
    }
    K.updateMatrixWorld();
    if (haelt) { d.welt(dt); d.bild.zeichne(dt); }
    // the page
    if (this.comic) {
      const auf = Comicseite.offen(seite, t); this.feld = auf; if (auf && haelt && t >= auf.bis - Math.max(0.1, dt * 1.6)) { this.comic.halte(auf); if (auf.raus && !this.comic.schnitt.has(auf) && v.bau.vorne) this._schneide(auf, v.bau.vorne(t)); }
      if (this.seite && this.seite !== seite) this.comic.leer();
      this.comic.zeichne(seite, t);
      document.body.classList.toggle('szene-comic', !!seite); if (v.bau.male) v.bau.male(t, this.comic);
      const bl = wort(s.worte, t, true); if (bl) this.comic.blase(bl, t - bl.t);
      this.seite = seite;
    }
    document.body.classList.toggle('szene-frei', !haelt);
    this._worte(t); this._weiter(dt);
    if (this.an && this.uhr.aus) this.ende(false);
  }

  // szene.schwarz: [{ t, d }]: at t the film holds its breath for d seconds, black and without a sound, and then goes on where it was. The
  // scene's own clock and its music wait, so nothing behind it moves. Skipping works as always.
  _dunkel(dt) {
    let q = this.nacht; const a = this.s.musik && this.d.musik.thema, k = this.d.klang;
    if (!q) { const n = (this.s.schwarz || []).find((e) => !this.warDunkel.has(e) && this.uhr.t >= e.t); if (!n) return false; this.warDunkel.add(n); q = this.nacht = { rest: n.d, laeuft: !!a && !a.paused }; if (a) a.pause(); if (k.ctx) k.master.gain.value = 0; if (this.d.stimme.still) this.d.stimme.still(); this.box.classList.add('dunkel'); }
    this.schwarz(1); q.rest -= dt; this._weiter(dt); if (this.an && q.rest > 0) return true;
    if (this.an) this._hell(); return false;
  }
  _hell() { const q = this.nacht; if (!q) return; this.nacht = null; this.box.classList.remove('dunkel'); this.schwarz(0); if (this.d.klang.ctx) this.d.klang.laut(this.d.klang.pegel); if (q.laeuft) this.d.musik.thema.play().catch(() => {}); }

  // the figures of a panel alone, white on nothing: once, when its picture is kept. The page cuts them out with it (szenencomic.js)
  _schneide(feld, L) {
    try {
      const { scene, kamera: K, bild } = this.d, r = bild.r, w = 960, h = Math.round(w / K.aspect); if (!this.mz) { this.mz = new THREE.WebGLRenderTarget(w, h, { samples: 4 }); this.ms = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, toneMapped: false }); } if (this.mz.height !== h) this.mz.setSize(w, h);
      const alt = [scene.overrideMaterial, scene.background, scene.environment, K.layers.mask, r.getRenderTarget(), r.shadowMap.autoUpdate, r.autoClear], farbe = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), M = [];
      for (const o of L) if (o && o.visible) o.traverseVisible((m) => { if (m.isMesh && !(m.material.blending === THREE.AdditiveBlending)) { M.push([m, m.layers.mask]); m.layers.set(9); } });
      scene.overrideMaterial = this.ms; scene.background = null; K.layers.set(9); r.shadowMap.autoUpdate = false; r.autoClear = true; r.setRenderTarget(this.mz); r.setClearColor(0, 0); r.clear(); r.render(scene, K);
      const P = new Uint8Array(w * h * 4); r.readRenderTargetPixels(this.mz, 0, 0, w, h, P); for (const [m, k] of M) m.layers.mask = k;
      [scene.overrideMaterial, scene.background, scene.environment] = alt; K.layers.mask = alt[3]; r.setRenderTarget(alt[4]); r.shadowMap.autoUpdate = alt[5]; r.autoClear = alt[6]; r.setClearColor(farbe, alpha);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), I = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0, a = (h - 1 - j) * w * 4, b = j * w * 4; i < w; i++, a += 4, b += 4) { I.data[b] = I.data[b + 1] = I.data[b + 2] = 255; I.data[b + 3] = P[a]; } x.putImageData(I, 0, 0); this.comic.schneide(feld, c);
    } catch (e) { console.warn('scene cut-out', e); }
  }

  _worte(t) {
    const L = this.s.worte, w = wort(L, t), nr = w ? L.indexOf(w) : -1;
    for (const q of L) if (q.blase && !q.laut && t >= q.t && t < q.t + 0.5 && this.blaseNr !== q) { this.blaseNr = q; this._sprich(q); }
    if (nr === this.gesagt) return; this.gesagt = nr; const el = this.el.wort; el.classList.toggle('an', !!w); if (!w) return;
    const S = (this.d.sprecher || {})[w.wer] || { name: w.wer || '', farbe: '#ffc857' }; el.classList.toggle('funk', !!w.funk); el.firstChild.textContent = w.name || S.name; el.firstChild.style.color = S.farbe; el.lastChild.textContent = w.text; this._sprich(w);
  }
  _sprich(w) { if (w.wer) try { this.d.stimme.sag(w.wer, w.text.replace(/\|/g, ' '), 'jetzt'); } catch (e) { /* no voice: the words are there */ } }

  _weiter(dt) {
    const el = this.el.weiter; this.hinweis -= dt; el.classList.toggle('an', this.hinweis > 0 || this.halt > 0); this.halt = klemm(this.halt + (this.taste ? dt : -dt * 3), 0, HALTEN); el.firstChild.style.transform = `scaleX(${this.halt / HALTEN})`;
    if (this.halt >= HALTEN) this.ende(true);
  }
  schwarz(k) { this.el.schwarz.style.opacity = k; }

  // over: by itself or skipped. Whatever still has to happen for the story happens now, then everything goes back.
  ende(uebersprungen = false) {
    if (!this.an) return; this.an = false; const { s, v } = this;
    if (uebersprungen) { try { this.taten.rest(v.c); } catch (e) { console.error('scene ' + s.id, e); } if (this.d.stimme.still) this.d.stimme.still(); }
    if (v.bau.ende) this.M.bei(() => v.bau.ende(uebersprungen));
    for (const e of this.M.zurueck()) console.error('scene ' + s.id, e);
    this.seite = this.feld = null; const f = this.nachher; this.nachher = null; if (f) f({ uebersprungen });
  }
}
export { weich };
