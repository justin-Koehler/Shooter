// The Architect breaks into the screens on the Plaza (bible: Brask speaks over the city's screens and the radio).
// No window in the HUD (player's wish): the picture is drawn on a canvas that the plaza screens show as a texture.
// A backlit silhouette behind scanlines, his name, the line he is speaking, a level meter. No files.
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
    // dark studio, a cold light behind him
    const bg = g.createRadialGradient(W * 0.5, H * 0.38, 10, W * 0.5, H * 0.45, W * 0.7);
    bg.addColorStop(0, '#6a7590'); bg.addColorStop(0.4, '#1e2334'); bg.addColorStop(1, '#05060a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // vertical blinds behind him
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let x = 0; x < W; x += 26) g.fillRect(x, 0, 9, H * 0.8);
    // the silhouette: shoulders, neck, head (calm, hardly moving – he is reading a plan, not shouting)
    const nick = Math.sin(t * 1.3) * 2, x = W / 2, y = H * 0.36 + nick;
    g.fillStyle = '#04050a';
    g.beginPath(); g.moveTo(x - 190, H); g.quadraticCurveTo(x - 176, y + 94, x - 60, y + 82); g.lineTo(x + 60, y + 82); g.quadraticCurveTo(x + 176, y + 94, x + 190, H); g.fill();
    g.fillRect(x - 22, y + 36, 44, 54);
    g.beginPath(); g.ellipse(x, y, 50, 62, 0, 0, Math.PI * 2); g.fill();
    // a thin red rim light, the glint of glasses, collar
    g.strokeStyle = 'rgba(255,84,104,.6)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, 50, 62, 0, -1.3, 0.4); g.stroke();
    g.beginPath(); g.moveTo(x + 60, y + 82); g.quadraticCurveTo(x + 176, y + 94, x + 186, H - 40); g.stroke();
    g.fillStyle = 'rgba(228,228,240,.6)'; g.fillRect(x - 30, y - 6, 22, 4); g.fillRect(x + 8, y - 6, 22, 4);
    g.fillStyle = '#d8d8e0'; g.beginPath(); g.moveTo(x - 24, y + 84); g.lineTo(x, y + 112); g.lineTo(x + 24, y + 84); g.lineTo(x + 12, y + 80); g.lineTo(x, y + 94); g.lineTo(x - 12, y + 80); g.fill();
    // the tie: a straight red line, like a ruler
    g.fillStyle = '#8a1b28'; g.fillRect(x - 5, y + 100, 10, H - y - 100);
    // header: name, channel, red dot
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, 38);
    g.font = '700 22px "Barlow Condensed",sans-serif'; g.textBaseline = 'middle';
    g.fillStyle = '#ff5468'; g.fillText('THE ARCHITECT', 16, 20);
    g.fillStyle = '#e4e4f0'; g.textAlign = 'right'; g.fillText('ALL CHANNELS', W - 40, 20); g.textAlign = 'left';
    if (Math.sin(t * 5) > 0) { g.fillStyle = '#ff5468'; g.beginPath(); g.arc(W - 22, 20, 7, 0, Math.PI * 2); g.fill(); }
    // the line he is speaking, as a caption band
    if (this.text) {
      g.font = '600 21px "Barlow Condensed",sans-serif';
      const zeilen = []; let z = '';
      for (const w of this.text.split(' ')) { const n = z ? z + ' ' + w : w; if (g.measureText(n).width > W - 48) { zeilen.push(z); z = w; } else z = n; }
      if (z) zeilen.push(z);
      const L = zeilen.slice(0, 4), hoch = L.length * 26 + 16;
      g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, H - hoch - 22, W, hoch);
      g.fillStyle = '#f2f2f8'; L.forEach((s, i) => g.fillText(s, 24, H - hoch - 22 + 21 + i * 26));
    }
    // level meter: he is talking
    const pegel = 0.35 + 0.65 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7));
    g.fillStyle = '#ff5468'; for (let i = 0; i < 16; i++) if (i / 16 < pegel) g.fillRect(16 + i * 12, H - 15, 9, 8);
    // scanlines, noise, a rolling bar, sometimes a torn line
    g.fillStyle = 'rgba(0,0,0,.26)'; for (let j = 0; j < H; j += 4) g.fillRect(0, j, W, 2);
    const bar = (t * 70) % (H + 60) - 60; g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, bar, W, 40);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; g.fillRect(Math.random() * W, Math.random() * H, 3, 1); }
    if (Math.random() < 0.05) { const yy = Math.random() * H; g.drawImage(this.c, 0, yy, W, 16, 12 - Math.random() * 24, yy, W, 16); }
  }
}
