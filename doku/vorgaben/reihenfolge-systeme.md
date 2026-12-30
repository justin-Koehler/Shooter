# Entwicklungsreihenfolge der Systeme und First Playable Alpha

> Von Justin, 30.12.2026, 15:58 Uhr (Berlin), im Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Gilt für Reihenfolge und Alpha, zusammengeführt mit den Stadtvierteln in [ROADMAP](../core/ROADMAP.md). Bei Ori stehen hier Kristallplattformen, es bleibt bei Papier (Justin, 15:09).

---

Nach dem Map-Design würde ich mich bei PANTHEON zunächst auf das eigentliche Spielgefühl konzentrieren. Die schönste Open World bringt wenig, wenn Bewegung, Kämpfe und Interaktionen keinen Spaß machen.

Ich würde folgende Entwicklungsreihenfolge festlegen.

## 1. Movement System – Spielerbewegung

Priorität: P0

Die Bewegung muss sich direkt, flüssig und hochwertig anfühlen.

* Laufen, Sprinten und Schleichen.
* Springen und Landen.
* Mantling – an Kanten hochziehen.
* Vaulting – über Hindernisse springen.
* Sliding – über den Boden rutschen.
* Schwimmen.
* Leitern und Feuerleitern benutzen.
* Treppen ohne Kameraruckeln überwinden.
* Dynamische Kamerabewegungen.
* Charakterabhängige Beschleunigung und Trägheit.
* Kollision und zuverlässige Bodenerkennung.

Jeder Held benötigt eine eigene Bewegungsidentität.

| Held | Besondere Fortbewegung |
|---|---|
| Chalk | Dynamischer Parkour |
| Ori | Schweben und Kristallplattformen |
| Funke | Druckluftsprung |
| Ballast | Supersprung und Durchbruch |
| Button | Federnde Sprünge |
| Patch | Schwebedüsen |
| GL!TCH | Teleportation |

## 2. Interaktions- und Physiksystem

Priorität: P0

Das wird eines unserer wichtigsten Alleinstellungsmerkmale.

* Gegenstände aufnehmen.
* Gegenstände werfen.
* Türen und Fenster öffnen.
* Fahrzeuge bewegen.
* Möbel umwerfen.
* Glas zerstören.
* Wände durchbrechen.
* Maschinen bedienen.
* Lichtschalter benutzen.
* Gegenstände untersuchen.
* Auf Stühlen und Bänken sitzen.
* Charakterabhängige Interaktionen.
* Physikalische Kettenreaktionen.
* Persistente Schäden.

Die technische Grundlage bilden ein gemeinsames Interaction System, Physics System und Destruction System.

## 3. Kampfsystem – Combat Feel

Priorität: P0

Das Kampfsystem muss bereits ohne Story und Missionen Spaß machen.

Waffen

* Rückstoß.
* Streuung.
* Nachladen.
* Waffenwechsel.
* Trefferzonen.
* Projektilphysik.
* Materialabhängige Einschläge.
* Nahkampfangriffe.

Trefferfeedback

* Hitmarker.
* Kritische Treffer.
* Gegnerische Trefferanimationen.
* Rückstoßreaktionen.
* Partikeleffekte.
* Soundfeedback.
* Kurzer Hitstop bei schweren Angriffen.
* Anpassbares Camera Shake.
* Ragdoll-Physik.

Kampfdynamik

* Ausweichen.
* Blocken.
* Unterbrechen.
* Betäubung.
* Rückstoß.
* Deckung.
* Umweltangriffe.
* Kombinationen von Fähigkeiten.

## 4. Helden vollständig spielbar machen

Priorität: P0

Ich würde zunächst zwei Helden vollständig fertigstellen.

Funke

* Gewehr.
* Feuerwehr-Axt.
* Hitzeressource.
* Druckflasche.
* Weißglut-Ultimate.
* Feuer- und Wasserinteraktionen.
* Vollständige First-Person-Animationen.

Ballast

