import jwt from 'jsonwebtoken'

const issuer = 'medinex-api'
const audience = 'medinex-admin'

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET

  if (!secret || Buffer.byteLength(secret) < 32) {
    const error = new Error('JWT_SECRET must contain at least 32 characters.')
    error.status = 500
    throw error
  }

  return secret
}

export const issueAccessToken = (admin) => jwt.sign(
  {
    email: admin.email,
    role: admin.role,
    tokenVersion: admin.tokenVersion || 0
  },
  getJwtSecret(),
  {
    algorithm: 'HS256',
    audience,
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    issuer,
    subject: admin._id.toString()
  }
)

export const verifyAccessToken = (token) => jwt.verify(token, getJwtSecret(), {
  algorithms: ['HS256'],
  audience,
  issuer
})
