// Alamat data diisi oleh config.js, yang dibuat GitHub Actions dari secret KAS_API_URL.
var API = (window.KAS_CONFIG && window.KAS_CONFIG.api) || '';
var Q = new URLSearchParams(location.search);
var AWAL = {
  bulan: /^\d{4}-\d{2}$/.test(Q.get('bulan') || '') ? Q.get('bulan') : '',
  tab: Q.get('tab') === 'tahunan' ? 'tahunan' : (Q.get('bulan') ? 'bulanan' : (function () { try { return localStorage.getItem('kasTab.v1') === 'tahunan' ? 'tahunan' : 'bulanan'; } catch (e) { return 'bulanan'; } })()),
  tahun: /^\d{4}$/.test(Q.get('tahun') || '') ? Q.get('tahun') : ''
};
var SIMPAN = 'kasMushollaAbuBakar.v1';
var INTRO_FOOT = "Kami mengucapkan terima kasih kepada seluruh jamaah dan donatur yang telah mendukung kegiatan dan operasional musholla. Semoga Allah Ta'ala menerima amal kebaikan Bapak/Ibu sekalian dan memberikan balasan yang berlipat ganda.";
var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
var BLN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
var SHADES = ['#0F766E', '#2E9C91', '#5DB5AB', '#94CEC7', '#C5E5E1', '#DDEFEC'];
var TAMPIL = 5;

