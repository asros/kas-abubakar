// Alamat data diisi oleh config.js, yang dibuat GitHub Actions dari secret KAS_API_URL.
var API = (window.KAS_CONFIG && window.KAS_CONFIG.api) || '';
var Q = new URLSearchParams(location.search);
var AWAL = {
  bulan: /^\d{4}-\d{2}$/.test(Q.get('bulan') || '') ? Q.get('bulan') : '',
  tab: Q.get('tab') === 'tahunan' ? 'tahunan' : 'bulanan',
  tahun: /^\d{4}$/.test(Q.get('tahun') || '') ? Q.get('tahun') : ''
};
var SIMPAN = 'kasMushollaAbuBakar.v1';
var INTRO_FOOT = "Kami mengucapkan terima kasih kepada seluruh jamaah dan donatur yang telah mendukung kegiatan dan operasional musholla. Semoga Allah Ta'ala menerima amal kebaikan Bapak/Ibu sekalian dan memberikan balasan yang berlipat ganda.";
var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
var BLN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
var SHADES = ['#0F766E', '#2E9C91', '#5DB5AB', '#94CEC7', '#C5E5E1', '#DDEFEC'];
var TAMPIL = 6;

var S = { data: null, tab: AWAL.tab, bulan: '', tahun: '', semua: false, foto: {}, urutan: [], detail: null, dariSimpanan: false };

// ---------- ikon ----------
var P = {
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5z"/><path d="M8 7h6"/>',
  home: '<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M10 21v-6h4v6"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  tag: '<path d="M20 12l-8 8-9-9V3h8l9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4V7z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  inArrow: '<path d="M17 7L7 17M7 9v8h8"/>',
  outArrow: '<path d="M7 17L17 7M9 7h8v8"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  clip: '<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>'
};
function svg(name, color, size, sw) {
  return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
}
function ikonUntuk(x) {
  var s = (x.d + ' ' + (x.je || '')).toLowerCase();
  if (x.k === 'M') return /kotak|amal/.test(s) ? 'box' : 'heart';
  if (/listrik|pln|token/.test(s)) return 'bolt';
  if (/tpq|ngaji|guru/.test(s)) return 'book';
  if (/renovasi|tandon|tukang|cat|bangun/.test(s)) return 'home';
  if (/ramadhan|ramadan|bukber|thr/.test(s)) return 'moon';
  if (/qurban|kurban/.test(s)) return 'tag';
  if (/event|baksos|acara|parcel/.test(s)) return 'cal';
  return 'receipt';
}

// ---------- helper ----------
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rp(n) { return Math.round(n).toLocaleString('id-ID'); }
function jt(n) { return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace('.', ',') + ' jt'; }
function ym(t) { return t.slice(0, 7); }
function namaBulan(m) { return BULAN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
function chipBulan(m) { return BLN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
function tglPanjang(t) { return +t.slice(8, 10) + ' ' + BULAN[+t.slice(5, 7) - 1] + ' ' + t.slice(0, 4); }
function sum(list, k) { return list.filter(function (x) { return x.k === k; }).reduce(function (a, x) { return a + x.j; }, 0); }
function nextMonth(m, d) { var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + d; y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12; return y + '-' + String(mo + 1).padStart(2, '0'); }
function bulanIni() { return ym(S.data.hariIni); }
function daftarBulan() {
  var tx = S.data.tx, akhir = bulanIni();
  var awal = tx.length ? tx.reduce(function (a, x) { return x.t < a ? x.t : a; }, tx[0].t).slice(0, 7) : akhir;
  var out = []; for (var m = awal; m <= akhir; m = nextMonth(m, 1)) out.push(m); return out;
}
function daftarTahun() { var s = {}; daftarBulan().forEach(function (m) { s[m.slice(0, 4)] = 1; }); return Object.keys(s).sort(); }
function saldoSebelum(t) { var b = S.data.tx.filter(function (x) { return x.t < t; }); return S.data.saldoAwal + sum(b, 'M') - sum(b, 'K'); }
function waktuSalinan(iso) {
  try { return new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).replace('.', ':') + ' WIB'; } catch (e) { return iso; }
}
function toast(msg) { var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600); }

// ---------- data ----------
function apiSekali(params, ms) {
  var ctrl = window.AbortController ? new AbortController() : null;
  var t = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
  return fetch(API + '?' + new URLSearchParams(params).toString(), ctrl ? { signal: ctrl.signal } : {})
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { clearTimeout(t); if (d && d.error) throw Object.assign(new Error(d.error), { server: true }); return d; },
          function (e) { clearTimeout(t); throw e; });
}
// Server Apps Script kadang lambat bangun: batasi waktu tunggu, lalu coba sekali lagi.
function api(params, ms) {
  ms = ms || 12000;
  if (!API) return Promise.reject(new Error('Alamat data belum diatur'));
  return apiSekali(params, ms).catch(function (e) { if (e && e.server) throw e; return apiSekali(params, ms + 8000); });
}

