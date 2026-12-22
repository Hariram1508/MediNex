
import mongoose from 'mongoose'
import Sale from '../models/Sale.js'
import Medicine from '../models/Medicine.js'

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
    const { patient, items, discount = 0, tax = 0, paymentMethod = 'Cash' } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Add at least one sale item' })
    }

    if (patient && !mongoose.isValidObjectId(patient)) {
      return res.status(400).json({ message: 'Invalid patient ID' })
    }

    let sale

    await session.withTransaction(async () => {
      let subtotal = 0
      const savedItems = []

      for (const item of items) {
        const quantity = Number(item.quantity)

        if (!mongoose.isValidObjectId(item.medicine) ||
            !Number.isInteger(quantity) || quantity < 1) {
          throw new Error('INVALID_SALE_ITEM')
        }

        const medicine = await Medicine.findById(item.medicine).session(session)

        if (!medicine) throw new Error('MEDICINE_NOT_FOUND')
        if (medicine.expiry < new Date()) throw new Error('EXPIRED_MEDICINE')
        if (medicine.quantity < quantity) throw new Error('INSUFFICIENT_STOCK')

        medicine.quantity -= quantity
        await medicine.save({ session })

        const total = medicine.price * quantity
        subtotal += total

        savedItems.push({
          medicine: medicine._id,
          name: medicine.name,
          quantity,
          price: medicine.price,
          total
        })
      }

      const discountAmount = Number(discount)
      const taxAmount = Number(tax)

      if (
        !Number.isFinite(discountAmount) ||
        !Number.isFinite(taxAmount) ||
        discountAmount < 0 ||
        taxAmount < 0 ||
        discountAmount > subtotal
      ) {
        throw new Error('INVALID_TOTALS')
      }

      const totalAmount = subtotal - discountAmount + taxAmount

      const [created] = await Sale.create([{
        invoiceNumber: `INV-${Date.now()}`,
        patient: patient || null,
        items: savedItems,
        subtotal,
        discount: discountAmount,
        tax: taxAmount,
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
      return res.status(400).json({ message: errors[error.message] })
    }

    next(error)
  } finally {
    await session.endSession()
  }
}

export const deleteSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id)
    if (!sale) return res.status(404).json({ message: 'Sale not found' })

    if (sale.status === 'Completed') {
      return res.status(400).json({
        message: 'Completed sales cannot be deleted. Use a controlled refund process.'
      })
    }

    await sale.deleteOne()
    res.json({ success: true, message: 'Sale deleted' })
  } catch (error) {
    next(error)
  }
}
