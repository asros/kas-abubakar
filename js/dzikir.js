// Fitur Dzikir & Doa untuk halaman laporan kas Musholla Abu Bakar.
// Data bacaan: data/dzikir-*.json (sumber Bekal Islam). Progres disimpan di HP (localStorage).
(function () {
  var KOLEKSI = [
    { id: 'pagi', file: 'data/dzikir-pagi.json', judul: 'Dzikir Pagi', ikon: 'sun', bg: '#FFF3D6', fg: '#9A6700', ket: 'dibaca di pagi hari' },
    { id: 'petang', file: 'data/dzikir-petang.json', judul: 'Dzikir Petang', ikon: 'sunset', bg: '#FDE7DE', fg: '#B54708', ket: 'dibaca di petang hari' },
    { id: 'sholat', file: 'data/dzikir-setelah-sholat.json', judul: 'Dzikir Setelah Sholat', ikon: 'mosque', bg: '#E7F1FB', fg: '#1D5FA8', ket: 'termasuk witir dan dhuha' }
  ];
  var JUMLAH = { pagi: 19, petang: 17, sholat: 12 };
  var IKON = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    sunset: '<path d="M3 18h18M5 21h14M12 3v6M8.5 8.5L12 12l3.5-3.5"/><path d="M6 18a6 6 0 0 1 12 0"/>',
    mosque: '<path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M2 21h20M12 3v2M10 21v-4a2 2 0 0 1 4 0v4"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>'
  };
  // Ikon bacaan rutin: terisi gradasi, di dalam lingkaran lembut.
  function ikon3d(jenis, uid) {
    var g = { pagi: ['#FFD45C', '#F59E0B'], petang: ['#FDBA74', '#EA580C'], sholat: ['#7DD3FC', '#2563EB'] }[jenis], id = 'dzg' + jenis + uid, u = 'url(#' + id + ')';
    var b;
    if (jenis === 'pagi') b = '<circle cx="12" cy="12" r="5" fill="' + u + '"/><g stroke="' + u + '" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g><circle cx="10.4" cy="10.4" r="1.6" fill="#fff" opacity=".55"/>';
    else if (jenis === 'petang') b = '<path d="M5 16a7 7 0 0 1 14 0z" fill="' + u + '"/><rect x="3" y="17" width="18" height="2.2" rx="1.1" fill="' + u + '"/><rect x="6" y="20.4" width="12" height="1.8" rx=".9" fill="' + u + '" opacity=".6"/><g stroke="' + u + '" stroke-width="2" stroke-linecap="round"><path d="M12 4v3M5.6 7.6l1.6 1.6M18.4 7.6l-1.6 1.6"/></g><ellipse cx="10" cy="12.6" rx="1.8" ry="1.1" fill="#fff" opacity=".5"/>';
    else b = '<path d="M12 3.5c-3.9 2-6.5 4.8-6.5 8.3V21h13v-9.2c0-3.5-2.6-6.3-6.5-8.3z" fill="' + u + '"/><path d="M12 1.8v2.4" stroke="' + u + '" stroke-width="2" stroke-linecap="round"/><path d="M10 21v-4a2 2 0 0 1 4 0v4z" fill="#fff" opacity=".85"/><ellipse cx="9.6" cy="10" rx="1.4" ry="2.4" fill="#fff" opacity=".45"/>';
    return '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient></defs>' + b + '</svg>';
  }
  function ik(n, c, s, w) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IKON[n] + '</svg>'; }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var CACHE = {}, D = { koleksi: null, i: 0, hitung: 0, data: null, buka: {} };
  var KUNCI = 'kasDzikir.v1';
  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function simpanan() { try { return JSON.parse(localStorage.getItem(KUNCI) || '{}'); } catch (x) { return {}; } }
  function tulis(o) { try { localStorage.setItem(KUNCI, JSON.stringify(o)); } catch (x) {} }
  function progres(id) { var s = simpanan(); var p = s.progres && s.progres[id]; return p && p.tanggal === hariIni() ? p : null; }
  function simpanProgres() {
    var s = simpanan(); s.progres = s.progres || {};
    s.progres[D.koleksi.id] = { tanggal: hariIni(), i: D.i, hitung: D.hitung, selesai: !!D.selesai };
    tulis(s);
  }
  function ukuran() { return simpanan().ukuran || 1; }
  var UKURAN = [26, 30, 36];

  function muat(k) {
    if (CACHE[k.id]) return Promise.resolve(CACHE[k.id]);
    return fetch(k.file).then(function (r) { return r.json(); }).then(function (d) { CACHE[k.id] = d; JUMLAH[k.id] = d.dzikir.length; return d; });
  }
  function target(x) { var m = String(x.dibaca || '').match(/(\d+)\s*x/i); return m ? Math.max(1, +m[1]) : 1; }

  // teks Arab: koma Arab pakai Amiri (di font Madinah tampil seperti tanda waqaf)
  function arab(t) { return e(t).replace(/،/g, '<span class="ar-koma">،</span>'); }
  var RE_AR = /^[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿\s.,:;!?()"“”'’\-–﴿﴾0-9٠-٩]+$/;
  function campur(t) {
    // paragraf yang seluruhnya huruf Arab ditampilkan dengan font Arab, kanan ke kiri
    return String(t || '').split('\n').map(function (l) {
      if (!l.trim()) return '';
      return RE_AR.test(l) && /[؀-ۿ]/.test(l) ? '<p class="ar ar-sm" dir="rtl" lang="ar">' + arab(l) + '</p>' : '<p>' + e(l) + '</p>';
    }).join('');
  }

  // ---------- lapisan halaman ----------
  function pasang(h) {
    var el = document.getElementById('dz');
    if (!el) { el = document.createElement('div'); el.id = 'dz'; document.body.appendChild(el); }
    el.innerHTML = h; document.body.style.overflow = h ? 'hidden' : '';
    var pg = el.querySelector('.page'); if (pg) pg.scrollTop = 0;
  }
  function tutup() { pasang(''); D.koleksi = null; }
  // kedalaman riwayat fitur dzikir, supaya "Kembali ke beranda" mundur tepat ke halaman laporan
  function dalam() { return (history.state && history.state.dz && history.state.d) || 0; }
  function dorong(st) { st.d = dalam() + 1; try { history.pushState(st, ''); } catch (x) {} }

  window.Dzikir = {
    sudahDilihat: function () { return !!simpanan().dilihat; },
    banner: function () {
      var j = new Date().getHours(), k = null;
      if (j >= 4 && j < 11) k = KOLEKSI[0]; else if (j >= 15 && j < 19) k = KOLEKSI[1];
      if (!k) return '';
      var p = progres(k.id);
      if (p && p.selesai) return '';
      var sub = p ? 'Lanjutkan dari no. ' + (p.i + 1) + ' dari ' + JUMLAH[k.id] : JUMLAH[k.id] + ' bacaan';
      return '<button class="dz-banner" data-dz="baca" data-k="' + k.id + '"><span class="c" style="background:#FFE8B0">' + ik(k.ikon, '#9A6700', 22) + '</span>' +
        '<span class="m"><span class="t">Waktunya ' + k.judul.toLowerCase() + '</span><span class="s">' + sub + '</span></span><span class="go">' + (p ? 'Lanjut' : 'Mulai') + '</span></button>';
    },
    bukaHub: function (dariRiwayat) {
      var s = simpanan(); if (!s.dilihat) { s.dilihat = 1; tulis(s); }
      [].forEach.call(document.querySelectorAll('.baru'), function (b) { b.remove(); });
      if (!dariRiwayat) dorong({ dz: 'hub' });
      D.koleksi = null;
      var h = '<div class="page" role="dialog" aria-modal="true" aria-label="Dzikir dan Doa"><div class="inner">';
      h += '<div class="topbar"><button class="icon-btn" data-dz="kembali" aria-label="Kembali">' + ik('left', '#fff', 22, 2) + '</button>Dzikir &amp; Doa</div>';
      h += '<div class="dz-ayat"><span class="ar" dir="rtl" lang="ar">أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ</span><span class="arti">“Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.” (QS. Ar-Ra’d: 28)</span></div>';
      h += '<div class="dsheet"><div class="dz-lbl">Pilih bacaan</div>';
      KOLEKSI.forEach(function (k) {
        var p = progres(k.id), pill = '';
        if (p && p.selesai) pill = '<span class="dz-pill ok">' + ik('check', '#157F3D', 14, 2.4) + 'Selesai</span>';
        else if (p) pill = '<span class="dz-pill">Lanjut ' + (p.i + 1) + '/' + JUMLAH[k.id] + '</span>';
        h += '<button class="dz-kol" data-dz="baca" data-k="' + k.id + '"><span class="c bulat" style="background:radial-gradient(circle at 30% 25%,#fff 0%,' + k.bg + ' 70%)">' + ikon3d(k.id, 'hub') + '</span>' +
          '<span class="m"><span class="t">' + k.judul + '</span><span class="s">' + JUMLAH[k.id] + ' bacaan, ' + k.ket + '</span></span>' + pill + ik('right', '#9CA3AF', 18, 2) + '</button>';
      });
      h += '<div class="dz-sumber">Sumber bacaan, terjemahan, dan penjelasan: Bekal Islam (bekalislam.online).</div></div></div></div>';
      pasang(h);
    },
    bukaBaca: function (id, dariRiwayat) {
      var k = KOLEKSI.filter(function (x) { return x.id === id; })[0]; if (!k) return;
      if (!dariRiwayat) dorong({ dz: 'baca', k: id });
      muat(k).then(function (d) {
        D.koleksi = k; D.data = d; D.buka = {};
        var p = progres(k.id);
        if (p && !p.selesai) { D.i = Math.min(p.i, d.dzikir.length - 1); D.hitung = p.hitung || 0; } else { D.i = 0; D.hitung = 0; }
        D.selesai = false;
        tampilBaca(true);
      }).catch(function () { toast('Bacaan belum bisa dimuat. Periksa koneksi internet.'); });
    }
  };

  function tampilBaca(awal) {
    var k = D.koleksi, list = D.data.dzikir, x = list[D.i], n = list.length, tg = target(x), uk = UKURAN[ukuran() - 1] || 30;
    var tuntas = D.hitung >= tg;
    var s = simpanan();
    var h = '<div class="page dz-baca" role="dialog" aria-modal="true" aria-label="' + e(k.judul) + '"><div class="inner">';
    h += '<div class="topbar"><button class="icon-btn" data-dz="kembali" aria-label="Kembali">' + ik('left', '#fff', 22, 2) + '</button>' +
      '<span style="flex-grow:1">' + e(k.judul) + ' <span class="dz-no">· ' + (D.i + 1) + '/' + n + '</span></span>' +
      '<button class="dz-aa" data-dz="aa" aria-label="Ubah ukuran huruf">Aa</button></div>';
    h += '<div class="dz-prog"><div style="width:' + ((D.i + 1) / n * 100).toFixed(1) + '%"></div></div>';
    h += '<div class="dsheet"><div class="dz-isi" id="dzIsi">';
    h += '<div class="dz-judul"><span>' + e(x.judul) + '</span>' + (x.dibaca ? '<span class="dz-chip">' + e(x.dibaca) + '</span>' : '') + '</div>';
    if (x.pengantar) h += '<div class="dz-teks">' + campur(x.pengantar) + '</div>';
    if (x.arab) h += '<p class="ar dz-arab" dir="rtl" lang="ar" style="font-size:' + uk + 'px">' + arab(x.arab) + '</p>';
    if (x.latin) h += '<p class="dz-latin">' + e(x.latin) + '</p>';
    if (x.terjemahan) h += '<p class="dz-arti"><b>Artinya:</b> ' + e(x.terjemahan) + '</p>';
    [['keutamaan', 'Keutamaan'], ['penjelasan', 'Penjelasan'], ['referensi', 'Referensi']].forEach(function (b) {
      if (!x[b[0]]) return;
      var o = !!D.buka[b[0]];
      h += '<div class="dz-lipat"><button data-dz="lipat" data-b="' + b[0] + '" aria-expanded="' + o + '">' + b[1] + ik(o ? 'up' : 'down', '#6B7280', 18, 2) + '</button>' +
        (o ? '<div class="dz-teks">' + campur(x[b[0]]) + '</div>' : '') + '</div>';
    });
    if (!s.petunjukGeser) h += '<div class="dz-hint">Geser ke kiri atau kanan untuk pindah bacaan</div>';
    h += '</div><div class="dz-bar">' +
      '<button class="dz-nav" data-dz="prev" aria-label="Bacaan sebelumnya"' + (D.i > 0 ? '' : ' disabled') + '>' + ik('left', '#1F2933', 22, 2) + '</button>' +
      '<button class="dz-hitung" data-dz="hitung" aria-label="Hitung bacaan, ' + Math.min(D.hitung, tg) + ' dari ' + tg + '">' +
      (tuntas ? ik('check', '#fff', 26, 2.6) + '<span class="k">' + tg + '/' + tg + '</span>' : '<span class="n">' + D.hitung + '/' + tg + '</span><span class="k">Ketuk</span>') + '</button>' +
      '<button class="dz-nav' + (tuntas ? ' siap' : '') + '" data-dz="next" aria-label="' + (D.i < n - 1 ? 'Bacaan berikutnya' : 'Selesai') + '">' + ik('right', tuntas ? '#0F766E' : '#1F2933', 22, 2) + '</button>' +
      '</div></div></div></div>';
    var el = document.getElementById('dz');
    var lama = el && el.querySelector('.page'), y = lama && !awal ? lama.scrollTop : 0;
    pasang(h);
    var pg = document.querySelector('#dz .page'); if (pg && y) pg.scrollTop = y;
    pasangGeser();
    simpanProgres();
  }

  function pindah(arah) {
    var n = D.data.dzikir.length, j = D.i + arah;
    if (j < 0) return;
    if (j >= n) return selesai();
    var lama = document.querySelector('#dz .dsheet'), r = lama && lama.getBoundingClientRect();
    var klon = lama && !kurangiGerak() ? lama.cloneNode(true) : null;
    D.i = j; D.hitung = 0; D.buka = {};
    var s = simpanan(); if (!s.petunjukGeser) { s.petunjukGeser = 1; tulis(s); }
    tampilBaca(true);
    if (klon) balikHalaman(klon, r, arah);
  }

  function kurangiGerak() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  // Halaman lama digambar di atas halaman baru, lalu dibalik seperti halaman buku.
  // Berikutnya: berporos di tepi kiri. Sebelumnya: berporos di tepi kanan.
  function balikHalaman(klon, r, arah) {
    [].forEach.call(document.querySelectorAll('.dz-flip-wadah, .dz-flip-bawah'), function (x) { x.remove(); });
    var bar = document.querySelector('#dz .dz-bar');
    var atas = Math.max(r.top, 0), bawah = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    if (bawah - atas < 40) return;
    [].forEach.call(klon.querySelectorAll('.dz-bar, [id]'), function (x) { if (x.classList.contains('dz-bar')) x.remove(); else x.removeAttribute('id'); });
    klon.style.cssText = 'position:absolute;left:0;right:0;top:' + (r.top - atas) + 'px;margin:0;border-radius:0';
    var gaya = 'left:' + r.left + 'px;top:' + atas + 'px;width:' + r.width + 'px;height:' + (bawah - atas) + 'px';
    var bayang = document.createElement('div'); bayang.className = 'dz-flip-bawah'; bayang.style.cssText = gaya;
    // wadah memotong halaman yang sedang dibalik supaya tidak menutupi judul dan tombol hitung
    var wadah = document.createElement('div'); wadah.className = 'dz-flip-wadah'; wadah.style.cssText = gaya;
    var hal = document.createElement('div'); hal.className = 'dz-flip' + (arah < 0 ? ' prev' : '');
    hal.style.borderRadius = r.top > atas - 1 ? '20px 20px 0 0' : '0';
    hal.appendChild(klon); wadah.appendChild(hal);
    document.body.appendChild(bayang); document.body.appendChild(wadah);
    var bersih = function () { wadah.remove(); bayang.remove(); };
    hal.addEventListener('animationend', function (ev) { if (ev.target === hal) bersih(); });
    setTimeout(bersih, 700);
  }

  function selesai() {
    var k = D.koleksi, n = D.data.dzikir.length;
    D.selesai = true; D.i = n - 1; simpanProgres();
    try { history.replaceState({ dz: 'selesai', k: k.id, d: dalam() }, ''); } catch (x) {}
    var h = '<div class="page" role="dialog" aria-modal="true" aria-label="' + e(k.judul) + ' selesai"><div class="inner">';
    h += '<div class="topbar"><button class="icon-btn" data-dz="kembali" aria-label="Kembali">' + ik('left', '#fff', 22, 2) + '</button>' + e(k.judul) + '</div>';
    h += '<div class="dsheet" style="margin-top:12px"><div class="dz-selesai"><span class="c">' + ik('check', '#157F3D', 44, 2.4) + '</span>' +
      '<span class="ar" dir="rtl" lang="ar" style="font-size:32px;color:#0F766E">الْحَمْدُ لِلَّهِ</span>' +
      '<span class="t">' + e(k.judul) + ' selesai</span><span class="s">' + n + ' bacaan telah dibaca hari ini.<br>Semoga Allah menerima amal ibadah kita.</span></div>' +
      '<div class="dz-akhir"><button class="btn" data-dz="hub">Kembali ke Dzikir &amp; Doa</button><button class="btn-soft" style="flex:none;width:100%;height:48px;border-radius:24px" data-dz="beranda">Kembali ke beranda</button></div>' +
      '</div></div></div>';
    pasang(h);
  }

  function pasangGeser() {
    var isi = document.getElementById('dzIsi'); if (!isi) return;
    var x0 = null, y0 = 0;
    isi.addEventListener('touchstart', function (ev) {
      var t = ev.touches[0];
      x0 = t.clientX < 24 || t.clientX > window.innerWidth - 24 ? null : t.clientX; y0 = t.clientY; // tepi layar: biarkan untuk gestur Back
    }, { passive: true });
    isi.addEventListener('touchend', function (ev) {
      if (x0 == null) return;
      var t = ev.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dy) < 40) pindah(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-dz]'); if (!el) return;
    var a = el.dataset.dz;
    if (a === 'hub') { if (history.state && history.state.dz) { history.replaceState({ dz: 'hub', d: dalam() }, ''); window.Dzikir.bukaHub(true); } else window.Dzikir.bukaHub(); }
    else if (a === 'baca') window.Dzikir.bukaBaca(el.dataset.k);
    else if (a === 'kembali') { if (history.state && history.state.dz) history.back(); else tutup(); }
    else if (a === 'beranda') { var n = dalam(); tutup(); if (n) history.go(-n); }
    else if (a === 'prev') pindah(-1);
    else if (a === 'next') pindah(1);
    else if (a === 'hitung') {
      var tg = target(D.data.dzikir[D.i]);
      if (D.hitung < tg) { D.hitung++; if (navigator.vibrate) navigator.vibrate(D.hitung >= tg ? [20, 40, 20] : 12); tampilBaca(false); }
    }
    else if (a === 'lipat') { D.buka[el.dataset.b] = !D.buka[el.dataset.b]; tampilBaca(false); }
    else if (a === 'aa') { var s = simpanan(); s.ukuran = (ukuran() % UKURAN.length) + 1; tulis(s); tampilBaca(false); }
  });

  window.addEventListener('popstate', function (ev) {
    var st = ev.state || {};
    if (st.dz === 'hub') window.Dzikir.bukaHub(true);
    else if (st.dz === 'baca') { if (!D.koleksi || D.koleksi.id !== st.k || D.selesai) window.Dzikir.bukaBaca(st.k, true); }
    else if (st.dz === 'selesai') window.Dzikir.bukaHub(true);
    else if (document.getElementById('dz') && document.getElementById('dz').innerHTML) tutup();
  });
  try { if (history.state && history.state.dz) history.replaceState(null, ''); } catch (x) {}
})();
