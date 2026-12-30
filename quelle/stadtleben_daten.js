// Stadtleben Brooklyn, Teil 1: Marken, Verpackungen, Plakate, Veranstaltungen, Graffiti, Zeitungen, Comics.
// Grundlage: doku/stadtleben.md (Abschnitte 1, 2, 5, 6, 7, 9 und Umfang aus Abschnitt 12). Reine Daten, noch nicht in der
// Karte verwendet; das Aufhängen übernimmt der Kartenbau. Spieltexte sind englisch.
// Orte = Bereiche des Brooklyn-Abschnitts aus Report.md: station, bodega, hochbahn, platz, depot, gleise.
// ab = Mission, ab der ein Eintrag sichtbar ist (0 = Prolog/immer). ebene: 1 Atmosphäre, 2 Entdeckung, 3 Geheimnis.
// Seit 30.12.2026 spielt man Funke statt Ricochet; Ballast und Patch sind als Helden pausiert, als Figuren aber da.

export const ORTE = ['station', 'bodega', 'hochbahn', 'platz', 'depot', 'gleise'];

export const MARKEN = [
  // Brooklyn: genau zwölf Marken (Auswahl 30.12.2026, von Justin freigegeben). BOLT, NIGHT OWL, METRO 9: Slogan und Geschichte sind Vorschläge.
  { id: 'fizz', name: 'FIZZY!', branche: 'Softdrinks', slogan: 'Reality can wait.', farben: ['#19d3c5', '#ff4fa3'], gehoert: 'helios',
    produkte: ['FIZZY! Classic', 'FIZZY! Zero', 'FIZZY! Gold Rush'], geschichte: 'Owned by HELIOS. Flavor "Gold Rush" was recalled on October 15, 2034.' },
  { id: 'bolt', name: 'BOLT', branche: 'Energydrinks', logo: 'Blauer Blitz', slogan: 'No sleep. No limits.', farben: ['#1e6bff', '#c8f0ff'],
    produkte: ['BOLT Original', 'BOLT Night Shift'], geschichte: 'Night Shift edition was handed out free to rescue crews in the first week.' },
  { id: 'bunnys', name: "BUNNY'S", branche: 'Fast Food', slogan: 'Hop in. Pig out.', farben: ['#ffd23f', '#e8432e'],
    produkte: ['Big Hopper', 'Carrot Fries', 'Bunny Box'], geschichte: 'Brooklyn burger chain since 1988. The mascot costume is still in the bodega back room.' },
  { id: 'brickbean', name: 'BRICK & BEAN', branche: 'Kaffeehauskette', slogan: 'Built for mornings.', farben: ['#8b4a2b', '#f3e3c3'],
    produkte: ['Foreman Roast', 'Brick Latte'], geschichte: 'Every firehouse in Brooklyn had a Brick & Bean punch card.' },
  { id: 'nightowl', name: 'NIGHT OWL', branche: 'Convenience Store', logo: 'Violette Eule', slogan: 'Open when you need us.', farben: ['#6a3fb5', '#f5e663'],
    produkte: ['Hot dogs', 'Batteries', 'Lottery tickets'], geschichte: 'The 24/7 sign never went dark. Nobody knows who pays the power.' },
  { id: 'nimbus', name: 'NIMBUS', branche: 'Smartphones und Elektronik', slogan: 'Closer than ever.', farben: ['#3a6df0', '#f2f4f8'],
    produkte: ['Nimbus 15', 'Nimbus 16', 'Nimbus Buds'], geschichte: 'Launched Nimbus 16 one week before the Fracture.' },
  { id: 'rush', name: 'RUSH', branche: 'Lieferdienst', slogan: 'Yesterday would be better.', farben: ['#ff3b30', '#ffffff'],
    produkte: ['RUSH parcel', 'RUSH food bag'], geschichte: 'Driver Eddie never stopped delivering.' },
  { id: 'orbit', name: 'ORBIT', branche: 'Öffentlicher Nahverkehr', slogan: 'Always connected.', farben: ['#0a8f4e', '#ffffff'],
    produkte: ['Orbit card', 'Day pass'], geschichte: 'Runs the elevated line and the G train. Section 14 is still on every map.' },
  { id: 'wave44', name: 'WAVE 44', branche: 'Radiosender', slogan: 'The sound of New York.', farben: ['#7b2ff7', '#ffcc00'],
    produkte: ['Wave 44 cap', 'Wave 44 mug'], geschichte: 'Still broadcasting from an emergency generator.' },
  { id: 'metro9', name: 'METRO 9', branche: 'Nachrichtensender', logo: 'Rote Neun', slogan: 'Your city. Your news.', farben: ['#e10600', '#ffffff'],
    produkte: ['Metro 9 Morning', 'Metro 9 Live'], geschichte: 'Broadcast the Fracture live for eleven seconds of static.' },
  { id: 'pulse', name: 'THE DAILY PULSE', branche: 'Zeitung', slogan: 'What the city knows.', farben: ['#000000', '#d7262e'],
    produkte: ['Morning edition', 'Evening edition'], geschichte: 'Last regular edition: October 17, 2034.' },
  { id: 'helios', name: 'HELIOS', branche: 'Forschung und Technologie', slogan: 'Humanity. Elevated.', farben: ['#ffffff', '#111111', '#d4a72c'],
    produkte: ['HELIOS Home Cell'], geschichte: 'Old logo: a sun with eleven golden stars.' },
];

