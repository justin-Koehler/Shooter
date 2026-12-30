// Alles Gemalte an Ballasts Anzug auf einem Bogen: Mias Zeichnung, Seriennummer, Warnstreifen, Aufkleber, Patchs Notizen.
import * as THREE from 'three';

const ORTE = {   // x, y, b, h auf 1024 × 512
  zeichnung: [0, 0, 320, 256], nr09: [328, 0, 180, 128], streifen: [328, 136, 330, 64], uhr: [520, 0, 128, 128], patch: [660, 0, 200, 90], smiley: [870, 0, 90, 90], vorsicht: [660, 96, 200, 90], stern: [870, 96, 90, 90],
  brawlers: [330, 208, 150, 150], linie: [490, 208, 110, 110], bahn: [610, 208, 250, 90], streifenH: [328, 370, 330, 60], naht: [0, 270, 320, 26], service: [670, 310, 190, 80], stadt: [870, 200, 140, 140], strich: [0, 310, 300, 60],
};
const W = 1024, H = 512;
let fertig = null;
export function ballastKleber() {
  if (fertig || typeof document === 'undefined') return fertig;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round';
  let saat = 7; const z = () => (saat = (saat * 16807) % 2147483647) / 2147483647, w = (a) => (z() - 0.5) * a;
  const in_ = (n, tu) => { const [a, b, br, ho] = ORTE[n]; x.save(); x.beginPath(); x.rect(a, b, br, ho); x.clip(); x.translate(a, b); tu(br, ho); x.restore(); };
  const kreide = (f, d, punkte) => { x.strokeStyle = f; for (let k = 0; k < 2; k++) { x.lineWidth = d * (k ? 0.6 : 1); x.globalAlpha = k ? 0.6 : 0.95; x.beginPath(); punkte.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + w(d * 0.7), b + w(d * 0.7))); x.stroke(); } x.globalAlpha = 1; };
  const kreis = (f, d, a, b, r, n = 18) => kreide(f, d, Array.from({ length: n + 1 }, (_, i) => [a + Math.cos(i / n * 6.283) * r, b + Math.sin(i / n * 6.283) * r]));
  const schraffur = (f, d, a, b, br, ho) => { const p = []; for (let i = 0; i <= br; i += d * 0.8) p.push([a + i, i / (d * 0.8) % 2 ? b : b + ho]); kreide(f, d, p); };
  const abrieb = (br, ho, n) => { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(z() * br, z() * ho, 1 + z() * 6, 1 + z() * 3, z() * 3, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; };
  const text = (t, a, b, gr, f, stil = '900', dreh = 0) => { x.save(); x.translate(a, b); x.rotate(dreh); x.font = `${stil} ${gr}px "Barlow Condensed", "Arial Narrow", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = f; x.fillText(t, 0, 0); x.restore(); };

  in_('zeichnung', (b, h) => {
    x.fillStyle = '#f7f0dc'; x.fillRect(0, 0, b, h); x.strokeStyle = 'rgba(120,150,190,0.35)'; x.lineWidth = 1.5; for (let y = 24; y < h; y += 22) { x.beginPath(); x.moveTo(0, y); x.lineTo(b, y); x.stroke(); }
    schraffur('#ffc61f', 9, 252, 22, 34, 34); kreis('#f5a800', 6, 270, 40, 24); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; kreide('#ffb800', 5, [[270 + Math.cos(a) * 31, 40 + Math.sin(a) * 31], [270 + Math.cos(a) * 44, 40 + Math.sin(a) * 44]]); }
    schraffur('#6cb94a', 8, 4, 222, 312, 20);
    // Papa in Uniform, mit Mütze
    schraffur('#2c5fc4', 9, 66, 112, 52, 62); kreide('#1f479c', 6, [[64, 110], [120, 110], [118, 176], [66, 176], [64, 110]]); kreide('#1f479c', 9, [[78, 178], [76, 220]]); kreide('#1f479c', 9, [[106, 178], [108, 220]]); kreide('#1f479c', 9, [[64, 116], [38, 148]]); kreide('#1f479c', 9, [[120, 116], [148, 152]]);
    x.fillStyle = '#c98a5e'; x.beginPath(); x.arc(92, 82, 24, 0, 7); x.fill(); kreis('#7a4a2c', 4, 92, 82, 24); schraffur('#2a1c16', 5, 74, 90, 36, 14); kreide('#1f479c', 10, [[68, 64], [116, 62]]); schraffur('#2c5fc4', 7, 74, 44, 36, 16); kreide('#222', 5, [[83, 78], [84, 80]]); kreide('#222', 5, [[101, 78], [102, 80]]);
    // Mia an der Hand
    x.fillStyle = '#c98a5e'; x.beginPath(); x.arc(178, 134, 17, 0, 7); x.fill(); kreis('#7a4a2c', 4, 178, 134, 17); schraffur('#ff5fa8', 8, 160, 156, 38, 38); kreide('#e23c8b', 5, [[178, 150], [156, 196], [202, 196], [178, 150]]); kreide('#c98a5e', 6, [[168, 162], [148, 154]]); kreide('#c98a5e', 6, [[190, 162], [206, 176]]); kreide('#7a4a2c', 5, [[171, 198], [170, 220]]); kreide('#7a4a2c', 5, [[187, 198], [188, 220]]); kreide('#2a1c16', 7, [[162, 126], [156, 146]]); kreide('#2a1c16', 7, [[194, 126], [201, 146]]); kreide('#2a1c16', 7, [[163, 122], [178, 114], [193, 122]]); kreide('#222', 4, [[172, 132], [173, 133]]); kreide('#222', 4, [[184, 132], [185, 133]]); kreide('#d2353f', 3, [[171, 141], [178, 145], [185, 141]]);
    // schiefer Zug, Herz
    schraffur('#c9ced6', 9, 226, 164, 82, 34); kreide('#59606c', 5, [[222, 160], [306, 154], [312, 204], [220, 206], [222, 160]]); for (const i of [236, 262, 288]) kreide('#3aa0e0', 5, [[i - 7, 170], [i + 8, 169], [i + 8, 183], [i - 7, 184], [i - 7, 170]]); for (const i of [240, 292]) kreis('#222', 5, i, 212, 9, 10);
    x.fillStyle = '#e52b3a'; x.beginPath(); x.moveTo(152, 92); x.bezierCurveTo(116, 62, 140, 34, 154, 56); x.bezierCurveTo(170, 32, 194, 62, 152, 92); x.fill(); kreide('#b8182a', 4, [[152, 92], [132, 70], [136, 52], [154, 58], [170, 48], [176, 66], [152, 92]]);
    // Knicke, Schutzglas: Glanz und Kratzer
    x.strokeStyle = 'rgba(120,100,70,0.28)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 130); x.lineTo(b, 126); x.moveTo(160, 0); x.lineTo(156, h); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.moveTo(206, 0); x.lineTo(246, 0); x.lineTo(120, h); x.lineTo(80, h); x.fill(); x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.moveTo(262, 0); x.lineTo(274, 0); x.lineTo(148, h); x.lineTo(136, h); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const a = z() * b, q = z() * h; x.beginPath(); x.moveTo(a, q); x.lineTo(a + 12 + w(40), q + w(46)); x.stroke(); }
  });
  in_('nr09', (b, h) => { text('09', b / 2, h / 2 + 4, 132, '#1a2338'); x.globalCompositeOperation = 'destination-out'; for (const q of [48, 124]) x.fillRect(q, 0, 6, h); x.globalCompositeOperation = 'source-over'; abrieb(b, h, 40); });
  for (const n of ['streifen', 'streifenH']) in_(n, (b, h) => { x.fillStyle = '#f5ad21'; if (n === 'streifenH') x.fillRect(0, 0, b, h); x.fillStyle = '#171a22'; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 46, h); x.lineTo(i * 46 + 24, h); x.lineTo(i * 46 + 60, 0); x.lineTo(i * 46 + 36, 0); x.fill(); } abrieb(b, h, 55); });
  in_('uhr', (b) => { const m = b / 2; x.fillStyle = '#eee9da'; x.beginPath(); x.arc(m, m, 60, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#3aa66a'; x.beginPath(); x.arc(m, m, 46, 2.4, 4.6); x.stroke(); x.strokeStyle = '#e0392c'; x.beginPath(); x.arc(m, m, 46, 5.9, 7); x.stroke(); x.strokeStyle = '#1c2230'; x.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = 2.4 + i * 0.51; x.beginPath(); x.moveTo(m + Math.cos(a) * 40, m + Math.sin(a) * 40); x.lineTo(m + Math.cos(a) * 52, m + Math.sin(a) * 52); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(m, m); x.lineTo(m + 34, m - 24); x.stroke(); x.fillStyle = '#1c2230'; x.beginPath(); x.arc(m, m, 8, 0, 7); x.fill(); text('PSI', m, m + 30, 20, '#1c2230'); });
  in_('patch', (b, h) => { x.fillStyle = '#ffe98a'; x.fillRect(4, 4, b - 8, h - 8); x.font = 'italic 700 27px "Comic Sans MS", "Chalkboard SE", cursive'; x.fillStyle = '#205f9c'; x.save(); x.rotate(-0.05); x.fillText('oil me! daily', 14, 42); x.fillText('– Patch  :)', 26, 74); x.restore(); });
  in_('smiley', (b) => { const m = b / 2; x.fillStyle = '#63e6d2'; x.beginPath(); x.arc(m, m, 41, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = '#12303a'; x.lineWidth = 6; x.beginPath(); x.arc(m, m + 2, 22, 0.3, 2.84); x.stroke(); for (const s of [-13, 13]) { x.beginPath(); x.arc(m + s, m - 11, 5, 0, 7); x.fill(); } });
  in_('vorsicht', (b, h) => { x.fillStyle = '#f5ad21'; x.fillRect(0, 0, b, h); x.fillStyle = '#171a22'; x.fillRect(6, 6, b - 12, 34); text('CAUTION', b / 2, 25, 32, '#f5ad21'); text('CRUSH HAZARD', b / 2, 64, 27, '#171a22'); abrieb(b, h, 25); });
  in_('stern', (b) => { const m = b / 2; x.fillStyle = '#ff6fb0'; x.strokeStyle = '#d63e87'; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.283 - 1.57, r = i % 2 ? 18 : 39; x[i ? 'lineTo' : 'moveTo'](m + Math.cos(a) * r + w(3), m + Math.sin(a) * r + w(3)); } x.fill(); x.stroke(); });
  in_('brawlers', (b) => { const m = b / 2; x.fillStyle = '#f1e9d8'; x.beginPath(); x.arc(m, m, 72, 0, 7); x.fill(); x.fillStyle = '#b3263a'; x.beginPath(); x.arc(m, m, 64, 0, 7); x.fill(); text('BRAWLERS', m, m + 26, 33, '#f1e9d8', 'italic 900', -0.1); x.strokeStyle = '#f1e9d8'; x.lineWidth = 9; x.beginPath(); x.moveTo(40, 74); x.lineTo(104, 28); x.moveTo(44, 28); x.lineTo(110, 74); x.stroke(); abrieb(b, b, 30); });
  in_('linie', (b) => { const m = b / 2; x.strokeStyle = '#f5ad21'; x.setLineDash([7, 4]); x.lineWidth = 5; x.beginPath(); x.arc(m, m, 47, 0, 7); x.stroke(); x.setLineDash([]); text('9', m, m + 5, 86, '#ffd967'); });
  in_('bahn', (b, h) => { x.fillStyle = '#e9e4d6'; x.fillRect(0, 0, b, h); x.fillStyle = '#1f6f4a'; x.fillRect(0, 0, b, 26); text('BROOKLYN ELEVATED', b / 2, 14, 24, '#fff'); text('CAR 0917', b / 2, 56, 48, '#202d49'); abrieb(b, h, 60); });
  in_('naht', (b, h) => { for (let i = 0; i < b; i += 9) { x.fillStyle = i % 18 ? '#8b95a0' : '#6c7580'; x.beginPath(); x.ellipse(i, h / 2 + w(3), 8, 9, 0.5, 0, 7); x.fill(); } });
  in_('service', (b, h) => { x.fillStyle = '#f1e9d8'; x.fillRect(0, 0, b, h); x.strokeStyle = '#202d49'; x.lineWidth = 4; x.strokeRect(5, 5, b - 10, h - 10); text('SERVICE', b / 2, 28, 32, '#202d49'); x.fillStyle = '#202d49'; for (let i = 0; i < 24; i++) x.fillRect(22 + i * 6, 48, 2 + (i * 7 % 3), 20); abrieb(b, h, 20); });
  in_('stadt', (b) => { const m = b / 2; x.fillStyle = '#ffd967'; x.beginPath(); x.moveTo(m, 6); x.lineTo(b - 14, 30); x.lineTo(b - 22, 96); x.lineTo(m, b - 6); x.lineTo(22, 96); x.lineTo(14, 30); x.fill(); x.strokeStyle = '#8c5a10'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#8c5a10'; x.fillRect(m - 26, 38, 52, 46); x.fillStyle = '#ffe9a6'; x.fillRect(m - 19, 45, 17, 16); x.fillRect(m + 3, 45, 17, 16); for (const s of [-15, 15]) { x.beginPath(); x.arc(m + s, 90, 7, 0, 7); x.fill(); } });
  in_('strich', (b, h) => { x.strokeStyle = 'rgba(20,20,26,0.8)'; for (let i = 0; i < 16; i++) { x.lineWidth = 1 + z() * 4; const y = z() * h; x.beginPath(); x.moveTo(z() * 90, y); x.lineTo(b - z() * 90, y + w(16)); x.stroke(); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const stoff = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.4, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); stoff.defines = { ...stoff.defines, COMIC_GLATT: 1 };
  return (fertig = { stoff, ort: (n) => { const [a, b, br, ho] = ORTE[n]; return [a / W, 1 - (b + ho) / H, (a + br) / W, 1 - b / H]; } });
}
