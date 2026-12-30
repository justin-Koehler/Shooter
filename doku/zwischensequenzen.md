# Zwischensequenzen

Oben: was gebaut ist und wie man eine Szene baut. Unten: Justins Konzept vom 30.12.2026 im Wortlaut (nur als Markdown gesetzt).
Es gilt überall: Funke ist Jonas Keller, Fire Station 9 in Brooklyn. Im Spiel wird Englisch gesprochen, die deutschen Sätze sind die Vorlage.

## Stand

| Nr. | Szene | Art | Stand |
|---|---|---|---|
| 01 | The City That Broke | Comic, dann 3D | gebaut: `quelle/szene_stadt.js`, 93 s und sieben Sekunden Schwarz, dritte Fassung (neuer Anfang, 08:42 Uhr), läuft beim allerersten Start |
| 02 | Der verweigerte Befehl | 3D mit Übergabe an den Spieler | gebaut: `quelle/szene_befehl.js`, 38 s, zweite Fassung, Mission 01 und Lockdown |
| 03 | Der letzte Zug | Comic | offen |
| 04 | Ein Ersatzteil | 3D | offen |
| 05 | Die erste Begegnung mit Ballast | 3D | offen |
| 06 | Goliath | im laufenden Spiel, 3D, gezeichnetes Standbild | gebaut: `quelle/szene_goliath.js`, 14 s, zweite Fassung nach Justins Sekundenplan, Mission Lockdown |
| 07 | Eine andere Realität | 3D | offen |
| 08 | Die Feuerwache | 3D | offen |
| – | Infinity-Kurzszenen (Tabelle in Abschnitt 5) | kurz | offen |
| – | Letzter Bossangriff als Bild auf der persönlichen Comicseite | Standbild | offen; das Standbild selbst gibt es (`bild.wirkung.zeichnung`) |

Musikmarken für 01, von Justin: 0:12 Hochbahn, 0:25 Funke (seit dem neuen Anfang das Café), 0:40 Gesicht, 0:55 erste goldene Risse (jetzt bleibt die Uhr stehen), 1:09 Himmel zerbricht, 1:16 Autos und Trümmer schweben, 1:25 Stille, 1:26 Logo.
Danach übernimmt das Menü, die Musik läuft durch.

### Der neue Anfang von 01 (30.12.), nach Justins rotem Faden

Vorlage: [Drehbuch](story/drehbuch-erste-zehn-minuten.md), Szenen 1 und 2, gekürzt auf die Zeitachse der Musik.

| Zeit | Bild |
|---|---|
| 0:00 | Brooklyn am Morgen, die Hochbahn |
| 0:15 | Ballast verabschiedet Mia am Bahnsteig, die Bahnhofsuhr zeigt 8:42; danach ihre Zeichnung |
| 0:25 | Café, Basketball, Chalk sprüht die halbe Sonne, Patch repariert den Fahrkartenautomaten |
| 0:40 | Jonas frühstückt in der Feuerwache, ab 0:50 METRO 9 mit dem Satz über HELIOS |
| 0:55 | 8:42: Fernseher steht, Ball und Tauben hängen in der Luft, der Becher schwebt |
| 1:05 | Jonas schaut auf, die Seite reißt, der Himmel bricht |
| 1:15 | **Sieben Sekunden Schwarz ohne Ton.** Uhr der Szene und Musik warten so lange (`schwarz: [{ t, d }]` an der Szene, `_dunkel` in `szenenregie.js`) |
| 1:16 | Druckwelle, Autos fliegen, die Hochbahn entgleist |
| 1:25 | Titel wie bisher, Funke mit Axt |

Abweichungen vom Drehbuch (Vorschlag, von Justin nicht beurteilt): Der Titel steht am Ende des Films, nicht erst nach Mission 01. Die Musik bricht erst mit dem Schwarzbild ab. Der Spieler steuert in diesem Film nicht; Ruiz und die platzenden Fenster fehlen.

### Szenen in 01 und 02 (30.12.), Auftrag „alle Zwischenszenen in den ersten 20 Minuten“

