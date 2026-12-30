// Ori's paper sounds (Justin, 30 Dec: every fold has its own sharp paper noise, the dragon rustles like a thousand
// leaves, no constant loop). Built from two grains: a crease (hard click) and a rustle (crackle through a band).
export function oriKlang(klang, zufall = Math.random) {
  const an = () => !!klang.ctx;
  const knack = (bei, hz, laut, dauer = 0.012) => klang._stoss(dauer, hz, laut, 'highpass', 0.8, { bei });
  const raschel = (bei, dauer, von, bis, laut, guete = 1.2) => klang._stoss(dauer, von, laut, 'bandpass', guete, { bei, bis, puffer: klang.knister });
  const k = {
    // one blade thrown: a single snap and a short swish
    wurf() { if (!an()) return; knack(0, 5200, 0.34); raschel(0.008, 0.07, 3800, 1700, 0.3, 1.6); },
    // a crease in an enemy, sharper and higher with every one
    knick(stand = 1) { if (!an()) return; knack(0, 2600 + stand * 900, 0.3); knack(0.028, 1900 + stand * 700, 0.2); raschel(0.02, 0.05, 2200 + stand * 500, 3200 + stand * 500, 0.16, 2); },
    // the fully creased enemy folds up like a sheet
    klappt() { if (!an()) return; for (let i = 0; i < 4; i++) knack(i * 0.055, 4600 - i * 800, 0.34 - i * 0.04); raschel(0.02, 0.28, 3600, 700, 0.3, 0.9); },
    // three cranes: three light creases rising, then wing flaps
    kraniche() { if (!an()) return; for (let i = 0; i < 3; i++) { knack(i * 0.07, 3600 + i * 900, 0.3); raschel(i * 0.07, 0.05, 2600 + i * 600, 4200 + i * 600, 0.2); } for (let i = 0; i < 4; i++) raschel(0.24 + i * 0.085, 0.055, 1300, 900, 0.22 - i * 0.04, 0.9); },
    // fox: a fast zip along one edge
    fuchs() { if (!an()) return; for (let i = 0; i < 6; i++) knack(i * 0.022, 2400 + i * 650, 0.22); raschel(0, 0.16, 1500, 6000, 0.3, 2); knack(0.17, 5800, 0.34); },
    // turtle: two heavy folds of thick card
    kroete() { if (!an()) return; for (const bei of [0, 0.19]) { klang._stoss(0.05, 900, 0.4, 'lowpass', 0.8, { bei }); knack(bei, 2000, 0.28, 0.02); raschel(bei + 0.01, 0.12, 1100, 600, 0.26); } },
    // picking another shape: one dry flick
    wahl() { if (an()) knack(0, 4000, 0.16); },
    // Ori folds into a paper plane …
    falte() { if (!an()) return; for (let i = 0; i < 5; i++) knack(i * 0.045, 2200 + i * 500, 0.28); raschel(0, 0.3, 900, 3800, 0.28, 0.9); },
    // … and opens up again: the sheet snaps flat
    entfalte() { if (!an()) return; raschel(0, 0.2, 3600, 1000, 0.26, 0.9); knack(0.16, 1500, 0.4, 0.025); knack(0.19, 5000, 0.24); },
    // the blades come home: the rustle pulls in, rising
    ruf() { if (!an()) return; for (let i = 0; i < 7; i++) raschel(i * 0.06, 0.07, 1400 + i * 420, 2200 + i * 420, 0.12 + i * 0.022); },
    // fan strike: the fan cracks open
    faecher() { if (!an()) return; for (let i = 0; i < 7; i++) knack(i * 0.011, 3000 + i * 300, 0.2); knack(0.085, 2000, 0.42, 0.025); raschel(0.08, 0.12, 2600, 900, 0.3, 0.9); },
    // reload: a fresh sheet is pulled and creased twice
    nachladen() { if (!an()) return; raschel(0, 0.18, 1400, 4200, 0.3, 1); knack(0.3, 3200, 0.3); knack(0.42, 4400, 0.3); raschel(0.42, 0.06, 3000, 4000, 0.16); },
    // a shape or a young dragon falls apart
    zerfaellt() { if (!an()) return; for (let i = 0; i < 3; i++) raschel(i * 0.05, 0.08, 3400 - i * 700, 1600 - i * 300, 0.2 - i * 0.04); },
    // an enemy is folded into a crane: many small creases that speed up, then the first flap
    kranichAusGegner() { if (!an()) return; let t = 0; for (let i = 0; i < 9; i++) { knack(t, 1800 + i * 420, 0.2 + i * 0.015); raschel(t, 0.04, 2000 + i * 300, 2600 + i * 300, 0.12); t += 0.085 - i * 0.007; } raschel(t + 0.03, 0.1, 1200, 800, 0.3, 0.8); knack(t + 0.03, 5600, 0.3); },
    // a thousand leaves: n small rustles spread over `dauer` seconds (lowest of Ori's priorities)
    blaetter(n, dauer, laut = 0.1) {
      if (!an()) return;
      klang.als('waffen', 45, () => { for (let i = 0; i < n; i++) raschel(zufall() * dauer, 0.025 + zufall() * 0.06, 1400 + zufall() * 5200, 900 + zufall() * 3000, laut * (0.4 + zufall() * 0.8), 1.8); });
    },
    // the dragon unfolds: the whole swarm rises at once
    drache() { k.falte(); k.blaetter(46, 1.5, 0.17); },
  };
  return k;
}
