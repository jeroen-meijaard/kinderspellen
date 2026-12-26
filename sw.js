// Eerst het net (zo zie je updates meteen), zonder wifi de bewaarde versie.
const CACHE = 'kinderspellen';
const BESTANDEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'samen/basis.css', 'samen/basis.js', 'samen/cavia-boefje.svg', 'samen/cavia-kapper.svg', 'samen/cavia-liefje.svg',
  'samen/cavia-boefje-boven.svg', 'samen/cavia-liefje-boven.svg',
  'samen/kaart.js', 'samen/kaart-nl.js', 'samen/kaart-europa.js', 'samen/kaartspel.js', 'samen/kaartspel.css',
  'raketrekenen/index.html', 'raketrekenen/icon-192.png', 'doolhof/index.html', 'topografie/index.html', 'europa/index.html', 'helikopter/index.html', 'woordpuzzel/index.html', 'bakkerij/index.html', 'kapper/index.html', 'tandenpoets/index.html', 'samen/three.min.js', 'samen/drie.js', 'samen/drie.css',
  'voetbal/index.html', 'vrijetrap/index.html', 'samen/voetbal.js', 'samen/voetbal.css', 'verschillen/index.html',
  'samen/mensen.js', 'samen/verkeer.js', 'samen/verkeer.css', 'samen/demeern.js', 'verkeer/index.html', 'demeern/index.html', 'klok/index.html', 'gras/index.html', 'groente/index.html', 'muziek/index.html', 'dierentuin/index.html', 'camping/index.html', 'camping/wereld.js', 'camping/spel.js', 'camping/klussen.js', 'pannenkoek/index.html',
  'samen/stem.js', 'stem/bakkerij.bin', 'stem/camping.bin', 'stem/dierentuin.bin', 'stem/doolhof.bin', 'stem/europa.bin', 'stem/gras.bin', 'stem/groente.bin', 'stem/helikopter.bin', 'stem/kapper.bin', 'stem/klok.bin', 'stem/muziek.bin', 'stem/pannenkoek.bin', 'stem/raketrekenen.bin', 'stem/tandenpoets.bin', 'stem/topografie.bin', 'stem/verkeer.bin', 'stem/verschillen.bin', 'stem/voetbal.bin', 'stem/woordpuzzel.bin'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BESTANDEN)));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const kopie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, kopie))); }
      return r;
    }).catch(async () => (await caches.match(e.request, {ignoreSearch: true})) || Response.error())
  );
});
