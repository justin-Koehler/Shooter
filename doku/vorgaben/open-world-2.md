Von Justin, 31.12.2026, 18:58 Uhr (Berlin). Wortlaut; nur Überschriften und Tabellen sind für Markdown gesetzt. Stand des Codes dazu und Widersprüche: [OPEN_WORLD_2_BESTAND](../technical/OPEN_WORLD_2_BESTAND.md).

Hier ist ein Masterprompt für Claude Code, den du direkt für die Weiterentwicklung von PANTHEON verwenden kannst. Ich habe ihn bewusst mit Fachbegriffen aus Game Development, Gameplay Engineering, World Design, KI-Programmierung und Environmental Art formuliert, damit die Systeme technisch sauber ineinandergreifen.

⸻

# MASTERPROMPT – PANTHEON Open World 2.0

## 1. Übergeordnetes Entwicklungsziel

Entwickle PANTHEON zu einem zusammenhängenden, systemischen Open-World-Hero-Shooter mit einer dynamischen, persistenten und reaktiven Spielwelt.

Die zentralen Designprinzipien sind:

* Systemic Gameplay – Spielmechaniken beeinflussen sich gegenseitig.
* Emergent Gameplay – Unvorhergesehene Spielsituationen entstehen aus der Kombination bestehender Systeme.
* Environmental Storytelling – Die Umgebung vermittelt Geschichte und Konsequenzen.
* World Persistence – Veränderungen bleiben über einen sinnvollen Zeitraum bestehen.
* Player Agency – Der Spieler entscheidet selbst über Vorgehensweise und Aktivitäten.
* Reactive World Design – Bewohner, Verkehr, Geschäfte, Sicherheitskräfte und Medien reagieren auf Ereignisse.
* Diegetic Feedback – Informationen werden möglichst durch die Spielwelt selbst vermittelt.
* Hero-specific World Interaction – Jeder Held interagiert entsprechend seiner Fähigkeiten unterschiedlich mit derselben Umgebung.

Die Stadt soll auch ohne aktive Mission unterhaltsam, glaubwürdig und abwechslungsreich sein.

Orientiere dich an der systemischen Freiheit von GTA, der visuellen Lesbarkeit eines Hero-Shooters und der etablierten PANTHEON-Art-Direction mit malerischen Materialien, stilisierten Formen und grafischen Comic-Effekten.

⸻

## 2. Bestehenden Entwicklungsstand analysieren

Untersuche vor der Implementierung das vollständige relevante Projekt inklusive bestehender Systeme, Dokumentation, Entwicklungsbranches und bereits vorhandener Assets.

Erstelle eine Bestandsaufnahme der folgenden Bereiche:

* Entity Management
* Game Loop
* Rendering Pipeline
* Combat System
* Navigation und Pathfinding
* NPC Behavior
* Traffic Simulation
* Mission System
* Economy System
* Reputation System
* Savegame System
* Event Handling
* Input Mapping
* Hero Abilities
* Destruction System
* Audio System
* Physics und Collision Detection

Unterscheide zwischen vollständig implementierten, teilweise implementierten, fehlerhaften und geplanten Funktionen.

Nutze bestehende Implementierungen weiter. Vermeide parallele Systeme für dieselbe Funktion sowie unnötige vollständige Neuentwicklungen.

Erhalte bestehende Heldenfähigkeiten, Charakterdesigns, Storyvorgaben und funktionierende Spielmodi.

Arbeite in überprüfbaren Entwicklungsphasen. Änderungen zunächst lokal oder in einer separaten Testversion prüfen. Keine automatische Veröffentlichung auf der produktiven Webseite.

⸻

## 3. Zentrales World-Simulation-System

Implementiere eine Event-Driven Architecture als gemeinsame Grundlage der dynamischen Spielwelt.

### World Event Bus

Erstelle einen zentralen, typisierten Event Bus nach dem Publish-Subscribe-Prinzip.

Bestehende Systeme sollen miteinander über eindeutig definierte Ereignisse kommunizieren können.

Beispielhafte Events:

```
WORLD.AEGIS_ATTACKED
WORLD.AEGIS_DESTROYED
WORLD.VEHICLE_DESTROYED
WORLD.CIVILIAN_RESCUED
WORLD.CIVILIAN_INJURED
WORLD.BUILDING_DAMAGED
WORLD.PROPERTY_REPAIRED
WORLD.SUSPICIOUS_ACTIVITY
WORLD.DIMENSIONAL_ANOMALY
WORLD.ROBBERY_STARTED
WORLD.ROBBERY_COMPLETED
WORLD.MISSION_COMPLETED
WORLD.DISTRICT_LOCKDOWN
WORLD.PLAYER_IDENTIFIED
WORLD.PLAYER_ESCAPED
WORLD.ITEM_PURCHASED
WORLD.SHOP_CLOSED
```

Jedes Ereignis erhält ein strukturiertes Payload.

```
{
  id: "event_10483",
  type: "AEGIS_DESTROYED",
  timestamp: 184420,
  districtId: "station9",
  position: { x: 42, y: 0, z: -16 },
  actorId: "player",
  heroId: "chalk",
  targetId: "aegis_021",
  severity: 3,
  witnesses: [],
  civilianInjuries: 0,
  propertyDamage: 120,
  sourceEventId: null
}
```