// ---------- render ----------
function render() {
  var d = S.data, tx = d.tx;
  var saldoNow = d.saldoAwal + sum(tx, 'M') - sum(tx, 'K');
  var lastT = tx.length ? tx.reduce(function (a, x) { return x.t > a ? x.t : a; }, tx[0].t) : '';
  var h = Pasang.tampilBar() ? '<div class="pbar" role="region" aria-label="Pasang aplikasi"><button class="x" data-act="pasang-tutup" aria-label="Tutup">×</button><img src="img/app-icon2-192.png" alt=""><span class="m"><b>Pasang aplikasi Abu Bakar</b><span>Buka kas dan Dzikir dari layar utama</span></span><button class="pill" data-act="pasang">Pasang</button></div>' : '';
  h += '<div class="hero">';
  h += '<img class="logo" src="img/logo-white.png" alt="Musholla Abu Bakar, Cluster The Trust The Oso">';
  h += '<div class="bism rx" lang="ar" dir="rtl">بسم الله الرحمن الرحيم</div>';
  h += '<span class="h-l">Saldo kas saat ini</span><span class="h-v rx num">Rp ' + rp(saldoNow) + '</span>';
  h += '<span class="h-s">' + (S.dariSimpanan ? '<svg class="spin" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,.35)" stroke-width="3"/><path d="M12 3a9 9 0 0 1 9 9" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>Memeriksa data terbaru…' : (S.liveGagal && S.data.salinan ? 'Data per ' + waktuSalinan(S.data.salinan) : (lastT ? 'Transaksi terakhir ' + tglPanjang(lastT) : ''))) + '</span>';
  h += '<div class="actions" role="group" aria-label="Menu">';
  h += '<button class="act" data-act="tab" data-v="bulanan" aria-pressed="' + (S.tab === 'bulanan') + '"><span class="c">' + svg('wallet', '#fff', 22) + '</span>Bulanan</button>';
  h += '<button class="act" data-act="tab" data-v="tahunan" aria-pressed="' + (S.tab === 'tahunan') + '"><span class="c">' + svg('chart', '#fff', 22) + '</span>Tahunan</button>';
  h += '<button class="act" data-act="dzikir"><span class="c"><svg width="24" height="24" viewBox="0 0 24 24" color="#fff" aria-hidden="true"><g fill="currentColor" stroke="none" transform="scale(0.042254)"><g transform="translate(0.000000,568.000000) scale(0.100000,-0.100000)"><path d="M1485 5322 c-82 -19 -175 -97 -227 -192 -32 -56 -32 -56 -143 -52 -137 5 -207 -20 -290 -107 -101 -105 -107 -132 -106 -524 0 -187 -4 -348 -9 -357 -7 -14 -22 -16 -95 -12 -178 9 -330 -96 -388 -268 -17 -52 -18 -105 -17 -905 1 -1076 -23 -963 273 -1260 261 -263 237 -184 237 -762 0 -452 1 -471 20 -495 28 -37 94 -53 145 -35 77 27 74 -1 77 577 3 515 3 515 -25 572 -46 95 -106 166 -260 312 -226 214 -201 89 -208 1051 -4 539 -2 836 5 868 20 97 120 141 178 80 44 -49 57 -131 61 -393 4 -270 17 -320 109 -408 51 -49 52 -50 208 -127 63 -31 122 -61 130 -66 8 -5 26 -14 40 -20 137 -58 228 -166 256 -302 21 -104 38 -130 98 -147 57 -16 105 -1 142 43 42 49 24 174 -45 317 -26 56 -207 250 -232 250 -7 0 -20 6 -28 14 -16 14 -119 67 -176 91 -16 6 -50 22 -75 34 -25 11 -48 21 -52 21 -14 0 -78 49 -104 80 -27 32 -27 32 -18 210 5 98 6 220 2 272 -8 123 -10 996 -1 1038 8 43 74 110 108 110 33 0 102 -35 114 -58 6 -11 13 -327 17 -802 7 -754 8 -786 27 -818 50 -84 165 -81 218 6 17 29 18 77 23 934 3 497 5 908 5 915 1 7 16 26 34 43 49 47 127 41 171 -13 34 -43 35 -60 27 -372 -4 -157 8 -1476 14 -1502 7 -29 76 -73 115 -73 39 0 108 44 114 73 3 12 7 371 9 798 4 864 1 821 71 859 59 31 149 -10 169 -76 9 -32 9 -44 9 -943 -1 -674 -3 -648 60 -692 43 -31 97 -30 141 4 61 46 62 56 49 386 -15 352 -15 492 -1 586 5 39 13 95 17 125 16 113 127 160 198 84 34 -35 34 -35 34 -1140 0 -1267 12 -1126 -105 -1249 -144 -152 -147 -174 -143 -925 3 -635 -1 -606 86 -634 59 -20 103 -6 147 45 27 32 27 32 23 628 -3 664 -8 623 82 718 43 46 59 42 113 -28 47 -62 47 -62 47 -667 0 -601 0 -605 22 -639 52 -85 187 -80 222 8 20 50 24 1146 5 1258 -14 76 -49 137 -142 241 -107 120 -98 9 -94 1236 4 1165 2 1135 60 1176 38 27 87 17 135 -27 37 -33 37 -33 40 -565 4 -579 4 -579 61 -619 39 -28 103 -28 142 0 62 44 60 4 62 863 2 768 2 784 22 806 46 51 95 61 148 30 72 -43 69 -4 75 -878 5 -783 5 -783 40 -811 59 -49 109 -48 167 3 35 31 35 31 36 936 2 990 -1 943 61 995 43 36 107 35 149 -3 31 -27 31 -27 35 -946 6 -1007 2 -952 66 -997 55 -39 140 -20 177 41 17 28 18 85 25 828 6 797 6 797 39 824 62 53 119 43 174 -29 28 -36 28 -36 29 -800 0 -887 21 -785 -181 -873 -368 -160 -548 -352 -572 -611 -6 -66 -5 -67 30 -105 33 -36 39 -39 90 -39 95 0 109 18 147 185 19 84 68 150 152 206 43 28 83 49 283 146 157 75 226 132 272 221 24 48 24 53 26 335 2 315 6 333 72 376 55 36 143 0 164 -67 15 -47 17 -1659 2 -1712 -16 -60 -72 -126 -218 -259 -121 -110 -223 -224 -223 -248 0 -5 -10 -30 -22 -56 -34 -71 -30 -1053 4 -1089 47 -50 132 -53 187 -7 30 25 30 25 33 497 4 583 -17 516 237 767 295 290 273 189 273 1239 0 915 0 915 -67 1021 -80 127 -177 180 -329 180 -91 0 -105 2 -110 18 -3 9 -5 170 -4 357 2 332 2 341 -20 387 -12 26 -22 51 -22 56 0 23 -123 132 -177 156 -60 28 -171 37 -254 21 -36 -7 -37 -6 -67 47 -42 72 -100 129 -175 169 -87 47 -253 50 -329 5 -55 -32 -143 -124 -162 -171 -20 -46 -27 -49 -148 -46 -242 5 -381 -138 -397 -409 -6 -95 -6 -95 -81 -92 -78 4 -185 -13 -210 -33 -68 -53 -89 -57 -137 -24 -25 18 -62 36 -82 40 -99 25 -127 27 -163 17 -56 -16 -68 -1 -68 83 0 177 -81 319 -222 389 -60 30 -67 31 -174 29 -124 -3 -129 -1 -149 47 -21 50 -107 137 -168 169 -54 29 -200 43 -272 27z"/></g></g></svg>' + (window.Dzikir && !Dzikir.sudahDilihat() ? '<span class="baru">Baru</span>' : '') + '</span>Dzikir</button>';
  h += '<button class="act" data-act="infaq"><span class="c">' + svg('heart', '#fff', 22) + '</span>Infaq</button>';
  h += '<button class="act" data-act="share"><span class="c">' + svg('share', '#fff', 22) + '</span>Bagikan</button>';
  h += '</div></div><div class="sheet">';
  h += S.tab === 'bulanan' ? renderBulanan() : renderTahunan();
  h += footer() + '</div>';
  // Simpan posisi geser chip sebelum digambar ulang, supaya deretan chip tidak melompat.
  var lama = document.querySelector('.chips'), geserLama = lama ? lama.scrollLeft : null, kunciLama = S.kunciChip;
  document.getElementById('app').innerHTML = h;
  var c = document.querySelector('.chips'), sel = c && c.querySelector('.chip[aria-pressed="true"]');
  S.kunciChip = S.tab;
  if (c && sel) {
    var cr = c.getBoundingClientRect(), sr;
    if (geserLama != null && kunciLama === S.tab) {
      c.scrollLeft = geserLama;
      sr = sel.getBoundingClientRect();
      // geser seperlunya hanya bila chip terpilih terpotong di tepi
      if (sr.left < cr.left + 16) c.scrollLeft += sr.left - cr.left - 16;
      else if (sr.right > cr.right - 16) c.scrollLeft += sr.right - cr.right + 16;
    } else {
      sr = sel.getBoundingClientRect();
      c.scrollLeft += (sr.left + sr.width / 2) - (cr.left + cr.width / 2);
    }
  }
}