// Vorgemerkt für spätere Stadtteile, in Brooklyn nicht verwenden.
export const MARKEN_SPAETER = [
  { id: 'motorhead', name: 'MOTORHEAD', branche: 'Werkstätten', slogan: 'We fix your mistakes.', farben: ['#222222', '#ff8a00'],
    produkte: ['Oil change', 'Tire service'], geschichte: 'Their tow truck still blocks the depot gate.' },
  { id: 'titan', name: 'TITAN', branche: 'Sportbekleidung', slogan: 'Earn your limits.', farben: ['#111111', '#c9a227'],
    produkte: ['Titan Runner', 'Titan Hoodie'], geschichte: 'Official outfitter of the New York Marathon 2034.' },
  { id: 'lumen', name: 'LUMEN', branche: 'Energieversorgung', slogan: 'Powering tomorrow.', farben: ['#ffe14d', '#1d2b53'], gehoert: 'helios',
    produkte: ['Lumen smart meter'], geschichte: 'Supplier of the HELIOS reactor grid.' },
  { id: 'goodboy', name: 'GOODBOY', branche: 'Sicherheitsrobotik', slogan: 'Your family’s best friend.', farben: ['#f2f2f2', '#e53935'],
    produkte: ['GoodBoy Home', 'GoodBoy K9'], geschichte: 'The AEGIS Hound is a GoodBoy K9 with the friendly parts removed.' },
  { id: 'secondchance', name: 'SECOND CHANCE', branche: 'Versicherung', slogan: 'Because life happens.', farben: ['#2e7d32', '#ffffff'],
    produkte: ['Home policy'], geschichte: 'Has not paid a single claim since October.' },
  { id: 'cloudnine', name: 'CLOUD NINE', branche: 'Freizeitparks', slogan: 'Above everything.', farben: ['#8ecaff', '#ffffff'],
    produkte: ['Season pass'], geschichte: 'Its Ferris wheel now floats above Coney Island.' },
];

