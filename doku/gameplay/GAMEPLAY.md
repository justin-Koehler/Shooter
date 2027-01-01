# Gameplay

## Helden
| Held | Rolle im Spiel | Regeln | Vorgabe |
|---|---|---|---|
| Funke | Gewehr und Feuerwehraxt; Hitze lädt den Flammenwerfer, der bei 100 % von selbst zündet; Breach durch Gegner und Wände; Brennende explodieren beim Axtschlag | `funke.js`, `funkebreach.js`, `axt.js` | [Helden](../helden.md) |
| Ballast | Schwung wird Kraft, Stahlseil, Notbremsung | `ballast.js` | [Report](../../Report.md) |
| Patch | Bis zu drei Geschütze mit Kurzschluss-Strahl, Heildrohne, läuft auf jeder Fläche, Mech | `patch.js`, `patchhaft.js` | [Umbau der Helden](../vorgaben/helden-umbau.md), [Report](../../Report.md) |
| Ori | Papierklingen, faltet Gegner zu Kranichen, fliegt als Papierflieger | `ori.js` | [Umbau der Helden](../vorgaben/helden-umbau.md), [Chalk und Ori](../vorgaben/chalk-und-ori.md) |
| Chalk | Spraydose, fünf Zeichnungen (Wand, Farbball, Sprungfeld, Bombe, Hand), kleine Smileys aus Klecksen, radiert Löcher in die Welt | `chalk.js`, `chalkloch.js`, `doodle.js` | [Umbau der Helden](../vorgaben/helden-umbau.md), [Chalk und Ori](../vorgaben/chalk-und-ori.md), [Doodle](../doodle.md) |
| Button | Beschützer aus Füllung, PR 31 | auf dem Branch | [Die Erwachten](../vorgaben/die-erwachten.md) |

Alle Helden werden seit 30.12., 18:00 Uhr umgebaut: [Justins Aussagen](../vorgaben/helden-umbau.md). Chalk hat keine Munition und keine feste Zahl an Zeichnungen (Justin, 12:14). Tasten: [README](../../README.md).

## Waffenhaltung (P0, noch nicht gebaut)
Funkes Haltung richtet sich nach der Lage: beim Erkunden gesenkt, im Kampf bereit ([Spielersicht](../vorgaben/spielersicht.md)). Grundlage ist `spiel.lage`.

## Taste F
Sie ist mehrfach belegt. Vorrang heute: offene Welt (reden, starten), dann Stadt-Interaktion, dann Waffe ansehen. Jede neue Belegung hier eintragen.

## Geld
Regeln und Löhne: `quelle/geld.js`; Theken, Automat und Tasche: `quelle/handel.js`; Waren und Ankaufpreise: `quelle/waren.js`. Keine Daueranzeige (Justin, 31.12.). `besitz` hält Dauerhaftes, auch Wohnungen mit Ausbaustufe.

Bezahlte Aufträge in der offenen Stadt: Paket für Nora (Angebot an ihrer Theke) und Kopfgeld auf eine AEGIS-Einheit (bei RESTWERT, erst wenn die Stadt besetzt ist). Ziele und Beträge: `quelle/auftraege.js`; im Spiel: `quelle/auftragspiel.js`. Ein laufender Auftrag wird nicht gespeichert.

Schrott: in der freien Stadt liegen Fundstücke, mit F bergen (kein Marker), bei RESTWERT verkaufen; auch geschlagene AEGIS-Maschinen lassen Teile fallen. Jede Kalenderwoche zahlt RESTWERT für eine Sorte mehr (**Lesart**, das Spiel hat noch keine Tage). Orte und Häufigkeit (**Vorschlag**): `quelle/schrott.js`; Preise: `quelle/waren.js`.

Fundstücke (**Vorschlag** für Auswahl und Zahlen): Uhr, Sensor, Servomotor, Prototyp, Radio, Kamera, Batterie und Gewehr lassen sich reparieren, an der Werkbank bei RESTWERT oder an der eigenen. Das braucht ein Stück Schrott oder Elektronik, das repariert mehr bringt. Auf der Theke bei RESTWERT liegen jede Woche drei Stücke zum Kaufen, jedes einmal; zurückverkauft bringen sie die Hälfte. Bis zu vier Fundstücke stehen daheim auf dem Tisch, in jeder eigenen Wohnung dieselben. Teile, Preise und Fundstücke: `quelle/waren.js`; Regeln: `quelle/geld.js`; Bild: `quelle/fundbild.js`.

