import express from 'express'
import {
  createPurchaseOrder, getPurchaseOrders, updatePurchaseOrder
} from '../controllers/purchaseOrderController.js'

const router = express.Router()

router.route('/')
  .get(getPurchaseOrders)
  .post(createPurchaseOrder)

router.patch('/:id', updatePurchaseOrder)

export default router