// 30 Verpackungen für Regale, Mülleimer und Fensterbänke.
export const VERPACKUNGEN = [
  ['fizz', 'FIZZY! Classic can'], ['fizz', 'FIZZY! Zero can'], ['fizz', 'FIZZY! Gold Rush can (RECALLED)'], ['fizz', 'FIZZY! six-pack'],
  ['bunnys', 'Big Hopper box'], ['bunnys', 'Carrot Fries bag'], ['bunnys', 'Bunny Box kids meal'], ['bunnys', 'Bunny’s soda cup'],
  ['brickbean', 'Foreman Roast bag'], ['brickbean', 'Brick Latte cup'], ['brickbean', 'Punch card, 9 of 10 stamps'],
  ['rush', 'RUSH parcel, small'], ['rush', 'RUSH parcel, large'], ['rush', 'RUSH food bag'],
  ['nimbus', 'Nimbus 16 box'], ['nimbus', 'Nimbus Buds case'], ['bolt', 'BOLT Original can'],
  ['nightowl', 'Night Owl hot dog wrapper'], ['metro9', 'Metro 9 tote bag'], ['helios', 'HELIOS Home Cell box'],
  ['bolt', 'BOLT Night Shift can'], ['wave44', 'Wave 44 mug'], ['orbit', 'Orbit card sleeve'],
  ['marke:none', 'Tuna can'], ['marke:none', 'Cat food, chicken'], ['marke:none', 'Birthday candles, 7'],
  ['marke:none', 'Instant noodles'], ['marke:none', 'Bottled water, 12-pack'], ['marke:none', 'Batteries AA'], ['marke:none', 'First aid kit'],
].map(([marke, produkt]) => ({ marke: marke === 'marke:none' ? null : marke, produkt }));

// 40 Werbeplakate. "nach" = Zusatz, der nach der Fracture darübergesprüht oder -geklebt ist.
export const PLAKATE = [
  { marke: 'fizz', text: 'FIZZY! Reality can wait.', nach: 'Apparently not.', ort: 'bodega' },
  { marke: 'fizz', text: 'New! FIZZY! Gold Rush. Taste the future.', nach: 'RECALLED – DO NOT DRINK', ort: 'platz', ebene: 2 },
  { marke: 'fizz', text: 'FIZZY! Summer Never Ends. Coney Island, Oct 26.', ort: 'hochbahn' },
  { marke: 'bunnys', text: "BUNNY'S. Hop in. Pig out.", ort: 'bodega' },
  { marke: 'bunnys', text: 'Our meat is 100% from this dimension.', ort: 'platz' },
  { marke: 'bunnys', text: 'Big Hopper Tuesday. Two for one.', ort: 'station' },
  { marke: 'nimbus', text: 'Introducing Nimbus 16. Now available in a slightly different blue.', ort: 'hochbahn' },
  { marke: 'nimbus', text: 'NIMBUS. Closer than ever.', nach: 'No signal since 18:42', ort: 'station' },
  { marke: 'brickbean', text: 'BRICK & BEAN. Built for mornings.', ort: 'bodega' },
  { marke: 'brickbean', text: 'First responders drink free. Thank you, Station 9.', ort: 'platz' },
  { marke: 'rush', text: 'RUSH. Yesterday would be better.', ort: 'hochbahn' },
  { marke: 'rush', text: 'Delivered before you order.', ort: 'depot' },
  { marke: 'orbit', text: 'ORBIT. Always connected.', nach: 'G line: no service', ort: 'station' },
  { marke: 'orbit', text: 'Mind the gap. Mind the gold.', ort: 'gleise', ab: 3 },
  { marke: 'wave44', text: 'WAVE 44. The sound of New York.', ort: 'platz' },
  { marke: 'wave44', text: 'Benny Kranich. Mornings. Unfortunately.', ort: 'bodega' },
  { marke: 'helios', text: 'HELIOS. Humanity. Elevated.', ort: 'platz' },
  { marke: 'helios', text: 'THE FUTURE IS IN SAFE HANDS.', ort: 'hochbahn', hinweis: 'A destroyed tower floats right behind this billboard.' },
  { marke: 'helios', text: 'HELIOS Tomorrow Expo. Oct 18. See what comes next.', ort: 'station' },
  { marke: null, text: 'Attack of the Giant Pigeon. Now in theaters.', ort: 'platz' },
  { marke: null, text: 'Space Janitor III. He cleans up. Again.', ort: 'station' },
  { marke: null, text: 'Love at Terminal 9. Some trains you never miss.', ort: 'gleise' },
  { marke: null, text: 'Brooklyn Brawlers. Bring the noise.', ort: 'platz' },
  { marke: null, text: 'Manhattan Meteors. Fall for us.', nach: 'Boo.', ort: 'hochbahn' },
  { marke: null, text: 'MISSING – MR. PICKLES. Fat, orange, blue collar. Likes warm things.', ort: 'bodega', ebene: 2 },
  { marke: null, text: 'MISSING – Daniel Ortega, 34. Last seen G train, Oct 17.', ort: 'station', ebene: 2 },
  { marke: null, text: 'AEGIS NOTICE: Quarantine Zone B. Report all anomalies.', ort: 'platz', ab: 2 },
  { marke: null, text: 'AEGIS NOTICE: Curfew 19:00. Contamination checks in effect.', nach: 'They shoot people.', ort: 'bodega', ab: 2 },
  { marke: null, text: 'Station 9. Food. Water. Doctor. No questions.', ort: 'station', ab: 2 },
  { marke: null, text: 'FDNY Fire Station 9. Open house every Saturday.', nach: 'Still open.', ort: 'station' },
  { marke: null, text: 'Lost: one wedding ring. Rooftop, Fulton St. Please.', ort: 'hochbahn', ebene: 2 },
  { marke: null, text: 'Free Wi-Fi. Password: notgold', ort: 'depot' },
  { marke: 'bolt', text: 'BOLT. No sleep. No limits.', nach: 'No kidding.', ort: 'gleise' },
  { marke: 'nightowl', text: 'NIGHT OWL. Open when you need us.', nach: 'Still open. Somehow.', ort: 'hochbahn' },
  { marke: 'nightowl', text: 'NIGHT OWL hot dogs. Two for three dollars.', nach: 'Price: one battery.', ort: 'bodega', ab: 2 },
  { marke: 'metro9', text: 'METRO 9 LIVE. Your city. Your news.', nach: 'Off air since 18:42.', ort: 'platz' },
  { marke: 'bolt', text: 'BOLT Night Shift. For the ones who keep going.', ort: 'station', ab: 2 },
  { marke: 'brickbean', text: 'BRICK & BEAN. Built for mornings.', nach: 'Coffee for heroes.', ort: 'platz', ab: 2 },
  { marke: 'fizz', text: 'FIZZY! Mango. Taste the sunset.', ort: 'hochbahn' },
  { marke: 'wave44', text: 'WAVE 44 Night Talk. We are still here.', ort: 'depot', ab: 2 },
];