var S = { data: null, tab: AWAL.tab, view: 'kas', bulan: '', tahun: '', semua: false, foto: {}, urutan: [], detail: null, prg: null, dariSimpanan: false };
var HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var WARNA_PRG = [['#E7F1FB', '#1D5FA8'], ['#FDE7F0', '#B42363'], ['#E7F6EC', '#157F3D'], ['#FFF3D6', '#9A6700'], ['#EEF2FF', '#4338CA']];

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
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  kanopi: '<path d="M2 10l10-5 10 5"/><path d="M4 9v11M20 9v11M2 20h20"/>',
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lokasi: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  koin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5v1.5M12 16v1.5"/>',
  chat: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20z"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  quran: '<path d="M3 5.5c3-1 6-.6 9 1.5 3-2.1 6-2.5 9-1.5v9c-3-1-6-.6-9 1.5-3-2.1-6-2.5-9-1.5z"/><path d="M12 7v9"/><path d="M7 21l10-3.5M17 21L7 17.5"/>',
  // kerudung dan peci: dari Hugeicons (koleksi gratis, lisensi MIT) lewat Iconify; peci tanpa jenggot dan kerah disambung.
  kerudung: '<g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5a3 3 0 0 0-3 3v2a3 3 0 1 0 6 0V8a3 3 0 0 0-3-3Z"/><path d="M15 10c0 2.5-.32 4.4-3.733 6S7 19.833 7 21"/><path stroke-linecap="round" d="M9 8h6"/><path d="M17.802 7.519C17.802 4.47 15.205 2 12 2S6.198 4.47 6.198 7.519c0 2.098-.738 5.95-3.14 8.916c-.747.923-1.12 1.384-1.05 1.809c.072.425.472.685 1.272 1.205c5.236 3.401 12.204 3.401 17.44 0c.8-.52 1.2-.78 1.271-1.205c.072-.425-.302-.886-1.05-1.81c-2.4-2.965-3.139-6.817-3.139-8.915Z"/></g>',
  peci: '<g fill="none"><path stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="m15.5 9.058l.421-2.155C16.416 4.366 14.523 2 12 2S7.584 4.366 8.079 6.903l.42 2.155C8.834 10.768 10.3 12 12 12c1.702 0 3.167-1.231 3.5-2.942Z"/><path stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="M10 14c-3.244.927-4.865 1.39-5.854 2.584a5 5 0 0 0-.271.36C3.117 18.048 3.014 19.458 3 22m11-8c3.244.927 4.865 1.39 5.854 2.584q.144.174.271.36c.759 1.105.861 2.515.875 5.056"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 6h8"/><path stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="M10 11.6V14l2 2.4 2-2.4v-2.4M12 16.4V20"/></g>',
  uluran: '<path d="M12 11.5s-3.5-2.2-3.5-4.7A1.9 1.9 0 0 1 12 5.6a1.9 1.9 0 0 1 3.5 1.2c0 2.5-3.5 4.7-3.5 4.7z"/><path d="M2 14h3.5l4 1.6h3.2a1.4 1.4 0 0 1 0 2.8H9"/><path d="M5.5 20H10l7.6-3.6a1.5 1.5 0 0 0-1.1-2.8L13 15"/>'
};
function svg(name, color, size, sw) {
  return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" color="' + color + '" fill="none" stroke="' + color + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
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
function jt(n) { return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, '').replace('.', ',') + ' jt'; }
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
function daftarProgram() { return S.data && Array.isArray(S.data.program) ? S.data.program : null; }
function programDilihat() { try { return !!localStorage.getItem('kasProgramDilihat.v1'); } catch (e) { return true; } }
function saldoKini() { var d = S.data; return d.saldoAwal + sum(d.tx, 'M') - sum(d.tx, 'K'); }
function statusData() {
  var tx = S.data.tx, lastT = tx.length ? tx.reduce(function (a, x) { return x.t > a ? x.t : a; }, tx[0].t) : '';
  if (S.dariSimpanan) return '<svg class="spin" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#E5E7EB" stroke-width="3"/><path d="M12 3a9 9 0 0 1 9 9" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/></svg>Memeriksa data terbaru…';
  if (S.liveGagal && S.data.salinan) return 'Data per ' + waktuSalinan(S.data.salinan);
  return lastT ? 'Per ' + tglPanjang(lastT) : '';
}
var IKON_DZIKIR = '<svg width="24" height="24" viewBox="0 0 24 24" color="#fff" aria-hidden="true"><g fill="currentColor" stroke="none" transform="scale(0.042254)"><g transform="translate(0.000000,568.000000) scale(0.100000,-0.100000)"><path d="M1485 5322 c-82 -19 -175 -97 -227 -192 -32 -56 -32 -56 -143 -52 -137 5 -207 -20 -290 -107 -101 -105 -107 -132 -106 -524 0 -187 -4 -348 -9 -357 -7 -14 -22 -16 -95 -12 -178 9 -330 -96 -388 -268 -17 -52 -18 -105 -17 -905 1 -1076 -23 -963 273 -1260 261 -263 237 -184 237 -762 0 -452 1 -471 20 -495 28 -37 94 -53 145 -35 77 27 74 -1 77 577 3 515 3 515 -25 572 -46 95 -106 166 -260 312 -226 214 -201 89 -208 1051 -4 539 -2 836 5 868 20 97 120 141 178 80 44 -49 57 -131 61 -393 4 -270 17 -320 109 -408 51 -49 52 -50 208 -127 63 -31 122 -61 130 -66 8 -5 26 -14 40 -20 137 -58 228 -166 256 -302 21 -104 38 -130 98 -147 57 -16 105 -1 142 43 42 49 24 174 -45 317 -26 56 -207 250 -232 250 -7 0 -20 6 -28 14 -16 14 -119 67 -176 91 -16 6 -50 22 -75 34 -25 11 -48 21 -52 21 -14 0 -78 49 -104 80 -27 32 -27 32 -18 210 5 98 6 220 2 272 -8 123 -10 996 -1 1038 8 43 74 110 108 110 33 0 102 -35 114 -58 6 -11 13 -327 17 -802 7 -754 8 -786 27 -818 50 -84 165 -81 218 6 17 29 18 77 23 934 3 497 5 908 5 915 1 7 16 26 34 43 49 47 127 41 171 -13 34 -43 35 -60 27 -372 -4 -157 8 -1476 14 -1502 7 -29 76 -73 115 -73 39 0 108 44 114 73 3 12 7 371 9 798 4 864 1 821 71 859 59 31 149 -10 169 -76 9 -32 9 -44 9 -943 -1 -674 -3 -648 60 -692 43 -31 97 -30 141 4 61 46 62 56 49 386 -15 352 -15 492 -1 586 5 39 13 95 17 125 16 113 127 160 198 84 34 -35 34 -35 34 -1140 0 -1267 12 -1126 -105 -1249 -144 -152 -147 -174 -143 -925 3 -635 -1 -606 86 -634 59 -20 103 -6 147 45 27 32 27 32 23 628 -3 664 -8 623 82 718 43 46 59 42 113 -28 47 -62 47 -62 47 -667 0 -601 0 -605 22 -639 52 -85 187 -80 222 8 20 50 24 1146 5 1258 -14 76 -49 137 -142 241 -107 120 -98 9 -94 1236 4 1165 2 1135 60 1176 38 27 87 17 135 -27 37 -33 37 -33 40 -565 4 -579 4 -579 61 -619 39 -28 103 -28 142 0 62 44 60 4 62 863 2 768 2 784 22 806 46 51 95 61 148 30 72 -43 69 -4 75 -878 5 -783 5 -783 40 -811 59 -49 109 -48 167 3 35 31 35 31 36 936 2 990 -1 943 61 995 43 36 107 35 149 -3 31 -27 31 -27 35 -946 6 -1007 2 -952 66 -997 55 -39 140 -20 177 41 17 28 18 85 25 828 6 797 6 797 39 824 62 53 119 43 174 -29 28 -36 28 -36 29 -800 0 -887 21 -785 -181 -873 -368 -160 -548 -352 -572 -611 -6 -66 -5 -67 30 -105 33 -36 39 -39 90 -39 95 0 109 18 147 185 19 84 68 150 152 206 43 28 83 49 283 146 157 75 226 132 272 221 24 48 24 53 26 335 2 315 6 333 72 376 55 36 143 0 164 -67 15 -47 17 -1659 2 -1712 -16 -60 -72 -126 -218 -259 -121 -110 -223 -224 -223 -248 0 -5 -10 -30 -22 -56 -34 -71 -30 -1053 4 -1089 47 -50 132 -53 187 -7 30 25 30 25 33 497 4 583 -17 516 237 767 295 290 273 189 273 1239 0 915 0 915 -67 1021 -80 127 -177 180 -329 180 -91 0 -105 2 -110 18 -3 9 -5 170 -4 357 2 332 2 341 -20 387 -12 26 -22 51 -22 56 0 23 -123 132 -177 156 -60 28 -171 37 -254 21 -36 -7 -37 -6 -67 47 -42 72 -100 129 -175 169 -87 47 -253 50 -329 5 -55 -32 -143 -124 -162 -171 -20 -46 -27 -49 -148 -46 -242 5 -381 -138 -397 -409 -6 -95 -6 -95 -81 -92 -78 4 -185 -13 -210 -33 -68 -53 -89 -57 -137 -24 -25 18 -62 36 -82 40 -99 25 -127 27 -163 17 -56 -16 -68 -1 -68 83 0 177 -81 319 -222 389 -60 30 -67 31 -174 29 -124 -3 -129 -1 -149 47 -21 50 -107 137 -168 169 -54 29 -200 43 -272 27z"/></g></g></svg>';
function render() {
  var prog = daftarProgram();
  if (S.view === 'program' && !prog) S.view = 'kas';
  var h = Pasang.tampilBar() ? '<div class="pbar" role="region" aria-label="Pasang aplikasi"><button class="x" data-act="pasang-tutup" aria-label="Tutup">×</button><img src="img/app-icon2-192.png" alt=""><span class="m"><b>Pasang aplikasi Abu Bakar</b><span>Buka kas dan Dzikir dari layar utama</span></span><button class="pill" data-act="pasang">Pasang</button></div>' : '';
  h += '<div class="hero">';
  h += '<div class="h-top"><img class="logo" src="img/logo-white.png" alt="Musholla Abu Bakar, Cluster The Trust The Oso">' + tanggalHeader() + '</div>';
  h += '<div class="actions" role="group" aria-label="Menu">';
  h += '<button class="act" data-act="kas" aria-pressed="' + (S.view === 'kas') + '"><span class="c">' + svg('wallet', '#fff', 22) + '</span>Kas</button>';
  if (prog) h += '<button class="act" data-act="program" aria-pressed="' + (S.view === 'program') + '"><span class="c">' + svg('cal', '#fff', 22) + (programDilihat() ? '' : '<span class="baru2">Baru</span>') + '</span>Program</button>';
  h += '<button class="act" data-act="dzikir"><span class="c">' + IKON_DZIKIR + (window.Dzikir && !Dzikir.sudahDilihat() ? '<span class="baru">Baru</span>' : '') + '</span>Dzikir</button>';
  h += '<button class="act" data-act="infaq"><span class="c">' + svg('heart', '#fff', 22) + '</span>Infaq</button>';
  h += '<button class="act" data-act="share"><span class="c">' + svg('share', '#fff', 22) + '</span>Bagikan</button>';
  h += '</div></div><div class="sheet">';
  if (S.view === 'program') h += renderProgram(prog);
  else {
    h += (window.Dzikir ? Dzikir.banner() : '') + stripProgram(prog);
    h += '<div class="lap" id="laporan">Laporan kas</div>';
    h += '<div class="saldo"><span class="m"><span class="t">Saldo kas saat ini</span><span class="s">' + statusData() + '</span></span><span class="v rx num">Rp ' + rp(saldoKini()) + '</span></div>';
    h += '<div class="tabs" role="tablist" aria-label="Pilih laporan"><button role="tab" data-act="tab" data-v="bulanan" aria-selected="' + (S.tab === 'bulanan') + '">Bulanan</button><button role="tab" data-act="tab" data-v="tahunan" aria-selected="' + (S.tab === 'tahunan') + '">Tahunan</button></div>';
    h += S.tab === 'bulanan' ? renderBulanan() : renderTahunan();
  }
  h += (S.view === 'program' ? '' : '<div class="sep"></div>' + footer()) + '</div>';
  // Simpan posisi geser chip sebelum digambar ulang, supaya deretan chip tidak melompat.
  var lama = document.querySelector('.chips'), geserLama = lama ? lama.scrollLeft : null, kunciLama = S.kunciChip;
  var strip = document.querySelector('.pstrip'), geserStrip = strip ? strip.scrollLeft : 0;
  document.getElementById('app').innerHTML = h;
  var st2 = document.querySelector('.pstrip'); if (st2) st2.scrollLeft = geserStrip;
  amatiWaInfaq();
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

function ringkasBaris(masuk, keluar, labelAkhir, akhir) {
  return '<div class="ringkas"><span><span class="l">Masuk</span><span class="v num" style="color:var(--green)">+' + rp(masuk) + '</span></span>' +
    '<span><span class="l">Keluar</span><span class="v num" style="color:' + (keluar ? 'var(--red)' : 'var(--ink)') + '">' + (keluar ? '−' : '') + rp(keluar) + '</span></span>' +
    '<span><span class="l">' + labelAkhir + '</span><span class="v num">' + rp(akhir) + '</span></span></div>';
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
  var h = '<div class="abu">' + chips(list.map(function (v) { return { v: v, t: chipBulan(v) }; }), m, 'bulan');
  var tx = S.data.tx.filter(function (x) { return ym(x.t) === m; });
  var awal = saldoSebelum(m + '-01'), masuk = sum(tx, 'M'), keluar = sum(tx, 'K'), akhir = awal + masuk - keluar;
  h += ringkasBaris(masuk, keluar, berjalan ? 'Saldo berjalan' : 'Saldo akhir', akhir);
  var jenis = perJenis(tx.filter(function (x) { return x.k === 'K'; }));
  if (jenis.length) {
    h += '<div class="stack"><span class="l">Pengeluaran per jenis</span><div class="bar">';
    jenis.forEach(function (j) { h += '<div style="width:' + j.p + '%;background:' + j.c + '"></div>'; });
    h += '</div><div class="legend">';
    jenis.forEach(function (j) { h += '<span><span class="dot" style="background:' + j.c + '"></span>' + esc(j.n) + ' ' + jt(j.v) + '</span>'; });
    h += '</div></div>';
  }
  h += '</div>';
  var kel = tx.filter(function (x) { return x.k === 'K'; });
  h += '<div class="sec" style="padding-top:22px"><span class="t">Mutasi ' + BULAN[+m.slice(5, 7) - 1] + '</span><span class="s">' + tx.length + ' transaksi</span></div>';
  if (!tx.length) return h + '<div class="empty">Belum ada transaksi di bulan ini.</div>';
  // Filter hanya di daftar lengkap (setelah "Lihat semua transaksi"), supaya beranda tetap tenang.
  var f = S.semua ? (S.filter || 'semua') : 'semua';
  var nM = tx.length - kel.length, nK = kel.length;
  if (S.semua) h += '<div class="seg" role="group" aria-label="Saring mutasi">' +
    '<button data-act="filter" data-v="semua" aria-pressed="' + (f === 'semua') + '">Semua</button>' +
    '<button data-act="filter" data-v="M" aria-pressed="' + (f === 'M') + '">Masuk ' + nM + '</button>' +
    '<button data-act="filter" data-v="K" aria-pressed="' + (f === 'K') + '">Keluar ' + nK + '</button></div>';
  var urut = tx.filter(function (x) { return f === 'semua' || x.k === f; }).sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; });
  S.urutan = urut.filter(function (x) { return x.k === 'K'; });
  if (!urut.length) return h + '<div class="empty">Tidak ada transaksi ' + (f === 'M' ? 'masuk' : 'keluar') + ' di bulan ini.</div>';
  var tampil = S.semua ? urut : urut.slice(0, TAMPIL), hari = '';
  h += '<div class="mutasi">';
  tampil.forEach(function (x) {
    if (x.t !== hari) { hari = x.t; h += '<div class="tgl">' + tglPanjang(x.t) + '</div>'; }
    var masukRow = x.k === 'M';
    var inner = '<span class="m"><span class="t">' + esc(x.d) + '</span><span class="s">' + (masukRow ? 'Pemasukan' : esc(x.je)) + '</span></span>' +
      '<span class="a num" style="color:' + (masukRow ? 'var(--green)' : 'var(--ink)') + '">' + (masukRow ? '+' : '−') + rp(x.j) + '</span>';
    h += masukRow ? '<div class="mrow">' + inner + '<span class="chev"></span></div>' : '<button class="mrow" data-act="detail" data-i="' + S.urutan.indexOf(x) + '">' + inner + '<span class="chev">' + svg('chev', '#C4C9CE', 16, 2) + '</span></button>';
  });
  h += '</div>';
  if (!S.semua && urut.length > TAMPIL) h += '<button class="more" data-act="semua">Lihat semua transaksi</button>';
  return h;
}

