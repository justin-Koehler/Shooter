// Co-op: the host runs the world, guests join with a short code (star: every guest talks to the host only).
// Transport: PeerJS (WebRTC, free cloud broker) for real play, BroadcastChannel (?netz=lokal) for tests on one machine.
const holePeer = () => import('peerjs').then((m) => m.Peer || (m.default && m.default.Peer) || m.default);   // loaded only when needed (not in tests)

export const PRAEFIX = 'ironpantheon-';
const FEHLER = {
  network: "Can't reach the game server", 'server-error': "Can't reach the game server", 'socket-error': "Can't reach the game server",
  'socket-closed': 'The game server closed the line', 'browser-incompatible': "This browser can't play together",
  'peer-unavailable': 'No game with that code', 'webrtc': 'The connection between you two failed',
};
const fehlerText = (e) => FEHLER[e && e.type] || 'Network problem (' + ((e && (e.type || e.message)) || '?') + ')';
const ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // no 0/O, 1/I: easy to read out loud

export function neuerCode(r = Math.random, n = 6) {
  let s = '';
  for (let i = 0; i < n; i++) s += ZEICHEN[Math.floor(r() * ZEICHEN.length)];
  return s;
}
export function sauberCode(s) {
  return String(s || '').toUpperCase().split('').filter((c) => ZEICHEN.includes(c)).join('').slice(0, 8);
}
export const zeigeCode = (c) => (c && c.length === 6 ? c.slice(0, 3) + '-' + c.slice(3) : c || '');   // P7K-4XM

// Messages are plain objects { t: type, ... }. What the host receives carries 'von' (the guest's number).
// Host: gaeste = how many are connected, max = how many may be. Events 'auf' / 'zu' come once per guest ({ id }).
export class Netz {
  constructor(art = 'peer') {
    this.art = art; this.rolle = null; this.code = null; this.offen = false; this.max = 1;
    this.zustand = 'aus'; this.bei = new Map(); this.leute = new Map(); this._peer = null; this._kanal = null;
  }
  an(t, fn) { if (!this.bei.has(t)) this.bei.set(t, []); this.bei.get(t).push(fn); return this; }
  _melde(t, d) { for (const fn of this.bei.get(t) || []) fn(d); }
  _status(z, text) { this.zustand = z; this._melde('status', { zustand: z, text }); }
  get gaeste() { return this.rolle === 'wirt' ? this.leute.size : 0; }

  // a new line: 'senden' writes to it, 'zu' closes it
  _dazu(id, senden, zu) {
    this.leute.set(id, { senden, zu, gehoert: Date.now() });
    this.offen = true; this._status('verbunden', this.rolle === 'gast' ? 'Connected' : 'A friend joined'); this._melde('auf', { id });
  }
  _weg(id) {
    const l = this.leute.get(id); if (!l) return;
    this.leute.delete(id); try { l.zu(); } catch (e) { /* closed */ }
    this.offen = this.leute.size > 0;
    this._status(this.offen ? 'verbunden' : 'getrennt', this.offen ? 'A friend left' : 'Connection lost');
    this._melde('zu', { id });
  }
  _empfange(id, d) {
    const l = this.leute.get(id); if (!l) return;
    l.gehoert = Date.now();
    if (d && typeof d.t === 'string') this._melde(d.t, this.rolle === 'wirt' ? Object.assign(d, { von: id }) : d);
  }

  // an: only to this guest; ohne: to everybody but this one
  sende(t, d = {}, an, ohne) {
    let raus = false;
    const m = Object.assign({}, d, { t });
    for (const [id, l] of this.leute) {
      if ((an !== undefined && an !== null && id !== an) || id === ohne) continue;
      try { l.senden(m); raus = true; } catch (e) { /* line just closed */ }
    }
    return raus;
  }

  // call every second: a heartbeat every 2 s; silence for 30 s means that one is gone.
  // If we stood still ourselves (loading, first frame on a slow computer), that silence is ours, not theirs.
  wache(jetzt = Date.now()) {
    const stand = this._gewacht && jetzt - this._gewacht > 5000; this._gewacht = jetzt;
    if (!this.offen) return;
    if (stand) for (const l of this.leute.values()) l.gehoert = jetzt;
    if (!this._puls || jetzt - this._puls > 2000) { this._puls = jetzt; this.sende('h'); }
    for (const [id, l] of this.leute) if (jetzt - l.gehoert > 30000) this._weg(id);
  }

