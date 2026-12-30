// Sen, der Kranich auf Oris Schulter, in der Ich-Sicht: lugt links am Bildrand herein, schaut zur nächsten Gefahr und duckt sich bei
// Treffern in den Kragen. Beim Drachen fliegt sie als Erste los (oriulti.js) und setzt sich danach wieder. Reine Optik.
import * as THREE from 'three';
import { form, papierStoff, GOLD } from './oripapier.js';
import { feiner } from './orianzeige.js';
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, dreh = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WEIT = 28, _c = new THREE.Color();

// nächste Gefahr als Winkel links (+) oder rechts (−) vom Blick, null: niemand da
export function gefahr(gegner, k, gier, weit = WEIT) {
  let best = null, wert = weit; for (const g of gegner) { if (g.leben <= 0 || g.friedlich || g.leise) continue; const l = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (l < wert) { wert = l; best = g; } }
  return best && { winkel: dreh(Math.atan2(k.x - best.k.x, k.z - best.k.z) - gier), nah: 1 - wert / weit };
}

export class Orisen {
  constructor(nah) {
    const m = this.m = new THREE.Mesh(this.sitz = feiner(form('kranichsitz'), 3), papierStoff({ schein: 0.22 })); m.frustumCulled = false; m.visible = false; m.scale.setScalar(0.17); nah.add(m);
    // Flügel offen und ganz golden: die Super ist bereit
    const s = papierStoff({ schlag: 7, schein: 0.35 }); s.color.set(0xffc23c); s.emissive.set(0x4a2c00); this.offen = new THREE.Mesh(form('kranich'), s); this.offen.frustumCulled = false; this.offen.visible = false; nah.add(this.offen);
    const c = this.sitz.attributes.color, n = c.count / 3; _c.set(0xd83a2c); for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * _c.r, c.getY(i) * _c.g, c.getZ(i) * _c.b); this.rot = c.array.slice(); this.folge = [...Array(n).keys()].sort((a, b) => (a * 0.618) % 1 - (b * 0.618) % 1); this.gold = 0;
    this.t = 0; this.angst = 0; this.raus = 0; this.gier = 0; this.such = 0; this.ziel = null; this.auf = 0;
  }
  // nach und nach goldene Federn, verteilt über den ganzen Vogel
  _golden(voll) { const c = this.sitz.attributes.color, n = Math.round(klemm(voll) * this.folge.length); if (n === this.gold) return; this.gold = n; c.array.set(this.rot); _c.set(GOLD); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c.setXYZ(this.folge[i] * 3 + k, _c.r * 1.25, _c.g * 1.1, _c.b * 0.6); c.needsUpdate = true; }
  schreck() { this.angst = 1; }
  schritt(dt, z, fort) {
    const t = (this.t += dt), K = z.kamera, m = this.m; this.angst = Math.max(0, this.angst - dt * 0.7); if ((this.such -= dt) <= 0) { this.such = 0.2; this.ziel = gefahr(z.gegner, z.spieler.k, z.spieler.gier); }
    const Z = this.ziel, neu = Math.sin(t * 0.43) * Math.sin(t * 0.19), soll = fort ? 0 : this.angst > 0.35 ? 0 : z.drache.bereit ? 1 : Z ? 0.85 + 0.15 * Z.nah : 0.8 + 0.12 * neu; this._golden(z.drache.voll); this.raus += (soll - this.raus) * (1 - Math.exp(-(this.angst > 0.35 ? 16 : 3.5) * dt)); this.auf += ((z.drache.bereit && !fort ? 1 : 0) - this.auf) * (1 - Math.exp(-7 * dt)); m.visible = this.raus > 0.03 && this.auf < 0.5; this.offen.visible = this.raus > 0.03 && this.auf >= 0.5; if (this.raus <= 0.03) return;
    const blick = Z ? klemm(Z.winkel, -1.5, 2.6) : -0.5 + 1.1 * neu; this.gier += (blick - this.gier) * (1 - Math.exp(-6 * dt)); const ruck = Math.max(0, Math.sin(t * 2.7)) ** 12, halb = Math.tan(K.fov ? 26 * Math.PI / 180 : 0.45) * 0.62 * (K.aspect || 1.78);
    m.position.set(-halb - 0.045 + 0.155 * weich(this.raus), -0.1 - 0.05 * (1 - this.raus) - 0.03 * this.angst + 0.003 * Math.sin(t * 1.65), -0.62); m.rotation.set(-0.05 + 0.1 * ruck, this.gier + 0.12 * ruck, 0.05 * neu - 0.25 * this.angst, 'YXZ');
    const o = this.offen; if (o.visible) { const u = weich(this.auf * 2 - 1); o.position.copy(m.position); o.position.x += 0.035; o.position.y += 0.02 * u + 0.008 * Math.sin(t * 2.2); o.rotation.set(0.35, this.gier * 0.3 - 0.35, 0.08 * Math.sin(t * 1.7), 'YXZ'); o.scale.setScalar(0.1 + 0.1 * u); }
  }
}
