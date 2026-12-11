/* Soy Ağacım · çevrimdışı kabuk: önce ağ, ağ yoksa önbellek. Kayıtlar burada tutulmaz (onlar şifreli depodadır). */
const CACHE = 'soyagacim-v1';
const SHELL = ['./', 'index.html', 'style.css', 'sade.css', 'kabuk.css', 'soy.js', 'kabuk.js', 'manifest.webmanifest', 'img/damga.svg', 'icons/simge.svg', 'icons/simge-192.png', 'icons/simge-apple-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((y) => { if (y.ok) { const k = y.clone(); caches.open(CACHE).then((c) => c.put(r, k)); } return y; }).catch(() => caches.match(r, { ignoreSearch: true }).then((y) => y || caches.match('index.html'))));
});