import fs from 'node:fs'
import { scoreQuery } from '../src/search-engine.js'

const search = JSON.parse(fs.readFileSync('public/data/search_index.json', 'utf8'))
const destinations = JSON.parse(fs.readFileSync('public/data/destinations.json', 'utf8'))
const reference = JSON.parse(fs.readFileSync('data/processed/search_test_reference.json', 'utf8'))

for (const [query, expected] of Object.entries(reference)) {
  const actual = scoreQuery(query, search, destinations).results.slice(0, 10).map((row) => row.id)
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${query}: Python ${expected.join(',')} != JavaScript ${actual.join(',')}`)
  }
}
console.log(`Pencarian Python dan JavaScript selaras untuk ${Object.keys(reference).length} kueri.`)
