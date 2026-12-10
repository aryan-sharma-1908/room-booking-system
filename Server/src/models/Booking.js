const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
    user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    room: {type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true},
    title: {type: String, required: true},
    start: {type: Date, required: true},
    end: {type: Date, required: true},
    slots: [Date],
    status: {type: String, enum: ['active', 'cancelled'], default: 'active'}
}, {timestamps: true})

  bookingSchema.index(
    { room: 1, slots: 1 },
    { unique: true, partialFilterExpression: { status: 'active' } }
  )

module.exports = mongoose.model('Booking', bookingSchema)