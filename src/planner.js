import matrices from './routes.json' with { type: 'json' }

export const priorities = ['Rating tertinggi', 'Paling hemat', 'Jarak terpendek']
export const clock = (minute) =>
  [Math.floor(minute / 60), minute % 60].map((v) => String(v).padStart(2, '0')).join('.')

export function plans(data, { city, start, budget, rate, count }) {
  const { ids, meters, seconds, coords } = matrices[city]
  const places = ids.map((id) => data.byId.get(id))
  const origin = ids.indexOf(start)
  if (origin < 0) return []
  const path = [origin]
  const best = [null, null, null]
  const fares = (distance) => Math.ceil((distance * rate) / 1000)
  // Enumerate feasible round trips. Break ties by distance, price, then rating.
  function record(total, km, rating, elapsed) {
    const scores = [-rating, total, km]
    scores.forEach((score, i) => {
      const old = best[i]
      if (old && (score - old.score || km - old.km || total - old.total || old.rating - rating) >= 0)
        return
      best[i] = { score, km, total, rating, elapsed, order: [...path, origin] }
    })
  }
  function visit(from, dist, tickets, rating, time) {
    if (path.length === count + 1) {
      if (meters[from][origin] == null || seconds[from][origin] == null) return
      const distance = dist + meters[from][origin]
      const total = tickets + fares(distance)
      const elapsed = time + Math.ceil(seconds[from][origin] / 60)
      if (total <= budget && elapsed <= 540) record(total, distance / 1000, rating, elapsed)
      return
    }
    for (let next = 0; next < ids.length; next++) {
      if (path.includes(next) || meters[from][next] == null || seconds[from][next] == null) continue
      const place = places[next]
      const distance = dist + meters[from][next]
      const cost = tickets + place.price
      const elapsed = time + Math.ceil(seconds[from][next] / 60) + (place.time_minutes || 60) + 10
      if (elapsed > 540 || cost + fares(distance) > budget) continue
      path.push(next)
      visit(next, distance, cost, rating + Math.round(place.rating * 10), elapsed)
      path.pop()
    }
  }
  visit(origin, 0, 0, 0, 0)
  return best.flatMap((plan, i) => {
    if (!plan) return []
    const previous = best.slice(0, i).findIndex((other) => other.order.join() === plan.order.join())
    if (previous >= 0) return []
    const labels = priorities.filter((_, k) => best[k].order.join() === plan.order.join())
    let time = 8 * 60
    const stops = plan.order.map((idx, j) => {
      const place = places[idx]
      const travel = j ? Math.ceil(seconds[plan.order[j - 1]][idx] / 60) : 0
      const arrival = time + travel
      const visit = j > 0 && j <= count
      time = arrival + (visit ? (place.time_minutes || 60) + 10 : 0)
      return { place, travel, arrival, end: time, point: coords[idx], visit }
    })
    return [
      {
        ...plan,
        label: labels.join(' · '),
        stops,
        tickets: stops.reduce((s, d) => s + (d.visit ? d.place.price : 0), 0),
      },
    ]
  })
}
