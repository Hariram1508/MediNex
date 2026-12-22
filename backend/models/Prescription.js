
import mongoose from 'mongoose'

const prescriptionSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctor: { type: String, required: true },
  date: { type: Date, required: true },
  validUntil: { type: Date },
  diagnosis: { type: String, required: true },
  medicines: [{
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine'
    },
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    quantity: { type: Number, min: 1, required: true }
  }],
  notes: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Pending', 'Dispensed', 'Expired'],
    default: 'Pending'
  }
}, { timestamps: true })

export default mongoose.model('Prescription', prescriptionSchema)
