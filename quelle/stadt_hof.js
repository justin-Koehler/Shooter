// The yard behind Nora's kiosk, the ground of the chase (Justin, 31 Dec: three ways). Data and what one bumps into, world
// coordinates; the picture is stadt_hof_bild.js. All three ways lead from the kiosk's back door to the passage to the avenue:
//   ground: straight across, past the delivery van          middle: low crates and the half-open roller gate (powerslide)
//   top: iron stair, gangway with a gap to jump, down over an awning and a bin
export const HOF_Y = 0.14;
export const HINTERTUER = [-112, 7.2];
export const STEG = { y: 3.24, z0: 15.2, z1: 16.98, stufen: 10, fuss: -113, lauf: 0.4, teile: [[-122.6, -117], [-129, -124.8]], balkon: [-127.6, -125.2, 14.1] };
export const MARKISE_HOF = [-130.6, -129, 2.15], TRITT_HOF = [-131.9, -130.6, 1.12];   // [x0, x1, top]
export const TOR = { x: -122, z0: 9, auf0: 10.4, auf1: 13.2, z1: 15.2, h: 2.95, spalt: 2.05 };
export const KISTEN_HOF = [[-117.2, -116.4, 10.4, 11.7, 0.62], [-126.6, -125.8, 11.8, 13.2, 0.62]];   // [x0, x1, z0, z1, height]
export const WAGEN_HOF = [-119.4, -115, -1.3, 0.9];
export const stufenHof = () => Array.from({ length: STEG.stufen }, (_, i) => [STEG.fuss - (i + 1) * STEG.lauf, STEG.fuss - i * STEG.lauf, HOF_Y + (STEG.y - HOF_Y) * (i + 1) / STEG.stufen]);

export function planHof(k) {
  const S = STEG, tritt = { tritt: true, art: 'stahl' }, mauer = { haus: true, art: 'ziegel' };
  for (const [x0, x1, y] of stufenHof()) k(x0, x1, S.z0, S.z1, y - 0.12, y, tritt);
  for (const [x0, x1] of S.teile) k(x0, x1, S.z0, S.z1, S.y - 0.14, S.y, tritt);
  k(S.balkon[0], S.balkon[1], S.balkon[2], S.z0, S.y - 0.14, S.y, tritt);
  k(MARKISE_HOF[0], MARKISE_HOF[1], S.z0, S.z1, MARKISE_HOF[2] - 0.12, MARKISE_HOF[2], { tritt: true, art: 'holz' });
  k(TRITT_HOF[0], TRITT_HOF[1], S.z0 + 0.2, S.z1, -0.3, TRITT_HOF[2], { deckung: true, art: 'stahl' });
  const x0 = TOR.x - 0.15, x1 = TOR.x + 0.15;
  k(x0, x1, TOR.z0, TOR.auf0, -0.3, TOR.h, mauer); k(x0, x1, TOR.auf1, TOR.z1, -0.3, TOR.h, mauer); k(x0, x1, TOR.auf0, TOR.auf1, TOR.spalt, TOR.h, { art: 'stahl' });
  for (const [a, b, c, d, h] of KISTEN_HOF) k(a, b, c, d, -0.3, HOF_Y + h, { deckung: true, art: 'holz' });
  k(...WAGEN_HOF, -0.3, 2.35, { deckung: true, art: 'stahl', stahl: true });
}
