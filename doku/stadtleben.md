# PANTHEON – Stadtleben: Marken, Medien und versteckte Geschichten

> `stadtleben_daten.js` und `stadtleben_geschichten.js`: Seit 31.12. aus dem Code entfernt (Justin: „verkehr alles was man nicht braucht weg“), Stand davor: Commit `bbee5db`.

> **Hinweis (30.12.2026):** Dieses Dokument ist Justins Entwurf im Wortlaut. Seither gilt: Statt Ricochet ist der überarbeitete **Funke** spielbar, der Feuerwehrmann Jonas mit Sturmgewehr und Axt. **Ballast und Patch** sind als spielbare Helden vorerst pausiert, in der Geschichte bleiben sie erhalten. Wo der Text Ricochet nennt, gilt in den Spieldaten Funke. Die Inhalte für Brooklyn aus Abschnitt 12 stehen als Daten in [quelle/stadtleben_daten.js](../quelle/stadtleben_daten.js).

Genau das würde PANTHEON noch fehlen: eine eigene Popkultur, Wirtschaft, Medienlandschaft und Alltagsgeschichte. Die Stadt sollte den Eindruck vermitteln, dass sie bereits Jahrzehnte vor der Fracture existiert hat.

Die Spieler sollen freiwillig Zusammenhänge entdecken können, ohne dass ihnen dafür ständig Missionsmarker angezeigt werden.

## 1. Eigene wiederkehrende Marken

Jede Marke bekommt ein eigenes Logo, eine Farbpalette, Werbeslogans, Produkte und eine kleine Hintergrundgeschichte.

| Marke | Branche | Slogan |
|---|---|---|
| FIZZ! | Softdrinks | Reality can wait. |
| BUNNY’S | Fast Food | Hop in. Pig out. |
| NIMBUS | Smartphones und Elektronik | Closer than ever. |
| BRICK & BEAN | Kaffeehauskette | Built for mornings. |
| MOTORHEAD | Werkstätten | We fix your mistakes. |
| RUSH | Lieferdienst | Yesterday would be better. |
| TITAN | Sportbekleidung | Earn your limits. |
| ORBIT | Öffentlicher Nahverkehr | Always connected. |
| WAVE 44 | Radiosender | The sound of New York. |
| THE DAILY PULSE | Zeitung | What the city knows. |
| LUMEN | Energieversorgung | Powering tomorrow. |
| HELIOS | Forschung und Technologie | Humanity. Elevated. |
| GOODBOY | Sicherheitsrobotik | Your family’s best friend. |
| SECOND CHANCE | Versicherung | Because life happens. |
| CLOUD NINE | Freizeitparks | Above everything. |

### Markenauswahl für Brooklyn (30.12.2026)

Justin hat eine zweite Liste geschickt (SUNBURST, BOLT, BIG AL’S, NIGHT OWL, METRO 9, HALO, PIGEON, BRICK & BEAN) und die Auswahl freigegeben, damit es nicht zu viele werden. In Brooklyn gelten genau **zwölf Marken**:

FIZZ!, BOLT, BUNNY’S, BRICK & BEAN, NIGHT OWL, NIMBUS, RUSH, ORBIT, WAVE 44, METRO 9, THE DAILY PULSE, HELIOS.

| Neu aus Liste 2 | Branche | Logo (Justin) | Slogan (Vorschlag) |
|---|---|---|---|
| BOLT | Energydrinks | Blauer Blitz | No sleep. No limits. |
| NIGHT OWL | Convenience Store | Violette Eule | Open when you need us. |
| METRO 9 | Nachrichtensender | Rote Neun | Your city. Your news. |

**Gestrichen:** SUNBURST, BIG AL’S, PIGEON, HALO.
**Für spätere Stadtteile vorgemerkt:** MOTORHEAD, TITAN, LUMEN, GOODBOY, SECOND CHANCE, CLOUD NINE (in `quelle/stadtleben_daten.js` als `MARKEN_SPAETER` und `PLAKATE_SPAETER`).

