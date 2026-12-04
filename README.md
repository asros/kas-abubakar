# Laporan Kas & Dzikir Musholla Abu Bakar

Halaman untuk jamaah Musholla Abu Bakar, Cluster The Trust The Oso:
https://asros.github.io/kas-abubakar/

## Struktur

| Lokasi | Isi |
|---|---|
| `index.html` | Kerangka halaman dan tampilan awal saat memuat |
| `manifest.webmanifest` | Pengaturan aplikasi (nama, warna, ikon) supaya bisa dipasang di HP |
| `sw.js` | Service worker: menyimpan halaman di HP supaya cepat dan bisa dibuka tanpa internet. Harus di akar supaya mengatur seluruh halaman |
| `css/style.css` | Semua gaya tampilan |
| `js/app.js` | Laporan kas: memuat data, ringkasan bulanan dan tahunan, detail, infaq, bar pasang aplikasi |
| `js/dzikir.js` | Fitur Dzikir & Doa |
| `data/` | Bacaan dzikir (sumber: Bekal Islam, bekalislam.online) |
| `fonts/` | Font KFGQPC Uthmanic Script HAFS dan lisensinya |
| `img/` | Logo, ikon aplikasi, gambar pratinjau |
| `.github/workflows/pages.yml` | Menerbitkan halaman ke GitHub Pages |

`config.js` (alamat data) dan `data.json` (salinan data kas) dibuat otomatis saat diterbitkan dan tidak disimpan di repo.

## Catatan

- Nomor rekening, nomor WhatsApp, dan alamat data tidak ditulis di repo. Semuanya diambil dari Apps Script saat halaman dibuka.
- Kalau mengubah isi `data/` atau `img/`, naikkan `VERSI` di `sw.js` supaya HP jamaah mengambil versi baru.
