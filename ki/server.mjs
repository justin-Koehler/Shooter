// The local service between the game and a language model: node ki/server.mjs (see ki/LIESMICH.md). Listens on this computer only.
// Settings: environment, or ~/.pantheon-ki.env (outside the repository, so neither git nor the game's web server ever sees the key).
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PROFILE, AKTIONEN, HELDNAMEN, verfuegbar, pruefe, entscheide, merke } from '../quelle/npc/regeln.js';
import { regeln, ollama, claude } from './anbieter.mjs';

// claude only when asked for by name; "auto" takes a local Ollama if one is there
export async function waehle(env) {
  const wunsch = env.NPC_AI_ENABLED === 'false' ? 'regeln' : env.NPC_AI_PROVIDER || 'auto';
  if (wunsch === 'claude') return claude(env);
  if (wunsch === 'ollama' || wunsch === 'auto') return (await ollama(env)) || regeln();
  return regeln();
}

const text = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const erinnerung = (m) => (m && m.id && m.text ? { id: text(m.id, 60), text: text(m.text, 200), gewicht: Math.min(10, Math.max(0, Number(m.gewicht) || 0)), zeit: Number(m.zeit) || 0, quelle: ['erlebt', 'gehoert', 'geruecht'].includes(m.quelle) ? m.quelle : 'erlebt' } : null);
const lage = (z = {}) => ({
  anlass: ['routine', 'gespraech', 'ereignis', 'held', 'wetter', 'nachher'].includes(z.anlass) ? z.anlass : 'routine',
  zeit: text(z.zeit, 20), wetter: z.wetter === 'regen' ? 'regen' : 'trocken', held: HELDNAMEN[z.held] ? z.held : null, heldNah: !!z.heldNah, gefahr: !!z.gefahr,
  taetigkeit: AKTIONEN[z.taetigkeit] ? z.taetigkeit : 'weiterarbeiten', durst: Math.min(100, Math.max(0, Number(z.durst) || 0)),
});