| Szene | Wo | Datei | Was man sieht |
|---|---|---|---|
| `einsatz` | Anfang 01 | `szene_einsatz.js` | Rauch über den Dächern, Ruiz ruft, Jonas lässt den Kaffee stehen und rennt, das brennende Auto |
| `sekunden` | Ende 01 | `szene_sekunden.js` | Tauben und Laub bleiben stehen, Bahnsteiguhr, der Himmel bricht, sieben Sekunden nichts, Druckwelle |
| `druckwelle` | Anfang 02 | `szene_druckwelle.js` | Augen gehen auf, die Hochbahn hängt über der Straße und sackt ab, Jonas steht auf, Ruiz ruft |
| `erwachen` | Mitte 02 | `szene_erwachen.js` | Jonas greift ins Feuer, es zieht in ihn hinein, die Axt glüht |

Eingesetzt über das Feld `szene` am Filmschritt in `offenmissionen.js`; `schnitte` bleibt die Ersatzfassung, falls die Szene noch nicht geladen ist. Das brennende Auto und die Trümmer sind die der Mission. Ansehen ohne Mission: `?szene=einsatz` usw. (dort fehlt das Auto). Den Umschwung der HELIOS-Roboter erzählt der Story Designer spielbar, dazu gibt es hier keine Szene. **Funke trägt in allen Szenen seine Atemschutzmaske** (Justin, 30.12., 19:51); die Kaffeetasse hält er deshalb nur in der Hand. Offen: nach `druckwelle` hängt im Spiel kein Waggon mehr über der Straße.

### Zweite Fassung (30.12.), was aus Justins Urteil geworden ist

- **Comicseite** (`szenencomic.js`): Papier mit Fasern und Falz, Druckraster, Schraffur, gezeichnete Rahmen, gelbe Erzählerkästen, Bewegungslinien, Laub vor der Seite, Tiefe beim Schwenk. Ein Panel mit `raus` schneidet seine Figuren aus dem letzten Bild (`vorne(t)` der Szene nennt sie) und stellt sie über den Rahmen.
- **Flug ins letzte Panel**: `platzt` an der Seite. Das Papier reißt um das offene Panel weg, das lebende Bild wächst auf den ganzen Schirm, die Zeichnung löst sich in Flocken auf (`bild.js`, `uZeichnung`). Kein Schnitt bis zur Spiegelung in der Schutzbrille.
- **Goliath**: Stille und zitternde Steine, Fuß neben dem Soldaten, Fahrt nach oben, Visier, rot-schwarzes Standbild, Faustschlag, Spieler.
- **Rauch** (`szenenteile.js`): vier gemalte Wolkenformen statt Kugeln, vier Schichten; dazu `strahlen`, `beton`, `einschlag`, `voegel`.
- **Titelmoment**: goldene Splitter setzen den Namen in der Stille zusammen, danach geht die Kamera an Funkes Schulter vorbei in seine Augen.
- **Gesicht**: `blick`, `blinzeln`, `sprechen` in `szene.js` (Mund folgt dem Text), dazu bewegt `Gesicht` in `szenenfigur.js` die modellierten Augen, Brauen, Lider und den Kiefer des neuen Funke-Modells. Die Maske ist abnehmbar (`maske(an)`): im Alltag ab, im Einsatz auf.
- Ton als Datei: `node werkzeuge/szenenton.mjs goliath ton.webm`.

## Eine neue Szene bauen

