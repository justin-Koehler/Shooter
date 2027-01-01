# Koop: Freunde in die eigene Welt einladen

Stand: Phase 1 und 2 (Netz und Beitritt). Vorgabe: Justins Multiplayer-Text vom 1.1. Entschieden am 1.1. (Justin): **erstmal ohne eigenen Server**, ein Server auf dem Mac mini kommt später.

## So geht es
1. Hauptmenü „Play together“ → „Host a private game“, oder im laufenden Spiel Pause (P) → „Invite friends“.
2. Code (`P7K-4XM`) oder Link kopieren und schicken. Der Gastgeber kann sofort weiterspielen.
3. Der Freund öffnet den Link oder tippt den Code, sieht die Vorschau, wählt einen Helden, „Join“.
4. Er tritt durch einen Riss neben dem Gastgeber in die Welt. Verlassen über Pause → „Leave session“, Wiederkommen mit demselben Code, solange der Gastgeber die Sitzung offen hat.

## Technik
- Direkte Verbindung Browser zu Browser (WebRTC über PeerJS). Der kostenlose PeerJS-Dienst vermittelt nur den Code; es läuft kein eigener Server.
- Stern: jeder Gast spricht nur mit dem Gastgeber, der die Posen weiterreicht. Der Gastgeber führt die Welt.
- Bis zu vier Spieler in der Stadt, Infinity weiter zu zweit.
- `quelle/netz.js` (Leitungen, Codes), `quelle/mitspieler.js` (Figuren, Ankunftsriss, freier Platz), Ablauf in `quelle/main.js` (Abschnitt „Co-op“). Der Transport steckt nur in `netz.js`; ein eigener Server wäre dort eine dritte Art neben `peer` und `lokal`.

## Lokal testen
```bash
npm run bauen
python3 -m http.server 8080
```
`http://localhost:8080/?stadt=brooklyn&karte=gross&netz=lokal` in zwei Fenstern desselben Browsers (`netz=lokal` verbindet ohne Internet).

## Öffentlich betreiben
Die Webseite wie bisher hochladen (`werkzeuge/website.sh`). Nötig ist nur HTTPS. Manche Netze (Firmen, Schulen, Mobilfunk) lassen direkte Verbindungen nicht zu; dafür bräuchte es einen Vermittlungsserver (TURN) oder den eigenen Spielserver.

## Noch nicht da
Geteilte Verkehrs-, Bewohner- und Fahndungswelt, Missionsfortschritt für Gäste, Wiederbelebung, Sitzungseinstellungen (Sichtbarkeit, Passwort, Friendly Fire), öffentliche Sitzungen, Freunde und Konten, reservierter Platz beim Abbruch. Gastgeber im Pausenmenü hält die Welt an. Gegner zielen nur auf den Gastgeber und den ersten Gast.
