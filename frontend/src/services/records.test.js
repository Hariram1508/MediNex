import assert from 'node:assert/strict'
import test from 'node:test'
import { medicineFromApi, medicineToApi } from './records.js'

test('medicineToApi supports both stock/threshold and quantity/minimum shapes', () => {
  const fromMedicinesModal = medicineToApi({
    name: 'Dolo 650',
    category: 'Fever',
    batch: 'B1',
    price: '30',
    stock: '50',
    threshold: '10',
    gst: '12',
    expiry: '2027-01-01'
  })

  assert.equal(fromMedicinesModal.quantity, 50)
  assert.equal(fromMedicinesModal.minimum, 10)
  assert.equal(fromMedicinesModal.taxRate, 12)

  const fromInventoryModal = medicineToApi({
    name: 'Dolo 650',
    category: 'Tablet',
    batch: 'B2',
    price: 30,
    quantity: 25,
    minimum: 5,
    unit: 'Strips',
    expiry: '2027-01-01'
  })

  assert.equal(fromInventoryModal.quantity, 25)
  assert.equal(fromInventoryModal.minimum, 5)
  assert.equal(fromInventoryModal.unit, 'Strips')
  assert.equal(fromInventoryModal.taxRate, 5)
})

test('medicineFromApi maps API medicine fields consistently', () => {
  const mapped = medicineFromApi({
    _id: 'med1',
    name: 'Dolo 650',
    category: 'Fever',
    batch: 'B1',
    quantity: 40,
    minimum: 10,
    price: 30,
    taxRate: 12,
    expiry: '2027-05-01T00:00:00.000Z'
  })

  assert.equal(mapped.id, 'med1')
  assert.equal(mapped.stock, 40)
  assert.equal(mapped.threshold, 10)
  assert.equal(mapped.gst, 12)
  assert.equal(mapped.expiry, '2027-05-01')
})