1. Eine Datei `quelle/szene_name.js` mit einem Objekt: `id`, `dauer`, `marken` (benannte Zeitpunkte), `kamera` (Einstellungen: `t` Beginn, `d` Dauer, `p`→`q` Ort, `b`→`c` Blickziel, `f`→`g` Bildwinkel, `hand` Handkamera), `worte` (Untertitel), `taten` (einmalige Ereignisse; `immer` heißt: auch beim Überspringen), `seiten` (Comicseiten) und `baue(c)`.
2. `baue` legt Figuren in `c.gruppe` und gibt zurück, was je Bild passiert: `schritt(t, dt)`, `kamera(t, K)`, `beben(t)`, `male(t, comic)`, `anfang(t)`, `ende()`. Fertige Teile (Helden mit Mimik, Passanten, Rauch, Züge, Steine, Laub) liegen in `quelle/szenenteile.js` und `quelle/szenenfigur.js`.
3. In `quelle/szenen.js` eintragen. `tests/szene.test.mjs` prüft dann Lücken, Lesezeit der Untertitel und Marken von selbst.
4. Früh `regie.lade(szene)`, zum Moment `szene('name')` in `main.js` oder in einer Mission der Schritt `{ typ: 'film', szene: 'name', schnitte: [einfache Fassung] }`.
5. Ansehen: `?szene=stadt`, `?szene=befehl`, `?szene=goliath`.

Regeln: `frei` = bis dahin behält der Spieler die Kontrolle. `kurz` = Einstieg bei Wiederholung. Was eine Szene am Spiel verändert, läuft über den `Merker` und kommt beim Ende, beim Überspringen und bei einem Fehler zurück.
Überspringen: Leertaste halten. Wer im System reduzierte Bewegung eingestellt hat, bekommt den Film beim Start nicht.
Ist eine Szene noch nicht geladen, spielt die einfache Fassung aus `schnitte`; Goliath tritt dann auf wie zuvor. Im Koop spielt die Goliath-Szene nicht.

## Justins Urteil zur ersten Fassung (30.12.2026, 10:34, im Wortlaut)

Die Richtung der Cutscenes gefällt mir deutlich besser als die der Abschlussseite. Besonders die Kombination aus Comic-Panels und echten 3D-Ingame-Sequenzen passt zu PANTHEON. Daraus könnte eine eigene visuelle Handschrift entstehen.

Anhand der Einzelbilder sehe ich allerdings noch einiges an Verbesserungspotenzial.

**1. Das Intro – eine lebendige Comicseite.** Die beigefarbenen Seiten mit den einzelnen Bildern sind eine gute Grundlage, wirken aber noch etwas leer. Ich würde ergänzen:

* Leicht strukturierte, cremeweiße Papieroberfläche.
* Unregelmäßige, schwarze Panel-Rahmen.
* Dezente Druckraster und Schraffuren.
* Handgezeichnete Bewegungslinien.
* Gelbe Erzählerkästen mit kräftiger Typografie.
* Figuren, die teilweise über die Panelgrenzen hinausragen.
* Parallaxenbewegungen zwischen Vorder- und Hintergrund.

Der wichtigste Übergang: Die Kamera fährt in das letzte Comic-Panel hinein. Die Konturen lösen sich auf und das Bild geht nahtlos in die dreidimensionale Spielwelt über.

**2. Funke – hier fällt das Charaktermodell auf.** Gerade bei den Nahaufnahmen wird sichtbar, dass die Umgebung hochwertiger wirkt als das Gesicht von Funke. Ich würde verbessern:

* Anatomisch ausgearbeitete Gesichtszüge.
* Bewegliche Augenbrauen und Augenlider.
* Natürlichere Blickrichtungen.
* Modellierten Vollbart mit einzelnen Haargruppen.
* Sichtbare Lippenbewegungen bei Dialogen.
* Kleine Kopfbewegungen beim Sprechen.
* Stofffalten an der Feuerwehruniform.
* Gebrauchsspuren am Helm.
* Dezente Rußspuren im Gesicht.

Die Nahaufnahmen müssen qualitativ überzeugen, weil der Spieler dort besonders auf die Figur achtet.

**3. Kameraführung.** Viele Einstellungen wirken auf dem Sammelbild sehr frontal. Ich würde mehr mit filmischer Bildkomposition arbeiten.

