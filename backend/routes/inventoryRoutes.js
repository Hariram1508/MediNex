import express from 'express'
import {
  getStockMovements, moveStock
} from '../controllers/inventoryController.js'

const router = express.Router()

router.get('/movements', getStockMovements)
router.post('/movement', moveStock)

export default router