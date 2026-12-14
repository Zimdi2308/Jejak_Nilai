import { useState } from 'react'
import { ArrowUpRight, Star } from 'lucide-react'
import PlaceModal from './PlaceModal'
import { decimal, money } from '../utils'

export default function Places({ data, places }) {
  const [limit, setLimit] = useState(9)
  const [place, setPlace] = useState(null)
  return (
    <>
      <div className="places">
        {places.slice(0, limit).map((item) => (
          <button key={item.id} onClick={() => setPlace(item)}>
            <small>
              {item.city} · {item.category}
              <ArrowUpRight size={18} />
            </small>
            <strong>{item.name}</strong>
            <span>
              {item.price === 0 ? 'Gratis' : money(item.price)}
              <b>
                <Star size={15} fill="#edac40" color="#edac40" />
                {decimal(item.rating, 1)}
              </b>
            </span>
          </button>
        ))}
      </div>
      {places.length > limit && (
        <button className="more" onClick={() => setLimit(limit + 12)}>
          Tampilkan lebih banyak
        </button>
      )}
      <PlaceModal place={place} data={data} onClose={() => setPlace(null)} onSelect={setPlace} />
    </>
  )
}
