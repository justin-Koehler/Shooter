# Spielgefühl, zehn Alleinstellungsmerkmale und Gameplay Sandbox

> Von Justin, 30.12.2026, 16:02 Uhr (Berlin), im Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Gilt für das Spielgefühl und die Sandbox um Station 9, eingeordnet in [ROADMAP](../core/ROADMAP.md). Bei Ori steht hier Kristall, es bleibt bei Papier (Justin, 15:09). Lesart: Die fünf Schwierigkeitsgrade bleiben vorerst.

---

PANTHEON – Wie wir ein außergewöhnliches Spielgefühl entwickeln

Ich würde bei PANTHEON eine grundlegende Designphilosophie verfolgen:

Der Spieler soll sich auch dann wie ein Superheld fühlen, wenn er gerade keine Mission spielt, keinen Gegner bekämpft und kein bestimmtes Ziel verfolgt.

Er soll das Spiel öffnen, weil es ihm Spaß macht, durch die Stadt zu springen, mit seinen Kräften zu experimentieren, Menschen zu retten und unerwartete Situationen zu erleben.

Dafür brauchen wir fünf zentrale Säulen.

| Design Pillar | Ziel |
|---|---|
| Freedom | Der Spieler entscheidet selbst, wie er Situationen löst. |
| Power Fantasy | Jede Superkraft vermittelt spürbare Stärke. |
| Living World | Die Stadt reagiert auf die Handlungen des Spielers. |
| Emergent Gameplay | Verschiedene Spielsysteme erzeugen ungeplante Situationen. |
| Mastery | Der Spieler entdeckt immer neue Möglichkeiten, seine Fähigkeiten einzusetzen. |

---

## 1. Bewegung muss bereits eine eigenständige Spielmechanik sein

Movement ist für mich der wichtigste Bestandteil des gesamten Spiels. Der Spieler verbringt einen erheblichen Teil seiner Spielzeit damit, sich fortzubewegen.

Selbst der Weg von der Feuerwache zum Hafen sollte Spaß machen.

### 1.1 Universelles Movement-System

Jeder Charakter erhält eine gemeinsame Grundlage.

* Sprinten.
* Springen.
* Ducken.
* Rutschen.
* Über Hindernisse springen.
* An Kanten festhalten.
* Auf Vorsprünge ziehen.
* Durch Fenster springen.
* Leitern benutzen.
* Schwimmen.
* Auf beweglichen Fahrzeugen stehen.
* An Gebäudekanten balancieren.
* Während eines Sprungs Fähigkeiten einsetzen.
* Landungen durch Bewegungen abfangen.

Technische Feinheiten

| Mechanik | Funktion |
|---|---|
| Coyote Time | Kurzes Absprungfenster nach Verlassen einer Kante |
| Jump Buffering | Kurz vor der Landung gedrückte Sprünge werden gespeichert |
| Air Control | Kontrollierbare Bewegung während eines Sprungs |
| Momentum Conservation | Geschwindigkeit bleibt bei gelungenen Bewegungsübergängen erhalten |
| Variable Jump Height | Sprunghöhe abhängig von der Eingabedauer |
| Mantle Assistance | Automatische Unterstützung beim Erreichen einer Kante |
| Animation Canceling | Bestimmte Animationen können durch Folgeaktionen unterbrochen werden |
| Input Buffering | Folgeaktionen werden bereits kurz vor ihrem möglichen Einsatz angenommen |
| Landing Recovery | Charakterabhängige Erholung nach einer Landung |

Als erste Testwerte würde ich 100 ms Coyote Time und 120 ms Jump Buffering verwenden.

### 1.2 Jeder Charakter bekommt sein eigenes Movement-Spiel

BALLAST – Momentum und Masse

* Langsamer Antritt mit zunehmender Geschwindigkeit.
* Sprint wird mit der Zeit kraftvoller.
* Kleine Hindernisse werden automatisch weggeschoben.
* Durchbrechen leichter Wände.
* Aufgeladener Supersprung.
* Abstoßen von Gebäudefassaden.
* Einschlag beim Landen.
* Autos als improvisierte Deckung vor sich herschieben.
* Durch mehrere Hindernisse hintereinander brechen.
* Beim Sprinten Gegner mit der Schulter wegstoßen.

Besondere Mechanik: Je länger Ballast ununterbrochen läuft, desto größer wird sein Momentum. Gute Spieler können ihre Geschwindigkeit durch präzise Sprünge und Kurven beibehalten.

FUNKE – Druck und Hitze

* Druckluftsprung.
* Luftdash.
* Rückstoß der Waffe zur Bewegung nutzen.
* Mit der Axt an geeigneten Oberflächen festhalten.
* Durch Druckluft Landungen abbremsen.
* An Hydranten die Druckreserve auffüllen.
* Mit einem Bodendruckstoß in die Luft katapultieren.
* Während eines Sprungs zwischen Gewehr und Axt wechseln.

