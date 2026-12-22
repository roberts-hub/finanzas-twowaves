self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const entrega = (c, t) => new Promise(ok => { const m = new MessageChannel(); m.port1.onmessage = e => ok(e.data === true); setTimeout(() => ok(false), 1500); c.postMessage(t, [m.port2]); });
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const u = new URL(e.request.url); if (u.origin !== self.location.origin || u.pathname !== '/entrada.html' || !/[#&](access_token|error)=/.test(u.hash)) return;
  e.respondWith((async () => {
    const t = u.hash.slice(1), todas = await self.clients.matchAll({ type: 'window' });
    const r = await Promise.all(todas.filter(c => new URL(c.url).origin === u.origin).map(c => entrega(c, t)));
    return r.includes(true) ? new Response(null, { status: 204 }) : fetch('/entrada.html', { cache: 'no-store' });
  })());
});
