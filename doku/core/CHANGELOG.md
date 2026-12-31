# Changelog

Webseiten-Fassungen mit Commit. Darunter die größeren Änderungen in main, die noch nicht online sind. Einzelheiten: [umsetzung.md](../umsetzung.md) und die Pull Requests.

## In main, noch nicht online

- **Station 9 – Die Kapsel** (Justin, 31.12.): neue Geschichte mit fünf Missionen in der offenen Stadt, im Menü unter „Station 9“, mit eigenem Spielstand ([Stand und Lücken](../missions/station9.md)).
- **Die Stadt bewegt sich** (Justin, 31.12., Etappe 2 von 5): ein gemeinsamer Wind (fallende und über den Boden wehende Blätter, Fahnen, Wäsche, Lichterkette, Markisen), eine noch schwingende Schaukel, Lüfter, tropfende Klimageräte, ein dampfender Gully, flackernde Fenster, Kino-Lauflichter; Vogelschwarm, Möwen am Steg, eine Katze, die den Platz wechselt, ein Eichhörnchen im Park. `quelle/stadt_regung.js`
- **Spuren von Menschen in der kleinen Stadt** (Justin, 31.12., Etappe 1 von 5): Bushaltestelle, halb offenes Werkstatttor, Pflanzen und eigene Haustüren, Vorhänge, Blumenkästen und Wäsche, Kino-Schaukästen, Kreide, Picknick, Bojen, ein Luftballon, eine verblasste Wandwerbung, Laub an den Bordsteinen; weniger Fässer, ungleichmäßige Baumreihen. Vor Station 9 kommt nichts Neues dazu. `quelle/stadt_spuren*.js`
- **Die Stadt ist klein** (Justin, 31.12.): nur noch der Ausschnitt um Station 9 (etwa 285 × 250 m), Häuser und Straßendinge liegen fest in `quelle/stadtdaten.js` und sehen bei jedem Start gleich aus. Alle anderen Viertel samt Zufallsstadt, Ground-Zero-Anomalie, Bahnfahrt und den Nebeneinsätzen Schule und Schwerelos sind raus; übrige Ereignisse liegen jetzt im Ausschnitt, die Hochbahn hält nur an Station 9. Dahinter stehen Häuserreihen als Kulisse (die waren vorher durch einen Fehler nie zu sehen). Großer Stand: Branch `archiv/grosse-stadt`.
- **Funkes neues Gesicht im gemalten Stil** (Justin, 31.12.: „Ja genauso gefällt mir das Gesicht“): neuer Kopf mit Haarmassen und Schnurrbart, im Menü, auf den Endbildschirmen und auf der Station ohne Helm und Maske (das Plakat der Heldenauswahl zeigt noch den alten Funke); im Kampf trägt er beides wie bisher. Ablauf für weitere Figuren: `doku/art/gemalter-stil.md`
- **Gemaltes Feuer** (Justin, 31.12., Stilvorgabe Abschnitte 10 bis 12): Flammen als geformte Körper, Glut, Funken, Asche, Rauchsäule, Flimmern und flackerndes Licht, Stärke stufenlos von 0 bis 1 (`quelle/feuer.js`). Er brennt am Unfallauto und folgt dessen Zustand (Löschen geht stufenlos aus); Probe mit `?feuer=0.7`.
- **Die Stadt reagiert auch auf Funke** (Justin, 31.12.): zehn Reaktionen, darunter Wasserstoß am Hydranten, Lichtgruß von Engine 9 und Streifenwagen, dampfende Pfützen, beschlagende Scheiben, geneigte Kerzenflammen und glühende Fußspuren. Ohne Taste, Meldung oder Wirkung (`resonanzfunke.js`)
- **Die Stadt reagiert von selbst auf Chalk und Ori** (Justin, 30.12., 21:13 und 22:00): zwölf lebendige Zeichnungen für Chalk (Zebrastreifen hüpfen, Katze läuft an der Wand mit, Kreide-Dino, Schnurrbart auf Plakaten, …), elf Faltungen für Ori (Boot in der Pfütze, Fuchs aus dem Plakat, Küken, Blätterschwarm, …). Alle 9 bis 16 Sekunden höchstens eine, nie im Kampf, ohne Taste, Meldung oder Wirkung; an der Wand der Vermissten wird die Zeichnung still und farblos (`resonanz*.js`, `resonanz=0` schaltet ab)
- **Neues Unfallauto in „First Response“** (Justin, 31.12., Abschnitt 7): die rote Limousine gegen eine Laterne gefahren, gemalt, mit Innenraum, Umgebungsteilen und sechs Schadenszuständen an einem Objekt; die Fahrertür öffnet getrennt. Lädt erst bei Bedarf. Feuer, Rauch, Rettung und Personen sind eigene Aufgaben.
- **Drei begehbare Läden** (Justin, 31.12.): Kiosk „Spätschicht“, Werkstattladen „Restwert“ und „Pixel & Pappe“ an der Grand Avenue (statt Waschsalon, Radladen und zugemauertem Comicladen), je mit Einrichtung, Schaufenster und Verkäufer. Verkauft wird noch nichts. Nebenbei: Der Pizzaofen ragt nicht mehr durch die Wand ins Nachbarhaus.
- **Funkes Fähigkeiten ergänzt** (Justin, 31.12.): Rechtsklick ist der Backblast statt Zielen (Druckstoß, wirft Schüsse zurück, Rückstoß als Sprung); zweiter Abpraller ab 75 % Hitze; perfektes Nachladen (Fadenkreuz türkis, nochmal R); E zündet die Flasche, sie prallt ab, rollt, haftet; Breach mit Sprungabbruch, Spur und Druckwelle ab 75 %; Bodenschlag rundum; Flamme unter dem Fadenkreuz. Zahlen: `quelle/funke.js`.
- **Menschen auf der Straße** (Justin, 31.12.): Bewohner auf Station 9, Fulton, Grand Avenue und Uferstreifen, mit [F] ansprechbar, sie fliehen und kommen zurück; Tauben; Gegner arbeiten zusammen; die Fahndungsstufe steht auf Stadtbildschirmen statt im HUD-Balken. Zahlen in `quelle/volk.js`.
- **HUD entfernt** (Justin, 31.12.: „alles löschen und nur das anzeigen, was wir gesagt haben“): Leisten, Waffen- und Fähigkeitsfelder, Banner, Bossleiste, Balken über Gegnern, Minikarte und Kompass sind samt Code weg. Werte zeigen die Figuren.
- **Zwischensequenzen entfernt** (Justin): kein Vorspann, kein Startfilm, keine Szenen und Kamerafahrten mehr; Missionen beginnen direkt im Spiel, die Sätze daraus kommen als Funk. Mit den Szenen sind auch die zerstörte Fassade und der Hauseinsturz in Mission 01 weg.
- **Altes Spiel entfernt** (Justin, 31.12.): Lighthaven-Kampagne samt alter Stadt und Stahllegion, die alten Helden (Volta, Granit, Haken, Frost, Kurbel, Schatten), der Wellen-Modus „Plaza Waves“, Comic-Seite und Sammelregal, Fertigkeitenbaum und Missionssterne sind weg. Brooklyn, Infinity, Koop und Zerstörung bleiben; im Koop behält der Gast seinen Helden, beide brauchen den neuen Stand. Modelle 68 → 35 MB.
- **Chalk: Radierer nur noch für saubere Löcher** (Justin, 31.12.): Keine Nische, nichts hoch oben in der Wand und nichts in den Hang hinein, sonst „No way through here“ ohne Abklingzeit. Geht ein Loch zu, während er darin steht, landet er nie in einer Wand.
- **Chalk: Ball, Hand und Stern** (Justin, 31.12.): Der Ball trifft härter und schubst Gegner beim Überrollen und Platzen weg, große weniger weit. Die Hand hält den Stern sichtbar zwischen den Fingern und wirft ihn, wohin Chalk zielt; ohne Hand landet er nur knapp vor ihm. Weiten in `quelle/chalk.js`.
- **Straße vor Station 9 aufgeräumt** (Justin, 31.12.): Bus, umgekippter Lieferwagen, umgestürzter Baum, Asphaltplatte, Gerüst, Baustelle, geteiltes Auto und zwei Parkwagen sind weg; weniger Dampf, Laub, fliegende Blätter, Notkabel, Tüten und Fahrräder
- **Patch, Ballast und Button ausgeblendet** (Justin, 31.12.): spielbar und sichtbar sind Funke, Chalk und Ori; alte Spielstände und `?held=`-Links fallen auf Funke zurück. Der Code bleibt, die Liste `ARCHIV` in `quelle/heldenkonfig.js` holt sie zurück.
- **Drei Schwierigkeitsgrade** (Justin, 20:04): STORY, HERO, GODSLAYER in allen Modi; RECRUIT und LEGEND sind weg, alte Einstellungen werden übernommen. Werte an die stärkeren Helden angepasst (eigen): HERO-Gegner spielen klüger, GODSLAYER schickt mehr Gegner mit kürzeren Pausen. CUSTOM regelt jetzt auch die Ultimates von Chalk und Button.
- **Sen greift an** (Justin, 21:25, ausdrückliche Ausnahme von der Ori-Regel): Kommt ein Gegner nahe, stürzt sich der rote Kranich von Oris Schulter auf ihn, pickt einmal zu und fliegt zurück. Er lädt den Drachen nicht und bleibt sitzen, solange Ori fliegt oder der Drache da ist. Zahlen in `ORI.sen` (eigen).
- **Schaden sieht man am Gegner selbst** (für die Anzeige ohne Lebensbalken): ab 70 % Leben Risse, ab 40 % fehlende und verrutschte Platten, Ruß und Funken, unter 20 % Glut, flackerndes Visier, feiner Rauch und ein nachgezogenes Bein; Hollow bekommen violette Risse. Nur Bild, Werte und Trefferzonen unverändert (`aegisfigur.js`, `figuren.js`; Prüfung `tests/schaden_browser.mjs`)
- **Oris Drache wird sichtbar gefaltet** (Justin: „man soll mehr die schritte dazu sehen“): Falten und Erscheinen dauern 0,8 s länger, die sechs Sekunden Kampfzeit beginnen erst danach (`ORI.drache.vorlauf`). Sens Angriff fliegt jetzt die neue Sen selbst; auch in der Heldenauswahl faltet Ori die neue Sen
- **Ori** (Justin): Sen fliegt gemächlich am Bildrand um ihn herum, manchmal kurz aus dem Blick, und landet zwischendurch neben dem Ärmel; bei Q entsteht der Drache in sieben einzeln einrastenden Falzen mit Goldlinie und Knick, gleiche Dauer; die neue Sen sitzt auch auf der Schulter der Figur. Für einen Sen-Angriff: `sen.fliegZu(weltpunkt, dauer)`
- **Oris Anzeige, Runde 2** (Justin: „Die Bildschirmmitte gehört dem Gegner“): Blattstapel unter einer Ledermanschette links, der Flieger faltet sich während der Abklingzeit, bemaltes Wunschpapier für E, Sen neu und ruhig mit Blattgold statt Schachbrett und einem einmaligen Drachenmoment, Faltanleitung auf faltbaren Gegnern, goldene Mittellinie auf steckenden Klingen, „Inspect“ setzt Sen auf die Fingerspitze. Nichts pulsiert mehr; Regeln und Werte unverändert
- **Button viel stärker** (Justin, 23:03): doppeltes Leben und doppelte Füllung, Tatzen, Umarmung, Landung und Ultimate machen mehr als doppelt so viel Schaden (`button.js`, `heldenkonfig.js`; Zahlen eigene Werte)
- **Oris Drache macht rund dreimal so viel Schaden** (Justin, 23:04, ausdrückliche Ausnahme von der Ori-Regel, sonst nichts an Ori geändert; `ORI.drache`)
- **Träger und ihre Drohnen in HELIOS-Weiß** (Justin): weiße Platten mit dunklen Fugen, dunkle Mechanik, rote Sensoren, wenig Orange, „HELIOS RELIEF“ an der Flanke; auch die Roboter am Haken und die Scout-Drohne (`flotte.js`, `landungsbild.js`)
- **Funkes Anzeige an Gewehr und Ärmel** (Justin): große Zahlen im Gewehrdisplay = Munition, glühendes Metall = Hitze, Klappen = R, sechs Keramikzellen = Hitze bis zum Flammenwerfer (läuft er, sind alle weiß und der Balken im Display zeigt den Rest), Reserveflasche mit Druckmesser = E, zwei gelbe Ärmelstreifen = Breach (Shift); das HUD unten rechts entfällt, Dauerfunken, Flackern und Dampf außerhalb des Ablassens sind weg (`funkeanzeige.js`)
- **Funke neu** (Justin, 17:18, 18:25, 18:26 und 18:41): Ultimate ist der Flammenwerfer und geht bei 100 % Hitze von selbst an; Shift ist der Breach, kurz und geradeaus, rammt Gegner und bricht durch dünne Mauern; Zündfunke: Brennende explodieren beim Axtschlag und stecken Nachbarn an; Axthaltung, Axtwurf und gehaltener Schmelzschlag sind weg (`funke.js`, `funkebreach.js`)
- Löcher von Chalk und Funke führen nie durch eine Randmauer der Karte; Patchs Kurzschluss trifft nicht mehr durch Wände
- **Trefferfeedback** (Justin, 21:02): jede Trefferart sieht anders aus und klingt anders: Panzerung (Metallfunken), kritisch (goldene Striche), Schild (Wabenwelle), Panzerbruch (abspringende Platten), Eliminierung (Stern in der Heldenfarbe), Kombo (Tempolinien und steigende Töne) (`trefferbild.js`, `KOMBO` in `gefuehl.js`)
- **Patchs Anzeige an der Figur** (Justin): durchsichtiges Nagelmagazin und Klappgeschütze am Nagler, auf dem linken Unterarm drei Steckplätze, goldener Mech-Knopf unter der Klappe, Heilerstation und Gesicht, am Handschuh der Magnet; im Mech zeigen die Akkus die Restzeit und das Rundinstrument die Panzerung (`patchanzeige.js`)
- **Patch neu** (Justin, 16:55, 18:00 und 18:41): nur noch Geschütz (E, bis zu drei) und Heildrohne (Rechtsklick), beide haften bzw. fliegen überall, Kurzschluss-Strahl zwischen zwei Geschützen, läuft auf jeder Wand und Decke; Kuppel, Sprungfeld, Schraubenschlüssel und Zurückholen sind weg (`patch.js`, `patchspiel.js`, `patchhaft.js`)
- **Ballasts Anzeige an den Unterarmen** (Justin): großer Tachometer links = Geschwindigkeit, vier Stahlplatten darunter = Rüstung, Bremsscheibe rechts = E, Bahnsignal mit kurzem Horn = Ultimate; das HUD unten rechts entfällt, F öffnet eine Klappe mit Familienfoto, Arme neu gemalt mit violetten Schatten (`ballastanzeige.js`, `ballastfigur.js`)
- Mission 02: die Tochter sitzt verriegelt auf dem vordersten Wagen und wird mit der Axt befreit; der Helfer-Roboter am Zelt schießt zuerst; das Ende zeigt PANTHEON über Brooklyn. Mission 03 beginnt mit Voss, der sich erklärt. Fehler behoben: das Abkoppeln des Wagens brach im Missions-Zugkampf ab. Neue Heldengeschichten in doku/story/heldengeschichten.md.
- Mission 02: Kampf auf der fahrenden Hochbahn (aus FRACTURE) nach dem Umschwung, um die Tochter der Frau zu holen (Justin, 18:04)
- Mission 02: AEGIS kommt zuerst als HELIOS Relief (blaue Augen, Zelt, gemeinsames Tragen), sperrt dann ab und schießt erst nach dem Umschwung (Justin, 18:22)
- **Chalk hält die Dose wie ein Sprayer** (Justin, 30.12.): Finger um das Gehäuse, Daumen dagegen, Zeigefinger auf dem Sprühkopf, in der Ich-Sicht und an der Figur (`chalk_ego.py`); Doodle als Graffiti nur noch ein Mal in der Welt, kleiner und matter, beim Rufen löst es sich auf (`doodlekunst.js`)
- **Chalk nach Justins Test** (30.12., 22:32 bis 22:41): die gemalte Hand bleibt mehr als doppelt so lange und hält Gegner länger; Roboter in ihrer Nähe greifen sie an und können sie zerschlagen; doppelt so viel Farbe je Dose; Sprühen reicht fast doppelt so weit; Hand, Bombe, Ball, Wand und Sprühen stärker (`chalk.js`, `chalkspiel.js`); Farbe auf Boden und Wänden neu: nasse Graffiti-Pfützen mit Tuscherand (`chalkfarbe.js`)
- **Funke neu** (Justin, 17:18, 18:25, 18:26 und 18:41): Ultimate ist der Flammenwerfer und geht bei 100 % Hitze von selbst an; Shift ist der Breach, kurz und geradeaus, rammt Gegner und bricht durch dünne Mauern; Zündfunke: Brennende explodieren beim Axtschlag und stecken Nachbarn an; Axthaltung, Axtwurf, gehaltener Schmelzschlag und Glutzellen sind weg (`funke.js`, `funkebreach.js`)
- Ton: Kaffee, Bank, Karussell mit Walzer, Bahn, Comicseiten, neue Orte und Rettungen klingen in der offenen Welt (`weltklang.js`).
- Ton: Die Figuren sprechen jetzt (Funke, Ruiz, Voss und die anderen in Mission 01, Lockdown und der offenen Welt).
- **Buttons Anzeige am Körper** (Justin): genähte Tatzen aus verschiedenen Stoffen, prall bis schlaff mit Watte = Füllung, Beulen und warmes Licht in den Nähten = gefangene Schüsse, Garnrolle an der goldenen Nadel = E, Mias Armband färbt sich Perle für Perle = Ultimate; kein Kasten mehr unten rechts (`buttonanzeige.js`, `buttonpfote.js`)
- **Oris Anzeige an der Figur** (Justin): Papierstapel in den Ärmeln = Blätter, Flieger am Handrücken = Shift, rotes Blatt zwischen den Fingern = E, steckende Klingen glimmen bei bereitem Rückruf, faltbare Gegner tragen rote Faltlinien, Sen wird golden, wenn SENBAZURU lädt. Regeln und Werte unverändert (`quelle/orianzeige.js`)
- Funke: Druckluftflaschen, Tragegestell und Axt am Rücken sitzen gerade; die Körperhaltung hatte sie krumm gebogen (`helden_funke.py`, `helden.glb`)
- **Chalk als Figur fertig** (Justin, 18:43 und danach): gemalte Spraydose in der Ich-Sicht und an der Figur, Fenster zeigt den Farbvorrat, Finger drückt, HAND als eigenes Modell mit Grinsen; Figur näher am Konzeptbild, mit weniger Dreiecken; acht Ausdrücke und neue Bewegungen in der Heldenauswahl; Heldenkarte und Waffensymbol neu (`chalk_ego.py`, `chalk_hand.py`, `held_chalk.py`, `chalkleben.js`)
- **Ori faltet jeden Wurf** (Justin): eine Hand zieht ein Blatt aus dem Ärmel und faltet es, während die andere wirft; Stapel und Fächer beim Nachladen; Faltgesten bei E, Shift und Ultimate; Sen lebt auf der Schulter; Knicke auf Gegnern werden mit jedem Treffer tiefer, Besiegte falten sich zusammen (`orihand.js`, `orisen.js`, `orifalz.js`). Schaden, Takt und Ladezeit unverändert
- **Ori** (Justin, 18:32 und 19:13): E faltet Gegner zu Kranichen, die auf andere fliegen; danach ist der Papierflieger sofort bereit; beim Werfen in der Luft sinkt er langsam; Hände falten bei E, Shift und Ultimate sichtbar mit; Fuchs, Schildkröte, Knick und Fächerschlag sind weg (`ori.js`, `orispiel.js`)
- Captain Ruiz und drei Feuerwehrleute der Station 9 im gemalten Stil der Helden statt der einfachen Bewohner, in der Stadt und in den Missionen 01 und 02 (`feuerwehr.js`, [Beschreibung](../characters/feuerwehr.md)); laden mit `helden.paket` nach
- Funke (Justin, 18:23): nur noch eine Axt (im Schulterblick hing eine zweite am Rücken, beim Werfen blieb eine in der Hand); eigene Faust um den Axtstiel statt der Hand vom Gewehrgriff; linker Ärmel endet beim Betrachten des Gewehrs nicht mehr im Bild
- Oris Drache SENBAZURU neu: Drachenkopf mit Goldhörnern und Mähne, Schuppen, vier Beine, Beschwörung aus tausend Kranichen, die Stadt reagiert, Auflösung in den Schwarm. Regeln und Schaden unverändert
- Button spielbar (PR 31 eingearbeitet), ohne Rollen (Justin, 18:39): sein Modell lädt erst bei Bedarf aus `helden.paket`, 15 eigene Infinity-Karten (Vorschlag), Fell als gemalte Büschel, gemeinsamer Charaktershader, Haut und Flicken an der Achsel reißen beim Heben der Arme nicht mehr mit
- **Chalks Dose, Runde 2** (Justin, 30.12.): selbst gebautes violettes Gehäuse, Krone mit drei Zacken, Tusche-Skizzen, die eintrocknen, Radiergummi an der Kugelkette, Jackenärmel an beiden Armen, drei Arten Dosenwechsel, Doodle im Glas bei Ultimate und Ansehen (F); im Kampf ruhiger, kleinerer Farbnebel (`chalkdose.js`, `chalkego.js`)
- **Chalks Dose durchsichtig** (Justin, 30.12.): Farbe schwappt im Glas, fünf Skizzen mit Kosten, Dosenwechsel mit Wegwerfen, Krone zeigt die Ultimate, Radiergummi an der Schnur (`chalkdose.js`, `chalkego.js`)
- **Chalk neu** (Justin, 18:43 bis 20:03): Spraydose, genau fünf Zeichnungen (Wand, rollender Farbball, Sprungfeld, Bombe, Hand), Hand wirft die Bombe oder schnippt weg, größer gemalt ist stärker und teurer, beim Malen läuft alles langsamer, Radierer macht Löcher in Wand, Auto und Boden, wer auf seiner Farbe fällt, wird zum kleinen Smiley, der den Nächsten anspringt, Farbe wirkt 20 s, leere Dose wird weggeworfen (R wechselt früher), nach unten sprühen und darauf rennen, Treffer hinterlassen Kleckse statt Gesichter, kein Shift, kein Tag (`chalk.js`, `chalkloch.js`, `chalkhand.js`)
- Ton: Ori hat für jede Faltung ein eigenes Papiergeräusch, der Drache raschelt wie tausend Blätter.
- Mission 02: die Feuerwehrleute kämpfen mit Äxten mit, Gerettete gehen in die Wache; erster Start mit kurzem Vorspann, der lange Film läuft über „Intro film“ im Menü
- **Infinity nur mit neuen Gegnern** (Justin, 15:43): AEGIS und Hollow statt der alten Roboter (`neueGegner` in `infinity.js`), Scrap King mit dem Körper des Breachers. Arcade-Wellen behalten die alten
- Ballast stärker (Justin, 18:36): Fäuste, Schienenbrecher, Ramme, Bremse, Landung, schneller auf Tempo, steckt mehr ein (`ballast.js`, `heldenkonfig.js`)
- Startfilm neu: gewöhnlicher Morgen um 08:42, sieben Sekunden Schwarz, Druckwelle, entgleiste Hochbahn; Zwischensequenzen in zweiter Fassung, Funkes Gesicht bewegt sich (PR 27)
- Missionen 01 und 02 mit eigenen Zwischensequenzen: Einsatz (Anfang 01), Stillstand um 08:42 mit sieben Sekunden Schwarz (Ende 01), Druckwelle (Anfang 02), Jonas nimmt das Feuer auf (Mitte 02)

