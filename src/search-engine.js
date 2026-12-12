import { tokenize } from './utils.js'

export function scoreQuery(query, index, destinations) {
  const stopwords = new Set(index.stopwords)
  const tokens = tokenize(query, stopwords)
  const known = [...new Set(tokens)].filter((token) => Object.hasOwn(index.vocab, token))
  if (!tokens.length || !known.length) return { tokens, known, results: [] }
  const counts = new Map()
  tokens.forEach((token) => counts.set(token, (counts.get(token) || 0) + 1))
  const queryVector = new Map(known.map((token) => [index.vocab[token], counts.get(token) * index.idf[index.vocab[token]]]))
  const norm = Math.sqrt([...queryVector.values()].reduce((sum, weight) => sum + weight * weight, 0))
  const placeById = new Map(destinations.map((d) => [d.id, d]))
  const results = index.docs.map((doc) => {
    let score = 0
    const docTerms = new Set()
    doc.terms.forEach(([termIndex, weight]) => {
      const queryWeight = queryVector.get(termIndex)
      if (queryWeight) { score += (queryWeight / norm) * weight; docTerms.add(termIndex) }
    })
    const matched = known.filter((token) => docTerms.has(index.vocab[token]))
    return { ...placeById.get(doc.id), score, matched }
  }).filter((result) => result.id && result.score > 0)
    .sort((a, b) => b.score - a.score || a.id - b.id)
  return { tokens, known, results }
}
