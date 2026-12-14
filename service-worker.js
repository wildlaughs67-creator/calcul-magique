/* CALCUL MAGIQUE - service worker.
   Il ne garde QUE les fichiers de l'appli (code, icônes, polices). Il ne lit, n'écrit et ne supprime JAMAIS
   les données des enfants (profils, étoiles, statistiques, code parental, sauvegardes) : elles sont dans le
   stockage de la page, que ce fichier ne touche pas. */
const BUILD = 'bf29e858728a';              /* change automatiquement à chaque nouvelle version de l'appli */
const SHELL = 'cm-shell-' + BUILD;      /* fichiers de l'appli, une série par version */
const FONTS = 'cm-fonts';               /* polices Google, conservées d'une version à l'autre */
const FILES = ['./', 'index.html', 'politique-confidentialite.html', 'manifest.webmanifest', 'icons/icon-32.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
const INDEX = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', e => {
  /* pas de skipWaiting automatique : la nouvelle version attend que le parent touche « Mettre à jour » */
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('cm-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin){
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const isApp = req.mode === 'navigate' && (url.pathname === new URL(INDEX).pathname || url.pathname === new URL('./', INDEX).pathname);
      const hit = await c.match(isApp ? INDEX : req, {ignoreSearch: true});
      if (hit) return hit;
      try { return await fetch(req); } catch (err) { if (isApp){ const h = await c.match(INDEX); if (h) return h; } throw err; }
    })());
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'){
    e.respondWith((async () => {
      const c = await caches.open(FONTS), hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
  }
});
