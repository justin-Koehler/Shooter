> Historischer Stand vor dem PANTHEON-Umbau. Aktuelle Planung in [Report.md](../../Report.md) und [Fahrplan](../fahrplan.md).

# IRON PANTHEON – Fahrplan

Quelle: Bibel (alle 8 Tabs) + Bestand im Code. Regel: erst Graubox spielbar, dann schön.
Nach jedem Schritt: Tests grün, spielbarer Stand, Push, Seite neu.

## Fokus (Entscheidung Nutzer, 9. Dezember)
Erst ein Held und ein Kapitel ganz fertig: Funke und Kapitel 1 „Blech am Himmel“ (Blech am Platz, Sendepause, Lindenpark).
Granit, Volta, Wellenmodus, Freies Erkunden und die alte Stadt sind ausgeblendet (quelle/fokus.js), der Code bleibt; ?fokus=aus zeigt alles.
Kapitel 1 speichert unter eigenem Schlüssel (kampagne-k1), alte Spielstände bleiben unberührt.

## Gegner als Berufe der Stadt (Tabelle des Nutzers, 9. Dezember)

- Läufer = Räumtrupp der Feuerwehr. Kommt im Paar: einer sichert die Ecke (bleibt stehen, wo er dich sah, und schießt), der andere geht näher heran. Fällt der Partner, geht auch der Sichernde vor. Sagt „Please step back.“
- Späher = Vermessung. Misst dich mit rotem Strahl und ruft die Trupps zu dir.
- Brecher = Abriss. Greift nie direkt an. Reißt deine Deckung ein: Platz-Deckung, geparkte Autos (fliegen weg und landen auf dem Dach, alte Stadt), schwere Dinge auf der Straße. Der Hammer trifft nur, wer genau dort steht. Ohne Deckung wartet er in 4,5 m Abstand. Leerer Platz: jede 4. Runde ein Brecher mit Läuferpaar.
- Trupp-Hirn (taktik.js, Wunsch 9. Dezember): Läufer verteilen sich um dich (Flanke), ein Teil geht auf Schützlinge (Oskar, Leute am Denkmal) – schießt nie auf sie (Bibel), ein Paar führt Oskar ab, ungesehene Roboter gehen zur letzten bekannten Stelle und suchen, schwer verletzte Läufer ziehen sich einmal zurück, alle verlassen Feuer und weichen aus, wenn du auf sie zielst. Sie sagen höflich, was sie tun.
- Musik + Stimmen (Wunsch 9. Dezember): musik.js – Schichten nach Bibel (0 Stadt Dur, 1 Gefahr Moll+Ticken, 2 Kampf Trommeln+Streicher+Lied im Blech, 3 Boss/Überkraft Chor+Pauken), 150 BPM, Wechsel nur am Taktanfang, Lichterlied mit Pause, Funkes Quarte bei der Überkraft (vorher leise „Backfire.“ und Zündflamme), 2 s Stille nach dem Boss, Mission 1: die Stadt summt das Lied, beim Stromausfall bricht es in der Pause ab. stimme.js + stimmen.mp3/.json – jede Zeile aus Kapitel 1 und jeder Roboter-Ruf gesprochen (Kokoro, werkzeuge/stimmen.py), Musik wird unter Stimmen leiser.
- Leute am Denkmal (Mission 1, Bibel): die Legion schießt nie auf sie. Ein Läufer-Paar führt eine Person ab, 10 s um das Paar zu stoppen, dann kommt sie zurück – sonst ist sie weg. Alle weg = zurück zum Sicherpunkt.
- Brask (Bibel): spricht er, erscheint ein Sendungs-Fenster (Silhouette, „All channels“, sendung.js), das Licht der Stadt flackert und darunter läuft das Lichterlied in Dur, halbes Tempo, Blech + Horn + Chor + Pauken – kein eigenes Motiv.
- Wache 9 ist das erste Story-Haus als Blender-Modell im Spiel (werkzeuge/blender/wache9.py → modelle/wache9.glb, hausstoff.js): Comic-Stil mit dicken, runden Formen, wenigen großen Details, gemalten Verläufen und Ziegeln nur in Flecken; nachts leuchten Fenster und Lampen. Der Vorplatz bleibt frei. Muster für alle weiteren Häuser.
- Boden von Lighthaven neu (Entwurf vom Nutzer am 9. Dezember abgenommen; bodenplan.js, bodenbild.js, modelle/boden.glb): blaugrauer Asphalt mit Flicken und Teerfugen, große Gehweg-Platten entlang der Bordsteinkante, dicke Bordsteine mit Rinne, Gullys und Kanaldeckel aus Blender, Beton-Vorplatz vor Wache 9 mit „KEEP CLEAR“ und abgesenktem Bordstein. Gehwege werden an Kreuzungen sauber beschnitten (nichts liegt doppelt). Nachts wärmen Laternen und Hauslampen den Boden (eine Lichtkarte der ganzen Stadt). Der Boden bleibt flach: der Bordstein ist eine Kante, der Gehweg liegt nicht höher.
- Durchsagen überall: 75 Bildschirme hängen an Hauswänden zur Straße (strassenplan.js, Art „schirm“, mindestens 36 m Abstand), gleiches Material und gleiche Sendung wie am Platz. Behoben: bei Grafik „Hoch“ war das Sendebild schwarz (der Fläche fehlten Normalen für die Umgebungsverdeckung).
- Lighthaven ist überall die Stadt (Kampagne, Wellen, freies Spiel, Leerer Platz). Die alte Gitter-Stadt steht nicht mehr im Menü; sie öffnet nur noch mit ?stadt=alt.
- Funkes Gewehr (Wunsch des Nutzers, 9. Dezember): Hitze glüht nur noch an bestimmten Stellen (Kind „heiss“: Düse, Laufstück, Kühlschlitze; dazu wie bisher Magazin-Fenster, Hitzefenster, Kupplungsring, Schlauch-Ringe), nicht mehr am ganzen Gewehr. Linke Hand liegt weiter vorn, der Unterarm kommt von links unten ins Bild; der Schlauch läuft dicht am Gewehr (vorher standen Arm und Schlauch wie zwei Arme steil in der Bildmitte).
- Entscheidungen des Nutzers vom 9. Dezember: normale Häuser als Baukasten je Viertel (6–8 Typen); Spielgröße egal, Schönheit zuerst; Brask bleibt Schatten; seine Durchsagen laufen auf Bildschirmen in der ganzen Stadt; Verwahrer/Koloss-Phasen/Späher-Surren erst Kapitel 2; „Fourth Floor“ später entscheiden; Lighthaven wird überall die Stadt; nächstes Story-Modell: Platz der Lichter; Spielgefühl mit Funke: macht Spaß.
- Der Architekt erscheint auf den Bildschirmen am Platz (Leinwand als Textur, mit Untertitel), nicht mehr im HUD. Nachthimmel neu: Mond mit Meeren, Kratern, Phase und Hof, Sterne in drei Schichten mit Farbe und Funkeln, Milchstraße mit Staubbändern, Sternschnuppen, Wolken mit Mondlicht, Silberrand und Stadtglühen, hohe Schleier.
- Straßenleben Lichthafen (strassenplan.js, strassenbild.js, tauben.js): ~3400 Dinge (Laternen, Hydranten, Mülltonnen, Säcke, Kisten, Container, Cafés, Automaten, Telefonzellen, Bänke, Haltestellen, Räder, Kioske), Markisen, Leuchtschilder, Klimageräte, Dachtanks, Gehwege mit Bordstein, Zebrastreifen, Tauben (fliehen vor Spieler und Schüssen). Kollision nur für große Dinge.
- Entwürfe zum Urteil (10. Dezember, doku/entwuerfe/, werkzeuge/blender/entwurf.py baut jetzt auch das Blatt): Landeschiff „Skyhook“ (fliegender Kran, fünf Läufer hängen an Kranösen unter dem Träger und fallen einzeln), Läufer, Brecher, Koloss aus dem Meer „Foreman“ (Bauarbeiter in Kran-Größe: Raupenfüße, Kranausleger mit Abrissbirne, Baggerarm, Bauhelm; Wunsch des Nutzers), als Ersatz behalten: „Tidewalker“ (Leuchtturm, Grünspan, kaltes Licht). Läufer: linker Arm neu. Noch nicht im Spiel – erst nach dem Urteil.
- Invasion Auftrag 1 (Nutzer, 10. Dezember): 36 Skyhooks mit Läufern und Nieter-Schwarm, dazu 18 Begleit-Drohnen; die Flak holt 2 Skyhooks (Funkspruch „Two down“) und 6 Drohnen runter. Leistung: die ganze Flotte ist instanziert (flotte.js, 5 Zeichenaufrufe für alle), Roboter sind ins Schiffsmodell eingebacken. Funkes linker Arm ist aus dem Bild genommen.
- Entwürfe im Spiel (Nutzer, 10. Dezember): werkzeuge/blender/legion.py → modelle/legion.glb ersetzt Läufer, Brecher, Späher (Marker-Drohne), Krabbler (Nieter), Landeschiff (Skyhook), Flotte (Skyhook fern, 6750 Dreiecke) und den Riesen (Polier, ~210 m wie der Platzhalter). Alte Modelle in kampf.glb bleiben als Rückfall (Bündel +1,3 MB); aufräumen, wenn die neuen bestätigt sind.
- Offen: Verwahrer (Rettung, braucht Bürger), Koloss in Bauphasen, Späher-Surren.