Besondere Mechanik: Funke entscheidet ständig, ob er seine gespeicherte Energie für Bewegung oder Schaden ausgibt.

CHALK – Die Stadt als Leinwand

* An Wänden entlanglaufen.
* Farbspuren als Beschleunigungsflächen verwenden.
* Sprungflächen auf Böden zeichnen.
* Auf selbst erzeugten Farbbahnen grinden.
* Temporäre Plattformen erschaffen.
* An Hochbahnschienen entlanggleiten.
* Während der Bewegung Graffiti hinterlassen.
* Farbflächen miteinander verbinden.

Besondere Mechanik: Chalk baut sich während des Spielens sein eigenes Parkour-Netzwerk.

ORI – Eleganz und Raumkontrolle

* Über den Boden schweben.
* Kristallplattformen erzeugen.
* Zwischen Kristallen teleportieren.
* Fallgeschwindigkeit kontrollieren.
* Kurzzeitig in der Luft stehen.
* Kristalle als Absprungpunkte benutzen.
* Bewegungsrichtung während eines Dashes ändern.

BUTTON – Federkraft und Verformung

* Sich zusammenrollen und durch Straßen rollen.
* Von Wänden abprallen.
* Auf Autos und Markisen federn.
* Sich vor einem Sprung zusammendrücken.
* Fallenergie speichern.
* Andere Charaktere hochkatapultieren.
* Durch schmale Öffnungen quetschen.
* Menschen durch seinen weichen Körper auffangen.

PATCH – Präzision und Mobilität

* Schweben.
* Kurze Schubdüsen verwenden.
* An geeigneten Metallflächen andocken.
* Unter Fahrzeugen hindurchfahren.
* Durch Lüftungsschächte navigieren.
* Auf Verbündeten mitfahren.
* Automatisch kleine Hindernisse überwinden.

GL!TCH – Die Realität bearbeiten

* Kurzstreckenteleportation.
* Durch Bildschirme reisen.
* Plattformen kopieren.
* Eigene Position zurückspulen.
* Digitale Sprungpunkte erzeugen.
* Über vorbeifahrende Fahrzeuge teleportieren.
* Temporäre digitale Abbilder hinterlassen.

Mein Ziel: Jeder Held soll dieselbe Strecke durch Brooklyn auf eine vollkommen andere Weise zurücklegen können.

---

## 2. Extrem befriedigendes Kampfsystem – Combat Feel

Jeder Treffer muss spürbar sein. Besonders Superkräfte benötigen überzeugende Rückmeldungen über Animation, Sound, Kamera und Umgebung.

### 2.1 Trefferfeedback

Wenn Ballast einen Gegner mit voller Kraft schlägt, sollten mehrere Dinge koordiniert passieren.

1. Ballast holt sichtbar aus.
2. Seine Hydraulik spannt sich an.
3. Der Schlag beschleunigt.
4. Beim Kontakt entsteht ein kurzer Hitstop.
5. Die Kamera reagiert leicht auf den Aufprall.
6. Ein tiefer metallischer Einschlag ertönt.
7. Eine stilisierte Druckwelle entsteht.
8. Der Gegner verformt seine Körperhaltung entsprechend der Trefferrichtung.
9. Er wird zurückgeschleudert.
10. Beim Aufprall zerbricht beispielsweise eine Parkbank.
11. Staub und kleine Trümmer verteilen sich.
12. Ballast geht kontrolliert in seine nächste Bewegung über.

All das innerhalb eines kurzen, flüssigen Bewegungsablaufs.

### 2.2 Unterschiedliche Trefferintensitäten

| Angriff | Ausgangswert für Hitstop | Feedback |
|---|---|---|
| Leichter Projektiltreffer | 0 ms | Kleine Trefferreaktion |
| Leichter Nahkampfangriff | 25–40 ms | Kurzer Impuls |
| Schwerer Nahkampfangriff | 50–75 ms | Spürbarer Einschlag |
| Aufgeladener Schlag | 70–100 ms | Starke Druckwelle |
| Finisher | 90–140 ms | Dramatischer Abschluss |

Das sind Testwerte. Hitstop würde ich auf die beteiligten Animationen begrenzen und bei schnellen Angriffen sehr sparsam einsetzen.

### 2.3 Dynamische Gegnerreaktionen

Gegner benötigen:

* Richtungsabhängige Trefferanimationen.
* Gleichgewichtsverlust.
* Stolpern über Gegenstände.
* Rückwärtsbewegung nach schweren Treffern.
* Abfangen an Wänden.
* Dynamische Stürze.
* Übergänge zwischen Animation und Ragdoll.
* Reaktionen auf herunterfallende Gegenstände.
* Sichtbare Schäden an Ausrüstung und Rüstung.

