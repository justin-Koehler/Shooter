# Stand der Umsetzung

## Offene Welt, erster Prototyp · 30.12.2026

Vorgabe: [open-world-konzept.md](open-world-konzept.md). Öffnen: Hauptmenü, „Continue“ oder „New Game“; direkt mit `?stadt=brooklyn&karte=gross&modus=offen&auto=1`.

| Bereich | Gebaut | Fehlt |
|---|---|---|
| Missionen | 01 First Response, 02 Seven Seconds, 03 Lockdown, drei Nebenmissionen, Start bei der Person mit [F], Checkpoints, Abbruch, Wiederholen an der Ermittlungswand | 04 bis 20 stehen auf der Karte als „Not open yet“. Persönliche Heldenmissionen, Freischalten der Helden durch Missionen (bisher sind alle fünf da, sobald die Stadt offen ist) |
| Heldenwechsel | TAB-Rad, Kameraflug, kleine Szene je Held, Wechsel über Funk an sicheren Orten | Button, Wick, GL!TCH |
| Zwischen den Missionen | 13 Einsätze, drei Rennen, neun Comicseiten, AEGIS ALERT 0 bis 5, Vertrauen in drei Vierteln | Basketball, Bowling und die übrigen Freizeitideen, Weltbosse |
| Brooklyn Alive | Kaffeewagen, Metro 9 auf Säulen und im Funk, Bänke am Wasser mit Besuch, Karussell (reparieren, mitfahren), Fahrt mit der Hochbahn von Station 9 bis Riverside, Helden draußen je nach Tageszeit | Mehr Gespräche mit Passanten, begehbare Läden, Grand Avenue als belebter Teil |
| Anomalie über Ground Zero (Environment Review, Abschnitt 11) | Drehende Hausteile als Landmarke, aufsteigende Trümmer, pulsierende Risse, Lichtkuppel, Schwerkraft 42 % im Umkreis von 47 m für alle Figuren, eigener Ton, drei Zustände je nach Story, Nebenmission „Weightless“ ab Lockdown. Labor, Absperrung und hängende Autos stammen aus `stadt_zero.js` | Am ruhigen Morgen vor der Katastrophe steht der zerrissene Platz schon da. Ton nur vom Rechner erzeugt, nicht angehört |
| Reaktionen der Bewohner (Abschnitt 12) | Landung, Flug, Kampf, Explosion und besiegte Gegner werden an `spiel.volk` gemeldet | Die Bewohner selbst entstehen im Arbeitsstrang für Figuren |
| Stadt im Wandel | Himmel und Verkehr je Abschnitt der Geschichte (ruhig, Katastrophe, Besatzung) | Sichtbare Schäden und Wiederaufbau |

Dateien: `offenplan.js` (alle Daten), `offenwelt.js` (Regeln), `offenmissionen.js`, `offenspiel.js` (Ablauf), `offenleben.js` (Alltag), `anomalie.js`, `offenbild.js`, `offenkarte.js`, `heldenwechsel.js`, `karussell.js`, `fahrt.js`, `offen.css`; Tests `tests/offenwelt.test.mjs`. Geprüft mit einem Automaten und Bildern im Browser, nie von einem Menschen gespielt. Lockdown wurde in der offenen Welt bis Schritt 8 und ab dem letzten Schritt geprüft, nicht am Stück. Bildrate auf echter Hardware nicht gemessen.

### Zweite Lieferung (Review V3 und Spielersicht)
- **Stadtkarte** (`offenkarte.js`, `offenweg.js`): Farben aus Abschnitt 13, drei Zoomstufen, Filter, GPS-Route über das Straßennetz. Es fehlen die Ebene unter der Erde und die Schrägansicht.
- **Captain Ruiz** steht nach Mission 02 am Einsatztisch in Feuerwache 9: Missionen, drei Gesuchte (`FAHNDUNG`), Fragen (`RUIZ_WISSEN`), Stand der Ermittlung. Eine eigene Polizeiwache ist nicht gebaut.
- **Ereignisse**: fünf neue; `Einsaetze.wahl` richtet sich nach Ort, Tageszeit, Story, Häufigkeit und Größe. Es fehlen Verfolgungsjagd, entgleister Zug, Brückeneinsturz, Angriff auf AEGIS und der Stromausfall ganzer Viertel.
- **Karussell**: Stromausfall, Rettung, Sperrung mit Reparaturtrupp für vier Minuten, danach läuft es wieder und METRO 9 berichtet.
- **`spiel.lage`**: 'erkunden', 'innen', 'gespraech', 'interaktion', 'gefahr' oder 'kampf'; außerhalb der offenen Welt undefined.
- **Offen, nur geplant** (Justin, 30.12. 15:02: erst alles abschließen, dann hochladen): Missionen 04 bis 20, Stromausfall ganzer Viertel, die fehlenden Ereignisse oben, die Ebene unter der Erde und die Schrägansicht der Karte, eigene Freischalt-Missionen der Helden, Bildrate auf echten Rechnern, Töne der neuen Ereignisse, Durchspielen durch einen Menschen.

## Lückenliste zur 15-Minuten-Erfahrung · 30.12.2026, 10:20

Ziel und Tabelle stehen in [qualitaetsziel.md](qualitaetsziel.md). Bewertet ist der zusammengeführte Stand vom 30.12.2026, 10:20 (Branch `claude/project-thread-6wvnrm`). „Fertig“ heißt hier erst: gebaut, geprüft und von Menschen gespielt. Das trifft bisher auf keine Zeile zu.

| Bereich | Vorhanden | Was fehlt |
|---|---|---|
| Held | Funke mit Gewehr, Hitze, Axt, Powerslide, Druckflasche, Weißglut, Trainingsbereich und Live-Regler (F10) | Urteil eines Menschen zum Spielgefühl. Die Storymissionen starten mit Funke, für Ballast und Patch sind sie nicht geprüft |
| Map | Neue Fulton Avenue mit Licht, Häusern, Feuerwache und Skyline | Drei Wege je Bereich, weniger Absperrungen, Transit Depot als Arena |
| Gegner | Fünf Rollen neu modelliert, Marksman, Breacher, Commander, Warden und vier Hollow | Fairness und Lesbarkeit im Spieltest |
| Boss | Goliath mit drei Phasen und Abschluss in Lockdown | Wirkung und Schwierigkeit im Spieltest |
| Bewegung | Slide, Sprünge, Kanten, Coyote Time 120 ms, Sprungpuffer 150 ms | Neue Testwerte sind etwa 100 und 120 ms. Beides mit den Live-Reglern vergleichen |
| Waffen | Trefferanzeige, Rückstoß, Hitstop 50 ms bei der Axt | Schmelzschlag hält 90 ms an, Ziel sind 30 bis 60 ms. Urteil im Spieltest |
| Sound | Eigene Klänge für Funke, Gegner, Brooklyn, Fracture und Menü | Noch von niemandem angehört. Lockdown hat keine Stimmen |
| Musik | Neues Hauptthema und Spielmusik in acht Spuren, die nach Lage wechseln | Hochwertigere Fassung, eigene Bossmusik |
| Mission 01 | „The Refused Order“ (`quelle/mission01.js`): Ausrücken, Hydrant löscht den Platz, Tür zum Coffee House, erste Hollow, verweigerter Befehl, Feuer lädt die Axt, Schmelzschlag durch die Stahltür, Familien schützen, Hinterhof, Bulwark, das Haus stürzt ein, Captain Ruiz deckt Jonas. Start über „Story“ im Menü, Test mit `?stadt=brooklyn&modus=mission01` (`&schritt=N`), Schluss allein mit `?szene=haus` | Stimmen, eigene Musik zum Schluss, Länge und Schwierigkeit im Spieltest |
| Schwierigkeit | STORY bis GODSLAYER, CUSTOM, DIRECTOR und Belohnungen, siehe [schwierigkeit.md](schwierigkeit.md) | Spieltest auf jeder Stufe. Instabilitätsstufen für FRACTURE |
| Interaktionen | Zerstörbare Umgebung in Brooklyn: Schaufenster, Holz- und Metalltüren, Hydrant, Laterne, Stromkasten, Automat, Feuerlöscher, Marktstand und mehr, dazu Stahltür und Druckflasche | Mission 01 erklärt Hydrant, Holztür und Stahltür. Die übrigen Gegenstände noch einführen |
| Infinity | FRACTURE mit allen Helden: 39 Karten für Funke, 81 für Ballast, Patch, Ori und Chalk, Boss alle fünf Ebenen | Startet seit 30.12. in Brooklyn, ein Automat kam über zwölf Ebenen. Ein Lauf geht beim Schließen des Browsers verloren |
| Performance | Missionsbeginn von Lockdown: „hoch“ 160 Aufrufe und 1,05 Mio. Dreiecke, „mittel“ 173 und 0,89 Mio., „niedrig“ 157 und 0,75 Mio. | „niedrig“ zeichnet dreimal so viele Dreiecke wie das Budget von 250.000. Bildrate auf echter Hardware nie gemessen |
| Qualität | Mission 01 läuft mit dem Automaten vom Start bis zum Sieg, Lockdown bis zum Sieg über Goliath, beide ohne Konsolenfehler | Der Automat wird geheilt und spielt schneller als ein Mensch. Durchgang auf Platzhalter, Spielzeit von 12 bis 18 Minuten messen |

