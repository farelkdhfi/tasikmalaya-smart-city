import { Camera, Maximize, RotateCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js/light'
import { streamUrl } from '../data/cctv'
import { dateTime } from '../lib/format'
import { toast } from '../lib/toast'
import { L } from '../lib/lang'

export default function CCTVPlayer({ camera }) {
  const [attempt, setAttempt] = useState(0)
  return <Stream key={`${camera.id}-${attempt}`} camera={camera} onRetry={() => setAttempt((n) => n + 1)} />
}

function Stream({ camera, onRetry }) {
  const video = useRef(null)
  const frame = useRef(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    const el = video.current
    const url = streamUrl(camera.id)
    const onPlaying = () => setState('live')
    const onError = () => setState('off')
    el.addEventListener('playing', onPlaying)
    let hls
    if (Hls.isSupported()) {
      let recovered = 0
      hls = new Hls({ enableWorker: true, liveSyncDurationCount: 2 })
      hls.loadSource(url)
      hls.attachMedia(el)
      hls.on(Hls.Events.MANIFEST_PARSED, () => el.play().catch(() => {}))
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && recovered++ < 2) hls.recoverMediaError()
        else onError()
      })
    } else {
      el.src = url
      el.addEventListener('error', onError)
      el.play().catch(() => {})
    }
    return () => {
      el.removeEventListener('playing', onPlaying)
      el.removeEventListener('error', onError)
      hls?.destroy()
    }
  }, [camera.id])

  const snapshot = () => {
    const el = video.current
    const c = document.createElement('canvas')
    c.width = el.videoWidth
    c.height = el.videoHeight
    const g = c.getContext('2d')
    g.drawImage(el, 0, 0)
    const size = Math.max(14, Math.round(c.width / 45))
    const text = `${camera.name}, ${dateTime(Date.now())}`
    g.font = `600 ${size}px sans-serif`
    g.fillStyle = 'rgba(18,26,43,.75)'
    g.fillRect(0, c.height - size * 2, g.measureText(text).width + size * 1.4, size * 2)
    g.fillStyle = '#fff'
    g.fillText(text, size * 0.7, c.height - size * 0.7)
    try {
      c.toBlob((b) => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(b)
        a.download = `cctv-${camera.id}.jpg`
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 5000)
        toast(L('Foto CCTV diunduh', 'CCTV photo downloaded'))
      }, 'image/jpeg', 0.9)
    } catch {
      toast(L('Browser ini tidak mengizinkan foto dari siaran.', 'This browser does not allow photos of the stream.'), 'danger')
    }
  }

  const fullscreen = () => {
    if (frame.current.requestFullscreen) frame.current.requestFullscreen()
    else video.current.webkitEnterFullscreen?.()
  }

  return (
    <figure>
      <div ref={frame} className="relative aspect-video overflow-hidden rounded-3xl border border-line bg-night">
        <video ref={video} muted playsInline autoPlay className="size-full object-contain" aria-label={L(`Siaran CCTV ${camera.name}`, `${camera.name} CCTV stream`)} />
        {state !== 'live' && (
          <div className="absolute inset-0 grid place-items-center bg-night p-4 text-center text-[15px] text-white">
            {state === 'loading' ? <p role="status">{L('Menyambungkan…', 'Connecting…')}</p> : (
              <div>
                <p>{L('Kamera ini sedang tidak mengirim siaran.', 'This camera is not streaming right now.')}</p>
                <button type="button" className="btn btn-secondary mt-3" onClick={onRetry}><RotateCw size={16} />{L('Coba lagi', 'Try again')}</button>
              </div>
            )}
          </div>
        )}
      </div>
      <figcaption className="mt-2 flex items-center justify-between gap-3">
        <span className="font-medium">{camera.name}</span>
        <span className="flex">
          <button type="button" className="btn-icon" onClick={snapshot} disabled={state !== 'live'} aria-label={L(`Ambil foto ${camera.name}`, `Take a photo of ${camera.name}`)} title={L('Ambil foto', 'Take photo')}><Camera size={18} /></button>
          <button type="button" className="btn-icon" onClick={fullscreen} disabled={state !== 'live'} aria-label={L(`Layar penuh ${camera.name}`, `Full screen ${camera.name}`)} title={L('Layar penuh', 'Full screen')}><Maximize size={18} /></button>
        </span>
      </figcaption>
    </figure>
  )
}
