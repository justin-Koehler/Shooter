// World Event Bus (Open World 2.0, section 3): sources say what happened, whoever cares listens. Pure rules, no picture,
// tests/weltbus.test.mjs. There is one bus, spiel.bus; main.js steps it once per picture, so nothing sent while a system is
// being told reaches anybody before the next step. Who answers in the free city: weltfolgen.js.

// per type: severity (0–5, also the order of delivery) · einmal: only once per target and run · sperre: seconds before the
// same target (without one: the same district) counts again. Types without a source yet belong to later phases.
export const ARTEN = {
  AEGIS_ATTACKED: { stufe: 2, einmal: true }, AEGIS_DESTROYED: { stufe: 3, einmal: true }, VEHICLE_DESTROYED: { stufe: 3, einmal: true },
  CIVILIAN_RESCUED: { stufe: 2, sperre: 5 }, CIVILIAN_INJURED: { stufe: 3, sperre: 5 }, BUILDING_DAMAGED: { stufe: 1, einmal: true },
  PROPERTY_REPAIRED: { stufe: 1, sperre: 5 }, SUSPICIOUS_ACTIVITY: { stufe: 1, sperre: 10 }, DIMENSIONAL_ANOMALY: { stufe: 3, sperre: 30 },
  ROBBERY_STARTED: { stufe: 4, sperre: 30 }, ROBBERY_COMPLETED: { stufe: 4, sperre: 30 }, MISSION_COMPLETED: { stufe: 2, sperre: 5 },
  DISTRICT_LOCKDOWN: { stufe: 5, sperre: 30 }, PLAYER_IDENTIFIED: { stufe: 2, sperre: 1 }, PLAYER_ESCAPED: { stufe: 2, sperre: 1 },
  ITEM_PURCHASED: { stufe: 0 }, ART_PAINTED: { stufe: 0 }, SHOP_CLOSED: { stufe: 1, sperre: 30 },
};
export const TIEFE = 4, VERLAUF = 50;   // longest chain of events caused by events; how many are remembered

export class Weltbus {
  // viertel(x, z) → district id, held() → the hero being played
  constructor({ viertel = () => null, held = () => null } = {}) { Object.assign(this, { viertel, held, hoerer: new Map(), nr: 0, zielNr: 0, ids: new WeakMap(), ketten: new WeakMap() }); this.leere(); }
  // a new run: nothing waiting, nothing remembered; listeners stay
  leere() { this.uhr = 0; this.warte = []; this.gehabt = new Set(); this.sperren = new Map(); this.verlauf = []; this.gerade = null; }
  // a stable id for a thing of the game that has none of its own
  kennung(o, art) { let id = this.ids.get(o); if (!id) this.ids.set(o, id = `${art}_${++this.zielNr}`); return id; }
  // → unsubscribe. art '*' hears everything. Higher rang is told first.
  hoere(art, tu, rang = 0) {
    if (art !== '*' && !ARTEN[art]) throw new Error(`unknown world event ${art}`);
    const e = { tu, rang }, L = this.hoerer.get(art) || []; this.hoerer.set(art, L); L.push(e);
    return () => { const i = L.indexOf(e); if (i >= 0) L.splice(i, 1); };
  }
  // → the event, or null when it does not count (seen before, too soon, chain too long or running in a circle)
  sende(art, { ziel = null, ort = null, taeter = 'player', schwere, verletzte = 0, schaden = 0, ursache = this.gerade, daten = {} } = {}) {
    const A = ARTEN[art]; if (!A) throw new Error(`unknown world event ${art}`);
    const viertel = ort ? this.viertel(ort.x, ort.z) : null, schluessel = `${art}:${ziel ?? viertel}`;
    const ahnen = ursache ? this.ketten.get(ursache) : [];
    if (ahnen.length >= TIEFE || ahnen.includes(schluessel)) return null;
    if (A.einmal && ziel !== null) { if (this.gehabt.has(schluessel)) return null; this.gehabt.add(schluessel); }
    if (A.sperre) { if (this.uhr < (this.sperren.get(schluessel) ?? -1)) return null; this.sperren.set(schluessel, this.uhr + A.sperre); }
    const e = Object.freeze({
      id: `event_${++this.nr}`, type: art, timestamp: Math.round(this.uhr * 1000), districtId: viertel,
      position: ort ? { x: ort.x, y: ort.y || 0, z: ort.z } : null, actorId: taeter, heroId: this.held(), targetId: ziel,
      severity: schwere ?? A.stufe, witnesses: [], civilianInjuries: verletzte, propertyDamage: schaden, sourceEventId: ursache?.id ?? null, daten,
    });
    this.ketten.set(e, [...ahnen, schluessel]); this.warte.push(e); this.verlauf.push(e); if (this.verlauf.length > VERLAUF) this.verlauf.shift();
    return e;
  }
  schritt(dt) { this.uhr += dt; this.zustellen(); }
  zustellen() {
    for (const e of this.warte.splice(0).sort((a, b) => b.severity - a.severity)) {
      const L = [...(this.hoerer.get(e.type) || []), ...(this.hoerer.get('*') || [])].sort((a, b) => b.rang - a.rang);
      // one broken listener must not take the others, or the game, with it
      for (const h of L) { this.gerade = e; try { h.tu(e); } catch (err) { console.error('world event', e.type, err); } }
      this.gerade = null;
    }
  }
}
