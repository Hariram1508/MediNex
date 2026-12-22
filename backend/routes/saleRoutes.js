import express from 'express'
import {
  getSales, createSale, deleteSale
} from '../controllers/saleController.js'

const router = express.Router()

router.route('/')
  .get(getSales)
  .post(createSale)

router.delete('/:id', deleteSale)

export default router