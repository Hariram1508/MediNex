
import mongoose from 'mongoose'

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true, default: '' },
  gender: { type: String, default: 'Not specified' },
  dateOfBirth: { type: Date },
  address: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true })

export default mongoose.model('Patient', patientSchema)