function renderTahunan() {
  var years = daftarTahun(), y = S.tahun, cur = S.data.hariIni.slice(0, 4);
  var h = '<div class="abu">' + chips(years.map(function (v) { return { v: v, t: v }; }), y, 'tahun');
  var tx = S.data.tx.filter(function (x) { return x.t.slice(0, 4) === y; });
  var awal = saldoSebelum(y + '-01-01'), masuk = sum(tx, 'M'), keluar = sum(tx, 'K'), akhir = awal + masuk - keluar;
  h += ringkasBaris(masuk, keluar, 'Saldo akhir ' + y, akhir) + '</div>';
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

// ---------- tanggal di header (dihitung di HP) ----------
var BULAN_H = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];
function tanggalHijriah(d) {
  var cal = ['islamic-umalqura', 'islamic'];
  for (var i = 0; i < cal.length; i++) {
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-' + cal[i], { day: 'numeric', month: 'numeric', year: 'numeric' });
      if (f.resolvedOptions().calendar.indexOf('islamic') !== 0) continue;
      var o = {}; f.formatToParts(d).forEach(function (x) { o[x.type] = x.value; });
      var m = +o.month, y = parseInt(o.year, 10);
      if (m >= 1 && m <= 12 && y > 1400) return +o.day + ' ' + BULAN_H[m - 1] + ' ' + y + ' H';
    } catch (e) {}
  }
  return '';
}
function tanggalHeader() {
  var d = new Date(), hr = HARI[d.getDay()];
  var masehi = hr + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
  var hj = tanggalHijriah(d);
  return '<span class="h-tgl"><b>' + masehi + '</b>' + (hj ? '<span>' + hj + '</span>' : '') + '</span>';
}
(function () { var el = document.querySelector('.h-tgl'); if (el) el.outerHTML = tanggalHeader(); })();