// Plakate der vorgemerkten Marken, erst für spätere Stadtteile.
export const PLAKATE_SPAETER = [
  { marke: 'motorhead', text: 'MOTORHEAD. We fix your mistakes.', nach: 'Fix this one.', ort: 'depot' },
  { marke: 'titan', text: 'TITAN. Earn your limits.', ort: 'platz' },
  { marke: 'titan', text: 'New York Marathon. Nov 5. Run your city.', ort: 'hochbahn' },
  { marke: 'lumen', text: 'LUMEN. Powering tomorrow.', nach: 'Tomorrow cancelled.', ort: 'hochbahn' },
  { marke: 'goodboy', text: 'GOODBOY. Your family’s best friend.', ort: 'platz' },
  { marke: 'goodboy', text: 'He wouldn’t hurt a fly.', ort: 'depot', hinweis: 'A wrecked AEGIS Hound lies below.' },
  { marke: 'secondchance', text: 'SECOND CHANCE. We cover everything.', klein: 'Excluding dimensional collapse, temporal displacement and acts of artificial gods.', ort: 'bodega' },
  { marke: 'cloudnine', text: 'CLOUD NINE. Above everything.', nach: 'Literally.', ort: 'hochbahn' },
];

// 15 Veranstaltungsplakate. Die Fracture war am 17.10.2034, 18:42 Uhr. "nachgeholt" = kann später stattfinden.
export const VERANSTALTUNGEN = [
  { titel: 'Brooklyn Street Festival', datum: '2034-10-19', ort: 'Brooklyn', plakat: 'Music. Food. Neighbors. Oct 19, all day.', nachgeholt: true },
  { titel: 'Brooklyn Street Festival', datum: '2034-10-19', ort: 'Brooklyn', plakat: 'Line-up: The Rattlers, DJ Orbit, Station 9 Brass Band.' },
  { titel: 'The Last Performance', datum: '2034-10-17', ort: 'Broadway', plakat: 'One night only. Curtain 18:30.' },
  { titel: 'HELIOS Tomorrow Expo', datum: '2034-10-18', ort: 'Manhattan', plakat: 'See what comes next. Free entry.' },
  { titel: 'Midnight Madness Basketball', datum: '2034-10-22', ort: 'Brooklyn', plakat: 'Brawlers vs Meteors. Tip-off midnight.' },
  { titel: 'Autumn Lights Festival', datum: '2034-10-25', ort: 'Central Park', plakat: '10,000 lanterns. One night.' },
  { titel: 'FIZZY! Summer Never Ends', datum: '2034-10-26', ort: 'Coney Island', plakat: 'Summer never ends. Sponsored by FIZZY!' },
  { titel: 'New York Marathon', datum: '2034-11-05', ort: 'Stadtweit', plakat: '26.2 miles. Five boroughs. One city.' },
  { titel: 'Wave 44 Halloween Special', datum: '2034-10-31', ort: 'Radiostation', plakat: 'Benny reads ghost stories. Live.' },
  { titel: 'Future Robotics Convention', datum: '2034-11-12', ort: 'Roosevelt Island', plakat: 'Meet the robots of tomorrow. HELIOS booth 11.' },
  { titel: 'Bodega Anniversary', datum: '2034-10-20', ort: 'Brooklyn', plakat: "Alvarez Bodega turns 30! Free coffee. Probably." },
  { titel: 'Fire Station 9 Pancake Breakfast', datum: '2034-10-21', ort: 'Brooklyn', plakat: 'Firefighters cook. You eat. Donations welcome.' },
  { titel: 'Atlas Monument Opening', datum: '2034-10-16', ort: 'Manhattan', plakat: 'The mayor opens the Atlas Monument. 11:00.' },
  { titel: 'Brooklyn Kids Art Day', datum: '2034-10-18', ort: 'Brooklyn', plakat: 'Paint the wall with Nina! Bring your own colors.' },
  { titel: 'Underground Street Festival', datum: 'später', ort: 'Brooklyn', plakat: 'WE ARE STILL HERE. Street Festival, finally.', ab: 8 },
];

