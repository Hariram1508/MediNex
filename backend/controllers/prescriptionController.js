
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

export const createPrescription = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.body.patient)) {
      return res.status(400).json({ message: 'Valid patient ID is required' })
    }

    const patient = await Patient.findById(req.body.patient)
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }

    const prescription = await Prescription.create(req.body)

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
    const updates = pickFields(req.body, [
      'patient', 'doctor', 'date', 'validUntil', 'diagnosis',
      'medicines', 'notes', 'status'
    ])
    if (updates.patient !== undefined) {
      if (!mongoose.isValidObjectId(updates.patient)) {
        return res.status(400).json({ message: 'Valid patient ID is required' })
      }
      const patient = await Patient.exists({ _id: updates.patient })
      if (!patient) return res.status(404).json({ message: 'Patient not found' })
    }

    const prescription = await Prescription.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('patient', 'name phone')

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' })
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
      return res.status(404).json({ message: 'Prescription not found' })
    }

    res.json({ success: true, message: 'Prescription deleted' })
  } catch (error) {
    next(error)
  }
}
