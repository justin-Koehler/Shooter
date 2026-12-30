// Funke's drawn portrait for the HUD and the radio portraits. Plain SVG, no files.
// One drawing, several faces: hud.css shows the parts of the current state (class z-… on the frame, see portraetZustand).
const TINTE = '#101627';
const P = (d, f, mehr = '') => `<path d="${d}" fill="${f}" ${mehr}/>`;
const S = (d, w = 3, f = TINTE, mehr = '') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${mehr}/>`;
const G = (k, i) => `<g class="${k}">${i}</g>`;
const RAHMEN = 'M26 34H204V186L180 214H4V58Z';

// eyes and brows per mood: [left, right] in face space
const auge = (x, y, b, h, blick = 0) => P(`M${x - b} ${y}Q${x - b * 0.2} ${y - h * 1.5} ${x + b} ${y - h * 0.3}Q${x + b * 0.4} ${y + h} ${x - b} ${y}Z`, '#fff9ef') + `<circle class="iris" cx="${x + 1 + blick}" cy="${y - h * 0.25}" r="${(h * 0.78).toFixed(1)}" fill="#35588f"/><circle cx="${x + 1 + blick}" cy="${y - h * 0.25}" r="${(h * 0.38).toFixed(1)}" fill="${TINTE}"/>` + S(`M${x - b - 1} ${y}Q${x - b * 0.2} ${y - h * 1.6} ${x + b + 1} ${y - h * 0.3}`, 3.4);

const GESICHT = {
  ruhe: auge(83, 121, 11, 7.5, 2) + auge(129, 121, 10, 7.5, 2) + P('M65 109L95 105 98 112 68 114Z', '#3a2323') + P('M118 111L122 104 145 107 144 113Z', '#3a2323') + S('M91 166Q110 168 126 160', 4) + S('M127 159l4-3', 3) + S('M103 175h14', 2.5, '#8f4a3c'),
  ernst: auge(83, 122, 11, 6, 2) + auge(129, 122, 10, 6, 2) + P('M65 107L97 111 98 118 67 114Z', '#3a2323') + P('M117 117L119 110 145 106 144 113Z', '#3a2323') + S('M103 103l3 8M113 103l-2 8', 2.6, '#9a4f3f') + P('M90 163L127 160 124 171 94 173Z', TINTE) + P('M94 165L123 162.5 122 167 95 169Z', '#fff9ef'),
  hart: auge(83, 123, 11, 4.6, 2) + S('M118 124Q128 118 139 122', 4) + S('M121 129Q129 131 137 127', 2.4, '#9a4f3f') + P('M65 108L97 113 98 120 67 115Z', '#3a2323') + P('M117 119L119 112 145 108 144 115Z', '#3a2323') + P('M88 162L128 158 125 172 93 175Z', TINTE) + P('M92 164.5L124 161 123.5 166 93 169Z', '#fff9ef') + S('M100 164v5M108 163.500v5M116 162.500v5', 1.6),
  froh: S('M73 121Q83 113 94 121', 4) + S('M119 121Q129 113 139 121', 4) + P('M66 105L95 100 97 107 68 110Z', '#3a2323') + P('M119 107L122 100 145 103 144 109Z', '#3a2323') + P('M90 160Q110 166 129 156 126 176 107 177 94 175 90 160Z', TINTE) + P('M93 162Q110 167 126 159L125 164Q109 171 94 167Z', '#fff9ef'),
  glut: P('M71 122Q82 110 95 119 86 128 71 122Z', '#ffcf5a') + P('M119 119Q131 110 140 121 129 128 119 119Z', '#ffcf5a') + P('M77 121Q83 115 90 119 84 124 77 121Z', '#fffbe0') + P('M124 119Q130 115 136 120 130 124 124 119Z', '#fffbe0') + S('M70 122Q82 109 96 119', 3.4) + S('M118 119Q131 109 141 121', 3.4) + P('M65 105L97 110 98 117 67 112Z', '#3a2323') + P('M117 116L119 109 145 104 144 111Z', '#3a2323') + S('M90 167Q112 171 130 156', 4.4) + S('M130 156l5-2', 3),
};

export const FUNKE_PORTRAET = `<svg viewBox="0 -14 210 230" aria-hidden="true"><defs>
<linearGradient id="hpG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4d80"/><stop offset=".55" stop-color="#1c2748"/><stop offset="1" stop-color="${TINTE}"/></linearGradient>
<linearGradient id="hpW" x1="0" y1="1" x2=".4" y2="0"><stop offset="0" stop-color="#ff5a1c"/><stop offset=".6" stop-color="#ffb43c"/><stop offset="1" stop-color="#fff3c4"/></linearGradient>
<pattern id="hpR" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="4.5" cy="4.5" r="2.3" fill="#7f97d8"/></pattern>
<pattern id="hpB" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="2" cy="2" r="1.1" fill="#3d2428"/></pattern>
<clipPath id="hpC"><path d="M26 34H204V186L180 214H4V58Z"/></clipPath><clipPath id="hpK"><path d="M66 90Q62 122 68 146 73 168 92 184 108 194 124 184 141 170 145 146 148 122 146 90Z"/></clipPath></defs>
<path class="grund" d="${RAHMEN}" fill="url(#hpG)"/><g clip-path="url(#hpC)">
${G('raster', P('M4 34H120L4 170Z', 'url(#hpR)', 'opacity=".38"'))}
${G('strich', P('M110 214L156 34 172 34 150 90 190 34H204V74L168 130 204 104V150L150 214Z', '#ff7628', 'opacity=".9"'))}
${G('flammen', P('M4 214V120Q18 132 20 96 38 120 36 72 58 96 62 40 84 70 100 44H150Q160 76 172 46 176 90 190 74 190 112 204 104V214Z', 'url(#hpW)') + P('M4 214V160Q20 164 24 132 40 156 44 118 60 140 66 110H150Q164 140 170 108 178 146 190 128 190 160 204 156V214Z', '#fff3c4', 'opacity=".75"'))}
${/* jacket: orange, dark collar, reflective stripes */''}<g transform="translate(-16.2 -13.5) scale(1.15)">
${P('M0 216Q6 188 40 180L78 168H138L172 178Q200 188 206 216Z', '#ff7628')}${P('M0 216Q6 188 40 180L70 171 62 216Z', '#b9421c')}${P('M20 216l8-29 14-5-7 34ZM168 216l-2-36 13 4 5 32Z', '#ffe27a')}${P('M25 216l7-31 5-1.500-7 32.5ZM173 216l-2-34 4 1 4 33Z', '#fff9ef')}
${P('M66 166L84 160 106 194 128 160 150 168 144 216H70Z', '#222c46')}${P('M66 166L84 160 98 184 84 216H70Z', '#161d33')}${S('M74 163L84 160 106 194 128 160 142 165', 4)}
${P('M84 158H132V178L108 200 84 178Z', '#b8664c')}</g></g><g transform="translate(-16.2 -13.5) scale(1.15)">
${/* head */''}
${P('M66 90Q62 122 68 146 73 168 92 184 108 194 124 184 141 170 145 146 148 122 146 90Z', '#f0b088', `stroke="${TINTE}" stroke-width="5" stroke-linejoin="round"`)}
<g clip-path="url(#hpK)">${P('M60 88H92Q82 112 86 132 82 150 96 190H60Z', '#c97a5c')}${P('M60 88H150V104Q104 94 60 112Z', '#a8574a')}
${P('M64 140Q74 146 80 156 92 146 110 150 126 146 134 150 142 146 150 134V196H60Z', '#6b4443', 'opacity=".5"')}${P('M64 140Q74 146 80 156 92 146 110 150 126 146 134 150 142 146 150 134V196H60Z', 'url(#hpB)', 'opacity=".75"')}
${P('M137 100H150V178L128 188Q142 164 139 140Z', '#ff9a4a')}${P('M144 104H150V170L136 180Q146 160 144 140Z', '#ffd9a0')}</g>
${P('M110 114L121 143Q117 150 104 147Q103 143 108 141Z', '#c97a5c')}${S('M121 143Q116 150 105 147', 3.2)}${S('M110 118l3 8', 2.4, '#9a4f3f')}
${Object.entries(GESICHT).map(([k, i]) => G('g-' + k, i)).join('')}
${G('g-russ', P('M70 132l18 4 4 7-12 6-11-6Z', '#33262e', 'opacity=".75"') + P('M124 100l16 4 3 10-9 2Z', '#33262e', 'opacity=".6"') + P('M112 174l20-5-10 13Z', '#33262e', 'opacity=".6"') + S('M126 138l13 7M130 136l-3 9', 3, '#e0344c') + S('M74 112q-3 12-1 22', 3.4, '#e0344c') + P('M71 134q4 6 0 10-5-4 0-10Z', '#e0344c'))}
${P('M66 92H94L88 98 84 106 80 99 75 110 71 101 67 116Z', '#33211f')}${P('M126 92H147L145 114 140 101 135 104 132 98Z', '#4a2d25')}${S('M134 129l5 10', 2.6, '#ffe0c0')}
${/* chin strap and the helmet: red leather crown with ribs, front shield with the 9, wide brim */''}
${S('M67 96Q66 136 76 160 88 178 100 186', 5, '#222c46')}
${P('M50 78Q48 22 98 4 150-4 158 72L162 86 48 92Z', '#e2333c', `stroke="${TINTE}" stroke-width="5" stroke-linejoin="round"`)}
${P('M52 80Q50 26 96 8 74 34 76 88Z', '#8f1a34')}${P('M128 8Q152 20 154 74L144 78Q146 34 120 7Z', '#ff8a5a')}${P('M146 26Q156 46 157 74L152 76Q153 46 142 22Z', '#ffd9a0')}
${S('M96 8Q78 34 80 82M126 6Q142 30 142 78', 3.2)}${P('M92 4Q110-8 128 4L124 14Q110 6 97 13Z', '#ffc857', `stroke="${TINTE}" stroke-width="3.5" stroke-linejoin="round"`)}
${P('M24 96Q62 72 112 74 158 74 178 88 186 96 174 101 150 92 112 93 66 94 38 110 20 110 24 96Z', '#e2333c', `stroke="${TINTE}" stroke-width="5" stroke-linejoin="round"`)}
${P('M28 100Q62 84 110 84 80 90 38 107 26 108 28 100Z', '#8f1a34')}${S('M126 79Q160 81 174 92', 4, '#ffb27a')}
${P('M92 22L112 14 134 21 131 60Q124 74 113 79 100 74 95 61Z', '#fff9ef', `stroke="${TINTE}" stroke-width="4" stroke-linejoin="round"`)}${P('M97 26L105 23 107 74Q100 69 99 60Z', '#d9cdb8')}
<text x="114" y="64" text-anchor="middle" font-family="Barlow Condensed" font-style="italic" font-weight="800" font-size="50" fill="${TINTE}">9</text>
${G('g-riss', S('M140 12l-6 12 9 8-7 12 8 10', 4) + P('M150 76l14 2-3 12-12-3Z', TINTE) + P('M56 50l12 6-4 12-12-3Z', '#33262e', 'opacity=".7"'))}
${G('g-weiss', S('M143 156Q138 174 126 184M156 34Q162 54 160 74', 5, '#fff3c4') + P('M96 6Q92-6 104-12 102-4 112-14 122-10 116-2 128-6 126 6 110 0 96 6Z', '#ffd36a'))}</g>
<path class="kante" d="M4 214H180L204 186" fill="none" stroke="var(--heldfarbe, #ff7628)" stroke-width="6"/></svg>`;

// which face to show; the first that fits wins. a = life 0..1
export function portraetZustand({ a = 1, tot = false, weiss = false, bereit = false, heilt = false } = {}) {
  return tot || a < 0.25 ? 'schwer' : weiss ? 'weiss' : heilt ? 'heil' : a < 0.5 ? 'knapp' : bereit ? 'bereit' : 'ruhe';
}

// ---------- radio portraits: head and shoulders in the speaker's colour ----------
const kopf = (i, f) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0H100V100H0Z" fill="#101627"/><path d="M0 100L60 0H100V100Z" fill="${f}" opacity=".32"/>${i}</svg>`;
const schulter = (a, b) => P('M4 100Q8 78 34 72H66Q92 78 96 100Z', a) + P('M4 100Q8 78 34 72L40 100Z', b);
const haut = (a, b) => P('M40 60H60V76L50 84 40 76Z', b) + P('M31 30H69L70 50Q66 68 50 72 34 68 30 50Z', a) + P('M31 30H46Q38 48 46 71 33 66 30 50Z', b);
const blick = (f = TINTE) => P('M35 45l12 2v4l-11-2ZM65 45l-12 2v4l11-2Z', f);
export const FUNKBILD = {
  // Commander Voss: white AEGIS collar, shaved sides, a red eye line
  voss: (f) => kopf(schulter('#e6e8ea', '#9aa3b8') + P('M34 72L50 90 66 72 74 76 58 100H42L26 76Z', '#222c46') + haut('#d9a88c', '#96584f') + P('M29 40Q26 14 52 12 76 14 71 40L67 28Q50 20 34 29Z', '#c9ced9') + P('M29 40Q26 14 46 13 36 22 34 38Z', '#7d879c') + P('M33 43l14 4v3l-13-3ZM67 43l-14 4v3l13-3Z', TINTE) + P('M54 46h20v5H54Z', '#ff4059') + S('M42 62h15', 2.6) + S('M60 34l5 22', 2, '#96584f'), f),
  // Mara: headset, dark bob
  mara: (f) => kopf(schulter('#2f7f8f', '#1d4f63') + P('M24 62Q18 14 50 12 82 14 76 62L66 66V34H34V66Z', '#2b1d33') + haut('#c98a68', '#8d5145') + P('M28 38Q32 16 52 18 72 20 72 38 58 28 44 34 34 34 28 38Z', '#2b1d33') + blick() + S('M43 62q8 4 14-1', 2.6) + S('M26 46Q24 10 50 9 76 10 74 46', 3.5, '#fff9ef') + P('M20 42h10v16H20Z', f) + S('M25 58Q28 70 42 68', 2.6, '#fff9ef'), f),
  funke: () => FUNKE_PORTRAET,
  // anybody else: a figure in their colour
  sonst: (f) => kopf(P('M4 100Q8 78 34 72H66Q92 78 96 100Z', f) + P('M31 30Q34 14 50 14 66 14 69 30L70 50Q66 68 50 72 34 68 30 50Z', f) + P('M4 100Q8 78 34 72L44 70Q32 66 30 50L31 30Q34 14 50 14 38 40 46 71L44 100Z', TINTE, 'opacity=".45"'), f),
};
