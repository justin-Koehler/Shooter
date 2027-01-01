# Aufgaben

Stand 30.12.2026, 17:00 (Berlin). Fassung 5 ist online, die Sperre ist aufgehoben. Pflege: wer eine Aufgabe bearbeitet. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

01.01.: Mission 1, Paket C „Unfall und Feuer“ (Justin; `claude/project-thread-7feqr6`; `quelle/unfallbrand.js`, `unfallauto.js`, `feuer.js`, neu `unfallszene.js`): fertig, Bilder auf vier Stufen angesehen. **Justin prüft von Hand** (Ton ungehört). Offen: HALLO (zwei Zeilen) in Paket I vertonen.

01.01.: Spielanfang erneut am Stück durchgespielt (Justin; `claude/project-thread-d21lk7`; `versetze` in `quelle/main.js`): fertig, [Bericht](../reports/qa/erste-20-minuten.md). Laden unter der Hochbahn behoben. **Justin prüft von Hand.** Offen: Länge, Auftragstexte.

01.01.: Mission 1, Paket F „Ton und Musik“ (Justin; `claude/project-thread-kqnaju`; `quelle/musik*.js`, `erste_musik.js`, neu `erste_klang.js`, `werkzeuge/musik_first.py`, `musik/`): fertig, Musikwechsel im Spiel per Skript geprüft, 1014 Tests grün. **Justin hört sich Musik und Geräusche an** (Hörprobe `sound/mission1-musik-hoerprobe.mp3` im Projektordner). Offen: Klopfgeräusch (Paket D); Foley an den Spind-Ablauf von Paket A anpassen.

01.01.: Mission 1 nach neuer Produktionsvorgabe, Vergleich und Pakete (Justin; `claude/project-thread-3ihrcw`; nur `doku/`): fertig, kein Spielcode. Pakete A bis I in [MISSION_1_BESTAND](../doku/technical/MISSION_1_BESTAND.md).

01.01.: Sammlerstücke bei Pixel & Pappe (Justin, Living Spaces; `claude/project-thread-25pv1a`; `quelle/moebel.js`, `moebelbild.js`, `pixelfiguren.js`, `handel.js`, `einrichten.js`, `stadt_pixel_innen.js`): fertig, aufgestellt in Engine House 09 auf allen vier Stufen angesehen, Kauf an der Theke im Spiel geprüft. **Justin prüft von Hand** (Preise und Auswahl sind Vorschlag). Offen: Aufstellen mit X nicht im Spiel geprüft; Automat nicht spielbar; NEST Home.

01.01.: Laden IRONWORKS (Justin, Living Spaces; `claude/project-thread-z2dvoe`; `quelle/stadt_ironworks_innen.js`, `moebel.js`, `moebelbild.js`, `handel.js`, `raumlicht.js`, `stadt_laeden*.js`, Haus `ironworks` in `stadt_grandavenue.js`): fertig, auf allen vier Stufen angesehen, Gang durch die Tür und Kauf an der Theke im Spiel geprüft. **Justin prüft von Hand** (Preise, Auswahl und Haus sind Vorschlag; der Laden sitzt im Haus der früheren Boulangerie Amélie). Offen: Aufstellen mit X daheim nicht im Spiel geprüft; Werkbank und Waffenständer sind nur Möbel, ohne Funktion; Schmiedeton; Pixel & Pappe, NEST Home.

01.01.: Löschfahrzeug am Spielanfang (`claude/project-thread-hmpbto`; neu `quelle/engine9.js`, `engine9weg.js`; Modell `brooklynloeschzug.js`): fertig, auf allen vier Stufen angesehen. Offen: Martinshorn, drehende Räder, Handspiel.

01.01.: Stadt reagiert auf höchste Fahndung (Justin; `claude/project-thread-k7sphi`; neu `quelle/stadtalarm.js`, `stadtalarmbild.js`; dazu `volk.js`, `hochbahn.js`, `unterwegs.js`, `offenspiel.js`): fertig, auf allen vier Stufen angesehen. Ab welcher Stufe was geschieht, ist unsere Lesart. **Justin prüft von Hand.** Offen: Vertonung der Evakuierungs-Durchsage (Thread „Neue Zeilen vertonen“), Goliath.

01.01.: Stumme Zeilen vertonen (Justin; `claude/project-thread-s13me6`; `werkzeuge/figuren_*`, `werkzeuge/figurenstimmen/`, `stimmen.*`, `STIMMEN_V`): fertig, 20 Zeilen (Sammelpunkt, veränderte Wache, Radio, Durchsagen Stufe 6). **Justin hört sich die Stimmen an** (Hörprobe im Projektordner `sound/`).

01.01.: Fahndungsstufe 6 mit Warden und Überwachungskameras (Justin; `claude/project-thread-v6ophs`; neu `quelle/kameras.js`, `kamerabild.js`; dazu `offenplan.js` ALARM, `offenwelt.js` Alarm, `einsatz.js`, `fahndungswelt.js`, `offenspiel.js`): fertig, auf allen vier Stufen angesehen. Werte in `ALARM` und `KAMERA` sind Vorschlag. **Justin prüft von Hand** (Ton, Bildrate). Offen: Evakuierung und Rollläden, Züge halten nicht, Goliath, vertonte Durchsagen.

01.01.: Niedrig näher ans Dreiecksbudget (Justin; `claude/project-thread-wzowkh`; `quelle/brooklynferne.js`, `stadtbild.js`, `stadt_ga_bild.js`, `brooklynform.js`, eine Zeile in `main.js`): fertig. Am Laden 26.000 bis 39.000 Dreiecke weniger, Median weiter über dem Budget ([PERFORMANCE](../doku/technical/PERFORMANCE.md)). **Justin prüft die Bildrate von Hand.**

01.01.: Raubzüge vertonen (Justin; `claude/project-thread-6o1rxj`; `stimmen.*`, `werkzeuge/figuren_*`, neu `quelle/raubsprache.js`, Aufrufe in den sechs Raubzug-Spielen): fertig. **Justin hört sich die Stimmen an** (acht neue Figurenstimmen sind Vorschlag).

