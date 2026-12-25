
import Patient from '../models/Patient.js'
import { searchRegex } from '../utils/searchRegex.js'
import { pickFields } from '../utils/pickFields.js'

export const getPatients = async (req, res, next) => {
  try {
    const search = searchRegex(req.query.search)
    const query = search ? {
      $or: [
        { name: search },
        { phone: search },
        { email: search }
      ]
    } : {}
    const patients = await Patient.find(query).sort({ createdAt: -1 })

    res.json({ success: true, count: patients.length, data: patients })
  } catch (error) {
    next(error)
  }
}

const patientCreateFields = [
  'name', 'age', 'dateOfBirth', 'gender', 'phone', 'email', 'address',
  'bloodGroup', 'allergies', 'medicalHistory', 'status', 'notes'
]

export const createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create(pickFields(req.body, patientCreateFields))
    res.status(201).json({ success: true, data: patient })
  } catch (error) {
    next(error)
  }
}

export const updatePatient = async (req, res, next) => {
  try {
    const updates = pickFields(req.body, [
      'name', 'age', 'gender', 'phone', 'email', 'address',
      'bloodGroup', 'allergies', 'medicalHistory', 'status', 'notes'
    ])
    const patient = await Patient.findByIdAndUpdate(
      req.params.id, { $set: updates }, { new: true, runValidators: true }
    )
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' })
    res.json({ success: true, data: patient })
  } catch (error) {
    next(error)
  }
}

export const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id)
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' })
    res.json({ success: true, message: 'Patient deleted' })
  } catch (error) {
    next(error)
  }
}
