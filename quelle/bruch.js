// Zerstörbare Umgebung (Regeln, ohne Grafik; Justin, 30. Dezember): Hydrant, Schaufenster, Türen, Marktstand, Automat …
// Jedes Ding hat drei Zustände: 0 heil, 1 beschädigt, 2 zerbrochen. Die Bruchstücke sind vorbereitet (bruchformen.js), hier steht
// nur, was wann bricht und was daraus folgt. Wo etwas steht, sagt bruchplan.js; das Bild macht bruchbild.js.
//   Wasser + Hitze       Dampfwolke, Robotern fehlt darin die Sicht; Feuer auf dem Boden und brennende Roboter gehen aus
//   Wasser + Stromkasten wer im Wasser steht, ist kurz gelähmt
//   Metalltür + Hitze    nur glühende Axt, Entlüften, Weißglut oder ein heißes Gewehr schmelzen das Schloss
//   Druckwelle + Loses   Tonnen, Kisten und Bruchstücke werden zu Geschossen
import { schraegerKasten } from './kollision.js';

// leben; f: wie stark jede Quelle wirkt (fehlt = 1); ab: Rest des Lebens, bei dem man den Schaden sieht; bleibt: der Kasten steht nach dem Bruch noch
export const ARTEN = {
  hydrant: { leben: 70, ab: 0.55 },
  marktstand: { leben: 60, ab: 0.6 },
  automat: { leben: 110, ab: 0.6, bleibt: true },
  loescher: { leben: 26, ab: 0.7 },
  stromkasten: { leben: 90, ab: 0.6, bleibt: true },
  laterne: { leben: 150, ab: 0.6, f: { schuss: 0.6 } },
  holztuer: { leben: 130, ab: 0.65, f: { schuss: 0.6, axt: 3 } },
  schaufenster: { leben: 34, ab: 0.9 },
  metalltuer: { schmilzt: 100, ab: 0.45 },
  lager: { fest: true },
};
export const BRUCH = {
  wasser: { r: 2.4, dauer: 25, hoch: 0.95, schub: 10.5, max: 4 },      // hoch: Umkreis der Fontäne, die nach oben trägt
  dampf: { r: 4.2, dauer: 6, jeHitze: 2 }, pulver: { r: 4.8, dauer: 9 }, wolkenMax: 6,
  strom: { r: 24, dauer: 10, schlag: 6, starr: 1.2, nass: 3.5 },
  kuehlen: 6,                       // so viele Glutstufen nimmt das Wasser je Sekunde
  hitze: { schaden: 0.25, axt: 70, schuss: 2.6, schussAb: 5, haelt: 1.5, kuehlt: 8 },   // Schmelzpunkte; schuss zählt erst ab Glutstufe schussAb
  mast: { fall: 0.7, lang: 4.6, breit: 0.9, schaden: 90, starr: 1.6 },
  roboTuer: 0.55,                   // so lange hält eine Holztür einen Roboter auf
  geschoss: { ab: 7, max: 80, faktor: 1.6 },
};

export class Bruch {
  // plan: [{ art, x, y, z, a, w, d, h, licht? }] aus bruchplan.js. a = Drehung um die Hochachse (rotation.y), x/z = Mitte, y = Boden
  constructor(plan) {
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
    for (const o of this.liste) { o.leben = o.A.leben || 1; o.schmelz = 0; o.warm = 0; o.stufe = 0; o.uhr = 0; o.dunkel = 0; for (const b of o.kaesten) b.aus = false; }
    this.wasser = []; this.wolken = []; this.masten = []; this.abgabe = 0; this.e = [{ typ: 'neu' }];
  }
  get kaesten() { return this.liste.flatMap((o) => o.kaesten); }
  // was auch zerbrochen stehen bleibt: für die Physik der losen Dinge
  get feste() { return this.liste.filter((o) => o.A.bleibt || o.A.fest).flatMap((o) => o.kaesten); }

