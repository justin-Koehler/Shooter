// Werte-Editor des Entwicklermodus, reine Regeln ohne Oberfläche: findet alle Zahlen in den Wertetabellen des Spiels, ändert sie
// im laufenden Spiel, merkt sich den Ausgangswert und liefert, was geändert ist.
// tabellen: { Name: Objekt } – die Objekte sind die, mit denen das Spiel rechnet (FUNKE, AXT, spieler …)
export class Werte {
  constructor(tabellen, gespeichert = {}) {
    this.t = tabellen; this.basis = new Map(); this.neu = new Map();
    for (const p of this.pfade()) this.basis.set(p, this.lies(p));
    for (const [p, v] of Object.entries(gespeichert || {})) if (this.basis.has(p) && Number.isFinite(v)) this.setze(p, v);   // Pfade, die es nicht mehr gibt, fallen weg
  }
  pfade() {
    const aus = [], geh = (o, p) => { for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isFinite(v)) aus.push(p + '.' + k); else if (v && typeof v === 'object') geh(v, p + '.' + k); } };
    for (const [n, o] of Object.entries(this.t)) geh(o, n);
    return aus;
  }
  _ort(p) { const t = p.split('.'), k = t.pop(); return [t.reduce((o, n) => o && o[n], this.t), k]; }
  lies(p) { const [o, k] = this._ort(p); return o ? o[k] : undefined; }
  setze(p, v) {
    if (!this.basis.has(p) || !Number.isFinite(v)) return;
    if (!this.neu.has(p)) this.basis.set(p, this.lies(p));   // der Ausgangswert ist, was im Spiel gerade gilt (Heldenwechsel, Werkstatt)
    if (v === this.basis.get(p)) this.neu.delete(p); else this.neu.set(p, v);
    const [o, k] = this._ort(p); if (o) o[k] = v;
  }
  // Jedes Bild: Heldenwechsel, Werkstatt und Infinity-Karten schreiben ihre eigenen Werte, ein verstellter Regler gewinnt.
  // Was das Spiel geschrieben hat, ist der neue Ausgangswert für "zurück".
  anwenden() { for (const [p, v] of this.neu) { const [o, k] = this._ort(p); if (o && o[k] !== v) { this.basis.set(p, o[k]); o[k] = v; } } }
  // Vor dem Start eines Modus: echte Werte zeigen, damit Plaza und Infinity sich nicht einen verstellten als ihren merken
  loesen() { for (const p of this.neu.keys()) { const [o, k] = this._ort(p); if (o) o[k] = this.basis.get(p); } }
  zurueck(p) { if (p) this.setze(p, this.basis.get(p)); else for (const q of [...this.neu.keys()]) this.setze(q, this.basis.get(q)); }
  speicher() { return Object.fromEntries(this.neu); }
  // zum Weitergeben: "Funke.rutschen.tempo: 14 → 16"
  text() { return [...this.neu].map(([p, v]) => `${p}: ${this.basis.get(p)} → ${v}`).join('\n'); }
}

// Regler passend zum Ausgangswert: null bis zum Dreifachen, in runden Schritten
export function bereich(v) {
  const a = Math.abs(v) || 1, stufe = 10 ** Math.floor(Math.log10(a)), schritt = stufe / (a / stufe < 2 ? 50 : 20), max = Math.ceil(a * 3 / schritt) * schritt;
  const rund = (x) => +x.toPrecision(6);
  return { min: v < 0 ? rund(-max) : 0, max: v < 0 ? 0 : rund(max), schritt: rund(schritt) };
}

// Framezeiten der letzten n Bilder in ms
export class Framezeiten {
  constructor(n = 180) { this.n = n; this.l = []; }
  dazu(ms) { this.l.push(ms); if (this.l.length > this.n) this.l.shift(); }
  stand() {
    if (!this.l.length) return { fps: 0, mittel: 0, schlimm: 0, max: 0 };
    const s = [...this.l].sort((a, b) => a - b), mittel = s.reduce((a, b) => a + b, 0) / s.length;
    return { fps: 1000 / mittel, mittel, schlimm: s[Math.min(s.length - 1, Math.floor(s.length * 0.99))], max: s[s.length - 1] };   // schlimm: 99 von 100 Bildern sind schneller
  }
}
