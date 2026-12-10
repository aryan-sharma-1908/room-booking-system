const mongoose = require('mongoose')

const roomSchema = new mongoose.Schema({
    name: {type: String, required: true, unique: true, trim: true},
    capacity: {type: Number, required: true, min: 1}
})

module.exports = mongoose.model('Room', roomSchema)