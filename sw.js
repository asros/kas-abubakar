// Service worker: menyimpan halaman, font, dan bacaan Dzikir di HP supaya cepat dan bisa dibuka tanpa internet.
// Angka kas tetap diambil terbaru dari internet setiap kali dibuka.
var VERSI = 'abubakar-v17';
var INTI = [
  './', 'index.html', 'config.js', 'data.json', 'manifest.webmanifest?v=6',
  'css/style.css', 'js/app.js', 'js/dzikir.js',
  'data/dzikir-pagi.json', 'data/dzikir-petang.json', 'data/dzikir-setelah-sholat.json',
  'fonts/kfgqpc-hafs.woff2', 'img/logo-white.png', 'img/app-icon2-192.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) {
    return Promise.all(INTI.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Internet dulu (maks 4 detik), kalau gagal pakai simpanan.
function internetDulu(req, kunci) {
  return new Promise(function (selesai) {
    var sudah = false;
    var dariSimpanan = function () {
      return caches.match(kunci || req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./'); });
    };
    var t = setTimeout(function () {
      dariSimpanan().then(function (r) { if (r && !sudah) { sudah = true; selesai(r); } });
    }, 4000);
    fetch(req).then(function (res) {
      if (res && res.ok) { var salin = res.clone(); caches.open(VERSI).then(function (c) { c.put(kunci || req, salin); }); }
      clearTimeout(t); if (!sudah) { sudah = true; selesai(res); }
    }).catch(function () {
      clearTimeout(t);
      dariSimpanan().then(function (r) { if (!sudah) { sudah = true; selesai(r || Response.error()); } });
    });
  });
}

// Simpanan dulu, lalu diperbarui diam-diam untuk pembukaan berikutnya.
function simpananDulu(req) {
  return caches.open(VERSI).then(function (c) {
    return c.match(req).then(function (ada) {
      var baru = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
        return res;
      }).catch(function () { return ada; });
      return ada || baru;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Font Google: simpanan dulu.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(simpananDulu(req)); return; }
  // Selain itu (misalnya data langsung dari Apps Script) tidak disentuh.
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(internetDulu(req, './')); return; }
  var file = url.pathname.split('/').pop();
  if (/\.(png|woff2)$/.test(file) || /^dzikir-.*\.json$/.test(file)) { e.respondWith(simpananDulu(req)); return; }
  // index.html, css, js, config.js, data.json, manifest: internet dulu.
  e.respondWith(internetDulu(req));
});
