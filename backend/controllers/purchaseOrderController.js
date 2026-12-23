import mongoose from 'mongoose'
import PurchaseOrder from '../models/PurchaseOrder.js'
import Supplier from '../models/supplier.js'

const orderFields = 'supplier date deliveryDate items total payment status createdAt'

export const getPurchaseOrders = async (req, res, next) => {
  try {
    const orders = await PurchaseOrder.find()
      .select(orderFields)
      .populate('supplier', 'name company')
      .sort({ createdAt: -1 })

    res.json({ success: true, count: orders.length, data: orders })
  } catch (error) {
    next(error)
  }
}

export const createPurchaseOrder = async (req, res, next) => {
  try {
    const { supplier, date, deliveryDate, items, payment, status } = req.body

    if (!mongoose.isValidObjectId(supplier)) {
      return res.status(400).json({ success: false, message: 'Valid supplier ID is required.' })
    }

    const supplierRecord = await Supplier.findById(supplier).select('_id status')
    if (!supplierRecord) {
      return res.status(404).json({ success: false, message: 'Supplier not found.' })
    }
    if (supplierRecord.status !== 'Active') {
      return res.status(400).json({ success: false, message: 'Orders can only be placed with active suppliers.' })
    }

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.some(item =>
        !item ||
        typeof item.name !== 'string' ||
        !item.name.trim() ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0
      )
    ) {
      return res.status(400).json({ success: false, message: 'Add valid purchase order items.' })
    }

    if (!date || !deliveryDate || new Date(deliveryDate) < new Date(date)) {
      return res.status(400).json({ success: false, message: 'Delivery date must be on or after the order date.' })
    }

    const normalizedItems = items.map(item => ({
      name: item.name.trim(),
      quantity: Number(item.quantity),
      price: Number(item.price)
    }))
    const total = normalizedItems.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    )

    const order = await PurchaseOrder.create({
      supplier,
      date,
      deliveryDate,
      items: normalizedItems,
      total,
      payment,
      status
    })

    await order.populate('supplier', 'name company')
    res.status(201).json({ success: true, data: order })
  } catch (error) {
    next(error)
  }
}

export const updatePurchaseOrder = async (req, res, next) => {
  try {
    const updates = {}
    if (req.body.status !== undefined) updates.status = req.body.status
    if (req.body.payment !== undefined) updates.payment = req.body.payment

    if (!Object.keys(updates).length) {
      return res.status(400).json({ success: false, message: 'Provide a valid order status or payment update.' })
    }

    const order = await PurchaseOrder.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('supplier', 'name company')

    if (!order) {
      return res.status(404).json({ success: false, message: 'Purchase order not found.' })
    }

    res.json({ success: true, data: order })
  } catch (error) {
    next(error)
  }
}