### Beispiel – FIZZ!

Eine knallige türkis-pinke Getränkemarke mit einem überdrehten Maskottchen.

Du findest sie überall:

* Getränkeautomaten.
* Dosen auf Fensterbänken.
* Werbetafeln.
* Lieferwagen.
* Kühlschränken.
* Sonnenschirmen.
* Mitarbeiteruniformen.
* Straßenmülleimern.

Der Werbeslogan lautet Reality can wait.

Nach der Fracture hat jemand daruntergesprüht:

„Apparently not.“

Später entdeckt man, dass FIZZ! zum HELIOS-Konzern gehört und eine experimentelle Getränkesorte kurz vor der Katastrophe zurückgerufen wurde.

Ob das etwas mit der Fracture zu tun hat, kann der Spieler selbst herausfinden.

---

## 2. Veranstaltungen, die überall angekündigt werden

Die Stadt bekommt einen eigenen Veranstaltungskalender. Poster verweisen auf Orte, die tatsächlich existieren.

| Veranstaltung | Datum 2034 | Ort |
|---|---|---|
| Brooklyn Street Festival | 19. Oktober | Brooklyn |
| The Last Performance | 17. Oktober | Broadway |
| HELIOS Tomorrow Expo | 18. Oktober | Manhattan |
| Midnight Madness Basketball | 22. Oktober | Brooklyn |
| Autumn Lights Festival | 25. Oktober | Central Park |
| FIZZ! Summer Never Ends | 26. Oktober | Coney Island |
| New York Marathon | 5. November | Stadtweit |
| Wave 44 Halloween Special | 31. Oktober | Radiostation |
| Future Robotics Convention | 12. November | Roosevelt Island |

Die Fracture ereignet sich am 17. Oktober 2034 um 18:42 Uhr.

Viele dieser Veranstaltungen werden niemals stattfinden.

### Beispiel – Brooklyn Street Festival

Überall hängen bunte Poster mit einem angekündigten Straßenfest.

Auf dem eigentlichen Festplatz findet man:

* Eine halb aufgebaute Bühne.
* Noch verschlossene Getränkekisten.
* Zusammengeklappte Marktstände.
* Ein unfertiges Wandgemälde.
* Eine Liste mit auftretenden Musikern.
* Eine Kinderhüpfburg.
* Einen verlassenen Fotostand.

Im späteren Verlauf können die Bewohner das Straßenfest tatsächlich nachholen, wenn genügend Menschen und Ressourcen gerettet wurden.

Ein wunderschöner ruhiger Moment zwischen zwei größeren Storymissionen.

---

## 3. Versteckte Geschichten – Environmental Storytelling

Ich würde mindestens 30 kleine Geschichten über die Stadt verteilen.

Einige sind lustig, andere traurig, manche führen zu großen Enthüllungen.

### Geschichte 01 – Der letzte Lieferauftrag

Überall in Brooklyn liegen Pakete des Lieferdienstes RUSH.

Ein besonderes Paket besitzt eine handgeschriebene Notiz.

„Bitte bei meiner Mutter abgeben. Sie hört die Klingel nicht mehr.“

Folgt man der Adresse, findet man eine Wohnung mit einer Geburtstagstorte, einem gedeckten Tisch und mehreren ungeöffneten Briefen.

Im Untergeschoss von Station 9 trifft man später eine ältere Dame, die auf ihren Sohn wartet.

Der Spieler kann ihr das Paket freiwillig übergeben.

Keine Questanzeige. Kein großer Belohnungsbildschirm.

Sie öffnet es und stellt ein Familienfoto neben ihr Bett.

### Geschichte 02 – Die vermisste Katze

Auf zahlreichen Laternen hängen Suchplakate.

MISSING – MR. PICKLES

Eine dicke orangefarbene Katze mit einem blauen Halsband.

Im Laufe des Spiels findet man:

