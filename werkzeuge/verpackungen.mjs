// Concept pictures of the brands and packaging from quelle/waren.js: node werkzeuge/verpackungen.mjs <folder>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { WAREN, MARKEN, LAEDEN } from '../quelle/waren.js';

const ziel = process.argv[2] || 'verpackungen';
mkdirSync(ziel, { recursive: true });

// form, label colour index of the brand, motif
const FORM = {
  wasser: ['flasche', 0, 'tropfen'], kaugummi: ['riegel', 0, 'stern'], kaffee: ['becher', 0, 'bohne'], fizz: ['dose', 0, 'blasen'], fizzlime: ['dose', 1, 'blasen'],
  donut: ['tuete', 0, 'ring'], slice: ['pizza', 0, 'stueck'], sandwich: ['paket', 1, 'brot'], bolt: ['schlank', 0, 'blitz'], karten: ['pack', 0, 'stern'], rubbellos: ['los', 1, 'neun'], spezial: ['schachtel', 2, 'herz'],
  aufkleber: ['bogen', 0, 'stern'], walkman: ['geraet', 2, 'band'], blechroboter: ['roboter', 1, 'stern'], anhaenger: ['anhaenger', 1, 'neun'], handschuhe: ['handschuh', 0, 'stern'], helioschip: ['kern', 0, 'sonne'], lack: ['farbdose', 2, 'tropfen'], dose: ['spraydose', 1, 'krone'], kamera: ['kamera', 0, 'ring'], jacke: ['jacke', 0, 'neun'],
  sticker: ['buttons', 0, 'stern'], comic: ['heft', 0, 'sieben'], zeitschrift: ['heft', 1, 'stern'], platte: ['platte', 0, 'mond'], poster: ['poster', 0, 'held'], cap: ['cap', 0, 'krone'], figur_funke: ['figur', 0, 'axt'], figur_ori: ['figur', 2, 'kranich'], figur_chalk: ['figur', 1, 'farbe'], pluesch: ['baer', 0, 'herz'], emote: ['los', 0, 'stern'], outfit: ['schachtel', 0, 'krone'],
};

