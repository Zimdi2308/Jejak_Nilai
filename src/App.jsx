import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AlertTriangle, LoaderCircle, RotateCw } from 'lucide-react'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Value from './pages/Value.jsx'
import DNA from './pages/DNA.jsx'
import Search from './pages/Search.jsx'
import Audit from './pages/Audit.jsx'
import Data from './pages/Data.jsx'

const Planner = lazy(() => import('./pages/Planner.jsx'))

const files = ['meta', 'destinations', 'value', 'dna', 'search_index', 'audit']

async function fetchProjectData() {
  const entries = await Promise.all(files.map(async (name) => {
    const response = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`)
    if (!response.ok) throw new Error(`Tidak dapat memuat ${name}.json (${response.status})`)
    return [name === 'search_index' ? 'search' : name, await response.json()]
  }))
  const data = Object.fromEntries(entries)
  data.byId = new Map(data.destinations.map((place) => [place.id, place]))
  return data
}

function DataGate() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  const load = useCallback(async () => {
    setError('')
    setData(null)
    try {
      setData(await fetchProjectData())
    } catch (loadError) {
      setError(loadError.message || 'Terjadi kendala saat membaca data proyek.')
    }
  }, [])

  useEffect(() => { load() }, [load, attempt])

  if (error) return <main className="state-screen"><section className="state-card" role="alert"><span className="state-icon error"><AlertTriangle size={22} /></span><p className="eyebrow">DATA BELUM DAPAT DIBUKA</p><h1>Dashboard belum siap.</h1><p>{error}. Pastikan berkas JSON tersedia di folder <code>public/data</code>, lalu coba lagi.</p><button className="primary-button" onClick={() => setAttempt((value) => value + 1)}><RotateCw size={15} /> Coba lagi</button></section></main>
  if (!data) return <main className="state-screen" aria-live="polite"><section className="state-card loading-card"><span className="state-icon"><LoaderCircle size={23} className="spin" /></span><p className="eyebrow">JEJAKNILAI · DATASET STATIS</p><h1>Menyiapkan dashboard…</h1><p>Membaca JSON analisis agar angka, grafik, dan pencarian memakai satu sumber yang sama.</p><div className="loading-track"><i /></div></section></main>

  return <Layout meta={data.meta}>
    <Routes>
      <Route path="/" element={<Home data={data} />} />
      <Route path="/rute" element={<Suspense fallback={<p>Memuat perencana perjalanan…</p>}><Planner data={data}/></Suspense>} />
      <Route path="/nilai" element={<Value data={data} />} />
      <Route path="/dna" element={<DNA data={data} />} />
      <Route path="/cari" element={<Search data={data} />} />
      <Route path="/audit" element={<Audit data={data} />} />
      <Route path="/data" element={<Data data={data} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Layout>
}

export default function App() {
  return <HashRouter><DataGate /></HashRouter>
}
