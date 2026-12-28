import { RotateCw } from 'lucide-react'
import { useMemo } from 'react'
import { Bars, TrendArea } from '../components/charts'
import { Badge, LoadState, Page, Section, Stats } from '../components/ui'
import { DISTRICTS } from '../data/places'
import { dateShort, day, num, time, useNow } from '../lib/format'
import { useScene } from '../lib/useScene'
import { aqiLevel, compass, nextHours, sky, useAir, useDistrict, useWeather } from '../lib/weather'
import { L } from '../lib/lang'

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
    <Page size="lg" title={L('Cuaca dan udara', 'Weather and air')} lead={weather.at ? L(`Kecamatan ${district}, diperbarui pukul ${time(weather.at)}.`, `${district} district, updated at ${time(weather.at)}.`) : L(`Kecamatan ${district}.`, `${district} district.`)}
      actions={<>
        <select className="input w-auto!" aria-label={L('Kecamatan', 'District')} value={district} onChange={(e) => setDistrict(e.target.value)}>{DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}</select>
        <button type="button" className="btn btn-secondary" disabled={weather.busy || air.busy} onClick={() => { weather.refresh(); air.refresh() }}><RotateCw size={16} className={weather.busy ? 'animate-spin' : ''} />{L('Perbarui', 'Refresh')}</button>
      </>}>
      {w ? (
        <>
          <p className="text-[15px] text-muted">{L('Deretan batang di kota menunjukkan 24 jam ke depan: makin tinggi makin panas, makin putih makin besar peluang hujannya.', 'The bars over the city show the next 24 hours: taller means hotter, whiter means a higher chance of rain.')}</p>
          <Stats items={[
            [L('Sekarang', 'Now'), `${Math.round(w.temp)}°`, L(`${sky(w.code)}, terasa ${Math.round(w.feels)}°`, `${sky(w.code)}, feels like ${Math.round(w.feels)}°`)],
            [L('Kelembapan', 'Humidity'), `${w.humidity}%`],
            [L('Angin', 'Wind'), L(`${num(w.wind)} km/jam`, `${num(w.wind)} km/h`), L(`dari ${compass(w.windDir)}`, `from the ${compass(w.windDir)}`)],
            [L('Matahari', 'Sun'), `${time(weather.data.days[0].sunrise)}`, L(`terbenam ${time(weather.data.days[0].sunset)}`, `sets at ${time(weather.data.days[0].sunset)}`)],
          ]} />
          <div className="grid gap-12 lg:grid-cols-2">
            <Section title={L('Suhu 24 jam ke depan', 'Temperature, next 24 hours')} note={L('Derajat Celsius', 'Degrees Celsius')}><TrendArea data={hours} y="temp" unit="°C" label={L('Grafik suhu 24 jam ke depan', 'Temperature chart for the next 24 hours')} /></Section>
            <Section title={L('Peluang hujan', 'Chance of rain')} note={L('Persen per jam', 'Percent per hour')}><Bars data={hours} y="chance" unit="%" domain={[0, 100]} label={L('Grafik peluang hujan 24 jam ke depan', 'Chance of rain chart for the next 24 hours')} /></Section>
          </div>
          <Section title={L('7 hari ke depan', 'Next 7 days')}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-140 text-left">
                <thead><tr className="border-b border-[#5a5a5e] text-[15px]">{[L('Hari', 'Day'), L('Cuaca', 'Weather'), L('Suhu', 'Temperature'), L('Peluang hujan', 'Chance of rain'), L('Curah hujan', 'Rainfall')].map((h) => <th key={h} className="py-2.5 pr-4 font-medium">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {weather.data.days.map((d, i) => (
                    <tr key={d.t}>
                      <td className="py-3 pr-4 font-medium">{i === 0 ? L('Hari ini', 'Today') : day(d.t)} <span className="font-normal text-muted">{dateShort(d.t)}</span></td>
                      <td className="py-3 pr-4">{sky(d.code)}</td>
                      <td className="py-3 pr-4">{Math.round(d.min)}{L('° sampai ', '° to ')}{Math.round(d.max)}°</td>
                      <td className="py-3 pr-4">{d.chance}%</td>
                      <td className="py-3">{num(d.rain, 1)} mm {d.rain >= 50 && <Badge tone="danger">{L('Lebat', 'Heavy')}</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </>
      ) : <LoadState failed={weather.failed} />}

      <Section title={L('Kualitas udara', 'Air quality')} note={L('Indeks AQI Amerika Serikat. Makin kecil makin bersih.', 'United States AQI. Lower is cleaner.')}>
        {a ? (
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <p className="flex items-center gap-3"><span className="text-5xl font-semibold tracking-tight">{a.aqi}</span><Badge tone={level.tone}>{level.label}</Badge></p>
              <p className="mt-3 max-w-prose">{level.advice}</p>
              <dl className="mt-5 divide-y divide-line border-y border-line text-[15px]">
                {[[L('PM2,5', 'PM2.5'), a.pm25], ['PM10', a.pm10], [L('Ozon', 'Ozone'), a.ozone], [L('Nitrogen dioksida', 'Nitrogen dioxide'), a.no2]].map(([k, v]) => <div key={k} className="flex justify-between py-2"><dt className="text-muted">{k}</dt><dd className="font-medium">{num(v, 1)} µg/m³</dd></div>)}
              </dl>
            </div>
            <TrendArea data={airHours} y="aqi" unit="AQI" domain={[0, 'auto']} height={260} label={L('Grafik indeks kualitas udara 24 jam ke depan', 'Air quality chart for the next 24 hours')} />
          </div>
        ) : <LoadState failed={air.failed} />}
        <p className="mt-4 text-sm text-muted">{L('Angka berasal dari model cuaca dan udara Open-Meteo, bukan sensor di lokasi.', 'Figures come from Open-Meteo weather and air models, not from local sensors.')}</p>
      </Section>
    </Page>
  )
}
