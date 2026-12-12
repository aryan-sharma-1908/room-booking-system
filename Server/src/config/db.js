const mongoose = require('mongoose')
require('dotenv').config()

const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) throw new Error('MONGO_URI is not set in Server/.env')
  await mongoose.connect(uri)
  console.log('MongoDB connected')
}

module.exports = { connectDB }