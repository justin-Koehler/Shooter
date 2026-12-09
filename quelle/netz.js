// Co-op for two: the host plays Funke and runs the world, the guest joins with a short code and plays Volta.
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

export function neuerCode(r = Math.random, n = 5) {
  let s = '';
  for (let i = 0; i < n; i++) s += ZEICHEN[Math.floor(r() * ZEICHEN.length)];
  return s;
}
export function sauberCode(s) {
  return String(s || '').toUpperCase().split('').filter((c) => ZEICHEN.includes(c)).join('').slice(0, 8);
}

// One connection, messages are plain objects { t: type, ... }.
export class Netz {
  constructor(art = 'peer') {
    this.art = art; this.rolle = null; this.code = null; this.offen = false;
    this.zustand = 'aus'; this.bei = new Map(); this._peer = null; this._con = null; this._kanal = null;
  }
  an(t, fn) { if (!this.bei.has(t)) this.bei.set(t, []); this.bei.get(t).push(fn); return this; }
  _melde(t, d) { for (const fn of this.bei.get(t) || []) fn(d); }
  _empfange(d) { this.gehoert = Date.now(); if (d && typeof d.t === 'string') this._melde(d.t, d); }
  _status(z, text) { this.zustand = z; this._melde('status', { zustand: z, text }); }
  _verbunden() { this.offen = true; this.gehoert = Date.now(); this._status('verbunden', this.rolle === 'gast' ? 'Connected' : 'Your partner joined'); this._melde('auf', {}); }
  _getrennt() { if (!this.offen) return; this.offen = false; this._status('getrennt', 'Connection lost'); this._melde('zu', {}); }

  sende(t, d = {}) {
    if (!this.offen) return false;
    const m = Object.assign({}, d, { t });
    try {
      if (this._kanal) this._kanal.postMessage(m);
      else if (this._con && this._con.open) this._con.send(m);
      else return false;
    } catch (e) { return false; }
    return true;
  }

  // call every frame: a heartbeat every 2 s; silence for 10 s means the partner is gone
  wache(jetzt = Date.now()) {
    if (!this.offen) return;
    if (!this._puls || jetzt - this._puls > 2000) { this._puls = jetzt; this.sende('h'); }
    if (jetzt - this.gehoert > 12000) { this._getrennt(); this._schliesse(); }
  }

  // the host opens a room under a fresh code
  gastgeber(code = neuerCode()) {
    this.rolle = 'wirt'; this.code = code; this._status('warte', 'Waiting for your partner …');
    if (this.art === 'lokal') {
      const k = this._kanal = new BroadcastChannel(PRAEFIX + code);
      k.onmessage = (e) => {
        const m = e.data;
        if (m && m.t === 'hallo') { if (!this.offen) { k.postMessage({ t: 'willkommen' }); this._verbunden(); } else k.postMessage({ t: 'willkommen' }); }
        else if (m && m.t === 'tschuess') this._getrennt();
        else if (this.offen) this._empfange(m);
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
        if (this._con && this._con.open) { c.on('open', () => { c.send({ t: 'voll' }); setTimeout(() => c.close(), 300); }); return; }   // two players only
        this._nimm(c);
      });
    }));
  }

  // the guest joins by code
  beitreten(code) {
    this.rolle = 'gast'; this.code = sauberCode(code); this._status('suche', 'Looking for game ' + this.code + ' …');
    if (this.art === 'lokal') {
      const k = this._kanal = new BroadcastChannel(PRAEFIX + this.code);
      return new Promise((ok, fehl) => {
        let n = 0;
        const frage = this._frage = setInterval(() => { if (this.offen || !this._kanal) return clearInterval(frage); if (++n > 40) { clearInterval(frage); this._status('fehler', 'No game with that code'); fehl(new Error('kein Spiel')); } else k.postMessage({ t: 'hallo' }); }, 250);
        k.onmessage = (e) => {
          const m = e.data;
          if (m && m.t === 'willkommen') { if (!this.offen) { this._verbunden(); ok(this.code); } }
          else if (m && m.t === 'tschuess') this._getrennt();
          else if (this.offen) this._empfange(m);
        };
        k.postMessage({ t: 'hallo' });
      });
    }
    return holePeer().then((Peer) => new Promise((ok, fehl) => {
      const p = this._peer = new Peer();
      p.on('open', () => {
        const c = p.connect(PRAEFIX + this.code, { reliable: true, serialization: 'json' });
        this._nimm(c, ok);
      });
      p.on('error', (e) => {
        this._status('fehler', fehlerText(e)); if (!this.offen) fehl(e);
      });
    }));
  }

  _nimm(c, ok) {
    this._con = c;
    c.on('open', () => { this._verbunden(); if (ok) ok(this.code); });
    c.on('data', (d) => { if (d && d.t === 'voll') { this._status('fehler', 'That game is full'); c.close(); return; } this._empfange(d); });
    c.on('close', () => this._getrennt());
    c.on('error', () => this._getrennt());
  }

  // close the line itself (after a timeout: no half-open connection is left)
  _schliesse() {
    if (this._con) { try { this._con.close(); } catch (e) { /* closed */ } this._con = null; }
    if (this._kanal) { try { this._kanal.close(); } catch (e) { /* closed */ } this._kanal = null; }
  }

  zu() {
    clearInterval(this._frage);
    if (this._kanal) { try { this._kanal.postMessage({ t: 'tschuess' }); } catch (e) { /* closed */ } this._kanal.close(); this._kanal = null; }
    if (this._con) { try { this._con.close(); } catch (e) { /* closed */ } this._con = null; }
    if (this._peer) { try { this._peer.destroy(); } catch (e) { /* closed */ } this._peer = null; }
    const war = this.offen; this.offen = false; this.rolle = null; this._status('aus', '');
    if (war) this._melde('zu', {});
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