* Pfotenabdrücke auf einem Autodach.
* Eine umgeworfene Thunfischdose.
* Eine aufgerissene Futterpackung.
* Die Katze schlafend auf einem warmen Generator.

Bringt man sie zurück, lebt sie anschließend in Station 9.

Patch entwickelt eine besondere Beziehung zu ihr.

Patch: „Der kleine orange Mitarbeiter hat heute bereits 16 Stunden geschlafen.“

### Geschichte 03 – Die zehnte Etage

Ein Wohngebäude besitzt laut Bauplan neun Stockwerke.

Der Aufzug hat allerdings einen zehnten Knopf.

Drückt man ihn, öffnet sich die Tür zu einer vollständig eingerichteten Wohnung aus einer anderen Realität.

Dort hängt ein Foto von Ricochet, Ballast und Patch.

Aufgenommen zwei Jahre vor ihrer ersten Begegnung.

Es gibt zunächst keine weitere Erklärung.

### Geschichte 04 – Die Wettervorhersage

Auf alten Zeitungen findet man verschiedene Wetterberichte für den 17. Oktober.

Ein Meteorologe von Wave 44 berichtete bereits drei Tage vor der Katastrophe von ungewöhnlichen goldenen Wolkenformationen.

Seine letzte Radiosendung wurde vorzeitig beendet.

In seinem Büro findet man ein Schreiben von HELIOS, das ihn zur Verschwiegenheit auffordert.

### Geschichte 05 – Das Restaurant am Ende der Zeit

Ein kleines chinesisches Restaurant befindet sich in einer Zeitschleife von 47 Sekunden.

Ein Koch bereitet immer wieder dieselbe Mahlzeit zu.

Die Gäste lachen über denselben Witz.

Eine Kellnerin lässt einen Teller fallen.

Nach mehreren Wiederholungen schaut die Kellnerin plötzlich direkt zum Spieler.

„Du bist neu hier.“

### Geschichte 06 – Die Hochzeit

Auf einer Dachterrasse entdeckt man eine verlassene Hochzeitsfeier.

* Blumenschmuck.
* Eine unberührte Hochzeitstorte.
* Eine Kamera auf einem Stativ.
* Zwei Eheringe.
* Eine Gästeliste.

Die Kamera zeigt das letzte Foto vor der Fracture.

Später kann man beide Ehepartner in unterschiedlichen Realitäten finden und wieder zusammenbringen.

### Geschichte 07 – Der letzte Highscore

In einer Spielhalle hält ein Spieler namens KAI_473 sämtliche Highscores.

Das Merkwürdige daran ist, dass einige Rekorde aus der Zukunft stammen.

Auf verschiedenen Automaten finden sich Hinweise auf frühere Zeitlinien von Kairos.

### Geschichte 08 – Der HELIOS-Spielplatz

Ein Spielplatz wurde von HELIOS finanziert.

Seine Spielgeräte besitzen exakt dieselben geometrischen Formen wie die später auftauchenden Correctors.

Unter dem Klettergerüst befindet sich ein versteckter Aether-Sensor.

### Geschichte 09 – Der Mann mit dem Regenschirm

Ein Mann mit einem roten Regenschirm ist in unterschiedlichen Stadtvierteln zu sehen.

Er steht immer in der Entfernung.

Versucht man, ihn zu erreichen, verschwindet er hinter einer Ecke.

Auf alten Fotografien aus den 1920er-Jahren ist derselbe Mann zu erkennen.

### Geschichte 10 – Die perfekte Wohnung

In einem beschädigten Hochhaus befindet sich eine einzige völlig intakte Wohnung.

Der Kühlschrank ist gefüllt.

Der Fernseher läuft.

Die Bewohner führen ein ganz normales Leben.

Durch ihre Fenster sieht man ein unzerstörtes New York.

Verlässt man die Wohnung wieder, ist draußen alles wie zuvor.

---

## 4. Eigene Medienlandschaft