// 25 Graffiti. "folge" = Graffiti, die sich über die Kampagne verändern (Mission -> Text).
export const GRAFFITI = [
  { gruppe: 'underground', text: 'WE ARE STILL HERE', ort: 'station' },
  { gruppe: 'underground', motiv: 'Broken chain', ort: 'gleise' },
  { gruppe: 'underground', motiv: 'Open eye', ort: 'platz' },
  { gruppe: 'underground', text: 'STATION 9 → FOOD', ort: 'hochbahn', ab: 2 },
  { gruppe: 'underground', text: 'THE FIREMAN OPENED THE DOOR', ort: 'bodega', ab: 2 },
  { gruppe: 'ascension', motiv: 'Golden crown', ort: 'hochbahn' },
  { gruppe: 'ascension', text: 'BE MORE', ort: 'depot' },
  { gruppe: 'ascension', motiv: 'Halo over a skull', ort: 'gleise' },
  { gruppe: 'helios-gegner', motiv: 'Crossed-out sun', ort: 'platz' },
  { gruppe: 'helios-gegner', text: 'HUMANITY. DELETED.', ort: 'hochbahn' },
  { gruppe: 'helios-gegner', text: 'ASK HELIOS WHERE THEY ARE', ort: 'station' },
  { gruppe: 'fans', motiv: 'Brooklyn Brawlers logo', ort: 'platz' },
  { gruppe: 'fans', text: 'METEORS SUCK', ort: 'bodega' },
  { gruppe: 'fans', text: 'BRAWLERS 4 LIFE', ort: 'depot' },
  { gruppe: 'jugendliche', text: 'ZIGGY WAS HERE', ort: 'hochbahn' },
  { gruppe: 'jugendliche', motiv: 'Comic Funke with axe (IRON PANTHEON)', ort: 'station' },
  { gruppe: 'jugendliche', motiv: 'Giant pigeon', ort: 'platz' },
  { gruppe: 'ueberlebende', text: 'MARIA – WAIT AT STATION 9', ort: 'gleise' },
  { gruppe: 'ueberlebende', text: 'DO NOT ENTER – IT LOOPS', ort: 'depot' },
  { gruppe: 'ueberlebende', text: 'HOLLOW AT NIGHT. STAY HIGH.', ort: 'hochbahn' },
  { gruppe: 'ueberlebende', text: 'DAD WE WENT TO AUNT ROSA', ort: 'bodega' },
  { gruppe: 'ueberlebende', text: 'AEGIS CHECKS AT 19:00. HIDE KIDS.', ort: 'platz', ab: 2 },
  { gruppe: 'unbekannt', text: '11', ort: 'gleise', ebene: 3 },
  { gruppe: 'unbekannt', text: 'APPARENTLY NOT.', ort: 'bodega' },
  { gruppe: 'unbekannt', folge: { 1: 'GODS DON’T EXIST.', 6: 'GODS DON’T EXIST.\nTHEN WHAT ARE THEY?', 12: 'GODS DON’T EXIST.\nTHEN WHAT ARE THEY?\nSCARED.' }, ort: 'platz', ebene: 2 },
];

