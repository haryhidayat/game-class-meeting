# Halaman admin Class Meeting

Alamat: `https://NAMA-ANDA.github.io/NAMA-REPO/admin.html` (alamat game ditambah `admin.html`).

Isinya: ringkasan, statistik per kelas, daftar pemain (cari dan saring), statistik per lomba,
unduh Excel (CSV), nol-kan koin, dan hapus pemain.

## Disiapkan sekali saja, di https://console.firebase.google.com

1. **Authentication > Sign-in method**: aktifkan **Email/Password**.
   (Biarkan **Anonymous** tetap aktif, dipakai pemain.)
2. **Authentication > Users > Add user**: isi email dan kata sandi admin.
   Pakai kata sandi khusus yang panjang. Jangan ditulis di berkas game.
3. Pada baris akun itu, salin **User UID**.
4. **Realtime Database > Data**: di baris paling atas klik **+**, buat `admin`,
   di dalamnya kunci = UID tadi, nilai = `true` (tipe boolean).
5. **Realtime Database > Rules**: ganti isinya dengan isi `firebase-rules-admin.json`, lalu **Publish**.
   Kalau aturan Anda sudah pernah diubah sendiri, salin dulu aturan lama sebagai cadangan.

## Catatan

- Hapus pemain tidak bisa dibatalkan. Sebelum menghapus banyak, pakai **Export JSON** di Console.
- Selesai memakai komputer lab, tekan **Keluar**.
- Hanya akun yang UID-nya ada di `admin` yang bisa menghapus. Membaca nilai secara teknis masih
  bisa dilakukan siapa pun yang paham pemrograman, karena pemain masuk tanpa kata sandi.
