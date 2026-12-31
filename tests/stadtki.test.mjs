import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, entscheide, verfuegbar, pruefe, merke } from '../quelle/npc/regeln.js';
import { Nora, ORTE } from '../quelle/npc/nora.js';
import { dienst, waehle } from '../ki/server.mjs';
import { ollama, claude } from '../ki/anbieter.mjs';

const Z = { anlass: 'gespraech', zeit: 'gold', wetter: 'trocken', held: 'chalk', heldNah: true, gefahr: false, taetigkeit: 'weiterarbeiten', durst: 10 };
const nora = PROFILE.nora;

test('rules: she knows Chalk, goes in when it rains, ducks in danger', () => {
  assert.match(entscheide(nora, Z, nora.erinnerungen).dialogue, /zwei Kaffee/);
  assert.equal(entscheide(nora, { ...Z, anlass: 'wetter', wetter: 'regen' }).action, 'reingehen');
  assert.equal(entscheide(nora, { ...Z, gefahr: true }).action, 'ducken');
  assert.ok(!verfuegbar({ ...Z, heldNah: false }).includes('winken'));
});

test('a made-up action is refused', () => {
  assert.equal(pruefe({ action: 'fliegen', emotion: 'froh', dialogue: 'x' }, verfuegbar(Z)), null);
  assert.equal(pruefe({ action: 'winken', emotion: 'xx', dialogue: 'a'.repeat(999) }, verfuegbar(Z)).dialogue.length, 160);
});

test('small memories fade, big ones stay, none twice', () => {
  const m = (id, gewicht, zeit) => ({ id, text: id, gewicht, zeit });
  assert.deepEqual(merke([m('klein', 2, 1), m('gross', 9, 1)], [m('gross', 9, 2)], 1e9).map((x) => x.id), ['gross']);
});

const starte = async (opt, t) => {
  const s = dienst(opt); await new Promise((r) => s.listen(0, '127.0.0.1', r)); t.after(() => s.close());
  const url = `http://127.0.0.1:${s.address().port}`;
  const post = async (weg, o, kopf = {}) => { const r = await fetch(url + weg, { method: 'POST', headers: { 'content-type': 'application/json', ...kopf }, body: JSON.stringify(o) }); return [r.status, await r.json()]; };
  return { url, post };
};
const attrappe = (frage) => ({ name: 'attrappe', modell: 'm', frage });

test('service: decides, remembers, keeps foreign pages out', async (t) => {
  const { url, post } = await starte({ anbieter: attrappe(async () => ({ antwort: { action: 'winken', emotion: 'froh', dialogue: 'Hi' }, tokens: [10, 5] })) }, t);
  const [status, a] = await post('/api/npc/decide', { npcId: 'nora', zustand: Z, erinnerungen: [{ id: 'x', text: 'Funke war da.', gewicht: 6, zeit: Date.now() }] });
  assert.equal(status, 200); assert.equal(a.entscheidung.action, 'winken'); assert.equal(a.anbieter, 'attrappe');
  const m = await (await fetch(url + '/api/npc/nora/memory')).json();
  assert.ok(m.erinnerungen.some((x) => x.id === 'x'));
  const h = await (await fetch(url + '/api/npc/health')).json();
  assert.equal(h.tokensEin, 10); assert.equal(h.modell, 'm'); assert.equal(h.anModell, 1);
  assert.equal((await post('/api/npc/decide', { npcId: 'nora' }, { origin: 'https://example.com' }))[0], 403);
  assert.equal((await post('/api/npc/decide', { npcId: 'nora' }, { origin: 'http://localhost:8080' }))[0], 200);
  assert.equal((await post('/api/npc/decide', { npcId: 'wer' }))[0], 404);
});

