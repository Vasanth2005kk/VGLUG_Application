import { useEffect, useRef, useState } from 'react'

// Interactive OpenStreetMap map (Leaflet + the standard OSM tile server).
// Leaflet is loaded only when a map is shown, so other pages stay light.
// OSM's tile usage policy requires the visible attribution below.

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'

let leafletPromise = null
function loadLeaflet() {
  leafletPromise ??= Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([m]) => m.default || m)
  return leafletPromise
}

/**
 * Props:
 *  - lat, lng, zoom: where the marker sits. With no lat/lng, `center` is shown without a marker.
 *  - label: text in the marker's popup (e.g. the address).
 *  - onPick(lat, lng, zoom): makes the map editable — click to place the marker or drag it.
 *  - onZoom(zoom): called when the visitor/admin zooms (editable maps only).
 */
export default function OsmMap({ lat, lng, zoom = 16, center = [11.9401, 79.4861], label, onPick, onZoom, className = '', title = 'Map' }) {
  const box = useRef(null)
  const map = useRef(null)
  const marker = useRef(null)
  const L = useRef(null)
  const handlers = useRef({ onPick, onZoom })
  handlers.current = { onPick, onZoom }
  const [failed, setFailed] = useState(false)
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng)
  const editable = Boolean(onPick)

  // Create the map once.
  useEffect(() => {
    let cancelled = false
    loadLeaflet().then((leaflet) => {
      if (cancelled || !box.current) return
      L.current = leaflet
      const m = leaflet.map(box.current, {
        center: hasPoint ? [lat, lng] : center,
        zoom: hasPoint ? zoom : 13,
        // Public maps don't hijack page scrolling; the wheel zooms only after a click on the map.
        scrollWheelZoom: editable,
      })
      leaflet.tileLayer(TILE_URL, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(m)
      if (!editable) {
        m.on('click', () => m.scrollWheelZoom.enable())
        m.on('mouseout', () => m.scrollWheelZoom.disable())
      } else {
        m.on('click', (e) => handlers.current.onPick?.(round(e.latlng.lat), round(e.latlng.lng), m.getZoom()))
        m.on('zoomend', () => handlers.current.onZoom?.(m.getZoom()))
      }
      map.current = m
      sync()
    }).catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      map.current?.remove()
      map.current = null
      marker.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the marker (and view) in step with the props.
  const sync = () => {
    const m = map.current
    const leaflet = L.current
    if (!m || !leaflet) return
    if (!hasPoint) {
      marker.current?.remove()
      marker.current = null
      return
    }
    if (!marker.current) {
      marker.current = leaflet.marker([lat, lng], {
        icon: leaflet.divIcon({ className: 'osm-pin', html: '<span></span>', iconSize: [30, 40], iconAnchor: [15, 40], popupAnchor: [0, -36] }),
        draggable: editable,
        keyboard: false,
        title: label || 'Location',
      }).addTo(m)
      marker.current.on('dragend', () => {
        const p = marker.current.getLatLng()
        handlers.current.onPick?.(round(p.lat), round(p.lng), m.getZoom())
      })
    } else {
      marker.current.setLatLng([lat, lng])
    }
    if (label) marker.current.bindPopup(escapeHtml(label).replace(/\n/g, '<br>'))
    else marker.current.unbindPopup()
    if (!m.getBounds().pad(-0.2).contains([lat, lng])) m.panTo([lat, lng])
  }

  useEffect(sync) // cheap; runs after every render

  useEffect(() => {
    if (map.current && hasPoint && !editable) map.current.setView([lat, lng], zoom)
  }, [lat, lng, zoom, hasPoint, editable])

  if (failed) {
    return <div className={`osm-map osm-map-failed ${className}`}>The map could not be loaded.</div>
  }
  return <div ref={box} className={`osm-map ${className}`} role="region" aria-label={title} />
}

const round = (n) => Math.round(n * 1e6) / 1e6

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}
