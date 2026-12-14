import { useState } from 'react'
import { Link } from 'react-router-dom'
import JavaMap from '../components/JavaMap'
import Places from '../components/Places'

export default function Home({ data }) {
  const [city, setCity] = useState('Yogyakarta')
  const [budget, setBudget] = useState(10000)
  const places = data.destinations
    .filter((d) => d.city === city && d.price <= budget)
    .sort((a, b) => b.rating - a.rating || a.price - b.price || a.name.localeCompare(b.name, 'id'))
  return (
    <>
      <section className="island">
        <div className="island-head">
          <h1>Jelajahi Jawa</h1>
          <p>Pilih kota di peta untuk melihat wisata sesuai anggaranmu.</p>
        </div>
        <JavaMap city={city} onCity={setCity} />
        <div className="itinerary">
          <label>
            Kota tujuan
            <select value={city} onChange={(e) => setCity(e.target.value)}>
              {data.meta.cities.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Batas harga tiket
            <select value={budget} onChange={(e) => setBudget(Number(e.target.value))}>
              {[
                [0, 'Gratis'],
                [10000, 'Rp10.000'],
                [30000, 'Rp30.000'],
                [Infinity, 'Semua harga'],
              ].map(([v, label]) => (
                <option key={label} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <Link className="go" to={'/cari?kota=' + city + '&harga=' + budget}>
            Cari di {city} →
          </Link>
          <Link className="go" to={'/rute?kota='+city}>Susun rute →</Link>
        </div>
      </section>
      <div className="result-line">
        <h2 aria-live="polite">
          {places.length} pilihan di {city}
        </h2>
        <span>Rating tertinggi dulu · Tarif Juli 2021</span>
      </div>
      {!places.length && <p>Coba naikkan batas harga tiket.</p>}
      <Places key={city + budget} places={places} data={data} />
    </>
  )
}