Folgende Systeme sollen Events abonnieren können:

* WantedManager
* ReputationManager
* TrafficManager
* CivilianManager
* EconomyManager
* DistrictManager
* NewsManager
* EmergencyManager
* MissionManager
* AudioDirector
* WorldPersistenceManager

Implementiere Event-Deduplizierung, Priorisierung, Cooldowns und Schutz vor rekursiven Event-Ketten.

Vermeide, dass ein einzelnes Ereignis mehrfach Belohnungen, Fahndung oder Verstärkung auslöst.

⸻

## 4. Dynamisches AEGIS-Fahndungssystem

Implementiere ein Heat-Based Wanted System mit fünf internen Eskalationsstufen.

Es gibt keine sichtbaren Fahndungssterne, keine permanenten Fahndungsbalken und keine klassische GTA-Anzeige.

Die Eskalation wird ausschließlich über die Welt vermittelt.

### Interne Zustandsmaschine

Verwende eine Hierarchical Finite State Machine.

```
IDLE
   ↓
SUSPICIOUS
   ↓
INVESTIGATING
   ↓
PURSUIT
   ↓
CONTAINMENT
   ↓
LOCKDOWN
   ↓
SEARCHING
   ↓
COOLDOWN
   ↓
IDLE
```

Zustände müssen abhängig vom Spielverlauf übersprungen oder vorzeitig beendet werden können.

### Eskalationsstufen

| Heat | Zustand | Reaktion |
|---|---|---|
| 0–9 | Normalbetrieb | Normale Patrouillen |
| 10–24 | Verdacht | Kameras und Untersuchungen |
| 25–44 | Verfolgung | Lokale Verstärkung |
| 45–64 | Abriegelung | Transporter und Straßensperren |
| 65–84 | Großeinsatz | Carrier und schwere Einheiten |
| 85–100 | Ausnahmezustand | Spezialeinheiten und großräumige Fahndung |

Diese Werte sind initiale Balancing-Parameter und müssen zentral konfigurierbar sein.

### Wahrnehmungssystem

Implementiere ein AI Perception System mit:

* Field of View.
* Line-of-Sight-Raycasts.
* Distanzabhängiger Sichtbarkeit.
* Sichtblockierung durch Architektur.
* Geräuschwahrnehmung durch Gameplay-Events.
* Last Known Position.
* Zeitlich begrenztem Position Memory.
* Gemeinsamem Squad Blackboard.
* Witness Reporting.
* Camera Detection.
* Search Radius Expansion.

AEGIS darf die Position des Spielers nur anhand tatsächlich verfügbarer Informationen bestimmen.

Nach verlorenem Sichtkontakt suchen die Einheiten zunächst am letzten bekannten Standort. Anschließend verteilen sie sich auf plausible Fluchtwege und benachbarte Straßen.

### Fahndung reduzieren

* Keine neuen erkannten Straftaten.
* Erfolgreiches Brechen des Sichtkontakts.
* Verlassen des Suchgebietes.
* Ablauf der Suchphase.
* Schrittweiser Abzug der Verstärkung.

Verhindere endlose Verstärkungswellen und Spawn-Locks.

### Diegetisches Feedback

AEGIS-Fahndung verändert dynamisch:

* Farben der Sicherheitskameras.
* Roboterstatusleuchten.
* Digitale Werbeflächen.
* Nachrichtensendungen.
* Lautsprecherdurchsagen.
* Ampelschaltungen.
* Geschäftsöffnungen.
* Verkehrsrouten.
* Zivilistenverhalten.
* Polizeisirenen.
* Suchscheinwerfer.
* Hochbahndurchsagen.

Bei maximaler Eskalation soll der betroffene Stadtteil visuell und akustisch wie ein Ausnahmezustand wirken.

⸻

## 5. AEGIS-Patrouillen und Squad AI

Die bestehenden fünf Patrouillen nach „Seven Seconds“ bleiben erhalten.

Erweitere sie um Squad-Based AI, Rollenverteilung und dynamische Einsatzreaktionen.

### Rollen

* Squad Leader
* Rifle Unit
* Shield Unit
* Scout Drone
* Heavy Unit
* Repair Unit
* Interceptor

Jeder Trupp erhält ein gemeinsames Blackboard mit Informationen über:

* Position des letzten bekannten Gegners.
* Bedrohungsgrad.
* Deckungsmöglichkeiten.
* Verwundete oder beschädigte Einheiten.
* Aktuelles Einsatzziel.
* Verfügbare Verstärkung.
* Rückzugspositionen.

### Taktisches Verhalten

Implementiere:

* Cover Selection.
* Flanking.
* Suppression.
* Threat Assessment.
* Target Prioritization.
* Formation Movement.
* Dynamic Role Assignment.
* Retreat and Regroup.
* Reinforcement Requests.
* Friendly Collision Avoidance.

Einheiten sollen unterschiedliche Positionen einnehmen und nachvollziehbare Angriffsabsichten zeigen.

Schwere Angriffe benötigen erkennbare Attack Telegraphs, akustische Vorwarnungen und angemessene Ausweichmöglichkeiten.

Vermeide permanente gleichzeitige Angriffe sämtlicher Gegner durch ein konfigurierbares Attack-Slot-System.