| Situation | Kameraperspektive |
|---|---|
| Brooklyn vor der Katastrophe | Langsame Kamerafahrt über die Dächer |
| Feuerwache | Perspektive auf Augenhöhe eines Kindes |
| Funke erhält den Notruf | Nahaufnahme des Funkgeräts |
| Dimensionsriss öffnet sich | Spiegelung im Helmvisier oder Schaufenster |
| Funke greift zur Axt | Detailaufnahme seiner Hand |
| Helden stellen sich auf | Langsame Fahrt aus niedriger Perspektive |
| Goliath erscheint | Kamera knapp über dem Asphalt |
| Kampf beginnt | Nahtloser Übergang in die Ego-Perspektive |

**4. Goliaths Auftritt – der stärkste Teil.** Die letzten Bilder gefallen mir am besten. Der Größenunterschied, die Feuerwache und das Boss-Artwork funktionieren bereits gut. Ich würde seinen Auftritt noch bedrohlicher inszenieren.

* Sekunde 0–2: Die Musik verstummt. Kleine Steine auf dem Asphalt beginnen zu zittern.
* Sekunde 2–4: Ein gewaltiger Fuß schlägt neben einem AEGIS-Soldaten auf. Eine Druckwelle schleudert Staub zur Seite.
* Sekunde 4–6: Die Kamera fährt langsam an Goliaths Körper nach oben. Hydraulikzylinder bewegen sich. Die Kühlung öffnet sich.
* Sekunde 6–8: Sein rotes Visier aktiviert sich. Er dreht seinen Kopf direkt zum Spieler.
* Sekunde 8–10: Das Bild friert für einen kurzen Moment ein. Der Hintergrund verwandelt sich in eine rot-schwarze Comicgrafik. GOLIATH / AEGIS SIEGE PLATFORM 01 / „Civilian protection protocol revoked.“

Danach schlägt Goliath seine Faust in den Boden und der Spieler übernimmt unmittelbar die Kontrolle.

**5. Rauch und Zerstörung.** Die Rauchwolke vor der Feuerwache wirkt momentan sehr kompakt und kugelförmig.

* Unterschiedlich große Rauchschichten.
* Bodennaher Staub.
* Einzelne Betonfragmente.
* Durchscheinende Sonnenstrahlen.
* Langsam herabfallende Trümmer.
* Sichtbare Einschlagstelle.
* Kurzzeitig vibrierende Fensterscheiben.
* Aufgescheuchte Tauben.

**6. Das PANTHEON-Logo.** Die Einstellung mit den drei Helden und dem Logo ist eine sehr gute Idee für das Ende des Intros. Ich würde daraus einen echten Titelmoment machen:

* Funke steht vorne in der Mitte.
* Ballast leicht versetzt hinter ihm.
* Patch schwebt oder steht seitlich auf einem Fahrzeug.
* Der Dimensionsriss öffnet sich vollständig.
* Die Umgebung wird kurz langsamer.
* Goldene Fragmente setzen das PANTHEON-Logo zusammen.
* Das Hauptmotiv des Soundtracks setzt ein.

Anschließend geht die Kamera direkt hinter Funke und in die Ego-Perspektive über.

**7. Bewertung anhand des Sammelbildes.** Storytelling-Konzept 9, Comic-Intro 7, Brooklyn 9, Kameraeinstellungen 7, Gesicht von Funke 5, Goliath-Modell 9, Bossinszenierung 8, Titelmoment 8 (je von 10).

Animationen, Timing und Sound kann ich anhand der Einzelbilder noch nicht bewerten. Ich würde jetzt vor allem in Charakteranimationen, Gesichter, Kameraführung und Beleuchtung investieren. Die grundlegende Inszenierung steht bereits. Besonders die Verbindung zwischen Comicseiten und der spielbaren 3D-Welt könnte zu einem Markenzeichen von PANTHEON werden.

## Justins Konzept im Wortlaut

Ja, unbedingt. Aber PANTHEON braucht kurze, außergewöhnlich inszenierte Cutscenes, die zu unserem Comic-Look passen. Gerade unsere Story mit Funke, Ballast, Patch und der Fracture bietet dafür enormes Potenzial.

Ich würde drei verschiedene Arten kombinieren.

### 1. Interaktive Ingame-Cutscenes

Das sollte den größten Teil unserer Inszenierung ausmachen. Der Spieler behält die Kontrolle über seinen Charakter.

