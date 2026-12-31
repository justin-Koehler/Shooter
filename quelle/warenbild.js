// The product registry: every good a shelf can hold, with a shape of its own and a painted label, and the shelf that sets them out.
// Brands, prices and the goods one can buy come from waren.js; the rest (FILL) are what else a kiosk carries under the same brands.
// Frame of a good: stands on y 0, front to +z. Labels hang in the sign atlas (stadt_ga_tafeln.js), T is that list.
import { S, F } from './brooklynform.js';
import { TAFELN, satz, grund, kreis, eck } from './stadt_ga_tafeln.js';
import { MARKEN, WAREN } from './waren.js';

const HAND = '"Comic Sans MS", "Segoe Print", "Barlow Condensed", cursive', PI = Math.PI;
export const tafel = (T, f, name, x, y, z, b, h, r = 0) => T.push({ name, m: f.m.clone(), x, y, z, b, h, r });

// [shape, brand, what it says, colour index of the brand for the label, width, height]
const FILL = {
  chips_salz: ['tuete', 'bunnys', 'SEA SALT', 0, 0.17, 0.28], chips_scharf: ['tuete', 'luckyslice', 'HOT SLICE', 2, 0.17, 0.28], chips_kraeuter: ['tuete', 'bunnys', 'GARDEN', 2, 0.16, 0.25],
  muesli: ['karton', 'brickbean', 'GRANOLA', 0, 0.16, 0.3], flakes: ['karton', 'littlegiant', 'GIANT FLAKES', 0, 0.18, 0.32], milch: ['milch', 'nora', 'FRESH MILK', 1, 0.1, 0.26],
  bohnen: ['konserve', 'nora', 'BEANS', 2, 0.11, 0.14], suppe: ['konserve', 'station9', 'CHILI', 0, 0.11, 0.14], riegel: ['riegel', 'crown', 'CROWN BAR', 0, 0.09, 0.035], nimbusriegel: ['riegel', 'nimbus', 'NIMBUS CRISP', 2, 0.09, 0.035],
  zellen: ['karton', 'helios', 'CELLS AA', 0, 0.11, 0.16], notfall: ['karton', 'aegis', 'SAFE KIT', 0, 0.2, 0.17], lader: ['karton', 'nimbus', 'CHARGER', 0, 0.1, 0.17], kerzen: ['glas', 'restwert', 'OLD CANDLES', 1, 0.11, 0.15],
  honig: ['glas', 'nora', 'HONEY', 2, 0.11, 0.14], wasser6: ['flasche', 'nora', 'STILL', 1, 0.09, 0.3], brot: ['brot', 'brickbean', 'BREAD', 1, 0.17, 0.3], energie: ['dose', 'bolt', 'ZERO', 1, 0.075, 0.2], fizzkirsch: ['dose', 'fizz', 'CHERRY', 2, 0.085, 0.16],
};
const AUS_WAREN = { wasser: ['flasche', 0.09, 0.28, 0], fizz: ['dose', 0.085, 0.16, 0], fizzlime: ['dose', 0.085, 0.16, 1], bolt: ['dose', 0.075, 0.2, 0], kaffee: ['becher', 0.11, 0.17, 0], kaugummi: ['riegel', 0.07, 0.03, 0], sandwich: ['dreieck', 0.19, 0.13, 1], donut: ['donut', 0.13, 0.05, 0], slice: ['dreieck', 0.19, 0.08, 0], karten: ['karton', 0.09, 0.13, 0], rubbellos: ['karton', 0.11, 0.14, 1], spezial: ['karton', 0.18, 0.12, 2] };
export const WARENFORM = {
  ...Object.fromEntries(WAREN.filter((w) => AUS_WAREN[w.id]).map((w) => { const [form, b, h, k] = AUS_WAREN[w.id]; return [w.id, { form, marke: w.marke, sorte: w.name.replace(/.*FIZZ! |.*BOLT |Nora’s | “.*| Card.*|, .*| to go/g, ''), k, b, h, preis: w.preis }]; })),
  ...Object.fromEntries(Object.entries(FILL).map(([id, [form, marke, sorte, k, b, h]]) => [id, { form, marke, sorte, k, b, h }])),
};
const hell = (c) => [1, 3, 5].reduce((s, i, q) => s + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][q], 0) > 140;
for (const [id, w] of Object.entries(WARENFORM)) {
  const M = MARKEN[w.marke], a = M.farben[w.k], b = M.farben[(w.k + 1) % 3], auf = hell(a) ? '#1c1430' : '#fff7e4', breit = w.form === 'riegel' || w.form === 'konserve';
  TAFELN[`et_${id}`] = [128, breit ? 80 : 144, (x, W, H) => {
    grund(x, W, H, a); x.fillStyle = b;
    if (H > 100) { eck(x, b, [0, H * 0.62], [W, H * 0.42], [W, H * 0.56], [0, H * 0.76]); kreis(x, W * 0.5, H * 0.58, W * 0.2, b); kreis(x, W * 0.44, H * 0.55, W * 0.08, M.farben[(w.k + 2) % 3]); } else x.fillRect(0, H * 0.78, W, H * 0.08);
    satz(x, M.name, W, H, { y: H * (H > 100 ? 0.2 : 0.36), c: auf, gr: H > 100 ? 34 : 30, dick: 900 }); satz(x, w.sorte.toUpperCase(), W, H, { y: H * (H > 100 ? 0.85 : 0.66), c: auf, gr: 21, dick: 800 });
  }];
  if (w.preis) TAFELN[`preis_${id}`] = [96, 48, (x, W, H) => { grund(x, W, H, '#fff3c8'); satz(x, `${w.preis}.00`, W, H, { c: '#3a2030', gr: 34, f: HAND, dick: 700 }); }];
}
TAFELN.aus = [128, 48, (x, W, H) => { grund(x, W, H, '#f2e9d2', '#a8283a'); satz(x, 'sold out!', W, H, { c: '#a8283a', gr: 30, f: HAND, dick: 700 }); }];

