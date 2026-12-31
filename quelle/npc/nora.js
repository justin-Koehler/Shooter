// Nora at her kiosk, the first resident with a mind: she lives by the rules in regeln.js; with ?ki=1 the local service (ki/) decides
// instead. The game never waits for it: it plays on and takes the answer when it comes, if it still fits.
import { PROFILE, verfuegbar, pruefe, entscheide, merke, HELDNAMEN } from './regeln.js';

// in front of the kiosk, its door, behind the counter (station9.js ORT.kiosk)
export const ORTE = { draussen: [-95.6, 11.6], tuer: [-96.6, 9.6], gang: [-100.2, 8.6], ecke: [-100.2, 6.4], drin: [-102, 6.4] };   // drin: behind her counter
const BLICK = { tuer: Math.PI / 2, drin: 0 };   // to the street; over the counter
const WEG = ['tuer', 'gang', 'ecke', 'drin'];
// what she says when somebody presses F inside the shop; nothing is paid yet, she puts it on the slate
const THEKE = [['Kaffee', 'Ein Kaffee? Setz dich nicht, der ist gleich leer. Ich schreib’s an.'], ['Bagel', 'Nimm den Bagel. Du siehst aus, als hättest du nichts gegessen.'], ['Bonbon', 'Die Bonbons kosten nichts. Aber nur eins.']];
const SICHER = 7;            // seconds without danger until she comes back
const MERK = 'pantheon_nora';

