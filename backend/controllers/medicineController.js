
import Medicine from '../models/Medicine.js'

export const getMedicines = async (req, res, next) => {
  try {
    const { search, status } = req.query
    const query = {}

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { batch: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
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

export const createMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create(req.body)
    res.status(201).json({ success: true, data: medicine })
  } catch (error) {
    next(error)
  }
}

export const updateMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )

    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' })
    }

    res.json({ success: true, data: medicine })
  } catch (error) {
    next(error)
  }
}

export const deleteMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id)

    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' })
    }

    res.json({ success: true, message: 'Medicine deleted' })
  } catch (error) {
    next(error)
  }
}
