# Wegweiser

Je Bereich: womit man anfängt und welches Dokument gilt. Code liegt in `quelle/`, Muster: `x.js` Regeln, `xbild.js` Darstellung, `xspiel.js` Verdrahtung.
Fünf lange Dokumente nur abschnittsweise lesen (Zeilenlisten in `../.claude/rules/`): `sound-und-musik.md`, `helden.md`, `open-world-konzept.md`, `vorgaben/stadtplanung-v3.md`, `vorgaben/character-design-bible.md`.
Justins Wortlaut in `vorgaben/` geht bei Widerspruch vor der Kurzfassung, seine neueste Aussage vor allem (`core/DECISIONS.md`).

## Grundgerüst
| Bereich | Hier anfangen | Gilt |
|---|---|---|
| Start, Modi, Hauptschleife | `quelle/main.js` (sehr groß, erst suchen) | `technical/ARCHITECTURE.md` |
| Bauen, Modellpakete | `bauen.sh`, `werkzeuge/paket.mjs`, `quelle/paket.js`, `quelle/modelle.js` | `technical/ARCHITECTURE.md` |
| Seite, Aussehen der Oberfläche | `index.html`, `stil.css`, `hud.css`, `offen.css` | `ui/UI_DESIGN_SYSTEM.md` |
| Eingabe, Gamepad | `quelle/eingabe.js`, `controller.js` | |
| Leistung, Grafikstufen | `quelle/stufen.js`, `leistung.js`, `leistungsbild.js` | `technical/PERFORMANCE.md` |
| F10, Training | `quelle/entwickler.js`, `training.js` | |
| Koop (einladen, beitreten, Mitspieler) | `quelle/netz.js`, `mitspieler.js`, `koop.js` (Kampfbild), `infinitykoop.js` | `technical/KOOP.md` |

## Helden und Kampf
| Bereich | Hier anfangen | Gilt |
|---|---|---|
| Gemeinsames aller Helden | `quelle/heldenkonfig.js`, `heldenspiel.js`, `heldenwechsel.js`; zurückgelassene Helden und ihre Beschäftigungen: `heldenalltag.js` (Regeln), `heldenszenen.js` (Bild), Gang in `offenleben.js` | `characters/CHARACTER_BIBLE.md` |
| Funke | `quelle/funke.js`, `axt*.js`, `schuss.js` | `characters/funke.md` |
| Ballast | `quelle/ballast.js`, `ballastspiel.js`, `ballastbild.js` | `characters/ballast.md` |
| Ori | `quelle/ori.js`, `orispiel.js`, `oribild.js` | `characters/ori.md` |
| Chalk | `quelle/chalk.js`, `chalkspiel.js`, `chalkbild.js` | `characters/chalk.md`; Graffiti-Motive (T): `quelle/chalkmotive.js` |
| Gefecht, Waffe | `quelle/gefecht.js`, `schuss.js`, `held.js` | `gameplay/GAMEPLAY.md` |
| Gegner | `quelle/aegis.js`, `hollow.js`, `gegnerliste.js`, `aegisfigur.js` | `gameplay/GAMEPLAY.md` |
| Goliath | `quelle/goliath.js` | |
| Verstärkung bei Fahndung: Transporter, Polizeiauto (fahren selbst, nicht auf Verkehrsspuren), Carrier | `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`, Carrier `landung.js` | |
| Fahndung: Wahrnehmung, letzte bekannte Position, Suche; Stufen `Alarm` in `offenwelt.js`, Werte `ALARM` in `offenplan.js` | `quelle/fahndung.js`, `_alarm` in `offenspiel.js` | `vorgaben/open-world-2.md` |
| Stadt bei höchster Fahndung: Rollläden (ab Stufe 4), Bewohner in die Häuser, Line A hält nicht (ab 5), Rückkehr zum Alltag; Werte `STADTALARM` | `quelle/stadtalarm.js`, `stadtalarmbild.js`, `_stadtalarm` in `offenspiel.js`, `_rein` in `volk.js` | `vorgaben/open-world-2.md` |
| Überwachungskameras an den Kreuzungen (Orte, Werte, abschießbar) | `quelle/kameras.js`, `kamerabild.js`, `_kameras` in `offenspiel.js` | `vorgaben/open-world-2.md` |
| Suchdrohnen der Fahndung (Anzahl je Stufe in `ALARM`, Abschütteln, Flug `_jagddrohne` in `gegner.js` mit Nervensystem `fliegenhirn.js`, Neigung in `drohne.js`) | `quelle/jagddrohnen.js`, `_drohnen` in `offenspiel.js` | |
| Fahndung: Kontrollpunkte, Straßensperren, Rollen und Abfangen; Roboter drehen sich bei Verdacht | `quelle/einsatz.js`, `einsatzbild.js`, `_einsatztrupps` in `offenspiel.js` | |
| AEGIS-Trupps der freien Stadt (Wege, Posten, Besetzung) | `quelle/streifen.js`, Gang in `gegner.js` `_ruhen` | |
| Zahlen und Balance | siehe Tabelle im Dokument | `gameplay/BALANCING.md` |
| Schwierigkeit | `quelle/schwierigkeit.js`, `schwierigspiel.js`, `schwierigbild.js` | `schwierigkeit.md` |
| Physik, Zerstörung | `quelle/physik.js`, `physikbild.js`, `bruch.js`, `bruchspiel.js` | `zerstoerung.md`, `gameplay/INTERACTIONS.md` |
| FRACTURE (Infinity) | `quelle/infinity.js`, `infinityspiel.js`, `infinity_bosse.js` | `infinity-fracture.md` |

