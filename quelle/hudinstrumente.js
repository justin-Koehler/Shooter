// The ultimate instrument, bottom centre: one drawing per hero, all driven the same way (Justin's HUD design, section 4).
// A hero is one entry { teile, svg }: parts with class "zelle" fill up one after the other (each gets --f 0..1),
// the state sits on the frame as data-n (full parts), data-voll (0..6 heat steps) and data-z ('laden' | 'bereit' | 'aktiv').
// Everything visible beyond that is CSS (hud.css). A new hero only adds an entry here.
const bogen = (r, a0, a1, cx = 60, cy = 60) => { const p = (a) => `${(cx + r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(cy - r * Math.cos(a * Math.PI / 180)).toFixed(2)}`; return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`; };
const FLAMME = 'M61 36Q78 50 76 66 74 82 60 84 46 82 44 67 43 57 51 50 51 58 56 60 54 46 61 36Z';
const FLAMME_INNEN = 'M61 56Q69 63 68 71 66 79 60 80 53 78 53 71 53 66 57 63 58 67 61 67Z';

const funken = (n) => Array.from({ length: n }, (_, i) => `<circle class="funke" style="--w:${(i * 360 / n + 17).toFixed(0)}deg;--v:${(i * 0.37 % 1.1).toFixed(2)}s" cx="60" cy="60" r="${1.4 + i % 3 * 0.5}"/>`).join('');
const rad = (x, y, r, i) => `<g class="zelle" data-i="${i}" transform="translate(${x} ${y})"><circle r="${r}" fill="#101627" stroke="#ffbb27" stroke-width="4"/><circle r="${r - 5}" fill="none" stroke="#7a5a1e" stroke-width="2"/><g class="dreh">${Array.from({ length: 6 }, (_, k) => `<path transform="rotate(${k * 60})" d="M0-3Q${r * 0.32}-${r * 0.42} ${r * 0.08}-${r - 6} -${r * 0.32}-${r * 0.6} 0-3Z" class="blatt"/>`).join('')}</g><circle r="4.5" fill="#fff9ef"/></g>`;

export const INSTRUMENT = {
  // White Heat: an ember reactor, six cells around a dark core
  funke: { teile: 6, svg: `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="hiK"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffc65a"/><stop offset="1" stop-color="#ff5a1c" stop-opacity="0"/></radialGradient></defs>
<path d="M30 3L92 1 118 30 119 88 90 118 28 119 2 91 1 31Z" fill="#101627"/><path d="M32 7L90 5 114 31 115 86 88 114 30 115 6 89 5 33Z" fill="#2b3757"/><path d="M32 7L90 5 114 31 109 34 88 10 34 12 10 35 5 33Z" fill="#7284b5"/><path d="M115 86L88 114 30 115 6 89 11 87 32 110 86 109 110 84Z" fill="#161d33"/>
${[[17, 17, -45], [103, 16, 45], [104, 103, 135], [16, 104, 225]].map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-9 6L0-3 9 6Z" fill="#101627"/><path d="M-4 5h8" stroke="#ff7628" stroke-width="2.4"/></g>`).join('')}
<circle cx="60" cy="60" r="51" fill="#101627"/><circle class="hitze" cx="60" cy="60" r="51" fill="#ff5a1c"/>
${Array.from({ length: 6 }, (_, i) => { const d = bogen(42.5, i * 60 + 5, i * 60 + 55); return `<g class="zelle" data-i="${i}"><path d="${d}" stroke="#3a2a33" stroke-width="13" fill="none"/><path d="${bogen(47, i * 60 + 6, i * 60 + 54)}" stroke="#574049" stroke-width="2" fill="none"/><path class="glut" d="${d}" pathLength="100" stroke-width="13" fill="none"/><path class="glanz" d="${bogen(46, i * 60 + 9, i * 60 + 38)}" stroke-width="2.6" fill="none"/></g>`; }).join('')}
<circle cx="60" cy="60" r="32.5" fill="#0b1020" stroke="#4a5a86" stroke-width="3"/><circle class="kern" cx="60" cy="60" r="31" fill="url(#hiK)"/>
<path class="flamme" d="${FLAMME}"/><path class="flamme-innen" d="${FLAMME_INNEN}"/>${funken(7)}</svg>` },
  // Derailment: three meshing turbines; full: the locomotive
  ballast: { teile: 3, svg: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 3L92 1 118 30 119 88 90 118 28 119 2 91 1 31Z" fill="#101627"/><path d="M32 7L90 5 114 31 115 86 88 114 30 115 6 89 5 33Z" fill="#c98a12"/><path d="M32 7L90 5 114 31 108 35 87 12 35 13 11 36 5 33Z" fill="#ffd978"/><path d="M36 14L86 12 107 35 108 83 85 107 33 108 13 86 12 37Z" fill="#1a2138"/>
${rad(60, 38, 24, 1)}${rad(37, 79, 23, 0)}${rad(83, 79, 23, 2)}${funken(6)}
<g class="voll"><path d="M36 14L86 12 107 35 108 83 85 107 33 108 13 86 12 37Z" fill="#101627" opacity=".72"/><path d="M36 38L60 28 84 38 88 82H32Z" fill="#fff9ef"/><path d="M36 38L60 28V82H32Z" fill="#d8cdb6"/><path d="M43 44H77L79 58H41Z" fill="#101627"/><circle cx="60" cy="69" r="7" fill="#ffbb27"/><path d="M28 86H92L98 98H22Z" fill="#ffbb27"/><path d="M40 88l-6 9M52 88l-3 9M68 88l3 9M80 88l6 9" stroke="#101627" stroke-width="3"/></g></svg>` },
  // Homemade: the drawing of his mech, three parts put together one by one
  patch: { teile: 3, svg: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 3L92 1 118 30 119 88 90 118 28 119 2 91 1 31Z" fill="#101627"/><path d="M32 7L90 5 114 31 115 86 88 114 30 115 6 89 5 33Z" fill="#1c5a6c"/><path d="M36 13L86 11 108 34 109 83 85 108 33 109 12 86 11 36Z" fill="#12324a"/><path d="M24 24V98M42 14V108M60 12V108M78 12V108M96 24V98M14 42H108M12 60H109M12 78H109M22 96H98" stroke="#42e8b4" stroke-width=".8" opacity=".3"/>
<g class="zelle" data-i="0"><path class="plan" d="M42 82H54V100H36V94ZM66 82H78L84 94V100H66Z"/></g><g class="zelle" data-i="1"><path class="plan" d="M38 52H82V80H38ZM24 54H35V82H24ZM85 54H96V82H85Z"/></g><g class="zelle" data-i="2"><path class="plan" d="M44 24H76L80 48H40Z"/></g>
<g class="dreh gross" transform="translate(60 66)"><path d="M-3-11H3V-7L7-5 10-8 14-3 10 0 14 3 10 8 7 5 3 7V11H-3V7L-7 5-10 8-14 3-10 0-14-3-10-8-7-5-3-7Z" fill="#fff9ef"/></g>
<g class="gesicht"><rect x="49" y="32" width="8" height="8" fill="#fff9ef"/><rect x="65" y="32" width="8" height="8" fill="#fff9ef"/><path d="M52 44h17" stroke="#fff9ef" stroke-width="3"/></g>${funken(5)}</svg>` },
};
export const instrumentFuer = (id) => INSTRUMENT[id] || INSTRUMENT.funke;

// fill of each part for a stand of 0..1
export const fuellungen = (stand, teile) => Array.from({ length: teile }, (_, i) => Math.max(0, Math.min(1, Math.round((stand * teile - i) * 20) / 20)));
// heat steps 0..6 of the frame: how far the whole thing glows
export const hitzestufe = (stand) => Math.max(0, Math.min(6, Math.floor(stand * 6 + 1e-6)));
