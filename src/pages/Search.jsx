import { useMemo, useState } from 'react'
import { ArrowUpRight, Search as SearchIcon, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import PlaceModal from '../components/PlaceModal.jsx'
import { EmptyState, InsightBox, PageHeader } from '../components/Primitives.jsx'
import { scoreQuery } from '../search-engine.js'
import { categoryColors, decimal, integer, money } from '../utils.js'

function ResultCard({ place, onClick }) {
  return <button className="search-result-card" onClick={onClick}><div className="result-card-top"><span className="result-index">#{String(place.rank).padStart(2, '0')}</span><span className="result-category"><i style={{ background: categoryColors[place.category] }} />{place.category}</span><ArrowUpRight size={15} /></div><h3>{place.name}</h3><div className="result-city">{place.city}</div><p>{place.description.length > 142 ? `${place.description.slice(0, 142)}…` : place.description}</p><div className="result-card-bottom"><span>{money(place.price)}</span><span className="result-rating">★ {decimal(place.rating, 1)}</span><span className="match-score">Cocok {Math.round(place.score * 100)}%</span></div>{place.matched.length > 0 && <div className="matched-terms">Kata cocok: {place.matched.map((word) => <b key={word}>{word}</b>)}</div>}</button>
}

export default function Search({ data }) {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('Semua kota')
  const maxPriceAllowed = Math.max(0, ...data.destinations.map((place) => place.price))
  const [maxPrice, setMaxPrice] = useState(maxPriceAllowed)
  const [selectedPlace, setSelectedPlace] = useState(null)
  const result = useMemo(() => scoreQuery(query, data.search, data.destinations), [query, data.search, data.destinations])
  const filtered = result.results.filter((place) => (city === 'Semua kota' || place.city === city) && place.price <= maxPrice).slice(0, 10).map((place, i) => ({ ...place, rank: i + 1 }))
  const moods = data.search.moods
  const clear = () => setQuery('')
  const onMood = (mood) => { setQuery(mood.query); setCity('Semua kota') }
  return <>
    <PageHeader eyebrow="MODUL 03 · PENCARIAN TEKS" title="Cari suasana, temukan jejaknya." question="Destinasi mana yang deskripsinya paling dekat dengan suasana yang kamu cari?" action={<span className="module-tag blue-tag"><Sparkles size={14} /> Tanpa rating pengguna</span>} />
    <section className="search-hero panel"><div className="search-hero-copy"><span className="eyebrow">PENCARIAN BERBASIS DESKRIPSI</span><h2>Tulis suasana yang<br /><em>ada di pikiranmu.</em></h2><p>JejakNilai membandingkan kata dalam kueri dengan teks deskripsi destinasi. Hasil paling relevan tampil lebih dulu.</p></div><div className="search-orbit" aria-hidden="true"><span /><span /><span /><b>J</b></div><label className="search-input-wrap"><SearchIcon size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Coba: sejarah, pantai, taman, religi..." aria-label="Cari destinasi dari deskripsi" />{query && <button onClick={clear} aria-label="Hapus kueri"><X size={16} /></button>}<span className="search-shortcut">ENTER</span></label>
      <div className="mood-row"><span className="mood-label">COBA SUASANA</span>{moods.map((mood) => <button key={mood.label} className={`mood-chip ${query === mood.query ? 'active' : ''}`} onClick={() => onMood(mood)}><i />{mood.label}</button>)}</div>
    </section>
    <section className="panel search-filter-panel"><div className="search-filter-heading"><SlidersHorizontal size={16} /><strong>Saring hasil</strong></div><label className="select-field"><span>Kota</span><select value={city} onChange={(e) => setCity(e.target.value)}><option>Semua kota</option>{data.meta.cities.map((c) => <option key={c}>{c}</option>)}</select></label><label className="range-field"><span>Harga maksimum <b>{money(maxPrice)}</b></span><input type="range" min="0" max={maxPriceAllowed} step="5000" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} /><small>Geser untuk menyesuaikan anggaran tiket</small></label><div className="search-filter-count">{query ? `${integer(filtered.length)} hasil teratas` : 'Ketik kueri untuk mulai'}</div></section>
    <div className="search-results-heading"><div><div className="eyebrow">HASIL PENCARIAN</div><h2>{query ? `Jejak untuk “${query}”` : 'Mulai dari satu kata'}</h2></div>{query && <span className="result-count">{integer(filtered.length)} dari maks. 10</span>}</div>
    {!query ? <div className="search-empty panel"><div className="empty-search-icon"><SearchIcon size={21} /></div><h3>Suasana seperti apa yang kamu cari?</h3><p>Gunakan kata dari deskripsi destinasi, atau coba satu tombol suasana di atas.</p><div className="suggested-words">{['sejarah', 'pantai', 'taman', 'masjid', 'budaya'].map((word) => <button key={word} onClick={() => setQuery(word)}>{word}</button>)}</div></div>
      : result.known.length === 0 ? <EmptyState title="Tidak ada kata yang cocok">Kata dalam kueri belum ditemukan di kosakata deskripsi. Coba kata lain seperti “pantai”, “taman”, atau “sejarah”.</EmptyState>
        : filtered.length === 0 ? <EmptyState title="Tidak ada hasil setelah filter">Coba pilih kota lain atau naikkan batas harga maksimum.</EmptyState>
          : <><div className="search-result-grid">{filtered.map((place) => <ResultCard key={place.id} place={place} onClick={() => setSelectedPlace(place)} />)}</div><div className="search-method-note"><span className="method-badge">TF–IDF + COSINE</span><p>Skor mengukur kemiripan kata pada deskripsi, bukan kualitas atau popularitas destinasi. Token kueri yang dikenal: {result.known.map((word) => <b key={word}>{word}</b>)}</p></div></>}
    <InsightBox label="Apa artinya" tone="blue">Pencarian berfokus pada teks deskripsi karena rating pengguna pada dataset menunjukkan pola yang tidak konsisten. Kecocokan kata membantu eksplorasi, tetapi tidak menilai pengalaman secara langsung.</InsightBox>
    <PlaceModal place={selectedPlace} data={data} onClose={() => setSelectedPlace(null)} onSelect={setSelectedPlace} />
  </>
}
