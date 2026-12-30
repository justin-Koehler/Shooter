// AEGIS trial: a short run that brings the new enemies one after another – each kind first alone, then with company, at the end
// Goliath. A place to learn and to test them until the Lockdown mission is built. Pure flow; d comes from main.js:
//   d: { gefecht, anzeige, klang, held, spieler, fertig() }
export const LAGEN = [
  { name: 'Trooper', text: 'The red line is its aim – leave it before the shots come', gegner: ['trooper'] },
  { name: 'Trooper squad', text: 'They change cover after every burst', gegner: ['trooper', 'trooper', 'trooper'] },
  { name: 'Bulwark', text: 'Bullets stop at the shield: get around it, break its stance, or wait until it opens to attack', gegner: ['bulwark'] },
  { name: 'Shield line', text: 'The Bulwark covers the others – take the side way', gegner: ['bulwark', 'trooper', 'trooper'] },
  { name: 'Hounds', text: 'It crouches before it leaps. Step out of the ring', gegner: ['hound', 'hound'] },
  { name: 'Engineer', text: 'It repairs the others and puts up a turret. Cut the beam or take it out first', gegner: ['engineer', 'trooper', 'trooper'] },
  { name: 'Drifter', text: 'It steps through a rift: watch the far end, then keep your distance', gegner: ['drifter'] },
  { name: 'Marksman', text: 'Its laser beats faster until the shot. Take cover, or hit it while it aims', gegner: ['marksman'] },
  { name: 'Breacher', text: 'Leave the marked lane. After three attacks its gun has to vent – strike then', gegner: ['breacher'] },
  { name: 'Commander', text: 'He marks you, sends the others around you and calls for more. Without him they lose their order', gegner: ['commander', 'trooper', 'trooper', 'hound'] },
  { name: 'Warden', text: 'Inside its field your blasts do half. The generator on its back is the weak spot', gegner: ['warden', 'trooper', 'bulwark'] },
  { name: 'Full squad', text: 'Everything AEGIS has on this street', gegner: ['bulwark', 'trooper', 'trooper', 'engineer', 'hound', 'hound', 'marksman'] },
  { name: 'Crawlers', text: 'They climb the walls and leap from there. Step out of the ring', gegner: ['crawler', 'crawler', 'crawler', 'crawler'] },
  { name: 'Splinter', text: 'Every core still glowing when it dies becomes a Shard', gegner: ['splinter'] },
  { name: 'Screamer', text: 'Hurt it while it loads its scream, or put a wall between you', gegner: ['screamer', 'crawler', 'crawler'] },
  { name: 'The Hollow', text: 'All of them at once', gegner: ['drifter', 'drifter', 'splinter', 'screamer', 'crawler', 'crawler', 'crawler'] },
  { name: 'Goliath', text: 'Lane, line, ring: every attack is announced. When it is hot, its cooling opens', gegner: ['goliath'], boss: true },
];
export class AegisLauf {
  constructor(d) { this.d = d; this.P = null; }
  beginne(ab = 0) { return this.P = { nr: Math.min(LAGEN.length, Math.max(1, ab)) - 1, pause: 3, laeuft: false }; }
  weg() { this.P = null; }
  // after a fall: the same situation again, from the start, with nobody left who still hunts you
  nochmal() { this.d.gefecht.raeume(); this.P.laeuft = false; this.P.pause = 3; }
  schritt(dt) {
    const P = this.P, d = this.d, G = d.gefecht, L = LAGEN[P.nr];
    if (!P.laeuft) {
      d.anzeige.welle(L ? `${P.nr + 1} / ${LAGEN.length}` : '', L ? `Next: ${L.name}` : '');
      if ((P.pause -= dt) > 0) return;
      if (!L) { d.fertig(); return; }
      P.laeuft = true; d.anzeige.banner(L.name, L.text, 4, L.boss ? 'rot' : ''); d.anzeige.ziel(L.text); d.klang.fanfare();
      const k = d.spieler.k, q = G.plaetze(L.gegner.length, [k.x, k.z], L.boss ? 18 : 17, L.boss ? 28 : 30);
      L.gegner.forEach((art, i) => { const p = q[i] || q[0]; if (p) G.setze(art, p.x, p.z); });
      return;
    }
    const n = G.schlacht.gegner.filter((g) => g.art !== 'turm').length + G.landungen.wartet().gross;   // the Commander's reinforcements still in the ship count
    d.anzeige.welle(`${P.nr + 1} / ${LAGEN.length} · ${L.name}`, n === 1 ? '1 enemy left' : `${n} enemies left`);
    if (!n) { P.laeuft = false; P.nr++; P.pause = P.nr < LAGEN.length ? 4 : 7; d.held.heile(60); d.anzeige.banner(P.nr < LAGEN.length ? `${L.name} cleared` : 'Trial complete', '', P.nr < LAGEN.length ? 2 : 5, 'blau'); d.klang.geschafft(); }
  }
}
