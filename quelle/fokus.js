// Fokus (Entscheidung Nutzer, 9. Dezember): erst ein Held und ein Kapitel ganz fertig machen.
// Alles andere bleibt im Code und kommt mit ?fokus=aus zurück.
export const FOKUS = { held: 'funke', kapitel: 1, missionen: ['tagschicht', 'malfunctions', 'station9', 'depot', 'blech',
  // chapters 2 to 6 (29 Dec, story second version)
  'kanal9', 'livewire', 'verschuettet', 'mastfall', 'orders', 'ueberlaeufer', 'florian', 'richtfest', 'doubt', 'stillestrassen', 'voltaswahl', 'gehheim', 'hausbesuch', 'ruhigerabend', 'schlussstein', 'laternen', 'halle4', 'epilog'], speicher: 'kampagne-k1c' };   // 10 Dec: the big story draft – prologue, Malfunctions, Back to Station 9, The Depot, Lights Out

export const fokusAn = (suche) => new URLSearchParams(suche || '').get('fokus') !== 'aus';
// Die Aufträge des Kapitels in der Reihenfolge der Bibel
export const fokusMissionen = (alle) => FOKUS.missionen.map((id) => alle.find((m) => m.id === id)).filter(Boolean);