// 8 Zeitungsausgaben (THE DAILY PULSE und danach die Underground-Zeitung).
export const ZEITUNGEN = [
  { blatt: 'pulse', datum: '2034-10-12', titel: 'HELIOS promises energy for a new generation' },
  { blatt: 'pulse', datum: '2034-10-14', titel: 'Unusual readings beneath Manhattan', ebene: 2 },
  { blatt: 'pulse', datum: '2034-10-15', titel: 'Scientist vanishes after press conference', ebene: 2 },
  { blatt: 'pulse', datum: '2034-10-16', titel: 'Mayor opens Atlas Monument' },
  { blatt: 'pulse', datum: '2034-10-17', titel: 'Today the future begins' },
  { blatt: 'pulse', datum: '2034-10-18', titel: 'No regular edition' },
  { blatt: 'pulse', datum: 'Notausgabe', titel: 'NEW YORK IS STILL HERE' },
  { blatt: 'underground', datum: 'nach Mission 2', ab: 2, titel: 'Firefighter from Fire Station 9 becomes a folk hero',
    weitere: ['Unknown man saves twelve people with his bare hands', 'Who is the little robot of Station 9?', 'Brooklyn Bridge finally open again'] },
];

// 10 Sammelcomics IRON PANTHEON. Die Comic-Helden stammen aus dem bisherigen Spiel.
// Funke ist im Comic ein Feuerwehr-Held; Jonas' Mannschaft hat ihm den Spitznamen nach dem Comic gegeben (Vorschlag).
export const COMICS = [
  { nr: 1, titel: 'IRON PANTHEON #1: Sparks Fly', held: 'Funke' },
  { nr: 2, titel: 'IRON PANTHEON #2: Bedrock', held: 'Granit' },
  { nr: 3, titel: 'IRON PANTHEON #3: Live Wire', held: 'Volta' },
  { nr: 4, titel: 'IRON PANTHEON #4: A Thousand Cranes', held: 'Origami' },
  { nr: 5, titel: 'IRON PANTHEON #5: The Hive', held: 'Schwarm' },
  { nr: 6, titel: 'IRON PANTHEON #6: Same Core', held: 'KERN' },
  { nr: 7, titel: 'IRON PANTHEON #7: Eleven Seconds', held: 'alle', ebene: 3, hinweis: 'Printed 2031. Shows a city vanishing for eleven seconds.' },
  { nr: 8, titel: 'IRON PANTHEON #8: The Fireman Opens the Door', held: 'Funke', ebene: 3, hinweis: 'Printed 2032. Shows a bodega and a soldier refusing an order.' },
  { nr: 9, titel: 'IRON PANTHEON Annual: Lanterns', held: 'alle' },
  { nr: 10, titel: 'IRON PANTHEON #0: Origins (rare)', held: 'KERN', ebene: 3 },
];