Ein Gegner, der vor einer Wand getroffen wird, sollte anders reagieren als ein Gegner am Rand eines Daches.

---

## 3. Superkräfte müssen mehr können als Schaden verursachen

Das wäre eine meiner wichtigsten Designregeln.

Jede aktive Fähigkeit sollte möglichst mehrere sinnvolle Einsatzmöglichkeiten besitzen.

| Fähigkeit | Kampf | Fortbewegung | Weltinteraktion |
|---|---|---|---|
| Ballasts Faustschlag | Gegner wegschlagen | Abstoßen | Wände durchbrechen |
| Funkes Druckstoß | Gegner zurückstoßen | Hochspringen | Gegenstände bewegen |
| Chalks Farbfläche | Gegner verlangsamen | Beschleunigen | Wege erschaffen |
| Oris Kristall | Gegner blockieren | Plattform erzeugen | Objekte stabilisieren |
| Buttons Verformung | Schaden absorbieren | Springen | Menschen auffangen |
| Patchs Reparatur | Verbündete unterstützen | Geräte aktivieren | Maschinen reparieren |
| GL!TCHs Kopie | Deckung erzeugen | Plattform erstellen | Gegenstände duplizieren |

Dadurch entstehen deutlich mehr Möglichkeiten, als die Anzahl der Fähigkeitentasten zunächst vermuten lässt.

---

## 4. Die Umgebung als Teil des Kampfsystems

Der Spieler soll sich vor einem Kampf automatisch umsehen und überlegen, was er verwenden kann.

Beispiele für Ballast

* Autotür abreißen und als Schild benutzen.
* Zwei Fahrzeuge gegeneinanderschieben.
* Einen Container als Deckung aufstellen.
* Einen Gullydeckel werfen.
* Eine Betonplatte aus dem Boden heben.
* Eine Straßenlaterne als improvisierte Schlagwaffe verwenden.
* Eine Bushaltestelle durchbrechen.
* Einen Lastwagen aufhalten.
* Einen Gegner durch ein Schaufenster schleudern.
* Einen umgestürzten Baum anheben.
* Einen schweren Tresor verschieben.
* Eine Parkbank als temporäre Barrikade einsetzen.

Beispiele für Funke

* Eine Rauchwolke mit Druckluft verdrängen.
* Einen Hydranten zur Versorgung verwenden.
* Wasser verdampfen und Sichtschutz schaffen.
* Brennende Objekte löschen.
* Heiße Oberflächen abkühlen.
* Mit der Axt verschlossene Türen öffnen.
* Personen durch Wärmebild erkennen.
* Mit Druckstößen herumliegende Gegenstände bewegen.
* Herabfallende Personen durch kontrollierte Luftstöße abbremsen.

Beispiele für GL!TCH

* Ein Taxi kopieren und als Deckung platzieren.
* Eine zerstörte Brücke kurzzeitig wiederherstellen.
* Ein bewegliches Objekt zurückspulen.
* Eine Plattform in der Luft materialisieren.
* Durch eine Werbetafel auf ein Dach gelangen.
* Einen Automaten als Energiequelle verwenden.
* Digitale Ablenkungen auf öffentlichen Bildschirmen erzeugen.

Diese Möglichkeiten sollten möglichst aus den allgemeinen Eigenschaften der Objekte entstehen. So funktionieren sie überall in der Stadt.

---

## 5. Dynamische Kombinationen – Emergent Gameplay

Die besten Spielsituationen entstehen häufig dann, wenn mehrere unabhängige Systeme aufeinandertreffen.

Beispiel 1 – Die improvisierte Rettung

Ein Fahrzeug droht von einer Brücke zu stürzen.

* Ballast greift das Fahrzeug.
* Die beschädigte Leitplanke bricht ab.
* Die Insassen verlassen das Auto.
* Der Verkehr hinter Ballast kommt zum Stillstand.
* Fußgänger beobachten und filmen die Rettung.
* Ein Abschleppwagen wird angefordert.
* Später erscheint die Rettung in den Nachrichten.

Dafür wird keine eigene geskriptete Mission benötigt, wenn alle beteiligten Systeme miteinander funktionieren.

Beispiel 2 – Der Restaurantkampf

* Ein Gegner flüchtet in The Lamplight.
* Der Spieler springt durch ein Fenster.
* Gäste verlassen panisch den Raum.
* Ein umgeworfener Tisch dient als Deckung.
* Flaschen fallen aus den Regalen.
* Ein Gegner rutscht über den nassen Boden.
* Eine Lampe hängt beschädigt von der Decke.
* Die Polizei trifft ein.
* Der Besitzer erinnert sich später an den Vorfall.

