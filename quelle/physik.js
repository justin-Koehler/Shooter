// Physik (ohne Grafik): lose Körper, die fallen, rollen, sich stapeln und weggestoßen werden – gerechnet von Jolt Physics
// (https://github.com/jrouwe/JoltPhysics.js, MIT). Das Spiel selbst (Held, Roboter, Schüsse) läuft weiter über kollision.js;
// hier leben nur die Dinge, die herumfliegen dürfen: Wrackteile zerstörter Roboter und Dinge auf der Straße.
// Fehlt Jolt (lädt nicht, Gerät zu schwach), gibt es einfach keine Physik – das Spiel prüft `physik` auf null.

import { ohne } from './kollision.js';

// Dinge auf der Straße. form: 'zyl' (r, h) oder 'kasten' (hx, hy, hz = halbe Kanten); leben: hält so viel Schaden aus (nur Sprengfass)
export const DINGE = {
  fass: { form: 'zyl', r: 0.3, h: 0.92, masse: 30, leben: 26, reib: 0.6, prall: 0.15 },        // Sprengfass
  tonne: { form: 'zyl', r: 0.3, h: 0.86, masse: 9, reib: 0.5, prall: 0.2 },                    // Mülltonne
  tonneleer: { form: 'zyl', r: 0.3, h: 0.72, masse: 7, reib: 0.5, prall: 0.25 },                // dieselbe, offen (bruchspiel.js)
  kiste: { form: 'kasten', hx: 0.42, hy: 0.42, hz: 0.42, masse: 16, reib: 0.7, prall: 0.1 },
  karton: { form: 'kasten', hx: 0.3, hy: 0.22, hz: 0.24, masse: 3, reib: 0.7, prall: 0.1 },
  huetchen: { form: 'zyl', r: 0.17, h: 0.5, masse: 1.6, reib: 0.7, prall: 0.25 },
  palette: { form: 'kasten', hx: 0.6, hy: 0.07, hz: 0.5, masse: 11, reib: 0.8, prall: 0.05 },
  ball: { form: 'kugel', r: 0.13, masse: 0.6, reib: 0.6, prall: 0.78, ccd: true },       // basketball (baelle.js)
};
// Sprengfass: Zündschnur (s), Umkreis (m), Schaden an Robotern in der Mitte, am Helden, Wucht auf lose Körper (m/s)
export const SPRENG = { lunte: 0.16, radius: 7.5, schaden: 110, held: 34, wucht: 11 };
const FEST = 0, LOS = 1, SCHIEBER = 2;

// Lädt Jolt (WebAssembly). quelle: Funktion, die das Modul holt – im Spiel die eigene Datei heldenphysik.js (siehe bauen.sh),
// in den Tests das Paket selbst: ladeJolt(() => import('jolt-physics/wasm-compat')). Liefert das Modul oder wirft.
export async function ladeJolt(quelle) {
  const init = (await quelle()).default;
  return init();
}

export class Physik {
  // opt.max: so viele Wrackteile zugleich (ältere weichen); opt.koerper: Obergrenze aller Körper (feste Kästen + lose + Schieber)
  constructor(Jolt, opt = {}) {
    const J = this.J = Jolt;
    this.max = opt.max || 90;
    const s = new J.JoltSettings();
    s.mMaxWorkerThreads = 0; s.mMaxBodies = opt.koerper || 4000; s.mMaxBodyPairs = 6000; s.mMaxContactConstraints = 4000;
    const paare = new J.ObjectLayerPairFilterTable(3);
    paare.EnableCollision(FEST, LOS); paare.EnableCollision(LOS, LOS); paare.EnableCollision(SCHIEBER, LOS);
    const bp = new J.BroadPhaseLayerInterfaceTable(3, 3);
    for (let i = 0; i < 3; i++) bp.MapObjectToBroadPhaseLayer(i, new J.BroadPhaseLayer(i));
    s.mObjectLayerPairFilter = paare; s.mBroadPhaseLayerInterface = bp;
    s.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(bp, 3, paare, 3);
    this.jolt = new J.JoltInterface(s); J.destroy(s);
    this.sys = this.jolt.GetPhysicsSystem(); this.bi = this.sys.GetBodyInterface();
    this._v = new J.Vec3(0, 0, 0); this._w = new J.Vec3(0, 0, 0); this._p = new J.RVec3(0, 0, 0); this._q = new J.Quat(0, 0, 0, 1);
    this.teile = [];        // Wrackteile, ältestes zuerst
    this.dinge = [];        // Dinge auf der Straße
    this.schieber = new Map();   // Größe -> [{ body, benutzt, da }]
    this.feste = []; this.festVon = new Map();   // Kasten der Karte -> sein Körper
    this.e = [];
    this.nr = 0;
    this.formen = new Map();
  }

