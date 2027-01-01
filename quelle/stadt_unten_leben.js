// Who is in the camp below Station 9 and in the studio behind Blue Note Records (Justin, 31 Dec: every room as good as
// Nora's Kiosk). Who these people are and what they do is a proposal. They do not react yet and are in nobody's way.
// Only on the levels hoch and mittel: the weak ones are over their triangle budget already.
import * as THREE from 'three';
import { figurNetz } from './leute.js';
import { beimBlick, jedesBild, blickNeu } from './sicht.js';
import { TIEF } from './brooklynuntenplan.js';
import { studioWelt } from './raumlicht_studio.js';

const WEIT = 24, N = -Math.PI, BODEN_STUDIO = 0.155;
// [name, x, y, z, looks (rotation.y), size, what they do]
export const LEUTE_UNTEN = [
  ['kochen', 31.92, TIEF, 3.0, N, 0.98, 'ruehren'],           // at the pot on the camp stove
  ['kind', 24.6, TIEF, 3.5, -1.9, 0.68, 'spielen'],           // squats by the blocks in the play corner
  ['kerzen', 41.4, TIEF, 3.25, N + 0.25, 0.96, 'stehen'],     // in front of the pictures of the missing
  ['studio', ...studioWelt(11.15, BODEN_STUDIO, -11.55, Math.PI / 2), 1.0, 'stehen'],   // reads the wall of notes
];
const MAENTEL = [0x8a5a3a, 0xd9583f, 0x3a4a6a, 0x4a3a5a], WER = [1, 2, 3, 0];

export function richteUntenLeben(welt, { leute = null, stufe = () => 'hoch' } = {}) {
  const G = new THREE.Group(); G.name = 'unten_leute'; welt.add(G);
  const alle = LEUTE_UNTEN.map(([name, x, y, z, a, h, tut], i) => {
    const f = figurNetz(MAENTEL[i], leute, null, WER[i], null, { fein: true }); f.name = name;
    f.position.set(x, y, z); f.rotation.y = a; f.scale.setScalar(h); G.add(f);
    const T = f.children[0]?.teil; if (tut === 'spielen') f.userData.hocke?.(true);
    return { f, T, tut, x, z, da: false, phase: i * 1.7 };
  });
  beimBlick((o) => {
    const fein = !['niedrig', 'kartoffel'].includes(stufe());
    for (const m of alle) m.da = m.f.visible = fein && Math.hypot(o.x - m.x, o.z - m.z) < WEIT && (o.y < 0.5 || m.f.name === 'studio');
  });
  // small movements, by the clock: breathing for everyone, the spoon in the pot, the child rocking over its blocks
  jedesBild(() => {
    const t = performance.now() / 1000;
    for (const m of alle) {
      if (!m.da) continue; const s = Math.sin(t * 1.3 + m.phase);
      if (m.T?.rumpf && m.tut !== 'spielen') m.T.rumpf.rotation.x = (m.tut === 'ruehren' ? -0.07 : 0) + s * 0.012;
      if (m.T?.kopf) m.T.kopf.rotation.y = Math.sin(t * 0.31 + m.phase * 2) * 0.28;
      if (m.tut === 'ruehren' && m.T?.arm_r) { m.T.arm_r.rotation.x = 0.45 + Math.sin(t * 2.4) * 0.08; m.T.arm_r.rotation.z = Math.cos(t * 2.4) * 0.09; }
      if (m.tut === 'spielen') m.f.children[0].rotation.x = Math.sin(t * 1.1) * 0.05;
    }
  });
  blickNeu();
  return G;
}