  // Ein Treffer. quelle: 'schuss' | 'axt' | 'knall' | 'robot' | 'hitze'; d: Richtung (Länge 1); hitze: Schmelzpunkte. true, wenn er wirkt
  treffe(id, schaden, quelle = 'schuss', d = null, hitze = 0) {
    const o = this.liste[id];
    if (!o || o.stufe === 2 || o.A.fest) return false;
    const alt = o.stufe; let rest;
    if (o.A.schmilzt) {
      if (hitze <= 0) { this.e.push({ typ: 'zuKalt', o, quelle }); return false; }
      o.schmelz = Math.min(o.A.schmilzt, o.schmelz + hitze); o.warm = BRUCH.hitze.haelt; rest = 1 - o.schmelz / o.A.schmilzt;
    } else { o.leben -= schaden * ((o.A.f && o.A.f[quelle]) ?? 1); rest = o.leben / o.A.leben; }
    o.stufe = rest <= 1e-6 ? 2 : rest <= o.A.ab ? 1 : 0;
    if (o.stufe !== alt) this._stufe(o, alt, d || { x: Math.sin(o.a), y: 0, z: Math.cos(o.a) }, quelle);
    return true;
  }
  // ein Gewehrschuss: ein heißes Gewehr schmilzt mit
  schuss(id, schaden, d) { const g = this.gewehrHitze ? this.gewehrHitze() : 0; return this.treffe(id, schaden, 'schuss', d, g >= BRUCH.hitze.schussAb ? BRUCH.hitze.schuss * g / 5 : 0); }
  _stufe(o, alt, d, quelle) {
    this.e.push({ typ: 'bruch', o, alt, neu: o.stufe, d: { x: d.x, y: d.y || 0, z: d.z }, quelle });
    if (o.stufe !== 2) return;
    if (!o.A.bleibt) for (const b of o.kaesten) b.aus = true;
    const B = BRUCH;
    if (o.art === 'hydrant') { if (this.wasser.length >= B.wasser.max) this.wasser.shift(); this.wasser.push({ x: o.x, y: o.y, z: o.z, r: B.wasser.r, t: B.wasser.dauer, id: o.id }); }
    else if (o.art === 'loescher') this.wolke('pulver', o.x, o.y + 1, o.z);
    else if (o.art === 'stromkasten') {
      this.e.push({ typ: 'strom', x: o.x, y: o.y + 0.8, z: o.z, r: B.strom.r });
      for (const l of this.liste) if (l.art === 'laterne' && l.stufe < 2 && Math.hypot(l.x - o.x, l.z - o.z) < B.strom.r) { l.dunkel = B.strom.dauer; this.e.push({ typ: 'licht', o: l, an: false }); }
      this.schlag = { x: o.x, z: o.z };
    } else if (o.art === 'laterne') { const l = Math.hypot(d.x, d.z) || 1; this.masten.push({ o, t: B.mast.fall, dx: d.x / l, dz: d.z / l }); this.e.push({ typ: 'licht', o, an: false }); }
  }
  wolke(art, x, y, z) { const W = BRUCH[art]; if (this.wolken.length >= BRUCH.wolkenMax) this.wolken.shift(); const w = { art, x, y, z, r: W.r, t: W.dauer }; this.wolken.push(w); this.e.push({ typ: 'wolke', w }); return w; }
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
    const fx = -Math.sin(gier), fz = -Math.cos(gier), aus = [];
    this._alle((o) => { const n = this._nah(o, x, y + 1.1, z); if (n.l < reichweite + 0.3 && (n.l < 0.5 || (n.x * fx + n.z * fz) > 0.45) && this.treffe(o.id, schaden, 'axt', { x: fx, y: 0, z: fz }, glut * BRUCH.hitze.axt)) aus.push(o); });
    return aus;
  }
  // Rundschlag mit der Axt
  rundum(x, y, z, r, schaden, glut = 0) { let n = 0; this._alle((o) => { const w = this._nah(o, x, y + 1, z); if (w.l < r && this.treffe(o.id, schaden, 'axt', w, glut * BRUCH.hitze.axt)) n++; }); return n; }
  // im Powerslide durch die Scheibe
  durch(x, y, z, d) { let n = 0; this._alle((o) => { if (o.art === 'schaufenster' && this._nah(o, x, y + 0.9, z).l < 0.95 && this.treffe(o.id, 999, 'axt', d)) n++; }); return n; }
  // Kegel aus Feuer (Entlüften, Weißglut): o Ursprung, d Richtung
  kegel(o, d, reichweite, winkel, schaden) {
    const c = Math.cos(winkel); let n = 0;
    this._alle((q) => { const w = this._nah(q, o.x, o.y, o.z); if (w.l < reichweite && (w.l < 0.8 || w.x * d.x + w.y * d.y + w.z * d.z > c) && this.treffe(q.id, schaden, 'hitze', d, schaden * BRUCH.hitze.schaden)) n++; });
    for (const w of this.wasser) { const dx = w.x - o.x, dz = w.z - o.z, l = Math.hypot(dx, dz); if (l < reichweite && (l < w.r || (dx * d.x + dz * d.z) / l > c)) this._verdampfe(w, schaden / 100); }
    return n;
  }
  // Druckwelle; heiss: eine Explosion lässt Wasser verdampfen
  knall(x, y, z, radius, schaden, heiss = true) {
    let n = 0;
    this._alle((o) => { const w = this._nah(o, x, y, z); if (w.l < radius && this.treffe(o.id, schaden * (1 - 0.6 * w.l / radius), 'knall', { x: w.x, y: 0.3, z: w.z }, 0)) n++; });
    if (heiss) for (const w of this.wasser) if (Math.hypot(w.x - x, w.z - z) < w.r + radius * 0.4) this._verdampfe(w, 9);
    return n;
  }
  _verdampfe(w, menge) { this.abgabe += menge; if (this.abgabe >= BRUCH.dampf.jeHitze) { this.abgabe = 0; if (!this.wolken.some((q) => q.art === 'dampf' && q.t > BRUCH.dampf.dauer - 1.5 && Math.hypot(q.x - w.x, q.z - w.z) < 2)) this.wolke('dampf', w.x, w.y + 1.6, w.z); } }

  // u: { held: { x, y, z }, gegner, felder, nimm(menge) -> genommene Hitze, betaeube(g, t), schade(g, w, d), heb(vy) }. Liefert Ereignisse
  schritt(dt, u) {
    const B = BRUCH, H = u.held, G = u.gegner || [];
    for (const l of [this.wasser, this.wolken]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].t -= dt) <= 0) { if (l === this.wasser) this.e.push({ typ: 'trocken', w: l[i] }); l.splice(i, 1); }
    for (const o of this.liste) {
      if (o.dunkel > 0 && (o.dunkel -= dt) <= 0) { o.dunkel = 0; if (o.stufe < 2) this.e.push({ typ: 'licht', o, an: true }); }
      if (o.A.schmilzt && o.stufe < 2 && o.schmelz > 0 && (o.warm -= dt) <= 0) { o.schmelz = Math.max(0, o.schmelz - B.hitze.kuehlt * dt); if (o.stufe === 1 && 1 - o.schmelz / o.A.schmilzt > o.A.ab) { o.stufe = 0; this.e.push({ typ: 'bruch', o, alt: 1, neu: 0, d: { x: 0, y: 0, z: 0 } }); } }
      // Roboter lassen sich von einer Holztür nicht aufhalten
      if (o.art === 'holztuer' && o.stufe < 2) {
        const g = G.find((q) => q.leben > 0 && !(q.starr > 0) && !(q.a.flug) && this._nah(o, q.k.x, q.k.y + 1, q.k.z).l < q.a.r + 0.45);
        if (g) { if ((o.uhr += dt) > B.roboTuer) { o.uhr = 0; const n = this._nah(o, g.k.x, g.k.y + 1, g.k.z); this.treffe(o.id, 70, 'robot', n); } } else o.uhr = 0;
      }
    }
    if (this.wasser.length) {
      const w = H && H.y < 6 && this.imWasser(H.x, H.z);
      if (w && H.y < w.y + 2.5) { const m = u.nimm ? u.nimm(B.kuehlen * dt) : 0; if (m > 0) this._verdampfe(w, m); if (u.heb && Math.hypot(H.x - w.x, H.z - w.z) < B.wasser.hoch) u.heb(B.wasser.schub); }
      for (const g of G) if (g.brand > 0 && this.imWasser(g.k.x, g.k.z)) { g.brand = 0; this._verdampfe(this.imWasser(g.k.x, g.k.z), 1); }
      for (const f of u.felder || []) { const q = this.imWasser(f.x, f.z); if (q && f.t > 0) { f.t = 0; this._verdampfe(q, 1); } }
    }
    for (const w of this.wolken) if (w.art === 'pulver') for (const f of u.felder || []) if (Math.hypot(f.x - w.x, f.z - w.z) < w.r) f.t = 0;
    if (this.schlag) {
      const S = this.schlag, nass = this.wasser.filter((w) => Math.hypot(w.x - S.x, w.z - S.z) < B.strom.schlag + w.r); this.schlag = null; let n = 0;
      for (const g of G) { if (g.leben <= 0) continue; const nah = Math.hypot(g.k.x - S.x, g.k.z - S.z) < B.strom.schlag, im = nass.some((w) => Math.hypot(g.k.x - w.x, g.k.z - w.z) < w.r + g.a.r); if (im || nah) { u.betaeube(g, im ? B.strom.nass : B.strom.starr); if (im) n++; } }
      if (n) this.e.push({ typ: 'nassSchlag', n });
    }
    for (let i = this.masten.length - 1; i >= 0; i--) {
      const m = this.masten[i]; if ((m.t -= dt) > 0) continue;
      this.masten.splice(i, 1); const M = B.mast; this.e.push({ typ: 'mastLiegt', x: m.o.x + m.dx * 3, y: m.o.y, z: m.o.z + m.dz * 3 });
      for (const g of G) { if (g.leben <= 0) continue; const rx = g.k.x - m.o.x, rz = g.k.z - m.o.z, l = rx * m.dx + rz * m.dz; if (l > 0.3 && l < M.lang + g.a.r && Math.abs(rx * m.dz - rz * m.dx) < M.breit + g.a.r) { u.schade(g, M.schaden, { x: m.dx, z: m.dz }); u.betaeube(g, M.starr); } }
    }
    const e = this.e; this.e = []; return e;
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
        (k.traf || (k.traf = new Set())).add(g); schade(g, Math.min(P.max, Math.sqrt(k.masse) * v * P.faktor * 0.6), { x: vx / v, z: vz / v }); n++;
      }
    }
    return n;
  }
}
