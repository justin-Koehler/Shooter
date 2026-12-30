# PANTHEON – Spielspaß-Systeme und Prioritäten

> **Hinweis (30.12.2026):** Dieses Dokument ist Justins Konzept im Wortlaut. Es gilt das Trio **Funke, Ballast, Patch**; Funke (Jonas Keller) ersetzt Ricochet endgültig, siehe [helden.md](helden.md). **Ballast und Patch** sind als spielbare Helden vorerst pausiert; ihre Abschnitte gelten erst nach der Wiederaufnahme. Abschnitt 12 (Das elfte Signal) ist in die Kampagne übernommen: [story/genesis-kampagne-funke.md](story/genesis-kampagne-funke.md). Das Konzept ist noch nicht umgesetzt.

Jetzt, wo wir Funke, Ballast und Patch haben, würde ich mich auf die Dinge konzentrieren, die darüber entscheiden, ob PANTHEON tatsächlich süchtig machenden Spielspaß entwickelt oder sich wie ein weiterer durchschnittlicher Hero-Shooter anfühlt.

Einige wirklich entscheidende Systeme fehlen uns noch.

## 1. Jeder Held braucht einen Gameplay-Loop

Eine Abfolge von Aktionen, die sich gegenseitig belohnen und immer wieder Spaß machen.

### 🔴 Funke – Aufbauen und Entladen

1. Gegner mit dem Gewehr beschießen.
2. Hitze aufbauen.
3. Mit einem Powerslide die Distanz schließen.
4. Mit der glühenden Axt die Hitze entladen.
5. Durch eine Druckflasche zurückspringen.
6. In der Luft nachladen und weiterschießen.

### 🟡 Ballast – Beschleunigen und Einschlagen

1. Geschwindigkeit aufbauen.
2. Mit dem Enterhaken um eine Ecke schwingen.
3. Gegner rammen.
4. Schwung in einen Schutzschild verwandeln.
5. Nahkampf ausführen.
6. Erneut beschleunigen.

### 🟠 Patch – Aufbauen und Improvisieren

1. Geräte positionieren.
2. Verbündete unterstützen.
3. Ersatzteile sammeln.
4. Konstruktionen zurückholen und neu positionieren.
5. Mech zusammenbauen.
6. Selbst in die Offensive gehen.

Jede Fähigkeit sollte mindestens eine andere Fähigkeit sinnvoll unterstützen.

---

## 2. Animationen sind genauso wichtig wie die Grafik

Das würde ich bei deinem aktuellen Entwicklungsstand extrem hoch priorisieren.

Wir brauchen für jeden Helden:

* Individuelle Laufanimationen.
* Unterschiedliche Sprung- und Landeanimationen.
* Beschleunigungsanimationen.
* Seitliche Bewegungen beim Ausweichen.
* Waffeninspektionen.
* Unterschiedliche Nachladeanimationen.
* Animationen bei wenig Leben.
* Reaktionen auf Treffer.
* Fähigkeitseinsatz mit sichtbarer Vorbereitung.
* Übergänge zwischen sämtlichen Animationen.
* Individuelle Nahkampfanimationen.
* Seltene alternative Idle-Animationen.

### Besonders wichtig bei Funke

Wenn er seine Axt zieht, soll man sehen, wie er über seine Schulter greift, die Axt hervorholt und mit seinem gesamten Körper zuschlägt.

Die Bewegungen brauchen Gewicht, Trägheit, Beschleunigung und ein natürliches Ausschwingen.

---

## 3. Zerstörbare Umgebung

Das würde ich zu einem zentralen Feature von PANTHEON machen.

| Objekt | Interaktion |
|---|---|
| Hydrant | Erzeugt Wasserfontäne |
| Schaufenster | Zerspringt, neuer Durchgang entsteht |
| Holztür | Funke kann sie mit seiner Axt aufbrechen |
| Marktstand | Zerfällt in einzelne Bestandteile |
| Auto | Ballast kann es verschieben |
| Straßenlaterne | Kann umknicken |
| Mülltonne | Wegschleudern und als Geschoss verwenden |
| Stromkasten | Erzeugt kurzzeitigen lokalen Stromausfall |
| Automat | Verliert Getränkedosen |
| Feuerlöscher | Erzeugt eine Sichtschutzwolke |
| Baustellengerüst | Kann kontrolliert zusammenfallen |

Für das Browsergame würde ich mit vorbereiteten Bruchstücken und unterschiedlichen Beschädigungszuständen arbeiten.

## 4. Physikalische Wechselwirkungen

Die Welt sollte auf die Kräfte unserer Helden reagieren.