01.01.: Aufgestellte Lampen erhellen die Wohnung (Justin, Living Spaces; `claude/project-thread-55zgbs`; `quelle/moebel.js`, `einrichten.js`, `raumlicht.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Helligkeit). Offen: Lampen werfen keine Schatten; Bildrate auf echter Grafikkarte nicht gemessen.

01.01.: Löschfahrzeug am Spielanfang (`claude/project-thread-hmpbto`; neu `quelle/engine9.js`, `engine9weg.js`; Modell `brooklynloeschzug.js`): fertig, auf allen vier Stufen angesehen. Sirene, Lufthorn und drehende Räder (nur Mittel und Hoch) ergänzt. Offen: Handspiel.

01.01.: Technikladen VOLT (Justin, Living Spaces; `claude/project-thread-naeaql`; `quelle/stadt_volt_innen.js`, `moebel.js`, `moebelbild.js`, `handel.js`, `raumlicht.js`, `stadt_laeden*.js`, Haus `volt` in `stadt_grandavenue.js`, Zimmer darüber in `wohnung.js`): fertig, auf allen vier Stufen angesehen; Kauf an der Theke, Aufstellen mit X in The Basement, Gang durch die Tür und ins Zimmer darüber im Spiel geprüft. **Justin prüft von Hand** (Preise, Auswahl und Haus sind Vorschlag). Offen: Möbellampen beleuchten den Raum nicht; IRONWORKS, Pixel & Pappe, NEST Home.

01.01.: Plattenstudio und U-Bahn Station 9 innen auf Kiosk-Qualität (Justin; `claude/project-thread-wjljgw`; `quelle/stadt_ubahn.js`, `raumlicht_studio.js`, `brooklynunten.js`, `studio()` in `brooklynplatten.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand.** Bewegung, Bewohner und Ton: nächster Eintrag.

01.01.: Plattenstudio und U-Bahn innen beleben (Justin; `claude/project-thread-dg3lym`; `quelle/stadt_unten_leben.js`, `stadt_unten_klang.js`): Dampf, vier Bewohner (nur Hoch und Mittel), acht leise Einzelklänge: fertig. Wer die Leute sind, ist ein Vorschlag. **Justin prüft von Hand** (Ton ungehört).

01.01.: Plattenstudio und U-Bahn Station 9 innen auf Kiosk-Qualität (Justin; `claude/project-thread-wjljgw`; `quelle/stadt_ubahn.js`, `raumlicht_studio.js`, `brooklynunten.js`, `studio()` in `brooklynplatten.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand.** Offen: Bewegung (Dampf, Tropfen, Uhr), Bewohner im Lager, Ton.

01.01.: Erste 20 Minuten, Dauer gerechnet und Abschnitt 08 ergänzt (Justin; `claude/project-thread-do53nb`; neu `quelle/erste_sammelpunkt.js`, `werkzeuge/dauer.mjs`, ein Schritt in `erste_sekunden.js`): zwei Verletzte zur Wache stützen, fertig. [Soll/Ist](../reports/qa/erste-20-minuten-dauer.md). **Justin prüft von Hand.** Offen: sieben neue Zeilen ohne Stimme.

01.01.: Erste 20 Minuten, Zugkampf ausgebaut (Justin; `claude/project-thread-ikkdu9`; `quelle/offenzug.js`, `erster_zug.js`, `fracturezug.js`, `offenbild.js`, Anschlüsse in `infinity_zug.js`, `main.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Kämpfe per Skript beendet, Ton ungehört, Dauer nicht gemessen).
1.1.: Raubzug „God Complex“ (Justin; `claude/project-thread-27siuh`; `quelle/godcomplex.js`, `godspiel.js`, `godbild.js`, Anschlüsse in `raubzugspiel.js`, `galaspiel.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt). Offen: Ton, Balance, Spieldauer, Gamepad.

01.01.: Café und Bodega innen auf Kiosk-Qualität (Justin; `claude/project-thread-tyq1vh`; `quelle/stadt_brooklyn_innen.js`, `stadt_brooklyn_raeume.js`, Einträge in `raumlicht.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand.** Offen: Ton, Bewegliches, Leute hinter den Theken; der Plattenladen ragt ins Café (KNOWN_BUGS).

01.01.: Stadtleben auf dem Weg zum Unfall (Justin, Abschnitt 06; `claude/project-thread-s75go6`; neu `quelle/erste_strasse.js`, kleine Stellen in `erste_first.js`, `nach_dem_riss.js`): fertig, auf allen vier Stufen geladen. **Justin prüft von Hand** (Ton ungehört). Offen: Arbeiter ohne gesprochene Zeilen, Handgruß an der Wache; der Weg dauert weiter nur Sekunden; auf Mittel am Wachtor bis rund 200 Zeichenaufrufe mehr, solange die Leute stehen.

01.01.: Pflanzenladen GREENHOUSE (Justin, Living Spaces; `claude/project-thread-q9muf1`; `quelle/stadt_greenhouse_innen.js`, `moebel.js`, `moebelbild.js`, `handel.js`, `einrichten.js`, `raumlicht.js`, `stadt_laeden*.js`, Haus in `stadt_grandavenue.js`): fertig, auf allen vier Stufen angesehen, Gang durch die Tür und Kauf an der Theke im Spiel geprüft. **Justin prüft von Hand** (Preise und Auswahl sind Vorschlag; der Laden sitzt im Haus des früheren Blumenladens Marigold). Offen: Aufstellen mit X daheim nicht im Spiel geprüft; der Sonnenschirm passt nicht in The Basement; VOLT, IRONWORKS, Pixel & Pappe, NEST Home.

1.1.: Raubzug „High Society“ (Justin; `claude/project-thread-o7ga67`; `quelle/gala.js`, `galaspiel.js`, `galabild.js`, Anschlüsse in `raubzugspiel.js`, `blackoutspiel.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt). Offen: Balance, Spieldauer, Gamepad. Abendkleidung der Gäste fertig (`claude/project-thread-6n0hh8`; `werkzeuge/blender/leute_gala.py`, `modelle/gala.glb`, drei Köpfe in `person_buerger.py`), auf allen vier Stufen angesehen.

01.01.: Stadt regt sich (Justin; `claude/project-thread-kuynej`; `quelle/zugbeben.js`, `stadttauben.js`, `unterwegs.js`, Markisenstoff in `brooklynstoff.js`, `brooklynform.js`, `brooklynhaus.js`, `stadt_kiosk.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand.** Offen: Stärke des Zitterns und Bewegung am echten Rechner.

01.01.: Grafik-Umbau Phase 8, Bewegung und Feinschliff (Justin; `claude/project-thread-q82ke3`; `quelle/stadt_wahrzeichen.js`, `stadt_regung.js`, `stadttauben.js`, eine Zeile in `stadtbild.js`): fertig; Krone des alten Baums aus Blattwerk, runde Raben, Laub mit Umriss, Zeitungen im Wind. **Justin prüft von Hand.** Offen: [Bericht](../reports/qa/grafik-phase8.md).

01.01.: Spielanfang länger, Unfall in First Response (Justin; `claude/project-thread-9v5nuy`; neu `quelle/unfallbrand.js`, `rettung.js`, `rettunghand.js`): Schlauch am Hydranten, Sand auf den Treibstoffbrand, Ladung von der Tür: fertig. **Justin prüft von Hand.** Offen: Anfang bleibt deutlich unter 20 Minuten; je eigener Thread: Stadtleben auf dem Weg zum Unfall (Abschnitt 06), Abschnitte 07 bis 13 einzeln stoppen und füllen.

01.01.: Ori nach Funkes Maßstab (Justin; `claude/project-thread-klfvff`; `werkzeuge/blender/held_ori.py`, `ori_*.py`, `modelle/ori.glb`, `quelle/orifigur.js`, `modelle.js`): fertig. **Justin prüft von Hand.** Nachgebessert: Hüfte, Ärmel, Fernstufe, Mantel-Bauskript; Auswahlbilder von Chalk und Ori neu. Offen: schmale Schlitze seitlich am Mantel.

01.01.: Möbelladen FORMA (Justin, Living Spaces; `claude/project-thread-69ojjm`; `quelle/stadt_forma_innen.js`, `moebel.js`, `moebelbild.js`, `handel.js`, `einrichten.js`, Haus in `stadt_grandavenue.js`): fertig, auf allen vier Stufen angesehen, Kauf und Aufstellen mit X im Spiel geprüft. **Justin prüft von Hand** (Preise und Auswahl sind Vorschlag; FORMA sitzt im Haus der früheren Apotheke). Offen: GREENHOUSE, VOLT, IRONWORKS, Pixel & Pappe, NEST Home.
1.1.: Raubzug „Blackout“ (Justin; `claude/project-thread-ujcx3h`; `quelle/blackout.js`, `blackoutspiel.js`, `blackoutbild.js`, Anschlüsse in `raubzugspiel.js`, `sammlerspiel.js`; zwei Shader-Zeilen in `brooklynstoff.js`, `brooklynzimmer.js`: im Stromausfall sind Fenster dunkel): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Kämpfe und die beiden Fallen nicht selbst gespielt). Offen: Ton, Balance, Spieldauer, Gamepad.

01.01.: Musik der ersten 20 Minuten (Justin; `claude/project-thread-m4uuss`; `quelle/erste_musik.js`, `musikdirektor.js`, `musik/fragil.mp3`, `titel.mp3`, eine Zeile in `offenspiel.js`): fertig. **Justin hört selbst** (Hörprobe `musik/erste-20-minuten-hoerprobe.mp3` in den Projektdateien). Offen: Musik aus Wohnungen und Straßenmusiker.

01.01.: Grafik-Umbau Phase 4, Wahrzeichen je Viertel (Justin; `claude/project-thread-qhr4bo`; neu `quelle/stadt_wahrzeichen.js`, eine Zeile in `stadtteile.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Schlot und Rakete sind Vorschlag; Klettern und Haken an den neuen Dingen nicht probiert).

01.01.: Grafik-Umbau Phase 4, Schilder und Straßenmöbel je Viertel (Justin; `claude/project-thread-kkzjtp`; `quelle/stadt_viertelzeichen.js`, eine Zeile in `stadtteile.js`): fertig; Straßenschilder in Viertelfarbe mit Zeichen, je zwei eigene Möbel, nur Mittel und Hoch, dort fest (Standorte in `ORTE`). **Justin prüft von Hand.** Offen: Klang und Wahrzeichen je Viertel, Zeichenaufrufe auf Mittel und Hoch (+6 bis +16), Bildrate.

01.01.: Grafik-Umbau Phase 4, Klang je Viertel (Justin; `claude/project-thread-fru9a0`; neu `quelle/stadt_viertelklang.js`, eine Zeile in `stadt_klang.js`): fertig, ungehört. **Justin prüft von Hand** (Klang, Hörprobe `sound/viertel-klang.mp3`). Offen: Wahrzeichen je Viertel.
1.1.: Raubzug „The Collector“ (Justin; `claude/project-thread-zzj4ho`; `quelle/sammler.js`, `sammlerspiel.js`, `sammlerbild.js`, Anschlüsse in `raubzugspiel.js`, `gueterzugspiel.js`, `offenspiel.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Kämpfe und Überspringen der Ringe nicht selbst gespielt). Offen: Balance, Spieldauer, Gamepad.

01.01.: Grafik-Umbau Phase 4, Schilder und Straßenmöbel je Viertel (Justin; `claude/project-thread-kkzjtp`; `quelle/stadt_viertelzeichen.js`, eine Zeile in `stadtteile.js`): fertig; Straßenschilder in Viertelfarbe mit Zeichen, je zwei eigene Möbel, nur Mittel und Hoch. **Justin prüft von Hand.** Offen: Klang und Wahrzeichen je Viertel, Zeichenaufrufe auf Mittel und Hoch (+6 bis +16), Bildrate.

31.12.: Chalk, Jacke, Hose und Haltung nach Justins Figurentext (Justin; `claude/project-thread-cxnxr4`; `werkzeuge/blender/chalk_kleid.py`, `chalk_malen.py`, `chalk_ego.py`, `quelle/chalkfigur.js`, `modelle/chalk.glb`): fertig, von Justin freigegeben (1.1.). Offen: Größe 165 cm, Kreide in der Hand im Stand, Kartenbilder der Heldenauswahl zeigen noch die alte Figur.

31.12.: Chalk, Gesicht nach Funkes Maßstab (Justin; `claude/project-thread-y1wsth`; `werkzeuge/blender/chalk_frau_kopf.py`, `chalk_frau_spiel.py`, `modelle/chalk.glb`): im Pull Request. **Justin prüft das Gesicht.** Offen: Jacke, Hose, Farben am Körper, Haltung.

01.01.: Neue Dialoge vertonen (Justin; `claude/project-thread-3xrc91`; `stimmen.*`, `werkzeuge/figuren_*`, Anschlüsse in `introbild.js`, `offenspiel.js`, `offenleben.js`, `schwermetallspiel.js`): fertig. **Justin hört sich die neuen Stimmen an.**

01.01.: The Pit, 2 gegen 2, Turniere und Ton (Justin; `claude/project-thread-rpo3cn`; `quelle/pit.js`, `pitspiel.js`, `unterwelt.js` nur Zähler, `tests/pit.test.mjs`): fertig. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt, Ton nicht gehört). Offen: Nahkampfturnier, Kampf ohne Fähigkeiten, Risseffekte.

01.01.: Erste 20 Minuten am Stück durchspielen und prüfen (Justin; `claude/project-thread-r4chev`; `quelle/offenbild.js` (Lichtsäule), `offenspiel.js`, `handel.js`): fertig. [Mängelliste](../reports/qa/erste-20-minuten.md). **Justin prüft von Hand.** Offen: Auftragstexte sichtbar machen (Justins Entscheidung), Länge. Die Absturzschleife am Zug kam vom Prüfskript.

01.01.: Grand Avenue und Menschen auf Niedrig und Kartoffel gröber (Justin; `claude/project-thread-ohciva`; `quelle/brooklynform.js`, `fernfigur.js`, `leute.js`, `insassen.js`, eine Zeile in `main.js`): fertig. **Justin prüft von Hand.** Offen: beide Stufen weiter über dem Dreiecksbudget ([PERFORMANCE](../doku/technical/PERFORMANCE.md)).

01.01.: Heldenwechsel mit Übergängen (Justin; `claude/project-thread-glvhjd`; `quelle/heldenalltag.js`, `heldenszenen.js`, `heldenwechsel.js`, Anschlüsse in `offenleben.js`, `offenbild.js`, `offenspiel.js`, `offenwelt.js`): fertig. **Justin prüft von Hand.** Offen: Stimmen zu den neuen Sätzen, Beschäftigungen auch am Anfang der Mission ohne offene Stadt.

01.01.: Hintergründe der Heldenauswahl (Justin; `claude/project-thread-6empvy`; `quelle/menuebuehne.js`, `werkzeuge/kartenbilder.mjs`, `zeichen/karten/tafel-*`): fertig. Chalk vor ihrer gemalten Wand, Funken bei Funke, Papierkraniche bei Ori, Auswahltafeln mit den heutigen Figuren. **Justin prüft von Hand.** Offen: Bildrate auf echter Grafikkarte.

01.01.: Erste 20 Minuten, Abschnitt 10 vollendet: Stadtbildschirme, Roboter räumt Trümmer, Trage zu zweit (Justin; `claude/project-thread-t1qxie`; `quelle/helios_kommt.js`, `offenbild.js` Roboter, `rettunghand.js`, ein Schritt in `erste_sekunden.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Ton ungehört). Offen: Aussteigen aus den Wagen.
1.1.: Grafik-Umbau Phase 4, Gehwege (Justin; `claude/project-thread-b8f137`; `quelle/brooklynstoff.js` (`flicken`, `deckel`, `hausfuss`), `werkzeuge/grafikblicke.json`): fertig. **Justin prüft von Hand.** Offen: Bildrate auf echter Grafikkarte, Beschilderung, Möbel und Wahrzeichen je Viertel.
1.1.: Fahndungsdrohnen fliegen mit dem Fliegenhirn (Justin; `claude/project-thread-nsckh5`; `quelle/fliegenhirn.js`, `_jagddrohne` in `gegner.js`, `drohne.js`, `feuer` in `gefecht.js`): fertig. **Justin prüft von Hand.**

01.01.: Leichtere Bäume, Büsche und zerstörbare Dinge auf Niedrig und Kartoffel (Justin; `claude/project-thread-pri4zl`; `quelle/brooklyngruen.js`, `bruchbild.js`, `brooklynferne.js`, `stadtbild.js`, `brooklyn.js`): fertig. **Justin prüft von Hand.** Offen: beide Stufen weiter über dem Dreiecksbudget.

01.01.: Erste 20 Minuten, Abschnitt 10 „HELIOS kommt“ mit CP07 (Justin; `claude/project-thread-ghxx6o`; `quelle/helios_kommt.js`, `erste_sekunden.js` zwischen Station und Zaun): fertig, Zeilen vertont. **Justin prüft von Hand** (Ton ungehört, Klettern auf den Transporter nicht probiert). Offen: Stadtbildschirme, Trümmer räumender Roboter, Aussteigen aus den Wagen, echtes Tragen.

01.01.: Fotos als Einnahme, „The Brooklyn Signal“ (Justin; `claude/project-thread-eeat63`; `quelle/fotos.js`, `fotospiel.js`, Anschlüsse in `telefonspiel.js`, `offenspiel.js`, `offen.css`): fertig. **Justin prüft von Hand.** Offen: Gamepad, Demonstrationen, Korruption und verlassene Orte als Motive, Spieltag statt 45 Sekunden bis zum Bildschirm.

01.01.: Gröbere Häuser auf Niedrig und Kartoffel (Justin; `claude/project-thread-7wr5yv`; `quelle/brooklynferne.js`, `stadtbild.js`, `brooklyn.js`): fertig. **Justin prüft von Hand.** Offen: beide Stufen weiter über dem Dreiecksbudget (Bäume, `bruch_fest`, `b_bewegt`, Menschen).
1.1.: Tauben und Raben mit Fliegenhirn (Justin; `claude/project-thread-303zj2`; `quelle/fliegenhirn.js`, `stadttauben.js`, `unterwegs.js`): fertig. **Justin prüft von Hand.** Offen: Rabenruf, Drohnenflug mit demselben Netz (eigener Thread).

1.1.: Grafik-Umbau Phase 7, Kampfeffekte im Comicstil (Justin; `claude/project-thread-mtrta0`; `quelle/schuss.js` (Funken, Einschläge), `rauch.js`, `knallbild.js`, `flakbild.js`): fertig. **Justin prüft von Hand** (Bewegung nur als Standbild gesehen). Offen: Riss-Ton, Hollow-Riss in Missionen, eigene Effekte von Chalk und Ori.

01.01.: Erste 20 Minuten, Kletterweg zum Zug und Gesten in der Schlussszene (Justin; `claude/project-thread-8890xl`; `quelle/brooklynoben.js`, `brooklynobenbild.js`, `erster_zug.js`, `neues_brooklynbild.js`, Figuren in `erste_grenze.js` und `offenbild.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand.** Offen: Rutschdach.

01.01.: Erste 20 Minuten, Abschnitte 11 bis 13 Zaun, Zug, Schluss (Justin; `claude/project-thread-eu8y07`; `quelle/erste_grenze.js`, `erster_zug.js`, `offenzug.js`, `neues_brooklyn.js`, `neues_brooklynbild.js`, Ende von `erste_sekunden.js`): fertig. **Justin prüft von Hand.** Offen: Musik.

31.12.: Straßenkunst als Einnahme (Justin; `claude/project-thread-oxea5m`; `quelle/wandkunst.js`, `wandkunstspiel.js`, Anschlüsse in `offenspiel.js`, `ansehen.js`, `offen.css`): fertig. **Justin prüft von Hand.** Offen: Gamepad, Fotos (eigener Thread).

31.12.: Kampfarena „The Pit“ (Justin; `claude/project-thread-ieejzu`; `quelle/pit.js`, `pitspiel.js`, Anschlüsse in `unterweltspiel.js`, `unterwelt.js`, `offenspiel.js`): fertig. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt). Offen: Kampf ohne Fähigkeiten, Risseffekte, eigene Champion-Figuren.
1.1.: Raubzug „Dead Freight“ (Justin; `claude/project-thread-emg6nf`; `quelle/gueterzug.js`, `gueterzugspiel.js`, Anschlüsse in `raubzugspiel.js`, `schwermetallspiel.js`): fertig. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt). Offen: eigene Wagenmodelle, Ton, Balance, Spieldauer, Gamepad.

