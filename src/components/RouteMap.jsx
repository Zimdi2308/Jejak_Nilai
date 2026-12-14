import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import maplibre from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import paths from '../paths.json'

function interpolate(points) {
  const distances = [0]
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1]
    distances.push(distances[i - 1] + Math.hypot(points[i][0] - x, points[i][1] - y))
  }
  return (fraction) => {
    const distance = distances.at(-1) * fraction
    const i = distances.findIndex((d) => d > distance)
    if (i < 1) return points.at(-1)
    const t = (distance - distances[i - 1]) / (distances[i] - distances[i - 1])
    return points[i].map((v, j) => points[i - 1][j] * (1 - t) + v * t)
  }
}

export default function RouteMap({ plan }) {
  const host = useRef(null)
  const view = useRef(null)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [tilt, setTilt] = useState(true)
  const [playing, setPlaying] = useState(!reduced)
  const [follow, setFollow] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Memuat peta…')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let map,
      closed = false
    const abort = new AbortController()
    const fallback = plan.stops.map((s) => s.point)
    const path = fallback.join(';')
    const timer = setTimeout(() => abort.abort(), 8000)
    async function init() {
      let points = paths[path]
      if (!points) {
        try {
          const response = await fetch(
            'https://router.project-osrm.org/route/v1/driving/' +
              path +
              '?overview=full&geometries=geojson',
            { signal: abort.signal },
          )
          points = (await response.json()).routes[0].geometry.coordinates
        } catch {
          points = null
        }
      }
      if (closed) return
      const line = points || fallback
      map = new maplibre.Map({
        container: host.current,
        center: fallback[0],
        zoom: 13,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        pitch: 50,
        attributionControl: { compact: true },
      })
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), 'top-right')
      const bounds = line.reduce((box, p) => box.extend(p), new maplibre.LngLatBounds())
      const fit = (pitch) =>
        map.fitBounds(bounds, {
          pitch,
          bearing: pitch ? -16 : 0,
          padding: 54,
          duration: reduced ? 0 : 650,
          maxZoom: 16,
        })
      const cursor = document.createElement('div')
      cursor.className = 'route-dot'
      const dot = new maplibre.Marker({ element: cursor }).setLngLat(line[0]).addTo(map)
      const locate = interpolate(line)
      view.current = {
        fit,
        move: (t, tracking, tilted) => {
          const center = locate(t)
          dot.setLngLat(center)
          if (tracking)
            map.jumpTo({ center, zoom: 16.2, pitch: tilted ? 60 : 0, bearing: tilted ? -16 : 0 })
        },
      }
      map.on('dragstart', () => setFollow(false))
      map.on('error', () => {
        if (!closed && !map.getSource('trip')) setStatus('Peta belum termuat. Jadwal tetap tersedia.')
      })
      map.once('load', () => {
        if (closed) return
        map.addSource('trip', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } },
        })
        for (const [id, color, width] of [
          ['outline', '#ffffff', 10],
          ['path', '#006965', 6],
        ]) {
          map.addLayer({
            id,
            source: 'trip',
            type: 'line',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': color,
              'line-width': width,
              ...(!points ? { 'line-dasharray': [2, 2] } : {}),
            },
          })
        }
        plan.stops.slice(0, -1).forEach(({ place, point }, i) => {
          const pin = document.createElement('div')
          pin.className = 'route-pin'
          pin.textContent = i || 'Mulai'
          pin.title = place.name
          new maplibre.Marker({ element: pin, anchor: 'bottom', offset: [0, -5] })
            .setLngLat(point)
            .addTo(map)
        })
        fit(50)
        setStatus(points ? 'Jalur mobil · OSRM' : 'Garis lurus antarwisata · jalur jalan tidak tersedia')
        setReady(true)
      })
    }
    init().catch(() => {
      if (!closed) setStatus('Peta tidak tersedia di perangkat ini. Lihat jadwal di bawah.')
    })
    return () => {
      closed = true
      clearTimeout(timer)
      abort.abort()
      view.current = null
      map?.remove()
    }
  }, [plan, reduced])
  useEffect(() => {
    if (!ready || !playing) return
    const id = setInterval(() => setProgress((old) => Math.min(100, old + 0.25)), 40)
    return () => clearInterval(id)
  }, [playing, ready])
  useEffect(() => {
    view.current?.move(progress / 100, follow, tilt)
    if (progress === 100) setPlaying(false)
  }, [progress, follow, tilt])
  return (
    <section className="road">
      <div className="road-view" ref={host} />
      <div className="road-mode">
        {[false, true].map((active) => (
          <button
            disabled={!ready}
            key={String(active)}
            aria-pressed={tilt === active}
            onClick={() => {
              setTilt(active)
              if (!follow) view.current.fit(active ? 50 : 0)
            }}
          >
            {active ? '3D' : '2D'}
          </button>
        ))}
        <button
          disabled={!ready}
          aria-pressed={follow}
          onClick={() => {
            if (follow) view.current.fit(tilt ? 50 : 0)
            else if (progress === 100) {
              setProgress(0)
              setPlaying(true)
            }
            setFollow(!follow)
          }}
        >
          {follow ? 'Seluruh rute' : 'Ikuti perjalanan'}
        </button>
      </div>
      <div className="road-bar">
        <button
          disabled={!ready}
          aria-label={playing ? 'Jeda rute' : 'Putar rute'}
          onClick={() => {
            if (progress === 100) setProgress(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          aria-label="Progres perjalanan"
          type="range"
          disabled={!ready}
          min="0"
          max="100"
          step=".25"
          value={progress}
          onChange={(e) => {
            setPlaying(false)
            setProgress(Number(e.target.value))
          }}
        />
        <button
          aria-label="Ulangi rute"
          disabled={!ready}
          onClick={() => {
            setProgress(0)
            setPlaying(true)
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <small>{status} · Animasi dipercepat</small>
    </section>
  )
}
