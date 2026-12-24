// Penghubung ke Firebase (Realtime Database), dengan antrean kalau internet putus.
window.API = (() => {
  const CFG = window.APP_CONFIG, F = CFG.FIREBASE, lokal = !window.firebase || /GANTI/.test(Object.values(F).join(' ')) || !F.databaseURL;
  const mem = {};
  const baca = (k, d) => { if (k in mem) return mem[k]; try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const taruh = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); delete mem[k] } catch { mem[k] = v } };
  const kunci = t => t.toLowerCase().replace(/[^\p{L}\d]/gu, '');
  const kls = d => `${d.kelas}-${window.DATA.KELAS[d.kelas].indexOf(d.rombel) + 1}`;
  const hariIni = () => { const d = new Date(), n = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}` };
  const total = s => Object.values(s.nilai || {}).reduce((a, b) => a + b, 0);
  const baru = d => ({ nama: d.nama, kelas: +d.kelas, rombel: d.rombel, avatar: d.avatar, slayer: +d.slayer, koin: 0, sehat: 0, dibuat: Date.now() });

  // Satu-satunya tempat aturan nilai dan koin. Dipakai di layar, di mode coba, dan di dalam transaksi Firebase.
  function terapkan(s, o) {
    s.nilai ||= {}; s.koin ||= 0; s.sehat ||= 0; s.ops ||= [];
    if (s.ops.includes(o.uid)) return false;              // sudah pernah dicatat
    if (o.op == 'nilai') s.nilai[o.lomba] = Math.max(s.nilai[o.lomba] || 0, o.skor);
    else {
      s.harian ||= {}; const h = s.harian[o.hari] ||= {}, K = CFG.KOIN;
      if (o.op == 'dhuha') { if (h.dhuha) return false; h.dhuha = true; s.koin += K.dhuha }
      else if (o.op == 'salam') { h.salam ||= {}; if (h.salam[o.ke]) return false; h.salam[o.ke] = true; s.koin += K.salam }
      else if (o.op == 'ngaji') { h.ngaji ||= {}; if (h.ngaji['s' + o.ke] || Object.keys(h.ngaji).length >= K.maksNgaji) return false; h.ngaji['s' + o.ke] = true; s.koin += K.ngaji }
      else if (o.op == 'jajan') { if (s.koin < o.harga) return false; s.koin -= o.harga; h.jajan = (h.jajan || 0) + 1; if (o.sehat) s.sehat++ }
      else return false;
      for (const k of Object.keys(s.harian).sort().slice(0, -14)) delete s.harian[k];   // simpan 14 hari terakhir
    }
    s.ops = [...s.ops, o.uid].slice(-30);
    return true;
  }

  /* ---------- Firebase ---------- */
  let db = null, masukAkun = null;
  const gagal = () => { const e = new Error('Belum tersambung ke internet. Coba lagi, ya.'); e.jaringan = true; return e };
  const batas = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(gagal()), ms))]);
  async function siap() {
    if (!db) { firebase.initializeApp(F); db = firebase.database() }
    masukAkun ||= firebase.auth().signInAnonymously().catch(e => { masukAkun = null; throw e });
    await batas(masukAkun); return db;
  }
  async function aman(f) {
    try { return await f() } catch (e) {
      if (e.jaringan) throw e;
      console.error(e);
      if (/network/i.test(e.code || e.message)) throw gagal();
      const x = new Error('Server belum siap. Panggil Bapak atau Ibu guru, ya.'); throw x;
    }
  }
  // Transaksi hanya dijalankan setelah data terbaru ada di tangan, supaya tidak pernah mengirim "kosong" ke server.
  async function ubah(ref, f) {
    let ok, tolak;
    const ada = new Promise((a, b) => { ok = a; tolak = b });
    ref.on('value', () => ok(), tolak);
    try { await batas(ada); return await batas(ref.transaction(f, undefined, false)) } finally { ref.off('value') }
  }
  const mirip = (a, b) => { if (Math.min(a.length, b.length) >= 3 && (a.startsWith(b) || b.startsWith(a))) return true; if (Math.abs(a.length - b.length) > 1 || a.length < 3) return false; let i = 0; while (a[i] == b[i] && i < a.length) i++; return a.slice(i + 1) == b.slice(i + 1) || a.slice(i) == b.slice(i + 1) || a.slice(i + 1) == b.slice(i) };
  function cari(semua, d) {
    const k = kunci(d.nama);
    if (semua[k]) return { status: 'ada', siswa: { ...semua[k], id: `${kls(d)}/${k}` } };
    const n = d.pasti ? [] : Object.keys(semua).filter(x => mirip(x, k)).slice(0, 3).map(x => semua[x].nama);
    return n.length ? { status: 'mirip', nama: n } : { status: 'baru' };
  }
  function juaraDari(p) {
    return Object.entries(p).map(([k, m]) => { const [kelas, i] = k.split('-').map(Number), v = Object.values(m); return { kelas, rombel: window.DATA.KELAS[kelas]?.[i - 1] || '', poin: v.reduce((a, b) => a + b, 0), peserta: v.length } }).filter(k => k.poin).sort((a, b) => b.poin - a.poin);
  }

  const server = {
    masuk: d => aman(async () => { const x = await siap(); return cari((await batas(x.ref('siswa/' + kls(d)).once('value'))).val() || {}, d) }),
    daftar: d => aman(async () => {
      const x = await siap(), k = kunci(d.nama);
      const r = await ubah(x.ref(`siswa/${kls(d)}/${k}`), s => s === null ? baru(d) : undefined);
      return { status: r.committed ? 'daftar' : 'ada', siswa: { ...r.snapshot.val(), id: `${kls(d)}/${k}` } };
    }),
    juara: () => aman(async () => { const x = await siap(); return juaraDari((await batas(x.ref('papan').once('value'))).val() || {}) }),
    async catat(o) {
      const x = await siap();
      const r = await ubah(x.ref('siswa/' + o.id), s => s && terapkan(s, o) ? s : undefined);
      const s = r.snapshot.val();
      if (s && o.op == 'nilai') await batas(x.ref('papan/' + o.id).set(total(s)));
    }
  };

  /* ---------- mode coba: meniru server memakai penyimpanan browser ---------- */
  const kelompok = () => baca('cm_coba2', {});
  const coba = {
    async masuk(d) { return cari(kelompok()[kls(d)] || {}, d) },
    async daftar(d) { const db = kelompok(), m = db[kls(d)] ||= {}, k = kunci(d.nama), ada = k in m; m[k] ||= baru(d); taruh('cm_coba2', db); return { status: ada ? 'ada' : 'daftar', siswa: { ...m[k], id: `${kls(d)}/${k}` } } },
    async juara() { const p = {}; for (const [k, m] of Object.entries(kelompok())) p[k] = Object.values(m).map(total); return juaraDari(p) },
    async catat(o) { const db = kelompok(), [a, b] = o.id.split('/'), s = db[a]?.[b]; if (s && terapkan(s, o)) taruh('cm_coba2', db) }
  };
  const panggil_ = lokal ? coba : server;

  let jalan = false;
  async function kirimAntre() {
    if (jalan) return; jalan = true;
    try {
      for (let q; (q = baca('cm_antre2', [])[0]);) {
        try { await panggil_.catat(q) } catch (e) { if (e.code != 'PERMISSION_DENIED') break; console.error('ditolak', q, e) }
        taruh('cm_antre2', baca('cm_antre2', []).slice(1));
      }
    } finally { jalan = false; api.berubah() }
  }
  const api = {
    lokal, siap, terapkan, hariIni, panggil: (a, d) => panggil_[a](d), berubah() {}, antre: () => baca('cm_antre2', []),
    catat(o) { taruh('cm_antre2', [...baca('cm_antre2', []), o]); kirimAntre() }
  };
  addEventListener('online', kirimAntre); setInterval(kirimAntre, 30000); setTimeout(kirimAntre, 1500);
  return api;
})();