const zacken = (f, b, y, d, c, hoch) => { const n = 7; for (let i = 0; i < n; i++) { const p = -b / 2 + i * b / n; f.dreieck([p, y, d], [p + b / n, y, d], [p + b / n / 2, y + hoch, d], c, S.lack, [0, 0, 1]); } };
// the shapes: (f, T, id, good, colours)
const FORMEN = {
  flasche(f, T, id, { b, h }, [a]) { const r = b / 2, g = F(id === 'fizz' ? '#c9783a' : '#8fd4e4'); f.zyl(0, 0, 0, h * 0.62, r, r, 8, g, S.glas, ''); f.zyl(0, 0, h * 0.62, h * 0.78, r, r * 0.4, 8, g, S.glas, ''); f.zyl(0, 0, h * 0.78, h * 0.93, r * 0.4, r * 0.38, 8, g, S.glas, ''); f.zyl(0, 0, h * 0.93, h, r * 0.52, r * 0.46, 8, F(a), S.metall); tafel(T, f, `et_${id}`, 0, h * 0.33, 0, r * 3.4, h * 0.36, r + 0.002); },
  dose(f, T, id, { b, h }, [a]) { const r = b / 2, m = F('#c9d0da'); f.zyl(0, 0, 0.012, h - 0.014, r, r, 9, F(a), S.lack, ''); f.zyl(0, 0, 0, 0.012, r * 0.85, r, 9, m, S.metall, ''); f.zyl(0, 0, h - 0.014, h, r, r * 0.82, 9, m, S.metall); f.k(-0.008, 0.008, h, h + 0.004, -0.005, 0.02, F('#8a8f9a'), S.metall, 'u'); tafel(T, f, `et_${id}`, 0, h / 2, 0, r * 4, h * 0.8, r + 0.0015); },
  konserve(f, T, id, { b, h }) { const r = b / 2, m = F('#b9c2cc'); f.zyl(0, 0, 0, h, r, r, 10, m, S.metall); for (const y of [0, h - 0.008]) f.zyl(0, 0, y, y + 0.01, r + 0.004, r + 0.004, 10, m, S.metall, 'o'); tafel(T, f, `et_${id}`, 0, h / 2, 0, r * 4.4, h * 0.72, r + 0.002); },
  glas(f, T, id, { b, h }, [a, c]) { const r = b / 2; f.zyl(0, 0, 0, h * 0.82, r, r, 9, F(id === 'honig' ? '#e8a028' : '#d8c0a0'), S.glas, ''); f.zyl(0, 0, h * 0.82, h, r * 0.9, r * 0.9, 9, F(c), S.metall); tafel(T, f, `et_${id}`, 0, h * 0.4, 0, r * 3.2, h * 0.5, r + 0.002); },
  milch(f, T, id, { b, h }, [a]) { const r = b / 2, w = F('#f2efe4'), y = h * 0.78; f.k(-r, r, 0, y, -r, r, w, S.lack, 'uo', 0.008); for (const s of [1, -1]) { f.quad([-r, y, s * r], [r, y, s * r], [r, h, 0], [-r, h, 0], w, S.lack, [0, 1, s]); f.dreieck([s * r, y, r], [s * r, y, -r], [s * r, h, 0], w, S.lack, [s, 0, 0]); } f.k(-r, r, h - 0.005, h + 0.02, -0.006, 0.006, F(a), S.lack); tafel(T, f, `et_${id}`, 0, y * 0.52, r + 0.002, b * 0.92, y * 0.8); },
  karton(f, T, id, { b, h }, [a]) { const d = Math.min(0.07, b * 0.45); f.k(-b / 2, b / 2, 0, h, -d, 0, F(a, 0.8), S.stoff, 'u', 0.006); tafel(T, f, `et_${id}`, 0, h / 2, 0.0015, b * 0.9, h * 0.92); },
  // a bag: fat in the middle, pressed flat and notched at both seams
  tuete(f, T, id, { b, h }, [a, c]) { const P = [[0, 0.5, 0.006], [0.1, 0.46, 0.025], [0.3, 0.52, 0.052], [0.55, 0.5, 0.058], [0.8, 0.45, 0.038], [0.92, 0.48, 0.005]]; for (const s of [1, -1]) f.haut(P.map(([v, w, d]) => [-1, -0.7, 0, 0.7, 1].map((u) => [u * w * b, v * h, s * d * (1 - u * u * 0.75)])), (i, j) => F(a, j === 2 ? 1.08 : 0.82), S.lack, -s); f.k(-b * 0.48, b * 0.48, h * 0.92, h * 0.96, -0.004, 0.004, F(c), S.lack); zacken(f, b * 0.96, h * 0.96, 0, F(c), h * 0.04); tafel(T, f, `et_${id}`, 0, h * 0.47, -0.05, b * 0.66, h * 0.52, 0.11); },
  riegel(f, T, id, { b, h }, [a, c]) { const d = 0.17; for (let j = 0; j < 3; j++) f.in(j % 2 * 0.006, j * h, -0.02 * (j % 2), (j - 1) * 0.04, () => { f.k(-b / 2, b / 2, 0.002, h, -d, 0, F(a, 0.9), S.lack, 'u', 0.008); for (const s of [-1, 1]) f.k(s * b / 2 - 0.008, s * b / 2 + 0.008, h * 0.35, h * 0.65, -d + 0.01, -0.01, F(c), S.metall); }); tafel(T, f, `et_${id}`, 0, h * 1.5, 0.002, b * 0.86, h * 2.6); },
  becher(f, T, id, { b, h }, [a, c]) { const r = b / 2; f.zyl(0, 0, 0, h * 0.86, r * 0.72, r * 0.96, 10, F('#efe2c4'), S.stoff, ''); f.zyl(0, 0, h * 0.86, h * 0.94, r, r, 10, F(c), S.lack); f.zyl(0, 0, h * 0.94, h, r * 0.6, r * 0.55, 10, F(c), S.lack); tafel(T, f, `et_${id}`, 0, h * 0.42, 0, r * 3, h * 0.4, r * 0.86 + 0.002); },
  // bread in a paper bag, the loaf looking out
  brot(f, T, id, { b, h }) { const r = b / 2; f.k(-r, r, 0, h * 0.62, -0.05, 0.05, F('#c89a64'), S.stoff, '', 0.025); f.k(-r * 0.92, r * 0.92, h * 0.6, h * 0.67, -0.052, 0.052, F('#a87c4a'), S.stoff, '', 0.012); for (const [x, t] of [[-r * 0.35, 0.3], [r * 0.3, -0.25]]) { f.stab([x, h * 0.35, 0], [x + t * 0.1, h * 0.92, 0], 0.055, F('#c87a30'), S.stoff, 0.05); f.kugel(x + t * 0.1, h * 0.92, 0, 0.03, 8, F('#c87a30'), S.stoff, 1.2); } tafel(T, f, `et_${id}`, 0, h * 0.3, 0.052, b * 0.7, h * 0.32); },
  // sandwich or slice in a clear three-cornered pack
  dreieck(f, T, id, { b, h }, [a]) { const r = b / 2, d = 0.09, pizza = id === 'slice', L = pizza ? ['#e8b048', '#c4322c', '#e8b048'] : ['#e8c078', '#5f9d3f', '#e05a3a', '#e8c078']; L.forEach((c, i) => { const y0 = h * i / L.length, y1 = h * (i + 0.9) / L.length, w0 = r * (1 - i / L.length * 0.9), w1 = r * (1 - (i + 1) / L.length * 0.9); for (const z of [0, -d]) f.quad([-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z], F(c), S.stoff, [0, 0, z ? -1 : 1]); for (const s of [-1, 1]) f.quad([s * w0, y0, 0], [s * w0, y0, -d], [s * w1, y1, -d], [s * w1, y1, 0], F(c, 0.85), S.stoff, [s, 1, 0]); }); for (const s of [-1, 1]) f.stab([s * r, 0, 0.004], [s * r * 0.08, h, 0.004], 0.008, F('#dff0f4'), S.glas); tafel(T, f, `et_${id}`, 0, h * 0.24, 0.006, b * 0.5, h * 0.36); },
  donut(f, T, id, { b }) { const R = b * 0.33, r = b * 0.17, ring = (rr, y0, c, hoch) => f.haut(Array.from({ length: 11 }, (_, i) => { const w = i / 10 * PI * 2; return Array.from({ length: 7 }, (_, j) => { const t = j / 6 * PI * 2, q = R + Math.cos(t) * rr; return [Math.cos(w) * q, y0 + Math.sin(t) * rr * hoch, Math.sin(w) * q]; }); }), () => F(c), S.lack, -1); ring(r, r * 0.6, '#d89a50', 0.6); ring(r * 0.86, r * 0.82, ['#ff5a9a', '#5a2a18', '#ffc63e'][Math.abs((f.m.elements[12] + f.m.elements[13]) * 53 | 0) % 3], 0.5); for (let k = 0; k < 9; k++) f.k(Math.cos(k * 2.2) * R - 0.008, Math.cos(k * 2.2) * R + 0.008, r * 1.24, r * 1.3, Math.sin(k * 2.2) * R - 0.003, Math.sin(k * 2.2) * R + 0.003, F(['#ffd23e', '#42dccb', '#fff7e4'][k % 3]), S.lack, 'u'); },
};
export function ware(f, T, id) { const w = WARENFORM[id]; FORMEN[w.form](f, T, id, w, MARKEN[w.marke].farben); }

