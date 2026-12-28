# Tasikmalaya Smart City

Kota Tasikmalaya dalam 3D di browser, dibangun dari puluhan ribu tapak bangunan asli OpenStreetMap. Setiap layanan punya tempatnya di kota: cuaca, CCTV, rute, laporan warga, kesehatan, dan nomor darurat. Tanpa backend dan tanpa database.

Demo: https://tasikmalaya-smart-city.vercel.app/

Juara Harapan 2, FIT Competition 2024. Proyek mandiri, bukan kanal resmi Pemerintah Kota Tasikmalaya.

## Kota 3D

- Bangunan, jalan, sungai, dan sawah dari data peta. Tinggi bangunan perkiraan dari luas tapaknya.
- Langit, hujan, dan cahaya mengikuti cuaca dan jam sebenarnya. Garis waktu di beranda menampilkan kota sampai 24 jam ke depan.
- Kamera berpindah ke lokasi yang sesuai di tiap halaman. Rute, gempa, CCTV, dan laporan tampil langsung di kota.
- Ketajaman turun otomatis di perangkat yang berat. Kota 3D bisa dimatikan, dan semua layanan tetap jalan tanpa WebGL.

## Asisten

Hologram payung geulis yang berubah sesuai keadaan: mendengarkan, berpikir, menjawab, atau darurat. Bisa diajak bicara (browser yang mendukung pengenalan suara) dan mengendalikan kota, misalnya "terbang ke Situ Gede", "ubah kota jadi malam", atau "buka CCTV".

## Bahasa

Indonesia dan Inggris, bisa diganti langsung dari menu tanpa memuat ulang halaman. Teks kedua bahasa ditulis berdampingan dengan `L('Simpan', 'Save')` dari `src/lib/lang.js`.

## Fitur

**Kota**
- Cuaca per jam dan 7 hari serta kualitas udara untuk 10 kecamatan
- Pencarian rute mobil, sepeda, dan jalan kaki dengan petunjuk jalan
- Jadwal obat, janji temu, tekanan darah, dan kartu kesehatan
- Agenda yang bisa dikirim ke kalender HP (.ics)
- Panduan pilah sampah, catatan timbangan, dan jadwal angkut

**Keamanan**
- Nomor darurat, berbagi lokasi, dan kontak keluarga
- Siaran langsung CCTV ATCS dengan tampilan 1, 2, atau 4 layar
- Gempa BMKG dengan jarak dari Tasikmalaya dan peringatan hujan lebat
- Kantor polisi terdekat, catatan kehilangan, dan kartu identitas anak

**Belajar**
- Kelas singkat dengan kuis
- Pemeriksa tautan dan kebocoran kata sandi
- Kalkulator jejak karbon
- Grafik tumbuh kembang anak dengan standar WHO dan jadwal imunisasi

Laporan warga disimpan di perangkat dan disampaikan oleh pengguna sendiri lewat WhatsApp atau telepon. Aplikasi ini tidak mengirim laporan ke petugas.

## Data

| Data | Sumber |
| --- | --- |
| Bangunan dan jalan 3D | OpenFreeMap, OpenMapTiles, OpenStreetMap |
| Cuaca dan kualitas udara | Open-Meteo |
| Gempa | BMKG |
| Peta, pencarian tempat, rute | OpenStreetMap, Nominatim, routing.openstreetmap.de |
| CCTV | ATCS Kota Tasikmalaya, lewat rewrite di `vercel.json` |
| Kebocoran kata sandi | Have I Been Pwned (hanya 5 karakter pertama hash yang dikirim) |
| Data pengguna | `localStorage` dengan awalan `tsc:` |

## Teknologi

React 19, Vite 7, Three.js, Tailwind CSS 4, React Router, Recharts, Leaflet, hls.js.

## Menjalankan

```bash
git clone https://github.com/farelkdhfi/tasikmalaya-smart-city.git
cd tasikmalaya-smart-city
npm install
npm run dev
```

`VITE_LOREM` (opsional) berisi API key Groq untuk menjawab pertanyaan bebas di Asisten. Tanpa key, Asisten tetap menjawab dari data dan layanan yang ada. Semua variabel `VITE_` ikut terbaca publik di berkas JavaScript, jadi pakai key dengan batas pemakaian.

## Struktur

```
src/
  components/   komponen bersama
  data/         data statis
  lib/          penyimpanan, API, dan logika
  pages/        satu berkas per halaman
  world/        mesin kota 3D: petak peta, shader, langit, kamera
```
