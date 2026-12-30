# Bildschirme und Zustände der Oberfläche

Bestandsaufnahme am Code, Stand main 32a659a, 30.12.2026. Ansehen im Browser ist je Bildschirm noch nötig. Pflege: UI/UX Designer. Was fehlt, ist Planung, kein Auftrag.

## Bildschirme aus Justins Liste
| Bildschirm | Stand | Wo | Was fehlt |
|---|---|---|---|
| Laden | da | `#lade` | |
| Hauptmenü | da | `#m-haupt`, `menue.js` | |
| Spielstand | teilweise | Continue im Hauptmenü, Speicherorte in `offenkarte.js` | Ein einziger Stand, keine Auswahl und kein Löschen mit Rückfrage |
| Schwierigkeit | da | `#m-schwierig` | |
| Heldenauswahl | da | `#m-helden` | Für drei Helden entworfen, es gibt fünf |
| Charakterprofil | da | `#m-heldblatt` | |
| Fähigkeiten | teilweise | Text im Heldenblatt | Eigene Ansicht mit Zeichen und gebundener Taste |
| HUD | da | `anzeige.js`, `hud.css` | Punkte in [TASKS](../../tasks/TASKS.md) |
| Stadtkarte | da | `offenkarte.js`, Seite `karte` | |
| Missionsjournal | teilweise | Ruiz (Missionen), Ermittlungswand (Spuren) | Unterwegs aufrufbare Übersicht |
| Dialog | da | `#rede`, `#funk` | Abstand zum Ziel und Länge langer Texte prüfen |
| Einstellungen | da | `#m-einstellungen` | Lange Liste ohne Gruppen, Tastenhilfe nennt noch Volta |
| Barrierefreiheit | teilweise | `#m-zugang` | Farbmodus für Farbfehlsichtige |
| Pause | da | `#m-pause` | |
| Game Over | da | `#gefallen`, `#m-ende` | |
| Missionsabschluss | teilweise | Einblendung `#sieg`, Kampagnenende `#m-sieg` | Ergebnisblatt je Mission in der offenen Welt |
| Tutorial | teilweise | Tastenhinweise `#taste` in den Missionen | Nachschlagen bereits gezeigter Hinweise |
| Fotomodus | fehlt | | Alles |

## Zustände der Komponenten
| Zustand | Menüknöpfe | Einstellungen | Heldenauswahl | Karte und Blätter | Fähigkeiten im HUD |
|---|---|---|---|---|---|
| Normal | ja | ja | ja | ja | ja |
| Maus darüber | ja | ja | ja | ja | entfällt |
| Gewählt per Tastatur | ja, mit Tab | prüfen | ja | ja | entfällt |
| Gewählt per Controller | **fehlt** | **fehlt** | **fehlt** | **fehlt** | entfällt |
| Gedrückt | ja | fehlt | fehlt | fehlt | prüfen |
| Gesperrt | prüfen | prüfen | ja | ja | prüfen |
| Ausgewählt | entfällt | ja | ja | ja | entfällt |
| Lädt | fehlt | entfällt | fehlt | fehlt | entfällt |
| Fehler | nur ganze Seite (`#fehler`) | fehlt | fehlt | fehlt | fehlt (Taste ohne Wirkung) |
| Erfolgreich | fehlt | fehlt | fehlt | teilweise („Progress saved“) | prüfen |
| Abklingzeit | entfällt | entfällt | entfällt | entfällt | ja |

## Größte Lücke
**Menüs, Karte und Blätter lassen sich mit dem Controller nicht bedienen.** `controller.js` gibt außerhalb des Spiels nur Start weiter. Wer mit Controller spielt, braucht für jede Auswahl Maus oder Tastatur.

## Vorgeschlagene Reihenfolge
1. Controller und Pfeiltasten in allen Menüs, der Karte und den Blättern, mit sichtbarer Auswahl.
2. Heldenauswahl für mehr als drei Helden, mit allen Zuständen.
3. Tastenhilfe berichtigen und aus der tatsächlichen Belegung erzeugen, Einstellungen gruppieren.
4. Rückmeldung „gedrückt“ und „geht gerade nicht“, auch für Fähigkeiten.
5. Farbmodus, Missionsübersicht, Ergebnisblatt.
6. Spielstände und Fotomodus.

## Geprüfte Auflösungen des HUD
1920 × 1080 mit allen fünf Helden, 2560 × 1080 und 3440 × 1440 mit Funke, Handygröße mit Funke. Lesbar, nichts überlappt.
