
import mongoose from 'mongoose'
import { randomUUID } from 'node:crypto'
import Sale from '../models/Sale.js'
import Medicine from '../models/Medicine.js'
import StockMovement from '../models/StockMovement.js'
import Patient from '../models/Patient.js'

const roundMoney = amount => Math.round((amount + Number.EPSILON) * 100) / 100

export const getSales = async (req, res, next) => {
  try {
    const sales = await Sale.find()
      .populate('patient', 'name phone')
      .populate('items.medicine', 'name batch')
      .sort({ createdAt: -1 })

    res.json({ success: true, count: sales.length, data: sales })
  } catch (error) {
    next(error)
  }
}

export const createSale = async (req, res, next) => {
  const session = await mongoose.startSession()

  try {
    const {
      patient,
      customerName = '',
      customerPhone = '',
      items,
      discount = 0,
      paymentMethod = 'Cash'
    } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Add at least one sale item' })
    }

    if (patient && !mongoose.isValidObjectId(patient)) {
      return res.status(400).json({ success: false, message: 'Invalid patient ID' })
    }
    if (
      typeof customerName !== 'string' ||
      customerName.trim().length > 120 ||
      typeof customerPhone !== 'string' ||
      customerPhone.trim().length > 20
    ) {
      return res.status(400).json({ success: false, message: 'Invalid customer details' })
    }
    if (patient && !await Patient.exists({ _id: patient })) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    let sale
    const invoiceNumber = `INV-${Date.now()}-${randomUUID().slice(0, 8)}`

    await session.withTransaction(async () => {
      let subtotal = 0
      const savedItems = []

      for (const item of items) {
        if (!item || typeof item !== 'object') {
          throw new Error('INVALID_SALE_ITEM')
        }
        const quantity = Number(item.quantity)

        if (!mongoose.isValidObjectId(item.medicine) ||
            !Number.isInteger(quantity) || quantity < 1) {
          throw new Error('INVALID_SALE_ITEM')
        }

        const medicine = await Medicine.findById(item.medicine).session(session)

        if (!medicine) throw new Error('MEDICINE_NOT_FOUND')
        if (medicine.expiry < new Date()) throw new Error('EXPIRED_MEDICINE')
        if (medicine.quantity < quantity) throw new Error('INSUFFICIENT_STOCK')

        const previousQuantity = medicine.quantity
        medicine.quantity -= quantity
        await medicine.save({ session })

        const total = roundMoney(medicine.price * quantity)
        subtotal = roundMoney(subtotal + total)
        await StockMovement.create([{
          medicine: medicine._id,
          type: 'Stock Out',
          quantity,
          previousQuantity,
          newQuantity: medicine.quantity,
          note: `Sale ${invoiceNumber}`
        }], { session })

        savedItems.push({
          medicine: medicine._id,
          name: medicine.name,
          quantity,
          price: medicine.price,
          total,
          taxRate: medicine.taxRate
        })
      }

      const discountAmount = roundMoney(Number(discount))

      if (
        !Number.isFinite(discountAmount) ||
        discountAmount < 0 ||
        discountAmount > subtotal
      ) {
        throw new Error('INVALID_TOTALS')
      }

      const taxAmount = savedItems.reduce((amount, item) => {
        const discountShare = subtotal
          ? discountAmount * (item.total / subtotal)
          : 0
        return amount + (item.total - discountShare) * item.taxRate / 100
      }, 0)
      const roundedTax = roundMoney(taxAmount)
      const totalAmount = roundMoney(subtotal - discountAmount + roundedTax)

      const [created] = await Sale.create([{
        invoiceNumber,
        patient: patient || null,
        customerName: String(customerName).trim(),
        customerPhone: String(customerPhone).trim(),
        items: savedItems,
        subtotal,
        discount: discountAmount,
        tax: roundedTax,
        totalAmount,
        paymentMethod
      }], { session })

      sale = created
    })

    const result = await sale.populate('patient', 'name phone')
    res.status(201).json({ success: true, data: result })
  } catch (error) {
    const errors = {
      INVALID_SALE_ITEM: 'Invalid medicine or quantity',
      MEDICINE_NOT_FOUND: 'A selected medicine was not found',
      EXPIRED_MEDICINE: 'Expired medicine cannot be sold',
      INSUFFICIENT_STOCK: 'Insufficient medicine stock',
      INVALID_TOTALS: 'Invalid discount, tax or sale amount'
    }

    if (errors[error.message]) {
      return res.status(400).json({ success: false, message: errors[error.message] })
    }

    next(error)
  } finally {
    await session.endSession()
  }
}

export const deleteSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id)
    if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' })

    if (sale.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed sales cannot be deleted. Use a controlled refund process.'
      })
    }

    await sale.deleteOne()
    res.json({ success: true, message: 'Sale deleted' })
  } catch (error) {
    next(error)
  }
}
