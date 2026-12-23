
import mongoose from 'mongoose'

const saleSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    default: null
  },
  customerName: { type: String, trim: true, default: '' },
  customerPhone: { type: String, trim: true, default: '' },
  items: [{
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine',
      required: true
    },
    name: { type: String, required: true },
    quantity: { type: Number, min: 1, required: true },
    price: { type: Number, min: 0, required: true },
    total: { type: Number, min: 0, required: true },
    taxRate: { type: Number, min: 0, max: 100, default: 0 }
  }],
  subtotal: { type: Number, min: 0, required: true },
  discount: { type: Number, min: 0, default: 0 },
  tax: { type: Number, min: 0, default: 0 },
  totalAmount: { type: Number, min: 0, required: true },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'UPI', 'Other'],
    default: 'Cash'
  },
  status: {
    type: String,
    enum: ['Completed', 'Cancelled'],
    default: 'Completed'
  }
}, { timestamps: true })

export default mongoose.model('Sale', saleSchema)