export class Nora {
  // volk: volk.js (stelle), rede(name, line), hinweis(text, s), lage(): { held, wetter, weg }, url: the service or null
  constructor({ volk, rede = () => {}, hinweis = () => {}, lage = () => ({}), url = null, hole = (...a) => fetch(...a), speicher = null, jetzt = Date.now }) {
    Object.assign(this, { volk, rede, hinweis, lage, url, hole, speicher, jetzt });
    let alt = []; try { alt = JSON.parse(speicher?.getItem(MERK) || '[]'); } catch {}
    this.erinnerungen = merke(PROFILE.nora.erinnerungen, alt, jetzt());
    [this.x, this.z] = ORTE.drin; this.w = BLICK.drin; this.pfad = []; this.ort = 'drin'; this.tut = 'weiterarbeiten';
    this.uhr = 0; this.gefahr = 0; this.durst = 30; this.naechste = 5; this.warNah = false; this.offen = null; this.n = 0; this.nr = 0; this.anbieter = 'regeln'; this.wetter = 'trocken';
  }
  merk(id, text, gewicht) {
    this.erinnerungen = merke(this.erinnerungen, [{ id, text, gewicht, zeit: this.jetzt(), quelle: 'erlebt' }], this.jetzt());
    try { this.speicher?.setItem(MERK, JSON.stringify(this.erinnerungen.filter((m) => m.zeit))); } catch {}
  }
  // something loud near her: she reacts at once, without asking anybody
  melde(art, o) {
    if (!['explosion', 'kampf', 'gegner'].includes(art) || Math.hypot(o.x - this.x, o.z - this.z) > (art === 'gegner' ? 14 : 24)) return;
    const neu = this.gefahr <= 0; this.gefahr = SICHER;
    if (!neu) return;
    this.merk('kampf_' + Math.floor(this.jetzt() / 6e5), `Ich habe gesehen, wie es vor meinem Kiosk gekracht hat${this.held ? ` und ${HELDNAMEN[this.held]} war mittendrin` : ''}.`, 6);
    this._denke('ereignis', true);
  }
  zustand(anlass) {
    return { anlass, zeit: this.zeit || 'tag', wetter: this.wetter, held: this.held, heldNah: !!this.nah, gefahr: this.gefahr > 0, taetigkeit: this.tut, durst: Math.round(this.durst) };
  }
  // the rules answer at once; the service, if there is one, answers later
  _denke(anlass, sofort = false) {
    const z = this.zustand(anlass), regel = () => entscheide(PROFILE.nora, z, this.erinnerungen, this.n++);
    this.naechste = 25 + (this.n % 4) * 5;
    if (!this.url || this.jetzt() < (this.sperre || 0)) { this.tu(regel(), anlass); return; }
    if (sofort) this.tu(regel(), anlass);   // danger: move first
    if (this.offen) { if (anlass !== 'gespraech') return; this.offen.ab.abort(); }
    const ab = new AbortController(), nr = ++this.nr, gefahr = z.gefahr;
    const warte = setTimeout(() => ab.abort(), anlass === 'gespraech' ? 4000 : 20000);
    this.offen = { ab };
    this.hole(this.url + '/api/npc/decide', { method: 'POST', signal: ab.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ npcId: 'nora', zustand: z, erinnerungen: this.erinnerungen.filter((m) => m.zeit) }) })
      .then((r) => r.json()).then((a) => {
        if (nr !== this.nr) return;
        const e = pruefe(a.entscheidung, verfuegbar(this.zustand(anlass)));   // still allowed now?
        this.anbieter = a.anbieter;
        if (e && gefahr === this.gefahr > 0) this.tu(e, anlass); else if (anlass === 'gespraech') this.tu(regel(), anlass);
      })
      .catch(() => {
        if (nr !== this.nr) return;
        if (!ab.signal.aborted) this.sperre = this.jetzt() + 30000;   // no service: rules for a while
        if (!sofort) this.tu(regel(), anlass);
      })
      .finally(() => { clearTimeout(warte); if (nr === this.nr) this.offen = null; });
  }
  tu(e, anlass = 'routine') {
    if (!e) return;
    const ziel = e.action === 'rausschauen' ? 'tuer' : e.action === 'ducken' || e.action === 'reden' ? this.ort : 'drin';
    if (ziel !== this.ort) {
      // along the line door - aisle - end of the counter - her place, never through the wall or the counter
      const a = WEG.indexOf(this.ort), b = WEG.indexOf(ziel), d = Math.sign(b - a);
      this.pfad = []; for (let i = a + d; i !== b + d; i += d) this.pfad.push(ORTE[WEG[i]]);
      this.ort = ziel;
    }
    this.tut = e.action; this.stimmung = e.emotion;
    if (e.action === 'kaffee_trinken') this.durst = 0;
    if (e.dialogue && (this.nah || anlass === 'ereignis' || anlass === 'nachher')) this.rede('Nora', e.dialogue);
  }
  // k: the player { x, z } or null; taste(): did he press F; sicht: how far people are drawn
  schritt(dt, k, zeit, taste = () => false, sicht = 45) {
    const L = this.lage();
    if (L.weg) { this.volk.stelle({ wer: 'Nora' }); return; }   // the story has its own Nora on the spot
    this.uhr += dt; this.zeit = zeit; this.held = k ? L.held : null; this.durst = Math.min(100, this.durst + dt * 0.4);
    const d = k ? Math.hypot(k.x - this.x, k.z - this.z) : Infinity;
    this.nah = d < 7;
    const wetter = L.wetter || 'trocken', regen = wetter !== this.wetter; this.wetter = wetter;
    const war = this.gefahr > 0; this.gefahr -= dt;
    const kauft = k && k.x < ORTE.gang[0] && this.ort === 'drin';
    if (d < 2.6 && !this.nahDran) this.hinweis(kauft ? 'F · etwas bei Nora holen' : 'F · mit Nora reden', 1.8);
    this.nahDran = d < 2.6;
    if (this.nahDran && this.gefahr <= 0 && taste()) {
      this.merk('gespraech_' + this.held + '_' + Math.floor(this.jetzt() / 6e5), `${HELDNAMEN[this.held]} hat mit mir geredet.`, 3);
      if (kauft) { const [was, satz] = THEKE[this.n++ % THEKE.length]; this.tut = 'reden'; this.rede('Nora', satz); this.hinweis(`${was} · angeschrieben`, 2.5); }
      else this._denke('gespraech');
    } else if (war && this.gefahr <= 0) this._denke('nachher');
    else if (d < 30 && this.gefahr <= 0) {
      this.naechste -= dt;
      if (this.nah && !this.warNah) this._denke('held');
      else if (regen) this._denke('wetter');
      else if (this.naechste <= 0) this._denke('routine');
    }
    this.warNah = this.nah;

    let geht = 0;
    if (this.pfad.length && this.tut !== 'ducken') {
      const [x, z] = this.pfad[0], dx = x - this.x, dz = z - this.z, l = Math.hypot(dx, dz), s = dt * (this.gefahr > 0 ? 3.2 : 1.15);
      if (l <= s) { this.x = x; this.z = z; this.pfad.shift(); } else { this.x += dx / l * s; this.z += dz / l * s; this.w = Math.atan2(dx, dz); geht = 1; }
    } else {
      const will = this.nah && this.tut !== 'ducken' ? Math.atan2(k.x - this.x, k.z - this.z) : BLICK[this.ort] ?? BLICK.tuer;
      this.w += Math.atan2(Math.sin(will - this.w), Math.cos(will - this.w)) * Math.min(1, 5 * dt);
    }
    if (d > sicht && k) { this.volk.stelle({ wer: 'Nora' }); return; }
    const g = this.volk.stelle({ wer: 'Nora', x: this.x, z: this.z, w: this.w, farbe: 0x9a4a6a, hocken: this.tut === 'ducken' });
    g.userData.gehe(Math.sin(this.uhr * 7) * geht * 0.45);
    const T = g.children[0]?.teil;
    if (T?.arm_r && this.tut !== 'ducken') {
      T.arm_r.rotation.z = this.tut === 'winken' && !geht ? 2.5 + Math.sin(this.uhr * 8) * 0.25 : 0;
      if (this.tut === 'kaffee_trinken' && !geht) T.arm_r.rotation.x = 0.7 + Math.max(0, Math.sin(this.uhr * 0.8) - 0.6) * 3.6;
      if (this.tut === 'reden' && !geht) T.arm_r.rotation.x = Math.max(0, Math.sin(this.uhr * 2.3)) * 0.9;
    }
  }
}
