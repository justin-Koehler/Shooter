// The PANTHEON logo and its sign (Justin, 30 Dec, 04:27): own broad letters, slightly slanted, corners cut off; the A is the
// Fracture itself; a golden crack runs through the H; dark violet offset edge, printed dots, fine orange strokes.
// Plain SVG text without files, used by menu, intro, loading screen and icons (werkzeuge/logo.mjs writes the static ones).
const RISS_A = 'M45 7L37 33 42 43 30 65 36 77 25 104H62L52 82 58 70 48 50 54 38Z';   // the gash inside the A
const HERZ = 'M45 22L42 37 46 46 39 66 45 78 42 100M45 78L50 90';
// [advance, path]; 100 high, even-odd: a second outline is a hole
const ZEICHEN = [
  [73, 'M0 9L9 0H60L73 13V51L60 65H26V88L14 100H0ZM26 21V44H43L48 39V26L43 21Z'],
  [83, 'M0 100L29 6 35 0H56L61 6 90 100Z'],
  [77, 'M0 9L9 0H24L51 46V0H77V91L68 100H52L26 54V100H0Z'],
  [75, 'M5 0H75L69 23H50V92L41 100H25V23H0Z'],
  [75, 'M0 9L9 0H26V37H49V0H75V91L66 100H49V61H26V100H0Z'],
  [63, 'M0 9L9 0H63L57 23H26V38H54L48 60H26V77H63L57 100H0Z'],
  [77, 'M0 15L15 0H62L77 15V85L62 100H15L0 85ZM26 28V77H46L51 72V23H31Z'],
  [77, 'M0 9L9 0H24L51 46V0H77V91L68 100H52L26 54V100H0Z'],
];
const LUECKE = 8, ORT = []; let x0 = 0; for (const [w] of ZEICHEN) { ORT.push(x0); x0 += w + LUECKE; }
const BREIT = x0 - LUECKE;
export const LOGO_MASS = [BREIT + 44, 134];   // size of the viewBox
const SCHNITTE = 'M-4 74L32 62M250 58L292 46M560 77L602 65M441 79L474 70M600 34L636 24';   // small slanted cuts through the stems
const SPRUNG = 'M72 -11L58 12 67 24 54 45 64 58 55 76 62 88 48 111', AST = 'M54 45L38 50 27 44M64 58L74 66M67 24L77 20';

const farben = (p) => `<linearGradient id="${p}f" x2="0" y2="1"><stop stop-color="#fffdf4"/><stop offset=".55" stop-color="#ffeec6"/><stop offset="1" stop-color="#ffcf85"/></linearGradient>
<linearGradient id="${p}r" x2="0" y2="1"><stop stop-color="#2a0f63"/><stop offset=".6" stop-color="#8a2cf0"/><stop offset="1" stop-color="#d070ff"/></linearGradient>
<linearGradient id="${p}v" x2="0" y2="1"><stop offset=".35" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
<pattern id="${p}p" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="2.5" cy="2.5" r="1.45" fill="#ff8a2a"/></pattern>`;
const riss = (p) => `<path d="${RISS_A}" fill="url(#${p}r)" stroke="#ffc857" stroke-width="2.6" stroke-linejoin="round"/><path d="${HERZ}" fill="none" stroke="#fff6da" stroke-width="2.2" stroke-linejoin="round"/>`;

// p: prefix for the ids, a new one for every copy on a page
export function logoSvg(p = 'lo') {
  const alle = ZEICHEN.map(([, d], i) => `<path transform="translate(${ORT[i]})" d="${d}"/>`).join(''), O = ORT[4];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_MASS[0]} ${LOGO_MASS[1]}" role="img" aria-label="PANTHEON"><defs>${farben(p)}
<g id="${p}b" fill-rule="evenodd">${alle}</g><mask id="${p}m" maskUnits="userSpaceOnUse" x="-10" y="-20" width="${BREIT + 40}" height="150"><rect x="-10" y="-20" width="${BREIT + 40}" height="150" fill="#fff"/><g fill="none" stroke="#000"><path d="${SCHNITTE}" stroke-width="3"/><path transform="translate(${O})" d="${SPRUNG}" stroke-width="7"/></g></mask>
<mask id="${p}d" maskUnits="userSpaceOnUse" x="-10" y="-20" width="${BREIT + 40}" height="150"><rect x="-10" y="0" width="${BREIT + 40}" height="100" fill="url(#${p}v)"/></mask></defs>
<g transform="translate(23 14) skewX(-9)"><g transform="translate(7 8)" fill="#1d0d44" stroke="#1d0d44" stroke-width="5" stroke-linejoin="round"><use href="#${p}b"/></g><g transform="translate(3 3.4)" fill="#6a2cc4"><use href="#${p}b"/></g>
<g mask="url(#${p}m)"><use href="#${p}b" fill="url(#${p}f)"/><g mask="url(#${p}d)"><use href="#${p}b" fill="url(#${p}p)" opacity=".55"/></g></g>
<g transform="translate(${ORT[1]})">${riss(p)}</g>
<g transform="translate(${O})" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${SPRUNG}" stroke="#ffb52e" stroke-width="4.4"/><path d="${AST}" stroke="#ffb52e" stroke-width="2"/><path d="${SPRUNG}" stroke="#fff6da" stroke-width="1.4"/></g>
<path d="M4 -7H62M${ORT[5] + 6} 110H${ORT[5] + 64}M${ORT[7] + 30} -7H${ORT[7] + 77}" stroke="#ff7a1f" stroke-width="2.6" fill="none"/></g></svg>`;
}

// the sign alone: the A as Fracture. rahmen: on its tile (app icon), else free standing for loading, challenges, cosmetics
export function zeichenSvg(p = 'ze', rahmen = false) {
  const a = `<g transform="skewX(-6)"><path transform="translate(6 7)" d="${ZEICHEN[1][1]}" fill="#1d0d44" stroke="#1d0d44" stroke-width="5" stroke-linejoin="round"/><path transform="translate(2.6 3)" d="${ZEICHEN[1][1]}" fill="#6a2cc4"/><path d="${ZEICHEN[1][1]}" fill="url(#${p}f)"/><path d="${ZEICHEN[1][1]}" fill="url(#${p}p)" opacity=".28"/>${riss(p)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true"><defs>${farben(p)}<linearGradient id="${p}h" x2=".5" y2="1"><stop stop-color="#33178a"/><stop offset=".6" stop-color="#8b3fc0"/><stop offset="1" stop-color="#ff9a5a"/></linearGradient></defs>`
    + (rahmen ? `<path d="M20 0H128V104L108 128H0V24Z" fill="url(#${p}h)"/><path d="M64 60L-8 20M64 60L30 -10M64 60L104 -8M64 60L136 34M64 60L140 92M64 60L-10 98" stroke="#ffc857" stroke-width="1.6" opacity=".55"/><g transform="translate(27 17) scale(.92)">${a}</g>` : `<g transform="translate(24 10) scale(1.04)">${a}</g>`) + '</svg>';
}
export const alsUrl = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);
