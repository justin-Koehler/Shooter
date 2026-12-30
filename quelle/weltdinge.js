// Interaktive Karte (Regeln, ohne Grafik; Justin, 30. Dezember, 20:21 bis 20:26: „alle sachen zerstörbar und verschiebbar“).
// Jeder Kasten der Karte, der als Ding gilt, bleibt fest und kostet nichts, bis ihn etwas stark genug trifft. Dann löst er sich: der
// Kasten geht aus, weltdingebild.js schneidet sein Bild aus dem gemeinsamen Netz, physik.js bewegt ihn. Ist sein Leben weg, zerbricht er.
// Kein Held kennt einzelne Dinge: jede Fähigkeit gibt Stoß und Schaden ab, hier entscheiden Stoff und Gewicht.

// Stoffe: dichte (kg je m³ Kasten, die Dinge sind hohl), zaeh (Leben je kg), funken (Farbe der Splitter). Eigene Werte
export const STOFFE = {
  holz: { dichte: 38, zaeh: 1.1, funken: [0.75, 0.5, 0.25] }, metall: { dichte: 85, zaeh: 2.2, funken: [1, 0.75, 0.35] }, kunststoff: { dichte: 28, zaeh: 1.4, funken: [0.6, 0.75, 0.9] },
  stein: { dichte: 110, zaeh: 0.9, funken: [0.8, 0.7, 0.6] }, sack: { dichte: 20, zaeh: 0.8, funken: [0.4, 0.4, 0.45] },
};
// bekannte Arten; alles andere wird nach Größe geschätzt
export const ART = { kiste_stapel: 'holz', obststand: 'holz', zeitungsstand: 'metall', fass_gruppe: 'metall', rohrstapel: 'metall', kiste_holz: 'holz', muellsack_haufen: 'sack', bank: 'holz', briefkasten: 'metall', blumenkuebel: 'stein', fass: 'metall', cafe_tisch: 'holz' };
export const WELT = {
  gross: 2.1, hoch: 3, klein: 0.2, raum: 11,               // größer (halbe Kante, Höhe, m³): kein loses Ding mehr
  kg: [3, 420], leben: [14, 320],
  // bis zu diesem Gewicht löst es sich sofort; Schwereres erst, wenn es das Lebensstück angriff verloren hat
  loest: { schuss: 45, hieb: 130, lauf: 28, knall: 420 }, angriff: 0.35,
  lauf: 4.2,                                              // so schnell (m/s) läuft man Leichtes um
  max: { hoch: 60, mittel: 44, niedrig: 30, kartoffel: 20 },   // so viele sind zugleich lose; das älteste, das weit weg ist, stellt sich zurück
  weit: 45,                                               // weiter weg und zu viele: zurück an seinen Platz
  zurueck: 90,                                            // Zerbrochenes steht nach so vielen Sekunden wieder da, wenn niemand hinsieht
};
const klemm = (x, [a, b]) => Math.max(a, Math.min(b, x));

