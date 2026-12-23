
import mongoose from 'mongoose'

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  generic: { type: String, default: '', trim: true },
  brand: { type: String, default: '', trim: true },
  category: { type: String, required: true },
  batch: { type: String, required: true, trim: true },
  supplier: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 0, default: 0 },
  minimum: { type: Number, min: 0, default: 10 },
  unit: { type: String, default: 'Units' },
  price: { type: Number, min: 0, required: true },
  taxRate: { type: Number, min: 0, max: 100, default: 5 },
  expiry: { type: Date, required: true }
}, { timestamps: true })

medicineSchema.index({ name: 1, batch: 1 }, { unique: true })

export default mongoose.model('Medicine', medicineSchema)
