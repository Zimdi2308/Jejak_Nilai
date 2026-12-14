export const categoryColors = {
  'Taman Hiburan': '#E0475F',
  Budaya: '#6A47B8',
  'Cagar Alam': '#2E8B57',
  Bahari: '#2479C2',
  'Tempat Ibadah': '#D99A12',
  'Pusat Perbelanjaan': '#8A8D9F',
}

// Ordinal: gratis disorot kuning karcis, lalu makin mahal makin gelap.
export const tierColors = {
  Gratis: '#E9B52E',
  Murah: '#8E98DE',
  Sedang: '#4A55B0',
  Mahal: '#1E2361',
}

export const money = (value) => value == null
  ? '—'
  : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
export const integer = (value) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value || 0)
export const decimal = (value, digits = 2) => value == null || Number.isNaN(value)
  ? '—'
  : new Intl.NumberFormat('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
export const pLabel = (p) => p == null ? '—' : p < 0.001 ? '< 0,001' : decimal(p, 3)

export function getPriceTier(price, thresholds) {
  if (price === 0) return 'Gratis'
  if (price <= thresholds.cheap_max) return 'Murah'
  if (price <= thresholds.mid_max) return 'Sedang'
  return 'Mahal'
}

export function rankData(values) {
  const sorted = values.map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value)
  const ranks = Array(values.length).fill(0)
  for (let i = 0; i < sorted.length;) {
    let j = i + 1
    while (j < sorted.length && sorted[j].value === sorted[i].value) j += 1
    const rank = (i + 1 + j) / 2
    for (let k = i; k < j; k += 1) ranks[sorted[k].index] = rank
    i = j
  }
  return ranks
}

export function pearson(xs, ys) {
  if (xs.length !== ys.length || xs.length < 2) return null
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length
  const my = ys.reduce((a, b) => a + b, 0) / ys.length
  let cov = 0, sx = 0, sy = 0
  xs.forEach((x, i) => { const dx = x - mx, dy = ys[i] - my; cov += dx * dy; sx += dx * dx; sy += dy * dy })
  return sx && sy ? cov / Math.sqrt(sx * sy) : null
}

function betaFraction(a, b, x) {
  const max = 250, eps = 3e-14, tiny = 1e-300
  const qab = a + b, qap = a + 1, qam = a - 1
  let c = 1, d = 1 - qab * x / qap
  if (Math.abs(d) < tiny) d = tiny
  d = 1 / d
  let h = d
  for (let m = 1; m <= max; m += 1) {
    const m2 = 2 * m
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2))
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny
    d = 1 / d; h *= d * c
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny
    d = 1 / d
    const delta = d * c
    h *= delta
    if (Math.abs(delta - 1) < eps) break
  }
  return h
}

function betaI(x, a, b) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const logBt = lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log1p(-x)
  const bt = Math.exp(logBt)
  return x < (a + 1) / (a + b + 2)
    ? bt * betaFraction(a, b, x) / a
    : 1 - bt * betaFraction(b, a, 1 - x) / b
}

function lgamma(z) {
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]
  if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - lgamma(1 - z)
  z -= 1
  let x = 0.99999999999980993
  coefficients.forEach((c, i) => { x += c / (z + i + 1) })
  const t = z + coefficients.length - 0.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

export function spearman(rows) {
  const xs = rows.map((row) => row.price)
  const ys = rows.map((row) => row.rating)
  const rho = xs.length >= 2 ? pearson(rankData(xs), rankData(ys)) : null
  if (rho == null || rows.length < 3) return { rho, p: null, n: rows.length }
  const t2 = rho * rho * (rows.length - 2) / Math.max(1e-300, 1 - rho * rho)
  return { rho, p: Math.abs(rho) >= 1 ? 0 : betaI((rows.length - 2) / ((rows.length - 2) + t2), (rows.length - 2) / 2, 0.5), n: rows.length }
}

function gammaQ(a, x) {
  if (x <= 0) return 1
  if (x < a + 1) {
    let ap = a, sum = 1 / a, delta = sum
    for (let i = 0; i < 400; i += 1) { ap += 1; delta *= x / ap; sum += delta; if (Math.abs(delta) < Math.abs(sum) * 3e-14) break }
    const p = sum * Math.exp(-x + a * Math.log(x) - lgamma(a))
    return Math.max(0, Math.min(1, 1 - p))
  }
  let b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d
  for (let i = 1; i <= 400; i += 1) {
    const an = -i * (i - a); b += 2
    d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300
    c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300
    d = 1 / d
    const delta = d * c; h *= delta
    if (Math.abs(delta - 1) < 3e-14) break
  }
  return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - lgamma(a)) * h))
}

export function kruskal(rows, thresholds) {
  const groups = ['Gratis', 'Murah', 'Sedang', 'Mahal'].map((tier) => rows.filter((row) => getPriceTier(row.price, thresholds) === tier).map((row) => row.rating)).filter((group) => group.length)
  const n = groups.reduce((sum, group) => sum + group.length, 0), k = groups.length
  if (n < 2 || k < 2) return { H: null, p: null, n, df: Math.max(0, k - 1) }
  const vals = groups.flat(), ranks = rankData(vals)
  let offset = 0, sum = 0
  const rankSums = groups.map((group) => { const part = ranks.slice(offset, offset + group.length); offset += group.length; return part.reduce((a, b) => a + b, 0) })
  groups.forEach((group, i) => { sum += rankSums[i] ** 2 / group.length })
  let h = 12 / (n * (n + 1)) * sum - 3 * (n + 1)
  const counts = new Map(); vals.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1))
  const correction = 1 - [...counts.values()].reduce((a, t) => a + t ** 3 - t, 0) / (n ** 3 - n)
  h = correction ? Math.max(0, h / correction) : 0
  return { H: h, p: gammaQ((k - 1) / 2, h / 2), n, df: k - 1 }
}

export function tokenize(text, stopwords) {
  return text.toLowerCase().replace(/[^a-z]/g, ' ').split(/\s+/).filter((word) => word.length >= 3 && !stopwords.has(word))
}
