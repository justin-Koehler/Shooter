# PANTHEON · Weltplan

Stand 30.12.2026, Vorgabe des Auftraggebers. New York als zusammenhängende, verkleinerte Stadt, etwa 1.800 × 1.400 m, in einzeln nachladbaren Bezirken.
Jedes Viertel hat eigene Architektur, Farben, Gegnergruppe und Spielmechanik und mindestens einen Ort, den man allein an der Silhouette erkennt. Ziel: sich ohne Minimap zurechtfinden.
Straßen verlaufen organisch: Kurven, diagonale Kreuzungen, Höhenunterschiede, Hinterhöfe. Wo früher Ricochet stand, gilt Funke. Ballast und Patch ruhen zurzeit.

**Reihenfolge:** 1. neuer Stil auf dem vorhandenen Abschnitt, 2. Brooklyn Stück für Stück auf 300 × 300 m, 3. alles Weitere später.

## Verbindungen

Central Park – Broadway, Grand Central · Broadway – Times Square · Times Square – Grand Central, Empire State · Grand Central – Roosevelt Island, Empire State · Empire State – Chinatown, Reaktor · Chinatown – Wall Street, Brooklyn Bridge · Wall Street – Brooklyn Bridge, Reaktor · Brooklyn Bridge – Brooklyn · Brooklyn – Industriehafen, Station 9 · Station 9 – Grand Central

## Brooklyn jetzt: „Fulton Avenue“

Die bestehende Straße bleibt (`quelle/brooklynplan.js`). Darum herum, in dieser Reihenfolge der Wege:

| Ort | Stand |
|---|---|
| Innenhof links hinter der Bodega | begehbar |
| Station rechts an der Hochbahn, Eingang zu Sanctuary | Treppe steht, Eingang noch zu |
| Große, leicht versetzte Kreuzung am Straßenende | Kreuzung steht, Versatz offen |
| Basketballplatz mit Wohnhäusern hinter der Kreuzung | offen |
| Feuerwehrwache seitlich | offen |
| Industriegebiet mit Busdepot Richtung Wasser | Depot steht, Gebiet offen |
| Zugang zur Brooklyn Bridge dahinter | offen |
| Skyline Manhattans über dem Fluss | steht |

Weitere Orte: Polizeistation, Waschsalon, Tankstelle, Wohnanlage, Hochbahnstation, Baustelle. Besonderheiten: begehbare Läden und Wohnungen, zusammenhängende Dächer, Feuerleitern als Wege, Hochbahn als zweite Ebene. Brooklyn soll sich wie ein Zuhause anfühlen.

## Viertel

| Viertel | Mission | Fläche (m) | Stimmung | Kern |
|---|---|---|---|---|
| Brooklyn – The Beginning | 1–3 | 300 × 300 | warme Sonne, Herbstbäume, Backstein, grüne Hochbahn | Startgebiet |
| Station 9 – Sanctuary | Hauptquartier | – | erst dunkel und geflutet, wächst mit jeder geretteten Person | Bahnsteig (Treffpunkt), Kontrollraum (Missionen), Werkstatt, Wartungstunnel (Training), Krankenstation, Archiv, Zug (Räume der Helden), Maschinenraum (Infinity) |
| Brooklyn Bridge – The Divide | 3 | 350 × 60 | AEGIS-Sperre, verschobene schwebende Fahrbahn | untere Wartungsebene, Fahrbahn, Fußweg, Türme; Boss Goliath am Brooklyn-Brückenkopf, danach Blick auf Manhattan |
| Chinatown – No Man’s Land | 5 | 200 × 200 | rote Laternen, Dampf, enge Gassen, Märkte | Kellertunnel, verbundene Höfe, zerstörbare Stände, erste große Hollow-Nester, Straßenzug in Zeitschleife (Teetasse) |
| Broadway – The Last Show | 6 | 180 × 220 | Violett, Rot, Gold, Leuchtreklame | begehbares Opernhaus, Bühnenbild verschiebt sich; Marion |
| Central Park – The Overgrowth | 7 | 350 × 400 | überwuchert | Garten, Zoo, See, Forschungsstation, Wurzelnetz, riesige Eiche; Viscos |
| Grand Central – The Lost Railway | 4, 8 | 200 × 250 | drei Ebenen, vierte nur in der Fracture | Vorplatz, Halle mit Uhr, Untergrund; Züge an Wänden; Boss The Conductor |
| Roosevelt Island – Blacksite | 9 | 180 × 300 | steril, weiß, geometrisch | HELIOS-Labor, Gefängnis, Seilbahn; Schleichen, Befreien, Flucht |
| Wall Street – False Gods | 10 | 250 × 250 | Banken, Glasbrücken | HELIOS-Tower, Kampf im einstürzenden Hochhaus |
| Times Square – Judgment | 12 | 220 × 250 | riesige Werbetafeln | alle Schirme fallen aus: „REALITY INTEGRITY COMPROMISED. CORRECTION REQUIRED.“; Boss Judge, Straßen werden Wände |
| Empire State – The Crown | 14 | 150 × 150, mehrere Etagen | höchster Punkt | Halle, Aufzüge, Büros, Fassade, Plattform, Antenne; Zugang zum Riss |
| Project Pantheon – Ground Zero | 15–16 | – | Technik geht in uralte göttliche Bauten über | Labore, Reaktor, Tempel, letzte Arena außerhalb der Realität |

## Fünf Ebenen

Dächer (Abkürzungen, Geheimnisse) · Hochbahn (schnelle Wege) · Straße (Hauptkämpfe) · Innenräume (Flanken, Story) · Untergrund (U-Bahn, Hauptquartier). Dazu die Fracture, die Teile davon verändert.

## Die Stadt verändert sich

| Nach | Veränderung |
|---|---|
| Anfang | Brooklyn unter militärischer Kontrolle |
| Mission 3 | Brücke offen, erste Versorgungskonvois |
| Mission 5 | Überlebende bauen Stützpunkte |
| Mission 7 | Pflanzen breiten sich über Manhattan aus |
| Mission 8 | U-Bahn-Netz teilweise wieder in Betrieb |
| Mission 10 | HELIOS verhängt den Ausnahmezustand |
| Mission 12 | Correctors bauen Straßen um |
| Mission 13 | offener Krieg der Fraktionen |
| Mission 14 | große Teile der Stadt schweben |
| Finale | die ganze Skyline zerbricht |

## Technik

Nur die gebrauchten Bezirke werden genau geladen, ferne Viertel erscheinen als einfache Skyline. Ein Bezirk ist ein Plan ohne Grafik (Häuser, Wege, Kollision, Orte) und ein Bauteil, das daraus Netze macht, so wie `brooklynplan.js` und `brooklyn.js`.
