import { B, live } from '../lib/lang'

export const WASTE = live({
  organik: { label: B('Organik', 'Organic'), how: B('Jadikan kompos atau masukkan ke lubang biopori. Tiriskan dulu supaya tidak berair.', 'Compost it or put it in a biopore hole. Drain it first so it is not wet.') },
  plastik: { label: B('Plastik', 'Plastic'), how: B('Bilas, keringkan, lalu setor ke bank sampah atau pengepul.', 'Rinse, dry, then take it to a waste bank or collector.') },
  kertas: { label: B('Kertas', 'Paper'), how: B('Jaga tetap kering, ikat rapi, lalu setor ke bank sampah.', 'Keep it dry, tie it neatly, then take it to a waste bank.') },
  logam: { label: B('Logam', 'Metal'), how: B('Bilas dan pipihkan kaleng, lalu setor ke bank sampah atau pengepul.', 'Rinse and flatten cans, then take them to a waste bank or collector.') },
  kaca: { label: B('Kaca', 'Glass'), how: B('Pisahkan dalam wadah keras. Bungkus pecahan dengan koran dan beri tulisan.', 'Keep it in a hard container. Wrap broken pieces in newspaper and label them.') },
  b3: { label: B('B3 (berbahaya)', 'Hazardous'), how: B('Jangan dicampur atau dibakar. Simpan terpisah di wadah tertutup dan tanyakan titik kumpulnya ke Dinas Lingkungan Hidup.', 'Do not mix or burn it. Store it in a separate closed container and ask the Environment Agency for a collection point.') },
  residu: { label: B('Residu', 'Residual'), how: B('Tidak bisa didaur ulang. Masukkan ke kantong tertutup untuk diangkut petugas.', 'It cannot be recycled. Put it in a closed bag for collection.') },
})

export const ITEMS = live([
  [B('Sisa nasi', 'Leftover rice'), 'organik'], [B('Kulit buah', 'Fruit peel'), 'organik'], [B('Sayur busuk', 'Rotten vegetables'), 'organik'], [B('Daun kering', 'Dry leaves'), 'organik'], [B('Ampas kopi', 'Coffee grounds'), 'organik'], [B('Ampas teh', 'Tea leaves'), 'organik'], [B('Cangkang telur', 'Eggshells'), 'organik'], [B('Tulang ikan', 'Fish bones'), 'organik'], [B('Bungkus daun pisang', 'Banana leaf wrap'), 'organik'],
  [B('Botol air mineral', 'Water bottle'), 'plastik'], [B('Gelas plastik', 'Plastic cup'), 'plastik'], [B('Galon', 'Water gallon'), 'plastik'], [B('Botol sampo', 'Shampoo bottle'), 'plastik'], [B('Kantong kresek', 'Plastic bag'), 'plastik'], [B('Jeriken', 'Jerrycan'), 'plastik'], [B('Tutup botol', 'Bottle cap'), 'plastik'], [B('Ember pecah', 'Broken bucket'), 'plastik'],
  [B('Kardus', 'Cardboard'), 'kertas'], [B('Koran', 'Newspaper'), 'kertas'], [B('Buku tulis bekas', 'Used notebook'), 'kertas'], [B('Kertas HVS', 'Office paper'), 'kertas'], [B('Karton telur', 'Egg carton'), 'kertas'], [B('Kotak susu', 'Milk carton'), 'kertas'],
  [B('Kaleng minuman', 'Drink can'), 'logam'], [B('Kaleng susu', 'Milk tin'), 'logam'], [B('Paku', 'Nails'), 'logam'], [B('Panci rusak', 'Broken pan'), 'logam'], [B('Kawat', 'Wire'), 'logam'],
  [B('Botol kaca', 'Glass bottle'), 'kaca'], [B('Botol kecap', 'Soy sauce bottle'), 'kaca'], [B('Gelas pecah', 'Broken glass'), 'kaca'], [B('Cermin pecah', 'Broken mirror'), 'kaca'],
  [B('Baterai', 'Battery'), 'b3'], [B('Lampu bekas', 'Used light bulb'), 'b3'], [B('Aki', 'Car battery'), 'b3'], [B('Kaleng cat', 'Paint can'), 'b3'], [B('Oli bekas', 'Used oil'), 'b3'], [B('Obat kedaluwarsa', 'Expired medicine'), 'b3'], [B('Botol pestisida', 'Pesticide bottle'), 'b3'], [B('HP rusak', 'Broken phone'), 'b3'], [B('Kabel dan charger', 'Cables and chargers'), 'b3'], [B('Jarum suntik', 'Syringe'), 'b3'],
  [B('Popok sekali pakai', 'Disposable nappy'), 'residu'], [B('Pembalut', 'Sanitary pad'), 'residu'], [B('Puntung rokok', 'Cigarette butt'), 'residu'], [B('Tisu bekas', 'Used tissue'), 'residu'], ['Styrofoam', 'residu'], [B('Bungkus mi instan', 'Instant noodle wrapper'), 'residu'], [B('Kertas nasi berminyak', 'Greasy food paper'), 'residu'], [B('Masker bekas', 'Used mask'), 'residu'],
].map(([name, type]) => ({ name, type, keys: `${name.id ?? name}|${name.en ?? name}`.toLowerCase().split('|') })))
