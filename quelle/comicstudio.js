// The photographer of the comic page. A moment of a run is staged again at the place where it happened, with posed figures and a camera
// of its own (never the player's view), so that every panel tells something. Several angles are tried, bad pictures (too bright, too
// dark, blurred, a wall in the way, too much like another one) are thrown away, the best is turned into a drawing.
//   studio.plane(moments); studio.schritt() once a frame before the picture is drawn, true while there is work; studio.rest() all at once
// Every moment gets m.foto = { bild: canvas, figur: canvas with only the figures (transparent) } or stays without.
import * as THREE from 'three';
import { Heldfigur } from './szenenfigur.js';
import { heldStoff } from './szenenteile.js';
import { blickNeu, blickSchritt } from './sicht.js';
import { note, spur, gleich, zeichnung, ausschnitt } from './comicfilter.js';

export const B = 1080, H = 720, SCHICHT = 9;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _v = V(), _w = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), { sin, cos, PI, atan2, hypot, max, min } = Math;
const leinwand = (b = B, h = H) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const zufall = (s) => () => { s = (s * 16807 + 11) % 2147483647; return (s % 10000) / 10000; };

// poses of the hero: hands in the space of the chest, feet in the space of the figure
const POSEN = {
  sprung(J) { J.dreh('rumpf', 0.3, -0.35, 0.1).dreh('kopf', 0.05, 0.25, 0).arm('r', [-0.22, 0.86, 0.12]).arm('l', [0.1, 0.72, 0.24]).bein('l', [0.16, 0.42, 0.42]).bein('r', [-0.16, 0.22, -0.52], 1, [-0.2, -0.4, 1]); J.gesicht && J.gesicht.zeige({ zorn: 1, brauen: -0.4, mund: 0.9 }); },
  schlag(J) { J.dreh('rumpf', 0.28, 0.5, 0).dreh('kopf', 0, -0.35, 0).arm('r', [-0.05, 0.3, 0.62]).arm('l', [0.3, 0.22, 0.5]).bein('l', [0.2, 0.08, 0.5]).bein('r', [-0.24, 0.1, -0.5], 1, [-0.2, 0.2, 1]); J.gesicht && J.gesicht.zeige({ zorn: 1, mund: 0.6 }); },
  stand(J) { J.dreh('rumpf', -0.04, 0.2, 0).dreh('kopf', -0.12, -0.1, 0).arm('r', [-0.46, 0.02, 0.26]).arm('l', [0.4, -0.16, 0.12]).bein('l', [0.24, 0.07, 0.16]).bein('r', [-0.24, 0.07, -0.12]); J.gesicht && J.gesicht.zeige({ zorn: 0.6 }); },
  faellt(J) { J.dreh('rumpf', -0.3, 0.15, 0.1).dreh('kopf', -0.35, 0.3, 0).arm('r', [-0.75, 0.42, -0.05]).arm('l', [0.72, 0.3, 0.2]).bein('l', [0.24, 0.3, 0.72]).bein('r', [-0.22, 0.14, 0.42]); J.gesicht && J.gesicht.zeige({ brauen: 0.7, mund: 0.9, lid: 0.35 }); },
};

// how high the hero stands in the picture (share of its height), by the shape of the panel it goes into
const HOEHE = { hieb: 0.6, boss: 0.46, serie: 0.5, ende: 0.5, start: 0.7 };

// same number of pixels for every shape of panel
const klemm = (v, a, b) => max(a, min(b, v));
const masse = (f) => { const b = Math.sqrt(B * H * (f || B / H)); return [Math.round(b), Math.round(B * H / b)]; };