Beispiel 3 – Die Hochbahn

* Der Spieler verfolgt einen Gegner über Dächer.
* Ein Zug fährt unter ihm vorbei.
* Er springt auf das Dach des Zuges.
* Während der Fahrt weicht er Brückenelementen aus.
* Der Gegner springt auf eine Wartungsplattform.
* Der Spieler nimmt eine Abkürzung durch ein Gebäude.
* Die Verfolgung endet auf einem fahrenden Lastwagen.

Die Stadt selbst erzeugt den Ablauf der Verfolgung.

---

## 6. Eine wirklich lebendige Bevölkerung

NPCs sollten eigene kleine Geschichten besitzen.

### 6.1 Wiederkehrende Charaktere

Ich würde neben den generischen Passanten etwa 25–40 wiederkehrende Nebenfiguren für das gesamte Brooklyn-Konzept entwerfen.

Beispielsweise:

* Der Besitzer von Lucky Slice.
* Die Barkeeperin von The Lamplight.
* Der Verkäufer bei Crown.
* Der Betreiber von Blue Note.
* Ein älterer Fischer am Hafen.
* Eine Journalistin bei Daily Pulse.
* Ein Straßenmusiker in Riverside.
* Ein Mechaniker im Iron District.
* Der Fahrkartenverkäufer am Bahnhof.
* Eine Feuerwehrkollegin von Funke.

Diese Charaktere besitzen Namen, Tagesabläufe, Beziehungen und ein begrenztes Erinnerungsvermögen.

### 6.2 NPC-Gedächtnis

NPCs speichern ausgewählte wichtige Ereignisse.

* Hat der Spieler mich gerettet?
* Hat er mein Geschäft beschädigt?
* Habe ich ihn bereits getroffen?
* War er bei einem wichtigen Ereignis anwesend?
* Welchen Ruf hat er in diesem Viertel?
* Ist er mein Lieblingsheld?

Beispiel

Du rettest den Besitzer von Lucky Slice vor einem Unfall.

Beim nächsten Besuch sagt er:

„Hey, da ist ja mein Lebensretter! Die erste Pizza geht heute auf mich.“

Spielst du als Ballast und hast kürzlich seine Einrichtung zerstört:

„Du darfst rein. Aber diesmal bleibt das Auto draußen.“

Solche kleinen Begegnungen schaffen eine emotionale Bindung zur Welt.

---

## 7. Charakterabhängige Reaktionen der Bevölkerung

Die Stadt sollte jeden Helden unterschiedlich wahrnehmen.

| Held | Reaktionen |
|---|---|
| Ballast | Abstand halten, über seine Größe staunen |
| Funke | Feuerwehrleute begrüßen ihn, Passanten bitten um Hilfe |
| Chalk | Jugendliche zeigen ihm eigene Graffiti |
| Ori | Menschen beobachten seine Kristalle |
| Button | Familien wollen Fotos und Umarmungen |
| Patch | Verletzte bitten um medizinische Unterstützung |
| GL!TCH | Menschen reagieren überrascht auf elektronische Störungen |

Kleine freiwillige Interaktionen

* Autogramme geben.
* Für Fotos posieren.
* Menschen zuwinken.
* High Five geben.
* Verlorene Gegenstände zurückbringen.
* Einer älteren Person helfen.
* Haustiere streicheln.
* Auf einer Bank sitzen.
* Einen Kaffee kaufen.
* Essen bestellen.
* Einen Straßenmusiker unterstützen.

Nicht jede Interaktion braucht eine Belohnung. Manche sollten einfach Spaß machen.

---

## 8. Das Leben zwischen den Missionen

Ich würde Station 9 zu einem Ort machen, an den der Spieler wirklich gerne zurückkehrt.

Aktivitäten in der Feuerwache

* Mit anderen Helden trainieren.
* Gemeinsam Pizza bestellen.
* Billard spielen.
* Basketball spielen.
* Mit GL!TCH Arcade-Spiele spielen.
* Funkes Ausrüstung betrachten.
* Ballast beim Reparieren seines Exoskeletts helfen.
* Patch bei medizinischen Untersuchungen begleiten.
* Button neue Stoffflicken geben.
* Mit Chalk die Garage gestalten.
* Mit Ori auf dem Dach über Ground Zero sprechen.
* Nachrichten im Aufenthaltsraum anschauen.

Die anderen Helden haben eigene Tagesabläufe und sind gelegentlich außerhalb der Feuerwache unterwegs.

Dynamische Begegnungen

Du kommst beispielsweise nachts zurück.

* Funke schläft auf dem Sofa.
* GL!TCH spielt alleine am Arcade-Automaten.
* Patch räumt den Raum auf.
* Button sitzt vor dem Fernseher.
* Ballast wartet mit einem Kaffee auf den nächsten Einsatz.
* Ori beobachtet vom Dach aus die Anomalie.