31.12.: Kampfarena „The Pit“ (Justin; `claude/project-thread-ieejzu`; `quelle/pit.js`, `pitspiel.js`, Anschlüsse in `unterweltspiel.js`, `unterwelt.js`, `offenspiel.js`): fertig. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt). Offen: 2 gegen 2 und Turniere, Kampf ohne Fähigkeiten, Risseffekte, eigene Champion-Figuren, Ton.
1.1.: „Dead Freight“: Güterzug im gemalten Stil und Ton (Justin; `claude/project-thread-u3on7n`; `quelle/gueterbild.js`, `gueterklang.js`, `gueterzugspiel.js`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Ton ungehört). Offen: Balance, Spieldauer, Gamepad.
1.1.: Raubzug „Dead Freight“ (Justin; `claude/project-thread-emg6nf`; `quelle/gueterzug.js`, `gueterzugspiel.js`, Anschlüsse in `raubzugspiel.js`, `schwermetallspiel.js`): fertig. **Justin prüft von Hand** (Kämpfe nicht selbst gespielt). Wagenmodelle und Ton: Zeile darüber.

31.12.: Raubzug „Heavy Metal“ (Justin; `claude/project-thread-rszfiv`; `quelle/schwermetall.js`, `schwermetallspiel.js`, Anschlüsse in `raubzugspiel.js`, eine Zeile in `offenspiel.js`): fertig. **Justin prüft von Hand** (Fahren und Kämpfe nicht selbst gespielt). Offen: Vertonung, Spieldauer, Balance auf dem Dach, Gamepad.

