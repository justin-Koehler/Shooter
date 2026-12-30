// Drehbuch für drachenfilm.mjs (BUCH=werkzeuge/oribuch.js SICHT=ego, 0 bis 420): drei Einzelwürfe, Dauerfeuer, Nachladen, E, Beginn von Q
(() => {
  const S = __spiel, k = S.spieler.k, A = S.heldenspiel.aktiv, E = S.eingabe; laufe(0.6); const g0 = S.spieler.gier, L = window.__L = S.gefecht.stelleAuf(['trooper', 'trooper', 'trooper', 'trooper', 'trooper'], { weit: 8, ruhig: true }); laufe(2.4); L.forEach((g) => { g.leben = g.max = 420; }); A.mag.neu(); A.drache.voll = 0;
  let t = 0, gi = g0, ni = 0, getan = new Set(); const einmal = (n, ab, f) => { if (t >= ab && !getan.has(n)) { getan.add(n); f(); } }, lebt = () => L.filter((g) => g.leben > 0);
  const platz = [-0.05, 0.22, -0.3, 0.42, -0.5]; L.forEach((g, i) => { g.halt = () => { g.k.x = k.x - Math.sin(g0 - platz[i]) * (6 + i * 0.7); g.k.z = k.z - Math.cos(g0 - platz[i]) * (6 + i * 0.7); }; });
  window.__blick = () => {
    t += 1 / 60; S.gefecht.held.leben = S.gefecht.held.max; E.feuer = [0.5, 1.5, 2.5].some((x) => t >= x && t < x + 0.05) || (t > 3.4 && t < 7.05 && A.mag.zahl > 0 && !A.mag.laedt);
    if (t < 11.5) for (const g of L) if (g.leben > 0) g.halt();   // sie bleiben für die Aufnahme stehen
    einmal('e', 8.95, () => E.einmal.add('kraft')); einmal('voll', 10.6, () => { A.drache.voll = 1; }); einmal('q', 10.9, () => E.einmal.add('super')); const z = lebt()[0], w = z && t < 10.9 ? Math.atan2(k.x - z.k.x, k.z - z.k.z) : g0, n = z && t < 10.9 ? Math.atan2(z.k.y + 1.15 - S.spieler.augeY, Math.hypot(z.k.x - k.x, z.k.z - k.z)) : 0.08;
    gi += Math.atan2(Math.sin(w - gi), Math.cos(w - gi)) * 0.09; ni += (n - ni) * 0.09; S.spieler.gier = gi; S.spieler.nick = ni;
  };
})();
