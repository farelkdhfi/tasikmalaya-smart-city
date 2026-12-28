import { RotateCw } from 'lucide-react'
import { useMemo } from 'react'
import { Bars, TrendArea } from '../components/charts'
import { Badge, LoadState, Page, Section, Stats } from '../components/ui'
import { DISTRICTS } from '../data/places'
import { dateShort, day, num, time, useNow } from '../lib/format'
import { useScene } from '../lib/useScene'
import { aqiLevel, compass, nextHours, sky, useAir, useDistrict, useWeather } from '../lib/weather'

export default function City() {
  const now = useNow()
  const [district, setDistrict] = useDistrict()
  const weather = useWeather(district)
  const air = useAir(district)
  const hours = useMemo(() => (weather.data ? nextHours(weather.data.hours, 24, now).map((h) => ({ ...h, label: time(h.t) })) : []), [weather.data, now])
  const airHours = useMemo(() => (air.data ? nextHours(air.data.hours, 24, now).map((h) => ({ ...h, label: time(h.t) })) : []), [air.data, now])
  const w = weather.data?.now
  const a = air.data?.now
  const level = a && aqiLevel(a.aqi)

  // Lengkung 24 batang di atas kota: tinggi = suhu, warna = peluang hujan.
  useScene(useMemo(() => {
    const temps = hours.map((h) => h.temp)
    const lo = Math.min(...temps); const hi = Math.max(...temps)
    return {
      markers: DISTRICTS.map((d) => ({ id: d.name, point: d.point, label: d.name, sub: d.name === district && w ? `${Math.round(w.temp)}°, ${sky(w.code).toLowerCase()}` : '', tone: d.name === district ? 'gold' : 'brand', onClick: () => setDistrict(d.name) })).sort((x) => (x.id === district ? -1 : 0)),
      bars: hours.length ? { point: [-7.332, 108.22], items: hours.map((h) => ({ value: (h.temp - lo) / (hi - lo || 1), tone: h.chance / 100 })) } : null,
    }
  }, [hours, district, w, setDistrict]))

  return (
    <Page size="lg" title="Cuaca dan udara" lead={weather.at ? `Kecamatan ${district}, diperbarui pukul ${time(weather.at)}.` : `Kecamatan ${district}.`}
      actions={<>
        <select className="input w-auto!" aria-label="Kecamatan" value={district} onChange={(e) => setDistrict(e.target.value)}>{DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}</select>
        <button type="button" className="btn btn-secondary" disabled={weather.busy || air.busy} onClick={() => { weather.refresh(); air.refresh() }}><RotateCw size={16} className={weather.busy ? 'animate-spin' : ''} />Perbarui</button>
      </>}>
      {w ? (
        <>
          <p className="text-[15px] text-muted">Deretan batang di kota menunjukkan 24 jam ke depan: makin tinggi makin panas, makin putih makin besar peluang hujannya.</p>
          <Stats items={[
            ['Sekarang', `${Math.round(w.temp)}°`, `${sky(w.code)}, terasa ${Math.round(w.feels)}°`],
            ['Kelembapan', `${w.humidity}%`],
            ['Angin', `${num(w.wind)} km/jam`, `dari ${compass(w.windDir)}`],
            ['Matahari', `${time(weather.data.days[0].sunrise)}`, `terbenam ${time(weather.data.days[0].sunset)}`],
          ]} />
          <div className="grid gap-12 lg:grid-cols-2">
            <Section title="Suhu 24 jam ke depan" note="Derajat Celsius"><TrendArea data={hours} y="temp" unit="°C" label="Grafik suhu 24 jam ke depan" /></Section>
            <Section title="Peluang hujan" note="Persen per jam"><Bars data={hours} y="chance" unit="%" domain={[0, 100]} label="Grafik peluang hujan 24 jam ke depan" /></Section>
          </div>
          <Section title="7 hari ke depan">
            <div className="overflow-x-auto">
              <table className="w-full min-w-140 text-left">
                <thead><tr className="border-b border-[#5a5a5e] text-[15px]">{['Hari', 'Cuaca', 'Suhu', 'Peluang hujan', 'Curah hujan'].map((h) => <th key={h} className="py-2.5 pr-4 font-medium">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {weather.data.days.map((d, i) => (
                    <tr key={d.t}>
                      <td className="py-3 pr-4 font-medium">{i === 0 ? 'Hari ini' : day(d.t)} <span className="font-normal text-muted">{dateShort(d.t)}</span></td>
                      <td className="py-3 pr-4">{sky(d.code)}</td>
                      <td className="py-3 pr-4">{Math.round(d.min)}° sampai {Math.round(d.max)}°</td>
                      <td className="py-3 pr-4">{d.chance}%</td>
                      <td className="py-3">{num(d.rain, 1)} mm {d.rain >= 50 && <Badge tone="danger">Lebat</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </>
      ) : <LoadState failed={weather.failed} />}

      <Section title="Kualitas udara" note="Indeks AQI Amerika Serikat. Makin kecil makin bersih.">
        {a ? (
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <p className="flex items-center gap-3"><span className="text-5xl font-semibold tracking-tight">{a.aqi}</span><Badge tone={level.tone}>{level.label}</Badge></p>
              <p className="mt-3 max-w-prose">{level.advice}</p>
              <dl className="mt-5 divide-y divide-line border-y border-line text-[15px]">
                {[['PM2,5', a.pm25], ['PM10', a.pm10], ['Ozon', a.ozone], ['Nitrogen dioksida', a.no2]].map(([k, v]) => <div key={k} className="flex justify-between py-2"><dt className="text-muted">{k}</dt><dd className="font-medium">{num(v, 1)} µg/m³</dd></div>)}
              </dl>
            </div>
            <TrendArea data={airHours} y="aqi" unit="AQI" domain={[0, 'auto']} height={260} label="Grafik indeks kualitas udara 24 jam ke depan" />
          </div>
        ) : <LoadState failed={air.failed} />}
        <p className="mt-4 text-sm text-muted">Angka berasal dari model cuaca dan udara Open-Meteo, bukan sensor di lokasi.</p>
      </Section>
    </Page>
  )
}
