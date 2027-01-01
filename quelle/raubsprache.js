// What is said in the heists is shown as a line and spoken with that person's voice (werkzeuge/figuren_stimmen.py).
// Every sage(d, 'Name', …) call is found by werkzeuge/figuren_liste.mjs, so a new line only needs recording.
export const STIMME_VON = {
  Moth: 'moth', Echo: 'echo', Rook: 'rook', Mint: 'mint', 'Metro 9': 'reyes', Funke: 'funke', Ori: 'ori', Chalk: 'chalk',
  'Mr. Okafor': 'mrokafor', Rosalind: 'rosalind', 'Mrs. Lind': 'lind', Customer: 'passant',
  'Councillor Holm': 'holm', 'Teo, a waiter': 'teo', 'Director Vale': 'vale',
};

// the subtitle stays at least as long as the recording
export function sage(d, wer, text, sek) {
  const stimme = STIMME_VON[wer];
  d.anzeige.rede(wer, text, Math.max(sek, (d.stimmDauer?.(stimme, text) || 0) + 0.3));
  d.sprich(stimme, text);
}
