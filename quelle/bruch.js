// Zerstörbare Umgebung (Regeln, ohne Grafik; Justin, 30. Dezember): Hydrant, Schaufenster, Türen, Marktstand, Automat …
// Jedes Ding hat drei Zustände: 0 heil, 1 beschädigt, 2 zerbrochen; Türen zeigen dazwischen mehr Bilder (bilder). Die Bruchstücke sind
// vorbereitet (bruchformen.js), hier steht nur, was wann bricht und was daraus folgt. Wo etwas steht, sagt bruchplan.js; Bild: bruchbild.js.
// Kettenreaktionen entstehen aus Eigenschaften, nicht aus einzelnen Fällen (ARTEN):
// brennbar steht für alle Dinge der Stadt in einer Tabelle (EIGEN in umwelt.js), dort auch leitfähig, faltbar, bemalbar …
//   brennbar  Hitze zündet es an, Feuer springt auf Brennbares daneben über, Wasser und Löschpulver löschen es
//   strom     hängt am nächsten Stromkasten; abgerissene Kabel setzen jede Pfütze unter Strom, die sie berührt (auch später)
//   druck     Hydrant und Feuerlöscher schießen los; Hitze im Wasser wird Dampf, darin sehen Roboter nichts
//   lose      Tonnen, Kisten, Bruchstücke, umfallende Laternen und geworfene Roboter zerbrechen, was sie treffen
import { schraegerKasten } from './kollision.js';
import { hat, amAuto, UMWELT } from './umwelt.js';

// leben; f: wie stark jede Quelle wirkt (fehlt = 1); ab: Rest des Lebens, bei dem man den Schaden sieht; bleibt: der Kasten steht nach dem
// Bruch noch; bilder: Reste, bei denen das nächste Bild kommt (Türen: 5 Bilder); stoffe: woraus es besteht (Splitter in bruchbild.js)
export const ARTEN = {
  hydrant: { leben: 70, ab: 0.55, druck: true, stoffe: ['metall'] },
  marktstand: { leben: 60, ab: 0.6, stoffe: ['holz', 'stoff'] },
  automat: { leben: 110, ab: 0.6, bleibt: true, strom: true, stoffe: ['kunststoff', 'elektro'] },
  loescher: { leben: 26, ab: 0.7, druck: true, stoffe: ['metall'] },
  stromkasten: { leben: 90, ab: 0.6, bleibt: true, strom: true, stoffe: ['metall', 'elektro'] },
  laterne: { leben: 150, ab: 0.6, f: { schuss: 0.6 }, strom: true, stoffe: ['metall', 'glas'] },
  holztuer: { leben: 130, bilder: [0.86, 0.55, 0.25], f: { schuss: 0.6, axt: 0.75 }, stoffe: ['holz'] },
  schaufenster: { leben: 34, ab: 0.9, stoffe: ['glas'] },
  metalltuer: { schmilzt: 100, bilder: [0.92, 0.6, 0.25], stoffe: ['metall'] },
  lager: { fest: true },
};
for (const art in ARTEN) ARTEN[art].brennbar = hat(art, 'brennbar');
export const BRUCH = {
  // r0 → r: die Pfütze wächst; voll: so lange voller Druck, danach fällt er bis zum Ende auf rest; nass: so lange trocknet sie
  wasser: { r0: 0.8, r: 3.6, waechst: 5, dauer: 25, voll: 7, rest: 0.35, nass: 12, hoch: 0.95, schub: 10.5, max: 4, wurf: 9, schaden: 45 },
  dampf: { r: 4.2, dauer: 6, jeHitze: 2 }, pulver: { r: 4.2, dauer: 13 }, spur: { r: 2.2, dauer: 9 }, wolkenMax: 12,
  strom: { r: 24, dauer: 20, schlag: 6, starr: 1.2, nass: 3.5, kabel: 15, reicht: 2, takt: 1.2, schaden: 18 },
  feuer: { dauer: 9, schaden: 11, sprung: 1.6, weit: 2.3, max: 5, roboter: 1.1 },
  kuehlen: 6,                       // so viele Glutstufen nimmt das Wasser je Sekunde
  hitze: { schaden: 0.25, axt: 70, schuss: 2.6, schussAb: 5, haelt: 1.5, kuehlt: 8 },   // Schmelzpunkte; schuss zählt erst ab Glutstufe schussAb
  mast: { flackert: 0.3, fall: 0.7, lang: 4.6, breit: 0.9, schaden: 90, starr: 1.6, klemmt: 3.2, ding: 160 },   // klemmt: so lange hält er einen Großen fest
  loescher: { flug: 1.5, tempo: 8, schub: 2.4 },
  roboTuer: 0.55,                   // so lange hält eine Holztür einen Roboter auf
  geschoss: { ab: 7, max: 80, faktor: 1.6 },
  scheibe: 5.5,                     // so schnell muss ein geworfener Roboter sein, um durch eine Scheibe zu fliegen
  obst: { rutscht: 0.8, heilt: 4 }, gratis: 30,   // gratis: Pause, bis der richtige Schlag wieder eine Dose bringt
  kette: { dinge: 3, fenster: 6 },
  kugeln: 8,                        // Kugelleuchten so nah am Stromkasten zerspringen
  alarm: { nah: 2.9, dauer: 9 },    // Autos: so nah an der Mitte zählt ein Einschlag
};
// FIZZY!: Sorte, Wirkung (bruchspiel.js), wie oft
export const FIZZY = [
  { id: 'original', name: 'FIZZY ORIGINAL', text: '+25 health', farbe: '#e0333f', band: '#ffd9d2', oft: 32 },
  { id: 'lime', name: 'FIZZY LIME', text: '10 % faster for 8 s', farbe: '#7ac52e', band: '#f1ffd0', oft: 22, dauer: 8, tempo: 1.1 },
  { id: 'berry', name: 'FIZZY BERRY', text: '+30 shield', farbe: '#7a3fc4', band: '#ecd2ff', oft: 22 },
  { id: 'zero', name: 'FIZZY ZERO', text: 'Cooldowns 15 % faster for 10 s', farbe: '#252b3a', band: '#8fe6ff', oft: 20, dauer: 10, abkling: 0.15 },
  { id: 'gold', name: 'FIZZY GOLD', text: 'Everything at once', farbe: '#f2b21d', band: '#fff3b0', oft: 4 },
];
export const STIL = { tonne: 'TRASH DAY', fenster: 'WINDOW SHOPPING', hydrant: 'HIGH PRESSURE', laterne: 'LIGHTS OUT', strom: 'SHORT CIRCUIT', automat: 'REFRESHING', kette: 'CHAIN REACTION' };
const gross = (g) => !!(g.boss || g.a.schwer || g.a.r > 0.65);