| Kombination | Ergebnis |
|---|---|
| Funkes Hitze + Wasser | Dampfwolke |
| Druckflasche + Ballast | Geschwindigkeitsschub |
| Druckflasche + lose Gegenstände | Physikalische Geschosse |
| Ballast + Schaufenster | Durchbruch |
| Patch + Stromkasten | Stromversorgung wiederherstellen |
| Patch + defekter Roboter | Temporärer Verbündeter |
| Funke + Metalltür | Verriegelung aufschmelzen |
| Ballast + Sprungplattform | Gewaltiger Sprung |
| Funke + Patchs Geschütz | Kurzzeitige Überladung |

Solche Systeme ermöglichen kreative Lösungen, die der Spieler selbst entdeckt.

---

## 5. Ein wirklich intelligenter Gegner-Direktor

Gegner sollten nicht einfach in festen Abständen erscheinen.

Ein übergeordnetes System beobachtet den Kampfverlauf.

* Wie viel Leben besitzt das Team?
* Wie lange dauert der Kampf bereits?
* Welche Gegner sind noch aktiv?
* Wie häufig werden Spieler getroffen?
* Wie viel Platz steht zur Verfügung?
* Welche Fähigkeiten wurden gerade eingesetzt?
* Wie lange gab es keine Erholungspause?

Daraus entsteht ein dynamischer Spannungsverlauf.

| Phase | Funktion |
|---|---|
| Erkundung | Ruhe und Atmosphäre |
| Vorbereitung | Gegner werden angekündigt |
| Angriff | Erste Gegnergruppen |
| Eskalation | Elitegegner und neue Gefahren |
| Höhepunkt | Größte Herausforderung |
| Erholung | Beute, Dialoge und Orientierung |

Der Direktor darf keine Gegner unmittelbar hinter dem Spieler erscheinen lassen oder gute Leistungen durch willkürliche Nachteile bestrafen.

## 6. Gegner müssen miteinander kommunizieren

AEGIS sollte wie eine organisierte Einheit wirken.

Ein Commander erkennt Ballast und befiehlt:

„Heavy incoming! Spread out!“

Daraufhin:

* Trooper verteilen sich.
* Bulwarks bilden eine Verteidigungslinie.
* Hounds versuchen zu flankieren.
* Ein Engineer zieht sich zurück.
* Der Marksman sucht eine erhöhte Position.

Wenn der Commander fällt, verliert die Gruppe vorübergehend ihre Koordination.

Auch Gegner sollten Angst, Unsicherheit und Überraschung zeigen können.

---

## 7. Ein befriedigendes Nahkampfsystem

Gerade bei Funke und Ballast extrem wichtig.

### Funke

* Schneller horizontaler Axtschlag.
* Rückwärtiger Komboschlag.
* Schwerer vertikaler Schlag.
* Aufgeladener Schmelzschlag.
* Sprungangriff.
* Slide-Angriff.
* Treffer gegen mehrere nahe Gegner.

### Ballast

* Linke und rechte Gerade.
* Aufwärtshaken.
* Schulterramme.
* Beidhändiger Bodenschlag.
* Gegner gegen andere Gegner schleudern.
* Wandaufprall.
* Angriff aus großer Fallhöhe.

### Patch

* Mechanischer Schraubenschlüssel.
* Magnetischer Rückstoß.
* Kleiner elektrischer Impuls.
* Nahkampf mit seinen zusätzlichen Werkzeugarmen.

Ergänzend würde ich kurze, freiwillige Finisher gegen angeschlagene Roboter und Hollow einbauen.

---

## 8. Das Wiederbelebungssystem

Wenn ein Spieler im Koop zu Boden geht, soll er weiterhin etwas Sinnvolles tun können.

| Held | Letzte Chance |
|---|---|
| Funke | Kann mit einer kleinen Notfalldruckflasche Gegner zurückstoßen |
| Ballast | Verankert sich und dient als temporäre schwere Deckung |
| Patch | Trennt sich von seinem Körper und wird zu einer kleinen Reparaturdrohne |

Verbündete können ihn anschließend wiederbeleben.

Im Solomodus erhält jeder Held zusätzlich eine selten verfügbare individuelle Selbstrettung.

---

## 9. Dynamische Musik und Sounddesign

Ich glaube, dass dieser Bereich häufig massiv unterschätzt wird.

Ein guter Sound kann einen gewöhnlichen Angriff außergewöhnlich mächtig wirken lassen.

### Funke

* Metallisches Klicken der Glutzellen.
* Zunehmendes Zischen bei steigender Hitze.
* Knacken der heißen Axt.
* Satte mechanische Nachladegeräusche.
* Druckentladung beim Abkühlen.

### Ballast

* Hydraulische Kolben.
* Metallische Fußtritte.
* Rotierende Schwungräder.
* Spannendes Stahlseil.
* Gewaltiges Zughorn beim Awakening.

