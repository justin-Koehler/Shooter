// Which cars a quarter has, and the solid boxes of every kind (measured from the models). No graphics here: the map needs it too.
import { schraegerKasten } from './kollision.js';

export const LACKE = ['#1f7f86', '#b13a2c', '#cdb588', '#3c5a86', '#5f7d45', '#8a3a52', '#d6c8ae', '#c98128', '#474c60', '#6fa39a'];
const MISCHUNG = {
  iron: ['lieferwagen', 'lieferwagen', 'lieferwagen', 'kombi', 'limousine', 'lieferwagen', 'kleinwagen'], hafen: ['lieferwagen', 'lieferwagen', 'kombi', 'limousine'], kraft: ['lieferwagen', 'lieferwagen', 'kombi', 'limousine'], depot: ['lieferwagen', 'lieferwagen', 'limousine', 'kombi'],
  downtown: ['taxi', 'limousine', 'taxi', 'helios', 'limousine', 'polizei', 'kombi', 'taxi'], heights: ['kombi', 'kleinwagen', 'kombi', 'limousine', 'kleinwagen', 'taxi'], andere: ['limousine', 'kleinwagen', 'taxi', 'limousine', 'kombi', 'lieferwagen', 'kleinwagen'],
};
export const _z = (v) => { const q = Math.sin(v * 12.9898) * 43758.5453; return q - Math.floor(q); };
export const wagenFuer = (viertel, x, z) => { const L = MISCHUNG[viertel] || MISCHUNG.andere; return { typ: L[Math.floor(_z(x * 0.37 + z) * L.length)], farbe: LACKE[Math.floor(_z(x + z * 0.61 + 3) * LACKE.length)] }; };

// solid: [half width, [x0, x1, top] …] in vehicle space, front +x
export const FESTES = {
  limousine: [0.97, [-2.59, 2.6, 0.95], [-1.6, 0.6, 1.5]], taxi: [0.97, [-2.59, 2.6, 0.95], [-1.6, 0.6, 1.52]], polizei: [0.97, [-2.59, 2.7, 0.95], [-1.6, 0.6, 1.52]], kleinwagen: [0.92, [-2.06, 2.1, 0.92], [-1.95, 0.4, 1.49]], kombi: [1.02, [-2.53, 2.6, 1.08], [-2.5, 0.8, 1.86]],
  helios: [1.0, [-2.52, 2.6, 0.95], [-1.6, 0.4, 1.44]], lieferwagen: [1.06, [-2.9, 2.86, 1.26], [-2.88, 1.35, 2.48]], kastenwagen: [1.2, [-3.88, 3.68, 1.38], [-3.88, 0.8, 3.34], [0.8, 2.3, 2.38]], krankenwagen: [1.18, [-3.65, 3.68, 1.36], [-3.65, 0.8, 2.95], [0.8, 2.3, 2.5]],
  muellwagen: [1.3, [-4.3, 4.05, 2.84], [-3.9, 1.9, 3.2]], bus: [1.27, [-5.78, 5.9, 3.1]], aegis: [1.3, [-3.5, 3.5, 1.7], [-3.5, 1.7, 2.67]], fahrrad: [0.24, [-0.88, 0.8, 0.95]], motorrad: [0.3, [-1.0, 1.04, 0.9]],
};
FESTES.taxi_offen = FESTES.taxi; FESTES.polizei_offen = FESTES.polizei;
// the boxes of a standing vehicle; a: its rotation.y
export function wagenKaesten(typ, x, z, a, y, extra = {}) {
  const [b, ...T] = FESTES[typ], c = Math.cos(a), s = -Math.sin(a), g = Math.abs(Math.sin(a * 2)) < 0.01;
  return T.map(([p, q, h]) => { const m = (p + q) / 2, cx = x + c * m, cz = z + s * m, w = q - p; if (!g) return schraegerKasten(cx, cz, w, b * 2, -a, y - 0.3, y + h, extra); const l = Math.abs(s) > 0.5, u = l ? b : w / 2, v = l ? w / 2 : b; return { ...extra, x0: cx - u, x1: cx + u, z0: cz - v, z1: cz + v, y0: y ? y - 0.3 : 0, y1: y + h }; });
}