function chips(list, cur, label) {
  var h = '<div class="chips" role="group" aria-label="Pilih ' + label + '">';
  list.forEach(function (v) { h += '<button class="chip" data-act="pilih" data-v="' + v.v + '" aria-pressed="' + (v.v === cur) + '">' + esc(v.t) + '</button>'; });
  return h + '</div>';
}

function ringkasan(masuk, keluar, judul, sub, akhir, cmpM, cmpK) {
  var h = '<div class="sum"><div class="sum-row">';
  h += '<div class="io"><span class="c" style="background:var(--green-bg)">' + svg('inArrow', '#157F3D', 18, 2) + '</span><span><span class="l">Pemasukan</span><br><span class="v num" style="color:var(--green)">+' + rp(masuk) + '</span>' + (cmpM ? '<br><span class="cmp">' + cmpM + '</span>' : '') + '</span></div>';
  h += '<div class="io"><span class="c" style="background:var(--red-bg)">' + svg('outArrow', '#B42318', 18, 2) + '</span><span><span class="l">Pengeluaran</span><br><span class="v num" style="color:' + (keluar ? 'var(--red)' : 'var(--ink)') + '">' + (keluar ? '−' : '') + rp(keluar) + '</span>' + (cmpK ? '<br><span class="cmp">' + cmpK + '</span>' : '') + '</span></div>';
  h += '</div><div class="total"><span style="display:flex;flex-direction:column;gap:2px"><span class="t">' + judul + '</span><span class="s">' + sub + '</span></span><span class="v rx num">' + rp(akhir) + '</span></div></div>';
  return h;
}

