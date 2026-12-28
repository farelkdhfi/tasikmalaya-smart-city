import L from 'leaflet'
import { useEffect, useRef } from 'react'
import { CITY } from '../lib/geo'

const COLORS = { brand: '#143f8c', danger: '#b9252e', ok: '#1b7a45', warn: '#b57900', muted: '#566074' }

// markers: [{ id, point, label, tone, radius, onClick }]
export default function MapView({ markers = [], line, picked, onPick, center = CITY, zoom = 13, fit = false, className = 'h-80', label = 'Peta' }) {
  const box = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)
  const pick = useRef(onPick)
  useEffect(() => { pick.current = onPick }, [onPick])

  useEffect(() => {
    const m = L.map(box.current, { scrollWheelZoom: false, zoomControl: false }).setView(CITY, 13)
    L.control.zoom({ position: 'topright', zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(m)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m)
    m.attributionControl.setPrefix(false)
    m.on('click', (e) => pick.current?.([e.latlng.lat, e.latlng.lng]))
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(box.current)
    return () => { ro.disconnect(); m.remove() }
  }, [])

  const [lat, lng] = center
  useEffect(() => { map.current.setView([lat, lng], zoom) }, [lat, lng, zoom])

  useEffect(() => {
    const g = layer.current
    g.clearLayers()
    if (line?.length) L.polyline(line, { color: COLORS.brand, weight: 5, opacity: 0.85 }).addTo(g)
    markers.forEach((m) => {
      const c = L.circleMarker(m.point, { radius: m.radius ?? 8, color: '#fff', weight: 2, fillColor: COLORS[m.tone ?? 'brand'], fillOpacity: 1 }).addTo(g)
      if (m.label) {
        const el = document.createElement('span')
        el.textContent = m.label
        c.bindTooltip(el, { direction: 'top', offset: [0, -6] })
      }
      if (m.onClick) c.on('click', (e) => { L.DomEvent.stopPropagation(e); m.onClick() })
    })
    if (picked) L.circleMarker(picked, { radius: 10, color: '#fff', weight: 3, fillColor: COLORS.danger, fillOpacity: 1 }).addTo(g)
    if (fit) {
      const pts = [...(line ?? []), ...markers.map((m) => m.point)]
      if (pts.length > 1) map.current.fitBounds(pts, { padding: [36, 36], maxZoom: 15 })
      else if (pts.length === 1) map.current.setView(pts[0], 14)
    }
  }, [markers, line, picked, fit])

  return (
    <div className={`isolate overflow-hidden rounded-xl border border-line ${onPick ? 'pick-cursor' : ''}`}>
      <div ref={box} role="application" aria-label={label} className={`w-full ${className}`} />
    </div>
  )
}
