# Qualitätsziel · Die 15-Minuten-Erfahrung

> Text von Justin, 30.12.2026, im Wortlaut. Nur Überschriften und Tabellen sind als Markdown gesetzt. Den Abgleich mit dem gebauten Stand führt [umsetzung.md](umsetzung.md).

Ganz ehrlich, Justin, wir haben mittlerweile genügend Ideen für mehrere Spiele. PANTHEON hat eine eigene Welt, interessante Helden, Story, Infinity-Modus und eine visuelle Identität.

Was jetzt entscheidend wird, ist die Frage, warum jemand nach acht Stunden Arbeit nach Hause kommt und unbedingt noch eine Runde PANTHEON spielen möchte.

Für mich braucht ein geniales Spiel folgende Dinge.

## 1. Die ersten 30 Sekunden müssen Spaß machen

Noch bevor der erste Gegner erscheint.

* Laufen fühlt sich direkt und geschmeidig an.
* Springen fühlt sich kontrollierbar an.
* Waffen haben Gewicht.
* Die Umgebung reagiert auf den Spieler.
* Fähigkeiten lassen sich intuitiv kombinieren.
* Selbst das Nachladen macht Spaß.
* Man entdeckt ständig kleine Bewegungsmöglichkeiten.

Mein Test: Wenn du mit Funke zehn Minuten auf einer leeren Map herumlaufen kannst und dabei Spaß hast, haben wir eine hervorragende Grundlage.

## 2. Einfach zu lernen, schwer zu meistern

Ein Anfänger sollte mit Funke sofort erfolgreich sein können.

Ein erfahrener Spieler hingegen kann Dinge machen, die ein Anfänger kaum für möglich hält.

| Anfänger | Erfahrener Spieler |
|---|---|
| Schießt auf Gegner | Berechnet Querschläger intuitiv |
| Benutzt den Slide zum Ausweichen | Verbindet Slides mit Sprüngen und Angriffen |
| Wirft Druckflaschen | Katapultiert sich über Gebäude |
| Benutzt die Axt | Pariert und kombiniert Angriffe |
| Aktiviert die Ultimate | Plant ganze Kampfsequenzen um sie herum |

Das sorgt für langfristige Motivation und ein echtes Gefühl der eigenen Verbesserung.

## 3. Der Spieler muss sich intelligent fühlen

Die besten Momente entstehen, wenn der Spieler selbst eine Lösung entdeckt.

Beispielsweise:

* Einen gepanzerten Gegner über einen Hydranten hochschleudern und seine ungeschützte Unterseite treffen.
* Einen Scharfschützen durch einen Querschläger über ein Straßenschild besiegen.
* Mit Patch ein Geschütz auf einem fahrenden Zug platzieren.
* Mit Ballast einen Gegner als improvisiertes Geschoss verwenden.
* Funkes Druckflasche mit einer geworfenen Axt zur Explosion bringen.

Wir sollten möglichst viele logisch nachvollziehbare Interaktionen erlauben.

## 4. Ein außergewöhnliches Game Feel

Hier entscheidet sich, ob das Spiel billig oder hochwertig wirkt.

### Kleine, unsichtbare Verbesserungen

| Mechanik | Effekt |
|---|---|
| Coyote Time | Abspringen kurz nach Verlassen einer Kante |
| Jump Buffer | Kurz vor der Landung gedrückter Sprung wird ausgeführt |
| Input Buffer | Früh gedrückte Fähigkeiten werden kurz gespeichert |
| Hitstop | Winzige Pause bei besonders schweren Treffern |
| Camera Kick | Kontrollierbarer Kamerarückstoß |
| Weapon Sway | Natürliche Waffenbewegung |
| Animation Cancel | Sinnvolles Unterbrechen bestimmter Animationen |
| Air Control | Kontrollierbare Bewegung in der Luft |
| Ledge Assist | Automatisches Überwinden knapper Vorsprünge |
| Momentum | Geschwindigkeit bleibt bei guten Kombinationen erhalten |

Als erste Testwerte würde ich etwa 100 ms Coyote Time, 120 ms Eingabepuffer und 30–60 ms Hitstop bei schweren Nahkampftreffern verwenden.

Diese Details nehmen Spieler selten bewusst wahr. Zusammen verändern sie das gesamte Spielgefühl.

## 5. Regelmäßige Überraschungen

Der Spieler sollte gelegentlich etwas erleben, das er überhaupt nicht erwartet hat.

