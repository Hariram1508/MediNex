import assert from 'node:assert/strict'
import test from 'node:test'
import { getReportWindow } from './reportPeriod.js'

test('builds a 7-day window including the current UTC day', () => {
  const now = new Date('2026-12-22T13:00:00.000Z')
  const { start, end } = getReportWindow('7d', now)

  assert.equal(start.toISOString(), '2026-12-16T00:00:00.000Z')
  assert.equal(end.toISOString(), now.toISOString())
})

test('builds the 12-month window from the first day of its first month', () => {
  const { start } = getReportWindow('12m', new Date('2026-12-22T13:00:00.000Z'))

  assert.equal(start.toISOString(), '2026-01-01T00:00:00.000Z')
})

test('rejects unsupported report periods', () => {
  assert.throws(() => getReportWindow('all'), /7d, 30d, 90d, 12m/)
})
