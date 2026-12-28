import { useEffect, useRef } from 'react'
import { useStore } from '../lib/store'
import { useDistrict, useWeather } from '../lib/weather'
import { attach, setEnv, setProgress } from '../world/bridge'

const wib = (t) => { const d = new Date(t + 7 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60 }

let supported
function canRun() {
  if (supported === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      supported = Boolean(gl)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { supported = false }
  }
  return supported
}

function City() {
  const canvas = useRef(null)
  const labels = useRef(null)
  useEffect(() => {
    let world = null
    let gone = false
    import('../world').then(({ World }) => {
      if (gone) return
      try {
        world = new World(canvas.current, labels.current, {
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          mobile: innerWidth < 768 || (navigator.deviceMemory ?? 8) <= 4,
          onProgress: setProgress,
        })
        attach(world)
        if (import.meta.env.DEV) window.__world = world
      } catch { setProgress(1) }
    }, () => setProgress(1))
    return () => { gone = true; attach(null); world?.dispose() }
  }, [])
  return (
    <>
      <canvas ref={canvas} className="fixed inset-0 z-0 size-full touch-pan-y" aria-hidden="true" />
      <div ref={labels} className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" />
    </>
  )
}

export default function World() {
  const [lite] = useStore('lite', false)
  const [district] = useDistrict()
  const { data } = useWeather(district)

  useEffect(() => {
    if (!data) return
    const { now, days } = data
    const wet = now.code >= 51
    setEnv({
      sunrise: wib(days[0].sunrise), sunset: wib(days[0].sunset), wind: now.wind, windDir: now.windDir,
      cloud: wet ? 0.95 : [0.05, 0.25, 0.5, 0.85][now.code] ?? 0.8, rain: wet ? Math.min(1, 0.3 + now.rain * 0.25) : 0,
    })
  }, [data])

  return (
    <>
      <div className="backdrop fixed inset-0 z-0" aria-hidden="true" />
      {!lite && canRun() && <City />}
    </>
  )
}
