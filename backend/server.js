
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import { getJwtSecret } from './config/jwt.js'

import authRoutes from './routes/authRoutes.js'
import medicineRoutes from './routes/medicineRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import saleRoutes from './routes/saleRoutes.js'
import prescriptionRoutes from './routes/prescriptionRoutes.js'
import supplierRoutes from './routes/supplierRoutes.js'
import inventoryRoutes from './routes/inventoryRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import purchaseOrderRoutes from './routes/purchaseOrderRoutes.js'
import settingsRoutes from './routes/settingsRoutes.js'

import { authenticateAdmin } from './middleware/authenticateAdmin.js'
import { notFound, errorHandler } from './middleware/errorMiddleware.js'

dotenv.config()

const app = express()

if (process.env.TRUST_PROXY) {
  app.set('trust proxy', process.env.TRUST_PROXY)
}

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(url => url.trim().replace(/\/+$/, ''))
  .filter(Boolean)
if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.push(
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173'
  )
}

app.use(helmet())
app.use(cors({ origin: allowedOrigins.length ? [...new Set(allowedOrigins)] : 'http://localhost:5173' }))

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'PharmaPro API is running',
    version: '1.0.0'
  })
})

app.get('/healthz', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1
  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    database: databaseConnected ? 'connected' : 'disconnected'
  })
})

app.use('/api/auth', authRoutes)
app.use('/api', authenticateAdmin)
app.use('/api/medicines', medicineRoutes)
app.use('/api/patients', patientRoutes)
app.use('/api/sales', saleRoutes)
app.use('/api/prescriptions', prescriptionRoutes)
app.use('/api/suppliers', supplierRoutes)
app.use('/api/purchase-orders', purchaseOrderRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/reports', reportRoutes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  getJwtSecret()
  await connectDB()
  app.listen(PORT, () => {
    console.log(`PharmaPro API running on port ${PORT}`)
  })
}

startServer().catch((error) => {
  console.error('Server startup failed:', error.message)
  process.exitCode = 1
})