## Funke neu (Tabelle des Nutzers, 9. Dezember) – gilt vor der Bibel
- LMB Feuergeschosse: 14 Schaden, 8 Schuss/s, Magazin 24. Passiv Überhitzen: +5 % je Treffer in Folge, max. +50 %, kühlt nach 1 s ohne Treffer.
- RMB Druck ablassen: 20 + 8 je Glutstufe (max. 100), danach kalt, alle 6 s. E Brandgranate: 4 m, 6 s, 25/s, alle 10 s.
- V Halligan-Tool: 40 Schaden, reißt Panzerung ab. Leertaste: Springen, zieht sich an Kanten hoch (kante.js). Qualität jetzt auf O.
- Passiv Hitzefest: eigenes Feuer schadet nicht; in den Flammen der Granate kühlt die Waffe nicht ab.
- Q Flammenwerfer: 8 s, 12 m, 90/s, Flammen aus der Waffe, kein Feuerkreis am Boden.
- 25 Rüstung, gelb im Lebensbalken, halbiert den Schaden, füllt sich mit dem Leben auf (Nutzer).
- Weg (Nutzer): Rolle/Rutschen auf C, Druckstoß, Weißglut.
- HUD: kein Heldenwappen unten links, keine Minikarte, kleine Symbole an den Fähigkeiten (Nutzer).
- Leerer Platz: Deckung, Hochpunkt mit Stufen, jede dritte Runde zwei Läufer (platzaufbau.js).