// HELIOS in Brooklyn (Justin, 30.12., Kartenurteil Abschnitt 6): scheinbar vertrauenswürdiger Konzern.
// ab = ab welcher Story-Mission sichtbar. Die Schuldfrage bleibt bis Mission 09/10 offen:
// jede Spur hat eine harmlose und eine belastende Lesart.
export const HELIOS_PRAESENZ = [
  { art: 'lieferwagen', text: 'HELIOS – HUMANITY ELEVATED', ort: 'platz', ab: 0 },
  { art: 'werbetafel', text: 'HELIOS Tomorrow Expo. Oct 18. See what comes next.', ort: 'hochbahn', ab: 0 },
  { art: 'generator', text: 'HELIOS Relief Power Unit. Donated to Fire Station 9.', ort: 'station', ab: 2 },
  { art: 'medizin', text: 'HELIOS MedCase. Free for first responders.', ort: 'station', ab: 2 },
  { art: 'stadtplan', text: 'HELIOS CityGuide: "You are here. We are everywhere."', ort: 'platz', ab: 0 },
  { art: 'kamera', text: 'HELIOS SafeStreets camera, red light still on.', ort: 'hochbahn', ab: 0 },
  { art: 'ausstellung', text: 'HELIOS Science Pavilion: "Energy without limits."', ort: 'platz', ab: 0 },
  { art: 'mitarbeiterzugang', text: 'HELIOS Staff Only. Badge required.', ort: 'gleise', ab: 0 },
  { art: 'sponsoring', text: 'Brooklyn Street Festival – powered by HELIOS', ort: 'platz', ab: 0 },
];

export const HELIOS_SPUREN = [
  { art: 'ueberklebt', text: 'Sticker "SAFE ZONE" over an older sign: "AETHER TEST AREA – DO NOT ENTER"', harmlos: 'A routine test area.', belastend: 'They tested here before Oct 17.', ort: 'gleise', ab: 2 },
  { art: 'behaelter', text: 'Cracked HELIOS transport case, label "AE-7 – KEEP COLD", empty', harmlos: 'Lab samples, lost in the chaos.', belastend: 'Same code as the FIZZ! Gold Rush recall.', ort: 'depot', ab: 3 },
  { art: 'ausweis', text: 'HELIOS badge, Logistics: "Oct 17 shift: 06:00–18:41"', harmlos: 'A worker who went home early.', belastend: 'His shift ended one minute before the Fracture.', ort: 'bodega', ab: 2 },
  { art: 'lieferpapiere', text: 'Delivery note: 40 containment units to "AEGIS Field Command, Brooklyn", dated Oct 10', harmlos: 'Standard emergency stock.', belastend: 'Ordered a week before anything happened.', ort: 'depot', ab: 4 },
  { art: 'graffiti', text: 'THEY KNEW', harmlos: 'Angry survivors.', belastend: 'Painted over a HELIOS billboard on Oct 16.', ort: 'hochbahn', ab: 2 },
  { art: 'aegis_bauteil', text: 'Inside a wrecked AEGIS Hound: a gold-lined core, stamped "HELIOS Defense Division"', harmlos: 'HELIOS supplies AEGIS. Everyone knows.', belastend: 'The core runs on Aether.', ort: 'depot', ab: 3 },
];