export class Studio {
  // d: { renderer, scene, himmel: sky dome object or null, modell: held_funke, axt: () => Object3D, gegner(art): figure, boss(wer): figure, raum, extra, verstecke: () => [objects], plaetze(x, z): [{ x, z }] }
  constructor(d) {
    this.d = d; this.arbeit = []; this.fertige = []; this.kam = new THREE.PerspectiveCamera(50, B / H, 0.1, 3200); this.mk = this.kam.clone(); this.mk.layers.set(SCHICHT);
    this.weiss = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, side: THREE.DoubleSide }); this.buehne = new THREE.Group(); this.schwarz = this.weiss.clone(); this.schwarz.color.set(0);
  }
  plane(L) { this.arbeit = L.map((m) => ({ m, n: 0, best: null, mass: masse(m.form) })); this.fertige = []; }
  get offen() { return this.arbeit.length > 0; }
  rest() { let n = 0; while (this.arbeit.length && n++ < 90) this.schritt(); }
  // one picture, or the finish of one moment
  schritt() {
    const A = this.arbeit[0]; if (!A) return false;
    try {
      if (!A.szene) { this.kam.aspect = this.mk.aspect = A.mass[0] / A.mass[1]; for (let i = 0; i < 4 && !A.szene; i++) A.szene = this._stelle(A.m); if (!A.szene) { this.arbeit.shift(); return this.offen; } }
      const S = A.szene, k = S.kameras[A.n++]; S.mass = A.mass;
      if (k) {
        const c = this._foto(S, k, false), z = ausschnitt(c, 96, 64), n = note(z) + (k.frei || 0), s = spur(z), doppelt = this.fertige.some((f) => gleich(f.spur, s));
        if (!A.best || n - (doppelt ? 50 : 0) > A.best.n) A.best = { n: n - (doppelt ? 50 : 0), c, k, s };
        if (A.best.n < 90 || A.n < 2) return true;
      }
      const T = A.best; this.arbeit.shift();
      if (T && T.n > 20) { A.m.note = Math.round(T.n); A.m.foto = zeichnung(T.c, this._foto(S, T.k, true)); A.m.foto.roh = T.c; A.m.foto.fokus = T.k.fokus; this.fertige.push({ spur: T.s }); }
      this._ab(S);
    } catch (e) { console.warn('comic picture', e); this.arbeit.shift(); }
    return this.offen;
  }

  // --- staging
  _held() {
    const wer = this.d.wer ? this.d.wer() : 'funke';
    if (this.J === undefined || this.wer !== wer) {
      this.J = null; this.wer = wer; const M = typeof this.d.modell === 'function' ? this.d.modell() : this.d.modell;
      if (M) { const J = this.J = new Heldfigur(M, heldStoff); J.waffe(false); if (J.rueckenaxt) J.rueckenaxt(false); this.axt = this.d.axt && this.d.axt(); }
    }
    return this.J;
  }
  // free length from (x, z) in direction w at chest height
  _weit(x, y, z, w, l) { const r = this.d.raum.strahl(x, y + 1.1, z, cos(w), 0, sin(w), l, this.d.extra ? this.d.extra() : null); return r ? (r.t ?? l) : l; }
  // where to stage it: near the real place, with room in front
  _platz(m) {
    const L = [{ x: m.x, y: m.y || 0, z: m.z }, ...(m.fern ? [] : this.d.plaetze(m.x, m.z).map((q) => ({ ...q, y: 0 })))]; let best = null;
    for (const [i, q] of L.entries()) if (!(m.nicht || []).includes(i)) for (let j = 0; j < 12; j++) {
      const w = (m.w || 0) + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * PI / 6, vor = this._weit(q.x, q.y, q.z, w, 14), hin = this._weit(q.x, q.y, q.z, w + PI, 6), s = this._weit(q.x, q.y, q.z, w + PI / 2, 6) + this._weit(q.x, q.y, q.z, w - PI / 2, 6);
      const n = min(vor, 11) * 2 + min(hin, 5) + min(s, 10) - j * 0.25 - i * 0.9 - (hin < 2.4 ? 9 : 0) - (vor < 5 ? 9 : 0); if (!best || n > best.n) best = { ...q, w, vor, n, i };
    }
    if (best) (m.nicht = m.nicht || []).push(best.i);   // no angle there? the next place
    return best;
  }
  _stelle(m) {
    const J = this._held(), P = this._platz(m), G = this.buehne, r = zufall(1 + Math.round(Math.abs(m.x * 31 + m.z * 17) + m.ebene * 101)); G.clear(); if (!P || !J) return null;
    const c = cos(P.w), s = sin(P.w); m.boden = P.y; const ort = (vor, seit, y = 0) => V(P.x + c * vor - s * seit, P.y + y, P.z + s * vor + c * seit), fig = [], S = { m, fig, kameras: [] };
    const held = (pose, vor, seit, y, blick, kipp = 0) => { J.neu(); POSEN[pose](J); G.add(J.o); J.o.position.copy(ort(vor, seit, y)); J.o.rotation.set(0, atan2(c, s) + blick, 0); if (kipp) J.o.rotateX(kipp); J.o.visible = true; fig.push(J.o); return J.o; };
    const axt = (zwei, dir) => { const A = this.axt; if (!A) return; J.o.updateMatrixWorld(true); J.hand('r', _v); J.hand('l', _w); const D = dir ? V(...dir).applyQuaternion(J.o.quaternion).normalize() : _v.clone().sub(_w).normalize(); A.quaternion.setFromUnitVectors(V(0, 0, -1), D).multiply(_q.setFromEuler(_e.set(0, 0, PI + 0.25))); A.position.copy(_v).addScaledVector(D, zwei ? 0.12 : 0.2); A.visible = true; G.add(A); fig.push(A); };
    const gegner = (art, vor, seit, y, blick, dreh = null) => { const o = art.boss ? this.d.boss(art.boss) : this.d.gegner(art.art || art); if (!o) return null; o.position.copy(ort(vor, seit, y)); o.rotation.set(0, atan2(-s, c) + blick, 0); if (dreh) { o.rotateZ(dreh[0]); o.rotateX(dreh[1]); } if (o.userData.pose) { const g = { art: art.art || art, a: { tempo: 3, h: 1.9, r: 0.5, aegis: true, ...(this.d.werte ? this.d.werte(art.boss ? { schaffner: 'commander', architekt: 'engineer' }[art.boss] : art.art || art) : null) }, nick: 0, zuck: null, starr: 0, staunt: 0, furcht: 0, feuerUhr: 1, nr: 1, k: { x: 0, y: 0, z: 0, boden: true }, gang: 1.1, tempo: dreh ? 3 : 0, az: dreh ? 'wankt' : 'zielt', at: 1, atVoll: 1, leben: 1, max: 1, ruestung: 1, teile: null, gier: 0 }; try { const p = o.position.clone(), q = o.quaternion.clone(); for (let i = 0; i < 8; i++) o.userData.pose(g, { feuer: 0 }, 0.1); o.position.copy(p); o.quaternion.copy(q); } catch (e) { /* its resting pose will do */ } } G.add(o); fig.push(o); return o; };
    const W = m.gegner && m.gegner.length ? m.gegner : ['trooper', 'trooper'], weit = min(P.vor, 9);
    let w0 = null, nah = 1, gesicht = 1;   // w0: the opponent that has to be in the picture; gesicht: how much the hero's face matters
    if (m.art === 'ende' && !m.raus) {   // thrown back, the one who did it stands over him
      held('faellt', 0, 0, 0.6, 0, -0.55); axt(false, [-0.7, 0.5, 0.5]); this.axt && this.axt.position.add(V(0, 0.55, 0)); w0 = gegner(W[0], W[0].boss ? 3.2 : 2.3, 0.3, 0, PI); if (W[1]) gegner(W[1], 5, -2.2, 0, PI); if (W[2]) gegner(W[2], 5.6, 2.4, 0, PI);
    } else if (m.art === 'ende' || m.art === 'start') {   // walks out, the city behind him
      held('stand', 0, 0, 0, 0); axt(false, [-0.25, 0.75, 0.3]); nah = 1.15; gesicht = 3;
    } else if (m.art === 'boss') {   // the boss fills the picture, the hero comes at it from below
      w0 = gegner(W[0], 2.9, 0, 0, PI + 0.2); held('sprung', 0.2, 0.2, 0.75, 0, 0.1); axt(true); gesicht = 0.4;
    } else if (m.art === 'serie') {   // the pack goes flying
      held('schlag', 0, 0, 0, 0); axt(true); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.5, l = 1.9 + (i % 3) * 0.9, o = gegner(W[i % W.length], min(weit, l), sin(a) * l, 0.3 + r() * 1.7, PI + (r() - 0.5) * 2, [0.5 + r() * 1.1, (r() - 0.5) * 1.6]); if (i === 2) w0 = o; }
    } else {   // the leap with the axe: hardest hit, the big panel
      held('sprung', 0, 0, 1.05, 0, 0.12); axt(true); w0 = gegner(W[0], 1.9, 0, 0, PI, [0.3, 0.1]); for (let i = 1; i < 4; i++) gegner(W[i % W.length], min(weit, 3.4 + i * 0.8), (i - 2) * 2, 0, PI + (i - 2) * 0.3);
    }
    G.traverse((o) => { const t = o.material && [].concat(o.material).every((q) => q.transparent && q.opacity < 0.95 || q.isShaderMaterial && q.transparent || q.visible === false); if (t) o.layers.disable(SCHICHT); else o.layers.enable(SCHICHT); }); G.updateMatrixWorld(true);   // shields and glows are no part of the silhouette
    this._kameras(S, J.o, w0, r, nah, gesicht); return S.kameras.length ? S : null;
  }
  // Angles are not laid down but searched: 220 random ones around the two that matter, judged by where they land in the picture.
  _kameras(S, held, gegen, r, nah, gesicht) {
    const kasten = (o) => { const b = new THREE.Box3().setFromObject(o); if (b.isEmpty() || !Number.isFinite(b.min.x + b.max.x)) { b.min.copy(o.position).add(V(-0.4, 0, -0.4)); b.max.copy(o.position).add(V(0.4, 1.9, 0.4)); } return b; };
    const A = kasten(held), G = gegen && kasten(gegen), mitte = A.getCenter(V()), x = this.d.extra ? this.d.extra() : null, K = this.kam; if (G) mitte.lerp(G.getCenter(V()), 0.42);
    const vorn = V(0, 0, 1).applyQuaternion(held.quaternion).setY(0).normalize(), gross = max(A.max.y - A.min.y, G ? (G.max.y - G.min.y) * 0.8 : 0), L = [], ziel = (b) => b.getCenter(V());
    const rahmen = (b) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { _v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(K); if (_v.z > 1) return null; x0 = min(x0, _v.x); x1 = max(x1, _v.x); y0 = min(y0, _v.y); y1 = max(y1, _v.y); } return { x0, x1, y0, y1, x: (x0 + x1) / 2, h: (y1 - y0) / 2 }; };
    const aus = (f) => max(0, f.x1 - 0.96) + max(0, -0.96 - f.x0) + max(0, f.y1 - 0.96) + max(0, -0.96 - f.y0), sieht = (von, p) => this.d.raum.sicht(von.x, von.y, von.z, p.x, p.y, p.z, x);
    for (let i = 0; i < 220; i++) {
      const w = r() * PI * 2, l = gross * (0.9 + r() * 2.1) / nah, von = V(mitte.x + cos(w) * l, S.m.boden + 0.3 + r() * r() * 2.2, mitte.z + sin(w) * l), auf = mitte.clone().add(V(0, (r() - 0.3) * 0.3, 0)), fov = 46 + r() * 22, roll = (r() - 0.5) * 0.3;
      K.position.copy(von); K.up.set(0, 1, 0); K.lookAt(auf); K.rotateZ(roll); K.fov = fov; K.updateProjectionMatrix(); K.updateMatrixWorld(true); const a = rahmen(A), g = G && rahmen(G); if (!a || (G && !g)) continue;
      let n = 60 - Math.abs(a.h - HOEHE[S.m.art]) * 70 - aus(a) * 60; if (g) n -= aus(g) * 40 + Math.abs(g.h - (S.m.art === 'boss' ? 0.8 : HOEHE[S.m.art])) * (S.m.art === 'boss' ? 50 : 34) + max(0, (S.m.art === 'boss' ? 0.5 : 0.42) - Math.abs(a.x - g.x)) * (S.m.art === 'boss' ? 100 : 90);
      if (g) n += klemm(von.distanceTo(ziel(G)) - von.distanceTo(ziel(A)), -2, 2.5) * (S.m.art === 'hieb' ? 2 : 7);   // the hero nearer than the big one
      n += gesicht * 14 * max(-0.6, _v.copy(von).sub(ziel(A)).setY(0).normalize().dot(vorn)); if (n < 5) continue;
      if ([[0.85, 0.15, 0.5], [0.15, 0.15, 0.5], [0.5, 0.8, 0.15], [0.5, 0.8, 0.85]].some(([u, v, t]) => !sieht(von, V(A.min.x + (A.max.x - A.min.x) * u, max(S.m.boden + 0.25, A.min.y + (A.max.y - A.min.y) * v), A.min.z + (A.max.z - A.min.z) * t)))) continue;
      if (!sieht(von, ziel(A)) || !sieht(von, V(ziel(A).x, A.max.y - 0.1, ziel(A).z)) || (G && !sieht(von, ziel(G)))) continue;
      const u = (v) => max(0, min(1, v)), f0 = g || a; L.push({ von, auf, fov, roll, n, w, fokus: { x0: u((min(a.x0, f0.x0) + 1) / 2), x1: u((max(a.x1, f0.x1) + 1) / 2), y0: u((1 - max(a.y1, f0.y1)) / 2), y1: u((1 - min(a.y0, f0.y0)) / 2), hx: u((a.x + 1) / 2), koepfe: [a, f0].map((q) => [u((q.x + 1) / 2), u((1 - q.y1) / 2 + q.h * 0.14)]) } });
    }
    L.sort((p, q) => q.n - p.n); for (const k of L) if (S.kameras.length < 6 && S.kameras.every((q) => Math.abs(atan2(sin(q.w - k.w), cos(q.w - k.w))) > 0.35)) S.kameras.push({ ...k, frei: (k.n - 60) * 0.5 });
  }
  _ab() { this.buehne.clear(); this.d.scene.remove(this.buehne); }

  // --- the picture itself: drawn on the game's own canvas, copied, and painted over by the next frame
  _foto(S, k, maske) {
    const [B, H] = S.mass;
    const { renderer: R, scene, himmel } = this.d, K = maske ? this.mk : this.kam; K.position.copy(k.von); K.up.set(0, 1, 0); K.lookAt(k.auf); K.rotateZ(k.roll || 0); K.fov = k.fov; K.updateProjectionMatrix(); K.updateMatrixWorld(true);
    // loose instances in the scene are shards, casings and the live enemies: out of the picture
    const weg = [...this.d.verstecke(), ...scene.children.filter((o) => o.isInstancedMesh && o.name !== 'bodenschatten')].filter((o) => o && o.visible); for (const o of weg) o.visible = false; scene.add(this.buehne);
    const pr = R.getPixelRatio(), W = R.domElement.width, Hh = R.domElement.height, f = min(1, W / B, Hh / H), b = Math.floor(B * f), h = Math.floor(H * f), ziel = R.getRenderTarget(), hg = scene.background, om = scene.overrideMaterial, vp = R.getViewport(new THREE.Vector4()), farbe = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), ho = himmel && himmel.position.clone(), nebel = scene.fog, auto = R.autoClear;
    R.setRenderTarget(null); R.autoClear = true; R.setViewport(0, 0, b / pr, h / pr); R.setScissorTest(false);
    if (maske) { scene.background = null; scene.overrideMaterial = this.weiss; R.setClearColor(0x000000, 1); } else { blickNeu(); blickSchritt(K); if (himmel) himmel.position.copy(K.position); if (R.shadowMap.enabled) R.shadowMap.needsUpdate = true; }
    if (maske) {   // first everything else in black, so that a wall in front of a figure cuts into it
      this.buehne.visible = false; scene.overrideMaterial = this.schwarz; K.layers.set(0); R.render(scene, K); this.buehne.visible = true; scene.overrideMaterial = this.weiss; K.layers.set(SCHICHT); R.autoClear = false;
    }
    R.render(scene, K);
    const c = leinwand(B, H); c.getContext('2d').drawImage(R.domElement, 0, Hh - h, b, h, 0, 0, B, H);
    scene.background = hg; scene.overrideMaterial = om; scene.fog = nebel; R.setClearColor(farbe, al); R.setViewport(vp); R.setRenderTarget(ziel); R.autoClear = auto; if (himmel) himmel.position.copy(ho); for (const o of weg) o.visible = true; scene.remove(this.buehne); blickNeu();
    return c;
  }
}
