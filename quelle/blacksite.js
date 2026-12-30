// HELIOS Blacksite 07 (Justin, 30 Dec): where it lies (the World Designer builds it, north of the Iron District), how AEGIS answers
// somebody inside, and where its vehicles stand. Rules only, no pictures.
export const BASIS = { x0: -390, x1: -140, z0: -660, z1: -460, rand: 30 };
// levels of the AEGIS alarm: inside at least 3 (research block 4 and reactor 5 follow with the buildings)
export const BASIS_STUFE = { drin: 3, wagen: 3 };
export const HOUNDS = [{ x: -270, z: -405, a: -Math.PI / 2, farbe: '#59684a' }];   // the road out of the main gate
// 'drin' | 'nah' | null
export function beiBasis(x, z) {
  const d = Math.max(BASIS.x0 - x, x - BASIS.x1, BASIS.z0 - z, z - BASIS.z1);
  return d <= 0 ? 'drin' : d <= BASIS.rand ? 'nah' : null;
}