export class Bruch {
  // plan: [{ art, x, y, z, a, w, d, h, licht? }] aus bruchplan.js. a = Drehung um die Hochachse (rotation.y), x/z = Mitte, y = Boden
  // autos: [{ x, z, a }], kugeln: [{ x, y, z }] (Leuchten der Karte, die am Netz hängen)
  constructor(plan, { autos = [], kugeln = [] } = {}) {
    this.autos = autos.map((q) => ({ ...q, alarm: 0, strom: false })); this.kugeln = kugeln.map((q, i) => ({ ...q, i, aus: 0, hin: false }));
    this.liste = plan.map((p, id) => {
      const A = ARTEN[p.art], o = { ...p, id, A, leben: 0, schmelz: 0, stufe: 0 };
      const box = (dx, dz, w, d, y0, y1, extra) => schraegerKasten(p.x + dx * Math.cos(p.a) + dz * Math.sin(p.a), p.z - dx * Math.sin(p.a) + dz * Math.cos(p.a), w, d, -p.a, y0, y1, { prall: false, ...extra });
      if (p.art === 'lager') {   // Blechwände um einen Raum, vorn die Öffnung für die Metalltür
        const W = p.w / 2, D = p.d / 2, t = 0.12, T = 0.85, s = (dx, dz, w, d, y0 = p.y, y1 = p.y + p.h) => box(dx, dz, w, d, y0, y1, { prall: true, stahl: true, art: 'stahl' });
        o.kaesten = [s(-W + t / 2, 0, t, p.d), s(W - t / 2, 0, t, p.d), s(0, -D + t / 2, p.w, t), s(-(W + T) / 2, D - t / 2, W - T, t), s((W + T) / 2, D - t / 2, W - T, t), s(0, D - t / 2, T * 2, t, p.y + 2.4), s(0, 0, p.w, p.d, p.y + p.h - 0.12)];
      } else o.kaesten = [box(0, 0, p.art === 'laterne' ? 0.28 : p.w, p.art === 'laterne' ? 0.28 : Math.max(p.d, 0.12), p.y, p.y + p.h, { bruch: id, glas: p.art === 'schaufenster', ...(p.art === 'metalltuer' ? { prall: true, art: 'stahl', stahl: true } : {}) })];
      return o;
    });
    this.axtHitze = () => 0; this.gewehrHitze = null; this.e = []; this.neu();
  }
  // alles wieder heil (neuer Durchlauf)
  neu() {
    for (const o of this.liste) { o.leben = o.A.leben || 1; o.schmelz = 0; o.warm = 0; o.stufe = 0; o.uhr = 0; o.dunkel = 0; o.bild = 0; o.brand = 0; o.sprung = 0; o.gratis = 0; for (const b of o.kaesten) b.aus = false; }
    for (const q of this.autos) { q.alarm = 0; q.strom = false; } for (const q of this.kugeln) { q.aus = 0; q.hin = false; }
    this.wasser = []; this.wolken = []; this.masten = []; this.kabel = []; this.fluege = []; this.abgabe = 0; this.schlag = null; this.kette = { t: 0, n: new Set() }; this.takt = 0; this.e = [{ typ: 'neu' }];
  }
  get kaesten() { return this.liste.flatMap((o) => o.kaesten); }
  // was auch zerbrochen stehen bleibt: für die Physik der losen Dinge
  get feste() { return this.liste.filter((o) => o.A.bleibt || o.A.fest).flatMap((o) => o.kaesten); }

