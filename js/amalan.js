// Amalan harian: Dhuha, salam kepada guru, mengaji, dan jajan di food court.
(() => {
  const $ = i => document.getElementById(i), M = window.M, CFG = window.APP_CONFIG, T = M.T, S = M.S;
  const acak = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  const el = (tag, teks, kelas) => { const e = document.createElement(tag); if (teks != null) e.textContent = teks; if (kelas) e.className = kelas; return e };
  const tombol = (teks, f, kelas) => { const b = el('button', teks, kelas); b.type = 'button'; b.onclick = () => f(b); return b };
  const hari = () => S.harian[API.hariIni()] || {};
  const dlg = $('am'), isi = $('ami');
  let jam = null;
  dlg.addEventListener('close', () => { clearInterval(jam); dlg.onscroll = null });
  function buka(judul, ...anak) { clearInterval(jam); dlg.onscroll = null; dlg.classList.remove('baca'); $('amj').textContent = judul; isi.replaceChildren(...anak); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0 }

  /* ---------- tempat di sekolah ---------- */
  function penanda(a) {
    const y = M.gy(a.x, a.z), r = new T.Mesh(new T.RingGeometry(.7, .95, 30), new T.MeshBasicMaterial({ color: a.c, side: T.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(a.x, y + .035, a.z); M.sc.add(r);
    if (a.label) { const s = ONLINE.tulis(a.label, a.c, '#ffffff'); s.position.set(a.x, y + (a.guru ? 2.55 : 2.4), a.z); s.scale.multiplyScalar(1.15); M.sc.add(s); a.s = s }
    M.AM.push(a);
  }
  const GURU = [['Pak Guru', 'l', 1, 27.5, -55, 0], ['Bu Guru', 'p', 4, 7, 27, -40], ['Bu Guru', 'p', 3, 11.9, -4, -90], ['Pak Guru', 'l', 4, -12.5, 30, 160], ['Bu Guru', 'p', 1, -44, 27, 90]];
  function pasang() {
    penanda({ n: 'Shalat Dhuha', label: 'Shalat Dhuha', ket: 'Teras masjid', tombol: 'Mulai', c: '#1f7f7a', x: -24.5, z: 35.4, buka: dhuha });
    penanda({ n: "Mengaji Al-Qur'an", label: 'Mengaji', ket: 'Teras masjid', tombol: 'Pilih surat', c: '#8a6d1d', x: -17, z: 35.4, buka: ngaji });
    penanda({ n: 'Food Court', label: 'Jajan', ket: 'Beli dengan koin jajan', tombol: 'Lihat menu', c: '#c2377f', x: 47, z: 42.2, buka: jajan });
    GURU.forEach(([n, g, c, x, z, r], i) => {
      const m = M.kid({ g, col: M.SW[c], low: g == 'l' ? '#2b3a4a' : '#5a3f6b' }); m.scale.setScalar(1.22); m.position.set(x, M.gy(x, z), z); m.rotation.y = r * M.D; M.sc.add(m);
      const a = { n, label: n, ket: 'Sapa dan ucapkan salam', tombol: 'Beri salam', c: '#1f6fc4', x: x + Math.sin(r * M.D) * .9, z: z + Math.cos(r * M.D) * .9, guru: true }; a.buka = () => salam(i, a, m);
      penanda(a);
    });
  }

  /* ---------- salam ---------- */
  function salam(i, a, m) {
    const benar = `Tersenyum, lalu mengucap: "Assalamu'alaikum, ${a.n}."`;
    const salahnya = [`Berteriak dari jauh: "Hoi, ${a.n}!"`, 'Pura-pura tidak melihat, lalu berjalan cepat.', 'Lewat di depannya sambil berlari tanpa bicara.'];
    const ket = el('p', `Kamu bertemu ${a.n}. Apa yang kamu lakukan?`), k = el('div', null, 'pilihan');
    acak([benar, ...acak(salahnya).slice(0, 2)]).forEach(t => k.append(tombol(t, b => {
      if (t != benar) { b.className = 'no'; b.disabled = true; ket.textContent = 'Coba pilih sikap yang lebih sopan.'; return }
      const dapat = M.catat({ op: 'salam', ke: 'g' + i });
      m.a[1].rotation.z = 2.5; setTimeout(() => { m.a[1].rotation.z = .22 }, 1800);
      buka(a.n, el('p', `"Wa'alaikumussalam warahmatullah, ${S.nama}. Masya Allah, anak yang sopan."`), el('p', dapat ? `Kamu dapat ${CFG.KOIN.salam} koin jajan.` : 'Koin salam untuk guru ini sudah kamu dapat hari ini. Salamnya tetap berpahala, teruskan ya.'));
    })));
    buka(a.n, ket, k);
  }

  /* ---------- shalat dhuha ---------- */
  const RAKAAT = ['Membaca Al-Fatihah dan surat', 'Rukuk', "I'tidal", 'Sujud pertama', 'Duduk di antara dua sujud', 'Sujud kedua'];
  const URUT = ['Berwudu', 'Niat shalat Dhuha', 'Takbiratul ihram', ...RAKAAT.map(x => x + ' (rakaat 1)'), 'Berdiri untuk rakaat kedua', ...RAKAAT.map(x => x + ' (rakaat 2)'), 'Tasyahud akhir', 'Salam'];
  function dhuha() {
    let n = 0;
    const ket = el('p'), k = el('div', null, 'pilihan'), sudah = el('p', hari().dhuha ? 'Koin Dhuha hari ini sudah kamu dapat. Kamu boleh berlatih lagi.' : `Susun urutan shalat Dhuha 2 rakaat. Hadiahnya ${CFG.KOIN.dhuha} koin jajan.`);
    const lanjut = () => {
      if (n == URUT.length) {
        const dapat = M.catat({ op: 'dhuha' });
        return buka('Shalat Dhuha', el('p', dapat ? `Alhamdulillah, urutanmu benar. Kamu dapat ${CFG.KOIN.dhuha} koin jajan.` : 'Alhamdulillah, urutanmu benar.'), el('p', 'Yuk, kerjakan juga shalat Dhuha yang sebenarnya bersama guru.'));
      }
      ket.textContent = `Langkah ${n + 1} dari ${URUT.length}. ${n ? 'Setelah "' + URUT[n - 1] + '", apa?' : 'Apa yang pertama?'}`;
      const lain = acak(URUT.filter((_, i) => i > n)).slice(0, 2);
      if (lain.length < 2) lain.push(...['Makan bekal', 'Bermain di lapangan'].slice(lain.length));
      k.replaceChildren(...acak([URUT[n], ...lain]).map(t => tombol(t, b => { if (t == URUT[n]) { n++; lanjut() } else { b.className = 'no'; b.disabled = true } })));
    };
    buka('Shalat Dhuha', sudah, ket, k); lanjut();
  }

  /* ---------- mengaji ---------- */
  const angka = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  function ngaji() {
    const dapat = hari().ngaji || {}, n = Object.keys(dapat).length;
    const g = el('div', null, 'grid');
    window.QURAN.forEach(s => { const b = tombol(null, () => surat(s)); b.append(`${s[0]}. ${s[1]}`, el('small', `${s[4].length} ayat${dapat['s' + s[0]] ? ' · sudah dibaca hari ini' : ''}`)); g.append(b) });
    buka("Mengaji Al-Qur'an", el('p', `Pilih surat. Koin diberikan untuk ${CFG.KOIN.maksNgaji} surat berbeda per hari (${CFG.KOIN.ngaji} koin per surat). Hari ini: ${n}.`), g);
  }
  function surat(s) {
    const [no, nama, arab, arti, ayat] = s, m = el('div', null, 'mushaf');
    m.lang = 'ar';
    if (no != 1) m.append(el('p', window.QURAN[0][4][0][0], 'bas'));
    const terj = [];
    ayat.forEach(([a, t], i) => { const p = el('p', a); p.append(el('i', `﴿${angka(i + 1)}﴾`)); const d = el('div', `${i + 1}. ${t}`, 'arti'); d.lang = 'id'; d.hidden = true; terj.push(d); m.append(p, d) });
    let sisa = Math.min(90, Math.max(12, ayat.length * 3)), ujung = false;
    const selesai = tombol('', () => {
      const d = M.catat({ op: 'ngaji', ke: no });
      buka("Mengaji Al-Qur'an", el('p', d ? `Masya Allah, kamu sudah membaca ${nama}. Kamu dapat ${CFG.KOIN.ngaji} koin jajan.` : `Masya Allah, kamu sudah membaca ${nama}. Koin untuk surat ini atau jatah hari ini sudah diambil.`), tombol('Pilih surat lain', ngaji));
    }, 'go');
    const cek = () => { selesai.disabled = sisa > 0 || !ujung; selesai.textContent = sisa > 0 ? `Baca pelan-pelan, ya (${sisa})` : ujung ? 'Selesai membaca' : 'Baca sampai ayat terakhir' };
    const baris = el('div', null, 'row');
    baris.append(tombol('Tampilkan terjemah', b => { const h = !terj[0].hidden; terj.forEach(d => d.hidden = h); b.textContent = h ? 'Tampilkan terjemah' : 'Sembunyikan terjemah' }), tombol('Surat lain', ngaji));
    buka(`${nama} (${arti})`, baris, m, selesai, el('small', "Teks Utsmani: The Noble Qur'an Encyclopedia (quranenc.com), lewat quran-json."));
    dlg.classList.add('baca'); $('amj').textContent = `${nama}  ${arab}`;
    const lihat = () => { if (dlg.scrollTop + dlg.clientHeight >= dlg.scrollHeight - 60) ujung = true; cek() };
    dlg.onscroll = lihat; lihat();
    jam = setInterval(() => { sisa--; if (sisa <= 0) clearInterval(jam); lihat() }, 1000);
  }

  /* ---------- food court ---------- */
  function jajan(pesan) {
    const saldo = el('p', `Koinmu: ${S.koin}. Jajanan sehat yang sudah kamu beli: ${S.sehat}.`);
    const ket = el('p', typeof pesan == 'string' ? pesan : 'Pilih jajananmu. Yang sehat menambah bintang sehat.');
    const bagian = sehat => { const g = el('div', null, 'grid'); CFG.MENU.filter(m => m[2] == sehat).forEach(([nama, harga]) => { const b = tombol(null, () => { if (M.catat({ op: 'jajan', harga, sehat })) jajan(sehat ? `${nama} dibeli. Pilihan yang sehat! Baca basmalah dan duduk saat makan, ya.` : `${nama} dibeli. Ini untuk sesekali saja. Jangan lupa minum air putih.`) }); b.append(nama, el('small', `${harga} koin`)); b.disabled = S.koin < harga; g.append(b) }); return g };
    buka('Food Court Al-Multazam', saldo, ket, el('h3', 'Makanan sehat', 'sehat'), bagian(true), el('h3', 'Sesekali saja', 'jarang'), bagian(false));
  }

  /* ---------- daftar amalan hari ini ---------- */
  function daftar() {
    const h = hari(), K = CFG.KOIN;
    const baris = (judul, ket, ke) => { const d = el('div', null, 'cek'), t = el('div'); t.append(el('b', judul), el('span', ket)); d.append(t, tombol('Ke sana', () => { dlg.close(); M.pindah(ke.x, ke.z - (ke.guru ? 0 : 1.6), Math.PI) })); return d };
    const guru = M.AM.filter(a => a.guru), ns = Object.keys(h.salam || {}).length;
    const next = guru.find((_, i) => !h.salam?.['g' + i]) || guru[0];
    buka('Amalan hari ini', el('p', `Koin jajanmu: ${S.koin}`),
      baris('Shalat Dhuha', h.dhuha ? 'Sudah. Alhamdulillah.' : `Belum. ${K.dhuha} koin.`, M.AM[0]),
      baris("Mengaji Al-Qur'an", `${Object.keys(h.ngaji || {}).length} dari ${K.maksNgaji} surat. ${K.ngaji} koin per surat.`, M.AM[1]),
      baris('Salam kepada guru', `${ns} dari ${guru.length} guru. ${K.salam} koin per guru.`, next),
      baris('Jajan di food court', `${h.jajan || 0} kali hari ini.`, M.AM[2]));
  }
  $('ba').onclick = daftar;
  pasang();
  window.AMALAN = { dhuha, ngaji, jajan, daftar, URUT };
})();
