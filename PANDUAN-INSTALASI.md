# Panduan Instalasi: Class Meeting SDIT Al-Multazam

Game memakai dua layanan gratis:
- **Firebase** (paket Spark) menyimpan siswa, nilai, koin, dan posisi pemain yang sedang online.
- **GitHub Pages** menampilkan gamenya.

Nama menu di Firebase Console sesekali berubah. Kalau ada yang tidak cocok, kirim tangkapan layarnya.

## A. Firebase
1. Buka https://console.firebase.google.com, klik **Create a project**. Google Analytics boleh dimatikan.
2. Buka **Authentication > Get started > Sign-in method**, aktifkan **Anonymous**, lalu **Save**. Siswa tidak perlu akun atau kata sandi.
3. Buka **Realtime Database > Create Database**. Pilih lokasi **Singapore (asia-southeast1)** dan mulai dalam **locked mode**.
4. Buka tab **Rules**, ganti seluruh isinya dengan isi berkas **firebase-rules.json**, lalu **Publish**.
5. Buka **Project settings > General > Your apps**, klik ikon web **</>**, beri nama, lalu salin isi `firebaseConfig`.

## B. Sambungkan game
1. Ekstrak **class-meeting.zip**.
2. Buka `js/config.js` dengan Notepad.
3. Isi `apiKey`, `authDomain`, `databaseURL`, `projectId`, dan `appId`. Tanda kutipnya jangan dihapus. Kalau `databaseURL` tidak ada di salinan, ambil dari bagian atas halaman Realtime Database.

> Jangan pernah menaruh berkas **service account** atau kunci admin di folder game.

## C. GitHub Pages
1. Di github.com, buat repository baru: **Public**, tanpa README.
2. Buka folder hasil ekstrak, yaitu folder yang langsung berisi `index.html`, `css`, dan `js`. **Jalankan perintah di folder ini.** Klik address bar File Explorer, ketik `powershell`, lalu Enter.
3. Ketik `dir` dan pastikan `index.html` terlihat. Lalu jalankan satu per satu:

```
git init
git add .
git commit -m "Upload pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

4. Di GitHub: **Settings > Pages > Deploy from a branch > main, / (root) > Save**. Tunggu 1 sampai 2 menit.

## D. Uji sebelum dipakai siswa
1. Buka situsnya di **dua komputer** dengan nama berbeda. Keduanya harus saling terlihat, dan di kiri atas tertulis **2 pemain online**.
2. Kerjakan shalat Dhuha di game. Koin harus bertambah dan tertulis **Nilai tersimpan**. Kalau tertulis **Mode coba**, `config.js` belum terisi.
3. Di Firebase Console, buka **Realtime Database > Data**. Data siswa muncul di `siswa`.

## E. Isi data (untuk belajar Firebase)
- `siswa / 5-2 / fatih`: kelas 5, nama kelas urutan ke-2 di `config.js`, nama panggilan "fatih". Isinya nilai, koin, dan amalan per tanggal.
- `papan`: total poin tiap siswa, dipakai papan juara.
- `hadir`: pemain yang sedang online. Hilang sendiri saat mereka keluar.

Data berbentuk pohon, bukan tabel seperti Supabase. Aturan keamanannya ada di `firebase-rules.json`.

## Yang perlu Bapak tahu
- **Keamanan:** login hanya memakai nama dan kelas. Orang yang paham teknis dan punya alamat game bisa membaca nama panggilan dan nilai, atau mengubah koin. Jangan simpan data pribadi lain di sini.
- **Amalan:** game hanya mencatat apa yang diklik. Ia tidak bisa memastikan anak benar-benar shalat atau membaca. Koin jangan dipakai sebagai penilaian ibadah.
- **Batas gratis:** paling banyak 100 pemain tersambung bersamaan, simpanan 1 GB, dan unduhan 10 GB per bulan. Cek tab **Usage** setelah beberapa kali dipakai.

## Perawatan
- **Hapus peserta:** hapus namanya di `siswa` dan di `papan`.
- **Mulai musim baru:** **Export JSON** dulu sebagai cadangan, lalu hapus `siswa` dan `papan`. Penghapusan ini permanen.
- **Atur koin dan menu jajan:** edit `KOIN` dan `MENU` di `js/config.js`.
- **Ubah soal:** edit `js/soal.js`. Jawaban benar selalu ditulis pertama.
- **Update game:** `git add .`, lalu `git commit -m "update"`, lalu `git push`.
