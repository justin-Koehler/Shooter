# Technischer Plan für PANTHEON

## Grundlage

Three.js mit JavaScript, Jolt Physics, esbuild, GLB und PeerJS bilden die vorhandene Basis. `quelle/main.js` verbindet die Systeme. `bauen.sh` erzeugt die auszuliefernden Dateien. WebGL bleibt der aktuelle Renderpfad. WebGPU und ein Wechsel auf TypeScript oder eine andere Engine benötigen einen eigenen Vergleich.

## Zuständigkeiten

| Bereich | Bestand | Ergänzung |
|---|---|---|
| Eingabe | `eingabe.js`, `spieler.js` | Kontextbelegung, Slide, Seil, Magnetkontakt |
| Helden | `helden.js`, `funke.js`, `volta.js` | Stabile IDs für Ricochet, Ballast, Patch und getrennte Zustände |
| Treffer | `blaster.js`, `gefecht.js`, `kollision.js` | Materialabfrage und reine Reflexionsberechnung vor Schadensanwendung |
| Welt | `lichthafen.js`, `lichtbild.js`, `bahn.js`, `pfad.js` | Brooklyn-Ausschnitt, Anker, Magnetflächen und erreichbare Wege |
| Gegner | `gegner.js`, `kampfbild.js`, `boss.js` | Neue Rollen, Warnungen und Goliaths Bauteilzustände |
| Geschichte | `kampagne.js`, `kampagne_daten.js`, `sendung.js` | Eigene Missions-IDs, Checkpoints, Entscheidungen und Untertitel |
| Infinity | `platzlauf.js`, `platzspiel.js`, `platzwellen.js` | Seed, Auswahl, Run-Zustand, Extraktion |
| Netzwerk | `netz.js`, `lobby.js`, `partnerbild.js` | Spieler-ID unabhängig vom Held, autoritative Ereignisse, bis zu drei Plätze |
| Anzeige | `anzeige.js`, `menue.js`, `bild.js`, `klang.js` | Ressourcen am Modell und im HUD, Farb- und Tonsignale |

## Zustände und Regeln

Helden besitzen eine Konfiguration und einen Laufzustand. Eingaben erzeugen Aktionen, die Simulation prüft deren Voraussetzungen und meldet bestätigte Ereignisse an Darstellung und Netzwerk. Beim Tod, Wechsel und Szenenende werden Seile, Geräte und lokale Effekte sauber behandelt.

Awakening nutzt Sammeln, Bereit, Aktiv und Abklingen. Fortschrittsereignisse werden einmal verarbeitet. Direkte Aktionen bieten jedem Helden einen verlässlichen Ladeweg. Heilung auf volle Lebenspunkte und wiederholtes Aufstellen desselben Geräts erzeugen keine Ladung.

## Netzwerk

Der vorhandene Zweier-Koop koppelt Netzwerkrollen an Funke und Volta. Zuerst diese Kopplung lösen. Der Wirt bestätigt Treffer, Heilung, Geräte und Fortschritt. Clients senden nummerierte Eingaben und interpolieren entfernte Figuren. Nach einem Verbindungsabbruch steht der letzte bestätigte Checkpoint zur Verfügung. PeerJS-Verbindungen und Verbindungsprobleme in getrennten Netzen testen.

## Test und Leistung

Regeltests laufen mit `npm test`. Browserprüfung und Spielprobe verwenden `tests/rauch.mjs` und `tests/probe.mjs`. Für den ersten Brooklyn-Abschnitt sind stabile 60 FPS bei 1080p ein Messziel. Framezeiten, 95. Perzentil, Draw Calls, Speicher und Ladezeit protokollieren. Sichtfeldoptimierung und LOD anhand derselben Teststrecke vergleichen.

## Weiterführend

Der [Report](../Report.md) enthält konkrete Spielwerte, Kontrollpunkte und Abnahmekriterien. Der [Fahrplan](fahrplan.md) ordnet die Umsetzung. Der frühere technische Stadtplan bleibt im [Archiv](archiv/plan.md).
