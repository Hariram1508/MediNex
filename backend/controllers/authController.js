import bcrypt from 'bcryptjs'
import Admin from '../models/Admin.js'
import { issueAccessToken } from '../config/jwt.js'

export const login = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : ''
    const password = typeof req.body.password === 'string'
      ? req.body.password
      : ''

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      })
    }

    const admin = await Admin.findOne({ email }).select('+password')
    const passwordMatches = admin
      ? await bcrypt.compare(password, admin.password)
      : false

    if (!passwordMatches || admin.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      })
    }

    const token = issueAccessToken(admin)
    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          email: admin.email,
          role: admin.role
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getCurrentAdmin = (req, res) => {
  res.json({ success: true, data: req.admin })
}