**Second Alarm** ([Vorgabe](../vorgaben/wirtschaft-und-lieferdienst.md), Abschnitt 3): sobald die Stadt frei ist, am Funkposten vor Feuerwache 9 einen Einsatz annehmen, hinfahren, fragen oder suchen, frei räumen (Funke auch mit der Axt), Leute rausholen, löschen. Chalk kann den Rettungsweg markieren (mehr Lohn). Ori hat dort nichts Zusätzliches (Papierdrohnen wären eine neue Fähigkeit). Vier der acht Einsatzarten; Zahlen in `quelle/secondalarm.js`.

Lieferdienst DASH ([Vorgabe](../vorgaben/wirtschaft-und-lieferdienst.md), Abschnitt 3): am Posten bei Rosas Wagen bestellen, beim Lokal abholen, zu Fuß oder über die Dächer bringen. Lohn, Trinkgeld nach Zeit und Sterne: `quelle/dash.js`; im Spiel: `quelle/dashspiel.js`. Gespeichert wird nur die Bewertung.

Spontane Straßenereignisse (Abschnitt 9 derselben Vorgabe): beim freien Herumlaufen, eines zur Zeit, ohne Menü und Kartenmarke; ein Zeichen erst in der Nähe. Arten, Orte, Beträge und Abstände: `quelle/strasse.js`.

**Vorschlag:** die vier Lokale, die Kunden und die Zeiten.

**Smartphone** (Vorgabe, Abschnitt 12): Taste J, am Handy der Knopf PHONE; die Welt hält dabei an. Apps nur für das, was es gibt: MAPS (Stadtkarte), DASH (Bestellung annehmen, abbrechen, Ziel zeigen; der Posten bleibt), BOUNTY (Kopfgeld annehmen, Paket verfolgen), VAULT (Konto, Bargeld, Beute, letzte Buchungen), CAMERA (Fotos, siehe unten), NEST (alle Wohnungen mit Preis, Größe, Grundriss, Beschreibung und Ziel auf der Karte; gekauft wird an der Tür), NEST HOME (zehn Möbel für Schlafzimmer und Küche bestellen, Lieferung ins Lager; Sortiment und Preise sind Vorschlag). **Lesart:** NEST Home hat kein Ladenlokal, weil Justins Liste „Onlinebestellungen“ nennt. Code: `quelle/telefonspiel.js`; eine neue App ist ein Eintrag in `APPS` und eine Methode. **Lesart:** Einzahlen und Abheben bleibt an Bank und Automat, Noras Paket holt man an ihrer Theke. Offen: Bedienung mit dem Gamepad.

**Fotos** (Vorgabe „The Brooklyn Signal“): Handy-App CAMERA, nur in der freien Stadt. Mit dem Sucher läuft und schaut man weiter; Klick oder F löst aus, J legt die Kamera weg. Die Zeitung kauft sofort und bewertet Motiv, Bildaufbau (Mitte oder Drittel), Abstand und Neuheit: Orte nur einmal, Ereignisse mit jeder Wiederholung weniger, später wieder voll. Aufnahmen ab zwei Sternen erscheinen kurz darauf auf dem Bildschirm an Station 9; der Fuchs des Straßenereignisses bleibt beim Daily Pulse. Motive und Zahlen (**Vorschlag**): `quelle/fotos.js`; im Spiel: `quelle/fotospiel.js`. Offen: Gamepad, Demonstrationen, Korruption, verlassene Orte, ungewöhnliche Bewohner.

**Straßenkunst** (Vorgabe „Make Your Mark“): nur Chalk, nur in der freien Stadt. Fünf Hausbesitzer suchen ein Wandbild (F an der Wand): malen mit Farben, Pinsel, Schablonen, Füllen, Signatur. Das Bild bleibt an der Wand und bringt ₵ und Ruf; mit mehr Werken fragen größere Wände bis zur ganzen Fassade. Drei AEGIS-Plakatwände lassen sich unerlaubt übermalen: kein Geld, Ruf in der Unterwelt, AEGIS reagiert, wenn eine Einheit nah ist. Wände und Zahlen (**Vorschlag**): `quelle/wandkunst.js`; im Spiel: `quelle/wandkunstspiel.js`. **Lesart:** „Helios-Werbung“ sind die AEGIS-Plakate der besetzten Stadt. Offen: Gamepad, Schulen und Ladenfronten als Auftraggeber.

