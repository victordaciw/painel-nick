/* Service worker: guarda o "esqueleto" do app para abrir rápido e offline. */
var VERSAO = 'nick-v32';
var ARQUIVOS = ['./', 'index.html', 'css/style.css?v=23', 'css/vision.css?v=2', 'css/ciclo.css?v=1', 'js/cofre.js?v=15', 'js/ics.js?v=15', 'js/nos.js?v=17', 'js/lista.js?v=4', 'js/vision.js?v=2', 'js/diario.js?v=2', 'js/devocionais.js?v=3', 'js/diva.js?v=5', 'js/diva-movimento.js?v=1', 'js/ciclo-textos.js?v=1', 'js/ciclo-motor.js?v=1', 'js/ciclo.js?v=1', 'js/app.js?v=26', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
/* rede primeiro (sempre a versão mais nova), cache se estiver sem internet */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copia = r.clone(); caches.open(VERSAO).then(function (c) { c.put(e.request, copia); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('index.html'); }); }));
});
