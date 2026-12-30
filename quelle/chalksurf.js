// Chalks PAINT SURF (Shift): reine Regeln. Er malt sich ein Brett unter die Füße und fährt, solange Farbe da ist – ohne Ladungen und ohne Abklingzeit
// (Justin, 30. Dezember, 17:18 und 17:56). Kurz getippt: ein Schub. Gehalten: weiterfahren, an Wänden entlang, von ihnen abspringen.
import { CHALK } from './chalk.js';
export const SURF = {
  tempo: 1.45, schub: 27, abbau: 3,          // tempo: mal Grundtempo; schub: m/s beim Antritt, läuft mit abbau je Sekunde auf das Fahrtempo aus (eigen)
  kosten: 8, bemalt: 3, mindest: 2,          // Farbe je Sekunde, auf eigener Farbe weniger; mindest: so viel braucht der Antritt (eigen)
  tippen: 0.36, wenden: 3.4,                 // tippen: so lange fährt er mindestens; wenden: Bogen in rad/s (eigen)
  sprung: 8.2, luft: 0.55,                   // luft: Lenken im Flug (eigen)
  wand: { nah: 0.75, tempo: 5, steigen: 2.2, fallen: -1.2, ab: 6.5, hoch: 7.5, pause: 0.35 },   // tempo: ab so schnell trägt ihn die Wand; ab, hoch: Absprung (alles eigen)
};
export const fahrtempo = () => CHALK.lauf * SURF.tempo * (1 + CHALK.surf.tempo);
const dreh = (von, nach, max) => { const d = Math.atan2(Math.sin(nach - von), Math.cos(nach - von)); return von + Math.max(-max, Math.min(max, d)); };

export class Surf {
  constructor() { this.neu(); }
  neu() { this.an = false; this.t = 0; this.v = 0; this.richtung = 0; this.wand = null; this.pause = 0; this.lehnt = 0; }
  // richtung: Blickwinkel, wohin es geht. Liefert false ohne Farbe
  start(blatt, richtung, tempo = 0) {
    if (this.an || !blatt.nimm(SURF.mindest)) return false;
    this.an = true; this.t = 0; this.v = Math.max(SURF.schub, tempo); this.richtung = richtung; this.wand = null; return true;
  }
  ende() { this.an = false; this.wand = null; }
  // e: { haelt, sprung, ziel (Winkel, wohin er will), nick }, k: Körper, um: { wand(x, z) → { t, n } | null, bemalt }
  // Liefert { vx, vz, vy? } für diesen Schritt und Ereignisse in was
  schritt(dt, e, k, blatt, um) {
    const was = []; this.t += dt; this.pause = Math.max(0, this.pause - dt);
    const F = SURF.kosten * dt * (um.bemalt ? SURF.bemalt / SURF.kosten : 1);
    if (this.t > SURF.tippen && !e.haelt) { this.ende(); return { was: ['ende'] }; }
    if (!blatt.nimm(F)) { this.ende(); return { was: ['leer'] }; }
    const alt = this.richtung, ft = fahrtempo(); this.richtung = dreh(this.richtung, e.ziel, SURF.wenden * dt * (k.boden ? 1 : SURF.luft)); this.lehnt += ((this.richtung - alt) / Math.max(dt, 1e-4) / SURF.wenden - this.lehnt) * Math.min(1, 9 * dt);
    this.v = this.v > ft ? Math.max(ft, this.v - SURF.abbau * (this.v - ft + 3) * dt) : Math.min(ft, this.v + 30 * dt);
    let vx = -Math.sin(this.richtung) * this.v, vz = -Math.cos(this.richtung) * this.v, vy;
    // Wand: links, rechts oder vor ihm. Im Sprung hält sie ihn, solange er an ihr entlangfährt
    const W = SURF.wand; let w = null;
    if (!k.boden && !this.pause) for (const s of this.wand ? [this.wand] : [{ x: -vz, z: vx }, { x: vz, z: -vx }, { x: vx, z: vz }]) { const l = Math.hypot(s.x, s.z) || 1, a = um.wand(s.x / l, s.z / l); if (a && (!w || a.t < w.t)) w = a; }
    if (w) {
      const n = w.n, in_ = vx * n.x + vz * n.z; let tx = vx - n.x * in_, tz = vz - n.z * in_; const l = Math.hypot(tx, tz);
      if (l >= W.tempo) {
        if (!this.wand) was.push('wand'); this.wand = { x: -n.x, z: -n.z, n };
        tx *= this.v / l; tz *= this.v / l; this.richtung = Math.atan2(-tx, -tz); vx = tx - n.x * 1.5; vz = tz - n.z * 1.5; vy = Math.max(W.fallen, Math.min(W.steigen, 0.6 + e.nick * 5));
        if (e.sprung) { vx = tx * 0.9 + n.x * W.ab; vz = tz * 0.9 + n.z * W.ab; vy = W.hoch; this.richtung = Math.atan2(-vx, -vz); this.v = Math.max(this.v, Math.hypot(vx, vz)); this.wand = null; this.pause = W.pause; was.push('abstoss'); }
        return { vx, vz, vy, was };
      }
    }
    if (this.wand) was.push('wandende'); this.wand = null;
    if (e.sprung && k.boden) { vy = SURF.sprung; was.push('sprung'); }
    return { vx, vz, vy, was };
  }
}
