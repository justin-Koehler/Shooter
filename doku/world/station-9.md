# Station 9

**Ist** = so gebaut (Code, 30.12.). **Ziel** = Vorgabe von Justin, noch nicht gebaut. **Vorschlag** = von uns, nicht bestätigt.

Quellen: [Stadtplanung V3](../vorgaben/stadtplanung-v3.md), Abschnitt 5.3, und [Map Redesign 2.0](../vorgaben/map-redesign-2.md), Abschnitt 5. Bei Unterschieden gilt V3. Code: `brooklynplan.js` und `brooklyn*.js` (Kern), `stadt_ufer*.js`, `karussell.js`. Regeln für alle Viertel: [WORLD_BIBLE](WORLD_BIBLE.md#für-alle-viertel).

## Geschichte

Feuerwache 9 ist die Heimat der Helden. Hier steht die Stadt um 08:42 Uhr sieben Sekunden still, hier beginnt die Kampagne.

## Identität und Atmosphäre

Heimat, Sicherheit, Gemeinschaft. Der Spieler soll eine Bindung an diesen Ort entwickeln.

## Hauptfunktion

Heldenbasis, erster Missionsort und Mittelpunkt der Stadt. **Ziel:** auch Polizei und öffentliche Einrichtungen.

## Architektur

**Ist:** niedrige Backsteinhäuser mit Läden, Feuerwache mit Turm, Hochbahn mit eigener Station, Uferpark.

**Ziel (V3, 5.3):** Krankenhaus mit Notaufnahme, Polizeipräsidium von Captain Ruiz (eigenes Gebäude, bestätigt 15:54), Gericht, kleiner Busbahnhof, Einsatzleitstelle, Hubschrauberlandeplatz.

## Farbpalette

Orange, Rot, Petrol.

## Topografie

**Ist:** Die Fulton Avenue ist eben und die Höhe 0 der ganzen Stadt, weil Mission 01 dort spielt.

**Ziel:** 8 bis 12 m über Wasser. Weil Station 9 die Null bleibt, werden die anderen Viertel im Verhältnis dazu gesetzt (Entscheidung von uns).

## Straßenhierarchie

**Ist:** Fulton Avenue und Water Street als Hauptstraßen, Station Street, Myrtle Avenue und Depot Road am Rand.

**Ziel:** schmale Marktstraße nach Downtown, geschwungener Uferweg bis Riverside (Map Redesign 2.0).

## Sehenswürdigkeiten

**Ist:** Feuerwache 9, Stationsplatz, Uferpark mit Karussell, Pavillon, Teich, Gedenkmauer, Aussichtsterrasse und Pier.

**Ziel:** Stationsplatz mit Stadtwappen, historischer Uhr, Brunnen oder Denkmal, breiter Treppe und Fahnenmasten.

## Betretbare Gebäude

**Ist:** Feuerwache (Fahrzeughalle, Küche mit Kaffee, Gemeinschaftstisch, Sofaecke, Spinde, Einsatzkarte, Werkbank, Ermittlungswand, Schlafraum, Patchs Labor, Leiter zum Dach), U-Bahn-Eingang.

**Ziel:** Polizeistation und Krankenhaus.

## Dachlandschaft

**Ist:** Dächer rund um die Fulton Avenue sind verbunden, die Hochbahn ist begehbar.

**Ziel:** Dachterrasse der Wache mit Garten, Antenne und Ausblick.

## Unterirdische Bereiche

**Ist:** U-Bahn unter der Fulton Avenue (`brooklynunten*.js`).

**Ziel:** Tunnel zum Bahndepot und nach Downtown.

## Bevölkerung

**Ist:** Captain Ruiz am Einsatztisch der Wache.

**Vorschlag:** Feuerwehrleute, Anwohner, Verkäufer, Familien am Karussell.

## Verkehr

Hochbahnstation Station 9. **Ziel:** Bus, Rettungswagen, Einsatzfahrzeuge.

## Missionsstandorte

01 First Response, 02 Seven Seconds, 03 Lockdown (alle spielbar), 04 The Last Job (erster Teil spielbar).

## Interaktive Objekte

Karussell (Mitfahren nach der Reparatur), Einsatztisch, Spinde, Ermittlungswand, Patchs Labor als Zugang zu FRACTURE, Lauf „Hydrant Run“.

## Zerstörbare Objekte

**Ist:** Vor der Wache und auf der Fulton Avenue: Hydranten, Laternen, Obststand, Glas (`bruchplan.js`).

## Bewegungsrouten

Straße, Hochbahn, Dächer und U-Bahn verlaufen übereinander. Der Uferpark hat Promenade, Parkwege und kleine Pfade.

## Kampfbereiche

Stationsplatz, Fulton Avenue, Hof der Wache. AEGIS-Posten bei x/z 0/70.

## Dynamische Ereignisse

**Ist:** Verkehrsunfall, schwebende Menschen, Grillbrand, schwebendes Picknick, umgestürztes Gerüst, Karussell-Stromausfall.

## Übergänge zu Nachbarvierteln

| Nach | Gestaltung (V3) | Stand |
|---|---|---|
| Riverside | Cafés, Plätze, Grünflächen | Uferpark verbindet beide |
| The Heights | Schule, Geschäfte, öffentliche Gebäude | Musterblock Grand Avenue |
| Bahndepot | Werkstätten, Busse, Logistik | offen |
| Downtown | Marktstraße | offen |

## Leistungsbudget

Blick vom Teich zur Stadt: 1,3 Mio. Dreiecke auf Hoch, Ziel 1 Mio.
