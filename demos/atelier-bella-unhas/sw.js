/* ============================================================
   Service Worker (PWA) — Bella Unhas + JB Nail Studio
   Estratégia segura de atualização:
   - 1ª instalação: ativa imediatamente.
   - Atualização: fica em espera e só troca após o clique em
     "Atualizar agora" (mensagem SKIP_WAITING da página), para
     nunca trocar a versão no meio do uso.
   - Agendamentos vivem no localStorage (não neste cache): atualizar
     o aplicativo jamais apaga os dados.
   - Só funciona em HTTPS ou localhost (nunca via file://).
   ============================================================ */
var CACHE = 'bella-jb-v4';
var ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/core.js',
  './js/app.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png'
];

/* Instalação: guarda os arquivos essenciais para o offline */
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      /* Sem versão ativa anterior = primeira instalação: ativa já.
         Com versão ativa = atualização: aguarda a confirmação da usuária. */
      if (!self.registration.active) return self.skipWaiting();
    })
  );
});

/* Ativação: remove caches antigos desta família e assume as páginas */
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf('bella-jb-') === 0 && key !== CACHE) return caches.delete(key);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* A página pede a troca de versão somente após o clique dela */
self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

/* Busca: navegação atualiza pela rede; arquivos usam cache primeiro */
self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // fotos externas: rede direta

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); });
        return response;
      }).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  var isStatic = ['style', 'script', 'image', 'font', 'manifest'].indexOf(request.destination) >= 0;
  if (isStatic) {
    /* Rede primeiro (arquivos pequenos): versão nova chega sem depender
       de troca manual de cache; offline usa a cópia guardada. */
    event.respondWith(
      fetch(request).then(function (response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () { return caches.match(request); })
    );
  }
});
