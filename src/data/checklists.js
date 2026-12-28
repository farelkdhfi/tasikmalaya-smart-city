import { B, live } from '../lib/lang'

const list = (prefix, items) => items.map((text, i) => ({ id: `${prefix}${i}`, text }))

export const FIRE = live(list('f', [
  B('Selang dan regulator gas tidak retak dan terpasang rapat', 'Gas hose and regulator are crack-free and tightly fitted'), B('Kompor dimatikan setiap kali dapur ditinggal', 'The stove is turned off whenever the kitchen is left'), B('Tabung gas berada di tempat yang berventilasi', 'The gas cylinder stands in a ventilated spot'),
  B('Tidak ada stopkontak yang ditumpuk-tumpuk', 'No power strips are chained together'), B('Tidak ada kabel terkelupas atau terjepit perabot', 'No cables are frayed or pinched by furniture'), B('MCB asli dan tidak pernah diakali', 'Circuit breakers are genuine and never tampered with'),
  B('Ada APAR atau karung goni basah yang mudah dijangkau', 'An extinguisher or wet sack is within easy reach'), B('Penghuni tahu cara mematikan listrik dan gas', 'Everyone at home knows how to cut the power and gas'), B('Korek api dan bensin jauh dari jangkauan anak', 'Matches and petrol are out of children\'s reach'),
  B('Ada dua jalan keluar yang tidak terkunci dari dalam', 'There are two exits that are not locked from the inside'), B('Tidak membakar sampah di dekat rumah', 'No rubbish is burned near the house'), B('Nomor 112 dan 113 tersimpan di HP semua penghuni', '112 and 113 are saved on everyone\'s phone'),
]))
export const GO_BAG = live(list('b', [
  B('Air minum untuk 3 hari', 'Drinking water for 3 days'), B('Makanan tahan lama untuk 3 hari', 'Food that keeps for 3 days'), B('Obat pribadi dan kotak P3K', 'Personal medicine and a first aid kit'), B('Salinan KTP, KK, akta, dan ijazah dalam plastik kedap air', 'Copies of ID, family card and certificates in a waterproof bag'),
  B('Senter dan baterai cadangan', 'Torch and spare batteries'), B('Power bank terisi', 'Charged power bank'), B('Pakaian ganti dan jas hujan', 'Change of clothes and a raincoat'), B('Selimut atau sarung', 'Blanket or sarong'), B('Uang tunai pecahan kecil', 'Cash in small notes'), B('Peluit', 'Whistle'),
  B('Masker dan perlengkapan kebersihan', 'Masks and hygiene supplies'), B('Kebutuhan bayi, lansia, atau hewan peliharaan', 'Supplies for babies, older people or pets'),
]))
export const CHILD = live(list('c', [
  B('Anak hafal nama lengkap dan nomor telepon orang tua', 'The child knows their full name and a parent\'s phone number by heart'), B('Anak tahu harus bilang ke siapa kalau tersesat', 'The child knows who to tell when lost'), B('Sudah sepakat siapa saja yang boleh menjemput', 'The family has agreed who may pick the child up'),
  B('Ada kata sandi keluarga untuk penjemput pengganti', 'There is a family password for a substitute pick-up'), B('Anak paham bagian tubuh yang tidak boleh disentuh orang lain', 'The child knows which body parts others may not touch'), B('Anak tahu ia boleh menolak dan bercerita tanpa dimarahi', 'The child knows they can say no and tell you without being scolded'),
  B('Kontrol orang tua aktif di HP anak', 'Parental controls are on'), B('Akun media sosial anak dikunci', 'The child\'s social media accounts are private'), B('Obat dan bahan pembersih tersimpan di tempat terkunci', 'Medicine and cleaning products are locked away'), B('Anak memakai helm setiap naik motor', 'The child always wears a helmet on a motorbike'),
]))
export const CYBER = live(list('s', [
  B('Verifikasi dua langkah aktif di WhatsApp', 'Two-step verification is on for WhatsApp'), B('Verifikasi dua langkah aktif di email utama', 'Two-step verification is on for your main email'), B('Setiap akun memakai kata sandi berbeda', 'Every account has a different password'), B('Memakai pengelola kata sandi', 'A password manager is in use'),
  B('HP terkunci PIN atau sidik jari', 'The phone is locked with a PIN or fingerprint'), B('Sistem operasi dan aplikasi selalu diperbarui', 'The system and apps are always up to date'), B('Tidak memasang APK dari luar toko resmi', 'No APKs are installed from outside the official store'), B('Izin lokasi, kamera, dan kontak sudah ditinjau', 'Location, camera and contact permissions have been reviewed'),
  B('Foto KTP tidak tersimpan di galeri tanpa kunci', 'Photos of your ID are not in an unlocked gallery'), B('Data penting punya cadangan', 'Important data is backed up'),
]))
export const ECO = live(list('e', [
  B('Membawa botol minum sendiri', 'Bring your own water bottle'), B('Menolak kantong plastik', 'Refuse plastic bags'), B('Memilah sampah', 'Sort your waste'), B('Berjalan kaki, bersepeda, atau naik angkutan umum', 'Walk, cycle or take public transport'),
  B('Mematikan lampu dan alat yang tidak dipakai', 'Turn off lights and unused devices'), B('Menghabiskan makanan', 'Finish your food'),
]))
