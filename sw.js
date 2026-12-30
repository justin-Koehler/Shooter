// Service Worker (doku/leistung.md, Teil 2, Abschnitt 10): was eine Version in der Adresse trägt (modelle.paket?v=…), kommt beim
// nächsten Start aus dem Speicher des Browsers und wird bei neuer Version ersetzt. Alles andere kommt immer zuerst vom Server, damit nie ein
// alter Stand des Spiels hängen bleibt; ohne Netz hilft die letzte Kopie.
const LAGER = 'pantheon-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith('pantheon-') && n !== LAGER) await caches.delete(n); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location.href).pathname) || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER), fest = u.searchParams.has('v'), schluessel = fest ? e.request.url : u.origin + u.pathname;
    if (fest) { const da = await lager.match(schluessel); if (da) return da; }
    try {
      const a = await fetch(e.request);
      if (a.ok && a.status === 200) {
        const kopie = a.clone();
        e.waitUntil((async () => { if (fest) for (const k of await lager.keys()) if (new URL(k.url).pathname === u.pathname) await lager.delete(k); await lager.put(schluessel, kopie); })().catch(() => {}));
      }
      return a;
    } catch (f) { const da = await lager.match(schluessel); if (da) return da; throw f; }
  })());
});
