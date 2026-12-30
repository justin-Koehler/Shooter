# Fähigkeiten · Funke

Stand 30.12.2026, am Code nachgelesen, nicht von Menschen gespielt. Regeln: `quelle/funke.js`, `quelle/axt.js`, `quelle/axtwurf.js`, Verdrahtung: `quelle/main.js` (`funkeBewegung`, `funkeKraefte`, `axtHieb`). Zahlen stehen nur in `FUNKE` und `AXT`, hier steht der Name des Werts. Vorgabe: [Helden](../../helden.md).

**Charakter:** Jonas Keller, Feuerwehrmann, Schaden. **Kern:** Jeder Schuss heizt das Gewehr. Heiß bleiben und härter treffen, oder die Hitze auf einmal ausgeben.

| Fähigkeit | Taste | Wartezeit |
|---|---|---|
| [Gewehr und Hitze](#gewehr-und-hitze) | Links, zielen rechts | Magazin |
| [Hitze ablassen](#hitze-ablassen) | R mit heißem Gewehr | `FUNKE.ablassen.abklingen` |
| [Axtschlag](#axtschlag-und-schmelzschlag) | V, halten für Schmelzschlag | `FUNKE.hieb.abklingen` |
| [Axtwurf](#axtwurf) | Zielen und V | bis sie zurück ist |
| [Axtstellung](#axtstellung) | 2 oder Mausrad | `AXT.ziehen` |
| [Powerslide](#powerslide) | Shift | `FUNKE.rutschen.ladungen`, je `FUNKE.rutschen.laden` |
| [Druckflasche](#druckflasche) | E | `FUNKE.flasche.abklingen` |
| [White Heat](#white-heat) | Q | sechs Glutzellen |

**Gilt für alle:** Beim Tod endet Laufendes, die Hitze ist weg, die Glutzellen bleiben. Ein neuer Lauf löscht auch sie. V und Shift werden vorgemerkt, wenn sie gerade nicht gehen.

## Gewehr und Hitze
| | |
|---|---|
| Spielerziel | Dauerdruck, Hitze aufbauen |
| Schaden | `FUNKE.gewehr.schaden`, Kopf `FUNKE.gewehr.krit`, Hitze je Stufe `FUNKE.ueberhitzen.jeStufe` |
| Reichweite, Abpraller | Prallt einmal ab (`FUNKE.gewehr.prall`), hart von Stahl, weicher von Beton. Glas und dünnes Holz durchschlägt er |
| Zielen | Engere Streuung, langsamer (`FUNKE.gewehr.visier`), zeigt den Abpraller |
| Ressource | `FUNKE.gewehr.magazin`. In der Luft lädt er schneller |
| Hitze | Steigt je Schuss, sinkt nach `FUNKE.ueberhitzen.kuehlNach` ohne Schuss. Im Feuer kühlt sie nicht. Nachladen lässt höchstens `FUNKE.ueberhitzen.geladen` übrig |
| Fehlerfall | Volle Hitze sperrt das Gewehr. R oder Axt nehmen sie, sonst öffnet es sich nach `FUNKE.ueberhitzen.sperre` selbst und lädt nach |
| Tests | Gewehr, Hitze, Sperre, Heatproof, Hitzering in `funke.test.mjs` |

## Hitze ablassen
| | |
|---|---|
| Spielerziel | Eine Gruppe vor sich wegfegen |
| Bedingung | Ab `FUNKE.ablassen.ab` Stufen, sonst lädt R normal nach. In der Kampagne erst nach „Back to Station 9“ |
| Ziel, Reichweite | Kegel nach vorn, `FUNKE.ablassen.reichweite`, `FUNKE.ablassen.kegel` |
| Schaden | `FUNKE.ablassen.basis` plus `FUNKE.ablassen.jeStufe`, höchstens `FUNKE.ablassen.max`. Setzt in Brand |
| Kosten | Die ganze Hitze, lädt dabei nach (`FUNKE.gewehr.ladezeitHeiss`) |
| Zusammenspiel | Zwei Treffer geben eine Glutzelle |
| Tests | Vent on reload |

## Axtschlag und Schmelzschlag
| | |
|---|---|
| Spielerziel | Rüstung abreißen, Hitze in einen Schlag stecken |
| Arten | Quer, zurück, von oben im Wechsel, dazu aus dem Sprung und im Powerslide (`FUNKE.hieb.arten`) |
| Schaden | `FUNKE.hieb.schaden`, ab `FUNKE.hieb.mehrAb` Stufen mal `FUNKE.hieb.mehr`. Reißt bis `FUNKE.hieb.reisst` Rüstung ab |
| Hitze | Schneller Schlag kostet `FUNKE.hieb.kostet`, Brand ab `FUNKE.hieb.brandAb`, Feuerwelle ab `FUNKE.hieb.welleAb` |
| Halten | Ab `FUNKE.hieb.halten` wird es der Schmelzschlag (`FUNKE.hieb.schmelz`): nimmt die ganze Hitze, trifft alle im Kegel, gibt bei Treffer eine Slide-Ladung zurück |
| Welt | Türen, Glas, Hydranten. Metall schmilzt nur eine heiße Klinge. Die Stahltür im Lockdown braucht drei Schläge oder einen Schmelzschlag |
| Mit der Flasche | Schneller Schlag: Ventil ab, sie wird zur Rakete. Schmelzschlag: sie explodiert sofort |
| Abbruch | Nach dem Treffer beenden Schuss, Slide oder Sprung das Ausschwingen |
| Tests | Axe (V) in `funke.test.mjs` |

## Axtwurf
| | |
|---|---|
| Spielerziel | Rüstung und Flasche aus der Ferne treffen |
| Reichweite | `FUNKE.hieb.wurf.weit`, ein Ziel |
| Ablauf | Trifft Gegner, Flasche oder Wand und kommt immer zurück. Solange sie unterwegs ist, kein Schlag |
| Schaden | Wie ein schneller Schlag mal `FUNKE.hieb.arten.wurf`. Eine getroffene Flasche knallt mit der Hitze vor dem Wurf |
| Tests | `axtwurf.test.mjs` |

## Axtstellung
| | |
|---|---|
| Spielerziel | Duell mit Großen: Richtung lesen, blocken, parieren |
| Eingabe | Mausbewegung wählt links, oben, rechts. Links schlägt leicht, rechts schwer |
| Schaden | `AXT.leicht`, `AXT.schwer`, Kette `AXT.kette` |
| Abwehr | Gleiche Richtung blockt, später Wechsel (`AXT.parade`) pariert und öffnet den Konter (`AXT.konter`). Orange Angriffe nur ausweichen (Shift oder C, `AXT.ausweichen`) |
| V | Bricht nahe Deckung (`AXT.brechen`) |
| Hitze | Beim Ziehen ab `AXT.glut.ab` Stufen wandert sie in die Klinge (`AXT.glut`) |
| Grenze | Nur Große blocken. White Heat erzwingt das Gewehr |
| Tests | `axt.test.mjs` |

## Powerslide
| | |
|---|---|
| Spielerziel | Lücken schließen, ausweichen, im Rutschen schießen |
| Bedingung | Am Boden, eine Ladung |
| Wirkung | `FUNKE.rutschen.tempo` für `FUNKE.rutschen.dauer`, rempelt kleine Gegner (`FUNKE.rutschen.rempeln`). Ab `FUNKE.ablassen.ab` Hitze bleibt eine Feuerspur (`FUNKE.rutschen.spur`) |
| Zusammenspiel | Sprung behält das Tempo. Shift halten gleitet nach der Landung ohne neue Ladung weiter. Drei Treffer im Slide geben eine Glutzelle |
| Unverwundbar | Nein |
| Tests | Powerslide in `funke.test.mjs` |

## Druckflasche
| | |
|---|---|
| Spielerziel | Gruppen sprengen oder selbst hochspringen |
| Ablauf | E wirft (`FUNKE.flasche.wurf`), sie liegt bis `FUNKE.flasche.liegt`. Schuss, Axt oder ein Breaker löst sie aus, beim Breaker immer mit voller Kraft |
| Schaden, Radius | `FUNKE.flasche.knall`, wächst mit der Hitze beim Knall. Als Rakete `FUNKE.flasche.rakete` |
| Eigene Wirkung | Kein Schaden, die Welle trägt ihn hoch (`FUNKE.flasche.sprung`) |
| Grenze | Nicht während White Heat |
| Zusammenspiel | Zwei Treffer geben eine Glutzelle |
| Tests | Pressure tank, Druckwelle in `funke.test.mjs` |

## White Heat
| | |
|---|---|
| Spielerziel | Belohnung für Schaden und Stil |
| Bedingung | `FUNKE.zellen.anzahl` Glutzellen: eine je `FUNKE.zellen.jeSchaden` direktem Schaden oder je Kunststück (`TATEN`), dasselbe erst nach `FUNKE.zellen.pause` wieder |
| Wirkung | Endlose Munition, schneller (`FUNKE.weissglut.feuerrate`), `FUNKE.weissglut.abpraller` Abpraller ohne Verlust, rechts der Flammenstrahl (`FUNKE.weissglut.dps`), jeder Axtschlag mit Feuerwelle |
| Dauer | `FUNKE.weissglut.dauer`. Währenddessen lädt nichts, danach bleibt Resthitze (`FUNKE.weissglut.fallAuf`) und ein volles Magazin |
| Fehlerfall | Zellen fehlen: Hinweis mit Stand |
| Tests | Glutzellen, Kunststücke, White Heat, Niederschlag in `funke.test.mjs` |

## Offene Punkte
| Punkt | Stand |
|---|---|
| Waffenhaltung nach Lage | P0 von Justin, noch nicht gebaut ([GAMEPLAY](../GAMEPLAY.md)) |
| Taste F | Waffe ansehen, hinter offener Welt und Stadt-Interaktion |
| Verdrahtung | Liegt in `main.js`, nicht in einer eigenen `funkespiel.js` wie bei den anderen Helden |