export function dienst({ anbieter, env = {}, db = ':memory:', jetzt = Date.now }) {
  const sql = new DatabaseSync(db);
  sql.exec('CREATE TABLE IF NOT EXISTS erinnerung (npc TEXT, id TEXT, text TEXT, gewicht REAL, zeit INTEGER, quelle TEXT, PRIMARY KEY (npc, id))');
  const neu = sql.prepare('INSERT OR IGNORE INTO erinnerung VALUES (?, ?, ?, ?, ?, ?)');
  const alle = sql.prepare('SELECT id, text, gewicht, zeit, quelle FROM erinnerung WHERE npc = ?');
  const speichere = (npc, m) => neu.run(npc, m.id, m.text, m.gewicht, m.zeit, m.quelle);
  const lies = (npc) => merke(PROFILE[npc].erinnerungen, alle.all(npc), jetzt());

  // cost guard: paid or slow calls per hour, tokens per run; past either one the rules take over
  const maxStunde = Number(env.NPC_AI_MAX_PRO_STUNDE ?? 120), budget = Number(env.NPC_AI_TOKEN_BUDGET ?? 300000);
  const zaehler = { anfragen: 0, anModell: 0, fehler: 0, tokensEin: 0, tokensAus: 0 };
  const zeiten = [], cache = new Map();
  let pause = 0, fehlerfolge = 0, n = 0;

  async function entscheidung(npc, z) {
    const profil = PROFILE[npc], erinnerungen = lies(npc), erlaubt = verfuegbar(z), start = jetzt();
    const ersatz = (grund) => ({ entscheidung: entscheide(profil, z, erinnerungen, n++), anbieter: 'regeln', grund });
    zaehler.anfragen++;
    if (anbieter.name === 'regeln') return ersatz();
    const schluessel = npc + JSON.stringify({ ...z, durst: z.durst >> 4 });
    const alt = z.anlass !== 'gespraech' && cache.get(schluessel);
    if (alt && start - alt.t < 60000) return { ...alt.a, grund: 'cache' };
    while (zeiten.length && start - zeiten[0] > 36e5) zeiten.shift();
    if (start < pause) return ersatz('pause nach Fehlern');
    if (zeiten.length >= maxStunde) return ersatz('Anfragelimit erreicht');
    if (zaehler.tokensEin + zaehler.tokensAus >= budget) return ersatz('Tokenbudget erreicht');
    zeiten.push(start); zaehler.anModell++;
    try {
      const r = await anbieter.frage({ profil, zustand: z, erinnerungen, erlaubt }, AbortSignal.timeout(Number(env.NPC_AI_TIMEOUT_MS ?? 20000)));
      zaehler.tokensEin += r.tokens[0]; zaehler.tokensAus += r.tokens[1]; fehlerfolge = 0;
      const e = pruefe(r.antwort, erlaubt);
      if (!e) return ersatz('Antwort abgelehnt' + (r.grund ? ': ' + r.grund : ''));
      const a = { entscheidung: e, anbieter: anbieter.name, ms: jetzt() - start };
      if (cache.size > 200) cache.clear();
      cache.set(schluessel, { t: start, a });
      return a;
    } catch (err) {
      zaehler.fehler++; pause = start + Math.min(300000, 2000 * 2 ** fehlerfolge++);
      console.error('[ki]', anbieter.name, err.message);
      return ersatz('Anbieter nicht erreichbar');
    }
  }

  async function weg(req, koerper) {
    const url = req.url.split('?')[0];
    if (req.method === 'GET' && url === '/api/npc/health') return { ok: true, anbieter: anbieter.name, modell: anbieter.modell, ...zaehler };
    const m = url.match(/^\/api\/npc\/(\w+)\/memory$/);
    if (req.method === 'GET' && m && Object.hasOwn(PROFILE, m[1])) return { erinnerungen: lies(m[1]) };
    if (req.method !== 'POST' || !Object.hasOwn(PROFILE, koerper?.npcId)) return null;
    const npc = koerper.npcId;
    for (const x of [].concat(koerper.erinnerungen || []).slice(0, 30).map(erinnerung)) if (x && !x.id.startsWith('start_')) speichere(npc, x);
    if (url === '/api/npc/decide') return entscheidung(npc, lage(koerper.zustand));
    if (url === '/api/npc/event') return { ok: true };
    return null;
  }

  return createServer(async (req, res) => {
    const sende = (status, o) => { res.writeHead(status, { 'content-type': 'application/json', ...kopf }); res.end(JSON.stringify(o)); };
    // only the game on this computer: a foreign web page must not spend money through this service
    const kopf = {}, origin = req.headers.origin;
    const lokal = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
    if (!lokal.test(req.headers.host || '') || (origin && !lokal.test(origin.replace(/^http:\/\//, '')))) return sende(403, { fehler: 'nur lokal' });
    if (origin) Object.assign(kopf, { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type', vary: 'origin' });
    if (req.method === 'OPTIONS') { res.writeHead(204, kopf); return res.end(); }
    try {
      let koerper = null;
      if (req.method === 'POST') {
        if (!/^application\/json/.test(req.headers['content-type'] || '')) return sende(415, { fehler: 'JSON erwartet' });
        let s = '';
        for await (const stueck of req) if ((s += stueck).length > 20000) return sende(413, { fehler: 'zu groß' });
        koerper = JSON.parse(s);
      }
      const a = await weg(req, koerper);
      sende(a ? 200 : 404, a || { fehler: 'unbekannt' });
    } catch (err) { sende(400, { fehler: err.message }); }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const datei = join(homedir(), '.pantheon-ki.env');
  if (existsSync(datei)) process.loadEnvFile(datei);
  const env = process.env, port = Number(env.NPC_AI_PORT || 8787), anbieter = await waehle(env);
  dienst({ anbieter, env, db: env.NPC_AI_DB || join(homedir(), '.pantheon-ki.sqlite') }).listen(port, '127.0.0.1', () => {
    console.log(`[ki] http://127.0.0.1:${port} · Anbieter ${anbieter.name}${anbieter.modell ? ' (' + anbieter.modell + ')' : ''}`);
    console.log('[ki] Spiel mit KI: http://localhost:8080/?stadt=brooklyn&karte=gross&ki=1');
  });
}