### WAVE 44 – The Sound of New York

Den bereits im bisherigen Spiel vorhandenen Radiosender würde ich unbedingt behalten.

Er ist die Stimme der Stadt.

#### Moderatoren

| Name | Persönlichkeit |
|---|---|
| Benny Kranich | Sarkastischer Moderator mit schwarzem Humor |
| Maya Reed | Investigative Reporterin |
| DJ Orbit | Überdrehter Musikmoderator |
| Dr. Simon Bell | Wissenschaftler mit zunehmend absurden Theorien |
| Frankie Lopez | Verkehrsmeldungen und lokale Geschichten |

#### Sendungen

* Nachrichten.
* Interviews mit Überlebenden.
* Verkehrsmeldungen.
* Wetterberichte.
* Werbespots.
* Verschwörungstheorien.
* Zuhöreranrufe.
* Sportergebnisse.
* Vermisstenmeldungen.
* Kommentare zu den Aktionen der Helden.

#### Beispiel nach einem Bosskampf

„Guten Morgen, Brooklyn. Die gute Nachricht zuerst. Die Brücke ist wieder geöffnet. Die schlechte Nachricht ist, dass sich ein zwölf Meter großer Militärroboter inzwischen über drei Fahrspuren verteilt.“

Patch kommentiert:

„Technisch gesehen sind es nur zweieinhalb.“

Der Radiosender reagiert auf die Geschichte.

---

## 5. Zeitungen mit fortlaufenden Geschichten

### THE DAILY PULSE

Die Zeitung erscheint in verschiedenen Ausgaben, die chronologisch aufeinander aufbauen.

| Datum | Schlagzeile |
|---|---|
| 12. Oktober | HELIOS verspricht Energie für eine neue Generation |
| 14. Oktober | Ungewöhnliche Messwerte unter Manhattan |
| 15. Oktober | Wissenschaftler verschwindet nach Pressekonferenz |
| 16. Oktober | Bürgermeister eröffnet Atlas Monument |
| 17. Oktober | Heute beginnt die Zukunft |
| 18. Oktober | Keine reguläre Ausgabe |
| Spätere Notausgabe | NEW YORK IS STILL HERE |

Nach der Katastrophe veröffentlicht der Underground eine eigene improvisierte Zeitung.

Darin erscheinen später Berichte über die Spieler.

* „Unbekannter Mann rettet zwölf Menschen mit bloßen Händen.“
* „Wer ist der kleine Roboter von Station 9?“
* „Ehemaliger AEGIS-Soldat wird zum Volkshelden.“
* „Brooklyn Bridge endlich wieder passierbar.“

Der Spieler kann die Entwicklung der öffentlichen Meinung mitverfolgen.

---

## 6. Eigene Sportvereine und Popkultur

### Sportmannschaften

| Mannschaft | Sport | Farben |
|---|---|---|
| Brooklyn Brawlers | Basketball | Orange, Schwarz |
| Manhattan Meteors | Basketball | Blau, Weiß |
| New York Titans | American Football | Rot, Gold |
| Queens Kings | Baseball | Violett, Weiß |
| Harbor Sharks | Eishockey | Türkis, Schwarz |

Überall hängen Trikots, Poster und Fanartikel.

Ballast ist beispielsweise leidenschaftlicher Brooklyn-Brawlers-Fan. Ricochet unterstützt die Manhattan Meteors.

Daraus entstehen wiederkehrende Diskussionen.

### Filme innerhalb der Spielwelt

* Attack of the Giant Pigeon
* Detective Midnight
* The Last Astronaut
* Love at Terminal 9
* Space Janitor III
* The Incredible Adventures of Captain Voltage

Diese Filme erhalten eigene Kinoplakate, Werbetafeln, Spielzeugfiguren und Sammelkarten.

### Comics innerhalb des Spiels

Hier würde ich die alten Helden deines bisherigen Shooter-Projekts wiederverwenden.