Beispiele:

* Der Himmel zerbricht während eines normalen Spaziergangs.
* Eine Hochbahn entgleist direkt über dem Spieler.
* Goliath durchbricht eine Gebäudefassade.
* Ein Roboter greift einen Zivilisten an.
* Ballast hält einen herabstürzenden Waggon auf.
* Eine komplette Straße beginnt zu schweben.

Die Kamera kann sich leicht zum Ereignis orientieren, ohne dem Spieler die Kontrolle zu entreißen.

### 2. Animierte Comic-Cutscenes

Das wäre meine Lieblingslösung für PANTHEON. Sie passt zu unserer Identität und ist besonders interessant für ein Browsergame.

Wir verwenden hochwertige, handgezeichnet wirkende Illustrationen mit:

* Beweglichen Comicpanels.
* Animierten Gesichtern.
* Räumlichen Vorder- und Hintergrundebenen.
* Gezeichneten Geschwindigkeitseffekten.
* Sprechblasen bei besonderen Momenten.
* Dynamischen Kamerafahrten.
* Rasterpunkten und Schraffuren.
* Synchronisierten Dialogen.
* Übergängen direkt ins Gameplay.

Diese Art eignet sich besonders für Rückblenden, Herkunftsgeschichten und emotionale Momente.

### 3. Cinematische 3D-Cutscenes

Für besonders wichtige Begegnungen verwenden wir unsere tatsächlichen 3D-Modelle.

* Heldenvorstellungen.
* Erste Begegnung des Teams.
* Bossauftritte.
* Große Wendepunkte.
* Finale der Kampagne.

Hier können wir höherwertige Charaktermodelle, spezielle Beleuchtung und individuelle Animationen einsetzen.

### 4. Diese Cutscenes würde ich unbedingt einbauen

#### 01 – The City That Broke

Dauer: 60–90 Sekunden
Musik: The City That Broke
Gefühl: Geborgenheit, Faszination, dann Angst.

Brooklyn an einem gewöhnlichen Herbstnachmittag.

* Ein Café öffnet seine Türen.
* Kinder laufen über einen Zebrastreifen.
* Ballast fährt seine U-Bahn.
* Seine Tochter malt ein Bild.
* Patch repariert eine Straßenlaterne.
* Jonas sitzt vor der Feuerwache und trinkt Kaffee.

Plötzlich bleiben einzelne Regentropfen beziehungsweise Herbstblätter in der Luft stehen.

Eine Straßenlaterne beginnt zu flackern.

Eine Tasse fällt vom Tisch – und bleibt wenige Zentimeter über dem Boden stehen.

Alle Geräusche verstummen.

Jonas blickt nach oben.

Ein goldener Riss zieht sich durch den Himmel.

Die Musik zerbricht.

Dann beginnt die Fracture.

Beim großen orchestralen Einsatz erscheint das PANTHEON-Logo.

#### 02 – Der verweigerte Befehl

Dauer: 30–45 Sekunden
Gefühl: Wut, Entschlossenheit, Heldentum.

Jonas steht vor einem teilweise eingestürzten Gebäude.

Über Funk meldet sich AEGIS.

„Einheit Neun. Rückzug. Der Sektor wird versiegelt.“

Aus einem Fenster hört man einen Hilferuf.

Jonas: „Da sind noch Menschen drin.“

AEGIS: „Diese Verluste wurden einkalkuliert. Bestätigen Sie den Rückzug.“

Jonas nimmt langsam sein Funkgerät vom Gürtel.

Jonas: „Nein.“

Er lässt es fallen.

Seine Handschuhe beginnen zu glühen. Die Schneide seiner Axt entzündet sich.

Die Kamera fährt hinter seine Schulter und geht direkt in die Ego-Perspektive über.

Der Spieler übernimmt und muss die Menschen selbst retten.

#### 03 – Der letzte Zug

Dauer: 45–60 Sekunden
Stil: Animierter Comic
Gefühl: Hilflosigkeit und Verlust.

