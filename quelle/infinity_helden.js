// FRACTURE for Ballast, Patch, Ori and Chalk (Justin, 30 Dec: every hero is playable in Infinity): their own cards. Pure rules.
// Funke's cards live in infinity_karten.js. A hero gets the general cards (group "Hero") and the ones of his list here.
//   w: [path in the hero's table, how, amount per level, label, unit]   how: '*' value × (1 + amount × level), '/' value ÷ (…), '+' value + amount × level
import { BALLAST } from './ballast.js';
import { PATCH, BONI } from './patch.js';
import { ORI } from './ori.js';
import { CHALK } from './chalk.js';
import { DOODLE } from './doodle.js';
import { BUTTON } from './button.js';

export const TABELLE = { ballast: { T: BALLAST }, patch: { T: PATCH, B: BONI }, ori: { T: ORI }, chalk: { T: CHALK, D: DOODLE }, button: { T: BUTTON } };
const alleGeraete = ['medi', 'buddy', 'bumper', 'dome'], alleBauten = ['linie', 'kreis', 'dreieck', 'stern'];
const L = {
  ballast: [
    ['faust', 0, 'Fists', 'Heavy Hands', 'Punches hit 15% harder', 3, [['T.faust.schaden', '*', 0.15, 'Punch damage']]],
    ['anlauf', 0, 'Rail', 'Downhill', 'Build up speed 30% faster', 2, [['T.lauf.anfahren', '*', 0.3, 'Acceleration']]],
    ['turbo', 0, 'Rail', 'Turbocharger', 'Run 10% faster', 3, [['T.lauf.max', '*', 0.1, 'Top speed', ' m/s']]],
    ['kabel', 0, 'Cable', 'Long Cable', 'The steel cable reaches 20% further', 2, [['T.seil.reichweite', '*', 0.2, 'Cable reach', ' m']]],
    ['feder', 0, 'Rail', 'Spring Pistons', 'Jump 15% further at full speed', 2, [['T.sprung.mehr', '*', 0.62, 'Extra jump power'], ['T.sprung.jeTempo', '*', 0.62]]],
    ['daempfer', 0, 'Rail', 'Recoil Dampers', 'Walls take 25% less of your momentum', 2, [['T.wand.verlust', '*', -0.25, 'Momentum lost on walls', '%']]],
    ['feld', 1, 'Brakes', 'Brake Field', 'The Emergency Brake throws robots back 2 m further away', 2, [['T.bremse.radius', '+', 2, 'Shock wave at least', ' m'], ['T.bremse.schutz', '+', 2]]],
    ['rest', 1, 'Brakes', 'Flywheel Return', 'Braking from a fast run gives a third of your momentum back', 1, [['T.karte.restschwung', '+', 0.35, 'Momentum back', '%']]],
    ['kern', 1, 'Brakes', 'Shield Core', 'The first blocked hit keeps the shield up 1.5 s longer', 1, [['T.karte.schutzkern', '+', 1.5, 'Shield longer', ' s']]],
    ['doppel', 2, 'Fists', 'Double Tap', 'Every third punch sends a second, wider shock wave', 1, [['T.karte.doppel', '+', 1, 'Second shock wave', '?']]],
    ['abriss', 2, 'Rail', 'Wrecking Ball', 'A ram sweeps away the robots around your target too', 1, [['T.karte.abriss', '+', 0.4, 'Ram damage around it', '%']]],
    ['wild', 3, 'Rail', 'Off the Rails', 'Every wall you bounce off keeps the Derailment going 0.5 s longer, up to 4 s', 1, [['T.karte.entgleisung', '+', 0.5, 'Longer per wall', ' s']]],
    ['takt', 1, 'Fists', 'Quick Hands', 'Punch 12% faster', 2, [['T.faust.takt', '/', 0.12, 'Seconds per punch', ' s'], ['T.faust.ausholen', '/', 0.12]]],
    ['schiene', 1, 'Rail', 'Longer Rail', 'The Rail Breaker hits 20% harder', 2, [['T.schiene.schaden', '*', 0.2, 'Rail Breaker damage']]],
    ['belaege', 1, 'Brakes', 'Fresh Brake Pads', 'The Emergency Brake is ready 20% sooner', 2, [['T.bremse.abklingen', '*', -0.2, 'Emergency Brake', ' s']]],
    ['dampf', 2, 'Rail', 'Full Steam', 'Ramming hits 30% harder', 2, [['T.ramme.schaden', '*', 0.3, 'Ram damage'], ['T.ramme.jeTempo', '*', 0.3], ['T.ramme.max', '*', 0.3]]],
    ['puffer', 2, 'Brakes', 'Buffer Stop', 'The shield of the Emergency Brake is 50% stronger', 1, [['T.bremse.mindSchild', '*', 0.5, 'Shield at least'], ['T.bremse.jeTempo', '*', 0.5]]],
    ['meteor', 2, 'Brakes', 'Meteor', 'Hard landings hit twice as hard and 40% wider', 1, [['T.landung.schaden', '*', 1, 'Landing damage'], ['T.landung.radius', '*', 0.4, 'Landing radius', ' m']]],
    ['kette', 3, 'Rail', 'Chain Collision', 'Ram again after half the time and keep almost all of your speed', 1, [['T.ramme.abklingen', '*', -0.5, 'Next ram after', ' s'], ['T.ramme.sperre', '*', -0.5], ['T.ramme.behaelt', '+', 0.16]]],
    ['durchgeher', 3, 'Rail', 'Runaway Train', 'Derailment lasts 3 s longer', 1, [['T.ulti.dauer', '+', 3, 'Derailment', ' s']]],
    ['endstation', 4, 'Rail', 'End of the Line', 'The Rail Breaker hits twice as hard and throws robots half as far again', 1, [['T.schiene.schaden', '*', 1, 'Rail Breaker damage'], ['T.schiene.stoss', '*', 0.5]]],
    ['perpetuum', 4, 'Rail', 'Perpetual Motion', 'You hardly lose speed any more and run 4 m/s faster', 1, [['T.lauf.rollen', '*', -0.7], ['T.lauf.aus', '*', -0.4], ['T.lauf.max', '+', 4, 'Top speed', ' m/s']]],
  ],
  patch: [
    ['naegel', 0, 'Nails', 'Long Nails', 'Nails hit and repair 12% better', 3, [['T.nagel.schaden', '*', 0.12, 'Nail damage'], ['T.nagel.heilung', '*', 0.12]]],
    ['kiste', 0, 'Nails', 'Bigger Box', '+10 nails in the magazine', 2, [['T.nagel.groesse', '+', 10, 'Magazine']]],
    ['akku', 0, 'Machines', 'Spare Battery', 'MEDI stays 25% longer', 2, [['B.mediDauer', '+', 0.25, 'MEDI time', '%']]],
    ['magnet', 0, 'Machines', 'Stronger Magnets', 'Call machines back from 25% further away', 2, [['B.magnetWeit', '+', 0.25, 'Magnet reach', '%']]],
    ['aufbau', 1, 'Machines', 'Instant Build', 'Machines unfold in half the time', 1, [['B.bauzeit', '+', 1, 'Unfolds in half the time', '?']]],
    ['sprung', 1, 'Machines', 'Second Spring', 'BUMPER holds a second charge', 1, [['B.bumperLadung', '+', 1, 'Extra BUMPER charge']]],
    ['waerme', 2, 'Machines', 'Heat Recovery', 'Good repairs make a machine ready up to 20% sooner', 1, [['B.reparaturKuehlt', '+', 1, 'Repairs cool machines', '?']]],
    ['notfall', 2, 'Machines', 'Emergency Dome', 'DOME ends with a shock wave', 1, [['B.domeKnall', '+', 1, 'DOME shock wave', '?']]],
    ['reserve', 3, 'Mech', 'Mech Reserve', 'The mech carries a spare module: 25% more armor', 1, [['B.mechModul', '+', 1, 'Spare module', '?']]],
    ['schluessel', 0, 'Mech', 'Heavy Wrench', 'The wrench hits 35% harder', 2, [['T.nah.schaden', '*', 0.35, 'Wrench damage']]],
    ['sturm', 1, 'Nails', 'Nail Storm', 'The nail gun fires 10% faster', 2, [['T.nagel.takt', '/', 0.1, 'Seconds per nail', ' s']]],
    ['buddy', 1, 'Machines', 'Proud Father', 'BUDDY hits 30% harder and fires 15% faster', 2, [['B.buddyTempo', '+', 0.15], ['T.geraete.buddy.schaden', '*', 0.3, 'BUDDY damage']]],
    ['medi', 1, 'Machines', 'Fine Solder', 'MEDI and repairs heal 15% more', 2, [['B.heilung', '+', 0.15, 'Healing', '%']]],
    ['ersatz', 1, 'Machines', 'Spare Parts', 'All machines are ready again 20% sooner', 2, alleGeraete.map((g, i) => [`T.geraete.${g}.abklingen`, '*', -0.2, ...(i === 1 ? ['BUDDY ready after', ' s'] : [])])],
    ['pause', 2, 'Machines', 'No Coffee Break', 'BUDDY pauses 40% shorter between bursts and stays 10 s longer', 1, [['T.geraete.buddy.pause', '*', -0.4, 'BUDDY pause', ' s'], ['T.geraete.buddy.dauer', '+', 10, 'BUDDY stays', ' s']]],
    ['kuppel', 2, 'Machines', 'Thick Dome', 'DOME holds twice as much and stands 4 s longer', 1, [['T.geraete.dome.leben', '*', 1, 'DOME strength'], ['T.geraete.dome.dauer', '+', 4, 'DOME stands', ' s'], ['T.geraete.dome.dauerMax', '+', 4]]],
    ['schicht', 3, 'Mech', 'Overtime', 'The mech runs 5 s longer with 50% more armor', 1, [['T.mech.dauer', '+', 5, 'Mech', ' s'], ['T.mech.leben', '*', 0.5, 'Mech armor']]],
    ['schnell', 3, 'Mech', 'Assembly Line', 'The mech is put together a third faster', 1, ['wandweg', 'laufweg', 'schaden', 'reparatur'].map((x, i) => [`T.bauteile.${x}`, '*', -0.33, ...(i === 2 ? ['Damage for the weapon part'] : [])])],
    ['hand', 4, 'Machines', 'Double Rail', 'One more machine at the same time', 1, [['B.plaetze', '+', 1, 'Extra machines at once']]],
    ['kaliber', 4, 'Mech', 'Wrong Calibre', 'Minigun and rockets of the mech hit 60% harder', 1, [['T.mech.minigun.schaden', '*', 0.6, 'Minigun damage'], ['T.mech.raketen.schaden', '*', 0.6, 'Rocket damage']]],
  ],
  ori: [
    ['duenn', 0, 'Blades', 'Thin Paper', 'Blades fly 20% faster', 2, [['T.klinge.tempo', '*', 0.2, 'Blade speed', ' m/s']]],
    ['klinge', 0, 'Blades', 'Sharp Edges', 'Blades hit 15% harder', 3, [['T.klinge.schaden', '*', 0.15, 'Blade damage']]],
    ['luft', 2, 'Shapes', 'Tailwind', 'The Paper Plane flies one second longer', 1, [['T.flug.dauer', '+', 1, 'Paper Plane flies', ' s']]],
    ['taube', 2, 'Shapes', 'Carrier Pigeon', 'After a hit, cranes fly on to two more robots', 1, [['T.karte.brieftaube', '+', 2, 'More targets per crane']]],
    ['sturmwind', 3, 'Blades', 'Paper Storm', 'Blades you call back circle around you for a while and cut everything close', 1, [['T.karte.sturm', '+', 2.5, 'Blades circle for', ' s']]],
    ['zoo', 4, 'Shapes', 'Menagerie', 'CRANE, FOX and TURTLE appear together', 1, [['T.karte.menagerie', '+', 1, 'All three shapes', '?']]],
    ['endlos', 5, 'Folds', 'Endless Fold', 'Every fifth fallen robot unfolds into a small paper dragon that hunts for you', 1, [['T.karte.endlos', '+', 1, 'Small dragons', '?']]],
    ['bogen', 0, 'Blades', 'More Sheets', '+5 blades in the hand', 2, [['T.klinge.groesse', '+', 5, 'Blades'], ['T.klinge.hoechstens', '+', 10]]],
    ['faecher', 0, 'Folds', 'Iron Fan', 'The fan hits 30% harder', 2, [['T.faecher.schaden', '*', 0.3, 'Fan damage'], ['T.faecher.gefaltet', '*', 0.3, 'Fan against folded robots']]],
    ['wurf', 1, 'Blades', 'Quick Wrist', 'Throw 10% faster', 2, [['T.klinge.takt', '/', 0.1, 'Seconds per blade', ' s']]],
    ['ruf', 1, 'Blades', 'Come Back', 'Called-back blades cut 50% deeper', 2, [['T.rueck.schaden', '*', 0.5, 'Damage on the way back'], ['T.rueck.extra', '*', 0.5]]],
    ['kante', 1, 'Folds', 'Firm Crease', 'Folded robots stay folded 2 s longer and take 10% more', 2, [['T.falte.dauer', '+', 2, 'Folded for', ' s'], ['T.falte.mehr', '+', 0.1]]],
    ['wind', 1, 'Shapes', 'Quick Refold', 'Paper Plane is ready 25% sooner', 2, [['T.flug.abklingen', '*', -0.25, 'Paper Plane', ' s']]],
    ['formen', 2, 'Shapes', 'Practised Hands', 'Shapes are ready 25% sooner', 2, [['T.formen.abklingen', '*', -0.25, 'Shapes', ' s']]],
    ['schwarm', 2, 'Shapes', 'Flock', 'Two more cranes hunt with every CRANE', 1, [['T.kranich.anzahl', '+', 2, 'Cranes']]],
    ['fuchs', 2, 'Shapes', 'Nine Tails', 'FOX and TURTLE hit 60% harder', 1, [['T.fuchs.schaden', '*', 0.6, 'Fox damage'], ['T.kroete.schaden', '*', 0.6, 'Turtle damage'], ['T.kroete.leben', '*', 0.5]]],
    ['zwei', 3, 'Folds', 'Double Fold', 'Two hits fold a robot instead of three', 1, [['T.falte.noetig', '+', -1, 'Hits to fold']]],
    ['sturz', 3, 'Shapes', 'Dive', 'Coming down as a paper plane hits twice as hard', 1, [['T.flug.schaden', '*', 1, 'Dive damage']]],
    ['drache', 4, 'Shapes', 'A Thousand and One', 'The dragon stays 3 s longer and burns 30% hotter', 1, [['T.drache.dauer', '+', 3, 'Senbazuru', ' s'], ['T.drache.dps', '*', 0.3, 'Dragon damage', ' /s'], ['T.drache.jeZiel', '*', 0.6]]],
  ],
  chalk: [
    ['farbe', 0, 'Spray', 'Strong Pigment', 'The Scribbler hits 12% harder', 3, [['T.scribbler.schaden', '*', 0.12, 'Scribbler damage']]],
    ['topf', 0, 'Spray', 'Bigger Bucket', '+20 paint', 2, [['T.farbe.max', '+', 20, 'Paint']]],
    ['tag', 0, 'Spray', 'Loud Tag', 'The tag up close hits 35% harder', 2, [['T.tag.schaden', '*', 0.35, 'Tag damage']]],
    ['duese', 1, 'Spray', 'Fat Cap', 'The Scribbler shoots 10% faster', 2, [['T.scribbler.takt', '/', 0.1, 'Seconds per shot', ' s']]],
    ['pinsel', 0, 'Drawings', 'Broad Brush', 'All drawings are 15% bigger', 2, [['T.bau.linie.breit', '*', 0.15, 'WALL width', ' m'], ['T.bau.kreis.radius', '*', 0.15, 'BUBBLE radius', ' m'], ['T.bau.dreieck.radius', '*', 0.15], ['T.bau.stern.radius', '*', 0.15]]],
    ['strasse', 2, 'Drawings', 'Street Art', 'Drawings stay 50% longer', 1, [['T.karte.haelt', '+', 0.5, 'Drawings stay longer', '%']]],
    ['ansteckung', 2, 'Spray', 'Paint Burst', 'A wet robot that falls soaks every robot within 6 m', 1, [['T.karte.ansteckung', '+', 6, 'Spreads within', ' m']]],
    ['fantasie', 3, 'Drawings', 'Boundless Imagination', 'Every fourth drawing is free', 1, [['T.karte.frei', '+', 1, 'Every fourth is free', '?']]],
    ['augen', 3, 'Drawings', 'Living Art', 'Walls open their eyes and shoot paint at robots', 1, [['T.karte.lebendig', '+', 1, 'Walls shoot', '?']]],
    ['geschwister', 4, 'Doodle', 'Sibling Love', 'Doodle brings a smaller second monster', 1, [['T.karte.geschwister', '+', 1, 'Second monster', '?']]],
    ['meister', 5, 'Drawings', 'Master of All Colours', 'Every drawing does two things: WALL bursts at its end, BUBBLE throws robots out, BOUNCE explodes when you jump, POP leaves a bubble', 1, [['T.karte.meister', '+', 1, 'Two effects per drawing', '?']]],
    ['nachschub', 0, 'Spray', 'Fresh Paint', 'Paint comes back 20% faster', 2, [['T.farbe.jeSek', '*', 0.2, 'Paint', ' /s']]],
    ['duenn', 1, 'Drawings', 'Thin Lines', 'Drawings cost 15% less paint', 2, alleBauten.map((b, i) => [`T.bau.${b}.kosten`, '*', -0.15, ...(i ? [] : ['Paint for a WALL'])])],
    ['schwamm', 1, 'Drawings', 'New Eraser', 'The Eraser is ready 30% sooner', 1, [['T.radierer.abklingen', '*', -0.3, 'Eraser', ' s']]],
    ['wand', 2, 'Drawings', 'Wet Concrete', 'WALL and BUBBLE hold 60% more and stand 3 s longer', 1, ['linie', 'kreis'].flatMap((b, i) => [[`T.bau.${b}.leben`, '*', 0.6, i ? 'BUBBLE strength' : 'WALL strength'], [`T.bau.${b}.dauer`, '+', 3]])],
    ['pop', 2, 'Drawings', 'Big Pop', 'POP hits 50% harder and 20% wider', 2, [['T.bau.stern.schaden', '*', 0.5, 'POP damage'], ['T.bau.stern.radius', '*', 0.2, 'POP radius', ' m']]],
    ['spritzer', 2, 'Spray', 'Splash', 'The splash of wet robots hits three times as hard and 40% wider', 1, [['T.nass.knall.schaden', '*', 2, 'Splash damage'], ['T.nass.knall.radius', '*', 0.4, 'Splash radius', ' m']]],
    ['klatschnass', 3, 'Spray', 'Dripping', 'Robots are wet after one hit less and take 20% more', 1, [['T.nass.treffer', '+', -1, 'Hits until wet'], ['T.nass.bonus', '+', 0.2]]],
    ['faust', 3, 'Doodle', 'Growing Up', 'Doodle hits 50% harder', 1, [['D.schlag.schaden', '*', 0.5, 'Doodle punch'], ['D.stampf.schaden', '*', 0.5, 'Doodle stomp'], ['D.stern.schaden', '*', 0.5]]],
    ['freund', 4, 'Doodle', 'Best Friends', 'Doodle stays 8 s longer and comes 30% sooner', 1, [['D.dauer', '+', 8, 'Doodle stays', ' s'], ['D.ladung', '*', -0.3]]],
  ],
  button: [
    ['tatze', 0, 'Paws', 'Heavier Paws', 'Paws hit 15% harder', 3, [['T.tatze.schaden', '*', 0.15, 'Paw damage']]],
    ['fuelle', 0, 'Stuffing', 'Extra Cotton', '+45 stuffing', 3, [['T.fuellung.max', '+', 45, 'Stuffing']]],
    ['arme', 0, 'Paws', 'Longer Arms', 'Paws reach 0.5 m further', 2, [['T.tatze.weite', '+', 0.5, 'Reach', ' m']]],
    ['faden', 0, 'Stuffing', 'Good Thread', 'Stitch Up is ready 20% sooner', 2, [['T.flicken.abklingen', '*', -0.2, 'Stitch Up', ' s']]],
    ['takt', 1, 'Paws', 'Left, Right', 'Swing 10% faster', 2, [['T.tatze.pause', '/', 0.1, 'Seconds per swing', ' s']]],
    ['ruhe', 1, 'Stuffing', 'Quick Recovery', 'Stuffing comes back 1 s sooner after a fight and 25% faster', 2, [['T.fuellung.ruhe', '+', -1, 'Quiet time needed', ' s'], ['T.fuellung.zurueck', '*', 0.25, 'Stuffing', ' /s']]],
    ['bauch', 1, 'Hugs', 'Softer Belly', 'Caught shots cost 25% less stuffing', 2, [['T.schutz.anteil', '*', -0.25, 'Stuffing lost per shot', '%']]],
    ['weit', 1, 'Hugs', 'Wide Embrace', 'Protector catches shots 0.7 m further out', 2, [['T.schutz.radius', '+', 0.7, 'Protector reach', ' m']]],
    ['kegel', 1, 'Roll', 'Bowling Ball', 'Roll-Up hits 25% harder and throws further', 2, [['T.kugel.schaden', '*', 0.25, 'Roll-Up damage'], ['T.kugel.stoss', '*', 0.2]]],
    ['weiter', 2, 'Roll', 'Long Way Down', 'Roll 1 s longer, ready 20% sooner', 1, [['T.kugel.dauer', '+', 1, 'Roll-Up lasts', ' s'], ['T.kugel.abklingen', '*', -0.2, 'Roll-Up', ' s']]],
    ['druck', 2, 'Hugs', 'Bear Hug', 'Big Hug squeezes and throws 40% harder', 2, [['T.knuddler.drueckt', '*', 0.4, 'Squeeze damage'], ['T.knuddler.schaden', '*', 0.4, 'Throw damage']]],
    ['plumps', 2, 'Roll', 'Belly Flop', 'Soft landings hit twice as hard and 40% wider', 1, [['T.landung.schaden', '*', 1, 'Landing damage'], ['T.landung.radius', '*', 0.4, 'Landing radius', ' m']]],
    ['naht', 3, 'Stuffing', 'Double Seam', 'Stuffing takes 15% more of every hit', 1, [['T.fuellung.anteil', '+', 0.15, 'Taken by the stuffing', '%']]],
    ['naehen', 3, 'Stuffing', 'Mia Showed Me', 'Stitch Up fills him completely and heals half as much again', 1, [['T.flicken.fuellung', '+', 0.4, 'Stuffing sewn in', '%'], ['T.flicken.leben', '*', 0.5, 'Health']]],
    ['gross', 3, 'Paws', 'Bedtime Can Wait', 'Nobody Hurts You lasts 3 s longer', 1, [['T.ulti.dauer', '+', 3, 'Nobody Hurts You', ' s']]],
    ['stampf', 4, 'Paws', 'The Street Shakes', 'As a giant his paws hit 60% harder and 30% wider', 1, [['T.ulti.stampfSchaden', '*', 0.6, 'Giant paw damage'], ['T.ulti.stampfRadius', '*', 0.3, 'Giant paw radius', ' m']]],
    ['niemand', 4, 'Hugs', 'Nobody Means Nobody', 'Protector reaches half as far again and caught shots cost half', 1, [['T.schutz.radius', '*', 0.5, 'Protector reach', ' m'], ['T.schutz.anteil', '*', -0.5, 'Stuffing lost per shot', '%']]],
  ],
};
export const HELDENKARTEN = Object.entries(L).flatMap(([held, K]) => K.map(([id, rang, gruppe, name, text, max, w]) => ({ id: `${held}_${id}`, held, rang, gruppe, name, text, max, b: {}, w })));