## Fassung 7 · 30.12.2026 · Commit 1d84122 (Build 33c93ac)
Online. Auf Justins Wunsch ohne QA-Prüfung.

- Chalk: Shift ist jetzt Paint Surf, ohne Ladungen und Abklingzeit, kostet Farbe; Wandfahrt und Absprung, Brett im Bild (`chalksurf.js`)
- Doodle viel stärker, landet mit einem Stampfer (`doodle.js`)
- Infinity: Scrap King schwächer (`SCHROTT` in `infinity_bosse.js`)

## Fassung 6 · 30.12.2026 · Commit 0da66ad (Build e1dd3ea)
Online. Auf Justins Wunsch ohne QA-Prüfung.

- **Infinity Online:** zwei Spieler in einem Lauf, jeder mit freiem Helden und eigenen Karten. Einladung per Link oder Code, ohne Konto
- Infinity ohne Portale (Justin, 17:13): nach der Karte kommt der nächste Raum von selbst
- Schüsse deutlich wuchtiger (Funke, Ballast, Patch, Chalk, Ori): gemeinsame Schicht `klang.wumms` mit Sättigung
- Charaktershader zuerst an Funke (PR 80)
- Platz vor Station 9 ausgedünnt (PR 79)

## Fassung 5 · 30.12.2026 · Commit 7478076 (Build c95675a)
Online.

