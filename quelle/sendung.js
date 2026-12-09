// The Architect breaks into every screen (bible: Brask speaks over the city's screens and the radio).
// A small broadcast window: a backlit silhouette behind scanlines, his name, a level meter. Drawn on a canvas, no files.
export class Sendung {
  constructor() {
    if (typeof document === 'undefined') return;
    const d = this.el = document.createElement('div');
    d.style.cssText = 'position:fixed;top:84px;right:22px;width:248px;z-index:30;pointer-events:none;opacity:0;transition:opacity .25s;'
      + 'font:700 12px "Barlow Condensed",sans-serif;letter-spacing:.12em;color:#ff5468;text-transform:uppercase';
    const c = this.c = document.createElement('canvas'); c.width = 248; c.height = 156;
    c.style.cssText = 'display:block;width:248px;height:156px;border:1px solid rgba(255,84,104,.6);box-shadow:0 0 18px rgba(255,84,104,.25)';
    const t = document.createElement('div'); t.style.cssText = 'margin-top:4px;display:flex;justify-content:space-between';
    t.innerHTML = '<span>The Architect</span><span style="color:#e4e4f0;opacity:.7">All channels</span>';
    d.append(c, t); document.body.appendChild(d);
    this.uhr = 0; this.t = 0;
  }

  zeige(dauer) {
    if (!this.el) return;
    this.uhr = dauer; this.el.style.opacity = '1';
    if (!this.laeuft) { this.laeuft = true; let vor = performance.now(); const z = (j) => { const dt = (j - vor) / 1000; vor = j; this._bild(dt); if (this.uhr > 0) requestAnimationFrame(z); else { this.laeuft = false; this.el.style.opacity = '0'; } }; requestAnimationFrame(z); }
  }
  aus() { this.uhr = 0; }
  get an() { return this.uhr > 0; }

  _bild(dt) {
    this.uhr -= dt; this.t += dt;
    const g = this.c.getContext('2d'), W = 248, H = 156, t = this.t;
    // dark studio, a cold light behind him
    const bg = g.createRadialGradient(W * 0.5, H * 0.42, 6, W * 0.5, H * 0.5, W * 0.62);
    bg.addColorStop(0, '#5a6378'); bg.addColorStop(0.45, '#1c2030'); bg.addColorStop(1, '#06070b');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // the silhouette: shoulders, neck, head (calm, hardly moving – he is reading a plan, not shouting)
    const nick = Math.sin(t * 1.3) * 1.2, x = W / 2, y = H * 0.44 + nick;
    g.fillStyle = '#05060a';
    g.beginPath(); g.moveTo(x - 92, H); g.quadraticCurveTo(x - 86, y + 46, x - 30, y + 40); g.lineTo(x + 30, y + 40); g.quadraticCurveTo(x + 86, y + 46, x + 92, H); g.fill();
    g.fillRect(x - 11, y + 18, 22, 26);
    g.beginPath(); g.ellipse(x, y, 25, 31, 0, 0, Math.PI * 2); g.fill();
    // a thin red rim light and the glint of glasses
    g.strokeStyle = 'rgba(255,84,104,.55)'; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(x, y, 25, 31, 0, -1.3, 0.4); g.stroke();
    g.fillStyle = 'rgba(228,228,240,.55)'; g.fillRect(x - 15, y - 3, 11, 2); g.fillRect(x + 4, y - 3, 11, 2);
    // the tie: a straight red line, like a ruler
    g.fillStyle = '#7a1b26'; g.fillRect(x - 2, y + 42, 4, H - y - 42);
    // scanlines, noise and a rolling bar
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let j = 0; j < H; j += 3) g.fillRect(0, j, W, 1);
    const bar = (t * 40) % (H + 30) - 30; g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, bar, W, 18);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 1); }
    if (Math.random() < 0.04) { const yy = Math.random() * H; g.drawImage(this.c, 0, yy, W, 8, 6 - Math.random() * 12, yy, W, 8); }
    // level meter: he is talking
    const pegel = 0.35 + 0.65 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7));
    g.fillStyle = '#ff5468'; for (let i = 0; i < 10; i++) if (i / 10 < pegel) g.fillRect(10 + i * 7, H - 12, 5, 5);
    g.fillStyle = '#ff5468'; if (Math.sin(t * 5) > 0) { g.beginPath(); g.arc(W - 14, 13, 4, 0, Math.PI * 2); g.fill(); }
  }
}
