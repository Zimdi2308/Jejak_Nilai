import { useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as Lens } from 'lucide-react'
import Places from '../components/Places'
import { scoreQuery } from '../search-engine'

function findPlaces(data, query, city, budget) {
  const phrase = query.trim().toLowerCase().replace(/\s+/g, ' ')
  const scores = new Map(
    scoreQuery(phrase, data.search, data.destinations).results.map((d) => [d.id, d.score]),
  )
  const terms = phrase.split(' ').filter((word) => !['di', 'ke', 'yang', 'dan'].includes(word))
  const matches = []
  for (const place of data.destinations) {
    if ((city && place.city !== city) || place.price > budget) continue
    const name = place.name.toLowerCase()
    const fields = [
      name,
      place.category,
      place.city,
      place.price === 0 ? 'gratis' : '',
      place.description,
    ]
      .join(' ')
      .toLowerCase()
    if (!terms.every((word) => fields.includes(word))) continue
    const priority = phrase && name.includes(phrase) ? 2 : 0
    matches.push({ place, score: priority + (scores.get(place.id) || 0) })
  }
  return matches
    .sort(
      (a, b) => b.score - a.score || b.place.rating - a.place.rating || a.place.price - b.place.price,
    )
    .map((row) => row.place)
}

export default function Search({ data }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const city = params.get('kota') || ''
  const budget = params.get('harga') || 'Infinity'
  const results = useRef(null)
  const places = useMemo(
    () => findPlaces(data, query, city, Number(budget)),
    [data, query, city, budget],
  )
  function change(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <>
      <div className="lead">
        <h1>Cari tempat wisata</h1>
        <p>Ketik nama tempat, kota, atau suasana. Coba “pantai di Yogyakarta”.</p>
      </div>
      <form
        className="finder"
        onSubmit={(event) => {
          event.preventDefault()
          results.current.focus()
          results.current.scrollIntoView({ block: 'start' })
        }}
      >
        <input
          aria-label="Cari tempat wisata"
          placeholder="Monas, taman, pantai…"
          value={query}
          onChange={(e) => change('q', e.target.value)}
        />
        <select aria-label="Kota" value={city} onChange={(e) => change('kota', e.target.value)}>
          <option value="">Semua kota</option>
          {data.meta.cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Harga tiket"
          value={budget}
          onChange={(e) => change('harga', e.target.value)}
        >
          <option value="Infinity">Semua harga</option>
          <option value="0">Gratis</option>
          <option value="10000">Hingga Rp10.000</option>
          <option value="30000">Hingga Rp30.000</option>
        </select>
        <button className="go">
          <Lens size={18} />
          Cari
        </button>
      </form>
      <div className="picks">
        {['Pantai', 'Museum', 'Taman', 'Budaya', 'Gratis'].map((word) => (
          <button key={word} onClick={() => change('q', word)}>
            {word}
          </button>
        ))}
      </div>
      <div className="result-line" ref={results} tabIndex={-1}>
        <h2 aria-live="polite">
          {places.length} tempat {query ? 'ditemukan' : 'wisata'}
        </h2>
        <button onClick={() => setParams({})}>Hapus semua filter</button>
      </div>
      {!places.length && (
        <p>Coba kata yang lebih singkat, pilih semua kota, atau naikkan batas harga tiket.</p>
      )}
      <Places key={params.toString()} places={places} data={data} />
    </>
  )
}
