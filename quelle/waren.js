// Brands and goods of the three shops. Data only: buying, money and inventory live elsewhere.
// Prices in credits (₵). Justin's figures of 31.12. where he gave one, the rest are proposals.
// wirkung: what buying it does. Every field is optional:
//   leben: health back · schild: shield points · tempo + dauer: movement speed factor for that many seconds
//   nurRuhe: only out of combat · sammeln: goes into the collection · kosmetik: unlocks a look ('lack', 'anhaenger', 'outfit',
//   'emote', 'musik', 'poster', 'comic', 'figur', 'pluesch', 'spielzeug', 'aufkleber')
// Nothing here touches cooldowns, damage or abilities: shops are not where one gets stronger.

export const LAEDEN = {   // ids as in stadt_laeden.js. "Spätschicht" and Nora's Kiosk are the same shop.
  spaetschicht: 'Nora’s Kiosk · Spätschicht', restwert: 'RESTWERT', forma: 'FORMA', greenhouse: 'GREENHOUSE', volt: 'VOLT', ironworks: 'IRONWORKS', pixel: 'Pixel & Pappe',
};

// eigner: 'helios' belongs to the corporation, 'viertel' is run by people of the neighbourhood, 'stadt' is public
export const MARKEN = {
  fizz: { name: 'FIZZ!', eigner: 'helios', slogan: 'Reality can wait.', farben: ['#19c7c9', '#ff3d8f', '#fff36a'] },
  nimbus: { name: 'NIMBUS', eigner: 'helios', slogan: 'Closer than ever.', farben: ['#8fd0ff', '#f4f8ff', '#2b4a8a'] },
  helios: { name: 'HELIOS', eigner: 'helios', slogan: 'Humanity. Elevated.', farben: ['#f4ecd8', '#e8b84a', '#2a2438'] },
  aegis: { name: 'AEGIS', eigner: 'helios', slogan: 'Stay inside. Stay safe.', farben: ['#f2f4f7', '#ff7a2a', '#1a1d24'] },
  bolt: { name: 'BOLT', eigner: 'viertel', slogan: 'No sleep. No limits.', farben: ['#2f6fe0', '#ffd23a', '#10142a'] },
  brickbean: { name: 'BRICK & BEAN', eigner: 'viertel', slogan: 'Built for mornings.', farben: ['#a8482a', '#f4e3c0', '#3a2416'] },
  nora: { name: 'NORA’S', eigner: 'viertel', slogan: 'Made this morning.', farben: ['#24503c', '#fff0c8', '#a8283a'] },
  luckyslice: { name: 'LUCKY SLICE', eigner: 'viertel', slogan: 'One slice. Better day.', farben: ['#1f6a44', '#ffe08a', '#c4322c'] },
  bunnys: { name: 'BUNNY’S', eigner: 'viertel', slogan: 'Hop in. Pig out.', farben: ['#e8468a', '#fff0d2', '#2a2438'] },
  bluenote: { name: 'BLUE NOTE', eigner: 'viertel', slogan: 'Both sides matter.', farben: ['#22314f', '#f2e2b8', '#4f8fd0'] },
  crown: { name: 'CROWN', eigner: 'viertel', slogan: 'Walk like you own the block.', farben: ['#2b2350', '#ffcf4a', '#fff0d2'] },
  littlegiant: { name: 'LITTLE GIANT', eigner: 'viertel', slogan: 'Big things, small hands.', farben: ['#c8433a', '#ffe36a', '#2f8fd0'] },
  restwert: { name: 'RESTWERT', eigner: 'viertel', slogan: 'Everything has some left.', farben: ['#2e1a10', '#f4c862', '#1f6a70'] },
  pixel: { name: 'PIXEL & PAPPE', eigner: 'viertel', slogan: 'Read it. Play it. Keep it.', farben: ['#3a2a78', '#ffe94a', '#ff5a9a'] },
  station9: { name: 'STATION 9', eigner: 'stadt', slogan: 'We come when you call.', farben: ['#c4322c', '#ffd23e', '#f4efe2'] },
  pulse: { name: 'THE DAILY PULSE', eigner: 'stadt', slogan: 'What the city knows.', farben: ['#1f2f38', '#f4e4bc', '#c8302c'] },
};

const ware = (laden, id, name, marke, preis, wirkung, text) => ({ id, laden, name, marke, preis, wirkung, text });
const k = (...a) => ware('spaetschicht', ...a), r = (...a) => ware('restwert', ...a), p = (...a) => ware('pixel', ...a);

