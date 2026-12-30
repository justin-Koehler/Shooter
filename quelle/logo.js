// The PANTHEON logo and its sign (Justin, 30 Dec, 04:57): broad heavy letters, cream white and flat, one dark violet shadow
// set off below; the A is the Fracture itself; one golden crack runs from it through the whole word; small chips knocked out of
// the edges as if drawn by hand. No glow, no gradient play: it has to work in a single colour (logoEinfarbig).
// Plain SVG text without files, used by menu, intro, loading screen and icons (werkzeuge/logo.mjs writes the static ones).
const RISS_A = 'M47 5L36 30 43 41 28 66 36 78 22 105H72L59 80 66 68 52 47 60 34Z';   // the gash inside the A
const HERZ = 'M48 20L43 36 49 47 40 67 48 79 44 101M48 79L55 92';
// [advance, path]; 100 high, even-odd: a second outline is a hole
const ZEICHEN = [
  [85, 'M0 9L9 0H69L85 16V54L70 70H33V88L20 101H0ZM33 24V46H46L52 40V29L47 24Z'],
  [96, 'M-2 100L29 5 36 0H60L67 5 98 100Z'],
  [90, 'M0 8L9 -1H29L57 41V0H90V92L80 101H61L33 59V100H0Z'],
  [84, 'M6 0H86L78 27H59V91L48 101H26V27H-1Z'],
  [88, 'M0 9L9 0H33V35H55V-1H88V91L78 100H55V62H33V101H0Z'],
  [72, 'M0 9L9 0H75L66 26H33V38H63L55 62H33V74H74L65 100H0Z'],
  [90, 'M0 17L17 0H74L90 17V83L73 100H17L0 84ZM33 29V73H50L57 66V29H39Z'],
  [90, 'M0 8L9 -1H29L57 41V0H90V92L80 101H61L33 59V100H0Z'],
];
const LUECKE = 6, ORT = []; let x0 = 0; for (const [w] of ZEICHEN) { ORT.push(x0); x0 += w + LUECKE; }
const BREIT = x0 - LUECKE;
export const LOGO_MASS = [BREIT + 46, 134];   // size of the viewBox
// the crack: rises from the foot of the A to the top of the last letters, never level, so that it does not read as a line through the word
const SPRUNG = [[118, 121, 0], [150, 96, 3], [176, 99, 3.8], [204, 82, 4.4], [238, 85, 4.6], [262, 68, 5], [300, 73, 5], [326, 55, 5.4], [352, 62, 5.2], [377, 44, 5.4], [416, 49, 4.6], [444, 31, 4.6], [482, 38, 4], [514, 20, 3.8], [548, 24, 3], [578, 8, 2.4], [622, 2, 1.4], [650, -12, 0]];
const AESTE = 'M204 82L198 64 207 50M262 68L272 86 266 106M326 55L320 36 330 20 324 -6M377 44L388 66 382 82 391 107M444 31L440 12 448 -6M482 38L490 58 484 76M548 24L560 40';
const band = (k, m = 0) => 'M' + SPRUNG.map(([x, y, w]) => `${x} ${(y - w * k - m).toFixed(1)}`).join('L') + 'L' + [...SPRUNG].reverse().map(([x, y, w]) => `${x} ${(y + w * k + m).toFixed(1)}`).join('L') + 'Z';
// knocked out of the edges: little wedges, none like the other
const KERBEN = 'M34 -4L43 -4 39 6ZM86 30L79 35 87 41ZM-4 60L6 64 -3 70ZM188 104L193 93 199 104ZM232 -4L239 7 245 -4ZM283 20L275 24 284 30ZM307 104L313 92 318 104ZM364 88L373 92 363 97ZM428 104L433 94 441 104ZM470 -4L475 6 484 -4ZM508 103L514 93 519 103ZM560 -4L568 8 573 -4ZM620 104L627 95 632 104ZM652 14L643 18 653 25ZM700 -4L706 7 713 -4ZM726 60L717 65 727 72Z';
const FARBE = { creme: '#fff5df', schatten: '#2a1458', gold: '#ffbe3d', licht: '#fff1c4' };