// ---------- program ----------
function hariIniNama() { var t = S.data.hariIni; return HARI[new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)).getDay()]; }
function hariTeks(h, pendek) {
  h = h || [];
  var urut = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Ahad'], idx = h.map(function (x) { return urut.indexOf(x); });
  var beruntun = h.length > 2 && idx.every(function (v, i) { return i === 0 || v === idx[i - 1] + 1; });
  if (beruntun) return pendek ? h[0].slice(0, 3) + ' sampai ' + h[h.length - 1].slice(0, 3) : h[0] + ' sampai ' + h[h.length - 1];
  return h.join(', ');
}
function jamMulai(j) { return String(j || '').split(/\s+sampai\s+|\s*[-–]\s*/)[0]; }
function warnaPrg(p) { var rutin = daftarProgram().filter(function (x) { return x.jenis === 'rutin'; }); return WARNA_PRG[Math.max(0, rutin.indexOf(p)) % WARNA_PRG.length]; }
function ikonPrg(p) { if (p.jenis === 'dana') return 'uluran'; var n = p.nama.toLowerCase(); return /tpq|tpa|anak|iqro|ummi/.test(n) ? 'quran' : /ibu|wanita|muslimah|akhwat|putri/.test(n) ? 'kerudung' : /bapak|pria|ikhwan|putra/.test(n) ? 'peci' : /tahsin|kajian|ta.lim|ngaji/.test(n) ? 'orang' : 'cal'; }
function hariIniAda(p) { return p.jenis === 'rutin' && (p.hari || []).indexOf(hariIniNama()) >= 0; }
function persen(p) { return p.target ? Math.min(100, Math.round(p.terkumpul / p.target * 100)) : 0; }
function progres(p, kelas) { return '<div class="prog' + (kelas ? ' ' + kelas : '') + '"><div style="width:' + persen(p) + '%"></div></div>'; }
function jadwal(p, pendek) { var a = hariTeks(p.hari, pendek), b = pendek ? jamMulai(p.jam) : p.jam; return [a, b].filter(Boolean).join(pendek ? ', ' : ', '); }
function cariPrg(id) { return (daftarProgram() || []).filter(function (p) { return String(p.id) === String(id); })[0]; }

