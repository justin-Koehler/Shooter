// Test reporter for npm test: failed tests (file, message, a few stack lines) and the totals.
import { resolve } from 'node:path';

export default async function* (quelle) {
  const zahl = {}, stderr = {};
  let fehler = 0;
  for await (const { type, data } of quelle) {
    if (type === 'test:stderr') { const d = resolve(data.file); stderr[d] = ((stderr[d] ?? '') + data.message).slice(-4000); }
    else if (type === 'test:fail') {
      const f = data.details.error;
      if (f.failureType === 'subtestsFailed') continue;   // the failed test below it is reported itself
      fehler++;
      const u = f.cause ?? f;
      let text = String(u.stack || u.message || u);
      if (text === 'test failed') text = stderr[data.file]?.split('\n').filter((z) => z.trim() && !/^\s+at |^Node\.js /.test(z)).join('\n') ?? text;   // a file that does not even load
      yield `FEHLER ${data.file ?? ''}:${data.line ?? ''} ${data.name}\n${text.trim().split('\n').slice(0, 12).map((z) => '    ' + z.slice(0, 200)).join('\n')}\n`;
    } else if (type === 'test:diagnostic' && data.nesting === 0) {
      const [name, wert] = data.message.split(' ');
      zahl[name] = wert;
    }
  }
  const rot = Number(zahl.fail) + Number(zahl.cancelled);
  yield `Tests: ${zahl.tests}, Dauer: ${Math.round(zahl.duration_ms / 1000)} s, ${rot || fehler ? `rot: ${rot || fehler}` : 'alles grün'}. Voller Bericht: test-bericht.txt\n`;
}