- Macs starten auf Grafikstufe Mittel (PR 71)
- Chalk: neue Figur (PR 62), Ori: Figur überarbeitet (PR 68)
- Funkes Axt: V schlägt und lädt den Melt Strike auch dann auf, wenn er nur die Axt hat (erster Kampf in Mission 02) oder sie mit Taste 2 in der Hand hält (PR 73)
- HUD überarbeitet, ruhig beim Erkunden, vollständig im Kampf (PR 56)
- Nahe Stadt auf Niedrig und Kartoffel wieder sichtbar (PR 55)
- Stadtkarte mit Zoom, Filter und Route, Captain Ruiz, drei Gesuchte, vier Ereignisse (PR 54)
- Rasen, Holz, Messing (PR 52), Licht, Schatten, Stahl, Konturen (PR 51)
- Anomalie und Nebenmission „Weightless“ (PR 49)
- Offene Welt mit Missionen 01 bis 03, AEGIS ALERT, Vertrauen, Heldenwechsel (PR 47)
- Musterblock Grand Avenue (PR 46), Wasser (PR 45), Referenzszene (PR 44)
- Ori: neue Figur (PR 43), Formen wechseln langsamer mit dem Mausrad (PR 40)
- Gemeinsame Doku für das Agentensystem
- Heights-Häuser und Laterne liegen als Modelldateien in `modellierung/output/`, noch nicht im Spiel

## Fassung 4 · 30.12.2026, 13:32 · Commit 5881c49
Große Karte, Chalk mit Farbe.