var GRADASI_PRG = ['linear-gradient(to right,#fff 0%,#EAF3FD 35%,#C9DEF6 100%)', 'linear-gradient(to right,#fff 0%,#FDEEF4 35%,#F5C9DA 100%)', 'linear-gradient(to right,#fff 0%,#EAF7EE 35%,#C3E7CF 100%)', 'linear-gradient(to right,#fff 0%,#FFF6E0 35%,#F7DFA6 100%)', 'linear-gradient(to right,#fff 0%,#EEF0FF 35%,#CDD3FA 100%)'];
function gradasiPrg(p) { var rutin = daftarProgram().filter(function (x) { return x.jenis === 'rutin'; }); return GRADASI_PRG[Math.max(0, rutin.indexOf(p)) % GRADASI_PRG.length]; }
function stripProgram(prog) {
  if (!prog || !prog.length) return '';
  var dana = prog.filter(function (p) { return p.jenis === 'dana'; }), rutin = prog.filter(function (p) { return p.jenis === 'rutin'; });
  var h = '<div class="sec ps"><span class="t">Program berjalan</span></div>';
  // penggalangan dana: kartu unggulan selebar layar, paling menonjol
  dana.forEach(function (p) {
    h += '<div class="pdu" role="button" tabindex="0" data-act="prg" data-id="' + p.id + '"><span class="bg-ik">' + svg('uluran', '#064E48', 180, .85) + '</span>';
    h += '<span class="t">' + esc(p.nama) + '</span>';
    if (p.target) h += '<span class="bar"><span style="width:' + persen(p) + '%"></span></span>';
    h += '<span class="bawah"><span><b class="num">Rp ' + jt(p.terkumpul) + '</b>' + (p.target ? ' dari Rp ' + jt(p.target) + ' · ' + persen(p) + '%' : ' terkumpul') + '</span><button class="pill" data-act="ikut" data-id="' + p.id + '">Ikut berwakaf</button></span></div>';
  });
  if (rutin.length) {
    h += '<div class="pstrip" role="list"' + (dana.length ? ' style="margin-top:12px"' : '') + '>';
    rutin.forEach(function (p) {
      var w = warnaPrg(p);
      h += '<button class="pk" role="listitem" data-act="prg" data-id="' + p.id + '" style="background:' + gradasiPrg(p) + '"><span class="bg-ik">' + svg(ikonPrg(p), w[1], 96, 1.5) + '</span><span class="m"><span class="t" style="color:' + w[1] + '">' + esc(p.nama) + (hariIniAda(p) ? '<span class="hari-ini">Hari ini</span>' : '') + '</span><span class="s">' + esc(jadwal(p, true)) + '</span></span></button>';
    });
    h += '</div>';
  }
  return h + '<div class="sep"></div>';
}

