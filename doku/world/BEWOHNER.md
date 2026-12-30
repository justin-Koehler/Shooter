# Bewohnerprofile

Pflegt: AI Engineer. **Stand: geplant.** Es gibt weder neue Modelle noch `spiel.volk` im Code. Im Spiel stehen die alten Figuren aus `quelle/leute.js`.

Verhalten und Reaktionen folgen Justins Umgebungs-Review (30.12., Abschnitt 12) und dem Map Redesign 2.0 (Abschnitt 9). Besetzung, Kleidung und alle Zahlen sind unser **Vorschlag**.

## Gemeinsames Verhalten
| Zustand | Auslöser | Zu sehen | Danach |
|---|---|---|---|
| Routine | nichts Besonderes | gehen, reden, einkaufen, arbeiten, sitzen, joggen, fotografieren | läuft weiter |
| Aufmerksam | Held läuft vorbei, landet, fliegt, nutzt eine Kraft | Blickkontakt, ein Schritt zurück, Blick nach oben, Staunen oder Furcht | Routine nach 3 bis 6 s |
| Begeistert | bekannter Held bleibt in der Nähe | Foto, Jubel, Winken | Routine nach etwa 8 s |
| Verärgert | Spieler richtet Schaden an | Beschwerde, Notruf | Routine nach etwa 10 s |
| Flucht | ein Kampf beginnt | rennt vom Ort weg, nicht durch Kämpfer | Versteckt, wenn weit genug weg |
| Deckung | Explosion | duckt sich, Arme über den Kopf | Flucht oder Versteckt |
| Versteckt | sicherer Ort erreicht | hockt, schaut sich um | Rückkehr, wenn es 12 s ruhig ist |
| Rückkehr | Gegner besiegt oder Ruhe | geht vorsichtig zurück | Routine am alten Platz |

- Gefahr geht vor Neugier. Eine schwächere Reaktion unterbricht nie eine stärkere.
- Jeder Zustand hat eine Mindestdauer, damit niemand zwischen zwei Entscheidungen pendelt.
- Reaktionszeit 0,2 bis 0,9 s, je Person verschieden, damit nicht alle gleichzeitig zucken.
- Ist der Weg versperrt: ausweichen, sonst umkehren, sonst stehen bleiben und schauen.
- Je nach Held (aus dem Rollenprompt): Neugier bei Button, Abstand bei Ballast mit Auto, Platz machen für Funke, Fotos bei Chalk, Staunen bei Oris Papierfiguren.

Bewegung: gehen 1,2 bis 1,6 m/s, Senioren 0,8 m/s, joggen 2,8 m/s, fliehen 4 bis 5 m/s. Wege kommen aus den `gehwege` von `verkehrsnetz()`, Sitzplätze aus `UFERBAENKE`.

## Besetzung
| Person | Kleidung und Merkmal | Ort und Tätigkeit |
|---|---|---|
| **Captain Ruiz** | weißer Helm, Einsatzjacke | Station 9, gibt Missionen; flieht nicht |
| Feuerwehrkraft | Uniform Station 9 | Vorplatz der Wache, arbeitet |
| Polizeikraft | Uniform, Funkgerät | Station 9, hilft anderen bei Gefahr |
| Geschäftsfrau | Kamelmantel, Dutt, Tasche | Grand Avenue, telefoniert |
| Geschäftsmann | grauer Anzug, Turban, Bart, Aktentasche | Grand Avenue, Haltestelle |
| Jugendliche Person | Kapuzenpullover, Locken, Rucksack | Grand Avenue, fotografiert Helden |
| Kind mit Elternteil | Kappe, gestreiftes Hemd | Karussell, bleibt bei Gefahr beim Elternteil |
| Fahrradkurier | Helm, Kuriertasche, kurze Hose | Läden an der Grand Avenue |
| Straßenmusik | Dreadlocks, Hut, Gitarre | Platz oder Promenade, spielt |
| Bauarbeiter | Weste, Schutzhelm | Baustelle, arbeitet |
| Verkäufer | Schürze, Schnurrbart | Stand am Karussell oder Laden |
| Tourist | Blumenhemd, Kamera | Promenade, fotografiert |
| Joggerin | Pferdeschwanz, Sportkleidung | Promenade, joggt |
| Großmutter | Strickjacke, Brille, Kopftuch, Stock | Bank am Ufer |
| Großvater | Schiebermütze | Bank am Ufer, liest Zeitung |
| Reporterin | Blazer, Mikrofon | Daily Pulse, kommt nach Ereignissen |
| Hafenarbeiter | Mütze, Overall, Bart | Hafen, Hochbahn |
| HELIOS-Angestellte | weißer Mantel mit goldenen Linien | Downtown, Hochbahn |
| Obdachlose Person | mehrere Mäntel, Decke | unter der Hochbahn |
| Demonstrierende Person | Jeansweste, Schild | Downtown |

Zuerst: Captain Ruiz, Geschäftsfrau, jugendliche Person, Verkäufer, Kind mit Elternteil, Großvater.

## Zusage an andere Rollen (Entwurf)
- `melde(art, {x, y, z, stark})` mit `landung`, `flug`, `faehigkeit`, `kampf`, `explosion`, `besiegt`, `schaden`
- `nah(x, z, r)` gibt die Zahl der Leute zurück, `vertrauen(viertel, 0…1)` ändert ihre Stimmung
- `stelle({wer, x, y, z, a, tut})` für Missionen. Diese Figuren reagieren nicht von selbst.

## Offen
- Der gemeinsame Figurenshader kommt vom Character Artist und Art Director. Bewohner bekommen keinen eigenen.
- Budget je Bewohner nach Art Bible, Anzahl je Grafikstufe erst nach einer Messung festlegen.
- Ort von Ruiz: Justins V3 (Abschnitt 5.3, neuer) nennt ein Büro in der Polizeistation. Die [LORE_BIBLE](../story/LORE_BIBLE.md) führt die Feuerwache 9 als unbestätigt. Klärt der Story Designer, bevor Ruiz einen festen Platz bekommt.