**Ausschnitt festgelegt (Justin, 30.12.2026, 05:01).** Die vorhandene Brooklyn-Karte wird der erste vollständig spielbare Ausschnitt. Es kommen keine weiteren Viertel dazu. Hinein gehören eine vollständige Storymission, Funke, Ballast und Patch, Goliath, Zwischensequenzen, Musik, interaktive Gegenstände und zehn Infinity-Ebenen. Diese Prüfungen muss er bestehen, alle sind noch offen:

| Prüfung | Bestanden, wenn |
|---|---|
| Orientierung | Die Feuerwache wird ohne Minimap wiedergefunden |
| Bewegung | Die Karte lässt sich ohne Hängenbleiben durchqueren |
| Entscheidungsfreiheit | Jedes wichtige Ziel ist über Hauptweg, Flanke und Höhe erreichbar |
| Helden | Jeder der drei spielt eigene Stärken aus |
| Erkundung | Mindestens fünf Entdeckungen ohne Missionsmarker |
| Kampf | Gegner aus mehreren Richtungen bleiben verständlich |
| Bosskampf | Goliath bleibt im Transit Depot gut lesbar |
| Infinity | Mehrere Wellen ohne langweilige Laufwege, in Einkaufsstraße, Station-9-Platz und Depot |
| Performance | Stabile Bildrate auch in großen Kämpfen |
| Wiederspielwert | Beim zweiten Durchgang gibt es Neues zu entdecken |

**Zeit des Spielers.** Vorhanden sind überspringbare Zwischensequenzen, Neustart am Speicherpunkt und ein gesicherter Stand in Mission 01 und Lockdown. Tasten und Controller sind frei belegbar. Es fehlt das Zwischenspeichern von Infinity.

**Reihenfolge.** Mission 01 „Der verweigerte Befehl“ ist spielbar. Als Nächstes 02 und 03 nach [missionen-01-03.md](story/missionen-01-03.md). Danach Infinity zwischenspeichern, Dreiecke auf „niedrig“ senken. Danach spielen fünf Menschen ohne Erklärung.

## Gegner, Goliath und Infinity

Was zu Gegnern, Goliath, Infinity, Ballast und Patch schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

**Stand der Umsetzung.** Die fünf Rollen, Goliath, dazu Marksman, Breacher, Commander, Warden, Crawler, Splinter und Screamer sind im Spiel und im Menüpunkt „AEGIS Trial“ nacheinander spielbar. „AEGIS Patrol“ zeigt den Gegner-Direktor in drei Runden. AEGIS teilt Sichtungen, der Commander reagiert auf das Verhalten des Spielers, sein Tod bringt die Gruppe durcheinander, Soldaten zeigen Überraschung und Angst (`quelle/absprache.js`, `quelle/direktor.js`). Geprüft mit Regeltests und automatischen Durchläufen im Browser ohne Konsolenfehler, mit automatisch geheiltem Spieler und abgeschaltetem Bild. Offen: Test durch Menschen, Bildrate auf echten Geräten, Schwierigkeit (alle Werte sind Startwerte), Brooklyn-Karte, Anzeige für Koop-Gäste, Einbau in Lockdown.

### Umgesetzter Stand · 30.12.2026

Der Endlosmodus PANTHEON – FRACTURE steht im Hauptmenü unter Infinity und startet in Brooklyn (`?stadt=brooklyn&modus=infinity`), allein, mit jedem spielbaren Helden (`&held=ori`). Vorgabe ist [infinity-fracture.md](infinity-fracture.md).

- **Rhythmus.** Jede Ebene ist ein Raum. Bosse: Schrottkönig (5, 25), Schaffner (10), Architekt (20), Echo (30), auf Ebene 15 ein Elitetrupp. Nach einem Hauptboss gibt es ein göttliches Gesetz und die Wahl, auszusteigen oder weiterzugehen. Der Ausstieg bringt 10 % der Punkte je Boss.
- **Räume.** 13 Arten, nie dieselbe zweimal hintereinander. Der Parkour führt über Hochbahn, schwebende Straßenstücke und Dächer, der Zugüberfall spielt auf der fahrenden Hochbahn. Beide gibt es nur in Brooklyn. Nach zwei Kämpfen ist immer ein ruhiger Weg dabei.
- **Portale.** Neun Farben, mit bewegter Vorschau und Gefahrenzeichen. Sie stehen nur dort, wo der Spieler zu Fuß hinkommt (`erreichbar` in `quelle/infinity_raeume.js`).
- **Abschlussseite.** Jeder Lauf wird eine Comic-Ausgabe. `infinityende.js` merkt sich die Momente und schreibt Titel und Satz, `comicstudio.js` stellt sie nach dem Tod mit Figuren nach und fotografiert sie von außen, `comicfilter.js` zeichnet um und sortiert schlechte und doppelte Bilder aus, `comicblatt.js` malt Seite und Cover (fünf Heldenstile, sieben Coverarten). Aufbau in vier Sekunden, jede Taste überspringt, R startet sofort neu.
- **Comicregal.** `comicregal.js`, Collection → Comic shelf. Bis zu 60 Ausgaben im Browser (IndexedDB), Favoriten werden nie gelöscht. Rekordvergleich, Build, gleicher Seed, Bild speichern oder teilen.
- **Karten je Held.** `quelle/infinity_helden.js`. Darin stehen Justins Karten: B1 bis B10 und P1 bis P10 (Report, Kapitel 7) sowie je acht für Ori und Chalk (Heldenblatt, Abschnitt 12), dazu eigene. Karten ändern die Wertetafel des Helden (`BALLAST`, `BONI`, `ORI`, `CHALK`) für die Dauer des Laufs, danach wird alles zurückgestellt. Neue Fähigkeiten hängen an Schaltern (`karte`), die ohne Karte 0 sind. Ein neuer Held in `TRIO` kann sofort starten und bekommt die allgemeinen Karten.
- **Abweichung.** „Straßenkunst“ gab eine zusätzliche Zeichnung. Seit es keine Obergrenze mehr gibt, halten Zeichnungen damit 50 % länger.
- **Parkour, Zug, HUD.** Schwebende Stadtteile und goldene Dimensionsringe (`fracturestuecke.js`), neuer Zug mit Gegenzügen, Abkoppeln und Fahrt durch den Riss, ab Ebene 6 The Impossible Line (`fracturezug.js`, `infinity_zug.js`). Vom Zug gefallene Roboter scheiden aus, Drohnen halten mit.
- **Offen.** Helden-Echos und Instabilitätsstufen 0 bis 10 (von Justin angehalten), Button (noch nicht im Hauptstand), Balance der Heldenkarten: bisher spielten nur Automaten, langsamere Helden brauchen für den ersten Boss deutlich länger. Rückmeldung von Justin: [fracture-rueckmeldung.md](fracture-rueckmeldung.md).
- **Obergrenzen.** Karten addieren sich, `GRENZE` und `GRENZEN` begrenzen die Summe. Der dauerhafte Spielstand bekommt nie mehr Schaden, nur Rekorde und Entdeckungen.
- **Schwierigkeit.** Leben der Gegner höchstens das 2,4-Fache, Schaden 0,55 auf Ebene 1 bis höchstens 1,7. Tiefer kommen mehr Gegner statt zäherer.

