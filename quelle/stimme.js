// Spoken lines: pre-recorded voices (werkzeuge/stimmen.py renders them into stimmen.bin), played through WebAudio.
// stimmen.bin = 4 bytes header length (little endian) + JSON { key: [offset, length, seconds] } + mp3 data.
// Without the file (or for a line that has no recording) the game stays silent and shows the subtitle only.

// the same key in the browser and in the build script: speaker + FNV-1a hash of the text
export function stimmKey(wer, text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return wer + ':' + h.toString(16).padStart(8, '0');
}

// reads the header of stimmen.bin; returns { liste, daten } (daten = offset of the mp3 data)
export function leseKopf(puffer) {
  const n = new DataView(puffer).getUint32(0, true);
  const liste = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, n)));
  return { liste, daten: 4 + n };
}

// who may interrupt whom: radio lines (funk) queue, barks only play when nobody talks
export class Stimme {
  constructor(klang, url = 'stimmen.bin') {
    this.klang = klang; this.url = url; this.kopf = null; this.puffer = null; this.cache = new Map();
    this.quellen = []; this.bis = 0; this.gen = 0;   // quellen: scheduled and playing voices { q, art }
  }

  lade() {
    if (this.ladend || typeof fetch === 'undefined') return;
    this.ladend = fetch(this.url).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => {
      if (!b) return;
      this.puffer = b; this.kopf = leseKopf(b);
    }).catch(() => {});
  }

  hat(wer, text) { return !!(this.kopf && this.kopf.liste[stimmKey(wer, text)]); }
  dauer(wer, text) { const e = this.kopf && this.kopf.liste[stimmKey(wer, text)]; return e ? e[2] : 0; }

  async _klang(key) {
    if (this.cache.has(key)) return this.cache.get(key);
    const e = this.kopf.liste[key], c = this.klang.ctx;
    const p = c.decodeAudioData(this.puffer.slice(this.kopf.daten + e[0], this.kopf.daten + e[0] + e[1])).catch(() => null);
    this.cache.set(key, p);
    return p;
  }

  // art: 'funk' (story line, queued), 'jetzt' (callout: now or never) or 'ruf' (bark: skipped if someone talks)
  sag(wer, text, art = 'funk') {
    const c = this.klang.ctx;
    if (!c || !this.kopf || this.klang.pegel <= 0) return false;
    const key = stimmKey(wer, text);
    if (!this.kopf.liste[key]) return false;
    const jetzt = c.currentTime;
    if (art === 'ruf' && this.bis > jetzt) return true;
    if (art === 'jetzt' && this.bis > jetzt + 0.4) return true;
    if (art === 'funk' && this.quellen.length && this.quellen.every((v) => v.art === 'ruf')) this._stopp(() => true);
    const start = Math.max(jetzt + 0.03, this.bis);
    if (start - jetzt > 4) return true;              // too far behind: the subtitle has to do
    const dauer = this.kopf.liste[key][2];
    this.bis = start + dauer + 0.15;
    const gen = this.gen;
    this._klang(key).then((b) => {
      if (!b || !this.klang.ctx || gen !== this.gen) return;   // stopped while it was still decoding
      const q = c.createBufferSource(); q.buffer = b;
      const g = c.createGain(); g.gain.value = art === 'ruf' ? 0.8 : 1;
      q.connect(g); g.connect(this.klang.aus);
      q.start(Math.max(start, c.currentTime));
      const v = { q, art }; this.quellen.push(v);
      q.onended = () => { this.quellen = this.quellen.filter((o) => o !== v); };
      if (this.klang.duck) this.klang.duck(Math.max(start, c.currentTime), dauer);
    });
    return true;
  }

  // the player skipped the line: stop the story voice that is talking now
  weiter() { this._stopp(() => true); }
  still() { this._stopp(() => true); this.bis = 0; }
  get laeuft() { return this.quellen.length > 0; }

  _stopp(welche) {
    this.gen = (this.gen || 0) + 1;
    for (const v of this.quellen.filter(welche)) { try { v.q.stop(); } catch (e) { /* done */ } }
    this.quellen = this.quellen.filter((v) => !welche(v));
    if (this.klang.ctx) this.bis = Math.min(this.bis, this.klang.ctx.currentTime);
  }
}
