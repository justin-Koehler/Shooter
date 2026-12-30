# PAN-017 · Ballast nutzt ein Fahrzeug als Schutzschild

Entwurfsbeispiel für einen ersten spielbaren Test. Die Bezeichner sind vorgeschlagen. Es wurden keine Spieltests durchgeführt.

**Zustand:** nach dem Upload, Teil des Prototyps Weltinteraktion ([TASKS](../TASKS.md)). Verantwortlich: Gameplay Engineer. Quelle: Justins Agentenpaket vom 30.12.2026.

**An unserem Projekt abgeglichen:**
- Justins Handbuch nennt dazu Testwerte: Reichweite 3 m, höchstens 2.500 kg, Hebedauer 0,8 s, Integrität 300, Tempo 60 %. Es nennt auch das Werfen, dieser erste Test lässt es bewusst weg.
- Zusätzliche Abnahme aus dem Handbuch: Das Auto lässt sich nicht durch Wände schieben, beim Heldenwechsel und beim Tod wird es sicher abgelegt.
- Vorher muss der Fehler mit Ballasts Bremsschild behoben sein ([KNOWN_BUGS](../KNOWN_BUGS.md)), sonst sind T3, T4 und T8 nicht aussagekräftig.
- Autos lassen sich nicht einsteigen oder fahren, Tragen widerspricht dem nicht. Vorhandene Bausteine: `physik.js`, `bruch.js`, `fahrzeuge.js`, `ballastspiel.js`.

## Auftrag

Ballast soll einem Passanten vor Station 9 Deckung geben können. Er hebt ein leeres, stehendes Testauto an, schützt den Bereich hinter dem Auto und stellt es kontrolliert wieder ab. Ausgenommen sind Werfen, Fahrzeugverformung, neue Missionen und Belohnungen.

## Ablauf und Zuständigkeit

1. Director grenzt die Szene ab. World stellt eine freie Fläche, eine Engstelle, zwei Testfahrzeuge und eine sichere Rücksetzposition bereit.
2. Architect und Gameplay vereinbaren den Zustandsvertrag. Gameplay verwaltet die Reservierung des Fahrzeugs und die Trefferprüfung.
3. Character definiert zwei Griffpunkte und die Hebeanimation. UI erstellt die unten aufgeführten Anzeigen. AI lässt einen Passanten den Abstellbereich meiden.
4. Art prüft die Silhouette aus Funkes Referenzperspektive und Ballasts Spielkamera vor der Feuerwache. Story liefert optional den Text „Schütze den Weg zur Wache“.
5. QA führt die Prüffälle aus. Director gleicht die Belege mit dem Auftrag ab.

## Vertrag zwischen Gameplay, Animation und UI

| Zustand | Verhalten | Anzeige |
|---|---|---|
| Leerlauf | Kein geeignetes Ziel | Keine |
| Gesperrt | Fahrzeug besetzt | Insassen zuerst retten |
| Bereit | Leer, stehend und erreichbar | [Interaktion] Anheben |
| Heben | Besitz reservieren und Hände ausrichten | Keine zweite Eingabe |
| Schild | Physische Abdeckung aktiv | Integrität und [Interaktion] Abstellen |
| Abstellen blockiert | Weiter halten | Mehr Platz zum Abstellen nötig |
| Abstellen | Erst nach Bodenkontakt freigeben | Hinweis ausblenden |

Die UI liest Aktion, Grund, aktuelle und maximale Integrität. Die Eingabebelegung kommt aus dem Eingabesystem. Bei Verlust des Ziels Hände lösen, Referenz löschen und HUD ausblenden. Bei erzwungenem Abbruch mit vorhandenem Fahrzeug einen geprüften freien Platz nutzen. Im Prototyp dient die reservierte Rücksetzfläche als letzter Ausweg.

## Testwerte für eine reproduzierbare Prüfung

Startintegrität 300, einzelner Testtreffer 50, keine Durchdringung. Bei null Integrität endet die Schutzwirkung und das Fahrzeug wird sicher freigegeben. Keine Aussage über finales Balancing.

| ID | Ausgangslage und Handlung | Erwartung | Status |
|---|---|---|---|
| T1 | Leeres Auto zweimal schnell aufnehmen | Genau eine Reservierung und eine Hebeanimation | ungetestet |
| T2 | Besetztes Auto anvisieren | Hinweis erscheint, Fahrzeug bleibt stehen | ungetestet |
| T3 | Ein Treffer mittig auf den Schild | Integrität 250, Ballasts Leben unverändert | ungetestet |
| T4 | Seitlich direkt auf Ballast treffen | Normale Trefferregel, Schildintegrität unverändert | ungetestet |
| T5 | Über einem Passanten abstellen | Abstellen abgelehnt, Schild bleibt aktiv | ungetestet |
| T6 | Auf freier Fläche abstellen | Kollisionsverhalten wiederhergestellt, Hände frei | ungetestet |
| T7 | Während des Hebens abbrechen | Keine Reservierung, keine Geisteranzeige | ungetestet |
| T8 | Sechs gedeckte Treffer ab vollem Schild | Schutz endet genau einmal | ungetestet |
| T9 | Testszene beim Halten neu laden | Definierter Ausgangszustand ohne doppelte Fahrzeuge | ungetestet |
| T10 | Aktion umbelegen und zehnmal heben und abstellen | Richtige Taste, keine doppelten Ereignisse | ungetestet |

## Beispiel einer Übergabe von Gameplay an UI

Entwurfsstand PAN-017. Der Zustand „Abstellen blockiert“ erhält den Grund „Fläche belegt“. Zeige den Hinweis bis zur nächsten gültigen Platzierung. Integrität bleibt sichtbar. Prüfe T5 und T10 bei 16:9 und 21:9. Die tatsächlichen Feldnamen sind mit Architect abzugleichen.