| Seltenheit | Gruppe | Karte | Wirkung im Spiel | Stufen |
|---|---|---|---|---|
| Gewöhnlich | Rifle | Oiled Bolt | Reload 12% faster | 2 |
| Gewöhnlich | Rifle | Big Magazine | +6 rounds in the magazine | 2 |
| Gewöhnlich | Rifle | Hot Rounds | Rifle hits 12% harder | 3 |
| Gewöhnlich | Axe | Sharp Edge | Axe hits 15% harder | 3 |
| Gewöhnlich | Hero | Plating | Take 10% less damage | 3 |
| Gewöhnlich | Hero | Thick Coat | +45 max health | 3 |
| Gewöhnlich | Hero | Light Boots | Move 7% faster | 2 |
| Gewöhnlich | Hero | Chain | Combo lasts 1 s longer | 2 |
| Ungewöhnlich | Rifle | Rapid Cycle | Rifle fires 10% faster | 2 |
| Ungewöhnlich | Rifle | Rebound | Bounced rounds keep a quarter more of their damage | 1 |
| Ungewöhnlich | Heat | Ember Core | Shots heat the rifle 20% faster | 2 |
| Ungewöhnlich | Heat | Long Flame | White-heat flame: +2 m reach, 12% more damage | 2 |
| Ungewöhnlich | Tank | Spare Tank | Carry one more pressure tank | 1 |
| Ungewöhnlich | Axe | Quick Swing | Light axe strikes 12% faster | 2 |
| Ungewöhnlich | Axe | Wide Arc | The heavy sweep reaches 0.8 m further | 2 |
| Ungewöhnlich | Hero | Scavenger | Robots drop health and power-ups more often | 2 |
| Selten | Rifle | Second Angle | Rounds bounce one more time | 1 |
| Selten | Rifle | Trick Shot | Bounced hits fill the ember cells much faster | 1 |
| Selten | Rifle | Physics Lesson | Bounced rounds bend towards the next robot in sight | 1 |
| Selten | Rifle | One More Round | Precision hits put 2 rounds back into the magazine | 1 |
| Selten | Axe | Harvest | Axe kills heal 12 | 2 |
| Selten | Slide | Firefighter of the Month | Every slide leaves a wide trail of fire, even with a cold rifle | 1 |
| Selten | Slide | Fire Trail | The trail of a hot slide burns 2 s longer and 50% hotter | 1 |
| Selten | Slide | Momentum | A hit in a slide brings the next slide 1 s closer, once per slide | 1 |
| Selten | Hero | Leech | Every kill heals 4 | 2 |
| Episch | Rifle | Shatter Rounds | A bouncing round throws 2 shards at robots near the wall | 1 |
| Episch | Heat | Backdraft | Venting leaves 2 heat levels in the rifle | 1 |
| Episch | Heat | Melting Point | The rifle keeps its heat when you reload. At 100% it becomes a flamethrower for 3 s | 1 |
| Episch | Heat | Hellhound | Burning robots explode when they fall and set the others on fire | 1 |
| Episch | Tank | Double Pressure | A tank bursts into 3 smaller tanks that blow up, too | 1 |
| Episch | Tank | Rocket Valve | A tank sent off with V hits twice as hard on its way | 1 |
| Episch | Slide | Kinetic Energy | After a slide the rifle fires 35% faster for 3 s | 1 |
| Legendär | Rifle | Bullet Storm | Precision hits throw 2 extra rounds at other robots | 1 |
| Legendär | Rifle | Pinball | Every bounce makes a round 30% stronger instead of weaker | 1 |
| Legendär | Heat | Burning Heart | Kills in White Heat keep it burning 0.6 s longer, up to 6 s | 1 |
| Legendär | Heat | Firestorm | In White Heat three burning axes circle around you | 1 |
| Legendär | Axe | Valkyrie | Hold V and let go: the axe flies, cuts through everybody and comes back | 1 |
| Legendär | Hero | The Order | Every 8th robot you beat rises again and fights for you | 1 |
| Göttlich | Rifle | Infinite Angle | Rounds bounce 3 more times and lose less each time | 1 |

| Fluch | Gewinn | Preis |
|---|---|---|
| Glass Cannon | +100% damage | Half of your max health |
| Adrenaline | Double rate of fire | Half a magazine |
| Blood Contract | Every kill heals 10 | Hearts, repairs and stations heal nothing |
| Last Breath | Triple damage below 30% health | You cannot heal above 50% |
| Kamikaze | Explosions hit 120% harder and reach 30% further | Your own explosions hurt you |
| Greed | Twice the Aether shards | More marked and elite robots |
| Unpredictable | Two legendary cards at once | After every boss one of them is swapped |

| Fusion | Aus | Wirkung |
|---|---|---|
| Marble Maze | Pinball + Physics Lesson | Rounds jump on from robot to robot, up to 4 times, stronger every time |
| Solar Explosion | Double Pressure + Firestorm | Every tank leaves a sun of fire that hunts the robots |
| Boomerang Axe | Valkyrie + Pinball | The thrown axe jumps between up to 6 robots, stronger every time |

**Geprüft.** Regeltests in `tests/infinity.test.mjs`. `STADT=brooklyn node tests/infinity_spiel.mjs [Seed] [Ebenen] mensch` spielt das echte Spiel mit ungenauem Zielen, Reaktionszeit und ohne Heilung von außen. 13 ausgewertete Läufe nach der letzten Abstimmung endeten auf Ebene 9, 9, 10, 12, 13, 16, 21, 27, dreimal 30 und zweimal kamen sie über 30 hinaus. Der Automat braucht bis Ebene 30 etwa 21 bis 25 Minuten, er weicht aber nicht aus und liest keine Karten.

**Offen.** Kein Mensch hat bisher einen ganzen Lauf gespielt, auch den Parkour nicht: der Automat springt nicht selbst durch die Ringe. Bildrate auf echtem Rechner nicht gemessen. Weitere Arenen (Station-9-Platz, Transit Depot), Karten für andere Helden, Parallelwelten und Koop.

## Gegner: Leistung und Fairness (30.12.)

**Umgesetzt.** Drei Stufen der Gegnersimulation: aktive Gruppe mit voller KI, nachrückende Gruppe mit seltenerem Denken (20, 10, 5, 2 Hz nach Entfernung) und geteilten Laufwegen, Hintergrundarmee als gezeichnete Kolonne. Wer ankündigt, angreift oder getroffen wird, denkt immer in jedem Schritt. Figuren sind zusammengefasste Netze mit drei Detailstufen.

