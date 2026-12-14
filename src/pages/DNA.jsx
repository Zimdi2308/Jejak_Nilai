import { useMemo, useState } from 'react'
import { Layers } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CategoryLegend, ChartPanel, EmptyState, InsightBox, PageHeader } from '../components/Primitives.jsx'
import { categoryColors, decimal, integer } from '../utils.js'

export default function DNA({ data }) {
  const [selectedCities, setSelectedCities] = useState(data.meta.cities)
  const cities = useMemo(() => data.dna.cities.filter((d) => selectedCities.includes(d.city)), [data.dna, selectedCities])
  const categories = data.dna.categories
  const stacked = cities.map((city) => ({ city: city.city, ...city.shares, n: city.n }))
  const lowest = [...cities].sort((a, b) => a.hhi - b.hhi)[0]
  const highest = [...cities].sort((a, b) => b.hhi - a.hhi)[0]
  const maxLq = Math.max(2, ...cities.flatMap((city) => Object.values(city.lq)))
  const colorForLq = (value) => {
    const ratio = Math.min(1, value / maxLq)
    return value === 0 ? '#E5E7F3' : `rgba(40, 122, 98, ${0.1 + ratio * 0.7})`
  }
  const toggleCity = (city) => setSelectedCities((old) => old.includes(city) ? old.filter((c) => c !== city) : [...old, city])
  return <>
    <PageHeader title="Wisata apa yang khas di tiap kota?" question="Pilih kota untuk membandingkan jenis tempat wisata yang paling sering muncul di katalog." />
    <section className="panel city-filter-panel"><div className="city-filter-title"><strong>Pilih kota untuk dibandingkan</strong><small>Ringkasan menampilkan jenis wisata terbanyak di setiap kota.</small></div><div className="city-filter-list">{data.meta.cities.map((city) => <button key={city} aria-pressed={selectedCities.includes(city)} onClick={() => toggleCity(city)} className={`city-choice ${selectedCities.includes(city) ? 'selected' : ''}`}><i className="city-choice-dot" />{city}<span>{integer(data.dna.cities.find((d) => d.city === city)?.n)}</span></button>)}</div><button className="filter-reset" onClick={() => setSelectedCities(data.meta.cities)}>Pilih semua kota</button></section>
    {cities.length === 0 && <EmptyState title="Pilih minimal satu kota">Aktifkan satu atau lebih kota untuk menampilkan komposisi kategori, HHI, dan LQ.</EmptyState>}
    {cities.length>0 && <div className="summary-strip city-summary">
      {cities.map(row=>{
        const [type,count]=Object.entries(row.counts).sort((a,b)=>b[1]-a[1])[0]
        return <div key={row.city}><strong>{row.city}</strong><p>{type}</p><small>{count} dari {row.n} tempat</small></div>
      })}
    </div>}
    <div className="chart-grid two-up dna-top-grid">
      <ChartPanel title="Komposisi kategori per kota" subtitle="Masing-masing batang berjumlah 100%"><div className="chart-wrap dna-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={stacked} margin={{ top: 12, right: 8, bottom: 4, left: 0 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#E0E1E9" /><XAxis dataKey="city" tick={{ fontSize: 10, fill: '#676974' }} interval={0} /><YAxis tickFormatter={(v) => `${Math.round(v * 100)}%`} domain={[0, 1]} tick={{ fontSize: 10, fill: '#777881' }} width={42} /><Tooltip formatter={(value, name) => [`${decimal(value * 100, 1)}%`, name]} labelFormatter={(label) => `${label} · ${integer(stacked.find((d) => d.city === label)?.n)} destinasi`} /><Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />{categories.map((category) => <Bar key={category} dataKey={category} stackId="a" fill={categoryColors[category]} />)}</BarChart></ResponsiveContainer></div><CategoryLegend categories={categories} /></ChartPanel>
      <ChartPanel title="Konsentrasi kategori" subtitle="Semakin tinggi batang, semakin dominan satu jenis wisata."><div className="chart-wrap dna-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={cities} layout="vertical" margin={{ top: 12, right: 20, bottom: 6, left: 8 }}><CartesianGrid strokeDasharray="3 5" horizontal={false} stroke="#E0E1E9" /><XAxis type="number" domain={[0, 1]} tick={{ fontSize: 10, fill: '#777881' }} /><YAxis type="category" dataKey="city" width={82} tick={{ fontSize: 11, fill: '#676974' }} /><Tooltip formatter={(v, name) => [decimal(v, 3), name]} /><Bar dataKey="hhi" name="HHI" radius={[0, 6, 6, 0]} barSize={16}>{cities.map((entry) => <Cell key={entry.city} fill={entry.hhi === highest?.hhi ? '#101546' : '#1A2588'} />)}</Bar><Bar dataKey="hhi_norm" name="HHI ternormalisasi" radius={[0, 6, 6, 0]} barSize={16} fill="#A2A6C9" /></BarChart></ResponsiveContainer></div><div className="chart-explainer"><span className="legend-swatch" style={{ background: '#1A2588' }} /> HHI <span className="legend-swatch" style={{ background: '#A2A6C9' }} /> HHI ternormalisasi <span className="chart-explainer-note">Nilai lebih tinggi berarti komposisi lebih terkonsentrasi.</span></div></ChartPanel>
    </div>
    <ChartPanel title="Peta spesialisasi kategori" subtitle="Angka 2 berarti porsi kategori di kota itu dua kali porsi kategori di seluruh katalog."><div className="heatmap-wrap"><table className="heatmap-table"><thead><tr><th>Kota</th>{categories.map((cat) => <th key={cat}><span className="heatmap-head"><i style={{ background: categoryColors[cat] }} />{cat}</span></th>)}</tr></thead><tbody>{cities.map((city) => <tr key={city.city}><th>{city.city}<small>n {integer(city.n)}</small></th>{categories.map((cat) => <td key={cat} style={{ background: colorForLq(city.lq[cat]), color: city.lq[cat] > maxLq * 0.58 ? '#FFFFFF' : '#313243' }} title={`${cat} · ${city.city}: LQ ${decimal(city.lq[cat], 3)}`}>{city.lq[cat] === 0 ? <span>0,000<small>Tidak ada</small></span> : <span>{decimal(city.lq[cat], 3)}<small>{city.lq[cat] > 1 ? 'Menonjol' : city.lq[cat] < 1 ? 'Relatif kurang' : 'Setara'}</small></span>}</td>)}</tr>)}</tbody></table></div><div className="heatmap-legend"><span>Rendah</span><i /><i /><i /><i /><span>Tinggi</span><small>LQ &gt; 1: pangsa kategori di kota lebih tinggi dibanding komposisi keseluruhan katalog.</small></div></ChartPanel>
    <div className="insight-grid two-up insight-gap"><InsightBox label="Apa artinya · konsentrasi" tone="green">{highest ? `${highest.city} memiliki konsentrasi kategori tertinggi pada filter ini (HHI ${decimal(highest.hhi, 3)}).` : 'Pilih minimal satu kota untuk membaca hasil.'} HHI yang lebih rendah berarti komposisi kategori dalam katalog lebih merata.</InsightBox><InsightBox label="Cara membaca LQ" tone="orange">LQ di atas 1 menunjukkan kategori memiliki pangsa relatif lebih besar di kota tersebut dibanding keseluruhan katalog. Angka ini menggambarkan dataset, bukan seluruh potensi wisata nyata. {lowest && `${lowest.city} memiliki HHI terendah saat ini (${decimal(lowest.hhi, 3)}).`}</InsightBox></div>
  </>
}
