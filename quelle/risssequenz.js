// The seven seconds: what happens when the sky opens. P2.3 of doku/technical/ERSTE_20_BESTAND.md builds the timeline here.
// A part of the story (offenspiel.js TEILE): ereignisse by name, and takt(S, dt) every step of the open world if it needs one.
export const RISSSEQUENZ = {
  ereignisse: {
    sekunden(S, e, still) { const d = S.d; S.himmel = 'eskalation'; if (still) return; d.lauf.waffen = 'keine';
      S.karte.weiss(); d.bild.schlag(); d.spieler.beben = 2; d.klang.explosion(20, 2); d.klang.taub(5); d.klang.donner(true); },
  },
};