  // Ein Treffer. quelle: 'schuss' | 'axt' | 'knall' | 'robot' | 'hitze'; d: Richtung (Länge 1); hitze: Schmelzpunkte. true, wenn er wirkt
  treffe(id, schaden, quelle = 'schuss', d = null, hitze = 0) {
    const o = this.liste[id];
    if (!o || o.stufe === 2 || o.A.fest) return false;
    let rest;
    if (o.A.schmilzt) {
      if (hitze <= 0) { this.e.push({ typ: 'zuKalt', o, quelle }); return false; }
      o.schmelz = Math.min(o.A.schmilzt, o.schmelz + hitze); o.warm = BRUCH.hitze.haelt; rest = 1 - o.schmelz / o.A.schmilzt;
    } else { o.leben -= schaden * ((o.A.f && o.A.f[quelle]) ?? 1); rest = o.leben / o.A.leben; }
    this._setze(o, rest <= 1e-6 ? 0 : rest, d || { x: Math.sin(o.a), y: 0, z: Math.cos(o.a) }, quelle);
    if (o.A.brennbar && (hitze > 0 || quelle === 'hitze')) this.zuende(o);
    return true;
  }
  // Rest des Lebens → Bild und Zustand
  _setze(o, rest, d, quelle) {
    const B = o.A.bilder, alt = o.stufe, balt = o.bild, letzt = B ? B.length + 1 : 2;
    o.bild = rest <= 0 ? letzt : B ? B.filter((b) => rest <= b).length : rest <= o.A.ab ? 1 : 0; o.stufe = o.bild === letzt ? 2 : o.bild ? 1 : 0;
    if (o.bild === balt) return;
    this.e.push({ typ: 'bild', o, alt: balt, neu: o.bild, ganz: o.stufe === 2, d: { x: d.x, y: d.y || 0, z: d.z }, quelle });
    if (o.stufe !== alt) this._stufe(o, alt, d, quelle);
  }
  // ein Gewehrschuss: ein heißes Gewehr schmilzt mit; p: wo er sitzt (Loch, Riss, Delle)
  schuss(id, schaden, d, p = null) {
    const o = this.liste[id]; if (p && o && o.stufe < 2) this.e.push({ typ: 'spur', art: 'schuss', o, x: p.x, y: p.y, z: p.z });
    const g = this.gewehrHitze ? this.gewehrHitze() : 0; return this.treffe(id, schaden, 'schuss', d, o && o.A.schmilzt && g >= BRUCH.hitze.schussAb ? BRUCH.hitze.schuss * g / 5 : 0);
  }
  zuende(o) { if (!o.A.brennbar || o.brand > 0 || this.liste.filter((q) => q.brand > 0).length >= BRUCH.feuer.max || this.imWasser(o.x, o.z)) return false; o.brand = BRUCH.feuer.dauer; o.sprung = BRUCH.feuer.sprung; this.e.push({ typ: 'feuer', o, an: true }); return true; }
  loesche(o) { if (o.brand > 0) { o.brand = 0; this.e.push({ typ: 'feuer', o, an: false }); } }
  // Kettenreaktion: Umweltdinge, die sich gegenseitig auslösen. Ab drei verschiedenen gibt es Stil
  _glied(...was) { const K = this.kette; if (K.t <= 0) K.n.clear(); K.t = BRUCH.kette.fenster; for (const w of was) K.n.add(w); if (K.n.size >= BRUCH.kette.dinge) { K.n.clear(); K.t = 0; this._stil('kette'); } }
  _stil(art, g = null) { this.e.push({ typ: 'stil', art, g }); }
  _schade(u, g, w, d, art) { const lebt = g.leben > 0; u.schade(g, w, d); if (lebt && g.leben <= 0 && art) this._stil(art, g); }
  _wirf(u, g, x, y, z) { if (u.wirf) u.wirf(g, x, y, z); }
  _stufe(o, alt, d, quelle) {
    this.e.push({ typ: 'bruch', o, alt, neu: o.stufe, d: { x: d.x, y: d.y || 0, z: d.z }, quelle });
    if (o.stufe !== 2) return;
    if (!o.A.bleibt) for (const b of o.kaesten) b.aus = true;
    const B = BRUCH, l = Math.hypot(d.x, d.z) || 1;
    if (o.brand > 0) o.brand = Math.min(o.brand, 4);
    if (o.art === 'hydrant') this.pfuetze(o.x, o.y, o.z, o.id, 0);
    else if (o.art === 'loescher') { this.wolke('pulver', o.x + d.x / l * 1.6, o.y + 1, o.z + d.z / l * 1.6); this.fluege.push({ o, x: o.x, y: o.y + 0.7, z: o.z, a: Math.atan2(d.z, d.x) + 0.6, t: B.loescher.flug, uhr: 0.2 }); this.stossweg = { x: o.x, z: o.z }; }
    else if (o.art === 'stromkasten') {
      this.e.push({ typ: 'strom', x: o.x, y: o.y + 0.8, z: o.z, r: B.strom.r });
      for (const q of this.liste) if (q !== o && q.A.strom && q.stufe < 2 && Math.hypot(q.x - o.x, q.z - o.z) < B.strom.r) { q.dunkel = B.strom.dauer; this.e.push({ typ: 'licht', o: q, an: false }); }
      for (const q of this.kugeln) { const l = Math.hypot(q.x - o.x, q.z - o.z); if (q.hin || l > B.strom.r) continue; q.aus = B.strom.dauer; q.hin = l < B.kugeln; this.e.push({ typ: 'kugel', q, an: false }); }
      this.schlag = { x: o.x, z: o.z }; this._kabel(o, o.x + Math.sin(o.a) * 0.5, o.z + Math.cos(o.a) * 0.5);
    } else if (o.art === 'laterne') { this.masten.push({ o, t: B.mast.flackert + B.mast.fall, dx: d.x / l, dz: d.z / l }); if (!(o.dunkel > 0)) this._kabel(o, o.x, o.z); this.e.push({ typ: 'licht', o, an: false }); }
  }
  // Wasser auf der Straße. alter 0: voller Druck (Hydrant), sonst nur die Lache, die danach trocknet (Chalks Wal)
  pfuetze(x, y, z, id = -1, alter = BRUCH.wasser.dauer) { const W = BRUCH.wasser; if (this.wasser.length >= W.max) this.wasser.shift(); const w = { x, y, z, r: alter ? W.r : W.r0, alter, druck: alter ? 0 : 1, id, strom: false }; this.wasser.push(w); return w; }
  // Ori faltet Zerbrochenes wieder zusammen: heil, aber dünn wie Papier. Der Hydrant hört auf zu sprudeln, die Laterne leuchtet
  flicke(id) {
    const o = this.liste[id]; if (!o || o.stufe !== 2 || o.A.fest || o.A.schmilzt) return false;
    const alt = o.bild; o.leben = o.A.leben * 0.5; o.stufe = 0; o.bild = 0; o.brand = 0; o.dunkel = 0; for (const b of o.kaesten) b.aus = false; this.masten = this.masten.filter((m) => m.o !== o); this.kabel = this.kabel.filter((q) => q.o !== o);
    for (const w of this.wasser) if (w.id === id && w.druck > 0) { w.druck = 0; w.alter = Math.max(w.alter, BRUCH.wasser.dauer); this.e.push({ typ: 'trocken', w }); }
    this.e.push({ typ: 'bild', o, alt, neu: 0, ganz: false, d: { x: 0, y: 0, z: 0 }, quelle: 'falten' }, { typ: 'bruch', o, alt: 2, neu: 0, d: { x: 0, y: 0, z: 0 }, quelle: 'falten' }); if (o.art === 'laterne') this.e.push({ typ: 'licht', o, an: true }); return true;
  }
  _kabel(o, x, z) { this.kabel.push({ o, x, z, y: o.y + 0.6, t: BRUCH.strom.kabel }); if (this.kabel.length > 6) this.kabel.shift(); }
  wolke(art, x, y, z) { const W = BRUCH[art]; if (this.wolken.length >= BRUCH.wolkenMax) this.wolken.shift(); const w = { art, x, y, z, r: W.r, t: W.dauer, schon: new Set() }; this.wolken.push(w); this.e.push({ typ: 'wolke', w }); return w; }
  imWasser(x, z, plus = 0) { return this.wasser.find((w) => Math.hypot(x - w.x, z - w.z) < w.r + plus) || null; }
  // Verdeckt eine Wolke die Linie zwischen zwei Punkten?
  verdeckt(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1;
    for (const w of this.wolken) {
      if (w.t < 0.8) continue;
      const u = Math.max(0, Math.min(1, ((w.x - ax) * dx + (w.y - ay) * dy + (w.z - az) * dz) / l2));
      if (Math.hypot(ax + dx * u - w.x, ay + dy * u - w.y, az + dz * u - w.z) < w.r * 0.75) return true;
    }
    return false;
  }

