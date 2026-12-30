// The comic page of a run, painted on a canvas of 1920 × 1080, so that the same picture is the end page, the issue on the shelf and the
// file to share. baue(A) paints the layers once, male(x, t) puts them on the page at second t (the page is finished at DAUER), deckblatt(A)
// is the cover for the shelf. A: the issue (infinityende.js, ausgabe) with panels [{ art, titel, text, ton, ebene, foto: { bild, figur, fokus }, kunst: Image }].
export const BREIT = 1920, HOCH = 1080, DAUER = 4;
const TINTE = '#171130', PAPIER = '#f3e8d0', GOLD = '#ffc857', ROT = '#ff5a4a', SCHRIFT = '"Barlow Condensed", "Arial Narrow", sans-serif', TEXT = '"Inter", system-ui, sans-serif';
const { sin, cos, PI, max, min, hypot, floor } = Math, klemm = (x, a = 0, b = 1) => max(a, min(b, x)), zw = (a, b, t) => klemm((t - a) / (b - a)), weich = (k) => k * k * (3 - 2 * k), prall = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const zufall = (s) => () => { s = (s * 16807 + 11) % 2147483647; return (s % 10000) / 10000; };
const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const pfad = (x, P) => { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
const kasten = (P) => { const X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return [min(...X), min(...Y), max(...X), max(...Y)]; };
const punkte = (x, bx, by, b, h, schritt, r, farbe) => { x.fillStyle = farbe; x.beginPath(); for (let v = 0, i = 0; v < h; v += schritt * 0.5, i++) for (let u = i % 2 ? schritt / 2 : 0; u < b; u += schritt) { const q = r(u / b, v / h) * schritt * 0.5; if (q > 0.6) { x.moveTo(bx + u + q, by + v); x.arc(bx + u, by + v, q, 0, 7); } } x.fill(); };

// the look of each hero: colours, and what the paper has been through. rand(x, r) draws on the finished paper, panel(x, P, r) on a panel's edge
const stern = (x, a, b, r, n, inn = 0.45) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const w = i * PI / n, q = i % 2 ? r * inn : r; x.lineTo(a + cos(w) * q, b + sin(w) * q); } x.closePath(); };
const zackrand = (r, t0, t1) => { const L = []; const seite = (n, f) => { for (let i = 0; i < n; i++) L.push(f(i / n, t0 + (sin(i * 0.9) * 0.5 + 0.5) * (t1 - t0) * 0.6 + r() * (t1 - t0) * 0.5)); }; seite(90, (k, d) => [k * BREIT, d]); seite(56, (k, d) => [BREIT - d, k * HOCH]); seite(90, (k, d) => [BREIT - k * BREIT, HOCH - d]); seite(56, (k, d) => [d, HOCH - k * HOCH]); return L; };
export const STILE = {
  funke: { farbe: '#ff7a1f', zweit: '#ffc857', tief: '#7a1c10', papier: '#f3e4c6',
    rand(x, r) {   // burnt edges, glowing line, sparks
      let g = x.createLinearGradient(0, HOCH, BREIT * 0.7, 0); g.addColorStop(0, 'rgba(255,106,24,0.5)'); g.addColorStop(0.4, 'rgba(255,178,72,0.2)'); g.addColorStop(1, 'rgba(255,200,87,0)'); x.fillStyle = g; x.fillRect(0, 0, BREIT, HOCH);
      const ring = (d0, d1, f, blur) => { const L = zackrand(zufall(77), d0, d1); x.save(); x.shadowColor = f; x.shadowBlur = blur; x.fillStyle = f; x.beginPath(); x.rect(0, 0, BREIT, HOCH); x.moveTo(...L[0]); for (let i = L.length - 1; i >= 0; i--) x.lineTo(...L[i]); x.closePath(); x.fill('evenodd'); x.restore(); };
      ring(12, 44, 'rgba(122,60,22,0.75)', 26); ring(6, 30, '#ff8a2a', 12); ring(3, 24, '#1c0f12', 0);
      for (let i = 0; i < 90; i++) { const a = r(), u = r() < 0.6 ? r() * BREIT : (r() < 0.5 ? r() * 90 : BREIT - r() * 90), v = HOCH - a * a * HOCH; x.fillStyle = ['#ff7a1f', '#ffc857', '#fff0b8'][floor(r() * 3)]; x.beginPath(); const q = 1.5 + r() * 4; x.ellipse(u, v, q, q * (1 + r() * 1.6), r() - 0.5, 0, 7); x.fill(); }
    } },
  ballast: { farbe: '#ffb52e', zweit: '#e2552b', tief: '#2a2f3d', papier: '#e6e2d6',
    rand(x, r) {   // steel frame, warning stripes, dents
      for (const [a, b, w, h] of [[0, 0, BREIT, 20], [0, HOCH - 20, BREIT, 20]]) { x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.fillStyle = '#ffb52e'; x.fillRect(a, b, w, h); x.fillStyle = '#20222c'; for (let u = -40; u < BREIT + 40; u += 56) { pfad(x, [[u, b + h], [u + 28, b + h], [u + 48, b], [u + 20, b]]); x.fill(); } x.restore(); }
      x.fillStyle = '#5c6474'; x.fillRect(0, 20, 16, HOCH - 40); x.fillRect(BREIT - 16, 20, 16, HOCH - 40); for (let v = 50; v < HOCH - 30; v += 70) for (const u of [8, BREIT - 8]) { x.fillStyle = '#c3cad6'; x.beginPath(); x.arc(u, v, 4.5, 0, 7); x.fill(); }
      for (const [a, b, q] of [[1790, 150, 70], [120, 960, 60], [1000, 985, 38]]) { x.strokeStyle = 'rgba(42,47,61,0.5)'; for (let i = 0; i < 11; i++) { let w = i / 11 * 2 * PI + r(), l = q * (0.6 + r() * 0.9); x.lineWidth = 3.5; x.beginPath(); x.moveTo(a + cos(w) * q * 0.2, b + sin(w) * q * 0.2); for (let j = 1; j < 4; j++) { w += (r() - 0.5) * 0.5; x.lineTo(a + cos(w) * l * j / 3, b + sin(w) * l * j / 3); } x.stroke(); } x.fillStyle = 'rgba(42,47,61,0.35)'; stern(x, a, b, q * 0.3, 7, 0.6); x.fill(); }
    } },
  patch: { farbe: '#19c8bd', zweit: '#ff8a5c', tief: '#0e4a5c', papier: '#e4f0e9',
    rand(x, r) {   // a repair drawing: grid, measures, stickers
      x.strokeStyle = 'rgba(25,160,170,0.24)'; x.lineWidth = 1; x.beginPath(); for (let u = 0; u < BREIT; u += 40) { x.moveTo(u, 0); x.lineTo(u, HOCH); } for (let v = 0; v < HOCH; v += 40) { x.moveTo(0, v); x.lineTo(BREIT, v); } x.stroke(); x.strokeStyle = '#17a9ac'; x.lineWidth = 4; x.strokeRect(14, 14, BREIT - 28, HOCH - 28); x.lineWidth = 2; for (const [a, b, q] of [[1770, 130, 84], [980, 960, 60]]) { for (const k of [1, 0.72, 0.3]) { x.beginPath(); x.arc(a, b, q * k, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(a - q * 1.2, b); x.lineTo(a + q * 1.2, b); x.moveTo(a, b - q * 1.2); x.lineTo(a, b + q * 1.2); for (let i = 0; i < 12; i++) { x.moveTo(a + cos(i * PI / 6) * q, b + sin(i * PI / 6) * q); x.lineTo(a + cos(i * PI / 6) * q * 1.12, b + sin(i * PI / 6) * q * 1.12); } x.stroke(); }
      for (const [a, b, w, f, t] of [[1040, 850, 0.12, '#ff8a5c', 'FIXED!'], [92, 222, -0.1, '#ffd166', 'OK?']]) { x.save(); x.translate(a, b); x.rotate(w); x.fillStyle = f; x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.roundRect(-62, -24, 124, 48, 12); x.stroke(); x.fill(); x.fillStyle = TINTE; x.font = `italic 900 32px ${SCHRIFT}`; x.textAlign = 'center'; x.fillText(t, 0, 11); x.restore(); }
    } },
  chalk: { farbe: '#ff3d9a', zweit: '#26d4d0', tief: '#4a1d6e', papier: '#f5efe2',
    rand(x, r) {   // paint: splashes that run down, tags on the margin
      for (let k = 0; k < 9; k++) { const [a, b] = [[60, 60], [1850, 90], [1880, 700], [40, 760], [900, 1050], [1500, 1060], [300, 1060], [1200, 30], [560, 20]][k], f = ['#ff3d9a', '#26d4d0', '#ffd23f'][k % 3], q = 34 + r() * 46; x.fillStyle = f; x.beginPath(); for (let i = 0; i < 26; i++) { const w = i / 26 * 2 * PI, l = q * (0.75 + r() * 0.55); x.lineTo(a + cos(w) * l, b + sin(w) * l); } x.fill(); for (let i = 0; i < 16; i++) { const w = r() * 7, l = q * (1.2 + r() * 1.5); x.beginPath(); x.arc(a + cos(w) * l, b + sin(w) * l, 2 + r() * 7, 0, 7); x.fill(); } x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = f; for (let i = 0; i < 3; i++) { const u = a + (i - 1) * q * 0.5; x.beginPath(); x.moveTo(u, b); x.lineTo(u, b + q * (1.2 + r())); x.stroke(); } }
      x.lineCap = 'butt'; for (const [t, a, b, w, f] of [['WE WERE HERE', 1560, 1068, -0.02, '#4a1d6e'], ['not done yet!', 1720, 224, -0.05, '#ff3d9a']]) { x.save(); x.translate(a, b); x.rotate(w); x.fillStyle = f; x.font = `italic 700 30px ${SCHRIFT}`; x.fillText(t, 0, 0); x.restore(); }
    } },
  button: { farbe: '#f2a53c', zweit: '#b9262f', tief: '#3a1f16', papier: '#f6ead2',
    rand(x, r) {   // felt edge with a hand-sewn seam, a few patches
      x.strokeStyle = '#b06a24'; x.lineWidth = 34; x.strokeRect(10, 10, BREIT - 20, HOCH - 20); x.strokeStyle = '#fbe9c4'; x.lineWidth = 6; x.lineCap = 'round'; x.setLineDash([22, 18]); x.strokeRect(15, 15, BREIT - 30, HOCH - 30); x.setLineDash([]);
      for (const [a, b, q, f] of [[70, 990, 62, '#8f2430'], [1840, 84, 54, '#4f6d94'], [1010, 1052, 40, '#3f7a72']]) { x.save(); x.translate(a, b); x.rotate((r() - 0.5) * 0.7); x.fillStyle = f; x.fillRect(-q, -q, 2 * q, 2 * q); x.strokeStyle = '#fbe9c4'; x.lineWidth = 5; for (let i = -3; i <= 3; i++) for (const [u, v, s, t] of [[i * q / 3.4, -q, 0, 1], [i * q / 3.4, q, 0, 1], [-q, i * q / 3.4, 1, 0], [q, i * q / 3.4, 1, 0]]) { x.beginPath(); x.moveTo(u - s * 11, v - t * 11); x.lineTo(u + s * 11, v + t * 11); x.stroke(); } x.restore(); } x.lineCap = 'butt';
    } },
  ori: { farbe: '#c9302c', zweit: '#c9a045', tief: '#1b1a22', papier: '#f7f1e3',
    rand(x) {   // folded corners, ink strokes, gold lines
      x.strokeStyle = '#c9a045'; x.lineWidth = 3; x.strokeRect(18, 18, BREIT - 36, HOCH - 36); x.lineWidth = 1.5; x.strokeRect(26, 26, BREIT - 52, HOCH - 52); x.strokeStyle = 'rgba(201,160,69,0.4)'; x.beginPath(); for (const [a, b, c, d] of [[0, 0, 700, HOCH], [BREIT, 0, 1100, HOCH], [0, HOCH, BREIT, 200]]) { x.moveTo(a, b); x.lineTo(c, d); } x.stroke();
      const falte = (a, b, sx, sy, q) => { pfad(x, [[a, b], [a + sx * q, b], [a, b + sy * q]]); x.fillStyle = '#141219'; x.fill(); pfad(x, [[a + sx * q, b], [a + sx * q * 0.86, b + sy * q * 0.86], [a, b + sy * q]]); x.fillStyle = '#fffaf0'; x.fill(); x.strokeStyle = '#c9a045'; x.lineWidth = 3; x.stroke(); }; falte(0, 0, 1, 1, 110); falte(BREIT, HOCH, -1, -1, 150); falte(BREIT, 0, -1, 1, 80);
      for (const [a, b, l, h] of [[1180, 214, 640, 16], [60, 1040, 520, 12]]) { x.fillStyle = 'rgba(27,26,34,0.75)'; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + l * 0.3, b - h * 1.6, a + l * 0.7, b + h * 0.6, a + l, b - h * 0.4); x.bezierCurveTo(a + l * 0.7, b + h * 1.6, a + l * 0.3, b, a, b + h); x.fill(); }
    } },
};
// special covers: colours of the title box and a badge
export const COVER = {
  normal: { name: '', farbe: ROT, schatten: 'rgba(91,42,140,0.85)' }, erste: { name: 'FIRST ISSUE', farbe: '#2f7de0', schatten: '#0f2b6a' }, fund: { name: 'DISCOVERY COVER', farbe: '#12a99c', schatten: '#0a4a5a' }, fluch: { name: 'CURSED COVER', farbe: '#8d1230', schatten: '#24061a' },
  wunder: { name: 'MIRACLE COVER', farbe: '#d84a9a', schatten: '#4a1d6e' }, gott: { name: 'GODSLAYER COVER', farbe: '#6a35d8', schatten: '#171130' }, gold: { name: 'GOLDEN COVER', farbe: '#e0a020', schatten: '#5a3a08' },
};

// --- lettering
const breite = (x, t, g, st = 'italic 900') => { x.font = `${st} ${g}px ${SCHRIFT}`; return x.measureText(t).width; };
const passt = (x, t, g, b, st) => { const w = breite(x, t, g, st); return w > b ? g * b / w : g; };
function wort(x, t, a, b, g, fuell = '#fff', rand = g * 0.16, anker = 'left') { x.font = `italic 900 ${g}px ${SCHRIFT}`; x.textAlign = anker; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.strokeStyle = TINTE; x.lineWidth = rand; x.strokeText(t, a, b); x.fillStyle = fuell; x.fillText(t, a, b); }
// sound words: every letter for itself, growing, tilted, with a coloured shadow
function klangwort(x, t, a, b, g, S, dreh = -0.12) {
  x.save(); x.translate(a, b); x.rotate(dreh); let u = 0; const Z = [...t].map((c, i) => { const q = g * (0.86 + 0.3 * i / t.length); x.font = `italic 900 ${q}px ${SCHRIFT}`; const w = x.measureText(c).width * 0.97, z = { c, u, q, y: (i % 2 ? 1 : -1) * g * 0.05 }; u += w; return z; });
  for (const lage of [0, 1, 2]) for (const z of Z) { x.save(); x.translate(z.u - u / 2, z.y); x.rotate((z.y > 0 ? 1 : -1) * 0.06); x.font = `italic 900 ${z.q}px ${SCHRIFT}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'miter'; x.miterLimit = 3; if (lage === 0) { x.strokeStyle = TINTE; x.lineWidth = g * 0.24; x.strokeText(z.c, g * 0.06, g * 0.07); } else if (lage === 1) { x.strokeStyle = '#fff'; x.lineWidth = g * 0.1; x.strokeText(z.c, 0, 0); } else { const G = x.createLinearGradient(0, -z.q * 0.7, 0, 0); G.addColorStop(0, S.zweit); G.addColorStop(1, S.farbe); x.fillStyle = G; x.fillText(z.c, 0, 0); } x.restore(); }
  x.restore();
}
function kapitel(x, t, a, b, g = 21) { x.font = `600 ${g}px ${TEXT}`; const w = x.measureText(t).width; x.save(); x.transform(1, -0.012, 0, 1, 0, a * 0.012); x.fillStyle = '#ffe9a8'; x.strokeStyle = TINTE; x.lineWidth = 3; x.beginPath(); x.rect(a, b, w + 28, g * 1.9); x.fill(); x.stroke(); x.fillStyle = TINTE; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(t, a + 14, b + g); x.restore(); }
function umbruch(x, t, b) { const Z = []; let z = ''; for (const w of t.split(' ')) { const n = z ? z + ' ' + w : w; if (x.measureText(n).width > b && z) { Z.push(z); z = w; } else z = n; } if (z) Z.push(z); return Z; }

// --- panels: polygons between slanted gutters, one layout for every number of panels
const OBEN = 238, UNTEN = 806, L0 = 44, R0 = 1876, F = 9;
const FELDER = {
  1: [[[L0, 246], [R0, OBEN], [R0 - 14, UNTEN], [L0 + 8, UNTEN - 6]]],
  2: [[[L0, 248], [1080, OBEN], [968, UNTEN], [L0 + 8, UNTEN - 8]], [[1080 + 2 * F, OBEN], [R0, 250], [R0 - 8, UNTEN - 6], [968 + 2 * F, UNTEN]]],
  3: [[[L0, 248], [930, OBEN], [806, UNTEN], [L0 + 8, UNTEN - 8]], [[930 + 2 * F, OBEN], [R0, 252], [R0 - 4, 500], [879 + 2 * F, 474]], [[875 + 2 * F, 492], [R0 - 4, 518], [R0 - 10, UNTEN - 4], [806 + 2 * F, UNTEN]]],
  4: [[[L0, 248], [830, OBEN], [706, UNTEN], [L0 + 8, UNTEN - 8]], [[830 + 2 * F, OBEN], [1452, 246], [1386, 522], [774 + 2 * F, 494]], [[1452 + 2 * F, 246], [R0, 254], [R0 - 4, 545], [1386 + 2 * F, 523]], [[770 + 2 * F, 512], [R0 - 4, 563], [R0 - 12, UNTEN - 4], [706 + 2 * F, UNTEN]]],
  5: [[[L0, 248], [812, OBEN], [688, UNTEN], [L0 + 8, UNTEN - 8]], [[812 + 2 * F, OBEN], [1452, 246], [1386, 524], [755 + 2 * F, 496]], [[1452 + 2 * F, 246], [R0, 254], [R0 - 4, 546], [1386 + 2 * F, 525]], [[751 + 2 * F, 514], [1104, 530], [1168, UNTEN - 2], [688 + 2 * F, UNTEN]], [[1104 + 2 * F, 531], [R0 - 4, 564], [R0 - 12, UNTEN - 4], [1168 + 2 * F, UNTEN - 2]]],
};
const strahlen = (x, a, b, r0, r1, n, r, farbe) => { x.fillStyle = farbe; for (let i = 0; i < n; i++) { const w = r() * 2 * PI, d = 0.004 + r() * 0.014, q = r0 * (0.9 + r() * 0.5); x.beginPath(); x.moveTo(a + cos(w) * q, b + sin(w) * q); x.lineTo(a + cos(w - d) * r1, b + sin(w - d) * r1); x.lineTo(a + cos(w + d) * r1, b + sin(w + d) * r1); x.fill(); } };
const UEBER = 58;   // so far may a figure reach over the frame
// shape (width / height) of the picture for panel i of n, for the photographer
export const form = (n, i) => { const P = (FELDER[Math.min(5, n)] || [])[i]; if (!P) return 1.5; const [a, b, c, d] = kasten(P); return (c - a + 2 * UEBER) / (d - b + 2 * UEBER); };
function panel(p, P, S, r, gross) {
  const [x0, y0, x1, y1] = kasten(P), a = x0 - UEBER - 12, b = y0 - UEBER - 12, w = x1 - x0 + 2 * UEBER + 24, h = y1 - y0 + 2 * UEBER + 24, c = leinwand(w, h), x = c.getContext('2d'), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; x.translate(-a, -b);
  // a second colour printed out of register, then the panel
  x.fillStyle = S.farbe; pfad(x, P.map(([u, v]) => [u + 9, v + 10])); x.fill(); pfad(x, P); x.save(); x.fillStyle = S.tief; x.fill(); x.clip();
  let z = 1, ox = 0, oy = 0; const T = p.foto;
  if (T && T.bild) {
    const B = T.bild.width, H = T.bild.height, f = T.fokus || { x0: 0.2, x1: 0.8, y0: 0.2, y1: 0.8 }, fw = (f.x1 - f.x0) * B, fh = (f.y1 - f.y0) * H; z = max((x1 - x0 + 2 * UEBER) / B, (y1 - y0 + 2 * UEBER) / H); z = max(z, min(z * 1.2, (x1 - x0) * 0.92 / fw, (y1 - y0) * 1.12 / fh));
    ox = klemm(mx - (f.x0 + f.x1) / 2 * B * z, x1 + UEBER - B * z, x0 - UEBER); oy = klemm(my - (f.y0 + f.y1) / 2 * H * z, y1 + UEBER - H * z, y0 - UEBER); x.drawImage(T.bild, ox, oy, B * z, H * z);
    const fx = ox + (f.x0 + f.x1) / 2 * B * z, fy = oy + (f.y0 + f.y1) / 2 * H * z, R = hypot(x1 - x0, y1 - y0);
    if (p.art !== 'boss') strahlen(x, fx, fy, R * 0.34, R, gross ? 90 : 60, r, p.art === 'ende' && !p.raus ? 'rgba(23,17,48,0.6)' : 'rgba(255,250,235,0.62)');
    if (p.art === 'ende' && !p.raus) { const G = x.createRadialGradient(fx, fy, R * 0.12, fx, fy, R * 0.6); G.addColorStop(0, 'rgba(160,20,20,0)'); G.addColorStop(1, 'rgba(120,10,30,0.62)'); x.fillStyle = G; x.fillRect(x0, y0, x1 - x0, y1 - y0); }
  } else if (p.kunst) { const B = 300, H = 170; z = max((x1 - x0) / B, (y1 - y0) / H) * 1.04; x.drawImage(p.kunst, mx - B * z / 2, my - H * z / 2, B * z, H * z); }
  else { const G = x.createRadialGradient(mx, my, 10, mx, my, (x1 - x0) * 0.6); G.addColorStop(0, S.zweit); G.addColorStop(1, S.farbe); x.fillStyle = G; x.fillRect(x0, y0, x1 - x0, y1 - y0); strahlen(x, mx, my, 40, 1200, 70, r, 'rgba(255,255,255,0.35)'); }
  punkte(x, x0, y1 - (y1 - y0) * 0.4, x1 - x0, (y1 - y0) * 0.4, 13, (u, v) => v * v * 0.85 * (1 - u * 0.6), 'rgba(23,17,48,0.5)'); x.restore();
  x.lineJoin = 'miter'; x.strokeStyle = TINTE; x.lineWidth = 8; pfad(x, P); x.stroke();
  let dicht = () => 0; const kopfda = T && T.fokus && T.fokus.koepfe ? T.fokus.koepfe.map(([u, v]) => [ox + u * T.bild.width * z, oy + v * T.bild.height * z]) : [];
  // the figures step over the frame: ink all around them, then themselves
  if (T && T.figur) {
    const B = T.figur.width * z, H = T.figur.height * z, q = leinwand(w, h), y = q.getContext('2d'); y.translate(-a, -b); y.drawImage(T.figur, ox, oy, B, H); const nr = leinwand(w, h), t = nr.getContext('2d'); t.drawImage(q, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = TINTE; t.fillRect(0, 0, w, h);
    // a figure that would be cut off outside stays inside on that side
    const k = UEBER - 6, D = y.getImageData(0, 0, w, h).data, voll = (u0, v0, u1, v1) => { let s = 0; for (let i = 0; i <= 160; i++) { const u = Math.round(u0 + (u1 - u0) * i / 160 - a), v = Math.round(v0 + (v1 - v0) * i / 160 - b); if (u >= 0 && v >= 0 && u < w && v < h && D[(v * w + u) * 4 + 3] > 128) s++; } return s > 2; };
    dicht = (u, v, l, g) => { let s = 0, m = 0; for (let j = v - g; j < v + g * 0.4; j += 9) for (let i = u - l; i < u + l; i += 12) { const e = Math.round(i - a), f = Math.round(j - b); m++; if (e >= 0 && f >= 0 && e < w && f < h && D[(f * w + e) * 4 + 3] > 128) s++; } return s / m; };
    const [p0, p1, p2, p3] = P, kl = voll(p0[0] - k, p0[1] - k, p3[0] - k, p3[1] + k) ? 0 : k, kr = voll(p1[0] + k, p1[1] - k, p2[0] + k, p2[1] + k) ? 0 : k, ko = voll(p0[0] - k, p0[1] - k, p1[0] + k, p1[1] - k) ? 0 : k, ku = voll(p3[0] - k, p3[1] + k, p2[0] + k, p2[1] + k) ? 0 : k;
    const innen = [[p0[0] - kl, p0[1] - ko], [p1[0] + kr, p1[1] - ko], [p2[0] + kr, p2[1] + ku], [p3[0] - kl, p3[1] + ku]]; const he = leinwand(w, h), g = he.getContext('2d'); g.drawImage(nr, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h);
    x.save(); pfad(x, innen); x.clip(); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 14; i++) x.drawImage(he, cos(i * PI / 7) * 8, sin(i * PI / 7) * 8); for (let i = 0; i < 10; i++) x.drawImage(nr, cos(i * PI / 5) * 4.5, sin(i * PI / 5) * 4.5); x.drawImage(q, 0, 0); x.restore();
  }
  // captions
  const klein = x1 - x0 < 460;
  // the sound word goes where it covers the least of the figures
  const tg = p.ton ? passt(x, p.ton, min((x1 - x0) * (gross ? 0.17 : 0.13), gross ? 128 : 84), (x1 - x0) * 0.5) : 0, hb = p.ton ? breite(x, p.ton, tg) * 0.56 : 0, bei = (u) => klemm(u, max(x0 - 20, 40) + hb, min(x1 + 20, 1880) - hb);
  const kg = p.titel ? passt(x, p.titel, gross ? 86 : p.art === 'ende' ? 74 : x1 - x0 < 460 ? 50 : 62, (x1 - x0) * (gross ? 0.8 : 0.72)) : 0, kl = p.titel ? P[2][0] - breite(x, p.titel, kg) - kg * 1.1 : 9999, ko = P[2][1] - kg * 1.35;   // where the title box will be
  let to = null; for (const u of [0.27, 0.4, 0.58, 0.73]) for (const v of gross ? [0.28, 0.42, 0.6, 0.75] : [0.36, 0.52, 0.72]) { const q = bei(x0 + (x1 - x0) * u), e = y0 + (y1 - y0) * v, s = dicht(q, e, hb, tg) + v * 0.12 + (q + hb > kl && e + tg * 0.35 > ko ? 0.8 : 0) + kopfda.reduce((q0, [hx, hy]) => q0 + (Math.abs(hx - q) < hb + 45 && hy > e - tg * 1.3 && hy < e + tg * 0.7 ? 1 : 0), 0); if (!to || s < to[2]) to = [q, e, s]; }
  if (p.ton) klangwort(x, p.ton, to[0], to[1], tg, S, p.art === 'serie' ? 0.1 : -0.12);
  kapitel(x, `LEVEL ${p.ebene}  ·  ${p.text}`, P[0][0] - 12, P[0][1] - 12, gross ? 23 : 19);
  if (p.titel) {   // the name in a slanted box, like the boss titles in the game
    const g = passt(x, p.titel, gross ? 86 : p.art === 'ende' ? 74 : klein ? 50 : 62, (x1 - x0) * (gross ? 0.8 : 0.72)), W = breite(x, p.titel, g), rx = P[2][0] - W - g * 0.75 - (P[1][0] - P[2][0] > 0 ? 6 : 18), ry = P[2][1] - g * 0.42;
    x.save(); x.translate(rx, ry); x.transform(1, -0.035, -0.14, 1, 0, 0); x.fillStyle = TINTE; x.fillRect(-g * 0.22 + 8, -g * 0.8 + 9, W + g * 0.5, g * 1.02); x.fillStyle = p.farbe || S.farbe; x.fillRect(-g * 0.22, -g * 0.8, W + g * 0.5, g * 1.02); x.strokeStyle = TINTE; x.lineWidth = 5; x.strokeRect(-g * 0.22, -g * 0.8, W + g * 0.5, g * 1.02); wort(x, p.titel, 0, 0, g, '#fffaf0', g * 0.17); x.restore();
  }
  return { c, x: a, y: b, mx, my };
}

function papier(S) {
  const c = leinwand(BREIT, HOCH), x = c.getContext('2d'), r = zufall(4711); x.fillStyle = S.papier; x.fillRect(0, 0, BREIT, HOCH);
  for (let i = 0; i < 2600; i++) { const u = r() * BREIT, v = r() * HOCH, l = 4 + r() * 22, w = r() * 7; x.strokeStyle = r() < 0.5 ? 'rgba(120,90,50,0.07)' : 'rgba(255,255,255,0.16)'; x.lineWidth = 0.6 + r(); x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + cos(w) * l * 0.5 + 2, v + sin(w) * l * 0.5, u + cos(w) * l, v + sin(w) * l); x.stroke(); }
  for (let i = 0; i < 9; i++) { const u = r() * BREIT, v = r() * HOCH, q = 120 + r() * 260, G = x.createRadialGradient(u, v, 0, u, v, q); G.addColorStop(0, 'rgba(150,110,60,0.08)'); G.addColorStop(1, 'rgba(150,110,60,0)'); x.fillStyle = G; x.fillRect(0, 0, BREIT, HOCH); }
  punkte(x, 900, 0, 1020, 330, 19, (u, v) => (1 - v) * u * 0.8, S.farbe + '40'); punkte(x, 0, 760, 1100, 320, 19, (u, v) => v * (1 - u) * 0.85, S.farbe + '55'); S.rand(x, r); return c;
}
const ebene = (a, b, w, h, mal) => { const c = leinwand(w, h), x = c.getContext('2d'); x.translate(-a, -b); mal(x); return { c, x: a, y: b, mx: a + w / 2, my: b + h / 2 }; };

function kopf(A, S, V) {
  const marke = ebene(30, 26, 900, 56, (x) => { x.fillStyle = TINTE; pfad(x, [[44, 34], [472, 34], [462, 74], [44, 74]]); x.fill(); x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = `italic 900 33px ${SCHRIFT}`; x.fillStyle = '#fffaf0'; x.fillText('PANTHEON', 60, 56); const w = x.measureText('PANTHEON ').width; x.fillStyle = S.zweit; x.fillText('— FRACTURE', 60 + w, 56); x.fillStyle = TINTE; x.font = `italic 700 30px ${SCHRIFT}`; x.fillText(`ISSUE #${String(A.ebene).padStart(3, '0')}  ·  ${A.ort}`, 490, 56); });
  const titel = ebene(20, 66, 1330, 176, (x) => { const g = passt(x, A.titel, 146, 1160), W = breite(x, A.titel, g); x.save(); x.translate(66, 80 + 118); x.transform(1, -0.02, -0.12, 1, 0, 0); x.fillStyle = V.schatten; x.fillRect(-20 + 10, -g * 0.79 + 12, W + 56, g * 0.98); x.fillStyle = V.farbe; x.fillRect(-20, -g * 0.79, W + 56, g * 0.98); x.strokeStyle = TINTE; x.lineWidth = 6; x.strokeRect(-20, -g * 0.79, W + 56, g * 0.98); wort(x, A.titel, 4, 0, g, '#fffaf0', g * 0.15); x.restore(); });
  const satz = ebene(900, 14, 1010, 220, (x) => {
    const g0 = passt(x, A.titel, 146, 1160), von = klemm(66 + breite(x, A.titel, g0) + 90, 1010, 1330), bb = 1862 - von; let sg = 46, Z; do { x.font = `italic 700 ${sg}px ${SCHRIFT}`; Z = umbruch(x, A.satz, bb - 40); } while (Z.length * sg * 1.1 > 112 && (sg -= 2) > 24); for (let q = bb - 40; q > 300 && Z.length > 1; q -= 12) { const Y = umbruch(x, A.satz, q); if (Y.length > Z.length) break; Z = Y; } const zh = sg * 1.12, h = Z.length * zh + 26; x.save(); x.translate(von, 78); x.transform(1, 0.012, 0, 1, 0, 0); x.fillStyle = TINTE; x.fillRect(8, 9, bb, h); x.fillStyle = '#ffe9a8'; x.fillRect(0, 0, bb, h); x.strokeStyle = TINTE; x.lineWidth = 4; x.strokeRect(0, 0, bb, h); x.fillStyle = TINTE; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = `italic 700 ${sg}px ${SCHRIFT}`; Z.forEach((z, i) => x.fillText(z, 20, 14 + zh * (i + 0.5))); x.restore();
    if (V.name) { x.save(); x.translate(1862, 62); x.rotate(0.05); x.font = `italic 900 26px ${SCHRIFT}`; const w = x.measureText(V.name).width + 30; x.fillStyle = V.farbe; x.fillRect(-w, -18, w, 36); x.strokeStyle = TINTE; x.lineWidth = 3; x.strokeRect(-w, -18, w, 36); x.fillStyle = '#fffaf0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(V.name, -w / 2, 1); x.restore(); }
  });
  return { marke, titel, satz };
}
const en = (n) => Math.round(n).toLocaleString('en-US');
function stempel(g = 1, text = 'NEW RECORD') { return ebene(-130 * g, -46 * g, 260 * g, 92 * g, (x) => { const r = zufall(9); x.save(); x.scale(g, g); x.rotate(-0.12); x.strokeStyle = x.fillStyle = '#c98a10'; x.lineWidth = 5; x.strokeRect(-104, -24, 208, 48); x.lineWidth = 2; x.strokeRect(-97, -17, 194, 34); x.fillStyle = 'rgba(255,214,110,0.55)'; x.fillRect(-104, -24, 208, 48); x.fillStyle = '#8a5a04'; x.font = `italic 900 33px ${SCHRIFT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 2); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 130; i++) { x.globalAlpha = 0.5 * r(); x.beginPath(); x.arc((r() - 0.5) * 220, (r() - 0.5) * 60, r() * 2.4, 0, 7); x.fill(); } x.restore(); }); }

export class Blatt {
  constructor(A) {
    this.A = A; const S = this.S = STILE[A.held] || STILE.funke, V = COVER[A.cover] || COVER.normal, P = A.panels.slice(0, 5), F0 = FELDER[P.length] || [], r = zufall(A.seed % 100000 + 7);
    this.papier = papier(S); this.panels = P.map((p, i) => panel(p, F0[i], S, r, i === 0)); Object.assign(this, kopf(A, S, V)); this.stempel = stempel(); this.stempelKlein = stempel(0.5, 'RECORD'); this.build = this._build();
    this.roh = (P.find((p) => p.art === 'ende') || {}).foto || null;
  }
  // three synergies: what carried the run
  _build() {
    return ebene(1096, 818, 800, 250, (x) => {
      const L = this.A.synergien, S = this.S; x.textBaseline = 'alphabetic'; wort(x, 'THE BUILD', 1112, 852, 34, S.zweit, 7); x.font = `600 19px ${TEXT}`; x.textAlign = 'right'; x.fillStyle = TINTE; x.fillText(`${this.A.anzahlKarten} cards`, 1868, 850);
      const b = 246; L.slice(0, 3).forEach((q, i) => {
        const a = 1108 + i * (b + 12); x.save(); x.transform(1, 0, -0.03, 1, 27, 0); x.fillStyle = TINTE; x.fillRect(a + 6, 872, b, 168); x.fillStyle = '#fffaf0'; x.fillRect(a, 866, b, 168); x.strokeStyle = TINTE; x.lineWidth = 4; x.strokeRect(a, 866, b, 168); x.fillStyle = q.fusion ? S.farbe : '#25305a'; x.fillRect(a + 2, 868, b - 4, 74);
        (q.kunst || []).slice(0, 2).forEach((k, j, K) => { if (!k) return; const w = (b - 4) / K.length; x.save(); x.beginPath(); x.rect(a + 2 + j * w, 868, w, 74); x.clip(); const z = max(w / 300, 74 / 170) * 1.05; x.drawImage(k, a + 2 + j * w + w / 2 - 150 * z, 905 - 85 * z, 300 * z, 170 * z); x.restore(); }); x.fillStyle = TINTE; x.fillRect(a + 2, 942, b - 4, 4);
        x.fillStyle = TINTE; x.textAlign = 'left'; const n = passt(x, q.name, 27, b - 20, 'italic 900'); x.font = `italic 900 ${n}px ${SCHRIFT}`; x.fillText(q.name, a + 10, 970); x.font = `500 15.5px ${TEXT}`; umbruch(x, q.text, b - 20).slice(0, 3).forEach((z, j) => x.fillText(z, a + 10, 990 + j * 18.5)); x.restore();
      });
    });
  }
  _zahlen(x, t) {
    const A = this.A, S = this.S, k = weich(zw(3, 3.7, t)); if (k <= 0) return; x.save(); x.globalAlpha = min(1, k * 2);
    const Z = [['LEVEL', A.ebene, 'ebene', 44], ['ELIMINATIONS', A.kills, '', 330], ['POINTS', A.punkte, 'punkte', 640]];
    for (const [n, w, rek, a] of Z) { const T = en(w * k), g = passt(x, en(w), 118, rek === 'punkte' ? 400 : 270); x.save(); x.translate(a, 922); x.transform(1, -0.02, 0, 1, 0, 0); wort(x, T, 5, 6, g, S.tief, g * 0.12); wort(x, T, 0, 0, g, '#fffaf0', g * 0.13); x.fillStyle = TINTE; x.font = `italic 900 30px ${SCHRIFT}`; x.textAlign = 'left'; x.fillText(n, 4, 38); x.restore(); }
    x.textBaseline = 'alphabetic'; A.klein.forEach((w, i) => { const a = 46 + i * 206; x.fillStyle = TINTE; x.textAlign = 'left'; x.font = `600 17px ${TEXT}`; x.fillText(w.name, a, 998); x.font = `italic 900 40px ${SCHRIFT}`; x.fillText(w.wert, a, 1035); w.b = x.measureText(w.wert).width; }); x.restore();
  }
  // everything on the page at second t. t ≥ DAUER: the finished page
  male(x, t = DAUER) {
    const A = this.A, st = (E, k, z = 1, dx = 0, dy = 0) => { if (k <= 0) return; x.save(); x.globalAlpha = min(1, k); x.translate(E.mx + dx, E.my + dy); x.scale(z, z); x.drawImage(E.c, E.x - E.mx, E.y - E.my); x.restore(); }; x.setTransform(x.canvas.width / BREIT, 0, 0, x.canvas.height / HOCH, 0, 0); x.globalAlpha = 1;
    if (t < 1 && this.roh) {   // the last hit freezes, then ink runs over the picture
      const R = this.roh, voll = (c) => { const z = max(BREIT / c.width, HOCH / c.height) * (1.06 - 0.03 * t); x.drawImage(c, BREIT / 2 - c.width * z / 2, HOCH / 2 - c.height * z / 2, c.width * z, c.height * z); }; voll(R.roh || R.bild); const k = zw(0.5, 0.95, t);
      if (t < 0.08) { x.fillStyle = `rgba(255,255,255,${0.7 * (1 - t / 0.08)})`; x.fillRect(0, 0, BREIT, HOCH); } if (k > 0) { const f = -300 + k * (BREIT + 600); x.save(); x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 12; i++) x.lineTo(f + (i % 2 ? 70 : -70) - i * 22, i * HOCH / 12); x.lineTo(0, HOCH); x.closePath(); x.clip(); voll(R.bild); x.restore(); } return;
    }
    x.drawImage(this.papier, 0, 0); const n = this.panels.length; let beben = 0;
    this.panels.forEach((p, i) => { const t0 = 1 + i * 1.5 / max(1, n), k = zw(t0, t0 + 0.2, t); if (k > 0 && k < 1) beben = (1 - k) * 10; this.k0 = i; st(p, k * 3, k < 1 ? 1.45 - 0.45 * weich(k) : 1, 0, 0); if (k >= 1 && t < t0 + 0.34) { const q = (t - t0 - 0.2) / 0.14; x.save(); x.strokeStyle = `rgba(23,17,48,${1 - q})`; x.lineWidth = 7; for (let j = 0; j < 14; j++) { const w = j / 14 * 2 * PI, r0 = 300 + q * 90; x.beginPath(); x.moveTo(p.mx + cos(w) * r0, p.my + sin(w) * r0 * 0.6); x.lineTo(p.mx + cos(w) * (r0 + 46), p.my + sin(w) * (r0 + 46) * 0.6); x.stroke(); } x.restore(); } });
    this.beben = beben; const kt = zw(2.5, 2.8, t); st(this.marke, zw(2.45, 2.6, t)); st(this.titel, kt * 3, kt < 1 ? 1.5 - 0.5 * prall(kt) : 1); st(this.satz, zw(2.75, 2.95, t), 1, (1 - weich(zw(2.75, 2.95, t))) * 60);
    this._zahlen(x, t); st(this.build, zw(3.2, 3.5, t), 1, 0, (1 - weich(zw(3.2, 3.5, t))) * 40); const ks = zw(3.65, 3.85, t);
    if (ks > 0) { const mal = (E, a, b) => { x.save(); x.globalAlpha = min(1, ks * 2); x.translate(a, b); const z = 2 - prall(ks); x.scale(z, z); x.drawImage(E.c, E.x, E.y); x.restore(); }; if (A.neu.includes('ebene')) mal(this.stempel, 228, 950); if (A.neu.includes('punkte')) mal(this.stempel, 880, 952); A.klein.forEach((w, i) => { if (w.neu) mal(this.stempelKlein, 46 + i * 206 + (w.b || 60) + 62, 1024); }); }
  }
  bild(b = BREIT) { const c = leinwand(b, Math.round(b * HOCH / BREIT)); this.male(c.getContext('2d'), DAUER); return c; }

  // the cover for the shelf, upright
  deckblatt(b = 480) {
    const h = Math.round(b * 1.5), c = leinwand(b, h), x = c.getContext('2d'), A = this.A, S = this.S, V = COVER[A.cover] || COVER.normal, p = A.panels.find((q) => q.foto && q.art !== 'ende') || A.panels.find((q) => q.foto); x.scale(b / 480, b / 480); x.fillStyle = S.tief; x.fillRect(0, 0, 480, 720);
    const G = x.createRadialGradient(240, 400, 20, 240, 400, 480); G.addColorStop(0, S.zweit); G.addColorStop(1, S.farbe); x.fillStyle = G; x.fillRect(0, 0, 480, 720); strahlen(x, 240, 400, 60, 900, 60, zufall(5), 'rgba(255,255,255,0.3)');
    if (p) { const T = p.foto, B = T.bild.width, H = T.bild.height, f = T.fokus || { x0: 0.3, x1: 0.7, y0: 0.2, y1: 0.8 }, z = max(480 / B, 720 / H), hx = f.hx ?? (f.x0 + f.x1) / 2, ox = klemm(240 - hx * B * z, 480 - B * z, 0); x.drawImage(T.bild, ox, (720 - H * z) / 2, B * z, H * z); this._kopfband(x, S, V); if (T.figur) { x.fillStyle = 'rgba(255,236,190,0.28)'; x.fillRect(0, 0, 480, 720); const farb = (f) => { const c = leinwand(480, 720), y = c.getContext('2d'); y.drawImage(T.figur, ox, (720 - H * z) / 2, B * z, H * z); y.globalCompositeOperation = 'source-in'; y.fillStyle = f; y.fillRect(0, 0, 480, 720); return c; }, he = farb('#fff6e0'), nr = farb(TINTE); for (let i = 0; i < 14; i++) x.drawImage(he, cos(i * PI / 7) * 8, sin(i * PI / 7) * 8); for (let i = 0; i < 10; i++) x.drawImage(nr, cos(i * PI / 5) * 4, sin(i * PI / 5) * 4); x.drawImage(T.figur, ox, (720 - H * z) / 2, B * z, H * z); } } else this._kopfband(x, S, V);
    punkte(x, 0, 470, 480, 250, 11, (u, v) => v * 0.95, 'rgba(23,17,48,0.75)'); const Z = A.titel.split(' '), halb = Z.length > 2 ? [Z.slice(0, Math.ceil(Z.length / 2)).join(' '), Z.slice(Math.ceil(Z.length / 2)).join(' ')] : Z; halb.forEach((t, i) => { const g = passt(x, t, 86, 420); x.save(); x.translate(26, 625 - (halb.length - 1 - i) * 78); x.transform(1, -0.03, -0.1, 1, 0, 0); const w = breite(x, t, g); x.fillStyle = V.schatten; x.fillRect(-8, -g * 0.76 + 7, w + 32, g * 0.92); x.fillStyle = V.farbe; x.fillRect(-14, -g * 0.78, w + 32, g * 0.92); wort(x, t, 0, 0, g, '#fffaf0', g * 0.15); x.restore(); });
    x.fillStyle = '#fffaf0'; x.font = `600 17px ${TEXT}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(`${en(A.kills)} eliminations  ·  ${en(A.punkte)} points`, 26, 688); x.strokeStyle = TINTE; x.lineWidth = 10; x.strokeRect(0, 0, 480, 720); return c;
  }
  _kopfband(x, S, V) { x.fillStyle = 'rgba(23,17,48,0.82)'; pfad(x, [[0, 0], [480, 0], [480, 96], [0, 118]]); x.fill(); const g = passt(x, 'PANTHEON', 96, 330); wort(x, 'PANTHEON', 20, 78, g, S.zweit, 8); x.fillStyle = '#fffaf0'; x.font = `italic 700 25px ${SCHRIFT}`; x.textAlign = 'right'; x.fillText('FRACTURE', 460, 38); x.font = `italic 900 40px ${SCHRIFT}`; x.fillText(`#${String(this.A.ebene).padStart(3, '0')}`, 460, 78); if (V.name) { x.fillStyle = V.farbe; x.fillRect(0, 122, 214, 30); x.fillStyle = '#fffaf0'; x.font = `italic 900 21px ${SCHRIFT}`; x.textAlign = 'left'; x.fillText(V.name, 18, 144); } }
}