function perJenis(kel) {
  var g = {};
  kel.forEach(function (x) { g[x.je] = (g[x.je] || 0) + x.j; });
  var keys = Object.keys(g).sort(function (a, b) { return g[b] - g[a]; });
  var tot = keys.reduce(function (a, k) { return a + g[k]; }, 0);
  return keys.map(function (k, i) { return { n: k, v: g[k], p: tot ? g[k] / tot * 100 : 0, c: SHADES[Math.min(i, SHADES.length - 1)] }; });
}

function banding(kini, lalu, namaLalu) {
  if (!lalu) return '';
  var pct = Math.round((kini - lalu) / lalu * 100);
  if (pct === 0) return 'Sama dengan ' + namaLalu;
  return (pct > 0 ? '▲ ' : '▼ ') + Math.abs(pct) + '% dari ' + namaLalu;
}
function renderBulanan() {
  var list = daftarBulan(), m = S.bulan, berjalan = m === bulanIni();
  var h = (window.Dzikir ? Dzikir.banner() : '') + chips(list.map(function (v) { return { v: v, t: chipBulan(v) }; }), m, 'bulan');
  var tx = S.data.tx.filter(function (x) { return ym(x.t) === m; });
  var awal = saldoSebelum(m + '-01'), masuk = sum(tx, 'M'), keluar = sum(tx, 'K'), akhir = awal + masuk - keluar;
  // perbandingan dengan bulan lalu (tidak untuk bulan berjalan, karena bulannya belum selesai)
  var cmpM = '', cmpK = '';
  var mLalu = nextMonth(m, -1);
  if (!berjalan && list.indexOf(mLalu) >= 0) {
    var txL = S.data.tx.filter(function (x) { return ym(x.t) === mLalu; }), nmL = BLN[+mLalu.slice(5, 7) - 1];
    cmpM = banding(masuk, sum(txL, 'M'), nmL); cmpK = banding(keluar, sum(txL, 'K'), nmL);
  }
  var sub = 'Saldo awal ' + rp(awal) + (berjalan ? ' · data sampai ' + (+S.data.hariIni.slice(8, 10)) + ' ' + BLN[+S.data.hariIni.slice(5, 7) - 1] : '');
  h += ringkasan(masuk, keluar, berjalan ? 'Saldo ' + BULAN[+m.slice(5, 7) - 1] + ' (berjalan)' : 'Saldo akhir ' + BULAN[+m.slice(5, 7) - 1], sub, akhir, cmpM, cmpK);
  var jenis = perJenis(tx.filter(function (x) { return x.k === 'K'; }));
  if (jenis.length) {
    h += '<div class="stack"><span class="l">Pengeluaran per jenis</span><div class="bar">';
    jenis.forEach(function (j) { h += '<div style="width:' + j.p + '%;background:' + j.c + '"></div>'; });
    h += '</div><div class="legend">';
    jenis.forEach(function (j) { h += '<span><span class="dot" style="background:' + j.c + '"></span>' + esc(j.n) + ' ' + jt(j.v) + '</span>'; });
    h += '</div>';
    var kelM = tx.filter(function (x) { return x.k === 'K'; });
    var top = kelM.reduce(function (a, x) { return x.j > a.j ? x : a; }, kelM[0]);
    h += '<div class="top"><span class="l">Terbesar</span><span class="v">' + esc(top.d) + ' · <b class="num">Rp ' + rp(top.j) + '</b></span></div>';
    h += '</div>';
  }
  var kel = tx.filter(function (x) { return x.k === 'K'; });
  h += '<div class="sec"><span class="t">Mutasi ' + BULAN[+m.slice(5, 7) - 1] + '</span><span class="s">' + tx.length + ' transaksi</span></div>';
  if (!tx.length) return h + '<div class="empty">Belum ada transaksi di bulan ini.</div>';
  var f = S.filter || 'semua';
  var nM = tx.length - kel.length, nK = kel.length;
  h += '<div class="seg" role="group" aria-label="Saring mutasi">' +
    '<button data-act="filter" data-v="semua" aria-pressed="' + (f === 'semua') + '">Semua</button>' +
    '<button data-act="filter" data-v="M" aria-pressed="' + (f === 'M') + '">Masuk ' + nM + '</button>' +
    '<button data-act="filter" data-v="K" aria-pressed="' + (f === 'K') + '">Keluar ' + nK + '</button></div>';
  var urut = tx.filter(function (x) { return f === 'semua' || x.k === f; }).sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; });
  S.urutan = urut.filter(function (x) { return x.k === 'K'; });
  if (!urut.length) return h + '<div class="empty">Tidak ada transaksi ' + (f === 'M' ? 'masuk' : 'keluar') + ' di bulan ini.</div>';
  var tampil = S.semua ? urut : urut.slice(0, TAMPIL), hari = '';
  tampil.forEach(function (x) {
    if (x.t !== hari) { hari = x.t; h += '<div class="day">' + tglPanjang(x.t) + '</div>'; }
    var masukRow = x.k === 'M';
    var inner = '<span class="c" style="background:' + (masukRow ? 'var(--green-bg)' : 'var(--icon-bg)') + '">' + svg(ikonUntuk(x), masukRow ? '#157F3D' : '#0F766E') + '</span>' +
      '<span class="m"><span class="t">' + esc(x.d) + '</span><span class="s">' + (masukRow ? 'Pemasukan' : esc(x.je) + ' · ' + (x.r ? '<span style="display:inline-flex;align-items:center;gap:3px;vertical-align:-2px">' + svg('clip', '#6B7280', 12, 2) + 'Nota</span>' : 'Tunai')) + '</span></span>' +
      '<span class="a num" style="color:' + (masukRow ? 'var(--green)' : 'var(--ink)') + '">' + (masukRow ? '+' : '−') + rp(x.j) + '</span>';
    h += masukRow ? '<div class="tx">' + inner + '</div>' : '<button class="tx" data-act="detail" data-i="' + S.urutan.indexOf(x) + '">' + inner + '</button>';
  });
  if (!S.semua && urut.length > TAMPIL) h += '<button class="more" data-act="semua">Lihat ' + (urut.length - TAMPIL) + ' transaksi lainnya</button>';
  return h;
}