⸻

## 6. Transporter, Einsatzfahrzeuge und Carrier

Implementiere ein Dynamic Reinforcement Dispatch System.

### Bodenfahrzeuge

Transporter und Polizeifahrzeuge müssen:

* Außerhalb des aktuellen Sichtfeldes erscheinen.
* Das bestehende Straßennetz verwenden.
* Zwischen 60 und 150 Metern entfernt starten, sofern geeignete Straßen verfügbar sind.
* Physisch zum Einsatzort fahren.
* Auf Hindernisse reagieren.
* Zivilverkehr verdrängen oder umleiten.
* Geeignete Deployment Points bestimmen.
* Türen und Rampen animieren.
* Roboter über nachvollziehbare Ausstiegspunkte absetzen.

Nutze das vorhandene Navigationssystem, ergänzt durch geeignete Steering Behaviors, Local Avoidance und Recovery States.

Bei blockierten Wegen müssen alternative Routen oder Einsatzpunkte gefunden werden.

### Fahrzeugtypen

* Patrol Car
* Infantry Transport
* Shield Transport
* Repair Transport
* Interceptor
* Command Vehicle

Jede Variante erhält ein eigenes Silhouettendesign und eine klar erkennbare Funktion.

### Carrier

Carrier benötigen:

* Dynamische Anflugrouten.
* Höhenkontrolle.
* Kollisionsprüfung gegenüber Gebäuden.
* Animierte Triebwerke.
* Rotor- oder Triebwerkswind.
* Physische Schatten.
* Bewegliche Suchscheinwerfer.
* Truppenabwurf.
* Bewegliche Geschütze.
* Unterschiedliche Schadenszustände.
* Begehbare Oberflächen.
* Hero-spezifische Interaktionsmöglichkeiten.

Implementiere für begehbare Oberflächen eine zuverlässige Moving-Platform-Logik inklusive relativer Spielerbewegung.

Bei Zerstörung entstehen kontrollierte Absturzsequenzen, temporäre Wracks und optionale Bergungsereignisse.

⸻

## 7. Living City – Bewohner und Alltagssimulation

Implementiere eine skalierbare Ambient Life Simulation.

Nutze für gewöhnliche Bewohner eine Kombination aus:

* Utility AI.
* Finite State Machines.
* Daily Schedules.
* Contextual Interactions.
* Smart Objects.
* Spatial Awareness.
* Lightweight Social Memory.

### Lebenssimulation

Jeder relevante Bewohner erhält mindestens:

```
{
  id,
  home,
  workplace,
  currentDestination,
  personality,
  occupation,
  currentActivity,
  schedule,
  fear,
  curiosity,
  trust,
  memories,
  currentState
}
```

### Persönlichkeitstypen

* Ängstlich.
* Neugierig.
* Mutig.
* Hilfsbereit.
* Misstrauisch.
* Gleichgültig.
* Heldenfan.
* AEGIS-Unterstützer.

### Smart Objects

Platziere interaktive Nutzungspositionen an:

* Parkbänken.
* Cafétischen.
* Fahrkartenautomaten.
* Haltestellen.
* Schaufenstern.
* Geldautomaten.
* Verkaufsständen.
* Basketballkörben.
* Spielplätzen.
* Telefonen.
* Bushaltestellen.
* Geschäften.
* Wohnungseingängen.

Verwende Reservations und Interaction Slots, damit mehrere NPCs nicht dieselbe Position gleichzeitig beanspruchen.

### Ambient Animations

Erweitere die Bewohner um kontextabhängige Animationen:

* Telefonieren.
* Einkaufen.
* Kaffee trinken.
* Zeitung lesen.
* Fotografieren.
* Gespräche führen.
* Hunde ausführen.
* Auf Verkehr warten.
* Einkaufstaschen tragen.
* Auf Bänken sitzen.
* Schuhe binden.
* Vor Regen Schutz suchen.
* Straßenmusik beobachten.
* Auf die Hochbahn warten.

Verwende unterschiedliche Animationsgeschwindigkeiten, Startzeitpunkte, Körperhaltungen und Blickrichtungen.

Verhindere sichtbare Synchronisation identischer Idle-Animationen.

### Gefahrenreaktionen

NPCs reagieren auf:

* Explosionen.
* Schüsse.
* Sichtbare Verletzte.
* Fahndungen.
* Sirenen.
* Dimensionsrisse.
* Einstürzende Gebäudeteile.
* Hero-Abilities.

Ergänze Zustände wie:

```
CALM
CURIOUS
ALERT
PANIC
FLEE
TAKE_COVER
HELP
REPORT
RECOVER
RETURN_TO_ROUTINE
```

Gib jeder Person eine individuelle Reaktionsverzögerung.

Nach Ende der Gefahr sollen Bewohner langsam zum Alltag zurückkehren.

⸻

## 8. Wirtschaftssystem und Währung

Implementiere eine persistente Shared Player Economy für alle Helden.

Erhalte den Startwert von 40 ₵ und die bisher festgelegten Belohnungen.

### Konten

```
{
  cash: 40,
  bankBalance: 0,
  missionLoot: 0,
  inventory: [],
  ownedCosmetics: [],
  properties: [],
  collectibles: [],
  transactionHistory: []
}
```

