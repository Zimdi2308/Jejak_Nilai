import { useMemo, useState } from 'react'
import { ArrowUpDown, RotateCcw, SlidersHorizontal, Star, Wallet } from 'lucide-react'
import { Bar, CartesianGrid, Cell, ComposedChart, ErrorBar, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import PlaceModal from '../components/PlaceModal.jsx'
import { CategoryLegend, ChartPanel, EmptyState, InsightBox, PageHeader } from '../components/Primitives.jsx'
import { categoryColors, decimal, getPriceTier, integer, kruskal, money, pLabel, spearman, tierColors } from '../utils.js'

const tiers = ['Gratis', 'Murah', 'Sedang', 'Mahal']

function MultiFilter({ label, values, selected, onChange, colorMap }) {
  const all = selected.length === values.length
  return <div className="filter-group"><span className="filter-label">{label}</span><div className="filter-chips">{values.map((value) => {
    const active = selected.includes(value)
    return <button key={value} aria-pressed={active} className={`filter-chip ${active ? 'selected' : ''}`} onClick={() => onChange(active ? selected.filter((v) => v !== value) : [...selected, value])}>{colorMap && <i style={{ background: colorMap[value], opacity: active ? 1 : 0.42 }} />}{value}</button>
  })}{!all && <button className="filter-reset" onClick={() => onChange(values)}>Semua</button>}</div></div>
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return <div className="chart-tooltip"><strong>{d.name}</strong><span>{d.city} · {d.category}</span><b>{money(d.price)} <i>·</i> ★ {decimal(d.rating, 1)}</b></div>
}

function quantile(values, q) {
  const arr = [...values].sort((a, b) => a - b)
  if (!arr.length) return null
  const pos = (arr.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos)
  return arr[lo] + (arr[hi] - arr[lo]) * (pos - lo)
}

function ScoreTable({ title, description, rows, onSelect }) {
  const [sort, setSort] = useState({ key: 'rating', direction: -1 })
  const sorted = [...rows].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key]
    return (typeof av === 'string' ? av.localeCompare(bv) : av - bv) * sort.direction
  })
  const toggle = (key) => setSort((current) => ({ key, direction: current.key === key ? -current.direction : (key === 'name' || key === 'city' ? 1 : -1) }))
  return <section className="panel table-panel"><div className="panel-heading"><div><h2>{title}</h2><p>{description}</p></div><span className="table-count">{integer(rows.length)} tempat</span></div>{rows.length === 0 ? <EmptyState>Tidak ada destinasi yang cocok dengan filter ini.</EmptyState> : <div className="table-scroll"><table><thead><tr>{[['name','Destinasi'],['city','Kota'],['category','Kategori'],['price','Harga'],['rating','Rating']].map(([key,label]) => <th key={key}><button className="sort-button" onClick={() => toggle(key)}>{label} <ArrowUpDown size={12} /></button></th>)}</tr></thead><tbody>{sorted.slice(0, 12).map((row) => <tr key={row.id} onClick={() => onSelect(row)}><td><strong>{row.name}</strong><small>ID {row.id}</small></td><td>{row.city}</td><td><span className="table-category"><i style={{ background: categoryColors[row.category] }} />{row.category}</span></td><td>{money(row.price)}</td><td><span className="rating-pill"><Star size={12} fill="currentColor" />{decimal(row.rating, 1)}</span></td></tr>)}</tbody></table></div>}</section>
}