Ballast fährt seine reguläre Strecke.

Seine Tochter sitzt hinter ihm und zeigt ihm eine Zeichnung.

„Papa, guck mal. Das bist du.“

Die Fracture beginnt.

Die Schienen lösen sich aus ihren Verankerungen.

Ballast zieht die Notbremse.

Die Comicpanels zerbrechen auseinander. Einzelne Bilder zeigen seine Hand am Bremshebel, die Zeichnung, schwebende Fahrgäste und den aufreißenden Himmel.

Schwarzbild.

Ballast wacht in einem zerstörten Waggon auf.

Der Zug ist leer.

Auf dem Boden liegt die Zeichnung seiner Tochter.

#### 04 – Ein Ersatzteil

Dauer: 25–35 Sekunden
Gefühl: Humor und Sympathie.

Funke entdeckt Patch unter einem zerstörten Fahrzeug.

Funke: „Brauchst du Hilfe?“

Patch: „Nein. Ich führe eine Reparatur durch.“

Funke: „Seit wann?“

Patch: „Drei Tage, sieben Stunden und zwölf Minuten.“

Funke hebt das Fahrzeug an.

Patch kommt darunter hervor, betrachtet Funkes beschädigtes Gewehr und beginnt sofort, daran herumzuschrauben.

Patch: „Du allerdings schon.“

#### 05 – Die erste Begegnung mit Ballast

Dauer: 20–30 Sekunden
Gefühl: Überraschung und Macht.

Ein schwerer AEGIS-Roboter rennt auf Funke zu.

Eine gewaltige mechanische Faust schlägt ihn seitlich durch eine Ladenfront.

Die Kamera zeigt zunächst ausschließlich zwei massive Magnetstiefel. Dann die Hydraulikarme, die drei Rotoren und schließlich Ballasts Gesicht.

Er richtet seine Mütze.

Ballast: „Ist der Zug nach Manhattan schon durch?“

Funke: „Ich glaube, der fliegt gerade über uns.“

Beide schauen nach oben.

Ein schwebender Waggon zieht über die Straße.

#### 06 – Goliath

Dauer: 12–18 Sekunden
Gefühl: Einschüchterung.

Während des Gameplays beginnt der Boden zu beben.

Ein AEGIS-Trooper blickt zurück.

Dann wird er von einer gigantischen mechanischen Hand zur Seite geschoben.

Goliath tritt durch eine Rauchwolke. Sein Schild klappt auseinander, die Hydraulik verriegelt sich und sein Sensor leuchtet auf.

Für einen kurzen Augenblick verwandelt sich das Bild in eine gezeichnete Comicillustration.

GOLIATH
AEGIS Siege Platform 01

Die Musik setzt ein. Der Kampf beginnt.

#### 07 – Eine andere Realität

Dauer: 40–60 Sekunden
Gefühl: Unbehagen und Neugier.

Die drei Helden betreten erstmals eine stabile Fracture.

Auf der anderen Seite befindet sich dasselbe Brooklyn.

Die Stadt ist vollkommen intakt.

Menschen unterhalten sich, Cafés sind geöffnet und die Hochbahn fährt.

Dann begegnet Jonas einer anderen Version seiner selbst.

Dieser trägt eine AEGIS-Uniform.

Alternativer Jonas: „Du bist also derjenige, der zurückgegangen ist.“

Diese Szene wäre ein hervorragender Wendepunkt für die Geschichte.

#### 08 – Die Feuerwache

Dauer: 30–45 Sekunden
Gefühl: Freundschaft und Geborgenheit.

Eine ruhige Szene zwischen zwei größeren Missionen.

Ballast versucht, mit seinen mechanischen Händen eine kleine Kaffeetasse zu halten.

Patch repariert ein Radio.

Funke sitzt auf einem alten Feuerwehrfahrzeug.

Das Radio beginnt wieder zu funktionieren.

Für einen Moment hört man ganz normale Musik, während die drei gemeinsam auf die Stadt schauen.

Solche Szenen sind wichtig, damit uns die Charaktere später emotional etwas bedeuten.

