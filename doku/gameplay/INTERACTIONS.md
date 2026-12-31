# Interaktionen

Vorgaben: [Weltinteraktion](../weltinteraktion.md) (14:59) und [SYNERGY](../synergy.md) (10:57).

## Regel je Held
| | Anzahl |
|---|---|
| Eigene Weltinteraktionen | 10 |
| Besondere Fortbewegungen | 3 |
| Rettungsarten | 5 |
| Wechselwirkungen mit anderen Helden | 3 |
| Persönliche Verbindung zu einem Ort | 1 |

Die ersten drei Zeilen sind neuer und ersetzen die älteren „mindestens fünf Umweltinteraktionen“. Die letzten beiden stammen aus SYNERGY und gelten weiter (Lesart). Kombinationen müssen auch allein erlebbar sein. Mitspieler werden nur mit ihrer Zustimmung getragen oder geworfen.

## Stand
| Teil | Zustand |
|---|---|
| Je sechs Stadt-Interaktionen für Ori und Chalk, Kettenreaktion | Gebaut und maschinell geprüft, nur auf `claude/project-thread-7iuucc` |
| Prototyp mit Ballast und Funke | Geplant, nichts gebaut |
| Dialoge, lebendige Feuerwache, Kombinationen, Wiederbelebungen, gemeinsame Ultimates | Nicht begonnen |
| Helden-Echos | **Gestoppt** |

## Neue Interaktion
Eine Zeile in `TATEN` (`umwelt.js`, Regeln) und eine Funktion unter `TU` (`umweltspiel.js`, Wirkung). Gleiche Objekte, andere Wirkung je Held. Eis, Strom und Ähnliches in der Vorgabe sind Beispiele, keine neuen Helden (Lesart).

## Reaktionen von selbst (LIVING RESONANCE)
Justin, 30.12., 21:13 (Ori und Chalk) und 22:00 (Chalk, Abschnitt 9): Die Stadt bemerkt, wer vorbeigeht. Reine Zierde ohne Taste, Kamera, Meldung, Kollision oder Wirkung auf den Kampf.

- Zeiten und Reichweite: `RESONANZ` in `resonanz.js`. Die Reaktion, die am längsten nicht zu sehen war, kommt zuerst; derselbe Ort ruht danach.
- **Chalk:** Zebrastreifen, Hydrant, Mülleimer, Schnurrbart und Krone auf Plakaten, Briefkasten, Kanaldeckel, Läufer am Schaufenster, Lochmonster, Pfützengrinsen, Kreide-Dino, Wandkatze. An den Vermisstenplakaten wird die Zeichnung still und farblos, dort gibt es keine Scherze.
- **Ori:** Kraniche aus der Zeitung, Schildkröte, Schwäne und Frösche am Café, Falter aus dem Briefkasten, Raupe, Blumen am Obststand, Fuchs aus dem Plakat, Boot in der Pfütze, Küken, lose Blätter am Weg, von denen im Vorbeigehen ein paar als Kraniche davonfliegen. Seine Fähigkeiten bleiben unberührt.
- **Funke:** Hydrant mit Wasserstoß, Lichtgruß von Engine 9 und vom Streifenwagen, dampfende Pfütze, beschlagende Scheibe, Kerzenflammen neigen sich zu ihm, nervöser Rauchmelder, Berieselung aus dem Blumenkübel, glühende Fußspuren, Knacken im Funkgerät (`resonanzfunke.js`). Ist sein Gewehr mindestens halb heiß, fallen Hydrant, Pfütze und Melder stärker aus (Lesart: die Reaktion kommt auch kalt, sonst sähe man sie beim Erkunden fast nie).
- **Wartet auf Bewohner und Läden** (aus Justins Abschnitt 3): Kinder mit Spielzeughelm, Zurufe, Kaffee an der Bodega, Grillstand, winkende Kollegen, Fahrer, Straßenmusiker, Hunde.
- Dino, Katze und Blätterschwarm gehen überall in der großen Stadt, die übrigen an den Orten des alten Blocks (`resonanzplan.js`).
- Welche Motive es sind und wie oft genau, haben wir gewählt (Vorschlag).
- **Neue Reaktion:** Zeile in `TATEN`, Funktion gleichen Namens in `resonanzspiel.js`, bei neuem Ort ein Eintrag in `resonanzplan.js`; der Test prüft alle drei.
- Test: `spiel.resonanz.zeige(held, { tat, ort, dauer })` zeigt eine bestimmte Reaktion, `resonanz=0` schaltet alles ab.
