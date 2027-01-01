// The three small shops on the east side of the model block (Spätschicht, Restwert, Pixel & Pappe): what one bumps into.
// Frame of the house's front: x along it, z < 0 inwards. Rooms: stadt_laeden_innen.js. Selling comes later.
export const MOEBEL_LAEDEN = {
  spaetschicht: { lager: [0.3, 6.2, -8.8, -8.5, 3.95], lager2: [7.4, 8.7, -8.8, -8.5, 3.95], theke: [6.2, 6.9, -5.2, -1.8, 1.05], kuehl: [0.3, 5.4, -8.5, -7.8, 2.3], zeitungen: [0.3, 0.75, -4.4, -1.0, 1.4], regale: [[2.3, 2.9, -5.8, -2.8, 1.45]], truhe: [4.0, 5.2, -5.6, -4.3, 0.9] },
  restwert: { moebel: [5.15, 6.75, -9.25, -5.2, 0.9], theke: [2.0, 4.8, -10.6, -9.8, 1.05], wuehl: [4.9, 6.5, -4.6, -3.0, 0.85], bank: [0.3, 1.15, -8.8, -4.0, 0.95], regale: [[6.9, 7.7, -10.6, -5.4, 2.4]], automat: [0.4, 1.6, -12.6, -11.6, 1.9], tvs: [0.3, 1.2, -3.6, -1.1, 1.6], schraenke: [7.15, 7.7, -4.9, -2.3, 1.45], hinten: [1.8, 5.9, -12.69, -12.15, 0.95], verboten: [6.3, 7.55, -12.65, -12.0, 2.15] },
  pixel: { theke: [1.0, 3.25, -9.8, -9.0, 1.05], kisten: [0.3, 1.3, -6.2, -1.6, 0.95], figuren: [6.8, 7.6, -7.4, -1.6, 2.2], vitrine: [3.4, 4.8, -6.0, -4.8, 0.95], automat: [4.45, 7.55, -11.65, -10.85, 1.9], tisch: [4.45, 6.8, -8.7, -7.5, 0.84], spiele: [0.3, 0.72, -8.8, -6.6, 2.3] },
};
// what stands on the pavement before Nora's kiosk and can be bumped into: [x0, x1, z0, z1, top over the shop floor], z > 0 outwards
export const KIOSK_AUSSEN = [[0.2, 1.05, 0.08, 0.6, 1.05], [2.68, 3.56, 0.05, 0.55, 0.98], [6.4, 8.1, 0.1, 0.6, 0.35], [8.1, 8.9, 0.12, 0.72, 0.75]];
