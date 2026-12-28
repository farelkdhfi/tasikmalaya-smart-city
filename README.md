# Tasikmalaya Smart City

Layanan kota dalam satu tempat: cuaca, CCTV, rute, laporan warga, kesehatan, dan nomor darurat. Seluruhnya berjalan di browser, tanpa backend dan tanpa database.

Demo: https://tasikmalaya-smart-city.vercel.app/

Juara Harapan 2, FIT Competition 2024. Proyek mandiri, bukan kanal resmi Pemerintah Kota Tasikmalaya.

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
| Cuaca dan kualitas udara | Open-Meteo |
| Gempa | BMKG |
| Peta, pencarian tempat, rute | OpenStreetMap, Nominatim, routing.openstreetmap.de |
| CCTV | ATCS Kota Tasikmalaya, lewat rewrite di `vercel.json` |
| Kebocoran kata sandi | Have I Been Pwned (hanya 5 karakter pertama hash yang dikirim) |
| Data pengguna | `localStorage` dengan awalan `tsc:` |

## Teknologi

React 19, Vite 7, Tailwind CSS 4, React Router, Recharts, Leaflet, hls.js.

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
```
