import { heldenZeichen } from './infinity_helden.js';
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
  flipper: l('M3 3v18M21 3v18', 2.6) + l('M3 6l18 4L3 14l12 5', 1.8) + c(17, 19, 2.8),
  physik: l('M3 21L12 5', 2.2) + '<path d="M12 5q7 0 8 10" fill="none" stroke="currentColor" stroke-width="2.200" stroke-dasharray="3 2.500"/>' + c(20, 18, 3) + l('M9 2h6', 2.6),
  patrone: patrone(6, 7) + l('M11 5a8 8 0 1 1 1 14', 2.4) + f('M13 1l-5 4 5 4z'),
  schmelzpunkt: f('M2 7h11v5H9l-2 7H4l1-7H2z') + f('M14 9q5-7 8-6-3 4 0 6 1 5-8 3z') + l('M14 17q4 3 8 0', 1.8),
  hoellenhund: f('M4 9l-1-7 5 4h8l5-4-1 7 1 5-5 7H8l-5-7z') + '<path d="M8 11l3 1.500M16 11l-3 1.500M9 17l1.500-1.500L12 17l1.500-1.500L15 17" stroke="#10131b" stroke-width="1.800" fill="none"/>',
  feuersturm: c(12, 12, 2.600) + [0, 120, 240].map((w) => `<g transform="rotate(${w} 12 12)">${l('M12 1.500v6', 2)}${f('M12 1.500q6-1 7 3l-7 2z')}</g>`).join('') + l('M3.500 9a9.500 9.500 0 0 0 3 10M20.500 9a9.500 9.500 0 0 1-3 10', 1.400),
  walkuere: f('M9 6q9-4 13 4l-7 4q-1-5-6-8z') + l('M14 10L8 20', 2.600) + l('M2 6q3-3 6-3M1 11q3-3 6-3M2 16q2-2 5-3', 1.800),
  feuerwehr: f('M3 13a9 9 0 0 1 18 0zM1 13h22v3H1z') + '<path d="M10 4h4v8h-4z" fill="#10131b"/>' + l('M4 21l2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3', 1.800),
  befehl: f('M4 2h16v20H4z') + '<path d="M8 7h8M8 11h8M8 15h4" stroke="#10131b" stroke-width="1.800"/><circle cx="16" cy="17" r="2.600" fill="#c4122f"/>',
  x_labyrinth: l('M2 2h20v20H2V8h14v8H8v-3', 2.200) + c(8, 12.500, 2.600), x_sonne: c(12, 12, 5) + l('M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M4 20l3-3', 2.400), x_bumerang: f('M3 3q12-2 18 18l-4 1Q14 8 3 7z') + l('M3 12a9 9 0 0 0 9 9', 1.800) + f('M1 14l2-5 4 4z'),
  f_glas: l('M3 14h9l7-8 2 2-7 9H3z', 2) + l('M8 14l2 3M13 11l3 2M16 8l1 4', 1.300), f_adrenalin: l('M1 13h5l3-9 5 16 3-9 2 2h4', 2.400), f_blut: f('M12 1q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z') + l('M3 22h18', 2.200), f_atem: f('M12 2a8 8 0 0 0-5 14v4h10v-4A8 8 0 0 0 12 2z') + '<circle cx="9" cy="11" r="2" fill="#10131b"/><circle cx="15" cy="11" r="2" fill="#10131b"/>',
  f_kamikaze: c(11, 14, 7.500) + l('M16 8l3-4', 2.400) + l('M20 1v3M23 4h-3M22 7l-2-2', 1.600), f_gier: c(9, 9, 6) + c(15, 15, 6, false, 2.200) + '<path d="M9 5.500v7M6.500 9h5" stroke="#10131b" stroke-width="1.800"/>', f_zufall: f('M3 3h18v18H3z') + '<g fill="#10131b"><circle cx="8" cy="8" r="1.800"/><circle cx="16" cy="16" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="16" cy="8" r="1.800"/><circle cx="8" cy="16" r="1.800"/></g>',
  // laws: always inside a broken ring
  g_zeit: l('M7 6h10l-5 6 5 6H7l5-6z', 2.200), g_raum: l('M7 9l5-3 5 3v6l-5 3-5-3zM12 12v6M7 9l5 3 5-3', 1.800), g_masse: l('M6 9h7M5 12h9M6 15h7') + f('M14 8l5 4-5 4z'), g_leere: c(12, 12, 3.200) + l('M12 5v2M12 17v2M5 12h2M17 12h2', 2.200),
  g_resonanz: c(12, 12, 1.800) + c(12, 12, 4.300, false, 1.600) + c(12, 12, 6.800, false, 1.200), g_feuer: `<g transform="translate(4.500 4.500) scale(.62)">${f(flamme)}</g>`, g_leben: l('M7 14a5.500 5.500 0 1 1 5 3.500', 2.200) + f('M7 18l-2-5 5 1z') + l('M12 9v5M9.500 11.500h5', 1.800),
  g_spiegel: l('M12 5v14', 1.400) + f('M10 8v8l-5-4z') + l('M14 8v8l5-4z', 1.600), g_chaos: l('M7 7l10 10M17 7L7 17M12 5.500v13M5.500 12h13', 1.800) + c(12, 12, 2.400), g_ewig: l('M12 12c-2-2.600-3-3.200-4.200-3.200a3.200 3.200 0 0 0 0 6.400c1.200 0 2.200-.6 4.200-3.200s3-3.200 4.200-3.200a3.200 3.200 0 0 1 0 6.400c-1.200 0-2.200-.6-4.200-3.200z', 2.200),
  h_verkauf: c(12, 12, 9, false, 2) + l('M12 6v12M8 14l4 4 4-4', 2.400), h_besser: l('M12 21V4M5 11l7-7 7 7', 3), h_fusion: l('M4 3q0 8 8 9 8-1 8-9M12 12v9', 2.800) + c(12, 12, 3), h_fluch: f('M12 2l8 3v6c0 5-3 8.500-8 11-5-2.500-8-6-8-11V5z') + '<path d="M8 8l8 8M16 8l-8 8" stroke="#10131b" stroke-width="2.200"/>', h_wuerfel: l('M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5', 2.600) + f('M19 2v7h-7zM5 22v-7h7z'),
  h_halten: f('M6 2h12v20l-6-5-6 5z'), h_artefakt: f('M12 2l7 6-3 13H8L5 8z') + '<path d="M9.500 9a2.500 2.500 0 1 1 3.500 2.300q-1 .5-1 2M12 16.500v.5" stroke="#10131b" stroke-width="1.800" fill="none"/>', h_wink: c(12, 9, 6, false, 2.200) + l('M9 18h6M10 21.500h4M12 12V8', 2.200), h_turm: f('M4 8h11v6H4z') + l('M15 11h7M9 14l-4 8M9 14l5 8', 2.400),
  o_leben: f('M12 3q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z') + l('M4 20L20 4', 2.4), o_ulti: f(flamme) + l('M3 21L21 3', 2.4), o_flasche: tank + l('M3 21L21 3', 2.4), o_panzer: f('M7 3l5 3 5-3 5 5-3 3v10H5V11L2 8z') + l('M3 22L21 2', 2.400),
  h_heil: l('M12 4v16M4 12h16', 5), h_leben: f('M12 21C4 15 2 11 3 7.500 4.500 3 10 3 12 7c2-4 7.500-4 9 .5 1 3.500-1 7.500-9 13.500z'), h_wahl: l('M3 6h5v12H3zM10 6h5v12h-5zM19.500 9v6M16.500 12h6', 2),
};
T.raus = f('M13 3h8v18h-8v-3h5V6h-5z') + l('M16 12H4M9 6l-6 6 6 6', 2.800); T.tiefer = c(12, 12, 9.500, false, 2) + c(12, 12, 5.500, false, 2) + c(12, 12, 2);
T.v_ration = T.h_heil; T.v_leben = T.h_leben; T.v_punkte = f('M12 2l8 10-8 10-8-10z');
const RING = '<path d="M12 1.500a10.500 10.500 0 0 1 9 5M22.300 10a10.500 10.500 0 0 1-5 11M13.500 22.400A10.500 10.500 0 0 1 1.700 14M1.500 11A10.500 10.500 0 0 1 8 2.300" fill="none" stroke="currentColor" stroke-width="1.300"/>';
// the inside of the drawing (for the constellation), and the whole picture
T.o_haut = T.o_panzer; T.o_heil = T.v_ration;
export const innen = (id) => (T[id] || heldenZeichen(id)) + (id.startsWith('g_') ? RING : '');
export const zeichen = (id) => (T[id] || heldenZeichen(id) ? `<svg viewBox="0 0 24 24" aria-hidden="true">${innen(id)}</svg>` : '');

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

