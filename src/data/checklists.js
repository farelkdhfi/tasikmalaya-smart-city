const list = (prefix, items) => items.map((text, i) => ({ id: `${prefix}${i}`, text }))

export const FIRE = list('f', [
  'Selang dan regulator gas tidak retak dan terpasang rapat', 'Kompor dimatikan setiap kali dapur ditinggal', 'Tabung gas berada di tempat yang berventilasi',
  'Tidak ada stopkontak yang ditumpuk-tumpuk', 'Tidak ada kabel terkelupas atau terjepit perabot', 'MCB asli dan tidak pernah diakali',
  'Ada APAR atau karung goni basah yang mudah dijangkau', 'Penghuni tahu cara mematikan listrik dan gas', 'Korek api dan bensin jauh dari jangkauan anak',
  'Ada dua jalan keluar yang tidak terkunci dari dalam', 'Tidak membakar sampah di dekat rumah', 'Nomor 112 dan 113 tersimpan di HP semua penghuni',
])
export const GO_BAG = list('b', [
  'Air minum untuk 3 hari', 'Makanan tahan lama untuk 3 hari', 'Obat pribadi dan kotak P3K', 'Salinan KTP, KK, akta, dan ijazah dalam plastik kedap air',
  'Senter dan baterai cadangan', 'Power bank terisi', 'Pakaian ganti dan jas hujan', 'Selimut atau sarung', 'Uang tunai pecahan kecil', 'Peluit',
  'Masker dan perlengkapan kebersihan', 'Kebutuhan bayi, lansia, atau hewan peliharaan',
])
export const CHILD = list('c', [
  'Anak hafal nama lengkap dan nomor telepon orang tua', 'Anak tahu harus bilang ke siapa kalau tersesat', 'Sudah sepakat siapa saja yang boleh menjemput',
  'Ada kata sandi keluarga untuk penjemput pengganti', 'Anak paham bagian tubuh yang tidak boleh disentuh orang lain', 'Anak tahu ia boleh menolak dan bercerita tanpa dimarahi',
  'Kontrol orang tua aktif di HP anak', 'Akun media sosial anak dikunci', 'Obat dan bahan pembersih tersimpan di tempat terkunci', 'Anak memakai helm setiap naik motor',
])
export const CYBER = list('s', [
  'Verifikasi dua langkah aktif di WhatsApp', 'Verifikasi dua langkah aktif di email utama', 'Setiap akun memakai kata sandi berbeda', 'Memakai pengelola kata sandi',
  'HP terkunci PIN atau sidik jari', 'Sistem operasi dan aplikasi selalu diperbarui', 'Tidak memasang APK dari luar toko resmi', 'Izin lokasi, kamera, dan kontak sudah ditinjau',
  'Foto KTP tidak tersimpan di galeri tanpa kunci', 'Data penting punya cadangan',
])
export const ECO = list('e', [
  'Membawa botol minum sendiri', 'Menolak kantong plastik', 'Memilah sampah', 'Berjalan kaki, bersepeda, atau naik angkutan umum',
  'Mematikan lampu dan alat yang tidak dipakai', 'Menghabiskan makanan',
])
