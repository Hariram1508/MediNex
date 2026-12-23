
import mongoose from 'mongoose'

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be configured before starting the API.')
  }

  const connection = await mongoose.connect(process.env.MONGO_URI)
  console.log(`MongoDB Connected: ${connection.connection.host}`)
}

export default connectDB
