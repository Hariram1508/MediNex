
import Supplier from '../models/supplier.js'

export const getSuppliers = async (req, res, next) => {
  try {
    const search = req.query.search || ''
    const suppliers = await Supplier.find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 })

    res.json({ success: true, count: suppliers.length, data: suppliers })
  } catch (error) {
    next(error)
  }
}

export const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create(req.body)
    res.status(201).json({ success: true, data: supplier })
  } catch (error) {
    next(error)
  }
}

export const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    )
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' })
    res.json({ success: true, data: supplier })
  } catch (error) {
    next(error)
  }
}

export const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id)
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' })
    res.json({ success: true, message: 'Supplier deleted' })
  } catch (error) {
    next(error)
  }
}
