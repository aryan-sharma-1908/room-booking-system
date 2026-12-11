const SLOT = 30 * 60 * 1000

module.exports = (start, end) => {
  const from = new Date(start).getTime()
  const to = new Date(end).getTime()
  // invalid, unaligned, past, backwards or over 4 hours
  if (!(from % SLOT === 0 && to % SLOT === 0 && from > Date.now() && to > from && to - from <= 8 * SLOT)) return null
  return Array.from({ length: (to - from) / SLOT }, (_, i) => new Date(from + i * SLOT))
}