// Spoken lines: pre-recorded voices (werkzeuge/stimmen.py renders them), played through WebAudio.
// stimmen.mp3 = all recordings one after the other; stimmen.json = { key: [offset, length, seconds, 1 = in-ear radio,
// [[offset, length, seconds] of more takes]] } – a line that plays again and again has 2–3 takes; each time another one.
// While a voice talks, music and effects step back (klang.duck → musik.js, klang.ducken → effects); radio lines click.
// Without the file (or for a line that has no recording) the game stays silent and shows the subtitle only.

// the same key in the browser and in the build script: speaker + FNV-1a hash of the text
export function stimmKey(wer, text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return wer + ':' + h.toString(16).padStart(8, '0');
}


// bump after every new recording: the server keeps .mp3 for 7 days, and an old mp3 with a new json plays the wrong lines
export const STIMMEN_V = '0101v';

// who may interrupt whom: radio lines (funk) queue, barks only play when nobody talks
export class Stimme {
  constructor(klang, url = 'stimmen', zufall = Math.random) {
    this.klang = klang; this.url = url; this.kopf = null; this.puffer = null; this.cache = new Map();
    this.zufall = zufall; this.zuletzt = new Map();   // key → take played last
    this.quellen = []; this.bis = 0; this.gen = 0;   // quellen: scheduled and playing voices { q, art }
  }

  lade() {
    if (this.ladend || typeof fetch === 'undefined') return;
    const hol = (end, art) => fetch(this.url + end + '?v=' + STIMMEN_V).then((r) => (r.ok ? r[art]() : null));
    this.ladend = Promise.all([hol('.json', 'json'), hol('.mp3', 'arrayBuffer')]).then(([liste, b]) => {
      if (!liste || !b) return;
      this.puffer = b; this.kopf = { liste, daten: 0 };
    }).catch(() => {});
  }

  hat(wer, text) { return !!(this.kopf && this.kopf.liste[stimmKey(wer, text)]); }
  // the longest take (story timing waits for the line)
  dauer(wer, text) { const e = this.kopf && this.kopf.liste[stimmKey(wer, text)]; return e ? Math.max(e[2], ...(e[4] || []).map((t) => t[2])) : 0; }

  // [offset, length, seconds] of the take to play now: never the same one twice in a row
  take(key) {
    const e = this.kopf.liste[key], alle = [e, ...(e[4] || [])];
    if (alle.length === 1) return { i: 0, t: e };
    const vorher = this.zuletzt.get(key);
    const n = vorher === undefined ? alle.length : alle.length - 1;
    let i = Math.floor(this.zufall() * n) % n;
    if (vorher !== undefined && i >= vorher) i++;
    this.zuletzt.set(key, i);
    return { i, t: alle[i] };
  }

  async _klang(key, { i, t }) {
    const id = key + '#' + i;
    if (this.cache.has(id)) return this.cache.get(id);
    const c = this.klang.ctx;
    const p = c.decodeAudioData(this.puffer.slice(this.kopf.daten + t[0], this.kopf.daten + t[0] + t[1])).catch(() => null);
    this.cache.set(id, p);
    return p;
  }

