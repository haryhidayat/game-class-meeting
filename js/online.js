// Main bareng: teman satu ruang tampil di sekolah yang sama.
// Yang dikirim hanya nama panggilan, kelas, avatar, posisi, sapaan siap pakai, dan hasil lomba.
window.ONLINE = (() => {
  const $ = i => document.getElementById(i), R = String(window.APP_CONFIG.RUANG || 'labkom').replace(/\W/g, '') || 'labkom';
  const SAPA = ['Assalamualaikum!', 'Ayo lomba!', 'Hebat!', 'Terima kasih'], MAKS = 45;
  const teman = new Map(), saya = 'p' + Math.random().toString(36).slice(2, 11), JEDA = API.lokal ? .35 : 1.2;
  let jalur = null, aktif = false, jeda = 0, akhir = '', diam = 0, emot = 0, prestasi = '', no = 0;
  // Lewat Firebase: posisi sendiri ditulis hanya bila berubah, posisi teman datang sendiri.
  function viaFirebase() {
    let ref = null, aku = null, info = null, isi = null, lama = null, on = false, no = 0;
    const tulis_ = penuh => { if (!aku || !on || !isi) return; if (penuh || !lama) { aku.onDisconnect().remove(); aku.set(isi).catch(() => {}) } else { const d = {}; for (const k in isi) if (isi[k] !== lama[k]) d[k] = isi[k]; if (Object.keys(d).length) aku.update(d).catch(() => {}) } lama = { ...isi } };
    const masuk_ = s => { if (s.key != saya) terima(s.key, s.val()) };
    return {
      tanpaBatas: true,
      async mulai() {
        const ini = ++no;
        try {
          const db = await API.siap(); if (ini != no) return;
          ref = db.ref('hadir/' + R); aku = ref.child(saya); info = db.ref('.info/connected');
          ref.on('child_added', masuk_); ref.on('child_changed', masuk_); ref.on('child_removed', s => hapus(s.key));
          info.on('value', s => { on = !!s.val(); if (on) tulis_(true); label() });
        } catch (e) { console.error(e) }
      },
      kirim(s) { isi = s; tulis_(false); label() }, siap: () => on,
      henti() { no++; ref?.off(); info?.off(); aku?.remove().catch(() => {}); ref = aku = info = isi = lama = null; on = false }
    };
  }
  function viaTab() {
    let c = null;
    return { mulai() { try { c = new BroadcastChannel('cm-' + R) } catch { return } c.onmessage = e => { const [i, s] = e.data; s ? terima(i, s) : hapus(i) } },
      kirim: s => c?.postMessage([saya, s]), henti() { c?.postMessage([saya, null]); c?.close(); c = null }, siap: () => true };
  }
  addEventListener('pagehide', () => aktif && jalur.henti());

  // bentuk data: n nama, k kelas, a avatar, c slayer, p "x,z,arah,lomba", e "nomor,sapaan", h "nomor,lomba,skor"
  function terima(id, s) {
    if (!aktif || !s || typeof s.p != 'string') return;
    const [x, z, r, l] = s.p.split(',').map(Number); if (![x, z, r].every(Number.isFinite)) return;
    let t = teman.get(id);
    const rupa = `${s.a}|${s.c}|${s.n}|${s.k}`;
    if (t && t.rupa != rupa) { hapus(id); t = null }
    if (!t) {
      if (teman.size >= MAKS) return;
      const g = M.kid({ g: s.a == 'p' ? 'p' : 'l', col: M.SW[s.c | 0] || M.SW[0] });
      const nama = String(s.n || 'Teman').slice(0, 16); g.position.set(x, M.gy(x, z), z); g.rotation.y = r; M.sc.add(g);
      t = { g, nama, kelas: String(s.k || '').slice(0, 40), rupa, e: s.e, h: s.h, jalan: 0, tag: tulis(nama, '#ffffff', '#12261d') }; t.tag.position.y = 1.95; g.add(t.tag); teman.set(id, t); kabar(`${nama} masuk ke sekolah`); label();
    }
    if (x != t.x || z != t.z) t.v = Math.max(3, Math.hypot(x - t.g.position.x, z - t.g.position.z) / (JEDA * 1.25)); t.x = x; t.z = z; t.r = r; t.l = l; t.w = performance.now();
    if (s.e != t.e) { t.e = s.e; const q = SAPA[+String(s.e).split(',')[1]]; if (q) balon(t.g, q) }
    if (s.h != t.h) { t.h = s.h; const [, i, n] = String(s.h).split(',').map(Number); if (M.L[i] && n >= 0 && n <= 100) kabar(`${t.nama} dapat ${n} di ${M.L[i].n}`) }
  }
  function hapus(id) { const t = teman.get(id); if (!t) return; teman.delete(id); M.sc.remove(t.g); t.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose() } }); label() }
  function tulis(t, bg, fg) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), F = '800 44px "Baloo 2",Arial,sans-serif'; g.font = F;
    c.width = Math.ceil(g.measureText(t).width) + 40; c.height = 64; g.font = F; g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, 64, 22); g.fill(); g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, c.width / 2, 35);
    const m = new M.T.CanvasTexture(c); m.colorSpace = M.T.SRGBColorSpace; const s = new M.T.Sprite(new M.T.SpriteMaterial({ map: m, transparent: true, fog: false })); s.scale.set(c.width / 64 * .34, .34, 1); return s;
  }
  function balon(g, t) { if (g.bl) buangBalon(g); g.bl = tulis(t, '#ffd23f', '#12261d'); g.bl.position.y = 2.4; g.bl.scale.multiplyScalar(1.25); g.add(g.bl); g.emot = 2.6 }
  function buangBalon(g) { g.remove(g.bl); g.bl.material.map.dispose(); g.bl.material.dispose(); g.bl = null }
  function kabar(t) { const d = document.createElement('div'); d.textContent = t; $('kabar').append(d); while ($('kabar').children.length > 4) $('kabar').firstChild.remove(); setTimeout(() => d.remove(), 4500) }
  function label() { if (!aktif) return; $('ol').textContent = API.lokal ? (teman.size ? `${teman.size} teman di tab lain` : '') : jalur.siap() ? `${teman.size + 1} pemain online` : 'Mencari teman...' }
  function gerakEmot(g, dt, t) { if (!(g.emot > 0)) return; g.emot -= dt; g.a[1].rotation.z = 2.5 + Math.sin(t * 9) * .3; if (g.emot <= 0) { g.emot = 0; g.a[1].rotation.z = .22; if (g.bl) buangBalon(g) } }

  $('em').innerHTML = SAPA.map((s, i) => `<button data-i="${i}">${s}</button>`).join('');
  $('em').onclick = e => { const i = e.target.dataset.i; if (i) api.emot(+i) };
  const api = {
    kabar, tulis, teman,
    masuk() { if (aktif) return; try { jalur ??= API.lokal ? viaTab() : viaFirebase() } catch { jalur = viaTab() } aktif = true; akhir = ''; jalur.mulai(); label() },
    pergi() { if (!aktif) return; jalur.henti(); aktif = false; [...teman.keys()].forEach(hapus); $('kabar').replaceChildren() },
    emot(i) { if (!aktif || M.P().emot > 1.6) return; emot = `${++no},${i}`; balon(M.P(), SAPA[i]) },
    prestasi(n, skor) { prestasi = `${++no},${M.L.findIndex(l => l.n == n)},${skor}` },
    up(dt, t) {
      if (!aktif) return; const P = M.P(), kini = performance.now(); gerakEmot(P, dt, t);
      if ((jeda += dt) > JEDA) {
        jeda = 0; const S = M.S, main = M.mode() == 'game', l = main ? M.L.indexOf(LOMBA.pos) : -1, q = main && !LOMBA.jalan ? LOMBA.pos : P.position;
        const s = { n: S.nama, k: `${S.kls} ${S.rom}`, a: S.av, c: S.col, p: `${q.x.toFixed(1)},${q.z.toFixed(1)},${(Math.atan2(Math.sin(P.rotation.y), Math.cos(P.rotation.y))).toFixed(1)},${l}`, e: String(emot || 0), h: prestasi || '0' }, j = JSON.stringify(s);
        diam += JEDA; if (j != akhir || diam > 15) { akhir = j; diam = 0; jalur.kirim(s) }   // hanya kirim kalau berubah, ditambah kabar tiap 15 detik
      }
      for (const [id, a] of teman) {
        if (!jalur.tanpaBatas && kini - a.w > 45000) { hapus(id); continue }
        const g = a.g, dx = a.x - g.position.x, dz = a.z - g.position.z, d = Math.hypot(dx, dz);
        if (d > 14) g.position.set(a.x, M.gy(a.x, a.z), a.z); else if (d > .01) { const k = Math.min(1, a.v * dt / d); g.position.x += dx * k; g.position.z += dz * k }
        g.position.y += (M.gy(g.position.x, g.position.z) - g.position.y) * Math.min(1, dt * 12);
        let q = (d > .4 ? Math.atan2(dx, dz) : a.r) - g.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); g.rotation.y += q * Math.min(1, dt * 9);
        if (d > .12) { a.jalan += dt * 11; M.pose(g, a.jalan, .7) } else if (!(g.emot > 0)) M.pose(g, 0, 0);
        gerakEmot(g, dt, t);
        g.visible = !(M.mode() == 'game' && !LOMBA.jalan && Math.hypot(g.position.x - M.cam.position.x, g.position.z - M.cam.position.z) < 5);
      }
    }
  };
  return api;
})();