function renderTahunan() {
  var years = daftarTahun(), y = S.tahun, cur = S.data.hariIni.slice(0, 4);
  var h = chips(years.map(function (v) { return { v: v, t: v }; }), y, 'tahun');
  var tx = S.data.tx.filter(function (x) { return x.t.slice(0, 4) === y; });
  var awal = saldoSebelum(y + '-01-01'), masuk = sum(tx, 'M'), keluar = sum(tx, 'K'), akhir = awal + masuk - keluar;
  h += ringkasan(masuk, keluar, y === cur ? 'Saldo saat ini' : 'Saldo akhir ' + y, 'Saldo awal ' + rp(awal) + ' (1 Jan)', akhir);
  // grafik batang saldo akhir per bulan
  var vals = [], s = awal, lastM = y === cur ? +S.data.hariIni.slice(5, 7) : 12;
  for (var mo = 1; mo <= lastM; mo++) {
    var mm = y + '-' + String(mo).padStart(2, '0');
    var t2 = tx.filter(function (x) { return ym(x.t) === mm; });
    s += sum(t2, 'M') - sum(t2, 'K'); vals.push(s);
  }
  var W = 358, H = 160, bw = 18, max = Math.max.apply(null, vals.concat([1]));
  var bars = '';
  vals.forEach(function (v, i) {
    var x = 4 + i * (W - 8 - bw) / 11, hh = Math.max(3, Math.max(v, 0) / max * (H - 40));
    var akhir = i === vals.length - 1;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (H - 18 - hh).toFixed(1) + '" width="' + bw + '" height="' + hh.toFixed(1) + '" rx="4" fill="' + (akhir ? '#0F766E' : '#B7DDD8') + '"><title>' + BULAN[i] + ': Rp ' + rp(v) + '</title></rect>';
    // angka saldo (juta) di atas setiap batang
    bars += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 18 - hh - 5).toFixed(1) + '" font-size="10" text-anchor="middle" fill="' + (akhir ? '#0F766E' : '#4B5563') + '"' + (akhir ? ' font-weight="600"' : '') + '>' + (v / 1e6).toFixed(1).replace('.', ',') + '</text>';
  });
  h += '<div class="sec"><span class="t">Saldo akhir per bulan</span><span class="s">juta Rp</span></div>';
  h += '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Grafik saldo akhir per bulan ' + y + '">' + bars + '<line x1="0" y1="' + (H - 18) + '" x2="' + W + '" y2="' + (H - 18) + '" stroke="#ECEEF0"/></svg>';
  h += '<div class="months">'; 'JFMAMJJASOND'.split('').forEach(function (c) { h += '<span style="width:' + bw + 'px;text-align:center">' + c + '</span>'; }); h += '</div></div>';
  var jenis = perJenis(tx.filter(function (x) { return x.k === 'K'; }));
  h += '<div class="sec"><span class="t">Pengeluaran per jenis</span><span class="s">' + y + '</span></div><div style="padding:10px 16px 0">';
  if (!jenis.length) h += '<div class="empty">Belum ada pengeluaran.</div>';
  else {
    h += '<div class="bar" style="height:10px;border-radius:5px;margin-bottom:6px">';
    jenis.forEach(function (j) { h += '<div style="width:' + j.p + '%;background:' + j.c + '"></div>'; });
    h += '</div>';
    jenis.forEach(function (j) { h += '<div class="jrow"><span class="dot" style="width:10px;height:10px;border-radius:5px;background:' + j.c + '"></span><span style="flex-grow:1">' + esc(j.n) + '</span><span style="font-size:12px;color:var(--muted)">' + Math.round(j.p) + '%</span><span class="num" style="width:100px;text-align:right">' + rp(j.v) + '</span></div>'; });
  }
  return h + '</div>';
}

