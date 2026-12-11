const router = require('express').Router()
const c = require('../controllers/bookingController')

router.get('/', c.listRooms)
router.get('/:id/bookings', c.roomBookings)

module.exports = router