  // art: 'funk' (story line, queued), 'jetzt' (callout: now or never), 'leise' (the same, quiet) or 'ruf' (bark: skipped if someone talks)
  sag(wer, text, art = 'funk') {
    const c = this.klang.ctx;
    if (!c || !this.kopf || this.klang.pegel <= 0) return false;
    const key = stimmKey(wer, text);
    if (!this.kopf.liste[key]) return false;
    const jetzt = c.currentTime;
    if (art === 'ruf' && this.bis > jetzt) return true;
    if ((art === 'jetzt' || art === 'leise') && this.bis > jetzt + 0.4) return true;
    if (art === 'funk' && this.quellen.length && this.quellen.every((v) => v.art === 'ruf')) this._stopp(() => true);
    const start = Math.max(jetzt + 0.03, this.bis);
    if (start - jetzt > 4) return true;              // too far behind: the subtitle has to do
    const take = this.take(key), dauer = take.t[2];
    this.bis = start + dauer + 0.15;
    const gen = this.gen;
    this._klang(key, take).then((b) => {
      if (!b || !this.klang.ctx || gen !== this.gen) return;   // stopped while it was still decoding
      const t0 = Math.max(start, c.currentTime), vol = art === 'ruf' ? 0.8 : art === 'leise' ? 0.55 : 1;
      const q = c.createBufferSource(); q.buffer = b;
      const g = c.createGain(); g.gain.value = vol;
      q.connect(g); g.connect(this.klang.stimmenBus || this.klang.aus);
      q.start(t0);
      // in-ear radio: the key clicks open inside the file's 70 ms lead-in and lets go in the gap after the line
      const knack = this.kopf.liste[key][3] ? [this._knack(t0, false, vol), this._knack(t0 + dauer - 0.04, true, vol)] : [];
      const v = { q, art, knack }; this.quellen.push(v);
      q.onended = () => { this.quellen = this.quellen.filter((o) => o !== v); };
      // stay down 0.2 s past the line, so the gap to a queued next line (0.15 s) does not pump
      if (this.klang.duck) this.klang.duck(t0, dauer + 0.2);
      if (this.klang.ducken) this.klang.ducken(t0, dauer + 0.2);
    });
    return true;
  }

  // several people at once (risssequenz.js): past the queue and past the effects mix, which is silent then. zeilen: [who, text, delay, loudness]
  chor(zeilen) {
    const c = this.klang.ctx; if (!c || !this.kopf || this.klang.pegel <= 0) return;
    const t = c.currentTime + 0.05, gen = this.gen;
    for (const [wer, text, ab, laut] of zeilen) {
      const key = stimmKey(wer, text); if (!this.kopf.liste[key]) continue;
      const take = this.take(key);
      this._klang(key, take).then((b) => {
        if (!b || !this.klang.ctx || gen !== this.gen) return;
        const q = c.createBufferSource(), g = c.createGain(); q.buffer = b; g.gain.value = laut * (this.klang.mix?.pegel.stimmen ?? 1);
        q.connect(g); g.connect(this.klang.master || this.klang.aus); q.start(Math.max(t + ab, c.currentTime));
        const v = { q, art: 'ruf', knack: [] }; this.quellen.push(v); q.onended = () => { this.quellen = this.quellen.filter((o) => o !== v); };
      });
    }
  }

  // radio squelch, quiet: a band-passed noise burst with a fast edge – short when the key opens, longer and darker when it lets go
  _knack(t, ende, vol) {
    const k = this.klang, c = k.ctx, d = ende ? 0.09 : 0.045, v = (ende ? 0.09 : 0.12) * vol;
    const q = c.createBufferSource(); q.buffer = k.rauschen; q.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(ende ? 2600 : 3000, t);
    if (ende) f.frequency.exponentialRampToValueAtTime(1500, t + d);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.003);
    g.gain.setValueAtTime(v * 0.7, t + d * 0.5); g.gain.exponentialRampToValueAtTime(0.0003, t + d);
    q.connect(f); f.connect(g); g.connect(k.stimmenBus || k.aus); q.start(t, Math.random()); q.stop(t + d + 0.01);
    return q;
  }

  // the player skipped the line: stop the story voice that is talking now
  weiter() { this._stopp(() => true); }
  still() { this._stopp(() => true); this.bis = 0; }
  get laeuft() { return this.quellen.length > 0; }

  _stopp(welche) {
    this.gen = (this.gen || 0) + 1;
    const weg = this.quellen.filter(welche);
    for (const v of weg) for (const q of [v.q, ...v.knack]) { try { q.stop(); } catch (e) { /* done */ } }
    this.quellen = this.quellen.filter((v) => !welche(v));
    const c = this.klang.ctx;
    if (c) this.bis = Math.min(this.bis, c.currentTime);
    // nobody talks any more: music and effects come back now, not when the cut line would have ended
    if (c && weg.length && !this.quellen.length) { if (this.klang.duck) this.klang.duck(c.currentTime, 0.01); if (this.klang.ducken) this.klang.ducken(c.currentTime, 0); }
  }
}