  // the host opens a room under a fresh code
  gastgeber(code = neuerCode()) {
    this.rolle = 'wirt'; this.code = code; this._status('warte', 'Waiting for your friends …');
    if (this.art === 'lokal') {
      const k = this._kanal = new BroadcastChannel(PRAEFIX + code);
      k.onmessage = (e) => {
        const m = e.data; if (!m || !m.von) return;
        const id = m.von;
        if (m.t === 'hallo') {
          if (!this.leute.has(id)) {
            if (this.gaeste >= this.max) { k.postMessage({ t: 'voll', an: id }); return; }
            k.postMessage({ t: 'willkommen', an: id });
            this._dazu(id, (n) => k.postMessage({ ...n, an: id }), () => k.postMessage({ t: 'tschuess', an: id }));
          } else k.postMessage({ t: 'willkommen', an: id });
        } else if (m.t === 'tschuess') this._weg(id);
        else this._empfange(id, m);
      };
      return Promise.resolve(code);
    }
    return holePeer().then((Peer) => new Promise((ok, fehl) => {
      const p = this._peer = new Peer(PRAEFIX + code);
      p.on('open', () => ok(code));
      p.on('error', (e) => {
        if (e.type === 'unavailable-id') { p.destroy(); this.gastgeber(neuerCode()).then(ok, fehl); return; }   // the code is taken: draw another
        this._status('fehler', fehlerText(e)); if (!this.offen) fehl(e);
      });
      p.on('connection', (c) => {
        const id = c.connectionId;
        c.on('open', () => {
          if (this.gaeste >= this.max) { c.send({ t: 'voll' }); setTimeout(() => c.close(), 300); return; }
          this._dazu(id, (n) => { if (c.open) c.send(n); }, () => c.close());
        });
        c.on('data', (d) => this._empfange(id, d));
        c.on('close', () => this._weg(id));
        c.on('error', () => this._weg(id));
      });
    }));
  }

  // the guest joins by code
  beitreten(code) {
    this.rolle = 'gast'; this.code = sauberCode(code); this._status('suche', 'Looking for game ' + zeigeCode(this.code) + ' …');
    const voll = () => this._status('fehler', 'That game is full');
    if (this.art === 'lokal') {
      const ich = neuerCode(Math.random, 8), k = this._kanal = new BroadcastChannel(PRAEFIX + this.code);
      return new Promise((ok, fehl) => {
        let n = 0;
        const frage = this._frage = setInterval(() => { if (this.offen || !this._kanal) return clearInterval(frage); if (++n > 40) { clearInterval(frage); this._status('fehler', 'No game with that code'); fehl(new Error('kein Spiel')); } else k.postMessage({ t: 'hallo', von: ich }); }, 250);
        k.onmessage = (e) => {
          const m = e.data; if (!m || m.an !== ich) return;
          if (m.t === 'willkommen') { if (!this.offen) { this._dazu('wirt', (x) => k.postMessage({ ...x, von: ich }), () => k.postMessage({ t: 'tschuess', von: ich })); ok(this.code); } }
          else if (m.t === 'voll') { clearInterval(frage); voll(); fehl(new Error('voll')); }
          else if (m.t === 'tschuess') this._weg('wirt');
          else this._empfange('wirt', m);
        };
        k.postMessage({ t: 'hallo', von: ich });
      });
    }
    return holePeer().then((Peer) => new Promise((ok, fehl) => {
      const p = this._peer = new Peer();
      p.on('open', () => {
        const c = p.connect(PRAEFIX + this.code, { reliable: true, serialization: 'json' });
        c.on('open', () => { this._dazu('wirt', (n) => { if (c.open) c.send(n); }, () => c.close()); ok(this.code); });
        c.on('data', (d) => { if (d && d.t === 'voll') { voll(); this.leute.delete('wirt'); this.offen = false; c.close(); return; } this._empfange('wirt', d); });
        c.on('close', () => this._weg('wirt'));
        c.on('error', () => this._weg('wirt'));
      });
      p.on('error', (e) => {
        this._status('fehler', fehlerText(e)); if (!this.offen) fehl(e);
      });
    }));
  }

  zu() {
    clearInterval(this._frage);
    const war = [...this.leute.keys()];
    for (const l of this.leute.values()) { try { l.zu(); } catch (e) { /* closed */ } }   // says goodbye
    this.leute.clear();
    if (this._kanal) { try { this._kanal.close(); } catch (e) { /* closed */ } this._kanal = null; }
    if (this._peer) { try { this._peer.destroy(); } catch (e) { /* closed */ } this._peer = null; }
    this.offen = false; this.rolle = null; this._status('aus', '');
    for (const id of war) this._melde('zu', { id });
  }
}

// The partner's pose arrives ~20 times a second; play it back ~100 ms late, between two samples.
export class Nachlauf {
  constructor(verzug = 0.1) { this.verzug = verzug; this.proben = []; }
  dazu(zeit, p) {
    const L = this.proben;
    if (L.length && zeit <= L[L.length - 1].zeit) return;
    L.push({ zeit, p });
    while (L.length > 2 && L[1].zeit < zeit - 1) L.shift();
  }
  // returns the pose at time jetzt - verzug, or null before the first sample
  bei(jetzt) {
    const L = this.proben; if (!L.length) return null;
    const t = jetzt - this.verzug;
    if (t <= L[0].zeit) return L[0].p;
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1], b = L[i];
      if (t <= b.zeit) {
        const f = (t - a.zeit) / (b.zeit - a.zeit || 1), o = {};
        for (const k in b.p) {
          const x = a.p[k], y = b.p[k];
          if (typeof x !== 'number' || typeof y !== 'number') o[k] = y;
          else if (k === 'gier') { let d = y - x; d = Math.atan2(Math.sin(d), Math.cos(d)); o[k] = x + d * f; }
          else o[k] = x + (y - x) * f;
        }
        return o;
      }
    }
    return L[L.length - 1].p;
  }
}