Diese Szenen müssen nicht jedes Mal vom Spieler ausgelöst werden.

---

## 9. Begleitersystem – Andere Helden mitnehmen

Ich würde ein optionales System entwickeln, mit dem man einen weiteren Helden als KI-Begleiter mitnehmen kann.

Begleiterbefehle

* Folge mir.
* Warte hier.
* Unterstütze mich.
* Beschütze diese Person.
* Greife dieses Ziel an.
* Interagiere mit diesem Objekt.
* Nutze deine Fähigkeit.
* Hilf mir bei einer Kombination.

Gemeinsame Heldenaktionen

| Kombination | Gemeinsame Aktion |
|---|---|
| Ballast + Patch | Patch sitzt auf Ballasts Schulter und repariert ihn |
| Ballast + Button | Ballast schleudert Button wie einen riesigen Gummiball |
| Funke + Chalk | Chalk erstellt eine Rampe, Funke beschleunigt darüber |
| Ballast + GL!TCH | Digitale Fahrzeugkopien als Wurfobjekte |
| Ori + Funke | Kristalle lenken Energieprojektile um |
| Button + Patch | Mobile, geschützte Rettungsstation |
| Chalk + GL!TCH | Kopierte Farbplattformen für größere Strecken |
| Ballast + Funke | Ballast hält die Deckung, Funke arbeitet dahinter |

Begleiter sollten eigenständig handeln, dem Spieler genügend Raum lassen und Wege möglichst selten blockieren.

---

## 10. Dynamisches Ereignissystem

Brooklyn benötigt einen Dynamic Event Director, der abhängig von Tageszeit, Stadtviertel, Wetter und Spielverlauf passende Ereignisse auswählt.

Kleine Ereignisse

* Katze auf einem Dach.
* Feststeckender Aufzug.
* Verlorener Hund.
* Pannenfahrzeug.
* Straßenmusiker mit defektem Verstärker.
* Kind hat seinen Luftballon verloren.
* Umgestürzter Baum.
* Defektes Karussell.
* Händler benötigt Hilfe beim Entladen.
* Streit zwischen zwei Autofahrern.

Mittlere Ereignisse

* Verkehrsunfall.
* Wohnungsbrand.
* Verfolgungsjagd.
* Überfall auf ein Geschäft.
* Stromausfall.
* Defekte Hochbahn.
* Überfluteter Keller.
* Entlaufener Roboter.
* Beschädigte Baustelle.
* Hafenunfall.

Große Ereignisse

* Plötzlicher Dimensionsriss.
* Angriff eines Superschurken.
* Einsturz eines Gebäudeteils.
* Entgleister Zug.
* Evakuierung eines Wohnblocks.
* Kontrollverlust über einen Frachter.
* Großflächiger Stromausfall.
* Ausbreitung einer Tierrettung oder Rettungsaktion über mehrere Schauplätze.

Wichtig für das Pacing

Der Spieler braucht auch Ruhephasen.

Als erste Testwerte würde ich ansetzen:

| Ereignis | Häufigkeit |
|---|---|
| Kleine Begegnungen | Alle 2–5 Minuten |
| Mittlere Ereignisse | Alle 8–15 Minuten |
| Große Ereignisse | Alle 25–40 Minuten |
| Storyereignisse | Abhängig vom Fortschritt |

Der Director berücksichtigt, ob der Spieler gerade kämpft, eine Mission verfolgt oder bewusst entspannen möchte.

---

## 11. Ein Rufsystem mit echter Persönlichkeit

Ich würde auf eine rein globale Gut-Böse-Anzeige verzichten und mehrere gesellschaftliche Beziehungen simulieren.

| Gruppe | Was sie bewertet |
|---|---|
| Bevölkerung | Rettungen und Rücksichtnahme |
| Polizei | Zusammenarbeit und Verlässlichkeit |
| Feuerwehr | Unterstützung bei Einsätzen |
| Daily Pulse | Öffentlich wahrgenommene Ereignisse |
| Händler | Verhalten in Geschäften |
| AEGIS | Umgang mit Dimensionsanomalien |
| Andere Helden | Teamarbeit und persönliche Entscheidungen |

Jeder Stadtteil kann zusätzlich einen eigenen Ruf besitzen.

Beispiel

Ballast ist im Iron District ein gefeierter Held, weil er mehrere Arbeiter gerettet hat.

In Downtown sind die Menschen vorsichtiger, weil bei seinem letzten Kampf zahlreiche Fahrzeuge beschädigt wurden.

Sichtbare Auswirkungen

