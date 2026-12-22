import express from 'express'
import {
  getMedicines, createMedicine, updateMedicine, deleteMedicine
} from '../controllers/medicineController.js'

const router = express.Router()

router.route('/')
  .get(getMedicines)
  .post(createMedicine)

router.route('/:id')
  .put(updateMedicine)
  .delete(deleteMedicine)

export default router