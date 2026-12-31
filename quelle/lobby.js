// The main-menu lobby (player, 10 Dec: "on the right a preview with the hero instead of the emblem, and a plus beside it
// to invite others or join, like in Fortnite"): the chosen hero in 3D on a glowing disc, idling and turning a little;
// drag to turn him. Its own small renderer, running only while the main page of the menu is open.
// Models: modelle/helden.glb (werkzeuge/blender/helden.py), roots held_<id> with the pivots rumpf, kopf, arm_l, arm_r.
import { ladeButton } from './buttonform.js';
import { buttonModell } from './buttonfigur.js';
import { ballastModell } from './ballastfigur.js';
import { chalkModell } from './chalkfigur.js';
import { Display } from './patchgesicht.js';
import { patchStoff } from './patchbild.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ladeGlb, alsObjekt, gesicht } from './modelle.js';

function scheibe(farbe) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.55, 'rgba(255,255,255,0.22)'); g.addColorStop(0.86, 'rgba(255,255,255,0.5)'); g.addColorStop(0.9, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.95, 48), new THREE.MeshBasicMaterial({ map: t, color: farbe, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.005;
  return m;
}

export class Lobby {
  // el: the box the canvas goes into; quelle: the GLB bytes (or null: then the emblem stays)
  constructor(el, quelle, patch = null, ori = null) {
    this.patch = patch; this.ori = ori;
    this.el = el; this.quelle = quelle; this.modelle = undefined; this.figur = null; this.id = null; this.laeuft = false;
    this.gier = 0; this.zug = 0; this.t = 0; this.stoffe = {};
  }
  get hatModell() { return !!(this.modelle && this.id && this.modelle['held_' + this.id]); }

  async _lade() {
    if (this.modelle !== undefined || !this.quelle) return;
    this.modelle = null;
    try { this.modelle = await ladeGlb(this.quelle); this.modelle.held_ballast = ballastModell(true); this.modelle.held_chalk = chalkModell(); if (this.patch) this.modelle.held_patch = (await ladeGlb(this.patch)).held_patch; if (this.ori) for (const n of ['ori', 'chalk']) { const b = await this.ori(n); if (b) this.modelle['held_' + n] = (await ladeGlb(b))['held_' + n]; } if (this.ori && await ladeButton(this.ori)) this.modelle.held_button = buttonModell(true, 8); } catch (e) { console.warn('helden.glb', e); }
  }

  _baueSzene() {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(this.pixel || 2, window.devicePixelRatio || 1));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.domElement.className = 'drei';
    this.el.appendChild(r.domElement);
    const S = this.szene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.45;
    this.kamera = new THREE.PerspectiveCamera(26, 0.7, 0.1, 50);
    this.kamera.position.set(0, 1.2, 5.3); this.kamera.lookAt(0, 0.98, 0);
    S.add(new THREE.HemisphereLight(0xe4eeff, 0x3a3040, 1.5));
    const key = new THREE.DirectionalLight(0xfff0dc, 3.6); key.position.set(-2.2, 4, 3.2); S.add(key);
    this.rand = new THREE.DirectionalLight(0xffffff, 3.2); this.rand.position.set(2.6, 2.4, -3); S.add(this.rand);   // rim in the hero's colour
    const fill = new THREE.DirectionalLight(0x9fc4ff, 1.3); fill.position.set(3, 1, 2.5); S.add(fill);
    this.boden = scheibe(0xffffff); S.add(this.boden);
    // drag to turn; a drag is not a click (the box opens the hero choice when clicked)
    const c = r.domElement; let x0 = null, weit = 0;
    c.addEventListener('pointerdown', (e) => { x0 = e.clientX; weit = 0; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = e.clientX; weit += Math.abs(d); this.zug += d * 0.012; });
    c.addEventListener('pointerup', () => { x0 = null; });
    c.addEventListener('click', (e) => { if (weit > 5) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  _stoff(art) {
    if (art === 'display') { this.gesicht = this.gesicht || new Display(THREE); return this.gesicht.stoff; }
    if (this.id === 'patch') return patchStoff(art);
    if (this.stoffe[art]) return this.stoffe[art];
    const glanz = { lack: [0.32, 0.1], metall: [0.3, 0.75], chrom: [0.15, 0.9], glas: [0.08, 0.2], gummi: [0.85, 0], stoff: [0.9, 0], leder: [0.55, 0], stahl: [0.5, 0.5], haut: [0.62, 0], haar: [0.6, 0], kunst: [0.5, 0], auge: [0.12, 0] }[art] || [0.6, 0.05];
    return (this.stoffe[art] = /^(leucht|licht|glimm)/.test(art)
      ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
      : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: glanz[0], metalness: glanz[1], side: art === 'papier' || art === 'haar' ? THREE.DoubleSide : THREE.FrontSide }));
  }

  // show hero id (colour farbe); falls back to the emblem when there is no model
  async held(id, farbe) {
    this.id = id; this.farbe = farbe;
    await this._lade();
    this.el.classList.toggle('mit-modell', this.hatModell);
    if (!this.hatModell) return;
    if (!this.r) this._baueSzene();
    if (this.figur) this.szene.remove(this.figur);
    this.figur = gesicht(alsObjekt(this.modelle['held_' + id], (a) => this._stoff(a)), true);
    this.figur.rotation.y = -0.42;
    const h = this.figur.hoch || new THREE.Box3().setFromObject(this.figur).max.y;   // big heroes (Granit 2.05 m) stay inside the frame
    this.figur.scale.setScalar(h > 1.92 ? 1.92 / h : 1);
    this.szene.add(this.figur);
    this.rand.color.set(farbe); this.boden.material.color.set(farbe);
    if (this.laeuft) this._schleife();
  }

  an(ja) {
    if (ja === this.laeuft) return;
    this.laeuft = ja;
    if (ja && this.hatModell) this._schleife();
  }

  _schleife() {
    if (this._rf) return;
    let alt = performance.now();
    const los = (jetzt) => {
      this._rf = null;
      if (!this.laeuft || !this.hatModell || !this.figur) return;   // no figur: the models are there, the scene is not yet (held() starts the loop again)
      const dt = Math.min(0.05, (jetzt - alt) / 1000); alt = jetzt; this.t += dt;
      this._zeichne(dt);
      this._rf = requestAnimationFrame(los);
    };
    this._rf = requestAnimationFrame(los);
  }

  _zeichne(dt) {
    const c = this.r.domElement, b = this.el.clientWidth, h = this.el.clientHeight;
    if (!b || !h) return;
    if (c.width !== Math.round(b * this.r.getPixelRatio()) || c.height !== Math.round(h * this.r.getPixelRatio())) { this.r.setSize(b, h, false); this.kamera.aspect = b / h; this.kamera.updateProjectionMatrix(); }
    // idle: breathing, a look around, the drag eases back to the three-quarter view
    this.zug *= Math.exp(-dt * 1.2);
    const F = this.figur, T = F.teil || {}, t = this.t;
    if (this.gesicht) this.gesicht.zeige(['normal', 'neugier', 'freude', 'frech', 'fokus', 'normal', 'stolz'][Math.floor(t / 2.6) % 7], t, dt);
    F.rotation.y = -0.42 + 0.1 * Math.sin(t * 0.35) + this.zug;
    if (F.leben) F.leben.schritt(dt, { menue: true });
    else {
    if (T.rumpf) { T.rumpf.userData.y0 ??= T.rumpf.position.y; T.rumpf.position.y = T.rumpf.userData.y0 + 0.008 * Math.sin(t * 1.7); }
    if (T.kopf) { T.kopf.userData.ry0 ??= T.kopf.rotation.y; T.kopf.rotation.y = T.kopf.userData.ry0 + 0.22 * Math.sin(t * 0.43) * Math.sin(t * 0.17); }
    for (const [n, s] of [['arm_l', 1], ['arm_r', -1]]) if (T[n]) { T[n].userData.rx0 ??= T[n].rotation.x; T[n].rotation.x = T[n].userData.rx0 + 0.025 * Math.sin(t * 1.7 + s); }
    }
    this.boden.material.opacity = 0.75 + 0.15 * Math.sin(t * 2.2);
    this.r.render(this.szene, this.kamera);
  }
}