* Nahkampf.
* Fahrzeuge anheben.
* Fahrzeugschild.
* Gegenstände werfen.
* Supersprung.
* Bodenschlag.
* Wände durchbrechen.
* Physikalische Interaktionen.

Diese beiden testen bereits sehr unterschiedliche technische Systeme.

Danach würde ich die weiteren Helden in dieser Reihenfolge entwickeln:

1. Patch
2. Chalk
3. Ori
4. Button
5. GL!TCH

GL!TCH zuletzt, weil seine Objektduplikation und Zeitkorrektur besonders komplexe technische Grundlagen benötigen.

## 5. Gegner-KI und NPC-System

Priorität: P0

Die Stadt muss lebendig werden.

Zivilisten

* Tagesabläufe.
* Gespräche.
* Einkaufen.
* Arbeiten.
* Verkehrsteilnahme.
* Fotografieren.
* Auf Helden reagieren.
* Fliehen und Schutz suchen.
* Nach Gefahr zur Routine zurückkehren.

Gegner

* Patrouillen.
* Sicht- und Geräuschwahrnehmung.
* Deckung suchen.
* Flankieren.
* Verstärkung rufen.
* Superkräften ausweichen.
* Zusammenspielen.
* Umgebung verwenden.
* Rückzug.
* Unterschiedliche Kampftaktiken.

Erste Gegnertypen

* Nahkämpfer.
* Fernkämpfer.
* Schwerer Gegner.
* Scharfschütze.
* Unterstützer.
* Drohne.
* Elitegegner.
* Erster Miniboss.

## 6. Animationen

Priorität: P1

Animationen werden einen enormen Einfluss darauf haben, wie hochwertig PANTHEON wirkt.

* Inverse Kinematics.
* Animation Blending.
* Motion Warping.
* Foot Placement.
* Hand Placement.
* Procedural Weapon Animation.
* Facial Animation.
* Lip Sync.
* Secondary Motion.
* Stoff- und Haarbewegung.
* Individuelle Idle-Animationen.
* Kontextabhängige Waffenhaltung.
* Interaktionsanimationen.

Besonders wichtig ist, dass Charaktere glaubwürdig mit Gegenständen und ihrer Umgebung in Kontakt kommen.

## 7. Open-World-System

Priorität: P1

Jetzt verbinden wir die einzelnen Systeme zu einer lebendigen Stadt.

* Dynamischer Tag-Nacht-Zyklus.
* Wetter.
* Straßenverkehr.
* Öffentliche Verkehrsmittel.
* Funktionierende Geschäfte.
* Dynamische Verbrechen.
* Rettungseinsätze.
* Polizei und Feuerwehr.
* Zufällige Begegnungen.
* Öffentliches Ansehen.
* Nachrichten von Daily Pulse.
* Reparatur beschädigter Gebäude.
* Veränderungen durch Storyentscheidungen.

Der Spieler soll auch ohne aktive Mission ausreichend Beschäftigung finden.

## 8. Missionssystem und Story

Priorität: P1

Die Geschichte und Charakterentwicklung können bereits parallel geschrieben werden. Die vollständige Missionsumsetzung folgt auf die grundlegenden Gameplay-Systeme.

* Hauptmissionen.
* Nebenmissionen.
* Persönliche Heldenmissionen.
* Dynamische Ereignisse.
* Missionsannahme an tatsächlichen Orten.
* Dialogsystem.
* Entscheidungen.
* Alternative Lösungswege.
* Checkpoints.
* Zwischensequenzen.
* Konsequenzen.
* Bosskämpfe.

Die erste vollständige Mission sollte in Station 9 beginnen und möglichst viele bestehende Systeme verbinden.

## 9. GUI und Benutzererfahrung

Priorität: P1

Ein funktionales HUD brauchen wir bereits für die ersten Gameplay-Tests. Anschließend erfolgt die vollständige gestalterische Ausarbeitung.

* Hauptmenü.
* Charakterauswahl.
* Schwierigkeitsgrade.
* Ingame-HUD.
* Interaktive Stadtkarte.
* Missionsjournal.
* Fähigkeitenübersicht.
* Charakterfortschritt.
* Dialogfenster.
* Einstellungen.
* Tutorials.
* Fotomodus.
* Controller-Unterstützung.
* Barrierefreiheit.

