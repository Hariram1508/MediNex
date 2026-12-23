import mongoose from 'mongoose'

const purchaseOrderSchema = new mongoose.Schema({
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  date: { type: Date, required: true },
  deliveryDate: { type: Date, required: true },
  items: [{
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, min: 1, required: true },
    price: { type: Number, min: 0, required: true }
  }],
  total: { type: Number, min: 0, required: true },
  payment: {
    type: String,
    enum: ['Pending', 'Partial', 'Paid'],
    default: 'Pending'
  },
  status: {
    type: String,
    enum: ['Ordered', 'Processing', 'Received', 'Cancelled'],
    default: 'Ordered'
  }
}, { timestamps: true })

export default mongoose.model('PurchaseOrder', purchaseOrderSchema)