* Unterschiedliche Begrüßungen.
* Kostenlose Getränke.
* Neue Nebenmissionen.
* Fanartikel.
* Graffiti mit dem eigenen Helden.
* Fotos in Restaurants.
* Zeitungsartikel.
* Kritische Nachrichten.
* Einladungen zu Veranstaltungen.
* Veränderungen im Verhalten der Bevölkerung.

---

## 12. Daily Pulse – Die Stadt berichtet über dich

Das könnte ein ganz besonderes PANTHEON-Feature werden.

Das Spiel speichert bemerkenswerte Ereignisse und erzeugt daraus eine dynamische Zeitung.

Beispielhafte Schlagzeilen

BALLAST HÄLT 30 TONNEN STAHL!
Unglaubliche Rettung an der Hochbahn.

FUNKE VERHINDERT KATASTROPHE AM HAFEN
Feuerwehrmann evakuiert zwölf Arbeiter.

GL!TCH ÜBERNIMMT SÄMTLICHE WERBETAFELN
Downtown zeigt fünf Minuten lang ausschließlich Katzenbilder.

BUTTON ZERSTÖRT VERSEHENTLICH EISDIELE
Betreiber akzeptiert Entschuldigung und Umarmung.

Diese Nachrichten erscheinen auf:

* Zeitungskästen.
* Fernsehern.
* Digitalen Werbetafeln.
* Smartphones der NPCs.
* Bildschirmen in der Feuerwache.
* Im eigenen Missionsjournal.

Die dazugehörigen Bilder könnten aus automatisch aufgenommenen Gameplay-Momenten stammen.

---

## 13. Ein einzigartiges Comic-System

Das würde perfekt zu unserem Painted-Fracture-Artstyle passen.

Dynamische Comic-Momente

Bei besonders außergewöhnlichen Aktionen erzeugt das Spiel optional einen kurzen stilisierten Comic-Effekt.

Beispielsweise:

* Perfekter Konter.
* Gemeinsam ausgeführte Heldenfähigkeit.
* Rettung in letzter Sekunde.
* Besonders spektakulärer Sprung.
* Sieg über einen Boss.
* Durchbrechen mehrerer Hindernisse.

Visuelle Umsetzung

* Kurzer grafischer Freeze Frame.
* Stilisiertes Halftone Shading.
* Dynamische Speed Lines.
* Überzeichnete Konturen.
* Gezeichnete Einschlagformen.
* Individuelle Comic-Typografie.
* Dezente Farbverschiebungen.

Jeder Held erhält eigene Effektformen.

| Held | Comic-Effekt |
|---|---|
| Ballast | Breite, schwere Einschlagformen |
| Funke | Orangefarbene Funken und Hitzeverzerrung |
| Chalk | Farbkleckse und Graffiti |
| Ori | Scharfkantige Kristallfragmente |
| Button | Stofffasern und weiche Wolken |
| Patch | Medizinische Symbole |
| GL!TCH | Pixel und digitale Bildfehler |

Diese Inszenierungen sollten abschaltbar sein und den Spielfluss im normalen Kampf kaum unterbrechen.

Persönliches Comic-Album

Nach einer Mission werden ausgewählte Spielmomente automatisch zu einer Comicseite zusammengesetzt.

Der Spieler erhält dadurch seine eigene Version der PANTHEON-Geschichte.

* Eigene Aktionen.
* Eigene Entscheidungen.
* Verwendete Helden.
* Gerettete Personen.
* Besondere Kampfmomente.
* Abschließende Schlagzeile.

Das wäre ein Feature, das ich unbedingt prototypisieren würde.

---

## 14. Humor und kleine Entdeckungen

Die Stadt braucht liebevolle Details, über die man zufällig stolpert.

* GL!TCH kann auf Fernsehern sein Gesicht anzeigen.
* Button kann bei einem Plüschtierautomaten empört reagieren.
* Ballast passt nur knapp durch kleine Türen.
* Funke kann Geburtstagskerzen mit seinem Druckstoß auspusten.
* Chalk kann sein eigenes Graffiti signieren.
* Patch scannt einen Verkaufsautomaten und diagnostiziert zu hohen Zuckergehalt.
* Ori betrachtet eine gewöhnliche Lavalampe mit großem Interesse.
* Ballast kann einen Einkaufswagen anschieben und darin andere Helden transportieren.
* Button kann auf einem zu kleinen Kinderkarussell sitzen.
* GL!TCH kann einen Arcade-Automaten zu einer Partie gegen sich selbst herausfordern.
* Die Helden reagieren auf ihre eigenen Werbeplakate.
* NPCs tragen schlechte selbstgemachte Heldenkostüme.
* Auf einem Dach findet man einen geheimen Schachclub.
* Ein Hund verfolgt Ballast regelmäßig.
* Patch versucht, einen kaputten Getränkeautomaten wiederzubeleben.
* In der Feuerwache existiert eine Strichliste für zerstörte Dienstfahrzeuge.

