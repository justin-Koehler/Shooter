// AEGIS squads in the free city (Justin, 31 Dec): a few are out all the time, on a round or posted at the places that matter,
// and leave you alone until you do something (friede() in offenspiel.js, _ruhen in gegner.js). Rules only, no picture.
// weg: the points of a round, walked in a loop in single file; posten: one place per unit, blick: what they watch. [x, z]
export const STREIFEN = [
  { id: 'revier', arten: ['trooper', 'trooper'], weg: [[38, -48], [8.5, -48], [8.5, -78], [8.5, -48]] },
  { id: 'kreuzung', arten: ['bulwark', 'trooper'], posten: [[-8.5, -31.5], [8.5, -31.5]], blick: [0, -40] },
  { id: 'hochbahn', arten: ['trooper', 'trooper', 'hound'], weg: [[8.5, -20], [8.5, 64]] },
  { id: 'werkstatt', arten: ['trooper', 'engineer'], weg: [[-83, -28], [-83, 68]] },
  { id: 'myrtle', arten: ['trooper', 'trooper'], weg: [[-70, -118], [-10, -118]] },
];
// there: a squad exists within da m of the hero and is taken away beyond weg_; it never appears within nah m, nor in view within fern m
export const STREIFE = { da: 130, weg: 165, nah: 35, fern: 75, neu: 150, mit: 50 };
const lang = (a, x, z) => Math.hypot(a[0] - x, a[1] - z);

export class Streifen {
  constructor(liste = STREIFEN) { this.L = liste.map((d) => ({ d, leute: [], i: 0, uhr: 0, warte: 0 })); this.frisch = true; }
  // d: { gegner(): all on the field, setze(art, x, z), entferne(g), sieht(x, z): can the hero see that spot }
  schritt(dt, held, d) {
    const G = d.gegner();
    for (const S of this.L) {
      const D = S.d, P = D.posten || D.weg;
      if (S.leute.length) {
        const leben = S.leute.filter((g) => g.leben > 0 && G.includes(g));
        if (!leben.length) { if (S.leute.every((g) => g.leben <= 0)) S.warte = STREIFE.neu; S.leute = []; continue; }
        S.leute = leben;
        if (leben.every((g) => !g.gereizt && lang([g.k.x, g.k.z], held.x, held.z) > STREIFE.weg)) { for (const g of leben) d.entferne(g); S.leute = []; continue; }
        this._fuehre(S, dt, held);
      } else if ((S.warte -= dt) <= 0) {
        // the first time they may simply be standing there; later they never pop up in front of you
        const frei = P.map((p, i) => [p, i]).filter(([p]) => { const w = lang(p, held.x, held.z); return w > STREIFE.nah && w < STREIFE.da && (this.frisch || w > STREIFE.fern || !d.sieht(p[0], p[1])); });
        if (!frei.length) continue;
        const [start, i] = frei[0]; S.i = D.weg ? (i + 1) % P.length : 0; S.uhr = 0;
        const zu = D.weg ? P[S.i] : D.blick, l = lang(zu, start[0], start[1]) || 1, rx = (zu[0] - start[0]) / l, rz = (zu[1] - start[1]) / l;
        S.leute = D.arten.map((art, n) => {
          const [x, z] = D.posten ? D.posten[n] : [start[0] - rx * n * 1.8, start[1] - rz * n * 1.8];
          const g = d.setze(art, x, z); if (g) { g.streife = D.id; g.ruht = true; g.zustand = 'jagt'; g.gier = Math.atan2(-rx, -rz); } return g;
        }).filter(Boolean);
      }
    }
    this.frisch = false;
  }
  _fuehre(S, dt, held) {
    const D = S.d, [a] = S.leute;
    if (D.weg) {
      const p = D.weg[S.i], q = D.weg[(S.i + D.weg.length - 1) % D.weg.length];
      // there, or stuck for far longer than the stretch takes: on to the next point
      if (lang(p, a.k.x, a.k.z) < 2.2 || (S.uhr += dt) > lang(p, q[0], q[1]) + 20) { S.i = (S.i + 1) % D.weg.length; S.uhr = 0; }
    }
    S.leute.forEach((g, n) => {
      // far from the trouble and not touched: it has not heard of you yet
      if (!g.ruht && !g.gereizt && lang([g.k.x, g.k.z], held.x, held.z) > STREIFE.mit) g.ruht = true;
      const vor = S.leute[n - 1];
      if (D.posten) { const nr = D.arten.indexOf(g.art), [x, z] = D.posten[nr]; g.runde = { x, z, blick: D.blick }; }
      else if (vor) g.runde = { x: vor.k.x, z: vor.k.z, abstand: 2 };
      else g.runde = { x: D.weg[S.i][0], z: D.weg[S.i][1], abstand: 0.5 };
    });
  }
}
