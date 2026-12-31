// Frau Aydin's flat (Willow Street, north-west block) and the newsroom of the Daily Pulse: the two rooms of the story
// STATION 9 one can walk into. Data and what one bumps into, in world coordinates (unlike the shops); picture:
// stadt_s9raeume_innen.js. Both houses stand in HAEUSER_GA.
export const AYDIN = { y: 3.45, P: [[-169.4, -80.6], [-169.4, -73.1], [-157.4, -73.1], [-157.4, -80.6]], wandX: -163.4 };
export const BALKON = { x0: -171.1, x1: -169.4, z0: -80.6, z1: -73.1 };
export const STIEGE = { x0: -172.3, x1: -171.1, z0: -73.1, z1: -66, n: 14, boden: 0.14 };   // from the pavement up to the balcony's south end
export const TUER_AYDIN = [-78.9, -77.6, 2.5];   // the doorway in her dividing wall: z from, z to, height
// boxes [x0, x1, z0, z1, top over the floor, bottom (0)]
export const MOEBEL_S9 = {
  aydin: {
    wand: [-163.4, -163.2, -80.3, TUER_AYDIN[0], 3.95], wandSued: [-163.4, -163.2, TUER_AYDIN[1], -73.4, 3.95], sturz: [-163.4, -163.2, TUER_AYDIN[0], TUER_AYDIN[1], 3.95, TUER_AYDIN[2]], tisch: [-167.3, -166.3, -76.0, -75.2, 0.55], sofa: [-167.6, -165.6, -74.4, -73.4, 0.6],
    fernseher: [-164.1, -163.4, -77.4, -76.2, 0.6], kommode: [-166.6, -164.8, -80.3, -79.7, 0.9],
    buecher: [-165.35, -164.15, -73.75, -73.4, 2.1], lampe: [-168.25, -167.95, -73.9, -73.6, 1.7],
    // the kitchen behind the dividing wall
    zeile: [-162.5, -158.55, -80.3, -79.68, 0.9], kuehlschrank: [-158.45, -157.7, -80.3, -79.6, 1.85], esstisch: [-161.25, -159.95, -77.5, -76.7, 0.76], anrichte: [-160.9, -159.5, -73.82, -73.4, 0.85],
  },
  zeitung: {
    mara: [-167.1, -165.5, -16.5, -15.7, 0.82], pult2: [-169.2, -167.6, -22.6, -21.8, 0.82], pult3: [-169.2, -167.6, -26.4, -25.6, 0.82],
    archiv: [-170.7, -170.1, -20.5, -14.5, 2.1], stapel: [-163.4, -162.6, -26.6, -25.8, 0.8],
    wand: [-169.6, -166.75, -13.06, -12.94, 2.85], empfang: [-162.5, -161.2, -23.6, -23.0, 1.05], kaffee: [-168.6, -166.2, -28.7, -28.1, 0.92],
    drucker: [-164.7, -163.7, -28.7, -28.1, 0.98], tisch: [-163.9, -162.9, -21.5, -20.5, 0.74], aufnahme: [-169.7, -168.9, -10.2, -9.4, 0.75],
  },
};
// the balcony and its outside stair: kasten as in stadtplan.js (x0, x1, z0, z1, y0, y1)
export function planS9(k) {
  const B = BALKON, S = STIEGE, y = AYDIN.y, ho = (y - S.boden) / S.n, l = (S.z1 - S.z0) / S.n, T = { tritt: true, art: 'stahl' }, G = { art: 'stahl', deckung: true };
  k(B.x0, B.x1, B.z0, B.z1, y - 0.2, y, T); k(S.x0, B.x0, B.z1 - 1.5, B.z1, y - 0.2, y, T);
  for (let i = 0; i < S.n; i++) { const b = S.z1 - i * l; k(S.x0, S.x1, b - l, b, S.boden + i * ho - 0.1, S.boden + (i + 1) * ho, T); }
  // railings
  k(B.x0, B.x0 + 0.06, B.z0, B.z1 - 1.5, y, y + 1.05, G); k(B.x0, B.x1, B.z0, B.z0 + 0.06, y, y + 1.05, G); k(S.x0, S.x0 + 0.06, B.z1 - 1.5, B.z1, y, y + 1.05, G); k(S.x0, B.x0, B.z1 - 1.56, B.z1 - 1.5, y, y + 1.05, G); k(B.x0, B.x1, B.z1, B.z1 + 0.06, y, y + 1.05, G);
}