test('service: a broken or wrong provider and the limit fall back to the rules', async (t) => {
  let aufrufe = 0;
  const a = await starte({ anbieter: attrappe(async () => { aufrufe++; return { antwort: { action: 'fliegen' }, tokens: [1, 1] }; }), env: { NPC_AI_MAX_PRO_STUNDE: '1' } }, t);
  const [, erste] = await a.post('/api/npc/decide', { npcId: 'nora', zustand: Z });
  assert.equal(erste.anbieter, 'regeln'); assert.match(erste.grund, /abgelehnt/);
  const [, zweite] = await a.post('/api/npc/decide', { npcId: 'nora', zustand: Z });
  assert.match(zweite.grund, /Anfragelimit/); assert.equal(aufrufe, 1);
  const b = await starte({ anbieter: attrappe(async () => { throw new Error('weg'); }) }, t);
  t.mock.method(console, 'error', () => {});
  assert.equal((await b.post('/api/npc/decide', { npcId: 'nora', zustand: Z }))[1].anbieter, 'regeln');
});

test('providers: claude only by name; ollama and claude are asked with the allowed actions', async () => {
  assert.equal((await waehle({ NPC_AI_PROVIDER: 'regeln', ANTHROPIC_API_KEY: 'x' })).name, 'regeln');
  const anfrage = { profil: nora, zustand: Z, erinnerungen: nora.erinnerungen, erlaubt: ['winken'] };
  const antwort = JSON.stringify({ action: 'winken', emotion: 'froh', dialogue: '' });
  let gesendet;
  const o = await ollama({}, async (url, opt) => url.endsWith('/api/tags') ? { json: async () => ({ models: [{ name: 'klein', size: 2e9 }, { name: 'riesig', size: 4e10 }] }) }
    : (gesendet = JSON.parse(opt.body), { ok: true, json: async () => ({ message: { content: antwort }, eval_count: 3 }) }));
  assert.equal(o.modell, 'klein');
  assert.equal((await o.frage(anfrage)).antwort.action, 'winken');
  assert.deepEqual(gesendet.format.properties.action.enum, ['winken']);
  const c = await claude({}, { messages: { create: async (p) => (gesendet = p, { stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 2 }, content: [{ type: 'text', text: antwort }] }) } });
  assert.equal((await c.frage(anfrage)).antwort.action, 'winken');
  assert.equal(gesendet.model, 'claude-haiku-5-5');
});

test('Nora in the game: walks in when it rains, hides from a blast, never waits', () => {
  let figur = null, wetter = 'trocken';
  const volk = { stelle: (q) => (figur = q.x === undefined ? null : q, { userData: { gehe() {} }, children: [] }) };
  const n = new Nora({ volk, lage: () => ({ held: 'funke', wetter }), url: 'http://x', hole: () => new Promise(() => {}), jetzt: () => 1e12 });
  const k = { x: ORTE.draussen[0] + 10, z: ORTE.draussen[1] };
  n.schritt(0.1, k, 'gold'); wetter = 'regen';
  n.url = null;
  for (let i = 0; i < 200; i++) n.schritt(0.1, k, 'gold');
  assert.deepEqual([n.x, n.z], ORTE.drin);
  n.melde('explosion', { x: n.x, z: n.z }); n.schritt(0.1, k, 'gold');
  assert.equal(figur.hocken, true);
  assert.ok(n.erinnerungen.some((m) => m.id.startsWith('kampf_')));
});

test('Nora at the counter: F inside the shop fetches something, on the slate', () => {
  const gesagt = [], hinweise = [];
  const volk = { stelle: () => ({ userData: { gehe() {} }, children: [] }) };
  const n = new Nora({ volk, rede: (wer, satz) => gesagt.push(satz), hinweis: (t) => hinweise.push(t), lage: () => ({ held: 'funke', wetter: 'trocken' }) });
  n.schritt(0.1, { x: ORTE.drin[0], z: ORTE.drin[1] + 2.2 }, 'gold', () => true);
  assert.ok(hinweise.some((t) => t.endsWith('angeschrieben')));
  assert.ok(gesagt.length);
});
