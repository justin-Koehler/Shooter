// Landmarks and special places of the big city. A part stands on its own ground and says what it is made of:
//   { id, x0, x1, z0, z1, h, plan({ k, schraeg, haken, knoten, kanten }), nah(f, { schilder, glas }), fern(f) }
// plan: collision (no graphics); nah: the detailed picture (Form with the surfaces S of brooklynform.js), drawn near by;
// fern: the simple picture for far away (surfaces WAND, GLATT, LEUCHT of brooklynferndaecher.js). World coordinates.
import { BAHN } from './stadt_bahn.js';
import { DOWNTOWN } from './stadt_downtown.js';
import { HEIGHTS } from './stadt_heights.js';
import { ZENTRUM } from './stadt_zentrum.js';
import { ZERO } from './stadt_zero.js';
import { KRAFT } from './stadt_kraft.js';
import { IRON } from './stadt_iron.js';
import { DEPOT_S } from './stadt_depot.js';
import { HAFEN } from './stadt_hafen.js';
import { UFER } from './stadt_ufer.js';
import { GRANDAVENUE } from './stadt_grandavenue.js';
import { RIVERSIDE } from './stadt_riverside.js';

export const TEILE = [...DOWNTOWN, ...HEIGHTS, ...ZENTRUM, ...ZERO, ...KRAFT, ...IRON, ...DEPOT_S, ...HAFEN, ...RIVERSIDE, ...UFER, GRANDAVENUE, ...BAHN];
