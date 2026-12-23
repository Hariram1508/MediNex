import mongoose from 'mongoose'

const pharmacySettingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'main' },
  pharmacyName: { type: String, default: '' },
  licenseNumber: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  currency: { type: String, enum: ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)'], default: 'INR (₹)' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  language: { type: String, enum: ['English', 'Tamil', 'Hindi'], default: 'English' },
  lowStockAlert: { type: Boolean, default: true },
  expiryAlert: { type: Boolean, default: true },
  emailNotifications: { type: Boolean, default: true },
  salesNotifications: { type: Boolean, default: false },
  desktopNotifications: { type: Boolean, default: true },
  darkMode: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false })

export default mongoose.model('PharmacySettings', pharmacySettingsSchema)
