// Lưu sẵn vỏ app để mở nhanh; dữ liệu sổ vẫn lấy online từ Apps Script.
var BAN = 'sothidua-v5';
var VO = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-180.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(BAN).then(function (c) { return c.addAll(VO); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== BAN; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Apps Script, font… đi thẳng mạng
  // mạng trước (để bé sửa code là ai cũng có bản mới), mất mạng mới lấy bản lưu
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(BAN).then(function (c) { c.put(e.request, copy); });
    return r;
  }).catch(function () {
    return caches.match(e.request, {ignoreSearch: true}).then(function (r) { return r || caches.match('index.html'); });
  }));
});
