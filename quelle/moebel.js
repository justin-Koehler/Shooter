// Decorating the homes of "Living Spaces" (Justin, 31.12., Phase 2): catalog, where a piece may stand, buying, putting away, undo.
// Places are in the frame of the flat (wohnung.js), y over its floor; the save keeps them in s.moebel (geld.js), o = null: in storage.
// Prices are a proposal. Picture: moebelbild.js; controls: einrichten.js. The built-in furniture of a flat stays where it is.

// b × t × h in metres, front towards +z; flach: lies on the floor under things; klein: may stand on furniture; wand: hangs
const m = (name, preis, b, t, h, farben, art) => ({ name, preis, b, t, h, farben, ...(art && { [art]: true }) });
const STOFF = ['#8a2f3f', '#2f5a5a', '#c8862e', '#4a4a6a'], HOLZ = ['#7a4228', '#c98a4a', '#3a2a24', '#d8d0c0'];
export const KATALOG = {
  sessel: m('Armchair', 180, 0.85, 0.85, 0.9, STOFF), couch: m('Two-seater', 420, 1.7, 0.85, 0.9, STOFF), bett: m('Day bed', 380, 1.0, 2.0, 0.55, STOFF),
  stuhl: m('Chair', 60, 0.45, 0.45, 0.9, HOLZ), tisch: m('Coffee table', 90, 0.9, 0.55, 0.45, HOLZ), schreibtisch: m('Desk', 160, 1.3, 0.65, 0.76, HOLZ),
  regal: m('Bookshelf', 150, 1.0, 0.32, 1.8, HOLZ), stehlampe: m('Floor lamp', 80, 0.4, 0.4, 1.65, ['#c8702e', '#f2e6cc', '#2f6a58', '#a8382c']),
  pflanze: m('Big plant', 45, 0.5, 0.5, 1.1, ['#a85a38', '#d8d0c0', '#2f4a5a', '#23262b']), teppich: m('Rug', 110, 2.0, 1.4, 0.02, STOFF, 'flach'),
  tischlampe: m('Table lamp', 35, 0.28, 0.28, 0.45, ['#d8a648', '#f2e6cc', '#2f6a58', '#a8382c'], 'klein'), buecher: m('Stack of books', 15, 0.3, 0.22, 0.14, STOFF, 'klein'),
  tasse: m('Mug', 8, 0.12, 0.12, 0.11, ['#f6f2ea', '#a8382c', '#2f6a7a', '#d8962e'], 'klein'), platte: m('Record player', 130, 0.46, 0.36, 0.16, HOLZ, 'klein'),
  poster: m('Poster', 25, 0.6, 0.03, 0.85, ['#e8468a', '#4ae0e8', '#ffd23e', '#7a4a8c'], 'wand'), bild: m('Framed picture', 40, 0.8, 0.05, 0.6, HOLZ, 'wand'),
};
// Used and industrial pieces: only at RESTWERT's counter (handel.js), delivered to storage
const LEDER = ['#7a4228', '#3a2a24', '#5a2a2a', '#2f4a3a'], LACK = ['#2f5a5a', '#a8382c', '#5a6a58', '#c8862e'];
const RESTWERT = {
  ledersofa: m('Worn leather sofa', 240, 1.8, 0.85, 0.85, LEDER), kinositze: m('Two cinema seats', 150, 1.2, 0.65, 0.95, STOFF),
  spind: m('Old locker', 110, 0.8, 0.5, 1.8, LACK), rohrregal: m('Pipe shelf', 95, 1.2, 0.35, 1.7, HOLZ),
  trommel: m('Cable-drum table', 55, 0.8, 0.8, 0.5, HOLZ), koffer: m('Stack of suitcases', 45, 0.7, 0.45, 0.66, LEDER),
  roehre: m('Tube television', 70, 0.55, 0.42, 0.44, HOLZ, 'klein'), emaille: m('Enamel sign', 35, 0.7, 0.04, 0.5, LACK, 'wand'),
};
for (const [id, q] of Object.entries(RESTWERT)) KATALOG[id] = { ...q, laden: 'restwert' };
// Modern designer pieces: only at FORMA (handel.js), delivered to storage
const BOUCLE = ['#e8dfcb', '#b8603f', '#7d8f6a', '#26364a'], NUSS = ['#6a4026', '#c99a62', '#2a2422', '#e6ddcc'], MARMOR = ['#ece8e0', '#3a4a44', '#b8806a', '#2a2a30'], GLAS = ['#f4e4c0', '#e8a06a', '#b8d0c0', '#d8b0c8'];
const FORMA = {
  bogensofa: m('Curved bouclé sofa', 620, 2.0, 0.9, 0.8, BOUCLE), loungesessel: m('Lounge chair and stool', 390, 0.85, 1.15, 0.95, ['#2a2422', '#a8643a', '#e8dfcb', '#3a5a4a']),
  marmortisch: m('Marble coffee table', 280, 1.0, 0.6, 0.4, MARMOR), bogenlampe: m('Arc lamp', 240, 1.25, 0.4, 1.95, ['#c9a45a', '#c9d0da', '#23262b', '#b8603f']),
  sideboard: m('Slatted sideboard', 340, 1.6, 0.45, 0.75, NUSS), rundtisch: m('Pedestal dining table', 220, 1.0, 1.0, 0.75, MARMOR), schalenstuhl: m('Shell chair', 110, 0.5, 0.52, 0.82, BOUCLE),
  kugellampe: m('Globe lamp', 90, 0.3, 0.3, 0.38, GLAS, 'klein'), vase: m('Sculpture vase', 55, 0.24, 0.24, 0.42, ['#b8603f', '#ece8e0', '#26364a', '#7d8f6a'], 'klein'),
  spiegel: m('Round mirror', 120, 0.8, 0.05, 0.8, ['#c9a45a', '#23262b', '#6a4026', '#ece8e0'], 'wand'), kunstdruck: m('Large art print', 75, 0.7, 0.04, 0.95, ['#c8502f', '#26364a', '#7d8f6a', '#d8a03a'], 'wand'),
};
for (const [id, q] of Object.entries(FORMA)) KATALOG[id] = { ...q, laden: 'forma' };
// Plants and garden things: only at GREENHOUSE (handel.js), delivered to storage
const TOPF = ['#b5653f', '#ece4d4', '#2f5a48', '#2a2a30'], BANK = ['#b98a58', '#2f5a48', '#ece4d4', '#3a5a7a'], TUCH = ['#d8a03a', '#b8603f', '#6f8a64', '#e8dfcb'];
const GREENHOUSE = {
  monstera: m('Monstera', 85, 0.75, 0.75, 1.2, TOPF), geigenfeige: m('Fiddle-leaf fig', 120, 0.65, 0.65, 1.8, TOPF), olive: m('Olive tree', 140, 0.7, 0.7, 1.6, TOPF), palme: m('Kentia palm', 130, 0.9, 0.9, 1.7, TOPF),
  etagere: m('Plant stand', 95, 1.0, 0.4, 1.15, ['#23262b', '#ece4d4', '#b98a58', '#2f5a48']), ampel: m('Hanging plant', 35, 0.45, 0.25, 0.8, TOPF, 'wand'),
  kraeuter: m('Herb box', 25, 0.5, 0.18, 0.3, TOPF, 'klein'), kakteen: m('Cactus trio', 20, 0.42, 0.16, 0.32, TOPF, 'klein'), giesskanne: m('Watering can', 18, 0.42, 0.2, 0.28, ['#aab4b8', '#c8502f', '#2f5a48', '#d8a03a'], 'klein'),
  gartenbank: m('Garden bench', 170, 1.4, 0.6, 0.9, BANK), schirm: m('Parasol', 135, 1.6, 1.6, 2.2, TUCH), feuerschale: m('Fire bowl', 110, 0.75, 0.75, 0.55, ['#5a3a2a', '#23262b', '#8a8680', '#b8603f']),
};
for (const [id, q] of Object.entries(GREENHOUSE)) KATALOG[id] = { ...q, laden: 'greenhouse' };
// Electronics and light: only at VOLT (handel.js), delivered to storage
const GEHAEUSE = ['#23262b', '#e8e4da', '#a8382c', '#2f5a6a'], NEON = ['#ff4a9a', '#3ae0f0', '#ffd23e', '#9a6aff'], SCHIRM = ['#f2e6cc', '#e8a04a', '#7fc8c0', '#d86a8a'];
const VOLT = {
  flachtv: m('Flat television on a stand', 260, 1.5, 0.45, 1.25, GEHAEUSE), standbox: m('Floor speaker', 140, 0.35, 0.35, 1.05, HOLZ), hifi: m('Hi-fi rack', 230, 0.9, 0.45, 0.95, GEHAEUSE),
  rechner: m('Home computer', 320, 0.75, 0.4, 0.5, GEHAEUSE, 'klein'), radio: m('Retro radio', 65, 0.42, 0.18, 0.34, ['#a8382c', '#7fc8c0', '#f2e6cc', '#7a4228'], 'klein'),
  stativlampe: m('Studio lamp', 120, 0.7, 0.7, 1.75, GEHAEUSE), lichtsaeule: m('Light column', 95, 0.3, 0.3, 1.4, SCHIRM),
  lavalampe: m('Lava lamp', 40, 0.18, 0.18, 0.46, NEON, 'klein'), schreiblampe: m('Desk lamp', 45, 0.36, 0.22, 0.46, GEHAEUSE, 'klein'),
  neonblitz: m('Neon bolt', 110, 0.6, 0.06, 0.95, NEON, 'wand'), lichtleiste: m('Backlight bar', 60, 1.4, 0.08, 0.12, NEON, 'wand'), lichterkette: m('String lights', 30, 1.6, 0.08, 0.35, ['#ffd86a', '#ff8ab0', '#8ae0f0', '#fff4dc'], 'wand'),
};
for (const [id, q] of Object.entries(VOLT)) KATALOG[id] = { ...q, laden: 'volt' };
// Workbenches and industrial fittings: only at IRONWORKS (handel.js), delivered to storage
const LACKSTAHL = ['#2f5a6a', '#a8382c', '#3a3d46', '#d8962e'], ROH = ['#5a6068', '#3a3d46', '#7a5038', '#8a929e'], BOHLE = ['#a8743e', '#6a4026', '#c99a62', '#4a3a2c'];
const IRONWORKS = {
  werkbank: m('Workbench with vise', 210, 1.5, 0.65, 0.95, BOHLE), stahltisch: m('Steel work table', 150, 1.2, 0.7, 0.9, ROH), werkzeugwagen: m('Rolling tool chest', 230, 0.8, 0.45, 1.0, LACKSTAHL),
  lastenregal: m('Heavy-duty shelving', 140, 1.2, 0.45, 1.9, LACKSTAHL), waffenstaender: m('Weapon rack', 170, 1.0, 0.4, 1.4, ROH), hocker: m('Workshop stool', 55, 0.42, 0.42, 0.65, LACKSTAHL),
  amboss: m('Anvil on a stump', 180, 0.65, 0.4, 0.8, ROH), schweissgeraet: m('Welding cart', 260, 0.65, 0.5, 1.3, LACKSTAHL), olfass: m('Oil drum', 30, 0.6, 0.6, 0.9, LACKSTAHL),
  schleifbock: m('Bench grinder', 75, 0.42, 0.22, 0.3, LACKSTAHL, 'klein'), werkzeugkasten: m('Toolbox', 35, 0.46, 0.22, 0.28, LACKSTAHL, 'klein'), lochwand: m('Pegboard with tools', 95, 1.2, 0.08, 0.8, ['#c99a62', '#3a3d46', '#2f5a6a', '#a8382c'], 'wand'),
};
for (const [id, q] of Object.entries(IRONWORKS)) KATALOG[id] = { ...q, laden: 'ironworks' };
// Comics and collectibles: only at Pixel & Pappe (handel.js), delivered to storage
const EINBAND = ['#c8432a', '#2f6aa0', '#3a2470', '#1f8f92'], KISTE = ['#c89a64', '#e8e0d0', '#b98a54', '#8a5a3c'], SAMMLERHOLZ = ['#4a2a1c', '#3a2470', '#23262b', '#e8e0d0'];
const PIXEL = {
  sammlervitrine: m('Collector’s cabinet', 290, 1.1, 0.42, 1.75, SAMMLERHOLZ), spielautomat: m('Arcade cabinet “Paper Run”', 480, 0.8, 0.75, 1.75, ['#1f8f92', '#a8285a', '#3a2a78', '#23262b']),
  comicregal: m('Comic shelf', 170, 1.2, 0.34, 1.5, SAMMLERHOLZ), heftkisten: m('Back-issue boxes on a trestle', 80, 1.2, 0.5, 0.9, KISTE),
  stadttisch: m('Game table with a little Brooklyn', 340, 1.5, 0.95, 0.78, ['#8a5230', '#4a2a1c', '#3a2470', '#c99a62']), riesenknopf: m('Giant plush Button', 95, 0.6, 0.55, 0.75, ['#8a5a3c', '#5a5a66', '#c89a64', '#e8e0d0']),
  statue_funke: m('Collector statue Funke', 130, 0.4, 0.26, 0.56, EINBAND, 'klein'), statue_ori: m('Collector statue Ori', 130, 0.44, 0.26, 0.52, EINBAND, 'klein'), statue_chalk: m('Collector statue Chalk', 130, 0.4, 0.26, 0.52, EINBAND, 'klein'),
  spielestapel: m('Stack of board games', 30, 0.4, 0.3, 0.3, EINBAND, 'klein'),
  erstausgabe: m('Framed first issue', 90, 0.55, 0.05, 0.78, ['#23262b', '#c9a45a', '#6a4026', '#e8e0d0'], 'wand'), comicposter: m('Poster “Seven Seconds”', 35, 0.7, 0.03, 1.0, ['#c8432a', '#3a2470', '#1f4a5a', '#5a2a5a'], 'wand'),
};
for (const [id, q] of Object.entries(PIXEL)) KATALOG[id] = { ...q, laden: 'pixel' };
// Bedroom and kitchen, the general furniture of NEST Home: only ordered on the phone (telefonspiel.js), delivered to storage
const WEISS = ['#e6ddcc', '#c99a62', '#3a4a5a', '#6a4026'], EMAILLE = ['#ece8e0', '#a8382c', '#2f6a7a', '#2a2a30'];
const NEST = {
  doppelbett: m('Double bed', 520, 1.6, 2.1, 0.9, STOFF), nachttisch: m('Nightstand', 65, 0.46, 0.4, 0.55, WEISS), kleiderschrank: m('Wardrobe', 260, 1.2, 0.6, 2.0, WEISS),
  kommode: m('Chest of drawers', 150, 1.1, 0.48, 0.85, WEISS), garderobe: m('Coat stand', 40, 0.5, 0.5, 1.75, HOLZ), esstisch: m('Dining table', 190, 1.4, 0.85, 0.76, HOLZ),
  kuehlschrank: m('Retro fridge', 320, 0.66, 0.66, 1.7, EMAILLE), kuecheninsel: m('Kitchen island', 380, 1.3, 0.7, 0.92, WEISS),
  kaffeemaschine: m('Coffee machine', 85, 0.3, 0.34, 0.4, EMAILLE, 'klein'), obstschale: m('Fruit bowl', 22, 0.32, 0.32, 0.16, WEISS, 'klein'),
};
for (const [id, q] of Object.entries(NEST)) KATALOG[id] = { ...q, laden: 'nest' };
// What shines (Justin, 31.12., Living Spaces): [x, y, z of the light in the piece's frame, strength, colour; without one, the piece's own]
const WARM = '#ffc47a';
for (const [id, l] of Object.entries({
  stehlampe: [0, 1.44, 0, 1.2, WARM], tischlampe: [0, 0.33, 0, 0.7, WARM], bogenlampe: [0.5, 1.47, 0, 1.4, WARM], kugellampe: [0, 0.23, 0, 0.8], feuerschale: [0, 0.55, 0, 1.0, '#ff8a2a'],
  stativlampe: [0, 1.58, 0.15, 1.4, '#ffe2a8'], lichtsaeule: [0, 0.9, 0, 1.1], lavalampe: [0, 0.25, 0.08, 0.6], schreiblampe: [0.1, 0.32, 0, 0.7, WARM],
  sammlervitrine: [0, 1.55, 0.3, 0.6, '#ffe2a8'], spielautomat: [0, 1.25, 0.45, 0.8, '#5af0e8'],
  neonblitz: [0, 0.48, 0.15, 0.9], lichtleiste: [0, 0.06, 0.12, 0.8], lichterkette: [0, 0.15, 0.15, 0.7],
})) KATALOG[id].licht = l;
// the light sources of the placed pieces of one flat (frame of the flat): where, and colour times strength
export function lichter(liste) {
  const aus = [];
  for (const p of liste) {
    const q = KATALOG[p.id]; if (!q?.licht) continue;
    const [dx, dy, dz, k, farbe = q.farben[p.f % q.farben.length]] = q.licht, c = Math.cos(p.g), s = Math.sin(p.g), v = parseInt(farbe.slice(1), 16);
    aus.push({ x: p.x + c * dx + s * dz, y: p.y + dy, z: p.z - s * dx + c * dz, farbe: [(v >> 16) / 255 * k, (v >> 8 & 255) / 255 * k, (v & 255) / 255 * k] });
  }
  return aus;
}
export const LAGER = 200;   // pieces one can own, placed and stored
export const HOECHSTENS = 30;   // pieces per flat
export const DREH = Math.PI / 12, RASTER = 0.25;
const WAND_NAH = 0.3;   // this close to a wall a piece goes flush against it

