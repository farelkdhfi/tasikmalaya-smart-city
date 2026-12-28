import CallList from '../components/CallList'
import Checklist from '../components/Checklist'
import ReportCenter from '../components/ReportCenter'
import { LoadState, Page, Section, Stats } from '../components/ui'
import { FIRE } from '../data/checklists'
import { num } from '../lib/format'
import { compass, useDistrict, useWeather } from '../lib/weather'

const CATS = ['kebakaran']
const STEPS = [
  ['Teriakkan kebakaran dan keluarkan semua orang', 'Jangan kembali untuk mengambil barang.'],
  ['Telepon 112 atau 113', 'Sebut alamat dan patokan, apa yang terbakar, dan apakah ada orang di dalam.'],
  ['Matikan listrik dan gas kalau aman dilakukan', 'Jangan menyiram api dari listrik atau minyak dengan air.'],
  ['Padamkan hanya kalau apinya masih kecil', 'Pakai APAR, atau tutup wajan yang terbakar dengan tutup panci atau kain basah yang diperas.'],
  ['Merunduk kalau ada asap', 'Tutup hidung dengan kain basah. Raba pintu sebelum dibuka. Kalau panas, cari jalan lain.'],
  ['Kosongkan jalan untuk mobil pemadam', 'Tunggu di titik kumpul dan tunjukkan sumber air terdekat ke petugas.'],
]

export default function Fire() {
  const [district] = useDistrict()
  const weather = useWeather(district)
  const w = weather.data?.now
  return (
    <Page title="Pemadam kebakaran" lead="Yang harus dilakukan saat ada api, dan cara mencegahnya dari rumah.">
      <CallList ids={['damkar', 'gece']} />
      <Section title="Saat terjadi kebakaran">
        <ol className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          {STEPS.map(([a, b], i) => (
            <li key={a} className="flex gap-4"><span className="text-xl font-semibold text-brand">{i + 1}</span><div><p className="font-medium">{a}</p><p className="text-[15px] text-muted">{b}</p></div></li>
          ))}
        </ol>
      </Section>
      <Section title="Kondisi angin sekarang" note={`Kecamatan ${district}. Udara kering dan angin kencang membuat api lebih cepat merambat.`}>
        {w ? <Stats items={[['Angin', `${num(w.wind)} km/jam`, `dari ${compass(w.windDir)}`], ['Embusan terkuat', `${num(w.gust)} km/jam`], ['Kelembapan', `${w.humidity}%`], ['Suhu', `${Math.round(w.temp)}°`]]} /> : <LoadState failed={weather.failed} />}
      </Section>
      <Section title="Cek rumah kamu" note="Centang yang sudah aman. Ulangi pemeriksaannya beberapa bulan sekali."><Checklist storeKey="check:fire" items={FIRE} unit="sudah aman" /></Section>
      <ReportCenter categories={CATS} title="Laporan kebakaran" />
    </Page>
  )
}