function kartuDanaBesar(p) {
  var h = '<button class="pdana" data-act="prg" data-id="' + p.id + '">';
  h += '<span class="pfoto kecil" data-foto-prg="' + (p.foto ? p.id : '') + '">' + svg('kanopi', '#0F766E', 36) + '</span>';
  h += '<span class="isi"><span class="atas"><span class="t">' + esc(p.nama) + '</span><span class="s">' + p.n + ' pewakaf</span></span>';
  if (p.ringkas) h += '<span class="d">' + esc(p.ringkas) + '</span>';
  if (p.target) h += progres(p);
  h += '<span class="bawah"><span><b class="num">Rp ' + rp(p.terkumpul) + '</b>' + (p.target ? ' dari Rp ' + jt(p.target) : ' terkumpul') + '</span>' + (p.target ? '<span>' + persen(p) + '%</span>' : '') + '</span>';
  h += '<span class="lnk">Lihat rincian dan cara berwakaf ›</span></span></button>';
  return h;
}

function renderProgram(prog) {
  var dana = prog.filter(function (p) { return p.jenis === 'dana'; }), rutin = prog.filter(function (p) { return p.jenis === 'rutin'; });
  var h = '';
  if (!prog.length) return '<div class="empty">Belum ada program yang ditampilkan.</div>';
  if (dana.length) { h += '<div class="p-lbl">Penggalangan dana</div>'; dana.forEach(function (p) { h += kartuDanaBesar(p); }); }
  if (rutin.length) {
    h += '<div class="p-lbl">Kegiatan rutin</div><div class="p-list">';
    rutin.forEach(function (p) {
      var w = warnaPrg(p);
      h += '<button class="tx" data-act="prg" data-id="' + p.id + '"><span class="c" style="width:44px;height:44px;border-radius:22px;background:' + w[0] + '">' + svg(ikonPrg(p), w[1], 22) + '</span><span class="m"><span class="t" style="font-weight:600">' + esc(p.nama) + '</span><span class="s">' + esc([hariTeks(p.hari), jamMulai(p.jam)].filter(Boolean).join(' · ')) + '</span></span>' + (hariIniAda(p) ? '<span class="hari-ini">Hari ini</span>' : '') + svg('chev', '#A9B0B7', 18, 2) + '</button>';
    });
    h += '</div>';
  }
  setTimeout(muatFotoPrgSemua, 0);
  return h;
}

