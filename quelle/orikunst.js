// Oris gemaltes Papier: Bilder (Fasern, Tuschezeichnungen, goldene Säume) auf der Leinwand gemalt und Papier, das sich entlang
// echter Falzlinien faltet. Alles entsteht beim Start, nichts davon liegt im Download.
import * as THREE from 'three';
export const F = { elfenbein: '#F2E6CD', zinnober: '#BD3028', dunkelrot: '#741E29', gold: '#E5B653', hellgold: '#FFE29A', violett: '#241B35', tusche: '#211B26' };
export const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); }, ab = (x, a, b) => weich((x - a) / (b - a));

// Zufall mit festem Anfang: jedes Mal dasselbe Blatt
const wuerfel = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export function fasern(x, b, h, n = 260, stark = 0.1, saat = 7) {
  const r = wuerfel(saat); x.save(); x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = r() * b, v = r() * h, w = r() * 6.28, l = (0.03 + 0.09 * r()) * b; x.strokeStyle = r() < 0.5 ? `rgba(255,250,235,${stark * 1.3})` : `rgba(95,55,35,${stark})`; x.lineWidth = 0.6 + r() * 1.3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(w) * l * 0.5 + r() * 8, v + Math.sin(w) * l * 0.5, u + Math.cos(w + 0.5) * l, v + Math.sin(w + 0.5) * l); x.stroke(); }
  x.restore();
}
export const zug = (x, P, farbe, breit, zu = false) => { x.strokeStyle = farbe; x.lineWidth = breit; x.lineJoin = x.lineCap = 'round'; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); if (zu) x.closePath(); x.stroke(); };
export const flaeche = (x, P, farbe) => { x.fillStyle = farbe; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.fill(); };
// kleiner gefalteter Kranich als Strichzeichnung, Mitte (cx, cy), Größe s
export function kranichzug(x, cx, cy, s, farbe, breit) {
  const q = (L) => L.map(([a, b]) => [cx + a * s, cy + b * s]);
  zug(x, q([[-0.5, -0.12], [-0.12, 0.2], [0.16, 0.2], [0.5, -0.2], [0.02, 0.02], [-0.12, 0.2]]), farbe, breit); zug(x, q([[-0.02, 0.05], [-0.2, -0.48], [0.14, 0.02]]), farbe, breit); zug(x, q([[-0.5, -0.12], [-0.42, -0.2], [-0.62, -0.08]]), farbe, breit); zug(x, q([[-0.02, 0.05], [0.16, 0.2]]), farbe, breit * 0.7);
}
export function bild(b, h, malen, farbig = true) { const c = document.createElement('canvas'); c.width = b; c.height = h; malen(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); if (farbig) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const malstoff = (map, mehr = {}) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.14, flatShading: true, roughness: 0.88, metalness: 0, ...mehr });

