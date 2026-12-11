const { isValidObjectId } = require('mongoose')
const Room = require('../models/Room')
const Booking = require('../models/Booking')
const getSlots = require('../utils/slots')

exports.listRooms = async (req, res) => res.json(await Room.find())

exports.roomBookings = async (req, res) => {
  const day = new Date(`${req.query.date}T00:00:00+05:30`) // IST
  if (!isValidObjectId(req.params.id) || isNaN(day)) {
    return res.status(400).json({ message: 'Valid room and date are required.' })
  }
  const next = new Date(day.getTime() + 24 * 60 * 60 * 1000)
  res.json(await Booking.find({ room: req.params.id, status: 'active', start: { $gte: day, $lt: next } })
    .select('title start end').sort('start'))
}

exports.createBooking = async (req, res) => {
  const { room, title, start, end } = req.body || {}
  const slots = getSlots(start, end)
  if (!isValidObjectId(room) || typeof title !== 'string' || !title.trim() || !slots) {
    return res.status(400).json({ message: 'Provide a room, title and a future time in 30-minute steps (max 4 hours).' })
  }
  if (!(await Room.exists({ _id: room }))) return res.status(404).json({ message: 'Room not found.' })
  try {
    const booking = await Booking.create({ room, title, start, end, slots, user: req.user._id })
    res.status(201).json(booking)
  } catch (error) {
    if (error.code !== 11000) throw error
    res.status(409).json({ message: 'That time is already booked.' })
  }
}

exports.myBookings = async (req, res) =>
  res.json(await Booking.find({ user: req.user._id }).populate('room', 'name').sort('start'))

exports.cancelBooking = async (req, res) => {
  const booking = isValidObjectId(req.params.id) && await Booking.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: 'active' },
    { status: 'cancelled' },
    { new: true }
  )
  if (!booking) return res.status(404).json({ message: 'Booking not found.' })
  res.json(booking)
}