### Patch

* Kleine Servomotoren.
* Magnetisches Einrasten.
* Elektronische Bestätigungstöne.
* Unterschiedliche Geräusche seiner Geräte.
* Mechanischer Aufbau des Mechs.

Jeder Held sollte allein anhand seiner Geräusche erkennbar sein.

---

## 10. Das Spiel muss auch außerhalb der Kämpfe Spaß machen

Ich würde kleine Aktivitäten in der gesamten Stadt verteilen.

* Basketball spielen.
* Dartwerfen.
* Spielautomaten mit eigenen Minispielen.
* Zeitrennen über die Dächer.
* Ballast-Parkourstrecken.
* Zielschießen mit Querschlägern.
* Patchs Reparatur-Minispiele.
* Versteckte Comics sammeln.
* Alte ORBIT-Züge reaktivieren.
* Katzen finden.
* Kleine Rätsel durch Realitätswechsel.
* Geheimräume entdecken.
* Mit NPCs sprechen.
* Einen Schallplattenspieler im Hauptquartier bedienen.
* Die eigene Unterkunft dekorieren.

Besonders schön wäre, wenn manche Aktivitäten im Koop gemeinsam gespielt werden können.

## 11. Ein individuelles Ping-System

Für den späteren Koop-Modus unverzichtbar.

Mit der mittleren Maustaste markiert der Spieler kontextabhängig:

* Gegner.
* Elitegegner.
* Beute.
* Heilung.
* Gefahren.
* Alternative Wege.
* Interessante Objekte.
* Sammelpunkte.
* Eigene Ultimate-Bereitschaft.
* Hilfebedarf.

Die Helden sprechen die Markierungen selbst aus.

Patch sagt beispielsweise bei einem markierten Goliath:

„Sehr großes Reparaturproblem identifiziert.“

---

## 12. Geheimnisse, die Spieler wirklich entdecken müssen

Ich würde ein großes, optionales Mysterium über die gesamte Kampagne verteilen.

### Das elfte Signal

Elf versteckte Aether-Frequenzen befinden sich an verschiedenen Orten der Stadt.

Sie lassen sich über Radios, alte Fernseher, Werbetafeln, Telefonzellen und beschädigte Messgeräte empfangen.

Wer alle elf kombiniert, entdeckt eine geheime Station unter Manhattan.

Dort befindet sich ein Raum mit drei Statuen.

Funke, Ballast und Patch.

Die Statuen sind mehrere Tausend Jahre alt.

Warum existieren sie bereits?

Das könnte ein übergreifendes Geheimnis für spätere Kampagnen werden.

---

## 13. Fortschritt, der sich tatsächlich bemerkbar macht

Ich würde fünf voneinander unabhängige Fortschrittssysteme entwickeln.

| System | Was entwickelt sich? |
|---|---|
| Kampagnenfortschritt | Welt, Geschichte und Entscheidungen |
| Heldenmeisterschaft | Kosmetik und persönliche Herausforderungen |
| Infinity | Fähigkeiten und Builds innerhalb eines Runs |
| Sanctuary | Hauptquartier und Bewohner |
| Archiv | Wissen, Geheimnisse und Hintergrundgeschichten |

Dadurch gibt es unterschiedliche Gründe, das Spiel regelmäßig zu starten.

Keine permanenten Schadenssteigerungen, die später den kompetitiven Multiplayer verzerren.

---

## 14. Eine bessere Charakterauswahl

Die Helden sollten sich im Menü wie lebendige Figuren verhalten.

### Wenn man Funke auswählt

Er schlägt seine glühende Axt in den Boden, zieht sie wieder heraus, legt sie über die Schulter und klappt sein Helmvisier hoch.

„Alright. Who needs saving?“

### Wenn man Ballast auswählt

Er kommt aus dem Hintergrund angerannt, bremst unmittelbar vor der Kamera und erzeugt eine Wolke aus Staub und Dampf.

### Wenn man Patch auswählt

Er erscheint zunächst nur als geschlossene Werkzeugkiste.

Dann klappen seine Arme, Beine und sein Kopf heraus. Er entdeckt die Kamera und winkt.

### Wenn man zu lange wartet

* Funke nimmt seinen Helm ab und trinkt etwas.
* Ballast betrachtet die Zeichnung seiner Tochter.
* Patch versucht, den Mauszeiger zu verfolgen.
* Bei längerer Inaktivität schläft Patch ein.

Solche Kleinigkeiten geben dem Spiel unglaublich viel Charakter.

---

## 15. Technisch extrem wichtige Grundlagen

Gerade weil wir PANTHEON als Browsergame entwickeln.