## Bauplan der Bibel (Stand 9. Dezember, Tab „Start hier“) – gilt ab jetzt
Sicherungspunkt vor Stufe 1: Commit cfaeee1. Eine Stufe ist fertig, wenn sie gespielt und geprüft ist.
- [x] 1 Leerer Platz: Funke mit Wucht und Nachsicht (Tab Spielgefühl) gegen einzelne Läufer – fertig, wenn Laufen, Schießen und ein Gegner Spaß machen (Urteil: Nutzer)
      Gebaut: Menü „Empty Plaza“ (?stadt=lichthafen&modus=platz), Nachsicht (Puffer, letzte 15 %, kein Tod aus vollem Leben),
      versteckte Kniffe (letzter Schuss ×2, Warnschuss, max. 3 Schützen, Nahabschuss heilt, Gnade nach 3 Toden, Druck bei sauberer Welle),
      Wucht (Treffer stößt zurück, Bass im Schuss, Zeitlupe am Wellenende, Wackeln/Blitze abschaltbar).
      Später: Bürger retten lädt Überkraft (keine Bürger bisher), Roboter kippen über Geländer (Physik). Urteil des Nutzers am 9. Dezember: macht Spaß.
- [x] 2 Funkes Feuer: am 9. Dezember nach der Tabelle des Nutzers neu gebaut (siehe oben)
      Nutzer, 9. Dezember (spät): kein Q mehr für Funke. Weißglut = oberste Stufe des Überhitzens (48 Treffer in Folge),
      Gewehr wird von selbst Flammenwerfer, hält solange der Strahl trifft, 1 s ohne Treffer → zurück auf 60 %. Keine Sperre.
      Anzeige unten rechts: Symbol-Kacheln + Waffen-Umriss (hudzeichen.js). Oben rechts keine Knöpfe mehr (T Zeit, O Grafik).
      Treffer-Rot nach Schaden. Wegmarke dünn und blass. Entwürfe zum Urteil: Nieter und Drohne (doku/entwuerfe/, werkzeuge/blender/entwurf.py).
