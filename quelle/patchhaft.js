// Patchs Haftstiefel: laufen an jeder Wand und unter jeder Decke (Justin, 30. Dezember, 16:55 und 18:00). Ohne Grafik; raum = kollision.js.
// Der Körper bleibt aufrecht (ruhiger Horizont), nur seine Lage zur Fläche ändert sich. n: Normale der Fläche, zeigt zu Patch.
export const HAFT = { tempo: 6, sprint: 8, reichweite: 2.4, zug: 15, luft: 0.03, abstoss: 8, hoch: 6.6, bereit: 1.6, sperre: 0.18, max: 16, runter: -0.35, sims: 0.5, druecken: 0.22, mindest: 1.5 };   // sims: so weit steht ein Sims vor, über den er steigt; druecken: s gegen die Wand laufen, dann geht er hoch; mindest: so hoch muss sie dafür sein
// Alles Feste hält. Fahrende Autos, Roboter und lose Dinge nicht
export const haltbar = (b) => !!b && !b.aus && !b.robot && typeof b.ding !== 'number' && !b.auto && b.magnet !== false;

const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
// Normale der Kastenseite, auf der p liegt (auch für gedrehte Kästen)
export function seite(b, p) {
  const s = b.dreh !== undefined, rx = p.x - b.cx, rz = p.z - b.cz;
  const u = s ? rx * b.c + rz * b.s : p.x - (b.x0 + b.x1) / 2, v = s ? -rx * b.s + rz * b.c : p.z - (b.z0 + b.z1) / 2;
  const hu = s ? b.hw : (b.x1 - b.x0) / 2, hv = s ? b.hd : (b.z1 - b.z0) / 2, w = p.y - (b.y0 + b.y1) / 2, hw = (b.y1 - b.y0) / 2;
  const du = Math.abs(hu - Math.abs(u)), dv = Math.abs(hv - Math.abs(v)), dw = Math.abs(hw - Math.abs(w));
  if (dw <= du && dw <= dv) return { x: 0, y: Math.sign(w) || 1, z: 0 };
  const lx = du < dv ? Math.sign(u) || 1 : 0, lz = du < dv ? 0 : Math.sign(v) || 1;
  return s ? { x: lx * b.c - lz * b.s, y: 0, z: lx * b.s + lz * b.c } : { x: lx, y: 0, z: lz };
}

export class Haft {
  constructor() { this.neu(); }
  neu() { this.n = null; this.kasten = null; this.zieht = false; this.bereit = 0; this.sperre = 0; this.zuletzt = null; this.weg = 0; this.zeit = 0; this.e = []; this.vx = this.vy = this.vz = 0; }
  get an() { return !!this.n; }
  get decke() { return !!this.n && this.n.y < -0.5; }
  ereignisse() { const e = this.e; this.e = []; return e; }

  // halbe Ausdehnung des Körpers entlang einer Normalen
  _aus(k, n) { return Math.abs(n.y) > 0.5 ? k.h / 2 : k.r; }
  _strahl(raum, k, d, weit, extra) {
    const y = k.y + k.h / 2, t = raum.strahl(k.x, y, k.z, d.x, d.y, d.z, weit, extra);
    if (!t || !haltbar(t.kasten)) return null;
    const p = { x: k.x + d.x * t.t, y: y + d.y * t.t, z: k.z + d.z * t.t }, n = seite(t.kasten, p);
    return n.y > 0.5 ? null : { t: t.t, kasten: t.kasten, n, p };
  }
  // Nächste Fläche: zuerst in Blickrichtung, dann ringsum und oben
  suche(raum, k, blick, extra = null, weit = HAFT.reichweite) {
    const L = [blick, { x: 0, y: 1, z: 0 }], w0 = Math.atan2(blick.z, blick.x); let best = null, wert = Infinity;
    for (let i = 0; i < 8; i++) L.push({ x: Math.cos(w0 + i * Math.PI / 4), y: 0, z: Math.sin(w0 + i * Math.PI / 4) });
    L.forEach((d, i) => { const s = this._strahl(raum, k, d, weit + (d.y > 0.5 ? k.h / 2 : k.r), extra); if (!s) return; const v = s.t * (i ? 1.4 : 1); if (v < wert) { wert = v; best = s; } });
    return best;
  }
  hafte(k, s) {
    this.n = s.n; this.kasten = s.kasten; this.zieht = true; this.weg = 0; this.zeit = 0; this.bereit = 0; k.boden = false; k.vy = 0;
    this.e.push({ typ: 'haftet', n: s.n, p: s.p });
  }
  los(grund = 'los') { if (!this.n) return; this.zuletzt = this.kasten; this.sperre = HAFT.sperre; this.n = this.kasten = null; this.zieht = false; this.e.push({ typ: 'los', grund }); }
  // Von der Fläche abstoßen; liefert die Geschwindigkeit. blick: waagerecht mitgenommener Schwung
  abstoss(k, blick, vor = 0) {
    const n = this.n, A = HAFT, d = this.decke; let vx = n.x * A.abstoss + this.vx * 0.6, vz = n.z * A.abstoss + this.vz * 0.6;
    const f = d ? 6 : Math.max(0, blick.x * n.x + blick.z * n.z) * 4 + (vor > 0 ? 2 : 0); vx += blick.x * f; vz += blick.z * f;
    const l = Math.hypot(vx, vz), m = Math.min(1, A.max / Math.max(l, 1e-6)); k.vy = d ? -2 : A.hoch; k.boden = false;
    this.los('abstoss'); this.bereit = A.bereit; this.sperre = 0.3;
    return { x: vx * m, z: vz * m };
  }

