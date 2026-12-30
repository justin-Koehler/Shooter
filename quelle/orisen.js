// Sen, der Kranich auf Oris Schulter, in der Ich-Sicht: lugt links am Bildrand herein, schaut zur nächsten Gefahr und duckt sich bei
// Treffern in den Kragen. Beim Drachen fliegt sie als Erste los (oriulti.js) und setzt sich danach wieder. Reine Optik.
import * as THREE from 'three';
import { form, papierStoff } from './oripapier.js';
const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, dreh = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WEIT = 28;

// nächste Gefahr als Winkel links (+) oder rechts (−) vom Blick, null: niemand da
export function gefahr(gegner, k, gier, weit = WEIT) {
  let best = null, wert = weit; for (const g of gegner) { if (g.leben <= 0 || g.friedlich || g.leise) continue; const l = Math.hypot(g.k.x - k.x, g.k.z - k.z); if (l < wert) { wert = l; best = g; } }
  return best && { winkel: dreh(Math.atan2(k.x - best.k.x, k.z - best.k.z) - gier), nah: 1 - wert / weit };
}

export class Orisen {
  constructor(nah) { const s = papierStoff({ schein: 0.16 }); s.color.set(0xd83a2c); const m = this.m = new THREE.Mesh(form('kranichsitz'), s); m.frustumCulled = false; m.visible = false; m.scale.setScalar(0.17); nah.add(m); this.t = 0; this.angst = 0; this.raus = 0; this.gier = 0; this.such = 0; this.ziel = null; }
  schreck() { this.angst = 1; }
  schritt(dt, z, fort) {
    const t = (this.t += dt), K = z.kamera, m = this.m; this.angst = Math.max(0, this.angst - dt * 0.7); if ((this.such -= dt) <= 0) { this.such = 0.2; this.ziel = gefahr(z.gegner, z.spieler.k, z.spieler.gier); }
    const Z = this.ziel, neu = Math.sin(t * 0.43) * Math.sin(t * 0.19), soll = fort ? 0 : this.angst > 0.35 ? 0 : Z ? 0.75 + 0.25 * Z.nah : 0.45 + 0.4 * neu; this.raus += (soll - this.raus) * (1 - Math.exp(-(this.angst > 0.35 ? 16 : 3.5) * dt)); m.visible = this.raus > 0.03; if (!m.visible) return;
    const blick = Z ? klemm(Z.winkel, -1.5, 2.6) : -0.5 + 1.1 * neu; this.gier += (blick - this.gier) * (1 - Math.exp(-6 * dt)); const ruck = Math.max(0, Math.sin(t * 2.7)) ** 12, halb = Math.tan(K.fov ? 26 * Math.PI / 180 : 0.45) * 0.62 * (K.aspect || 1.78);
    m.position.set(-halb - 0.045 + 0.07 * weich(this.raus), -0.1 - 0.05 * (1 - this.raus) - 0.03 * this.angst + 0.003 * Math.sin(t * 1.65), -0.62); m.rotation.set(-0.05 + 0.1 * ruck, this.gier + 0.12 * ruck, 0.05 * neu - 0.25 * this.angst, 'YXZ');
  }
}
