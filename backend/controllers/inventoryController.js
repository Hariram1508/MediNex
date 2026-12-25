
import mongoose from 'mongoose'
import Medicine from '../models/Medicine.js'
import StockMovement from '../models/StockMovement.js'

export const getStockMovements = async (req, res, next) => {
  try {
    const movements = await StockMovement.find()
      .populate('medicine', 'name batch')
      .sort({ createdAt: -1 })

    res.json({ success: true, data: movements })
  } catch (error) {
    next(error)
  }
}

export const moveStock = async (req, res, next) => {
  const session = await mongoose.startSession()

  try {
    const { medicineId, type, quantity, note } = req.body
    const amount = Number(quantity)

    if (!mongoose.isValidObjectId(medicineId)) {
      return res.status(400).json({ success: false, message: 'Invalid medicine ID' })
    }

    if (!['Stock In', 'Stock Out'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid stock movement type' })
    }

    if (!Number.isInteger(amount) || amount < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number' })
    }

    let movement

    await session.withTransaction(async () => {
      const medicine = await Medicine.findById(medicineId).session(session)

      if (!medicine) {
        throw new Error('MEDICINE_NOT_FOUND')
      }

      const previousQuantity = medicine.quantity
      const newQuantity = type === 'Stock In'
        ? previousQuantity + amount
        : previousQuantity - amount

      if (newQuantity < 0) {
        throw new Error('INSUFFICIENT_STOCK')
      }

      medicine.quantity = newQuantity
      await medicine.save({ session })

      const [created] = await StockMovement.create([{
        medicine: medicine._id,
        type,
        quantity: amount,
        previousQuantity,
        newQuantity,
        note: typeof note === 'string' ? note.trim().slice(0, 500) : ''
      }], { session })

      movement = created
    })

    res.status(201).json({ success: true, data: movement })
  } catch (error) {
    if (error.message === 'MEDICINE_NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Medicine not found' })
    }
    if (error.message === 'INSUFFICIENT_STOCK') {
      return res.status(400).json({ success: false, message: 'Insufficient available stock' })
    }
    next(error)
  } finally {
    await session.endSession()
  }
}
