
import Medicine from '../models/Medicine.js'
import { searchRegex } from '../utils/searchRegex.js'
import { pickFields } from '../utils/pickFields.js'

export const getMedicines = async (req, res, next) => {
  try {
    const search = searchRegex(req.query.search)
    const { status } = req.query
    const query = {}

    if (search) {
      query.$or = [
        { name: search },
        { generic: search },
        { brand: search },
        { batch: search },
        { category: search }
      ]
    }

    if (status === 'Low Stock') {
      query.$expr = {
        $and: [
          { $gt: ['$quantity', 0] },
          { $lte: ['$quantity', '$minimum'] }
        ]
      }
    } else if (status === 'Out of Stock') {
      query.quantity = { $lte: 0 }
    } else if (status === 'In Stock') {
      query.$expr = { $gt: ['$quantity', '$minimum'] }
    }

    const medicines = await Medicine.find(query).sort({ createdAt: -1 })
    res.json({ success: true, count: medicines.length, data: medicines })
  } catch (error) {
    next(error)
  }
}

const medicineFields = [
  'name', 'generic', 'brand', 'category', 'batch', 'supplier',
  'quantity', 'minimum', 'unit', 'price', 'taxRate', 'expiry'
]

export const createMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create(pickFields(req.body, medicineFields))
    res.status(201).json({ success: true, data: medicine })
  } catch (error) {
    next(error)
  }
}

export const updateMedicine = async (req, res, next) => {
  try {
    const currentMedicine = await Medicine.findById(req.params.id)
    if (!currentMedicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' })
    }

    if (
      req.body.quantity !== undefined &&
      Number(req.body.quantity) !== currentMedicine.quantity
    ) {
      return res.status(400).json({
        success: false,
        message: 'Use the inventory stock movement endpoint to change stock quantity.'
      })
    }

    const updates = pickFields(req.body, [
      'name', 'generic', 'brand', 'category', 'batch', 'supplier',
      'minimum', 'unit', 'price', 'taxRate', 'expiry'
    ])
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )

    res.json({ success: true, data: medicine })
  } catch (error) {
    next(error)
  }
}

export const deleteMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id)

    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' })
    }

    res.json({ success: true, message: 'Medicine deleted' })
  } catch (error) {
    next(error)
  }
}