// A fusion: both signs fly together, burst, and the new sign stands there with its name for a moment. The game goes on behind it.
export function fusionsShow(f, neu) {
  if (typeof document === 'undefined' || !document.body.animate) return;
  const H = document.createElement('div'), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; H.className = 'fusion-show'; document.body.append(H);
  H.innerHTML = `<i class="a">${zeichen(f.aus[0])}</i><i class="b">${zeichen(f.aus[1])}</i><i class="ring"></i><div><span>${zeichen(f.id)}</span><small>${neu ? 'New fusion discovered' : 'Fusion'}</small><b>${f.name}</b><em>${f.text}</em></div>`;
  const [a, b, ring, mitte] = H.children, o = { duration: 550, easing: 'cubic-bezier(.7,0,.9,.4)', fill: 'both' };
  for (const [e, s] of [[a, -1], [b, 1]]) e.animate(ruhig ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: `translate(${s * 38}vw, 0) rotate(${s * 200}deg) scale(1.6)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'translate(0, 0) scale(.8)', opacity: 0 }], o);
  ring.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: ruhig ? 'scale(1)' : 'scale(7)', opacity: 0 }], { duration: 700, delay: 500, fill: 'both', easing: 'ease-out' });
  mitte.animate([{ opacity: 0, transform: ruhig ? 'none' : 'scale(1.7)' }, { opacity: 1, transform: 'none', offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3200, delay: 520, fill: 'both' });
  setTimeout(() => H.remove(), 3800);
}
