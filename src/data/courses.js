const q = (ask, options, answer, why) => ({ ask, options, answer, why })

export const COURSES = [
  {
    id: 'warga', title: 'Jadi warga digital', desc: 'Etika, jejak digital, dan cara memeriksa kabar.',
    lessons: [
      { title: 'Jejak digital', body: [
        'Setiap unggahan, komentar, dan pencarian meninggalkan jejak. Sebagian kamu buat sendiri, seperti foto dan status. Sebagian lagi tercatat otomatis, seperti lokasi dan riwayat kunjungan.',
        'Jejak itu sulit dihapus karena orang lain bisa menyimpan tangkapan layar. Sebelum mengunggah, bayangkan guru, calon atasan, atau keluargamu membacanya lima tahun lagi.',
        'Coba cari namamu sendiri di mesin pencari. Kalau ada akun lama yang tidak dipakai, tutup akunnya.',
      ] },
      { title: 'Memeriksa kabar', body: [
        'Kabar bohong biasanya memancing marah atau takut, meminta segera disebarkan, dan tidak menyebut sumber yang jelas.',
        'Periksa tiga hal: siapa yang pertama menerbitkan, kapan diterbitkan, dan apakah media lain memberitakan hal yang sama. Foto bisa dicek dengan pencarian gambar.',
        'Kalau ragu, jangan teruskan. Kamu bisa mencari klaimnya di situs pemeriksa fakta seperti cekfakta.com atau turnbackhoax.id.',
      ] },
      { title: 'Berdebat dengan sehat', body: [
        'Tanggapi isi pendapatnya, bukan orangnya. Baca ulang sebelum mengirim, apalagi kalau kamu sedang kesal.',
        'Jangan menyebarkan data pribadi orang lain, seperti alamat, nomor telepon, atau foto tanpa izin. Selain merugikan, ini bisa melanggar hukum.',
        'Kalau dirundung, simpan buktinya, blokir akunnya, lalu laporkan ke platform. Ceritakan ke orang yang kamu percaya.',
      ] },
    ],
    quiz: [
      q('Kabar di grup keluarga meminta "sebarkan sebelum dihapus". Apa langkah pertama?', ['Meneruskannya dengan catatan "belum tentu benar"', 'Mencari sumber aslinya dan pemberitaan lain', 'Menanyakan ke anggota grup yang lain'], 1, 'Mencari sumber asli memutus rantai kabar bohong. Meneruskan dengan catatan tetap ikut menyebarkannya.'),
      q('Kenapa unggahan yang sudah dihapus tetap bisa merugikan?', ['Orang lain bisa sudah menyimpan salinannya', 'Platform selalu menampilkannya lagi', 'Penghapusan butuh waktu satu tahun'], 0, 'Tangkapan layar dan salinan berada di luar kendalimu.'),
      q('Mana yang termasuk data pribadi orang lain?', ['Alamat rumah temanmu', 'Nama ibu kota provinsi', 'Jadwal kereta umum'], 0, 'Alamat rumah bisa dipakai untuk menemukan atau mengganggu seseorang.'),
    ],
  },
  {
    id: 'aman', title: 'Akun aman dari penipuan', desc: 'Kata sandi, verifikasi dua langkah, dan modus yang sering terjadi.',
    lessons: [
      { title: 'Kata sandi yang kuat', body: [
        'Panjang lebih penting daripada rumit. Gabungan empat kata acak lebih kuat dan lebih mudah diingat daripada satu kata dengan angka di belakangnya.',
        'Pakai kata sandi berbeda untuk setiap akun. Kalau satu situs bocor, penipu akan mencoba kata sandi yang sama di email dan mobile banking kamu.',
        'Supaya tidak perlu menghafal semuanya, pakai pengelola kata sandi bawaan HP atau browser.',
      ] },
      { title: 'Verifikasi dua langkah', body: [
        'Dengan verifikasi dua langkah, pencuri yang tahu kata sandimu tetap tidak bisa masuk tanpa kode kedua.',
        'Aktifkan dulu di email utama, karena email dipakai untuk mengatur ulang semua akun lain. Setelah itu WhatsApp, media sosial, dan mobile banking.',
        'Kode OTP tidak boleh diberikan kepada siapa pun, termasuk orang yang mengaku petugas bank atau kurir.',
      ] },
      { title: 'Modus yang sering muncul', body: [
        'Undangan nikah, resi paket, atau surat tilang yang dikirim sebagai berkas APK. Itu aplikasi yang bisa membaca SMS dan kode OTP kamu.',
        'Tautan yang mirip alamat resmi, tetapi domainnya berbeda. Baca domain dari kanan: pada bank.co.id.promo-hadiah.xyz, domain aslinya adalah promo-hadiah.xyz.',
        'Kalau terlanjur, segera hubungi bank lewat nomor di kartu, ganti kata sandi dari perangkat lain, dan simpan buktinya untuk melapor ke polisi.',
      ] },
    ],
    quiz: [
      q('Akun mana yang paling penting diamankan lebih dulu?', ['Email utama', 'Akun gim', 'Akun belanja'], 0, 'Email dipakai untuk mengatur ulang kata sandi hampir semua akun lain.'),
      q('Kurir mengirim "Lihat foto paket.apk" lewat WhatsApp. Apa yang dilakukan?', ['Membuka berkasnya karena memang menunggu paket', 'Tidak membuka berkas dan mengecek resi di aplikasi resmi', 'Meneruskannya ke keluarga'], 1, 'Berkas APK adalah aplikasi, bukan foto. Nomor resi cukup dicek di situs atau aplikasi resmi.'),
      q('Apa domain asli dari bank.co.id.hadiah-akhir.xyz?', ['bank.co.id', 'co.id', 'hadiah-akhir.xyz'], 2, 'Domain dibaca dari kanan. Semua yang ada di kirinya bisa dibuat bebas oleh pemilik domain.'),
      q('Petugas bank menelepon dan meminta kode OTP. Apa artinya?', ['Penipuan', 'Prosedur biasa', 'Tergantung nomor teleponnya'], 0, 'Bank tidak pernah meminta OTP, dan nomor penelepon bisa dipalsukan.'),
    ],
  },
  {
    id: 'usaha', title: 'Usaha kecil masuk online', desc: 'Foto produk, harga, dan melayani pembeli lewat HP.',
    lessons: [
      { title: 'Foto dan deskripsi', body: [
        'Foto di dekat jendela pada pagi atau sore hari. Pakai latar polos dan ambil dari depan, samping, serta detail bahan.',
        'Tulis hal yang ditanyakan pembeli: ukuran, bahan, berat, warna yang tersedia, dan lama pembuatan. Untuk kerajinan seperti payung geulis, bordir, atau mendong, ceritakan juga siapa pembuatnya.',
        'Jangan memakai foto milik toko lain. Pembeli kecewa ketika barangnya berbeda, dan pemilik foto bisa menuntut.',
      ] },
      { title: 'Menghitung harga', body: [
        'Jumlahkan biaya bahan, tenaga, kemasan, dan bagian dari biaya tetap seperti listrik. Hasilnya adalah modal per barang.',
        'Tambahkan keuntungan, lalu potongan marketplace. Contoh: modal Rp40.000 dan kamu ingin untung Rp15.000. Kalau potongannya 10 persen, harga jualnya Rp55.000 dibagi 0,9, yaitu sekitar Rp61.000.',
        'Catat setiap pemasukan dan pengeluaran, dan pisahkan uang usaha dari uang rumah.',
      ] },
      { title: 'Melayani pembeli', body: [
        'Pakai WhatsApp Business untuk memasang katalog, jam buka, dan balasan otomatis.',
        'Pastikan uang sudah masuk dengan mengecek saldo sendiri. Jangan percaya pada tangkapan layar bukti transfer.',
        'Kemas dengan aman dan foto paket sebelum dikirim. Kalau ada keluhan, minta foto lalu tawarkan jalan keluar yang jelas.',
      ] },
    ],
    quiz: [
      q('Modal Rp90.000, untung yang diinginkan Rp18.000, potongan marketplace 10 persen. Berapa harga jualnya?', ['Rp108.000', 'Rp118.800', 'Rp120.000'], 2, 'Rp108.000 dibagi 0,9 adalah Rp120.000. Potongan 10 persen dari Rp120.000 adalah Rp12.000, jadi yang diterima tepat Rp108.000.'),
      q('Pembeli mengirim tangkapan layar bukti transfer. Apa langkah berikutnya?', ['Mengirim barang', 'Mengecek saldo atau mutasi rekening sendiri', 'Meminta tangkapan layar kedua'], 1, 'Tangkapan layar mudah dipalsukan. Mutasi rekeningmu tidak.'),
      q('Informasi apa yang paling perlu ada di deskripsi produk?', ['Ukuran, bahan, dan lama pembuatan', 'Kata "termurah" dan "terbaik"', 'Banyak emoji'], 0, 'Pembeli memutuskan dari hal yang tidak bisa mereka pegang langsung.'),
    ],
  },
  {
    id: 'layanan', title: 'Mengurus dokumen tanpa bolak-balik', desc: 'Dokumen kependudukan dan cara melapor yang efektif.',
    lessons: [
      { title: 'Dokumen kependudukan', body: [
        'KTP elektronik diurus saat berusia 17 tahun, atau sudah menikah, dengan membawa fotokopi Kartu Keluarga. Pengurusan dokumen kependudukan tidak dipungut biaya.',
        'Kalau KTP hilang, minta surat keterangan kehilangan di kantor polisi, lalu bawa bersama fotokopi KK ke Disdukcapil.',
        'Sebelum berangkat, tanyakan syarat terbaru dan jam layanan ke Disdukcapil Kota Tasikmalaya, karena aturan bisa berubah.',
      ] },
      { title: 'Laporan yang ditindaklanjuti', body: [
        'Laporan yang baik menjawab apa, di mana, sejak kapan, dan apa akibatnya. Sertakan foto dan titik lokasi.',
        'Tulis fakta, bukan tuduhan. "Lampu jalan mati di depan SDN sejak Senin, dua motor sudah jatuh" lebih berguna daripada "Pemerintah tidak peduli".',
        'Simpan tanggal laporan dan nama petugas yang menerima supaya kamu bisa menanyakan kelanjutannya.',
      ] },
      { title: 'Kapan menelepon 112', body: [
        'Telepon 112 untuk hal yang mengancam nyawa atau harta saat itu juga: kebakaran, kecelakaan, kejahatan yang sedang terjadi, atau bencana. Layanannya gratis dan 24 jam.',
        'Sebut lokasi lebih dulu, lalu kejadiannya, lalu jumlah korban. Jangan menutup telepon sebelum diminta petugas.',
        'Untuk jalan berlubang atau sampah menumpuk, pakai jalur pengaduan biasa supaya saluran darurat tetap kosong. Panggilan iseng bisa menunda pertolongan orang lain.',
      ] },
    ],
    quiz: [
      q('Saat menelepon 112, apa yang disebut lebih dulu?', ['Nama lengkapmu', 'Lokasi kejadian', 'Kronologi dari awal'], 1, 'Kalau sambungan terputus, petugas tetap tahu harus ke mana.'),
      q('Mana yang cocok dilaporkan ke 112?', ['Rumah tetangga terbakar', 'Jalan berlubang sejak bulan lalu', 'Jadwal angkut sampah berubah'], 0, '112 untuk keadaan yang butuh pertolongan saat itu juga.'),
      q('KTP hilang. Dokumen apa yang diurus lebih dulu?', ['Surat keterangan kehilangan dari polisi', 'Akta kelahiran baru', 'Surat domisili'], 0, 'Surat kehilangan menjadi syarat untuk mencetak KTP pengganti.'),
    ],
  },
]
