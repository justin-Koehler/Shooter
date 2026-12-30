# Stand der Umsetzung

Was zu Gegnern, Goliath und Infinity schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

**Stand der Umsetzung.** Die fünf Rollen, Goliath, dazu Marksman, Breacher, Commander, Warden, Crawler, Splinter und Screamer sind im Spiel und im Menüpunkt „AEGIS Trial“ nacheinander spielbar. „AEGIS Patrol“ zeigt den Gegner-Direktor in drei Runden. AEGIS teilt Sichtungen, der Commander reagiert auf das Verhalten des Spielers, sein Tod bringt die Gruppe durcheinander, Soldaten zeigen Überraschung und Angst (`quelle/absprache.js`, `quelle/direktor.js`). Geprüft mit Regeltests und automatischen Durchläufen im Browser ohne Konsolenfehler, mit automatisch geheiltem Spieler und abgeschaltetem Bild. Offen: Test durch Menschen, Bildrate auf echten Geräten, Schwierigkeit (alle Werte sind Startwerte), Brooklyn-Karte, Anzeige für Koop-Gäste, Einbau in Lockdown.

### Umgesetzter Stand · 30.12.2026

Der Endlosmodus PANTHEON – FRACTURE steht im Hauptmenü unter Infinity und startet in Brooklyn (`?stadt=brooklyn&modus=infinity`), solo mit Funke. Vorgabe ist [infinity-fracture.md](infinity-fracture.md).

- **Rhythmus.** Jede Ebene ist ein Raum. Bosse: Schrottkönig (5, 25), Schaffner (10), Architekt (20), Echo (30), auf Ebene 15 ein Elitetrupp. Nach einem Hauptboss gibt es ein göttliches Gesetz und die Wahl, auszusteigen oder weiterzugehen. Der Ausstieg bringt 10 % der Punkte je Boss.
- **Räume.** 13 Arten, nie dieselbe zweimal hintereinander. Der Parkour führt über Hochbahn, schwebende Straßenstücke und Dächer, der Zugüberfall spielt auf der fahrenden Hochbahn. Beide gibt es nur in Brooklyn. Nach zwei Kämpfen ist immer ein ruhiger Weg dabei.
- **Portale.** Neun Farben, mit bewegter Vorschau und Gefahrenzeichen. Sie stehen nur dort, wo der Spieler zu Fuß hinkommt (`erreichbar` in `quelle/infinity_raeume.js`).
- **Abschlussseite.** `quelle/infinityende.js` sammelt die besten Momente mit Bild (höchster Treffer, längste Kette, Boss, Entdeckung, Ende) und baut daraus eine Comicseite mit Zeit, Kills, Rekorden, Todesursache und Seed. R startet sofort den nächsten Lauf.
- **Obergrenzen.** Karten addieren sich, `GRENZE` und `GRENZEN` begrenzen die Summe. Der dauerhafte Spielstand bekommt nie mehr Schaden, nur Rekorde und Entdeckungen.
- **Schwierigkeit.** Leben der Gegner höchstens das 2,4-Fache, Schaden 0,55 auf Ebene 1 bis höchstens 1,7. Tiefer kommen mehr Gegner statt zäherer.

