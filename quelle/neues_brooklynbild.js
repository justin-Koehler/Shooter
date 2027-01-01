// What cutscene 02 shows (neues_brooklyn.js): mother and daughter, Jonas a few steps behind, a colleague beside him, and
// past his shoulder the changed city. Watched or skipped, the state afterwards is the same.
import * as THREE from 'three';
import { Schlussszene, DAUER, ZUG_AB, SILHOUETTE, TITEL } from './neues_brooklyn.js';
import { anLinie } from './brooklynplan.js';
import { FIGUR } from './erste_grenze.js';

export const ENDE_ORT = [33, 39], ENDE_GIER = Math.PI / 2;   // facing west, to the elevated line
const V = (x, y, z) => new THREE.Vector3(x, y, z), weich = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// camera: [second, from, look at]
const BLICKE = [
  [0, V(35.8, 2.4, 38.6), V(27, 1.1, 39)],
  [9, V(36.4, 2.6, 39.6), V(26, 1.6, 38)],
  [16.5, V(31, 7, 40), V(10, 6, 24)],
  [19.5, V(31.3, 1.8, 37.7), V(33, 1.42, 39.1)],   // close: the radio in his hand
  [24.5, V(31.6, 1.75, 38), V(33, 1.48, 39.1)],
  [27, V(31, 5.5, 39), V(15, 8.5, 28)],
  [31, V(31, 5.5, 39), V(15, 8.5, 28)],
  [DAUER, V(33.2, 1.72, 39), V(23, 1.7, 39)],
];
export function blick(t) {
  let i = 1; while (i < BLICKE.length - 1 && BLICKE[i][0] < t) i++;
  const [t0, a, c] = BLICKE[i - 1], [t1, b, e] = BLICKE[i], u = weich((t - t0) / (t1 - t0));
  return [a.clone().lerp(b, u), c.clone().lerp(e, u)];
}

// keys [second, value]: eased in between, held at both ends
export function lauf(K, t) {
  let i = 1; while (i < K.length - 1 && K[i][0] < t) i++;
  const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * weich((t - a) / (b - a));
}
// what Jonas does: watches them, turns to Diaz, looks up at the elevated line, looks at the radio, lifts it, answers, looks at the train
export const JONAS = {
  kopfX: [[0, 0.12], [8, 0.08], [10, -0.34], [16.8, -0.3], [18.2, 0.42], [21, 0.4], [22, 0.06], [28.4, 0.08], [29.6, -0.28], [32, -0.25], [34, 0]],
  kopfY: [[4.6, 0], [5.6, 0.55], [7.4, 0.5], [8.4, 0], [10, -0.2], [16.8, -0.2], [17.8, -0.25], [21, -0.2], [22, 0]],
  armX: [[17.2, 0], [18.6, -0.55], [21, -0.6], [22, -1.08], [28.2, -1.08], [29.6, -0.5], [31, -0.45], [33, 0]],
  armZ: [[17.2, 0], [18.6, 0.2], [21, 0.22], [22, 0.46], [28.2, 0.46], [29.6, 0.18], [33, 0]],
};
const FUNK = new THREE.BoxGeometry(0.075, 0.17, 0.045), ANTENNE = new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6).translate(0.022, 0.14, 0);
const FUNKSTOFF = new THREE.MeshStandardMaterial({ color: '#23232b', roughness: 0.6 }), LAMPE = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.2, 0.8) });
function funkgeraet() {
  const o = new THREE.Group(), l = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), LAMPE); l.position.set(-0.02, 0.06, 0.024);
  o.add(new THREE.Mesh(FUNK, FUNKSTOFF), new THREE.Mesh(ANTENNE, FUNKSTOFF), l); return o;
}
// the parts of a bystander figure (leute.js): +x lifts an arm forward, -x leans the body forward
const glied = (f, n) => f.getObjectByName(n);
function pose(f, n, x, y = 0, z = 0) { const g = glied(f, n); if (g) g.rotation.set(x, y, z); }

function titel() {
  const t = document.createElement('div'); t.innerHTML = `<div style="font-size:clamp(34px,7vw,84px);letter-spacing:.18em">${TITEL[0]}</div><div style="font-size:clamp(16px,2.6vw,30px);letter-spacing:.62em;color:#ffc24a">${TITEL[1]}</div>`;
  t.style.cssText = 'position:fixed;left:0;right:0;top:22vh;text-align:center;color:#f7ecd4;font-family:"Barlow Condensed",sans-serif;font-weight:800;font-style:italic;text-shadow:0 3px 0 #1a1420,0 0 24px #0008;pointer-events:none;z-index:12;opacity:0;transition:opacity 1.2s';
  document.body.append(t); requestAnimationFrame(() => requestAnimationFrame(() => { t.style.opacity = '1'; }));
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 1400); }, 5000); return t;
}

