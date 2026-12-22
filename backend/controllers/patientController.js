
import Patient from '../models/Patient.js'

export const getPatients = async (req, res, next) => {
  try {
    const search = req.query.search || ''
    const patients = await Patient.find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 })

    res.json({ success: true, count: patients.length, data: patients })
  } catch (error) {
    next(error)
  }
}

export const createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body)
    res.status(201).json({ success: true, data: patient })
  } catch (error) {
    next(error)
  }
}

export const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    )
    if (!patient) return res.status(404).json({ message: 'Patient not found' })
    res.json({ success: true, data: patient })
  } catch (error) {
    next(error)
  }
}

export const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id)
    if (!patient) return res.status(404).json({ message: 'Patient not found' })
    res.json({ success: true, message: 'Patient deleted' })
  } catch (error) {
    next(error)
  }
}