function infoRow(ikon, label, nilai) {
  if (!nilai) return '';
  return '<div class="tx"><span class="c" style="background:var(--icon-bg)">' + svg(ikon, '#0F766E') + '</span><span class="m"><span class="s">' + label + '</span><span style="font-size:15px;font-weight:500">' + esc(nilai) + '</span></span></div>';
}
function bukaPrg(id, dariRiwayat) {
  var p = cariPrg(id); if (!p) return;
  if (!dariRiwayat) { try { if (S.prg == null) history.pushState({ prg: p.id }, ''); else history.replaceState({ prg: p.id }, ''); } catch (e) {} }
  S.prg = p.id;
  var h = '<div class="page" role="dialog" aria-modal="true" aria-label="' + esc(p.nama) + '"><div class="inner">';
  h += '<div class="topbar"><button class="icon-btn" data-act="tutup-prg" aria-label="Kembali">' + svg('back', '#fff', 22, 2) + '</button>' + esc(p.nama) + '</div>';
  if (p.jenis === 'rutin' && p.ringkas) h += '<div class="p-hero">' + esc(p.ringkas) + '</div>';
  h += '<div class="dsheet' + (p.jenis === 'rutin' && p.ringkas ? '' : ' rapat') + '">';
  if (p.foto || p.jenis === 'dana') h += '<div class="pfoto" data-foto-prg="' + (p.foto ? p.id : '') + '">' + svg(ikonPrg(p), '#0F766E', 44) + '</div>';
  if (p.jenis === 'dana') {
    h += '<div class="p-dana"><span class="t">' + esc(p.nama) + '</span>';
    h += '<span class="kumpul"><span class="v rx num">Rp ' + rp(p.terkumpul) + '</span><span class="s">terkumpul</span></span>';
    if (p.target) h += progres(p, 'besar');
    h += '<div class="stats">' + (p.target ? '<span><span class="l">Target</span><span class="v num">Rp ' + jt(p.target) + '</span></span><span><span class="l">Kurang</span><span class="v num">Rp ' + jt(Math.max(0, p.target - p.terkumpul)) + '</span></span>' : '') + '<span><span class="l">Pewakaf</span><span class="v num">' + p.n + ' orang</span></span></div>';
    if (p.tenggat) h += '<span class="s">Target terkumpul ' + esc(p.tenggat) + '</span>';
    if (p.terpakai) h += '<span class="s">Sudah dipakai Rp ' + rp(p.terpakai) + ', sisa Rp ' + rp(p.terkumpul - p.terpakai) + '</span>';
    h += '</div>';
    if (p.ket) h += '<div class="p-sec">Tentang wakaf ini</div><p class="p p-ket">' + esc(p.ket) + '</p>';
    if (p.rincian && p.rincian.length) {
      h += '<div class="p-sec">Rencana penggunaan</div><div class="p-tbl">';
      p.rincian.forEach(function (r) { h += '<div class="dl"><span>' + esc(r.r) + '</span><span class="num">Rp ' + rp(r.j) + '</span></div>'; });
      h += '</div>';
    }
    h += '<div class="p-sec" style="display:flex;justify-content:space-between;align-items:baseline">Wakaf masuk<span style="font-size:12px;font-weight:400;color:var(--muted)">' + p.n + ' transaksi</span></div><div class="p-list" id="p-masuk">' + daftarMasuk(p, false) + '</div>';
    h += '<div class="p-bar"><button class="btn" data-act="ikut" data-id="' + p.id + '">Ikut berwakaf</button></div>';
  } else {
    h += '<div class="p-list" style="margin-top:8px">' + infoRow('jam', 'Jadwal', jadwal(p)) + infoRow('orang', 'Untuk', p.untuk) + infoRow('lokasi', 'Tempat', p.tempat) + infoRow('koin', 'Infaq', p.infaq) + infoRow('book', 'Pengajar', p.pengajar) + infoRow('chat', 'Kontak', p.kn) + '</div>';
    if (p.ket) h += '<div class="p-sec">Tentang program</div><p class="p p-ket">' + esc(p.ket) + '</p>';
    if (p.wa) h += '<div class="p-bar"><button class="btn" data-act="wa-prg" data-id="' + p.id + '">Tanya atau daftar via WhatsApp</button></div>';
  }
  h += '</div></div></div>';
  document.getElementById('layer').innerHTML = h;
  document.body.style.overflow = 'hidden';
  muatFotoPrgSemua();
  if (p.wa) siapkanWa('p' + p.id, { api: 'wa', program: p.id });
}
function daftarMasuk(p, semua) {
  if (!p.masuk || !p.masuk.length) return '<div class="empty" style="padding:20px 16px">Belum ada wakaf masuk. Jadilah yang pertama.</div>';
  var list = semua ? p.masuk : p.masuk.slice(0, 5), h = '';
  list.forEach(function (x) {
    h += '<div class="tx"><span class="c" style="background:var(--green-bg)">' + svg('heart', '#157F3D') + '</span><span class="m"><span class="t">' + esc(x.n) + '</span><span class="s">' + tglPanjang(x.t) + '</span></span><span class="a num" style="color:var(--green)">+' + rp(x.j) + '</span></div>';
  });
  if (!semua && p.masuk.length > 5) h += '<button class="more" data-act="masuk-semua" data-id="' + p.id + '">Lihat ' + (p.masuk.length - 5) + ' lainnya</button>';
  return h;
}
function tutupPrg() { tutupIkut(); document.getElementById('layer').innerHTML = ''; document.body.style.overflow = ''; S.prg = null; }
function mundurPrg() { if (history.state && history.state.prg != null) history.back(); else tutupPrg(); }

function bukaIkut(id) {
  var p = cariPrg(id), rk = S.data.rekening; if (!p) return;
  var bank = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F766E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>';
  var h = '<div class="lembar" role="dialog" aria-modal="true" aria-label="Ikut berwakaf"><h3>Ikut berwakaf</h3><p class="p" style="margin-top:-6px">Transfer ke rekening berikut, lalu kirim konfirmasi lewat WhatsApp supaya tercatat untuk ' + esc(p.nama) + '.</p><div class="f-rows" style="margin:0 -20px">';
  if (rk && rk.no) h += '<div class="tx"><span class="c" style="background:var(--icon-bg)">' + bank + '</span><span class="m"><span class="rx num" style="font-size:17px;font-weight:600;letter-spacing:.4px">' + esc(rk.no) + '</span><span class="s">' + esc(rk.bank) + ' · a.n. ' + esc(rk.an) + '</span></span><button class="pill" data-act="salin" aria-label="Salin nomor rekening">Salin</button></div>';
  if (p.wa) h += '<button class="tx" data-act="wa-prg" data-id="' + p.id + '"><span class="c" style="background:var(--green-bg)">' + svg('chat', '#157F3D') + '</span><span class="m"><span class="t">Konfirmasi wakaf via WhatsApp</span><span class="s">Pesan sudah terisi, tinggal lengkapi</span></span>' + svg('chev', '#A9B0B7', 18, 2) + '</button>';
  h += '</div><p class="f-note" style="padding:0">Dana wakaf dicatat terpisah dari kas operasional dan hanya dipakai untuk program ini.</p><button class="btn-soft" style="flex:none" data-act="tutup-ikut">Tutup</button></div>';
  var bg = document.createElement('div'); bg.className = 'lembar-bg ikut'; bg.innerHTML = h;
  bg.addEventListener('click', function (e) { if (e.target === bg) mundurIkut(); });
  document.body.appendChild(bg);
  try { history.pushState({ prg: p.id, ikut: true }, ''); } catch (e) {}
}
function tutupIkut() { var b = document.querySelector('.lembar-bg.ikut'); if (b) b.remove(); }
function mundurIkut() { if (history.state && history.state.ikut) history.back(); else tutupIkut(); }