export const pruefe = (p) => !!p && !!KATALOG[p.id] && [p.f, p.x, p.y, p.z, p.g].every(Number.isFinite) && (p.o === null || typeof p.o === 'string');

// the footprint of a turned piece: [x0, x1, z0, z1]
export function kasten(p) {
  const q = KATALOG[p.id], c = Math.abs(Math.cos(p.g)), s = Math.abs(Math.sin(p.g)), b = (q.b * c + q.t * s) / 2, t = (q.b * s + q.t * c) / 2;
  return [p.x - b, p.x + b, p.z - t, p.z + t];
}
const ueber = (a, b, rand = 0) => a[0] < b[1] - rand && a[1] > b[0] + rand && a[2] < b[3] - rand && a[3] > b[2] + rand;
// the floor one is on (heights over the ground floor) and the room up to its ceiling
export const etage = (w, y) => (w.oben && y > w.oben - 0.5 ? w.oben : 0);
export const deckeDer = (w, y0) => (y0 ? w.deckeOben : w.decke);
const eingebaut = (w, y0) => Object.values(y0 ? w.oben_moebel : w.moebel);
// stairs and the hole of the pole
const loecher = (w, y0) => [w.lochPfahl, w.lochUnten, y0 ? w.lochDach : null].filter(Boolean);
// the windows as [x0, x1, z0, z1, sill, head] on their wall, heights over that floor
export function fenster(w, y0) {
  const [x0, , , z1] = w.raum, vorn = (a, b, u, o) => [a, b, z1 - 0.1, z1, u, o];
  if (w.keller) return w.fenster.map((q) => vorn(...q));
  if (w.myrtle) return [...w.luken.vorn.map(([a, b, u, o]) => vorn(x0 + a, x0 + b, u, o)), ...w.luken.links.map(([a, b, u, o]) => [x0, x0 + 0.1, z1 - b, z1 - a, u, o])];
  return (y0 ? w.luken : [w.lukeUnten]).map((q) => vorn(...q));
}
// where one stands to use the flat: these stay free
function plaetze(w, y0) {
  const O = Object.entries(w.orte).filter(([was]) => (w.hoehen?.[was] || 0) === y0).map(([, p]) => p);
  if ((w.hoehen?.bett || 0) === y0) O.push(w.bett);
  if (!y0) O.push(w.innen, ...(w.steig ? [w.steig.innen] : []));
  return O;
}
// what carries small things: built-in and own furniture → [x0, x1, z0, z1, top over the floor]
export function traeger(w, liste, y0) {
  return [...eingebaut(w, y0), ...liste.filter((q) => etage(w, q.y) === y0 && !['flach', 'klein', 'wand'].some((a) => KATALOG[q.id][a])).map((q) => [...kasten(q), KATALOG[q.id].h])];
}

