
import mongoose from 'mongoose'

const supplierSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  contactPerson: { type: String, default: '' },
  phone: { type: String, required: true },
  email: { type: String, lowercase: true, default: '' },
  address: { type: String, default: '' },
  company: { type: String, default: '' },
  gst: { type: String, default: '', trim: true },
  category: { type: String, default: 'Medicine Distributor', trim: true },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, { timestamps: true })

export default mongoose.model('Supplier', supplierSchema)
