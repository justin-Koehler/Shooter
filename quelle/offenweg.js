// The way through the streets for the city map (Justin, city review V3, section 13: GPS route). Pure: takes the network of
// stadtplan.js (verkehrsnetz) as it is, so it follows when streets move.
const weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export class Wegplan {
  constructor(netz) {
    const P = this.P = [], N = this.N = [], neu = (x, z) => { P.push([x, z]); N.push([]); return P.length - 1; }, eins = (a, b) => { const d = weg(P[a], P[b]); N[a].push([b, d]); N[b].push([a, d]); };
    const S = netz.strassen.map((s) => s.punkte.map((p) => neu(p[0], p[2])).map((n, i, L) => { if (i) eins(L[i - 1], n); return n; }));
    for (const k of netz.kreuzungen) { const m = neu(k.x, k.z); for (const L of S) { let b = -1, w = k.r + 6; for (const n of L) { const d = weg(P[n], P[m]); if (d < w) { w = d; b = n; } } if (b >= 0) eins(m, b); } }
  }
  naechster(o) { let b = 0, w = Infinity; for (let i = 0; i < this.P.length; i++) { const d = weg(this.P[i], o); if (d < w && this.N[i].length) { w = d; b = i; } } return b; }
  // → { punkte: [[x, z] …] from a to b, laenge }; straight over open ground if that is not much longer than the way to the street
  route(a, b) {
    const luft = weg(a, b), s = this.naechster(a), z = this.naechster(b); if (luft < 40 || weg(a, this.P[s]) + weg(b, this.P[z]) > luft) return { punkte: [a, b], laenge: luft };
    const D = new Float64Array(this.P.length).fill(Infinity), V = new Int32Array(this.P.length).fill(-1), offen = new Set([s]); D[s] = 0;
    while (offen.size) { let n = -1, w = Infinity; for (const i of offen) { const f = D[i] + weg(this.P[i], b); if (f < w) { w = f; n = i; } } if (n === z) break; offen.delete(n); for (const [m, d] of this.N[n]) if (D[n] + d < D[m] - 1e-6) { D[m] = D[n] + d; V[m] = n; offen.add(m); } }
    if (D[z] === Infinity) return { punkte: [a, b], laenge: luft };
    const L = [b]; for (let n = z; n >= 0; n = V[n]) L.push(this.P[n]); L.push(a); L.reverse();
    const A = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const p = A.at(-1), q = L[i], r = L[i + 1], k = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); if (Math.abs(k) > 0.5 * weg(p, q)) A.push(q); } A.push(b);
    return { punkte: A, laenge: A.reduce((l, p, i) => (i ? l + weg(p, A[i - 1]) : 0), 0) };
  }
}
