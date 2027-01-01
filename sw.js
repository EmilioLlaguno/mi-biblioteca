// Permite abrir la app sin conexión. Pide siempre la versión nueva primero.
const V = 'mb-14', BASE = ['./', 'index.html', 'app.css', 'app.js', 'datos.js', 'buscar.js', 'puente.html', 'puente.js', 'manifest.webmanifest', 'iconos/libro-180.png', 'iconos/libro-192.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(BASE))); });
addEventListener('activate', e => e.waitUntil(Promise.all([clients.claim(), caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mb-') && x !== V).map(x => caches.delete(x))))])));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(k => k.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