function footer() {
  var rk = S.data.rekening;
  var bank = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>';
  var wa = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#157F3D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-.8-.4-1.4-1-1.8-1.8l.8-1-1-2L9 9.5z" fill="#157F3D" stroke="none"/></svg>';
  var chev = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A9B0B7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var h = '<div class="f-sec" id="infaq"><span class="t">Infaq untuk musholla</span>';
  h += '<p class="p">Bagi Bapak/Ibu yang ingin berinfaq, dapat langsung memasukkan ke kotak amal musholla atau melalui transfer ke rekening berikut:</p></div>';
  h += '<div class="f-rows">';
  if (rk && rk.no) {
    h += '<div class="tx"><span class="c" style="background:var(--icon-bg)">' + bank + '</span><span class="m"><span class="rx num" style="font-size:17px;font-weight:600;letter-spacing:.4px">' + esc(rk.no) + '</span><span class="s">' + esc(rk.bank) + ' · a.n. ' + esc(rk.an) + '</span></span>';
    h += '<button class="pill" data-act="salin" aria-label="Salin nomor rekening">Salin</button></div>';
  }
  if (S.data.adaWa) h += '<button class="tx" data-act="wa"><span class="c" style="background:var(--green-bg)">' + wa + '</span><span class="m"><span class="t">Konfirmasi via WhatsApp</span><span class="s">Kirim bukti transfer ke takmir</span></span>' + chev + '</button>';
  h += '</div><p class="f-note">Mohon konfirmasi setelah melakukan transfer untuk memudahkan pencatatan, karena saat ini belum tersedia rekening khusus atas nama musholla.</p>';
  h += '<div class="tutup"><span class="t">Terima kasih</span><p class="p">' + esc(INTRO_FOOT) + '</p>';
  h += '<div class="kutip"><span class="kar rx" lang="ar" dir="rtl">جزاكم الله خيرا كثيرا</span><span class="s">Semoga Allah membalas dengan kebaikan yang banyak</span></div>';
  h += '<span class="hormat">Hormat kami,<br><b>Takmir Musholla Cluster The Trust</b></span></div>';
  // Bar atas sudah ditutup: tawaran pasang pindah ke paling bawah, tidak menempel.
  if (!Pasang.terpasang() && !Pasang.tampilBar()) {
    h += '<button class="tx f-pasang" data-act="pasang"><span class="c" style="overflow:hidden"><img src="img/app-icon2-192.png" alt="" width="40" height="40"></span><span class="m"><span class="t">Pasang aplikasi di HP</span><span class="s">Buka kas dan Dzikir dari layar utama</span></span>' + chev + '</button>';
  }
  return h;
}

// ---------- detail ----------
function bukaDetail(i, dariRiwayat) {
  var x = S.urutan[i]; if (!x) return;
  // Catat sebagai langkah di riwayat browser, supaya tombol Back HP menutup detail, bukan halaman.
  if (!dariRiwayat) {
    var st = { detail: i };
    try { if (S.detail == null) history.pushState(st, ''); else history.replaceState(st, ''); } catch (e) {}
  }
  S.detail = i;
  var h = '<div class="page" role="dialog" aria-modal="true" aria-label="Detail transaksi"><div class="inner">';
  h += '<div class="topbar"><button class="icon-btn" data-act="tutup" aria-label="Kembali">' + svg('back', '#fff', 22, 2) + '</button>Detail transaksi</div>';
  h += '<div class="dsheet"><div style="padding:28px 16px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">';
  h += '<span style="width:56px;height:56px;border-radius:28px;background:var(--icon-bg);display:flex;align-items:center;justify-content:center">' + svg(ikonUntuk(x), '#0F766E', 26) + '</span>';
  h += '<span style="font-size:15px;font-weight:500;padding-top:4px">' + esc(x.d) + '</span><span class="rx num" style="font-size:30px;font-weight:600">−Rp ' + rp(x.j) + '</span></div>';
  h += '<div style="padding:8px 16px 0"><div class="dl"><span>Tanggal</span><span>' + tglPanjang(x.t) + '</span></div><div class="dl"><span>Jenis</span><span>' + esc(x.je) + '</span></div>';
  if (x.ke) h += '<div class="dl"><span>Keterangan</span><span>' + esc(x.ke) + '</span></div>';
  h += '</div><div style="padding:20px 16px 0;display:flex;flex-direction:column;gap:8px"><span style="font-size:14px;font-weight:600">Nota</span>';
  if (x.r) h += '<button class="foto" id="foto" data-act="perbesar" aria-label="Perbesar foto nota"><svg class="spin" width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#E5E7EB" stroke-width="3"/><path d="M12 3a9 9 0 0 1 9 9" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/></svg></button>';
  else h += '<div class="foto" style="min-height:72px;cursor:default">Pembayaran tunai, tidak ada foto nota.</div>';
  h += '</div><div style="margin-top:auto;padding:20px 16px 24px;display:flex;gap:12px">';
  h += '<button class="btn-soft" data-act="det-prev"' + (i > 0 ? '' : ' disabled') + '>‹ Sebelumnya</button><button class="btn-soft" data-act="det-next"' + (i < S.urutan.length - 1 ? '' : ' disabled') + '>Berikutnya ›</button>';
  h += '</div></div></div></div>';
  document.getElementById('layer').innerHTML = h;
  document.body.style.overflow = 'hidden';
  if (x.r) muatFoto(x.r);
}
function muatFoto(r) {
  var show = function (f) {
    var el = document.getElementById('foto');
    if (!el || !S.urutan[S.detail] || S.urutan[S.detail].r !== r) return;
    el.innerHTML = '<img alt="Foto nota" src="data:' + f.mime + ';base64,' + f.data + '">';
  };
  if (S.foto[r]) return show(S.foto[r]);
  api({ api: 'foto', baris: r }, 20000).then(function (f) { S.foto[r] = f; show(f); }).catch(function () {
    var el = document.getElementById('foto');
    if (el && S.urutan[S.detail] && S.urutan[S.detail].r === r) { el.innerHTML = 'Foto belum bisa dimuat. Ketuk untuk mencoba lagi.'; el.dataset.act = 'ulang-foto'; }
  });
}
function tutupDetail() { document.getElementById('layer').innerHTML = ''; document.body.style.overflow = ''; S.detail = null; }
function tutupViewer() { var v = document.querySelector('.viewer'); if (v) v.remove(); }
function mundur() {
  if (history.state && history.state.detail != null) history.back();
  else { tutupViewer(); tutupDetail(); }
}
window.addEventListener('popstate', function (e) {
  var st = e.state || {};
  if (!st.pasang) Pasang.tutup();
  if (!st.viewer) tutupViewer();
  if (st.detail == null) { if (S.detail != null) tutupDetail(); }
  else if (S.detail !== st.detail && S.urutan[st.detail]) bukaDetail(st.detail, true);
});

