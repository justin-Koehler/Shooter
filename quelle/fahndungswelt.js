// The AEGIS wanted level shown in the world instead of a HUD bar: city screens put up your picture,
// sirens get louder (the drones are real robots: jagddrohnen.js). Screens are the city's news boards (METRO 9) while nobody looks for you.
// Screen spots are provisional until the World Designer places screens on the houses.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// [x, z, facing] — the plaza, Station 9 and Grand Avenue: all inside the small map (x -186..100, z -131..122)
export const ORTE = [[41, 29, 3.14], [56, 22, -1.57], [30, -5, 0]];
const HOCH = 4.2, B = 3.2, H = 2, MAX = 6;
// Helios protocol: where the searchlights hang (above the roofs around the middle of the city) and the black before the logo
const LICHTER = [[-45, -82], [-135, -82], [-45, 0], [-135, -5], [30, -82], [-45, -140]], OBEN = 30, SCHWARZ = 2.2;

const faerbe = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); return g; };
const kasten = (w, h, d, x, y, z, f) => faerbe(new THREE.BoxGeometry(w, h, d).translate(x, y, z), f);

export class Fahndungswelt {
  constructor(scene, boden, klang) {
    Object.assign(this, { klang, stufe: 0, held: null, blink: 0 });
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
    // a cone of light from the lamp down to the street; its tip sits in the origin so that it can be aimed
    const kegel = new THREE.CylinderGeometry(0.4, 4.5, 1, 14, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2);
    const schein = new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    this.strahler = LICHTER.map(([x, z]) => { const m = new THREE.Mesh(kegel, schein); m.position.set(x, OBEN, z); m.visible = false; g.add(m); return m; });
    this.boden = boden; this.zeit = 0; this.dunkel = 0;
    this._male();
  }

  // every frame of the open world. ort: the player { x, y, z }
  schritt(dt, stufe, held, gebiet = this.gebiet, ort = null) {
    this.g.visible = true;
    if (stufe !== this.stufe || held !== this.held || gebiet !== this.gebiet) {
      this.gebiet = gebiet;
      if (stufe !== this.stufe) this.klang.polizei?.(stufe > 1, 1 - stufe / MAX);   // Suspicion stays quiet: no siren, no screens
      if (stufe === MAX && this.stufe < MAX) this.dunkel = SCHWARZ;
      this.stufe = stufe; if (held !== this.held) { this.held = held; this._lade(); }
      this._male();
    }
    if (this.dunkel > 0 && (this.dunkel -= dt) <= 0) this._male();
    this._suchlicht(dt, ort);
    if (stufe && (this.blink += dt) > 0.6) { this.blink = 0; this.an = !this.an; this._male(); }
  }

  // Helios protocol only: the beams sweep the street round the spot they search, the near ones cross on it
  _suchlicht(dt, ort) {
    const an = this.stufe === MAX && this.dunkel <= 0 && !!ort; this.zeit += dt;
    this.strahler.forEach((m, i) => {
      m.visible = an; if (!an) return;
      const w = this.zeit * 0.5 + i * 2.1, dx = ort.x - m.position.x, dz = ort.z - m.position.z, f = Math.min(1, 55 / (Math.hypot(dx, dz) || 1));
      const x = m.position.x + dx * f + Math.sin(w) * 9, z = m.position.z + dz * f + Math.cos(w * 0.7) * 9;
      m.lookAt(x, this.boden(x, z), z); m.scale.set(1, 1, Math.hypot(x - m.position.x, OBEN, z - m.position.z));
    });
  }

  aus() { this.g.visible = false; if (this.stufe) this.klang.polizei?.(false); this.stufe = 0; this.dunkel = 0; this._male(); }

  _lade() { if (!this.c || !this.held) return; const b = this.foto = new Image(); b.onload = () => this._male(); b.src = `zeichen/karten/tafel-${this.held}.webp`; }

  _male() {
    if (!this.c) return;
    const g = this.c.getContext('2d'), W = 512, T = 320, s = this.stufe > 1;
    // Helios protocol: every screen goes black for a moment, then all show the HELIOS sign at once
    if (this.stufe === MAX && (this.dunkel > 0 || this.an)) {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, T);
      if (this.dunkel <= 0) {
        g.strokeStyle = '#ff3a4a'; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, 108, 48, 0, 7); g.stroke(); g.beginPath(); g.arc(W / 2, 108, 16, 0, 7); g.stroke();
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = 'italic 900 72px "Barlow Condensed",sans-serif'; g.fillText('HELIOS PROTOCOL', W / 2, 212);
        g.fillStyle = '#ff8a8a'; g.font = 'italic 900 40px "Barlow Condensed",sans-serif'; g.fillText('LEAVE THE STREETS', W / 2, 274);
      }
      this.tex.needsUpdate = true; return;
    }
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
