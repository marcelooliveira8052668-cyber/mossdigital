// Cache somente arquivos públicos da demonstração. O mapa externo não é pré-carregado.
const CACHE = 'nexus-mobile-demo-v5';
const PAGES = [
  'index.html','catalogo.html','produto.html','carrinho.html','checkout.html','rastreamento.html',
  'minha-conta.html','favoritos.html','comparador.html','sobre.html','contato.html','admin.html','404.html','docs/MANUAL-CLIENTE.html'
];
const FILES = [
  ...PAGES,'manifest.json','data/products.json','assets/css/site.css','assets/icons/logo.svg',
  'assets/icons/icon-192.png','assets/icons/icon-512.png','assets/images/hero.svg','assets/images/placeholder.svg','assets/images/pix-demo.png',
  'assets/js/app.js','assets/js/store.js','assets/js/ui.js','assets/js/catalog.js','assets/js/commerce.js','assets/js/customer.js','assets/js/admin.js',
  'assets/js/manual.js','assets/vendor/leaflet/leaflet.css','assets/vendor/leaflet/leaflet.js'
];
const absolute = path => new URL(path,self.registration.scope).href;
const known = new Set(FILES.map(absolute));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(absolute))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('nexus-mobile-demo-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const key = url.pathname === new URL(self.registration.scope).pathname ? absolute('index.html') : `${url.origin}${url.pathname}`;
      return await caches.match(key) || await caches.match(absolute('404.html'));
    }));
  } else if (known.has(url.href)) {
    event.respondWith(fetch(event.request).then(response => {
      if (!response.ok) throw new Error('Recurso indisponível');
      return response;
    }).catch(() => caches.match(url.href)));
  } else if (event.request.destination === 'image' && url.href.startsWith(absolute('assets/images/produtos/'))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(event.request);
      if (cached) return cached;
      try {
        const response = await fetch(event.request);
        if (!response.ok) return response;
        try { await cache.put(event.request, response.clone()); } catch { /* A foto continua disponível online. */ }
        return response;
      } catch {
        return caches.match(absolute('assets/images/placeholder.svg'));
      }
    })());
  }
});