// One shelf level along x0..x1, front edge at z 0, goods going back. ids: what belongs here, in blocks. Same r, same shelf.
// Some stand askew or pulled forward, some have fallen, some blocks are sold out. hoch: room up to the next board
export function fach(f, T, x0, x1, y, ids, r, { tief = 0.26, hoch = 0.36, leer = 0.08, preis = true } = {}) {
  let x = x0 + 0.02, n = r() * ids.length | 0;
  while (x < x1 - 0.06) {
    const id = ids[n++ % ids.length], w = WARENFORM[id], k = Math.min(1, hoch / w.h), schritt = w.b * k + 0.012, viele = 2 + (r() * 3 | 0), aus = r() < leer, start = x;
    for (let i = 0; i < viele && x + schritt <= x1; i++, x += schritt) {
      if (aus) continue;
      const wurf = r(), vor = wurf > 0.88 ? 0.035 : -0.02 - r() * 0.02, dreh = (r() - 0.5) * (wurf > 0.8 ? 0.7 : 0.14);
      f.in(x + schritt / 2, y, vor, dreh, () => { if (k < 1) f.mit(f.m.clone().identity().makeScale(k, k, k), () => ware(f, T, id)); else ware(f, T, id); });
      if (tief > 0.2 && r() > 0.3) f.in(x + schritt / 2, y, vor - tief * 0.5, 0, () => { const M = MARKEN[w.marke].farben; f.k(-w.b * k * 0.4, w.b * k * 0.4, 0, w.h * k * 0.92, -w.b * 0.3, w.b * 0.3, F(M[w.k], 0.6), S.stoff, 'uh', 0.012); });
    }
    if (x === start) break;
    const m = (start + x) / 2;
    if (aus) tafel(T, f, 'aus', m, y + 0.045, -0.01, 0.13, 0.05); else if (preis && w.preis) tafel(T, f, `preis_${id}`, m, y - 0.03, 0.012, 0.085, 0.042);
    x += 0.025;
  }
}
