import assert from 'node:assert/strict'
import test from 'node:test'
import jwt from 'jsonwebtoken'
import { verifyAccessToken } from '../config/jwt.js'
import Admin from '../models/Admin.js'
import { authenticateAdmin } from './authenticateAdmin.js'

process.env.JWT_SECRET = 'test-only-secret-with-at-least-32-characters'

const signToken = (claims, options = {}) => jwt.sign(claims, process.env.JWT_SECRET, {
  algorithm: 'HS256',
  audience: 'medinex-admin',
  issuer: 'medinex-api',
  subject: '507f1f77bcf86cd799439011',
  ...options
})

test('verifies a valid admin token with fixed issuer and audience', () => {
  const token = signToken({ email: 'admin@example.test', role: 'admin' })

  assert.equal(verifyAccessToken(token).role, 'admin')
})

test('rejects tokens issued for a different audience', () => {
  const token = signToken({ role: 'admin' }, { audience: 'another-service' })

  assert.throws(() => verifyAccessToken(token), { name: 'JsonWebTokenError' })
})

test('rejects requests without a bearer token before accessing the database', async () => {
  const req = { headers: {} }
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    }
  }
  let passedToNext = false

  await authenticateAdmin(req, response, () => {
    passedToNext = true
  })

  assert.equal(response.statusCode, 401)
  assert.equal(response.body.success, false)
  assert.equal(passedToNext, false)
})

test('rejects a token after its administrator token version changes', async () => {
  const originalFindById = Admin.findById
  Admin.findById = () => ({
    select: () => ({
      lean: async () => ({
        _id: '507f1f77bcf86cd799439011',
        email: 'admin@example.test',
        role: 'admin',
        tokenVersion: 1
      })
    })
  })

  const response = {
    statusCode: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json() {
      return this
    }
  }
  const req = {
    headers: {
      authorization: `Bearer ${signToken({ role: 'admin', tokenVersion: 0 })}`
    }
  }

  try {
    await authenticateAdmin(req, response, () => {
      throw new Error('Revoked token must not pass authentication.')
    })
    assert.equal(response.statusCode, 401)
  } finally {
    Admin.findById = originalFindById
  }
})