// Papier aus Vielecken: jede Falz teilt sie an einer Linie und dreht eine Seite hoch. Falzen laufen nacheinander.
// falze: { p, r: Punkt und Richtung [x, z], w: Winkel }; die Seite rechts der umgekehrten Richtung klappt hoch
export class Falzpapier {
  constructor(ecken, falze, bildort = (x, z, seite) => [(x + 0.5) * 0.49 + 0.005 + (seite ? 0.5 : 0), 0.5 - z]) {
    this.falze = falze; let V = [{ p: ecken, u: ecken, zug: [] }];
    falze.forEach((f, k) => {
      const N = [], d = (q) => (q[0] - f.p[0]) * f.r[1] - (q[1] - f.p[1]) * f.r[0];
      for (const v of V) {
        const teil = (s) => { const p = [], u = []; v.p.forEach((a, i) => { const j = (i + 1) % v.p.length, b = v.p[j], da = d(a) * s, db = d(b) * s, ua = v.u[i], ub = v.u[j]; if (da >= -1e-6) { p.push(a); u.push(ua); } if ((da > 1e-6 && db < -1e-6) || (da < -1e-6 && db > 1e-6)) { const t = da / (da - db); p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); u.push([ua[0] + (ub[0] - ua[0]) * t, ua[1] + (ub[1] - ua[1]) * t]); } }); return p.length > 2 && Math.abs(p.reduce((A, a, i) => A + a[0] * p[(i + 1) % p.length][1] - a[1] * p[(i + 1) % p.length][0], 0)) > 1e-6 ? { p, u } : null; };
        const mit = teil(1), fest = teil(-1); if (fest) N.push({ ...fest, zug: v.zug });
        if (mit) { const flach = Math.abs(f.w) > 2.5; N.push({ p: flach ? mit.p.map((q) => { const t = (q[0] - f.p[0]) * f.r[0] + (q[1] - f.p[1]) * f.r[1], l = f.r[0] ** 2 + f.r[1] ** 2; return [2 * (f.p[0] + f.r[0] * t / l) - q[0], 2 * (f.p[1] + f.r[1] * t / l) - q[1]]; }) : mit.p, u: mit.u, zug: [...v.zug, k] }); }
      }
      V = N;
    });
    this.stuecke = V; const D = this.ecken = [], uv = []; for (const v of V) for (let i = 1; i < v.u.length - 1; i++) for (const seite of [0, 1]) for (const e of seite ? [0, i, i + 1] : [0, i + 1, i]) { const [x, z] = v.u[e]; D.push({ x, z, zug: v.zug }); uv.push(...bildort(x, z, seite)); }
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(D.length * 3), 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(D.length * 3), 3)); this.geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.falte(falze.map(() => 0));
  }
  // q aus der flachen Lage an seinen gefalteten Ort; zug: welche Falzen ihn bewegen. zu: Falz, vor der ein Umschlag geschlossen bleibt, auch wenn er sonst (t.offen) wieder aufgeht
  _lege(q, zug, t) { for (const k of zug) { const f = this.falze[k], u = f.zu && zug.includes(f.zu) ? Math.min(1, t[k] / (t.offen || 1)) : t[k]; q.x -= f.p[0]; q.z -= f.p[1]; q.applyAxisAngle(_a.set(f.r[0], 0, f.r[1]).normalize(), f.w * u); q.x += f.p[0]; q.z += f.p[1]; if (Math.abs(f.w) > 2.5) q.y += 0.007 * Math.min(1, t[k] * 1.5); } return q; }
  // ein Punkt nahe der Mittellinie (Hörner, Kamm): nur die Falzen quer dazu bewegen ihn
  lege(q, t) { return this._lege(q, this.falze.map((f, k) => k).filter((k) => { const f = this.falze[k]; return f.r[1] === 0 && (q.z - f.p[1]) * f.r[0] < 0; }), t); }
  // t: je Falz 0 (offen) bis 1 (gefaltet)
  falte(t) { const P = this.geo.attributes.position.array; this.ecken.forEach((e, i) => { this._lege(_v.set(e.x, 0, e.z), e.zug, t).toArray(P, i * 3); }); this.t = t; this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); }
  // schmale Streifen entlang jeder Falz (für goldene Linien): { geo, ecken, falz }
  naehte(breit) {
    const E = [], K = [];
    for (const v of this.stuecke) {
      const m = v.u.reduce((a, q) => [a[0] + q[0] / v.u.length, a[1] + q[1] / v.u.length], [0, 0]), R = v.u.map((q) => [...q]), an = v.u.map(() => []);
      this.falze.forEach((f, k) => { const l = Math.hypot(...f.r); R.forEach((q, i) => { if (Math.abs((q[0] - f.p[0]) * f.r[1] - (q[1] - f.p[1]) * f.r[0]) / l < 1e-4) an[i].push(k); }); if (v.zug.includes(k) && Math.abs(f.w) > 2.5) R.forEach((q) => { const t = ((q[0] - f.p[0]) * f.r[0] + (q[1] - f.p[1]) * f.r[1]) / l ** 2; q[0] = 2 * (f.p[0] + f.r[0] * t) - q[0]; q[1] = 2 * (f.p[1] + f.r[1] * t) - q[1]; }); });
      v.u.forEach((a, i) => { const j = (i + 1) % v.u.length, b = v.u[j]; for (const k of an[i]) if (an[j].includes(k)) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / l * breit, (b[0] - a[0]) / l * breit]; if ((m[0] - a[0]) * n[0] + (m[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]]; const c = [b[0] + n[0], b[1] + n[1]], d = [a[0] + n[0], a[1] + n[1]]; for (const q of [a, b, c, a, c, d]) { E.push({ x: q[0], z: q[1], zug: v.zug }); K.push(k); } } });
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(E.length * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(E.length * 4), 4)); return { geo, E, K };
  }
  naehteSetze(N, hell) { const P = N.geo.attributes.position.array, C = N.geo.attributes.color.array; N.E.forEach((e, i) => { this._lege(_v.set(e.x, 0, e.z), e.zug, this.t).toArray(P, i * 3); C[i * 4] = 1.25; C[i * 4 + 1] = 0.76; C[i * 4 + 2] = 0.24; C[i * 4 + 3] = hell[N.K[i]]; }); N.geo.attributes.position.needsUpdate = N.geo.attributes.color.needsUpdate = true; }
}
const _v = new THREE.Vector3(), _a = new THREE.Vector3();