// where the piece p would go: x, z aimed at, y: the floor (or, on a wall, the aimed height) → the piece as it would stand, with ok
export function stellPlatz(w, liste, p, y0, raster = false) {
  const q = KATALOG[p.id], [x0, x1, z0, z1] = w.raum, n = { ...p };
  if (raster) { n.x = Math.round(n.x / RASTER) * RASTER; n.z = Math.round(n.z / RASTER) * RASTER; }
  if (q.wand) {   // to the nearest wall, its back to it
    const d = [n.x - x0, x1 - n.x, n.z - z0, z1 - n.z], i = d.indexOf(Math.min(...d));
    n.g = [Math.PI / 2, -Math.PI / 2, 0, Math.PI][i];
    if (i < 2) n.x = i ? x1 - q.t / 2 : x0 + q.t / 2; else n.z = i === 2 ? z0 + q.t / 2 : z1 - q.t / 2;
    n.y = y0 + Math.min(deckeDer(w, y0) - q.h - 0.05, Math.max(0.6, n.y - y0));
  }
  let [a, b, c, d] = kasten(n);
  const snap = q.wand ? 0 : WAND_NAH;
  if (a < x0 + snap) n.x += x0 - a; else if (b > x1 - snap) n.x -= b - x1;
  if (c < z0 + snap) n.z += z0 - c; else if (d > z1 - snap) n.z -= d - z1;
  const F = kasten(n); [a, b, c, d] = F;
  const da = liste.filter((r) => r !== p && etage(w, r.y) === y0);
  let ok = a > x0 - 0.01 && b < x1 + 0.01 && c > z0 - 0.01 && d < z1 + 0.01;
  if (q.wand) ok &&= !eingebaut(w, y0).some((k) => n.y - y0 < k[4] && ueber(F, k, 0.01)) && !fenster(w, y0).some((k) => ueber(F, k) && n.y - y0 < k[5] && n.y - y0 + q.h > k[4]) && !da.some((r) => KATALOG[r.id].wand && ueber(F, kasten(r), 0.005) && Math.abs(r.y - n.y) < (KATALOG[r.id].h + q.h) / 2);
  else if (q.klein) {
    n.y = y0 + traeger(w, da, y0).reduce((h, k) => (n.x > k[0] && n.x < k[1] && n.z > k[2] && n.z < k[3] ? Math.max(h, k[4]) : h), 0);
    ok &&= n.y - y0 < 1.3 && !da.some((r) => KATALOG[r.id].klein && ueber(F, kasten(r), 0.01) && Math.abs(r.y - n.y) < 0.2);
  } else if (q.flach) { n.y = y0; ok &&= !da.some((r) => KATALOG[r.id].flach && ueber(F, kasten(r), 0.01)) && !loecher(w, y0).some((k) => ueber(F, k)); }
  else {
    n.y = y0;
    ok &&= !eingebaut(w, y0).some((k) => ueber(F, k, 0.01)) && !loecher(w, y0).some((k) => ueber(F, k, 0.01))
      && !da.some((r) => !KATALOG[r.id].flach && !KATALOG[r.id].klein && !KATALOG[r.id].wand && ueber(F, kasten(r), 0.01))
      && !plaetze(w, y0).some(([px, pz]) => px > a - 0.1 && px < b + 0.1 && pz > c - 0.1 && pz < d + 0.1);
  }
  if (da.length >= HOECHSTENS) ok = false;
  return { ...n, ok };
}

// one change with its price, to take back and to do again
export class Verlauf {
  constructor() { this.zurueck = []; this.vor = []; }
  merke(s, tu) {
    const stand = () => ({ m: JSON.stringify(s.moebel || []), bar: s.bar, konto: s.konto }), a = stand(); tu(); const b = stand();
    this.zurueck.push({ a, b }); if (this.zurueck.length > 50) this.zurueck.shift(); this.vor.length = 0;
  }
  _setze(s, von, nach) { const bar = s.bar + nach.bar - von.bar, konto = s.konto + nach.konto - von.konto; if (bar < 0 || konto < 0) return false; s.bar = bar; s.konto = konto; s.moebel = JSON.parse(nach.m); return true; }
  undo(s) { const e = this.zurueck.at(-1); if (!e || !this._setze(s, e.b, e.a)) return false; this.vor.push(this.zurueck.pop()); return true; }
  redo(s) { const e = this.vor.at(-1); if (!e || !this._setze(s, e.a, e.b)) return false; this.zurueck.push(this.vor.pop()); return true; }
}
