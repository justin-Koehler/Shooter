# Oris Ich-Sicht (Justin, 31.12., 14:17)

Wortlaut, nicht ändern.

Das Papier in seinem Ärmel muss gleich groß sein wie das was er zu geschossen faltet

Überarbeite Oris Ego-Perspektive hinsichtlich Übersichtlichkeit, visueller Hierarchie, Eleganz und Immersion.

Die aktuelle Darstellung ist zu überladen.

Analysiere insbesondere:

- quelle/orianzeige.js
- quelle/orihand.js
- quelle/oribild.js
- quelle/orikunst.js
- quelle/orisen.js
- quelle/oripapier.js
- quelle/ori.js
- quelle/orispiel.js

Erhalte sämtliche bestehenden Fähigkeiten, Spielmechaniken, Schadenswerte, Abklingzeiten und Faltanimationen.

Verändere ausschließlich die visuelle Darstellung und die dafür erforderlichen Animations- und Anzeigesysteme.

1. ROTE KARTE VOLLSTÄNDIG ENTFERNEN

Entferne das dauerhaft sichtbare rote Wunschpapier zwischen den Fingern der linken Hand.

Entferne dessen separate Anzeigegeometrie aus der Ego-Perspektive.

Erhalte die eigentliche Faltfähigkeit und ihre Aktivierungsanimation vollständig.

Die rote Karte darf weder im Idle noch während des Schießens, Laufens oder Nachladens sichtbar sein.

2. PAPIERFLIEGER VOM HANDRÜCKEN ENTFERNEN

Entferne den dauerhaft sichtbaren dreidimensionalen Papierflieger auf der rechten Hand.

Erhalte den tatsächlichen Papierflieger während der Aktivierung und des Flugs.

Ersetze seine dauerhafte Bereitschaftsanzeige durch eine kleine goldene Stickerei auf dem rechten Handschuh.

Die Stickerei stellt einen minimalistischen Origami-Papierflieger aus wenigen geometrischen Linien dar.

Sie muss der Oberfläche des Handschuhs folgen und wie ein tatsächlich eingearbeitetes Kleidungsdetail wirken.

Keine schwebende Geometrie.
Kein aufgesetztes HUD-Symbol.
Keine leuchtende rechteckige Fläche.

Umsetzung bevorzugt über UV-Maske, Materialmaske oder eine an das Handschuhmesh gebundene Textur.

Während der Abklingzeit:

- Dunkle, matte Stickerei
- Goldene Linien erscheinen schrittweise entlang der Faltlinien
- Der Fortschritt entspricht der tatsächlichen Abklingzeit

Bei Bereitschaft:

- Ein einmaliger dezenter goldener Lichtreflex
- Dauer ungefähr 0,25 Sekunden
- Anschließend ruhiges gebürstetes Gold
- Kein permanentes Pulsieren
- Kein übertriebener Bloom

Bei Aktivierung:

- Die Hände beginnen die bestehende Faltanimation.
- Der tatsächliche Papierflieger entsteht erst während dieser Animation.
- Die Stickerei wird wieder dunkel.

Berücksichtige auch das sofortige Zurücksetzen der Flugfähigkeit durch die bestehende E-Mechanik.

3. E-FÄHIGKEIT ÜBER SEN DARSTELLEN

Nutze Sen, den bestehenden roten Origami-Kranich, als organischen visuellen Hinweis.

Während der Abklingzeit:

- Flügel liegen etwas enger an.
- Ruhige Körperhaltung.

Bei Bereitschaft:

- Flügel öffnen sich leicht.
- Sehr dezenter goldener Reflex entlang ausgewählter Papierkanten.

Bei einem gültigen Ziel:

- Sen richtet seinen Kopf zum Ziel.
- Die goldenen Faltkanten werden etwas deutlicher.
- Kurze aufmerksame Körperhaltung.

Erhalte sämtliche bestehenden Angriffe und Bewegungen von Sen.

Da Sen zeitweise eigenständig Gegner angreift, ergänze eine kleine goldene Falzlinie auf der linken Handschuhmanschette als zusätzliche dezente Bereitschaftsanzeige.

Diese muss auch funktionieren, wenn Sen gerade nicht sichtbar ist.

4. SEN POSITIONIEREN

Verkleinere Sen testweise um etwa 15 bis 20 Prozent in der normalen Ego-Perspektive.

Positioniere ihn weiter am linken Bildrand und etwas tiefer.

Sen darf im Normalzustand keine Ziele verdecken.