const teile = (held, pfad) => { const p = pfad.split('.'), z = p.pop(); let o = TABELLE[held]; for (const x of p) o = o[x]; return [o, z]; };
const rechne1 = (x, wie, m) => (Array.isArray(x) ? x.map((y) => rechne1(y, wie, m)) : wie === '*' ? x * (1 + m) : wie === '/' ? x / (1 + m) : x + m);
let alt = [];   // what was changed: [object, key, value before]
export function zurueck() { for (const [o, z, v] of alt.reverse()) o[z] = v; alt = []; }
// amounts of one hero with these cards: Map path → { alt, neu, name, einheit }
export function werteMit(held, stufen, plus = {}) {
  const M = new Map();
  for (const k of HELDENKARTEN) if (k.held === held && stufen[k.id] > 0) for (const [pfad, wie, x, name, einheit = ''] of k.w) {
    const [o, z] = teile(held, pfad), da = alt.find((a) => a[0] === o && a[1] === z), q = M.get(pfad) || { basis: da ? da[2] : o[z], mal: 0, durch: 0, dazu: 0 }, m = x * Math.min(k.max, stufen[k.id]) * (plus[k.id] && !(wie === '+' && Number.isInteger(x) && Math.abs(x) < 3) ? 1.5 : 1);
    q[wie === '*' ? 'mal' : wie === '/' ? 'durch' : 'dazu'] += m; if (name) { q.name = name; q.einheit = einheit; } M.set(pfad, q);
  }
  for (const q of M.values()) q.neu = rechne1(rechne1(rechne1(q.basis, '*', Math.max(-0.75, q.mal)), '/', q.durch), '+', q.dazu);
  return M;
}
// puts the cards of a run into the hero's table; tempo: the general card Light Boots, for heroes who walk by their own numbers
export function wendeHeld(held, stufen, plus = {}, tempo = 0) {
  zurueck(); if (!TABELLE[held]) return;
  for (const [pfad, q] of werteMit(held, stufen, plus)) { const [o, z] = teile(held, pfad); alt.push([o, z, o[z]]); o[z] = q.neu; }
  if (tempo) for (const pfad of { ballast: ['T.gehen.tempo', 'T.lauf.max'], patch: ['T.lauf', 'T.renn'], chalk: ['T.lauf', 'T.renn'], button: ['T.renn'] }[held] || []) { const [o, z] = teile(held, pfad); alt.push([o, z, o[z]]); o[z] *= 1 + tempo; }
}
const schreib = (v, e) => {
  if (e === '?') return v ? 'yes' : 'no';
  if (e === '%') return `${Math.round(v * 100)}%`;
  const f = (x) => String(Math.round(x * (Math.abs(x) < 2 ? 100 : 10)) / (Math.abs(x) < 2 ? 100 : 10)); return (Array.isArray(v) ? `${f(v[0])}${v.length > 1 ? `–${f(v[v.length - 1])}` : ''}` : f(v)) + (e || ''); };
