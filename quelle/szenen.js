// The list of cutscenes. A new one: write its file, add it here, call regie.lade() early and regie.spiele() at the moment.
import { STADT } from './szene_stadt.js';
import { BEFEHL } from './szene_befehl.js';
import { HAUS } from './szene_haus.js';
import { GOLIATH } from './szene_goliath.js';

export const SZENEN = { stadt: STADT, befehl: BEFEHL, goliath: GOLIATH, haus: HAUS };