class Film {
  constructor(S) {
    this.S = S; const d = S.d, B = S.bild; this.weg = false; this.fov = d.kamera.fov; B.raeume('relief'); B.raeume('zaun'); B.raeume('schluss'); S.relief = [];
    d.spieler.setzeOrt(ENDE_ORT[0], ENDE_ORT[1], ENDE_GIER, 0.3); d.spieler.gesperrt = true; d.eingabe.feuer = false; document.body.classList.add('film');
    const G = 'schluss', mensch = (x, z, i, o) => B.mensch(x, z, i, { gruppe: G, ...o });
    this.mutter = mensch(29.8, 37.38, FIGUR.mutter, { gier: 0, farbe: '#b0564a' }).fig;   // face to face, she takes her in her arms
    this.tochter = mensch(29.84, 37.82, FIGUR.kind, { kind: true, gier: Math.PI, farbe: '#d9a32b' }).fig;
    this.jonas = B.held('funke'); if (this.jonas) { B.ort(this.jonas, ENDE_ORT[0], ENDE_ORT[1], -Math.PI / 2); B._dazu(this.jonas, null, G); }
    const T = this.jonas?.teil; if (T?.waffe && T.arm_r) { T.waffe.visible = false; this.funk = funkgeraet(); this.jonas.updateMatrixWorld(true); T.arm_r.worldToLocal(T.waffe.getWorldPosition(this.funk.position)); T.arm_r.add(this.funk); }   // the radio where the rifle was
    this.diaz = B.wehrmann('wehr2', 35, 42.5, { gier: -2.4, gruppe: G });
    // the changed city: fires far off, a crowd at a checkpoint, missing posters, searchlights
    for (const [x, z, g] of [[-6, 4, 1.8], [9, -14, 2.2], [2, 52, 1.6]]) B.feuer(x, z, g, G);
    for (let i = 0; i < 7; i++) mensch(16.5 + (i % 4) * 0.9, 24 + Math.floor(i / 4) * 1.1, i, { gier: Math.PI });
    B.zaun(18.5, 19, 23, G); B.roboter(19.4, 21, Math.PI / 2, G);
    for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), new THREE.MeshBasicMaterial({ color: '#efe6cf' })); B.ort(p, 19.05, 35.6 + i * 0.5, Math.PI / 2, 1.3 + (i % 2) * 0.12); B._dazu(p, null, G); }
    mensch(20, 36.3, 5, { gier: -Math.PI / 2 });
    for (const [x, z, p] of [[4, 20, 0], [30, 8, 2], [-8, 40, 4]]) {
      const k = new THREE.Mesh(new THREE.ConeGeometry(3, 34, 20, 1, true).translate(0, -17, 0).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      B.ort(k, x, z); B._dazu(k, (q, dt) => { q.t += dt; k.rotation.z = Math.sin(q.t * 0.5 + p) * 0.35; }, G);
    }
    d.kulisse.riss(-30, 34, 10, 7, Math.PI / 2, 0);
    this.szene = new Schlussszene(this);
    this.tasteUhr = (e) => { if (!d.lauf.pause && ['Space', 'Enter', 'KeyF'].includes(e.code)) { e.preventDefault(); this.weg = true; } };
    addEventListener('keydown', this.tasteUhr);
    this.tipp = document.createElement('div'); this.tipp.textContent = d.handy ? 'Tap here to skip' : 'Space · skip';
    this.tipp.style.cssText = 'position:fixed;right:18px;bottom:calc(9vh + 10px);z-index:12;color:#f4e6c8;opacity:.7;font:600 14px "Barlow Condensed",sans-serif;text-transform:uppercase;padding:6px';
    this.tipp.addEventListener('pointerdown', () => { this.weg = true; }); document.body.append(this.tipp);
  }
  kamera(dt) {
    const d = this.S.d; d.kulisse.leben(dt); if (this.zug) d.kulisse.fahre(dt, []);
    if (this.weg) { this.szene.fertig = true; return this.ab(); }
    if (this.szene.schritt(dt)) this.ab();
  }
  satz(wer, text) { this.S._funk(wer, text); }
  rauschen() { const k = this.S.d.klang; if (k.ctx) k._stoss(0.9, 2600, 0.12, 'bandpass', 1.2); }
  bild(t) {
    const d = this.S.d, c = d.kamera, [von, auf] = blick(t); c.position.copy(von); c.up.set(0, 1, 0); c.lookAt(auf); if (c.fov !== 52) { c.fov = 52; c.updateProjectionMatrix(); }
    if (this.diaz && t > 1) { const f = this.diaz.fig, z = Math.max(40.3, 42.5 - (t - 1) * 0.8); f.position.set(35 - Math.min(1.8, t - 1), f.position.y, z); f.userData.gehe?.(z > 40.3 ? Math.sin(t * 6) * 0.5 : 0); if (z <= 40.3) f.rotation.y = -Math.PI / 2; const k = f.children[0]?.teil?.kopf; if (k) k.rotation.y = lauf([[3.8, 0], [4.6, -0.9], [8.5, -0.9], [10, -0.2]], t); }
    this.gesten(t);
    // the empty train, northbound along the line
    if (t >= ZUG_AB && !this.zug && d.bahn) { this.zug = d.kulisse.bahnAn(d.bahn, 147, ['zu', 'zu', 'zu'], { v: 14 }); this.kind = new THREE.Mesh(new THREE.CircleGeometry(0.2, 10), new THREE.MeshBasicMaterial({ color: 0x0b0814 })); this.kind.scale.set(1, 1.6, 1); this.S.bild.g.add(this.kind); }
    if (this.zug) {
      const l = this.zug.wagen?.[1]?.lage; this.kind.visible = !!l && t >= SILHOUETTE[0] && t < SILHOUETTE[1];
      if (l) { const o = anLinie(l.z), s = von.x > o.x ? 1 : -1; this.kind.position.set(l.x + s * 1.62, 9.6, l.z); this.kind.rotation.y = s * Math.PI / 2; }
    }
  }
  gesten(t) {
    const u = weich((t - 0.6) / 1.6), nach = Math.sin(t * 1.3) * 0.02;   // the embrace closes, then they only breathe and rock
    pose(this.mutter, 'rumpf', -0.42 * u + nach);
    pose(this.mutter, 'kopf', -0.2 * u, 0, 0.18 * u);
    for (const [s, q] of [['l', 1], ['r', -1]]) { pose(this.mutter, 'arm_' + s, 1.25 * u, 0, q * 0.28 * u); pose(this.mutter, 'unterarm_' + s, 0.55 * u, 0, q * 0.5 * u); }
    for (const [s, q] of [['l', 1], ['r', -1]]) { pose(this.tochter, 'arm_' + s, 1.75 * u, 0, q * 0.2 * u); pose(this.tochter, 'unterarm_' + s, 0.7 * u, 0, q * 0.6 * u); }
    pose(this.tochter, 'rumpf', -0.1 * u - nach); pose(this.tochter, 'kopf', 0.1 * u, 0, -0.25 * u);
    const T = this.jonas?.teil; if (!T) return;
    if (T.kopf) T.kopf.rotation.set(lauf(JONAS.kopfX, t), lauf(JONAS.kopfY, t), 0, 'YXZ');
    if (T.arm_r) { T.arm_r.rotation.x = lauf(JONAS.armX, t); T.arm_r.rotation.z = lauf(JONAS.armZ, t); }
    if (this.funk) this.funk.rotation.x = -lauf(JONAS.armX, t);   // it stays upright while the arm comes up
  }
  ab() {
    const S = this.S, d = S.d; if (S.film !== this) return; S.film = null; removeEventListener('keydown', this.tasteUhr); this.tipp.remove(); document.body.classList.remove('film');
    if (this.zug) { d.kulisse.bahnWeg(this.zug); S.bild.g.remove(this.kind); this.zug = null; } d.kulisse.leeren(); S.bild.raeume('schluss');
    d.kamera.fov = this.fov; d.kamera.updateProjectionMatrix(); d.spieler.setzeOrt(ENDE_ORT[0], ENDE_ORT[1], ENDE_GIER, 0.3); d.spieler.gesperrt = false; d.eingabe.einmal.clear();
    this.szene.fertig = true; if (S.an && S.w.s.aktiv === 'sekunden' && d.lauf.art === 'kampagne' && !d.lauf.tot) titel();
  }
}

export const SCHLUSSTEIL = {
  ereignisse: {},
  szeneAn(S, d, s) { if (d.szene !== 'schluss') return; S.film?.ab(); S.d.lauf.kampagne.w.marke(null); s.film = S.film = new Film(S); },
  szene(S, d, s) { return d.szene !== 'schluss' ? undefined : s.film.szene.fertig && !S.film; },
  takt(S) { const s = S.d.lauf.art === 'kampagne' && !S.d.lauf.tot && S.d.lauf.kampagne?.s; if (S.film && s?.d.szene !== 'schluss') S.film.ab(); },
};