  _nah(o, x, y, z) {   // nächster Punkt des Dings: Abstand und Richtung dorthin
    const b = o.kaesten[0], rx = x - b.cx, rz = z - b.cz, u = Math.max(-b.hw, Math.min(b.hw, rx * b.c + rz * b.s)), v = Math.max(-b.hd, Math.min(b.hd, -rx * b.s + rz * b.c));
    const px = b.cx + u * b.c - v * b.s - x, pz = b.cz + u * b.s + v * b.c - z, py = Math.max(b.y0, Math.min(b.y1, y)) - y, l = Math.hypot(px, py, pz);
    return { l, x: px / (l || 1), y: py / (l || 1), z: pz / (l || 1) };
  }
  _alle(fn) { for (const o of this.liste) if (o.stufe < 2 && !o.A.fest) fn(o); }
  // Hieb vor dem Helden; glut 0..1: Hitze der Axt. Liefert die getroffenen Dinge
  hieb(x, y, z, gier, reichweite, schaden, glut = 0) {
    const fx = -Math.sin(gier), fz = -Math.cos(gier), aus = [], ziele = [];
    this._alle((o) => {
      const n = this._nah(o, x, y + 1.1, z); if (n.l >= reichweite + 0.3 || (n.l >= 0.5 && n.x * fx + n.z * fz <= 0.45)) return;
      ziele.push({ o, n, mitte: n.x * fx + n.z * fz });
    });
    if (schaden < 110 && ziele.length > 1) { ziele.sort((a, b) => b.mitte - a.mitte); ziele.length = 1; }   // a light blow hits what the axe points at, a charged one the whole arc
    for (const { o, n } of ziele) {
      // das Geheimnis der Automaten: ein leichter Schlag auf die rechte Seite gibt eine Dose, ohne Schaden
      if (o.art === 'automat' && o.stufe === 0 && !(o.gratis > 0) && schaden < 110 && (x - o.x) * Math.cos(o.a) - (z - o.z) * Math.sin(o.a) > o.w * 0.5 + 0.1) { o.gratis = BRUCH.gratis; this.e.push({ typ: 'gratis', o }); aus.push(o); continue; }
      this.e.push({ typ: 'spur', art: 'axt', o, x: x + n.x * n.l, y: y + 1.1 + n.y * n.l, z: z + n.z * n.l });
      if (this.treffe(o.id, schaden, 'axt', { x: fx, y: 0, z: fz }, glut * BRUCH.hitze.axt)) aus.push(o);
    }
    return aus;
  }
  // Rundschlag mit der Axt
  rundum(x, y, z, r, schaden, glut = 0) { let n = 0; this._alle((o) => { const w = this._nah(o, x, y + 1, z); if (w.l < r && this.treffe(o.id, schaden, 'axt', w, glut * BRUCH.hitze.axt)) n++; }); return n; }
  // im Powerslide durch die Scheibe
  durch(x, y, z, d) { let n = 0; this._alle((o) => { if (o.art === 'schaufenster' && this._nah(o, x, y + 0.9, z).l < 0.95 && this.treffe(o.id, 999, 'sprung', d)) n++; }); return n; }
  // Kegel aus Feuer (Entlüften, Weißglut): o Ursprung, d Richtung
  kegel(o, d, reichweite, winkel, schaden) {
    const c = Math.cos(winkel); let n = 0;
    this._alle((q) => { const w = this._nah(q, o.x, o.y, o.z); if (w.l < reichweite && (w.l < 0.8 || w.x * d.x + w.y * d.y + w.z * d.z > c) && this.treffe(q.id, schaden, 'hitze', d, schaden * BRUCH.hitze.schaden)) n++; });
    for (const w of this.wasser) { const dx = w.x - o.x, dz = w.z - o.z, l = Math.hypot(dx, dz); if (l < reichweite && (l < w.r || (dx * d.x + dz * d.z) / l > c)) this._verdampfe(w, schaden / 100); }
    return n;
  }
  // Ein Schuss oder ein Schlag trifft etwas Festes: steht dort ein Auto, geht die Alarmanlage an
  beruehrt(x, y, z, weit = 0) { if (y > 2.2) return 0; let n = 0; for (const q of this.autos) if (!q.weg && !(q.alarm > 0) && Math.hypot(q.x - x, q.z - z) < BRUCH.alarm.nah + weit) { q.alarm = BRUCH.alarm.dauer; n++; this.e.push({ typ: 'alarm', q }); } return n; }
  // Druckwelle; heiss: eine Explosion lässt Wasser verdampfen
  knall(x, y, z, radius, schaden, heiss = true) {
    let n = 0;
    this._alle((o) => { const w = this._nah(o, x, y, z); if (w.l < radius && this.treffe(o.id, schaden * (1 - 0.6 * w.l / radius), 'knall', { x: w.x, y: 0.3, z: w.z }, 0)) { n++; if (heiss) this.zuende(o); } });
    if (y < 2) this.e.push({ typ: 'einschlag', x, y, z, stark: Math.min(1.5, radius / 5) }); this.beruehrt(x, y, z, radius * 0.7);
    if (heiss) for (const w of this.wasser) if (Math.hypot(w.x - x, w.z - z) < w.r + radius * 0.4) { this._verdampfe(w, 9); this._glied('h' + w.id, 'knall'); }
    return n;
  }
  _verdampfe(w, menge) { this.abgabe += menge; if (this.abgabe >= BRUCH.dampf.jeHitze) { this.abgabe = 0; if (!this.wolken.some((q) => q.art === 'dampf' && q.t > BRUCH.dampf.dauer - 1.5 && Math.hypot(q.x - w.x, q.z - w.z) < 2)) this.wolke('dampf', w.x, w.y + 1.6, w.z); } }