// die Silhouette des Drachen, ein Schwung goldener Tusche
export const drachenbild = () => bild(512, 512, (x) => {
  const K = [[40, 480], [150, 478], [290, 440], [350, 360], [290, 285], [170, 265], [90, 200], [120, 110], [215, 70], [300, 92]], P = new THREE.CatmullRomCurve3(K.map(([a, b]) => new THREE.Vector3(a, b, 0))).getPoints(120).map((p) => [p.x, p.y]), n = P.length - 1;
  const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, t = i / n, d = 2 + 30 * Math.sin(Math.PI * Math.min(0.86, t * 0.92)) ** 0.7; L.push([p[0] + nx * d, p[1] + ny * d]); R.push([p[0] - nx * d, p[1] - ny * d]); if (i % 6 === 3 && t < 0.94) { zug(x, [L[i], [L[i][0] + nx * 17 - (b[0] - a[0]) / l * 13, L[i][1] + ny * 17 - (b[1] - a[1]) / l * 13]], F.gold, 6); } if (i % 5 === 0) zug(x, [[p[0] + nx * d * 0.7, p[1] + ny * d * 0.7], [p[0] + (b[0] - a[0]) / l * 10, p[1] + (b[1] - a[1]) / l * 10], [p[0] - nx * d * 0.7, p[1] - ny * d * 0.7]], 'rgba(229,182,83,.75)', 3.5); });
  flaeche(x, [...L, ...R.slice().reverse()], 'rgba(229,182,83,.16)'); zug(x, L, F.hellgold, 8); zug(x, R, F.gold, 6);
  const q = (A) => A.map(([a, b]) => [300 + a, 84 + b]); flaeche(x, q([[-10, -26], [30, -34], [70, -14], [122, -4], [128, 14], [70, 16], [112, 34], [50, 44], [-6, 32]]), 'rgba(229,182,83,.3)'); zug(x, q([[-10, -26], [30, -34], [70, -14], [122, -4], [128, 14], [70, 16], [112, 34], [50, 44], [-6, 32]]), F.hellgold, 8); zug(x, q([[22, -32], [-10, -62], [-52, -70]]), F.gold, 8); zug(x, q([[38, -30], [16, -70], [-16, -84]]), F.gold, 7); zug(x, q([[122, 8], [160, 34], [150, 76]]), F.gold, 4); zug(x, q([[40, -8], [58, -4]]), F.hellgold, 9);
  for (const [a, b] of [[320, 420], [118, 222]]) { zug(x, [[a, b], [a + 46, b + 30], [a + 30, b + 56]], F.gold, 8); for (const c of [-14, 2, 18]) zug(x, [[a + 30, b + 56], [a + 30 + c, b + 76]], F.gold, 5); }
});