## Ruf bei den Gruppen
Sieben Gruppen (Bevölkerung, Helios, AEGIS, Unterwelt, Händler, Künstler, Rissforscher), ein Stand für alle Helden, keine Anzeige und keine Gut-Böse-Leiste (Justin, 31.12.). Taten, Werte und Schwellen (**Vorschlag**): `quelle/ansehen.js`; im Spiel: `quelle/ansehenspiel.js`. Sichtbar: Bewohner grüßen oder weichen aus, Sätze im Vorbeigehen, Kreidebilder auf dem Gehweg, Preise, Ankauf bei RESTWERT, ein Kaffee von Nora, scannende Roboter. Zum Ausprobieren lokal: `?ansehen=volk:60,aegis:-60`.

## Unterwelt
Sieben Kontakte an ihren Ecken (Justin, 31.12.): Moth, Rook, Mint, June, Bishop, Echo, Mother Mercy. Jeder hat ein eigenes Interesse, drei Vertrauensstufen und je Stufe einen Satz seiner Geschichte. Moth gibt DEAD-LETTER-Pakete mit Frist, die man beim Kunden oder bei jemand anderem abgibt; Rook kauft bestimmte Teile, Mint die Beute teurer als RESTWERT; June stoppt einen Lauf; Echo verkauft Tipps und verwischt die Fahndung; Mercy nimmt Spenden und gibt Suppe. GHOST im Smartphone zeigt Kontakte und Laufendes. Nur in der freien Stadt. Geschichten, Orte und Zahlen (**Vorschlag**): `quelle/unterwelt.js`; im Spiel: `quelle/unterweltspiel.js`. Noch nicht gebaut: Rooks Fahrzeugaufträge, Junes Fahrzeugrennen. Bishops Arena steht unten (The Pit).

**The Pit** (Vorgabe „Untergrundkämpfe“): bei Bishop, erst in der freien Stadt. Sechs Ränge mit Justins Preisgeldern, je ein Champion mit Name und Geschichte, danach Überlebenswellen, deren Topf verloren geht, wenn man fällt. Dazu 2 gegen 2 (drei Paare; Tin Lou, der erste besiegte Champion, kämpft mit und kann ausfallen) und zwei Turniere mit je drei Runden ohne Ausstieg dazwischen außer Aufgeben (Street Cup allein, Team Cup zu zweit). Titel, Paare und Turniere zahlen je einmal. Ton: Menge, Glocke, Anzählen. Champions, Partner, Aufstellungen, Preise für Paare und Turniere, Wellengeld und Sätze sind **Vorschlag**: `quelle/pit.js`; im Spiel: `quelle/pitspiel.js`. **Lesart:** die Champions sind umgebaute Maschinen, noch keine eigenen Menschenfiguren. Offen: Nahkampfturnier und Kampf ohne Fähigkeiten, Risseffekte, eigene Champion-Figuren.

## Raubzug: The Collector

Heist 04, bei Moth, sobald Dead Freight erledigt ist. Echo verkauft den Weg hinein und hilft auf eine von zwei Arten. Die Ashby Collection ist ein Privatmuseum hinter einer Tür in der Stadt; die Halle liegt wie The Pit unter den Straßen. Drei verfluchte Stücke werden nacheinander versiegelt, indem man im leuchtenden Kreis stehen bleibt: die Heilige läuft nur, solange niemand hinsieht (Ori doppelt schnell), die Uhr schlägt in Ringen, über die man springt (Chalk), die Spieluhr weckt die Nachtwache (Funke). Dann das Quiet Heart nehmen, den Hüter besiegen, hinaus, AEGIS abschütteln und entscheiden. Wer fällt, beginnt wieder an der Tür. Vorgegeben sind Privatmuseum, verfluchte Stücke und 5.000 ₵; Namen, Flüche, Sätze, Ruf und die kleineren Beträge sind ein **Vorschlag**. Zahlen: `quelle/sammler.js`.

## Raubzug: Dead Freight

Heist 03, bei Moth, sobald Heavy Metal erledigt ist. Mint verkauft den Fahrplan und hilft auf eine von zwei Arten. Auf dem Bahnsteig von Station 9 aufspringen; der Zug fährt auf Line A (Fahrgastzüge ruhen so lange). Drei Wagen mit Wachen, dann die Tresorkiste (Funke doppelt schnell), dann das Bremsrad an der Lok (Chalk doppelt schnell) gegen drei Drohnen. Der Zug rollt in Station 9 ein (die Runde um die Stadt liegt hinter einer Abblende), danach AEGIS abschütteln und entscheiden. Wer vom Zug fällt, beginnt am Bahnsteig neu. Zahlen in `quelle/gueterzug.js`, Wagen in `quelle/gueterbild.js` (gemalt wie die Stadt, Anstrich fest am Wagen), Ton in `quelle/gueterklang.js`. Geschichte, Wagen und die zwei kleineren Auszahlungen sind Vorschläge.