export default function Value({ data }) {
  const cities = data.meta.cities, categories = data.meta.categories, thresholds = data.value.thresholds
  const [selectedCities, setSelectedCities] = useState(cities)
  const [selectedCategories, setSelectedCategories] = useState(categories)
  const [selectedTiers, setSelectedTiers] = useState(tiers)
  const [selectedPlace, setSelectedPlace] = useState(null)
  const filtered = useMemo(() => data.destinations.filter((d) => selectedCities.includes(d.city) && selectedCategories.includes(d.category) && selectedTiers.includes(getPriceTier(d.price, thresholds))), [data, selectedCities, selectedCategories, selectedTiers, thresholds])
  const paid = filtered.filter((d) => d.price > 0)
  const calculatedStats = useMemo(() => spearman(filtered), [filtered])
  const calculatedKruskal = useMemo(() => kruskal(filtered, thresholds), [filtered, thresholds])
  const allCitiesSelected = selectedCities.length === cities.length
  const allCategoriesSelected = selectedCategories.length === categories.length
  const allTiersSelected = selectedTiers.length === tiers.length
  const referenceSpearman = allCitiesSelected && allCategoriesSelected && allTiersSelected
    ? data.value.spearman.all
    : selectedCities.length === 1 && allCategoriesSelected && allTiersSelected
      ? data.value.spearman.by_city[selectedCities[0]]
      : allCitiesSelected && selectedCategories.length === 1 && allTiersSelected
        ? data.value.spearman.by_category[selectedCategories[0]]
        : null
  const referenceKruskal = allCitiesSelected && allCategoriesSelected && allTiersSelected
    ? data.value.kruskal
    : selectedCities.length === 1 && allCategoriesSelected && allTiersSelected
      ? data.value.kruskal.by_city[selectedCities[0]]
      : null
  const stats = referenceSpearman || calculatedStats
  const kw = referenceKruskal || calculatedKruskal
  const tierSummary = tiers.map((tier) => {
    const values = filtered.filter((d) => getPriceTier(d.price, thresholds) === tier).map((d) => d.rating)
    const q1 = quantile(values, 0.25), median = quantile(values, 0.5), q3 = quantile(values, 0.75)
    return { tier, n: values.length, q1, median, q3, range: q1 == null ? [0, 0] : [median - q1, q3 - median] }
  }).filter((d) => d.n)
  const hiddenIds = new Set(data.value.hidden_value_ids), overpricedIds = new Set(data.value.overpriced_ids)
  const hidden = filtered.filter((d) => hiddenIds.has(d.id))
  const overpriced = filtered.filter((d) => overpricedIds.has(d.id))
  const reset = () => { setSelectedCities(cities); setSelectedCategories(categories); setSelectedTiers(tiers) }
  const byCategory = categories.map((category) => ({ category, n: filtered.filter((d) => d.category === category && d.price === 0).length }))
  const sign = stats.rho == null ? 'belum dapat dihitung pada filter ini' : stats.rho < 0 ? 'berlawanan arah' : 'searah'
  return <>
    <PageHeader title="Berapa harga tiket yang sepadan?" question="Pilih kota dan jenis wisata. Bandingkan harga tiket dengan rating tempat yang kamu minati." />
    <section className="panel filter-panel"><div className="filter-panel-head"><div><SlidersHorizontal size={17} /><strong>Saring destinasi</strong></div><button className="quiet-button" onClick={reset}><RotateCcw size={14} /> Atur ulang</button></div><MultiFilter label="Kota" values={cities} selected={selectedCities} onChange={setSelectedCities} /><MultiFilter label="Kategori" values={categories} selected={selectedCategories} onChange={setSelectedCategories} colorMap={categoryColors} /><MultiFilter label="Tingkat harga" values={tiers} selected={selectedTiers} onChange={setSelectedTiers} colorMap={tierColors} /><div className="filter-result"><span>{integer(filtered.length)} destinasi tampil</span><span>Harga gratis dipisahkan dari sumbu logaritmik</span></div></section>
    <div className="summary-strip">
      <strong>{filtered.length} tempat sesuai filter</strong>
      <p>{hidden.length} tempat memiliki rating minimal {decimal(thresholds.hidden_rating_min,1)} dengan tiket hingga {money(thresholds.cheap_max)}. {byCategory.reduce((sum,row)=>sum+row.n,0)} tempat tercatat gratis.</p>
    </div>
    {filtered.length > 0 && <section className="summary-strip">
      <strong>Cara memilih tempat</strong>
      <p>{hidden.length ? 'Mulai dari daftar tiket murah dengan rating tinggi. Periksa tarif terbaru, lalu hitung biaya perjalanan di menu Rute.' : 'Perluas pilihan kota atau kategori untuk mencari tiket murah dengan rating tinggi.'}</p>
      <p>{overpriced.length ? 'Untuk '+integer(overpriced.length)+' tempat bertiket di atas '+money(thresholds.mid_max)+' dengan rating hingga '+decimal(thresholds.over_rating_max,1)+', bandingkan fasilitas yang termasuk dalam tiket sebelum membeli.' : 'Periksa jumlah ulasan terbaru di sumber resmi pengelola sebelum mengandalkan rating katalog.'}</p>
    </section>}
    <details className="technical"><summary>Lihat hasil uji statistik</summary>
    <div className="metrics-grid three-up compact-metrics"><div className="mini-stat"><span>Spearman ρ</span><strong>{decimal(stats.rho, 3)}</strong><small>p {pLabel(stats.p)} · n {integer(stats.n)}</small></div><div className="mini-stat"><span>Kruskal–Wallis</span><strong>{decimal(kw.H, 2)}</strong><small>p {pLabel(kw.p)} · df {integer(kw.df)}</small></div><div className="mini-stat"><span>Tiket murah, rating tinggi</span><strong>{integer(hidden.length)}</strong><small>Harga ≤ {money(thresholds.cheap_max)} · rating ≥ {decimal(thresholds.hidden_rating_min, 1)}</small></div></div>
    </details><div className="chart-grid two-up value-charts">
      <ChartPanel title="Harga tiket dan rating" subtitle="Destinasi berbayar · skala harga logaritmik"><div className="chart-wrap tall-chart">{paid.length ? <ResponsiveContainer width="100%" height="100%"><ScatterChart margin={{ top: 12, right: 18, bottom: 18, left: 0 }}><CartesianGrid strokeDasharray="3 5" stroke="#E0E1E9" /><XAxis type="number" dataKey="price" name="Harga" scale="log" domain={['dataMin', 'dataMax']} tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#777881' }} label={{ value: 'Harga tiket (Rp, skala log)', position: 'insideBottom', offset: -8, fontSize: 11, fill: '#777881' }} /><YAxis type="number" dataKey="rating" name="Rating" domain={[3.2, 5]} tick={{ fontSize: 11, fill: '#777881' }} width={36} /><Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '4 4' }} />{categories.map((category) => <Scatter key={category} name={category} data={paid.filter((d) => d.category === category)} fill={categoryColors[category]} fillOpacity={0.78} />)}</ScatterChart></ResponsiveContainer> : <EmptyState />}</div><CategoryLegend categories={categories} /><div className="free-lane"><div><span className="free-lane-mark">Rp0</span><span><strong>{integer(filtered.filter((d) => d.price === 0).length)} destinasi gratis</strong><small>Ditampilkan terpisah karena log(0) tidak terdefinisi.</small></span></div><div className="free-bars">{byCategory.filter((d) => d.n).map((d) => <span key={d.category} title={`${d.category}: ${d.n}`} style={{ width: `${Math.max(4, d.n / Math.max(1, ...byCategory.map((x) => x.n)) * 100)}%`, background: categoryColors[d.category] }} />)}</div></div></ChartPanel>
      <ChartPanel title="Rating menurut tingkat harga" subtitle="Median dan rentang kuartil · n per kelompok"><div className="chart-wrap tall-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={tierSummary} margin={{ top: 14, right: 12, bottom: 8, left: -12 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#E0E1E9" /><XAxis dataKey="tier" tick={{ fontSize: 11, fill: '#666873' }} /><YAxis domain={[3.2, 5]} tick={{ fontSize: 11, fill: '#777881' }} width={35} /><Tooltip formatter={(value, name) => [decimal(value, 2), name === 'median' ? 'Median rating' : name]} labelFormatter={(label) => `${label} · n ${tierSummary.find((x) => x.tier === label)?.n || 0}`} /><Bar dataKey="median" name="Median rating" barSize={28} radius={[6, 6, 0, 0]}>{tierSummary.map((entry) => <Cell key={entry.tier} fill={tierColors[entry.tier]} />)}<ErrorBar dataKey="range" direction="y" width={9} strokeWidth={2} stroke="#313347" /></Bar></ComposedChart></ResponsiveContainer></div><div className="tier-summary-grid">{tierSummary.map((item) => <div key={item.tier}><i style={{ background: tierColors[item.tier] }} /><span>{item.tier}<small>n {integer(item.n)}</small></span><strong>{decimal(item.median, 2)}</strong></div>)}</div></ChartPanel>
    </div>
    <div className="insight-grid two-up insight-gap"><InsightBox label="Apa artinya" tone="orange">Pada filter saat ini, hubungan harga dan rating {sign} (ρ = {decimal(stats.rho, 3)}; p {pLabel(stats.p)}). Korelasi ini menunjukkan pola, bukan sebab-akibat, dan rating tidak bisa dibobot berdasarkan jumlah ulasan karena jumlah ulasan tidak tersedia.</InsightBox><InsightBox label="Cara membaca uji" tone="blue">Kruskal–Wallis membandingkan sebaran rating antar tingkat harga. Nilai p kecil menunjukkan setidaknya ada kelompok yang berbeda; uji ini tidak menjelaskan kelompok mana yang menjadi penyebab.</InsightBox></div>
    <div className="chart-grid two-up table-grid"><ScoreTable title="Tiket murah, rating tinggi" description={`Harga ≤ ${money(thresholds.cheap_max)} dan rating ≥ ${decimal(thresholds.hidden_rating_min, 1)}.`} rows={hidden} onSelect={setSelectedPlace} /><ScoreTable title="Mahal, rating biasa" description={`Harga > ${money(thresholds.mid_max)} dan rating ≤ ${decimal(thresholds.over_rating_max, 1)}.`} rows={overpriced} onSelect={setSelectedPlace} /></div>
    <PlaceModal place={selectedPlace} data={data} onClose={() => setSelectedPlace(null)} onSelect={setSelectedPlace} />
  </>
}
