// Infinity: one drawn sign per card, law and sacrifice (24 × 24, one colour), and the show when a legendary or divine card is taken.
const L = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"', F = 'fill="currentColor"';
const l = (d, w = 2) => `<path d="${d}" ${L} stroke-width="${w}"/>`, f = (d) => `<path d="${d}" ${F}/>`, c = (x, y, r, voll = true, w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" ${voll ? F : `${L} stroke-width="${w}"`}/>`;
const patrone = (x, y) => f(`M${x} ${y + 9}v-6q0-3 2-4 2 1 2 4v6z`), flamme = 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-9z';
const tank = f('M9 8h6q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2z') + l('M12 8V4M9 3.5h6');
const T = {
  verschluss: l('M19 12a7 7 0 1 1-2.500-5.400', 2.6) + f('M20.500 2.500v6h-6z') + patrone(10, 8),
  magazin: f('M7 3h8l2 15-8 3z') + l('M19 6v6M16 9h6', 2.4),
  patronen: patrone(4, 9) + patrone(10, 5) + patrone(16, 9) + l('M6 21h12'),
  takt: l('M3 7h8M3 12h11M3 17h8') + f('M14 6l7 6-7 6z'),
  rueckprall: l('M20 2v20', 3) + l('M3 5l14 7L5 19') + f('M2 20.500l2.500-5 3 4.500z'),
  winkel: l('M3 2v20M21 2v20', 2.4) + l('M5 5l14 6L5 17l9 4'),
  trick: l('M2 20l9-12 6 5', 2.2) + c(18, 7, 4.500, false) + c(18, 7, 1.600),
  scherben: l('M20 2v20', 3) + l('M2 12h12') + f('M15 9l-6-6 2 7zM15 15l-6 6 2-7z'),
  gewitter: f('M13 2L5 13h5l-2 9 10-12h-6z') + l('M2 5l3 2M20 17l2 2M2 18l3-1'),
  unendlich: l('M12 12c-3-4-4.500-5-6.500-5a5 5 0 0 0 0 10c2 0 3.500-1 6.500-5s4.500-5 6.500-5a5 5 0 0 1 0 10c-2 0-3.500-1-6.500-5z', 2.8),
  glutherz: f('M12 21C4 15 2 11 3 7.500 4.500 3 10 3 12 7c2-4 7.500-4 9 .5 1 3.500-1 7.500-9 13.500z') + '<path d="M12 9c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6z" fill="#10131b"/>',
  glutkern: l('M12 2l9 5v10l-9 5-9-5V7z') + c(12, 12, 4.200),
  stichflamme: f('M2 10h5v4H2zM8 9q9-4 14 3-5 7-14 3 4-3 0-6z'),
  restglut: f(flamme) + l('M3 22h18', 2.4),
  reserve: `<g transform="translate(-4 0)">${tank}</g><g transform="translate(6 0)" opacity=".6">${tank}</g>`,
  splitter: c(12, 9, 4.500) + c(5, 18, 3) + c(12, 19.500, 2.500) + c(19, 18, 3),
  rakete: f('M9 7h9l4 4-4 4H9z') + l('M6 8H2M6 11H3M6 14H2') + l('M11 7l-2-4M11 15l-2 4'),
  schneide: f('M5 3q9-2 14 5l-7 5q-1-5-7-10z') + l('M12 11L5 21', 3),
  schwung: l('M4 17A10 10 0 0 1 20 7', 2.6) + l('M8 20a10 10 0 0 1 12-8', 1.6) + f('M22 3v7h-7z'),
  kreis: c(12, 12, 9, false, 2.4) + f('M12 12l9-3a9 9 0 0 1-3 10z'),
  ernte: f('M4 4q8-3 13 4l-6 4q-2-5-7-8z') + l('M11 10L5 20', 2.6) + l('M18 14v7M14.500 17.500h7', 2.8),
  spur: l('M2 20h20', 2.4) + f('M4 18c0-3 2-3 2-6 2 2 3 3 3 6zM10 18c0-4 2-5 2-9 3 3 4 5 4 9zM17 18c0-2 1-3 1-5 2 2 3 3 3 5z'),
  moment: c(12, 13, 8, false, 2.4) + l('M12 13l4-4M12 2v3M9 2h6', 2.4),
  bewegung: f('M9 3l7 9-7 9 2-9z') + f('M15 3l7 9-7 9 2-9z') + l('M2 8h4M1 12h5M2 16h4'),
  panzer: f('M12 2l8 3v6c0 5-3 8.500-8 11-5-2.500-8-6-8-11V5z'),
  leben: f('M7 3l5 3 5-3 5 5-3 3v10H5V11L2 8z') + '<path d="M12 11v7M8.500 14.500h7" stroke="#10131b" stroke-width="2.200" fill="none"/>',
  schritt: f('M7 3h6v9l7 3q2 1 2 4H7z') + l('M4 6H1M4 10H2M4 14H1'),
  blut: f('M12 2q7 9 7 13a7 7 0 0 1-14 0q0-4 7-13z') + '<path d="M12 11v7M8.500 14.500h7" stroke="#10131b" stroke-width="2.200" fill="none"/>',
  kette: l('M10 14l4-4', 2.4) + l('M11 7l2-2a4.200 4.200 0 0 1 6 6l-2 2M13 17l-2 2a4.200 4.200 0 0 1-6-6l2-2', 2.6),
  beute: f('M4 10h16v10H4z') + l('M4 10l3-5h10l3 5', 2.2) + '<path d="M12 12v6M9 15h6" stroke="#10131b" stroke-width="2.200" fill="none"/>',
  // laws: always inside a broken ring
  g_zeit: l('M7 6h10l-5 6 5 6H7l5-6z', 2.2), g_raum: l('M7 9l5-3 5 3v6l-5 3-5-3zM12 12v6M7 9l5 3 5-3', 1.8), g_schwere: c(12, 12, 3.200) + l('M12 5v2M12 17v2M5 12h2M17 12h2', 2.2),
  g_evolution: l('M6 16l4-4 3 2 5-6', 2.4) + f('M19 6v5l-5-3z'), g_bewegung: l('M6 9h7M5 12h9M6 15h7') + f('M14 8l5 4-5 4z'), g_kontrolle: c(12, 9, 2.800) + f('M6.500 18q1-5 5.500-5t5.500 5z'),
  g_bau: f('M8 9h8v6H8z') + l('M12 15v3M5 12h3'), g_ich: c(9.500, 10, 2.200) + c(15, 10, 2.200, false, 1.600) + l('M6 17q.5-4 3.500-4t3.500 4M13 14q4-1.500 5 3', 1.800), g_resonanz: c(12, 12, 1.800) + c(12, 12, 4.300, false, 1.600) + l('M12 5.200v0M18.800 12v0M5.200 12v0M12 18.800v0', 2.400), g_halt: f('M12 6l5 2v4c0 3-2 5-5 6-3-1-5-3-5-6V8z'),
  o_leben: f('M12 3q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z') + l('M4 20L20 4', 2.4), o_ulti: f(flamme) + l('M3 21L21 3', 2.4), o_flasche: tank + l('M3 21L21 3', 2.4), o_panzer: f('M7 3l5 3 5-3 5 5-3 3v10H5V11L2 8z') + l('M3 22L21 2', 2.400),
  h_heil: l('M12 4v16M4 12h16', 5), h_leben: f('M12 21C4 15 2 11 3 7.500 4.500 3 10 3 12 7c2-4 7.500-4 9 .5 1 3.500-1 7.500-9 13.500z'), h_wahl: l('M3 6h5v12H3zM10 6h5v12h-5zM19.500 9v6M16.500 12h6', 2),
};
T.raus = f('M13 3h8v18h-8v-3h5V6h-5z') + l('M16 12H4M9 6l-6 6 6 6', 2.800); T.tiefer = c(12, 12, 9.500, false, 2) + c(12, 12, 5.500, false, 2) + c(12, 12, 2);
T.v_ration = T.h_heil; T.v_leben = T.h_leben; T.v_punkte = f('M12 2l8 10-8 10-8-10z');
const RING = '<path d="M12 1.500a10.500 10.500 0 0 1 9 5M22.300 10a10.500 10.500 0 0 1-5 11M13.500 22.400A10.500 10.500 0 0 1 1.700 14M1.500 11A10.500 10.500 0 0 1 8 2.300" fill="none" stroke="currentColor" stroke-width="1.300"/>';
// the inside of the drawing (for the constellation), and the whole picture
export const innen = (id) => (T[id] || '') + (id.startsWith('g_') ? RING : '');
export const zeichen = (id) => (T[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${innen(id)}</svg>` : '');

// The card breaks into golden pieces that fly into the hero (chapter 22). Divine ones: the whole screen cracks open for a moment.
// Only transform and opacity move, everything is gone after a second; the game does not wait for it.
export function zerbrich(karte, { goettlich = false, farbe = '#ffc857', name = '' } = {}) {
  if (typeof document === 'undefined' || !karte.animate) return;
  const R = karte.getBoundingClientRect(), H = document.createElement('div'), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; H.className = 'bruch'; document.body.append(H);
  const zx = innerWidth / 2, zy = innerHeight * 0.96, teil = (kl, stil, K, o) => { const e = document.createElement('i'); e.className = kl; Object.assign(e.style, stil); H.append(e); e.animate(K, { fill: 'both', ...o }); };
  teil('blitz', { background: `radial-gradient(circle at ${R.left + R.width / 2}px ${R.top + R.height / 2}px, ${farbe}, transparent 60%)` }, [{ opacity: ruhig ? 0.25 : 0.75 }, { opacity: 0 }], { duration: goettlich ? 900 : 450 });
  if (!ruhig) for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) {
    const w = R.width / 4, h = R.height / 5, l = R.left + x * w, t = R.top + y * h, dx = (x - 1.5) * 60, dy = (y - 2) * 45, p = () => Math.round(Math.random() * 45);
    teil('stueck', { left: l + 'px', top: t + 'px', width: w * 1.15 + 'px', height: h * 1.15 + 'px', background: `linear-gradient(${p() * 8}deg, #fff3c4, ${farbe} 45%, #7a4a10)`, clipPath: `polygon(${p()}% 0, 100% ${p()}%, ${100 - p()}% 100%, 0 ${100 - p()}%)` },
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${dx}deg) scale(.8)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: `translate(${zx - l}px, ${zy - t}px) rotate(${dx * 5}deg) scale(.1)`, opacity: 0.2 }], { duration: 760 + (x + y) * 30, easing: 'cubic-bezier(.1,.7,.3,1)' });
  }
  if (goettlich) {
    for (let i = 0; i < 9; i++) teil('strahl', { transform: `rotate(${i * 40 + 11}deg)`, background: `linear-gradient(90deg, #fff, ${farbe}, transparent)` }, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.35 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }], { duration: ruhig ? 1 : 1150, easing: 'ease-out' });
    const n = document.createElement('b'); n.textContent = name; H.append(n); n.animate([{ opacity: 0, transform: ruhig ? 'none' : 'scale(1.5) skewX(-8deg)' }, { opacity: 1, transform: ruhig ? 'none' : 'scale(1) skewX(-8deg)', offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, fill: 'both' });
  }
  setTimeout(() => H.remove(), goettlich ? 1550 : 1050);
}