| Messung (Rechenzeit in Node, Zeichnen im Browser auf „niedrig“) | vorher | nachher |
|---|---|---|
| Regeln je Schritt, 20 / 60 / 100 Gegner | 0,16 / 1,00 / 2,62 ms | 0,14 / 0,71 / 1,44 ms |
| Zeichenaufrufe je Gegner | 14,9 | 2,5 |
| Dreiecke je Gegner (20 im Bild) | 18.084 | 6.601 |
| 96 Soldaten im Hintergrund | – | 8 Aufrufe, 77.000 Dreiecke |

**Fairness, nur Funke, Karte Brooklyn, Automat mit echtem Schaden.** Mit den alten Schadenswerten (für 125 Leben) war es zu leicht. Der Schaden der AEGIS und Hollow richtet sich jetzt nach Leben und Panzer des Helden, die Gruppen der Patrouille sind größer. Danach vier ganze Patrouillen: mittlerer Automat 0 und 1 Niederlage, schwacher 0 und 1; am härtesten ist der Höhepunkt der zweiten Runde. Vor der Änderung an der Patrouille liefen alle 17 Runden ohne Niederlage.

**Behoben.** Wer lange auf eine Wand oder den Kartenrand blickte, bekam keine neuen Gruppen; verirrte letzte Gegner konnten eine Runde festhalten.

**Offen.** Ein Automat ist kein Mensch. Bildrate auf echten Geräten nicht gemessen. Einzelrunden nach der Schadensanpassung nicht noch einmal gemessen. Gäste im Koop sehen die Hintergrundarmee nicht.

## Sound (Konzept: sound-und-musik.md, Stand P0)

- Mischpult: `quelle/audiomixer.js` (acht Regler, Prioritäten, Budget je Grafikstufe, Ducking), Klangschichten in `quelle/klang.js`. Statt der vorgeschlagenen audioengine.js wurde das vorhandene System erweitert.
- Das Budget zählt Klangschichten (ein Geräusch hat mehrere), nicht Geräusche: 40 / 56 / 72 / 96.
- Funke: `funkeklang.js`, `gefuehlklang.js`; Gegner: `gegneraudio.js`; Brooklyn: `brooklynklang.js`.
- Offen: knappes Ausweichen (Vorbeizischen), eigene Varianten für Glas, Fliesen, Gras, Schotter, Schnee; Stereo-Ortung und Wanddämpfung; Untertitel und Richtungsanzeige; alles noch nicht angehört.
- Musik: eigener Strang, hängt an `klang.musikBus`.

### Musik · 30.12.2026

Grundlage ist das Sound- und Musikkonzept (`doku/sound-und-musik.md`), Abschnitte 2, 3, 10 und 24.

- **Stand.** Version 2 nach Justins Hörurteil vom 30.12.2026: Melodie und Aufbau sind geblieben, Instrumente, Schlagzeug, Gitarren und Mischung sind neu.
- **Stücke.** `werkzeuge/musik.py` rendert alles nach `musik/`. Noten: `musik_noten.py`, `musik_run.py`, `musik_thema.py`. Klang: `musik_klang.py`, Aufnahmen: `musik_instrumente.py` (lädt freie Aufnahmen einmal herunter).
- **„The City That Broke“** (96 BPM, 2:20) läuft beim ersten Menü nach dem Laden, danach die ruhige Menüfassung `thema_menue.mp3` als nahtlose Schleife (80 s). `musik.menue({ vorspann: true })` startet das Hauptthema neu, `musik.themaZeit()` liefert die Sekunde für Bilder, die der Musik folgen: 0:12 Hochbahn, 0:25 Beat, 0:40 Funke, 0:55 Ballast, 1:00 Patch, 1:10 Bruch, 1:24,6 Stille, 1:25 Orchester, 1:40 Chor, 1:55 Klavier.
- **„Run Back In“** (110 BPM, d-Moll, 16 Takte) hat acht synchrone Spuren und eine neunte für Bosse. Schlagzeug, Bass, Gitarre, Heldenmotiv und Orchester gibt es in zwei Fassungen, die alle acht Takte wechseln. Weißglut hat eine eigene Spur, ein großer Sieg und das Missionsende einen eigenen Ausklang (`run_schluss.mp3`).
- **Musikdirektor** in `quelle/musikdirektor.js`, Daten in `quelle/musikdaten.js`. Ruhe, Gegner nah, Kampf, große Gruppe. Mehr setzt auf dem halben Takt ein, weniger auf dem ganzen. Weißglut, Kampfende und Rangaufstieg antworten auf der nächsten Achtel.
- **Kampf und wenig Leben:** Ein Kampf beginnt mit einem Schlag der ganzen Band und ist 3 dB lauter. Gitarren spielen ab dem ersten Schuss, die Bläser kommen nach 10 s Kampf oder ab Rang A. Unter 40 % Leben klingt die Band dumpf, Gitarren und Bläser schweigen, und die Spur `run_not` (Uhr, nervöse Streicher, einsames Motiv) übernimmt. Der Herzschlag schlägt im Takt. Ab 50 % öffnet sich alles mit einem Bläserruf. Auf „kartoffel“ gibt es nur den dumpfen Klang.
- **Style-Rang** D bis PANTHEON wird aus Abschüssen und Kunststücken berechnet und ist bisher nur zu hören, nicht zu sehen. Die Schwellen sind Startwerte.
- **Schwache Geräte** spielen zusammengefasste Spuren: Kartoffel 2, niedrig 3, mittel 5, hoch 7. Kartoffel und niedrig haben keine eigene Weißglut-Spur, nur den Schlag. Die zweiten Fassungen gibt es ganz auf hoch, auf mittel nur beim Schlagzeug.
- **Alte Missionen** mit dem gesummten Lichterlied behalten `quelle/musik.js`. Fehlen die Dateien in `musik/`, springt sie ebenfalls ein.
- **Offen.** Urteil eines Menschen zu Version 2, Musik für Ballast und Patch, eigene Bossstücke, Infinity-Eskalation, weitere Fassungen des Hauptthemas (Feuerwache, Fracture, Jazz, Finale).

P1: Fracture-Klang (`quelle/fractureklang.js`: Bett, Glas, Impulse, kurz die normale Stadt direkt über einer Anomalie), Brooklyn-Einzelklänge von ihrer Seite plus Vögel, Fahrradklingel, Feuerleiter, Menü, Heldenwahl und Infinity-Karten (`quelle/menueklang.js`). Offen: Händler, Portale, Kartenfusion und Kartenseltenheiten gibt es im Spiel noch nicht, also auch keine Klänge dafür. Ungehört.

## HUD im Comic-Stil · 30.12.2026

### Überarbeitung nach der Spielersicht (Abschnitt 8 und 9)

Justin am 30.12.: „Nein umti Symbol und Portrait rauslassen“. Beides fehlt deshalb weiter, auch als Emblem.

**Fertig.** Leben als große Zahl, Höchstwert klein, Rüstung (orange, schraffiert) und Schild (türkis) mit eigener Zahl, heller Rahmen, verzögerte Schadensspur. Fähigkeiten rund 28 % größer, Abklingzeit läuft wie eine Uhr um das Feld. Munition größer, gelb unter einem Drittel, rot bei knapp, mit Nachladehinweis. Fadenkreuz mit dunklem Rand, eigene Zeichen für kritische Treffer, Klammern bei der Axt, auf Wunsch je Held eigene Einstellung. Kompass größer mit dunklem Band und Entfernung neben dem Ziel. Die Anzeige folgt `spiel.lage`: beim Erkunden nur Karte, Kompass, Ziel und Punkt, bei Gefahr und Kampf alles, im Gespräch nichts davon.

**Geplant, nicht begonnen.** Minimap: Höhenpfeile, Gefahrenbereiche, Hochbahnhalte mit Namen. Einheitliche Umrisse der Fähigkeitszeichen (Ori und Chalk stammen aus eigener Hand). Temporäre Lebenspunkte in Gold, sobald es sie im Spiel gibt. Fadenkreuz je Waffentyp einstellbar.