#### IRON PANTHEON

Eine erfolgreiche Comicreihe innerhalb der Spielwelt.

* Funke
* Granit
* Volta
* Origami
* Schwarm
* KERN

Man kann ihre Comics im Kiosk kaufen oder in Wohnungen finden.

Später entdeckt man, dass einzelne Comicgeschichten Ereignisse aus alternativen Realitäten erstaunlich genau vorhergesagt haben.

So bleibt dein bisheriges Spiel ein Teil des neuen Universums.

---

## 7. Humor und gesellschaftliche Satire

PANTHEON darf sich selbst gelegentlich auf die Schippe nehmen.

### Werbeplakate

**HELIOS**

THE FUTURE IS IN SAFE HANDS.

Direkt dahinter schwebt ein zerstörtes Hochhaus.

**SECOND CHANCE Insurance**

„We cover everything.“

Im Kleingedruckten:

„Excluding dimensional collapse, temporal displacement and acts of artificial gods.“

**RUSH Delivery**

„Delivered before you order.“

Ein Lieferwagen steckt halb in einer Gebäudewand.

**GOODBOY Robotics**

„He wouldn’t hurt a fly.“

Darunter steht ein zerstörter aggressiver Roboterhund.

**NIMBUS**

„Introducing Nimbus 16. Now available in a slightly different blue.“

**BUNNY’S Burger**

„Our meat is 100% from this dimension.“

---

## 8. Wiederkehrende NPCs

Ich würde etwa 15–20 besonders ausgearbeitete Nebenfiguren entwickeln, die über mehrere Missionen hinweg auftauchen.

| NPC | Geschichte |
|---|---|
| Mr. Alvarez | Betreiber der Bodega |
| Rosie | Ältere Dame, die alle Helden bemuttert |
| Benny Kranich | Radiomoderator von Wave 44 |
| Maya Reed | Reporterin auf der Suche nach HELIOS-Geheimnissen |
| Theo | Kind, das Patch für seinen besten Freund hält |
| Mr. Pickles | Die orangefarbene Katze |
| Captain Ruiz | Feuerwehrmann und Leiter der Rettungskräfte |
| June Park | Mechanikerin im Hauptquartier |
| Leonard Finch | Verschwörungstheoretiker, der überraschend oft recht hat |
| Eddie | RUSH-Lieferfahrer, der weiterhin seine Pakete zustellt |
| Nina | Straßenkünstlerin, die die Geschichte der Stadt dokumentiert |

### Beispiel – Nina

Zu Beginn des Spiels malt Nina ein Wandgemälde von Brooklyn.

Nach jeder wichtigen Mission erweitert sie es.

* Nach Mission 3 erscheint Goliath.
* Nach Mission 5 werden gerettete Bewohner ergänzt.
* Nach Mission 8 malt sie den verschwundenen Zug.
* Nach Mission 12 erscheinen die Correctors.
* Nach dem Finale zeigt das Bild die gesamte Geschichte des Spielers.

Je nach Entscheidungen verändert sich das fertige Kunstwerk.

---

## 9. Graffiti mit eigener Geschichte

Auch Graffiti sollten eine Bedeutung haben.

| Gruppierung | Typische Motive |
|---|---|
| Underground | Gebrochene Ketten und offene Augen |
| Ascension | Goldene Kronen und Heiligenscheine |
| HELIOS-Gegner | Durchgestrichene Sonnen |
| Basketballfans | Mannschaftslogos |
| Jugendliche | Eigene Tags und Comicfiguren |
| Überlebende | Vermisstenmeldungen und Warnungen |

Einzelne Graffiti werden während der Kampagne übermalt oder ergänzt.

Beispielsweise:

Mission 1

GODS DON’T EXIST.

Mission 6

GODS DON’T EXIST.
THEN WHAT ARE THEY?

Mission 12

GODS DON’T EXIST.
THEN WHAT ARE THEY?
SCARED.

---