## Raubzug: Heavy Metal

Angeboten bei Moth, sobald „The Last Withdrawal“ entschieden ist. Echo → Water Street → Fahrt auf dem Dach (der Held fährt mit, Aufsteigen mit [F], jeder Held ist an einem der drei Schlösser doppelt so schnell) → Halt und Boss → Kiste → Flucht → Entscheidung bei Moth. Zahlen: `quelle/schwermetall.js`. Nur Justins 1.800 ₵ sind vorgegeben; Texte, Orte, Ruf und die beiden kleineren Beträge sind ein Vorschlag.

## Raubzug: The Last Withdrawal
Bei Moth (Justin, 31.12.), nur in der freien Stadt, einmal je Spielstand. Fünf Kapitel: drei Betroffene, Teamplan in Feuerwache 9 (man wählt, wer zuerst hineingeht), Einbruch in die Meridian Bank, Tresor, Entscheidung. Drinnen wechselt man für die drei Heldenaufgaben an Ort und Stelle; das Zahlenrad folgt aus den Sätzen der Betroffenen. Danach zu Fuß raus und die Fahndung abschütteln. Wer fällt oder die Bank vorher verlässt, beginnt wieder an der Tür. Sätze, Orte und Ruf-Werte (**Vorschlag**): `quelle/raubzug.js`; im Spiel: `quelle/raubzugspiel.js`.

## Wohnungen
Drei Wohnungen: das Zimmer über VOLT (früher Sal’s Barber) (The Heights), The Canvas (früher Loft) auf dem Lagerhaus und Meridian Heights (früher Penthouse) mit Dachterrasse auf dem hohen Haus mit dem Plattenladen nördlich der Meridian Bank (beide im Block um Station 9). Am Schild vor der Tür kaufen, unten an der Tür betreten (kurze Blende), am Bett ruhen und speichern, am Brett ausbauen: einrichten, Trophäenregal (Rennmedaillen, erledigte Missionen, Sammelstücke), Werkbank (Beute zum RESTWERT-Preis zerlegen). Der gerade gespielte Held hinterlässt eigene Spuren an der Wand. Daten und Preise: `quelle/wohnung.js`.

**The Basement** (erste der sechs Immobilien aus Justins „Living Spaces“): frühere Hausmeisterwohnung im Keller an der Water Street unter der Hochbahn. An der Kellertreppe frei besichtigen (der alte Hausmeister ist dann da), auf der Angebotsseite kaufen. Drinnen: ruhen, sitzen, Fenster öffnen und schließen, Nachrichten, Kühlschrank für Gekauftes, Schrank (zeigt nur den Besitz), Werkbank. Vorbeifahrende Züge lassen die Gläser klirren. Code: `quelle/keller_bild.js`, `quelle/daheimspiel.js`.

**Myrtle Apartment** (zweite Immobilie): Dachgeschoss auf dem Backsteinhaus an der Myrtle Avenue mit Schlafzimmer, offener Küche und echten Fenstern zur Straße. Unten an der Tür besichtigen oder kaufen. Die Feuerleiter ist begehbar: vom Gehweg bis unter die Fenster, von den Balkonenden auf die Dächer; von innen durch das große Fenster hinaus. Sonst wie The Basement, nachts spiegeln sich die Leuchtreklamen an der Decke. Code: `quelle/myrtle_bild.js`, `quelle/daheimspiel.js`.

**Engine House 09** (dritte Immobilie, 17.500 ₵): eigenes, stillgelegtes Spritzenhaus an der Station Street, nicht die Feuerwache 9. Halle mit zwei Stellplätzen hinter roten Toren, alten Spinden, Einsatzkarte, Werkbank und Gemeinschaftsküche; Treppe in den Schlafraum, weiter aufs Dach, Rutschstange zurück in die Halle. Besichtigen, kaufen und bewohnen wie die anderen. Die Tore bleiben zu, es gibt noch keine fahrbaren Fahrzeuge. Code: `quelle/stadt_enginehouse.js` (Bild), `quelle/wohnung.js` (Daten, Kollision), `quelle/daheimspiel.js`.