  _kasten(hx, hy, hz) {
    const k = `k${hx.toFixed(2)}|${hy.toFixed(2)}|${hz.toFixed(2)}`;
    let f = this.formen.get(k);
    if (!f) { const J = this.J, v = new J.Vec3(hx, hy, hz); f = new J.BoxShape(v, Math.min(0.03, Math.min(hx, hy, hz) * 0.4), null); J.destroy(v); f.AddRef(); this.formen.set(k, f); }
    return f;
  }
  _zyl(r, h) {
    const k = `z${r.toFixed(2)}|${h.toFixed(2)}`;
    let f = this.formen.get(k);
    if (!f) { f = new this.J.CylinderShape(h / 2, r, Math.min(0.03, r * 0.4), null); f.AddRef(); this.formen.set(k, f); }
    return f;
  }
  _kugel(r) { const k = `r${r.toFixed(2)}`; let f = this.formen.get(k); if (!f) { f = new this.J.SphereShape(r, null); f.AddRef(); this.formen.set(k, f); } return f; }
  _koerper(form, x, y, z, q, art, lage, o = {}) {
    const J = this.J;
    this._p.Set(x, y, z); this._q.Set(q ? q.x : 0, q ? q.y : 0, q ? q.z : 0, q ? q.w : 1);
    const cs = new J.BodyCreationSettings(form, this._p, this._q, art, lage);
    if (o.masse) { cs.mOverrideMassProperties = J.EOverrideMassProperties_CalculateInertia; cs.mMassPropertiesOverride.mMass = o.masse; }
    if (o.reib !== undefined) cs.mFriction = o.reib;
    if (o.prall !== undefined) cs.mRestitution = o.prall;
    if (art === J.EMotionType_Dynamic) { cs.mLinearDamping = 0.08; cs.mAngularDamping = o.roll ?? 0.25; cs.mMaxLinearVelocity = 60; cs.mGravityFactor = o.fall ?? 1; }
    if (o.ccd) cs.mMotionQuality = J.EMotionQuality_LinearCast;   // small and fast: not through a rim or a wall
    const b = this.bi.CreateBody(cs); J.destroy(cs);
    this.bi.AddBody(b.GetID(), o.wach ? J.EActivation_Activate : J.EActivation_DontActivate);
    return b;
  }
  _weg(k) { if (!k.body) return; const id = k.body.GetID(); this.bi.RemoveBody(id); this.bi.DestroyBody(id); k.body = null; k.weg = true; }

