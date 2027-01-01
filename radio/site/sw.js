// The radio without a network. With one, the page always comes from the network first, so nobody is stuck on an old version.
// Other projects live at the same address and share its caches: touch only names that begin with numbers-.
const NAME = 'numbers-1', OWN = ['./', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'], FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(OWN)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('numbers-') && k !== NAME) await caches.delete(k); await clients.claim(); })()));
/** The newest version, or the kept one when there is no answer within four seconds. A page is kept by its place, not by its address with everything behind it: the radio, or talk/ beside it. */
async function newest(e) {
  const c = await caches.open(NAME), key = e.request.mode === 'navigate' ? (/\/talk\/(index\.html)?$/.test(new URL(e.request.url).pathname) ? 'talk/' : './') : e.request, had = await c.match(key, { ignoreSearch: true }), net = fetch(e.request), kept = net.then(r => r.ok ? c.put(key, r.clone()) : null).catch(() => {}); e.waitUntil(kept);
  return had ? Promise.race([net.catch(() => had), new Promise(ok => setTimeout(ok, 4000, had))]) : net;
}
async function font(e) { const c = await caches.open(NAME), had = await c.match(e.request); if (had) return had; const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; }
addEventListener('fetch', e => { const { origin } = new URL(e.request.url); if (e.request.method !== 'GET') return; if (origin === location.origin) e.respondWith(newest(e)); else if (FONTS.includes(origin)) e.respondWith(font(e)); });
