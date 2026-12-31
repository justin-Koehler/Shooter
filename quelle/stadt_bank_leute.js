// Who is in the Meridian Bank (stadt_bank.js): tellers, customers in a queue, the manager, advisers upstairs, and the guard
// robot walking its round. They do not react yet; that comes with the hold-ups.
import * as THREE from 'three';
import { figurNetz } from './leute.js';
import { aegisFigur } from './aegisfigur.js';
import { beimBlick, jedesBild, blickNeu } from './sicht.js';
import { BANK, FL, PERSONEN, RUNDE } from './stadt_bank.js';

const WEIT = 60, TEMPO = 0.9;
const MAENTEL = [0x1f4a3a, 0x8a5a3a, 0x4a6a8a, 0x7a3a4a, 0x5a7a4a, 0x6a5a8a, 0x8a7a3a];

export function richteBankEin(welt, { leute = null } = {}) {
  const G = new THREE.Group(); G.name = 'bank_leute'; welt.add(G);
  const kunden = [];
  PERSONEN.forEach(([x, z, a, y], i) => {
    // the staff (tellers, manager, advisers) wear the bank's green
    const dienst = i < 3 || i === 7 || i > 8, f = figurNetz(i === 7 ? 0x14161c : dienst ? MAENTEL[0] : MAENTEL[1 + i % 6], leute, null, i * 5 + 1, null, { fein: true });
    if (!dienst) kunden.push(f);
    f.position.set(x, y, z); f.rotation.y = a; G.add(f);
  });
  // the robot moves with every picture: where it is follows from the clock
  const R = aegisFigur('warden'), L = RUNDE.map((p, i) => { const q = RUNDE[(i + 1) % RUNDE.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), rund = L.reduce((a, b) => a + b, 0);
  const stelle = () => {
    let s = (performance.now() / 1000 * TEMPO) % rund, i = 0; while (s > L[i]) s -= L[i++];
    const p = RUNDE[i], q = RUNDE[(i + 1) % RUNDE.length], u = s / L[i];
    R.position.set(p[0] + (q[0] - p[0]) * u, FL, p[1] + (q[1] - p[1]) * u); R.rotation.y = Math.atan2(p[1] - q[1], q[0] - p[0]);
  };
  stelle(); G.add(R);
  // light falling in through the tall east windows, and the dust that turns in it
  const strahl = new THREE.MeshBasicMaterial({ color: '#ffe0a8', transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const P = [], staub = [];
  for (const z of [-59.6, -63.2, -66.8]) {
    const oben = [[-11.45, 5.1, z - 0.6], [-11.45, 5.1, z + 0.6]], unten = [[-17.6, FL + 0.02, z + 0.2], [-17.6, FL + 0.02, z + 2]];
    P.push(...oben[0], ...oben[1], ...unten[1], ...oben[0], ...unten[1], ...unten[0]);
    for (let i = 0; i < 90; i++) { const u = (i * 0.618) % 1, v = (i * 0.381) % 1; staub.push(-11.6 - 5.8 * u, 5 - (5 - FL) * u + (v - 0.5) * 0.5, z - 0.5 + 1.8 * ((i * 0.734) % 1) + u * 0.7); }
  }
  const netz = (a) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeBoundingSphere(); return g; };
  const licht = new THREE.Mesh(netz(P), strahl), koerner = new THREE.Points(netz(staub), new THREE.PointsMaterial({ color: '#fff0cc', size: 0.022, transparent: true, opacity: 0.6, depthWrite: false }));
  licht.renderOrder = 4; G.add(licht, koerner);
  // the red lamps of the alarm
  const rot = new THREE.Group(), lampe = new THREE.MeshBasicMaterial({ color: '#ff2a3a', toneMapped: false });
  for (const [x, z] of [[-26.25, -60], [-26.25, -65], [-11.55, -61.5], [-18.9, -57.55]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lampe); m.position.set(x, 4.35, z); rot.add(m); }
  rot.visible = false; G.add(rot);
  let unruhe = false;
  jedesBild(() => {
    if (!G.visible) return;
    stelle(); const t = performance.now() / 1000;
    koerner.position.y = Math.sin(t * 0.21) * 0.12; koerner.position.x = Math.sin(t * 0.13) * 0.18;
    if (BANK.alarm !== unruhe) { unruhe = BANK.alarm; for (const f of kunden) f.userData.hocke?.(unruhe); }
    rot.visible = unruhe && t % 0.8 < 0.5;
  });
  beimBlick((o) => { G.visible = Math.hypot(o.x + 19, o.z + 68) < WEIT; });
  blickNeu();
}
