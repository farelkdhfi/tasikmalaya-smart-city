export const WASTE = {
  organik: { label: 'Organik', how: 'Jadikan kompos atau masukkan ke lubang biopori. Tiriskan dulu supaya tidak berair.' },
  plastik: { label: 'Plastik', how: 'Bilas, keringkan, lalu setor ke bank sampah atau pengepul.' },
  kertas: { label: 'Kertas', how: 'Jaga tetap kering, ikat rapi, lalu setor ke bank sampah.' },
  logam: { label: 'Logam', how: 'Bilas dan pipihkan kaleng, lalu setor ke bank sampah atau pengepul.' },
  kaca: { label: 'Kaca', how: 'Pisahkan dalam wadah keras. Bungkus pecahan dengan koran dan beri tulisan.' },
  b3: { label: 'B3 (berbahaya)', how: 'Jangan dicampur atau dibakar. Simpan terpisah di wadah tertutup dan tanyakan titik kumpulnya ke Dinas Lingkungan Hidup.' },
  residu: { label: 'Residu', how: 'Tidak bisa didaur ulang. Masukkan ke kantong tertutup untuk diangkut petugas.' },
}

export const ITEMS = [
  ['Sisa nasi', 'organik'], ['Kulit buah', 'organik'], ['Sayur busuk', 'organik'], ['Daun kering', 'organik'], ['Ampas kopi', 'organik'], ['Ampas teh', 'organik'], ['Cangkang telur', 'organik'], ['Tulang ikan', 'organik'], ['Bungkus daun pisang', 'organik'],
  ['Botol air mineral', 'plastik'], ['Gelas plastik', 'plastik'], ['Galon', 'plastik'], ['Botol sampo', 'plastik'], ['Kantong kresek', 'plastik'], ['Jeriken', 'plastik'], ['Tutup botol', 'plastik'], ['Ember pecah', 'plastik'],
  ['Kardus', 'kertas'], ['Koran', 'kertas'], ['Buku tulis bekas', 'kertas'], ['Kertas HVS', 'kertas'], ['Karton telur', 'kertas'], ['Kotak susu', 'kertas'],
  ['Kaleng minuman', 'logam'], ['Kaleng susu', 'logam'], ['Paku', 'logam'], ['Panci rusak', 'logam'], ['Kawat', 'logam'],
  ['Botol kaca', 'kaca'], ['Botol kecap', 'kaca'], ['Gelas pecah', 'kaca'], ['Cermin pecah', 'kaca'],
  ['Baterai', 'b3'], ['Lampu bekas', 'b3'], ['Aki', 'b3'], ['Kaleng cat', 'b3'], ['Oli bekas', 'b3'], ['Obat kedaluwarsa', 'b3'], ['Botol pestisida', 'b3'], ['HP rusak', 'b3'], ['Kabel dan charger', 'b3'], ['Jarum suntik', 'b3'],
  ['Popok sekali pakai', 'residu'], ['Pembalut', 'residu'], ['Puntung rokok', 'residu'], ['Tisu bekas', 'residu'], ['Styrofoam', 'residu'], ['Bungkus mi instan', 'residu'], ['Kertas nasi berminyak', 'residu'], ['Masker bekas', 'residu'],
].map(([name, type]) => ({ name, type }))
