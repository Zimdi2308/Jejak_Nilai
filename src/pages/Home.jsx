import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Compass, Layers, Search, Sparkles, Tag, Database, BarChart3 } from 'lucide-react'
import { decimal, integer, pLabel } from '../utils.js'
import { MetricCard } from '../components/Primitives.jsx'

export default function Home({ data }) {
  const { meta, value, dna, audit } = data
  const bestHhi = [...dna.cities].sort((a, b) => b.hhi - a.hhi)[0]
  const rho = value.spearman.all.rho
  const sign = rho < 0 ? 'berlawanan arah' : rho > 0 ? 'searah' : 'tidak menunjukkan arah hubungan'
  const insights = [
    { to: '/nilai', icon: Tag, number: '01', title: 'Mahal Belum Tentu Puas', text: `Korelasi harga dan rating bergerak ${sign} (ρ = ${decimal(rho, 3)}). Ini menunjukkan hubungan pada katalog, bukan sebab-akibat.`, action: 'Baca analisis nilai' },
    { to: '/dna', icon: Layers, number: '02', title: 'DNA Wisata Kota', text: `${bestHhi.city} memiliki HHI kategori tertinggi (${decimal(bestHhi.hhi, 3)}) di antara kota yang dianalisis.`, action: 'Lihat komposisi kota' },
    { to: '/cari', icon: Search, number: '03', title: 'Cari dari Suasana', text: `Pencarian memakai kata dalam deskripsi. Korelasi rating pengguna dan rating destinasi tercatat ${decimal(audit.corr_user_vs_rating, 3)}.`, action: 'Temukan destinasi' },
  ]
  return <>
    <section className="hero-card">
      <div className="hero-copy"><span className="hero-label"><Sparkles size={14} /> JEJAKNILAI · CATATAN PERJALANAN NUSANTARA</span><h1>Temukan Nilai di<br /><em>Balik Setiap Destinasi.</em></h1><p>Jelajahi destinasi wisata Indonesia melalui harga, rating, keragaman kategori, dan suasana yang kamu cari.</p><div className="hero-actions"><Link className="primary-button" to="/nilai">Jelajahi Sekarang <ArrowRight size={16} /></Link><Link className="secondary-button" to="/data"><BarChart3 size={15} /> Lihat Data</Link></div><span className="hero-scope"><i /> Snapshot katalog {meta.file_date?.slice(0, 4) || '—'} · {integer(meta.n_cities)} kota</span></div>
      <div className="hero-art"><img className="hero-photo" src="https://commons.wikimedia.org/wiki/Special:FilePath/Kota_tua_Jakarta.jpg?width=1280" alt="Kawasan bangunan bersejarah di Kota Tua Jakarta" fetchPriority="high" /><svg className="landscape-wave" viewBox="0 0 700 180" preserveAspectRatio="none" aria-hidden="true"><path fill="#A7C4B0" d="M0 95C120 64 184 126 300 105S493 33 700 83v97H0Z"/><path fill="#E7F1EB" fillOpacity=".94" d="M0 127c117-29 189 24 301 12 137-15 218-77 399-45v86H0Z"/></svg><div className="art-stamp">{integer(meta.n_cities)}<br /><small>KOTA</small></div><div className="art-card"><span className="art-card-icon"><Compass size={15} /></span><span><b>Ruang untuk<br />menemukan hal baru</b><small>Jelajah wisata dari data</small></span></div><a className="hero-photo-credit" href="https://commons.wikimedia.org/wiki/File:Kota_tua_Jakarta.jpg" target="_blank" rel="noreferrer">Kota Tua Jakarta · Chitra arti / Wikimedia Commons, CC0 <ArrowUpRight size={12} /></a></div>
    </section>
    <div className="metrics-grid four-up">
      <MetricCard label="Total Destinasi" value={integer(meta.n_destinations)} hint={`tercatat pada ${integer(meta.n_cities)} kota`} icon={Compass} tone="sage" />
      <MetricCard label="Persentase Destinasi Gratis" value={`${decimal(meta.pct_free, 1)}%`} hint={`${integer(meta.n_free)} destinasi tercatat Rp0`} icon={Tag} tone="orange" />
      <MetricCard label="Korelasi Harga-Rating" value={decimal(rho, 3)} hint={`p ${pLabel(value.spearman.all.p)} · n ${integer(value.spearman.all.n)}`} icon={ArrowUpRight} tone="blue" />
      <MetricCard label="Kota dengan HHI Tertinggi" value={bestHhi.city} hint={`HHI ${decimal(bestHhi.hhi, 3)} · skala 0–1`} icon={Layers} tone="plum" />
    </div>
    <div className="section-title-row home-section-title"><div><div className="eyebrow">TEMUAN AWAL</div><h2>Tiga cara membaca katalog wisata</h2></div><Link className="text-link" to="/audit">Lihat audit data <ArrowRight size={15} /></Link></div>
    <section className="home-insight-grid">{insights.map(({ to, icon: Icon, number, title, text, action }) => <Link key={to} to={to} className="home-insight-card"><div className="home-insight-top"><span>{number}</span><span className="home-insight-icon"><Icon size={18} /></span></div><h3>{title}</h3><p>{text}</p><span className="home-insight-action">{action}<ArrowUpRight size={15} /></span></Link>)}</section>
    <div className="home-bottom-note"><span className="note-icon"><Database size={15} /></span><p>Analisis ini memakai snapshot dataset 2021 dari {integer(meta.n_cities)} kota. Gunakan hasilnya sebagai eksplorasi katalog, bukan sebagai ukuran tren kunjungan wisatawan.</p><div className="home-data-links"><Link to="/audit">Audit kualitas data <ArrowRight size={14} /></Link><Link to="/data">Tentang sumber data <ArrowRight size={14} /></Link></div></div>
  </>
}