  // Feste Welt: der Boden (Oberkante y = 0) und Kästen { x0, x1, z0, z1, y0, y1 }
  welt(kaesten, weite = 1200, gruben = []) {
    const J = this.J;
    for (const b of this.feste) { const id = b.GetID(); if (!b._raus) this.bi.RemoveBody(id); this.bi.DestroyBody(id); }
    this.feste.length = 0; this.festVon.clear();
    // the ground, open where a pit lies; what stands in pits is marked unter
    for (const [x0, x1, z0, z1] of ohne([-weite, weite, -weite, weite], gruben.map((g) => [g.x0, g.x1, g.z0, g.z1]))) if (x1 - x0 > 0.1 && z1 - z0 > 0.1) this.feste.push(this._koerper(this._kasten((x1 - x0) / 2, 2, (z1 - z0) / 2), (x0 + x1) / 2, -2, (z0 + z1) / 2, null, J.EMotionType_Static, FEST, { reib: 0.8 }));
    for (const g of gruben) this.feste.push(this._koerper(this._kasten((g.x1 - g.x0) / 2, 0.5, (g.z1 - g.z0) / 2), (g.x0 + g.x1) / 2, -g.tief - 0.5, (g.z0 + g.z1) / 2, null, J.EMotionType_Static, FEST, { reib: 0.8 }));
    for (const k of kaesten) {
      const hx = (k.x1 - k.x0) / 2, hy = (k.y1 - k.y0) / 2, hz = (k.z1 - k.z0) / 2;
      if (hx < 0.02 || hy < 0.02 || hz < 0.02 || (k.y1 < 0.02 && !k.unter)) continue;
      const v = new J.Vec3(hx, hy, hz), f = new J.BoxShape(v, Math.min(0.03, Math.min(hx, hy, hz) * 0.4), null); J.destroy(v);
      if (k.dreh !== undefined) {
        // gedrehter Kasten: echte Maße, um die Hochachse gedreht (Jolt: Drehung um +y ist gegen unsere dreh-Richtung)
        const hw = k.hw, hd = k.hd, v2 = new J.Vec3(hw, hy, hd), f2 = new J.BoxShape(v2, Math.min(0.03, Math.min(hw, hy, hd) * 0.4), null); J.destroy(v2); J.destroy(f);
        const h = -k.dreh / 2;
        this.feste.push(this._koerper(f2, k.cx, (k.y0 + k.y1) / 2, k.cz, { x: 0, y: Math.sin(h), z: 0, w: Math.cos(h) }, J.EMotionType_Static, FEST, { reib: 0.8 })); this.festVon.set(k, this.feste[this.feste.length - 1]);
        continue;
      }
      this.feste.push(this._koerper(f, (k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, (k.z0 + k.z1) / 2, null, J.EMotionType_Static, FEST, { reib: 0.8 })); this.festVon.set(k, this.feste[this.feste.length - 1]);
    }
    return this.feste.length;
  }
  // Ein fester Kasten löst sich aus der Karte (weltdinge.js) und kommt später wieder
  festWeg(kasten) { const b = this.festVon.get(kasten); if (!b || b._raus) return; b._raus = true; this.bi.RemoveBody(b.GetID()); }
  festDazu(kasten) { const b = this.festVon.get(kasten); if (!b || !b._raus) return; b._raus = false; this.bi.AddBody(b.GetID(), this.J.EActivation_DontActivate); }
  // Ein loses Ding der Karte: halbe Kanten h, Mitte m, Drehung q
  frei(h, m, q, masse) {
    const k = { nr: ++this.nr, ding: true, art: 'karte', x: m.x, y: m.y + 0.01, z: m.z, qx: q.x, qy: q.y, qz: q.z, qw: q.w, hx: h.x, hy: h.y, hz: h.z, masse, leben: 0, lunte: -1, wach: true, weg: false };
    k.body = this._koerper(this._kasten(h.x, h.y, h.z), k.x, k.y, k.z, q, this.J.EMotionType_Dynamic, LOS, { masse, reib: 0.65, prall: 0.12, wach: true }); this.dinge.push(k); return k;
  }
  dingWeg(k) { if (k.weg) return; this._weg(k); this.dinge = this.dinge.filter((q) => q !== k); }

  // Ein Ding auf die Straße stellen (bleibt, bis leeren('dinge') es wegnimmt). y = Unterkante.
  ding(art, x, y, z, gier = 0) {
    const d = DINGE[art];
    if (!d) throw new Error(`Physik: unbekanntes Ding "${art}"`);
    const hy = d.form === 'zyl' ? d.h / 2 : d.form === 'kugel' ? d.r : d.hy, rund = d.form !== 'kasten', q = { x: 0, y: Math.sin(gier / 2), z: 0, w: Math.cos(gier / 2) };
    const k = { nr: ++this.nr, ding: true, art, x, y: y + hy, z, qx: 0, qy: q.y, qz: 0, qw: q.w, hx: rund ? d.r : d.hx, hy, hz: rund ? d.r : d.hz, masse: d.masse, leben: d.leben || 0, lunte: -1, wach: false, weg: false };
    k.body = this._koerper(d.form === 'zyl' ? this._zyl(d.r, d.h) : d.form === 'kugel' ? this._kugel(d.r) : this._kasten(d.hx, d.hy, d.hz), x, k.y, z, q, this.J.EMotionType_Dynamic, LOS, { masse: d.masse, reib: d.reib, prall: d.prall, ccd: d.ccd });
    this.dinge.push(k);
    return k;
  }

  // Ein Wrackteil: Kasten mit halben Kanten (hx, hy, hz) an (x, y, z), Drehung q, Tempo v, Drall w; lebt 'dauer' Sekunden.
  // o: { reib, prall, roll (Dämpfung des Drehens), fall (Faktor der Schwerkraft) }. rund: 'kugel' (Radius hx) oder 'zyl' (Radius hx, halbe Höhe hy) – rollt
  teil(hx, hy, hz, x, y, z, q, v, w, masse = 8, dauer = 14, rund = null, o = {}) {
    while (this.teile.length >= this.max) { const alt = this.teile.shift(); this._weg(alt); this.e.push({ typ: 'weg', k: alt }); }
    hx = Math.max(0.05, hx); hy = Math.max(0.05, hy); hz = Math.max(0.05, hz);
    const k = { nr: ++this.nr, ding: false, x, y, z, qx: q ? q.x : 0, qy: q ? q.y : 0, qz: q ? q.z : 0, qw: q ? q.w : 1, hx, hy, hz, masse, rest: dauer, wach: true, weg: false };
    k.body = this._koerper(rund === 'kugel' ? this._kugel(hx) : rund === 'zyl' ? this._zyl(hx, hy * 2) : this._kasten(hx, hy, hz), x, y, z, q, this.J.EMotionType_Dynamic, LOS, { reib: 0.65, prall: rund ? 0.38 : 0.22, ...o, masse, wach: true });
    if (v || w) { this._v.Set(v ? v.x : 0, v ? v.y : 0, v ? v.z : 0); this._w.Set(w ? w.x : 0, w ? w.y : 0, w ? w.z : 0); this.bi.SetLinearAndAngularVelocity(k.body.GetID(), this._v, this._w); }
    this.teile.push(k);
    return k;
  }

  // puts a body back somewhere, at rest
  setze(k, x, y, z) { if (k.weg) return; const id = k.body.GetID(); this._p.Set(x, y, z); this._q.Set(0, 0, 0, 1); this.bi.SetPositionAndRotation(id, this._p, this._q, this.J.EActivation_Activate); this._v.Set(0, 0, 0); this._w.Set(0, 0, 0); this.bi.SetLinearAndAngularVelocity(id, this._v, this._w); Object.assign(k, { x, y, z, qx: 0, qy: 0, qz: 0, qw: 1, wach: true }); }
  // Tempo und Drall dazu
  stupse(k, vx, vy, vz, wx = 0, wy = 0, wz = 0) { if (k.weg) return; this._v.Set(vx, vy, vz); this._w.Set(wx, wy, wz); const id = k.body.GetID(); this.bi.ActivateBody(id); this.bi.AddLinearAndAngularVelocity(id, this._v, this._w); k.wach = true; }
  get lose() { return this.teile.length + this.dinge.length; }

  // Alles freigeben (Speicher von Jolt)
  ende() { if (this.jolt) { this.J.destroy(this.jolt); this.jolt = null; } }

  // Druckwelle: stößt alle losen Körper im Umkreis weg (kraft = Tempo in m/s in der Mitte) und zündet Sprengfässer.
  stoss(x, y, z, radius, kraft, schaden = 0) {
    let n = 0;
    for (const liste of [this.teile, this.dinge]) for (const k of liste) {
      if (k.weg) continue;
      let dx = k.x - x, dy = k.y - y + 0.35, dz = k.z - z;
      const d = Math.hypot(dx, dy, dz);
      if (d > radius) continue;
      const f = kraft * (1 - 0.75 * d / radius) / (d || 1) * Math.min(1, 14 / (k.masse + 6) + 0.45) * (0.88 + this._z(k.nr + 3) * 0.24);   // no two fly alike
      dx *= f; dy = Math.max(dy * f, kraft * 0.3); dz *= f;
      this._v.Set(dx, dy, dz); this._w.Set((this._z(k.nr) - 0.5) * 9, (this._z(k.nr + 7) - 0.5) * 9, (this._z(k.nr + 13) - 0.5) * 9);
      const id = k.body.GetID();
      this.bi.ActivateBody(id); this.bi.AddLinearAndAngularVelocity(id, this._v, this._w);
      k.wach = true; n++;
      if (schaden && (k.leben > 0 || k.beiSchaden)) this._schaden(k, schaden * (1 - 0.6 * d / radius));
    }
    return n;
  }
  _z(n) { const s = Math.sin(n * 12.9898 + this.nr * 0.37) * 43758.5453; return s - Math.floor(s); }
  _schaden(k, s) { if (k.beiSchaden) { k.beiSchaden(s); return; } if (k.leben <= 0 || k.lunte >= 0) return; k.leben -= s; if (k.leben <= 0) { k.leben = 0; k.lunte = SPRENG.lunte * (0.6 + this._z(k.nr) * 0.8); this.e.push({ typ: 'fassZischt', k }); } }

  // Strahl gegen die losen Körper: liefert den nächsten Treffer { t, k, x, y, z } oder null.
  strahl(ox, oy, oz, dx, dy, dz, max) {
    let best = max, treffer = null;
    for (const liste of [this.dinge, this.teile]) for (const k of liste) {
      if (k.weg) continue;
      const px = k.x - ox, py = k.y - oy, pz = k.z - oz, entlang = px * dx + py * dy + pz * dz, gross = Math.hypot(k.hx, k.hy, k.hz);
      if (entlang < -gross || entlang > best + gross) continue;
      if (px * px + py * py + pz * pz - entlang * entlang > gross * gross) continue;
      // in den Raum des Körpers drehen (Quaternion umgekehrt), dann Kasten-Test
      const o = _dreh(-px, -py, -pz, -k.qx, -k.qy, -k.qz, k.qw), r = _dreh(dx, dy, dz, -k.qx, -k.qy, -k.qz, k.qw);
      let t0 = 0, t1 = best, ok = true;
      for (const [a, b, h] of [[o.x, r.x, k.hx], [o.y, r.y, k.hy], [o.z, r.z, k.hz]]) {
        if (Math.abs(b) < 1e-9) { if (Math.abs(a) > h) { ok = false; break; } continue; }
        let u = (-h - a) / b, v = (h - a) / b; if (u > v) { const w = u; u = v; v = w; }
        if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 < best) { best = t0; treffer = k; }
    }
    return treffer ? { t: best, k: treffer, x: ox + dx * best, y: oy + dy * best, z: oz + dz * best } : null;
  }

  // Ein Schuss trifft den Körper k am Punkt (x, y, z) aus Richtung d: Stoß, und Schaden am Sprengfass.
  treffe(k, schaden, dx, dy, dz, x, y, z, wucht = 1) {
    if (k.weg) return;
    const s = Math.min(9, (2.2 + schaden * 0.12) * wucht) * Math.min(k.masse, 12);
    this._v.Set(dx * s, dy * s + s * 0.12, dz * s); this._p.Set(x, y, z);
    this.bi.ActivateBody(k.body.GetID()); k.body.AddImpulse(this._v, this._p); k.wach = true;
    this._schaden(k, schaden);
  }

  // Bewegte Hindernisse dieser Runde (Held, Roboter, Autos): [{ x, y, z, hx, hy, hz }] – Mitte und halbe Kanten.
  // Sie schieben lose Körper weg, werden selbst aber nicht bewegt.
  schiebe(liste, dt) {
    const J = this.J;
    for (const pool of this.schieber.values()) for (const s of pool) s.benutzt = false;
    for (const h of liste) {
      const key = `${Math.round(h.hx * 4)}|${Math.round(h.hy * 4)}|${Math.round(h.hz * 4)}`;
      let pool = this.schieber.get(key);
      if (!pool) this.schieber.set(key, pool = []);
      // den nächstgelegenen freien Schieber derselben Größe nehmen, damit er nicht über die Straße springt
      let s = null, bd = 36;
      for (const c of pool) { if (c.benutzt || !c.da) continue; const d = (c.x - h.x) ** 2 + (c.z - h.z) ** 2; if (d < bd) { bd = d; s = c; } }
      if (!s) s = pool.find((c) => !c.benutzt && !c.da);
      if (!s) {
        if (pool.length >= 40) continue;
        s = { body: this._koerper(this._kasten(Math.max(0.1, Math.round(h.hx * 4) / 4), Math.max(0.1, Math.round(h.hy * 4) / 4), Math.max(0.1, Math.round(h.hz * 4) / 4)), h.x, -200, h.z, null, J.EMotionType_Kinematic, SCHIEBER, { reib: 0.4 }), benutzt: false, da: false, x: 0, z: 0 };
        pool.push(s);
      }
      this._p.Set(h.x, h.y, h.z); this._q.Set(0, 0, 0, 1);
      const id = s.body.GetID();
      if (s.da && dt > 0) this.bi.MoveKinematic(id, this._p, this._q, dt);
      else this.bi.SetPositionAndRotation(id, this._p, this._q, J.EActivation_Activate);
      s.benutzt = true; s.da = true; s.x = h.x; s.z = h.z;
    }
    for (const pool of this.schieber.values()) for (const s of pool) if (!s.benutzt && s.da) {
      s.da = false; this._p.Set(s.x, -200, s.z); this._q.Set(0, 0, 0, 1);
      this._v.Set(0, 0, 0); this.bi.SetPositionAndRotation(s.body.GetID(), this._p, this._q, J.EActivation_DontActivate); this.bi.SetLinearAndAngularVelocity(s.body.GetID(), this._v, this._v);
    }
  }

  // Eine Runde. Liefert Ereignisse: { typ: 'fassZischt', k }, { typ: 'fassBumm', k, x, y, z }, { typ: 'weg', k }.
  // Danach stehen Ort (x, y, z) und Drehung (qx, qy, qz, qw) in jedem Körper; k.wach sagt, ob er sich bewegt.
  schritt(dt) {
    const e = this.e; this.e = [];
    if (dt > 0) this.jolt.Step(Math.min(dt, 0.05), dt > 0.025 ? 2 : 1);
    for (const liste of [this.teile, this.dinge]) for (const k of liste) {
      if (k.weg) continue;
      k.wach = k.body.IsActive();
      if (k.wach) {
        const p = k.body.GetPosition(), q = k.body.GetRotation();
        k.x = p.GetX(); k.y = p.GetY(); k.z = p.GetZ(); k.qx = q.GetX(); k.qy = q.GetY(); k.qz = q.GetZ(); k.qw = q.GetW();
      }
      if (k.y < -30) { this._weg(k); e.push({ typ: 'weg', k }); continue; }
      if (!k.ding) { k.rest -= dt; if (k.rest <= 0) { this._weg(k); e.push({ typ: 'weg', k }); } }
      else if (k.lunte >= 0) {
        k.lunte -= dt;
        if (k.lunte <= 0) { const x = k.x, y = k.y, z = k.z; this._weg(k); e.push({ typ: 'fassBumm', k, x, y, z }); this.stoss(x, y, z, SPRENG.radius, SPRENG.wucht, 60); for (const n of this.e) e.push(n); this.e = []; }
      }
    }
    if (e.some((x) => x.typ === 'weg' || x.typ === 'fassBumm')) { this.teile = this.teile.filter((k) => !k.weg); this.dinge = this.dinge.filter((k) => !k.weg); }
    return e;
  }

  // Wegnehmen: 'teile' (Wracks), 'dinge' oder beides.
  leeren(was = 'alles') {
    if (was !== 'dinge') { for (const k of this.teile) this._weg(k); this.teile.length = 0; }
    if (was !== 'teile') { for (const k of this.dinge) this._weg(k); this.dinge.length = 0; }
    this.e.length = 0;
  }
}

// Vektor (x, y, z) mit der Quaternion (qx, qy, qz, qw) drehen
function _dreh(x, y, z, qx, qy, qz, qw) {
  const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  return { x: x + qw * tx + (qy * tz - qz * ty), y: y + qw * ty + (qz * tx - qx * tz), z: z + qw * tz + (qx * ty - qy * tx) };
}