export class Weltdinge {
  // kaesten: die Kollisionskästen der Karte; erlaubt(b): zusätzliche Prüfung
  constructor(kaesten, erlaubt = () => true) {
    this.liste = []; this.lose = []; this.e = []; this.gitter = new Map(); this.max = WELT.max.hoch;
    for (const b of kaesten) {
      if (!b.ding || typeof b.ding === 'number' || b.bruch !== undefined || b.aus || b.rand || b.unter || b.haus || b.tritt || b.gitter) continue;
      const schief = b.dreh !== undefined, hw = schief ? b.hw : (b.x1 - b.x0) / 2, hd = schief ? b.hd : (b.z1 - b.z0) / 2, h = b.y1 - b.y0;
      if (Math.max(hw, hd) > WELT.gross || h > WELT.hoch || h < WELT.klein || hw * hd * h * 4 > WELT.raum || !erlaubt(b)) continue;
      const vol = hw * hd * h * 4, stoff = ART[b.was] || (b.stahl ? 'metall' : vol > 2.5 ? 'metall' : 'holz'), S = STOFFE[stoff], masse = klemm(vol * S.dichte, WELT.kg), leben = klemm(masse * S.zaeh, WELT.leben);
      const o = { id: this.liste.length, b, x: schief ? b.cx : (b.x0 + b.x1) / 2, z: schief ? b.cz : (b.z0 + b.z1) / 2, y0: b.y0, y1: b.y1, hw, hd, a: schief ? -b.dreh : 0, stoff, masse, max: leben, leben, zustand: 'fest', uhr: 0, k: null };
      b.wd = o.id; this.liste.push(o);
      const key = this._key(o.x, o.z); let L = this.gitter.get(key); if (!L) this.gitter.set(key, L = []); L.push(o);
    }
  }
  _key(x, z) { return Math.floor(x / 8) * 4096 + Math.floor(z / 8); }
  // feste Dinge im Umkreis r (bis zum Rand gemessen); r höchstens 8 je Zelle, größer geht auch
  nah(x, z, r, fn) {
    const n = Math.ceil((r + 3) / 8), ix = Math.floor(x / 8), iz = Math.floor(z / 8);
    for (let i = ix - n; i <= ix + n; i++) for (let j = iz - n; j <= iz + n; j++) for (const o of this.gitter.get(i * 4096 + j) || []) {
      if (o.zustand !== 'fest') continue; const dx = o.x - x, dz = o.z - z, l = Math.hypot(dx, dz), c = Math.cos(o.a), s = Math.sin(o.a), u = Math.max(0, Math.abs(dx * c - dz * s) - o.hw), v = Math.max(0, Math.abs(dx * s + dz * c) - o.hd), w = Math.hypot(u, v); if (w <= r) fn(o, w, dx / (l || 1), dz / (l || 1));
    }
  }
  // quelle: 'schuss' | 'hieb' | 'knall' | 'lauf'; d: Richtung; tempo: Stoß in m/s für 20 kg; p: Trefferpunkt
  treffe(o, schaden, quelle, d, tempo = 4, p = null) {
    if (typeof o === 'number') o = this.liste[o]; if (!o || o.zustand === 'weg') return false;
    o.leben -= schaden; const f = Math.min(1.4, Math.sqrt(20 / o.masse)) * tempo;
    if (o.leben <= 0) { this._brich(o, d, f); return true; }
    if (o.zustand === 'fest') { if (o.masse > WELT.loest[quelle] && o.leben > o.max * (1 - WELT.angriff)) { this.e.push({ typ: 'wackelt', o, d, p }); return true; } this._loese(o, d, f, p, quelle); }
    return true;
  }
  _loese(o, d, tempo, p, quelle) {
    if (this.lose.length >= this.max) this._platz(); o.zustand = 'lose'; o.uhr = 0; o.b.aus = true; this.lose.push(o); this.e.push({ typ: 'los', o, d, tempo, p, quelle });
  }
  _brich(o, d, tempo) { const war = o.zustand; o.zustand = 'weg'; o.leben = 0; o.uhr = WELT.zurueck; o.b.aus = true; this.lose = this.lose.filter((q) => q !== o); this.e.push({ typ: 'bruch', o, war, d, tempo }); }
  // zu viele: das älteste, das weit weg liegt, sonst das älteste überhaupt
  _platz() { const H = this.held, o = (H && this.lose.find((q) => Math.hypot((q.k ? q.k.x : q.x) - H.x, (q.k ? q.k.z : q.z) - H.z) > WELT.weit)) || this.lose[0]; if (o) this.heil(o); }
  heil(o) { const war = o.zustand; if (war === 'fest') return; o.zustand = 'fest'; o.leben = o.max; o.b.aus = false; this.lose = this.lose.filter((q) => q !== o); this.e.push({ typ: 'heil', o, war }); }
  neu() { for (const o of this.liste) if (o.zustand !== 'fest') this.heil(o); else o.leben = o.max; }

  hieb(x, y, z, gier, reichweite, schaden) {
    const fx = -Math.sin(gier), fz = -Math.cos(gier), aus = [];
    this.nah(x, z, reichweite + 0.2, (o, w, dx, dz) => { if (o.y0 < y + 2 && o.y1 > y && (w < 0.4 || dx * fx + dz * fz > 0.45)) aus.push(o); });
    for (const o of aus) this.treffe(o, schaden, 'hieb', { x: fx, y: 0.25, z: fz }, 6.5); return aus;
  }
  knall(x, y, z, radius, schaden, tempo = 9) {
    const L = []; this.nah(x, z, radius, (o, w, dx, dz) => { if (o.y0 < y + radius && o.y1 > y - radius) L.push([o, 1 - 0.7 * w / radius, dx, dz]); });
    for (const [o, f, dx, dz] of L) this.treffe(o, schaden * f, 'knall', { x: dx, y: 0.55, z: dz }, tempo * f); return L.length;
  }
  // held: { x, y, z, r }, vx, vz: sein Tempo; wucht: vielfaches Gewicht (Ballast im Lauf)
  lauf(held, vx, vz, wucht = 1) {
    const v = Math.hypot(vx, vz); if (v < WELT.lauf) return 0; const L = [];
    this.nah(held.x + vx / v * 0.25, held.z + vz / v * 0.25, (held.r || 0.4) + 0.12, (o, w, dx, dz) => { if (o.masse <= WELT.loest.lauf * wucht && o.y0 < held.y + 1.4 && o.y1 > held.y + 0.15 && (dx * vx + dz * vz) / v > 0.25) L.push(o); });
    for (const o of L) this.treffe(o, wucht > 1 ? v * wucht : 0, 'lauf', { x: vx / v, y: 0.2, z: vz / v }, v * 0.55 * Math.min(2, wucht)); return L.length;
  }
  // held: Ort des Spielers; sieht(x, z): liegt der Ort im Blick?
  schritt(dt, held, sieht = () => false) {
    this.held = held;
    for (const o of this.liste) if (o.zustand === 'weg' && (o.uhr -= dt) <= 0) { if (!held || (Math.hypot(o.x - held.x, o.z - held.z) > 14 && !sieht(o.x, o.z))) this.heil(o); else o.uhr = 4; }
    const e = this.e; this.e = []; return e;
  }
}