  // u: { held: { x, y, z }, gegner, felder, nimm(menge) -> genommene Hitze, betaeube(g, t), schade(g, w, d), heb(vy) }. Liefert Ereignisse
  schritt(dt, u) {
    const B = BRUCH, H = u.held, G = u.gegner || [], S = B.strom, nahe = (g, x, z) => Math.hypot(g.k.x - x, g.k.z - z);
    this.uhr = (this.uhr || 0) + dt; if (this.kette.t > 0) this.kette.t -= dt;
    for (let i = this.wolken.length - 1; i >= 0; i--) if ((this.wolken[i].t -= dt) <= 0) this.wolken.splice(i, 1);
    for (let i = this.kabel.length - 1; i >= 0; i--) if ((this.kabel[i].t -= dt) <= 0) this.kabel.splice(i, 1);
    // Wasser: die Pfütze wächst, der Druck lässt nach, dann trocknet sie
    for (let i = this.wasser.length - 1; i >= 0; i--) {
      const w = this.wasser[i], W = B.wasser; w.alter += dt;
      if (w.alter < W.dauer) { w.druck = w.alter < W.voll ? 1 : 1 - (1 - W.rest) * (w.alter - W.voll) / (W.dauer - W.voll); w.r = W.r0 + (W.r - W.r0) * (1 - Math.exp(-w.alter / W.waechst)); }
      else { if (w.druck > 0) this.e.push({ typ: 'trocken', w }); w.druck = 0; w.r -= W.r / W.nass * dt; if (w.r <= 0.3) this.wasser.splice(i, 1); }
    }
    for (const q of this.autos) if (q.alarm > 0) q.alarm -= dt;
    for (const q of this.kugeln) if (q.aus > 0 && (q.aus -= dt) <= 0 && !q.hin) this.e.push({ typ: 'kugel', q, an: true });
    for (const o of this.liste) {
      if (o.dunkel > 0 && (o.dunkel -= dt) <= 0) { o.dunkel = 0; if (o.stufe < 2) this.e.push({ typ: 'licht', o, an: true }); }
      if (o.gratis > 0) o.gratis -= dt;
      // ab dem dritten Bild ist das Schloss weg, vorher kühlt es wieder aus
      if (o.A.schmilzt && o.stufe < 2 && o.bild < 3 && o.schmelz > 0 && (o.warm -= dt) <= 0) { o.schmelz = Math.max(0, o.schmelz - B.hitze.kuehlt * dt); this._setze(o, 1 - o.schmelz / o.A.schmilzt, { x: 0, y: 0, z: 0 }, 'kalt'); }
      if (o.brand > 0) this._brenne(o, dt, u, G);
      else if (o.A.brennbar && o.stufe < 2 && u.felder && u.felder.some((f) => f.t > 0 && this._nah(o, f.x, o.y + 0.5, f.z).l < f.r * 0.8)) this.zuende(o);
      // Roboter lassen sich von einer Holztür nicht aufhalten
      if (o.art === 'holztuer' && o.stufe < 2) {
        const g = G.find((q) => q.leben > 0 && !(q.starr > 0) && !(q.a.flug) && this._nah(o, q.k.x, q.k.y + 1, q.k.z).l < q.a.r + 0.45);
        if (g) { if ((o.uhr += dt) > B.roboTuer) { o.uhr = 0; const n = this._nah(o, g.k.x, g.k.y + 1, g.k.z); this.treffe(o.id, 70, 'robot', n); } } else o.uhr = 0;
      }
      // ein geworfener Roboter fliegt durch die Scheibe
      if (o.art === 'schaufenster' && o.stufe < 2) for (const g of G) {
        const v = g.stoss; if (!v || g.leben <= 0 || Math.hypot(v.x, v.z) < B.scheibe || this._nah(o, g.k.x, g.k.y + 1, g.k.z).l > g.a.r + 0.4) continue;
        const l = Math.hypot(v.x, v.z); this.treffe(o.id, 999, 'robot', { x: v.x / l, y: 0.1, z: v.z / l }); this._wirf(u, g, v.x * 1.2, 2, v.z * 1.2); u.schade(g, 30, { x: 0, z: 0 }); this._stil('fenster', g); break;
      }
    }
    if (this.wasser.length) {
      const w = H && H.y < 6 && this.imWasser(H.x, H.z);
      if (w && H.y < w.y + 2.5) { const m = u.nimm && (w.druck > 0 || H.y < w.y + 0.5) ? u.nimm(B.kuehlen * dt) : 0; if (m > 0) this._verdampfe(w, m); if (w.druck > 0 && u.heb && Math.hypot(H.x - w.x, H.z - w.z) < B.wasser.hoch) u.heb(B.wasser.schub * (0.55 + 0.45 * w.druck)); }
      for (const g of G) {
        if (g.leben <= 0) continue; const q = this.imWasser(g.k.x, g.k.z); if (!q) continue;
        if (g.brand > 0) { g.brand = 0; this._verdampfe(q, 1); }
        // die Fontäne wirft kleine Gegner hoch
        if (q.druck > 0.3 && !gross(g) && !g.a.flug && nahe(g, q.x, q.z) < B.wasser.hoch + 0.2 && !(g.wurfUhr > 0)) { const l = nahe(g, q.x, q.z) || 1; g.wurfUhr = 2; this._wirf(u, g, (g.k.x - q.x) / l * 6, B.wasser.wurf * q.druck, (g.k.z - q.z) / l * 6); this._schade(u, g, B.wasser.schaden * q.druck, { x: (g.k.x - q.x) / l, z: (g.k.z - q.z) / l }, 'hydrant'); }
      }
      for (const f of u.felder || []) { const q = this.imWasser(f.x, f.z); if (q && f.t > 0) { f.t = 0; this._verdampfe(q, 1); } }
    }
    for (const g of G) if (g.wurfUhr > 0) g.wurfUhr -= dt;
    for (const w of this.wolken) if (w.art !== 'dampf') {
      for (const f of u.felder || []) if (Math.hypot(f.x - w.x, f.z - w.z) < w.r) f.t = 0;
      for (const o of this.liste) if (o.brand > 0 && Math.hypot(o.x - w.x, o.z - w.z) < w.r) { this.loesche(o); this._glied('l' + o.id, 'pulver'); }
      // Pulver im Gesicht: wer gerade zielt oder lädt, bricht ab
      for (const g of G) if (g.leben > 0 && !w.schon.has(g) && nahe(g, w.x, w.z) < w.r) { w.schon.add(g); g.brand = 0; if (!g.boss) { g.salve = 0; g.schlag = 0; if (u.stoere) u.stoere(g); } }
    }
    this._strom(dt, u, G, nahe);
    for (let i = this.fluege.length - 1; i >= 0; i--) {   // der Feuerlöscher saust durch den eigenen Druck davon
      const f = this.fluege[i], L = B.loescher; f.t -= dt; f.a += dt * (3 + Math.sin(f.t * 17) * 7); const vx = Math.cos(f.a) * L.tempo, vz = Math.sin(f.a) * L.tempo; f.x += vx * dt; f.z += vz * dt; f.vx = vx; f.vz = vz;
      if ((f.uhr -= dt) <= 0) { f.uhr = 0.32; this.wolke('spur', f.x, f.y + 0.3, f.z); }
      if (f.t <= 0) this.fluege.splice(i, 1);
    }
    if (this.stossweg) { const q = this.stossweg; this.stossweg = null; if (H && u.schub) { const l = Math.hypot(H.x - q.x, H.z - q.z); if (l < B.loescher.schub) u.schub((H.x - q.x) / (l || 1), (H.z - q.z) / (l || 1)); } }
    for (let i = this.masten.length - 1; i >= 0; i--) {
      const m = this.masten[i]; if ((m.t -= dt) > 0) continue;
      this.masten.splice(i, 1); const M = B.mast, quer = (x, z) => { const rx = x - m.o.x, rz = z - m.o.z; return [rx * m.dx + rz * m.dz, Math.abs(rx * m.dz - rz * m.dx)]; };
      const liegt = { typ: 'mastLiegt', n: 0, o: m.o, x: m.o.x + m.dx * 4, y: m.o.y, z: m.o.z + m.dz * 4 }; this.e.push(liegt); this.beruehrt(liegt.x, 1, liegt.z);
      for (const g of G) { if (g.leben <= 0) continue; const [l, q] = quer(g.k.x, g.k.z); if (l > 0.3 && l < M.lang + g.a.r && q < M.breit + g.a.r) { liegt.n++; this._schade(u, g, M.schaden, { x: m.dx, z: m.dz }, 'laterne'); if (gross(g)) u.betaeube(g, M.klemmt); else { u.betaeube(g, M.starr); const s = Math.sign((g.k.x - m.o.x) * -m.dz + (g.k.z - m.o.z) * m.dx) || 1; this._wirf(u, g, -m.dz * s * 7, 4, m.dx * s * 7); } } }
      // Domino: was unter dem Mast steht, bricht mit
      this._alle((o) => { if (o === m.o) return; for (let l = 1; l <= M.lang; l += 0.6) if (this._nah(o, m.o.x + m.dx * l, m.o.y + 0.8, m.o.z + m.dz * l).l < 0.5) { if (this.treffe(o.id, M.ding, 'stoss', { x: m.dx, y: 0, z: m.dz })) { liegt.n++; this._glied('d' + m.o.id, 'd' + o.id); } break; } });
    }
    const e = this.e; this.e = []; return e;
  }
  _brenne(o, dt, u, G) {
    const F = BRUCH.feuer; o.brand -= dt;
    if (o.brand <= 0) { o.brand = 0; this.e.push({ typ: 'feuer', o, an: false }); return; }
    const w = this.imWasser(o.x, o.z); if (w) { this.loesche(o); this.wolke('dampf', (o.x + w.x) / 2, o.y + 1.2, (o.z + w.z) / 2); this._glied('d' + o.id, 'h' + w.id); return; }
    if (o.stufe < 2) { const b = o.brand; this.treffe(o.id, F.schaden * dt, 'feuer', { x: 0, y: 0.2, z: 0 }); if (o.stufe < 2) o.brand = b; }
    if ((o.sprung -= dt) > 0) return; o.sprung = F.sprung;
    this._alle((q) => { if (q !== o && q.A.brennbar && !(q.brand > 0) && this._nah(q, o.x, o.y + 0.8, o.z).l < F.weit + o.w * 0.4 && this.zuende(q)) this._glied('d' + o.id, 'd' + q.id); });
    if (u.zuende) for (const g of G) if (g.leben > 0 && this._nah(o, g.k.x, g.k.y + 0.8, g.k.z).l < F.roboter + g.a.r) u.zuende(g, 2);
  }
  _strom(dt, u, G, nahe) {
    const S = BRUCH.strom, unter = [];
    // Kabel → Pfütze → Pfütze, die sie berührt
    for (const w of this.wasser) { w.war = w.strom; w.strom = false; const k = this.kabel.find((q) => Math.hypot(q.x - w.x, q.z - w.z) < w.r + S.reicht); if (k) { w.strom = true; unter.push(w); if (!w.war) { this.e.push({ typ: 'unterStrom', w }); this._glied('d' + k.o.id, 'h' + w.id); } } }
    for (let i = 0; i < unter.length; i++) for (const w of this.wasser) if (!w.strom && Math.hypot(w.x - unter[i].x, w.z - unter[i].z) < w.r + unter[i].r) { w.strom = true; unter.push(w); }
    // Metall leitet: ein Auto in der Strompfütze steht selbst unter Strom, trägt ihn in die nächste Pfütze und trifft, wer daneben steht
    const leiter = [], L = UMWELT.leitung, an = (q, w) => { for (const u of [-2, -1, 0, 1, 2]) if (Math.hypot(q.x + Math.cos(q.a) * u - w.x, q.z - Math.sin(q.a) * u - w.z) < w.r + 0.6) return true; return false; };
    for (let neu = unter.length > 0; neu;) { neu = false; for (const q of this.autos) if (!q.weg && !leiter.includes(q) && unter.some((w) => an(q, w))) { leiter.push(q); neu = true; } for (const w of this.wasser) if (!w.strom && leiter.some((q) => an(q, w))) { w.strom = true; unter.push(w); neu = true; } }
    for (const q of this.autos) { const s = leiter.includes(q); if (s && !q.strom) { this.e.push({ typ: 'leiter', q }); this._glied('a' + this.autos.indexOf(q)); } q.strom = s; }
    // ein Boss (Goliath) in der Strompfütze: seine Systeme überladen sich, er geht auf die Knie und die Kühlung öffnet sich
    if (unter.length) for (const g of G) if (g.leben > 0 && g.boss && g.boss.ueberlade && g.k.y < 1.2 && unter.some((w) => nahe(g, w.x, w.z) < w.r + g.a.r * 0.5) && g.boss.ueberlade()) { this.e.push({ typ: 'ueberladen', g }); this._stil('strom', g); }
    let n = 0;
    if (this.schlag) {
      const Q = this.schlag, nass = this.wasser.filter((w) => Math.hypot(w.x - Q.x, w.z - Q.z) < S.schlag + w.r); this.schlag = null;
      for (const g of G) { if (g.leben <= 0) continue; const im = nass.some((w) => nahe(g, w.x, w.z) < w.r + g.a.r) || leiter.some((q) => amAuto(q, g.k.x, g.k.z, g.a.r + L.nah)); if (im || nahe(g, Q.x, Q.z) < S.schlag) { u.betaeube(g, im ? S.nass : S.starr); if (im) n++; } }
    } else if (unter.length && (this.takt -= dt) <= 0) {
      this.takt = S.takt; for (const g of G) if (g.leben > 0 && !g.a.flug && g.k.y < 1.2 && (unter.some((w) => nahe(g, w.x, w.z) < w.r + g.a.r * 0.5) || leiter.some((q) => amAuto(q, g.k.x, g.k.z, g.a.r + L.nah)))) { n++; u.betaeube(g, S.takt + 0.2); this._schade(u, g, S.schaden, { x: 0, z: 0 }, null); }
    }
    if (n) { this.e.push({ typ: 'nassSchlag', n }); this._stil('strom'); }
  }