// ---------- pasang aplikasi (PWA) ----------
var Pasang = (function () {
  var tawaran = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tawaran = e; });
  window.addEventListener('appinstalled', function () {
    tawaran = null; var b = document.querySelector('.pbar'); if (b) b.remove();
    var f = document.querySelector('.f-pasang'); if (f) f.remove();
    toast('Aplikasi terpasang di layar utama');
  });
  var ua = navigator.userAgent || '';
  var iphone = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var dalamApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)/.test(ua);
  function terpasang() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  var ikBagikan = '<span class="ik"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F766E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg></span>';
  var ikMenu = '<span class="ik"><svg width="18" height="18" viewBox="0 0 24 24" fill="#0F766E"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></span>';
  function petunjuk() {
    var langkah;
    if (iphone) langkah = ['Buka halaman ini di <b>Safari</b>.', 'Ketuk tombol Bagikan ' + ikBagikan + ' di bagian bawah layar.', 'Pilih <b>Tambah ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.'];
    else if (dalamApp) langkah = ['Ketuk menu ' + ikMenu + ' di pojok kanan atas, lalu pilih <b>Buka di Chrome</b> (atau Buka di browser).', 'Di Chrome, ketuk menu ' + ikMenu + ' lagi.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.'];
    else langkah = ['Ketuk menu ' + ikMenu + ' di pojok kanan atas browser.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.', 'Ketuk <b>Instal</b>.'];
    var bg = document.createElement('div'); bg.className = 'lembar-bg';
    bg.innerHTML = '<div class="lembar" role="dialog" aria-modal="true" aria-label="Cara memasang aplikasi"><h3>Pasang aplikasi di HP</h3><ol><li>' + langkah.join('</li><li>') + '</li></ol><button class="btn" data-tutup-lembar>Mengerti</button></div>';
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.hasAttribute('data-tutup-lembar')) kembali(); });
    document.body.appendChild(bg);
    try { history.pushState({ pasang: true }, ''); } catch (e) {}
  }
  function kembali() { if (history.state && history.state.pasang) history.back(); else tutup(); }
  function tutup() { var b = document.querySelector('.lembar-bg'); if (b) b.remove(); }
  function mulai() {
    if (tawaran) {
      var t = tawaran; tawaran = null;
      try { var pr = t.prompt(); if (pr && pr.catch) pr.catch(petunjuk); } catch (e) { petunjuk(); }
      return;
    }
    petunjuk();
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  // Bar di atas: tidak tampil kalau sudah terpasang, atau ditutup dalam 14 hari terakhir.
  var KUNCI_TUTUP = 'kasPasangTutup.v1';
  function tampilBar() {
    if (terpasang()) return false;
    var t = 0; try { t = +localStorage.getItem(KUNCI_TUTUP) || 0; } catch (e) {}
    return Date.now() - t > 14 * 864e5;
  }
  function tutupBar() {
    try { localStorage.setItem(KUNCI_TUTUP, String(Date.now())); } catch (e) {}
    var b = document.querySelector('.pbar'); if (b) b.remove();
    if (window.S && S.data) render();
  }
  return { mulai: mulai, tutup: tutup, terpasang: terpasang, tampilBar: tampilBar, tutupBar: tutupBar };
})();

