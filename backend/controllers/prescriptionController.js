
import Prescription from '../models/Prescription.js'
import Patient from '../models/Patient.js'
import mongoose from 'mongoose'
import { pickFields } from '../utils/pickFields.js'

export const getPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find()
      .populate('patient', 'name phone')
      .populate('medicines.medicine', 'name batch')
      .sort({ createdAt: -1 })

    res.json({ success: true, count: prescriptions.length, data: prescriptions })
  } catch (error) {
    next(error)
  }
}

const prescriptionFields = [
  'patient', 'doctor', 'date', 'validUntil', 'diagnosis',
  'medicines', 'notes', 'status'
]

export const createPrescription = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, prescriptionFields)

    if (!mongoose.isValidObjectId(payload.patient)) {
      return res.status(400).json({ success: false, message: 'Valid patient ID is required' })
    }

    if (payload.date && payload.validUntil && new Date(payload.validUntil) < new Date(payload.date)) {
      return res.status(400).json({ success: false, message: 'Validity date cannot be before prescription date.' })
    }

    const patient = await Patient.findById(payload.patient)
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    const prescription = await Prescription.create(payload)

    const result = await prescription.populate([
      { path: 'patient', select: 'name phone' },
      { path: 'medicines.medicine', select: 'name batch' }
    ])

    res.status(201).json({ success: true, data: result })
  } catch (error) {
    next(error)
  }
}

export const updatePrescription = async (req, res, next) => {
  try {
    const updates = pickFields(req.body, prescriptionFields)
    if (updates.patient !== undefined) {
      if (!mongoose.isValidObjectId(updates.patient)) {
        return res.status(400).json({ success: false, message: 'Valid patient ID is required' })
      }
      const patient = await Patient.exists({ _id: updates.patient })
      if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    if (updates.date && updates.validUntil && new Date(updates.validUntil) < new Date(updates.date)) {
      return res.status(400).json({ success: false, message: 'Validity date cannot be before prescription date.' })
    }

    const prescription = await Prescription.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('patient', 'name phone')
      .populate('medicines.medicine', 'name batch')

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' })
    }

    res.json({ success: true, data: prescription })
  } catch (error) {
    next(error)
  }
}

export const deletePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findByIdAndDelete(req.params.id)
    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' })
    }

    res.json({ success: true, message: 'Prescription deleted' })
  } catch (error) {
    next(error)
  }
}
