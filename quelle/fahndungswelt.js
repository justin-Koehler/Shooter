// The AEGIS wanted level shown in the world instead of a HUD bar: city screens put up your picture,
// drones close in, sirens get louder. Screens are the city's news boards (METRO 9) while nobody looks for you.
// Screen spots are provisional until the World Designer places screens on the houses.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drohnenSchwarm } from './drohne.js';

// [x, z, facing] — the plaza, Station 9 and Grand Avenue: all inside the small map (x -186..100, z -131..122)
export const ORTE = [[41, 29, 3.14], [56, 22, -1.57], [30, -5, 0]];
const HOCH = 4.2, B = 3.2, H = 2, MAX = 5;
export const drohnenZahl = (stufe) => Math.max(0, Math.min(MAX, stufe | 0));

const faerbe = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); return g; };
const kasten = (w, h, d, x, y, z, f) => faerbe(new THREE.BoxGeometry(w, h, d).translate(x, y, z), f);

export class Fahndungswelt {
  constructor(scene, boden, klang) {
    Object.assign(this, { klang, stufe: 0, held: null, t: 0, nah: 0, blink: 0 });
    const g = this.g = new THREE.Group(); g.visible = false; scene.add(g);
    this.c = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 512, height: 320 });
    this.tex = this.c ? new THREE.CanvasTexture(this.c) : null; if (this.tex) this.tex.colorSpace = THREE.SRGBColorSpace;
    const bilder = [], rahmen = [];
    for (const [x, z, a] of ORTE) {
      const y = boden(x, z), stell = (q) => q.rotateY(a).translate(x, y, z);
      bilder.push(stell(new THREE.PlaneGeometry(B, H).translate(0, HOCH, 0.09)));
      rahmen.push(stell(kasten(B + 0.24, H + 0.24, 0.14, 0, HOCH, 0, '#1d2233')), stell(kasten(0.14, HOCH - H / 2, 0.14, 0, (HOCH - H / 2) / 2, 0, '#1d2233')));
    }
    g.add(new THREE.Mesh(mergeGeometries(bilder), new THREE.MeshBasicMaterial({ map: this.tex, color: this.tex ? 0xffffff : 0x1d2233, toneMapped: false })));
    g.add(new THREE.Mesh(mergeGeometries(rahmen), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })));
    this.drohnen = drohnenSchwarm(MAX); g.add(this.drohnen.g);
    this.m = new THREE.Object3D(); this.m.scale.setScalar(1.5); this._male();   // larger than life, to be seen and hit
  }

  // every frame of the open world. ort: the player { x, y, z }
  schritt(dt, stufe, ort, held, gebiet = this.gebiet) {
    this.g.visible = true; this.t += dt;
    if (stufe !== this.stufe || held !== this.held || gebiet !== this.gebiet) {
      this.gebiet = gebiet;
      if (stufe > this.stufe && !this.stufe) this.nah = 0;
      if (stufe !== this.stufe) this.klang.polizei?.(stufe > 1, 1 - stufe / MAX);   // Suspicion stays quiet: no siren, no screens, no drones
      this.stufe = stufe; if (held !== this.held) { this.held = held; this._lade(); }
      this._male();
    }
    if (stufe && (this.blink += dt) > 0.6) { this.blink = 0; this.an = !this.an; this._male(); }
    // drones: one per level, they come in from far out and circle tighter and lower the more you are wanted
    const n = stufe > 1 ? drohnenZahl(stufe) : 0; this.drohnen.count = n; if (!n) return;
    this.nah = Math.min(1, this.nah + dt / 5);
    const r = 46 - 28 * this.nah - n * 1.6, h = 17 - n * 1.4;
    for (let i = 0; i < n; i++) {
      const a = this.t * (0.25 + 0.05 * n) + i * 6.2832 / n;
      this.m.position.set(ort.x + Math.cos(a) * r, ort.y + h + Math.sin(this.t * 2 + i * 2) * 0.35, ort.z + Math.sin(a) * r);
      this.m.lookAt(ort.x, ort.y + 1, ort.z); this.m.updateMatrix(); this.drohnen.setze(i, this.m.matrix);
    }
    this.drohnen.fertig(n, this.t);
  }

  aus() { this.g.visible = false; if (this.stufe) this.klang.polizei?.(false); this.stufe = 0; this.drohnen.count = 0; this._male(); }

  _lade() { if (!this.c || !this.held) return; const b = this.foto = new Image(); b.onload = () => this._male(); b.src = `zeichen/karten/tafel-${this.held}.webp`; }

  _male() {
    if (!this.c) return;
    const g = this.c.getContext('2d'), W = 512, T = 320, s = this.stufe > 1;
    g.fillStyle = s ? '#2a0710' : '#0d1a36'; g.fillRect(0, 0, W, T);
    g.textBaseline = 'middle'; const schrift = (px) => { g.font = `italic 900 ${px}px "Barlow Condensed",sans-serif`; };
    if (!s) { g.textAlign = 'center'; g.fillStyle = '#ffbc48'; schrift(96); g.fillText('METRO 9', W / 2, 140); g.fillStyle = '#c9d4ee'; schrift(36); g.fillText('BROOKLYN, THIS IS YOUR CITY', W / 2, 220); this.tex.needsUpdate = true; return; }
    g.fillStyle = this.an ? '#ff3a4a' : '#c8102e'; g.fillRect(0, 0, W, 70);
    g.textAlign = 'center'; g.fillStyle = '#fff'; schrift(54); g.fillText('WANTED BY AEGIS', W / 2, 38);
    const b = this.foto; if (b?.complete && b.naturalWidth) { const h = 232, w = Math.min(200, h * b.naturalWidth / b.naturalHeight); g.drawImage(b, 18, 80, w, h); }
    // no stars, no numbers, no level: only who and where (Justin, 31 Dec)
    g.textAlign = 'left'; g.fillStyle = '#c9d4ee'; schrift(34); g.fillText('LAST SEEN', 236, 112, 260);
    g.fillStyle = '#fff'; schrift(52); g.fillText((this.gebiet || 'BROOKLYN').toUpperCase(), 236, 166, 260);
    g.fillStyle = '#ffbc48'; schrift(34); g.fillText('KEEP YOUR DISTANCE', 236, 236, 260);
    g.fillStyle = '#c9d4ee'; schrift(30); g.fillText('REPORT ANY SIGHTING', 236, 278, 260);
    this.tex.needsUpdate = true;
  }
}
