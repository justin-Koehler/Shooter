// Who decides: the rules (free, always there), a local Ollama, or the Claude API. Each one: frage(anfrage) → { antwort, tokens: [in, out] }.
import { AKTIONEN, entscheide, schema, HELDNAMEN } from '../quelle/npc/regeln.js';

export function auftrag({ profil, zustand: z, erinnerungen, erlaubt }) {
  const system = `Du spielst ${profil.name}, ${profil.alter}, ${profil.beruf} in Brooklyn (Comic-Welt). Art: ${profil.art}. Spricht: ${profil.sprache}. Werte 0 bis 100: ${JSON.stringify(profil.werte)}. Freunde: ${profil.freunde.join(', ')}. Mag nicht: ${profil.abneigungen.join(', ')}.
Wähle genau eine der erlaubten Aktionen und deine Stimmung. dialogue: höchstens ein kurzer deutscher Satz, leer, wenn du nichts sagst. Du weißt nur, was in deinen Erinnerungen und der Lage steht.`;
  const user = JSON.stringify({
    anlass: z.anlass, tageszeit: z.zeit, wetter: z.wetter, gefahr: z.gefahr, gerade: z.taetigkeit, durst: z.durst,
    held_in_der_naehe: z.heldNah ? HELDNAMEN[z.held] || z.held : null,
    erinnerungen: erinnerungen.slice(0, 8).map((m) => m.text),
    erlaubte_aktionen: Object.fromEntries(erlaubt.map((n) => [n, AKTIONEN[n].was])),
  });
  return { system, user };
}

export const regeln = () => {
  let n = 0;
  return { name: 'regeln', modell: null, async frage(a) { return { antwort: entscheide(a.profil, a.zustand, a.erinnerungen, n++), tokens: [0, 0] }; } };
};

// → null when no Ollama answers or it has no usable model; nothing is downloaded
export async function ollama(env, hole = fetch) {
  const url = env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
  let modell = env.OLLAMA_MODEL;
  try {
    const r = await hole(url + '/api/tags', { signal: AbortSignal.timeout(2000) });
    const da = (await r.json()).models || [];
    // for 16 GB of shared memory: the largest chat model up to 6 GB on disk
    const passt = da.filter((m) => m.size <= 6e9 && !/embed/i.test(m.name)).sort((a, b) => b.size - a.size);
    if (modell ? !da.some((m) => m.name === modell) : !passt.length) return null;
    modell ||= passt[0].name;
  } catch { return null; }
  return {
    name: 'ollama', modell,
    async frage(a, signal) {
      const { system, user } = auftrag(a);
      const r = await hole(url + '/api/chat', { method: 'POST', signal, body: JSON.stringify({ model: modell, stream: false, format: schema(a.erlaubt), messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
      if (!r.ok) throw new Error('Ollama ' + r.status);
      const j = await r.json();
      return { antwort: JSON.parse(j.message.content), tokens: [j.prompt_eval_count || 0, j.eval_count || 0] };
    },
  };
}

// Paid. Only used when NPC_AI_PROVIDER=claude. The SDK finds the key (ANTHROPIC_API_KEY) or an `ant auth login` itself.
export async function claude(env, client = null) {
  client ||= new (await import('@anthropic-ai/sdk')).default({ maxRetries: 0 });
  const modell = env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
  return {
    name: 'claude', modell,
    async frage(a, signal) {
      const { system, user } = auftrag(a);
      const r = await client.messages.create({ model: modell, max_tokens: 2000, system, messages: [{ role: 'user', content: user }], output_config: { effort: 'low', format: { type: 'json_schema', schema: schema(a.erlaubt) } } }, { signal });
      const tokens = [r.usage.input_tokens, r.usage.output_tokens];
      if (r.stop_reason !== 'end_turn') return { antwort: null, tokens, grund: r.stop_reason };
      return { antwort: JSON.parse(r.content.find((b) => b.type === 'text').text), tokens };
    },
  };
}
