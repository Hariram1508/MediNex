import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { getCurrentAdmin, login } from '../controllers/authController.js'
import { authenticateAdmin } from '../middleware/authenticateAdmin.js'

const router = express.Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.'
  }
})

router.post('/login', loginLimiter, login)
router.get('/me', authenticateAdmin, getCurrentAdmin)

export default router
