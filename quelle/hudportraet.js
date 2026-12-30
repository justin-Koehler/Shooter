// Pictures of the people on the radio. Plain SVG, no files. The hero has none (Justin, 30 Dec 2026).
const TINTE = '#101627';
const P = (d, f, mehr = '') => `<path d="${d}" fill="${f}" ${mehr}/>`;
const S = (d, w = 3, f = TINTE, mehr = '') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${mehr}/>`;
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
  // anybody else: a figure in their colour
  sonst: (f) => kopf(P('M4 100Q8 78 34 72H66Q92 78 96 100Z', f) + P('M31 30Q34 14 50 14 66 14 69 30L70 50Q66 68 50 72 34 68 30 50Z', f) + P('M4 100Q8 78 34 72L44 70Q32 66 30 50L31 30Q34 14 50 14 38 40 46 71L44 100Z', TINTE, 'opacity=".45"'), f),
};
