import { useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Map, Route, Search, Ticket, ChartColumn, ShieldCheck, BookOpen } from 'lucide-react'
import '../atlas.css'

const pages = [
  ['/', 'Peta', Map],
  ['/rute', 'Rute', Route],
  ['/cari', 'Cari', Search],
  ['/nilai', 'Harga tiket', Ticket],
  ['/dna', 'Bandingkan kota', ChartColumn],
  ['/audit', 'Kualitas data', ShieldCheck],
  ['/data', 'Sumber', BookOpen],
]

export default function Layout({ children, meta }) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = pages.find(([path]) => path === pathname)?.[1] + ' · JejakNilai'
  }, [pathname])
  return (
    <div className="atlas">
      <header className="mast">
        <Link to="/" className="wordmark">
          <img
            className="brand-logo-icon"
            src={import.meta.env.BASE_URL + 'brand/jejaknilai-icon.svg'}
            alt=""
          />
          JejakNilai
        </Link>
        <nav aria-label="Navigasi utama">
          {pages.map(([path, label, Icon]) => (
            <NavLink end key={path} to={path}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="main-frame">
        {children}
        <footer className="credits">
          Data wisata · Juli 2021{' '}
          <a href={meta.source_url} target="_blank" rel="noreferrer">
            Indonesia Tourism Destination ↗
          </a>
        </footer>
      </main>
    </div>
  )
}
