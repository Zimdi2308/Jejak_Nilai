import { ArrowUpRight, MapPin, Star, Wallet, X } from 'lucide-react'
import { categoryColors, money } from '../utils.js'

export default function PlaceModal({ place, data, onClose, onSelect }) {
  if (!place) return null
  const similarIds = data.search?.similar?.[String(place.id)] || []
  const similar = similarIds.map((id) => data.byId.get(id)).filter(Boolean)
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="place-modal" role="dialog" aria-modal="true" aria-label={`Detail ${place.name}`}>
        <button className="modal-close" onClick={onClose} aria-label="Tutup"><X size={19} /></button>
        <div className="modal-kicker"><span className="category-dot" style={{ background: categoryColors[place.category] }} />{place.category} <span className="dot-sep">·</span>{place.city}</div>
        <h2>{place.name}</h2>
        <div className="modal-meta"><span><Wallet size={15} />{money(place.price)}</span><span><Star size={15} fill="currentColor" />{place.rating.toFixed(1).replace('.', ',')}</span><span><MapPin size={15} />{place.city}</span></div>
        <p className="modal-description">{place.description || 'Deskripsi belum tersedia pada dataset.'}</p>
        <div className="modal-footnote"><strong>Catatan data</strong><span>Harga dan rating bersumber dari snapshot dataset {data.meta.file_date?.slice(0, 4) || '—'}; cek informasi terbaru sebelum berkunjung.</span></div>
        {similar.length > 0 && <div className="similar-section"><div className="section-title-row"><h3>Deskripsi yang mirip</h3><span>{similar.length} kecocokan teks</span></div><div className="similar-list">{similar.map((item, index) => <button key={item.id} className="similar-item" onClick={() => onSelect(item)}><span className="similar-rank">0{index + 1}</span><span className="similar-copy"><strong>{item.name}</strong><small>{item.city} · {item.category}</small></span><ArrowUpRight size={15} /></button>)}</div></div>}
      </section>
    </div>
  )
}