const farben = (p) => `<linearGradient id="${p}f" x2="0" y2="1"><stop offset=".45" stop-color="#fff8e8"/><stop offset="1" stop-color="#ffe9c4"/></linearGradient><linearGradient id="${p}r" x2="0" y2="1"><stop stop-color="#3a1680"/><stop offset="1" stop-color="#9a45f0"/></linearGradient>`;
const riss = (p) => `<path d="${RISS_A}" fill="url(#${p}r)" stroke="${FARBE.gold}" stroke-width="3" stroke-linejoin="round"/><path d="${HERZ}" fill="none" stroke="${FARBE.licht}" stroke-width="2.4" stroke-linejoin="round"/>`;

// p: prefix for the ids, a new one for every copy on a page. einfarbig: one flat colour, crack and gash stay open
export function logoSvg(p = 'lo', einfarbig = null) {
  const alle = ZEICHEN.map(([, d], i) => `<path transform="translate(${ORT[i]})" d="${d}"/>`).join(''), r = `x="-10" y="-20" width="${BREIT + 40}" height="150"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_MASS[0]} ${LOGO_MASS[1]}" role="img" aria-label="PANTHEON"><defs>${einfarbig ? '' : farben(p)}
<g id="${p}b" fill-rule="evenodd">${alle}</g><mask id="${p}m" maskUnits="userSpaceOnUse" ${r}><rect ${r} fill="#fff"/><path d="${band(1, 1.7)}"/><path d="${AESTE}" fill="none" stroke="#000" stroke-width="2.6"/><path d="${KERBEN}"/>${einfarbig ? `<path transform="translate(${ORT[1]})" d="${RISS_A}"/>` : ''}</mask></defs>
<g transform="translate(24 14) skewX(-9)">` + (einfarbig ? `<g mask="url(#${p}m)" fill="${einfarbig}"><use href="#${p}b"/></g>` : `<g transform="translate(5 6.5)" fill="${FARBE.schatten}" stroke="${FARBE.schatten}" stroke-width="5" stroke-linejoin="round"><use href="#${p}b"/></g>
<g fill="${FARBE.schatten}"><use href="#${p}b"/></g><g mask="url(#${p}m)"><use href="#${p}b" fill="url(#${p}f)"/></g>
<path d="${band(0.62)}" fill="${FARBE.gold}"/><path d="${AESTE}" fill="none" stroke="${FARBE.gold}" stroke-width="1.5" stroke-linejoin="round"/><g transform="translate(${ORT[1]})">${riss(p)}</g>`) + '</g></svg>';
}
export const logoEinfarbig = (farbe = '#fff', p = 'le') => logoSvg(p, farbe);

// the sign alone: the A as Fracture. rahmen: on its tile (app icon), else free standing for loading, challenges, cosmetics
export function zeichenSvg(p = 'ze', rahmen = false) {
  const a = `<g transform="skewX(-6)"><path transform="translate(5 6)" d="${ZEICHEN[1][1]}" fill="${FARBE.schatten}" stroke="${FARBE.schatten}" stroke-width="5" stroke-linejoin="round"/><path d="${ZEICHEN[1][1]}" fill="url(#${p}f)"/>${riss(p)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true"><defs>${farben(p)}<linearGradient id="${p}h" x2=".5" y2="1"><stop stop-color="#33178a"/><stop offset=".6" stop-color="#8b3fc0"/><stop offset="1" stop-color="#ff9a5a"/></linearGradient></defs>`
    + (rahmen ? `<path d="M20 0H128V104L108 128H0V24Z" fill="url(#${p}h)"/><path d="M64 60L-8 20M64 60L30 -10M64 60L104 -8M64 60L136 34M64 60L140 92M64 60L-10 98" stroke="#ffc857" stroke-width="1.6" opacity=".55"/><g transform="translate(24 18) scale(.88)">${a}</g>` : `<g transform="translate(20 10) scale(1.02)">${a}</g>`) + '</svg>';
}
export const alsUrl = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);
