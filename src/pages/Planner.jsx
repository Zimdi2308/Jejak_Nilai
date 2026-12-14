import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { clock, plans } from '../planner'
import { money, decimal } from '../utils'
import matrices from '../routes.json'
import RouteMap from '../components/RouteMap'
import PlaceModal from '../components/PlaceModal'
import '../planner.css'

export default function Planner({ data }) {
  const [params] = useSearchParams()
  const initial = data.meta.cities.includes(params.get('kota')) ? params.get('kota') : 'Yogyakarta'
  const [settings, setSettings] = useState({
    city: initial,
    start: matrices[initial].ids[0],
    budget: 100000,
    rate: 3000,
    count: 4,
  })
  const [draft, setDraft] = useState(settings)
  const [choice, setChoice] = useState(0)
  const [place, setPlace] = useState(null)
  const options = useMemo(() => plans(data, settings), [data, settings])
  const plan = options[choice]
  function change(e) {
    const { name, value } = e.target
    if (name === 'city') setDraft({ ...draft, city: value, start: matrices[value].ids[0] })
    else setDraft({ ...draft, [name]: value === '' ? '' : Number(value) })
  }
  return (
    <div className="planner">
      <h1>Sehari di {settings.city}</h1>
      <p>
        Mulai pukul 08.00 dan kembali paling lambat 17.00. Anggaran mencakup tiket satu orang dan
        perjalanan mobil pulang pergi.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSettings({ ...draft })
          setChoice(0)
        }}
      >
        <label>
          Kota
          <select name="city" value={draft.city} onChange={change}>
            {data.meta.cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Titik awal dan akhir
          <select name="start" value={draft.start} onChange={change}>
            {matrices[draft.city].ids.map((id) => (
              <option key={id} value={id}>
                {data.byId.get(id).name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Anggaran (Rp)
          <input
            required
            name="budget"
            type="number"
            min="0"
            max="999999999"
            value={draft.budget}
            onChange={change}
          />
        </label>
        <label>
          Transport (Rp/km)
          <input
            required
            name="rate"
            type="number"
            min="0"
            max="999999"
            value={draft.rate}
            onChange={change}
          />
        </label>
        <label>
          Tujuan
          <select name="count" value={draft.count} onChange={change}>
            {[2, 3, 4].map((n) => (
              <option value={n} key={n}>
                {n} tempat
              </option>
            ))}
          </select>
        </label>
        <button className="go">Susun rute</button>
      </form>
      {!plan ? (
        <div className="summary-strip" role="status">
          Belum ada rute untuk {settings.count} tempat dengan {money(settings.budget)}. Kurangi jumlah
          tujuan, ganti titik awal, atau naikkan anggaran.
        </div>
      ) : (
        <>
          <div className="alternatives">
            {options.map((p, i) => (
              <button key={p.label} aria-pressed={choice === i} onClick={() => setChoice(i)}>
                <strong>{p.label}</strong>
                <span>
                  {money(p.total)} · {decimal(p.km, 1)} km · ★{' '}
                  {decimal(p.rating / 10 / settings.count, 2)}
                </span>
              </button>
            ))}
          </div>
          <div className="journey">
            <RouteMap key={plan.stops.map((d) => d.place.id).join('-')} plan={plan} />
            <section className="schedule">
              <h2>Jadwal perjalanan</h2>
              <ol>
                {plan.stops.map(({ place, travel, arrival, end, visit }, i) => (
                  <li key={i}>
                    <time>
                      {clock(arrival)}
                      {visit ? '–' + clock(end) : ''}
                    </time>
                    <div>
                      {travel > 0 && <small>{travel} menit berkendara</small>}
                      <button onClick={() => setPlace(place)}>
                        {visit ? i + '. ' : i ? 'Kembali · ' : 'Mulai · '}
                        {place.name}
                      </button>
                      {visit && (
                        <small>
                          {place.price ? money(place.price) : 'Gratis'} · ★ {decimal(place.rating, 1)} ·{' '}
                          {place.time_minutes || 60} menit{!place.time_minutes ? '*' : ''} + 10 menit
                          jeda
                        </small>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <div className="costs" aria-live="polite">
            {[
              ['Tiket', plan.tickets],
              ['Transport', plan.total - plan.tickets],
              ['Total perkiraan', plan.total],
              ['Sisa anggaran', settings.budget - plan.total],
            ].map(([label, value]) => (
              <div key={label}>
                {label}
                <strong>{money(value)}</strong>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="caveats">
        Tiket memakai katalog Juli 2021. Tarif per km adalah asumsi yang bisa diubah. Makan, parkir, tol
        dan tiket titik awal di luar anggaran. Cek tarif dan jam buka sebelum pergi.
      </p>
      <details>
        <summary>Bagaimana rute dipilih?</summary>
        <p>
          Setiap kota memakai 25 titik di sekitar pusat kota. Dari titik awal, semua urutan kunjungan
          yang sesuai anggaran dan waktu dibandingkan berdasarkan rata-rata rating tertinggi, biaya
          terendah atau jarak terpendek. Hasil yang sama digabung. Jika nilai sama, jarak yang lebih
          dekat diutamakan.
        </p>
        <p>
          Jarak dan waktu berkendara dari OSRM dengan data OpenStreetMap, tanpa lalu lintas langsung.
          *Durasi kosong diasumsikan 60 menit. Tiap kunjungan termasuk jeda 10 menit. Titik awal hanya
          untuk berangkat dan kembali.
        </p>
      </details>
      <PlaceModal data={data} place={place} onClose={() => setPlace(null)} onSelect={setPlace} />
    </div>
  )
}
