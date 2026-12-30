# Auftrag

## ID, Titel und Modus

PAN-021 · Zivilisten und Rettung 3.0, erste Szene · Umsetzung

Quelle: Justin, 30.12., 17:24, „Civilian & Rescue System 3.0“. Der Wortlaut liegt im Projekt-Chat und kommt nach `doku/vorgaben/`.

## Priorität

P1.

## Spielerziel in einem Satz

Vor der Feuerwache 9 rette ich eine eingeklemmte Person so, dass man Angst, Griff und Erleichterung sieht.

## Aktueller Stand mit Beleg

Es gibt weder neue Zivilistenmodelle noch Rettungsverhalten (`quelle/leute.js` enthält die alten Figuren). Der erste Download liegt bei 14,9 von 15 MB (`tests/stufen.test.mjs`): Neue Figuren und Animationen dürfen nur nachgeladen werden (`bemalt/` oder `helden.paket`). Die Dreiecksbudgets der Stadt sind laut `doku/technical/PERFORMANCE.md` schon überschritten.

## Gewünschtes Verhalten

Autounfall vor der Wache: eine Person eingeklemmt im Auto, eine zweite kniet panisch daneben, Passanten schauen zu. Ballast hebt das Auto, Funke zieht die Person heraus, Patch versorgt sie. Danach geht sie selbst in Sicherheit und erinnert sich. Reihenfolge wie in Abschnitt 16 der Vorgabe: Figurenqualität, Bewegungen, körperliche Rettung, Heldenaktionen, Folgen.

## Ausgeschlossener Umfang

Die anderen elf Rettungslagen, Chalk, Ori und Button, freie Gespräche über Claude, der Generator für viele Bewohner. Oris Fähigkeiten bleiben unverändert.

## Betroffene Bereiche und Reihenfolge

| Teil | Bereich | Wann |
|---|---|---|
| Verhalten: Schreck, Einschätzen, Fliehen, Warten, Rettung, Erinnerung (ohne Grafik, getestet) | KI | sofort |
| Drei Referenzfiguren mit Gesicht, Augen, Kleidung, Skelett mit Rettungspunkten, Animationen | Figuren | nach Funke |
| Ballast hebt, Funke zieht, Patch versorgt, Hand-IK | Gameplay | nach dem Online-Stand |
| Freie Fläche vor der Wache, Unfallwagen | Stadt | nach Absprache |

## Budget (Vorschlag, vor dem Modellieren prüfen)

Justins Zielwerte (25.000 bis 40.000 Dreiecke nah, Stufen bis Impostor) gelten auf Hoch und höchstens für zwei bis drei Figuren zugleich. Auf Niedrig und Kartoffel entfällt die Nahstufe.
