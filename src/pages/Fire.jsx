import CallList from '../components/CallList'
import Checklist from '../components/Checklist'
import ReportCenter from '../components/ReportCenter'
import { LoadState, Page, Section, Stats } from '../components/ui'
import { FIRE } from '../data/checklists'
import { num } from '../lib/format'
import { useScene } from '../lib/useScene'
import { compass, useDistrict, useWeather } from '../lib/weather'
import { B, L, live } from '../lib/lang'

const CATS = ['kebakaran']
// Garis di udara mengikuti arah dan kecepatan angin saat ini.
const SCENE = { wind: true, pulse: { point: [-7.338, 108.2145], tone: 'danger' } }
const STEPS = live([
  [B('Teriakkan kebakaran dan keluarkan semua orang', 'Shout that there is a fire and get everyone out'), B('Jangan kembali untuk mengambil barang.', 'Do not go back for belongings.')],
  [B('Telepon 112 atau 113', 'Call 112 or 113'), B('Sebut alamat dan patokan, apa yang terbakar, dan apakah ada orang di dalam.', 'Give the address and a landmark, what is burning, and whether anyone is inside.')],
  [B('Matikan listrik dan gas kalau aman dilakukan', 'Cut the power and gas if it is safe'), B('Jangan menyiram api dari listrik atau minyak dengan air.', 'Never pour water on electrical or oil fires.')],
  [B('Padamkan hanya kalau apinya masih kecil', 'Only fight the fire while it is small'), B('Pakai APAR, atau tutup wajan yang terbakar dengan tutup panci atau kain basah yang diperas.', 'Use an extinguisher, or cover a burning pan with a lid or a wrung-out wet cloth.')],
  [B('Merunduk kalau ada asap', 'Stay low if there is smoke'), B('Tutup hidung dengan kain basah. Raba pintu sebelum dibuka. Kalau panas, cari jalan lain.', 'Cover your nose with a wet cloth. Feel doors before opening them. If one is hot, find another way.')],
  [B('Kosongkan jalan untuk mobil pemadam', 'Clear the road for the fire engine'), B('Tunggu di titik kumpul dan tunjukkan sumber air terdekat ke petugas.', 'Wait at the meeting point and show the crew the nearest water source.')],
])

export default function Fire() {
  const [district] = useDistrict()
  const weather = useWeather(district)
  const w = weather.data?.now
  useScene(SCENE)
  return (
    <Page title={L('Pemadam kebakaran', 'Fire service')} lead={L('Yang harus dilakukan saat ada api, dan cara mencegahnya dari rumah.', 'What to do when there is a fire, and how to prevent one at home.')}>
      <CallList ids={['damkar', 'gece']} />
      <Section title={L('Saat terjadi kebakaran', 'During a fire')}>
        <ol className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          {STEPS.map(([a, b], i) => (
            <li key={a} className="flex gap-4"><span className="text-xl font-semibold text-brand">{i + 1}</span><div><p className="font-medium">{a}</p><p className="text-[15px] text-muted">{b}</p></div></li>
          ))}
        </ol>
      </Section>
      <Section title={L('Kondisi angin sekarang', 'Wind right now')} note={L(`Kecamatan ${district}. Garis yang melintas di kota mengikuti arah dan kecepatan angin ini.`, `${district} district. The streaks across the city follow this wind's direction and speed.`)}>
        {w ? <Stats items={[[L('Angin', 'Wind'), L(`${num(w.wind)} km/jam`, `${num(w.wind)} km/h`), L(`dari ${compass(w.windDir)}`, `from the ${compass(w.windDir)}`)], [L('Embusan terkuat', 'Strongest gust'), L(`${num(w.gust)} km/jam`, `${num(w.gust)} km/h`)], [L('Kelembapan', 'Humidity'), `${w.humidity}%`], [L('Suhu', 'Temperature'), `${Math.round(w.temp)}°`]]} /> : <LoadState failed={weather.failed} />}
      </Section>
      <Section title={L('Cek rumah kamu', 'Check your home')} note={L('Centang yang sudah aman. Ulangi pemeriksaannya beberapa bulan sekali.', 'Tick what is already safe. Repeat the check every few months.')}><Checklist storeKey="check:fire" items={FIRE} unit={L('sudah aman', 'safe')} /></Section>
      <ReportCenter categories={CATS} title={L('Laporan kebakaran', 'Fire reports')} />
    </Page>
  )
}