- [ ] 3 Drei Probestücke für Kniffe, je 2 Minuten, graue Klötze – mindestens zwei machen Spaß
- [ ] 4 Auftrag 1 ganz: Bauform, Führung, Funksprüche, Musikstufen – ein Tester erzählt ihn richtig nach
- [~] 5 Granit und Volta mit Kernmechanik (gebaut, Glut/Freileitung); Heldenakten gestrichen (Nutzer: Geschichte nur über die Kampagne)
- [ ] 6 Partnerheld – steht nie im Weg, fällt nie außerhalb des Bildes
- [x] 7 Überkräfte für Funke, Granit, Volta (Flammenwerfer statt Gegenfeuer – Nutzer, Kontrollierte Sprengung, Gewitterwolke)
- [x] Volta neu nach Nutzer-Liste (quelle/volta.js): Kettenblitz-Strahl (LMB, springt auf 2 weitere), Fliegen (Leertaste halten), Blitzsprung (Shift, Kill = sofort wieder bereit), Blitzableiter + Teleport (E), Gewitterwolke (Q); kein Sprint; Blitze mit Ästen (blitzform.js/blitzbild.js), neue Hände
- [ ] 8 Kapitel 1 und 2 mit Cutscene „Feierabend“ und Boss Grundstein – sechs Aufträge, sechs Kniffe
- [ ] 9 Werkbank mit dem ersten Umbau je Held
- [ ] 10 Zirkel und Lot, dazu Kapitel 3
- [ ] 11 Kapitel 4–6 mit den drei Bereinigten und den übrigen Cutscenes
- [ ] 12 Neue Oberfläche, lebendige Stadt, Feinschliff
Abweichung: Wucht-Kniff 9 „weniger Leben, mehr Gegner“ – Gegnerwerte bleiben im Overwatch-Maß (Entscheidung „Wünsche bleiben“).
Die Stufen A–F unten sind die alte Gliederung und bleiben nur als Nachweis stehen.

## Ziel laut Bibel (fest)
5 Helden (Funke, Granit, Volta, Zirkel, Lot) · 18 Aufträge in 6 Kapiteln · 1 Partnerheld je Auftrag ·
6 Umbauten je Held · 3 Bereinigte · 4 Kolosse + KERN · 6 Cutscenes · 7 Schlüsselorte · 1 Lied, 5 Motive, 4 Musikstufen.

## Erledigt
Phase 0–2: Bibel, Stadtplan, Graubox, Kampagne in Lighthaven, neue Oberfläche.
Phase 3 zum Teil: Roboter kommen überall hin, Wahrzeichen von 91 % sichtbar, 12 von 22 Kampfplätzen gut.