01.01.: Erste 20 Minuten, Abschnitt 08 „Nach dem Riss“ (Justin; `claude/project-thread-1k7fjg`; `quelle/nach_dem_riss.js`, `erste_sekunden.js` bis zum Zelt): fertig, Zeilen vertont auch für Abschnitt 09. **Justin prüft von Hand** (Ton ungehört, Aufstehen nur als Kamera und Hand). Offen: Laden öffnet nicht wirklich früher, Wirkung später ist eine Begrüßung; Abschnitt 10 HELIOS.

31.12.: Grafik-Umbau Phase 4, Teil 2: Häuser je Viertel (Justin; `claude/project-thread-k4il58`; `quelle/stadt_viertel.js`, `brooklynhaus.js`, `stadthaus.js`, `stadtbild.js`): fertig in den Vierteln A1, A3, B1, B3, C1. **Justin prüft von Hand.** Offen: Beschilderung, Möbel, Klang und Wahrzeichen je Viertel (Abschnitt 11), Bildrate.

31.12.: Tierlaute, Miso und Spark in Feuerwache 9 (Justin; `claude/project-thread-c99amv`; neu `quelle/tierklang.js`, `quelle/stadt_wachtiere.js`, dazu `stadt_vierbeiner.js`, wenige Zeilen in `unterwegs.js`): fertig. **Justin prüft von Hand** (vor allem den Klang). Offen: Knurren vor dem ersten Riss, Streicheln, Spark beim Einsatzalarm.

31.12.: Grafik-Umbau Phase 7, Riss: Risswände im Bankraub (Justin; `claude/project-thread-encddi`; `quelle/risswand.js`, `_riss` in `raubzugspiel.js`): fertig. **Justin prüft von Hand** (Bewegung nur als Standbild gesehen). Offen: Riss-Ton, Hollow-Riss in Missionen (`offenbild.js`), Kampfeffekte.

31.12.: Ferne Bewohner auf Niedrig und Kartoffel vereinfacht (Justin; `claude/project-thread-ivlvbu`; `quelle/fernfigur.js`, `volk.js`, `leute.js`, eine Zeile in `main.js`): fertig. **Justin prüft von Hand.** Offen: Fahrer in den Autos, grobe Häuser für die Nähe.

31.12.: Grafik-Umbau Phase 4: Brandwände, Hofmauern, Fahrbahn, Möbelgruppen (Justin; `claude/project-thread-iih4sj`; `quelle/brooklynstoff.js` (`brandwand`), `brooklynform.js` (`S.brand`), `brooklynhaus.js`, `stadthaus.js`, `stadt_form.js`, `stadtbild.js`, `stadt_leben.js` (`MEHR`), `stadt_werkstatt.js`): fertig. **Justin prüft von Hand.** Offen: Sockel, Gesimse und Fensterformen je Viertel (Abschnitte 5, 6, 11), Gehwege, Bildrate auf echter Grafikkarte.

31.12.: Mrs. Alvarez mit eigenem Kopf und eigener Kleidung (Justin, erste 20 Minuten; `claude/project-thread-2o5w8s`; `werkzeuge/blender/leute_story.py`, `person_buerger.py`): fertig. **Justin prüft von Hand.**

31.12.: Raubzug „The Last Withdrawal“ (Justin; `claude/project-thread-d0rn09`; `quelle/raubzug.js`, `raubzugspiel.js`, Anschlüsse in `offenspiel.js`, `unterweltspiel.js`): fertig. **Justin prüft von Hand.** Offen: Ton für den Riss, Spieldauer (deutlich unter den gewünschten 20 bis 30 Minuten), die Storymission nach „Publish“.

31.12.: Erste 20 Minuten, Handgruß von Jonas und ältere Nachbarin (Justin; `claude/project-thread-1s97l0`; `quelle/erste_wache.js`, `rettunghand.js`): fertig. **Justin prüft von Hand.**

31.12.: Erste 20 Minuten, Greifen und Stützen bei der Rettung (Justin; `claude/project-thread-1s97l0`; `quelle/rettunghand.js`, `rettungbild.js`, `rettung.js`, eine Zeile in `main.js`): fertig. **Justin prüft von Hand.** Offen: Kameraannäherung.