function zeichnen([waren, marken, FORM, titel]) {
  const c = document.querySelector('canvas'), S = 4, ZW = 300, ZH = 380, n = waren.length;
  c.width = S * ZW; c.height = 90 + Math.ceil(n / S) * ZH;
  const x = c.getContext('2d'), INK = '#1c1430', SCHRIFT = '"DejaVu Sans Condensed", "Liberation Sans Narrow", "Arial Narrow", sans-serif';
  const misch = (hex, f) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
  const hell = (h) => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) > 140;
  const text = (t, a, b, gr, farbe, breit = 230, kontur = null) => { let g = gr; do { x.font = `900 ${g}px ${SCHRIFT}`; g--; } while (g > 8 && x.measureText(t).width > breit); x.textAlign = 'center'; x.textBaseline = 'middle'; if (kontur) { x.lineWidth = 5; x.strokeStyle = kontur; x.strokeText(t, a, b); } x.fillStyle = farbe; x.fillText(t, a, b); };
  const form = (pfad, farbe) => { x.save(); x.beginPath(); pfad(); x.fillStyle = farbe; x.fill(); x.clip();
    const g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,10,70,.45)'); x.fillStyle = g; x.fillRect(-150, -170, 300, 340);
    x.fillStyle = 'rgba(30,10,60,.22)'; for (let j = -160; j < 170; j += 9) for (let i = 40; i < 140; i += 9) { x.beginPath(); x.arc(i + (j % 18 ? 4 : 0), j, 2.1 * (i - 30) / 100, 0, 7); x.fill(); }
    x.restore(); x.beginPath(); pfad(); x.lineWidth = 6; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke(); };
  const kasten = (a, b, w, h, farbe, r = 10) => form(() => x.roundRect(a, b, w, h, r), farbe);
  const rund = (a, b, r, farbe) => form(() => x.arc(a, b, r, 0, 7), farbe);
  const poly = (P, farbe) => form(() => { P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); }, farbe);
  const zack = (a, b, r, k, farbe, tief = 0.45) => poly(Array.from({ length: k * 2 }, (_, i) => { const w = i * Math.PI / k - Math.PI / 2, q = i % 2 ? r * tief : r; return [a + Math.cos(w) * q, b + Math.sin(w) * q]; }), farbe);
  const motiv = (m, a, b, r, f, f2) => {
    if (m === 'stern') zack(a, b, r, 5, f);
    else if (m === 'blitz') poly([[a + r * 0.3, b - r], [a - r * 0.6, b + r * 0.15], [a - r * 0.05, b + r * 0.15], [a - r * 0.3, b + r], [a + r * 0.65, b - r * 0.2], [a + r * 0.05, b - r * 0.2]], f);
    else if (m === 'blasen') [[-0.35, 0.3, 0.55], [0.45, -0.15, 0.4], [-0.05, -0.65, 0.27]].forEach(([p, q, s]) => rund(a + p * r, b + q * r, s * r, f));
    else if (m === 'tropfen') form(() => { x.moveTo(a, b - r); x.bezierCurveTo(a + r, b, a + r * 0.8, b + r, a, b + r); x.bezierCurveTo(a - r * 0.8, b + r, a - r, b, a, b - r); }, f);
    else if (m === 'ring') { rund(a, b, r * 0.85, f); rund(a, b, r * 0.3, f2); }
    else if (m === 'bohne') { form(() => x.ellipse(a, b, r * 0.6, r * 0.9, 0.5, 0, 7), f); x.beginPath(); x.moveTo(a + r * 0.3, b - r * 0.6); x.bezierCurveTo(a - r * 0.3, b, a + r * 0.3, b, a - r * 0.3, b + r * 0.6); x.stroke(); }
    else if (m === 'stueck') poly([[a - r, b - r * 0.7], [a + r, b - r * 0.7], [a, b + r]], f);
    else if (m === 'brot') { poly([[a - r, b + r * 0.6], [a, b - r * 0.8], [a + r, b + r * 0.6]], f); }
    else if (m === 'herz') form(() => { x.moveTo(a, b + r * 0.8); x.bezierCurveTo(a - r * 1.4, b - r * 0.2, a - r * 0.5, b - r, a, b - r * 0.35); x.bezierCurveTo(a + r * 0.5, b - r, a + r * 1.4, b - r * 0.2, a, b + r * 0.8); }, f);
    else if (m === 'neun' || m === 'sieben') text(m === 'neun' ? '9' : '7', a, b + 4, r * 2.2, f, 200, INK);
    else if (m === 'sonne') { zack(a, b, r, 12, f, 0.65); rund(a, b, r * 0.35, f2); }
    else if (m === 'mond') { rund(a, b, r * 0.85, f); rund(a + r * 0.35, b - r * 0.2, r * 0.65, f2); }
    else if (m === 'krone') poly([[a - r, b + r * 0.6], [a - r, b - r * 0.5], [a - r * 0.45, b], [a, b - r * 0.8], [a + r * 0.45, b], [a + r, b - r * 0.5], [a + r, b + r * 0.6]], f);
    else if (m === 'band') { kasten(a - r, b - r * 0.55, r * 2, r * 1.1, f, 6); rund(a - r * 0.45, b, r * 0.25, f2); rund(a + r * 0.45, b, r * 0.25, f2); }
    else if (m === 'axt') { kasten(a - 5, b - r, 10, r * 2, '#8a5a30', 4); poly([[a + 5, b - r], [a + r * 0.8, b - r * 0.9], [a + r * 0.8, b - r * 0.1], [a + 5, b - r * 0.4]], f); }
    else if (m === 'kranich') poly([[a - r, b - r * 0.5], [a - r * 0.1, b], [a + r * 0.2, b - r], [a + r * 0.3, b], [a + r, b - r * 0.3], [a + r * 0.4, b + r * 0.6], [a - r * 0.2, b + r * 0.4]], f);
    else if (m === 'farbe') [[0, 0, 0.6], [0.5, -0.4, 0.3], [-0.55, 0.35, 0.28], [0.3, 0.6, 0.2]].forEach(([p, q, s]) => rund(a + p * r, b + q * r, s * r, f));
    else if (m === 'held') { rund(a, b - r * 0.4, r * 0.38, f); poly([[a - r * 0.8, b + r], [a - r * 0.35, b], [a + r * 0.35, b], [a + r * 0.8, b + r]], f); }
  };
  // one packaging, centred on 0/0, about 180 x 260
  const bild = (w) => {
    const [art, k, m] = FORM[w.id], M = marken[w.marke], F = M.farben, a = F[k], b = F[(k + 1) % 3], c2 = F[(k + 2) % 3];
    const auf = (h) => (hell(h) ? INK : '#fff7e4');
    const marke = (y, breit = 120, gr = 30, grund = a) => text(M.name, 0, y, gr, auf(grund), breit);
    const sorte = (y, breit = 120, grund = a) => text(w.name.replace(M.name, '').replace(/[“”]/g, '').trim() || w.name, 0, y, 17, auf(grund), breit);
    if (art === 'dose' || art === 'schlank' || art === 'farbdose' || art === 'spraydose') {
      const br = art === 'schlank' ? 50 : art === 'farbdose' ? 80 : 62, ob = art === 'farbdose' ? -60 : -105;
      if (art === 'spraydose') { kasten(-22, -138, 44, 30, '#c9d0da', 6); kasten(-10, -158, 20, 22, a, 4); }
      kasten(-br, ob, br * 2, 120 - ob, a, 18); kasten(-br + 6, ob - 10, br * 2 - 12, 16, '#c9d0da', 6); kasten(-br + 6, 112, br * 2 - 12, 14, '#c9d0da', 6);
      motiv(m, 0, ob === -60 ? 70 : 48, 36, b, a); marke(ob + 40, br * 1.7); sorte(ob + 68, br * 1.7);
    } else if (art === 'flasche') { kasten(-22, -140, 44, 26, b, 5); form(() => { x.moveTo(-18, -114); x.lineTo(18, -114); x.quadraticCurveTo(60, -70, 56, -40); x.lineTo(56, 110); x.quadraticCurveTo(56, 128, 36, 128); x.lineTo(-36, 128); x.quadraticCurveTo(-56, 128, -56, 110); x.lineTo(-56, -40); x.quadraticCurveTo(-60, -70, -18, -114); }, '#bfe8f4'); kasten(-56, -30, 112, 100, a, 0); marke(-6, 100); sorte(18, 100); motiv(m, 0, 46, 18, b, a); }
    else if (art === 'becher') { poly([[-66, -80], [66, -80], [48, 125], [-48, 125]], '#f4ead2'); kasten(-76, -106, 152, 28, c2, 10); poly([[-61, -30], [61, -30], [53, 60], [-53, 60]], a); marke(-8, 108); sorte(16, 100); motiv(m, 0, 40, 16, b, a); }
    else if (art === 'riegel') { poly([[-100, -46], [-88, -58], [100, -40], [88, 50], [-100, 40], [-90, -2]], a); marke(-14, 160, 30); sorte(16, 150); motiv(m, 62, 20, 18, b, a); }
    else if (art === 'tuete') { poly([[-70, -90], [-56, -106], [-28, -90], [0, -106], [28, -90], [56, -106], [70, -90], [78, 122], [-78, 122]], '#c89a64'); kasten(-56, -50, 112, 120, a, 56); motiv(m, 0, -5, 30, b, a); marke(44, 96, 24); }
    else if (art === 'pizza') { poly([[-90, -70], [90, -70], [0, 126]], '#f0c060'); kasten(-98, -100, 196, 36, '#c4722c', 18); [[-30, -30], [32, -34], [0, 18], [-8, 70]].forEach(([p, q]) => rund(p, q, 15, '#c4322c')); kasten(-82, 82, 164, 46, a, 8); marke(105, 150, 26); }
    else if (art === 'paket') { poly([[-100, 80], [0, -90], [100, 80], [100, 110], [-100, 110]], '#e8d8b0'); poly([[-66, 60], [0, -48], [66, 60]], '#d8a04a'); kasten(-106, 46, 212, 56, a, 6); marke(64, 190, 26); sorte(88, 190); }
    else if (art === 'schachtel') { poly([[-100, -60], [-70, -94], [118, -94], [88, -60]], misch(a, 1.25)); poly([[88, -60], [118, -94], [118, 86], [88, 120]], misch(a, 0.65)); kasten(-100, -60, 188, 180, a, 4); text(M.name, -6, -30, 30, auf(a), 170); motiv(m, -6, 30, 36, b, a); text(w.name.replace(/[“”]/g, ''), -6, 92, 18, auf(a), 170); }
    else if (art === 'pack' || art === 'los') { kasten(-72, -118, 144, 236, a, art === 'pack' ? 4 : 14); if (art === 'pack') { kasten(-72, -130, 144, 16, c2, 2); kasten(-72, 114, 144, 16, c2, 2); } marke(-86, 120, 24); motiv(m, 0, -5, 48, b, a); kasten(-60, 62, 120, 40, '#f4efe2', 8); text(w.name.replace(/[“”]/g, ''), 0, 82, 17, INK, 108); }
    else if (art === 'bogen') { kasten(-90, -110, 180, 220, '#f6f0dc', 8); [['stern', -42, -62], ['herz', 40, -54], ['blitz', -40, 8], ['krone', 40, 16], ['farbe', -2, -22]].forEach(([mm, p, q], i) => motiv(mm, p, q, 30, F[i % 3], '#f6f0dc')); marke(84, 160, 24, '#f6f0dc'); }
    else if (art === 'geraet') { kasten(-80, -100, 160, 210, a, 16); kasten(-62, -76, 124, 90, '#c9d0da', 8); motiv('band', 0, -32, 44, b, c2); [-42, 0, 42].forEach((p) => rund(p, 44, 14, b)); marke(84, 136, 24); }
    else if (art === 'kamera') { kasten(-50, -104, 56, 30, '#c9d0da', 4); kasten(-108, -80, 216, 170, a, 16); kasten(-108, -80, 216, 40, '#c9d0da', 10); rund(0, 16, 58, '#c9d0da'); rund(0, 16, 40, '#2a3a5a'); rund(-12, 4, 10, '#9fd8f0'); marke(-60, 130, 22, '#c9d0da'); }
    else if (art === 'roboter') { kasten(-8, -140, 16, 30, c2, 4); rund(0, -142, 10, b); kasten(-46, -112, 92, 70, '#c9d0da', 14); rund(-18, -78, 11, b); rund(18, -78, 11, b); kasten(-62, -38, 124, 108, a, 14); motiv('stern', 0, 16, 28, b, a); for (const p of [-88, 62]) kasten(p, -28, 26, 70, '#c9d0da', 10); for (const p of [-48, 16]) kasten(p, 70, 32, 56, '#8a8f9a', 8); }
    else if (art === 'anhaenger') { x.lineWidth = 9; x.strokeStyle = INK; x.beginPath(); x.arc(0, -92, 34, 0, 7); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#c9d0da'; x.stroke(); kasten(-7, -60, 14, 40, '#c9d0da', 6); rund(0, 46, 72, b); motiv(m, 0, 46, 36, a, b); }
    else if (art === 'handschuh') { for (const [s, q] of [[-1, -10], [1, 14]]) { x.save(); x.translate(s * 46, q); x.scale(s, 1); [-30, -9, 12].forEach((p) => kasten(p, -96, 20, 80, '#c98a4a', 10)); kasten(26, -30, 22, 60, '#c98a4a', 10); kasten(-34, -40, 68, 110, '#c98a4a', 18); kasten(-34, 62, 68, 34, b, 6); x.restore(); } }
    else if (art === 'kern') { zack(0, 0, 112, 10, '#2a2438', 0.8); rund(0, 0, 66, a); motiv(m, 0, 0, 44, b, c2); text('HELIOS', 0, 112, 26, '#fff7e4', 150, INK); }
    else if (art === 'jacke' ) { poly([[-44, -110], [44, -110], [112, -70], [130, 60], [88, 70], [70, -20], [70, 120], [-70, 120], [-70, -20], [-88, 70], [-130, 60], [-112, -70]], '#3a3040'); kasten(-70, 52, 140, 22, b, 2); x.beginPath(); x.moveTo(0, -104); x.lineTo(0, 120); x.stroke(); rund(36, -52, 24, a); motiv('neun', 36, -52, 16, '#fff7e4', a); }
    else if (art === 'buttons') { [['stern', -52, -56], ['neun', 52, -46], ['herz', -44, 52], ['blitz', 54, 60]].forEach(([mm, p, q], i) => { rund(p, q, 50, F[i % 3]); motiv(mm, p, q, 26, i % 3 === 2 ? F[0] : '#fff7e4', F[i % 3]); }); }
    else if (art === 'heft' || art === 'poster') { kasten(-86, -124, 172, 248, a, 4); marke(-98, 150, 28); motiv(m, 0, 2, 56, b, a); kasten(-78, 72, 156, 40, c2, 4); text(w.name.replace(/[“”]/g, ''), 0, 92, 18, auf(c2), 144); }
    else if (art === 'platte') { rund(36, 0, 92, '#14101c'); rund(36, 0, 30, c2); kasten(-116, -96, 192, 192, a, 4); motiv(m, -20, 4, 50, b, a); text(M.name, -20, -66, 26, auf(a), 170); text('NIGHT SHIFT', -20, 76, 20, auf(a), 170); }
    else if (art === 'cap') { form(() => { x.moveTo(-90, 30); x.bezierCurveTo(-96, -100, 70, -100, 76, 30); x.closePath(); }, a); form(() => { x.moveTo(-20, 30); x.quadraticCurveTo(90, 6, 132, 52); x.quadraticCurveTo(50, 70, -20, 30); }, misch(a, 0.8)); rund(-12, -70, 9, b); motiv('krone', -16, -16, 34, b, a); text(M.name, -10, 92, 28, '#fff7e4', 160, INK); }
    else if (art === 'figur') { kasten(-84, -130, 168, 256, a, 14); kasten(-64, -76, 128, 158, '#d8f0ff', 40); const h = { axt: '#c4322c', kranich: '#f4efe2', farbe: '#2f8fd0' }[m]; for (const p of [-22, 6]) kasten(p, 26, 17, 48, '#2b2838', 6); kasten(-26, -22, 52, 54, h, 14); rund(0, -42, 22, '#d8a078'); motiv(m, 36, 4, 22, h === '#f4efe2' ? h : '#ffd23e', a); marke(-106, 150, 22); text(w.name.replace('Action Figure ', '').toUpperCase(), 0, 104, 26, auf(a), 140); }
    else if (art === 'baer') { for (const p of [-48, 48]) rund(p, -92, 26, '#c89a64'); rund(0, 52, 70, '#c89a64'); rund(0, -48, 62, '#c89a64'); rund(0, 66, 38, '#efdcc0'); rund(0, -26, 26, '#efdcc0'); for (const p of [-22, 22]) rund(p, -58, 8, INK); rund(0, -34, 7, INK); for (const p of [-66, 66]) rund(p, 40, 22, '#c89a64'); motiv('herz', 0, 66, 18, a, '#efdcc0'); }
  };
  const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#f2dfb8'); gr.addColorStop(1, '#d9b98c'); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = INK; x.fillRect(0, 0, c.width, 74); text(titel, c.width / 2, 39, 40, '#ffe94a', c.width - 60);
  waren.forEach((w, i) => {
    const a = (i % S) * ZW, b = 82 + Math.floor(i / S) * ZH;
    x.fillStyle = 'rgba(255,247,228,.55)'; x.beginPath(); x.roundRect(a + 8, b + 8, ZW - 16, ZH - 16, 14); x.fill();
    x.fillStyle = 'rgba(40,10,70,.22)'; x.beginPath(); x.ellipse(a + 160, b + 292, 92, 13, 0, 0, 7); x.fill();
    x.save(); x.translate(a + 150, b + 160); x.scale(0.95, 0.95); bild(w); x.restore();
    text(w.name, a + 150, b + 322, 22, INK, 270); text(`${w.preis} ₵  ·  ${w.text}`, a + 150, b + 350, 16, '#5a3a5a', 272);
  });
}