Seine Bewegungen sollen ruhig, elegant und kontrolliert sein.

- Dezentes Schweben
- Kleine Kopfbewegungen
- Gelegentliches Zusammenlegen der Flügel
- Leichte verzögerte Bewegung beim Drehen
- Keine dauerhaft hektischen Animationen

Beim Inspizieren darf Sen weiterhin prominent sichtbar werden.

5. PAPIERMAGAZIN ÜBERARBEITEN

Der aktuelle Papierstapel wirkt wie ein aufgeschnalltes Buch.

Integriere die vorhandenen 18 Papierblätter stärker in die linke Manschette.

- Sichtbares Volumen testweise um 35 bis 45 Prozent reduzieren.
- Papierstapel teilweise im Ärmel versenken.
- Nur die charakteristischen Papierkanten deutlich zeigen.
- Dunkler Stoff oder Leder als Halterung.
- Feine goldene Einfassung.
- Letzte drei Blätter mit roten Spitzen.
- Jedes verbrauchte Blatt weiterhin erkennbar machen.

Erhalte die tatsächliche Munitionsmechanik vollständig.

6. HANDPOSITIONEN

Implementiere eine dynamische Handhaltung abhängig vom bestehenden Spielzustand spiel.lage und den tatsächlichen Aktionen.

Erkunden:

- Hände um ungefähr 25 bis 35 Prozent ihrer bisherigen sichtbaren Höhe absenken.
- Entspannte Fingerhaltung.
- Freie Sicht auf die Umgebung.
- Papierklingen weniger prominent.

Gefahr:

- Hände leicht anheben.
- Körperhaltung wird aufmerksamer.

Kampf:

- Hände etwas weiter auseinander positionieren.
- Papierklingen sichtbar behalten.
- Hände ungefähr 10 bis 15 Prozent tiefer als aktuell testen.
- Möglichst wenig Geometrie im zentralen Sichtbereich.

Fähigkeiten und Nachladen:

- Beide Hände dürfen kurz zur Bildmitte kommen.
- Das eigentliche Falten bleibt klar erkennbar.
- Große Papierflächen etwas tiefer positionieren.
- Verhindere eine vollständige Verdeckung des Fadenkreuzes durch unnötige Anzeigeobjekte.

Verwende weiche Animationsübergänge.

Keine abrupten Positionssprünge.

Keine Veränderung der tatsächlichen Angriffsgeschwindigkeit oder des Timings.

7. VISUELLE HIERARCHIE

Die wichtigsten visuellen Elemente sind:

1. Gegner und Spielwelt
2. Fadenkreuz und Trefferfeedback
3. Oris aktive Papierklingen
4. Sen
5. Dezente, in die Kleidung integrierte Bereitschaftsanzeigen

Reduziere die Anzahl gleichzeitig sichtbarer, voneinander unabhängiger visueller Anzeigen.

Keine zusätzlichen HUD-Balken oder schwebenden Symbole.

Die Ästhetik von Ori soll japanisch inspiriert, elegant, präzise, minimalistisch und hochwertig wirken.

Materialien:

- Dunkelblaue Stoffhandschuhe
- Elfenbeinfarbenes Papier
- Dezentes gebürstetes Gold
- Zinnoberrote Akzente
- Sichtbare Papierfaltungen
- Handgemalte Materialdetails

8. QUALITÄTSKONTROLLE

Erstelle direkte Vorher-Nachher-Vergleiche mit identischer Kamera und identischem Bildausschnitt.

Prüfe:

- Freies Erkunden
- Idle
- Gehen
- Rennen
- Primärangriff
- Dauerfeuer
- Nachladen
- Aktivierung des Papierfliegers
- Flug
- E-Fähigkeit
- E-Fähigkeit mit gültigem Ziel
- Ultimate
- Sen greift einen Gegner an
- Sen kehrt zurück
- Inspizieren

Teste insbesondere 16:9, 21:9 und schmalere Bildschirmformate.

Betrachte die Screenshots und Bewegungsabläufe selbst.

Prüfe, ob die Hände zu dominant sind, ob die Bildmitte frei bleibt und ob sämtliche Fähigkeiten weiterhin zuverlässig ablesbar sind.

Prüfe auch bestehende automatisierte Tests und passe ausschließlich veraltete Erwartungen an die visuelle Darstellung an.

Behalte Oris bestehendes Gameplay vollständig bei.

Integriere die Änderungen in die tatsächliche Spielpipeline, erstelle den Build und überprüfe das Ergebnis im Browser.
