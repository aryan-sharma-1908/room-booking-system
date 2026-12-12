require('dotenv').config()
const mongoose = require('mongoose')

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST
  if (!uri || uri === process.env.MONGO_URI) {
    throw new Error('Set MONGO_URI_TEST to a different database than MONGO_URI')
  }
  await mongoose.connect(uri)
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
})