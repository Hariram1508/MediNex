import mongoose from 'mongoose'

const stockMovementSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  type: {
    type: String,
    enum: ['Stock In', 'Stock Out'],
    required: true
  },
  quantity: { type: Number, min: 1, required: true },
  previousQuantity: { type: Number, min: 0, required: true },
  newQuantity: { type: Number, min: 0, required: true },
  note: { type: String, default: '' }
}, { timestamps: true })

export default mongoose.model('StockMovement', stockMovementSchema)