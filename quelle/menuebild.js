// Drawn pictures of the menu: the three mode cards, Funke's portrait in the HUD, the award signs. Plain SVG, no files.
import { hauptriss } from './risslinien.js';
import { zufall as rng } from './zufall.js';

const pfad = (p, x, y, s) => 'M' + p.map(([a, b]) => `${(x + a * s).toFixed(1)} ${(y - b * s).toFixed(1)}`).join('L');
// the rift as SVG: opening and lines
export function rissBild(x, y, s, { seed = 5, innen = '#3a1478' } = {}) {
  const g = hauptriss(seed), offen = pfad([...g.links, ...g.rechts.slice().reverse()], x, y, s) + 'Z';
  return { offen, svg: `<path d="${offen}" fill="${innen}"/>` + g.linien.map((l) => `<path d="${pfad(l.p, x, y, s)}" fill="none" stroke="#ffc857" stroke-linejoin="round" stroke-width="${Math.max(0.8, l.w[0] * s * 0.9).toFixed(1)}"/>`).join('') };
}
// a row of towers; kopf: hanging from above
export function tuerme(seed, b, grund, hoch, farbe, licht, kopf = false) {
  const r = rng(seed); let x = -10, s = '';
  while (x < b) {
    const w = 18 + r() * 34, h = hoch * (0.35 + 0.65 * r()), y = kopf ? grund : grund - h; s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${farbe}"/>`;
    for (let i = 5; i < w - 6; i += 8) for (let j = 8; j < h - 8; j += 11) if (r() < 0.32) s += `<rect x="${(x + i).toFixed(0)}" y="${(y + j).toFixed(0)}" width="4" height="6" fill="${licht}"/>`;
    x += w + 2;
  }
  return s;
}
// Before the light of the Fracture the other two are dark shapes with a golden and a violet edge: Ballast (a picture made by
// werkzeuge/kartenbilder.py) and Patch, a small repair robot. INSELN: pieces of the city that float before the portal.
const RAND = (d) => `<g stroke-linejoin="round"><path d="${d}" fill="#a344ff" stroke="#a344ff" stroke-width="5" transform="translate(-3 0)"/><path d="${d}" fill="#ffc857" stroke="#ffc857" stroke-width="4" transform="translate(3 -1)"/><path d="${d}" fill="#22103f"/></g>`;
const PATCH = 'M58 26L56 6h4l3 20h20q14 0 15 14v18q-1 12-13 13l2 6 17 5 9 24-6 24-9-2 1-20-7-10-2 30 6 34h9v8H72l-3-34h-6l-3 34H34v-8h9l6-34-2-30-7 10 1 20-9 2-6-24 9-24 17-5 2-6q-13-1-14-13V40q1-14 15-14z';
export const SCHATTEN = {
  ballast: '<img class="ballast" src="zeichen/karten/ballast.webp" alt="">',
  patch: `<svg class="patch" viewBox="0 0 130 186">${RAND(PATCH)}<g fill="none" stroke="#6d3fc0" stroke-width="3"><path d="M46 88h42v28H46z"/><path d="M67 94v16M59 102h16" stroke="#48e5ab"/></g><circle cx="58" cy="6" r="5" fill="#48e5ab"/><path d="M40 28q25-8 50 0v18q-25 8-50 0z" fill="#140828"/></svg>`,
  inseln: `<svg class="inseln" viewBox="0 0 320 420">${[[60, 300, 1.5], [262, 330, 1.05], [280, 120, 0.7], [44, 110, 0.55], [168, 372, 0.8]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) rotate(${i * 23 - 30}) scale(${s})"><path d="M-30 6L-20 28 -4 24 4 38 22 22 32 6z" fill="#2b1552"/><path d="M-30 6L-20 28 -4 24 4 38 8 6z" fill="#46227e"/><path d="M-26-24h20V6h-20zM16-14h12V6H16z" fill="#a8483f"/><path d="M-4-40h18V6H-4z" fill="#c9604a"/><path d="M-26-24h7V6h-7zM-4-40h6V6h-6z" fill="#6d2f58"/><path d="M-32 5h66v4h-66z" fill="#6a6f92"/><path d="M-15-18h4v6h-4zM-15-7h4v6h-4zM5-34h4v6H5zM5-23h4v6H5zM5-12h4v6H5zM20-8h4v6h-4z" fill="#ffd98a"/></g>`).join('')}</svg>`,
};
// Funke in the HUD: helmet, visor whose light is his look, breathing mask. States are classes on the box (stil.css).
export const PORTRAET = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 100q2-26 24-30h36q22 4 24 30z" fill="#ff7a1f"/><path d="M34 70h32l-8 30H42z" fill="#2a2d33"/><path d="M26 42h48v22q0 18-24 20-24-2-24-20z" fill="#2a2d33"/>
<path d="M18 42Q18 12 50 12t32 30l8 6v5H10v-5z" fill="#f4ead6"/><path d="M50 12q32 0 32 30l8 6v5H62q6-26-12-41z" fill="#cbbda2"/><path d="M42 16h16l3 20-11 6-11-6z" fill="#ff7a1f"/><path d="M50 21l4 8-4 7-4-7z" fill="#ffc857"/>
<path d="M22 50h56l-5 14H27z" fill="#0c1b2c"/><g class="augen" fill="#42d9ff"><path class="a-ruhig" d="M31 54h14v5H31zM55 54h14v5H55z"/><path class="a-wut" d="M31 53l14 4v4H31zM69 53l-14 4v4h14z"/><path class="a-sorge" d="M31 60l14-6v4l-14 6zM69 60l-14-6v4l14 6z"/><path class="a-zu" d="M32 57h12v2H32zM56 57h12v2H56z"/><path class="a-froh" d="M31 60q7-8 14 0h-3q-4-4-8 0zM55 60q7-8 14 0h-3q-4-4-8 0z"/></g>
<circle cx="50" cy="76" r="10" fill="#4a4f59"/><circle cx="50" cy="76" r="5" fill="#ff614d"/><circle cx="33" cy="74" r="5" fill="#4a4f59"/><circle cx="67" cy="74" r="5" fill="#4a4f59"/></svg>`;
const Z = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
export const ORDEN = {
  crosshair: Z('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>'), chain: Z('<path d="M4 18L9 6l3 7 3-9 5 14"/>'), crown: Z('<path d="M4 18V7l5 4 3-6 3 6 5-4v11z"/>'), door: Z('<path d="M5 21V3h9v18M14 12h7m-3-3l3 3-3 3"/>'),
  flame: Z('<path d="M12 3q6 6 5 11a5 5 0 0 1-10 0q0-3 2-5 0 3 2 3 2-3 1-9z"/>'), shield: Z('<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6z"/>'), gear: Z('<circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/>'),
};
