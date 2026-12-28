import Leaflet from 'leaflet'
import { useEffect, useRef } from 'react'
import { CITY } from '../lib/geo'
import { L } from '../lib/lang'

const COLORS = { brand: '#f6f5f2', danger: '#ff5a5f', ok: '#3ddc97', warn: '#ffb13d', muted: '#8d8b87' }

// markers: [{ id, point, label, tone, radius, onClick }]
export default function MapView({ markers = [], line, picked, onPick, center = CITY, zoom = 13, fit = false, className = 'h-80', label = L('Peta', 'Map') }) {
  const box = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)
  const pick = useRef(onPick)
  useEffect(() => { pick.current = onPick }, [onPick])

  useEffect(() => {
    const m = Leaflet.map(box.current, { scrollWheelZoom: false, zoomControl: false }).setView(CITY, 13)
    Leaflet.control.zoom({ position: 'topright', zoomInTitle: L('Perbesar', 'Zoom in'), zoomOutTitle: L('Perkecil', 'Zoom out') }).addTo(m)
    Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m)
    m.attributionControl.setPrefix(false)
    m.on('click', (e) => pick.current?.([e.latlng.lat, e.latlng.lng]))
    layer.current = Leaflet.layerGroup().addTo(m)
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
    if (line?.length) Leaflet.polyline(line, { color: '#f5c451', weight: 5, opacity: 0.85 }).addTo(g)
    markers.forEach((m) => {
      const c = Leaflet.circleMarker(m.point, { radius: m.radius ?? 8, color: '#000000', weight: 2, fillColor: COLORS[m.tone ?? 'brand'], fillOpacity: 1 }).addTo(g)
      if (m.label) {
        const el = document.createElement('span')
        el.textContent = m.label
        c.bindTooltip(el, { direction: 'top', offset: [0, -6] })
      }
      if (m.onClick) c.on('click', (e) => { Leaflet.DomEvent.stopPropagation(e); m.onClick() })
    })
    if (picked) Leaflet.circleMarker(picked, { radius: 10, color: '#000000', weight: 3, fillColor: COLORS.danger, fillOpacity: 1 }).addTo(g)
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