  // Laufrichtungen auf der Fläche: vorn und rechts. Blick zur Wand heißt vorn = hoch, mit gesenktem Blick runter; Blick die Wand entlang vorn = entlang
  achsen(gier, nick) {
    const n = this.n, c = Math.cos(nick), L = { x: -Math.sin(gier) * c, y: Math.sin(nick), z: -Math.cos(gier) * c }, R = { x: Math.cos(gier), z: -Math.sin(gier) };
    const s = L.x * n.x + L.y * n.y + L.z * n.z; let f;
    if (this.decke) { f = { x: -Math.sin(gier), y: 0, z: -Math.cos(gier) }; return { f, r: { x: R.x, y: 0, z: R.z } }; }
    f = { x: L.x - n.x * s, y: L.y - n.y * s + Math.max(0, -s) * (nick < HAFT.runter ? -1.2 : 1.2), z: L.z - n.z * s };
    let l = Math.hypot(f.x, f.y, f.z); if (l < 0.05) { f = { x: 0, y: 1, z: 0 }; l = 1; } f.x /= l; f.y /= l; f.z /= l;
    const r = { x: f.y * n.z - f.z * n.y, y: f.z * n.x - f.x * n.z, z: f.x * n.y - f.y * n.x };
    if (s > 0.5) { r.x *= -1; r.y *= -1; r.z *= -1; }
    return { f, r };
  }