### 5. Besondere Cutscenes im Infinity-Modus

Hier würde ich wesentlich kürzere Inszenierungen verwenden.

| Ereignis | Dauer |
|---|---|
| Erstes Betreten einer Dimension | 5–8 Sek. |
| Erste Begegnung mit dem Sammler | 10–15 Sek. |
| Legendäre Kartenfusion | 1–2 Sek. |
| Göttliches Gesetz | 2–3 Sek. |
| Bossvorstellung | 5–8 Sek. |
| Neue Parallelwelt | 3–5 Sek. |
| Begegnung mit dem eigenen Echo | 10–15 Sek. |
| Erfolgreiche Extraktion | 8–12 Sek. |

Bei wiederholten Runs werden bereits bekannte Inszenierungen automatisch verkürzt oder übersprungen.

### 6. Nahtlose Übergänge ins Gameplay

Das würde ich zu einem Markenzeichen machen.

Vom Comic ins Spiel

1. Man sieht Funke als gezeichnete Figur.
2. Die Kamera bewegt sich durch das Comicpanel.
3. Die gezeichnete Welt geht in die dreidimensionale Spielwelt über.
4. Funke zieht sein Gewehr.
5. Die Kamera fährt in die Ego-Perspektive.
6. Der Spieler übernimmt ohne sichtbaren Ladebildschirm.

Vom Spiel in den Comic

Beim entscheidenden Bossangriff friert das Bild kurz ein. Die Szene erhält gezeichnete Konturen, Rasterpunkte und einen dynamischen Comicrahmen.

Anschließend wird dieser Moment Teil der persönlichen Comicseite des Spielers.

### 7. Technische Umsetzung im Browser

Ich würde möglichst viel direkt innerhalb unserer Engine inszenieren.

| Technik | Verwendung | Leistungsbedarf |
|---|---|---|
| 2D-Comicpanels | Rückblenden und Herkunftsgeschichten | Sehr gering |
| 2,5D-Parallax-Szenen | Emotionale Zwischensequenzen | Gering |
| Animierte 3D-Modelle | Dialoge und Begegnungen | Mittel |
| Kamerafahrten | Bossvorstellungen | Gering bis mittel |
| Vorgerenderte Videos | Besonders aufwendige Schlüsselszenen | Zusätzlicher Download |

Dazu brauchen wir ein wiederverwendbares Cutscene-System mit:

* Kamerapositionen und Kamerafahrten.
* Zeitgesteuerten Animationen.
* Gesichtsausdrücken.
* Dialogen und Untertiteln.
* Musiksynchronisation.
* Lichtwechseln.
* Partikeleffekten.
* Überspringfunktion.
* Automatischem Vorladen.
* Zuverlässiger Wiederherstellung des Spielzustands.

### 8. Wie viele Cutscenes brauchen wir?

Für eine erste vollständige Kampagne würde ich ungefähr diesen Umfang anstreben.

| Art | Anzahl |
|---|---|
| Großes Intro | 1 |
| Helden-Herkunftsgeschichten | 3 |
| Heldenbegegnungen | 2–3 |
| Missionsübergänge | 6–10 |
| Bossvorstellungen | 4–6 |
| Emotionale Zwischenszenen | 3–5 |
| Große Wendepunkte | 2–3 |
| Finale | 1 |
| Abspann und geheime Szene | 1 |

Insgesamt ungefähr 12–20 Minuten inszenierte Geschichte, abhängig von der Kampagnenlänge.

Mein Vorschlag für den Anfang: Wir setzen zuerst drei Cutscenes auf höchstem Niveau um.

1. The City That Broke – unser großes musikalisches Intro.
2. Der verweigerte Befehl – Funkes Ursprung mit nahtlosem Gameplay-Übergang.
3. Goliath – eine spektakuläre Bossvorstellung mit Comic-Freeze-Frame.

Damit hätten wir für jede unserer drei Inszenierungsarten eine Referenz und könnten früh beurteilen, wie hochwertig sich PANTHEON tatsächlich anfühlt.
