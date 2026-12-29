/* CALCUL MAGIQUE 2 - service worker.
   Il garde UNIQUEMENT les fichiers de l'appli (code, icônes, polices) pour jouer sans Internet.
   Il ne lit, n'écrit et ne supprime JAMAIS les données des enfants (stockées dans la page). */
const BUILD = '806fa73957';
const SHELL = 'cm2-shell-' + BUILD;
const FILES = ['./', 'index.html', 'politique-confidentialite.html', 'manifest.webmanifest', 'css/style.css',
  'js/core.js', 'js/store.js', 'js/backup.js', 'js/audio.js', 'js/orion.js', 'js/exo.js', 'js/rewards.js', 'js/session.js', 'js/games.js', 'js/mots.js', 'js/sciences.js', 'js/royaumes.js', 'js/parent.js', 'js/app.js',
  'icons/icon-32.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'fonts/Nunito-latin.woff', 'fonts/Baloo2-latin.woff'];
const INDEX = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', e => {
  /* pas de skipWaiting automatique : la nouvelle version attend que le parent touche « Mettre à jour » */
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if ((k.startsWith('cm2-shell-') && k !== SHELL) || k.startsWith('cm-shell-') || k === 'cm-fonts') await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(SHELL);
    const isApp = req.mode === 'navigate' && (url.pathname === new URL(INDEX).pathname || url.pathname === new URL('./', INDEX).pathname);
    const hit = await c.match(isApp ? INDEX : req, {ignoreSearch: true});
    if (hit) return hit;
    try { return await fetch(req); } catch (err) { if (isApp){ const h = await c.match(INDEX); if (h) return h; } throw err; }
  })());
});