Bilder: `node werkzeuge/hudwelt.mjs <Ordner> <Held> [erkunden bereit kampf not]`.

Grundlage ist Justins Konzept in [hud.md](hud.md). Die Spielregeln sind unverändert, neu ist die Anzeige.

| Teil | Stand |
|---|---|
| Porträt | Auf Justins Wunsch (30.12.) entfernt, für alle Helden |
| Ultimate | Das Symbol ist auf Justins Wunsch entfernt. Die Ladung steht als schmale Linie unter dem Leben (Funke 6 Teile, Ballast 3, Patch 3); bereit = sie leuchtet, daneben Taste und Name |
| Ballast | Tempo in km/h mit Marke fürs Rammen, Bremsschild als türkiser Teil des Lebens, eigene Zeichen |
| Patch | Zwei Geräteplätze: gebaut mit Gesicht, Leben und Restzeit, leer als technische Zeichnung; Bau-Auswahl und Mech-Panzerung im selben Stil |
| Boss | Eine Platte je Phase, sie zerbricht am Phasenende. Zeichen für Schild, Antrieb und Kühlung. Banner beim Auftritt mit dem Goliath-Modell, beim zweiten Mal kürzer |
| Waffe | Munition und Hitze in einer Gruppe, die Hitze steigt im Gewehr auf |
| Ausblenden | Nach fünf Sekunden ohne Gegner und Schüsse. In den Einstellungen abschaltbar |

**Eigene Entscheidungen.** V bleibt die Axt, 2 die Axthaltung. V und 2 stehen klein neben den drei Fähigkeiten. Hinter der Gruppe unten rechts und hinter der Mission liegt ein weicher dunkler Grund, sonst war beides über Gewehr und hellen Ziegeln schlecht zu lesen.

**Geprüft.** Regeln in `tests/hud.test.mjs`. `tests/schnell.mjs` lief mit Automaten fehlerfrei: Goliath bis zum Sieg, Wellen, Infinity und Lockdown je drei Minuten. Bilder bei 1920 × 1080, 2560 × 1080, 1280 × 720 und auf Handygröße.

**Offen.** Von keinem Menschen gespielt, die neuen Töne hat niemand gehört, Bildrate auf echter Grafikkarte ungemessen.

## Ballast (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Regeln in `quelle/ballast.js` (alle Zahlen in `BALLAST`, Tests in `tests/ballast.test.mjs`), Einbau `ballastspiel.js`, Bild `ballastbild.js`, Anzug `ballastfigur.js` (kein Eintrag in `modelle.paket`).

- Gehen 5,5 m/s, Anlauf ohne Seil bis 17, Entgleisung bis 28. So lässt sich der Antrieb auch auf Karten ohne Hakenpunkte laden.
- Fäuste 55/55/90, Schienenbrecher 80 bis 150, Ramme ab 10 m/s 60 bis 220, Seil 24 m, Bremse alle 6 s mit 90 Schild aus dem Stand und 16 mehr je m/s.
- Schwungräder: Antrieb nach 45 m über 10 m/s, Einschlag nach einer Ramme oder einem geladenen Schlag aus dem Lauf, Trägheit nach 45 abgefangenem Schaden hinter einer Bremsung ab 8 m/s.
- Das Seil greift Hakenösen (`haken` aus `brooklynplan.js`) zuerst, sonst jede feste Fläche ab Augenhöhe unter dem Fadenkreuz. Seit 30.12. (Justin: Haken flog, danach passierte nichts) zieht die Winde ihn mit 15 m/s hin, hebt ihn vom Boden und wirft ihn am Ende nach oben; mit mehr als 7 m/s quer zum Seil schwingt er wie bisher. Shift halten und loslassen, oder kurz antippen: dann zieht es bis zum Ende. Ohne Ziel erscheint ein Hinweis.
- **Neugestaltung 30.12.2026** (Justin, 04:30): Figur aus einem Skelett mit höchstens drei Zeichenaufrufen, alles im Code. `ballastbau.js` Werkzeugkasten (Panzerplatten, Kolben, Schläuche) und Lackstoff mit Abplatzern, `ballastfigur.js` Anzug und Arme, `ballastkopf.js` Gesicht mit Fahrermütze, `ballastkleber.js` Kinderzeichnung und Aufkleber, `ballastleben.js` Körpersprache (Lauf, Bremsung, Landung, sieben Gesten). Rund 144.000 Dreiecke im Menü, unter 80.000 als Mitspieler, unter 20.000 je Ego-Arm; Tests in `tests/ballastfigur.test.mjs`.
- **Zweiter Schliff** (Justins Stil-Urteil, 30.12. 04:57): kantige Platten (`eck` in `ballastbau.js`), Ersatzteile aus der U-Bahn (Riffelblech, rote und grüne Bleche, Haltegriff), größere Zeichnung, eingebackene Kuhlenschatten, Bart aus Strähnen. Menüauftritt als Geste `auftritt` in `ballastleben.js`.
- **Gesicht und Feinschliff** (Justin, 30.12. 05:07 und 05:08): `gesicht.js` ist der gemeinsame Gesichtsbaukasten (Parameter je Mensch, bemalte Haut, Strähnen für Bart, Brauen und Haare, Mimik lächeln/ernst/Schmerz als Morphs; fertig: `GABE`, erster Entwurf: `JONAS`). `werkzeuge/gesicht_ply.mjs` gibt einen Kopf für Blender aus. Mias Zeichnung sitzt klein auf der Innenseite des linken Unterarms: F oder längere Ruhe hebt den Arm, nach einem Boss schaut Ballast von selbst darauf, unter 30 % Leben deckt die rechte Hand sie kurz ab, das Glas reißt bei 70/45/22 % Leben. Auf der Brust: eingelassene Platte mit Transit-Zeichen, 09 und Herzaufkleber. Schultern, Unterarme, Hände und Stiefel größer; Schweißnähte, Schlauchanschlüsse, Ölfilm; Bauch und Beine mit weniger Kleinteilen. Von außen: Lüftungsklappen bei Sprint und Bremsung, Kolben an den Waden je Schritt, längeres Nachfedern, Rotoren verschieden schnell.
- **Pausiert** seit 30.12. 06:12 (Justin). Offen: Schutzgeste und Risse nur im Test geprüft, nicht im Kampf angesehen; Druckluft beim Bremsen von außen; neue Zeichnung und Rückseite „Come home, Dad“ (Bild `papa` liegt bereit) erst mit der Geschichte.
- `depotszene.js`: Kulisse Bahndepot, `baueDepot()` liefert `{ gruppe, licht, schritt(dt) }`; die Menübühne (`menuebuehne.js`, PR 11) setzt sie ein. In diesem Zweig noch nirgends eingebunden.
- Ausholzeit der Fäuste von 0,11/0,11/0,20 auf 0,07/0,07/0,16 s gekürzt, damit der Schlag sofort auf den Klick folgt.
- Offen: Der Schild schützt bisher nur Ballast selbst (Verbündete erst mit Koop). Halten oder Umschalten des Seils ist nicht einstellbar. Startwerte, noch nicht von Menschen ausbalanciert.

## Patch (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Allein spielbar, in Brooklyn und Lichthafen. Regeln in `quelle/patch.js` (alle Zahlen in `PATCH`), Magnetstiefel in `quelle/patchhaft.js`, Tests in `tests/patch.test.mjs`. Einbau `patchspiel.js`, Bild `patchbild.js`, Display-Gesicht `patchgesicht.js`, Modelle `modelle/patch.glb` (neu bauen: `werkzeuge/blender/held_patch.py`). Browserprobe: `node tests/patch_browser.mjs ["modus=frei"]`, mit `BILDER=1` samt Bildern.

