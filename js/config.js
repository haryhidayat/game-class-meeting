// Isi dari Firebase: Project settings > General > Your apps > Web app > SDK setup and configuration.
// databaseURL ada di halaman Realtime Database. Nilai-nilai ini memang boleh terlihat di browser;
// pengamannya ada di firebase-rules.json. JANGAN pernah menaruh berkas "service account" di sini.
// Selama masih GANTI, game berjalan dalam mode coba: data hanya tersimpan di browser ini.
window.APP_CONFIG = {
  FIREBASE: {
	
  apiKey: "AIzaSyCRxSiAs9UKtdjGyi9weeHECuU1kFdfWew",
  authDomain: "game-class-meeting.firebaseapp.com",
  databaseURL: "https://game-class-meeting-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "game-class-meeting",
  storageBucket: "game-class-meeting.firebasestorage.app",
  messagingSenderId: "89914005723",
  appId: "1:89914005723:web:d11c53c61692cf07b314fe"
	
	
	
	
  },
  RUANG: 'labkom',          // teman dengan RUANG yang sama tampil bersama

  // Koin jajan. Boleh diubah.
  KOIN: { dhuha: 20, salam: 5, ngaji: 15, maksNgaji: 3 },   // maksNgaji = surat berbeda yang diberi koin per hari
  // Menu food court: [nama, harga, sehat?]
  MENU: [
    ['Air putih', 3, true], ['Pisang', 5, true], ['Potongan semangka', 6, true], ['Jagung rebus', 7, true], ['Susu kotak', 8, true],
    ['Bubur kacang hijau', 10, true], ['Gado-gado', 12, true], ['Nasi, sayur, dan telur', 15, true],
    ['Permen', 3, false], ['Gorengan', 5, false], ['Es sirup', 5, false], ['Keripik pedas', 6, false], ['Minuman soda', 8, false], ['Mi instan', 10, false]
  ]
};

// Daftar kelas. Urutan jangan diubah setelah ada data.
window.DATA = {
  KELAS: {
    1: ['ABU BAKAR ASH SHIDDIQ', 'ALI BIN ABI THALIB', 'UMAR BIN KHATTAB', 'UTSMAN BIN AFFAN'],
    2: ['ABDURRAHMAN BIN AUF', "SA'AD BIN ABI WAQQASH", 'THALHAH BIN ABI UBAIDILLAH', 'ZUBAIR BIN AWWAM'],
    3: ['ABU UBAIDAH BIN JARRAH', 'AMMAR BIN YASIR', 'BILAL BIN RABAH', "SA'ID BIN ZAID"],
    4: ['ABU DZAR AL GHIFARI', "JA'FAR BIN ABI THALIB", 'KHALID BIN WALID', "UBAY BIN KA'AB"],
    5: ['ABBAS BIN ABDUL MUTHALIB', 'HAMZAH BIN ABDUL MUTHALIB', 'MUADZ BIN JABAL', 'ZAID BIN HARITSAH'],
    6: ["ABDULLAH BIN MAS'UD", 'AMRU BIN ASH', "MUSH'AB BIN UMAIR", 'SALMAN AL-FARISI']
  },
  rapi: t => t.toLowerCase().replace(/(^|[ -])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/ Bin /g, ' bin ')
};