| First Response (Mission 1): Schritte; Wache, Zurufe, Nachbarin, Ruhe danach | `quelle/erste_first.js`, `erste_wache.js`, Spind und Handlungen `spindbild.js`; Ruhe und letzter Moment (Stadtbildschirm, Graffiti, Kranich) `erste_ruhe.js`; Rettung `rettung.js`, Brand und Ladung davor `unfallbrand.js`, Unfallstelle mit Leuten und Feuerton `unfallszene.js` (Bilder `rettungbild.js`, Jonas' Hände und Bewegungsabläufe `rettunghand.js`, Klopfen `klopfklang.js`) | `vorgaben/mission-1-first-response.md`, Bestand und Pakete `technical/MISSION_1_BESTAND.md` |

## Stadt
| Bereich | Hier anfangen | Gilt |
|---|---|---|
| Open World 2.0: Bestand; World Event Bus (Ereignisse senden und hören) | `doku/technical/OPEN_WORLD_2_BESTAND.md`, `quelle/weltbus.js`, `weltfolgen.js` | `vorgaben/open-world-2.md` |
| Ganze Karte | `quelle/stadtplan.js`, `stadtdaten.js` (feste Häuser und Straßendinge), `brooklyn.js` | `world/WORLD_BIBLE.md` |
| Umland hinter dem Kartenrand (Häuserreihen, Kirchen, Werke, Parks); Manhattan und Brücke | `quelle/umland.js`, `umland()` in `stadtbild.js`, `brooklynkulisse.js` | `art/ART_BIBLE.md` |
| Stege, Brücken, Hofmauern, Terrassen; Umbau zur ikonischen Stadt | `quelle/stadt_form.js` | `world/ikonische-stadt-bestand.md` |
| Kartenrand, Bauzaun, Baustellen | `quelle/stadt_rand.js` | `world/ikonische-stadt-bestand.md` |
| Zweiter Weg auf den Bahnsteig (Mauer, Wartungssteg, Treppe; Wrack in der Mission) | `KLETTER` in `quelle/brooklynoben.js`, `wrack` in `erster_zug.js` | `vorgaben/erste-20-minuten.md` (Abschnitt 12) |
| Block um Station 9 | `quelle/brooklynplan.js`, `brooklynwache.js`, `brooklynhaus.js` | `world/station-9.md` |
| Feuerwache 9 innen (Einrichtung, Licht, Möbelmaße) | `quelle/brooklynwacheinnen.js`, `raumlicht_wache.js`, `brooklynwacheplan.js` | `world/station-9.md` |
| Chalks Hinterhof hinter Noras Kiosk (drei Wege, Mission 2, lose Dinge `HOF_DINGE`) | `quelle/stadt_hof.js`, `stadt_hof_bild.js`, Fluchtweg in `station9spiel.js` `_jagdWeg` | `missions/station9.md` |
| Höfe, Spielplatz, Garagen | `quelle/stadt_heights*.js` (die anderen Viertel: Branch `archiv/grosse-stadt`) | `world/heights.md` |
| Grand Avenue, Ufer | `quelle/stadt_grandavenue.js`, `stadt_ga_*.js`, `stadt_ufer*.js` | `vorgaben/grand-avenue.md`, `vorgaben/brooklyn-alive.md` |
| Kleine Spuren von Menschen (Haltestelle, Türen, Laub) | `quelle/stadt_spuren_plan.js`, `stadt_spuren.js` | |
| Wind, Tiere, bewegte Kleinigkeiten | `quelle/stadt_regung.js`, Bewegungsarten in `brooklynriss.js` | |
| Markisen im Wind (`S.tuch`, Borte `S.saum`); Zug erschüttert Straße, Staub, Tauben am Träger | `bauStoff` in `quelle/brooklynstoff.js`; `quelle/zugbeben.js`, `SITZE` in `stadttauben.js` | |
| Hunde an der Leine, Ratten; Tauben und Raben | `quelle/stadt_vierbeiner.js`, `stadttauben.js` (Nervensystem `fliegenhirn.js`), Anschluss in `unterwegs.js` | |
| Häuser je Viertel A1 bis C3 (Backstein, Fenster, Gesims, Sockel) | `quelle/stadt_viertel.js`, Bauteile `brooklynhaus.js` (`fenster`, `kranz`), `stadthaus.js` | `art/ART_BIBLE.md` |
| Straßenschilder und Straßenmöbel je Viertel (Farbe, Zeichen, Dinge: `VIERTEL`, `MOEBEL`) | `quelle/stadt_viertelzeichen.js` | `art/ART_BIBLE.md` |
| Wahrzeichen je Viertel (A1, A3, B1, B2, B3; die anderen: Kino, Revier, Station 9, Feuerwache) | `quelle/stadt_wahrzeichen.js` | `world/ikonische-stadt-bestand.md` |
| Tierstimmen; Spark und Miso in Feuerwache 9 | `quelle/tierklang.js`, `stadt_wachtiere.js` | |
| Häuser mit Eigenheiten, kleine Geschichten | `quelle/stadt_geschichten.js` | |
| Besondere Stellen (erstarrtes Wasser, Uhr rückwärts) | `quelle/stadt_wunder.js` | |
| Polizeirevier 9th Precinct (Polizei / AEGIS, `?revier=`) | `quelle/stadt_revier.js` (auch die Runden `GAENGE`), `stadt_revier_bild.js`, `stadt_revier_leute.js`, `stadt_revier_leben.js` (Figuren), `stadt_revier_tisch.js` (Einsatztisch; Stand der Stadt über `stadt_revier_lage.js`), `stadt_revier_innen.js` (Einrichtung), `raumlicht_revier.js` (Licht und bemalte Flächen je Raum), `stadt_revier_erzaehlt.js` (was die Räume erzählen), `stadt_revier_fassade.js` (außen und Dach, nur Mittel und Hoch) | `world/ikonische-stadt-bestand.md` |
| Meridian Bank (Halle, Tresor, Konto) | `quelle/stadt_bank.js`, `stadt_bank_bild.js`, `stadt_bank_innen.js` (Einrichtung), `raumlicht_bank.js` (Licht und gemalte Flächen), `stadt_bank_leute.js`; Konto in `handel.js` | `world/ikonische-stadt-bestand.md` |
| Geräusche der kleinen Stadt je Ecke; zwei eigene Klänge je Viertel A1 bis C3 | `quelle/stadt_klang.js`, `stadt_viertelklang.js`, `brooklynklang.js` | |
| Gemaltes Feuer (Brände) | `quelle/feuer.js`, `?feuer=0.7` | |
| Läden Spätschicht, Restwert, Pixel & Pappe | `quelle/stadt_laeden.js`, `stadt_laeden_innen.js` | |
| Bezahlte Aufträge (Lieferung, Kopfgeld) | `quelle/auftraege.js`, `auftragspiel.js` | `gameplay/GAMEPLAY.md` |
| Spontane Straßenereignisse (alle 14 aus Abschnitt 9; `?ereignis=hund` zum Ausprobieren) | `quelle/strasse.js`, `strassespiel.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Smartphone (J): MAPS, DASH, BOUNTY, VAULT, NEST (Wohnungsangebote), NEST HOME (Möbel bestellen) | `quelle/telefonspiel.js`, Aussehen am Ende von `offen.css` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Feuerwehr-Einsätze SECOND ALARM (Funkposten an Station 9) | `quelle/secondalarm.js`, `secondalarmspiel.js`, Ton `secondalarmklang.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Straßenkunst für Geld (Wandbilder, Plakate übermalen) | `quelle/wandkunst.js`, `wandkunstspiel.js` | `gameplay/GAMEPLAY.md` |
| Fotos für die Zeitung (Kamera im Handy) | `quelle/fotos.js`, `fotospiel.js` | `gameplay/GAMEPLAY.md` |
| Lieferdienst DASH | `quelle/dash.js`, `dashspiel.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „The Last Withdrawal“ (bei Moth; `?raub=besuche\|team\|bank\|wahl`) | `quelle/raubzug.js`, `raubzugspiel.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „Heavy Metal“ (AEGIS-Transporter; hängt in `raubzugspiel.js`; `?raub=metall`) | `quelle/schwermetall.js`, `schwermetallspiel.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „Dead Freight“ (Güterzug auf Line A; hängt in `raubzugspiel.js`, Angebot nach Heavy Metal; `?raub=fracht`) | `quelle/gueterzug.js`, `gueterzugspiel.js`, Wagen `gueterbild.js`, Ton `gueterklang.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „The Collector“ (Privatmuseum Ashby; Angebot bei Moth nach Dead Freight, hängt in `raubzugspiel.js`; `?raub=museum`) | `quelle/sammler.js`, `sammlerspiel.js`, Halle und Tür `sammlerbild.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „Blackout“ (Kraftwerk; Angebot bei Moth nach The Collector, hängt in `raubzugspiel.js`; `?raub=strom`) | `quelle/blackout.js`, `blackoutspiel.js`, Halle und Tor `blackoutbild.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „High Society“ (Gala; Angebot bei Moth nach Blackout, hängt in `raubzugspiel.js`; `?raub=gala`) | `quelle/gala.js`, `galaspiel.js`, Saal und Portal `galabild.js`; Gäste `werkzeuge/blender/leute_gala.py` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Raubzug „God Complex“ (HELIOS-Forschungszentrum; Angebot bei Moth nach High Society, hängt in `raubzugspiel.js`; `?raub=god`) | `quelle/godcomplex.js`, `godspiel.js`, Halle und Tür `godbild.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Risswand (vom Riss verschobenes Mauerwerk, das sich aus dem Boden schiebt) | `quelle/risswand.js`, benutzt in `raubzugspiel.js` `_riss`; Klang `quelle/rissklang.js` (hängt an jeder Wand über `offenleben.js`) | `vorgaben/visual-master-overhaul.md` (Abschnitt 14) |
| Unterwelt: Kontakte, DEAD LETTER, Lauf, Tipps (GHOST) | `quelle/unterwelt.js`, `unterweltspiel.js` | `gameplay/GAMEPLAY.md` |
| THE PIT (Kampfarena bei Bishop: Titelkämpfe, Überlebenswellen, 2 gegen 2, Turniere) | `quelle/pit.js`, `pitspiel.js` | `gameplay/GAMEPLAY.md` |
| Ruf bei den Gruppen der Stadt (Taten, Folgen) | `quelle/ansehen.js`, `ansehenspiel.js` | `gameplay/GAMEPLAY.md` |
| Schrott zum Aufsammeln (Orte, Häufigkeit); Preise `ANKAUF` in `waren.js` | `quelle/schrott.js`, `schrottspiel.js` | `vorgaben/wirtschaft-und-lieferdienst.md` |
| Fundstücke reparieren, Auslage bei RESTWERT, Tisch daheim | `quelle/fundbild.js`, Regeln `quelle/geld.js`, Daten `quelle/waren.js` | `gameplay/GAMEPLAY.md` |
| Geld, Kaufen, Verkaufen, Tasche (I) | `quelle/geld.js`, `handel.js`, `waren.js` | `gameplay/GAMEPLAY.md` |
| Wohnungen kaufen und ausbauen (Zimmer, The Canvas = `loft`, Meridian Heights = `penthouse`) | `quelle/wohnung.js`, `wohnungspiel.js`, `wohnung_bild.js`; The Basement und Myrtle Apartment: `daheimspiel.js`, Bilder `keller_bild.js`, `myrtle_bild.js`; Engine House 09: `stadt_enginehouse.js` | `gameplay/GAMEPLAY.md` |
| Wohnungen selbst einrichten (X; Katalog, Stellregeln, Rückgängig) | `quelle/moebel.js` (Daten, Regeln), `einrichten.js` (Steuerung), `moebelbild.js`; Tasten `BAU` in `eingabe.js`; Lampenlicht: `licht` in `moebel.js`, Schleife in `raumlicht.js` | `gameplay/GAMEPLAY.md` |
| Wohnungen renovieren (Arbeiten, Preise, Funde; Wände und Böden malt `raumlicht.js` über `RENO`) | `quelle/renovieren.js`, `renovierbild.js`, Seite in `einrichten.js` | `gameplay/GAMEPLAY.md` |
| Marken, Waren, Preise | `quelle/waren.js` | `world/marken-und-waren.md` |
| Noras Kiosk außen, bewohnte Fenster der Ladenzeile | `quelle/stadt_kiosk.js` | `tasks/TASKS.md` |
| Noras Kiosk innen; Verpackungen als Modelle und Regalfächer; eigenes Raumlicht | `quelle/stadt_kiosk_innen.js`, `warenbild.js`, `raumlicht.js` (weiterer Raum: Eintrag in `RAEUME`) | `tasks/TASKS.md` |
| Café Brick & Bean und Bodega innen (Möbelmaße, Lampen; Licht in `raumlicht.js`) | `quelle/stadt_brooklyn_innen.js`, `stadt_brooklyn_raeume.js` | `tasks/TASKS.md` |
| FORMA innen und Fassade (Licht in `raumlicht.js`), Möbel in `moebel.js` | `quelle/stadt_forma_innen.js` | `tasks/TASKS.md` |
| GREENHOUSE innen und Fassade (Licht in `raumlicht.js`), Pflanzen in `moebel.js`, `moebelbild.js` | `quelle/stadt_greenhouse_innen.js` | `tasks/TASKS.md` |
| VOLT innen und Fassade (Licht in `raumlicht.js`), Elektronik in `moebel.js`, `moebelbild.js` | `quelle/stadt_volt_innen.js` | `tasks/TASKS.md` |
| IRONWORKS innen und Fassade (Licht in `raumlicht.js`), Werkstattmöbel in `moebel.js`, `moebelbild.js` | `quelle/stadt_ironworks_innen.js` | `tasks/TASKS.md` |
| RESTWERT innen (Licht in `raumlicht.js`) | `quelle/stadt_restwert_innen.js` | `tasks/TASKS.md` |
| Plattenstudio hinter Blue Note Records (Einrichtung `studio()`/`kram()`; Licht) | `quelle/brooklynplatten.js`, `raumlicht_studio.js` | `tasks/TASKS.md` |
| U-Bahn Station 9 innen (Möbel und Wandschmuck; Kleinteile, Träger; Boden und Licht im eigenen Shader) | `quelle/brooklynuntending.js`, `stadt_ubahn.js`, `brooklynunten.js` | `tasks/TASKS.md` |
| Leben im Lager unter Station 9 und im Plattenstudio (Bewohner, Ton; Dampf innen `Dunst.brodem`) | `quelle/stadt_unten_leben.js`, `stadt_unten_klang.js` | `tasks/TASKS.md` |
| Werkstatt an der Station Street innen (Einrichtung, Fahrzeuge; Licht) | `quelle/stadt_werkstatt_innen.js`, `raumlicht_werkstatt.js` | `tasks/TASKS.md` |
| Pixel & Pappe innen (Licht in `raumlicht.js`); Sammlerfiguren auch fürs Zuhause: `pixelfiguren.js` | `quelle/stadt_pixel_innen.js` | `tasks/TASKS.md` |
| Autowerkstatt und Kreuzung an der Station Street; Schaufenster und Schild RESTWERT | `quelle/stadt_werkstatt.js`, `stadt_restwert.js` | `tasks/TASKS.md` |
| Wohnung Aydin, Redaktion Daily Pulse | `quelle/stadt_s9raeume.js`, `stadt_s9raeume_innen.js`; Frau Aydins Einrichtung in `stadt_aydin_innen.js`; Redaktion: `stadt_pulse_innen.js`, Licht `raumlicht_pulse.js` | |
| AEGIS-Propaganda (Plakate, Banner, Bildschirme, Durchsagen) | `quelle/stadt_propaganda.js`; Stimme: `werkzeuge/figuren_stimmen.py zeilen aegis` | `world/marken-und-waren.md` |
| Bahn, Gleise | `quelle/stadt_bahn.js`, `hochbahn.js`, `bahn.js` | `technical/GLEISNETZ.md` |
| Verkehr, Fahrzeuge | `quelle/autos.js`, `fahrzeuge.js`; große Karte: `stadtverkehr.js`, Menschen darin `fahrer.js` (Reaktionen), `insassen.js` (Figuren) | |
| Unfallauto (Mission 1) | `quelle/unfallauto.js`, `werkzeuge/fahrzeuge/wrack.py` | |
| Bewohner | `quelle/volk.js`, `volk_wege.js` (Wege, Ziele, Hotspots), `volk_alltag.js` (Charakter, Tagesablauf, Erinnerung), `volk_dinge.js` (Haltung, Gegenstände, Überblenden), `volk_miteinander.js` (Paare, Kinder, Blicke, Stolpern, Schaulustige), `leute.js` (Figuren), `kleidmalerei.js` (gemalte Kleidung je Figur), `lider.js` (Blinzeln), `fernfigur.js` (ferne Fassung auf den schwachen Stufen) | `world/BEWOHNER.md` |
| Bewohner mit KI (Nora, lokaler Dienst) | `quelle/npc/`, `ki/server.mjs` | `../ki/LIESMICH.md` |
| Gemalte Köpfe und Kleidung einzelner Personen (auch Mrs. Alvarez) | `werkzeuge/blender/leute_story.py`, `person_*.py`, `person_spielkopf.py`, `quelle/koepfe.js`, `kleidmalerei.js` | |
| Stadt reagiert auf Helden | `quelle/resonanz.js`, `resonanzspiel.js`, `resonanzplan.js` | `gameplay/INTERACTIONS.md` |
| Blinde Brandwände und Hofmauern (gemalt, ohne Dreiecke): Wand mit `S.brand` bauen | `quelle/brooklynstoff.js` `brandwand`, `brooklynform.js` `_brand` | `art/ART_BIBLE.md` |
| Material, Comic-Shader, Farben | `quelle/comic.js`, `material.js`, `stil.js`, `brooklynstoff.js` (Master Shader, Pinselschicht), `farben.js` (Farbdramaturgie, `?farben=alt`) | `art/ART_BIBLE.md`, ausführlich `artbible.md` |

## Spielablauf, Story, Oberfläche, Ton
| Bereich | Hier anfangen | Gilt |
|---|---|---|
| Offene Welt, Missionen | `quelle/offenplan.js`, `offenwelt.js`, `offenmissionen.js` | `open-world-konzept.md`, `missions/MISSIONS.md` |
| Erste 20 Minuten | `technical/ERSTE_20_BESTAND.md`, `quelle/intro.js` und `introbild.js` (Intro), `quelle/erste_first.js`, `rettung.js`, `rettungbild.js`, `risssequenz.js` (Bilder: `risssequenzbild.js`), `erste_sekunden.js`, `erstes_hollow.js` (erster Gegner), `helios_kommt.js` (HELIOS trifft ein, Trupp kämpft mit, Voss), `nach_dem_riss.js` (Aufstehen, Menschen wiedererkennen, freiwillige Rettungen), `erste_sammelpunkt.js` (zwei Verletzte zur Wache); Dauer: `node werkzeuge/dauer.mjs` | `vorgaben/erste-20-minuten.md` |
| Feuerwache 9 nach Seven Seconds (Abschnitt 18) | `quelle/wache_danach.js`, `wache_danachbild.js` | `vorgaben/erste-20-minuten.md` (Abschnitt 18) |
| Engine 9 (steht in der Wache, fährt in First Response zum Brand) | `quelle/engine9.js`, Weg `engine9weg.js`, Modell `brooklynloeschzug.js` | |
| Stadtleben auf dem Weg zum ersten Einsatz (Rauch, Radlerin, Hund, Kinder, Arbeiter) | `quelle/erste_strasse.js`, Personen aus `nach_dem_riss.js` `vorher` | `vorgaben/erste-20-minuten.md` (Abschnitt 06) |
| Station 9 – Die Kapsel (fünf Missionen) | `quelle/station9.js`, `station9spiel.js`, `station9bild.js` | `missions/station9.md` |
| Stadt erinnert sich an Station 9 | `quelle/stadt_erwacht.js`, `stadt_erwacht_bild.js` | `missions/station9.md` |
| Mission 4 „The Last Job“ (Bahnhof dunkel, Automat, Patch) | `quelle/letzterauftrag.js`, `letzterauftragbild.js` | `story/CAMPAIGN.md` 04 |
| Missionsmaschine (Schritte; Lockdown, Mission 01) | `quelle/kampagne.js`, `lockdown.js`, `mission01.js` | `missions/MISSIONS.md` |
| Story (Kanon seit 1.1.) | `story/STORY_BIBLE.md`, Missionen: `story/CAMPAIGN.md` | `vorgaben/storykanon-fracture.md` |
| Menü, Heldenauswahl (Kulisse je Held in `menuebuehne.js`; Tafelbilder: `werkzeuge/kartenbilder.mjs`) | `quelle/menue.js`, `menuebuehne.js`, `menuebild.js` | `ui/BILDSCHIRME.md` |
| HUD | `quelle/hud*.js`, `hud.css` | `ui/UI_DESIGN_SYSTEM.md`, `hud.md` |
| Geräusche | `quelle/klang.js`, `*klang.js`, `gegneraudio.js` | `sound-und-musik.md` |
| Musik | `quelle/musik.js`, `musikdirektor.js`, `musikdaten.js`, `werkzeuge/musik*.py`; Szenen der ersten 20 Minuten: `erste_musik.js`, Handgeräusche `erste_klang.js`, Schleifen `werkzeuge/musik_first.py` | `sound-und-musik.md` |
| Stimmen, Erzähler | `quelle/stimme.js`, `werkzeuge/stimmen.py` | `erzaehler.md` |
| Figurenstimmen (Qwen); gesprochene Raubzug-Sätze mit `sage(d, Name, …)` | `werkzeuge/figuren_stimmen.py`, `figuren_liste.mjs`, `quelle/raubsprache.js` | `sound-und-musik.md` |

## Werkzeuge und Ablage
| Bereich | Hier anfangen | Gilt |
|---|---|---|
| Blender-Modelle | `werkzeuge/blender/`, `werkzeuge/figuren/`, `modellierung/` | `modelle.md` |
| Fahndungsdrohne | `quelle/drohne.js`, `werkzeuge/blender/fahndungsdrohne.py` | `art/gemalter-stil.md` |
| Neue Heldenköpfe: gemeinsames Grundnetz und ein Rezept je Figur, alle drei im Spiel | `werkzeuge/blender/kopf_funke.py`, `kopf_chalk.py`, `kopf_ori.py`, `kopf_basis.py`; Haar, Bart, Brauen: `kopf_funke_haar.py`, `kopf_chalk_haar.py`, `kopf_ori_haar.py`, `kopf_haar.py`; Haut, Augen, Haarfarbe: `kopf_funke_farbe.py`, `kopf_ori_farbe.py`, `kopf_chalk_farbe.py`, `kopf_malen.py`; ins Spiel: `kopf_funke_spiel.py`, `kopf_chalk_spiel.py`, `kopf_ori_spiel.py`, `kopf_spiel.py`; Fernstufe Funke: `kopf_fern.py`; Figuren mit Knochen: `mitSkelett` in `quelle/modelle.js`; Shader, Blinzeln, Blick: `quelle/heldenkopf.js`; Mimik: `kopf_mimik.py`, `quelle/mimik.js`, ansehen mit `werkzeuge/mimikschau.mjs` | `art/gemalter-stil.md` |
| Gemalter Figurenstil | `werkzeuge/blender/stil_figur.py`, `werkzeuge/blender/funke_grau_farbe.py` | `art/gemalter-stil.md` |
| Tests | `tests/<modul>.test.mjs`, `tests/rauch.mjs` | |
| Webseite | `werkzeuge/website.sh`, `pantheon_hochladen.sh` | `technical/ARCHITECTURE.md`, „Builds und Versionen“ |
| Vorher-Nachher-Bilder und Messwerte der Grafik (60 feste Blicke) | `werkzeuge/grafikpruefung.mjs`, `grafikblicke.json` | `vorgaben/visual-master-overhaul.md` |
| Bilder zur Abnahme von Mission 1 (elf Momente, vier Stufen) | `werkzeuge/abnahme_first.mjs` | |
| Filme | `werkzeuge/szenenfilm.mjs`, `szenenton.mjs`, `drachenfilm.mjs` (Aufruf im Dateikopf) | |
| Aufgaben, Fehler, Verlauf | `tasks/TASKS.md`, `tasks/KNOWN_BUGS.md` | `core/CHANGELOG.md` |
| Stand der Umsetzung | `umsetzung.md` (lang, nur den Abschnitt lesen) | |
Mission 3, Ausbau (`claude/project-thread-ikiehr`; `quelle/lockdown.js`, `ereignisse.js`: Elias am Gitter, Klopfen): gebaut; **Justin hört die neuen Zeilen.** Rest: `story/CAMPAIGN.md`, „M3“.
