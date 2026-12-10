// Skill tree (Justin, 10 Dec): small to begin with – one branch per hero, five steps each. Pure rules, no picture.
//   Points: every campaign mission +1, a bonus point for its side goal (nobody lost, or not fallen once), on the plaza
//   one for every fifth wave. New abilities come from the story (Mara's pressure valve in mission 3: 'frei'); points
//   then make them stronger. Points are spent at Station 9 (the workshop menu). Saved like the wave record.
// Each step multiplies or adds to the hero's numbers (FUNKE in funke.js, FAUST and BLITZ in helden.js): { ziel, pfad, mal | plus }.
export const BAEUME = {
  funke: { name: 'Fire Rifle', stufen: [
    { name: "Wendt's Grip", text: 'Axe strikes hit 15 % harder – the way Wendt taught you', frei: 'wendt', w: [['axt', 'leicht.schaden', 'mal', 1.15], ['axt', 'schwer.schaden', 'mal', 1.15]] },
    { name: 'Hot Rounds', text: 'Rifle rounds hit 10 % harder', w: [['funke', 'gewehr.schaden', 'mal', 1.1]] },
    { name: 'Pressure Valve', text: 'Venting hits 25 % harder', frei: 'zweit', w: [['funke', 'ablassen.basis', 'mal', 1.25], ['funke', 'ablassen.jeStufe', 'mal', 1.25]] },
    { name: 'Quick Ember', text: 'The rifle heats 20 % faster', w: [['funke', 'ueberhitzen.jeTreffer', 'mal', 1.2]] },
    { name: 'Backdraft', text: 'Venting reaches 4 m further and pushes harder', frei: 'zweit', w: [['funke', 'ablassen.reichweite', 'plus', 4], ['funke', 'ablassen.stoss', 'mal', 1.3]] },
  ] },
  granit: { name: 'Stone Fists', stufen: [
    { name: 'Heavy Hands', text: 'Punches hit 12 % harder', w: [['faust', 'schaden.0', 'mal', 1.12], ['faust', 'schaden.1', 'mal', 1.12], ['faust', 'schaden.2', 'mal', 1.12]] },
    { name: 'Long Reach', text: 'The uppercut wave reaches 2 m further', w: [['faust', 'reichweite.2', 'plus', 2]] },
    { name: 'Battering Ram', text: 'Charge hits 30 % harder and comes back sooner', w: [['faust', 'ansturm.schaden', 'mal', 1.3], ['faust', 'ansturm.abklingen', 'mal', 0.8]] },
    { name: 'Aftershock', text: 'Ground slam 20 % wider', w: [['faust', 'erdstoss.radius', 'mal', 1.2], ['faust', 'erdstoss.hochRadius', 'mal', 1.2]] },
    { name: 'Mountain', text: 'Ground slam hits 30 % harder', w: [['faust', 'erdstoss.schaden', 'mal', 1.3], ['faust', 'erdstoss.hochSchaden', 'mal', 1.3]] },
  ] },
  volta: { name: 'Storm Wing', stufen: [
    { name: 'High Voltage', text: 'Chain lightning 12 % stronger', w: [['blitz', 'schaden', 'mal', 1.12]] },
    { name: 'Second Wind', text: 'Energy comes back 20 % faster', w: [['blitz', 'erholung', 'mal', 1.2]] },
    { name: 'Long Arc', text: 'The chain jumps 3 m further', w: [['blitz', 'ketteWeit', 'plus', 3]] },
    { name: 'Light Feet', text: 'Lightning dash costs a third less', w: [['blitz', 'sprung.kosten', 'mal', 0.67]] },
    { name: 'Thunderhead', text: 'Thunderclap 25 % stronger and wider', w: [['blitz', 'donner.schaden', 'mal', 1.25], ['blitz', 'donner.hochSchaden', 'mal', 1.25], ['blitz', 'donner.radius', 'mal', 1.15]] },
  ] },
};

export const leer = () => ({ punkte: 0, gekauft: {}, missionen: {}, platz: 0 });
export function lies(text) { try { return { ...leer(), ...JSON.parse(text || '{}') }; } catch (e) { return leer(); } }

// points for a finished mission: +1 the first time, +1 more the first time its side goal is met
export function missionGeschafft(st, id, nebenziel) {
  const m = st.missionen[id] || 0;   // 0 never, 1 done, 2 done with the side goal
  const neu = Math.max(m, nebenziel ? 2 : 1), dazu = neu - m;
  return { st: { ...st, punkte: st.punkte + dazu, missionen: { ...st.missionen, [id]: neu } }, dazu };
}
// plaza: one point for every fifth wave, counted once over all runs
export function platzWelle(st, welle) {
  const bis = Math.floor(welle / 5), dazu = Math.max(0, bis - st.platz);
  return { st: { ...st, punkte: st.punkte + dazu, platz: Math.max(st.platz, bis) }, dazu };
}

// can the next step of this hero's branch be bought? frei: the story unlocks the player has ({ zweit: true })
export function naechste(st, held, frei = {}) {
  const B = BAEUME[held]; if (!B) return { geht: false, grund: 'no branch' };
  const n = st.gekauft[held] || 0;
  if (n >= B.stufen.length) return { geht: false, grund: 'complete' };
  const s = B.stufen[n];
  if (s.frei && !frei[s.frei]) return { geht: false, grund: 'story', stufe: s };
  if (st.punkte < 1) return { geht: false, grund: 'points', stufe: s };
  return { geht: true, stufe: s };
}
export function kaufe(st, held, frei = {}) {
  const k = naechste(st, held, frei);
  if (!k.geht) return { st, ok: false, grund: k.grund };
  return { st: { ...st, punkte: st.punkte - 1, gekauft: { ...st.gekauft, [held]: (st.gekauft[held] || 0) + 1 } }, ok: true };
}

// the numbers with the bought steps: tabellen = { funke: FUNKE, faust: FAUST, blitz: BLITZ } (changed in place,
// always from their first values – call it again after every purchase)
const _basis = new WeakMap();
export function wende(st, tabellen) {
  for (const T of Object.values(tabellen)) {
    if (!_basis.has(T)) _basis.set(T, structuredClone(T));
    zurueck(T, _basis.get(T));
  }
  for (const [held, B] of Object.entries(BAEUME)) {
    for (const s of B.stufen.slice(0, st.gekauft[held] || 0)) for (const [ziel, pfad, art, wert] of s.w) {
      const T = tabellen[ziel]; if (!T) continue;
      const teile = pfad.split('.'), last = teile.pop(), o = teile.reduce((a, k) => a[k], T);
      o[last] = art === 'mal' ? o[last] * wert : o[last] + wert;
    }
  }
}
function zurueck(T, B) { for (const k of Object.keys(B)) { if (B[k] && typeof B[k] === 'object') zurueck(T[k], B[k]); else T[k] = B[k]; } }
