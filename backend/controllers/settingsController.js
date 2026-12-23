import PharmacySettings from '../models/PharmacySettings.js'

const allowedFields = [
  'pharmacyName',
  'licenseNumber',
  'email',
  'phone',
  'address',
  'currency',
  'timezone',
  'language',
  'lowStockAlert',
  'expiryAlert',
  'emailNotifications',
  'salesNotifications',
  'desktopNotifications',
  'darkMode'
]

export const getSettings = async (req, res, next) => {
  try {
    const settings = await PharmacySettings.findById('main')
    res.json({
      success: true,
      data: settings || new PharmacySettings({ _id: 'main' })
    })
  } catch (error) {
    next(error)
  }
}

export const updateSettings = async (req, res, next) => {
  try {
    const updates = {}
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field]
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid setting to update.'
      })
    }

    const settings = await PharmacySettings.findByIdAndUpdate(
      'main',
      { $set: updates },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )

    res.json({ success: true, data: settings })
  } catch (error) {
    next(error)
  }
}
