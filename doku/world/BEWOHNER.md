# Bewohnerprofile

**Stand (31.12.): Verhalten wie in GTA gebaut; Köpfe, Haltung und Kleidung neu.** Kleidung: auf Hoch und Mittel gemalt (`quelle/kleidmalerei.js`: eine Zeile je Figur in einem gemeinsamen Bild, keine zusätzlichen Dreiecke oder Zeichenaufrufe; Niedrig und Kartoffel unverändert). Aussehen: sechs gemalte Köpfe (`werkzeuge/blender/person_buerger.py`, bis 11 m Abstand auf hoch, 7 m auf mittel, darunter die alten), Ellbogen (`quelle/leute.js`), sieben Grundhaltungen (`quelle/volk_dinge.js`), Mantelfarbe je Instanz. Gesichter und Haltungen sind **Vorschlag**. `quelle/volk.js` (Regeln und Figuren) und `quelle/volk_wege.js` (Gehwegnetz, Ziele, Hotspots): Bewohner gehen mit einem Ziel durch die Stadt, sitzen, kaufen ein, plaudern, fahren mit Linie A und der U-Bahn, warten am Bordstein, springen vor Autos und Helden zur Seite, fliehen und rufen teils die Polizei. Menge je Grafikstufe und Tageszeit: `ANZAHL`, `ANTEIL` in `volk.js`. Anschluss für den Ruf: `volk.leben.ruf` (-1 gefürchtet bis 1 beliebt); den Ruf selbst gibt es noch nicht. Die Profile unten sind noch nicht umgesetzt.

**Alltag (31.12., Open World 2.0 Phase 3, erster Teil):** Jeder Bewohner hat einen Charakter (acht Arten), einen Beruf mit Arbeitsort und ein Ziel für den Heimweg (`quelle/volk_alltag.js`). Am Ziel tut er etwas Sichtbares (Zeitung, Essen, Telefon, Kaffee, Foto, Schuhe binden, Hände verschränken; `quelle/volk_dinge.js`). Zeugen merken sich Taten aus dem World Event Bus, höchstens fünf, sprechen darüber und weichen aus. Hilfsbereite und Mutige helfen Gestürzten auf. Erinnerungen gelten nur bis zum Neuladen. Es gibt keine Uhr, der Tag folgt den Phasen Tag, Abend, Nacht. Eigene Wohnungen je Person, Namen und Profile unten fehlen noch. Charaktere, Gewichte und Sätze sind **Vorschlag**.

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
- Je nach Held: Neugier bei Button, Abstand bei Ballast mit Auto, Platz machen für Funke, Fotos bei Chalk, Staunen bei Oris Papierfiguren.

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

## Miteinander (31.12., unser Vorschlag in Zahlen und Besetzung)

Regeln und Zahlen: `quelle/volk_miteinander.js`. Jeder sechste Spaziergänger nimmt den nächsten mit, in jedem dritten Paar ist es ein Kind. Kinder sind nie treffbar.

## Zusage an andere Bereiche (Entwurf)
- `melde(art, {x, y, z, stark})` mit `landung`, `flug`, `faehigkeit`, `kampf`, `explosion`, `besiegt`, `schaden`
- `nah(x, z, r)` gibt die Zahl der Leute zurück, `vertrauen(viertel, 0…1)` ändert ihre Stimmung
- `stelle({wer, x, y, z, a, tut})` für Missionen. Diese Figuren reagieren nicht von selbst.

## Offen
- Der gemeinsame Figurenshader kommt aus der Figurenarbeit. Bewohner bekommen keinen eigenen.
- Budget je Bewohner nach Art Bible, Anzahl je Grafikstufe erst nach einer Messung festlegen.
- Ort von Ruiz: eigenes Polizeipräsidium in Station 9 (Justin, 15:54). Bis es steht, bleibt der Platz am Einsatztisch der Feuerwache.