  // Eine Runde an der Fläche. e: { vor, seit, gier, nick, sprint }. Bewegt k; löst sich selbst, wenn die Fläche endet
  schritt(dt, e, k, raum, extra = null, grenze = null) {
    const A = HAFT; this.zeit += dt; this.nick = e.nick;
    if (!this.kasten || this.kasten.aus) { this.los('weg'); return; }
    const { f, r } = this.achsen(e.gier, e.nick), v = e.sprint ? A.sprint : A.tempo;
    const zx = (f.x * e.vor + r.x * e.seit) * v, zy = (f.y * e.vor + r.y * e.seit) * v, zz = (f.z * e.vor + r.z * e.seit) * v, g = Math.min(1, 26 * dt);
    this.vx += (zx - this.vx) * g; this.vy += (zy - this.vy) * g; this.vz += (zz - this.vz) * g;
    const N = Math.max(1, Math.ceil(dt * 16 / 0.12)), h = dt / N, a = { x: k.x, y: k.y, z: k.z };
    for (let i = 0; i < N && this.n; i++) this._teil(h, k, raum, extra, grenze);
    this.weg += Math.hypot(k.x - a.x, k.y - a.y, k.z - a.z);
    k.vy = this.n ? 0 : k.vy; if (this.n) k.boden = false;
  }
  _schiebe(k, x, y, z, raum, extra, grenze) {
    k.y += y; k.vy = 0; raum.bewege(k, x, z, 1e-5, extra, grenze);
    if (y > 0) { const t = raum.strahl(k.x, k.y + k.h / 2, k.z, 0, 1, 0, k.h / 2, extra); if (t) k.y -= k.h / 2 - t.t; }
  }
  _teil(h, k, raum, extra, grenze) {
    const A = HAFT, n = this.n, vx = this.vx, vy = this.vy, vz = this.vz, v = Math.hypot(vx, vy, vz);
    const vorher = { x: k.x, y: k.y, z: k.z };
    this._schiebe(k, vx * h, vy * h, vz * h, raum, extra, grenze);
    if (k.boden && vy < -0.5 && !this.decke) { this.los('boden'); return; }
    const t = v > 0.5 ? { x: vx / v, y: vy / v, z: vz / v } : null;
    // innere Ecke: eine Fläche genau in Laufrichtung (Wand → Decke, Wand → Wand, mit gesenktem Blick Decke → Wand)
    if (t && !(this.decke && this.nick >= A.runter)) { const s = this._strahl(raum, k, t, this._aus(k, t) + 0.12, extra); if (s && s.n.x * n.x + s.n.y * n.y + s.n.z * n.z < 0.5 && s.n.x * t.x + s.n.y * t.y + s.n.z * t.z < -0.6) { if (this._sims(k, t, n, raum, extra, grenze)) return; this._wechsel(k, s, n); return; } }
    const soll = this._aus(k, n) + A.luft, s = this._strahl(raum, k, { x: -n.x, y: -n.y, z: -n.z }, soll + (this.zieht ? A.reichweite + 0.4 : 0.35), extra);
    if (s && s.n.x * n.x + s.n.y * n.y + s.n.z * n.z > 0.5) {   // Kontakt halten
      this.kasten = s.kasten; this.n = s.n; const d = s.t - soll, m = klemm(d, -A.zug * h, A.zug * h); if (this.zieht && Math.abs(d) < 0.02) this.zieht = false;
      this._schiebe(k, -n.x * m, -n.y * m, -n.z * m, raum, extra, grenze); return;
    }
    if (!t) { this.los('weg'); return; }
    // äußere Ecke: um die Kante herum. Von der Stelle hinter der Kante zurück auf die Nachbarseite schauen
    const q = { x: k.x + t.x * (k.r + 0.25), y: k.y + t.y * (k.h / 2 + 0.25), z: k.z + t.z * (k.r + 0.25), r: k.r, h: k.h }, tief = this._aus(k, n) + 0.3;
    q.x -= n.x * tief; q.y -= n.y * tief; q.z -= n.z * tief;
    const u = this._strahl(raum, q, { x: -t.x, y: -t.y, z: -t.z }, 1.8, extra);
    if (u && u.kasten === this.kasten && u.n.x * t.x + u.n.y * t.y + u.n.z * t.z > 0.6) {
      const w = this._aus(k, u.n) + A.luft, z = { ...k, x: u.p.x + u.n.x * w, y: u.p.y + u.n.y * w - k.h / 2, z: u.p.z + u.n.z * w }, vor = { x: z.x, z: z.z };
      if (z.y < 0) z.y = 0; raum.bewege(z, 0, 0, 1e-5, extra, grenze);
      if (Math.hypot(z.x - vor.x, z.z - vor.z) < 0.15 && raum.kopffrei(z, k.h, extra)) { k.x = z.x; k.y = z.y; k.z = z.z; this._wechsel(k, u, { x: -n.x, y: -n.y, z: -n.z }); return; }
    }
    // oben über die Kante: mit Schwung hinauf, sonst einfach loslassen
    if (t.y > 0.5) { k.vy = 6; this.los('kante'); this.drueber = { x: -n.x * 4, z: -n.z * 4 }; return; }
    k.x = vorher.x; k.z = vorher.z; this.los('kante');
  }
  // Ein schmaler Vorsprung (Sims, Fensterbank, Pfeiler): steht er weniger als HAFT.sims vor, steigt Patch darüber hinweg
  _sims(k, t, n, raum, extra, grenze) {
    if (this.decke) return false; const w = HAFT.sims, y = k.y + k.h / 2, weit = this._aus(k, t) + 0.6;
    if (raum.strahl(k.x, y, k.z, n.x, n.y, n.z, w + k.r, extra) || raum.strahl(k.x + n.x * w, y + n.y * w, k.z + n.z * w, t.x, t.y, t.z, weit, extra)) return false;
    this._schiebe(k, n.x * w, 0, n.z * w, raum, extra, grenze); this._schiebe(k, t.x * 0.1, t.y * 0.1, t.z * 0.1, raum, extra, grenze); this.zieht = true; return true;
  }
  // neue Seite: der Schwung läuft in Richtung w weiter
  _wechsel(k, s, w) {
    const v = Math.hypot(this.vx, this.vy, this.vz), q = s.n, d = w.x * q.x + w.y * q.y + w.z * q.z; this.n = q; this.kasten = s.kasten;
    this.vx = (w.x - q.x * d) * v; this.vy = (w.y - q.y * d) * v; this.vz = (w.z - q.z * d) * v; this.e.push({ typ: 'ecke', n: q, p: s.p });
  }
}
