// Gamepad (Standardbelegung): einmal je Bild aus Eingabe.lesen. Greift nur ein, solange das Pad benutzt wird.
export const PAD = { totzone: 0.15, kurve: 1.8, gier: 3.2, nick: 2.2 };   // gier/nick: Bogenmaß je Sekunde bei Vollausschlag

// Runde Totzone: darunter nichts, danach wieder ab 0 bis 1
export function totzone(x, y, t = PAD.totzone) {
  const l = Math.hypot(x, y);
  if (l <= t) return [0, 0];
  const f = Math.min(1, (l - t) / (1 - t)) / l;
  return [x * f, y * f];
}
// Ansprechkurve für den Blick: fein in der Mitte, voll am Rand
export function kurve(x, y, hoch = PAD.kurve) {
  const l = Math.hypot(x, y);
  if (!l) return [0, 0];
  const f = Math.min(1, l) ** hoch / l;
  return [x * f, y * f];
}

// Knopfnummer → einmaliger Druck (A, B, X, Y, LB, RB, LT, Start, Steuerkreuz rechts)
const DRUCK = { 0: 'sprung', 1: 'umschalt', 2: 'nachladen', 3: 'nahkampf', 4: 'super', 5: 'kraft', 6: 'rechts', 9: 'pause', 15: 'schau' };

export class Controller {
  constructor() { this.alt = []; this.lief = false; this.uhr = 0; }
  lesen(e) {
    const jetzt = performance.now(), dt = Math.min(0.05, (jetzt - this.uhr) / 1000); this.uhr = jetzt;
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const p = Array.from(pads || []).find((g) => g && g.connected && g.mapping === 'standard');
    const an = (i) => !!(p && p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.35));
    for (let i = 0; i < 16; i++) {
      const neu = an(i), war = !!this.alt[i];
      if (neu === war) continue;
      this.alt[i] = neu;
      if (!e.aktiv && neu && i !== 9) continue;   // im Menü zählt nur Start
      if (neu && DRUCK[i]) e._druck(DRUCK[i]);
      if (i === 7) e.feuer = neu;
      else if (i === 6) e.zweit = neu;
      else if (i === 0) e.padHoch = neu;
      else if (i === 3) e.padHieb = neu;
      if (DRUCK[i] === 'umschalt' || DRUCK[i] === 'ausweichen') e.padWeg = neu;
    }
    if (!p) return;
    if (an(10)) e.rennen = true;   // linker Stick gedrückt: rennen
    else if (this.alt.rennt) e.rennen = false;
    this.alt.rennt = an(10);
    const [lx, ly] = totzone(p.axes[0] || 0, p.axes[1] || 0);
    if (lx || ly) { e.seit = lx; e.vor = -ly; this.lief = true; }
    else if (this.lief) { e.seit = e.vor = 0; this.lief = false; }
    if (!e.aktiv) return;
    const [rx, ry] = kurve(...totzone(p.axes[2] || 0, p.axes[3] || 0)), f = dt * e.empf * e.zoomF;
    e.bx += rx * PAD.gier * f; e.by += ry * PAD.nick * f;
  }
}
