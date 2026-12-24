/* Soy Ağacım · çevrimdışı kabuk: önce ağ, ağ yoksa önbellek. Kayıtlar burada tutulmaz (onlar şifreli depodadır). */
const CACHE = 'soyagacim-v20';
/* Aynı adresin altında başka uygulamalar da durabilir: yalnız kendi adımızla başlayan eski önbellekler silinir. */
const ON = 'soyagacim-';
const SHELL = ['./', 'index.html', 'style.css', 'sade.css', 'kabuk.css', 'arazi.js', 'yerlesim.js', 'sahne.js', 'gercek.js', 'koy.js', 'soy.js', 'agac3b.js', 'harita3b.js', 'three/three.min.js', 'kabuk.js', 'manifest.webmanifest', 'img/damga.svg', 'img/sambayat.jpg', 'img/sambayat-genis.jpg', 'yer/tr.webp', 'yer/cevre.webp', 'yer/yuk.bin', 'yer/koy.webp', 'yer/yakin.webp', 'yer/uzak.webp', 'yer/koy-yuk.bin', 'yer/kabuk-color.webp', 'yer/kabuk-normal.webp', 'yer/sambayat.js', 'img/zemin.jpg', 'img/tarla.jpg', 'icons/simge.svg', 'icons/simge-192.png', 'icons/simge-512.png', 'icons/simge-apple-180.png', 'ses/bs1.mp3', 'ses/bs2.mp3', 'ses/bs3.mp3', 'ses/bs4.mp3', 'ses/bs5.mp3', 'ses/bs6.mp3', 'ses/bs7.mp3', 'ses/bs8.mp3', 'ses/bs9.mp3', 'ses/bs10.mp3', 'ses/bs11.mp3', 'ses/sb5.mp3', 'ses/sb6.mp3', 'ses/sb7.mp3', 'ses/fon.mp3'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k.startsWith(ON) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const kayitli = () => caches.open(CACHE).then((c) => c.match(r, { ignoreSearch: true }).then((y) => y || (r.mode === 'navigate' ? c.match('index.html') : undefined)));
  e.respondWith(fetch(r).then((y) => { if (y.status === 200) { const k = y.clone(); caches.open(CACHE).then((c) => c.put(r, k)); } return y; }).catch(() => kayitli().then((y) => y || Response.error())));
});
