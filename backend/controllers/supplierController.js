
import Supplier from '../models/supplier.js'
import PurchaseOrder from '../models/PurchaseOrder.js'
import { searchRegex } from '../utils/searchRegex.js'
import { pickFields } from '../utils/pickFields.js'

export const getSuppliers = async (req, res, next) => {
  try {
    const search = searchRegex(req.query.search)
    const query = search ? {
      $or: [
        { name: search },
        { company: search },
        { phone: search }
      ]
    } : {}
    const suppliers = await Supplier.find(query).sort({ createdAt: -1 })

    res.json({ success: true, count: suppliers.length, data: suppliers })
  } catch (error) {
    next(error)
  }
}

const supplierFields = [
  'name', 'contactPerson', 'phone', 'email', 'address',
  'company', 'gst', 'category', 'status'
]

export const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create(pickFields(req.body, supplierFields))
    res.status(201).json({ success: true, data: supplier })
  } catch (error) {
    next(error)
  }
}

export const updateSupplier = async (req, res, next) => {
  try {
    const updates = pickFields(req.body, supplierFields)
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id, { $set: updates }, { new: true, runValidators: true }
    )
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' })
    res.json({ success: true, data: supplier })
  } catch (error) {
    next(error)
  }
}

export const deleteSupplier = async (req, res, next) => {
  try {
    const hasOrders = await PurchaseOrder.exists({ supplier: req.params.id })
    if (hasOrders) {
      return res.status(409).json({
        success: false,
        message: 'Suppliers with purchase history cannot be deleted. Mark the supplier inactive instead.'
      })
    }

    const supplier = await Supplier.findByIdAndDelete(req.params.id)
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' })
    res.json({ success: true, message: 'Supplier deleted' })
  } catch (error) {
    next(error)
  }
}