* Ein Boss flieht plötzlich vor einer noch größeren Bedrohung.
* Die Skyline beginnt sich langsam umzudrehen.
* Ein eigentlich friedlicher Händler wird zum geheimen Boss.
* Ein Zug fährt mitten durch ein Gebäude.
* Ein Gegner rettet den Spieler vor einem Dimensionskollaps.
* Eine gewöhnliche Wohnung entpuppt sich als riesige Parallelwelt.
* Patch findet einen älteren Prototyp seiner selbst.
* Eine bekannte Mission verändert sich beim zweiten Durchspielen.

Überraschungen müssen selten genug bleiben, damit sie ihre Wirkung behalten.

## 6. Emotionale Bindung an die Welt

Ich würde PANTHEON einen besonders menschlichen Kern geben.

### Die Feuerwache als Heimat

Am Anfang ist sie fast leer.

Im Laufe des Spiels:

* Ziehen gerettete Menschen ein.
* Hängen Kinderzeichnungen an den Wänden.
* Repariert Patch eine alte Kaffeemaschine.
* Richtet Ballast einen kleinen Bereich für seine Tochter ein.
* Entstehen Fotos gemeinsamer Einsätze.
* Werden beschädigte Räume renoviert.
* Hinterlassen Bewohner Dankesbriefe.
* Entstehen kleine persönliche Rituale zwischen den Helden.

Irgendwann greift ein Gegner die Feuerwache an.

Dann verteidigt der Spieler einen Ort, mit dem er eigene Erinnerungen verbindet.

## 7. Einen natürlichen Rhythmus

Viele Spiele machen den Fehler, permanent maximale Action bieten zu wollen.

Wir brauchen Kontraste.

| Phase | Gefühl |
|---|---|
| Erkunden | Neugier |
| Kleine Begegnung | Selbstvertrauen |
| Entdeckung | Überraschung |
| Schwieriger Kampf | Anspannung |
| Ultimate | Macht |
| Bosskampf | Adrenalin |
| Abschluss | Erleichterung |
| Rückkehr zur Feuerwache | Geborgenheit |
| Neues Geheimnis | Vorfreude |

Die ruhigen Momente machen die spektakulären Momente wertvoller.

## 8. Zehn echte Wow-Momente für PANTHEON

Ich würde bereits während der Entwicklung einige besondere Spielszenen fest planen.

### ① Der erste Himmelsbruch

Man läuft durch ein völlig normales Brooklyn. Plötzlich verstummen die Stadtgeräusche. Vögel bleiben mitten in der Luft stehen. Ein einziger goldener Riss zieht sich über den Himmel.

Dann hebt sich eine komplette Hochbahn aus ihren Verankerungen.

Der Spieler behält die Kontrolle.

### ② Der Kampf auf dem Zug

Man kämpft auf einer fahrenden Hochbahn, springt zwischen Waggons, weicht entgegenkommenden Hindernissen aus und landet schließlich auf einem Hochhaus.

### ③ Die umgedrehte Stadt

Man betritt eine Fracture und steht plötzlich an der Fassade eines Wolkenkratzers. Die Straße befindet sich senkrecht neben einem.

### ④ Die Minute vor der Katastrophe

Eine Dimension zeigt Brooklyn genau eine Minute vor der Fracture. Überall sind Menschen, spielende Kinder und normaler Verkehr.

Der Spieler kennt bereits das Schicksal dieses Ortes.

### ⑤ Patchs erste Transformation

Der kleinste Held der Gruppe baut sich aus den Überresten eines ganzen Schlachtfelds einen riesigen Mech zusammen.

### ⑥ Ballast gegen den Zug

Ballast steht vor einem führerlosen Zug voller Menschen. Der Spieler muss selbst Geschwindigkeit aufnehmen, die Magnetstiefel verankern und den Zug mit seinen Fähigkeiten abbremsen.

### ⑦ Die eigene Vergangenheit

Funke trifft auf eine Version seiner selbst, die den damaligen Befehl ausgeführt hat.

### ⑧ Der Gegner, der alles gelernt hat

Ein Boss übernimmt Fähigkeiten, die der Spieler während des bisherigen Runs besonders häufig verwendet hat.

### ⑨ Die gesamte Stadt hilft

Im Finale tauchen Menschen auf, denen man während optionaler Nebenmissionen geholfen hat. Sie öffnen Wege, versorgen die Helden und unterstützen die Evakuierung.

### ⑩ Der letzte Spaziergang

Nach dem Finale kann man durch das veränderte Brooklyn laufen. Die Konsequenzen der eigenen Entscheidungen sind überall sichtbar.

## 9. Fortschritt, auf den man stolz ist

Ich würde auf bedeutungsvolle Freischaltungen setzen.

