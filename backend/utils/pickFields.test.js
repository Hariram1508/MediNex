import assert from 'node:assert/strict'
import test from 'node:test'
import { pickFields } from './pickFields.js'

test('picks only allowed defined fields', () => {
  const input = {
    name: 'Paracetamol',
    price: 25,
    extra: 'ignored',
    undef: undefined
  }

  assert.deepEqual(
    pickFields(input, ['name', 'price', 'undef']),
    { name: 'Paracetamol', price: 25 }
  )
})