Solche Details geben dem Spiel Charakter und fördern freiwilliges Erkunden.

---

## 15. Fortschritt durch neue Möglichkeiten

Beim Levelsystem würde ich vor allem neue spielerische Möglichkeiten freischalten.

Beispiel Ballast

| Stufe | Freischaltung |
|---|---|
| 1 | Kleine Gegenstände werfen |
| 2 | Fahrzeuge anheben |
| 3 | Autotüren als Schild verwenden |
| 4 | Aufgeladener Supersprung |
| 5 | Durch leichte Wände brechen |
| 6 | Fahrzeuge im Sprint schieben |
| 7 | Heranfliegende Gegenstände abfangen |
| 8 | Container anheben |
| 9 | Schwere Fahrzeuge kontrolliert auffangen |
| 10 | Zwei unterschiedliche Gegenstände gleichzeitig führen |

Beispiel GL!TCH

| Stufe | Freischaltung |
|---|---|
| 1 | Kurzstreckenteleportation |
| 2 | Kleine Gegenstände kopieren |
| 3 | Digitale Plattform |
| 4 | Eigene Position zurückspulen |
| 5 | Durch Bildschirme reisen |
| 6 | Bewegliche Objekte kopieren |
| 7 | Zwei Kopien gleichzeitig |
| 8 | Zustand eines Weltobjekts zurücksetzen |
| 9 | Fähigkeiten von Verbündeten digital unterstützen |
| 10 | Erweiterte lokale Realitätsmanipulation |

Die genauen Freischaltungen müssten wir so verteilen, dass jeder Held bereits zu Beginn seine charakteristische Kernfähigkeit besitzt.

---

## 16. Gegner müssen den Spieler kreativ werden lassen

Die Gegner sollten Fähigkeiten besitzen, auf die der Spieler unterschiedlich reagieren kann.

| Gegnertyp | Herausforderung |
|---|---|
| Schildträger | Schutz umgehen oder überwinden |
| Schwerer Brecher | Bewegung und Ausweichen |
| Drohnenschwarm | Vertikale Zielerfassung |
| Unterstützer | Gruppensynergien unterbrechen |
| Teleporter | Positionierung und Timing |
| Fernkämpfer | Deckung und schnelle Annäherung |
| Dimensionswesen | Veränderte Umweltbedingungen |
| Gepanzerter Elitegegner | Schwachstellen erkennen |
| Illusionist | Echte Gegner identifizieren |

Schwierigkeitsgrade

| Schwierigkeit | Verhalten |
|---|---|
| Story | Großzügige Reaktionsfenster, einfache Kombinationen |
| Normal | Ausgewogene Gegnergruppen |
| Heroisch | Koordinierte Gegner und mehr Umweltinteraktion |
| Legendär | Anspruchsvolle Kombinationen und stärkere taktische Entscheidungen |

Höhere Schwierigkeiten sollten insbesondere bessere Entscheidungen der KI, interessante Gegnerkombinationen und anspruchsvollere Situationen erzeugen. Übermäßig große Lebensbalken würde ich vermeiden.

---

## 17. Viele kleine Details für hochwertiges Game Feel

Kamera

* Dynamisches Sichtfeld beim Sprinten.
* Dezente Kameraneigung beim Richtungswechsel.
* Weiches Abfangen von Landungen.
* Leichte Anpassung beim Treppensteigen.
* Charakterabhängige Kamerahöhe.
* Einstellbare Kamerabewegungen.
* Reduzierbare Bildschirmerschütterungen.
* Kein störendes Head Bobbing.
* Keine unbeabsichtigte Kamerakollision.

Hände und Waffen

* Finger passen sich gegriffenen Gegenständen an.
* Hände stützen sich beim Klettern ab.
* Waffen werden vor Wänden automatisch gesenkt.
* Frei sichtbare Hände bei Interaktionen.
* Unterschiedliche Nachladeanimationen.
* Kleine Inspektionsanimationen.
* Sichtbare Gebrauchsspuren.
* Reaktionen auf Regen und Wasser.

Sound

* Unterschiedliche Schritte auf Holz, Metall, Asphalt und Gras.
* Ballasts Hydraulik reagiert auf Belastung.
* Funkes Druckbehälter reagiert auf den Füllstand.
* Buttons Stoff raschelt.
* GL!TCH macht gelegentlich mechanische Computergeräusche.
* Patchs Servomotoren reagieren auf Geschwindigkeit.
* Räume besitzen eigene Akustik.
* Geschlossene Fenster dämpfen Straßenlärm.
* Sirenen verändern sich abhängig von Entfernung und Bewegung.

Atmosphäre