| Seltenheit | Gruppe | Karte | Wirkung im Spiel | Stufen |
|---|---|---|---|---|
| Gewöhnlich | Rifle | Oiled Bolt | Reload 12% faster | 2 |
| Gewöhnlich | Rifle | Big Magazine | +6 rounds in the magazine | 2 |
| Gewöhnlich | Rifle | Hot Rounds | Rifle hits 12% harder | 3 |
| Gewöhnlich | Axe | Sharp Edge | Axe hits 15% harder | 3 |
| Gewöhnlich | Hero | Plating | Take 10% less damage | 3 |
| Gewöhnlich | Hero | Thick Coat | +45 max health | 3 |
| Gewöhnlich | Hero | Light Boots | Move 7% faster | 2 |
| Gewöhnlich | Hero | Chain | Combo lasts 1 s longer | 2 |
| Ungewöhnlich | Rifle | Rapid Cycle | Rifle fires 10% faster | 2 |
| Ungewöhnlich | Rifle | Rebound | Bounced rounds keep a quarter more of their damage | 1 |
| Ungewöhnlich | Heat | Ember Core | Shots heat the rifle 20% faster | 2 |
| Ungewöhnlich | Heat | Long Flame | White-heat flame: +2 m reach, 12% more damage | 2 |
| Ungewöhnlich | Tank | Spare Tank | Carry one more pressure tank | 1 |
| Ungewöhnlich | Axe | Quick Swing | Light axe strikes 12% faster | 2 |
| Ungewöhnlich | Axe | Wide Arc | The heavy sweep reaches 0.8 m further | 2 |
| Ungewöhnlich | Hero | Scavenger | Robots drop health and power-ups more often | 2 |
| Selten | Rifle | Second Angle | Rounds bounce one more time | 1 |
| Selten | Rifle | Trick Shot | Bounced hits fill the ember cells much faster | 1 |
| Selten | Rifle | Physics Lesson | Bounced rounds bend towards the next robot in sight | 1 |
| Selten | Rifle | One More Round | Precision hits put 2 rounds back into the magazine | 1 |
| Selten | Axe | Harvest | Axe kills heal 12 | 2 |
| Selten | Slide | Firefighter of the Month | Every slide leaves a wide trail of fire, even with a cold rifle | 1 |
| Selten | Slide | Fire Trail | The trail of a hot slide burns 2 s longer and 50% hotter | 1 |
| Selten | Slide | Momentum | A hit in a slide brings the next slide 1 s closer, once per slide | 1 |
| Selten | Hero | Leech | Every kill heals 4 | 2 |
| Episch | Rifle | Shatter Rounds | A bouncing round throws 2 shards at robots near the wall | 1 |
| Episch | Heat | Backdraft | Venting leaves 2 heat levels in the rifle | 1 |
| Episch | Heat | Melting Point | The rifle keeps its heat when you reload. At 100% it becomes a flamethrower for 3 s | 1 |
| Episch | Heat | Hellhound | Burning robots explode when they fall and set the others on fire | 1 |
| Episch | Tank | Double Pressure | A tank bursts into 3 smaller tanks that blow up, too | 1 |
| Episch | Tank | Rocket Valve | A tank sent off with V hits twice as hard on its way | 1 |
| Episch | Slide | Kinetic Energy | After a slide the rifle fires 35% faster for 3 s | 1 |
| Legendär | Rifle | Bullet Storm | Precision hits throw 2 extra rounds at other robots | 1 |
| Legendär | Rifle | Pinball | Every bounce makes a round 30% stronger instead of weaker | 1 |
| Legendär | Heat | Burning Heart | Kills in White Heat keep it burning 0.6 s longer, up to 6 s | 1 |
| Legendär | Heat | Firestorm | In White Heat three burning axes circle around you | 1 |
| Legendär | Axe | Valkyrie | Hold V and let go: the axe flies, cuts through everybody and comes back | 1 |
| Legendär | Hero | The Order | Every 8th robot you beat rises again and fights for you | 1 |
| Göttlich | Rifle | Infinite Angle | Rounds bounce 3 more times and lose less each time | 1 |

| Fluch | Gewinn | Preis |
|---|---|---|
| Glass Cannon | +100% damage | Half of your max health |
| Adrenaline | Double rate of fire | Half a magazine |
| Blood Contract | Every kill heals 10 | Hearts, repairs and stations heal nothing |
| Last Breath | Triple damage below 30% health | You cannot heal above 50% |
| Kamikaze | Explosions hit 120% harder and reach 30% further | Your own explosions hurt you |
| Greed | Twice the Aether shards | More marked and elite robots |
| Unpredictable | Two legendary cards at once | After every boss one of them is swapped |

| Fusion | Aus | Wirkung |
|---|---|---|
| Marble Maze | Pinball + Physics Lesson | Rounds jump on from robot to robot, up to 4 times, stronger every time |
| Solar Explosion | Double Pressure + Firestorm | Every tank leaves a sun of fire that hunts the robots |
| Boomerang Axe | Valkyrie + Pinball | The thrown axe jumps between up to 6 robots, stronger every time |

**Geprüft.** Regeltests in `tests/infinity.test.mjs`. `STADT=brooklyn node tests/infinity_spiel.mjs [Seed] [Ebenen] mensch` spielt das echte Spiel mit ungenauem Zielen, Reaktionszeit und ohne Heilung von außen. 13 ausgewertete Läufe nach der letzten Abstimmung endeten auf Ebene 9, 9, 10, 12, 13, 16, 21, 27, dreimal 30 und zweimal kamen sie über 30 hinaus. Der Automat braucht bis Ebene 30 etwa 21 bis 25 Minuten, er weicht aber nicht aus und liest keine Karten.

**Offen.** Kein Mensch hat bisher einen ganzen Lauf gespielt, auch den Parkour nicht: der Automat springt nicht selbst durch die Ringe. Bildrate auf echtem Rechner nicht gemessen. Weitere Arenen (Station-9-Platz, Transit Depot), Karten für andere Helden, Parallelwelten und Koop.
