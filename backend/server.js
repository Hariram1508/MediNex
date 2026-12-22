
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import connectDB from './config/db.js'

import medicineRoutes from './routes/medicineRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import saleRoutes from './routes/saleRoutes.js'
import prescriptionRoutes from './routes/prescriptionRoutes.js'
import supplierRoutes from './routes/supplierRoutes.js'
import inventoryRoutes from './routes/inventoryRoutes.js'

import { notFound, errorHandler } from './middleware/errorMiddleware.js'

dotenv.config()

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map(url => url.trim())
    : 'http://localhost:5173'
}))

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'PharmaPro API is running',
    version: '1.0.0'
  })
})

app.use('/api/medicines', medicineRoutes)
app.use('/api/patients', patientRoutes)
app.use('/api/sales', saleRoutes)
app.use('/api/prescriptions', prescriptionRoutes)
app.use('/api/suppliers', supplierRoutes)
app.use('/api/inventory', inventoryRoutes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`PharmaPro API running on port ${PORT}`)
  })
}

startServer()