// what a card changes, for the offer: [{ name, alt, neu }]
export function heldenAenderung(k, stufen, plus = {}, besser = false) {
  const A = werteMit(k.held, stufen, plus), B = besser ? werteMit(k.held, stufen, { ...plus, [k.id]: 1 }) : werteMit(k.held, { ...stufen, [k.id]: (stufen[k.id] || 0) + 1 }, plus);
  return k.w.filter((w) => w[3]).map(([p, , , name, e]) => ({ name, alt: schreib((A.get(p) || B.get(p)).neu && A.get(p) ? A.get(p).neu : B.get(p).basis, e), neu: schreib(B.get(p).neu, e) })).filter((x) => x.alt !== x.neu);
}
export const heldenZahlen = (held, stufen, plus) => [...werteMit(held, stufen, plus).values()].filter((q) => q.name).map((q) => ({ name: q.name, wert: schreib(q.neu, q.einheit), neu: true }));

// signs of the groups (24 × 24) and the colour of each hero
export const GRUPPENBILD = {
  Fists: '<path d="M5 11V8.500a1.700 1.700 0 0 1 3.400 0M8.400 10.500V7a1.700 1.700 0 0 1 3.400 0v3.500M11.800 10.500V7a1.700 1.700 0 0 1 3.400 0v4M15.200 11V8.500a1.700 1.700 0 0 1 3.400 0V14c0 3.500-2.500 6-6.300 6S5 17.800 5 14.500V11l4.500 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  Rail: '<path d="M8 2 5 22M16 2l3 20M7.300 7h9.400M6.600 12h10.800M5.800 17h12.400" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  Cable: '<path d="M3 21C9 21 5 12 11 12s3-7 6-7" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path d="M16 2l5 1-1 5M20 3l-4 5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  Brakes: '<path d="M12 2l8 3v6c0 5-3.400 8.700-8 11-4.600-2.300-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M12 7v6M12 16.500v.2" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  Nails: '<path d="M4 4l5-2M6.500 3l5 13 .5 5M13 5l5-2M15.500 4l3 9-.5 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  Machines: '<path d="M5 9h14v9H5zM12 9V4M9 4h6M8 18v3M16 18v3" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.500" cy="13.500" r="1.500" fill="currentColor"/><circle cx="14.500" cy="13.500" r="1.500" fill="currentColor"/>',
  Mech: '<path d="M14.500 6.500a4.500 4.500 0 0 0-6 5.600L3 17.600 6.400 21l5.500-5.500a4.500 4.500 0 0 0 5.600-6L14.800 12 12 9.200z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" transform="translate(2 -1)"/>',
  Blades: '<path d="M12 1.500 15 9l7.500 3L15 15l-3 7.500L9 15l-7.500-3L9 9z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/>',
  Folds: '<path d="M3 5l6 3 6-3 6 3v11l-6-3-6 3-6-3zM9 8v11M15 5v11" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linejoin="round"/>',
  Shapes: '<path d="M2 8l9 5 6-10 1 9 4 1-5 3-5 5-3-6z" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linejoin="round"/><path d="M11 13l7-1" stroke="currentColor" stroke-width="1.800"/>',
  Spray: '<path d="M7 9h8v12H7zM9 9V6h4v3" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M16 5l1-.5M17 7.500h1.500M20 3l1.200-.8M20.500 7.500H22M20 11l1.200.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  Drawings: '<path d="M4 20l1-5L16.500 3.500l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M13 21h8" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  Paws: '<circle cx="12" cy="15.500" r="5" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M4.500 10v.2M9 5.500v.2M15 5.500v.2M19.500 10v.2" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/>',
  Stuffing: '<path d="M7 18a4 4 0 0 1-.500-7.900A5 5 0 0 1 16 8.500a4.500 4.500 0 0 1 1 9.500z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>',
  Hugs: '<path d="M12 20C5 15.500 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-2 6.500-9 11z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>',
  Roll: '<circle cx="14" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M1.500 9H5M1.500 14H4M2.500 19H6M14 9.500a3.500 3.500 0 1 1-3.500 3.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  Doodle: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M7.500 14.500q4.500 4.500 9 0M8.500 8v2M15.500 8v2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
};
const FARBE = { ballast: ['#1b2647', '#ffb21f'], patch: ['#123a3a', '#4fe0b0'], ori: ['#3a1220', '#ff6a50'], chalk: ['#152a4a', '#2fd6c8'], button: ['#4a1d12', '#f2a53c'] };
const NACH = new Map(HELDENKARTEN.map((k, i) => [k.id, [k, i]]));
export const heldenZeichen = (id) => (NACH.has(id) ? GRUPPENBILD[NACH.get(id)[0].gruppe] : '');
// the picture on the card: the hero's own poster behind a burst in his colour, the sign of the group large on top
export function heldenKunst(id) {
  if (!NACH.has(id)) return ''; const [k, i] = NACH.get(id), [dunkel, hell] = FARBE[k.held]; let s = '';
  for (let j = 0; j < 14; j++) { const w = (j + (i % 5) * 0.37) / 14 * 2 * Math.PI, b = 0.1; s += `<path d="M96 88L${(96 + Math.cos(w - b) * 330).toFixed(0)} ${(88 + Math.sin(w - b) * 330).toFixed(0)}L${(96 + Math.cos(w + b) * 330).toFixed(0)} ${(88 + Math.sin(w + b) * 330).toFixed(0)}Z"/>`; }
  return `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h300v170H0z" fill="${dunkel}"/><g fill="${hell}" opacity=".28">${s}</g><image href="zeichen/karten/tafel-${k.held}.webp" x="150" y="-6" width="150" height="290" preserveAspectRatio="xMidYMin slice"/><circle cx="96" cy="88" r="57" fill="#101725" stroke="${hell}" stroke-width="5"/><svg x="56" y="48" width="80" height="80" viewBox="0 0 24 24" color="${k.rang >= 3 ? '#fff1b8' : hell}">${GRUPPENBILD[k.gruppe]}</svg></svg>`;
}
