// Landmarks and special places of the big city. A part stands on its own ground and says what it is made of:
//   { id, x0, x1, z0, z1, h, plan({ k, schraeg, haken, knoten, kanten }), nah(f, { schilder, glas }), fern(f) }
// plan: collision (no graphics); nah: the detailed picture (Form with the surfaces S of brooklynform.js), drawn near by;
// aus(level): true while the part is not to be drawn (state of the city, graphics level)
// fern: the simple picture for far away (surfaces WAND, GLATT, LEUCHT of brooklynferndaecher.js). World coordinates.
import { BAHN } from './stadt_bahn.js';
import { SPIELPLATZ } from './stadt_heightshoefe.js';
import { GARAGEN } from './stadt_heightsgarage.js';
import { UFER } from './stadt_ufer.js';
import { GRANDAVENUE } from './stadt_grandavenue.js';

import { FORM } from './stadt_form.js';
import { RAND } from './stadt_rand.js';
import { REVIER_TEILE } from './stadt_revier_bild.js';
import { BANK_TEILE } from './stadt_bank_bild.js';
import { ENGINEHAUS } from './stadt_enginehouse.js';
import { VIERTELZEICHEN } from './stadt_viertelzeichen.js';
import { WAHRZEICHEN } from './stadt_wahrzeichen.js';

export const TEILE = [SPIELPLATZ, GARAGEN, ...UFER, GRANDAVENUE, ...BAHN, ...FORM, ...RAND, ...REVIER_TEILE, ...BANK_TEILE, ENGINEHAUS, ...VIERTELZEICHEN, ...WAHRZEICHEN];