### Anforderungen

* Gemeinsames Vermögen über alle Helden hinweg.
* Automatische Teilzahlung mit Bargeld und Konto bei normalen Händlern.
* Separate Kennzeichnung besonderer Missionsbeute.
* Ein- und Auszahlungen am Automaten.
* Transaktionshistorie.
* Atomare Kauf- und Verkaufsoperationen.
* Schutz vor doppelter Auszahlung.
* Keine negativen Kontostände.
* Persistente Besitzstände.
* Keine erneute Bezahlung bereits erworbener permanenter Kosmetik.
* Savegame-Versionierung und Migration bestehender Spielstände.

Verwende ein konfigurierbares Economy Balancing System mit definierten Einnahmequellen und Geldausgaben, sogenannten Currency Faucets und Currency Sinks.

### Belohnungen

| Aktivität | Belohnung |
|---|---|
| Hauptmission | 500 ₵ |
| Nebenmission | 300 ₵ |
| Dynamischer Einsatz | 50–150 ₵ |
| Rennen | 150 / 250 / 400 ₵ |
| Lieferung | 50–120 ₵ |
| Kopfgeld | 80–250 ₵ |
| Werttransport | 400–800 ₵ |

Die neu vorgeschlagenen Beträge müssen durch tatsächliche Spieltests validiert werden.

Keine gekauften permanenten Schadenssteigerungen.

⸻

## 9. Geschäfte, Marken und Produktdesign

Implementiere ein Data-Driven Item and Brand System.

Alle bestehenden 16 Marken und 34 Produkte werden zentral registriert. Vorhandene Produktnamen, Preise und Designs erhalten.

Jede Marke erhält eine konsistente visuelle Identität.

```
{
  brandId,
  displayName,
  logo,
  primaryColor,
  secondaryColor,
  typography,
  slogan,
  packagingAssets,
  advertisementAssets,
  productIds,
  shopLocations
}
```

### World Integration

Marken müssen an verschiedenen Orten wiederkehren:

* Verpackungen.
* Kühlschränke.
* Regale.
* Lieferfahrzeuge.
* Leuchtreklamen.
* Werbeplakate.
* Digitale Billboards.
* Müll und leere Verpackungen.
* Produkte in den Händen von Bewohnern.
* Einrichtungsgegenstände in Wohnungen.

### Nora

Erweitere den Kiosk zu einem Social Hub mit:

* Individuellen Begrüßungen.
* Reaktionen auf Missionen.
* Lieferaufträgen.
* Wechselnden Gesprächen.
* Lokalen Gerüchten.
* Heldenabhängigen Dialogen.
* Rufabhängigen Rabatten.
* Dynamischen Öffnungszeiten.
* Sichtbaren Produkten im Laden.

### RESTWERT

* Schrottverkauf.
* Bergungsaufträge.
* Seltene Fundstücke.
* Werkbank.
* Kosmetische Individualisierung.
* Beuteidentifikation.
* Wechselnde Sonderangebote.
* Ausgestellte verkaufte Gegenstände.

### Pixel & Pappe

* Comicbücher.
* Sammelfiguren.
* Heldenposter.
* Sticker.
* Arcade-Automaten.
* Seltene Sammelobjekte.
* Missionsabhängige Comic-Ausgaben.
* Persönliche Geschichten über die Helden.

Gekaufte Outfits, Anhänger und kosmetische Gegenstände müssen unmittelbar am tatsächlichen Charaktermodell und gegebenenfalls an den First-Person-Viewmodels sichtbar sein.

⸻

## 10. Meridian Bank und Heist-System

Erstelle die Meridian Bank als vollständig begehbare, handgestaltete Landmark Location.

### Architektur und Materialien

* Art-déco-inspirierte Architektur.
* Cremefarbener Naturstein.
* Messingdetails.
* Dunkelgrüne Fensterrahmen.
* Hohe Eingangstüren.
* Verzierte Decken.
* Große analoge Uhren.
* Schalterhalle.
* Galerie.
* Büros.
* Schließfachbereich.
* Haupttresor.
* Stilisiertes Banklogo.
* Handgemalte Materialvariationen.
* Sichtbare Lichtstrahlen und dezente Staubpartikel.

### Normalbetrieb

Die Bank besitzt:

* Bankangestellte.
* Wartende Kunden.
* Warteschlangensystem.
* Geldautomaten.
* Sicherheitskräfte.
* Öffnungszeiten.
* Kontextabhängige Gespräche.
* Dynamische Reaktionen auf Fahndungen.

### Heist Gameplay

Entwickle drei fiktionale, zunehmend komplexe Spielmissionen.

1. Schalterüberfall.
2. Schließfachmission.
3. Haupttresor.

Verwende spielerische, fiktive Rätsel, Dimensionsmechaniken und heldenspezifische Interaktionspunkte.

Die Missionen sollen unterschiedliche Phasen besitzen:

```
AVAILABLE
ACCEPTED
OBJECTIVE_ACTIVE
ALERT
ESCAPE
SEARCH
COMPLETED
AFTERMATH
```

Unterstütze unterschiedliche Lösungswege für Mobilität, Kampf, Geschicklichkeit und kreative Heldenfähigkeiten.