31.12.: Zufällig roter Feuer-Test behoben (Pflege; `claude/project-thread-jqwuen`; `tests/feuer.test.mjs`): der Test zählte das Partikelbudget nie neu, der Rauch blieb in etwa 1 von 10 Läufen aus. Spiel unverändert. Fertig.

31.12.: Erste 20 Minuten, Greifen und Stützen bei der Rettung (Justin; `claude/project-thread-1s97l0`; `quelle/rettunghand.js`, `rettungbild.js`, `rettung.js`, eine Zeile in `main.js`): fertig. **Justin prüft von Hand.** Offen: Jonas' Handgruß, ältere Nachbarin, Kameraannäherung.

31.12.: Feuerwehr-Einsätze SECOND ALARM (Justin; `claude/project-thread-j91xwe`; `quelle/secondalarm.js`, `secondalarmspiel.js`, Anschlüsse in `offenspiel.js`, `ansehen.js`, `strassespiel.js`, `unterweltspiel.js`): fertig. **Justin prüft von Hand.** Offen: vier weitere Einsatzarten, Rabatt durch Gerettete, Ton am Einsatzort.

31.12.: Hunde und Ratten in der Stadt (Justin; `claude/project-thread-7opme6`; `quelle/stadt_vierbeiner.js`, Anschluss in `unterwegs.js`): fertig. **Justin prüft von Hand.** Nicht geprüft: Bildrate auf echtem Rechner. Offen: Bellen und Quieken (Ton), Hunde Miso/Spark der Wache.

31.12.: Erste 20 Minuten, Abschnitt 09 „Das erste Hollow“ mit CP06 (Justin; `claude/project-thread-fkfx9e`; `quelle/erstes_hollow.js`, `erste_sekunden.js`, `hollow.js`): fertig. **Justin prüft von Hand.** Offen: Stimmen für vier neue Zeilen; Abschnitte 08 und 10 bis 13 als eigene Aufträge ([Bestand](../doku/technical/ERSTE_20_BESTAND.md)).

31.12.: Leistung auf Mittel, Niedrig, Kartoffel (Justin; `claude/project-thread-lebyyk`; `quelle/brooklynferne.js`, `stadtbild.js`, `brooklynferndaecher.js`, `stadt_regung.js`): fertig, Mittel im Dreiecksbudget. Offen: Niedrig und Kartoffel darüber ([PERFORMANCE](../doku/technical/PERFORMANCE.md)); nächster Schritt einteilige Fernfigur für Bewohner.

31.12.: Erste 20 Minuten, Sieben Sekunden vollendet (Justin; `claude/project-thread-t7k6v8`; `quelle/risssequenz*.js`, `hochbahn.js`, `stimme.js`, `schuss.js`): Zug steht und entgleist, Schaufenster-Spiegelung, Blick auf die Hand, fünf Stimmen: fertig. **Justin prüft von Hand** (Ton ungehört). Offen: Musik, Spiegelbild bewegt den Mund, Fenster zeigen andere Innenräume.

31.12.: Unterwelt mit Kontakten und Aufträgen (Justin; `claude/project-thread-84amc6`; `quelle/unterwelt.js`, `unterweltspiel.js`, Anschlüsse in `offenspiel.js`, `telefonspiel.js`, `ansehen.js`): fertig. **Justin prüft von Hand.** Offen: eigene Figuren für die sieben, Rooks Fahrzeuge, THE PIT, Fahrzeugrennen, Gründe statt Kisten an den Ecken.

31.12.: Funke, Jackenschnitt (Justin; `claude/project-thread-j0orwc`; `werkzeuge/blender/funke_koerper.py`, `funke_geraet.py`, `modelle/helden.glb`): in main (PR 221). Materialien und Gebrauchsspuren (dazu `funke_malen.py`, `funke_hand.py`): im Pull Request. Gewehr als Rettungswerkzeug (`waffe.py`, `schuss.js`): im Pull Request. Axt mit 09 und Halterung unverändert.

31.12.: Dunst in der Ferne (Justin; `claude/project-thread-v0ncji`; `quelle/bild.js` Block „four depths“, Dunstzeile in `fernStoff` (`brooklynferndaecher.js`), goldene Stunde in `himmel.js`): fertig. **Justin prüft von Hand.** Offen: Niedrig und Kartoffel ändern sich nur leicht.

31.12.: Grafik-Umbau Phase 6, Skyline, Vegetation, Fahrzeuge (Justin; `claude/project-thread-mnjhk2`; `quelle/umland.js`, `gras.js`, `brooklynkulisse.js`, `fahrzeuge.js` (nur Farb-Shader), `fernStoff` in `brooklynferndaecher.js`, `umland()` in `stadtbild.js`, `laubStoff`): fertig. **Justin prüft von Hand.** Offen: Bildrate auf echter Grafikkarte, Straßenmöbel-Gruppen (Phase 4).

31.12.: Smartphone mit MAPS, DASH, BOUNTY, VAULT (Justin; `claude/project-thread-eqkxtp`; `quelle/telefonspiel.js`, Anschlüsse in `offenspiel.js`, `geld.js`, `eingabe.js`, `offen.css`): fertig. **Justin prüft von Hand.** Offen: NEST (eigener Thread), Gamepad, weitere Apps mit ihren Systemen.

31.12.: Ruf bei den Gruppen der Stadt (Justin; `claude/project-thread-ifkvvo`; `quelle/ansehen.js`, `ansehenspiel.js`, Anschlüsse in `offenspiel.js`, `handel.js`, `weltfolgen.js`): fertig. **Justin prüft von Hand.** Offen: Kontakte der Unterwelt, Rissforscher als Figuren, Kleidung und Gebäudezugang nach Ruf.

01.01.: Polizeirevier, Fassade und Dach (Justin; `claude/project-thread-10rzm4`; `quelle/stadt_revier_fassade.js`, `stadt_revier_bild.js`, eine Zeile in `stadtbild.js`): Pfeiler, Gitter, Rollos, Giebel mit Uhr, Aushang, Schild, Dachausbau; nur Mittel und Hoch. **Justin prüft von Hand.** Offen: Bürger meiden das Haus; Sabotage und Einsatzpläne; Dreiecke am Revier auf Mittel knapp über Budget (schon vorher).

01.01.: Polizeirevier, Leben und Einsatztisch (Justin; `claude/project-thread-zep1ro`; `quelle/stadt_revier_leben.js`, `stadt_revier_tisch.js`, `stadt_revier_lage.js`, eine Zeile in `offenspiel.js`): Runden, Gesten, Bürger am Tresen, Roboter treten bei Fahndung an, Karte auf dem Tisch. Namen der Vermissten außer Hana sind Vorschlag. **Justin prüft von Hand.** Offen: Fassade und Dach (R3); Bürger meiden das Haus; Sabotage und Einsatzpläne (Justins Abschnitt 5).

31.12.: Polizeirevier innen Teil 2, Räume erzählen (Justin; `claude/project-thread-hsh54x`; `quelle/stadt_revier_erzaehlt.js`, `stadt_revier_innen.js`): Zellen, Verhör, Büros, Serverraum, Chefzimmer. Geschichten sind Vorschlag. **Justin prüft von Hand.** Offen: Fassade und Dach (R3); Leben, Zustände und Einsatztisch (R4).

31.12.: Polizeirevier innen auf Kiosk-Qualität, Teil 1 (Justin; `claude/project-thread-pym2im`; `quelle/raumlicht_revier.js`, `stadt_revier_innen.js`, `stadt_revier_bild.js`): eigenes Licht und bemalte Flächen in acht Räumen, Vermisstenwand und Wartebereich im Empfang, Bildschirme mit Inhalt. **Justin prüft von Hand.** Offen als eigene Threads: Fassade und Dach (R3); Leben, Zustände und Einsatztisch (R4).

31.12.: Funke, Jackenschnitt (Justin; `claude/project-thread-j0orwc`; `werkzeuge/blender/funke_koerper.py`, `funke_geraet.py`, `modelle/helden.glb`): in main (PR 221). Materialien und Gebrauchsspuren (dazu `funke_malen.py`, `funke_hand.py`): im Pull Request. Als Nächstes Gewehr und Axt.

