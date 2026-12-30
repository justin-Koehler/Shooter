// The list of cutscenes. A new one: write its file, add it here, call regie.lade() early and regie.spiele() at the moment.
import { STADT } from './szene_stadt.js';
import { BEFEHL } from './szene_befehl.js';
import { HAUS } from './szene_haus.js';
import { GOLIATH } from './szene_goliath.js';
import { EINSATZ } from './szene_einsatz.js';
import { SEKUNDENFILM } from './szene_sekunden.js';
import { DRUCKWELLE } from './szene_druckwelle.js';
import { ERWACHEN } from './szene_erwachen.js';

export const SZENEN = { stadt: STADT, befehl: BEFEHL, goliath: GOLIATH, haus: HAUS, einsatz: EINSATZ, sekunden: SEKUNDENFILM, druckwelle: DRUCKWELLE, erwachen: ERWACHEN };