Die Bank enthält außerdem Story-Gegenstände aus der anderen Dimension und optionale Hinweise auf HELIOS.

Nach einem Überfall wechselt sie temporär in einen sichtbaren Reparaturzustand.

⸻

## 11. Wohnungen und persönlicher Fortschritt

Implementiere ein Persistent Player Housing System.

### Wohnungsvarianten

| Wohnung | Standort | Zielpreis |
|---|---|---|
| Zimmer | The Heights | 1.500 ₵ |
| Loft | Iron District | 5.000 ₵ |
| Penthouse | Downtown | 15.000 ₵ |

### Funktionen

* Betretbare Innenräume.
* Persistente Einrichtung.
* Anpassbare Möbel.
* Trophäenwand.
* Kleiderschrank.
* Werkbank.
* Heldenwechsel.
* Sammlervitrinen.
* Tageszeitwechsel.
* Fernseher mit aktuellen Nachrichten.
* Balkon oder Dachterrasse.
* Aussicht auf die tatsächliche Spielwelt.

Verwende ein modulares Furniture-Socket-System als erste Ausbaustufe.

Ergänze charakterabhängige Environmental Dressing Layers.

Bei Ori erscheinen Papierkraniche, Sen und Origami-Materialien. Bei Chalk erscheinen Graffiti, Spraydosen und Skizzenbücher. Bei Funke erscheinen Feuerwehrausrüstung und Einsatzfotos.

Bereits gekaufte Einrichtung bleibt beim Heldenwechsel erhalten.

Die Wohnung entwickelt sich zu einem visuellen Tagebuch des Spielstands.

⸻

## 12. Mehrdimensionales Rufsystem

Implementiere ein Multi-Axis Reputation System.

```
{
  civilianTrust: 0,
  aegisThreat: 0,
  publicFame: 0,
  districtReputation: {},
  personalRelationships: {}
}
```

Die Werte werden intern geführt.

### Civilian Trust

Beeinflusst:

* Begrüßungen.
* Rabatte.
* Hilfsbereitschaft.
* Hinweise.
* Freiwillige Unterstützung.
* Verhalten von Passanten.

### AEGIS Threat

Beeinflusst:

* Kontrolldichte.
* Überwachungsintensität.
* Patrouillenreaktionen.
* Besondere Begegnungen.

Dieser langfristige Wert bleibt von der aktuellen Fahndung getrennt.

### Public Fame

Beeinflusst:

* Wiedererkennung.
* Fanartikel.
* Graffiti.
* Nachrichten.
* Interviews.
* Fotos durch Bewohner.

### Persönliche Erinnerungen

Ausgewählte NPCs speichern wichtige Ereignisse.

```
{
  npcId: "nora",
  event: "SHOP_SAVED",
  heroId: "funke",
  relationshipDelta: 15,
  remembered: true
}
```

Verwende Reputation Decay, begrenzte Erinnerungslisten und Cooldowns für wiederholbare Handlungen.

Verhindere Ruf-Farming durch das wiederholte Auslösen identischer Situationen.

Die Hauptgeschichte bleibt unabhängig vom Ruf vollständig spielbar.

⸻

## 13. Dynamisches Nachrichten- und Propagandasystem

Implementiere einen Dynamic Media Director.

Die Werbeflächen und Nachrichten beziehen Informationen aus dem World Event Bus.

### Medienkanäle

#### AEGIS NETWORK

* Sicherheitspropaganda.
* Fahndungsbilder.
* Rekrutierung.
* Offizielle Berichte.
* Warnmeldungen.

#### METRO 9 NEWS

* Lokalnachrichten.
* Wetter.
* Verkehr.
* Aktuelle Vorfälle.
* Interviews.
* Missionsereignisse.

#### DAILY PULSE

* Investigative Berichterstattung.
* HELIOS-Enthüllungen.
* Vermisstenfälle.
* Alternative Sichtweisen auf Spielerhandlungen.

Erstelle ein datenbasiertes Template-System für Schlagzeilen mit Platzhaltern für Held, Viertel, Ereignis und Ergebnis.

Digitale Billboards müssen zwischen Werbung, Nachrichten, Fahndung und Dimensionsstörungen wechseln können.

Verwende gemeinsam genutzte Texturatlanten und aktualisiere dynamische Billboards nur bei tatsächlichen Inhaltsänderungen.

⸻

## 14. Dimensionssystem – Fracture Director

Der Dimensionsriss ist das zentrale Alleinstellungsmerkmal der Spielwelt.

Entwickle einen Dynamic Reality Layer System mit lokalen Dimensionsanomalien.

### Intensität 1 – Subtle Anomalies

* Abweichende Spiegelungen.
* Zeitversetzte Schatten.
* Kurz rückwärts laufende Uhren.
* Fehlerhafte Werbetexte.
* Unterschiedliche Gebäudefassaden in Spiegelungen.
* Kurz sichtbare Doppelgänger.

### Intensität 2 – Reality Bleeding

* Alternative Schaufenster.
* Fremde Fahrzeuge.
* Überlagerte Gebäudeteile.
* Veränderte Straßenmarkierungen.
* Unbekannte Marken.
* Dimensionsabhängige Geräusche.

### Intensität 3 – Fracture Outbreak