- Nach Vorgabe: 225 Leben, 40 Nägel, 12 Schaden, 15 Reparatur, 8 Schuss/s, 1,3 s Nachladen, 6 und 8,5 m/s, 1,6 m Sprung, 150 ms Coyote Time, höchstens zwei Geräte. Volles Leben bringt keine Reparaturpunkte.
- Magnetisch ist jeder feste Kasten aus Stahl (Hochbahn, Stützen, Container). `magnet: true` oder `false` am Kasten geht vor. Die Kamera bleibt waagerecht.
- Zurückgeholte Geräte behalten Restleben und Restzeit. Erst nach der Abklingzeit sind sie wieder voll.
- Eigene Startwerte, noch nicht von Menschen ausbalanciert: Medi 20 s mit 11 Leben/s, Buddy 22 s, Bumper 40 s, Dome 9 s (mit Nägeln bis 13 s) und 260 Schild, Mech 12 s mit 400 Panzerung.
- Für Infinity liegen die Werte der Karten P1 bis P10 als `boni` bereit (`keineBoni()` in `patch.js`). Die Karten stehen in `infinity_helden.js`.
- Neu gestaltet nach Justins Stil-Urteil: Figur mit großem Werkzeugrucksack, Stickern und mattem, bemaltem Lack (54.000 Dreiecke), 15 Gesichter, Buddy (13.000), Medi (9.000), Schrott-Mech mit Taxianzeige und sichtbaren Modulen (69.000), Cockpit mit Monitor und drei Akkus als Restzeit (21.000), Kuppel innen fast durchsichtig.
- Schwarzes Kuppelbild: Der alte Shader konnte eine negative Basis potenzieren, ein ungültiger Bildpunkt macht über das Leuchten das ganze Bild schwarz. Beides ist abgesichert. Das Bild selbst ließ sich im Software-Renderer nicht nachstellen, also auf echter Grafikkarte prüfen.
- **Pausiert seit 30.12.2026** (Justin, zuerst Ori und Chalk). Nach dem Umbau liefen alle Tests und die Browserprobe in Brooklyn, noch nicht Lichthafen und das automatische Spiel.
- Offen: Verbündete heilen und Geräte auf Ballast (erst mit Koop), wählbare leichte Kameraneigung an der Wand, wachsende Bauteile auf dem Rucksack im Bild anderer Spieler, eigene Stimme (bisher zwei Textzeilen zum Mech), Bildrate auf echter Grafikkarte.


## Button (die-erwachten.md, Abschnitt 1)

**Umgesetzter Stand · 30.12.2026.** Allein spielbar in jedem Modus: `?stadt=brooklyn&held=button`. Regeln und alle Zahlen in `quelle/button.js` (`BUTTON`), Tests in `tests/button.test.mjs`. Einbau `buttonspiel.js`, Tatzen, Kugel und Watte `buttonbild.js`, Figur `buttonfigur.js`, Körpersprache `buttonleben.js`, Fell und Stoffe `buttonstoff.js`. Die Form ist modelliert, nicht zusammengesetzt: `python3 werkzeuge/figuren/button.py` schreibt `modelle/button.fig` (30 s, braucht numpy, scipy, scikit-image, fast-simplification; `--grob` zum Probieren), danach `npm run bauen`. Browserprobe: `node tests/button_browser.mjs`, mit `BILDER=1` samt Bildern.

| Konzept | Gebaut |
|---|---|
| Weiche Füllung | 300 Punkte zusätzlich zu 750 Leben, nehmen 60 % jedes Treffers; nach 4 s Ruhe 42 pro Sekunde zurück |
| Tatzenhieb | 55 Schaden, abwechselnd links und rechts, 4,1 m weit |
| Beschützer | halten: alle Schüsse im Umkreis von 3,4 m landen im Bauch, Raketen verpuffen ohne Explosion; halbes Tempo |
| Kugelrunde Sache | 2,2 s lenkbare Kugel von außen gesehen, 13,5 m/s, Treppen hinunter bis 19 m/s, prallt von Wänden ab |
| Zusammenflicken | 2,2 s: 60 % Füllung und 150 Leben; neben einem Sofa ganz voll |
| Knuddler | kleine Gegner packen, 70 Schaden drücken, werfen (reißt andere mit) |
| NIEMAND TUT DIR WEH | 10 s, 4,7 m hoch, 600 Zusatzfüllung, kein Schuss im Umkreis von 8 m kommt durch, Hiebe erschüttern den Boden; lädt durch Schaden, den er macht, einsteckt und abfängt |
| Stufen 75/50/25/0 % | Nähte öffnen sich und glühen, Ohr und linker Arm hängen, Rumpf sackt ein, Watte quillt heraus; unter 50 % schneller (bis +30 %) |
| Hauptmenü | Button und Ballast stehen zusammen im Depot; alle 24 bis 40 s richtet Ballast den Schal |

Umgebung: fünf Sofas als Wattevorrat (eins vor Station 9), leer passt er durch schmale Spalten, Landungen federn und werfen Gegner um, Treppen beschleunigen die Kugel, Hydrantenwasser macht ihn zäher und schwerer.

**Eigene Entscheidungen, Justin hat sie noch nicht beurteilt:** alle Zahlen; Füllung kommt zu den 750 Leben dazu; die englischen Sätze; Wasser wirkt als 25 % weniger Schaden; keine Explosion mehr bei gefangenen Raketen.

**Offen:** mit erhobenen Armen zieht sich der karierte Flicken an der Achsel in die Länge; die drei Wechselwirkungen mit anderen Helden (brauchen Helden-Echos oder Koop); Baumwolle aus kaputten Polstern, Zivilisten umarmen, Verbündete auffangen; sein Platz in der Feuerwache; Infinity-Karte „Button’s Protection“; Stimme; eigenes Gesicht im Funkfenster. Von keinem Menschen gespielt, Klang nicht angehört, Bildrate auf echtem Rechner nicht gemessen, Handy und Controller ungeprüft.

## Gegner: Figuren (30.12.)

**Vorgabe:** [figurendesign.md](figurendesign.md).

**Umgesetzt.** Alle AEGIS-Einheiten, die Hollow und Goliath sind neu modelliert. Der Baukasten liegt in `werkzeuge/figuren/` (Python): Er rechnet Formen, Farbverläufe und Umgebungsverdeckung in Scheitelpunktfarben und schreibt `modelle/figuren.fig` mit drei Detailstufen je Figur. Neu bauen: `python3 werkzeuge/figuren/bauen.py`, danach `npm run bauen`. Haltungen und Bewegungen stehen in `quelle/aegisfigur.js`, das Material in `quelle/figuren.js`.

- **Goliath:** Schulter und Flanke fehlen ab 65 % Leben. Ab 30 % liegt der Reaktor frei, Kabel hängen heraus, die Kolben glühen.
- **Trooper:** drei Seriennummern, dazu Antenne, Lampe oder Tasche.
- **Hollow:** Das Material `riss` ist ein Fenster in die andere Dimension: drei Ebenen aus einer gemeinsamen Textur, die sich mit der Kamera gegeneinander verschieben. Jede Art hat ihre Energiefarbe. Splitter steigen auf, lose Teile folgen Drehungen verspätet. Beim Tod zerfallen die Hollow.
- **Crawler:** läuft seitlich an Wänden und kopfüber an Decken, bevor er springt.
- **Screamer:** Der Schrei verzerrt das Bild ringförmig.

