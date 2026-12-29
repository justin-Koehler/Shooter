// The picture side of the step kinds in schritte2.js: patrols, the excavator, standing against Volta, the special
// bosses, falling ceilings. Mixed into the director (ereignisse2.js), so a step only ever talks to w.regie.
import * as THREE from 'three';
import { FEINDE } from './figuren2.js';
import { KEGEL } from './schritte2.js';

const M = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
const S = (farbe, rau = 0.7, met = 0.1) => new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: met });
const kiste = (o, m, b, h, t, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), m); q.position.set(x, y, z); q.castShadow = true; o.add(q); return q; };
const BAGGER = { auge: 2.75, tempo: 2.6, weit: 6.5, takt: 1.15, treffer: 0.55, schaden: 420, halde: 5 };
const zufall = (n) => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };

export const REGIE2 = {
  feind(art) { return (FEINDE[art] || FEINDE.verwahrer)(this.W); },
  gerettet() { if (this.S) this.S.klang.geschafft(); },
  // is the player making noise? (a shot, not the axe)
  lautstark() { const S = this.S; return !!S && S.eingabe.feuer && S.lauf.waffen !== 'keine' && !(S.axt && S.waffe && S.waffe() === 'axt'); },
  // a step ends early (the player fell): take down what it put up
  schrittEnde() { this.streifeWeg(); this.baggerWeg(); this.fallWeg(); this.endkampfAus(); this.axt(false); if (this.voltaDa) { this.voltaDa = false; this.abgang('volta'); } this.haltUhr = 0; if (this.S) this.S.lauf.nutzt = false; },

  // ---- patrols ----
  streife(wachen) {
    this.streifeWeg(); this.wachen = wachen.map((w, i) => {
      const A = this.besetzung({ wer: w.wer || 'laeufer', id: `streife${i}`, ort: [w.weg[0][0], w.weg[0][1], w.y || 0], traegt: w.traegt });
      const n = 24, F = new THREE.BufferGeometry(), p = [0, 0, 0], ix = [];
      for (let k = 0; k <= n; k++) { const a = -KEGEL.winkel + 2 * KEGEL.winkel * k / n; p.push(Math.sin(a) * KEGEL.weit, 0, Math.cos(a) * KEGEL.weit); if (k) ix.push(0, k, k + 1); }
      F.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); F.setIndex(ix);
      const kegel = this.dazu(new THREE.Mesh(F, M({ color: 0xffb04a, opacity: 0.2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })));
      kegel.renderOrder = 3; return { A, kegel, x: A.x, z: A.z };
    });
  },
  streifeBild(L, auf) {
    if (!this.wachen) return;
    L.forEach((p, i) => {
      const w = this.wachen[i]; if (!w) return;
      const v = Math.hypot(p.x - w.x, p.z - w.z); w.x = p.x; w.z = p.z;
      w.A.x = p.x; w.A.z = p.z; w.A.gier = p.gier; if (v > 0.002) { w.ph = (w.ph || 0) + v * 2.1; w.A.o.userData.gehe(Math.sin(w.ph) * 0.4); w.lief = true; } else if (w.lief) { w.lief = false; w.A.o.userData.pose(w.A.pose); }
      w.kegel.position.set(p.x, w.A.y + 0.09, p.z); w.kegel.rotation.y = p.gier;
      w.kegel.material.color.setHex(auf > 0.02 ? 0xff4030 : 0xffb04a); w.kegel.material.opacity = 0.2 + auf * 0.3;
    });
    const S = this.S; if (!S) return;
    if (auf > 0.02) { S.anzeige.hinweis(auf > 0.65 ? 'They see you!' : 'Something moved…', 0.2); if ((this.piep = (this.piep || 0) - auf) < 0) { this.piep = 9; S.klang.warnung(4); } }
  },
  streifeWeg() { if (!this.wachen) return; this.wachen.forEach((w, i) => { this.abgang(`streife${i}`); this.fort(w.kegel); }); this.wachen = null; },

  // ---- the excavator (Buried) ----
  bagger(d) {
    this.baggerWeg(); const S = this.S; if (!S) return;
    const gelb = S_(0xf2b21a, 0.45), dunkel = S_(0x23262c, 0.6, 0.3), stahl = S_(0x8a9098, 0.4, 0.7), k = new THREE.Group();
    // the cab: posts, a dashboard, a roof edge; the arm hangs on the right with its shovel
    kiste(k, dunkel, 0.07, 2.2, 0.07, -0.95, 0.1, -0.95); kiste(k, dunkel, 0.07, 2.2, 0.07, 0.72, 0.1, -0.95); kiste(k, gelb, 1.9, 0.12, 0.3, -0.1, 0.86, -0.95); kiste(k, gelb, 1.9, 0.34, 0.25, -0.1, -0.86, -0.98); kiste(k, dunkel, 0.5, 0.2, 0.2, -0.35, -0.62, -0.95);
    const arm = new THREE.Group(); arm.position.set(1.25, -0.5, -1.2); k.add(arm);
    const a1 = kiste(arm, gelb, 0.3, 0.38, 2.4, 0, 0.7, -1.0); a1.rotation.x = 0.55; const a2 = kiste(arm, gelb, 0.24, 1.7, 0.28, 0, 0.55, -2.35); a2.rotation.x = -0.25;
    const L = new THREE.Group(); L.position.set(0, -0.35, -2.6); arm.add(L); kiste(L, stahl, 0.95, 0.7, 0.08, 0, 0, 0.3); kiste(L, stahl, 0.95, 0.08, 0.7, 0, -0.33, -0.02); for (const x of [-0.47, 0.47]) kiste(L, stahl, 0.05, 0.62, 0.6, x, -0.03, 0); for (let i = 0; i < 4; i++) kiste(L, dunkel, 0.09, 0.07, 0.24, -0.36 + i * 0.24, -0.33, -0.46);
    k.traverse((q) => { q.castShadow = false; }); S.kamera.add(k); if (!S.kamera.parent) this.W.scene.add(S.kamera);
    const beton = [S_(0x8d8a84, 0.95), S_(0x6f6b66, 0.95), S_(0xa09a90, 0.95)], H = d.halden.map((o, h) => {
      const g = this.dazu(new THREE.Group()), T = [];
      for (let i = 0; i < 26; i++) { const r = Math.sqrt(zufall(i + h * 40)) * 2.3, a = i * 2.4, b = 0.4 + zufall(i * 3 + h) * 0.9, q = new THREE.Mesh(new THREE.BoxGeometry(b, 0.25 + zufall(i * 5) * 0.4, b * (0.6 + zufall(i * 7) * 0.6)), beton[i % 3]); q.position.set(Math.cos(a) * r, Math.max(0.12, (2.3 - r) * 0.55 * zufall(i * 11 + h) + 0.15), Math.sin(a) * r); q.rotation.set(zufall(i) - 0.5, zufall(i + 9) * 6, zufall(i + 5) - 0.5); q.castShadow = q.receiveShadow = true; g.add(q); T.push(q); }
      for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 5), S_(0x7a4a30, 0.8, 0.4)); s.position.set((zufall(i + h) - 0.5) * 2.4, 1, (zufall(i + 7) - 0.5) * 2.4); s.rotation.set(zufall(i) - 0.5, 0, zufall(i * 4) - 0.5); g.add(s); T.push(s); }
      g.position.set(o[0], 0, o[1]); return { g, T, rest: BAGGER.halde, x: o[0], z: o[1], bis: 1 };
    });
    this.bg = { k, arm, L, H, uhr: 9, frei: [], v: [S.spieler.laufTempo, S.spieler.rennTempo, S.spieler.sprungKraft], staerke: S.gefecht.schlacht.staerke, w: S.lauf.waffen };
    S.spieler.auge = BAGGER.auge; S.spieler.laufTempo = BAGGER.tempo; S.spieler.rennTempo = BAGGER.tempo * 1.25; S.spieler.sprungKraft = 0; S.lauf.waffen = 'keine'; S.gefecht.schlacht.staerke = this.bg.staerke * 0.45;
    if (this.W.taste) this.W.taste(null);
  },
  baggerSchritt(dt) {
    const B = this.bg, S = this.S; if (!B) return { H: [], frei: [] };
    B.frei.length = 0; B.uhr += dt; S.spieler.auge = BAGGER.auge; const k = S.spieler.k, r = S.spieler.richtung;
    if (S.eingabe.feuer && B.uhr > BAGGER.takt && !S.lauf.tot) { B.uhr = 0; B.traf = false; S.klang.schwung(true); }
    if (B.uhr > BAGGER.treffer && !B.traf && B.uhr < BAGGER.takt) {
      B.traf = true; let was = false; const vorn = (x, z, w, c) => { const dx = x - k.x, dz = z - k.z, l = Math.hypot(dx, dz) || 1; return l < w && (l < 2 || (dx * r.x + dz * r.z) / l > c * Math.hypot(r.x, r.z)); };
      for (const g of S.gefecht.schlacht.gegner) if (g.leben > 0 && vorn(g.k.x, g.k.z, BAGGER.weit, 0.55)) { was = true; const dx = g.k.x - k.x, dz = g.k.z - k.z, l = Math.hypot(dx, dz) || 1; S.gefecht.schlacht.treffe(g, BAGGER.schaden, false, false, 3, { x: dx / l * 15, z: dz / l * 15, y: 5 }); }
      B.H.forEach((h, i) => { if (h.rest > 0 && vorn(h.x, h.z, BAGGER.weit, 0.5)) { was = true; h.rest--; if (h.rest <= 0) B.frei.push(i); } });
      if (was) { S.klang.explosion(6, 0.8); S.spieler.beben = Math.min(1.2, S.spieler.beben + 0.7); }
    }
    for (const h of B.H) { const n = h.rest / BAGGER.halde; h.bis += (n - h.bis) * Math.min(1, dt * 4); h.T.forEach((q, i) => { q.visible = i / h.T.length < h.bis + 0.03; }); }
    const u = Math.min(1, B.uhr / BAGGER.takt), z = u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65, zu = B.uhr < BAGGER.takt;
    B.arm.rotation.x = zu ? (u < 0.35 ? z * 0.4 : 0.4 - Math.sin((u - 0.35) / 0.65 * Math.PI) * 0.95) : Math.sin(S.uhr * 1.7) * 0.015; B.arm.rotation.y = zu ? Math.sin(u * Math.PI) * 0.45 : 0; B.L.rotation.x = zu ? Math.sin(u * Math.PI) * 0.7 : 0;
    B.k.position.y = Math.hypot(S.eingabe.vor, S.eingabe.seit) > 0.1 || Math.abs(S.spieler.vx || 0) > 0.3 ? Math.sin(S.uhr * 19) * 0.006 : Math.sin(S.uhr * 31) * 0.0025;
    return B;
  },
  baggerWeg() { const B = this.bg, S = this.S; if (!B) return; this.bg = null; S.kamera.remove(B.k); B.H.forEach((h) => { if (h.rest > 0) this.fort(h.g); }); [S.spieler.laufTempo, S.spieler.rennTempo, S.spieler.sprungKraft] = B.v; S.spieler.auge = 1.66; S.lauf.waffen = B.w === 'keine' ? 'alle' : B.w; S.gefecht.schlacht.staerke = B.staerke; },

  // ---- standing against Volta ----
  voltaGegner(ort) { this.voltaDa = true; this.besetzung({ wer: 'volta', ort: [ort[0], ort[1], ort[2] || 0] }); const A = this.akteure.get('volta'); A.ab = [ort[0], ort[1]]; A.seite = 1; },
  standhalt(dt, s, d, hier) {
    const S = this.S, A = this.akteure.get('volta'); if (!S || !A) return null;
    const dx = hier.x - A.x, dz = hier.z - A.z, l = Math.hypot(dx, dz) || 1, r = S.spieler.richtung, zu = Math.atan2(dx, dz);
    const schaut = (-dx * r.x - dz * r.z) / (l * (Math.hypot(r.x, r.z) || 1)) > 0.8, hoch = S.eingabe.zweit && !S.lauf.tot, axt = this.axt(true);
    axt.position.y += ((hoch ? -0.08 : -0.42) - axt.position.y) * Math.min(1, dt * 12); axt.position.x += ((hoch ? 0.02 : 0.35) - axt.position.x) * Math.min(1, dt * 12); axt.rotation.z += ((hoch ? 1.25 : 0) - axt.rotation.z) * Math.min(1, dt * 12);
    A.gier = zu;
    let e = null;
    if (S.eingabe.feuer && !s.feuerte && l < 26 && schaut) { S.klang.schwung(false); e = 'schlag'; }
    s.feuerte = S.eingabe.feuer;
    if (!s.lade) {
      // she circles the player at eight metres, a little closer every time
      const w = 8.5 - Math.min(3.5, s.n * 0.3), a = Math.atan2(A.x - hier.x, A.z - hier.z) + A.seite * 0.35, zx = hier.x + Math.sin(a) * w - A.x, zz = hier.z + Math.cos(a) * w - A.z, zl = Math.hypot(zx, zz) || 1, v = Math.min(zl, 4.6 * dt), x0 = A.x, z0 = A.z, kk = A.k || (A.k = { x: A.x, y: A.y, z: A.z, vy: 0, r: 0.4, h: 1.8, boden: true });
      this.W.raum.bewege(kk, zx / zl * v, zz / zl * v, dt); A.x = kk.x; A.z = kk.z; A.y = kk.y; if (Math.hypot(A.x - x0, A.z - z0) < v * 0.3) A.seite = -A.seite; A.ph += dt * 9; A.o.userData.gehe(Math.sin(A.ph) * 0.5);
      if (s.uhr <= 0) { s.lade = 1; s.ladeT = s.ganz = Math.max(0.62, 1.15 - s.n * 0.05); A.o.userData.pose('zeig'); this.voltaLicht = this.dazu(this.leuchte('rgba(190,130,255,1)', 0.3)); S.klang.anlegen(l); }
      return e;
    }
    s.ladeT -= dt; const q = 1 - s.ladeT / s.ganz, L = this.voltaLicht; if (L) { L.position.set(A.x + Math.sin(zu) * 0.6, A.y + 1.35, A.z + Math.cos(zu) * 0.6); L.scale.setScalar(0.3 + q * 2.2); }
    if (s.ladeT > 0) return e;
    s.lade = 0; s.doppelt = !s.doppelt && s.n >= 4; s.uhr = s.doppelt ? 0.35 : 1.3 + Math.random() * 1.1; if (s.uhr > 1) A.seite = Math.random() < 0.5 ? 1 : -1;
    if (L) { this.fort(L); this.voltaLicht = null; }
    const v = [A.x, A.y + 1.35, A.z], y = S.spieler.k.y + 1.35; S.klang.blitzTakt();
    if (l < 30 && !this.W.raum.strahl(v[0], v[1], v[2], dx / l, (y - v[1]) / l, dz / l, l - 0.8)) {
      this.blitz(v, [hier.x - dx / l * 0.7, y, hier.z - dz / l * 0.7]);
      if (hoch && schaut) { S.klang.geblockt(); S.spieler.beben = Math.min(1, S.spieler.beben + 0.5); return 'block'; }
      this.schaden(20 + Math.min(10, s.n));
    }
    return e;
  },

  // ---- bosses with their own rule ----
  endkampf(s, d) {
    this.endkampfAus(); const S = this.S, g = s.g; if (!S || !g) return;
    const E = this.ek = { g, s, d, teile: [], h: 0, bis: 1 };
    if (s.gross) return this._laternen(E, d);
    g.max = g.leben = d.leben || 900; g.ruestung0 = g.ruestung; g.a = { ...g.a, tempo: d.tempo || g.a.tempo, deckung: undefined };
    S.endgegner = { name: d.name, titel: d.titel || '', g, zuletzt: 0, haltung: 0, haltungMax: 100, zustand: 'kampf', phase: 1 };
    if (d.art === 'polier') {
      // three jamming masts feed him; while one still stands he only laughs at hits
      E.masten = (d.masten || []).map((o) => ({ id: this.W.masten ? this.W.masten(o) : S.gefecht.objekt('stoersender', o[0], o[1], 260), x: o[0], z: o[1] }));
      const strahl = M({ color: 0xff3a2a, blending: THREE.AdditiveBlending, opacity: 0.55 }); for (const m of E.masten) { m.bild = this.dazu(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), strahl)); }
      g.wehr = (w) => (E.masten.some((m) => m.da !== false) ? (E.klang = 0.3, 0) : w);
    }
  },
  _laternen(E, d) {
    if (d.art !== 'foundation') return;
    const S = this.S, F = 0.35, L = d.laternen || []; E.L = L.map((o) => { const g = this.dazu(new THREE.Group()), p = S_(0x1c2028, 0.5, 0.5); kiste(g, p, 0.12, 2.6, 0.12, 0, 1.3, 0); kiste(g, p, 0.6, 0.08, 0.6, 0, 3.1, 0); const glas = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 8), new THREE.MeshBasicMaterial({ color: 0x3a3f48 })); glas.position.y = 2.82; g.add(glas); g.position.set(o[0], 0, o[1]); return { o, g, glas, an: false }; });
    E.g.wehr = (w) => w * (F + (1 - F) * E.s.an.size / Math.max(1, L.length));
  },
  endkampfSchritt(dt, s, d, hier) {
    const E = this.ek, S = this.S; if (!E || !S) return; const g = E.g; s.t0 = (s.t0 || 0) + dt;
    if (E.masten) {
      let n = 0; for (const m of E.masten) { if (m.da === false) continue; if (!S.gefecht.dinge.lebt(m.id)) { m.da = false; this.fort(m.bild); S.klang.taumeln(); continue; } n++; const y0 = 2.6, dx = g.k.x - m.x, dy = g.k.y + 2 - y0, dz = g.k.z - m.z, l = Math.hypot(dx, dy, dz); m.bild.position.set(m.x + dx / 2, y0 + dy / 2, m.z + dz / 2); m.bild.scale.set(1, l, 1); m.bild.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / l, dy / l, dz / l)); if (n === 1) this.W.marke([m.x, m.z]); }
      S.endgegner.titel = n ? `Shielded – cut the masts (${n} left)` : d.titel || ''; if (E.klang > 0 && (E.klang -= dt) <= 0) S.klang.geblockt();
      if (!n && E.vorher) { this.W.marke(d.ort); this.starte({ was: 'beben', stark: 0.5, dauer: 0.6 }); } E.vorher = n;
    }
    if (E.L) {
      const l = E.L.findIndex((q) => !q.an && Math.hypot(q.o[0] - hier.x, q.o[1] - hier.z) < 2.6), soll = d.sekunden || 1.1;
      if (this.W.taste && (l >= 0) !== E.nah) { E.nah = l >= 0; this.W.taste(E.nah ? [{ k: ['E'], t: 'Hold – Light the lantern' }] : null); }
      const h = this.haelt(dt, l >= 0);
      if (l >= 0 && h >= soll) { const q = E.L[l]; q.an = true; s.an.add(l); this.haltUhr = 0; q.glas.material.color.setHex(0xffd27a); const w = this.dazu(this.leuchte('rgba(255,190,90,1)', 3.4)); w.position.set(q.o[0], 2.8, q.o[1]); E.teile.push(w); S.klang.geschafft(); const z = (d.namen || [])[s.an.size - 1]; if (z) this.W.funk('benno', z, 'jetzt'); }
      const o = E.L.filter((q) => !q.an).sort((a, b) => Math.hypot(a.o[0] - hier.x, a.o[1] - hier.z) - Math.hypot(b.o[0] - hier.x, b.o[1] - hier.z))[0]; this.W.marke(o ? o.o : [g.k.x, g.k.z]);
    }
    if (S.endgegner) { S.endgegner.zuletzt *= 1 - Math.min(1, dt * 3); if (g.leben < (E.leben || g.leben)) S.endgegner.zuletzt += E.leben - g.leben; E.leben = g.leben; }
    if (d.art === 'wendt' && g.leben > 0) { const n = 1 - g.leben / g.max; g.a.tempo = (d.tempo || 5) * (1 + n * 0.25); }
  },
  endkampfAus() { const E = this.ek; if (!E) return; this.ek = null; for (const m of E.masten || []) this.fort(m.bild); if (E.L) for (const q of E.L) if (!q.an) this.fort(q.g); if (this.S) { this.S.endgegner = null; this.S.lauf.nutzt = false; } if (E.nah && this.W.taste) this.W.taste(null); },

  // ---- a ceiling that comes down ----
  fall(hier, r, warn, schaden) {
    const S = this.S; if (!S) return; const v = S.spieler, k = v.k;
    const x = hier.x + (v.vx || 0) * warn * 0.6 + (Math.random() - 0.5) * 2.2, z = hier.z + (v.vz || 0) * warn * 0.6 + (Math.random() - 0.5) * 2.2, y = (k.y || 0) + 0.08;
    const ring = this.dazu(new THREE.Mesh(new THREE.RingGeometry(r * 0.86, r, 40), M({ color: 0xff5a2a, opacity: 0.85 }))), fl = this.dazu(new THREE.Mesh(new THREE.CircleGeometry(r, 40), M({ color: 0xff3a1a, opacity: 0.12 }))), T = this.dazu(new THREE.Group());
    for (const q of [ring, fl]) { q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); } T.position.set(x, 12, z); for (let i = 0; i < 7; i++) { const b = kiste(T, S_(i % 2 ? 0x4a4642 : 0x2e2a28, 0.95), 0.5 + zufall(i) * 1.1, 0.3, 0.5 + zufall(i + 3), (zufall(i + 5) - 0.5) * r, i * 0.25, (zufall(i + 8) - 0.5) * r); b.rotation.set(i, i * 2, i * 3); }
    let t = 0, unten = false; const F = { ring, fl, T, weg: () => { this.fort(ring); this.fort(fl); this.fort(T); } }; (this.faelle || (this.faelle = new Set())).add(F);
    this.takt((dt) => {
      if (!this.faelle.has(F)) return true; t += dt; fl.material.opacity = 0.12 + 0.35 * Math.min(1, t / warn); fl.scale.setScalar(Math.min(1, 0.2 + t / warn * 0.8));
      if (t > warn - 0.35) T.position.y = y + Math.max(0, (warn - t) / 0.35) ** 2 * 10;
      if (t >= warn && !unten) { unten = true; this.fort(ring); this.fort(fl); S.klang.explosion(Math.hypot(S.spieler.k.x - x, S.spieler.k.z - z), 0.9); S.spieler.beben = Math.min(1.4, S.spieler.beben + 0.6); if (Math.hypot(S.spieler.k.x - x, S.spieler.k.z - z) < r) this.schaden(schaden); }
      if (t > warn + 5) { F.weg(); this.faelle.delete(F); return true; } return false;
    });
  },
  fallWeg() { if (!this.faelle) return; for (const F of this.faelle) F.weg(); this.faelle.clear(); },
};
const stoffe = new Map();
function S_(farbe, rau, met) { const n = `${farbe}/${rau}/${met}`; if (!stoffe.has(n)) stoffe.set(n, S(farbe, rau, met)); return stoffe.get(n); }
