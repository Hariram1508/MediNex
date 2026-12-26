import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveApiBaseUrl } from './api.js'

test('resolveApiBaseUrl defaults to /api when unset', () => {
  assert.equal(resolveApiBaseUrl(undefined), '/api')
  assert.equal(resolveApiBaseUrl(''), '/api')
  assert.equal(resolveApiBaseUrl('   '), '/api')
})

test('resolveApiBaseUrl appends /api when missing and strips trailing slashes', () => {
  assert.equal(
    resolveApiBaseUrl('https://medinex-tcih.onrender.com'),
    'https://medinex-tcih.onrender.com/api'
  )
  assert.equal(
    resolveApiBaseUrl('https://medinex-tcih.onrender.com/'),
    'https://medinex-tcih.onrender.com/api'
  )
  assert.equal(
    resolveApiBaseUrl('https://medinex-tcih.onrender.com/api/'),
    'https://medinex-tcih.onrender.com/api'
  )
})

test('resolveApiBaseUrl strips accidental KEY= prefixes from env values', () => {
  assert.equal(
    resolveApiBaseUrl('API_URL=https://medinex-tcih.onrender.com'),
    'https://medinex-tcih.onrender.com/api'
  )
  assert.equal(
    resolveApiBaseUrl('VITE_API_URL=https://medinex-tcih.onrender.com/api'),
    'https://medinex-tcih.onrender.com/api'
  )
})
