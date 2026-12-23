import assert from 'node:assert/strict'
import test from 'node:test'
import { searchRegex } from './searchRegex.js'

test('escapes regular expression characters in search terms', () => {
  const expression = searchRegex('C+ 650')

  assert.equal(expression.test('C+ 650'), true)
  assert.equal(expression.test('CC 650'), false)
})

test('limits search terms and treats non-string values as empty', () => {
  assert.equal(searchRegex({ $ne: null }), null)
  assert.equal(searchRegex('a'.repeat(150)).source.length, 100)
})