**Einrichten** (Basement, Myrtle, Engine House): daheim X (am Handy die Taste DECORATE). Im Katalog wählen, das Möbel folgt dem Blick, grün heißt Platz. F oder Klick stellt und bezahlt, R oder Mausrad dreht in 15-Grad-Schritten, C Farbe, G Raster, Z und Y rückgängig und wiederholen, Rechtsklick bricht ab oder legt ins Lager (für jede eigene Wohnung). Kleines steht auf Möbeln, Bilder hängen an der Wand, nicht vor Fenstern. Die mitgelieferte Einrichtung bleibt stehen. Preise sind ein **Vorschlag** (`quelle/moebel.js`).

**Möbelläden:** RESTWERT verkauft an der Theke acht gebrauchte und industrielle Stücke (Ledersofa, Kinositze, Spind, Rohrregal, Kabeltrommel, Koffer, Röhrenfernseher, Emailschild), die es im Katalog daheim nicht gibt; sie landen im Lager und werden mit X aufgestellt. FORMA verkauft genauso elf Designerstücke (gebogenes Sofa, Lounge-Sessel, Marmortisch, Bogenlampe, Sideboard, Esstisch, Schalenstuhl, Kugellampe, Vase, Spiegel, Kunstdruck). GREENHOUSE an der Orange Street verkauft zwölf Pflanzen und Gartensachen (Monstera, Geigenfeige, Olivenbaum, Palme, Pflanzentreppe, Hängepflanze, Kräuterkasten, Kakteen, Gießkanne, Gartenbank, Sonnenschirm, Feuerschale). Preise sind ein **Vorschlag** (`quelle/moebel.js`). VOLT (Grand Avenue, früher Sal’s Barber) verkauft genauso zwölf Stücke Elektronik und Licht (Fernseher, Standlautsprecher, Hi-Fi-Regal, Computer, Radio, Studio-, Lava- und Schreibtischlampe, Lichtsäule, Neonblitz, Lichtleiste, Lichterkette); sie leuchten. Aufgestellte Lampen (auch Steh- und Tischlampe, Bogen- und Kugellampe von FORMA, die Feuerschale) erhellen den Raum um sich, auf Niedrig und Kartoffel nur die vier nächsten, sonst acht. RESTWERT verkauft keine Lampe. Preise sind ein Vorschlag. IRONWORKS (Orange Street, früher Boulangerie Amélie) verkauft genauso zwölf Werkbänke und Industrieausstattung (Werkbank, Stahltisch, Werkzeugwagen, Schwerlastregal, Waffenständer, Werkstatthocker, Amboss, Schweißwagen, Ölfass, Schleifbock, Werkzeugkasten, Lochwand); es sind Möbel ohne eigene Funktion. Pixel & Pappe (Water Street) verkauft neben seinen Waren zwölf Sammlerstücke zum Aufstellen (Sammlervitrine, Automatenschrank, Comicregal, Heftkisten, Spieltisch mit kleinem Brooklyn, großer Plüsch-Button, Sammlerfiguren von Funke, Ori und Chalk, Spielestapel, gerahmtes erstes Heft, Poster); der Automat ist nur zum Ansehen. Preise und Auswahl sind ein Vorschlag. Offen: NEST Home.

**Renovieren** (Basement, Myrtle, Engine House): auf der Einrichtungsseite (X) unter RENOVATE, Arbeit für Arbeit bezahlt, bleibt gespeichert. Basement und Engine House sind bis dahin heruntergekommen, bei Myrtle gibt es nur den Balkon. Bei manchen Arbeiten taucht ein Fund früherer Bewohner auf (FOUND HERE; Texte sind ein **Vorschlag**). Preise: Justins Tabelle, in `quelle/renovieren.js`. Geheimraum und Wahl der Wandfarbe fehlen noch.

**Lesart:** Der Plan nennt für Loft und Penthouse (heute The Canvas und Meridian Heights) Iron District und Downtown. Beide liegen außerhalb der heutigen Karte, die nicht wachsen soll, deshalb die Häuser oben. Offen: Kleiderschrank, Heldenwechsel in der Wohnung, Tageszeit, Fernseher, Vitrinen, frei stellbare Möbel.

## Gegner
12 AEGIS- und Hollow-Einheiten und Goliath. Höhere Schwierigkeit heißt klügeres Verhalten: flankieren, Stellung wechseln, sich absprechen. Den Spannungsverlauf steuert `direktor.js`. Aufstellen und Bilder: [README](../../README.md). Vorgabe: [Schwierigkeit](../schwierigkeit.md).

