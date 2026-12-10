// The Architect breaks into the screens on the Plaza (bible: Brask speaks over the city's screens and the radio).
// No window in the HUD (player's wish): the picture is drawn on a canvas that the plaza screens show as a texture.
// Drawn like a stylised broadcast (player, 10 Dec: more Overwatch-like): Cornelius Brask in flat tones with hard shadows
// in front of his blueprints, a slanted name tab, the line he is speaking, a level meter. No files.
export const BILD = { w: 512, h: 400 };

export class Sendung {
  constructor() {
    this.uhr = 0; this.t = 0; this.text = '';
    if (typeof document === 'undefined') return;
    const c = this.c = document.createElement('canvas'); c.width = BILD.w; c.height = BILD.h;
  }

  zeige(dauer, text = '') { this.uhr = Math.max(this.uhr, dauer); this.text = text; }
  aus() { this.uhr = 0; }
  get an() { return this.uhr > 0; }

  // every frame from the main loop; true while the picture changes (the texture must be uploaded)
  schritt(dt) {
    if (this.uhr <= 0) return false;
    this.uhr -= dt; this.t += dt;
    if (this.c) this._bild();
    return true;
  }

  _bild() {
    const g = this.c.getContext('2d'), W = BILD.w, H = BILD.h, t = this.t;
    const pegel = 0.35 + 0.65 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7));
    const poly = (f, ...p) => { g.fillStyle = f; g.beginPath(); for (let k = 0; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.closePath(); g.fill(); };
    // --- backdrop: his blueprints. Navy grid, a wireframe tower drifting up, a bold red slab behind him, the firm's mark
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0d1a36'); bg.addColorStop(1, '#040814');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(120,180,255,0.09)'; g.lineWidth = 1;
    for (let x = 0; x <= W; x += 24) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = (t * 6) % 24; y <= H; y += 24) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    g.strokeStyle = 'rgba(127,200,255,0.3)'; g.lineWidth = 1.5;
    const tx = W * 0.8, ty = H + 40 - (t * 12) % 120;
    for (let k = 0; k < 9; k++) {
      const y = ty - k * 46, b = 64 - k * 3;
      g.beginPath(); g.moveTo(tx - b, y); g.lineTo(tx, y + 20); g.lineTo(tx + b, y); g.lineTo(tx, y - 20); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(tx - b, y); g.lineTo(tx - b + 3, y - 46); g.moveTo(tx + b, y); g.lineTo(tx + b - 3, y - 46); g.moveTo(tx, y + 20); g.lineTo(tx, y - 26); g.stroke();
    }
    poly('#9e1328', W * 0.1, 0, W * 0.34, 0, W * 0.2, H, -W * 0.04, H);
    poly('#ff5468', W * 0.34, 0, W * 0.37, 0, W * 0.23, H, W * 0.2, H);
    g.save(); g.globalAlpha = 0.22; g.strokeStyle = g.fillStyle = '#e4e4f0'; g.lineWidth = 4; g.strokeRect(W - 124, 60, 84, 84);
    g.font = 'italic 900 76px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', W - 82, 104); g.restore();
    // --- Cornelius Brask: drawn in flat tones with hard shadows, key light from the left, red rim from the right
    const hx = W * 0.42, hy = H * 0.37 + Math.sin(t * 1.3) * 2;
    // body: jacket, lapels, shirt, tie, pocket square, the firm's pin
    poly('#c9a48e', hx - 22, hy + 50, hx + 22, hy + 50, hx + 24, hy + 100, hx - 24, hy + 100);
    poly('#9a6c5c', hx + 4, hy + 62, hx + 22, hy + 50, hx + 24, hy + 100, hx + 2, hy + 100);
    poly('#f2f2f6', hx - 34, hy + 86, hx, hy + 136, hx + 34, hy + 86, hx + 22, hy + 80, hx, hy + 104, hx - 22, hy + 80);
    poly('#c8102e', hx - 9, hy + 98, hx + 9, hy + 98, hx + 6, hy + 114, hx - 6, hy + 114);
    poly('#c8102e', hx - 7, hy + 114, hx + 7, hy + 114, hx + 14, H, hx - 14, H);
    poly('#82101f', hx + 1, hy + 114, hx + 7, hy + 114, hx + 14, H, hx + 4, H);
    for (const s of [-1, 1]) {
      const jacke = s < 0 ? '#2a2f44' : '#1a1d2c';
      poly(jacke, hx + s * 210, H, hx + s * 200, hy + 116, hx + s * 72, hy + 96, hx + s * 30, hy + 86, hx + s * 8, hy + 150, hx + s * 22, H);
      poly(s < 0 ? '#20243a' : '#12141f', hx + s * 30, hy + 86, hx + s * 8, hy + 150, hx + s * 20, hy + 200, hx + s * 44, hy + 132, hx + s * 34, hy + 116, hx + s * 48, hy + 98);
    }
    g.strokeStyle = '#ff5468'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx + 72, hy + 96); g.quadraticCurveTo(hx + 192, hy + 108, hx + 206, H); g.stroke();
    poly('#f2f2f6', hx - 120, hy + 168, hx - 92, hy + 160, hx - 98, hy + 174);
    g.fillStyle = '#ff5468'; g.fillRect(hx + 52, hy + 140, 9, 9);
    // head, tilted a touch as he speaks
    g.save(); g.translate(hx, hy); g.rotate(Math.sin(t * 0.7) * 0.035);
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#d9ab92' : '#a26a58'; g.beginPath(); g.ellipse(s * 51, -4, 7, 14, 0, 0, 6.3); g.fill(); }
    poly('#e2b49c', -46, -60, 46, -60, 50, 0, 40, 42, 16, 72, -16, 72, -40, 42, -50, 0);
    poly('#a86a58', 14, -60, 46, -60, 50, 0, 40, 42, 16, 72, 4, 72, 10, 40, 22, 6, 18, -30);
    poly('#f0c8b0', -34, -50, -6, -54, -10, -36, -36, -34);   // lit forehead
    poly('#a86a58', 2, -18, 12, 14, 2, 18);                     // nose shadow
    g.strokeStyle = 'rgba(120,64,52,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-12, 22); g.quadraticCurveTo(-20, 30, -18, 40); g.moveTo(14, 22); g.quadraticCurveTo(22, 30, 20, 40); g.stroke();
    // hair: silver, swept back
    g.fillStyle = '#cdd0da'; g.beginPath(); g.moveTo(-50, -26); g.quadraticCurveTo(-60, -84, -8, -94); g.quadraticCurveTo(44, -100, 56, -52);
    g.lineTo(50, -24); g.lineTo(46, -54); g.quadraticCurveTo(18, -70, -18, -64); g.quadraticCurveTo(-40, -58, -46, -26); g.closePath(); g.fill();
    g.strokeStyle = '#8d92a6'; g.lineWidth = 2.5;
    for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-30 + k * 22, -66 + k * 2); g.quadraticCurveTo(-4 + k * 22, -88, 30 + k * 10, -84 + k * 10); g.stroke(); }
    // brows, eyes (they blink), glasses with a glint
    poly('#3a3440', -36, -28, -8, -25, -8, -19, -34, -21);
    poly('#2a242e', 8, -25, 36, -28, 34, -21, 8, -19);
    const zu = (t % 4.3) < 0.12 ? 0.2 : 1;
    g.fillStyle = '#1a1418';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 20, -11, 7, 3.2 * zu, 0, 0, 6.3); g.fill(); }
    g.fillStyle = 'rgba(180,220,255,0.14)'; g.strokeStyle = 'rgba(226,230,240,0.9)'; g.lineWidth = 1.6;
    for (const s of [-1, 1]) { g.beginPath(); g.rect(s < 0 ? -35 : 6, -22, 29, 19); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-6, -15); g.lineTo(6, -15); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -6); g.lineTo(-20, -21); g.stroke();
    // mouth: a thin hard line, opening with the level of his voice
    if (pegel > 0.45) { g.fillStyle = '#3a1416'; g.beginPath(); g.ellipse(0, 47, 12, 1.5 + 6 * (pegel - 0.45), 0, 0, 6.3); g.fill(); g.fillStyle = '#e8e0dc'; g.fillRect(-8, 45, 16, 1.6); }
    else { g.strokeStyle = '#5a2a28'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-15, 49); g.quadraticCurveTo(0, 45, 15, 49); g.stroke(); }
    g.strokeStyle = '#ff5468'; g.lineWidth = 3; g.beginPath(); g.moveTo(46, -58); g.lineTo(50, 0); g.lineTo(40, 42); g.lineTo(18, 70); g.stroke();   // red rim
    g.restore();
    // --- broadcast graphics: slanted name tab, channel, live dot
    poly('#ff5468', 0, 0, 236, 0, 220, 38, 0, 38);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = 'italic 800 25px "Barlow Condensed",sans-serif'; g.fillStyle = '#fff'; g.fillText('THE ARCHITECT', 14, 20);
    poly('rgba(4,8,20,0.75)', 228, 0, W, 0, W, 38, 212, 38);
    g.font = 'italic 700 16px "Barlow Condensed",sans-serif'; g.fillStyle = '#e4e4f0'; g.textAlign = 'right'; g.fillText('BRASK BAU · ALL CHANNELS', W - 38, 20); g.textAlign = 'left';
    if (Math.sin(t * 5) > 0) { g.fillStyle = '#ff5468'; g.beginPath(); g.arc(W - 20, 20, 7, 0, Math.PI * 2); g.fill(); }
    // the line he is speaking, as a caption band
    if (this.text) {
      g.font = '600 21px "Barlow Condensed",sans-serif';
      const zeilen = []; let z = '';
      for (const w of this.text.split(' ')) { const n = z ? z + ' ' + w : w; if (g.measureText(n).width > W - 56) { zeilen.push(z); z = w; } else z = n; }
      if (z) zeilen.push(z);
      const L = zeilen.slice(0, 4), hoch = L.length * 26 + 16, y0 = H - hoch - 24;
      poly('rgba(4,8,20,0.82)', 10, y0, W, y0, W, y0 + hoch, 0, y0 + hoch);
      poly('#ff5468', 10, y0, 18, y0, 8, y0 + hoch, 0, y0 + hoch);
      g.fillStyle = '#f2f2f8'; L.forEach((s, i) => g.fillText(s, 30, y0 + 21 + i * 26));
    }
    // level meter: he is talking
    g.fillStyle = '#ff5468'; for (let i = 0; i < 16; i++) if (i / 16 < pegel) g.fillRect(16 + i * 12, H - 15, 9, 8);
    // a light screen texture: scanlines, a rolling bar, now and then a torn line
    g.fillStyle = 'rgba(0,0,0,0.13)'; for (let j = 0; j < H; j += 4) g.fillRect(0, j, W, 1.5);
    const bar = (t * 70) % (H + 60) - 60; g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(0, bar, W, 40);
    if (Math.random() < 0.04) { const yy = Math.random() * H; g.drawImage(this.c, 0, yy, W, 14, 10 - Math.random() * 20, yy, W, 14); }
  }
}
