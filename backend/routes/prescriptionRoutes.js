import express from 'express'
import {
  getPrescriptions, createPrescription,
  updatePrescription, deletePrescription
} from '../controllers/prescriptionController.js'

const router = express.Router()

router.route('/')
  .get(getPrescriptions)
  .post(createPrescription)

router.route('/:id')
  .put(updatePrescription)
  .delete(deletePrescription)

export default router