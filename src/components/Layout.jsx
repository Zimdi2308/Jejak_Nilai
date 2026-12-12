import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Activity, ArrowUpRight, BarChart3, Database, Home, Menu, Search, ShieldCheck, X } from 'lucide-react'

const links = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/nilai', label: 'Nilai', icon: BarChart3 },
  { to: '/dna', label: 'DNA Kota', icon: Activity },
  { to: '/cari', label: 'Cari', icon: Search },
  { to: '/audit', label: 'Audit', icon: ShieldCheck },
  { to: '/data', label: 'Tentang Data', icon: Database },
]

const titles = Object.fromEntries(links.map((link) => [link.to, link.label]))

export default function Layout({ children, meta }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const title = titles[location.pathname] || 'JejakNilai'
  const snapshotYear = meta.file_date?.slice(0, 4) || '—'
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="masthead-top">
          <Link to="/" className="masthead-brand" aria-label="JejakNilai, beranda">
            <img className="brand-logo-icon" src={`${import.meta.env.BASE_URL}brand/jejaknilai-icon.svg`} alt="" />
            <span className="brand-copy"><strong>JejakNilai</strong><small>Catatan data perjalanan Nusantara</small></span>
          </Link>
          <div className="masthead-note"><span>ARSIP WISATA INDONESIA</span><i /> <b>EDISI 01</b><span className="masthead-date">SNAPSHOT · {snapshotYear}</span></div>
        </div>
        <div className="nav-band">
          <div className="nav-inner">
            <span className="nav-index">JELAJAH DATA</span>
            <button className="mobile-nav-toggle" type="button" aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
            <nav className={`primary-nav ${menuOpen ? 'primary-nav-open' : ''}`} aria-label="Navigasi utama">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Icon size={15} strokeWidth={1.8} /><span>{label}</span>
                </NavLink>
              ))}
            </nav>
            <a className="nav-source" href={meta.source_url} target="_blank" rel="noreferrer"><i aria-hidden="true" /><span>Dataset tersedia</span><ArrowUpRight size={13} /></a>
          </div>
        </div>
        <div className="edition-line"><span>JEJAKNILAI <b>/</b> {title.toUpperCase()}</span><span>DATA SEBAGAI TITIK BERANGKAT, BUKAN JAWABAN AKHIR</span></div>
      </header>
      <main className="main-frame">
        <div className="page-content">{children}</div>
        <footer className="app-footer"><span><b>JejakNilai</b> · Data wisata, pilihan bernilai</span><span>Indonesia Tourism Destination · Snapshot {snapshotYear}</span></footer>
      </main>
    </div>
  )
}
