export const searchRegex = (value) => {
  const term = typeof value === 'string' ? value.trim().slice(0, 100) : ''
  if (!term) return null
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(escaped, 'i')
}