* Regen läuft an Fenstern herunter.
* Pfützen reagieren auf Schritte.
* Laub bewegt sich bei schnellen Bewegungen.
* Kleidung flattert im Wind.
* Dampf steigt aus Gullideckeln.
* Wolkenschatten wandern über die Stadt.
* Geschäfte wechseln abends ihre Beleuchtung.
* Straßenlaternen schalten sich ein.
* Schiffe legen am Hafen an.
* Wohnungen werden zu unterschiedlichen Zeiten beleuchtet.

---

## 18. Was wir unbedingt vermeiden sollten

| Problem | Lösung |
|---|---|
| Dauerhafte Missionsmarker überall | Kontextabhängiges HUD |
| Lange Laufwege ohne Beschäftigung | Bewegungsmechaniken und Begegnungen |
| Unzerstörbare Alltagsgegenstände | Materialbasierte Interaktion |
| Immer gleiche Missionen | Alternative Lösungswege |
| Gegner mit extrem viel Leben | Unterschiedliche Verhaltensweisen |
| Fähigkeiten mit langen Wartezeiten | Aktive Ressourcenregeneration |
| Ständige Tutorials | Spielerisches Lernen |
| Zu viele Sammelobjekte | Bedeutungsvolle Entdeckungen |
| Unsichtbare Wände | Glaubwürdige Weltbegrenzungen |
| Permanente Bestrafung für Experimente | Situationsabhängige Konsequenzen |
| Zu viele Menüs | Direkte Interaktionen innerhalb der Welt |
| Repetitive NPC-Dialoge | Kontextabhängige Reaktionen |
| Überladene Spezialeffekte | Klare visuelle Hierarchie |
| Häufige Kontrollverluste | Unterbrechbare Animationen und faire Reaktionsfenster |

---

## 19. Meine zehn wichtigsten Alleinstellungsmerkmale für PANTHEON

| Platz | Feature | Priorität |
|---|---|---|
| 1 | Jeder Held kann die Welt unterschiedlich benutzen | Extrem hoch |
| 2 | Nahezu alle Gegenstände reagieren physikalisch | Extrem hoch |
| 3 | Individuelles Movement für jeden Helden | Extrem hoch |
| 4 | Kreative Kombinationen zwischen Superkräften | Extrem hoch |
| 5 | Dynamische Rettungssituationen | Sehr hoch |
| 6 | Lebendige Feuerwache als Zuhause | Sehr hoch |
| 7 | NPCs mit Erinnerungen | Sehr hoch |
| 8 | Persistente Zerstörung und Wiederaufbau | Sehr hoch |
| 9 | Daily Pulse berichtet über eigene Aktionen | Hoch |
| 10 | Persönliche Comicseiten aus Gameplay-Momenten | Hoch |

---

## 20. Was ich jetzt konkret entwickeln lassen würde

Ich würde zunächst eine PANTHEON Gameplay Sandbox aufbauen. Eine ungefähr 150 × 150 Meter große Testumgebung rund um Station 9.

Darin befinden sich:

* Eine vollständig begehbare Feuerwache.
* Ein Restaurant.
* Ein Wohngebäude.
* Eine Hochbahnstation.
* Eine Baustelle.
* Eine Straße mit Verkehr.
* Ein kleiner Park.
* Zehn Fahrzeuge.
* 30 NPCs.
* Fünf Gegnertypen.
* Mehrere zerstörbare Wände.
* Mindestens 100 interaktive Gegenstände.
* Ballast und Funke als vollständig spielbare Helden.

Die wichtigsten Tests

| Test | Erfolgsbedingung |
|---|---|
| Bewegung | Das Durchqueren der Straße macht bereits ohne Gegner Spaß |
| Kampf | Jeder Treffer fühlt sich überzeugend an |
| Physik | Gegenstände reagieren nachvollziehbar |
| Freiheit | Eine Situation besitzt mindestens drei Lösungswege |
| Helden | Beide spielen sich grundlegend unterschiedlich |
| Bevölkerung | NPCs reagieren verständlich auf das Geschehen |
| Zerstörung | Die Umgebung verändert sich dauerhaft genug, um Konsequenzen zu erkennen |
| Wiederspielwert | Spieler probieren freiwillig neue Kombinationen aus |
| Performance | Das Spiel bleibt auch bei größeren Kettenreaktionen flüssig |

Der wichtigste Spieltest überhaupt: Gib einem neuen Spieler Ballast, eine belebte Straße und zehn Minuten Zeit. Keine Mission, keine Zielmarkierung, keine Aufforderung.

Wenn er nach diesen zehn Minuten freiwillig weiterspielen möchte, weil er gerade entdeckt hat, dass er einen Bus hochheben, eine Wand durchbrechen, einen Passanten retten und anschließend mit einer Autotür durch die Stadt laufen kann, dann haben wir das Fundament für ein außergewöhnliches Spiel geschaffen.