## 10. Sounddesign und Atmosphäre

Priorität: P1

Sound sollte bereits während der Entwicklung der Mechaniken integriert werden.

* Individuelle Schrittgeräusche.
* Materialabhängige Treffergeräusche.
* Räumliches Audio.
* Unterschiedlicher Hall in Innenräumen.
* Waffen- und Fähigkeitensounds.
* Mechanische Geräusche von Ballast.
* Elektronische Geräusche von Patch und GL!TCH.
* Stadtatmosphäre.
* Verkehr.
* Gespräche.
* Musik.
* Charakterstimmen.
* Dynamische Kampfmusik.

## 11. Fortschritt und Langzeitmotivation

Priorität: P2

* Heldenlevel.
* Freischaltbare Fähigkeiten.
* Alternative Fähigkeitsvarianten.
* Kosmetische Skins.
* Persönliche Herausforderungen.
* Beziehungen zwischen Helden.
* Stadtteilfortschritt.
* Sammlerstücke.
* Versteckte Orte.
* Erfolge.
* Freischaltbare Räume in der Feuerwache.
* Trainingsmodus.

## 12. Technische Systeme, die durchgehend mitlaufen müssen

Diese Aufgaben würde ich ab sofort parallel entwickeln und überprüfen lassen.

* Speicherstandsystem.
* Automatisches Speichern.
* Performanceoptimierung.
* World Streaming.
* Level of Detail.
* Object Pooling.
* Speicherverwaltung.
* Fehlerprotokollierung.
* Automatisierte Tests.
* Versionsverwaltung.
* Debug-Menü.
* Entwicklerkonsole.
* Wiederherstellung von Spielständen.

---

Meine empfohlene Roadmap

| Reihenfolge | Entwicklungsbereich | Priorität |
|---|---|---|
| 1 | Map und Infrastruktur | 🔴 |
| 2 | Movement und Kamera | 🔴 |
| 3 | Physik und Interaktionen | 🔴 |
| 4 | Zerstörbare Umgebung | 🔴 |
| 5 | Kampfsystem | 🔴 |
| 6 | Funke und Ballast vollständig | 🔴 |
| 7 | Gegner-KI | 🔴 |
| 8 | NPCs und Bevölkerung | 🔴 |
| 9 | Animationen | 🟠 |
| 10 | Verkehr und Open World | 🟠 |
| 11 | Erste vollständige Storymission | 🟠 |
| 12 | Weitere Helden | 🟠 |
| 13 | GUI und Benutzererfahrung | 🟠 |
| 14 | Sounddesign und Musik | 🟠 |
| 15 | Fortschrittssystem | 🟡 |
| 16 | Vollständige Kampagne | 🟡 |
| 17 | Balancing und Feinschliff | 🟡 |

Was ich als nächsten Meilenstein definieren würde

PANTHEON – First Playable Alpha

Eine vollständig spielbare 20–30-minütige Erfahrung mit:

* Zwei vollständig ausgearbeiteten Helden.
* Drei begehbaren Stadtvierteln.
* Einer funktionierenden Feuerwache.
* Fünf Gegnertypen.
* Einem Miniboss.
* Einer Hauptmission.
* Drei Nebenmissionen.
* Fünf dynamischen Weltereignissen.
* Interaktiven Geschäften.
* Zerstörbarer Umgebung.
* Funktionierendem Verkehr.
* Lebendigen NPCs.
* Vollständigem HUD.
* Speicherfunktion.

Meine wichtigste Empfehlung: Sobald das Grundgerüst der Map steht, würde ich ungefähr 70 % der Entwicklungsarbeit in Gameplay und 30 % in die weitere grafische Ausarbeitung investieren.

PANTHEON muss als Erstes beweisen, dass es Spaß macht, einfach nur als Superheld durch die Stadt zu laufen und mit ihr zu interagieren. Darauf können wir anschließend das gesamte Spiel aufbauen.