| System | Warum wichtig |
|---|---|
| Fixed Timestep | Gleichbleibende Physik unabhängig von FPS |
| Input Buffering | Zuverlässige Fähigkeiteneingaben |
| Object Pooling | Weniger Ruckler durch ständig erzeugte Objekte |
| Level Streaming | Größere Stadt ohne vollständiges Laden |
| Instanced Rendering | Viele identische Objekte effizient darstellen |
| LOD-System | Entfernungsgerechte Modellqualität |
| Frustum Culling | Unsichtbare Objekte nicht zeichnen |
| Shader-Warmup | Weniger Ruckler beim ersten Fähigkeiteneinsatz |
| Animation Blending | Flüssige Übergänge |
| Zustandsmaschinen | Zuverlässiges Gegner- und Heldenverhalten |
| Savegame-Versionierung | Alte Spielstände nach Updates erhalten |
| Netzwerkinterpolation | Flüssige Bewegung anderer Spieler |
| Asset-Kompression | Schnellere Ladezeiten |
| Performance-Monitor | Engpässe systematisch erkennen |
| Reproduzierbare Seeds | Infinity-Runs zuverlässig testen |
| Ereignissystem | Gameplay, Sound, Story und UI sauber verbinden |

## 16. Ein eigener Entwicklermodus

Das würde ich relativ früh einbauen, weil es dir später enorm viel Entwicklungszeit sparen kann.

Über einen nur in Entwicklungs-Builds verfügbaren F10-Debugmodus:

* Helden wechseln.
* Gegner einzeln spawnen.
* Ganze Gegnergruppen erzeugen.
* Bosskämpfe starten.
* Unverwundbarkeit aktivieren.
* Unbegrenzte Munition.
* Fähigkeiten sofort aufladen.
* Zu Missionen teleportieren.
* Tageszeit verändern.
* Wetter verändern.
* Kollisionen anzeigen.
* Navigationspfade anzeigen.
* Lichtfarben bearbeiten.
* Shader-Parameter verändern.
* Bewegungswerte live einstellen.
* Infinity-Verbesserungen auswählen.
* FPS, Framezeiten und Draw Calls messen.

Besonders hilfreich wäre ein integrierter Editor für die Werte der Helden.

Du könntest während des Spielens einstellen, ob Funkes Slide 12 oder 16 m/s schnell sein soll, und das Ergebnis sofort ausprobieren.

---

## 17. Was wir bisher noch gar nicht ausreichend besprochen haben

### Einen übergreifenden grafischen Maßstab

Wir brauchen einen vollständig ausgearbeiteten Referenzbereich für:

* Modellqualität.
* Animationen.
* Materialien.
* Licht.
* Partikeleffekte.
* Sounddesign.
* Gegnerdesign.
* Geschwindigkeit.
* Benutzeroberfläche.

Dafür würde ich genau deinen bisher gezeigten Bereich vor Station 9 verwenden.

### Einen ersten spielbaren Qualitätsmaßstab

Meine ideale erste Demo wäre:

* Drei vollständig animierte Helden.
* Eine hochwertige Brooklyn-Karte.
* Eine begehbare Station 9.
* Fünf Gegnertypen.
* Ein Boss.
* Ein dynamisches Hauptmenü.
* Eine vollständige Heldenauswahl.
* Ein 15–25 Minuten langer Story-Einsatz.
* Ein funktionierender Infinity-Modus.
* Dreißig Verbesserungen.
* Dynamische Musik.
* Zerstörbare Umgebung.
* Kleine versteckte Geschichten.

---

## Meine zehn wichtigsten Prioritäten

| Platz | System | Wichtigkeit |
|---|---|---|
| 1 | Movement und Eingabeverhalten | 10/10 |
| 2 | Treffergefühl und Kampfsystem | 10/10 |
| 3 | Individuelle Gameplay-Loops | 10/10 |
| 4 | Animationen und Waffenbewegungen | 10/10 |
| 5 | Sounddesign | 10/10 |
| 6 | Gegner-KI und Gegnerreaktionen | 10/10 |
| 7 | Performance und Stabilität | 10/10 |
| 8 | Grafische Identität | 9/10 |
| 9 | Infinity und Wiederspielwert | 9/10 |
| 10 | Story und emotionale Bindung | 9/10 |

Und meine wichtigste Empfehlung für dich als Entwickler: Wir haben mittlerweile genügend Ideen für ein sehr großes Spiel. Jetzt müssen wir aufpassen, dass PANTHEON nicht unter seinem eigenen Umfang zusammenbricht.

Ich würde als Nächstes einen einzigen Helden perfektionieren: Funke. Mit seinem Gewehr, seiner Axt, der Hitze, den Querschlägern, der Druckflasche, dem Powerslide und seiner Ultimate besitzt er bereits genug Mechaniken, um allein ein hervorragendes Actionspiel zu tragen.