  // Rollendes Obst: Roboter rutschen darauf aus, der Held isst es auf. koerper mit frucht (Farbe); iss(k) liefert, ob er etwas davon hat
  obst(koerper, gegner, held, betaeube, iss) {
    for (const k of koerper) {
      if (k.weg || !k.frucht || k.rest < 0.7) continue;
      if (held && Math.hypot(k.x - held.x, k.z - held.z) < 0.8 && Math.abs(k.y - held.y) < 1 && iss(k)) { k.rest = 0.01; this.e.push({ typ: 'gegessen', x: k.x, y: k.y, z: k.z }); continue; }
      const g = gegner.find((q) => q.leben > 0 && !q.a.flug && !q.boss && !(q.starr > 0) && !(q.glattUhr > this.uhr) && Math.hypot(k.x - q.k.x, k.z - q.k.z) < q.a.r + 0.12 && Math.abs(k.y - q.k.y) < 0.5);
      if (g) { g.glattUhr = this.uhr + 4; betaeube(g, BRUCH.obst.rutscht); k.rest = 0.01; this.e.push({ typ: 'ausgerutscht', g, x: k.x, y: g.k.y, z: k.z, farbe: k.frucht }); }
    }
  }

  // Lose Körper (physik.js: dinge und eigene Bruchstücke) treffen Roboter, wenn sie schnell genug fliegen. schade(g, w, d)
  geschosse(dt, koerper, gegner, schade) {
    if (!(dt > 0)) return 0; const P = BRUCH.geschoss; let n = 0;
    for (const k of koerper) {
      if (k.weg || !(k.ding || k.bruch)) continue;
      const vx = k.vorX === undefined ? 0 : (k.x - k.vorX) / dt, vy = k.vorX === undefined ? 0 : (k.y - k.vorY) / dt, vz = k.vorX === undefined ? 0 : (k.z - k.vorZ) / dt, v = Math.hypot(vx, vy, vz);
      k.vorX = k.x; k.vorY = k.y; k.vorZ = k.z;
      if (v < P.ab) { k.traf = null; continue; }
      if (v > 70 || k.masse < 1) continue;
      for (const g of gegner) {
        if (g.leben <= 0 || (k.traf && k.traf.has(g)) || Math.hypot(k.x - g.k.x, k.z - g.k.z) > g.a.r + 0.45 || k.y < g.k.y - 0.3 || k.y > g.k.y + g.a.h + 0.3) continue;
        (k.traf || (k.traf = new Set())).add(g); const lebt = g.leben > 0; schade(g, Math.min(P.max, Math.sqrt(k.masse) * v * P.faktor * 0.6), { x: vx / v, z: vz / v }); n++;
        if (lebt && g.leben <= 0) { const s = k.art === 'tonne' || k.art === 'tonneleer' ? 'tonne' : k.von === 'automat' ? 'automat' : null; if (s) this._stil(s, g); }
      }
      if (k.masse > 4) this._alle((o) => { if ((k.traf && k.traf.has(o)) || o.id === k.vonId || this._nah(o, k.x, k.y, k.z).l > 0.55) return; (k.traf || (k.traf = new Set())).add(o); if (this.treffe(o.id, Math.sqrt(k.masse) * v * P.faktor, 'stoss', { x: vx / v, y: 0, z: vz / v })) this._glied('k' + k.nr, 'd' + o.id); });
    }
    return n;
  }
}
