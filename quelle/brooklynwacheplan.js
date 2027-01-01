// Fire Station 9 in numbers, without imports: the plan, the drawing and the light all read it (the light loads before the plan does).
export const DEPOT = { x0: 30, x1: 56, z0: 44, z1: 72, h: 9.5, tore: [[34, 39.5], [46.5, 52]], westtor: [54, 60], torH: 5.2, saeulen: [[39, 53], [47, 53], [39, 63], [47, 63]] };
// the fire station's furniture [x0, x1, z0, z1, height]: brooklynwacheinnen.js draws it, raumlicht_wache.js shades it, and one walks round it
export const WACHE_MOEBEL = {
  kueche: [54.8, 55.5, 44.8, 50.4, 0.96], kuehl: [54.7, 55.5, 50.5, 51.5, 2.1], tisch: [50.6, 53.2, 46.9, 48.3, 0.8],
  couch: [51.7, 52.8, 53.8, 57.4, 0.95], couchtisch: [53.5, 54.3, 54.6, 56.6, 0.46], fernseher: [54.9, 55.5, 54.4, 56.8, 0.7],
  bank: [31.55, 32.05, 46.0, 52.6, 0.48],
  buero_n: [30.5, 34.4, 64.8, 64.9, 2.4], buero_o1: [34.3, 34.4, 64.9, 66.4, 2.4], buero_o2: [34.3, 34.4, 67.9, 69.0, 2.4], schreibtisch: [31.5, 32.45, 65.9, 67.9, 0.8], aktenschrank: [30.5, 31.15, 68.25, 68.95, 1.45], geraet: [30.5, 31.3, 60.8, 63.8, 1.9], lage: [44.1, 46.4, 62.3, 63.8, 0.92], werkbank: [48.2, 54.6, 70.9, 71.5, 0.95],
};
export const WACHE_AUTO = [36.5, 51.7];                      // its middle; 7.4 m long, nose to the north gate