## Infinity Online (Koop für zwei)
Auftrag von Justin, 30.12., 16:48. **Lesart:** Koop für zwei, freie Heldenwahl, Einladung per Link oder Code, kein Konto, keine Suche nach fremden Mitspielern. Regeln und Nachrichten: `infinitykoop.js`, Verbindung: `netz.js`, Roboter und Schüsse: `koop.js`, `gefecht.js`.
- Der Einladende rechnet die Welt (Level, Roboter, Bosse), der Gast sieht sie und rechnet Treffer auf sich selbst. Beide brauchen dieselbe Spielversion (`ONLINE_VERSION` in `main.js` erhöhen, wenn eine Nachricht ihre Bedeutung ändert).
- Wer fällt, bleibt liegen, bis der andere danebensteht. Liegen beide, ist der Lauf vorbei. Aussteigen nach einem Dimensionsboss nur gemeinsam. Geht der Gast, spielt der andere weiter, der Gast kann mit demselben Link zurück.
- Werte (Vorschlag): `KOOP` in `infinitykoop.js`.
- **Grenzen:** Mauern, Kuppeln, Geräte und Ultimates des Partners sieht man nicht, nur ihre Treffer. Die Vermittlung läuft über den freien PeerJS-Server ohne Garantie, strenge Netze können die Verbindung verhindern. Pausiert der Einladende oder liegt sein Tab im Hintergrund, steht die Welt.
- Test: `node tests/infinity_online_browser.mjs`, Sonderfälle mit `SZENEN=1`.

## Infinity (FRACTURE)
Keine Upgrade-Karten und keine Sonderräume (Justin, 31.12.). **Lesart:** auch keine ruhigen Räume (Rast, Händler, Schatz), keine Ereignisse und keine Räume mit eigener Sonderregel. Jedes Level ist ein Kampf auf dem Platz und beginnt nach dem vorigen von selbst.
- Nur Überleben, keine Zusatzaufgaben (Justin, 31.12.): Jedes Level sind Gegner, die immer stärker werden, und es endet, wenn alle am Boden sind. **Lesart:** Verteidigen, Zone halten, Bergen, die Stoppuhr-Aufgabe und das Leuchtfeuer sind raus, die Bosse bleiben als stärkere Gegner, und der Schaffner schickt nur noch Züge zum Ausweichen (kein Aufsteigen aufs Dach). Regeln: `infinity.js`, Verdrahtung: `infinityspiel.js`.
- Ebene 5 Miniboss, 10 Dimensionsboss, 15 Elitekampf. Nach einem Dimensionsboss: aussteigen oder weitergehen. Ein Boss füllt Leben und Ersatzleben auf.
- Der Held wird im Lauf nicht stärker. Deshalb steigen Leben und Schaden der Gegner und das Leben der Bosse flacher als vorher (**Vorschlag**, Werte in `infinity.js` und `infinity_bosse.js`, von keinem Menschen gespielt).
- Alter Stand mit Karten: Branch `archiv/infinity-mit-karten`.

## Weitere Systeme
- Physik und Zerstörung: `physik.js`, `bruch.js`, [Zerstörbare Umgebung](../zerstoerung.md).
- FRACTURE: [Konzept](../infinity-fracture.md) (Karten, Händler, Gesetze und Portale darin sind überholt). Helden-Echos und Instabilität 0 bis 10 sind **gestoppt**.
- Training und F10: [README](../../README.md).

## Trefferfeedback
Vorgabe von Justin (30. Dezember, 21:02): normal, kritisch, Panzerung, Schild, Panzerbruch, Eliminierung und Kombo sind auf einen Blick und nach Gehör zu unterscheiden.
- `trefferArt` in `quelle/gefuehl.js` bestimmt die Art aus der Trefferliste der Schlacht (`schlacht.zahlen`), gezeichnet wird in `quelle/trefferbild.js`, die Töne stehen in `quelle/gefuehlklang.js`. Das gilt für alle Helden; nur der Abschluss-Stern trägt die Heldenfarbe.
- Kombo: Treffer sammeln Punkte, ab bestimmten Stufen kommen Tempolinien am Bildrand und ein höherer Ton (`KOMBO` in `gefuehl.js`). Die Kombo ist nur Anzeige und ändert keinen Schaden (eigene Entscheidung).
- Funkes Gewehr zeigt seine Treffer schon selbst, bei ihm kommen nur Abschluss und Kombo dazu.
