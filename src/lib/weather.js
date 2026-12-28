import { useCallback } from 'react'
import { DISTRICTS } from '../data/places'
import { getJson, load, useRemote } from './remote'
import { read, useStore } from './store'
import { B, L, live } from './lang'

const TTL = 15 * 60e3
const point = (district) => (DISTRICTS.find((d) => d.name === district) ?? DISTRICTS[0]).point

async function fetchWeather(district) {
  const [lat, lng] = point(district)
  const j = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&timezone=Asia%2FJakarta&forecast_days=7&timeformat=unixtime`
    + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation'
    + '&hourly=temperature_2m,precipitation_probability,precipitation,weather_code'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset')
  const c = j.current
  return {
    now: {
      temp: c.temperature_2m, feels: c.apparent_temperature, humidity: c.relative_humidity_2m, code: c.weather_code,
      wind: c.wind_speed_10m, windDir: c.wind_direction_10m, gust: c.wind_gusts_10m, rain: c.precipitation,
    },
    hours: j.hourly.time.map((t, i) => ({
      t: t * 1000, temp: j.hourly.temperature_2m[i], chance: j.hourly.precipitation_probability[i] ?? 0,
      rain: j.hourly.precipitation[i], code: j.hourly.weather_code[i],
    })),
    days: j.daily.time.map((t, i) => ({
      t: t * 1000, code: j.daily.weather_code[i], max: j.daily.temperature_2m_max[i], min: j.daily.temperature_2m_min[i],
      rain: j.daily.precipitation_sum[i], chance: j.daily.precipitation_probability_max[i] ?? 0,
      sunrise: j.daily.sunrise[i] * 1000, sunset: j.daily.sunset[i] * 1000,
    })),
  }
}

async function fetchAir(district) {
  const [lat, lng] = point(district)
  const j = await getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&timezone=Asia%2FJakarta&timeformat=unixtime&forecast_days=2&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide&hourly=us_aqi`)
  return {
    now: { aqi: j.current.us_aqi, pm25: j.current.pm2_5, pm10: j.current.pm10, ozone: j.current.ozone, no2: j.current.nitrogen_dioxide },
    hours: j.hourly.time.map((t, i) => ({ t: t * 1000, aqi: j.hourly.us_aqi[i] })).filter((h) => h.aqi !== null),
  }
}

export const currentDistrict = () => read('district', 'Tawang')
export const useDistrict = () => useStore('district', 'Tawang')
export const loadWeather = (d = currentDistrict()) => load(`weather:${d}`, () => fetchWeather(d), TTL)
export const loadAir = (d = currentDistrict()) => load(`air:${d}`, () => fetchAir(d), TTL)
export const useWeather = (d) => useRemote(`weather:${d}`, useCallback(() => fetchWeather(d), [d]), TTL)
export const useAir = (d) => useRemote(`air:${d}`, useCallback(() => fetchAir(d), [d]), TTL)

const CODES = live([
  [[0], B('Cerah', 'Clear')], [[1], B('Cerah berawan', 'Mostly clear')], [[2], B('Berawan sebagian', 'Partly cloudy')], [[3], B('Berawan', 'Cloudy')], [[45, 48], B('Berkabut', 'Foggy')],
  [[51, 53, 55, 56, 57], B('Gerimis', 'Drizzle')], [[61, 80], B('Hujan ringan', 'Light rain')], [[63, 81], B('Hujan sedang', 'Moderate rain')], [[65, 82], B('Hujan lebat', 'Heavy rain')],
  [[95, 96, 99], B('Hujan petir', 'Thunderstorm')],
])
export const sky = (code) => CODES.find(([list]) => list.includes(code))?.[1] ?? L('Berawan', 'Cloudy')

export function aqiLevel(aqi) {
  if (aqi <= 50) return { label: L('Baik', 'Good'), tone: 'ok', advice: L('Aman untuk beraktivitas di luar.', 'Fine for outdoor activities.') }
  if (aqi <= 100) return { label: L('Sedang', 'Moderate'), tone: 'warn', advice: L('Aman untuk kebanyakan orang. Yang sangat sensitif sebaiknya mengurangi aktivitas berat di luar.', 'Fine for most people. Very sensitive people should cut down on heavy outdoor activity.') }
  if (aqi <= 150) return { label: L('Tidak sehat bagi kelompok sensitif', 'Unhealthy for sensitive groups'), tone: 'warn', advice: L('Anak, lansia, dan penderita asma sebaiknya mengurangi aktivitas di luar.', 'Children, older people and people with asthma should cut down on outdoor activity.') }
  if (aqi <= 200) return { label: L('Tidak sehat', 'Unhealthy'), tone: 'danger', advice: L('Kurangi aktivitas di luar dan pakai masker.', 'Cut down on outdoor activity and wear a mask.') }
  return { label: L('Sangat tidak sehat', 'Very unhealthy'), tone: 'danger', advice: L('Hindari aktivitas di luar rumah.', 'Avoid outdoor activity.') }
}

const WINDS = live([B('utara', 'north'), B('timur laut', 'north-east'), B('timur', 'east'), B('tenggara', 'south-east'), B('selatan', 'south'), B('barat daya', 'south-west'), B('barat', 'west'), B('barat laut', 'north-west')])
export const compass = (deg) => WINDS[Math.round(deg / 45) % 8]

export const nextHours = (hours, n, from = Date.now()) => hours.filter((h) => h.t > from - 36e5).slice(0, n)