function logos([marken]) {
  const c = document.querySelector('canvas'), S = 4, W = 300, H = 190, L = Object.values(marken);
  c.width = S * W; c.height = 90 + Math.ceil(L.length / S) * H;
  const x = c.getContext('2d'), INK = '#1c1430';
  const text = (t, a, b, gr, farbe, breit) => { let g = gr; do { x.font = `900 ${g}px "DejaVu Sans Condensed", sans-serif`; g--; } while (g > 8 && x.measureText(t).width > breit); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = farbe; x.fillText(t, a, b); };
  x.fillStyle = '#e8d0a4'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = INK; x.fillRect(0, 0, c.width, 74); text('PANTHEON · Marken', c.width / 2, 39, 40, '#ffe94a', 900);
  const hell = (h) => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) > 140;
  L.forEach((m, i) => {
    const a = (i % S) * W + 10, b = 84 + Math.floor(i / S) * H, [f, g, h] = m.farben;
    x.fillStyle = f; x.beginPath(); x.roundRect(a, b, W - 20, H - 16, 14); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    x.fillStyle = g; x.fillRect(a + 3, b + 118, W - 26, 10);
    const auf = hell(f) ? INK : '#fff7e4';
    text(m.name, a + 140, b + 62, 46, auf, 250); text(m.slogan, a + 140, b + 148, 18, auf, 250);
    text({ helios: 'HELIOS-Konzern', viertel: 'aus dem Viertel', stadt: 'Stadt' }[m.eigner], a + 140, b + 105, 14, auf, 240);
  });
}

const browser = await chromium.launch(), page = await browser.newPage();
const foto = async (name, fn, arg) => { await page.setContent('<body style="margin:0"><canvas></canvas>'); await page.evaluate(fn, arg); await page.locator('canvas').screenshot({ path: `${ziel}/${name}.jpg`, type: 'jpeg', quality: 88 }); console.log(name); };
await foto('marken', logos, [MARKEN]);
for (const [id, titel] of Object.entries(LAEDEN)) await foto(`sortiment-${id}`, zeichnen, [WAREN.filter((w) => w.laden === id), MARKEN, FORM, titel]);
await browser.close();
