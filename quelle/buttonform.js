// Liest modelle/button.fig (werkzeuge/figuren/button.py): 'FIG1', Länge des Kopfs, JSON, Daten. Lage in 1/8192 m, Normalen 8 Bit.
import * as THREE from 'three';
const ART = { int16: Int16Array, int8: Int8Array, uint8: Uint8Array, uint16: Uint16Array };
const GROSS = { pos: 3, nor: 3, kamm: 3, ton: 3, farbe: 4, feld: 4, uv: 2, si: 4, sg: 4 }, NAME = { pos: 'position', nor: 'normal', kamm: 'kamm', ton: 'ton', farbe: 'farbe', feld: 'feld', uv: 'uv', si: 'skinIndex', sg: 'skinWeight' };
let F = null;
export const setzeButton = (bytes) => { F = lies(bytes); };
// aus helden.paket, erst wenn er gebraucht wird; hole(name) liefert die Bytes
export const ladeButton = async (hole) => { if (!F) { const b = await hole('button'); if (b && !F) setzeButton(b); } return !!F; };
export const buttonDa = () => !!F;
export const buttonForm = () => F;

export function lies(b) {
  const p = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (String.fromCharCode(...b.subarray(0, 4)) !== 'FIG1') throw new Error('button.fig: wrong format');
  const n = p.getUint32(4, true), kopf = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))), netze = {};
  const hol = ([ort, art, zahl]) => { const T = ART[art], a = 8 + n + ort; return new T(b.slice(a, a + zahl * T.BYTES_PER_ELEMENT).buffer); };
  for (const name in kopf.netze) {
    const g = new THREE.BufferGeometry(), N = kopf.netze[name];
    for (const k in N) {
      if (k === 'idx') { g.setIndex(new THREE.BufferAttribute(hol(N[k]), 1)); continue; }
      let a = hol(N[k]); if (k === 'pos') a = Float32Array.from(a, (x) => x / 8192);
      g.setAttribute(NAME[k], new THREE.BufferAttribute(a, GROSS[k], k !== 'pos' && k !== 'si'));
    }
    netze[name] = g;
  }
  return { netze, knochen: kopf.knochen.map(([name, eltern, x, y, z]) => ({ name, eltern, ort: new THREE.Vector3(x, y, z) })), risse: kopf.risse, arm: kopf.arm };
}