## Stufe A – Graubox fertig (Phase 3)
- [~] A1 entfällt: Kampfplätze kommen je Auftrag in Stufe D
- [ ] A2 Lange Blicke: 18 von 38 Straßenenden ohne Ziel
- [ ] A3 Drei Ebenen: Treppe auf die Hochbahn, ein Dach, Tunnelstück Baulos 7
- [ ] A4 Browser-Test, veröffentlichen

## Stufe B – Kampf im Hero-Shooter-Maß
- [x] B1 Gegner mit Leben, Rüstung, Schild (dein Wunsch). Balken erst nach Treffer.
      Umgesetzt: Späher 60, Läufer 150 + 50 Rüstung, Krabbler 10, Brecher 300 + 200, Koloss 3000 + 1000 Rüstung + 1000 Schild.
      Heldenwerte und Schaden dazu neu abstimmen. Kern = Schwachstelle.
- [x] B2 Jede Art eine Aufgabe: Läufer-Trupps sichern Türen, Späher kreist und meldet, Brecher sucht tragende Wände.
      Gleichschritt. Starke Angriffe 0,5 s angekündigt. Gegner kommen sichtbar an.
- [>] B3 Neuer Gegner Verwahrer (kommt mit D3, braucht Bürger): trägt Bürger weg, stoppen ohne die Person zu treffen.
- [x] B4 Treffergefühl: Volltreffer heller, kurzer Bildstopp, Zerfall je Typ, Sprung nach der Kante, gemerkte Taste.
- [x] B5 Eigenes Geräusch je Robotertyp, gefährlichster am lautesten.
- [x] B6 Zwei Schwierigkeiten: schwer = klüger und schneller.

## Stufe C – Helden nach Bibel (Bibel-Stufen 1 und 4)
- [x] C1 Funke, Granit, Volta umbauen: Zweitfeuer, Kraft, Passiv, eigene Regel (Hitze, Glut, Freileitung), Überkraft mit Ansage
- [>] C2 Heldenakten in der Heldenwahl (kommt mit den Menüs in D)
- [x] C3 Haken, Frost, Kurbel, Schatten: aus der Wahl nehmen (Bibel: bei 5 Helden bleiben)

## Stufe D – Kapitel 1 komplett (Bibel-Stufen 1–6, in dieser Reihenfolge)
Bibel: Eine Stufe ist fertig, wenn sie durchgespielt und geprüft ist. Erst dann beginnt die nächste.
- [x] D1 gestrichen (Entscheidung Nutzer): keine Heldenakte im Menü. Herkunft und Wunde lernt man nur in der Kampagne
      (Funksprüche je Held, Wortwechsel, Cutscenes, freiwillige Heldenmissionen). Die Heldenkarten bleiben, wie sie sind.
- [ ] D2 Kapitel 1 „Blech am Himmel“ mit Funksprüchen je Held, jeder Auftrag mit eigenem Kniff:
      1 Blech am Platz – die Legion landet, Funke kehrt zurück (Einführung: zeigen, üben, prüfen)
      2 Sendepause – Volta bringt dem Funkhaus den Strom zurück
      3 Lindenpark – Granit gräbt Anwohner aus einem U-Bahn-Zugang, Funke deckt sie
      Enthüllung: Die Roboter räumen Gebäude genau so, wie Wache 9 es gelernt hat. Kein Boss.
      Dazu: Kampfplätze je Auftrag (Deckung, Hochpunkt, 2 Wege, etwas für jeden Helden), Bürger (ducken, fliehen, danken),
      Ziel oben + Marke in der Welt + laternengelbe Führung (steht ab Auftrag 1: Laternen gehen am Weg nacheinander an, leitweg.js + leitlicht.js; Minikarte ist weg, Entscheidung Nutzer 9. Dezember), Funkprotokoll, Speicherpunkt vor jedem Kampf,
      ruhige Minute nach jedem Kampf, alte Spielstände umrechnen (30 → 18).