31.12.: Meridian Bank innen auf Kiosk-Qualität (Justin; `claude/project-thread-qyw9nk`; `quelle/stadt_bank_innen.js`, `raumlicht_bank.js`, `stadt_bank*.js`, Eintrag in `raumlicht.js`): fertig. **Justin prüft von Hand.** Offen: Ton, bewegte Kunden und Angestellte; Überfälle (eigener Thread).

31.12.: Grafik-Umbau Phase 3, lebendige Stadt: Gruppen, Blicke, Stolpern, Weltzustände (Justin; `claude/project-thread-1c17za`; `quelle/volk_miteinander.js`, `volk.js`, `volk_dinge.js`, `volk_wege.js`, `unterwegs.js`): fertig. **Justin prüft von Hand.** Offen: Tiere (Hunde mit Besitzern, Ratten; eigener Thread, braucht Modelle), Story-Zustände mit Speichern (Riss, HELIOS-Kontrolle), helle Gesichter in der Sonne.

31.12.: Spontane Straßenereignisse, erste Handvoll (Justin; `claude/project-thread-7skqjv`; `quelle/strasse.js`, `strassespiel.js`): fertig. **Justin prüft von Hand.** Die übrigen zehn: Eintrag darunter.

31.12.: Spontane Straßenereignisse, die übrigen zehn (Justin; `claude/project-thread-4juxs8`; `quelle/strasse.js`, `strassespiel.js`, `einTier` in `stadt_vierbeiner.js`, `vonAegis` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Ton (Musiker, Fuchs, Hund), Tragen und Handhaltung, Balance der Beträge.

31.12.: Grafik-Umbau Phase 3, Bewohner-Aussehen (Justin; `claude/project-thread-r50g72`; `quelle/leute.js`, `koepfe.js`, `volk_dinge.js`, Anschluss in `volk.js`, `werkzeuge/blender/person_buerger.py`, `modelle/koepfe.glb`): Schritt 1 „Köpfe und Haltung“ fertig: sechs gemalte Köpfe für die Straße, Ellbogen, sieben Grundhaltungen. **Justin prüft von Hand.** Offen: Kleidung (Kragen, Falten, Nähte), Blinzeln, Gehen und Übergänge, helle Gesichter in der Sonne (Shader, Phase 2).

31.12.: Grafik-Umbau Phase 3, Schritt 2 „Kleidung, Blinzeln, weiche Bewegungen“ (Justin; `claude/project-thread-c5ta6f`; `quelle/leute.js`, `lider.js`, `koepfe.js`, `volk.js`, `volk_dinge.js`, `werkzeuge/blender/leute*.py`, `modelle/leute.glb`, `story.glb`): fertig zur Prüfung. **Justin prüft von Hand** (Bewegung nur als Standbild und Regeltest geprüft). Offen: deutlichere Kleidung (Kragen, Falten, Verschleiß) braucht Texturen oder mehr als die 1 MB für `leute.glb`; Gruppen, Blicke, Stolpern; helle Gesichter in der Sonne (Shader).

31.12.: Werkstatt an der Station Street innen auf Kiosk-Niveau (Justin; `claude/project-thread-bx06cj`; `quelle/stadt_werkstatt_innen.js`, `raumlicht_werkstatt.js`, `stadt_werkstatt.js`, `stadt_heightsgarage.js`): Auto auf der Zweisäulenbühne, Motorrad, Werkzeugwagen, beschriftete Schubladen, ausgebaute Teile, Öl, eigenes Licht: fertig. **Justin prüft von Hand.** Offen: Mechaniker in Bewegung, Ventilator, Geräusche.

31.12.: Daily-Pulse-Redaktion innen auf Kiosk-Qualität (Justin; `claude/project-thread-eb6jjy`; `quelle/stadt_pulse_innen.js`, `raumlicht_pulse.js`): Maras Schreibtisch, Ermittlungswand, Empfang, Schreibtische, Kaffeeecke, Besprechungstisch, Archiv, Foto- und Aufnahmeecke, Dachleiter, eigenes Licht. **Justin prüft von Hand.** Offen: Ermittlungswand als Story-Journal, wechselnde Zeitung (eigene Threads); Bewohner an den Plätzen, Ton.

31.12.: Lieferdienst DASH (Justin; `claude/project-thread-7skqjv`; `quelle/dash.js`, `dashspiel.js`, kleine Anschlüsse in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: AEGIS-Sperre und Riss auf der Strecke, Fahrrad, Smartphone-App.

31.12.: Pixel & Pappe innen auf Kiosk-Niveau (Justin; `claude/project-thread-1v8uue`; `quelle/stadt_pixel_innen.js`, `raumlicht.js`, `stadt_laeden*.js`): Schritt 1 „der Raum“ (Comicregale mit sieben Ausgaben, Sammlervitrine, Spieltisch mit zwei Bewohnern, drei Automaten, eigenes Licht), **Justin prüft von Hand.** Offen: Automaten und Tischspiel spielbar (eigene Threads), Glockenton und Arcade-Klang, Besitzer schaut beim Eintreten hoch, Heldenfiguren erst nach Bekanntheit, Schaufenster wechselt.

31.12.: Funke neu, Schritt 1: Anatomie, Gesicht, Haare (Justin; `claude/project-thread-burztc`; `werkzeuge/blender/funke_*.py`, `helden_funke.py`, `modelle/helden.glb`): im Pull Request. **Justin prüft das Gesicht.** Offen: Gewehrhitze, Pose.

31.12.: Frau Aydins Wohnung auf Kiosk-Niveau (Justin; `claude/project-thread-l72i41`; `quelle/stadt_aydin_innen.js`, `stadt_s9raeume*.js`, Eintrag in `raumlicht.js`): Wohnzimmer, Wohnküche mit zweitem Gedeck, eigenes Licht. **Justin prüft von Hand.** Offen: Ticken und Raumklang, Sitzen/Tee/Alben, Frau Aydins Tätigkeiten.

31.12.: Grafik-Umbau Phase 1, Teil 1: Referenzbilder und Messwerkzeug (Justin, [Wortlaut](../doku/vorgaben/visual-master-overhaul.md); `claude/project-thread-cd5vda`; `werkzeuge/grafikpruefung.mjs`, `grafikblicke.json`, `quelle/referenz.js`, eine Zeile in `main.js`): fertig. Teil 2 fertig (Felder für große Netze, Karussell; `brooklynferne.js`, `stadtbild.js`, `karussell.js`). Offen: Niedrig und Kartoffel bleiben weit über den Dreiecksbudgets (gröbere Häuserfassungen, zerstörbare Dinge, Verkehr).

31.12.: Grafik-Umbau Phase 2: Master Shader, Farben, Licht, Schatten (Justin; `claude/project-thread-86yfm1`; `quelle/farben.js`, `comic.js`, `brooklynstoff.js`, `bild.js`, `sparshader.js`, `bodenfeld.js`, `brooklynlicht.js`, `himmel.js`): fertig, `?farben=alt` zeigt den alten Stand. **Justin prüft von Hand.** Offen: Licht, das den Blick führt, gemalte Verdeckung unter Dachgesimsen (Phase 4), Bildrate auf echter Grafikkarte.

31.12.: Feuerwache 9 innen auf Kiosk-Qualität, Zustand vor der Katastrophe (Justin; `claude/project-thread-tj3lvp`; `quelle/brooklynwacheinnen.js`, `brooklynwacheplan.js`, `raumlicht_wache.js`): fertig. **Justin prüft von Hand.** Offen: Kollegen, bewegte Dinge, Ton, Zustand nach der Katastrophe.

31.12.: RESTWERT innen auf Kiosk-Niveau (Justin; `claude/project-thread-bc8nf4`; `quelle/stadt_restwert_innen.js`, `raumlicht.js`, `stadt_laeden.js`): Schritt 1 „der Raum“ fertig, **Justin prüft von Hand.** Offen als Schritt 2: verbotenen Schrank untersuchen, drehende Ventilatoren, Nachrichten auf den Fernsehern, Radio am Riss, wechselnde Fundstücke, Abdecken bei AEGIS-Kontrolle, Besitzer bei der Arbeit.

31.12.: Funke neu, Schritt 1: Anatomie, Gesicht, Haare (Justin; `claude/project-thread-burztc`; `werkzeuge/blender/funke_*.py`, `helden_funke.py`, `modelle/helden.glb`): im Pull Request. **Justin prüft das Gesicht.** Offen: neuer Jackenschnitt, Materialien, Gewehrhitze, Pose.

31.12.: Aufträge zum Geldverdienen (Justin; `claude/project-thread-d9uwi8`; `quelle/auftraege.js`, `auftragspiel.js`, Anschlüsse in `handel.js`, `offenspiel.js`): Lieferung für Nora, Kopfgeld bei RESTWERT, fertig. **Justin prüft von Hand.** Offen: Werttransport, Schrott sammeln als Auftrag, mehr Ziele.

01.01.: Schrott sammeln und bei RESTWERT verkaufen (Justin; `claude/project-thread-5k07j6`; `quelle/schrott.js`, `schrottspiel.js`, Anschlüsse in `handel.js`, `geld.js`, `waren.js`, `offenspiel.js`): fertig, **Justin prüft von Hand.** Reparieren, ausstellen und Auslage: nächste Zeile.

01.01.: Fundstücke reparieren, ausstellen, wechselnde Auslage bei RESTWERT (Justin; `claude/project-thread-38sx30`; `quelle/fundbild.js`, `geld.js`, `waren.js`, `handel.js`, `wohnungspiel.js`, `daheimspiel.js`, `schrottspiel.js`, `stadt_restwert_innen.js`): im Pull Request, **Justin prüft von Hand.** Offen: Zerlegen in Teile.

31.12.: Noras Kiosk innen, Schritt 1 „der Raum“ (Justin; `claude/project-thread-e5iv8q`; `quelle/stadt_kiosk_innen.js`, `warenbild.js`, `raumlicht.js`): Verpackungen mit Form und Marke, Regalfächer, eigenes Licht, Möbel, Kasse, Katze, Pinnwand. **Justin prüft von Hand.** Offen (Schritt 2, nach dem Ereignissystem): Noras Tätigkeiten, Kunden, Weltzustände, wechselnde Pinnwand; Nora selbst hat nachts noch wenig Licht.

31.12.: Begehbare Meridian Bank mit Konto (Justin; `claude/project-thread-mmthwk`; `quelle/stadt_bank*.js`, Anschlüsse in `handel.js`, `brooklyn.js`, `brooklynstoff.js`, `brooklynplan.js`, `brooklynhof*.js`): fertig. Offen: Justins Urteil; Überfälle (eigener Thread, `setzeTresor`, `BANK.alarm`).

31.12.: Wohnungen, erster Teil: Zimmer in The Heights kaufen, betreten, einrichten (Justin; `claude/project-thread-qsd74b`; `quelle/wohnung*.js`, Anschlüsse in `offenspiel.js`, `handel.js`, `stadt_grandavenue.js`, `stadt_ga_innen.js`): fertig. **Justin prüft von Hand.** Offen: Loft, Penthouse, Trophäenwand, Kleiderschrank, Werkbank, echte Aussicht.

31.12.: Wohnungen, zweiter Teil: Loft, Penthouse, Trophäenregal, Werkbank (Justin; `claude/project-thread-qsd74b`; zusätzlich `brooklynplan.js`, `brooklynhaus.js`): fertig. **Justin prüft von Hand.** Offen: Kleiderschrank, Heldenwechsel, Tageszeit, Fernseher, freie Möbel.

31.12.: Living Spaces Phase 1, The Basement: Besichtigung, Kauf, dauerhafter Besitz (Justin; `claude/project-thread-ougvtr`; `quelle/keller*.js`, `wohnung*.js`, Anschlüsse in `brooklyn*.js`, `stadtbild.js`, `raumlicht.js`): fertig. **Justin prüft von Hand.** Offen: Myrtle Apartment, Engine House 09, Einordnung von Zimmer, Loft, Penthouse, Outfits, NEST.

31.12.: AEGIS-Propaganda in der Stadt (Justin; `claude/project-thread-aualx6`; `quelle/stadt_propaganda.js`): Plakate, Laternenbanner, zwei Bildschirme an der Kreuzung, fünf Durchsagen; vor dem Riss nur freundliche Heimschutz-Werbung. Sprüche und Orte sind Vorschlag. **Justin prüft von Hand.** Offen: Chalk übermalt Plakate (eigener Schritt).

31.12.: Verstärkung bei Fahndung fährt oder fliegt an, niemand erscheint mehr aus dem Nichts (Justin; `claude/project-thread-nngjzl`; `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Kanone und Zerstörbarkeit des Transporters (dieser Thread); Fahrzeuge in Missionen und Arenen.

31.12.: Verstärkung bei Fahndung fährt oder fliegt an, niemand erscheint mehr aus dem Nichts (Justin; `claude/project-thread-nngjzl`; `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Kanone, Zerstörbarkeit und angreifende Streifen-Transporter dazu (`quelle/anfahrtbild.js`); Werte in `ANFAHRT` sind Vorschlag. Offen: Fahrzeuge in Missionen und Arenen.

31.12.: Geldsystem mit Kaufen und Verkaufen (Justin; `claude/project-thread-1b3qgg`; `quelle/geld.js`, `handel.js`, Anschlüsse in `offenspiel.js`, `station9spiel.js`, `npc/nora.js`): fertig. Offen: Spielprobe und Justins Details; Kleidung und Figuren haben noch keine sichtbare Wirkung.

31.12.: AEGIS laufen statt zu schweben, fünf Trupps auf Streife oder Posten (Justin; `claude/project-thread-9lww5u`; `quelle/streifen.js`, `_ruhen` in `gegner.js`, `_streifen` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Ankunft per Transporter und Carrier, Fahndung (eigener Thread).

31.12.: Missionszeichen und Rennabschluss (Justin; `claude/project-thread-jxzb4d`; `quelle/offenzeichen.js`, `offenbild.js`, `offenspiel.js`, `offenwelt.js`): Zeichen mit Art, Name und Taste in der Welt, Tafel im Ziel mit Zeit, Bestzeit, Medaille. Offen: Spielprobe von Hand; Medaillengrenzen (`medaille`, Vorschlag).

31.12.: Open World 2.0 Phase 4c, Kontrollpunkte (Stufe 4), Straßensperren (Stufe 5), Rollen mit Abfangen, Roboter schauen bei Verdacht zum Spieler (Justin; `claude/project-thread-qeh16z`; `quelle/einsatz.js`, `_einsatztrupps` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Warden (Stufe 6), Kameras, Ton, Bildrate.

31.12.: Open World 2.0 Phase 4b, abschießbare Suchdrohnen (Justin; `claude/project-thread-dsm6gz`; `quelle/jagddrohnen.js`, `_jagddrohne` in `gegner.js`, `_drohnen` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Trupp-Zusammenspiel und Sperren (4c), Bildrate.

31.12.: Open World 2.0 Phase 4a, Fahndung: Sichtfeld, letzte bekannte Position, Suche, Verdacht ohne Waffen (Justin; `claude/project-thread-pc9k4b`; `quelle/fahndung.js`, `Alarm`, `_alarm` in `offenspiel.js`): fertig. Offen: Drohnen (4b), Trupp-Zusammenspiel (4c).

31.12.: Open World 2.0 Phase 1, Bestandsaufnahme (Justin; `claude/project-thread-6jo0br`; `doku/technical/OPEN_WORLD_2_BESTAND.md`, `doku/vorgaben/open-world-2.md`): fertig, zwei kleine Fehler behoben. Nächstes: Phase 2 World Event Bus.

31.12.: Open World 2.0 Phase 2, World Event Bus (Justin; `claude/project-thread-4c9zst`; `quelle/weltbus.js`, `weltfolgen.js`): fertig. Offen: Zeugen mit Phase 3; Fahndungsstufen mit Phase 4.

31.12.: Erste 20 Minuten, P2.1 First Response (Justin; `claude/project-thread-5f11n2`; `quelle/erste_first.js`, `erste_wache.js`, Stimmen): fertig. Offen: Stadtleben auf dem Weg.

31.12.: Erste 20 Minuten, P2.4 Checkpoints CP01 bis CP05 (Justin; `claude/project-thread-e6tf21`; `quelle/erste_first.js`, `erste_sekunden.js`, `rettung.js`, `rettungbild.js`, `kampagne.js`, `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: CP06 bis CP11, fünf Weltzustände.

31.12.: Erste 20 Minuten, Intro (Abschnitt 05; Justin; `claude/project-thread-fhtdrs`; `quelle/intro.js`, `introbild.js`, kleine Stellen in `offenspiel.js`, `brooklynwacheinnen.js`): fertig. Offen: Stimmen für die fünf Zeilen.

31.12.: Erste 20 Minuten, P2.2 Rettung (Justin; `claude/project-thread-ta6vc0`; `quelle/rettung.js`, `rettungbild.js`, `unfallauto.js`, Haken in `offenspiel.js` und `main.js`): fertig. Tür in vier Axthieben, Lastübergabe mit zweimal Klopfen, Daniel stützen. **Justin prüft von Hand.** Offen: Schritt „Bring the driver back to the station“ in `erste_first.js` ist jetzt überholt (P2.1); Greif- und Stützanimation, Kameraannäherung; Daniel dauerhaft in der Welt (P2.4).

31.12.: Erste 20 Minuten, P2.0 Gerüst und Start (Justin; `claude/project-thread-f9x0kn`; `quelle/offenmissionen.js`, `offenspiel.js`, `erste_first.js`, `erste_sekunden.js`, `rettung.js`, `risssequenz.js`): fertig. New Game beginnt `first` in der Wache. Nächstes: P2.1 bis P2.3 gleichzeitig.

31.12.: Erste 20 Minuten, P2.3 Sieben Sekunden (Justin; `claude/project-thread-cxyz47`; `quelle/risssequenz*.js`, Anschlüsse in `main.js`, `himmel.js`, `offenspiel.js`): fertig, mit einfachen Mitteln. **Justin prüft von Hand** (Ton, Wirkung). Offen: Spiegelung im Schaufenster, entgleisender Zug, Blick auf die Hand, mehrere Stimmen.

31.12.: Erste 20 Minuten, Phase 1 Bestandsanalyse (Justin; `claude/project-thread-gtlynt`; nur `doku/`, `tasks/`): fertig. Nächstes: P2.0 aus [ERSTE_20_BESTAND](../doku/technical/ERSTE_20_BESTAND.md).

31.12.: Open World 2.0 Phase 3, Bewohner-Alltag (Justin; `claude/project-thread-jkkygn`; `quelle/volk*.js`, Anschluss in `unterwegs.js`): Handlungen, Charaktere, Erinnerung, Zeugen fertig. **Justin prüft von Hand.** Offen: Verkehr und weitere Smart Objects (Automaten, Haltestellen, Basketball), Wohnungen und Namen je Person, Erinnerung speichern.

31.12.: Living Spaces Phase 1, Myrtle Apartment: Besichtigung, Kauf, Bewohnen, begehbare Feuerleiter (Justin; `claude/project-thread-4raiu8`; `quelle/myrtle_bild.js`, `daheimspiel.js`, `wohnung*.js`, Haus 'myrtle' in `stadtdaten.js`, Eintrag in `raumlicht.js`): fertig. **Justin prüft von Hand.** Offen: Engine House 09, Einrichtungsmodus, Outfits, NEST.

31.12.: Living Spaces Phase 1, Engine House 09: Besichtigung, Kauf, Bewohnen auf zwei Etagen und Dach (Justin; `claude/project-thread-m8z7b7`; `quelle/stadt_enginehouse.js`, `wohnung*.js`, `daheimspiel.js`, `raumlicht.js`, `stadtteile.js`): fertig. **Justin prüft von Hand.** Offen: Renovierung, Einrichtungsmodus, Mitbewohner, Fahrzeuge in der Halle, Funkes Fotos, Straßenbaum vor den Toren.

01.01.: Living Spaces Phase 2, Einrichtungsmodus (Justin; `claude/project-thread-5nit1b`; `quelle/moebel*.js`, `einrichten.js`, Anschlüsse in `eingabe.js`, `geld.js`, `wohnungspiel.js`, `offenspiel.js`): Möbel kaufen, stellen, drehen, Farbe, Lager, Rückgängig in Basement, Myrtle, Engine House. **Justin prüft von Hand.** Offen: Möbelläden, Wandfarben und Böden, Renovierung, eingebaute Möbel verschieben, Gamepad.

31.12.: Grafik-Umbau Phase 3, Schritt 3 „Gemalte Kleidung“ (Justin; `claude/project-thread-5d84y9`; `quelle/kleidmalerei.js`, `quelle/leute.js`, eine Zeile in `main.js`): fertig. **Justin prüft von Hand.** Offen: Gruppen, Blicke, Stolpern, Tiere (eigener Thread); helle Gesichter in der Sonne (Shader).
1.1.: Riss-Klang für die Risswände (Justin; `claude/project-thread-mc0l7j`; `quelle/rissklang.js`, `risswand.js`, Anschluss in `offenleben.js`): fertig, ungehört. **Justin prüft von Hand** (Klang). Offen: Klang für Hollow-Riss und Dimensionsriss.

01.01.: Living Spaces Phase 2, Renovierung (Justin; `claude/project-thread-blruni`; `quelle/renovieren.js`, `renovierbild.js`, Anschlüsse in `einrichten.js`, `wohnungspiel.js`, `daheimspiel.js`, `raumlicht.js`, `geld.js`, `stadt_enginehouse.js`): Renovieren in Basement, Myrtle (Balkon) und Engine House über X. **Justin prüft von Hand.** Offen: Möbelläden, Wandfarbe wählen, Geheimraum (Mission).

01.01.: SECOND ALARM, restliche Einsätze (Justin; `claude/project-thread-czk6g9`; `quelle/secondalarm*.js`, `handel.js`): fertig (HELIOS, Stromleitung, Hund, Rabatt, Ton). **Justin prüft von Hand** (vor allem den Klang). Offen: Rissfeuer nur mit der Story; Küchenbrand liegt auf der Fahrbahn.

01.01.: Küchenbrand ins Haus (Justin; `claude/project-thread-zor381`; `quelle/secondalarm*.js`): fertig, der Einsatz läuft jetzt am Backsteinhaus westlich der Willow Street, Flammen in zwei Fenstern. **Justin prüft von Hand.** Auch der Stadt-Einsatz „Apartment Fire“ (`offenplan.js`) brennt jetzt im Nachbarhaus.

01.01.: Living Spaces Phase 2, erster Möbelladen (Justin; `claude/project-thread-u3c11i`; `quelle/moebel*.js`, `handel.js`, `geld.js`, `einrichten.js`, `stadt_restwert_innen.js`, `stadt_laeden.js`): RESTWERT verkauft gebrauchte Möbel, fertig. **Justin prüft von Hand.** Offen, je eigener Thread: die übrigen Läden (FORMA, GREENHOUSE, VOLT, IRONWORKS, Pixel & Pappe, NEST Home).

01.01.: Küchenbrand ins Haus (Justin; `claude/project-thread-zor381`; `quelle/secondalarm*.js`): fertig, der Einsatz läuft jetzt am Backsteinhaus westlich der Willow Street, Flammen in zwei Fenstern. **Justin prüft von Hand.** Offen: der ältere Stadt-Einsatz „Apartment Fire“ (`offenplan.js`) steht noch auf der Fahrbahn.

01.01.: Erste 20 Minuten, mehr Erlebnis am Zaun (Abschnitt 11, Justin; `claude/project-thread-pjc8am`; `quelle/erste_grenze.js`, Stimmen `walter`, `ruth`): fertig, auf allen vier Stufen angesehen. **Justin prüft von Hand** (Ton ungehört, Weg nicht am Stück gelaufen).

01.01.: NEST und NEST Home (Justin, Living Spaces; `claude/project-thread-jav4gy`; `quelle/telefonspiel.js`, `moebel.js`, `moebelbild.js`, `wohnung.js`): fertig; zwei Smartphone-Apps (Wohnungsangebote, Möbel bestellen), zehn neue Möbel, auf allen vier Stufen angesehen, Bestellung im Spiel geprüft. **Justin prüft von Hand** (Preise, Auswahl, Quadratmeter). Offen: Aufstellen der neuen Stücke mit X nicht von Hand geprüft; Fotos der Innenräume in NEST; Makler und Besichtigung.