* Schwebende Objekte.
* Aufbrechende Fassaden.
* Veränderte Schwerkraftbereiche.
* Temporäre Plattformen.
* Dimensionsgegner.
* Neue Bewegungsrouten.

### Intensität 4 – Reality Shift

Ein begrenzter Straßenabschnitt wechselt temporär in seine alternative Dimension.

Verwende vorbereitete Level Variants, lokale Austauschgruppen und vollständig überprüfte Kollisionsvarianten.

Die alternative Dimension besitzt eigene:

* Materialpaletten.
* Beleuchtung.
* Architekturdetails.
* Gegner.
* Gegenstände.
* Soundscapes.
* Story-Hinweise.
* Bewohnerreaktionen.

Beim Wechsel dürfen Spieler niemals in Geometrie eingeschlossen werden. Prüfe sichere Rückkehrpositionen und Navigationsverbindungen.

Der Spieler muss anhand der Darstellung verstehen, dass zwei Versionen derselben Stadt miteinander kollidieren.

⸻

## 15. Hero-specific World Interactions

Implementiere ein zentrales Affordance- und Interaction-Tag-System.

Weltobjekte können semantische Eigenschaften besitzen.

```
{
  tags: [
    "paper",
    "foldable",
    "paintable",
    "magnetic",
    "repairable",
    "flammable",
    "breakable",
    "interactive"
  ]
}
```

Helden reagieren auf geeignete Tags über ihre individuellen Fähigkeiten.

### Ori

* Zeitungen falten sich zu Kranichen.
* Lose Blätter folgen kurz dem Luftstrom.
* Bücher schlagen sich auf.
* Papierlaternen bewegen sich.
* Sen landet auf geeigneten Oberflächen.
* Alte Briefe reagieren auf seine Nähe.

### Chalk

* Graffitis blinzeln.
* Gezeichnete Figuren winken.
* Werbeplakate erhalten kleine Kritzeleien.
* Strichmännchen laufen über Wände.
* Pfützen zeigen Doodles Spiegelung.
* Gezeichnete Pfeile reagieren auf ihn.

### Funke

* Wasser verdampft bei hoher Waffenhitze.
* Feuerwehrgeräte reagieren auf seine Nähe.
* Beschädigte Hydranten können mit Fähigkeiten interagieren.
* Feuerwehrleute erkennen ihn.
* Brandstellen besitzen besondere Interaktionen.

### Ballast, Patch und Button

Berücksichtige die bereits vorhandenen Konzepte und ihren tatsächlichen Entwicklungsstatus. Implementiere keine eigenmächtige Reaktivierung archivierter Charaktere.

Alle passiven Interaktionen benötigen:

* Distanzprüfung.
* Sichtbarkeitsprüfung.
* Individuelle Cooldowns.
* Wahrscheinlichkeitssteuerung.
* Performance-Budget.
* Combat Suppression.
* Wiederholungsvermeidung.

Die Interaktionen sollen selten genug bleiben, um überraschend zu wirken.

⸻

## 16. Einheitliches Input- und Ability-System

Verwende ein konsistentes Action Mapping.

| Eingabe | Funktion |
|---|---|
| LMB | Primary Attack |
| RMB | Secondary Mechanic |
| Shift | Mobility |
| E | Utility Ability |
| R | Resource Recovery |
| Q | Ultimate, falls manuell |
| V | Melee |
| F | Context Interaction |
| I | Inventory |
| M | World Map |
| H | Inspect |
| Tab | Hero Switch, sofern verfügbar |

### Chalk – Paint Slide

Ergänze als neue vorgeschlagene Mobilitätsmechanik einen momentum-basierten Paint Slide.

* Kurze Rutschbewegung auf normalem Untergrund.
* Erhöhte Geschwindigkeit auf eigener Farbe.
* Momentum Preservation beim Springen.
* Optionaler kurzer Wall Ride auf bemalten Wänden.
* Kombination mit gezeichneten Dreiecken.
* Sprühen während der Bewegung.
* Saubere Kollisionsprüfung.
* Kontrollierte Beschleunigung.
* Begrenzte Maximalgeschwindigkeit.
* Keine unbeabsichtigten unendlichen Beschleunigungsschleifen.

Nutze Ground Detection, Surface Tags, Velocity Projection und konfigurierbare Friction.

⸻

## 17. PANTHEON Art Direction – Painted Fracture

Halte sämtliche neuen Inhalte im etablierten PANTHEON-Stil.

### Rendering

* Stylized Physically Based Rendering.
* Hand-painted Albedo Textures.
* Selective Cel Shading.
* Painterly Shadow Transitions.
* Controlled Rim Lighting.
* Warm Key Light.
* Cool Violet Ambient Shadows.
* Selective Outlines.
* Graphic Shape Language.
* Stylized Material Response.
* Local Color Grading.
* Atmospheric Perspective.

Vermeide fotorealistische Materialien, generische Low-Poly-Platzhalter und gleichmäßig glatte Plastikoberflächen.

### Materialgestaltung

Jedes wichtige Material besitzt drei Detailstufen.

#### Primary Shapes

* Große Flächen.
* Klare Silhouette.
* Eindeutige Grundfarbe.

#### Secondary Details

* Fugen.
* Kanten.
* Materialwechsel.
* Reparaturen.
* Bauteile.

#### Tertiary Details

