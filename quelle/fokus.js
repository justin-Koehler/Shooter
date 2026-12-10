// Fokus (Entscheidung Nutzer, 9. Dezember): erst ein Held und ein Kapitel ganz fertig machen.
// Alles andere bleibt im Code und kommt mit ?fokus=aus zurück.
export const FOKUS = { held: 'funke', kapitel: 1, missionen: ['tagschicht', 'blech', 'techniker', 'wache9', 'rathaus', 'sendepause', 'lindenpark'], speicher: 'kampagne-k1b' };   // 10 Dec: the prologue and the reworked chapter 1 (new save key: the order changed)

export const fokusAn = (suche) => new URLSearchParams(suche || '').get('fokus') !== 'aus';
// Die Aufträge des Kapitels in der Reihenfolge der Bibel
export const fokusMissionen = (alle) => FOKUS.missionen.map((id) => alle.find((m) => m.id === id)).filter(Boolean);
