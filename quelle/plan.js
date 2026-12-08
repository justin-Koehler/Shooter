// Stadtplan: Maße, Raster, Grundstücke.
export const P = {
  AV_W: 19,    // Fahrbahn einer Avenue (Nord-Süd): 2 Parkstreifen + 4 Spuren
  ST_W: 12,    // Fahrbahn einer Straße (Ost-West): 2 Parkstreifen + 2 Spuren
  GW_AV: 5.5,  // Gehweg an der Avenue
  GW_ST: 4.5,  // Gehweg an der Straße
  BX: 86,      // Baufläche eines Blocks in x
  BZ: 56,      // Baufläche eines Blocks in z
  GH: 0.16,    // Gehweghöhe
  FERN: 9,     // so viele Blockringe Kulisse außen herum
};
P.TX = P.BX + 2 * P.GW_AV + P.AV_W;   // Blockabstand x (116)
P.TZ = P.BZ + 2 * P.GW_ST + P.ST_W;   // Blockabstand z (77)

export const avX = (k) => (k - 2) * P.TX;   // Mittellinie Avenue k
export const stZ = (l) => (l - 2) * P.TZ;   // Mittellinie Straße l

// Block (i, j) liegt zwischen Avenue i und i+1 sowie Straße j und j+1. Rechteck mit Gehweg.
export function blockRect(i, j) {
  return { x0: avX(i) + P.AV_W / 2, x1: avX(i + 1) - P.AV_W / 2, z0: stZ(j) + P.ST_W / 2, z1: stZ(j + 1) - P.ST_W / 2 };
}
// Baufläche ohne Gehweg.
export function bauRect(i, j) {
  const b = blockRect(i, j);
  return { x0: b.x0 + P.GW_AV, x1: b.x1 - P.GW_AV, z0: b.z0 + P.GW_ST, z1: b.z1 - P.GW_ST };
}
// 0 = Spielfläche, 1 = Rand (begehbar bis zur Hauswand), 2 = Kulisse.
export function stufe(i, j) {
  if (i >= 0 && i <= 3 && j >= 0 && j <= 3) return 0;
  if (i >= -1 && i <= 4 && j >= -1 && j <= 4) return 1;
  return 2;
}
export const PARK = { i: 3, j: 1 };
export const istPark = (i, j) => i === PARK.i && j === PARK.j;

// Spielfeldgrenze: bis zur Mitte des Randrings.
export const GRENZE = { x0: avX(0) - P.TX * 0.5, x1: avX(4) + P.TX * 0.5, z0: stZ(0) - P.TZ * 0.5, z1: stZ(4) + P.TZ * 0.5 };

// Grundstücke eines Blocks: zwei Reihen Rücken an Rücken, an den Enden manchmal ein Turm über die ganze Tiefe.
export function lose(i, j, r) {
  const b = bauRect(i, j);
  const out = [];
  const mz = (b.z0 + b.z1) / 2;
  let xa = b.x0, xb = b.x1;
  // Die vier Blöcke am Platz in der Mitte bekommen an der Platz-Ecke sicher einen Turm.
  const platzW = (i === 1 && (j === 1 || j === 2)), platzO = (i === 2 && (j === 1 || j === 2));
  if (platzO || r.p(0.4)) {
    const w = r.b(30, 40);
    out.push({ x0: xa, x1: xa + w, z0: b.z0, z1: b.z1, s: { n: 1, s: 1, w: 1, o: 0 }, kl: 'turm', platz: platzO });
    xa += w;
  }
  if (platzW || r.p(0.4)) {
    const w = r.b(30, 40);
    out.push({ x0: xb - w, x1: xb, z0: b.z0, z1: b.z1, s: { n: 1, s: 1, w: 0, o: 1 }, kl: 'turm', platz: platzW });
    xb -= w;
  }
  for (const reihe of ['n', 's']) {
    const z0 = reihe === 'n' ? b.z0 : mz, z1 = reihe === 'n' ? mz : b.z1;
    let x = xa;
    while (x < xb - 0.01) {
      const rest = xb - x;
      const anW = x <= b.x0 + 0.01;
      let kl, w;
      if (anW) { kl = 'eck'; w = r.b(18, 26); }
      else if (r.p(0.6)) { kl = 'schmal'; w = r.b(7.5, 12); }
      else { kl = 'mittel'; w = r.b(15, 24); }
      if (rest - w < 8) w = rest;
      const anO = x + w >= b.x1 - 0.01;
      if (anO && w >= 14) kl = 'eck';
      else if (w > 13 && kl === 'schmal') kl = 'mittel';
      out.push({ x0: x, x1: x + w, z0, z1, s: { n: reihe === 'n' ? 1 : 0, s: reihe === 's' ? 1 : 0, w: anW ? 1 : 0, o: anO ? 1 : 0 }, kl });
      x += w;
    }
  }
  return out;
}