* Kleine Kratzer.
* Gemalte Pinselspuren.
* Sticker.
* Abnutzung.
* Lokale Verschmutzung.

Verwende das visuelle Verhältnis von ungefähr 70 % ruhigen Flächen, 25 % charakteristischen Details und 5 % starken Akzenten als Gestaltungsrichtwert.

### Environmental Art

Ergänze gezielt:

* Stromleitungen.
* Klimaanlagen.
* Feuerleitern.
* Wasserbehälter.
* Markisen.
* Dachgärten.
* Wäscheleinen.
* Briefkästen.
* Zeitungskästen.
* Fahrräder.
* Schwarze Müllsäcke.
* Straßenstände.
* Baustellen.
* Individuelle Ladenschilder.
* Alte und neue übereinandergeklebte Plakate.
* Bewohnerbezogene Details.

Arbeite mit Environmental Clustering und Visual Hierarchy.

Verteile Objekte in glaubwürdigen Gruppen. Freie Kampfbereiche, Navigationsachsen und wichtige Sichtlinien müssen erhalten bleiben.

⸻

## 18. NPC-Charaktermodelle überarbeiten

Orientiere dich bei Levin, Ruiz, Nora, Frau Aydin, Mara, Ben und Oskar an den jeweiligen Konzepten und der PANTHEON-Art-Direction.

Die aktuellen Modelle besitzen teilweise zu stark eingefallene Wangen, harte anatomische Übergänge und ähnliche Gesichtsausdrücke.

### Allgemeine Korrekturen

* Natürlichere Übergänge zwischen Wangenknochen und Kiefer.
* Eindeutig modellierte Augenlider.
* Sichtbare Tränenlinie.
* Ausdrucksstärkere Iris und Catchlights.
* Individuelle Augenformen.
* Natürlichere Lippenvolumen.
* Weichere Nasenübergänge.
* Stilisiert modellierte Haarsträhnen in größeren Gruppen.
* Weniger identische Augenabstände.
* Unterschiedliche Schädelformen.
* Anatomisch glaubwürdiger Halsansatz.
* Kontrollierte Gesichtsasymmetrie.
* Handgemalte Farbvariation der Haut.
* Sauberes Facial Rigging mit Blendshapes.

### Individuelle Charakteristik

| Charakter | Gewünschter Ausdruck |
|---|---|
| Levin | Nervös, intelligent, sympathisch, leicht überfordert |
| Ruiz | Autoritär, erfahren, erschöpft, väterlich |
| Nora | Warmherzig, aufmerksam, selbstbewusst |
| Frau Aydin | Würdevoll, freundlich, beobachtend |
| Mara | Intelligent, skeptisch, entschlossen |
| Ben | Übermüdet, angespannt, geheimnisvoll |
| Oskar | Exzentrisch, neugierig, humorvoll |

Erstelle für wichtige Story-Charaktere Facial Expressions für Neutralität, Freude, Angst, Trauer, Wut, Überraschung und Skepsis.

Ergänze Eye Tracking, Micro Expressions, Blinking, szenenabhängige Blickziele und dialogabhängige Mundbewegungen.

⸻

## 19. Performance und Browser-Optimierung

PANTHEON bleibt ein Browser-Spiel. Alle Systeme müssen entsprechend skalierbar sein.

### Technische Anforderungen

* Spatial Hashing oder Spatial Grid.
* Distance-Based Simulation.
* Frustum Culling.
* Instanced Rendering.
* Geometry Batching.
* Object Pooling.
* Texture Atlases.
* Level of Detail.
* Animation LOD.
* AI Tick Budgeting.
* Asynchronous Asset Loading.
* Entity Activation Radius.
* World Chunk Streaming.
* Begrenzte dynamische Lichtquellen.
* Wiederverwendung von Materialien und Geometrien.

### Simulation LOD

| Entfernung | Simulation |
|---|---|
| 0–25 m | Vollständige Animation, Interaktion und KI |
| 25–60 m | Reduzierte Entscheidungsfrequenz |
| 60–120 m | Vereinfachte Bewegungen und Animationen |
| Über 120 m | Abstrakte Simulation oder Deaktivierung |

Diese Entfernungen müssen abhängig von Sichtweite, Gameplay-Relevanz und Grafikstufe angepasst werden.

### Performance-Ziele

* 60 FPS auf geeigneter Mittelklasse-Hardware als Ziel.
* Skalierbare 30 FPS auf schwächeren Geräten.
* Keine regelmäßigen Garbage-Collection-Spitzen.
* Keine großen Framerate-Einbrüche durch eintreffende Verstärkung.
* Keine sichtbaren Spawn-Pop-ins im direkten Sichtfeld.
* Keine unbegrenzte Ansammlung von Wracks, Projektilen, Partikeln oder NPCs.

Teste sämtliche vorhandenen Grafikstufen.

Erstelle ein internes Performance-Dashboard mit Frame Time, Draw Calls, Triangle Count, aktiven NPCs, aktiven Gegnern, Physics Time und AI Update Time.

⸻

## 20. Spieltests und Abnahmekriterien

Teste das Spiel nach jeder Entwicklungsphase tatsächlich im Browser.

Erstelle automatisierte Integrationstests und ergänze sie durch manuelle Gameplay-Prüfungen.

