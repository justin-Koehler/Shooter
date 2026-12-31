// Drawn pictures of the menu: the three mode cards, Funke's portrait in the HUD, the award signs. Plain SVG, no files.
import { hauptriss } from './risslinien.js';
import { zufall as rng } from './zufall.js';

const pfad = (p, x, y, s) => 'M' + p.map(([a, b]) => `${(x + a * s).toFixed(1)} ${(y - b * s).toFixed(1)}`).join('L');
// Before the light of the Fracture the other two are dark shapes with a golden and a violet edge: Ballast (a picture made by
// werkzeuge/kartenbilder.py) and Patch, a small repair robot. INSELN: pieces of the city that float before the portal.
const RAND = (d) => `<g stroke-linejoin="round"><path d="${d}" fill="#a344ff" stroke="#a344ff" stroke-width="5" transform="translate(-3 0)"/><path d="${d}" fill="#ffc857" stroke="#ffc857" stroke-width="4" transform="translate(3 -1)"/><path d="${d}" fill="#22103f"/></g>`;
const PATCH = 'M58 26L56 6h4l3 20h20q14 0 15 14v18q-1 12-13 13l2 6 17 5 9 24-6 24-9-2 1-20-7-10-2 30 6 34h9v8H72l-3-34h-6l-3 34H34v-8h9l6-34-2-30-7 10 1 20-9 2-6-24 9-24 17-5 2-6q-13-1-14-13V40q1-14 15-14z';
export const SCHATTEN = {
  ballast: '<img class="ballast" src="zeichen/karten/ballast.webp" alt="">',
  patch: `<svg class="patch" viewBox="0 0 130 186">${RAND(PATCH)}<g fill="none" stroke="#6d3fc0" stroke-width="3"><path d="M46 88h42v28H46z"/><path d="M67 94v16M59 102h16" stroke="#48e5ab"/></g><circle cx="58" cy="6" r="5" fill="#48e5ab"/><path d="M40 28q25-8 50 0v18q-25 8-50 0z" fill="#140828"/></svg>`,
  inseln: `<svg class="inseln" viewBox="0 0 320 420">${[[60, 300, 1.5], [262, 330, 1.05], [280, 120, 0.7], [44, 110, 0.55], [168, 372, 0.8]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) rotate(${i * 23 - 30}) scale(${s})"><path d="M-30 6L-20 28 -4 24 4 38 22 22 32 6z" fill="#2b1552"/><path d="M-30 6L-20 28 -4 24 4 38 8 6z" fill="#46227e"/><path d="M-26-24h20V6h-20zM16-14h12V6H16z" fill="#a8483f"/><path d="M-4-40h18V6H-4z" fill="#c9604a"/><path d="M-26-24h7V6h-7zM-4-40h6V6h-6z" fill="#6d2f58"/><path d="M-32 5h66v4h-66z" fill="#6a6f92"/><path d="M-15-18h4v6h-4zM-15-7h4v6h-4zM5-34h4v6H5zM5-23h4v6H5zM5-12h4v6H5zM20-8h4v6h-4z" fill="#ffd98a"/></g>`).join('')}</svg>`,
};
const Z = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
export const ORDEN = {
  crosshair: Z('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>'), chain: Z('<path d="M4 18L9 6l3 7 3-9 5 14"/>'), crown: Z('<path d="M4 18V7l5 4 3-6 3 6 5-4v11z"/>'), door: Z('<path d="M5 21V3h9v18M14 12h7m-3-3l3 3-3 3"/>'),
  flame: Z('<path d="M12 3q6 6 5 11a5 5 0 0 1-10 0q0-3 2-5 0 3 2 3 2-3 1-9z"/>'), shield: Z('<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6z"/>'), gear: Z('<circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/>'),
};
