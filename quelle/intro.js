// The start (Justin's design, section 11): black, one golden point, it tears open into the rift, New Yorks flash by inside,
// the picture bursts and the pieces build the logo, then the view dives through into Brooklyn and the menu.
// Eight seconds the first time, under three afterwards; any key or click skips it. Canvas 2D over the loaded page.
import { hauptriss } from './risslinien.js';
import { zufall as rng } from './zufall.js';

export const LANG = 8, KURZ = 2.8;
const s01 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function intro({ kurz = false, knacks, ende } = {}) {
  const box = document.createElement('div'); box.id = 'intro'; box.innerHTML = '<canvas></canvas><small>Press any key to skip</small>'; document.body.append(box);
  const c = box.firstChild, x = c.getContext('2d'), pr = Math.min(1.5, devicePixelRatio || 1), b = c.width = Math.round(innerWidth * pr), h = c.height = Math.round(innerHeight * pr);
  const R = hauptriss(5), g = h * 0.62, mx = b / 2 + g * 0.25, my = h / 2 + g * 0.1, r = rng(4);
  const P = ([a, d], k = 1) => [mx + a * g * k, my - d * g * k];
  // the logo once, cut into triangles
  const logo = document.createElement('canvas'); logo.width = b; logo.height = h;
  const l = logo.getContext('2d'), gr = Math.min(b * 0.17, h * 0.3); l.font = `italic 900 ${gr}px "Barlow Condensed", sans-serif`; l.textAlign = 'center'; l.textBaseline = 'middle';
  const v = l.createLinearGradient(0, h / 2 - gr / 2, 0, h / 2 + gr / 2); v.addColorStop(0, '#fff6d8'); v.addColorStop(0.55, '#ffc857'); v.addColorStop(1, '#ff9d37'); l.fillStyle = v; l.fillText('PANTHEON', b / 2, h / 2);
  const tb = l.measureText('PANTHEON').width * 1.08, sp = 13, ze = 4, ecke = Array.from({ length: (sp + 1) * (ze + 1) }, (_, i) => { const a = i % (sp + 1), d = Math.floor(i / (sp + 1)), rnd = a % sp && d % ze; return [b / 2 - tb / 2 + (a + (rnd ? (r() - 0.5) * 0.7 : 0)) * tb / sp, h / 2 - gr * 0.65 + (d + (rnd ? (r() - 0.5) * 0.6 : 0)) * gr * 1.3 / ze]; });
  const T = []; for (let d = 0; d < ze; d++) for (let a = 0; a < sp; a++) { const i = d * (sp + 1) + a; for (const e of [[i, i + 1, i + sp + 1], [i + 1, i + sp + 2, i + sp + 1]]) { const w = r() * 6.283, q = 0.5 + r(); T.push({ e: e.map((k) => ecke[k]), dx: Math.cos(w) * b * 0.55 * q, dy: Math.sin(w) * h * 0.7 * q, w: (r() - 0.5) * 9, z: r() * 0.35 }); } }
  // three New Yorks to be seen through the opening: sky, towers, light, upside down or not
  const WELT = [['#0b3f8a', '#8fe0ff', '#123', '#ffe39a', 0], ['#4a0f6a', '#ff5a8a', '#1d0a3c', '#ffb84a', 1], ['#0f5a58', '#ffd27a', '#123a3a', '#fff', 0]].map(([o, u, t, li, k], n) => {
    const W = document.createElement('canvas'); W.width = 480; W.height = 360; const w = W.getContext('2d'), rn = rng(20 + n), v2 = w.createLinearGradient(0, 0, 0, 360); v2.addColorStop(k ? 1 : 0, o); v2.addColorStop(k ? 0 : 1, u); w.fillStyle = v2; w.fillRect(0, 0, 480, 360);
    for (let a = 0; a < 480;) { const br = 18 + rn() * 36, ho = 90 + rn() * 190; w.fillStyle = t; w.fillRect(a, k ? 0 : 360 - ho, br, ho); w.fillStyle = li; for (let i = 5; i < br - 5; i += 8) for (let j = 8; j < ho - 6; j += 11) if (rn() < 0.35) w.fillRect(a + i, (k ? 0 : 360 - ho) + j, 4, 6); a += br + 3; }
    return W;
  });
  const start = performance.now(), ab = kurz ? 5.2 : 0, bis = LANG; let fertig = false, gek = kurz;
  const zu = () => { if (fertig) return; fertig = true; removeEventListener('keydown', weg, true); box.classList.add('weg'); setTimeout(() => box.remove(), 450); if (ende) ende(); };
  if (document.activeElement) document.activeElement.blur();   // else the skip key would press the menu button that has the focus
  const weg = (e) => { e.preventDefault(); e.stopPropagation(); zu(); };
  addEventListener('keydown', weg, true); box.addEventListener('pointerdown', weg);
  const riss = (k, t, breit) => {
    const L = R.links.map((p) => P(p, k)), Q = R.rechts.map((p) => P(p, k)), M = R.mitte.map((p) => P(p, k)), eng = (p, i) => [M[i][0] + (p[0] - M[i][0]) * breit, M[i][1] + (p[1] - M[i][1]) * breit];
    x.save(); x.beginPath(); L.map(eng).forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); Q.map(eng).reverse().forEach((p) => x.lineTo(...p)); x.closePath(); x.clip();
    const wn = Math.min(2, Math.floor(s01(2.4, 3.95, t) * 3)); x.drawImage(WELT[wn], mx - g * 1.2, my - g * 1.1, g * 2.2, g * 2); x.restore();
    x.strokeStyle = '#ffc857'; x.lineJoin = 'round'; x.shadowColor = '#ff9d37'; x.shadowBlur = 18 * pr;
    R.linien.forEach((z, n) => { const teil = n < 2 ? z.p.map((p, i) => eng(P(p, k), i)) : z.p.map((p) => P(p, k)), wie = Math.ceil(teil.length * s01(2, 3.4, t)); if (wie < 2) return; x.lineWidth = Math.max(1.2, z.w[0] * g * 1.1); x.beginPath(); teil.slice(0, wie).forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); });
    x.shadowBlur = 0;
  };
  const bild = (jetzt) => {
    if (fertig) return;
    const t = ab + (jetzt - start) / 1000;
    if (t >= bis) { zu(); return; }
    if (!gek && t > 2) { gek = true; if (knacks) knacks(); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, b, h);
    const tauch = s01(6.7, 8, t);   // the dive: everything grows past the eye and the city shows through
    x.globalAlpha = 1 - tauch; x.fillStyle = '#05060c'; x.fillRect(0, 0, b, h); x.globalAlpha = 1 - s01(7.4, 8, t);
    if (tauch > 0) { const z = 1 + tauch * tauch * 5; x.setTransform(z, 0, 0, z, b / 2 * (1 - z), h / 2 * (1 - z)); }
    if (t < 4) {
      const p = s01(0.3, 1.2, t), po = P(R.mitte[11]), rr = (2 + 3 * p + 2 * Math.sin(t * 6)) * pr;
      if (t < 2.5) { x.fillStyle = '#ffc857'; x.shadowColor = '#ffc857'; x.shadowBlur = 40 * p * pr; x.globalAlpha = p; x.beginPath(); x.arc(...po, Math.max(0.1, rr), 0, 6.283); x.fill(); x.shadowBlur = 0; x.globalAlpha = 1; }
      if (t > 2) riss(1, t, s01(2.2, 3.4, t));
    } else {
      const fl = 1 - s01(4, 4.7, t); if (fl > 0) { x.save(); x.globalAlpha = fl; riss(1 + (1 - fl) * 0.25, 4, 1); x.restore(); }
      for (const q of T) {
        const k = 1 - s01(4 + q.z, 5.7 + q.z * 0.6, t), cx = (q.e[0][0] + q.e[1][0] + q.e[2][0]) / 3, cy = (q.e[0][1] + q.e[1][1] + q.e[2][1]) / 3;
        x.save(); x.globalAlpha *= Math.min(1, (t - 4) * 3); x.translate(cx + q.dx * k * k, cy + q.dy * k * k); x.rotate(q.w * k); x.translate(-cx, -cy);
        x.beginPath(); q.e.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath();
        if (k > 0.02) { x.fillStyle = `rgba(255, 200, 87, ${0.45 * k})`; x.fill(); }
        x.clip(); x.drawImage(logo, 0, 0); x.restore();
      }
      if (t > 5.9) { x.globalAlpha = 1 - s01(7.2, 7.8, t); x.drawImage(logo, 0, 0); x.globalAlpha = 1; }   // no seams once it stands
    }
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
  return { zu, box };
}