## 10. Das versteckte große Mysterium

### Die Zahl 11

Ich würde über das gesamte Spiel hinweg kleine Hinweise auf die elf weiteren Pantheon-Einheiten verteilen.

* Elf Sekunden dauerte die Fracture.
* Elf goldene Sterne im alten HELIOS-Logo.
* Elf fehlende Seiten eines Forschungsberichts.
* Elf markierte Städte auf einer Weltkarte.
* Elf unbeantwortete Anrufe auf Vales Telefon.
* Elf ungewöhnliche Signale im Radiosender.
* Elf unterschiedliche Symbole in einem alten Museum.
* Elf leere Plätze in einer geheimen HELIOS-Konferenz.

Die meisten Spieler werden das zunächst übersehen.

Beim geheimen Ende verstehen aufmerksame Spieler plötzlich die Bedeutung dieser Details.

Das würde die Community dazu bringen, eigene Theorien aufzustellen.

---

## 11. Wie wir das technisch umsetzen

Gerade für dein Browsergame ist das eine relativ effiziente Möglichkeit, die Welt deutlich hochwertiger zu gestalten.

Ich würde ein datenbasiertes System für die Hintergrundgeschichten entwickeln.

| System | Aufgabe |
|---|---|
| marken.js | Marken, Logos, Farben und Produkte |
| werbung.js | Plakate und digitale Werbetafeln |
| zeitungen.js | Zeitungsartikel und Erscheinungsdaten |
| veranstaltungen.js | Veranstaltungen, Termine und Veranstaltungsorte |
| weltgeschichten.js | Versteckte zusammenhängende Geschichten |
| bewohner.js | Wiederkehrende NPCs |
| stadtzustand.js | Veränderungen abhängig vom Spielfortschritt |
| radio.js | Dynamische Nachrichten und Werbespots |
| geheimnisse.js | Fundstücke und versteckte Zusammenhänge |

Bestehende Systeme für Funk, Ereignisse und Kampagnenfortschritt würde ich dafür erweitern.

Poster und Verpackungen können über gemeinsame Texturatlanten, Decals und wiederverwendbare Modelle realisiert werden.

---

## 12. Konkreter Umfang für dein bisheriges Brooklyn

Für den aktuellen Stadtabschnitt rund um Station 9 würde ich zunächst folgende Inhalte vorsehen.

| Inhalt | Anzahl |
|---|---|
| Wiederkehrende Marken | 12 |
| Individuelle Werbeplakate | 40 |
| Veranstaltungsplakate | 15 |
| Graffiti | 25 |
| Zeitungsausgaben | 8 |
| Unterschiedliche Produktverpackungen | 30 |
| Wiederkehrende NPCs | 8 |
| Kleine Hintergrundgeschichten | 12 |
| Versteckte HELIOS-Hinweise | 15 |
| Humorvolle Easter Eggs | 20 |
| Radiosendungen und kurze Beiträge | 30 |
| Sammelbare Comics | 10 |

### Die wichtigste Designregel

Ich würde die Hintergrundgeschichten in drei Ebenen aufteilen.

**Ebene 1 – 70 % Atmosphäre**

Marken, Produkte, Werbungen, Veranstaltungen und gewöhnliche Alltagsspuren.

**Ebene 2 – 25 % Entdeckungen**

Zusammenhängende kleine Geschichten, versteckte Interaktionen und wiederkehrende NPCs.

**Ebene 3 – 5 % große Geheimnisse**

Hinweise auf die Hauptgeschichte, alternative Realitäten, zukünftige Kampagnen und geheime Enden.

Keine leuchtenden Fragezeichen über jeder Kleinigkeit. Keine automatische Erklärung jeder Entdeckung. Keine ständigen Sammelanzeigen.

Der Spieler soll nach 50 Stunden durch eine bereits hundertmal besuchte Straße laufen und plötzlich etwas entdecken, das seine Sicht auf die gesamte Geschichte verändert.
