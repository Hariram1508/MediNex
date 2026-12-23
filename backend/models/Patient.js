
import mongoose from 'mongoose'

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true, default: '' },
  gender: { type: String, default: 'Not specified' },
  age: { type: Number, min: 1, max: 120 },
  dateOfBirth: { type: Date },
  address: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  allergies: { type: String, default: '' },
  medicalHistory: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  notes: { type: String, default: '' }
}, { timestamps: true })

export default mongoose.model('Patient', patientSchema)
