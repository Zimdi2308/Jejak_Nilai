import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react'
import coast from '../java-coast.json'

const cities = {
  Jakarta: [106.83, -6.18],
  Bandung: [107.61, -6.92],
  Semarang: [110.42, -6.99],
  Yogyakarta: [110.37, -7.8],
  Surabaya: [112.75, -7.25],
}

function makeIsland(T, relief) {
  const group = new T.Group()
  const rock = new T.MeshStandardMaterial({ color: 0x166963 })
  const surface = new T.MeshLambertMaterial({
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
  })
  relief.forEach(({ vertices, faces }, i) => {
    const outline = new T.Shape(coast[i].map(([x, y]) => new T.Vector2(x - 110, y + 7.25)))
    const base = new T.ExtrudeGeometry(outline, { depth: 0.115, bevelEnabled: false })
    base.translate(0, 0, -0.116)
    group.add(new T.Mesh(base, rock))
    const mesh = new T.BufferGeometry()
    const points = [],
      colors = []
    for (const [x, y, h] of vertices) {
      // Elevation samples are in units of 20 m. Relief is exaggerated for readability.
      points.push(x, y, h * 0.0036)
      const tint = new T.Color(0x89dac0).lerp(new T.Color(0x288467), Math.min(1, h / 40))
      tint.lerp(new T.Color(0xffebae), Math.min(1, Math.max(0, h - 40) / 85))
      colors.push(...tint.toArray())
    }
    mesh.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    mesh.setIndex(faces.flat())
    mesh.computeVertexNormals()
    group.add(new T.Mesh(mesh, surface))
  })
  return group
}

export default function JavaMap({ city, onCity }) {
  const host = useRef(null)
  const [fallback, setFallback] = useState(false)
  const [automatic, setAutomatic] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const controller = useRef(null)
  const playing = useRef(automatic)
  function setPlaying(value) {
    playing.current = value
    setAutomatic(value)
    controller.current?.play(value)
  }
  const previousCity = useRef(city)
  useEffect(() => {
    if (previousCity.current !== city) setPlaying(false)
    previousCity.current = city
  }, [city])
  useEffect(() => {
    let closed = false
    let dispose
    const root = host.current
    async function init() {
      const [T, { default: relief }] = await Promise.all([import('three'), import('../relief.json')])
      if (closed) return
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
      if (!context) {
        setFallback(true)
        return
      }
      const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      root.prepend(canvas)
      const scene = new T.Scene()
      const camera = new T.OrthographicCamera(-5, 5, 3, -3, 0.1, 50)
      const island = makeIsland(T, relief)
      scene.add(island, new T.AmbientLight(0xe1f4ff, 1.5))
      const sun = new T.DirectionalLight(0xffefce, 2.6)
      sun.position.set(-5, 3, 5)
      scene.add(sun)
      let current = 0,
        frame
      function draw() {
        const w = root.clientWidth,
          h = root.clientHeight
        if (!w || !h) return
        camera.position.set(0, -9, 10)
        camera.up.set(0, 1, 0)
        camera.lookAt(0, 0, 0)
        camera.right = Math.max(5.3, ((1.68 + Math.max(0, -current) * 3) * w) / h)
        camera.left = -camera.right
        camera.top = (camera.right * h) / w
        camera.bottom = -camera.top
        camera.updateProjectionMatrix()
        island.rotation.z = current
        renderer.render(scene, camera)
        for (const [name, [x, y]] of Object.entries(cities)) {
          const point = new T.Vector3(x - 110, y + 7.25, 0.03)
            .applyMatrix4(island.matrixWorld)
            .project(camera)
          const pin = root.querySelector('[data-city="' + name + '"]')
          pin.style.left = (point.x + 1) * 50 + '%'
          pin.style.top = (1 - point.y) * 50 + '%'
        }
      }
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const stopForMotion = () => {
        if (motion.matches) setPlaying(false)
      }
      motion.addEventListener('change', stopForMotion)
      // Sweep through the readable angles so the city labels stay on the island.
      const center = 0.075
      const radius = 0.225
      let direction = 1
      let visible = false
      function play(enabled) {
        cancelAnimationFrame(frame)
        if (!enabled || !visible) return
        const phase = Math.asin(T.MathUtils.clamp((current - center) / radius, -1, 1))
        let progress = direction > 0 ? phase : Math.PI - phase
        let last = performance.now()
        function animate(now) {
          progress += Math.min(100, now - last) * Math.PI / 9000
          last = now
          current = center + radius * Math.sin(progress)
          direction = Math.sign(Math.cos(progress))
          draw()
          frame = requestAnimationFrame(animate)
        }
        frame = requestAnimationFrame(animate)
      }
      controller.current = {
        play,
        turn(delta) {
          const target = T.MathUtils.clamp(current + delta, center - radius, center + radius)
          function step() {
            current += (target - current) * 0.16
            if (Math.abs(target - current) < 0.001 || motion.matches) current = target
            draw()
            if (current !== target) frame = requestAnimationFrame(step)
          }
          step()
        },
      }
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        play(playing.current)
      })
      visibility.observe(root)
      const observer = new ResizeObserver(() => {
        renderer.setSize(root.clientWidth, root.clientHeight)
        draw()
      })
      observer.observe(root)
      dispose = () => {
        cancelAnimationFrame(frame)
        controller.current = null
        visibility.disconnect()
        motion.removeEventListener('change', stopForMotion)
        observer.disconnect()
        island.children.forEach((mesh) => {
          mesh.geometry.dispose()
          mesh.material.dispose()
        })
        renderer.dispose()
        canvas.remove()
      }
    }
    init().catch(() => {
      if (!closed) setFallback(true)
    })
    return () => {
      closed = true
      dispose?.()
    }
  }, [])
  function turn(value) {
    setPlaying(false)
    controller.current?.turn(value)
  }
  return (
    <div className="java-map" ref={host}>
      {fallback && <p>Peta 3D tidak tersedia di perangkat ini. Pilih kota di bawah.</p>}
      {!fallback &&
        Object.keys(cities).map((name) => (
          <button
            key={name}
            data-city={name}
            aria-pressed={name === city}
            className={'geo-pin pin-' + name}
            onFocus={() => setPlaying(false)}
            onPointerDown={() => setPlaying(false)}
            onClick={() => onCity(name)}
          >
            {name}
          </button>
        ))}
      {!fallback && (
        <div className="map-tools">
          <button aria-label="Putar kiri" onClick={() => turn(-0.15)}>
            <RotateCcw size={18} />
          </button>
          <button
            aria-label={automatic ? 'Jeda putaran otomatis' : 'Mulai putaran otomatis'}
            onClick={() => setPlaying(!automatic)}
          >
            {automatic ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button aria-label="Putar kanan" onClick={() => turn(0.15)}>
            <RotateCw size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