**Abweichung und Offenes.** Die Nahstufe der AEGIS-Einheiten hat 17.000 bis 20.000 Dreiecke und liegt über dem Testbudget (8.000 und 14.000). Sie gilt nur unter 12 m. `modelle.paket` ist auf rund 8 MB gewachsen. Warden misst in den Regeln 2,55 m statt 2,70 m, Engineer 1,75 m statt 1,70 m, Goliath 5,40 m, Screamer 2,05 m. Es fehlen Normal Maps, ausfahrende Halterungen beim Marksman und Energielinien des Commanders. Bildrate auf echten Geräten ist nicht gemessen.

## Zwischensequenzen (doku/zwischensequenzen.md)

**Umgesetzter Stand · 30.12.2026.** Regie `quelle/szenenregie.js` (Kamera, Untertitel, Musik, Überspringen, Wiederherstellen), Zeit und Prüfregeln `quelle/szene.js`, Comicseite `szenencomic.js`, Figuren mit Mimik `szenenfigur.js`, Teile `szenenteile.js`; Tests `tests/szene.test.mjs`.

- The City That Broke (91 s): nur beim allerersten Start, folgt der Musik. Danach wie bisher das kurze Intro.
- Der verweigerte Befehl (38 s): ersetzt in Lockdown die drei Funksprüche vor der Bodega. Das Gebäude ist im ersten Stock aufgerissen und brennt.
- Goliath (17 s): startet in Lockdown, sobald der Spieler die Arena betritt; die ersten 4,6 s behält er die Kontrolle. Nach einer Niederlage nur die letzten 4 s.
- Der gezeichnete Look (`bild.wirkung.zeichnung`) braucht die Nachbearbeitung. Auf der niedrigsten Stufe bleiben Comicrahmen und Schrift, die Konturen und Raster fehlen.
- Offen: Stimmen für die Sätze der neuen Szenen, der letzte Bossangriff auf der persönlichen Comicseite, Szenen 03 bis 05, 07, 08 und die Infinity-Kurzszenen. Bildrate auf echten Geräten nicht gemessen, noch von keinem Menschen angesehen.
## Chalk (Prototyp mit vier Zeichnungen)

**Figur V3 · 30.12.2026.** `modelle/chalk.glb` (nah 60.150, fern 13.232 Dreiecke, 30 Knochen), Bewegung `quelle/chalkleben.js`, lädt aus `helden.paket`, wenn Chalk gebraucht wird; bis dahin steht die alte Figur `chalkfigur.js`. Bauweg: `werkzeuge/blender/held_chalk.py` (Schritte im Kopf der Datei). Im Spiel: Nicken zur Musik, Rucksack federt, Blinzeln, breites Grinsen und Scribbler-Wirbel in der Heldenauswahl, Kampfgrinsen.

Offen an der Figur:
- Zwölf Gesichtsausdrücke sind geformt (`chalk_kopf.MIMIK`), aber nicht in der Datei: Auswahl in `bauen()` erweitern und in `chalkleben.js` ansteuern.
- Ego-Sicht zeigt noch die alten Hände und den alten Scribbler; Druckmesser und Düse reagieren nicht.
- Weitere Bewegungen, Shirt-Gesicht und Rucksack reagieren auf Doodle.
- Dreiecke über dem Budget der Art Bible (Ziel nah 24.000 bis 32.000, fern 3.000 bis 6.000), mehr Detailstufen.
- Gemeinsamer Charaktershader, HUD-Porträt, Feinheiten an Locken, Lippen, Lidern.
- Justins Urteil zum Gesicht (Vergleichsbild 3) steht aus. Bildrate auf echter Grafikkarte nie gemessen.

**Stand · 30.12.2026.** Zweck: herausfinden, ob Zeichnen unter Gefechtsstress Spaß macht. Allein spielbar. Zeichenerkennung `quelle/chalkzeichen.js`, Regeln und alle Zahlen `quelle/chalk.js` (`CHALK`), Einbau `chalkspiel.js`, Bild und Anzeige `chalkbild.js`, Figur `chalkfigur.js` (noch ganz im Code; wird neu gebaut, sobald der Standard an Ori steht). Tests: `tests/chalk.test.mjs`, im Browser `node tests/chalk_browser.mjs` (`BILDER=1` legt Bilder ab), Figurenbild `node werkzeuge/chalkbilder.mjs <ziel.png>`.

- Vier Zeichnungen, je eine Aufgabe: Linie = WALL (Deckung), Kreis = BUBBLE (Schutz), Dreieck = BOUNCE (Bewegung), Stern = POP (Falle). Beliebig viele, solange Farbe da ist (Justin, 30.12.); Tasten dafür gibt es nicht mehr, nur Zeichnen. Beim Malen und bei den ersten zwei Malen steht da, was die Zeichnung bewirkt; ein Kreidekreis zeigt die Reichweite der Falle.
- Scribbler ohne Magazin: jeder Schuss kostet 1,5 Farbe aus demselben Vorrat. Der füllt sich mit 20 statt 12 je Sekunde (eigene Startwerte), 0,45 s nach dem letzten Schuss, 0,8 s nach einer Zeichnung.
- Außerdem: nasse Farbe und Markierung, Farbvorrat, Slide, Radierer, Tag.
- **Zeichnungen als Objekte** (`chalkkunst.js`, Justins Vorgabe vom 30.12.): Ziegelmauer mit Doodle-Gesicht nach Zustand, Seifenblase, gefedertes Trampolin, Sternmonster (Lunte 0,28 s, eigen), durchgehender Pinselstrich beim Slide. Ansehen ohne Spiel: `node werkzeuge/chalkkunst_bilder.mjs <ziel.png> wand|blase|tramp|stern|spur|doodle`.
- **MASTERPIECE** (`doodle.js` Regeln und Zahlen, `doodlebild.js` Bild und Bewegung, `doodlekunst.js` Asphaltzeichnung, Wandgraffiti, Flügel, Schatten, Zeichen; `tests/doodle.test.mjs`; Vorgabe `doku/doodle.md`): Doodle, 5 m, 1.800 Leben, 14 s, Faust 140, Stampfer 100, Auftritt 1,8 s. Q erneut = Ziel zuweisen. Mauer = Schild (+450), Kuppel = Helm (8 s halber Schaden, nur wenn Chalk nicht darin steht), Trampolin = Sprung mit Schockwelle, Stern = Wurf (160), Bauchspirale zieht verstreute Gegner heran, danach Stampfer. Am Ende bleibt an der nächsten freien Wand (bis 22 m) ein Graffiti, das 90 s lang blinzelt und winkt; ohne Wand ein Lächeln auf dem Boden. Zahlen zu Helm, Sog, Schild und Stern sind eigene Startwerte.
- **Doodle offen**: Heilungsfeld (Herzen), Beschleunigungspfeil und Tür fehlen, weil es diese Zeichnungen noch nicht gibt. Studio: `NR=1..4 node werkzeuge/chalkkunst_bilder.mjs <ziel.png> doodle`; im Spiel: `BILDER=1 node tests/chalk_browser.mjs doodlebilder 1..3`. Das HUD zeigt kein Porträt von Chalk, bis seine Figur neu gebaut ist.
- **Hände und Scribbler** (`chalkego.js`): schwappende Farbe in der Dose zeigt den Vorrat, nach 6 s Ruhe ohne Gegner malt er Männchen in die Luft.
- **Gemalte Modelle** liegen in `bemalt/*.glb` (Farbe, Normalen, Rauheit als WebP) und laden erst, wenn Chalk gewählt ist. Der Ordner gehört beim Veröffentlichen neben `heldenstadt.js`. Bauweg: `werkzeuge/blender/skulptur.py` (hohes Netz, leichtes Netz, backen, malen), `chalk_ego.py <teil> +glb` und dann `+zusammen`, `chalk_doodle.py`.
- Testzeile (nur mit `?probe=1`) unter dem Farbbalken: gemalt, erkannt, Zeit je Zeichnung. Verlangsamung beim Zeichnen gibt es absichtlich nicht.
- Erkennung mit künstlich verwackelten Strichen, 500 je Form: bei stärkster Verzerrung Linie, Kreis, Stern 500, Dreieck 466. Mit echten Händen nicht gemessen. Wildes Gekritzel wird meist als Stern gelesen.
- Eigene Startwerte (nicht aus der Vorgabe) sind in `CHALK` mit „eigen“ markiert, vor allem Reichweiten, Schaden beim Tod Markierter und Schaden des Radierers an Schilden.
- Offen: Pfeil, Kreuz, Spirale, Rechteck, Mission „Out of Line“, Heldenkombinationen, Slide an Wänden, Ton anhören, Balance, Bildrate auf echter Grafikkarte, Malen auf einem echten Handy.
## Ori (Justins Konzept vom 30.12.2026, Bild `doku/bilder/helden/ori-konzept.jpg`)