// ---------- aksi ----------
function salin() {
  var no = (S.data && S.data.rekening && S.data.rekening.no) || ''; if (!no) return;
  var ok = function () { toast('Nomor rekening disalin'); };
  var manual = function () {
    var ta = document.createElement('textarea'); ta.value = no; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); var done = false; try { done = document.execCommand('copy'); } catch (e) {} ta.remove();
    done ? ok() : toast('Tekan lama nomor rekening untuk menyalin: ' + no);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(no).then(ok, manual); else manual();
}
function bukaWa(btn) {
  var w = window.open('', '_blank'); btn.disabled = true;
  api({ api: 'wa' }).then(function (d) { btn.disabled = false; if (w) w.location.href = d.url; else location.href = d.url; })
    .catch(function () { btn.disabled = false; if (w) w.close(); toast('WhatsApp belum bisa dibuka, coba lagi.'); });
}
function bagikan() {
  var base = location.origin + location.pathname, url, teks;
  if (S.tab === 'tahunan') { url = base + '?tab=tahunan&tahun=' + S.tahun; teks = 'Laporan kas Musholla Abu Bakar tahun ' + S.tahun + ': ' + url; }
  else { url = base + '?bulan=' + S.bulan; teks = 'Laporan kas Musholla Abu Bakar bulan ' + namaBulan(S.bulan) + ': ' + url; }
  var wa = function () { window.open('https://wa.me/?text=' + encodeURIComponent(teks), '_blank'); };
  if (navigator.share) navigator.share({ title: 'Laporan Kas Musholla Abu Bakar', text: teks }).catch(function (e) { if (e && e.name !== 'AbortError') wa(); });
  else wa();
}
function simpanUrl() {
  var p = S.tab === 'tahunan' ? { tab: 'tahunan', tahun: S.tahun } : { bulan: S.bulan };
  try { history.replaceState(history.state, '', '?' + new URLSearchParams(p).toString()); } catch (e) {}
}

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el) return;
  var a = el.dataset.act;
  if (a === 'tab') { S.tab = el.dataset.v; S.semua = false; render(); simpanUrl(); }
  else if (a === 'pilih') { if (S.tab === 'bulanan') S.bulan = el.dataset.v; else S.tahun = el.dataset.v; S.semua = false; S.filter = 'semua'; render(); simpanUrl(); }
  else if (a === 'semua') { S.semua = true; render(); }
  else if (a === 'filter') { S.filter = el.dataset.v; render(); }
  else if (a === 'infaq') { var el2 = document.getElementById('infaq'); if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  else if (a === 'share') bagikan();
  else if (a === 'dzikir') { if (window.Dzikir) Dzikir.bukaHub(); }
  else if (a === 'detail') bukaDetail(+el.dataset.i);
  else if (a === 'det-prev') bukaDetail(S.detail - 1);
  else if (a === 'det-next') bukaDetail(S.detail + 1);
  else if (a === 'tutup') mundur();
  else if (a === 'ulang-foto') { el.dataset.act = 'perbesar'; el.textContent = 'Memuat…'; muatFoto(S.urutan[S.detail].r); }
  else if (a === 'perbesar') {
    var img = el.querySelector('img'); if (!img) return;
    var v = document.createElement('div'); v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Foto nota');
    v.innerHTML = '<img alt="Foto nota" src="' + img.src + '"><button class="icon-btn" aria-label="Tutup foto">' + svg('close', '#fff', 22, 2) + '</button>';
    v.addEventListener('click', function () { mundur(); }); document.body.appendChild(v);
    try { history.pushState({ detail: S.detail, viewer: true }, ''); } catch (e) {}
  }
  else if (a === 'salin') salin();
  else if (a === 'pasang') Pasang.mulai();
  else if (a === 'pasang-tutup') Pasang.tutupBar();
  else if (a === 'wa') bukaWa(el);
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && (S.detail != null || document.querySelector('.viewer'))) mundur();
});

// ---------- mulai ----------
function gagal() {
  var hs = document.querySelector('.h-s'); if (hs) hs.textContent = 'Data belum bisa dimuat';
  document.querySelector('.sheet').innerHTML = '<div class="center"><span style="width:72px;height:72px;border-radius:36px;background:var(--icon-bg);display:flex;align-items:center;justify-content:center">' + svg('receipt', '#0F766E', 32) + '</span>' +
    '<span style="font-size:18px;font-weight:600">Laporan belum bisa dimuat</span><span style="font-size:14px;color:var(--muted);line-height:1.5">Periksa koneksi internet Anda, lalu coba lagi. Kalau masih gagal, silakan hubungi takmir.</span>' +
    '<button class="btn" style="width:auto;padding:0 28px" onclick="location.reload()">Coba lagi</button></div>';
}
function mulai(d) {
  var pertama = !S.data;
  S.data = d;
  var list = daftarBulan();
  if (pertama) {
    var lalu = nextMonth(bulanIni(), -1);
    S.bulan = list.indexOf(AWAL.bulan) >= 0 ? AWAL.bulan : (list.indexOf(lalu) >= 0 ? lalu : list[list.length - 1]);
    S.tahun = AWAL.tahun && daftarTahun().indexOf(AWAL.tahun) >= 0 ? AWAL.tahun : bulanIni().slice(0, 4);
  } else if (list.indexOf(S.bulan) < 0) S.bulan = list[list.length - 1];
  render();
}
try { if (history.state && history.state.detail != null) history.replaceState(null, ''); } catch (e) {}
(function () {
  // 1) data tersimpan di HP (instan), 2) salinan data.json dari GitHub (cepat),
  // 3) data terbaru dari Apps Script di belakang layar.
  var kunci = function (d) { return d && d.tx ? JSON.stringify([d.saldoAwal, d.tx, d.rekening, d.adaWa]) : ''; };
  var tampil = '', liveSudah = false;
  var pakai = function (d, sumber) {
    if (!d || !d.tx) return false;
    var k = kunci(d);
    S.dariSimpanan = sumber !== 'live';
    if (k !== tampil || sumber === 'live') { tampil = k; mulai(d); }
    return true;
  };
  var simpan = null;
  try { simpan = JSON.parse(localStorage.getItem(SIMPAN) || 'null'); } catch (e) {}
  pakai(simpan, 'hp');
  var salinan = fetch('data.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (!liveSudah) pakai(d, 'salinan'); return d; }).catch(function () { return null; });
  api({ api: 'laporan' }).then(function (d) {
    liveSudah = true;
    try { localStorage.setItem(SIMPAN, JSON.stringify(d)); } catch (e) {}
    pakai(d, 'live');
  }).catch(function () {
    salinan.then(function (d) {
      S.liveGagal = true;
      if (S.data) { S.dariSimpanan = false; render(); }
      else if (!pakai(d, 'salinan')) gagal();
      else { S.dariSimpanan = false; render(); }
    });
  });
})();
