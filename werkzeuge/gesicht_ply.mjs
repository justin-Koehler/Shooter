// Kopf aus dem Gesichtsbaukasten als PLY mit Farben (für Blender): node werkzeuge/gesicht_ply.mjs JONAS ziel.ply
// Danach liegen je Mimik (laecheln, ernst, schmerz) weitere Dateien daneben, mit derselben Punktfolge (Shape Keys). Augäpfel: ziel_auge.ply, Mittelpunkt x ±0,0455, y 0,151, z 0,1005.
import { writeFileSync } from 'node:fs';
import * as G from '../quelle/gesicht.js';
const [, , wer = 'JONAS', ziel = wer.toLowerCase() + '.ply'] = process.argv, g = G.baueGesicht(G[wer], 1);
const srgb = (c) => Math.round(255 * Math.max(0, Math.min(1, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)));
function ply(pfad, geo, farbe, dazu) {
  const P = geo.attributes.position, C = geo.attributes[farbe], I = geo.index, z = [`ply\nformat ascii 1.0\nelement vertex ${P.count}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face ${I.count / 3}\nproperty list uchar int vertex_indices\nend_header`];
  for (let i = 0; i < P.count; i++) z.push([0, 1, 2].map((k) => (P.array[i * 3 + k] + (dazu ? dazu.array[i * 3 + k] : 0)).toFixed(6)).join(' ') + ' ' + [0, 1, 2].map((k) => srgb(C.array[i * 3 + k])).join(' '));
  for (let i = 0; i < I.count; i += 3) z.push(`3 ${I.array[i]} ${I.array[i + 1]} ${I.array[i + 2]}`); writeFileSync(pfad, z.join('\n') + '\n');
}
ply(ziel, g.haut, 'color'); ply(ziel.replace('.ply', '_auge.ply'), g.auge, 'farbe'); g.haut.morphAttributes.position.forEach((m) => ply(ziel.replace('.ply', `_${m.name}.ply`), g.haut, 'color', m));