### Folgende Tests müssen durchgeführt werden

#### Test 1 – Normales Stadtleben

* Zehn Minuten ohne Kampf durch die Stadt laufen.
* Bevölkerung, Verkehr und Tagesabläufe beobachten.
* Wiederholungen und unnatürliche Bewegungen dokumentieren.

#### Test 2 – Fahndung

* Einen AEGIS-Trupp provozieren.
* Alle Eskalationsstufen erreichen.
* Mehrere Fluchtwege testen.
* Sichtkontakt brechen.
* Rückkehr zum Normalbetrieb überprüfen.

#### Test 3 – Wirtschaft

* Gegenstände kaufen.
* Beute verkaufen.
* Konto benutzen.
* Spiel neu laden.
* Helden wechseln.
* Besitzstände überprüfen.
* Doppelte Auszahlungen und Käufe ausschließen.

#### Test 4 – Heldeninteraktionen

* Dieselbe Route mit allen aktuell spielbaren Helden durchlaufen.
* Individuelle Interaktionen prüfen.
* Mobilitätsfähigkeiten kombinieren.
* Kämpfe innerhalb und außerhalb von Gebäuden testen.

#### Test 5 – Systemische Kettenreaktion

Simuliere ein zusammenhängendes Szenario:

* AEGIS greift ein.
* Bewohner fliehen.
* Verkehr wird umgeleitet.
* Geschäfte schließen.
* Transporter treffen ein.
* Nachrichten reagieren.
* Spieler entkommt.
* Reparaturen beginnen.
* Stadt normalisiert sich.
* Ruf und Weltzustand bleiben korrekt gespeichert.

#### Test 6 – Belastungstest

* Maximale Fahndung.
* Hohe Bewohnerdichte.
* Mehrere Fahrzeuge.
* Aktive Dimensionsanomalie.
* Gleichzeitig eingesetzte Heldenfähigkeiten.
* Zerstörbare Umgebung.
* Laufender Missionszustand.

Dokumentiere Fehler, Performance-Probleme und sichtbare Qualitätsverluste ehrlich.

⸻

## 21. Verbindliche Entwicklungsreihenfolge

Arbeite die Systeme in dieser Reihenfolge ab.

| Phase | Aufgabe |
|---|---|
| 1 | Bestehende Systeme prüfen und technische Konflikte beseitigen |
| 2 | World Event Bus und gemeinsame Datenstrukturen |
| 3 | Bewohner, Verkehr und Smart Objects |
| 4 | AEGIS-Patrouillen, Fahndung und Verstärkung |
| 5 | Wirtschaft, Geschäfte und sichtbare Kosmetik |
| 6 | Ruf, Erinnerungen und dynamische Medien |
| 7 | Meridian Bank und erste Heist-Mission |
| 8 | Hero-Interaktionen und Mobilität |
| 9 | Dimensionsereignisse |
| 10 | Wohnungen und langfristiger Fortschritt |
| 11 | Art Direction, Audio und Animation Polish |
| 12 | Performance-Profiling und vollständige Spieltests |

Prüfe nach jeder Phase die Integration mit allen bereits vorhandenen Systemen.

Erstelle zu jeder abgeschlossenen Phase:

* Kurze Zusammenfassung der Änderungen.
* Screenshots aus tatsächlicher Spielerperspektive.
* Vorher-Nachher-Vergleiche bei grafischen Änderungen.
* Testergebnisse.
* Bekannte Fehler.
* Offene Aufgaben.
* Einschätzung der Gameplay-Auswirkungen.

Markiere ausschließlich tatsächlich implementierte und getestete Funktionen als fertig.

⸻

## 22. Das wichtigste Abnahmekriterium

Die erste vollständige Umsetzung soll als Vertical Slice innerhalb des bestehenden Kerngebiets rund um Station 9 entstehen.

Erweitere die Karte vorerst nicht.

Das Kerngebiet muss so hochwertig und interaktiv werden, dass ein Spieler dort mindestens 30 Minuten ohne aktive Hauptmission sinnvolle Beschäftigung findet.

Der Spieler soll aus eigenem Interesse:

* Die Stadt erkunden.
* Neue Wege entdecken.
* Mit seinen Fähigkeiten experimentieren.
* Bewohnern helfen.
* AEGIS provozieren.
* Verfolgungen erleben.
* Geld verdienen.
* Gegenstände sammeln.
* Geschäfte besuchen.
* Geheimnisse entdecken.
* Seine Wohnung ausbauen.
* Veränderungen der Stadt beobachten.

Das finale Ziel ist eine kleine, extrem dichte, visuell unverwechselbare und systemisch zusammenhängende Open World, in der jede Straße eine Geschichte erzählen kann und jeder Held eine andere Art bietet, diese Welt zu erleben.

⸻

Meine persönliche Empfehlung: Gib Claude diesen Masterprompt als übergeordnete Entwicklungsrichtlinie und lass zunächst Phase 1 bis 4 vollständig umsetzen. Gerade der World Event Bus, die Bewohner und das Fahndungssystem bilden das Fundament, auf dem alle weiteren Features aufbauen. Wenn diese drei Systeme überzeugend zusammenarbeiten, wird sich PANTHEON bereits erheblich lebendiger anfühlen.