export const WAREN = [
  k('wasser', 'Tap Water, bottled', 'nora', 3, { leben: 15 }, '+15 health'),
  k('kaugummi', 'Gum', 'littlegiant', 4, { tempo: 1.03, dauer: 30 }, '3 % faster for 30 s'),
  k('kaffee', 'Coffee to go', 'brickbean', 5, { tempo: 1.06, dauer: 20 }, '6 % faster for 20 s'),
  k('fizz', 'FIZZ! Original', 'fizz', 5, { leben: 25 }, '+25 health'),
  k('fizzlime', 'FIZZ! Lime', 'fizz', 5, { tempo: 1.1, dauer: 8 }, '10 % faster for 8 s'),
  k('donut', 'Donut', 'brickbean', 6, { leben: 30, nurRuhe: true }, '+30 health out of combat'),
  k('slice', 'Pizza Slice', 'luckyslice', 8, { leben: 45, nurRuhe: true }, '+45 health out of combat'),
  k('sandwich', 'Nora’s Sandwich', 'nora', 12, { leben: 75, nurRuhe: true }, '+75 health out of combat'),
  k('bolt', 'BOLT Energy', 'bolt', 15, { tempo: 1.15, dauer: 12 }, '15 % faster for 12 s'),
  k('karten', 'Hero Cards, pack of 3', 'pixel', 15, { sammeln: true }, 'Collect all the heroes'),
  k('rubbellos', 'Scratch Card “Lucky 9”', 'nora', 10, { kosmetik: 'aufkleber' }, 'Win a sticker, nothing else'),
  k('spezial', 'Nora’s Special', 'nora', 25, { leben: 120, schild: 30, nurRuhe: true }, '+120 health, +30 shield'),

  r('aufkleber', 'Sticker Sheet “Odds & Ends”', 'restwert', 30, { kosmetik: 'aufkleber' }, 'Stickers for gear and walls'),
  r('walkman', 'Pocket Cassette Player', 'restwert', 60, { kosmetik: 'musik' }, 'Your own music on the street'),
  r('blechroboter', 'Wind-up Tin Robot', 'littlegiant', 90, { sammeln: true }, 'Walks. Mostly in circles.'),
  r('anhaenger', 'Weapon Charm, brass 9', 'restwert', 120, { kosmetik: 'anhaenger' }, 'A charm for your gear'),
  r('handschuhe', 'Work Gloves', 'restwert', 150, { kosmetik: 'outfit' }, 'New gloves'),
  r('helioschip', 'Dead HELIOS Core', 'helios', 180, { sammeln: true }, 'It still hums at night'),
  r('lack', 'Weapon Paint “Patina”', 'restwert', 250, { kosmetik: 'lack' }, 'A new finish for your weapon'),
  r('dose', 'Spray Can, chrome cap', 'restwert', 250, { kosmetik: 'lack' }, 'Chalk’s can in a new look'),
  r('kamera', 'Old Box Camera', 'restwert', 320, { sammeln: true }, 'One exposure left'),
  r('jacke', 'Station Jacket, second hand', 'station9', 750, { kosmetik: 'outfit' }, 'Smells of smoke'),

  p('sticker', 'Button Badges, set of 4', 'pixel', 12, { sammeln: true }, 'Four badges'),
  p('comic', 'Comic “Seven Seconds” #1', 'pixel', 25, { kosmetik: 'comic' }, 'A story from before the Fracture'),
  p('zeitschrift', 'Daily Pulse Annual', 'pulse', 20, { kosmetik: 'comic' }, 'What the city knew'),
  p('platte', 'Record “Night Shift”', 'bluenote', 35, { kosmetik: 'musik' }, 'New music for the radio'),
  p('poster', 'Hero Poster', 'pixel', 40, { kosmetik: 'poster' }, 'For the fire station wall'),
  p('cap', 'CROWN Cap', 'crown', 60, { kosmetik: 'outfit' }, 'Walk like you own the block'),
  p('figur_funke', 'Action Figure Funke', 'littlegiant', 75, { kosmetik: 'figur' }, '30 cm, axe included'),
  p('figur_ori', 'Action Figure Ori', 'littlegiant', 75, { kosmetik: 'figur' }, '30 cm, one paper crane'),
  p('figur_chalk', 'Action Figure Chalk', 'littlegiant', 75, { kosmetik: 'figur' }, '30 cm, can included'),
  p('pluesch', 'Plush Button', 'littlegiant', 90, { kosmetik: 'pluesch' }, 'Very soft. One loose eye.'),
  p('emote', 'Victory Pose Card', 'pixel', 140, { kosmetik: 'emote' }, 'A new victory pose'),
  p('outfit', 'Hero Outfit “Block Party”', 'crown', 500, { kosmetik: 'outfit' }, 'A whole new look'),
];

// what RESTWERT pays for loot (proposals)
export const ANKAUF = [
  { id: 'schrott', name: 'Scrap Metal', preis: 8 },
  { id: 'elektro', name: 'Electronic Scrap', preis: 8 },
  { id: 'uhr', name: 'Old Watch', preis: 25 },
  { id: 'sensor', name: 'AEGIS Sensor', preis: 45 },
  { id: 'servo', name: 'Intact Servomotor', preis: 85 },
  { id: 'schmuck', name: 'Jewellery', preis: 120 },
  { id: 'datenspeicher', name: 'Data Drive', preis: 150 },
  { id: 'heliosteil', name: 'HELIOS Component', preis: 220 },
  { id: 'rissfragment', name: 'Rare Rift Fragment', preis: 240 },
  { id: 'prototyp', name: 'HELIOS Prototype', preis: 650 },
  { id: 'goldbarren', name: 'Gold Bar', preis: 800 },
];

// repairing: what can be repaired and which piece of loot goes into it as a spare part; a repaired piece pays REPARIERT_PLUS (a proposal)
export const ERSATZTEIL = { uhr: 'schrott', sensor: 'elektro', servo: 'schrott', prototyp: 'elektro', radio: 'elektro', kamera: 'schrott', batterie: 'elektro', gewehr: 'schrott' };
export const REPARIERT_PLUS = 1.5;
// the pieces RESTWERT has on the counter, three at a time, others every week (a proposal, after Justin's "rare collectable 150 to 500 ₵").
// kauf: what one pays; selling one back brings half.
export const FUNDSTUECKE = [
  { id: 'kompass', name: 'Brass Compass', kauf: 150 },
  { id: 'kamera', name: 'Old Camera', kauf: 180 },
  { id: 'batterie', name: 'Industrial Battery', kauf: 220 },
  { id: 'radio', name: 'Tube Radio', kauf: 260 },
  { id: 'gewehr', name: 'Damaged Rifle', kauf: 420 },
  { id: 'metall', name: 'Rare Alloy Ingot', kauf: 500 },
];