- [ ] D3 Partnerheld: Wahl vor dem Auftrag, vereinfachte Fähigkeiten, eine Befehlstaste „Setz deine Kraft dort ein“,
      gegenseitig aufhelfen (Partner 1× je Auftrag), etwa 1/3 Schaden, Pfeil am Rand, eigene Wortwechsel je Paar
- [x] D4 Zweitfeuer für alle drei und Funkes Druckstoß (in Stufe C erledigt)
- [ ] D5 Werkbank mit dem ersten Umbau je Held (3 Plätze × 2, „KERN sagt dich zu 61 % voraus“)
- [ ] D6 Cutscene-System als Comic-Tafeln (40–90 s, überspringbar) und „Feierabend“ vor Auftrag 1
- [ ] D7 Musik nach Bibel-Stufe 2: Lichterlied, 4 Stufen, Heldenmotive (Weg A: im Browser erzeugt); Regler Musik/Effekte/Stimmen
- [ ] D8 Durchspielen, Fremdtest, drei Prüffragen – erst dann Stufe E
Verwahrer und „retten vor Verwahrern“ kommen in Kapitel 2 (neue Missionsart), nicht in Kapitel 1.

## Stufe E – Kapitel 2 bis 6 (Bibel-Stufen 7–11)
- [ ] E1 Kapitel 2 + Koloss Grundstein
- [ ] E2 Zirkel spielbar + Kapitel 3 (Richtfest)
- [ ] E3 Lot spielbar
- [ ] E4 Kapitel 4 + Bereinigte Bergung; Stadt wird gerade und still
- [ ] E5 Kapitel 5/6, Netz, Abriss, Schlussstein, Finale mit KERN, alle Cutscenes
- [ ] E6 Innenräume: Wache 9, Klinikkeller, Funkhaus, Brask-Turm 14 und 30, Gewölbe

## Stufe F – Zusatz und Kunst (Bibel-Stufe 12, Phase 6)
- [ ] F1 Heldenmissionen und zweite Umbauten
- [ ] F2 Hausbausteine, Kulisse, belebte Stadt, Wetter je Auftrag
- [ ] F3 Leistung: 60 fps Laptop, 30 Handy
- [ ] F4 Zugänglichkeit: Untertitelgröße, Farbschwäche, Wackeln/Blitze aus, Tasten umlegen

## Tastenbelegung (alle Helden, seit Stufe C)
Linksklick Waffe · Rechtsklick Zweitfeuer · C Bewegung bzw. eigene Regel · E Kraft · Q Überkraft · R Nachladen

## Entscheidungen (2026-12-09)
Bibel freigegeben: alles 1:1 umsetzen. Letzter Stand vor dem Umbau: Commit 0d9f96a.
1. Heldenleben nach Bibel: Funke 100, Granit 190 (−20 % Schaden), Volta 80, Zirkel 120, Lot 90.
2. Minikarte ist weg (Nutzer, 9. Dezember). Ziel oben, Marke in der Welt und Laternen führen.
3. 5 Helden. Haken, Frost, Kurbel, Schatten nicht wählbar; ihr Code wird für Zirkel und Lot genutzt.
4. 18 Aufträge, aus den 30 umgebaut (gleiche Kennungen wo möglich). Alte Spielstände werden umgerechnet.
5. Frühere Wünsche bleiben: große Schwärme, Overwatch-HUD, Gegner mit Leben/Rüstung/Schild.
6. Kampfplätze werden je Bibel-Auftrag in Stufe D gebaut, nicht mehr für die alten 30 (A1 entfällt).

## Arbeitsreihenfolge
1. Helden-Grundwerte + Gegnerwerte zusammen (C1 Werte + B1), Zeit bis zum Abschuss abstimmen
2. B2–B6 Gegner, dann C1–C3 Helden komplett
3. A2–A4 Graubox, dann D, E, F
