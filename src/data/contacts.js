import { B, live } from '../lib/lang'

// 112: Perwal Kota Tasikmalaya No. 18 Tahun 2024. 119: PSC 119 Sicetar, Perwal No. 9 Tahun 2018. 129: KemenPPPA.
export const CONTACTS = live({
  gece: { tel: '112', name: B('Panggilan darurat GeCe 112', 'GeCe 112 emergency line'), note: B('Semua keadaan darurat di Kota Tasikmalaya. Gratis, 24 jam.', 'Any emergency in Tasikmalaya City. Free, 24 hours.') },
  medis: { tel: '119', name: B('Ambulans PSC 119 Sicetar', 'PSC 119 Sicetar ambulance'), note: B('Gawat darurat medis.', 'Medical emergencies.') },
  polisi: { tel: '110', name: B('Polisi', 'Police'), note: B('Tindak kejahatan dan gangguan keamanan.', 'Crime and security disturbances.') },
  damkar: { tel: '113', name: B('Pemadam kebakaran', 'Fire service'), note: B('Kebakaran dan penyelamatan. Kalau tidak tersambung, telepon 112.', 'Fires and rescues. If you cannot get through, call 112.') },
  sapa: { tel: '129', name: 'SAPA 129', note: B('Kekerasan terhadap perempuan dan anak.', 'Violence against women and children.'), wa: '628111129129' },
})
