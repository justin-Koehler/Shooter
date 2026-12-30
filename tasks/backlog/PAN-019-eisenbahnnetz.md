# PAN-019 · Eisenbahnnetz · Konzept, Umsetzung nach dem Upload

**Priorität:** P0, Teil von Phase 0 der [Roadmap](../../doku/core/ROADMAP.md). **Leitung:** Director. **Quelle:** [Justin, 30.12.2026, 15:51](../../doku/vorgaben/eisenbahnnetz.md), Karten: [Gesamtnetz](../../references/environment/bahnnetz-01.jpg), [südliches Gleisfeld](../../references/environment/bahnnetz-02-sueden.jpg).

**Ziel:** Drei Bahnsysteme mit klarer Aufgabe (Hochbahn, Regionalbahn, Güterbahn). Jede Lokomotive kommt an jedes vorgesehene Ziel, danach entstehen Gebäude und Straßen darum herum.

**Heute:** Lose gerade Gleise im Bahndepot und im Iron District, eine Drehscheibe ohne Anschluss, kein Personenbahnhof. Die Hochbahn ist ein Ring, ihr Zugbetrieb ist gebaut und wartet auf den Upload.

## Aufgaben (Abschnitt 16) auf unsere Rollen
Environment Artist gibt es bei uns nicht, die Arbeit teilen sich World Designer (Form) und Art Director (Material).

| Schritt | Aufgabe | Rolle | Braucht | Zustand |
|---|---|---|---|---|
| 1 | Reiner Gleisplan ohne Gebäude: Westtrasse und Süden | World Designer | – | Entwurf 1 in PR 70, Prüfung durch den Architect offen |
| 2 | [Entwurf Gleisnetz](../../doku/technical/GLEISNETZ.md) mit Datenformat und Prüfliste | Architect | – | geschrieben, Abgleich mit 1 offen |
| 3 | Netz und automatische Prüfung bauen | Architect | 1, 2 | nach Upload |
| 4 | Gleisverbindungen und Fahrwege abnehmen | QA Engineer | 3 | geplant |
| 5 | Züge, Rangieren und Fahrplan im Stellwerk | AI Engineer | 4 | geplant |
| 6 | Industriestil für Gleise, Bahnhof, Hallen festlegen | Art Director | 1 | geplant |
| 7 | Gleise, Brücken, Einschnitt, Straßen im Süden, oberen Güterbahnhof auflösen | World Designer | 4, 6 | geplant |
| 8 | Brooklyn Central Station, Betriebswerk, Verladestellen | World Designer, Material Art Director | 7 | geplant |
| 9 | Begehbare fahrende Züge, Kampf und Physik darauf | Gameplay Engineer | 5, 7 | geplant |
| 10 | Personal und Fahrgäste | AI Engineer | 5, 8 | geplant |
| 11 | Linienplan, Bahnhofsanzeigen, Karte im Spiel | UI/UX Designer | 4 | geplant |
| 12 | Missionen mit der Eisenbahn, Geräusche | Story Designer | 8 | geplant |

Schritte 1 bis 7 gehören zu Phase 0. Der volle Ausbau mit Bahnhof (8 bis 12) ist Viertel 5 der Roadmap.

## Abnahme
- Alle Punkte der [automatischen Prüfung](../../doku/technical/GLEISNETZ.md#automatische-prüfung) bestehen.
- Ein Zug kommt vom Kartenrand, hält in Central Station und verlässt die Karte wieder. Güterzüge erreichen jeden Industrieanschluss (Fertig-Satz für Viertel 5).
- Bilder auf allen vier Grafikstufen, Budgets eingehalten.

## Risiken
- Das Gelände im Süden wird weitgehend umgebaut, mehrere Straßenblöcke fallen weg. Missionsorte, Rettungen und Wege der Bewohner dort müssen mitziehen.
- Justins Text nennt fahrende, begehbare Züge. Das ist neuer als „keine betretbaren Fahrzeuge“ (13:38), gilt nach unserer Lesart aber nur für Züge.
- In Abschnitt 15 stehen bei Ori Kristalle. Es bleibt bei Papier (Justin, 15:09). GL!TCH ist pausiert, sein Teil wartet.

## Offene Entscheidungen
Mindestradius, tiefe Regionalbahn und Kreuzungen im Iron District: [Befunde](../../doku/technical/GLEISNETZ.md#drei-befunde-zum-plan).
