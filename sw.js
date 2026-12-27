// Keeps the planner working without a connection. The page itself is fetched fresh whenever there is one.
const V = '25c93551b7', CACHE = 'planner-' + V, FILES = ["fonts.css?v=25c93551b7", "app.css?v=25c93551b7", "own.js?v=25c93551b7", "app.js?v=25c93551b7", "plan.bin?v=25c93551b7", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const fits = async r => r.ok && (await r.clone().text()).includes(`data-own="${V}"`);      // is this page the one these files belong to?
self.addEventListener('install', e => e.waitUntil((async () => {
  const page = await fetch('./', {cache: 'reload'}); if (!await fits(page)) throw new Error('The site is between versions.');      // the browser tries again next time
  const c = await caches.open(CACHE); await c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))); await c.put('./', page); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planner-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), home = new URL(self.registration.scope);
  if (r.method !== 'GET' || u.origin !== home.origin || !u.pathname.startsWith(home.pathname)) return;
  const name = u.pathname.slice(home.pathname.length), kept = () => caches.match(new URL('./', home).href, {cacheName: CACHE});
  if (r.mode === 'navigate') {
    if (name && name !== 'index.html') return;
    const net = fetch(r).then(async x => { if (await fits(x)) { const c = await caches.open(CACHE); await c.put('./', x.clone()); } return x; });
    e.respondWith(Promise.race([net, new Promise(f => setTimeout(f, 4000))]).catch(() => null).then(async x => x || await kept() || net));      // no answer in four seconds: open the saved one
  } else if (FILES.includes(name + u.search)) e.respondWith(caches.match(r, {cacheName: CACHE}).then(x => x || fetch(r)));
});
