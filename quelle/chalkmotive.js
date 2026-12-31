// Chalks Graffiti-Motive (Justin, 31. Dezember): T öffnet ein kleines Menü, gesprüht wird dezent und matt. Das erste Motiv ist eine Krone,
// weitere kommen später durch Missionen und Erfolge: dafür schalteFrei(id). Ein neues Motiv ist eine Zeile in MOTIVE (malt auf 256 × 256).
import * as THREE from 'three';

const SPEICHER = 'pantheon_graffiti', ZAHL = 8, PLAETZE = 4;   // so viele Sprühbilder bleiben; Felder im Menü
export const MOTIVE = [
  { id: 'krone', name: 'Crown', frei: true, mal(x) {
    x.lineJoin = x.lineCap = 'round';
    const form = () => { x.beginPath(); for (const [a, b] of [[48, 178], [36, 70], [92, 120], [128, 48], [164, 120], [220, 70], [208, 178]]) x.lineTo(a, b); x.closePath(); };
    for (const [farbe, dick] of [['#1d1830', 22], ['#ffbe1a', 12]]) { x.strokeStyle = farbe; x.lineWidth = dick; form(); x.stroke(); x.beginPath(); x.moveTo(54, 206); x.quadraticCurveTo(128, 196, 204, 204); x.stroke(); }
    x.lineWidth = 6; x.beginPath(); x.moveTo(78, 208); x.lineTo(78, 232); x.stroke();   // ein Tropfen Farbe läuft
  } },
];
const offen = () => { try { const l = JSON.parse(localStorage.getItem(SPEICHER)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
export const freie = () => { const l = offen(); return MOTIVE.filter((m) => m.frei || l.includes(m.id)); };
export function schalteFrei(id) {
  const l = offen(); if (l.includes(id) || !MOTIVE.some((m) => m.id === id)) return false;
  try { localStorage.setItem(SPEICHER, JSON.stringify([...l, id])); } catch (e) { return false; } return true;
}
const bild = (m) => { const c = document.createElement('canvas'); c.width = c.height = 256; m.mal(c.getContext('2d')); return c; };

// Bemalte Flächen, Rahmen und Simse liegen vor der festen Wand: nur in der Tiefe 30 cm nach vorn (wie Doodles Wandbild)
function ueberPutz(m) {
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 pv=mvPosition; pv.z=min(pv.z+.3,-.2); vec4 qv=projectionMatrix*pv; gl_Position.z=qv.z/qv.w*gl_Position.w;'); };
  m.customProgramCacheKey = () => 'chalkmotiv';
}

export class Motive {
  constructor(welt, hud) {
    this.welt = welt; this.liste = []; this.nr = 0; this.stoffe = new Map(); this.flaeche = new THREE.PlaneGeometry(1.1, 1.1);
    const F = this.menue = document.createElement('div'); F.id = 'chalk-motive'; F.hidden = true; hud.append(F);
  }
  get offen() { return !this.menue.hidden; }
  zeige(an) {
    const F = this.menue; F.hidden = !an; if (!an) return; const f = freie(); F.replaceChildren();
    for (let i = 0; i < Math.max(PLAETZE, f.length); i++) {
      const k = document.createElement('div'), m = f[i]; if (m) k.append(bild(m)); else k.className = 'zu';
      k.insertAdjacentHTML('beforeend', `<b>${m ? `${i + 1} ${m.name}` : 'Locked'}</b>`); F.append(k);
    }
    F.insertAdjacentHTML('beforeend', '<p>1 or click: spray · T: close · more from missions and achievements</p>');
  }
  // p: getroffener Punkt, n: Flächennormale, gier: Blickrichtung (auf dem Boden steht das Bild aufrecht vor ihm)
  spruehe(i, p, n, gier) {
    const m = freie()[i]; if (!m) return false;
    let s = this.stoffe.get(m.id); if (!s) { const t = new THREE.CanvasTexture(bild(m)); t.colorSpace = THREE.SRGBColorSpace; this.stoffe.set(m.id, s = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: 0.8, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); ueberPutz(s); }
    const o = this.liste[this.nr] || (this.liste[this.nr] = new THREE.Mesh(this.flaeche, s)); this.nr = (this.nr + 1) % ZAHL;
    o.material = s; o.visible = true; o.renderOrder = 3; o.receiveShadow = true; o.position.set(p.x + n.x * 0.025, p.y + n.y * 0.025, p.z + n.z * 0.025);
    if (Math.abs(n.y) > 0.7) o.rotation.set(-Math.PI / 2, gier, 0, 'YXZ'); else o.rotation.set(0, Math.atan2(n.x, n.z), 0, 'XYZ');
    this.welt.add(o); return true;
  }
  leeren() { for (const o of this.liste) o.visible = false; this.zeige(false); }
}