**Zweiter Art-Pass (Justin, 30.12., 13:58 Ortszeit), Stand:** Mantel aus einzeln gesetzten Falzen, Gesicht, Haare, Gürtel, Handschuhe, Hose, Stiefel, Ego-Hände, Stand- und Kampfpose, Kranich Sen, Menüszene.
- Bauweg für andere Figuren (`werkzeuge/blender/`): 1. `ori_leib.py` formt den CC0-Körper über Zielpunkte (Kiefer, Kinn, Brauen, kleine Asymmetrien). 2. `ori_mantel.py`: Klasse `Papier`; jedes Stoffstück ist eine Liste von Eckpunkten und Dreiecken, daraus entstehen ein feines Netz mit weichen Knicken und mit `duenn()` ein leichtes Spielnetz derselben Falze (nie dünne Schalen automatisch ausdünnen, sie zerreißen). 3. `held_back.py` backt fein auf leicht. 4. `ori_malen.py` malt Licht und Material in die Farbtextur; `felder()` kennt je Bildpunkt Faltfeld, Berg- und Talfalte, dadurch bekommen Kanten Licht und Täler Lavendel. 5. `held_skelett.py` setzt Knochen und Gewichte.
- `held_ori_hand.py`: Ego-Hände mit fünf Haltungen; Platten, Nieten, Riemen (rechts) und Stoffbinden (links) sind eigene Teile, Farbe liegt in den Ecken. Ohne eigene Normalen je Haltung, sonst reißt der erste Download das Budget von 15 MB (jetzt 14,9 MB).
- `quelle/orifigur.js`: Standpose, `kampf` (0..1) für die Kampfpose, Füße stehen über die Knöchelhöhe auf dem Boden, `_sen` (sitzt, neigt den Kopf, fliegt bei Tempo neben ihm her, `schreck()` versteckt ihn hinter dem Kragen). `quelle/orifaltung.js`: Ablauf im Menü (Hand, Blatt, Kranich, Runde, Schulter; jeder zweite Durchgang ein anderes Tier).
- Offen: Mantel hat noch mehr kleine Falten als das Konzept, Rücken: ein roter Zacken sticht durch eine helle Bahn und der Übergang an der Taille steht ab, Schritt der Hose wirkt in der Kampfpose wie ein Rock, Hände am Ärmelsaum aus nächster Nähe, Landen/Nachladen/wenig Leben an der Figur, Verwandlung zur Ultimate, `schreck()` wird bisher nur vom Blitz im Menü ausgelöst, Bildrate auf echtem Rechner und Handy ungeprüft, Drache und übrige Fähigkeiten (nur Planung).

**Umgesetzter Stand · 30.12.2026.** Allein spielbar mit allen Fähigkeiten (`?stadt=brooklyn&held=ori` oder Heldenwahl). Regeln und alle Zahlen in `quelle/ori.js` (`ORI`), Einbau `orispiel.js`, Bild `oribild.js`, gefaltete Formen und Stoffe `oripapier.js`. Tests: `tests/ori.test.mjs`, im Browser `node tests/ori_browser.mjs` (`BILDER=1` legt Bilder ab). Figur und Hände: `werkzeuge/blender/held_ori.py`, `held_ori_hand.py`; Körper aus MakeHuman-Daten (CC0), Pfad über `KOERPER_DATEN`.

- Nach Vorgabe: 225 Leben; Klinge 38 Schaden, 4/s, 18 Stück, 1,25 s Nachladen, 110 m/s, Kopf × 1,75; drei Treffer falten vier Sekunden (+15 %); Unfold 20 je Klinge, höchstens 5 Treffer je Ziel, 5 s; Flieger 2,5 s, 16 m/s, 9 s, 25 % Schutz, 65 an gefalteten Zielen; Formen teilen sich 10 s; Kranich 3 × 25 und 4 s Enthüllung, Fuchs 5 s und 80, Schildkröte 400 Schild und 4 s; Fächer 40 oder 70; Drache 6 s, 110/s, 4 m breit, höchstens 550 je Ziel, Schluss 100. Unfold trifft Schildträger von hinten.
- Eigene Startwerte, noch nicht von Menschen ausbalanciert: Klingen stecken 14 s (höchstens 36), angefangene Faltlinien verfallen nach 6 s, Unfold auf gefaltete Ziele +12 und 0,35 s Halt, Schildkrötensplitter 70, Fächer auf Bosse +30, Senbazuru braucht 1.900 Schaden. Rückkehrende Klingen gehen durch Wände. Beim Drachen sind die Hände belegt, laufen geht.
- **Figur neu nach dem Konzeptbild (30.12.2026, Justin 12:00 und Art Bible).** Aus `werkzeuge/blender/held_ori.py`, Schritte `koerper`, `hose`/`hemd`/`mantelgrund`, `mantel`, `kram`, `kopf`, `backen 2048`, `malen`, `bauen` (zusammen rund vier Minuten). 56.000 Dreiecke nah, 13.500 fern, ein Material, 38 Knochen, fünf Mimikformen. Licht, Raster, Schraffur und violette Schatten sind in die Textur gemalt (`ori_malen.py`).
- Bewegung aus dem Code: `orifigur.js` (Atem, Gang, Arme, Blinzeln, Wind in Haar und Mantel), Faltritual der Heldenwahl `orifaltung.js`. Die Figur liegt in `helden.paket` und lädt erst, wenn Ori gewählt wird oder mitspielt.
- An der Figur offen: weitere Gesichtsausdrücke der Art Bible (bisher fünf Formen), Lederspuren an Tasche und Bändern, Bildrate auf echten Rechnern, Handy.
- Formwahl mit Mausrad oder Trackpad: höchstens eine Form je 0,6 s (`ORI.formen.rad`; Justin 30.12.: „viel langsamer“).
- Kamera beim Flug hinter dem Papierflieger, in den Einstellungen auf Ego umstellbar. In engen Lücken bleibt Ori geduckt, bis über ihm Platz ist.
- Zierkraniche um den Drachen: 24 (niedrig) bis 120 (hoch). Treffer und Drache sind auf jeder Stufe gleich.
- `modelle.js` übernimmt jetzt Shape Keys (Handhaltungen). `gefecht.lockt` ist ein allgemeines, bewegliches Scheinziel.
- Offen: Mission „A Thousand Wishes“ mit THE UNFOLDED, Kombinationen mit anderen Helden und Dialoge, Mantel löst sich bei Tempo auf (nur von außen sichtbar), Kampfpose im Menü, eigene Stimme (bisher Textzeilen), Bildrate auf echter Grafikkarte, Balance und Klang.

Schüsse (Justin, 30.12.: „die Schüsse müssen sich krasser anhören“): `klang.wumms(stark, hoch)` liegt unter jeder Heldenwaffe (Knall, Schlag, gesättigtes Bellen, Fahne). Offline gerendert ist Funkes Einzelschuss im Mittel rund 11 dB lauter, die Spitze nur etwa 2 dB. Ungehört.