function muatFotoPrgSemua() {
  [].forEach.call(document.querySelectorAll('[data-foto-prg]'), function (el) {
    var id = el.getAttribute('data-foto-prg'); if (!id || el.dataset.sudah) return;
    el.dataset.sudah = '1';
    var show = function (f) { el.innerHTML = '<img alt="" src="data:' + f.mime + ';base64,' + f.data + '">'; el.classList.add('ada'); };
    if (S.foto['p' + id]) return show(S.foto['p' + id]);
    api({ api: 'foto', program: id }, 20000).then(function (f) { S.foto['p' + id] = f; if (document.body.contains(el)) show(f); }).catch(function () {});
  });
}
// Link WhatsApp disiapkan lebih dulu (saat halaman program dibuka atau baris infaq terlihat),
// supaya saat tombol diketuk WhatsApp langsung terbuka tanpa halaman kosong.
var WA = {};
function siapkanWa(kunci, params) {
  if (WA[kunci]) return WA[kunci].janji;
  var o = WA[kunci] = { url: '' };
  o.janji = api(params).then(function (d) { o.url = d.url; return d.url; }, function (e) { delete WA[kunci]; throw e; });
  o.janji.catch(function () {});
  return o.janji;
}
function bukaLinkWa(btn, kunci, params) {
  var siap = WA[kunci] && WA[kunci].url;
  if (siap) { var w = window.open(siap, '_blank'); if (w) { try { w.opener = null; } catch (e) {} } else location.href = siap; return; }
  // belum siap: tunggu sebentar, lalu buka di halaman ini (tanpa tab kosong)
  btn.disabled = true; toast('Membuka WhatsApp…');
  siapkanWa(kunci, params).then(function (url) { btn.disabled = false; location.href = url; })
    .catch(function () { btn.disabled = false; toast('WhatsApp belum bisa dibuka, coba lagi.'); });
}
function bukaWaPrg(btn) { bukaLinkWa(btn, 'p' + btn.dataset.id, { api: 'wa', program: btn.dataset.id }); }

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
  if (!st.ikut) tutupIkut();
  if (st.prg == null) { if (S.prg != null) tutupPrg(); }
  else if (S.prg !== st.prg && cariPrg(st.prg)) bukaPrg(st.prg, true);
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
function bukaWa(btn) { bukaLinkWa(btn, 'infaq', { api: 'wa' }); }
function amatiWaInfaq() {
  var el = document.querySelector('[data-act="wa"]'); if (!el || WA.infaq) return;
  if (!window.IntersectionObserver) return siapkanWa('infaq', { api: 'wa' });
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); siapkanWa('infaq', { api: 'wa' }); } }, { rootMargin: '300px' });
  io.observe(el);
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
  if (a === 'tab') { S.tab = el.dataset.v; S.semua = false; try { localStorage.setItem('kasTab.v1', S.tab); } catch (e2) {} render(); simpanUrl(); }
  else if (a === 'kas') { if (S.view !== 'kas') { S.view = 'kas'; render(); } window.scrollTo(0, 0); }
  else if (a === 'program') {
    try { localStorage.setItem('kasProgramDilihat.v1', '1'); } catch (e2) {}
    S.view = 'program'; render(); window.scrollTo(0, 0);
  }
  else if (a === 'prg') bukaPrg(el.dataset.id);
  else if (a === 'tutup-prg') mundurPrg();
  else if (a === 'ikut') bukaIkut(el.dataset.id);
  else if (a === 'tutup-ikut') mundurIkut();
  else if (a === 'wa-prg') bukaWaPrg(el);
  else if (a === 'masuk-semua') { var pp = cariPrg(el.dataset.id), box = document.getElementById('p-masuk'); if (pp && box) box.innerHTML = daftarMasuk(pp, true); }
  else if (a === 'pilih') { if (S.tab === 'bulanan') S.bulan = el.dataset.v; else S.tahun = el.dataset.v; S.semua = false; S.filter = 'semua'; render(); simpanUrl(); }
  else if (a === 'semua') { S.semua = true; render(); }
  else if (a === 'filter') { S.filter = el.dataset.v; render(); }
  else if (a === 'infaq') { if (S.view !== 'kas') { S.view = 'kas'; render(); } var el2 = document.getElementById('infaq'); if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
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
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pdu')) { e.preventDefault(); bukaPrg(e.target.dataset.id); return; }
  if (e.key !== 'Escape') return;
  if (document.querySelector('.lembar-bg.ikut')) mundurIkut();
  else if (S.detail != null || document.querySelector('.viewer')) mundur();
  else if (S.prg != null) mundurPrg();
});

// ---------- mulai ----------
function gagal() {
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
  if (S.prg != null) { if (cariPrg(S.prg)) bukaPrg(S.prg, true); else tutupPrg(); }
}
try { if (history.state && history.state.detail != null) history.replaceState(null, ''); } catch (e) {}
(function () {
  // 1) data tersimpan di HP (instan), 2) salinan data.json dari GitHub (cepat),
  // 3) data terbaru dari Apps Script di belakang layar.
  var kunci = function (d) { return d && d.tx ? JSON.stringify([d.saldoAwal, d.tx, d.rekening, d.adaWa, d.program]) : ''; };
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