* Alternative Helden-Outfits mit eigener Geschichte.
* Besondere Waffenanimationen.
* Neue Inspektionsanimationen.
* Persönliche Zimmer in der Feuerwache.
* Geheime Fähigkeitenvarianten.
* Herausforderungen zur Heldenmeisterschaft.
* Seltene Titel.
* Freischaltbare Comicseiten.
* Trophäen besiegter Bosse.
* Neue Dialoge und Interaktionen.

Beispielsweise erhält Funke nach der Rettung aller eingeschlossenen Bewohner seine ursprüngliche Feuerwehruniform aus der Zeit vor der Fracture.

Das hat einen emotionalen Wert.

## 10. Das Spiel muss die Zeit des Spielers respektieren

Gerade bei einem Browsergame enorm wichtig.

* Schnell ins Spiel kommen.
* Keine verpflichtende Registrierung für den Einstieg.
* Überspringbare Zwischensequenzen.
* Sofortiger Neustart nach dem Tod.
* Infinity-Runs zwischenspeichern.
* Frei belegbare Tasten.
* Keine unnötigen Laufwege.
* Keine künstlichen Wartezeiten.
* Keine täglichen Verpflichtungen.
* Keine erzwungenen Tutorials bei jedem Heldenwechsel.
* Keine verlorenen Fortschritte durch einen geschlossenen Browser.
* Kurze und lange Spielsitzungen ermöglichen.

## 11. Eine unverwechselbare Identität

Wenn jemand einen Screenshot von PANTHEON sieht, soll er sofort wissen, welches Spiel das ist.

Dafür brauchen wir wiederkehrende Merkmale.

* Goldene Dimensionsrisse.
* Violette Schatten und warme Herbstfarben.
* Comicartige Aufpralleffekte.
* Brooklyn mit seiner ikonischen Hochbahn.
* Helden, die aus gewöhnlichen Berufen entstanden sind.
* Sichtbare Ultimate-Aufladung direkt an den Charakteren.
* Physikalisch kombinierbare Fähigkeiten.
* Die persönliche Comicseite nach einem Einsatz.

Gerade die Idee, dass ein Feuerwehrmann, ein U-Bahn-Fahrer und ein Wartungsroboter zu den Beschützern der Stadt werden, finde ich besonders stark.

## 12. Was wir unbedingt vermeiden sollten

Hier würde ich wirklich streng sein.

* Zu viele Helden.
* Zehn verschiedene Währungen.
* Generische Sammelaufgaben.
* Gegner mit endlos vielen Lebenspunkten.
* Unübersichtliche Effekte.
* Überladene Benutzeroberflächen.
* Lange Dialoge mitten im Kampf.
* Fähigkeiten, die sich gegenseitig unnötig blockieren.
* Zufällige und unverständliche Tode.
* Eine riesige, aber leere Open World.
* Permanente Explosionen ohne Wirkung.
* Fortschritt, der ausschließlich aus größeren Zahlen besteht.
* Immer neue Features, während bestehende Mechaniken unfertig bleiben.

---

## Was PANTHEON jetzt wirklich braucht

Ich würde die Entwicklung vorerst auf eine außergewöhnlich hochwertige, vollständig spielbare 15-Minuten-Erfahrung konzentrieren.

| Bereich | Ziel |
|---|---|
| Held | Funke vollständig perfektioniert |
| Map | Ein hervorragend ausgearbeitetes Brooklyn-Viertel |
| Gegner | Fünf charakteristische Gegnertypen |
| Boss | Ein spektakulärer Boss mit mehreren Phasen |
| Bewegung | Flüssig und kombinierbar |
| Waffen | Hervorragendes Trefferfeedback |
| Sound | Vollständiges Sounddesign |
| Musik | Dynamisches Musiksystem |
| Interaktionen | Mindestens zehn sinnvolle Umweltinteraktionen |
| Infinity | Zehn abwechslungsreiche Ebenen mit echten Build-Entscheidungen |
| Performance | Stabile Bildrate auf der definierten Zielhardware |
| Qualität | Keine offensichtlich unfertigen Platzhalter |

Danach würde ich fünf Menschen spielen lassen, ohne ihnen irgendetwas zu erklären.

Und anschließend vor allem beobachten:

* Verstehen sie intuitiv, was sie tun können?
* Experimentieren sie freiwillig mit den Fähigkeiten?
* Grinsen sie bei besonderen Aktionen?
* Können sie erklären, warum sie gestorben sind?
* Entdecken sie Kombinationen, die wir selbst nicht erwartet haben?
* Drücken sie nach ihrem Tod freiwillig auf Neustart?

Die wichtigste Frage von allen ist, ob sie weiterspielen, obwohl der eigentliche Spieltest schon vorbei ist.

Wenn wir das erreichen, haben wir das Fundament für ein wirklich geniales Spiel.
